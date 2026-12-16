"""Looking up one participant's exam: which question was number 37?"""

from __future__ import annotations

from typing import Literal

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exam_record import ExamRecord
from oplan_api.schemas.exams import SubjectSlug


class AdminExamItem(ApiModel):
    """One numbered question. ``topic`` is the topic slug saved when the exam was built.

    ``snippet`` is the question's stem on one line, up to about 160 characters.
    """

    n: int
    question_id: str
    subject: SubjectSlug
    topic: str
    is_repeat: bool
    snippet: str


class AdminExam(ApiModel):
    """Any user's exam. ``record`` is null for an abandoned exam, which has no record."""

    record: ExamRecord | None
    status: Literal["in-progress", "done", "abandoned"]
    user_id: str
    items: list[AdminExamItem]
