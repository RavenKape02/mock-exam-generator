"""Users and daily usage: only a Clerk id, plus settings with safe defaults."""

from datetime import date

import pytest
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from oplan_api.models import UsageDay, User
from tests.factories import make_user


def test_a_new_user_gets_the_default_settings(db_session: Session) -> None:
    user = make_user(db_session)
    db_session.refresh(user)

    assert user.default_count == 60
    assert user.timer_on_by_default is True
    assert user.is_test_account is False


@pytest.mark.parametrize("clerk_id", ["someone@example.com", "user_", "user_bad id"])
def test_only_clerk_style_ids_are_stored(db_session: Session, clerk_id: str) -> None:
    with pytest.raises(IntegrityError, match="users_clerk_id_check"):
        make_user(db_session, clerk_id=clerk_id)


def test_the_default_count_must_be_an_offered_size(db_session: Session) -> None:
    with pytest.raises(IntegrityError, match="users_default_count_check"):
        make_user(db_session, default_count=25)


def test_usage_is_one_row_per_user_and_day_and_goes_with_the_user(db_session: Session) -> None:
    user = make_user(db_session)
    db_session.add(UsageDay(user_id=user.clerk_id, day=date(2026, 12, 5), questions=240))
    db_session.flush()

    db_session.add(UsageDay(user_id=user.clerk_id, day=date(2026, 12, 5), questions=1))
    with pytest.raises(IntegrityError, match="usage_days_pkey"):
        db_session.flush()
    db_session.rollback()


def test_deleting_a_user_deletes_their_usage(db_session: Session) -> None:
    user = make_user(db_session)
    db_session.add(UsageDay(user_id=user.clerk_id, day=date(2026, 12, 5), questions=60))
    db_session.flush()

    db_session.execute(delete(User).where(User.clerk_id == user.clerk_id))

    assert db_session.scalars(select(UsageDay).where(UsageDay.user_id == user.clerk_id)).all() == []
