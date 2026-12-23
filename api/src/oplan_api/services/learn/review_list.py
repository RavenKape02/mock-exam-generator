"""The review list: questions a student got wrong, waiting on the ladder.

A wrong answer in an exam, a practice session or a Quick 5 puts a question on
the list; only review answers move it up. Every write compares
``last_answer_at``, so an answer that arrives late never undoes a newer one.
The caller holds the user (``services/user_lock.py``) and commits.
"""

from __future__ import annotations

from collections.abc import Iterable, Sequence
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy import func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from oplan_api.models import Answer, Exam, LearnAnswer, ReviewItem, Subject
from oplan_api.services.learn.ladder import after_right, after_wrong
from oplan_api.services.learn.questions import showable_ids
from oplan_api.services.pool import SubjectPool
from oplan_api.services.timeutil import local_day


def add_wrong(
    session: Session, user_id: str, question_ids: Iterable[str], at: datetime, tz: ZoneInfo
) -> None:
    """Put each question on the first rung, due the day after ``at``.

    A question already on the list, or done with, starts over. A row moved by a
    newer answer stays as it is.
    """
    ids = sorted(set(question_ids))
    if not ids:
        return
    stage, due_on = after_wrong(local_day(at, tz))
    statement = insert(ReviewItem).values(
        [
            {
                "user_id": user_id,
                "question_id": question_id,
                "stage": stage,
                "due_on": due_on,
                "last_answer_at": at,
            }
            for question_id in ids
        ]
    )
    session.execute(
        statement.on_conflict_do_update(
            index_elements=[ReviewItem.user_id, ReviewItem.question_id],
            set_={
                "stage": statement.excluded.stage,
                "due_on": statement.excluded.due_on,
                "last_answer_at": statement.excluded.last_answer_at,
            },
            where=ReviewItem.last_answer_at < statement.excluded.last_answer_at,
        )
    )


def answer_right(
    session: Session, user_id: str, question_id: str, at: datetime, tz: ZoneInfo
) -> None:
    """Move a question that was due one rung up. Before it is due, nothing moves."""
    day = local_day(at, tz)
    item = session.scalar(
        select(ReviewItem)
        .where(
            ReviewItem.user_id == user_id,
            ReviewItem.question_id == question_id,
            ReviewItem.due_on <= day,
            ReviewItem.last_answer_at < at,
        )
        .with_for_update()
        .execution_options(populate_existing=True)
    )
    if item is None:
        return
    item.stage, item.due_on = after_right(item.stage, day)
    item.last_answer_at = at
    session.flush()


def add_exam_mistakes(session: Session, exam: Exam, tz: ZoneInfo) -> None:
    """Put the wrong answers of an exam just submitted on its owner's review list.

    Blanks stay out: one unfinished mock would otherwise add a hundred. Practice
    answers locked with Check are in the exam's saved answers too, so they count.
    """
    if exam.submitted_at is None:
        raise ValueError("the exam is not submitted")
    wrong = session.scalars(
        select(Answer.question_id).where(
            Answer.exam_id == exam.id, Answer.chosen.is_not(None), Answer.is_correct.is_(False)
        )
    )
    add_wrong(session, exam.user_id, wrong, exam.submitted_at, tz)


def day_bounds(day: date, tz: ZoneInfo) -> tuple[datetime, datetime]:
    """The first moment of ``day`` in ``tz``, and of the day after it."""
    return (
        datetime.combine(day, time.min, tzinfo=tz),
        datetime.combine(day + timedelta(days=1), time.min, tzinfo=tz),
    )


def reviewed_today(session: Session, user_id: str, level_id: int, today: date, tz: ZoneInfo) -> int:
    """How many different questions of the level the student reviewed ``today``."""
    start, end = day_bounds(today, tz)
    count = session.scalar(
        select(func.count(LearnAnswer.question_id.distinct()))
        .join(Subject, Subject.id == LearnAnswer.subject_id)
        .where(
            LearnAnswer.user_id == user_id,
            LearnAnswer.kind == "review",
            Subject.level_id == level_id,
            LearnAnswer.answered_at >= start,
            LearnAnswer.answered_at < end,
        )
    )
    return count or 0


def due_ids(session: Session, user_id: str, pools: Sequence[SubjectPool], today: date) -> list[str]:
    """The questions of ``pools`` due by ``today`` that may be shown now, oldest due first.

    One that is retired, or in the student's open exam, is left out but keeps
    its row, so it comes back later (``showable_ids``). The daily cap is the
    caller's.
    """
    shown = showable_ids(pools)
    due = session.scalars(
        select(ReviewItem.question_id)
        .where(ReviewItem.user_id == user_id, ReviewItem.due_on <= today)
        .order_by(ReviewItem.due_on, ReviewItem.last_answer_at, ReviewItem.question_id)
    )
    return [question_id for question_id in due if question_id in shown]
