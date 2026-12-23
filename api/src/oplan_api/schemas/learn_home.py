"""The Learn tab on the wire: today's tasks, the streak and every topic's level."""

from __future__ import annotations

import datetime as dt
import uuid
from typing import Literal

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exams import ExamLevel, SubjectSlug
from oplan_api.schemas.usage import Usage


class LearnStreak(ApiModel):
    """Active days in the streak, over both levels, and whether today is one of them."""

    days: int
    today_done: bool


class ReviewToday(ApiModel):
    """``left`` is how many questions today's review would give now; at most 15 a day."""

    left: int
    done_today: int


class MockToday(ApiModel):
    """Whether it is time for a mock exam. Practice does not count.

    ``openExamId`` is the student's open exam when it is a mock of this level,
    so the task can go on with it.
    """

    due: bool
    done_today: bool
    last_on: dt.date | None
    open_exam_id: uuid.UUID | None


class TopicDone(ApiModel):
    """The latest lesson or Quick 5 finished today.

    ``lessonId`` is null for a Quick 5, and ``size``, how many questions it had
    (it can be fewer than five), is null for a lesson.
    """

    kind: Literal["lesson", "quick5"]
    subject: SubjectSlug
    topic: str
    lesson_id: str | None
    size: int | None


class OpenQuickSet(ApiModel):
    """A Quick 5 from today with ``left`` of its ``size`` questions still to answer."""

    size: int
    left: int


class LearnTopic(ApiModel):
    """One topic's level, from its last 10 answers.

    ``rank`` 0 is the topic to work on first. ``newLeft`` is how many new
    questions a Quick 5 can still take from it. ``openSet`` is the topic's
    half-done Quick 5: it goes on uncharged, also when nothing new is left.
    """

    subject: SubjectSlug
    topic: str
    state: Literal["new", "learning", "good", "mastered"]
    answered: int
    correct: int
    rank: int
    new_left: int
    open_set: OpenQuickSet | None


class LearnHome(ApiModel):
    """Everything the Learn tab needs for one level.

    The streak and the exam date are the student's own, whatever the level.
    ``daysLeft`` is null without an exam date, and once the date has passed.
    ``topics`` has every active topic, in catalog order.
    """

    level: ExamLevel
    streak: LearnStreak
    review: ReviewToday
    mock: MockToday
    topic_done: TopicDone | None
    exam_date: dt.date | None
    days_left: int | None
    topics: list[LearnTopic]
    finished_lessons: list[str]
    usage: Usage
