"""Exam building on the wire: the plan preview and starting an exam."""

from __future__ import annotations

import uuid
from typing import Annotated, Literal, Self

from pydantic import Field, StrictBool, StringConstraints, model_validator

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.me import QuestionCount
from oplan_api.schemas.usage import Usage

ExamLevel = Literal["college", "high_school"]
ExamType = Literal["full", "subject"]
SubjectSlug = Literal["math", "science", "reading", "language", "english", "abstract"]
ExamMode = Literal["mock", "practice"]
PracticeSource = Literal["fresh", "mistakes"]
TopicSlug = Annotated[str, StringConstraints(min_length=1, max_length=64)]
# Total questions in a practice session (``per_subject`` holds the total: one subject).
PRACTICE_COUNTS = (10, 20, 30)


def practice_shape_error(
    *,
    mode: ExamMode,
    source: PracticeSource | None,
    exam_type: ExamType,
    per_subject: int,
    timed: bool,
    topic: str | None,
    from_exam: uuid.UUID | None,
) -> str | None:
    """Why a mock or practice request has the wrong shape, or None when it is fine.

    ``source`` is the practice source after its default (``'fresh'``). Shared by
    ``CreateExam`` and the plan's query parameters, so both refuse the same things.
    """
    if mode == "mock":
        if source is not None or topic is not None or from_exam is not None:
            return "Only practice picks where its questions come from or keeps to one topic."
        return None
    if timed:
        return "Practice has no timer."
    if per_subject not in PRACTICE_COUNTS:
        return "Practice has 10, 20 or 30 questions."
    if source == "fresh":
        if exam_type != "subject":
            return "Pick one subject to practice new questions."
        if from_exam is not None:
            return "Only a mistakes practice comes from an exam."
    elif topic is not None:
        return "A mistakes practice cannot keep to one topic."
    return None


class PlanTopic(ApiModel):
    """How many questions a topic gets.

    ``missed`` is the user's miss rate in the topic, 0 to 1, or null with no answers yet.
    ``unseen`` counts the topic's servable questions the user has never seen and that
    are not in their in-progress exam.
    """

    slug: str
    name: str
    count: int
    missed: float | None
    unseen: int


class PlanSubject(ApiModel):
    """One subject of the plan.

    ``unseen`` is the subject's servable questions the user has never seen and that are
    not in their in-progress exam. ``repeats`` is how many picked questions the user has
    seen before; ``short_by`` is how many fewer than requested the subject could get.
    """

    slug: str
    topics: list[PlanTopic]
    total: int
    minutes: int
    unseen: int
    repeats: int
    short_by: int


class ExamPlan(ApiModel):
    """The new-exam page's preview of the split, built the same way ``POST /exams`` builds.

    ``repeats`` and ``short_by`` are the sums over the subjects. ``charge`` is how many
    questions starting this exam takes from today's limit (0 for an exam that is not
    charged, such as a mistakes practice). For a topic practice only its topic gets a
    count; the subject's other topics are listed with count 0.

    ``mistakes`` is null except for a mistakes practice, where it is how many of the
    user's mistakes in this scope can be retried, before the count cap. Such a plan
    reports ``repeats`` as 0, since every question in it is a retry by design.
    """

    subjects: list[PlanSubject]
    total: int
    minutes: int
    usage: Usage
    repeats: int
    short_by: int
    charge: int
    mistakes: int | None = None


class CreateExam(ApiModel):
    """Start an exam. ``subject`` is required for a one-subject exam and refused otherwise.

    ``mode`` defaults to a mock. A practice session is untimed, has 10, 20 or 30
    questions in all (sent as ``perSubject``), and its ``source`` defaults to
    ``'fresh'``: new questions of one subject, optionally of one ``topic`` (its
    slug). ``fromExam`` names the exam a mistakes practice retries. A mock sends
    none of ``source``, ``topic`` and ``fromExam``.
    """

    level: ExamLevel
    type: ExamType
    subject: SubjectSlug | None = None
    per_subject: QuestionCount
    timed: StrictBool
    mode: ExamMode = "mock"
    source: PracticeSource | None = None
    topic: TopicSlug | None = None
    from_exam: uuid.UUID | None = None
    # Cloudflare caps tokens at 2048 characters.
    turnstile_token: str = Field(min_length=1, max_length=2048)

    @model_validator(mode="after")
    def _subject_matches_type(self) -> Self:
        if (self.type == "subject") != (self.subject is not None):
            raise ValueError("subject is required for a one-subject exam, and only for one")
        return self

    @model_validator(mode="after")
    def _practice_shape(self) -> Self:
        if self.mode == "practice" and self.source is None:
            self.source = "fresh"
        error = practice_shape_error(
            mode=self.mode,
            source=self.source,
            exam_type=self.type,
            per_subject=self.per_subject,
            timed=self.timed,
            topic=self.topic,
            from_exam=self.from_exam,
        )
        if error is not None:
            raise ValueError(error)
        return self


class CreatedExam(ApiModel):
    """The new exam's id, and how many questions short each subject came out (usually 0)."""

    id: uuid.UUID
    short_by: dict[str, int]
