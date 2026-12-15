"""Checking a practice answer: grade one item now and lock it.

A check writes the item's ``answers`` row before the exam is submitted
(``checked_at`` set) and marks its question seen, since the student has now
seen the key. The submit keeps that row and grades only the other items.

The caller locks the exam row first (``exam_or_404(lock=True)``) and commits
after, so a check cannot interleave with a submit or another check. A mock is
refused before anything about its questions is read, so no key can leak.
"""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import Answer, Exam, ExamItem, Question
from oplan_api.schemas.check import CheckResult
from oplan_api.services.seen import mark_seen


class NotPracticeError(Exception):
    """The exam is a mock: its answers only show after it is submitted."""


class ItemNotFoundError(Exception):
    """The exam has no item at that position."""


class NotAnOptionError(ValueError):
    """The chosen label is not one of the question's options."""


def check_item(session: Session, exam: Exam, index: int, chosen: str, now: datetime) -> CheckResult:
    """Grade item ``index`` of the practice ``exam`` with ``chosen`` and lock it.

    Checking an item again returns its first result unchanged, whatever label
    is sent: the answer is locked once checked. The question is read ``FOR
    SHARE`` (as ``load_item_keys`` does at submit), so a key fix either lands
    first and this reads the new key, or waits and then re-grades the row
    written here. The caller commits.
    """
    if exam.mode != "practice":
        raise NotPracticeError
    row = session.execute(
        select(ExamItem.question_id, Question.options, Question.key, Question.explanation)
        .join(Question, Question.id == ExamItem.question_id)
        .where(ExamItem.exam_id == exam.id, ExamItem.position == index)
        .with_for_update(read=True, of=Question)
    ).one_or_none()
    if row is None:
        raise ItemNotFoundError
    question_id, options, key, explanation = row

    existing = session.execute(
        select(Answer.chosen, Answer.key, Answer.is_correct).where(
            Answer.exam_id == exam.id, Answer.position == index
        )
    ).one_or_none()
    if existing is not None:
        return CheckResult(
            index=index,
            chosen=existing.chosen,
            key=existing.key,
            correct=existing.is_correct,
            explanation=explanation,
        )

    if chosen not in {option["label"] for option in options}:
        raise NotAnOptionError(chosen)
    correct = chosen == key
    session.add(
        Answer(
            exam_id=exam.id,
            position=index,
            question_id=question_id,
            chosen=chosen,
            key=key,
            is_correct=correct,
            checked_at=now,
        )
    )
    session.flush()
    mark_seen(session, exam.user_id, [question_id], now)
    return CheckResult(
        index=index, chosen=chosen, key=key, correct=correct, explanation=explanation
    )


def is_checked(session: Session, exam: Exam, index: int) -> bool:
    """Whether item ``index`` of ``exam`` was locked with Check, so the student has seen its key.

    Only a practice session has checked items; a mock never runs the query.
    """
    if exam.mode != "practice":
        return False
    return (
        session.scalar(
            select(Answer.checked_at.is_not(None)).where(
                Answer.exam_id == exam.id, Answer.position == index
            )
        )
        is True
    )


def load_checks(session: Session, exam: Exam) -> list[CheckResult]:
    """The checked answers of an in-progress practice exam, in exam order.

    A mock has none, and the query is not even run for it.
    """
    if exam.mode != "practice":
        return []
    rows = session.execute(
        select(Answer.position, Answer.chosen, Answer.key, Answer.is_correct, Question.explanation)
        .join(Question, Question.id == Answer.question_id)
        .where(Answer.exam_id == exam.id, Answer.checked_at.is_not(None))
        .order_by(Answer.position)
    ).all()
    return [
        CheckResult(index=position, chosen=chosen, key=key, correct=correct, explanation=text)
        for position, chosen, key, correct, text in rows
    ]
