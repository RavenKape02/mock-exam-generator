from datetime import UTC, date, datetime, timedelta, timezone
from zoneinfo import ZoneInfo

import pytest

from oplan_api.services.timeutil import local_day, next_reset, utc_now

MANILA = ZoneInfo("Asia/Manila")


@pytest.mark.parametrize(
    ("utc", "day"),
    [
        (datetime(2026, 12, 5, 15, 59, 59, tzinfo=UTC), date(2026, 12, 5)),  # 23:59:59 Manila
        (datetime(2026, 12, 5, 16, 0, 0, tzinfo=UTC), date(2026, 12, 6)),  # midnight Manila
        (datetime(2026, 12, 31, 16, 30, tzinfo=UTC), date(2027, 1, 1)),  # new year
    ],
)
def test_local_day_follows_manila_midnight(utc: datetime, day: date) -> None:
    assert local_day(utc, MANILA) == day


def test_next_reset_is_the_next_manila_midnight() -> None:
    reset = next_reset(datetime(2026, 12, 5, 15, 59, 59, tzinfo=UTC), MANILA)

    assert reset == datetime(2026, 12, 6, tzinfo=MANILA)
    assert reset.isoformat() == "2026-12-06T00:00:00+08:00"
    assert reset.astimezone(UTC) == datetime(2026, 12, 5, 16, tzinfo=UTC)


def test_at_midnight_the_reset_is_a_full_day_away() -> None:
    midnight = datetime(2026, 12, 6, tzinfo=MANILA)

    assert next_reset(midnight, MANILA) - midnight == timedelta(days=1)


def test_other_offsets_are_converted_first() -> None:
    new_york_evening = datetime(2026, 12, 5, 11, 30, tzinfo=timezone(timedelta(hours=-5)))

    assert local_day(new_york_evening, MANILA) == date(2026, 12, 6)


def test_naive_datetimes_are_refused() -> None:
    with pytest.raises(ValueError, match="timezone-aware"):
        local_day(datetime(2026, 12, 5, 12), MANILA)


def test_utc_now_is_aware() -> None:
    assert utc_now().utcoffset() == timedelta(0)
