from collections.abc import Iterator
from datetime import date
from urllib.parse import parse_qs

import httpx
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import Exam, ExamItem, ExamSection, UsageDay
from oplan_api.services.timeutil import local_day, utc_now
from tests.conftest import make_settings
from tests.factories import make_passage, make_question, make_topic, seeded_subject
from tests.test_exam_plan_api import add_bank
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
