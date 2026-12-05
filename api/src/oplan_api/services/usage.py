"""Reading a user's daily question usage.

The limit is charged when an exam starts (the atomic charge comes with exam
building). This module only reads it.
"""

from __future__ import annotations

from datetime import date, datetime

from sqlalchemy import select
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
