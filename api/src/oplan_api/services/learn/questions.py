"""Bank questions as Learn shows them: with their key, so feedback on the phone is instant.

A mock or practice paper never carries a key, so a question in the student's
open exam must never pass through here: callers keep to ``showable_ids``.
"""

from __future__ import annotations

from collections.abc import Mapping, Sequence

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import Figure, Passage, Question, Source, Subject, Topic
from oplan_api.schemas.learn import LearnQuestion
from oplan_api.schemas.paper import PassageOut
from oplan_api.schemas.review import ReviewQuestion
from oplan_api.services.pool import SubjectPool
from oplan_api.services.review import review_question
from oplan_api.services.units import PoolQuestion


def _is_showable(question: PoolQuestion, by_id: Mapping[str, PoolQuestion]) -> bool:
    """Whether the question and every parent above it are servable and not in the open exam."""
    visited: set[str] = set()
    current: PoolQuestion | None = question
    while current is not None:
        if current.blocked or current.id in visited:
            return False
        if current.depends_on is None:
            return True
        visited.add(current.id)
        current = by_id.get(current.depends_on)
    return False


def showable_ids(pools: Sequence[SubjectPool]) -> set[str]:
    """The questions of ``pools`` that may be shown with their keys right now.

    The pools hold only servable questions. Left out are those in the student's
    open exam, and any question with a parent, at any depth, that is in the open
    exam or not servable: the parent is shown with it, key and all.
    """
    by_id = {question.id: question for pool in pools for question in pool.questions}
    return {question.id for question in by_id.values() if _is_showable(question, by_id)}


def parent_ids(session: Session, ids: Sequence[str]) -> dict[str, str]:
    """Each question's parent, for ``ids`` and every question above them."""
    chain = select(Question.id, Question.depends_on).where(Question.id.in_(ids)).cte(recursive=True)
    # UNION drops repeats, so even a depends_on loop ends.
    chain = chain.union(
        select(Question.id, Question.depends_on).join(chain, Question.id == chain.c.depends_on)
    )
    rows = session.execute(select(chain.c.id, chain.c.depends_on))
    return {question_id: parent for question_id, parent in rows if parent is not None}


def ancestors(question_id: str, parents: Mapping[str, str]) -> list[str]:
    """The questions ``question_id`` depends on, root first."""
    above: list[str] = []
    current = parents.get(question_id)
    while current is not None and current != question_id and current not in above:
        above.append(current)
        current = parents.get(current)
    return above[::-1]


def load_learn_questions(
    session: Session, ids: Sequence[str], settings: Settings
) -> tuple[list[LearnQuestion], dict[str, PassageOut]]:
    """The questions ``ids`` in that order, each with its parents, and every passage they use.

    Three queries, however many questions. The caller has checked that each may
    be shown (``showable_ids``).
    """
    if not ids:
        return [], {}
    parents = parent_ids(session, ids)
    rows = session.execute(
        select(Question, Topic.slug, Subject.slug, Figure, Source.slug)
        .join(Topic, Topic.id == Question.topic_id)
        .join(Subject, Subject.id == Question.subject_id)
        .outerjoin(Figure, Figure.id == Question.figure_id)
        .outerjoin(Source, Source.id == Question.source_id)
        .where(Question.id.in_({*ids, *parents.values()}))
    ).all()
    shown: dict[str, ReviewQuestion] = {}
    subjects: dict[str, str] = {}
    for question, topic, subject, figure, source in rows:
        subjects[question.id] = subject
        shown[question.id] = review_question(
            question, topic, figure, source, question.key, settings.figures_base_url
        )
    questions = [
        LearnQuestion(
            **dict(shown[question_id]),
            subject=subjects[question_id],
            before=[shown[parent] for parent in ancestors(question_id, parents)],
        )
        for question_id in ids
    ]
    passage_ids = {q.passage_id for q in shown.values() if q.passage_id is not None}
    passages = (
        session.scalars(select(Passage).where(Passage.id.in_(passage_ids))).all()
        if passage_ids
        else []
    )
    return questions, {p.id: PassageOut(id=p.id, title=p.title, text=p.text) for p in passages}
