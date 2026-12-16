"""GET /api/progress: subject trends, topic totals and the weakest topics of one level."""

from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.models import SavedQuestion, Topic, User
from oplan_api.services.topic_totals import TopicTotal, weakest
from tests.factories import make_exam, make_question, make_topic, make_user, seeded_subject
from tests.reports_factory import done_exam_of
from tests.results_factory import answered_exam, done_exam, practice_exam
from tests.tokens import TokenFactory

USER = "user_progressreport1"
DAY = datetime(2026, 11, 2, 2, 0, tzinfo=UTC)


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def topics(db_session: Session) -> dict[str, Topic]:
    math = seeded_subject(db_session, slug="math")
    science = seeded_subject(db_session, slug="science")
    return {
        "algebra": make_topic(db_session, math, slug="algebra", name="Algebra", sort_order=1),
        "geometry": make_topic(db_session, math, slug="geometry", name="Geometry", sort_order=2),
        "biology": make_topic(db_session, science, slug="biology", name="Biology", sort_order=1),
    }


def get(client: TestClient, tokens: TokenFactory, level: str = "college"):
    return client.get(f"/api/progress?level={level}", headers=tokens.headers(USER))


def total(subject: str, topic: str, correct: int, count: int, order: int = 1) -> TopicTotal:
    return TopicTotal(subject, 1, topic, order, topic.title(), correct, count)


def test_weakest_sorts_by_share_right_then_by_more_answers_then_order() -> None:
    totals = [
        total("math", "a", 1, 2, order=1),
        total("math", "b", 2, 4, order=2),
        total("math", "c", 0, 1, order=3),
        total("math", "d", 9, 10, order=4),
        total("math", "e", 0, 0, order=5),
    ]

    picked = weakest(totals, 3)

    assert [(w.topic, w.percent) for w in picked] == [("c", 0), ("b", 50), ("a", 50)]


def test_a_topic_answered_all_right_is_never_weak() -> None:
    totals = [
        total("math", "a", 5, 5, order=1),
        total("math", "b", 4, 5, order=2),
        total("math", "c", 1, 1, order=3),
    ]

    assert [w.topic for w in weakest(totals, 3)] == ["b"]
    assert weakest([total("math", "a", 5, 5)], 3) == []


def test_progress_leaves_a_topic_at_five_of_five_out_of_the_weakest(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    topics: dict[str, Topic],
) -> None:
    done_exam(db_session, user, DAY, {topics["algebra"]: (5, 5), topics["biology"]: (3, 5)})

    body = get(auth_client, tokens).json()

    assert {"subject": "math", "topic": "algebra", "correct": 5, "total": 5} in body["topics"]
    assert [w["topic"] for w in body["weakest"]] == ["biology"]


def test_progress_sums_every_done_exam_of_the_level(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    topics: dict[str, Topic],
) -> None:
    algebra, geometry, biology = topics["algebra"], topics["geometry"], topics["biology"]
    first = done_exam(db_session, user, DAY, {algebra: (1, 4), geometry: (3, 4), biology: (2, 4)})
    second = done_exam(
        db_session,
        user,
        DAY + timedelta(days=1),
        {algebra: (2, 2)},
        subject=seeded_subject(db_session, slug="math"),
    )
    # Not counted: in progress, abandoned, another level, another user.
    make_exam(db_session, user)
    make_exam(db_session, user, status="abandoned", abandoned_at=DAY)
    hs_math = seeded_subject(db_session, level="high_school", slug="math")
    done_exam(
        db_session,
        user,
        DAY,
        {make_topic(db_session, hs_math): (0, 5)},
        subject=hs_math,
        level_id=hs_math.level_id,
    )
    other = make_user(db_session, clerk_id="user_progressreportother")
    done_exam(db_session, other, DAY, {algebra: (0, 9)})

    response = get(auth_client, tokens)

    assert response.status_code == 200
    body = response.json()
    trends = {s["slug"]: s["trend"] for s in body["subjects"]}
    assert list(trends) == ["math", "science", "reading", "language"]
    assert trends["math"] == [
        {"examId": str(first.id), "date": "2026-11-02", "percent": 50},
        {"examId": str(second.id), "date": "2026-11-03", "percent": 100},
    ]
    assert trends["science"] == [{"examId": str(first.id), "date": "2026-11-02", "percent": 50}]
    assert trends["reading"] == []
    assert body["topics"] == [
        {"subject": "math", "topic": "algebra", "correct": 3, "total": 6},
        {"subject": "math", "topic": "geometry", "correct": 3, "total": 4},
        {"subject": "science", "topic": "biology", "correct": 2, "total": 4},
    ]
    assert [(w["topic"], w["name"], w["percent"]) for w in body["weakest"]] == [
        ("algebra", "Algebra", 50),
        ("biology", "Biology", 50),
        ("geometry", "Geometry", 75),
    ]


def test_practice_counts_for_topics_but_stays_out_of_the_trends(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    topics: dict[str, Topic],
) -> None:
    algebra, biology = topics["algebra"], topics["biology"]
    math = seeded_subject(db_session, slug="math")
    mock = done_exam(db_session, user, DAY, {algebra: (3, 4), biology: (2, 4)})
    practice_exam(db_session, user, DAY + timedelta(days=1), {algebra: (1, 10)}, subject=math)

    body = get(auth_client, tokens).json()

    trends = {s["slug"]: s["trend"] for s in body["subjects"]}
    assert [p["examId"] for p in trends["math"]] == [str(mock.id)]
    assert [p["examId"] for p in trends["science"]] == [str(mock.id)]
    assert {t["topic"]: (t["correct"], t["total"]) for t in body["topics"]} == {
        "algebra": (4, 14),
        "biology": (2, 4),
    }
    assert [w["topic"] for w in body["weakest"]] == ["algebra", "biology"]


def test_progress_before_any_exam_is_empty(
    auth_client: TestClient, tokens: TokenFactory, user: User
) -> None:
    body = get(auth_client, tokens, "high_school").json()

    assert [s["trend"] for s in body["subjects"]] == [[], [], [], []]
    assert body["topics"] == []
    assert body["weakest"] == []
    assert body["mistakes"] == 0
    assert body["saved"] == 0


def test_progress_counts_the_mistakes_left_to_retry(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    topics: dict[str, Topic],
) -> None:
    algebra, biology = topics["algebra"], topics["biology"]
    fixed, missed, blank = (make_question(db_session, algebra) for _ in range(3))
    retired, right = make_question(db_session, biology), make_question(db_session, biology)
    answered_exam(
        db_session,
        user,
        DAY,
        [(fixed, "A"), (missed, "A"), (blank, None), (retired, "C"), (right, "B")],
    )
    answered_exam(db_session, user, DAY + timedelta(days=1), [(fixed, "B")])
    retired.status = "inactive"
    db_session.flush()

    body = get(auth_client, tokens).json()

    assert body["mistakes"] == 2
    assert get(auth_client, tokens, "high_school").json()["mistakes"] == 0


def test_progress_counts_the_saved_questions_of_the_level(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    topics: dict[str, Topic],
) -> None:
    math = seeded_subject(db_session, slug="math")
    english = seeded_subject(db_session, level="high_school", slug="english")
    college = [make_question(db_session, topics["algebra"]) for _ in range(3)]
    grammar = make_topic(db_session, english, slug="grammar")
    high_school = [make_question(db_session, grammar)]
    exams = [
        done_exam_of(db_session, user, math, college),
        done_exam_of(db_session, user, english, high_school),
    ]
    for paper, positions in zip(exams, ([0, 2], [0]), strict=True):
        for position in positions:
            db_session.add(
                SavedQuestion(
                    user_id=user.clerk_id,
                    question_id=paper.questions[position].id,
                    exam_id=paper.exam.id,
                    position=position,
                )
            )
    db_session.flush()

    assert get(auth_client, tokens).json()["saved"] == 2
    assert get(auth_client, tokens, "high_school").json()["saved"] == 1


def test_progress_needs_a_known_level(
    auth_client: TestClient, tokens: TokenFactory, user: User
) -> None:
    assert get(auth_client, tokens, "upcat").status_code == 422
    assert auth_client.get("/api/progress", headers=tokens.headers(USER)).status_code == 422
