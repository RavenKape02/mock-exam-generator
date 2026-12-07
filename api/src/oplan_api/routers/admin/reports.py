"""Students' question reports: the queue, one question's reports, resolve and dismiss."""

from __future__ import annotations

from typing import Annotated, Literal

from fastapi import APIRouter, Path, Query

from oplan_api.auth.deps import AdminUser
from oplan_api.db import DbSession
from oplan_api.errors import AppError
from oplan_api.models import Question
from oplan_api.schemas.admin.reports import (
    AdminReport,
    AdminReportPage,
    CloseReport,
    QuestionReports,
)
from oplan_api.schemas.exams import ExamLevel
from oplan_api.schemas.reports import ReportReason, ReportStatus
from oplan_api.services.admin.question_list import CursorError
from oplan_api.services.admin.reports import (
    ReportClosedError,
    ReportFilter,
    close_report,
    decode_report_cursor,
    list_reports,
    load_report,
    locked_report,
    reports_for_question,
)

router = APIRouter()

ReportId = Annotated[int, Path(ge=1, le=2**63 - 1)]


@router.get("/reports")
def read_reports(
    db: DbSession,
    status: ReportStatus = "open",
    level: ExamLevel | None = None,
    reason: ReportReason | None = None,
    cursor: Annotated[str | None, Query(max_length=400)] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
) -> AdminReportPage:
    """Reports with this status (open by default), newest first, one page at a time."""
    try:
        after = decode_report_cursor(cursor) if cursor is not None else None
    except CursorError:
        raise AppError(422, "validation", "That page link is not valid.") from None
    return list_reports(db, ReportFilter(status=status, level=level, reason=reason), limit, after)


@router.get("/questions/{question_id}/reports")
def read_question_reports(question_id: str, db: DbSession) -> QuestionReports:
    """Every report on one question, newest first, for its detail page."""
    if db.get(Question, question_id) is None:
        raise AppError(404, "not_found", "We could not find that question.")
    return QuestionReports(items=reports_for_question(db, question_id))


def _close(
    report_id: int,
    outcome: Literal["resolved", "dismissed"],
    body: CloseReport | None,
    admin: AdminUser,
    db: DbSession,
) -> AdminReport:
    report = locked_report(db, report_id)
    if report is None:
        raise AppError(404, "not_found", "We could not find that report.")
    try:
        close_report(db, report, outcome, body.note if body else None, admin.clerk_id)
    except ReportClosedError:
        raise AppError(409, "report_closed", "This report was already closed.") from None
    db.commit()
    closed = load_report(db, report_id)
    if closed is None:  # the student deleted their account in between
        raise AppError(404, "not_found", "We could not find that report.")
    return closed


@router.post("/reports/{report_id}/resolve")
def resolve_report(
    report_id: ReportId, admin: AdminUser, db: DbSession, body: CloseReport | None = None
) -> AdminReport:
    """Mark a report resolved (the question was fixed, or is fine as it is now) and log it.

    The question is not changed here; edit it on its own page. A report that
    is already resolved or dismissed is 409 ``report_closed``.
    """
    return _close(report_id, "resolved", body, admin, db)


@router.post("/reports/{report_id}/dismiss")
def dismiss_report(
    report_id: ReportId, admin: AdminUser, db: DbSession, body: CloseReport | None = None
) -> AdminReport:
    """Dismiss a report (nothing was wrong) and log it. 409 ``report_closed`` if already closed."""
    return _close(report_id, "dismissed", body, admin, db)
