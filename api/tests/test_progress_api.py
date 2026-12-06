"""PUT /api/exams/{id}/progress: saving answers, flags, the place and the timer."""

import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.models import User
from oplan_api.services.timeutil import utc_now
from tests.factories import make_user
from tests.papers import PaperExam, paper_exam
from tests.tokens import TokenFactory

USER = "user_progress1"


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def built(db_session: Session, user: User) -> PaperExam:
    return paper_exam(db_session, user)


def put(client: TestClient, tokens: TokenFactory, exam_id: object, body: dict, sub: str = USER):
    return client.put(f"/api/exams/{exam_id}/progress", json=body, headers=tokens.headers(sub))


def body_for(built: PaperExam, **changes: object) -> dict:
    first, second, *_ = built.ids
    return {
        "answers": {first: "B", second: "E"},
        "flags": [second],
        "current": 1,
        "startedSubjects": ["math"],
        "timerOn": True,
        "msLeft": 250_000,
        **changes,
    }


def test_progress_is_saved_and_read_back_by_the_paper(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    first, second, third, *_ = built.ids
    body = body_for(built, answers={first: "B", second: "E", third: None}, flags=[second, second])

    response = put(auth_client, tokens, built.exam.id, body)

    assert response.status_code == 204
    db_session.refresh(built.exam)
    assert built.exam.progress == {
        "answers": {first: "B", second: "E"},
        "flags": [second],
        "current": 1,
        "startedSubjects": ["math"],
        "timerOn": True,
    }
    assert built.exam.ms_left == 250_000
    assert built.exam.progress_saved_at is not None
    assert built.exam.status == "in_progress"
    paper = auth_client.get(f"/api/exams/{built.exam.id}/paper", headers=tokens.headers(USER))
    assert paper.json()["progress"] == {
        "answers": {first: "B", second: "E"},
        "flags": [second],
        "current": 1,
        "startedSubjects": ["math"],
        "timerOn": True,
        "msLeft": 250_000,
    }
    assert paper.json()["record"]["answered"] == 2


def test_a_later_save_replaces_the_earlier_one(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    put(auth_client, tokens, built.exam.id, body_for(built))

    response = put(
        auth_client,
        tokens,
        built.exam.id,
        body_for(built, answers={}, flags=[], timerOn=False, msLeft=None),
    )

    assert response.status_code == 204
    db_session.refresh(built.exam)
    assert built.exam.progress["answers"] == {}
    assert built.exam.progress["timerOn"] is False
    assert built.exam.ms_left is None


def test_the_whole_exam_time_is_allowed(
    auth_client: TestClient, tokens: TokenFactory, built: PaperExam
) -> None:
    # Two sections of 2 and 3 minutes.
    response = put(auth_client, tokens, built.exam.id, body_for(built, msLeft=300_000))

    assert response.status_code == 204


@pytest.mark.parametrize(
    "change",
    [
        {"answers": {"not-in-this-exam": "A"}},
        {"answers": "first"},
        {"flags": ["not-in-this-exam"]},
        {"current": 5},
        {"current": -1},
        {"current": 1.5},
        {"startedSubjects": ["reading"]},
        {"startedSubjects": ["history"]},
        {"msLeft": 300_001},
        {"msLeft": -1},
        {"timerOn": "yes"},
        {"timerOn": None},
        {"extra": True},
    ],
)
def test_progress_that_does_not_fit_the_exam_is_422(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    built: PaperExam,
    change: dict,
) -> None:
    response = put(auth_client, tokens, built.exam.id, body_for(built, **change))

    assert response.status_code == 422
    assert response.json()["code"] == "validation"
    db_session.refresh(built.exam)
    assert built.exam.progress == {}
    assert built.exam.progress_saved_at is None


@pytest.mark.parametrize("label", ["a", "F", ""])
def test_an_answer_must_be_an_option_label(
    auth_client: TestClient, tokens: TokenFactory, built: PaperExam, label: str
) -> None:
    first = built.ids[0]

    response = put(auth_client, tokens, built.exam.id, body_for(built, answers={first: label}))

    assert response.status_code == 422


def test_an_answer_the_question_no_longer_offers_is_dropped_not_refused(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    """An admin edit can remove option E mid-exam; later saves must keep working."""
    first, second, *_ = built.ids  # the first question has four choices, A to D

    response = put(
        auth_client, tokens, built.exam.id, body_for(built, answers={first: "E", second: "E"})
    )

    assert response.status_code == 204
    db_session.refresh(built.exam)
    assert built.exam.progress["answers"] == {second: "E"}


def test_a_body_without_the_timer_state_is_422(
    auth_client: TestClient, tokens: TokenFactory, built: PaperExam
) -> None:
    body = body_for(built)
    del body["timerOn"]

    assert put(auth_client, tokens, built.exam.id, body).status_code == 422


def test_a_submitted_exam_takes_no_progress(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user, status="done", submitted_at=utc_now())

    response = put(auth_client, tokens, built.exam.id, body_for(built))

    assert response.status_code == 409
    assert response.json()["code"] == "exam_done"


def test_an_abandoned_exam_takes_no_progress(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user, status="abandoned", abandoned_at=utc_now())

    response = put(auth_client, tokens, built.exam.id, body_for(built))

    assert response.status_code == 409
    assert response.json()["code"] == "exam_abandoned"


def test_only_the_owner_saves_progress(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    response = put(auth_client, tokens, built.exam.id, body_for(built), sub="user_other2")

    assert response.status_code == 404
    db_session.refresh(built.exam)
    assert built.exam.progress == {}


@pytest.mark.parametrize("exam_id", [uuid.uuid4(), "not-a-uuid"])
def test_progress_for_a_missing_exam_is_404(
    auth_client: TestClient, tokens: TokenFactory, built: PaperExam, exam_id: object
) -> None:
    assert put(auth_client, tokens, exam_id, body_for(built)).status_code == 404


def test_progress_needs_a_session(auth_client: TestClient, built: PaperExam) -> None:
    response = auth_client.put(f"/api/exams/{built.exam.id}/progress", json=body_for(built))

    assert response.status_code == 401
