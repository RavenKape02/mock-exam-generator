from fastapi.testclient import TestClient
from sqlalchemy import update
from sqlalchemy.orm import Session

from oplan_api.models import Level
from tests.factories import make_topic, seeded_subject


def level(body: dict, slug: str) -> dict:
    return next(item for item in body["levels"] if item["slug"] == slug)


def subject(level_body: dict, slug: str) -> dict:
    return next(item for item in level_body["subjects"] if item["slug"] == slug)


def test_catalog_lists_both_levels_and_their_subjects_in_order(db_client: TestClient) -> None:
    response = db_client.get("/api/catalog")

    assert response.status_code == 200
    assert response.headers["cache-control"] == "public, max-age=300"
    body = response.json()
    assert [item["slug"] for item in body["levels"]] == ["college", "high_school"]
    college, high_school = body["levels"]
    assert [s["slug"] for s in college["subjects"]] == ["math", "science", "reading", "language"]
    assert [s["slug"] for s in high_school["subjects"]] == [
        "science",
        "math",
        "english",
        "abstract",
    ]
    assert subject(high_school, "abstract")["isFigureOnly"] is True
    assert subject(college, "math")["isFigureOnly"] is False
    assert set(subject(college, "math")) == {"slug", "name", "short", "isFigureOnly", "topics"}


def test_catalog_sends_the_exam_options(db_client: TestClient) -> None:
    body = db_client.get("/api/catalog").json()

    assert body["questionCounts"] == [10, 20, 30, 40, 50, 60]
    assert body["dailyLimit"] == 1200
    assert body["minutesPerQuestion"] == 1.0


def test_catalog_lists_active_topics_by_sort_order(
    db_client: TestClient, db_session: Session
) -> None:
    math = seeded_subject(db_session, "college", "math")
    make_topic(db_session, math, slug="made-up-geometry", name="Made-up geometry", sort_order=2)
    make_topic(db_session, math, slug="made-up-algebra", name="Made-up algebra", sort_order=1)
    make_topic(
        db_session, math, slug="made-up-retired", name="Retired", sort_order=0, is_active=False
    )

    college = level(db_client.get("/api/catalog").json(), "college")

    assert subject(college, "math")["topics"] == [
        {"slug": "made-up-algebra", "name": "Made-up algebra"},
        {"slug": "made-up-geometry", "name": "Made-up geometry"},
    ]
    assert subject(college, "science")["topics"] == []


def test_a_closed_level_is_still_listed(db_client: TestClient, db_session: Session) -> None:
    db_session.execute(update(Level).where(Level.slug == "high_school").values(is_open=False))
    db_session.flush()

    body = db_client.get("/api/catalog").json()

    assert level(body, "high_school")["isOpen"] is False
    assert level(body, "college")["isOpen"] is True


def test_catalog_needs_no_sign_in(db_client: TestClient) -> None:
    assert db_client.get("/api/catalog").status_code == 200
