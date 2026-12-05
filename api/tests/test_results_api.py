"""GET /api/exams/{id}: one exam's record and the previous score."""

from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.models import Topic, User
from oplan_api.services.scoring import percent
from tests.factories import make_exam, make_topic, make_user, seeded_subject
from tests.results_factory import done_exam
from tests.tokens import TokenFactory

USER = "user_results1"
DAY = datetime(2026, 11, 2, 2, 0, tzinfo=UTC)  # 10:00 in Manila


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def algebra(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session, slug="math"), slug="algebra")


@pytest.fixture
def biology(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session, slug="science"), slug="biology")


def get(client: TestClient, tokens: TokenFactory, exam_id: object, sub: str = USER):
    return client.get(f"/api/exams/{exam_id}", headers=tokens.headers(sub))


@pytest.mark.parametrize(
    ("correct", "total", "expected"),
    [(0, 0, 0), (0, 3, 0), (1, 3, 33), (2, 3, 67), (1, 8, 13), (3, 8, 38), (5, 5, 100)],
)
def test_percent_rounds_halves_up_like_the_web_app(correct: int, total: int, expected: int) -> None:
    assert percent(correct, total) == expected


def test_a_done_exam_comes_with_the_one_before_it(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    algebra: Topic,
    biology: Topic,
) -> None:
    oldest = done_exam(db_session, user, DAY, {algebra: (1, 4), biology: (1, 4)})
    middle = done_exam(
        db_session, user, DAY + timedelta(days=1), {algebra: (3, 4), biology: (2, 4)}
    )
    latest = done_exam(
        db_session, user, DAY + timedelta(days=2), {algebra: (4, 4), biology: (4, 4)}
    )

    response = get(auth_client, tokens, middle.id)

    assert response.status_code == 200
    body = response.json()
    assert body["id"] == str(middle.id)
    assert body["status"] == "done"
    assert body["date"] == "2026-11-03"
    assert body["subjects"] == [
        {"slug": "math", "correct": 3, "total": 4},
        {"slug": "science", "correct": 2, "total": 4},
    ]
    assert body["previous"] == {"id": str(oldest.id), "date": "2026-11-02", "percent": 25}
    assert get(auth_client, tokens, oldest.id).json()["previous"] is None
    assert get(auth_client, tokens, latest.id).json()["previous"]["percent"] == 63


def test_previous_matches_level_type_and_subject(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    algebra: Topic,
    biology: Topic,
) -> None:
    math = seeded_subject(db_session, slug="math")
    science = seeded_subject(db_session, slug="science")
    hs_math = seeded_subject(db_session, level="high_school", slug="math")
    hs_topic = make_topic(db_session, hs_math)
    math_before = done_exam(db_session, user, DAY, {algebra: (1, 2)}, subject=math)
    done_exam(db_session, user, DAY + timedelta(hours=1), {biology: (2, 2)}, subject=science)
    done_exam(db_session, user, DAY + timedelta(hours=2), {algebra: (2, 2), biology: (2, 2)})
    done_exam(
        db_session,
        user,
        DAY + timedelta(hours=3),
        {hs_topic: (2, 2)},
        subject=hs_math,
        level_id=hs_math.level_id,
    )
    math_now = done_exam(
        db_session, user, DAY + timedelta(hours=4), {algebra: (2, 2)}, subject=math
    )

    body = get(auth_client, tokens, math_now.id).json()

    assert body["subject"] == "math"
    assert body["previous"] == {"id": str(math_before.id), "date": "2026-11-02", "percent": 50}


def test_an_exam_in_progress_gets_the_latest_done_one(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, algebra: Topic
) -> None:
    done_exam(db_session, user, DAY, {algebra: (1, 2)})
    latest = done_exam(db_session, user, DAY + timedelta(days=1), {algebra: (2, 2)})
    running = make_exam(db_session, user, progress={"answers": {"q": "A"}}, ms_left=1000)

    body = get(auth_client, tokens, running.id).json()

    assert body["status"] == "in-progress"
    assert body["answered"] == 1
    assert body["msLeft"] == 1000
    assert body["subjects"] == []
    assert body["previous"]["id"] == str(latest.id)


def test_abandoned_foreign_and_made_up_exams_are_not_found(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, algebra: Topic
) -> None:
    abandoned = make_exam(db_session, user, status="abandoned", abandoned_at=DAY)
    other = make_user(db_session, clerk_id="user_resultsother")
    theirs = done_exam(db_session, other, DAY, {algebra: (1, 1)})

    codes = [
        get(auth_client, tokens, abandoned.id).status_code,
        get(auth_client, tokens, theirs.id).status_code,
        get(auth_client, tokens, "not-a-uuid").status_code,
    ]

    assert codes == [404, 404, 404]
