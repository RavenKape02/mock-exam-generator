"""Exam building on the wire: the plan preview and starting an exam."""

from __future__ import annotations

import uuid
from typing import Literal, Self

from pydantic import Field, StrictBool, model_validator

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.me import QuestionCount
from oplan_api.schemas.usage import Usage

ExamLevel = Literal["college", "high_school"]
ExamType = Literal["full", "subject"]
SubjectSlug = Literal["math", "science", "reading", "language", "english", "abstract"]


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
    questions starting this exam takes from today's limit.
    """

    subjects: list[PlanSubject]
    total: int
    minutes: int
    usage: Usage
    repeats: int
    short_by: int
    charge: int


class CreateExam(ApiModel):
    """Start an exam. ``subject`` is required for a one-subject exam and refused otherwise."""

    level: ExamLevel
    type: ExamType
    subject: SubjectSlug | None = None
    per_subject: QuestionCount
    timed: StrictBool
    # Cloudflare caps tokens at 2048 characters.
    turnstile_token: str = Field(min_length=1, max_length=2048)

    @model_validator(mode="after")
    def _subject_matches_type(self) -> Self:
        if (self.type == "subject") != (self.subject is not None):
            raise ValueError("subject is required for a one-subject exam, and only for one")
        return self


class CreatedExam(ApiModel):
    """The new exam's id, and how many questions short each subject came out (usually 0)."""

    id: uuid.UUID
    short_by: dict[str, int]
