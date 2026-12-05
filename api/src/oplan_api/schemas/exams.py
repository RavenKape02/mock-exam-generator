"""Exam building on the wire: the plan preview and starting an exam."""

from __future__ import annotations

from typing import Literal

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.usage import Usage

ExamLevel = Literal["college", "high_school"]
ExamType = Literal["full", "subject"]
SubjectSlug = Literal["math", "science", "reading", "language", "english", "abstract"]


class PlanTopic(ApiModel):
    """How many questions a topic gets.

    ``missed`` is the user's miss rate in the topic, 0 to 1, or null with no answers yet.
    """

    slug: str
    name: str
    count: int
    missed: float | None


class PlanSubject(ApiModel):
    slug: str
    topics: list[PlanTopic]
    total: int
    minutes: int


class ExamPlan(ApiModel):
    """The new-exam page's preview of the split, built the same way ``POST /exams`` builds."""

    subjects: list[PlanSubject]
    total: int
    minutes: int
    usage: Usage
