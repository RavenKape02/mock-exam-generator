"""An exam as the history, dashboard and results pages see it."""

from __future__ import annotations

import datetime as dt
import uuid
from typing import Any, Literal

from pydantic import SerializerFunctionWrapHandler, model_serializer

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exams import ExamLevel, ExamMode, ExamType, PracticeSource, SubjectSlug

ExamStatus = Literal["in-progress", "done"]

# Keys the TypeScript type marks optional, sent only when they apply.
_IN_PROGRESS_ONLY = ("msLeft", "ms_left")
_PRACTICE_ONLY = {
    "source": ("source",),
    "topic": ("topic",),
    "from_exam": ("fromExam", "from_exam"),
}


class SubjectScore(ApiModel):
    slug: SubjectSlug
    correct: int
    total: int


class TopicScore(ApiModel):
    subject: SubjectSlug
    topic: str
    correct: int
    total: int


class ExamRecord(ApiModel):
    """One exam. Scores are empty while it is in progress.

    ``date`` is the exam day in Manila (the submit day once done, else the
    start day). ``subject`` is sent for one-subject exams only. ``answered``
    counts the questions with an answer: saved so far while in progress, graded
    once done, so the questions left blank are ``questionCount - answered``.
    ``msLeft`` is sent for in-progress exams only, and is null while the timer
    is off.

    ``minutes`` is the time allowed: the sum of the exam's section minutes,
    whether or not the timer is on. ``timedThroughout`` is true when the exam
    started timed and its time limit held to the end (the timer was never
    turned off and the clock was never held past zero), so a label can say
    "Timed" honestly. ``msUsed`` is the time the timed part took, from the time
    left at submit. It is null unless the exam is done, a mock and timed
    throughout, so it never reports a clock the student switched off. A time-up
    submit uses all of ``minutes``.

    ``regraded`` is true when an answer key in this exam was corrected after it
    was submitted and its answers were re-graded, so the scores already use the
    corrected key (``exams.regraded_at`` is set). It is always sent, and is
    false while the exam is in progress.

    ``mode`` is ``'mock'`` or ``'practice'``; for practice ``perSubject`` is the
    total and ``timed`` is false. ``source`` (``'fresh'`` or ``'mistakes'``),
    ``topic`` (the slug of the one topic a fresh practice keeps to) and
    ``fromExam`` (the exam a mistakes practice retries) are sent only when set.
    """

    id: uuid.UUID
    level: ExamLevel
    type: ExamType
    subject: SubjectSlug | None = None
    per_subject: int
    question_count: int
    timed: bool
    timed_throughout: bool
    minutes: int
    status: ExamStatus
    created_at: dt.datetime
    submitted_at: dt.datetime | None
    date: dt.date
    subjects: list[SubjectScore]
    topics: list[TopicScore]
    regraded: bool
    mode: ExamMode
    source: PracticeSource | None = None
    topic: str | None = None
    from_exam: uuid.UUID | None = None
    answered: int | None = None
    ms_left: int | None = None
    ms_used: int | None = None

    @model_serializer(mode="wrap")
    def _drop_unset_optionals(self, handler: SerializerFunctionWrapHandler) -> dict[str, Any]:
        data: dict[str, Any] = handler(self)
        if self.subject is None:
            data.pop("subject", None)
        for field, keys in _PRACTICE_ONLY.items():
            if getattr(self, field) is None:
                for key in keys:
                    data.pop(key, None)
        if self.status != "in-progress":
            for key in _IN_PROGRESS_ONLY:
                data.pop(key, None)
        return data


class ExamList(ApiModel):
    """A page of exams, newest first. ``nextCursor`` is null on the last page."""

    items: list[ExamRecord]
    next_cursor: str | None
