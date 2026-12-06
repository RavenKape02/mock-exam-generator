"""The admin side of question reports: the queue, one question's reports, resolve and dismiss.

The queue pages by report id, newest first; the cursor is the last id on the
page, made opaque the same way as the question list's.
"""

from __future__ import annotations

import re
from dataclasses import dataclass

from sqlalchemy import ColumnElement, Row, Select, func, select
from sqlalchemy.orm import Session, aliased

from oplan_api.models import Level, Question, QuestionReport, Subject, Topic
from oplan_api.schemas.admin.reports import AdminReport, AdminReportPage
from oplan_api.services.admin.audit import write_audit
from oplan_api.services.admin.question_list import CursorError, decode_cursor, encode_cursor

# How much of the question the queue shows, and how many reports one question lists.
SNIPPET_CHARS = 160
QUESTION_REPORTS_LIMIT = 200


# The report, its question's level, subject and topic slugs, topic name, stem and open-report count.
ReportColumns = tuple[QuestionReport, str, str, str, str, str, int]
ReportRow = Row[*ReportColumns]


class ReportClosedError(Exception):
    """The report was already resolved or dismissed."""


@dataclass(frozen=True, slots=True)
class ReportFilter:
    """What the queue is narrowed to. ``None`` means "any"."""

    status: str = "open"
    level: str | None = None
    reason: str | None = None


def snippet(stem: str, limit: int = SNIPPET_CHARS) -> str:
    """The stem on one line without bold marks, cut at a word near ``limit`` characters."""
    text = re.sub(r"\s+", " ", stem.replace("**", "")).strip()
    if len(text) <= limit:
        return text
    cut = text[:limit].rsplit(" ", 1)[0] or text[:limit]
    return cut.rstrip(" ,.;:") + "…"


def report_select() -> Select[*ReportColumns]:
    """Reports with their question's level, subject, topic, stem and open-report count."""
    other = aliased(QuestionReport)
    open_count = (
        select(func.count())
        .where(other.question_id == QuestionReport.question_id, other.status == "open")
        .correlate(QuestionReport)
        .scalar_subquery()
    )
    return (
        select(QuestionReport, Level.slug, Subject.slug, Topic.slug, Topic.name, Question.stem)
        .add_columns(open_count)
        .join(Question, Question.id == QuestionReport.question_id)
        .join(Subject, Subject.id == Question.subject_id)
        .join(Level, Level.id == Subject.level_id)
        .join(Topic, Topic.id == Question.topic_id)
    )


def to_admin_report(row: ReportRow) -> AdminReport:
    report, level, subject, topic, topic_name, stem, open_count = row
    return AdminReport(
        id=report.id,
        question_id=report.question_id,
        level=level,
        subject=subject,
        topic=topic,
        topic_name=topic_name,
        stem=snippet(stem),
        reason=report.reason,
        note=report.note,
        status=report.status,
        open_count=open_count,
        created_at=report.created_at,
        resolved_at=report.resolved_at,
        resolved_by=report.resolved_by,
        resolution_note=report.resolution_note,
    )


_BIGINT_MAX = 2**63 - 1


def decode_report_cursor(value: str) -> int:
    """The report id in a queue cursor; ``CursorError`` when it was not made by the queue."""
    raw = decode_cursor(value)
    # ASCII digits only: str.isdigit() is also true for '²', which int() rejects. A report id
    # is a BIGINT, so anything above its maximum cannot be one (and would make Postgres fail).
    if not (raw.isascii() and raw.isdigit()) or len(raw) > 19 or int(raw) > _BIGINT_MAX:
        raise CursorError("bad cursor")
    return int(raw)


def _filter_clauses(filters: ReportFilter) -> list[ColumnElement[bool]]:
    clauses: list[ColumnElement[bool]] = [QuestionReport.status == filters.status]
    if filters.level is not None:
        clauses.append(Level.slug == filters.level)
    if filters.reason is not None:
        clauses.append(QuestionReport.reason == filters.reason)
    return clauses


def _total(session: Session, filters: ReportFilter) -> int:
    query = select(func.count()).select_from(QuestionReport).where(*_filter_clauses(filters))
    if filters.level is not None:
        query = (
            query.join(Question, Question.id == QuestionReport.question_id)
            .join(Subject, Subject.id == Question.subject_id)
            .join(Level, Level.id == Subject.level_id)
        )
    return session.scalar(query) or 0


def list_reports(
    session: Session, filters: ReportFilter, limit: int, after: int | None = None
) -> AdminReportPage:
    """Up to ``limit`` matching reports with ids below ``after``, the total and the next cursor."""
    query = report_select().where(*_filter_clauses(filters))
    if after is not None:
        query = query.where(QuestionReport.id < after)
    rows = list(session.execute(query.order_by(QuestionReport.id.desc()).limit(limit + 1)))
    items = [to_admin_report(row) for row in rows[:limit]]
    next_cursor = encode_cursor(str(items[-1].id)) if len(rows) > limit else None
    return AdminReportPage(items=items, total=_total(session, filters), next_cursor=next_cursor)


def reports_for_question(session: Session, question_id: str) -> list[AdminReport]:
    """Every report on one question, newest first (the latest 200)."""
    rows = session.execute(
        report_select()
        .where(QuestionReport.question_id == question_id)
        .order_by(QuestionReport.id.desc())
        .limit(QUESTION_REPORTS_LIMIT)
    )
    return [to_admin_report(row) for row in rows]


def load_report(session: Session, report_id: int) -> AdminReport | None:
    row = session.execute(report_select().where(QuestionReport.id == report_id)).one_or_none()
    return to_admin_report(row) if row is not None else None


def locked_report(session: Session, report_id: int) -> QuestionReport | None:
    """The report, locked until the transaction ends, so two admins cannot both close it."""
    return session.get(QuestionReport, report_id, with_for_update=True, populate_existing=True)


def close_report(
    session: Session, report: QuestionReport, outcome: str, note: str | None, admin_id: str
) -> None:
    """Resolve or dismiss an open report and log it on the question's history.

    The question itself is left alone: an admin fixes it on the edit page. The
    student's note is deleted once the report is closed (the privacy policy
    keeps it only until then); the reason, status and dates stay for the
    queue's history. The log names the report but not the student or what
    they wrote.
    """
    if report.status != "open":
        raise ReportClosedError(report.id)
    report.status = outcome
    report.note = None
    report.resolved_at = func.now()
    report.resolved_by = admin_id
    report.resolution_note = note
    session.flush()
    write_audit(
        session,
        actor_id=admin_id,
        action="report.resolve" if outcome == "resolved" else "report.dismiss",
        target_type="question",
        target_id=report.question_id,
        before={"reportId": report.id, "status": "open"},
        after={"reportId": report.id, "status": outcome, "note": note},
    )


def open_report_count(session: Session) -> int:
    return (
        session.scalar(
            select(func.count()).select_from(QuestionReport).where(QuestionReport.status == "open")
        )
        or 0
    )
