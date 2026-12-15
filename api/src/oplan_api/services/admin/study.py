"""Study numbers: weekly totals, how many students come back, and how scores change.

Every number is over one group of accounts. ``students`` is every account that is
neither an admin nor a test account, and ``test`` the test accounts (the RQ3
participants). Admins are never counted. Weeks are Manila weeks, Monday to Sunday.

Mock and practice exams both count as exams in the weekly totals and the repeat
rate. The score change compares full mock exams only, because a practice session
or a one-subject exam has no score comparable with a full mock.
"""

from __future__ import annotations

from collections.abc import Sequence
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy import (
    ColumnElement,
    Date,
    Numeric,
    Select,
    cast,
    func,
    literal_column,
    select,
)
from sqlalchemy.orm import InstrumentedAttribute, Session

from oplan_api.config import Settings
from oplan_api.models import Exam, ExamSubjectScore, Level, User
from oplan_api.schemas.admin.study import (
    RepeatRate,
    ScoreChange,
    Study,
    StudyAccounts,
    StudyWeek,
)
from oplan_api.services.scoring import percent
from oplan_api.services.timeutil import local_day

WEEKS = 12
# Below this many students a level's average score change is withheld.
MIN_STUDENTS = 5


def week_starts(now: datetime, tz: ZoneInfo) -> list[date]:
    """The Mondays of the last ``WEEKS`` Manila weeks, oldest first, this week last."""
    today = local_day(now, tz)
    this_monday = today - timedelta(days=today.weekday())
    return [this_monday - timedelta(weeks=n) for n in range(WEEKS - 1, -1, -1)]


def _group(accounts: StudyAccounts, admin_ids: Sequence[str]) -> Select[str]:
    """The Clerk ids of the accounts counted for ``accounts``."""
    return select(User.clerk_id).where(
        User.clerk_id.not_in(admin_ids), User.is_test_account.is_(accounts == "test")
    )


def _week(
    column: InstrumentedAttribute[datetime] | InstrumentedAttribute[datetime | None], tz: ZoneInfo
) -> ColumnElement[date]:
    """The Monday of the local week ``column`` falls in (Postgres weeks start on Monday)."""
    local = func.timezone(tz.key, column)
    return cast(func.date_trunc(literal_column("'week'"), local), Date)


def _weeks(session: Session, group: Select[str], tz: ZoneInfo, now: datetime) -> list[StudyWeek]:
    starts = week_starts(now, tz)
    since = datetime.combine(starts[0], time.min, tzinfo=tz)

    signed_up = (
        select(_week(User.created_at, tz).label("week"))
        .where(User.clerk_id.in_(group), User.created_at >= since)
        .subquery()
    )
    sign_ups = {
        week: n
        for week, n in session.execute(
            select(signed_up.c.week, func.count()).group_by(signed_up.c.week)
        )
    }

    created = (
        select(_week(Exam.created_at, tz).label("week"), Exam.user_id)
        .where(Exam.user_id.in_(group), Exam.created_at >= since)
        .subquery()
    )
    started = {
        week: (n, users)
        for week, n, users in session.execute(
            select(created.c.week, func.count(), func.count(created.c.user_id.distinct())).group_by(
                created.c.week
            )
        )
    }

    submitted = (
        select(_week(Exam.submitted_at, tz).label("week"))
        .where(Exam.user_id.in_(group), Exam.status == "done", Exam.submitted_at >= since)
        .subquery()
    )
    done = {
        week: n
        for week, n in session.execute(
            select(submitted.c.week, func.count()).group_by(submitted.c.week)
        )
    }

    return [
        StudyWeek(
            week_start=start,
            sign_ups=sign_ups.get(start, 0),
            exams_started=started.get(start, (0, 0))[0],
            exams_done=done.get(start, 0),
            active_students=started.get(start, (0, 0))[1],
        )
        for start in starts
    ]


def _repeat(session: Session, group: Select[str]) -> RepeatRate:
    per_user = (
        select(Exam.user_id, func.count().label("n"))
        .where(Exam.user_id.in_(group), Exam.status == "done")
        .group_by(Exam.user_id)
        .subquery()
    )
    students, repeaters = session.execute(
        select(func.count(), func.count().filter(per_user.c.n >= 2)).select_from(per_user)
    ).one()
    return RepeatRate(
        students=students,
        repeaters=repeaters,
        percent=percent(repeaters, students) if students else None,
    )


def _score_change(session: Session, group: Select[str]) -> list[ScoreChange]:
    # One row per done full mock exam: its score as an exact percent of all its questions.
    scored = (
        select(
            Exam.id,
            Exam.user_id,
            Exam.level_id,
            Exam.submitted_at,
            (
                cast(func.sum(ExamSubjectScore.correct), Numeric)
                * 100
                / func.sum(ExamSubjectScore.total)
            ).label("score"),
        )
        .join(ExamSubjectScore, ExamSubjectScore.exam_id == Exam.id)
        .where(
            Exam.user_id.in_(group),
            Exam.status == "done",
            Exam.mode == "mock",
            Exam.type == "full",
        )
        .group_by(Exam.id)
        .having(func.sum(ExamSubjectScore.total) > 0)
        .subquery()
    )
    partition = (scored.c.user_id, scored.c.level_id)
    order = (scored.c.submitted_at, scored.c.id)
    # One row per account and level: the first and latest score and how many exams lie between.
    per_user = select(
        scored.c.level_id,
        func.first_value(scored.c.score)
        .over(partition_by=partition, order_by=order, rows=(None, None))
        .label("first"),
        func.last_value(scored.c.score)
        .over(partition_by=partition, order_by=order, rows=(None, None))
        .label("latest"),
        func.count().over(partition_by=partition).label("exams"),
        func.row_number().over(partition_by=partition, order_by=order).label("row"),
    ).subquery()
    change = per_user.c.latest - per_user.c.first
    rows = session.execute(
        select(
            per_user.c.level_id,
            func.count(),
            func.round(func.avg(change), literal_column("1")),
            func.count().filter(change > 0),
        )
        .where(per_user.c.exams >= 2, per_user.c.row == 1)
        .group_by(per_user.c.level_id)
    )
    by_level = {
        level_id: (students, average, improved) for level_id, students, average, improved in rows
    }

    result: list[ScoreChange] = []
    for level_id, slug in session.execute(select(Level.id, Level.slug).order_by(Level.sort_order)):
        students, average, improved = by_level.get(level_id, (0, None, 0))
        shown = average is not None and students >= MIN_STUDENTS
        result.append(
            ScoreChange.model_validate(
                {
                    "level": slug,
                    "students": students,
                    "average_change": float(average) if shown else None,
                    "improved": improved,
                }
            )
        )
    return result


def load_study(
    session: Session, settings: Settings, accounts: StudyAccounts, now: datetime
) -> Study:
    """Study numbers for ``accounts``, with the weeks counted back from ``now``."""
    group = _group(accounts, settings.admin_clerk_ids)
    return Study(
        accounts=accounts,
        weeks=_weeks(session, group, settings.tz, now),
        repeat=_repeat(session, group),
        score_change=_score_change(session, group),
    )
