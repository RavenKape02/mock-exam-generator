"""GET /api/learn: the streak, today's tasks and every topic's level."""

from __future__ import annotations

import uuid
from collections.abc import Iterator
from contextlib import contextmanager
from datetime import UTC, datetime, timedelta
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import Connection, event
from sqlalchemy.orm import Session

from oplan_api.models import Exam, Question, Topic, User
from oplan_api.services.learn.home import weakest_order
from oplan_api.services.learn.levels import TopicState
from oplan_api.services.seen import mark_seen
from oplan_api.services.timeutil import utc_now
from oplan_api.services.usage import charge_questions
from tests.factories import make_exam, make_question, make_topic, make_user, seeded_subject
from tests.learn_factory import TZ, make_answer, make_finish, make_review, make_set, today
from tests.reports_factory import exam_of
from tests.results_factory import answered_exam
from tests.tokens import TokenFactory

USER = "user_learnhome1"
DAY = timedelta(days=1)
LESSON = "college/math/algebra/1-like-terms"


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def algebra(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session), slug="algebra", sort_order=1)


@pytest.fixture
def geometry(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session), slug="geometry", sort_order=2)


def home(client: TestClient, tokens: TokenFactory, level: str = "college") -> dict[str, Any]:
    response = client.get(f"/api/learn?level={level}", headers=tokens.headers(USER))
    assert response.status_code == 200, response.json()
    return response.json()


def add_questions(session: Session, topic: Topic, count: int) -> list[Question]:
    return [make_question(session, topic, sort_key=n) for n in range(count)]


def make_mock(session: Session, user: User, days_ago: int, **fields: Any) -> Exam:
    """A submitted exam: a full college mock, unless told."""
    values: dict[str, Any] = {
        "status": "done",
        "submitted_at": utc_now() - days_ago * DAY,
        "submit_reason": "submit",
        **fields,
    }
    return make_exam(session, user, **values)


def test_it_needs_a_token_and_a_level(auth_client, tokens) -> None:
    assert auth_client.get("/api/learn?level=college").status_code == 401
    assert auth_client.get("/api/learn", headers=tokens.headers(USER)).status_code == 422


def test_a_new_student(auth_client, tokens, db_session, user, algebra, geometry) -> None:
    science = make_topic(db_session, seeded_subject(db_session, slug="science"), slug="biology")
    make_topic(db_session, seeded_subject(db_session), slug="retired", is_active=False)
    add_questions(db_session, algebra, 2)

    body = home(auth_client, tokens)

    usage = body.pop("usage")
    assert (usage["usedToday"], usage["left"]) == (0, usage["dailyLimit"])
    fresh = {"state": "new", "answered": 0, "correct": 0, "openSet": None}
    assert body == {
        "level": "college",
        "streak": {"days": 0, "todayDone": False},
        "review": {"left": 0, "doneToday": 0},
        "mock": {"due": True, "doneToday": False, "lastOn": None, "openExamId": None},
        "topicDone": None,
        "examDate": None,
        "daysLeft": None,
        "topics": [
            {"subject": "math", "topic": algebra.slug, **fresh, "rank": 0, "newLeft": 2},
            {"subject": "math", "topic": geometry.slug, **fresh, "rank": 1, "newLeft": 0},
            {"subject": "science", "topic": science.slug, **fresh, "rank": 2, "newLeft": 0},
        ],
        "finishedLessons": [],
    }


# --- Topics -----------------------------------------------------------------


def test_the_weakest_order() -> None:
    states = {
        1: TopicState(answered=10, correct=10, days=2),  # mastered
        2: TopicState(answered=10, correct=8, days=1),  # good
        3: TopicState(answered=4, correct=2, days=1),  # new, with answers
        # 4 has no answers
        5: TopicState(answered=6, correct=3, days=1),  # learning, half right
        6: TopicState(answered=10, correct=5, days=1),  # learning, half right, surer
        7: TopicState(answered=10, correct=4, days=1),  # learning, weakest
        8: TopicState(answered=10, correct=5, days=1),  # a full tie with 6: catalog order
        9: TopicState(answered=2, correct=0, days=1),  # new, with answers, weaker than 3
        # 10 has no answers
    }

    assert weakest_order(range(1, 11), states) == [7, 6, 8, 5, 9, 3, 4, 10, 2, 1]


def test_topics_carry_their_level_and_rank(
    auth_client, tokens, db_session, user, algebra, geometry
) -> None:
    for topic, right in ((algebra, 4), (geometry, 2)):
        for n, question in enumerate(add_questions(db_session, topic, 5)):
            make_answer(db_session, user, question, "B" if n < right else "A")

    topics = home(auth_client, tokens)["topics"]

    fields = ("topic", "state", "answered", "correct", "rank")
    assert [tuple(topic[name] for name in fields) for topic in topics] == [
        ("algebra", "good", 5, 4, 1),
        ("geometry", "learning", 5, 2, 0),
    ]


def test_new_left_is_what_quick_5_can_give(
    auth_client, tokens, db_session, user, algebra, geometry
) -> None:
    bank = add_questions(db_session, algebra, 4)
    mark_seen(db_session, USER, [bank[0].id], utc_now())
    # In the open exam: not new until that exam ends.
    exam_of(db_session, user, seeded_subject(db_session), [bank[1]])
    # A chain of six never fits in a Quick 5, and one that starts in another topic is left out.
    parent = make_question(db_session, algebra)
    for _ in range(5):
        parent = make_question(db_session, algebra, depends_on=parent.id)
    root = make_question(db_session, geometry)
    make_question(db_session, algebra, depends_on=root.id)
    pair = make_question(db_session, algebra)
    make_question(db_session, algebra, depends_on=pair.id)

    left = {topic["topic"]: topic["newLeft"] for topic in home(auth_client, tokens)["topics"]}

    assert left == {"algebra": 4, "geometry": 1}
    for topic, count in left.items():
        response = auth_client.post(
            "/api/learn/quick-5",
            json={"id": str(uuid.uuid4()), "level": "college", "subject": "math", "topic": topic},
            headers=tokens.headers(USER),
        )
        assert len(response.json()["questions"]) == count
    after = home(auth_client, tokens)
    assert [topic["newLeft"] for topic in after["topics"]] == [0, 0]
    assert after["usage"]["usedToday"] == 5


def start_quick_5(client: TestClient, tokens: TokenFactory, topic: Topic) -> dict[str, Any]:
    response = client.post(
        "/api/learn/quick-5",
        json={"id": str(uuid.uuid4()), "level": "college", "subject": "math", "topic": topic.slug},
        headers=tokens.headers(USER),
    )
    assert response.status_code == 200, response.json()
    return response.json()


@pytest.mark.parametrize("ran_out", ["topic", "daily limit"])
def test_a_half_done_quick_5_is_offered_when_nothing_new_can_be(
    auth_client, tokens, db_session, user, algebra, geometry, ran_out
) -> None:
    bank = add_questions(db_session, algebra, 5 if ran_out == "topic" else 9)
    if ran_out == "daily limit":
        limit = home(auth_client, tokens)["usage"]["dailyLimit"]
        charge_questions(db_session, USER, today(), limit - 5, limit)
    given = start_quick_5(auth_client, tokens, algebra)
    for question in [q for q in bank if q.id in {g["id"] for g in given["questions"][:2]}]:
        make_answer(db_session, user, question, kind="quick5", set_id=uuid.UUID(given["id"]))

    body = home(auth_client, tokens)

    assert (body["topics"][0]["newLeft"] == 0) == (ran_out == "topic")
    assert (body["usage"]["left"] == 0) == (ran_out == "daily limit")
    assert [topic["openSet"] for topic in body["topics"]] == [{"size": 5, "left": 3}, None]
    again = start_quick_5(auth_client, tokens, algebra)
    assert (again["id"], len(again["questions"])) == (given["id"], 3)
    assert again["usage"]["usedToday"] == body["usage"]["usedToday"]


@pytest.mark.parametrize("over", ["answered", "finished", "yesterday", "hidden", "older"])
def test_a_quick_5_that_is_over_is_not_offered(
    auth_client, tokens, db_session, user, algebra, over
) -> None:
    bank = add_questions(db_session, algebra, 2)
    day = today() - DAY if over == "yesterday" else today()
    created_at = utc_now() - timedelta(minutes=5)
    quick = make_set(db_session, user, algebra, bank, day=day, created_at=created_at)
    if over == "answered":
        for question in bank:
            make_answer(db_session, user, question, kind="quick5", set_id=quick.id)
    elif over == "finished":
        level_id = seeded_subject(db_session).level_id
        make_finish(db_session, user, level_id, algebra, id=quick.id)
    elif over == "hidden":
        exam_of(db_session, user, seeded_subject(db_session), bank)
    elif over == "older":  # only the topic's newest set goes on
        newer = make_set(db_session, user, algebra, bank[:1], created_at=utc_now())
        make_answer(db_session, user, bank[0], kind="quick5", set_id=newer.id)

    assert [topic["openSet"] for topic in home(auth_client, tokens)["topics"]] == [None]


# --- Today's tasks ----------------------------------------------------------


def test_review_left_counts_what_was_reviewed_today(
    auth_client, tokens, db_session, user, algebra
) -> None:
    bank = add_questions(db_session, algebra, 20)
    for question in bank[:14]:
        make_review(db_session, user, question)
    for question in bank[14:17]:
        make_answer(db_session, user, question)
    make_answer(db_session, user, bank[17], answered_at=utc_now() - DAY)
    make_review(db_session, user, bank[18], due_on=today() + DAY)

    assert home(auth_client, tokens)["review"] == {"left": 12, "doneToday": 3}

    # Fewer due than today's cap leaves room for.
    for question in bank[:10]:
        question.status = "inactive"
    db_session.flush()
    assert home(auth_client, tokens)["review"] == {"left": 4, "doneToday": 3}


def test_review_left_matches_the_review(auth_client, tokens, db_session, user, algebra) -> None:
    for question in add_questions(db_session, algebra, 18):
        make_review(db_session, user, question)

    left = home(auth_client, tokens)["review"]["left"]
    review = auth_client.get("/api/learn/review?level=college", headers=tokens.headers(USER))

    assert left == len(review.json()["questions"]) == 15


def test_nothing_is_left_past_the_daily_cap(auth_client, tokens, db_session, user, algebra) -> None:
    bank = add_questions(db_session, algebra, 17)
    for question in bank[:16]:
        make_answer(db_session, user, question)
    make_review(db_session, user, bank[16])

    assert home(auth_client, tokens)["review"] == {"left": 0, "doneToday": 16}


@pytest.mark.parametrize(
    ("days_ago", "exam_in", "due"),
    [
        (6, None, False),
        (7, None, True),
        (0, None, False),
        (2, 30, False),
        (3, 30, True),
        (3, 0, True),
        (3, 31, False),
        (3, -1, False),
        (7, 31, True),
    ],
)
def test_when_a_mock_is_due(auth_client, tokens, db_session, user, days_ago, exam_in, due) -> None:
    make_mock(db_session, user, days_ago)
    make_mock(db_session, user, days_ago + 20)
    user.exam_date = today() + exam_in * DAY if exam_in is not None else None
    db_session.flush()

    assert home(auth_client, tokens)["mock"] == {
        "due": due,
        "doneToday": days_ago == 0,
        "lastOn": (today() - days_ago * DAY).isoformat(),
        "openExamId": None,
    }


def test_practice_and_discarded_exams_are_not_mocks(auth_client, tokens, db_session, user) -> None:
    practice = {"mode": "practice", "source": "mistakes", "timed": False}
    make_mock(db_session, user, 0, **practice)
    make_exam(db_session, user, status="abandoned", abandoned_at=utc_now())
    running = make_exam(db_session, user, **practice)

    nothing = {"due": True, "doneToday": False, "lastOn": None, "openExamId": None}
    assert home(auth_client, tokens)["mock"] == nothing

    running.status, running.abandoned_at = "abandoned", utc_now()
    db_session.flush()
    mock = make_exam(db_session, user)
    assert home(auth_client, tokens)["mock"] == {**nothing, "openExamId": str(mock.id)}
    # The other level's plan does not offer this exam.
    assert home(auth_client, tokens, "high_school")["mock"] == nothing


@pytest.mark.parametrize(("exam_in", "days_left"), [(68, 68), (0, 0), (-1, None)])
def test_the_exam_date(auth_client, tokens, db_session, user, exam_in, days_left) -> None:
    user.exam_date = today() + exam_in * DAY
    db_session.flush()

    body = home(auth_client, tokens)

    assert (body["examDate"], body["daysLeft"]) == (user.exam_date.isoformat(), days_left)


def test_topic_done_is_the_latest_lesson_or_quick_5_of_today(
    auth_client, tokens, db_session, user, algebra, geometry
) -> None:
    level_id = seeded_subject(db_session).level_id
    midnight = datetime.combine(today(), datetime.min.time(), tzinfo=TZ)
    lesson = {"kind": "lesson", "lesson_id": LESSON}
    make_finish(
        db_session, user, level_id, algebra, **lesson, finished_at=midnight - timedelta(seconds=1)
    )
    make_finish(db_session, user, level_id)  # a Daily review
    assert home(auth_client, tokens)["topicDone"] is None

    make_finish(db_session, user, level_id, algebra, **lesson, finished_at=midnight)
    assert home(auth_client, tokens)["topicDone"] == {
        "kind": "lesson",
        "subject": "math",
        "topic": "algebra",
        "lessonId": LESSON,
        "size": None,
    }

    # With three new questions left, it was a Quick 3.
    quick = make_set(db_session, user, geometry, add_questions(db_session, geometry, 3))
    make_finish(
        db_session,
        user,
        level_id,
        geometry,
        id=quick.id,
        finished_at=midnight + timedelta(microseconds=1),
    )
    assert home(auth_client, tokens)["topicDone"] == {
        "kind": "quick5",
        "subject": "math",
        "topic": "geometry",
        "lessonId": None,
        "size": 3,
    }


def test_finished_lessons_are_listed_once(auth_client, tokens, db_session, user, algebra) -> None:
    level_id = seeded_subject(db_session).level_id
    other = "college/math/algebra/2-one-step"
    for lesson_id, days_ago in ((LESSON, 0), (LESSON, 40), (other, 3)):
        make_finish(
            db_session,
            user,
            level_id,
            algebra,
            kind="lesson",
            lesson_id=lesson_id,
            finished_at=utc_now() - days_ago * DAY,
        )
    make_finish(db_session, user, level_id, algebra)

    assert home(auth_client, tokens)["finishedLessons"] == [LESSON, other]


def test_the_streak_spans_both_levels_and_nothing_else_does(
    auth_client, tokens, db_session, user, algebra
) -> None:
    high_school = seeded_subject(db_session, "high_school")
    theirs = make_topic(db_session, high_school, slug="algebra")
    questions = add_questions(db_session, theirs, 3)
    answered_exam(
        db_session, user, utc_now() - DAY, [(questions[0], "A")], level_id=high_school.level_id
    )
    make_review(db_session, user, questions[0])
    make_answer(db_session, user, questions[1])
    lesson_id = "high_school/math/algebra/1-like-terms"
    make_finish(db_session, user, high_school.level_id, theirs, kind="lesson", lesson_id=lesson_id)

    college = home(auth_client, tokens)
    other = home(auth_client, tokens, "high_school")

    assert college["streak"] == other["streak"] == {"days": 2, "todayDone": True}
    assert college["review"] == {"left": 0, "doneToday": 0}
    assert college["mock"]["lastOn"] is None
    assert college["topicDone"] is None
    assert college["finishedLessons"] == []
    assert [(topic["topic"], topic["answered"]) for topic in college["topics"]] == [("algebra", 0)]
    assert other["review"] == {"left": 1, "doneToday": 1}
    assert other["mock"]["lastOn"] == (today() - DAY).isoformat()
    assert other["topicDone"]["lessonId"] == lesson_id
    assert other["finishedLessons"] == [lesson_id]
    assert [(topic["topic"], topic["answered"]) for topic in other["topics"]] == [("algebra", 2)]


def test_a_manila_morning_is_a_new_day(
    auth_client, tokens, db_session, user, monkeypatch: pytest.MonkeyPatch
) -> None:
    """17:30 UTC on the 14th is already the 15th in Manila."""
    monkeypatch.setattr(
        "oplan_api.services.learn.home.utc_now",
        lambda: datetime(2026, 12, 14, 17, 30, tzinfo=UTC),
    )
    make_mock(db_session, user, 0, submitted_at=datetime(2026, 12, 14, 12, tzinfo=TZ))

    body = home(auth_client, tokens)

    assert body["streak"] == {"days": 1, "todayDone": False}
    assert body["mock"]["lastOn"] == "2026-12-14"
    assert body["mock"]["doneToday"] is False
    assert body["usage"]["resetsAt"] == "2026-12-16T00:00:00+08:00"


@contextmanager
def counted_selects(connection: Connection) -> Iterator[list[str]]:
    seen: list[str] = []

    def record(_conn, _cursor, statement: str, *_args: object) -> None:
        if statement.lstrip().upper().startswith(("SELECT", "WITH")):
            seen.append(statement)

    event.listen(connection, "before_cursor_execute", record)
    try:
        yield seen
    finally:
        event.remove(connection, "before_cursor_execute", record)


def test_the_number_of_queries_is_fixed(
    auth_client, tokens, db_connection, db_session, user, algebra
) -> None:
    db_session.expire_all()
    with counted_selects(db_connection) as empty:
        home(auth_client, tokens)

    level_id = seeded_subject(db_session).level_id
    for slug in ("math", "science", "reading"):
        for _ in range(4):
            topic = make_topic(db_session, seeded_subject(db_session, slug=slug))
            asked = add_questions(db_session, topic, 6)
            answered_exam(db_session, user, utc_now() - DAY, [(q, "A") for q in asked[:3]])
            for question in asked[3:]:
                make_review(db_session, user, question)
                make_answer(db_session, user, question)
            make_set(db_session, user, topic, asked[3:])
            make_finish(db_session, user, level_id, topic, kind="lesson", lesson_id=LESSON)
    db_session.commit()
    db_session.expire_all()
    with counted_selects(db_connection) as full:
        assert len(home(auth_client, tokens)["topics"]) == 13

    assert len(full) == len(empty)
