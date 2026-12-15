"""Retrying mistakes: the questions a student got wrong or left blank, as a practice set.

Mistakes are read from ``answers`` of **done** exams only. A practice that is
still in progress can already have checked rows (Check writes them before
submit), and those must not count until it is submitted.

Only servable questions are offered: the set is built from the pools
(``load_pools``), so a retired question, an inactive topic or a figure not
uploaded yet drops out on its own. A ``depends_on`` chain travels whole, so a
parent the student got right still comes along with its dependent mistake.
"""

from __future__ import annotations

import uuid
from collections import Counter
from collections.abc import Collection, Mapping, Sequence
from random import Random

from sqlalchemy import and_, select
from sqlalchemy.dialects.postgresql import distinct_on
from sqlalchemy.orm import Session

from oplan_api.models import Answer, Exam, ExamItem, Subject
from oplan_api.services.builder import SubjectBuild
from oplan_api.services.ordering import order_units
from oplan_api.services.planner import TopicHistory, split_counts
from oplan_api.services.pool import SubjectPool, load_pools
from oplan_api.services.units import Unit, build_units


def mistake_ids(
    session: Session,
    user_id: str,
    level_id: int,
    subject_ids: Collection[int],
    from_exam_id: uuid.UUID | None = None,
) -> set[str]:
    """Ids of the questions in ``subject_ids`` that count as the user's mistakes.

    With ``from_exam_id``: that done exam's wrong and blank answers. Without it:
    every question whose **latest** answer across the user's done exams of the
    level (either mode) is wrong or blank, so a question answered right later
    drops out. ``answers`` has no subject, so the exam item gives it.
    """
    if not subject_ids:
        return set()
    graded = (
        select(Answer.question_id, Answer.is_correct)
        .join(Exam, Exam.id == Answer.exam_id)
        .join(
            ExamItem,
            and_(ExamItem.exam_id == Answer.exam_id, ExamItem.position == Answer.position),
        )
        .where(
            Exam.user_id == user_id,
            Exam.status == "done",
            Exam.level_id == level_id,
            ExamItem.subject_id.in_(subject_ids),
        )
    )
    if from_exam_id is not None:
        wrong = graded.where(Answer.exam_id == from_exam_id, Answer.is_correct.is_(False))
        return set(session.scalars(wrong.with_only_columns(Answer.question_id)))
    latest = (
        graded.ext(distinct_on(Answer.question_id))
        .order_by(
            Answer.question_id,
            Exam.submitted_at.desc(),
            Exam.id.desc(),
            Answer.position.desc(),
        )
        .subquery()
    )
    return set(session.scalars(select(latest.c.question_id).where(latest.c.is_correct.is_(False))))


def retry_units(pool: SubjectPool, mistakes: Collection[str]) -> list[Unit]:
    """The pool's units that hold at least one mistake and sit in no in-progress exam.

    Units are built from the **whole** pool, so a chain keeps its other members.
    """
    return [
        unit
        for unit in build_units(pool.questions)
        if unit.free and any(q.id in mistakes for q in unit.questions)
    ]


def _mistakes_in(units: Sequence[Unit], mistakes: Collection[str]) -> int:
    return sum(1 for unit in units for q in unit.questions if q.id in mistakes)


def build_mistakes(
    pools: Sequence[SubjectPool],
    mistakes: Collection[str],
    n: int,
    history: Mapping[int, TopicHistory],
    seed: int,
) -> list[SubjectBuild]:
    """Up to ``n`` questions holding the user's mistakes, one build per pool (section order).

    Every subject's candidate units are shuffled together with ``Random(seed)``
    and taken while they fit in ``n`` (a unit too big for what is left is
    skipped, never split). Each subject's picks are then ordered as an exam's
    are. ``requested`` is what was taken, so nothing reads as short. The
    targets all have count 0 but keep the user's miss rates for the plan.
    ``SubjectBuild.mistakes`` is the subject's retryable mistakes before the cap.
    """
    rng = Random(seed)
    per_pool = [retry_units(pool, mistakes) for pool in pools]
    candidates = sorted(
        ((index, unit) for index, units in enumerate(per_pool) for unit in units),
        key=lambda pair: pair[1].key,
    )
    rng.shuffle(candidates)
    taken: list[list[Unit]] = [[] for _ in pools]
    total = 0
    for index, unit in candidates:
        if total + unit.size <= n:
            taken[index].append(unit)
            total += unit.size

    builds: list[SubjectBuild] = []
    for pool, units, picked in zip(pools, per_pool, taken, strict=True):
        charged: Counter[int] = Counter()
        for unit in picked:
            charged[unit.topic_id] += unit.size
        builds.append(
            SubjectBuild(
                pool=pool,
                requested=sum(unit.size for unit in picked),
                targets=split_counts(pool.slots, 0, history),
                units=order_units(picked, rng),
                history=history,
                charged=dict(charged),
                mistakes=_mistakes_in(units, mistakes),
            )
        )
    return builds


def mistake_count(session: Session, user_id: str, level_id: int) -> int:
    """How many mistakes across every done exam of the level can be retried now.

    The same count a mistakes plan for the whole level reports as ``mistakes``.
    One query when there are none; otherwise the level's pools are loaded too.
    """
    subjects = list(session.scalars(select(Subject).where(Subject.level_id == level_id)))
    mistakes = mistake_ids(session, user_id, level_id, [s.id for s in subjects])
    if not mistakes:
        return 0
    pools = load_pools(session, user_id, subjects)
    return sum(_mistakes_in(retry_units(pool, mistakes), mistakes) for pool in pools)
