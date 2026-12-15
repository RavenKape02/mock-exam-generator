"""Reporting a question from the review of your own submitted exam, and listing your reports.

A report names an exam and an item position, never a bank question id, and an
exam that is missing or belongs to someone else is 404 (``exam_or_404``), so
neither exam ids nor question ids can be probed.
"""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Path
from sqlalchemy.exc import IntegrityError

from oplan_api.auth.deps import CurrentUser
from oplan_api.db import DbSession
from oplan_api.errors import AppError
from oplan_api.models import ExamItem
from oplan_api.rate_limit import ReportRateLimit
from oplan_api.routers.taking import exam_abandoned, exam_or_404
from oplan_api.schemas.reports import MyReport, MyReportList, ReportIn
from oplan_api.services.reports import my_report_list, save_report

router = APIRouter(tags=["reports"])

# exam_items.position is a SMALLINT.
MAX_POSITION = 32_767


def item_not_found() -> AppError:
    return AppError(404, "not_found", "We could not find that question in this exam.")


@router.post(
    "/exams/{exam_id}/items/{index}/report",
    dependencies=[ReportRateLimit],
    responses={
        404: {"description": "Not your exam, or no item at that position"},
        409: {"description": "The exam is not submitted (exam_not_done / exam_abandoned)"},
    },
)
def report_item(
    exam_id: str,
    index: Annotated[int, Path(ge=0, le=MAX_POSITION)],
    report: ReportIn,
    user: CurrentUser,
    db: DbSession,
) -> MyReport:
    """Report that question ``index`` (0-based, as in the review) is wrong or unclear.

    Only a submitted exam can be reported from, since only then has the student
    seen the key. Reporting the same question again, from this exam or another,
    changes the reason and note of the open report instead of adding one.
    """
    exam = exam_or_404(db, user.clerk_id, exam_id)
    if exam.status == "abandoned":
        raise exam_abandoned()
    if exam.status != "done":
        raise AppError(409, "exam_not_done", "Submit this exam before you report a question.")
    item = db.get(ExamItem, (exam.id, index))
    if item is None:
        raise item_not_found()
    try:
        saved = save_report(db, user.clerk_id, item, report)
        db.commit()
    except IntegrityError:
        # The account (and with it the exam) was deleted while this request ran.
        db.rollback()
        raise AppError(404, "not_found", "We could not find that exam.") from None
    return saved


@router.get("/me/reports")
def list_my_reports(user: CurrentUser, db: DbSession) -> MyReportList:
    """Your reports, newest first (the latest 50), with what happened to each.

    An admin's note is included only when it was written for you and the
    report's exam is done.
    """
    return my_report_list(db, user.clerk_id)
