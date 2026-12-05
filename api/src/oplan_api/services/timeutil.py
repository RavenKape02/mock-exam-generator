"""Exam-day time helpers. The day is the Asia/Manila calendar day by default.

The daily limit resets at local midnight. Python's ``zoneinfo`` reads the time
zone database from the ``tzdata`` package, so this also works on Windows.
"""

from __future__ import annotations

from datetime import UTC, date, datetime, time, timedelta
from zoneinfo import ZoneInfo


def utc_now() -> datetime:
    """The current time, timezone-aware, in UTC."""
    return datetime.now(UTC)


def _require_aware(moment: datetime) -> None:
    if moment.tzinfo is None or moment.utcoffset() is None:
        raise ValueError("expected a timezone-aware datetime")


def local_day(moment: datetime, tz: ZoneInfo) -> date:
    """The calendar day ``moment`` falls on in ``tz``."""
    _require_aware(moment)
    return moment.astimezone(tz).date()


def next_reset(moment: datetime, tz: ZoneInfo) -> datetime:
    """The next local midnight after ``moment``, as an aware datetime in ``tz``.

    Built from the calendar date rather than by adding 24 hours, so it stays
    right in zones with daylight saving time (Manila has none today).
    """
    tomorrow = local_day(moment, tz) + timedelta(days=1)
    return datetime.combine(tomorrow, time.min, tzinfo=tz)
