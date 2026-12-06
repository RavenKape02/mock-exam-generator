"""The exam paper a student answers, and the progress saved while they work.

Nothing here carries a question's key or explanation: those only leave the
server in the review, after the exam is submitted.
"""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import Field, StrictBool, StrictInt, StringConstraints

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.common import FigureRef
from oplan_api.schemas.exam_record import ExamRecord
from oplan_api.schemas.exams import SubjectSlug

OptionLabel = Literal["A", "B", "C", "D", "E"]
# More than any exam can hold (six subjects of 60), so oversized bodies fail early.
MAX_ITEMS = 400
# A question id as a client sends it back (real ids are about 30 characters).
QuestionKey = Annotated[str, StringConstraints(max_length=128)]


class OptionOut(ApiModel):
    label: str
    text: str


class PassageOut(ApiModel):
    id: str
    title: str | None
    text: str


class PaperQuestion(ApiModel):
    """A question as the student sees it before grading: no key, no explanation."""

    id: str
    topic: str
    passage_id: str | None
    stem: str
    figure: FigureRef | None
    options: list[OptionOut]
    depends_on: str | None


class PaperItem(ApiModel):
    """One numbered question. ``index`` is its 0-based position, ``n`` the number shown."""

    index: int
    n: int
    subject: SubjectSlug
    question: PaperQuestion


class PaperSection(ApiModel):
    slug: SubjectSlug
    minutes: int
    items: list[PaperItem]


class Progress(ApiModel):
    """Where the student is: answers by question id, flags, the current index and the timer.

    ``PUT /exams/{id}/progress`` takes this object and the paper sends it back.
    A null answer means "left blank" and is dropped when saved. ``msLeft`` is
    null while the timer is off.
    """

    answers: dict[QuestionKey, OptionLabel | None] = Field(
        default_factory=dict, max_length=MAX_ITEMS
    )
    flags: list[QuestionKey] = Field(default_factory=list, max_length=MAX_ITEMS)
    current: StrictInt = Field(default=0, ge=0)
    started_subjects: list[SubjectSlug] = Field(default_factory=list, max_length=6)
    timer_on: StrictBool
    ms_left: StrictInt | None = Field(default=None, ge=0)


class Paper(ApiModel):
    """Everything the take-exam page needs. Passages are sent once and referenced by id."""

    record: ExamRecord
    sections: list[PaperSection]
    passages: dict[str, PassageOut]
    progress: Progress
