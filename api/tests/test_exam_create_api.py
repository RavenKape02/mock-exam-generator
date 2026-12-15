from collections.abc import Iterator
from datetime import date
from urllib.parse import parse_qs

import httpx
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import Exam, ExamItem, ExamSection, Level, Topic, UsageDay, User
from oplan_api.services.records import timer_on
from oplan_api.services.timeutil import local_day, utc_now
from oplan_api.services.turnstile import TEST_TOKEN
from tests.conftest import make_settings
from tests.factories import (
    make_exam,
    make_passage,
    make_question,
    make_topic,
    make_user,
    seeded_subject,
)
from tests.test_exam_plan_api import add_bank, get_plan
from tests.tokens import TokenFactory

USER = "user_starter1"
PASSING = {"success": True, "hostname": "localhost", "action": "start-exam"}
FULL = {
    "level": "college",
    "type": "full",
    "perSubject": 10,
    "timed": True,
    "turnstileToken": "tok",
}


@pytest.fixture
def settings() -> Settings:
    return make_settings(turnstile_secret_key="made-up-turnstile-secret")


class Siteverify:
    """A stand-in for Cloudflare: answers ``body`` and records each token it was sent."""

    def __init__(self) -> None:
        self.body: object = PASSING
        self.tokens: list[str] = []

    def __call__(self, request: httpx.Request) -> httpx.Response:
        self.tokens.append(parse_qs(request.content.decode())["response"][0])
        return httpx.Response(200, json=self.body)


@pytest.fixture
def siteverify(auth_app: FastAPI) -> Iterator[Siteverify]:
    fake = Siteverify()
    client = httpx.Client(transport=httpx.MockTransport(fake))
    auth_app.state.http_client = client
    yield fake
    client.close()


def start(client: TestClient, tokens: TokenFactory, sub: str = USER, **changes) -> httpx.Response:
    return client.post("/api/exams", json={**FULL, **changes}, headers=tokens.headers(sub))


def today() -> date:
    return local_day(utc_now(), make_settings().tz)


def used_today(session: Session, user_id: str) -> int:
    return (
        session.scalar(
            select(UsageDay.questions).where(UsageDay.user_id == user_id, UsageDay.day == today())
        )
        or 0
    )


def test_starting_a_full_exam_saves_it_and_charges_the_limit(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    add_bank(db_session)

    response = start(auth_client, tokens)

    assert response.status_code == 201, response.json()
    body = response.json()
    assert body["shortBy"] == {"math": 0, "science": 0, "reading": 0, "language": 0}
    assert siteverify.tokens == ["tok"]
    exam = db_session.get(Exam, body["id"])
    assert exam is not None
    assert (exam.user_id, exam.type, exam.status, exam.question_count) == (
        USER,
        "full",
        "in_progress",
        40,
    )
    assert exam.per_subject == 10 and exam.timed is True and exam.subject_id is None
    assert (exam.mode, exam.source, exam.topic_id, exam.from_exam_id) == ("mock", None, None, None)
    sections = db_session.scalars(
        select(ExamSection).where(ExamSection.exam_id == exam.id).order_by(ExamSection.position)
    ).all()
    assert [(s.question_count, s.minutes) for s in sections] == [(10, 10)] * 4
    items = db_session.scalars(
        select(ExamItem).where(ExamItem.exam_id == exam.id).order_by(ExamItem.position)
    ).all()
    assert [i.number for i in items] == list(range(1, 41))
    assert [i.section_position for i in items] == [p for p in range(4) for _ in range(10)]
    assert len({i.question_id for i in items}) == 40
    assert not any(i.is_repeat for i in items)
    assert used_today(db_session, USER) == 40


def test_a_short_subject_exam_charges_only_what_it_got(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    science = seeded_subject(db_session, slug="science")
    topic = make_topic(db_session, science)
    passage = make_passage(db_session, science)
    for i in range(6):
        make_question(db_session, topic, passage_id=passage.id if i < 3 else None, sort_key=i)

    response = start(auth_client, tokens, type="subject", subject="science", timed=False)

    assert response.status_code == 201
    assert response.json()["shortBy"] == {"science": 4}
    exam = db_session.get(Exam, response.json()["id"])
    assert exam is not None
    assert (exam.type, exam.subject_id, exam.question_count, exam.timed) == (
        "subject",
        science.id,
        6,
        False,
    )
    items = db_session.scalars(
        select(ExamItem).where(ExamItem.exam_id == exam.id).order_by(ExamItem.position)
    ).all()
    passage_positions = [i.position for i in items if i.passage_id == passage.id]
    assert passage_positions == list(range(passage_positions[0], passage_positions[0] + 3))
    assert used_today(db_session, USER) == 6


def test_a_failed_turnstile_check_touches_no_table(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    add_bank(db_session, per_topic=5)
    siteverify.body = {"success": False, "error-codes": ["invalid-input-response"]}

    response = start(auth_client, tokens, sub="user_bot1")

    assert response.status_code == 403
    assert response.json()["code"] == "turnstile_failed"
    assert db_session.get(User, "user_bot1") is None
    assert db_session.scalar(select(func.count()).select_from(Exam)) == 0


def test_turnstile_is_not_called_without_a_session(
    auth_client: TestClient, siteverify: Siteverify
) -> None:
    response = auth_client.post("/api/exams", json=FULL)

    assert response.status_code == 401
    assert siteverify.tokens == []


def test_an_exam_in_progress_blocks_a_new_one(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    add_bank(db_session)
    user = make_user(db_session, clerk_id=USER)
    current = make_exam(db_session, user)

    response = start(auth_client, tokens)

    assert response.status_code == 409
    assert response.json()["code"] == "in_progress"
    assert response.json()["details"] == {"id": str(current.id)}
    assert used_today(db_session, USER) == 0


def test_the_daily_limit_is_checked_before_building(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    add_bank(db_session)
    make_user(db_session, clerk_id=USER)
    db_session.add(UsageDay(user_id=USER, day=today(), questions=1170))
    db_session.flush()

    response = start(auth_client, tokens)

    assert response.status_code == 409
    assert response.json()["code"] == "daily_limit"
    assert response.json()["details"] == {"usedToday": 1170, "left": 30}
    assert db_session.scalar(select(func.count()).select_from(Exam)) == 0


def test_short_subject_fits_when_the_requested_count_would_not(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    siteverify: Siteverify,
    settings: Settings,
) -> None:
    science = seeded_subject(db_session, slug="science")
    topic = make_topic(db_session, science)
    for i in range(6):
        make_question(db_session, topic, sort_key=i)
    make_user(db_session, clerk_id=USER)
    used = settings.daily_limit - 8  # 10 asked for > 8 left >= 6 built
    db_session.add(UsageDay(user_id=USER, day=today(), questions=used))
    db_session.flush()

    response = start(auth_client, tokens, type="subject", subject="science")

    assert response.status_code == 201, response.json()
    assert response.json()["shortBy"] == {"science": 4}
    assert used_today(db_session, USER) == used + 6


def test_an_exam_with_no_questions_is_refused(
    auth_client: TestClient, tokens: TokenFactory, siteverify: Siteverify
) -> None:
    response = start(auth_client, tokens, level="high_school")

    assert response.status_code == 409
    assert response.json()["code"] == "no_questions"


@pytest.mark.parametrize(
    "changes",
    [
        {"type": "subject"},
        {"subject": "math"},
        {"perSubject": 15},
        {"timed": "yes"},
        {"turnstileToken": ""},
        {"level": "upcat"},
    ],
)
def test_bad_requests_are_422(
    auth_client: TestClient, tokens: TokenFactory, siteverify: Siteverify, changes: dict
) -> None:
    response = start(auth_client, tokens, **changes)

    assert response.status_code == 422
    assert response.json()["code"] == "validation"
    assert siteverify.tokens == []


@pytest.mark.parametrize(
    "answer",
    [
        {**PASSING, "hostname": "evil.example"},
        {**PASSING, "action": "login"},
        {"success": True},
        "not a json object",
    ],
    ids=["other-host", "other-action", "no-hostname", "not-an-object"],
)
def test_tokens_cloudflare_did_not_vouch_for_are_refused(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    siteverify: Siteverify,
    answer: object,
) -> None:
    add_bank(db_session, per_topic=5)
    siteverify.body = answer

    response = start(auth_client, tokens, sub="user_bot2")

    assert response.status_code == 403
    assert response.json()["code"] == "turnstile_failed"
    assert db_session.get(User, "user_bot2") is None


def test_siteverify_being_down_refuses_the_start(
    auth_app: FastAPI, auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    def unreachable(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("no route", request=request)

    auth_app.state.http_client = httpx.Client(transport=httpx.MockTransport(unreachable))

    response = start(auth_client, tokens, sub="user_bot3")

    assert response.status_code == 403
    assert response.json()["code"] == "turnstile_failed"
    assert db_session.get(User, "user_bot3") is None


def test_a_server_without_a_turnstile_secret_refuses_every_start(
    auth_app: FastAPI,
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    siteverify: Siteverify,
) -> None:
    auth_app.state.settings = make_settings()

    response = start(auth_client, tokens)

    assert response.status_code == 403
    assert response.json()["code"] == "turnstile_failed"
    assert siteverify.tokens == []
    assert db_session.scalar(select(func.count()).select_from(Exam)) == 0


# Cloudflare's answer to its always-pass test secret: no real hostname or action.
TEST_ANSWER = {"success": True, "hostname": "example.com", "action": ""}


def test_the_dummy_test_token_starts_an_exam_outside_production(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    add_bank(db_session, per_topic=5)
    siteverify.body = TEST_ANSWER

    response = start(auth_client, tokens, turnstileToken=TEST_TOKEN)

    assert response.status_code == 201
    assert siteverify.tokens == [TEST_TOKEN]


def test_the_dummy_test_token_is_refused_in_production(
    auth_app: FastAPI,
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    siteverify: Siteverify,
) -> None:
    add_bank(db_session, per_topic=5)
    auth_app.state.settings = auth_app.state.settings.model_copy(update={"app_env": "production"})
    siteverify.body = TEST_ANSWER

    response = start(auth_client, tokens, sub="user_bot4", turnstileToken=TEST_TOKEN)

    assert response.status_code == 403
    assert response.json()["code"] == "turnstile_failed"
    assert db_session.get(User, "user_bot4") is None


def test_a_closed_level_is_422(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    add_bank(db_session, level="high_school", per_topic=5)
    db_session.execute(update(Level).where(Level.slug == "high_school").values(is_open=False))
    db_session.flush()

    response = start(auth_client, tokens, level="high_school")

    assert response.status_code == 422
    assert response.json()["code"] == "level_closed"
    assert db_session.scalar(select(func.count()).select_from(Exam)) == 0


def test_the_in_progress_exam_is_blocked_even_for_a_one_subject_exam(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    add_bank(db_session)
    first = start(auth_client, tokens, type="subject", subject="math")
    assert first.status_code == 201

    second = start(auth_client, tokens)

    assert second.status_code == 409
    assert second.json()["details"] == {"id": first.json()["id"]}
    assert used_today(db_session, USER) == 10


# --- Practice ----------------------------------------------------------------------

PRACTICE = {"mode": "practice", "type": "subject", "subject": "math", "timed": False}


def test_a_fresh_practice_of_one_subject_is_saved_and_charged(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    add_bank(db_session)

    response = start(auth_client, tokens, **PRACTICE, perSubject=20)

    assert response.status_code == 201, response.json()
    assert response.json()["shortBy"] == {"math": 0}
    exam = db_session.get(Exam, response.json()["id"])
    assert exam is not None
    assert (exam.mode, exam.source, exam.type, exam.timed) == (
        "practice",
        "fresh",
        "subject",
        False,
    )
    assert (exam.per_subject, exam.question_count, exam.topic_id) == (20, 20, None)
    assert timer_on(exam) is False
    assert used_today(db_session, USER) == 20


def test_a_topic_practice_keeps_to_its_topic(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    topics = add_bank(db_session)
    topic = topics["math"][1]

    response = start(auth_client, tokens, **PRACTICE, perSubject=30, topic=topic.slug)

    assert response.status_code == 201, response.json()
    exam = db_session.get(Exam, response.json()["id"])
    assert exam is not None
    assert (exam.source, exam.topic_id, exam.question_count) == ("fresh", topic.id, 30)
    items = db_session.scalars(select(ExamItem).where(ExamItem.exam_id == exam.id)).all()
    assert {i.topic_id for i in items} == {topic.id}
    assert used_today(db_session, USER) == 30

    listed = auth_client.get("/api/exams", headers=tokens.headers(USER)).json()["items"]
    assert listed[0]["mode"] == "practice"
    assert (listed[0]["source"], listed[0]["topic"], listed[0]["timed"]) == (
        "fresh",
        topic.slug,
        False,
    )
    assert "fromExam" not in listed[0]


def test_a_short_topic_practice_is_not_filled_from_other_topics(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    math = seeded_subject(db_session, slug="math")
    small, big = make_topic(db_session, math, sort_order=1), make_topic(db_session, math)
    for _ in range(4):
        make_question(db_session, small)
    for _ in range(20):
        make_question(db_session, big)

    response = start(auth_client, tokens, **PRACTICE, perSubject=10, topic=small.slug)

    assert response.status_code == 201, response.json()
    assert response.json()["shortBy"] == {"math": 6}
    items = db_session.scalars(
        select(ExamItem).where(ExamItem.exam_id == response.json()["id"])
    ).all()
    assert len(items) == 4 and {i.topic_id for i in items} == {small.id}
    assert used_today(db_session, USER) == 4


def test_a_mock_record_has_no_practice_fields(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, siteverify: Siteverify
) -> None:
    add_bank(db_session)
    assert start(auth_client, tokens).status_code == 201

    record = auth_client.get("/api/exams", headers=tokens.headers(USER)).json()["items"][0]

    assert record["mode"] == "mock"
    assert not {"source", "topic", "fromExam"} & record.keys()


def _other_subject_topic(topics: dict[str, list[Topic]], session: Session) -> dict:
    return {**PRACTICE, "topic": topics["science"][0].slug}


def _inactive_topic(topics: dict[str, list[Topic]], session: Session) -> dict:
    topic = topics["math"][0]
    topic.is_active = False
    session.flush()
    return {**PRACTICE, "topic": topic.slug}


def _topic_on_a_mock(topics: dict[str, list[Topic]], session: Session) -> dict:
    return {"type": "subject", "subject": "math", "topic": topics["math"][0].slug}


@pytest.mark.parametrize(
    "changes",
    [
        lambda topics, session: {**PRACTICE, "timed": True},
        lambda topics, session: {**PRACTICE, "perSubject": 40},
        lambda topics, session: {"mode": "practice", "timed": False},
        _other_subject_topic,
        _inactive_topic,
        _topic_on_a_mock,
        lambda topics, session: {"source": "fresh"},
    ],
    ids=[
        "timed-practice",
        "practice-of-40",
        "fresh-full-exam",
        "topic-of-another-subject",
        "inactive-topic",
        "topic-on-a-mock",
        "source-on-a-mock",
    ],
)
def test_bad_practice_requests_are_422(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    siteverify: Siteverify,
    changes,
) -> None:
    topics = add_bank(db_session, per_topic=5)

    response = start(auth_client, tokens, **changes(topics, db_session))

    assert response.status_code == 422, response.json()
    assert response.json()["code"] == "validation"
    assert db_session.scalar(select(func.count()).select_from(Exam)) == 0
    assert used_today(db_session, USER) == 0


def test_the_plan_previews_a_topic_practice(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    topics = add_bank(db_session)
    first, second = topics["math"]

    plan = get_plan(
        auth_client,
        tokens,
        mode="practice",
        type="subject",
        subject="math",
        topic=second.slug,
        perSubject=20,
    )

    assert plan["total"] == 20 and plan["charge"] == 20
    [subject] = plan["subjects"]
    counts = {t["slug"]: (t["count"], t["unseen"]) for t in subject["topics"]}
    assert counts == {first.slug: (0, 30), second.slug: (20, 30)}


def test_the_plan_caps_a_practice_at_30_by_default(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    add_bank(db_session)
    make_user(db_session, clerk_id=USER, default_count=60)

    plan = get_plan(auth_client, tokens, mode="practice", type="subject", subject="math")

    assert plan["total"] == 30


@pytest.mark.parametrize(
    "params",
    [
        {"mode": "practice"},
        {"mode": "practice", "type": "subject", "subject": "math", "perSubject": 40},
        {"type": "subject", "subject": "math", "topic": "anything"},
        {"mode": "practice", "type": "subject", "subject": "math", "topic": "no-such-topic"},
        {"mode": "practice", "type": "subject", "subject": "math", "source": "mistakes"},
    ],
    ids=["full", "count-40", "topic-on-a-mock", "unknown-topic", "mistakes-not-yet"],
)
def test_the_plan_refuses_bad_practice_requests(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, params: dict
) -> None:
    add_bank(db_session, per_topic=5)

    response = auth_client.get(
        "/api/exams/plan", params={"level": "college", **params}, headers=tokens.headers(USER)
    )

    assert response.status_code == 422
    assert response.json()["code"] == "validation"
