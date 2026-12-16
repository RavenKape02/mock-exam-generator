"""GET /api/exams/{id}/review: keys, explanations and the answers given, only once done."""

from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.models import Question, Subject, User
from oplan_api.schemas.admin.questions import QuestionEdit
from oplan_api.services.admin.question_edit import edit_question, locked_question
from oplan_api.services.timeutil import utc_now
from tests.factories import make_source, make_user
from tests.papers import EXPLANATION, PaperExam, paper_exam
from tests.reports_factory import done_exam_of, exam_of, make_report
from tests.tokens import TokenFactory

USER = "user_review1"
# Every key a review question carries: the paper's, plus the key, explanation and source.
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
    "source",
}
# Every key a review item carries.
ITEM_KEYS = {
    "index",
    "n",
    "subject",
    "question",
    "chosen",
    "correct",
    "flagged",
    "saved",
    "originalKey",
    "editedAfter",
    "report",
}
ADMIN = "user_reviewadmin1"


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def built(db_session: Session, user: User) -> PaperExam:
    return paper_exam(db_session, user)


def review(client: TestClient, tokens: TokenFactory, exam_id: object, sub: str = USER):
    return client.get(f"/api/exams/{exam_id}/review", headers=tokens.headers(sub))


def submit(
    client: TestClient, tokens: TokenFactory, built: PaperExam, flags: list[str] | None = None
) -> None:
    first, second, third, fourth, _ = built.ids
    answers = {first: "B", second: "A", third: "B", fourth: None}
    body: dict[str, object] = {"answers": answers, "reason": "submit"}
    if flags is not None:
        body["flags"] = flags
    response = client.post(
        f"/api/exams/{built.exam.id}/submit",
        json=body,
        headers=tokens.headers(USER),
    )
    assert response.status_code == 200


def items_of(body: dict) -> list[dict]:
    return [item for section in body["sections"] for item in section["items"]]


def admin_edit(session: Session, question: Question, topic: str, **changes: object) -> None:
    """Edit ``question`` as the admin page does (which re-grades a changed key)."""
    values: dict[str, object] = {
        "topic": topic,
        "stem": question.stem,
        "options": question.options,
        "key": question.key,
        "explanation": question.explanation,
    }
    values.update(changes)
    locked_question(session, question.id)
    assert edit_question(session, question, QuestionEdit.model_validate(values), ADMIN)
    session.flush()
    session.expire_all()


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
    assert [set(i) for i in items] == [ITEM_KEYS] * 5
    assert [i["report"] for i in items] == [None] * 5
    assert [(i["originalKey"], i["editedAfter"]) for i in items] == [(None, False)] * 5
    assert [i["flagged"] for i in items] == [False] * 5
    assert [i["saved"] for i in items] == [False] * 5
    assert body["record"]["regraded"] is False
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
    assert [(v["width"], v["height"]) for v in items[1]["question"]["figure"]["variants"]] == [
        (480, 384)
    ]
    assert items[4]["question"]["figure"] is None  # never uploaded
    passage_id = items[2]["question"]["passageId"]
    assert list(body["passages"]) == [passage_id]
    assert body["passages"][passage_id]["text"] == "A made-up passage."


def test_the_review_shows_which_questions_were_flagged_at_submit(
    auth_client: TestClient, tokens: TokenFactory, built: PaperExam
) -> None:
    # A flagged right answer, a flagged blank, and a flagged question left unanswered.
    submit(auth_client, tokens, built, flags=[built.ids[0], built.ids[3], built.ids[4]])

    items = items_of(review(auth_client, tokens, built.exam.id).json())

    assert [(i["flagged"], i["chosen"], i["correct"]) for i in items] == [
        (True, "B", True),
        (False, "A", False),
        (False, "B", True),
        (True, None, False),
        (True, None, False),
    ]


def test_the_review_says_which_questions_are_saved_from_any_exam(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    # A later exam repeats the fourth question; the student saves it from there.
    science = db_session.get(Subject, built.questions[3].subject_id)
    later = done_exam_of(db_session, user, science, [built.questions[3]])
    other = make_user(db_session, clerk_id="user_reviewother1")
    theirs = done_exam_of(db_session, other, science, [built.questions[2]])
    for exam_id, sub in (
        (built.exam.id, USER),
        (later.exam.id, USER),
        (theirs.exam.id, other.clerk_id),
    ):
        index = 1 if exam_id == built.exam.id else 0
        saved = auth_client.put(
            f"/api/exams/{exam_id}/items/{index}/saved", headers=tokens.headers(sub)
        )
        assert saved.status_code == 200

    items = items_of(review(auth_client, tokens, built.exam.id).json())

    # Another student's save of the third question is not this student's.
    assert [i["saved"] for i in items] == [False, True, False, True, False]


def test_the_review_keeps_the_key_the_exam_was_graded_with(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    """A key changed in the database without a re-grade leaves the answer as graded."""
    submit(auth_client, tokens, built)
    built.questions[0].key = "D"
    db_session.flush()

    body = review(auth_client, tokens, built.exam.id).json()

    first = items_of(body)[0]
    assert (first["question"]["key"], first["chosen"], first["correct"]) == ("B", "B", True)
    assert (first["originalKey"], first["editedAfter"]) == (None, False)
    assert body["record"]["regraded"] is False


def test_a_corrected_key_shows_the_new_key_and_the_one_it_replaced(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    admin_edit(db_session, built.questions[1], "algebra", key="A")  # answered A, graded on E

    body = review(auth_client, tokens, built.exam.id).json()

    items = items_of(body)
    second = items[1]
    assert (second["question"]["key"], second["chosen"], second["correct"]) == ("A", "A", True)
    assert (second["originalKey"], second["editedAfter"]) == ("E", False)
    assert [(i["originalKey"], i["editedAfter"]) for i in items[:1] + items[2:]] == [
        (None, False)
    ] * 4
    assert body["record"]["regraded"] is True
    assert body["record"]["subjects"][0] == {"slug": "math", "correct": 2, "total": 2}


def test_a_key_put_back_shows_no_correction_but_says_it_was_edited(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    admin_edit(db_session, built.questions[1], "algebra", key="A")
    admin_edit(db_session, built.questions[1], "algebra", key="E")

    body = review(auth_client, tokens, built.exam.id).json()

    second = items_of(body)[1]
    assert (second["question"]["key"], second["correct"]) == ("E", False)
    assert (second["originalKey"], second["editedAfter"]) == (None, True)
    assert body["record"]["regraded"] is False


def test_a_question_edited_after_the_exam_says_so(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    first, _, third, *_ = built.questions
    options = [{"label": o["label"], "text": f"{o['text']} (clearer)"} for o in first.options]
    admin_edit(db_session, first, "algebra", options=options)
    db_session.refresh(built.exam)
    submitted_at = built.exam.submitted_at
    assert submitted_at is not None
    third.edited_at = submitted_at - timedelta(days=1)  # edited before the exam
    db_session.flush()

    body = review(auth_client, tokens, built.exam.id).json()

    items = items_of(body)
    assert [(i["originalKey"], i["editedAfter"]) for i in items] == [
        (None, True),
        (None, False),
        (None, False),
        (None, False),
        (None, False),
    ]
    assert (items[0]["question"]["key"], items[0]["correct"]) == ("B", True)
    assert body["record"]["regraded"] is False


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
        "status": "open",
        "fixed": False,
        "closedAt": None,
        "resolutionNote": None,
    }


def closed(status: str = "resolved", **fields: object) -> dict[str, object]:
    return {"status": status, "resolved_at": utc_now(), "resolved_by": ADMIN, **fields}


def test_the_review_shows_the_students_latest_report_and_its_outcome(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    other = make_user(db_session, clerk_id="user_reviewother")
    math = db_session.get(Subject, built.questions[0].subject_id)
    theirs = done_exam_of(db_session, other, math, built.questions[:1])
    make_report(db_session, other, theirs, 0)  # another student's: never shown
    make_report(
        db_session,
        user,
        built,
        1,
        **closed(resolution_note="We changed the key to E.", note_shown=True, fixed=True),
    )
    # An open report wins over a closed one, even a newer one.
    make_report(db_session, user, built, 2, note="Still open")
    make_report(db_session, user, built, 2, **closed("dismissed"))
    # Two closed reports: the newer one shows.
    make_report(db_session, user, built, 3, **closed("dismissed"))
    make_report(db_session, user, built, 3, note="Second try", **closed())

    items = items_of(review(auth_client, tokens, built.exam.id).json())

    reports = [item["report"] for item in items]
    assert reports[0] is None
    assert reports[4] is None
    assert (reports[1]["status"], reports[1]["fixed"]) == ("resolved", True)
    assert reports[1]["closedAt"] is not None
    assert reports[1]["resolutionNote"] == "We changed the key to E."
    assert (reports[2]["status"], reports[2]["note"], reports[2]["closedAt"]) == (
        "open",
        "Still open",
        None,
    )
    # Resolved without ``fixed`` (closed before resolving meant "fixed"): it reads "checked".
    assert (reports[3]["status"], reports[3]["fixed"], reports[3]["note"]) == (
        "resolved",
        False,
        "Second try",
    )


def test_each_question_names_its_source_or_null(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, built: PaperExam
) -> None:
    subject = db_session.get(Subject, built.questions[0].subject_id)
    # The publisher and title stay on the server: they can name a real test.
    first_book = make_source(
        db_session, subject, slug="made-up-book-1", title="Secret title", publisher="Secret press"
    )
    second_book = make_source(db_session, subject, slug="made-up-book-2")
    built.questions[0].source_id = first_book.id
    built.questions[1].source_id = second_book.id
    built.questions[2].source_id = first_book.id
    # The last two have no source, like a generated question; one has a figure with its own.
    built.questions[3].origin = "generated"
    db_session.flush()
    submit(auth_client, tokens, built)

    response = review(auth_client, tokens, built.exam.id)

    items = items_of(response.json())
    assert [item["question"]["id"] for item in items] == built.ids  # none dropped or doubled
    assert [set(item["question"]) for item in items] == [QUESTION_KEYS] * 5
    assert [item["question"]["source"] for item in items] == [
        "made-up-book-1",
        "made-up-book-2",
        "made-up-book-1",
        None,
        None,
    ]
    assert "Secret" not in response.text


def test_a_note_not_written_for_the_student_stays_hidden(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    make_report(db_session, user, built, 0, **closed(resolution_note="Admins only."))

    items = items_of(review(auth_client, tokens, built.exam.id).json())

    assert items[0]["report"]["status"] == "resolved"
    assert items[0]["report"]["resolutionNote"] is None


def test_a_note_on_a_report_made_from_an_unfinished_exam_stays_hidden(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user, built: PaperExam
) -> None:
    submit(auth_client, tokens, built)
    math = db_session.get(Subject, built.questions[0].subject_id)
    running = exam_of(db_session, user, math, built.questions[:1])
    make_report(
        db_session, user, running, 0, **closed(resolution_note="Key is C.", note_shown=True)
    )

    items = items_of(review(auth_client, tokens, built.exam.id).json())

    assert items[0]["report"]["status"] == "resolved"
    assert items[0]["report"]["resolutionNote"] is None
