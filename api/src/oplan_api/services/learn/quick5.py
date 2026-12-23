"""Quick 5: five new questions of one topic, charged to the daily limit.

The set is saved as it is given out, so a refresh, a lost reply or a second
phone goes on with the same questions instead of being charged again. Its keys
go to the phone, so its questions are marked seen at once, in the same
transaction as the charge: they must not come up as new in an exam.

The caller holds the student (``services/user_lock.py``) and commits.
"""

from __future__ import annotations

import uuid
from collections.abc import Container
from datetime import date, datetime
from random import Random
from typing import NamedTuple

from sqlalchemy import and_, exists, select
from sqlalchemy.dialects.postgresql import distinct_on
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import LearnAnswer, LearnFinish, QuickSet, Subject, Topic
from oplan_api.schemas.learn import QuickFive
from oplan_api.services.exam_create import DailyLimitError
from oplan_api.services.learn.questions import load_learn_questions, showable_ids
from oplan_api.services.ordering import order_units
from oplan_api.services.planner import split_counts
from oplan_api.services.pool import SubjectPool, load_pools
from oplan_api.services.seen import mark_seen
from oplan_api.services.selection import SubjectPicker
from oplan_api.services.timeutil import local_day, utc_now
from oplan_api.services.units import Unit, build_units
from oplan_api.services.usage import charge_questions, questions_used, usage_for

QUICK_COUNT = 5
"""Questions in a Quick 5."""


class NoNewQuestionsError(Exception):
    """Every question of the topic has been seen, or is in the student's open exam."""


def fresh_topic_units(pool: SubjectPool, topic_id: int) -> list[Unit]:
    """The topic's units a Quick 5 can give: all new, and small enough to fit in one.

    The topic filter comes first, as in a topic practice (``build_subject``), so a
    chain that starts in another topic is left out.
    """
    units = build_units(q for q in pool.questions if q.topic_id == topic_id)
    return [unit for unit in units if unit.fresh and unit.size <= QUICK_COUNT]


def pick_questions(pool: SubjectPool, topic_id: int, n: int, seed: int) -> list[str]:
    """Up to ``n`` new questions of the topic, in player order. Never a repeat.

    Empty when nothing fits: chained questions are never split.
    """
    rng = Random(seed)
    slots = [slot for slot in pool.slots if slot.topic_id == topic_id]
    picker = SubjectPicker(fresh_topic_units(pool, topic_id), split_counts(slots, n, {}), n, rng)
    picker.fill_fresh()
    picker.cover_shortfall()
    return [q.id for unit in order_units(picker.picked, rng) for q in unit.questions]


def answered_in(session: Session, quick: QuickSet) -> dict[str, bool]:
    """Each question of the set already answered, and whether it was right, in player order."""
    rows = session.execute(
        select(LearnAnswer.question_id, LearnAnswer.is_correct).where(
            LearnAnswer.user_id == quick.user_id, LearnAnswer.set_id == quick.id
        )
    )
    right = {question_id: is_correct for question_id, is_correct in rows}
    return {
        question_id: right[question_id]
        for question_id in quick.question_ids
        if question_id in right
    }


def _still_to_answer(quick: QuickSet, done: Container[str], shown: Container[str]) -> list[str]:
    return [q for q in quick.question_ids if q not in done and q in shown]


class OpenSet(NamedTuple):
    """A set from today that a student can go on with, uncharged."""

    quick: QuickSet
    answered: int
    left: list[str]


def open_sets(
    session: Session,
    user_id: str,
    today: date,
    shown: Container[str],
    topic_id: int | None = None,
) -> dict[int, OpenSet]:
    """The open set of each topic, or of ``topic_id`` only, by topic id. One query.

    That is the topic's newest set, when it is from today, has no saved finish and
    still has a question to answer that may be shown (``shown``).
    """
    newest = (
        select(QuickSet.id)
        .ext(distinct_on(QuickSet.topic_id))
        .where(QuickSet.user_id == user_id)
        .order_by(QuickSet.topic_id, QuickSet.created_at.desc(), QuickSet.id.desc())
    )
    if topic_id is not None:
        newest = newest.where(QuickSet.topic_id == topic_id)
    rows = session.execute(
        select(QuickSet, LearnAnswer.question_id)
        .outerjoin(
            LearnAnswer,
            and_(LearnAnswer.user_id == QuickSet.user_id, LearnAnswer.set_id == QuickSet.id),
        )
        .where(
            QuickSet.user_id == user_id,
            QuickSet.id.in_(newest),
            QuickSet.day == today,
            ~exists().where(LearnFinish.user_id == user_id, LearnFinish.id == QuickSet.id),
        )
    )
    answered: dict[int, tuple[QuickSet, set[str]]] = {}
    for quick, question_id in rows:
        _, done = answered.setdefault(quick.topic_id, (quick, set()))
        if question_id is not None:
            done.add(question_id)
    found = {
        topic: OpenSet(quick, len(done), _still_to_answer(quick, done, shown))
        for topic, (quick, done) in answered.items()
    }
    return {topic: open_set for topic, open_set in found.items() if open_set.left}


def _new_set(
    session: Session,
    user_id: str,
    set_id: uuid.UUID,
    pool: SubjectPool,
    topic: Topic,
    seed: int,
    settings: Settings,
    now: datetime,
) -> QuickSet:
    """Pick, charge, mark seen and save a new set.

    Raises ``DailyLimitError`` when nothing is left today, or not enough for the
    next chained questions, and ``NoNewQuestionsError`` when the topic has nothing
    new. When another request took the limit meanwhile, this rolls back first.
    """
    today = local_day(now, settings.tz)
    used = questions_used(session, user_id, today)
    left = max(settings.daily_limit - used, 0)
    if left == 0:
        raise DailyLimitError(used, 0)
    if not fresh_topic_units(pool, topic.id):
        raise NoNewQuestionsError
    picked = pick_questions(pool, topic.id, min(QUICK_COUNT, left), seed)
    if not picked:
        raise DailyLimitError(used, left)

    if charge_questions(session, user_id, today, len(picked), settings.daily_limit) is None:
        session.rollback()
        used = questions_used(session, user_id, today)
        raise DailyLimitError(used, max(settings.daily_limit - used, 0))
    # By id: each row locks its question, and a bank load locks them in that order.
    mark_seen(session, user_id, sorted(picked), now)
    quick = QuickSet(
        user_id=user_id,
        id=set_id,
        subject_id=topic.subject_id,
        topic_id=topic.id,
        question_ids=picked,
        day=today,
    )
    session.add(quick)
    session.flush()
    return quick


def quick_five(
    session: Session,
    user_id: str,
    set_id: uuid.UUID,
    subject: Subject,
    topic: Topic,
    seed: int,
    settings: Settings,
    now: datetime | None = None,
) -> QuickFive:
    """The set ``set_id``, the topic's unfinished set from today, or a new one, in that order.

    A set returned again holds only what is still to answer. A question that has
    since gone into the open exam, or was retired, is left out with its
    dependents, so its key is not sent again.
    """
    moment = now or utc_now()
    quick = session.get(QuickSet, (user_id, set_id))
    if quick is not None and quick.topic_id != topic.id:
        # The id decides, whatever topic the request names.
        subject = session.get_one(Subject, quick.subject_id)
        topic = session.get_one(Topic, quick.topic_id)
    [pool] = load_pools(session, user_id, [subject])
    shown = showable_ids([pool])
    if quick is None:
        today = local_day(moment, settings.tz)
        started = open_sets(session, user_id, today, shown, topic.id).get(topic.id)
        if started is not None:
            quick = started.quick
        else:
            quick = _new_set(session, user_id, set_id, pool, topic, seed, settings, moment)
    answered = answered_in(session, quick)
    left = _still_to_answer(quick, answered, shown)
    questions, passages = load_learn_questions(session, left, settings)
    return QuickFive(
        id=quick.id,
        subject=subject.slug,
        topic=topic.slug,
        questions=questions,
        passages=passages,
        answered=answered,
        usage=usage_for(session, user_id, settings, moment),
    )
