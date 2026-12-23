"""The streak: days with a finished task or exam, with one day off allowed each week."""

from __future__ import annotations

from datetime import date, datetime, timedelta

import pytest
from sqlalchemy.orm import Session

from oplan_api.models import User
from oplan_api.services.learn.streak import active_days, streak
from tests.factories import make_exam, make_topic, make_user, seeded_subject
from tests.learn_factory import TZ, make_finish

# December 2026: the 21st is a Monday, so the 14th to the 20th is one week.
TODAY = date(2026, 12, 23)


def december(*days: int) -> set[date]:
    return {date(2026, 12, day) for day in days}


@pytest.mark.parametrize(
    ("active", "count"),
    [
        pytest.param(set(), 0, id="nothing yet"),
        pytest.param(december(23), 1, id="today only"),
        pytest.param(december(22), 1, id="yesterday but not today"),
        pytest.param(december(21), 1, id="one free day, then nothing today"),
        pytest.param(december(14, 15, 17, 18, 19, 20, 21, 22, 23), 9, id="one gap in a week"),
        pytest.param(december(14, 15, 18, 19, 20, 21, 22, 23), 6, id="two gaps stop it"),
        pytest.param(december(14, 16, 18, 19, 20, 21, 22, 23), 7, id="two gaps apart stop it"),
        pytest.param(december(18, 19, 22, 23), 4, id="missed Sunday and Monday"),
        pytest.param(december(1), 0, id="long ago"),
    ],
)
def test_the_streak(active: set[date], count: int) -> None:
    assert streak(active, TODAY) == count


def test_a_day_off_every_week_keeps_it() -> None:
    days = {TODAY - timedelta(days=n) for n in range(60)}
    off = {day for day in days if day.weekday() == 6}

    assert streak(days - off, TODAY) == 60 - len(off)


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session)


def test_a_finish_counts_on_its_manila_day(db_session, user) -> None:
    level_id = seeded_subject(db_session).level_id
    for at in (datetime(2026, 12, 22, 23, 59, tzinfo=TZ), datetime(2026, 12, 23, 0, 1, tzinfo=TZ)):
        make_finish(db_session, user, level_id, finished_at=at)

    assert active_days(db_session, user.clerk_id, TZ) == december(22, 23)


def test_exams_and_learn_tasks_at_either_level_count(db_session, user) -> None:
    college, high_school = (
        seeded_subject(db_session, level) for level in ("college", "high_school")
    )
    exams = [
        (college, 1, {}),
        (high_school, 2, {}),
        (college, 3, {"mode": "practice", "source": "mistakes", "timed": False}),
    ]
    for subject, day, fields in exams:
        make_exam(
            db_session,
            user,
            level_id=subject.level_id,
            status="done",
            submitted_at=datetime(2026, 12, day, 12, tzinfo=TZ),
            submit_reason="submit",
            **fields,
        )
    topic = make_topic(db_session, high_school)
    noon = datetime(2026, 12, 4, 12, tzinfo=TZ)
    make_finish(db_session, user, high_school.level_id, topic, finished_at=noon)
    make_finish(db_session, user, college.level_id, finished_at=noon + timedelta(days=1))
    # A second task on a day changes nothing.
    make_finish(db_session, user, college.level_id, finished_at=noon)

    assert active_days(db_session, user.clerk_id, TZ) == december(1, 2, 3, 4, 5)


def test_discarded_and_open_exams_and_other_students_do_not_count(db_session, user) -> None:
    noon = datetime(2026, 12, 4, 12, tzinfo=TZ)
    make_exam(db_session, user, status="abandoned", created_at=noon, abandoned_at=noon)
    make_exam(db_session, user, created_at=noon)
    other = make_user(db_session)
    make_finish(db_session, other, seeded_subject(db_session).level_id, finished_at=noon)

    assert active_days(db_session, user.clerk_id, TZ) == set()
