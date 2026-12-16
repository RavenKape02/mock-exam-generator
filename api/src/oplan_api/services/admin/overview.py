"""Numbers for the admin overview: bank and pool sizes and student activity."""

from __future__ import annotations

from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy import ColumnElement, Select, func, or_, select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import Exam, Fallback, Level, Question, Subject, User
from oplan_api.schemas.admin.overview import LevelCounts, Overview, StudentStats
from oplan_api.services.admin.reports import open_report_count
from oplan_api.services.admin.runs import latest_run, runs_done
from oplan_api.services.timeutil import local_day, utc_now

EXAMS_WINDOW = timedelta(days=7)


def level_subject_counts(session: Session, where: ColumnElement[bool]) -> LevelCounts:
    """Questions matching ``where`` per level and subject; every subject is listed, 0 if none."""
    rows = session.execute(
        select(Question.subject_id, func.count()).where(where).group_by(Question.subject_id)
    )
    counts = {subject_id: n for subject_id, n in rows}
    result: LevelCounts = {
        slug: {} for slug in session.scalars(select(Level.slug).order_by(Level.sort_order))
    }
    subjects = session.execute(
        select(Subject.id, Level.slug, Subject.slug)
        .join(Level, Level.id == Subject.level_id)
        .order_by(Level.sort_order, Subject.sort_order, Subject.id)
    )
    for subject_id, level, subject in subjects:
        result[level][subject] = counts.get(subject_id, 0)
    return result


def bank_where() -> ColumnElement[bool]:
    """Active bank questions."""
    return (Question.origin == "bank") & (Question.status == "active")


def pool_where() -> ColumnElement[bool]:
    """The ready pool: active generated questions plus active bank fallbacks."""
    fallback_ids = select(Fallback.bank_question_id)
    return (Question.status == "active") & or_(
        Question.origin == "generated", Question.id.in_(fallback_ids)
    )


def _count(session: Session, query: Select[int]) -> int:
    return session.scalar(query) or 0


def student_stats(
    session: Session, admin_ids: list[str], tz: ZoneInfo, now: datetime | None = None
) -> StudentStats:
    """Sign-ups, test accounts, exams this week and accounts active today, without admins."""
    now = now or utc_now()
    midnight = datetime.combine(local_day(now, tz), time.min, tzinfo=tz)
    not_admin = User.clerk_id.not_in(admin_ids)
    users = select(func.count()).select_from(User)
    return StudentStats(
        sign_ups=_count(session, users.where(not_admin, User.is_test_account.is_(False))),
        test_accounts=_count(session, users.where(not_admin, User.is_test_account)),
        exams_this_week=_count(
            session,
            select(func.count())
            .select_from(Exam)
            .where(Exam.user_id.not_in(admin_ids), Exam.created_at >= now - EXAMS_WINDOW),
        ),
        active_today=_count(session, users.where(not_admin, User.last_active_at >= midnight)),
    )


def load_overview(session: Session, settings: Settings) -> Overview:
    return Overview(
        bank_counts=level_subject_counts(session, bank_where()),
        explained_counts=level_subject_counts(
            session, bank_where() & Question.explanation.is_not(None)
        ),
        pool_counts=level_subject_counts(session, pool_where()),
        student_stats=student_stats(session, settings.admin_clerk_ids, settings.tz),
        runs_planned=settings.runs_planned,
        runs_done=runs_done(session),
        latest_run=latest_run(session, settings.tz),
        open_reports=open_report_count(session),
    )
