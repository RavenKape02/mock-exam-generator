"""Reading and charging a user's daily question usage.

The limit is charged once, when an exam starts, at the exam's real question
count. It is never refunded (an abandoned exam still used its questions).
"""

from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import UsageDay
from oplan_api.schemas.usage import Usage
from oplan_api.services.timeutil import local_day, next_reset, utc_now


def questions_used(session: Session, user_id: str, day: date) -> int:
    """Questions charged to ``user_id`` on exam day ``day`` (0 when none)."""
    used = session.scalar(
        select(UsageDay.questions).where(UsageDay.user_id == user_id, UsageDay.day == day)
    )
    return used or 0


def usage_for(
    session: Session, user_id: str, settings: Settings, now: datetime | None = None
) -> Usage:
    """Today's usage for ``user_id`` (``now`` defaults to the current time).

    ``left`` never goes below zero, even if ``DAILY_LIMIT`` was lowered after
    the user had already used more than the new limit today.
    """
    moment = now or utc_now()
    used = questions_used(session, user_id, local_day(moment, settings.tz))
    return Usage(
        used_today=used,
        daily_limit=settings.daily_limit,
        left=max(settings.daily_limit - used, 0),
        resets_at=next_reset(moment, settings.tz),
    )


def charge_questions(
    session: Session, user_id: str, day: date, questions: int, limit: int
) -> int | None:
    """Add ``questions`` to ``user_id``'s usage on ``day`` unless that passes ``limit``.

    One statement, so two exams started at the same moment cannot both slip
    past the limit: the second waits on the first one's row lock (or on its
    insert of the day's row), then re-checks the sum. Returns the new total,
    or ``None`` when the charge would pass the limit and nothing was changed.
    The caller owns the transaction and rolls the exam back on ``None``.
    """
    if questions < 0:
        raise ValueError("questions must not be negative")
    if questions > limit:
        return None
    base = insert(UsageDay).values(user_id=user_id, day=day, questions=questions)
    new_total = UsageDay.questions + base.excluded.questions
    stmt = base.on_conflict_do_update(
        index_elements=[UsageDay.user_id, UsageDay.day],
        set_={"questions": new_total},
        where=new_total <= limit,
    ).returning(UsageDay.questions)
    return session.execute(stmt).scalar_one_or_none()
