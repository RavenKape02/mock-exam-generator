"""A student's report of a wrong or unclear question, on the wire."""

from __future__ import annotations

import datetime as dt
from typing import Annotated, Literal

from pydantic import StringConstraints, field_validator

from oplan_api.models.reports import NOTE_MAX
from oplan_api.schemas.base import ApiModel

# Same values as models.reports.REPORT_REASONS / REPORT_STATUSES (a test keeps them in step).
ReportReason = Literal["answer_key_wrong", "question_error", "unclear", "figure_problem", "other"]
ReportStatus = Literal["open", "resolved", "dismissed"]

# Whitespace is trimmed before the length is checked; a blank note is saved as none.
ReportNote = Annotated[str, StringConstraints(strip_whitespace=True, max_length=NOTE_MAX)]


class ReportIn(ApiModel):
    """Report one item of your own submitted exam. A second report changes the open one."""

    reason: ReportReason
    note: ReportNote | None = None

    @field_validator("note")
    @classmethod
    def _blank_is_none(cls, note: str | None) -> str | None:
        return note or None


class MyReport(ApiModel):
    """The caller's open report on a question: what they said and when they first said it."""

    reason: ReportReason
    note: str | None
    reported_at: dt.datetime
