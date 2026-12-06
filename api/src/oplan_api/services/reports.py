"""Students' question reports: saving one, and reading back their own open ones.

A student reports an item of their own exam, never a bank question id, so the
API never tells them which questions exist.
"""

from __future__ import annotations

from collections.abc import Collection

from sqlalchemy import select, text
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from oplan_api.models import ExamItem, QuestionReport
from oplan_api.schemas.reports import MyReport, ReportIn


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
    return MyReport(reason=reason, note=note, reported_at=created_at)


def open_reports_for(
    session: Session, user_id: str, question_ids: Collection[str]
) -> dict[str, MyReport]:
    """The user's open reports on these questions, by question id."""
    if not question_ids:
        return {}
    rows = session.execute(
        select(
            QuestionReport.question_id,
            QuestionReport.reason,
            QuestionReport.note,
            QuestionReport.created_at,
        ).where(
            QuestionReport.reporter_id == user_id,
            QuestionReport.status == "open",
            QuestionReport.question_id.in_(question_ids),
        )
    )
    return {
        question_id: MyReport(reason=reason, note=note, reported_at=created_at)
        for question_id, reason, note, created_at in rows
    }
