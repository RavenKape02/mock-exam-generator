"""Question reports as the admin pages see them."""

from __future__ import annotations

import datetime as dt
from typing import Annotated

from pydantic import StringConstraints, field_validator

from oplan_api.models.reports import RESOLUTION_NOTE_MAX
from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exams import ExamLevel, SubjectSlug
from oplan_api.schemas.reports import ReportReason, ReportStatus


class AdminReport(ApiModel):
    """One report with enough of its question to triage it.

    ``stem`` is the start of the question on one line. ``openCount`` counts the
    open reports on the same question (this one included, if it is open), so
    the queue shows which questions many students flagged. ``topic`` is the
    topic slug and ``topicName`` its display name. The reporter is not sent.
    """

    id: int
    question_id: str
    level: ExamLevel
    subject: SubjectSlug
    topic: str
    topic_name: str
    stem: str
    reason: ReportReason
    # The student's note, deleted when the report is resolved or dismissed.
    note: str | None
    status: ReportStatus
    open_count: int
    created_at: dt.datetime
    resolved_at: dt.datetime | None
    resolved_by: str | None
    resolution_note: str | None


class AdminReportPage(ApiModel):
    """One page of the report queue, newest first. ``total`` counts every match."""

    items: list[AdminReport]
    total: int
    next_cursor: str | None


class QuestionReports(ApiModel):
    """Every report on one question, newest first, whatever its status."""

    items: list[AdminReport]


class CloseReport(ApiModel):
    """An optional note on how the report was resolved or why it was dismissed."""

    note: (
        Annotated[str, StringConstraints(strip_whitespace=True, max_length=RESOLUTION_NOTE_MAX)]
        | None
    ) = None

    @field_validator("note")
    @classmethod
    def _blank_is_none(cls, note: str | None) -> str | None:
        return note or None
