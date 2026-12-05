"""Users and daily usage: only a Clerk id, plus settings with safe defaults."""

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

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
