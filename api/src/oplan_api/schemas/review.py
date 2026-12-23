"""The review of a graded exam: every question with its key, explanation and the answer given.

An exam's keys and explanations leave the server only here, once the exam is
done (a practice Check shows one answer early). Learn sends its own questions
with their keys (``schemas/learn.py``), never one from the student's open exam.
"""

from __future__ import annotations

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exam_record import ExamRecord
from oplan_api.schemas.exams import SubjectSlug
from oplan_api.schemas.paper import PaperQuestion, PassageOut
from oplan_api.schemas.reports import MyReport


class ReviewQuestion(PaperQuestion):
    """A question with the key its answer is graded against, and its explanation.

    ``key`` is the answer's key (``answers.key``): the key at grading time, or
    the corrected key once a key fix re-graded the answer, so it always agrees
    with ``correct`` and the score. ``explanation`` is null when nobody has
    written one yet; the web app shows "No explanation yet".

    ``source`` is the slug of the reviewer the question comes from
    (``sources.slug``, e.g. ``pisay1``), or null for a question that is not from
    one. The web app turns it into a credit line. The paper never carries it.
    """

    key: str
    explanation: str | None
    source: str | None


class ReviewItem(ApiModel):
    """One numbered question, the label chosen (null when blank) and whether it was right.

    ``report`` is the student's latest report on this question (made from this
    exam or another one; an open one wins), or null, so the page can show
    "Reported" or what an admin did about it.

    ``originalKey`` is the key this answer was first graded with, sent only when
    the key was corrected after the exam and the answer re-graded (null
    otherwise); ``question.key`` is then the corrected key. ``editedAfter`` is
    true when the question was edited after the exam was submitted and its key
    was not corrected, so it may look different from what the student saw. Both
    belong to this answer, not to the question, so they live on the item.

    ``flagged`` is true when the student had flagged the question when the
    exam was submitted (always false for exams submitted before flags were kept).
    ``saved`` is true when the student has this question in their saved
    questions, saved from this exam or another one.
    """

    index: int
    n: int
    subject: SubjectSlug
    question: ReviewQuestion
    chosen: str | None
    correct: bool
    flagged: bool
    saved: bool
    original_key: str | None
    edited_after: bool
    report: MyReport | None


class ReviewSection(ApiModel):
    slug: SubjectSlug
    items: list[ReviewItem]


class Review(ApiModel):
    """The whole graded exam. Passages are sent once and referenced by ``passageId``."""

    record: ExamRecord
    sections: list[ReviewSection]
    passages: dict[str, PassageOut]
