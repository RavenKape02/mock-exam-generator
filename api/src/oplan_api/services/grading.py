"""Grading a submitted exam against the items saved when it was built.

Each item is graded against its question's key *now*, and that key is copied
into ``answers.key``, so a later admin fix to a key does not change old scores.
A blank, or a label that is not one of the question's options, is wrong.
"""

from __future__ import annotations

import uuid
from collections.abc import Mapping, Sequence
from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import Answer, ExamItem, Question


@dataclass(frozen=True, slots=True)
class ItemKey:
    """One exam item with what grading needs from its question."""

    position: int
    question_id: str
    subject_id: int
    topic_id: int  # the topic snapshot from build time
    labels: frozenset[str]
    key: str


@dataclass(frozen=True, slots=True)
class GradedItem:
    """One graded item. ``chosen`` is None when the question was left blank."""

    position: int
    question_id: str
    subject_id: int
    topic_id: int
    chosen: str | None
    key: str
    is_correct: bool


def load_item_keys(session: Session, exam_id: uuid.UUID) -> list[ItemKey]:
    """The exam's items in order, with each question's option labels and current key."""
    rows = session.execute(
        select(
            ExamItem.position,
            ExamItem.question_id,
            ExamItem.subject_id,
            ExamItem.topic_id,
            Question.options,
            Question.key,
        )
        .join(Question, Question.id == ExamItem.question_id)
        .where(ExamItem.exam_id == exam_id)
        .order_by(ExamItem.position)
    ).all()
    return [
        ItemKey(
            position=position,
            question_id=question_id,
            subject_id=subject_id,
            topic_id=topic_id,
            labels=frozenset(option["label"] for option in options),
            key=key,
        )
        for position, question_id, subject_id, topic_id, options, key in rows
    ]


def grade_items(items: Sequence[ItemKey], answers: Mapping[str, str | None]) -> list[GradedItem]:
    """Grade every item against ``answers`` (question id -> label).

    Answers for questions outside the exam are ignored. An answer that is not
    one of the question's labels counts as blank, and blanks are wrong.
    """
    graded = []
    for item in items:
        label = answers.get(item.question_id)
        chosen = label if label in item.labels else None
        graded.append(
            GradedItem(
                position=item.position,
                question_id=item.question_id,
                subject_id=item.subject_id,
                topic_id=item.topic_id,
                chosen=chosen,
                key=item.key,
                is_correct=chosen is not None and chosen == item.key,
            )
        )
    return graded


def save_answers(session: Session, exam_id: uuid.UUID, graded: Sequence[GradedItem]) -> None:
    """Insert one ``answers`` row per graded item. The caller commits."""
    session.add_all(
        Answer(
            exam_id=exam_id,
            position=item.position,
            question_id=item.question_id,
            chosen=item.chosen,
            key=item.key,
            is_correct=item.is_correct,
        )
        for item in graded
    )
    session.flush()
