"""GET /api/admin/study: weekly totals, the repeat rate and score change."""

from datetime import UTC, date, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import Topic, User
from oplan_api.services.admin.study import load_study
from oplan_api.services.timeutil import local_day, utc_now
from tests.admin_factory import ADMIN_ID
from tests.conftest import make_settings
from tests.factories import make_exam, make_topic, make_user, seeded_subject
from tests.results_factory import done_exam, practice_exam
from tests.tokens import TokenFactory

NOW = utc_now()


@pytest.fixture
def settings() -> Settings:
    return make_settings(admin_clerk_ids=ADMIN_ID)


def study(client: TestClient, tokens: TokenFactory, **params: str) -> dict:
    response = client.get("/api/admin/study", params=params, headers=tokens.headers(ADMIN_ID))
    assert response.status_code == 200, response.text
    return response.json()


def full_mock(session: Session, user: User, topic: Topic, at: datetime, correct: int):
    """A done full mock exam scoring ``correct`` of 40."""
    return done_exam(session, user, at, {topic: (correct, 40)})


def college(body: dict) -> dict:
    return next(row for row in body["scoreChange"] if row["level"] == "college")


def test_weeks_are_manila_weeks_oldest_first_twelve_of_them(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, settings: Settings
) -> None:
    body = study(auth_client, tokens)
    starts = [date.fromisoformat(week["weekStart"]) for week in body["weeks"]]
    today = local_day(utc_now(), settings.tz)
    assert len(starts) == 12
    assert all(start.weekday() == 0 for start in starts)
    assert starts == sorted(starts)
    assert starts[-1] == today - timedelta(days=today.weekday())
    assert starts[0] == starts[-1] - timedelta(weeks=11)

    # Wednesday 16 Dec 2026, noon in Manila (UTC+8); this week starts Monday the 14th.
    now = datetime(2026, 12, 16, 4, 0, tzinfo=UTC)
    monday_early = datetime(2026, 12, 13, 16, 30, tzinfo=UTC)  # Mon 14 Dec, 00:30 Manila
    sunday_late = datetime(2026, 12, 13, 15, 30, tzinfo=UTC)  # Sun 13 Dec, 23:30 Manila
    long_ago = now - timedelta(weeks=13)
    topic = make_topic(db_session, seeded_subject(db_session))
    early = make_user(db_session, created_at=monday_early)
    late = make_user(db_session, created_at=sunday_late)
    make_user(db_session, created_at=long_ago)
    # Two exams by one account this week: two started, one student.
    make_exam(db_session, early, created_at=monday_early, status="abandoned", abandoned_at=now)
    full_mock(db_session, early, topic, monday_early + timedelta(hours=1), 30)
    # Started on Sunday night, submitted on Monday: started last week, finished this week.
    make_exam(
        db_session,
        late,
        created_at=sunday_late,
        status="done",
        submitted_at=monday_early,
        submit_reason="submit",
    )
    make_exam(db_session, late, created_at=long_ago, status="abandoned", abandoned_at=long_ago)

    weeks = load_study(db_session, settings, "students", now).weeks

    assert [week.week_start for week in weeks][-2:] == [date(2026, 12, 7), date(2026, 12, 14)]
    this_week, last_week = weeks[-1], weeks[-2]
    assert (this_week.sign_ups, last_week.sign_ups) == (1, 1)
    assert (this_week.exams_started, last_week.exams_started) == (2, 1)
    assert (this_week.exams_done, last_week.exams_done) == (2, 0)
    assert (this_week.active_students, last_week.active_students) == (1, 1)
    assert sum(week.sign_ups for week in weeks) == 2  # the account from 13 weeks ago is out
    assert sum(week.exams_started for week in weeks) == 3


def test_repeat_rate_counts_students_with_two_done_exams(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    subject = seeded_subject(db_session)
    topic = make_topic(db_session, subject)
    repeater = make_user(db_session)
    full_mock(db_session, repeater, topic, NOW - timedelta(days=3), 20)
    practice_exam(db_session, repeater, NOW - timedelta(days=1), {topic: (5, 10)}, subject=subject)
    once = make_user(db_session)
    full_mock(db_session, once, topic, NOW - timedelta(days=2), 20)
    make_exam(db_session, once, status="abandoned", abandoned_at=NOW)
    in_progress = make_user(db_session)
    make_exam(db_session, in_progress)

    assert study(auth_client, tokens)["repeat"] == {"students": 2, "repeaters": 1, "percent": 50}


def test_repeat_rate_is_null_with_no_finished_exams(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    make_exam(db_session, make_user(db_session))

    assert study(auth_client, tokens)["repeat"] == {"students": 0, "repeaters": 0, "percent": None}


def test_score_change_first_to_latest_full_exam_per_level(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    subject = seeded_subject(db_session)
    topic = make_topic(db_session, subject)
    first_at, latest_at = NOW - timedelta(days=10), NOW - timedelta(days=1)
    # (first, latest) correct of 40: changes +10, +20, -5, 0 and +2.5 points.
    for first, latest in [(20, 24), (10, 18), (30, 28), (25, 25), (16, 17)]:
        user = make_user(db_session)
        full_mock(db_session, user, topic, first_at, first)
        full_mock(db_session, user, topic, latest_at, latest)
    # A full mock in between and a one-subject mock after the latest are not compared.
    middle = make_user(db_session)
    full_mock(db_session, middle, topic, first_at, 20)  # 50%
    full_mock(db_session, middle, topic, first_at + timedelta(days=1), 40)
    full_mock(db_session, middle, topic, latest_at, 22)  # 55%: +5
    done_exam(db_session, middle, NOW, {topic: (0, 10)}, subject=subject)
    # One full mock only: not counted.
    full_mock(db_session, make_user(db_session), topic, first_at, 40)

    body = study(auth_client, tokens)

    # (10 + 20 - 5 + 0 + 2.5 + 5) / 6 = 5.4166... -> 5.4
    assert college(body) == {
        "level": "college",
        "students": 6,
        "averageChange": 5.4,
        "improved": 4,
    }
    assert [row["level"] for row in body["scoreChange"]] == ["college", "high_school"]
    high_school = body["scoreChange"][1]
    assert high_school == {
        "level": "high_school",
        "students": 0,
        "averageChange": None,
        "improved": 0,
    }


def test_score_change_hidden_below_five_students(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    topic = make_topic(db_session, seeded_subject(db_session))
    for _ in range(4):
        user = make_user(db_session)
        full_mock(db_session, user, topic, NOW - timedelta(days=5), 20)
        full_mock(db_session, user, topic, NOW - timedelta(days=1), 30)

    assert college(study(auth_client, tokens)) == {
        "level": "college",
        "students": 4,
        "averageChange": None,
        "improved": 4,
    }


def test_score_change_ignores_practice(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    subject = seeded_subject(db_session)
    topic = make_topic(db_session, subject)
    for _ in range(5):
        user = make_user(db_session)
        full_mock(db_session, user, topic, NOW - timedelta(days=5), 20)
        # A full-length practice and a one-subject practice, both later and higher.
        done_exam(
            db_session,
            user,
            NOW - timedelta(days=3),
            {topic: (36, 40)},
            mode="practice",
            source="fresh",
            timed=False,
        )
        practice_exam(db_session, user, NOW - timedelta(days=1), {topic: (9, 10)}, subject=subject)

    body = study(auth_client, tokens)

    assert college(body) == {
        "level": "college",
        "students": 0,
        "averageChange": None,
        "improved": 0,
    }
    # Practice still counts as finished exams for the repeat rate and the weekly totals.
    assert body["repeat"] == {"students": 5, "repeaters": 5, "percent": 100}
    assert sum(week["examsDone"] for week in body["weeks"]) == 15


def test_admins_never_count_and_test_accounts_switch(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, settings: Settings
) -> None:
    # One fixed `now` for every timestamp and for the week check below, so the two test
    # accounts always land in the same Manila week (the API reads its own clock).
    now = utc_now()
    topic = make_topic(db_session, seeded_subject(db_session))
    admin = make_user(db_session, clerk_id=ADMIN_ID)
    student = make_user(db_session)
    tester = make_user(db_session, is_test_account=True)
    other_tester = make_user(db_session, is_test_account=True)
    for user in (admin, admin, student, tester, tester):
        full_mock(db_session, user, topic, now, 20)
    make_exam(db_session, other_tester, created_at=now, status="abandoned", abandoned_at=now)

    students = study(auth_client, tokens)
    tests = study(auth_client, tokens, accounts="test")

    assert students["accounts"] == "students"
    assert sum(week["signUps"] for week in students["weeks"]) == 1
    assert sum(week["examsStarted"] for week in students["weeks"]) == 1
    assert students["repeat"] == {"students": 1, "repeaters": 0, "percent": 0}

    assert tests["accounts"] == "test"
    assert sum(week["signUps"] for week in tests["weeks"]) == 2
    assert sum(week["examsStarted"] for week in tests["weeks"]) == 3
    assert sum(week["examsDone"] for week in tests["weeks"]) == 2
    assert load_study(db_session, settings, "test", now).weeks[-1].active_students == 2
    assert tests["repeat"] == {"students": 1, "repeaters": 1, "percent": 100}


def test_bad_accounts_value_is_422(auth_client: TestClient, tokens: TokenFactory) -> None:
    response = auth_client.get(
        "/api/admin/study", params={"accounts": "admins"}, headers=tokens.headers(ADMIN_ID)
    )

    assert response.status_code == 422
