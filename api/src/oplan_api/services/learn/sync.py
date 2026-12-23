"""Saving what the phone sends: answers and finishes, in batches it can safely send again.

Each item has an id made on the phone, so a repeat is found and reported as
saved. Bank questions are graded here from the option chosen. A lesson step's
result is taken as sent, because lessons live in the web app and it only
affects the student's own streak.

The phone's clock is not trusted, only the time between an answer and the send:
an item is stored at ``now`` less that age (see ``stored_time``).

The caller holds the student (``services/user_lock.py``) and commits. The
questions are then locked by id, before any review row, as everywhere else.
"""

from __future__ import annotations

import uuid
from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from typing import Any
from zoneinfo import ZoneInfo

from sqlalchemy import Row, func, select, tuple_
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from oplan_api.models import (
    LearnAnswer,
    LearnFinish,
    Level,
    Question,
    QuickSet,
    ReviewItem,
    Subject,
    Topic,
)
from oplan_api.schemas.learn import (
    LessonAnswerIn,
    LessonFinishIn,
    QuickAnswerIn,
    QuickFinishIn,
    RejectCode,
    Rejected,
    ReviewAnswerIn,
    ReviewFinishIn,
    SyncIn,
    SyncOut,
)
from oplan_api.services.learn.review_list import add_wrong, answer_right, day_bounds
from oplan_api.services.timeutil import local_day, utc_now

# The oldest an item can be, however long the phone was offline.
MAX_AGE = timedelta(days=7)
# Answers and finishes kept per student and day. A real student never gets near it; it
# keeps a script from filling the shared database.
DAILY_ROWS = 1000


class _RejectedError(Exception):
    """This item can never be saved."""

    def __init__(self, code: RejectCode) -> None:
        self.code: RejectCode = code
        super().__init__(code)


@dataclass(frozen=True, slots=True)
class _LessonTopic:
    level_id: int
    subject_id: int
    topic_id: int


def stored_time(now: datetime, sent_at: datetime, at: datetime) -> datetime:
    """When the item happened, from its age when it was sent: 0 to 7 days before ``now``.

    Both times come from the same phone, so a wrong clock cancels out. The age is
    cut before it is used, so an absurd clock cannot give an impossible date.
    """
    return now - min(max(sent_at - at, timedelta(0)), MAX_AGE)


def _topic_path(lesson_id: str) -> tuple[str, str, str]:
    level, subject, topic, _ = lesson_id.split("/")
    return level, subject, topic


class _Batch:
    """One batch being saved, with everything it needs read up front."""

    def __init__(
        self, session: Session, user_id: str, batch: SyncIn, tz: ZoneInfo, now: datetime
    ) -> None:
        self.session = session
        self.user_id = user_id
        self.tz = tz
        self.now = now
        self.sent_at = batch.sent_at
        self.answer_rows: list[dict[str, Any]] = []
        self.finish_rows: list[dict[str, Any]] = []

        reviews = [a for a in batch.answers if isinstance(a, ReviewAnswerIn)]
        quick = [a for a in batch.answers if isinstance(a, QuickAnswerIn)]
        lessons = [
            item
            for item in (*batch.answers, *batch.finishes)
            if isinstance(item, LessonAnswerIn | LessonFinishIn)
        ]
        set_ids = {a.set_id for a in quick}
        set_ids |= {f.id for f in batch.finishes if isinstance(f, QuickFinishIn)}

        # First, so every question is held before any review row (the lock order).
        self.questions = self._lock_questions({a.question_id for a in (*reviews, *quick)})
        self.answer_ids = self._stored(LearnAnswer, {a.id for a in batch.answers})
        self.finish_ids = self._stored(LearnFinish, {f.id for f in batch.finishes})
        self.room = DAILY_ROWS - self._rows_today()
        self.sets = self._load_sets(set_ids)
        self.in_set_done = self._answered_in(set_ids)
        reviewed_ids = {a.question_id for a in reviews}
        self.on_list = set(
            session.scalars(
                select(ReviewItem.question_id).where(
                    ReviewItem.user_id == user_id, ReviewItem.question_id.in_(reviewed_ids)
                )
            )
        )
        self.reviewed = self._review_days(reviewed_ids)
        self.lesson_topics = self._load_topics({_topic_path(item.lesson_id) for item in lessons})
        self.level_ids = {
            slug: level_id for slug, level_id in session.execute(select(Level.slug, Level.id))
        }

    # --- Reading ---

    def _lock_questions(self, ids: set[str]) -> dict[str, Row[Any]]:
        """The questions with their keys, held ``FOR SHARE`` until the commit.

        A key fix either finished before, and its key is read here, or waits and
        then re-marks what this batch saved.
        """
        rows = self.session.execute(
            select(
                Question.id, Question.subject_id, Question.topic_id, Question.options, Question.key
            )
            .where(Question.id.in_(ids))
            .order_by(Question.id)
            .with_for_update(read=True)
        )
        return {row.id: row for row in rows}

    def _stored(
        self, model: type[LearnAnswer] | type[LearnFinish], ids: Iterable[uuid.UUID]
    ) -> set[uuid.UUID]:
        return set(
            self.session.scalars(
                select(model.id).where(model.user_id == self.user_id, model.id.in_(ids))
            )
        )

    def _rows_today(self) -> int:
        start, _ = day_bounds(local_day(self.now, self.tz), self.tz)
        return sum(
            self.session.scalar(
                select(func.count())
                .select_from(model)
                .where(model.user_id == self.user_id, model.created_at >= start)
            )
            or 0
            for model in (LearnAnswer, LearnFinish)
        )

    def _load_sets(self, ids: set[uuid.UUID]) -> dict[uuid.UUID, Row[Any]]:
        rows = self.session.execute(
            select(
                QuickSet.id,
                QuickSet.subject_id,
                QuickSet.topic_id,
                QuickSet.question_ids,
                Subject.level_id,
            )
            .join(Subject, Subject.id == QuickSet.subject_id)
            .where(QuickSet.user_id == self.user_id, QuickSet.id.in_(ids))
        )
        return {row.id: row for row in rows}

    def _answered_in(self, set_ids: set[uuid.UUID]) -> set[tuple[uuid.UUID, str]]:
        rows = self.session.execute(
            select(LearnAnswer.set_id, LearnAnswer.question_id).where(
                LearnAnswer.user_id == self.user_id, LearnAnswer.set_id.in_(set_ids)
            )
        )
        return {(set_id, question_id) for set_id, question_id in rows}

    def _review_days(self, question_ids: set[str]) -> set[tuple[str, date]]:
        """The questions already reviewed, each with the day."""
        rows = self.session.execute(
            select(LearnAnswer.question_id, LearnAnswer.answered_at).where(
                LearnAnswer.user_id == self.user_id,
                LearnAnswer.kind == "review",
                LearnAnswer.question_id.in_(question_ids),
            )
        )
        return {(question_id, local_day(at, self.tz)) for question_id, at in rows}

    def _load_topics(
        self, paths: set[tuple[str, str, str]]
    ) -> dict[tuple[str, str, str], _LessonTopic]:
        """The topic of each lesson. One switched off meanwhile still counts."""
        if not paths:
            return {}
        rows = self.session.execute(
            select(Level.slug, Subject.slug, Topic.slug, Level.id, Subject.id, Topic.id)
            .join(Subject, Subject.level_id == Level.id)
            .join(Topic, Topic.subject_id == Subject.id)
            .where(tuple_(Level.slug, Subject.slug, Topic.slug).in_(paths))
        )
        return {
            (level, subject, topic): _LessonTopic(level_id, subject_id, topic_id)
            for level, subject, topic, level_id, subject_id, topic_id in rows
        }

    # --- Saving, one item at a time ---

    def answer(self, item: ReviewAnswerIn | QuickAnswerIn | LessonAnswerIn) -> None:
        """Save one answer. A repeat, a second answer or one past the ceiling adds nothing.

        Raises ``_RejectedError`` when it can never be saved.
        """
        if item.id in self.answer_ids or self.room <= 0:
            return
        at = stored_time(self.now, self.sent_at, item.at)
        row: dict[str, Any] = {
            "user_id": self.user_id,
            "id": item.id,
            "kind": item.kind,
            "question_id": None,
            "set_id": None,
            "lesson_id": None,
            "step_id": None,
            "chosen": None,
            "answered_at": at,
        }
        if isinstance(item, LessonAnswerIn):
            topic = self._lesson_topic(item.lesson_id)
            row |= {
                "subject_id": topic.subject_id,
                "topic_id": topic.topic_id,
                "lesson_id": item.lesson_id,
                "step_id": item.step_id,
                "is_correct": item.correct,
            }
        else:
            question = self._question(item)
            if not self._is_first(item, at):
                return
            row |= {
                "subject_id": question.subject_id,
                "topic_id": question.topic_id,
                "question_id": item.question_id,
                "chosen": item.chosen,
                "is_correct": item.chosen == question.key,
            }
            if isinstance(item, QuickAnswerIn):
                row["set_id"] = item.set_id
            self._move(item, row["is_correct"], at)
        self.answer_rows.append(row)
        self.answer_ids.add(item.id)
        self.room -= 1

    def finish(self, item: ReviewFinishIn | QuickFinishIn | LessonFinishIn) -> None:
        """Save one finish, by the same rules as ``answer``."""
        if item.id in self.finish_ids or self.room <= 0:
            return
        row: dict[str, Any] = {
            "user_id": self.user_id,
            "id": item.id,
            "kind": item.kind,
            "subject_id": None,
            "topic_id": None,
            "lesson_id": None,
            "finished_at": stored_time(self.now, self.sent_at, item.at),
        }
        if isinstance(item, ReviewFinishIn):
            row["level_id"] = self.level_ids[item.level]
        else:
            if isinstance(item, LessonFinishIn):
                place: Any = self._lesson_topic(item.lesson_id)
                row["lesson_id"] = item.lesson_id
            else:
                place = self._set(item.id)
            row |= {
                "level_id": place.level_id,
                "subject_id": place.subject_id,
                "topic_id": place.topic_id,
            }
        self.finish_rows.append(row)
        self.finish_ids.add(item.id)
        self.room -= 1

    def _lesson_topic(self, lesson_id: str) -> _LessonTopic:
        topic = self.lesson_topics.get(_topic_path(lesson_id))
        if topic is None:
            raise _RejectedError("unknown_topic")
        return topic

    def _set(self, set_id: uuid.UUID) -> Row[Any]:
        quick = self.sets.get(set_id)
        if quick is None:
            raise _RejectedError("unknown_set")
        return quick

    def _question(self, item: ReviewAnswerIn | QuickAnswerIn) -> Row[Any]:
        """The question answered, if it was given to this student and has that option.

        A question retired since it was given, or put in an open exam, still counts.
        """
        if isinstance(item, QuickAnswerIn):
            if item.question_id not in self._set(item.set_id).question_ids:
                raise _RejectedError("not_in_set")
        elif item.question_id not in self.on_list:
            raise _RejectedError("not_on_list")
        question = self.questions[item.question_id]
        if item.chosen not in {option["label"] for option in question.options}:
            raise _RejectedError("not_an_option")
        return question

    def _is_first(self, item: ReviewAnswerIn | QuickAnswerIn, at: datetime) -> bool:
        """Whether this is the first answer to the question in its set, or in today's review.

        So two phones, or a reload, cannot fill a topic's level with one question.
        """
        if isinstance(item, QuickAnswerIn):
            mark: tuple[Any, Any] = (item.set_id, item.question_id)
            done: set[Any] = self.in_set_done
        else:
            mark = (item.question_id, local_day(at, self.tz))
            done = self.reviewed
        if mark in done:
            return False
        done.add(mark)
        return True

    def _move(self, item: ReviewAnswerIn | QuickAnswerIn, is_correct: bool, at: datetime) -> None:
        """Move the question on the review list. Only a right review answer moves it up."""
        if not is_correct:
            add_wrong(self.session, self.user_id, [item.question_id], at, self.tz)
        elif isinstance(item, ReviewAnswerIn):
            answer_right(self.session, self.user_id, item.question_id, at, self.tz)

    def write(self) -> None:
        """Insert the new rows. The review list has moved already (the lock order)."""
        for model, rows in ((LearnAnswer, self.answer_rows), (LearnFinish, self.finish_rows)):
            if rows:
                self.session.execute(insert(model).values(rows).on_conflict_do_nothing())


def save_batch(
    session: Session, user_id: str, batch: SyncIn, tz: ZoneInfo, now: datetime | None = None
) -> SyncOut:
    """Save the batch's answers in the order sent, then its finishes.

    Every id sent comes back in exactly one list.
    """
    saving = _Batch(session, user_id, batch, tz, now or utc_now())
    outcomes: dict[uuid.UUID, RejectCode | None] = {}
    for save, items in ((saving.answer, batch.answers), (saving.finish, batch.finishes)):
        for item in items:
            try:
                save(item)
            except _RejectedError as exc:
                outcomes.setdefault(item.id, exc.code)
            else:
                outcomes.setdefault(item.id, None)
    saving.write()
    return SyncOut(
        saved=[item_id for item_id, code in outcomes.items() if code is None],
        rejected=[Rejected(id=item_id, code=code) for item_id, code in outcomes.items() if code],
    )
