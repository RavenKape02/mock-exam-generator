"""A request in flight while the account is deleted cannot leave a users row behind.

Real commits on two connections, cleaned up afterwards. The user was last active
ten minutes ago, so the request takes the upsert path (a fresh row only reads).
"""

import threading
import time
from collections.abc import Iterator
from datetime import timedelta

import pytest
from sqlalchemy import Engine, delete, func, select, text
from sqlalchemy.orm import Session

from oplan_api.auth.clerk import ClerkSession
from oplan_api.auth.deps import current_user
from oplan_api.errors import AppError
from oplan_api.models import DeletedUser, User

USER = "user_racedelete1"


def _clean(engine: Engine) -> None:
    with engine.begin() as conn:
        conn.execute(delete(DeletedUser).where(DeletedUser.clerk_id == USER))
        conn.execute(delete(User).where(User.clerk_id == USER))


@pytest.fixture
def committed_user(db_engine: Engine) -> Iterator[None]:
    _clean(db_engine)
    with Session(db_engine) as session:
        session.add(User(clerk_id=USER, last_active_at=func.now() - timedelta(minutes=10)))
        session.commit()
    try:
        yield
    finally:
        _clean(db_engine)


def _wait_for_a_lock_wait(engine: Engine, timeout: float = 10.0) -> None:
    """Block until some backend of this database waits on a lock (the upsert)."""
    deadline = time.monotonic() + timeout
    query = text(
        "select count(*) from pg_stat_activity "
        "where datname = current_database() and wait_event_type = 'Lock'"
    )
    with engine.connect() as conn:
        while time.monotonic() < deadline:
            if conn.execute(query).scalar_one():
                return
            time.sleep(0.02)
    raise AssertionError("the request never waited on the deleted row")


@pytest.mark.usefixtures("committed_user")
def test_a_request_during_deletion_leaves_no_row(db_engine: Engine) -> None:
    outcome: list[BaseException | User] = []

    def other_tab() -> None:
        try:
            with Session(db_engine) as session:
                outcome.append(current_user(ClerkSession(USER, None, None), session))
        except BaseException as exc:  # inspected in the main thread
            outcome.append(exc)

    # DELETE /me: the row goes and the tombstone is written, then the transaction stays
    # open while Clerk is called.
    with Session(db_engine) as deleting:
        deleting.execute(delete(User).where(User.clerk_id == USER))
        deleting.add(DeletedUser(clerk_id=USER))
        deleting.flush()

        thread = threading.Thread(target=other_tab)
        thread.start()
        _wait_for_a_lock_wait(db_engine)
        deleting.commit()
    thread.join(timeout=30)

    assert len(outcome) == 1
    error = outcome[0]
    assert isinstance(error, AppError)
    assert error.status_code == 401
    with Session(db_engine) as session:
        rows = session.scalar(select(func.count()).select_from(User).where(User.clerk_id == USER))
    assert rows == 0
