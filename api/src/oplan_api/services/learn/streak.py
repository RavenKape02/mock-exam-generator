"""The streak: days on which the student finished a task or submitted an exam.

It is one number per student, over both levels. Weeks run Monday to Sunday,
and one missed day in each does not break it.
"""

from __future__ import annotations

from collections.abc import Set
from datetime import date, timedelta
from zoneinfo import ZoneInfo

from sqlalchemy import Date, cast, func, select, union
from sqlalchemy.orm import Session

from oplan_api.models import Exam, LearnFinish


def streak(active: Set[date], today: date) -> int:
    """How many active days the streak has, counting back from ``today``.

    The first missed day of a week is free; a second one in the same week ends
    the streak. Today is never counted as missed, because it is not over yet.
    """
    if not active:
        return 0
    first, day = min(active), today if today in active else today - timedelta(days=1)
    count, free_week = 0, None
    while day >= first:
        if day in active:
            count += 1
        else:
            week = day - timedelta(days=day.weekday())
            if week == free_week:
                break
            free_week = week
        day -= timedelta(days=1)
    return count


def active_days(session: Session, user_id: str, tz: ZoneInfo) -> set[date]:
    """The local days with a finished Learn task or a submitted exam, at either level."""
    exams = select(cast(func.timezone(tz.key, Exam.submitted_at), Date)).where(
        Exam.user_id == user_id, Exam.status == "done"
    )
    tasks = select(cast(func.timezone(tz.key, LearnFinish.finished_at), Date)).where(
        LearnFinish.user_id == user_id
    )
    return set(session.scalars(union(exams, tasks)))
