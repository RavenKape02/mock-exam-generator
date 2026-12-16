"""GET /api/dashboard: the exam in progress, recent results, the full trend and usage."""

from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.models import Topic, User
from oplan_api.services.dashboard import FULL_TREND_COUNT, RECENT_COUNT
from tests.factories import make_exam, make_topic, make_user, seeded_subject
from tests.results_factory import done_exam, practice_exam
from tests.tokens import TokenFactory

USER = "user_dashboard1"
DAY = datetime(2026, 11, 2, 2, 0, tzinfo=UTC)


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def algebra(db_session: Session) -> Topic:
    math = seeded_subject(db_session, slug="math")
    return make_topic(db_session, math, slug="algebra", name="Algebra")


@pytest.fixture
def biology(db_session: Session) -> Topic:
    science = seeded_subject(db_session, slug="science")
    return make_topic(db_session, science, slug="biology", name="Biology")


def get(client: TestClient, tokens: TokenFactory, level: str = "college"):
    return client.get(f"/api/dashboard?level={level}", headers=tokens.headers(USER))


def test_a_new_student_sees_an_empty_dashboard_and_a_full_limit(
    auth_client: TestClient, tokens: TokenFactory, user: User
) -> None:
    response = get(auth_client, tokens)

    assert response.status_code == 200
    body = response.json()
    assert body["inProgress"] is None
    assert body["latestDone"] is None
    assert body["recent"] == []
    assert body["fullTrend"] == []
    assert body["weakTopics"] == []
    assert body["usage"]["usedToday"] == 0
    assert body["usage"]["left"] == body["usage"]["dailyLimit"]


def test_the_dashboard_shows_recent_results_and_the_full_trend(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    algebra: Topic,
    biology: Topic,
) -> None:
    math = seeded_subject(db_session, slug="math")
    full = [
        done_exam(db_session, user, DAY + timedelta(days=i), {algebra: (i, 4), biology: (2, 4)})
        for i in range(4)
    ]
    one_subject = done_exam(
        db_session, user, DAY + timedelta(days=5), {algebra: (1, 3)}, subject=math
    )
    latest = done_exam(
        db_session, user, DAY + timedelta(days=6), {algebra: (3, 4), biology: (1, 4)}
    )
    running = make_exam(db_session, user, progress={"answers": {"q": "C"}}, ms_left=600)

    body = get(auth_client, tokens).json()

    assert body["inProgress"]["id"] == str(running.id)
    assert body["inProgress"]["answered"] == 1
    assert body["latestDone"]["id"] == str(latest.id)
    assert [r["id"] for r in body["recent"]] == [
        str(latest.id),
        str(one_subject.id),
        str(full[3].id),
        str(full[2].id),
    ]
    assert body["fullTrend"] == [
        {"id": str(exam.id), "date": f"2026-11-0{2 + i}", "percent": p}
        for i, (exam, p) in enumerate(zip(full, [25, 38, 50, 63], strict=True))
    ] + [{"id": str(latest.id), "date": "2026-11-08", "percent": 50}]
    assert [
        (w["topic"], w["name"], w["correct"], w["total"], w["percent"]) for w in body["weakTopics"]
    ] == [("biology", "Biology", 1, 4, 25), ("algebra", "Algebra", 3, 4, 75)]


def test_a_topic_at_five_of_five_is_never_a_weak_topic(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    algebra: Topic,
    biology: Topic,
) -> None:
    done_exam(db_session, user, DAY, {algebra: (5, 5), biology: (2, 5)})

    weak = get(auth_client, tokens).json()["weakTopics"]

    assert [w["topic"] for w in weak] == ["biology"]


def test_an_exam_with_every_topic_right_has_no_weak_topics(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    algebra: Topic,
    biology: Topic,
) -> None:
    done_exam(db_session, user, DAY, {algebra: (5, 5), biology: (4, 4)})

    body = get(auth_client, tokens).json()

    assert body["latestDone"] is not None
    assert body["weakTopics"] == []


def test_the_full_trend_keeps_only_the_latest_exams(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, algebra: Topic
) -> None:
    exams = [
        done_exam(db_session, user, DAY + timedelta(hours=i), {algebra: (1, 1)})
        for i in range(FULL_TREND_COUNT + 2)
    ]

    trend = get(auth_client, tokens).json()["fullTrend"]

    assert [p["id"] for p in trend] == [str(e.id) for e in exams[2:]]


def test_other_levels_and_users_stay_out_but_the_exam_in_progress_shows(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, algebra: Topic
) -> None:
    hs_math = seeded_subject(db_session, level="high_school", slug="math")
    running = make_exam(db_session, user, level_id=hs_math.level_id, per_subject=10)
    done_exam(db_session, user, DAY, {algebra: (1, 2)})
    other = make_user(db_session, clerk_id="user_dashboardother")
    done_exam(db_session, other, DAY, {algebra: (0, 2)})

    body = get(auth_client, tokens, "high_school").json()

    assert body["inProgress"]["id"] == str(running.id)
    assert body["inProgress"]["level"] == "high_school"
    assert body["latestDone"] is None
    assert body["recent"] == []


def test_practice_is_listed_but_never_the_last_score_or_in_the_trend(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    algebra: Topic,
    biology: Topic,
) -> None:
    math = seeded_subject(db_session, slug="math")
    mock = done_exam(db_session, user, DAY, {algebra: (3, 4), biology: (1, 4)})
    practice = practice_exam(
        db_session, user, DAY + timedelta(days=1), {algebra: (0, 10)}, subject=math
    )

    body = get(auth_client, tokens).json()

    assert [r["id"] for r in body["recent"]] == [str(practice.id), str(mock.id)]
    assert body["recent"][0]["mode"] == "practice"
    assert body["latestDone"]["id"] == str(mock.id)
    assert [p["id"] for p in body["fullTrend"]] == [str(mock.id)]
    assert [(w["topic"], w["correct"], w["total"]) for w in body["weakTopics"]] == [
        ("biology", 1, 4),
        ("algebra", 3, 4),
    ]


def test_the_last_score_reaches_past_a_run_of_practice(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    algebra: Topic,
    biology: Topic,
) -> None:
    math = seeded_subject(db_session, slug="math")
    mock = done_exam(db_session, user, DAY, {algebra: (1, 4), biology: (4, 4)})
    practices = [
        practice_exam(
            db_session, user, DAY + timedelta(days=1 + i), {algebra: (5, 10)}, subject=math
        )
        for i in range(RECENT_COUNT)
    ]

    body = get(auth_client, tokens).json()

    assert [r["id"] for r in body["recent"]] == [str(e.id) for e in reversed(practices)]
    assert body["latestDone"]["id"] == str(mock.id)
    assert body["latestDone"]["mode"] == "mock"
    assert [w["topic"] for w in body["weakTopics"]] == ["algebra"]
    assert [p["id"] for p in body["fullTrend"]] == [str(mock.id)]


def test_only_practice_means_no_last_score_yet(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, algebra: Topic
) -> None:
    math = seeded_subject(db_session, slug="math")
    practice = practice_exam(db_session, user, DAY, {algebra: (2, 10)}, subject=math)

    body = get(auth_client, tokens).json()

    assert [r["id"] for r in body["recent"]] == [str(practice.id)]
    assert body["latestDone"] is None
    assert body["fullTrend"] == []
    assert body["weakTopics"] == []


def test_the_dashboard_needs_a_level(
    auth_client: TestClient, tokens: TokenFactory, user: User
) -> None:
    response = auth_client.get("/api/dashboard", headers=tokens.headers(USER))

    assert response.status_code == 422
