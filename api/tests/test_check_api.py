"""POST /api/exams/{id}/items/{index}/check: locking a practice answer before the finish."""

import uuid

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import Answer, ExamTopicResult, SeenQuestion, User
from oplan_api.services.timeutil import utc_now
from tests.factories import make_user
from tests.papers import EXPLANATION, PaperExam, paper_exam
from tests.tokens import TokenFactory

USER = "user_check1"
PRACTICE = {"mode": "practice", "source": "fresh", "timed": False}


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def practice(db_session: Session, user: User) -> PaperExam:
    """Math: B (explained), E (five options, no explanation). Science: B, B, B."""
    return paper_exam(db_session, user, **PRACTICE)


def check(
    client: TestClient,
    tokens: TokenFactory,
    exam_id: object,
    index: object,
    chosen: object,
    sub: str = USER,
):
    return client.post(
        f"/api/exams/{exam_id}/items/{index}/check",
        json={"chosen": chosen},
        headers=tokens.headers(sub),
    )


def answers(session: Session, exam_id: uuid.UUID) -> list[Answer]:
    return list(
        session.scalars(select(Answer).where(Answer.exam_id == exam_id).order_by(Answer.position))
    )


def seen(session: Session) -> dict[str, int]:
    rows = session.execute(
        select(SeenQuestion.question_id, SeenQuestion.times_seen).where(
            SeenQuestion.user_id == USER
        )
    )
    return {question_id: times for question_id, times in rows}


def test_a_check_writes_the_answer_and_marks_the_question_seen(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, practice: PaperExam
) -> None:
    response = check(auth_client, tokens, practice.exam.id, 0, "B")

    assert response.status_code == 200, response.json()
    assert response.json() == {
        "index": 0,
        "chosen": "B",
        "key": "B",
        "correct": True,
        "explanation": EXPLANATION,
    }
    [row] = answers(db_session, practice.exam.id)
    assert (row.position, row.question_id, row.chosen, row.key, row.is_correct) == (
        0,
        practice.ids[0],
        "B",
        "B",
        True,
    )
    assert row.checked_at is not None
    assert seen(db_session) == {practice.ids[0]: 1}
    db_session.refresh(practice.exam)
    assert practice.exam.status == "in_progress"


def test_a_wrong_check_shows_the_key_and_a_missing_explanation_is_null(
    auth_client: TestClient, tokens: TokenFactory, practice: PaperExam
) -> None:
    response = check(auth_client, tokens, practice.exam.id, 1, "A")

    assert response.status_code == 200
    assert response.json() == {
        "index": 1,
        "chosen": "A",
        "key": "E",
        "correct": False,
        "explanation": None,
    }


def test_a_second_check_returns_the_first_result(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, practice: PaperExam
) -> None:
    first = check(auth_client, tokens, practice.exam.id, 3, "A")
    again = check(auth_client, tokens, practice.exam.id, 3, "B")

    assert again.status_code == 200
    assert again.json() == first.json()
    assert again.json()["chosen"] == "A"
    assert again.json()["correct"] is False
    assert [(a.position, a.chosen) for a in answers(db_session, practice.exam.id)] == [(3, "A")]
    assert seen(db_session) == {practice.ids[3]: 1}


def test_a_mock_is_refused_before_anything_is_read(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    mock = paper_exam(db_session, user)

    response = check(auth_client, tokens, mock.exam.id, 0, "B")

    assert response.status_code == 409
    body = response.json()
    assert body["code"] == "not_practice"
    assert body["message"] == "Answers show after you submit a mock exam."
    assert "key" not in body.get("details", {})
    assert answers(db_session, mock.exam.id) == []
    assert seen(db_session) == {}


def test_a_mock_is_refused_even_for_an_item_it_does_not_have(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    mock = paper_exam(db_session, user)

    response = check(auth_client, tokens, mock.exam.id, 99, "B")

    assert response.status_code == 409
    assert response.json()["code"] == "not_practice"


@pytest.mark.parametrize(
    ("fields", "code"),
    [
        ({"status": "done", "submitted_at": utc_now()}, "exam_done"),
        ({"status": "abandoned", "abandoned_at": utc_now()}, "exam_abandoned"),
    ],
)
def test_only_an_exam_in_progress_can_be_checked(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    fields: dict,
    code: str,
) -> None:
    built = paper_exam(db_session, user, **PRACTICE, **fields)

    response = check(auth_client, tokens, built.exam.id, 0, "B")

    assert response.status_code == 409
    assert response.json()["code"] == code
    assert answers(db_session, built.exam.id) == []


@pytest.mark.parametrize("exam_id", ["theirs", uuid.uuid4(), "not-a-uuid"])
def test_only_the_owner_can_check(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    exam_id: object,
) -> None:
    theirs = paper_exam(db_session, make_user(db_session, clerk_id="user_checkother1"), **PRACTICE)

    target = theirs.exam.id if exam_id == "theirs" else exam_id
    response = check(auth_client, tokens, target, 0, "B")

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"
    assert answers(db_session, theirs.exam.id) == []


def test_an_item_the_exam_does_not_have_is_not_found(
    auth_client: TestClient, tokens: TokenFactory, practice: PaperExam
) -> None:
    response = check(auth_client, tokens, practice.exam.id, 5, "B")

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"


@pytest.mark.parametrize("index", [-1, 32_768, "two"])
def test_an_index_out_of_range_is_refused(
    auth_client: TestClient, tokens: TokenFactory, practice: PaperExam, index: object
) -> None:
    response = check(auth_client, tokens, practice.exam.id, index, "B")

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


def test_a_label_the_question_does_not_have_is_refused(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, practice: PaperExam
) -> None:
    # "E" is a label in general, but the first question has only A to D.
    response = check(auth_client, tokens, practice.exam.id, 0, "E")

    assert response.status_code == 422
    body = response.json()
    assert body["code"] == "validation"
    assert body["message"] == "That is not one of this question's options."
    assert answers(db_session, practice.exam.id) == []
    assert seen(db_session) == {}


@pytest.mark.parametrize("chosen", ["Z", "b", None, 1])
def test_a_body_without_an_option_letter_is_refused(
    auth_client: TestClient, tokens: TokenFactory, practice: PaperExam, chosen: object
) -> None:
    response = check(auth_client, tokens, practice.exam.id, 0, chosen)

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


def test_a_checked_answer_wins_at_submit_and_counts_once(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, practice: PaperExam
) -> None:
    first, second, third, fourth, fifth = practice.ids
    assert check(auth_client, tokens, practice.exam.id, 0, "A").status_code == 200  # wrong
    assert check(auth_client, tokens, practice.exam.id, 2, "B").status_code == 200  # right

    # The submission says otherwise for the checked items; the checks stand.
    body = {
        "answers": {first: "B", second: "E", third: "A", fourth: "B", fifth: None},
        "reason": "submit",
    }
    response = auth_client.post(
        f"/api/exams/{practice.exam.id}/submit", json=body, headers=tokens.headers(USER)
    )

    assert response.status_code == 200, response.json()
    assert response.json()["subjects"] == [
        {"slug": "math", "correct": 1, "total": 2},
        {"slug": "science", "correct": 2, "total": 3},
    ]
    rows = answers(db_session, practice.exam.id)
    assert [(a.position, a.chosen, a.is_correct, a.checked_at is not None) for a in rows] == [
        (0, "A", False, True),
        (1, "E", True, False),
        (2, "B", True, True),
        (3, "B", True, False),
        (4, None, False, False),
    ]
    topics = db_session.scalars(
        select(ExamTopicResult).where(ExamTopicResult.exam_id == practice.exam.id)
    ).all()
    assert sorted((t.correct, t.total) for t in topics) == [(1, 2), (2, 3)]
    assert seen(db_session) == dict.fromkeys(practice.ids, 1)


def test_a_check_needs_a_session(auth_client: TestClient) -> None:
    response = auth_client.post(f"/api/exams/{uuid.uuid4()}/items/0/check", json={"chosen": "A"})

    assert response.status_code == 401
