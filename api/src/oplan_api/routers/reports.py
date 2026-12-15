"""Reporting a question of your own exam, and listing your reports.

A student reports from the review of a submitted exam, or from the question
itself while the exam is still being taken (a mock or a practice session).
Only a discarded exam cannot be reported from. A report names an exam and an
item position, never a bank question id, and an exam that is missing or
belongs to someone else is 404 (``exam_or_404``), so neither exam ids nor
question ids can be probed. Nothing a report sends back carries a key.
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
from oplan_api.routers.taking import MAX_POSITION, exam_abandoned, exam_or_404, item_not_found
from oplan_api.schemas.reports import MyReport, MyReportList, ReportIn
from oplan_api.services.check import is_checked
from oplan_api.services.reports import my_report_list, save_report

router = APIRouter(tags=["reports"])


@router.post(
    "/exams/{exam_id}/items/{index}/report",
    dependencies=[ReportRateLimit],
    responses={
        404: {"description": "Not your exam, or no item at that position"},
        409: {"description": "The exam was discarded (exam_abandoned)"},
        422: {"description": "The answer key is reported before the student has seen it"},
    },
)
def report_item(
    exam_id: str,
    index: Annotated[int, Path(ge=0, le=MAX_POSITION)],
    report: ReportIn,
    user: CurrentUser,
    db: DbSession,
) -> MyReport:
    """Report that question ``index`` (0-based, as on the paper) is wrong or unclear.

    A submitted exam or one still being taken can be reported from; a
    discarded one cannot. While the exam is being taken the student has not
    seen the key, so ``answer_key_wrong`` is refused there unless the item is
    a practice question already locked with Check. Reporting the same question
    again, from this exam or another, changes the reason and note of the open
    report instead of adding one.
    """
    exam = exam_or_404(db, user.clerk_id, exam_id)
    if exam.status == "abandoned":
        raise exam_abandoned()
    item = db.get(ExamItem, (exam.id, index))
    if item is None:
        raise item_not_found()
    if (
        report.reason == "answer_key_wrong"
        and exam.status != "done"
        and not is_checked(db, exam, index)
    ):
        raise AppError(422, "validation", "You can report the answer key once you've seen it.")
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
