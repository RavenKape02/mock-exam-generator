"""The review of a graded exam: every question with its key, explanation and the answer given.

This is the only place keys and explanations leave the server for a
student, and only once the exam is done.
"""

from __future__ import annotations

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exam_record import ExamRecord
from oplan_api.schemas.exams import SubjectSlug
from oplan_api.schemas.paper import PaperQuestion, PassageOut
from oplan_api.schemas.reports import MyReport


class ReviewQuestion(PaperQuestion):
    """A question with its key at grading time and its explanation.

    ``explanation`` is null when nobody has written one yet; the web app shows
    "No explanation yet".
    """

    key: str
    explanation: str | None


class ReviewItem(ApiModel):
    """One numbered question, the label chosen (null when blank) and whether it was right.

    ``report`` is the student's open report on this question (made from this
    exam or another one), or null, so the page can show "Reported".
    """

    index: int
    n: int
    subject: SubjectSlug
    question: ReviewQuestion
    chosen: str | None
    correct: bool
    report: MyReport | None


class ReviewSection(ApiModel):
    slug: SubjectSlug
    items: list[ReviewItem]


class Review(ApiModel):
    """The whole graded exam. Passages are sent once and referenced by ``passageId``."""

    record: ExamRecord
    sections: list[ReviewSection]
    passages: dict[str, PassageOut]
