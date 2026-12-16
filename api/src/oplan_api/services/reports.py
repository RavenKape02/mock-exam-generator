"""Students' question reports: saving one, and reading back their own with what happened to them.

A student reports an item of their own exam, never a bank question id, so the
API never tells them which questions exist.

An admin's resolution note reaches the student only when it was written for
them (``note_shown``) and the report's own exam is done (``shown_note``), so a
note like "Key changed to C" never shows while that exam is being taken.
"""

from __future__ import annotations

from collections.abc import Collection

from sqlalchemy import ColumnElement, and_, case, select, text
from sqlalchemy.dialects.postgresql import distinct_on, insert
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamItem, Question, QuestionReport, Subject
from oplan_api.schemas.reports import MyReport, MyReportList, MyReportRow, ReportIn
from oplan_api.services.text import snippet

# How many reports "Your reports" lists.
MY_REPORTS_LIMIT = 50

# Database exam status to wire status.
REPORT_EXAM_STATUS = {"in_progress": "in-progress", "done": "done", "abandoned": "abandoned"}


def save_report(session: Session, user_id: str, item: ExamItem, report: ReportIn) -> MyReport:
    """Open a report on ``item``'s question, or change the reason and note of the open one.

    One statement, so two reports sent at once cannot make two open rows: the
    second one updates the first (``question_reports_one_open``). The report
    keeps the exam item and date it was first made from.
    """
    stmt = insert(QuestionReport).values(
        question_id=item.question_id,
        reporter_id=user_id,
        exam_id=item.exam_id,
        position=item.position,
        reason=report.reason,
        note=report.note,
    )
    stmt = stmt.on_conflict_do_update(
        index_elements=[QuestionReport.reporter_id, QuestionReport.question_id],
        # A literal, not a bound parameter: Postgres must match it to the partial index's
        # predicate, which it cannot do with a parameter in a prepared statement.
        index_where=text("status = 'open'"),
        set_={"reason": stmt.excluded.reason, "note": stmt.excluded.note},
    ).returning(QuestionReport.reason, QuestionReport.note, QuestionReport.created_at)
    reason, note, created_at = session.execute(stmt).one()
    return MyReport(
        reason=reason,
        note=note,
        reported_at=created_at,
        status="open",
        fixed=False,
        closed_at=None,
        resolution_note=None,
    )


def shown_note() -> ColumnElement[str | None]:
    """The resolution note the reporter may read, else NULL. Needs ``Exam`` joined on the report."""
    return case(
        (and_(QuestionReport.note_shown, Exam.status == "done"), QuestionReport.resolution_note),
        else_=None,
    )


def my_reports_for(
    session: Session, user_id: str, question_ids: Collection[str], *, open_only: bool = False
) -> dict[str, MyReport]:
    """The user's latest report on each of these questions, by question id.

    An open report wins over closed ones (a student can report again after a
    close); otherwise the newest one. With ``open_only``, closed reports are
    left out altogether.
    """
    if not question_ids:
        return {}
    query = (
        select(
            QuestionReport.question_id,
            QuestionReport.reason,
            QuestionReport.note,
            QuestionReport.created_at,
            QuestionReport.status,
            QuestionReport.fixed,
            QuestionReport.resolved_at,
            shown_note(),
        )
        .join(Exam, Exam.id == QuestionReport.exam_id)
        .where(
            QuestionReport.reporter_id == user_id,
            QuestionReport.question_id.in_(question_ids),
        )
        .ext(distinct_on(QuestionReport.question_id))
        .order_by(
            QuestionReport.question_id,
            (QuestionReport.status == "open").desc(),
            QuestionReport.id.desc(),
        )
    )
    if open_only:
        query = query.where(QuestionReport.status == "open")
    return {
        question_id: MyReport(
            reason=reason,
            note=note,
            reported_at=created_at,
            status=status,
            fixed=fixed,
            closed_at=resolved_at,
            resolution_note=resolution_note,
        )
        for question_id, reason, note, created_at, status, fixed, resolved_at, resolution_note in (
            session.execute(query)
        )
    }


def my_report_list(session: Session, user_id: str, limit: int = MY_REPORTS_LIMIT) -> MyReportList:
    """The user's reports, newest first, each with the exam item it came from."""
    rows = session.execute(
        select(
            QuestionReport.id,
            QuestionReport.exam_id,
            Exam.status,
            QuestionReport.position,
            ExamItem.number,
            Subject.slug,
            Question.stem,
            QuestionReport.reason,
            QuestionReport.note,
            QuestionReport.created_at,
            QuestionReport.status,
            QuestionReport.fixed,
            QuestionReport.resolved_at,
            shown_note(),
        )
        .join(Exam, Exam.id == QuestionReport.exam_id)
        .join(
            ExamItem,
            and_(
                ExamItem.exam_id == QuestionReport.exam_id,
                ExamItem.position == QuestionReport.position,
            ),
        )
        .join(Subject, Subject.id == ExamItem.subject_id)
        .join(Question, Question.id == QuestionReport.question_id)
        .where(QuestionReport.reporter_id == user_id)
        # Ids rise with created_at, so this is newest first.
        .order_by(QuestionReport.id.desc())
        .limit(limit)
    )
    return MyReportList(
        items=[
            MyReportRow(
                id=report_id,
                exam_id=exam_id,
                exam_status=REPORT_EXAM_STATUS[exam_status],
                index=position,
                n=number,
                subject=subject,
                stem=snippet(stem),
                reason=reason,
                note=note,
                reported_at=created_at,
                status=status,
                fixed=fixed,
                closed_at=resolved_at,
                resolution_note=resolution_note,
            )
            for (
                report_id,
                exam_id,
                exam_status,
                position,
                number,
                subject,
                stem,
                reason,
                note,
                created_at,
                status,
                fixed,
                resolved_at,
                resolution_note,
            ) in rows
        ]
    )
