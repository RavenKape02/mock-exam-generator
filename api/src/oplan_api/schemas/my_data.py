"""The file behind "Download my data": what the server stores about one account.

It lives apart from ``schemas/me.py`` because it is built from the exam and
report schemas, which themselves import ``schemas.me``.
"""

from __future__ import annotations

import datetime as dt
import uuid
from typing import Literal

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exam_record import ExamRecord
from oplan_api.schemas.exams import ExamLevel, ExamMode, ExamType, PracticeSource, SubjectSlug
from oplan_api.schemas.me import UserSettings
from oplan_api.schemas.reports import MyReport


class ExportAccount(ApiModel):
    """When the account was first and last used, its test-account mark and its settings."""

    created_at: dt.datetime
    last_active_at: dt.datetime
    is_test_account: bool
    settings: UserSettings


class ExportAnswer(ApiModel):
    """One graded answer of a submitted exam. ``chosen`` is null when it was left blank.

    ``n`` is the number the student saw and ``topic`` the topic slug the exam was
    built with. The right answer itself is left out: like the question text, it is
    bank content, and the review of the exam shows it.
    """

    n: int
    subject: SubjectSlug
    topic: str
    question_id: str
    chosen: str | None
    correct: bool
    flagged: bool


class ExportExam(ApiModel):
    """One exam as History and Results show it. ``answers`` is empty until it is submitted."""

    record: ExamRecord
    answers: list[ExportAnswer]


class ExportDiscardedExam(ApiModel):
    """An exam the student discarded. It was never graded, so it has no record or answers.

    The setup fields mean what they do in ``ExamRecord``. ``source``, ``topic`` and
    ``fromExam`` are null unless a practice session set them.
    """

    id: uuid.UUID
    level: ExamLevel
    type: ExamType
    subject: SubjectSlug | None
    mode: ExamMode
    source: PracticeSource | None
    topic: str | None
    from_exam: uuid.UUID | None
    per_subject: int
    question_count: int
    timed: bool
    created_at: dt.datetime
    discarded_at: dt.datetime


class ExportUsageDay(ApiModel):
    """Questions started on one day (Philippine time)."""

    day: dt.date
    questions: int


class ExportSeen(ApiModel):
    question_id: str
    first_seen_at: dt.datetime
    last_seen_at: dt.datetime
    times_seen: int


class ExportSaved(ApiModel):
    """A saved question, with the exam it was first saved from."""

    question_id: str
    exam_id: uuid.UUID
    saved_at: dt.datetime


class ExportReport(MyReport):
    """One of the student's reports, with the same outcome fields "Your reports" shows.

    ``resolutionNote`` follows the same rule (``MyReport``): a note written for
    admins only, or one about an exam not submitted, is null here too.
    """

    question_id: str
    exam_id: uuid.UUID


class ExportReview(ApiModel):
    """A question on the review list. ``dueOn`` is null once it is done with (stage 3)."""

    question_id: str
    stage: int
    due_on: dt.date | None
    last_answer_at: dt.datetime


class ExportQuickSet(ApiModel):
    """A Quick 5 as it was given out."""

    id: uuid.UUID
    subject: SubjectSlug
    topic: str
    question_ids: list[str]
    created_at: dt.datetime


LearnKind = Literal["review", "quick5", "lesson"]


class ExportLearnAnswer(ApiModel):
    """One answer given in Learn.

    A lesson step has ``lessonId`` and ``stepId``; the others have ``questionId``
    and ``chosen``. ``chosen`` is null while the question is in the student's open
    exam. ``correct`` stays: alone it does not give the key, and Quick 5 shows it too.
    """

    kind: LearnKind
    subject: SubjectSlug
    topic: str
    question_id: str | None
    lesson_id: str | None
    step_id: str | None
    chosen: str | None
    correct: bool
    answered_at: dt.datetime


class ExportLearnFinish(ApiModel):
    """A finished lesson, Quick 5 or Daily review. A Daily review has no subject or topic."""

    kind: LearnKind
    level: ExamLevel
    subject: SubjectSlug | None
    topic: str | None
    lesson_id: str | None
    finished_at: dt.datetime


class MyData(ApiModel):
    """Everything in the download. Every list is newest first."""

    exported_at: dt.datetime
    about: str
    account: ExportAccount
    exams: list[ExportExam]
    discarded_exams: list[ExportDiscardedExam]
    usage: list[ExportUsageDay]
    seen_questions: list[ExportSeen]
    saved_questions: list[ExportSaved]
    reports: list[ExportReport]
    reviews: list[ExportReview]
    quick_sets: list[ExportQuickSet]
    learn_answers: list[ExportLearnAnswer]
    learn_finishes: list[ExportLearnFinish]
