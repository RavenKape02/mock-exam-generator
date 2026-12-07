"""DELETE /api/exams/{id}: abandoning an in-progress exam."""

import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.models import SeenQuestion, UsageDay, User
from oplan_api.services.exam_create import in_progress_exam_id
from oplan_api.services.timeutil import local_day, utc_now
from tests.conftest import make_settings
from tests.factories import make_user
from tests.papers import PaperExam, paper_exam
from tests.tokens import TokenFactory

USER = "user_quitter1"


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def built(db_session: Session, user: User) -> PaperExam:
    return paper_exam(db_session, user)


def abandon(client: TestClient, tokens: TokenFactory, exam_id: object, sub: str = USER):
    return client.delete(f"/api/exams/{exam_id}", headers=tokens.headers(sub))


def test_abandoning_frees_the_slot_but_keeps_the_charge(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    today = local_day(utc_now(), make_settings().tz)
    db_session.add(UsageDay(user_id=USER, day=today, questions=5))
    db_session.flush()

    response = abandon(auth_client, tokens, built.exam.id)

    assert response.status_code == 204
    db_session.refresh(built.exam)
    assert built.exam.status == "abandoned"
    assert built.exam.abandoned_at is not None
    assert in_progress_exam_id(db_session, USER) is None
    # The daily limit is not refunded, and nothing is marked seen.
    assert db_session.get(UsageDay, (USER, today)).questions == 5
    assert db_session.scalar(select(func.count()).select_from(SeenQuestion)) == 0
    listed = auth_client.get("/api/exams", headers=tokens.headers(USER)).json()["items"]
    assert listed == []


def test_abandoning_twice_is_harmless(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    abandon(auth_client, tokens, built.exam.id)
    db_session.refresh(built.exam)
    first_time = built.exam.abandoned_at

    response = abandon(auth_client, tokens, built.exam.id)

    assert response.status_code == 204
    db_session.refresh(built.exam)
    assert built.exam.abandoned_at == first_time


def test_an_abandoned_exam_can_no_longer_be_taken(
    auth_client: TestClient, tokens: TokenFactory, built: PaperExam
) -> None:
    abandon(auth_client, tokens, built.exam.id)
    headers = tokens.headers(USER)

    paper = auth_client.get(f"/api/exams/{built.exam.id}/paper", headers=headers)
    progress = auth_client.put(
        f"/api/exams/{built.exam.id}/progress", json={"timerOn": False}, headers=headers
    )

    assert paper.status_code == progress.status_code == 409
    assert paper.json()["code"] == progress.json()["code"] == "exam_abandoned"


def test_a_submitted_exam_cannot_be_abandoned(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user, status="done", submitted_at=utc_now())

    response = abandon(auth_client, tokens, built.exam.id)

    assert response.status_code == 409
    assert response.json()["code"] == "exam_done"
    db_session.refresh(built.exam)
    assert built.exam.status == "done"


def test_only_the_owner_can_abandon(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    response = abandon(auth_client, tokens, built.exam.id, sub="user_other3")

    assert response.status_code == 404
    db_session.refresh(built.exam)
    assert built.exam.status == "in_progress"


@pytest.mark.parametrize("exam_id", [uuid.uuid4(), "not-a-uuid"])
def test_abandoning_a_missing_exam_is_404(
    auth_client: TestClient, tokens: TokenFactory, exam_id: object
) -> None:
    assert abandon(auth_client, tokens, exam_id).status_code == 404


def test_abandoning_needs_a_session(auth_client: TestClient, built: PaperExam) -> None:
    assert auth_client.delete(f"/api/exams/{built.exam.id}").status_code == 401
