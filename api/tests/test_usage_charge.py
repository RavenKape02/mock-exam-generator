import threading
from collections.abc import Iterator
from datetime import UTC, date, datetime

import pytest
from sqlalchemy import Engine, delete, insert
from sqlalchemy.orm import Session

from oplan_api.models import UsageDay, User
from oplan_api.services.timeutil import local_day
from oplan_api.services.usage import charge_questions, questions_used, usage_for
from tests.conftest import make_settings
from tests.factories import make_user

DAY = date(2026, 12, 5)
LIMIT = 1200


def test_first_charge_creates_the_days_row(db_session: Session) -> None:
    user = make_user(db_session)

    assert charge_questions(db_session, user.clerk_id, DAY, 240, LIMIT) == 240
    assert questions_used(db_session, user.clerk_id, DAY) == 240


def test_charges_add_up(db_session: Session) -> None:
    user = make_user(db_session)

    charge_questions(db_session, user.clerk_id, DAY, 240, LIMIT)
    assert charge_questions(db_session, user.clerk_id, DAY, 60, LIMIT) == 300


def test_a_charge_may_reach_the_limit_exactly(db_session: Session) -> None:
    user = make_user(db_session)
    charge_questions(db_session, user.clerk_id, DAY, 960, LIMIT)

    assert charge_questions(db_session, user.clerk_id, DAY, 240, LIMIT) == LIMIT


def test_a_charge_past_the_limit_changes_nothing(db_session: Session) -> None:
    user = make_user(db_session)
    charge_questions(db_session, user.clerk_id, DAY, 1150, LIMIT)

    assert charge_questions(db_session, user.clerk_id, DAY, 60, LIMIT) is None
    assert questions_used(db_session, user.clerk_id, DAY) == 1150


def test_a_first_charge_bigger_than_the_limit_is_refused(db_session: Session) -> None:
    user = make_user(db_session)

    assert charge_questions(db_session, user.clerk_id, DAY, 240, 200) is None
    assert questions_used(db_session, user.clerk_id, DAY) == 0


def test_a_negative_charge_is_a_bug(db_session: Session) -> None:
    user = make_user(db_session)

    with pytest.raises(ValueError):
        charge_questions(db_session, user.clerk_id, DAY, -1, LIMIT)


def test_the_limit_resets_at_manila_midnight(db_session: Session) -> None:
    user = make_user(db_session)
    settings = make_settings()
    before = datetime(2026, 12, 5, 15, 59, 30, tzinfo=UTC)  # 23:59:30 in Manila
    after = datetime(2026, 12, 5, 16, 0, 30, tzinfo=UTC)  # 00:00:30 the next day

    charge_questions(db_session, user.clerk_id, local_day(before, settings.tz), LIMIT, LIMIT)
    assert (
        charge_questions(db_session, user.clerk_id, local_day(before, settings.tz), 1, LIMIT)
        is None
    )

    assert (
        charge_questions(db_session, user.clerk_id, local_day(after, settings.tz), 240, LIMIT)
        == 240
    )
    assert usage_for(db_session, user.clerk_id, settings, before).left == 0
    assert usage_for(db_session, user.clerk_id, settings, after).left == 960


# --- Races: real connections and commits, cleaned up afterwards -------------


@pytest.fixture
def committed_user(db_engine: Engine) -> Iterator[str]:
    """A user committed for real, so two connections can race on it."""
    clerk_id = "user_racecharge1"
    with db_engine.begin() as conn:
        conn.execute(delete(User).where(User.clerk_id == clerk_id))
        conn.execute(insert(User).values(clerk_id=clerk_id))
    try:
        yield clerk_id
    finally:
        with db_engine.begin() as conn:
            conn.execute(delete(User).where(User.clerk_id == clerk_id))


def race(db_engine: Engine, user_id: str, charges: list[int]) -> list[int | None]:
    """Run each charge in its own thread and connection, released together."""
    barrier = threading.Barrier(len(charges))
    results: list[int | None] = [None] * len(charges)
    errors: list[BaseException] = []

    def run(index: int, questions: int) -> None:
        try:
            with Session(db_engine) as session:
                barrier.wait(timeout=10)
                results[index] = charge_questions(session, user_id, DAY, questions, LIMIT)
                session.commit()
        except BaseException as exc:  # surfaced in the main thread
            errors.append(exc)

    threads = [threading.Thread(target=run, args=pair) for pair in enumerate(charges)]
    for thread in threads:
        thread.start()
    for thread in threads:
        thread.join(timeout=30)
    assert not errors, errors
    return results


def total_charged(db_engine: Engine, user_id: str) -> int:
    with Session(db_engine) as session:
        return questions_used(session, user_id, DAY)


@pytest.mark.parametrize("already_used", [0, 300])
def test_two_racing_charges_cannot_both_pass(
    db_engine: Engine, committed_user: str, already_used: int
) -> None:
    """With and without the day's row already there (insert race vs. update race)."""
    if already_used:
        with db_engine.begin() as conn:
            conn.execute(
                insert(UsageDay).values(user_id=committed_user, day=DAY, questions=already_used)
            )

    results = race(db_engine, committed_user, [700, 700])

    passed = [r for r in results if r is not None]
    assert len(passed) == 1
    assert total_charged(db_engine, committed_user) == already_used + 700


def test_racing_charges_that_fit_both_pass(db_engine: Engine, committed_user: str) -> None:
    results = race(db_engine, committed_user, [600, 600])

    assert sorted(r for r in results if r is not None) == [600, 1200]
    assert total_charged(db_engine, committed_user) == LIMIT
