"""A student's report of a wrong or unclear question, on the wire."""

from __future__ import annotations

import datetime as dt
import uuid
from typing import Annotated, Literal

from pydantic import StringConstraints, field_validator

from oplan_api.models.reports import NOTE_MAX
from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exams import SubjectSlug

# Same values as models.reports.REPORT_REASONS / REPORT_STATUSES (a test keeps them in step).
ReportReason = Literal["answer_key_wrong", "question_error", "unclear", "figure_problem", "other"]
ReportStatus = Literal["open", "resolved", "dismissed"]
# The state of the exam a report came from, as "Your reports" reads it.
ReportExamStatus = Literal["in-progress", "done", "abandoned"]

# Whitespace is trimmed before the length is checked; a blank note is saved as none.
ReportNote = Annotated[str, StringConstraints(strip_whitespace=True, max_length=NOTE_MAX)]


class ReportIn(ApiModel):
    """Report one item of your own exam. A second report changes the open one.

    ``answer_key_wrong`` needs the key seen: a submitted exam, or a checked
    practice item (the router refuses it otherwise).
    """

    reason: ReportReason
    note: ReportNote | None = None

    @field_validator("note")
    @classmethod
    def _blank_is_none(cls, note: str | None) -> str | None:
        return note or None


class MyReport(ApiModel):
    """The caller's latest report on a question: what they said, and what happened to it.

    ``status`` is ``open`` until an admin resolves (fixed) or dismisses (kept
    as it is) the report; ``closedAt`` is then when. ``fixed`` is true only
    for a report resolved because the question was fixed: one resolved before
    that meaning (it may have been right as it was) is ``resolved`` with
    ``fixed`` false, and the student reads that it was checked.
    ``resolutionNote`` is the admin's note to the student: null unless it was
    written for them (``note_shown``) and the report's own exam is done.
    """

    reason: ReportReason
    note: str | None
    reported_at: dt.datetime
    status: ReportStatus
    fixed: bool
    closed_at: dt.datetime | None
    resolution_note: str | None


class PaperReport(ApiModel):
    """The caller's open report on a question, as the exam paper shows it.

    Only what the student wrote and when. It never carries ``status``,
    ``closedAt`` or ``resolutionNote``: a question reported and closed in an
    earlier exam can come back in a new one, and an admin's note such as "Key
    changed to C" must not reach a paper that is still being answered.
    """

    reason: ReportReason
    note: str | None
    reported_at: dt.datetime


class MyReportRow(MyReport):
    """One of the caller's reports in "Your reports", with the exam item it came from.

    ``index`` is the item's 0-based position and ``n`` the number the student
    saw; ``stem`` is the question on one line (``services.text.snippet``).
    ``examStatus`` is the exam's state now: a report can be made while the exam
    is still being taken, and that exam may later be discarded, so only a
    ``done`` exam has a review to link to.
    """

    id: int
    exam_id: uuid.UUID
    exam_status: ReportExamStatus
    index: int
    n: int
    subject: SubjectSlug
    stem: str


class MyReportList(ApiModel):
    """The caller's reports, newest first (the latest 50)."""

    items: list[MyReportRow]
