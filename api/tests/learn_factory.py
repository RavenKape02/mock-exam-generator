"""Made-up Learn rows and requests for the Learn tests."""

from __future__ import annotations

import uuid
from collections.abc import Sequence
from datetime import date, datetime
from typing import Any

from sqlalchemy.orm import Session

from oplan_api.models import LearnAnswer, LearnFinish, Question, QuickSet, ReviewItem, Topic, User
from oplan_api.services.timeutil import local_day, utc_now
from tests.conftest import make_settings

TZ = make_settings().tz


def today() -> date:
    """Today in Manila."""
    return local_day(utc_now(), TZ)


def make_review(
    session: Session, user: User, question: Question, due_on: date | None = None, **fields: Any
) -> ReviewItem:
    """A question on the review list, at the first rung and due today unless told.

    At stage 3 (done) it has no due date unless one is given.
    """
    values: dict[str, Any] = {
        "stage": 0,
        "due_on": due_on if fields.get("stage") == 3 else due_on or today(),
        "last_answer_at": datetime(2026, 1, 1, tzinfo=TZ),
    }
    values.update(fields)
    item = ReviewItem(user_id=user.clerk_id, question_id=question.id, **values)
    session.add(item)
    session.flush()
    return item


def make_set(
    session: Session, user: User, topic: Topic, questions: Sequence[Question], **fields: Any
) -> QuickSet:
    """A Quick 5 given out today, unless told."""
    values: dict[str, Any] = {"id": uuid.uuid4(), "day": today()}
    values.update(fields)
    quick = QuickSet(
        user_id=user.clerk_id,
        subject_id=topic.subject_id,
        topic_id=topic.id,
        question_ids=[q.id for q in questions],
        **values,
    )
    session.add(quick)
    session.flush()
    return quick


def make_answer(
    session: Session, user: User, question: Question, chosen: str = "B", **fields: Any
) -> LearnAnswer:
    """A graded Learn answer to a bank question: a review given now, unless told."""
    values: dict[str, Any] = {"id": uuid.uuid4(), "kind": "review", "answered_at": utc_now()}
    values.update(fields)
    answer = LearnAnswer(
        user_id=user.clerk_id,
        subject_id=question.subject_id,
        topic_id=question.topic_id,
        question_id=question.id,
        chosen=chosen,
        is_correct=chosen == question.key,
        **values,
    )
    session.add(answer)
    session.flush()
    return answer


def make_lesson_answer(session: Session, user: User, topic: Topic, **fields: Any) -> LearnAnswer:
    """A right answer to one lesson step, given now, unless told."""
    values: dict[str, Any] = {
        "id": uuid.uuid4(),
        "lesson_id": "college/math/algebra/1-like-terms",
        "step_id": "s1",
        "is_correct": True,
        "answered_at": utc_now(),
    }
    values.update(fields)
    answer = LearnAnswer(
        user_id=user.clerk_id,
        kind="lesson",
        subject_id=topic.subject_id,
        topic_id=topic.id,
        **values,
    )
    session.add(answer)
    session.flush()
    return answer


def make_finish(
    session: Session, user: User, level_id: int, topic: Topic | None = None, **fields: Any
) -> LearnFinish:
    """A finish given now: a Quick 5 of ``topic``, or a Daily review without one."""
    values: dict[str, Any] = {
        "id": uuid.uuid4(),
        "kind": "review" if topic is None else "quick5",
        "finished_at": utc_now(),
    }
    values.update(fields)
    finish = LearnFinish(
        user_id=user.clerk_id,
        level_id=level_id,
        subject_id=topic.subject_id if topic is not None else None,
        topic_id=topic.id if topic is not None else None,
        **values,
    )
    session.add(finish)
    session.flush()
    return finish
