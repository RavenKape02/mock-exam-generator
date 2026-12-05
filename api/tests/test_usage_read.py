from datetime import UTC, date, datetime

from sqlalchemy.orm import Session

from oplan_api.models import UsageDay
from oplan_api.services.usage import questions_used, usage_for
from tests.conftest import make_settings
from tests.factories import make_user

# 2026-12-05 23:30 in Manila.
LATE_EVENING = datetime(2026, 12, 5, 15, 30, tzinfo=UTC)


def test_a_new_user_has_used_nothing(db_session: Session) -> None:
    user = make_user(db_session)

    usage = usage_for(db_session, user.clerk_id, make_settings(), LATE_EVENING)

    assert usage.used_today == 0
    assert usage.left == 1200
    assert usage.daily_limit == 1200
    assert usage.resets_at.isoformat() == "2026-12-06T00:00:00+08:00"


def test_only_todays_manila_row_counts(db_session: Session) -> None:
    user = make_user(db_session)
    db_session.add_all(
        [
            UsageDay(user_id=user.clerk_id, day=date(2026, 12, 4), questions=600),
            UsageDay(user_id=user.clerk_id, day=date(2026, 12, 5), questions=240),
            UsageDay(user_id=user.clerk_id, day=date(2026, 12, 6), questions=60),
        ]
    )
    db_session.flush()

    usage = usage_for(db_session, user.clerk_id, make_settings(), LATE_EVENING)

    assert usage.used_today == 240
    assert usage.left == 960
    assert questions_used(db_session, user.clerk_id, date(2026, 12, 6)) == 60


def test_left_never_goes_negative(db_session: Session) -> None:
    user = make_user(db_session)
    db_session.add(UsageDay(user_id=user.clerk_id, day=date(2026, 12, 5), questions=240))
    db_session.flush()

    usage = usage_for(db_session, user.clerk_id, make_settings(daily_limit=200), LATE_EVENING)

    assert usage.left == 0


def test_usage_serializes_in_camel_case(db_session: Session) -> None:
    user = make_user(db_session)

    body = usage_for(db_session, user.clerk_id, make_settings(), LATE_EVENING).model_dump(
        mode="json"
    )

    assert body == {
        "usedToday": 0,
        "dailyLimit": 1200,
        "left": 1200,
        "resetsAt": "2026-12-06T00:00:00+08:00",
    }
