"""GET /api/exams/{id}/review: keys, explanations and the answers given, only once done."""

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.models import Subject, User
from oplan_api.services.timeutil import utc_now
from tests.factories import make_user
from tests.papers import EXPLANATION, PaperExam, paper_exam
from tests.reports_factory import done_exam_of, make_report
from tests.tokens import TokenFactory

USER = "user_review1"
# Every key a review question carries: the paper's, plus the key and explanation.
QUESTION_KEYS = {
    "id",
    "topic",
    "passageId",
    "stem",
    "figure",
    "options",
    "dependsOn",
    "language",
    "key",
    "explanation",
}


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def built(db_session: Session, user: User) -> PaperExam:
    return paper_exam(db_session, user)


def review(client: TestClient, tokens: TokenFactory, exam_id: object, sub: str = USER):
    return client.get(f"/api/exams/{exam_id}/review", headers=tokens.headers(sub))


def submit(client: TestClient, tokens: TokenFactory, built: PaperExam) -> None:
    first, second, third, fourth, _ = built.ids
    answers = {first: "B", second: "A", third: "B", fourth: None}
    response = client.post(
        f"/api/exams/{built.exam.id}/submit",
        json={"answers": answers, "reason": "submit"},
        headers=tokens.headers(USER),
    )
    assert response.status_code == 200


def test_the_review_shows_every_answer_with_its_key_and_explanation(
    auth_client: TestClient, tokens: TokenFactory, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)

    response = review(auth_client, tokens, built.exam.id)

    assert response.status_code == 200
    body = response.json()
    assert body["record"]["status"] == "done"
    assert [s["slug"] for s in body["sections"]] == ["math", "science"]
    items = [item for section in body["sections"] for item in section["items"]]
    assert [(i["index"], i["n"]) for i in items] == [(0, 1), (1, 2), (2, 3), (3, 4), (4, 5)]
    assert [i["question"]["id"] for i in items] == built.ids
    assert [i["report"] for i in items] == [None] * 5
    assert [(i["chosen"], i["correct"]) for i in items] == [
        ("B", True),
        ("A", False),
        ("B", True),
        (None, False),
        (None, False),
    ]
    assert [i["question"]["key"] for i in items] == ["B", "E", "B", "B", "B"]
    assert [i["question"]["explanation"] for i in items] == [
        EXPLANATION,
        None,
        EXPLANATION,
        EXPLANATION,
        None,
    ]
    assert items[1]["question"]["dependsOn"] == built.ids[0]
    assert items[1]["question"]["figure"]["alt"] == "A made-up chart"
    assert items[4]["question"]["figure"] is None  # never uploaded
    passage_id = items[2]["question"]["passageId"]
    assert list(body["passages"]) == [passage_id]
    assert body["passages"][passage_id]["text"] == "A made-up passage."


def test_the_review_keeps_the_key_the_exam_was_graded_with(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    built.questions[0].key = "D"  # an admin fixes the key afterwards
    db_session.flush()

    first = review(auth_client, tokens, built.exam.id).json()["sections"][0]["items"][0]

    assert (first["question"]["key"], first["chosen"], first["correct"]) == ("B", "B", True)


def test_each_reviewed_question_says_its_language(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    built.questions[1].language = "fil"
    db_session.flush()

    body = review(auth_client, tokens, built.exam.id).json()

    questions = [item["question"] for section in body["sections"] for item in section["items"]]
    assert [set(question) for question in questions] == [QUESTION_KEYS] * 5
    assert [question["language"] for question in questions] == ["en", "fil", "en", "en", "en"]


def test_an_exam_in_progress_has_no_review(
    auth_client: TestClient, tokens: TokenFactory, built: PaperExam
) -> None:
    response = review(auth_client, tokens, built.exam.id)

    assert response.status_code == 409
    assert response.json()["code"] == "exam_not_done"


def test_an_abandoned_exam_has_no_review(
    auth_client: TestClient, tokens: TokenFactory, built: PaperExam
) -> None:
    auth_client.delete(f"/api/exams/{built.exam.id}", headers=tokens.headers(USER))

    response = review(auth_client, tokens, built.exam.id)

    assert response.status_code == 409
    assert response.json()["code"] == "exam_abandoned"


def test_someone_elses_review_is_not_found(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    make_user(db_session, clerk_id="user_reviewother")

    response = review(auth_client, tokens, built.exam.id, sub="user_reviewother")

    assert response.status_code == 404


def test_the_review_says_which_questions_the_student_has_reported(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    sent = auth_client.post(
        f"/api/exams/{built.exam.id}/items/2/report",
        json={"reason": "unclear", "note": "Which table?"},
        headers=tokens.headers(USER),
    )
    assert sent.status_code == 200

    body = review(auth_client, tokens, built.exam.id).json()

    items = [item for section in body["sections"] for item in section["items"]]
    assert [i["report"] is not None for i in items] == [False, False, True, False, False]
    assert items[2]["report"] == {
        "reason": "unclear",
        "note": "Which table?",
        "reportedAt": sent.json()["reportedAt"],
    }


def test_the_review_leaves_out_closed_and_other_students_reports(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    other = make_user(db_session, clerk_id="user_reviewother")
    math = db_session.get(Subject, built.questions[0].subject_id)
    theirs = done_exam_of(db_session, other, math, built.questions[:1])
    make_report(db_session, other, theirs, 0)
    make_report(
        db_session, user, built, 1, status="resolved", resolved_at=utc_now(), resolved_by="user_a1"
    )

    body = review(auth_client, tokens, built.exam.id).json()

    items = [item for section in body["sections"] for item in section["items"]]
    assert [i["report"] for i in items] == [None] * 5
