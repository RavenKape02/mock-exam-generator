"""The exam paper a student answers, and the progress saved while they work.

Nothing here carries a key or explanation, except ``checks``: the practice
answers the student has already locked with Check. An exam's other keys and
explanations leave the server only in its review, after it is submitted. Learn
sends keys with its own questions, but never one that is in the open exam.
"""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import Field, StrictBool, StrictInt, StringConstraints

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.check import CheckResult
from oplan_api.schemas.common import FigureRef, OptionLabel
from oplan_api.schemas.exam_record import ExamRecord
from oplan_api.schemas.exams import SubjectSlug
from oplan_api.schemas.reports import PaperReport

# The language of a question's stem and options; the web app sets ``lang`` from it.
QuestionLanguage = Literal["en", "fil"]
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
    """A question as the student sees it before grading: no key, no explanation.

    ``language`` is the language of the stem and options (``fil`` for Filipino).
    """

    id: str
    topic: str
    passage_id: str | None
    stem: str
    figure: FigureRef | None
    options: list[OptionOut]
    depends_on: str | None
    language: QuestionLanguage


class PaperItem(ApiModel):
    """One numbered question. ``index`` is its 0-based position, ``n`` the number shown.

    ``report`` is the student's open report on the question (made from this
    exam or an earlier one), else null. A closed report is never sent here.
    """

    index: int
    n: int
    subject: SubjectSlug
    question: PaperQuestion
    report: PaperReport | None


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


class ProgressSave(Progress):
    """A progress save, with who sent it so stale saves can be told apart.

    ``tab`` is a random id the page makes when it opens the exam, ``seq`` counts
    up with every save that page sends, and ``baseRev`` is the ``progressRev``
    the page loaded. A save from the tab that saved last is applied only if its
    ``seq`` is newer (an older save that arrives late is skipped). A save from
    any other tab is applied only if nothing was saved since it loaded the
    paper; otherwise it is 409 ``progress_stale``. All three are optional, so
    an older page still saves as before.
    """

    tab: Annotated[str, StringConstraints(min_length=1, max_length=64)] | None = None
    seq: StrictInt | None = Field(default=None, ge=0)
    base_rev: StrictInt | None = Field(default=None, ge=0)


class Paper(ApiModel):
    """Everything the take-exam page needs. Passages are sent once and referenced by id.

    ``progressRev`` counts the progress saves so far; the page sends it back as
    ``baseRev`` (see ``ProgressSave``). ``progressTab`` is the ``tab`` of the page
    that made the last applied save (null before any save), so a page can tell
    whether its on-device backup is at least as new as the server copy.

    ``checks`` are the practice answers already locked with Check, in exam
    order, with their keys and explanations. They come from the server, so
    they win over any saved or on-device answer. A mock's is always empty.
    """

    record: ExamRecord
    sections: list[PaperSection]
    passages: dict[str, PassageOut]
    progress: Progress
    progress_rev: int
    progress_tab: str | None
    checks: list[CheckResult]
