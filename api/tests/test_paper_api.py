"""GET /api/exams/{id}/paper: the exam to answer, never with keys or explanations."""

import uuid
from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.models import Answer, User
from oplan_api.services.timeutil import utc_now
from tests.factories import make_source, make_user, seeded_subject
from tests.papers import EXPLANATION, paper_exam
from tests.reports_factory import done_exam_of, done_paper, exam_of, make_report
from tests.tokens import TokenFactory

USER = "user_paper1"
# Every key a paper question carries, and nothing more.
QUESTION_KEYS = {"id", "topic", "passageId", "stem", "figure", "options", "dependsOn", "language"}
# Every top-level key of a paper.
PAPER_KEYS = {
    "record",
    "sections",
    "passages",
    "progress",
    "progressRev",
    "progressTab",
    "checks",
}


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


def get_paper(client: TestClient, tokens: TokenFactory, exam_id: object, sub: str = USER):
    return client.get(f"/api/exams/{exam_id}/paper", headers=tokens.headers(sub))


def walk_keys(value: object) -> Iterator[str]:
    """Every object key anywhere in a JSON value."""
    if isinstance(value, dict):
        for key, inner in value.items():
            yield key
            yield from walk_keys(inner)
    elif isinstance(value, list):
        for inner in value:
            yield from walk_keys(inner)


def test_the_paper_lists_sections_items_and_passages(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user)
    first, second, on_a, on_b, no_figure = built.questions

    response = get_paper(auth_client, tokens, built.exam.id)

    assert response.status_code == 200, response.json()
    body = response.json()
    assert body["record"]["id"] == str(built.exam.id)
    assert body["record"]["status"] == "in-progress"
    assert [(s["slug"], s["minutes"]) for s in body["sections"]] == [("math", 2), ("science", 3)]
    items = [item for section in body["sections"] for item in section["items"]]
    assert [(i["index"], i["n"], i["subject"]) for i in items] == [
        (0, 1, "math"),
        (1, 2, "math"),
        (2, 3, "science"),
        (3, 4, "science"),
        (4, 5, "science"),
    ]
    assert [i["question"]["id"] for i in items] == built.ids
    pair = items[1]["question"]
    assert pair["dependsOn"] == first.id
    assert pair["topic"] == "algebra"
    assert [o["label"] for o in pair["options"]] == list("ABCDE")
    assert pair["figure"]["alt"] == "A made-up chart"
    assert pair["figure"]["url"].startswith("https://figures.oplanaral.tech/test/")
    assert (pair["figure"]["width"], pair["figure"]["height"]) == (700, 560)
    assert pair["figure"]["variants"] == [
        {
            "url": pair["figure"]["url"].replace(".webp", "-w480r1.webp"),
            "width": 480,
            "height": 384,
        }
    ]
    assert items[0]["question"]["figure"] is None
    assert items[2]["question"]["passageId"] == on_a.passage_id
    assert body["passages"] == {
        on_a.passage_id: {
            "id": on_a.passage_id,
            "title": "A made-up title",
            "text": "A made-up passage.",
        }
    }
    assert on_b.passage_id == on_a.passage_id
    assert body["progress"] == {
        "answers": {},
        "flags": [],
        "current": 0,
        "startedSubjects": [],
        "timerOn": True,
        "msLeft": None,
    }
    assert second.figure_id and no_figure.figure_id


def test_each_question_says_its_language(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user)
    built.questions[2].language = "fil"
    db_session.flush()

    body = get_paper(auth_client, tokens, built.exam.id).json()

    questions = [item["question"] for section in body["sections"] for item in section["items"]]
    assert [set(question) for question in questions] == [QUESTION_KEYS] * 5
    assert [question["language"] for question in questions] == ["en", "en", "fil", "en", "en"]


def test_a_figure_that_was_never_uploaded_is_not_linked(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user)

    body = get_paper(auth_client, tokens, built.exam.id).json()

    last = body["sections"][1]["items"][-1]["question"]
    assert last["id"] == built.questions[-1].id
    assert last["figure"] is None


def test_the_paper_never_sends_keys_or_explanations(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user)

    response = get_paper(auth_client, tokens, built.exam.id)

    assert response.status_code == 200
    assert set(response.json()) == PAPER_KEYS
    assert response.json()["checks"] == []
    keys = set(walk_keys(response.json()))
    # The grading fields, and the bank's internal notes, stay on the server.
    hidden = {"key", "explanation", "keySource", "topicHint", "stimulusNote", "isRepeat"}
    assert not keys & hidden
    assert EXPLANATION not in response.text


@pytest.mark.parametrize(
    "mode", [{}, {"mode": "practice", "source": "fresh", "timed": False}], ids=["mock", "practice"]
)
def test_the_paper_never_names_a_question_source(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    mode: dict[str, object],
) -> None:
    built = paper_exam(db_session, user, **mode)
    book = make_source(db_session, seeded_subject(db_session), slug="made-up-book")
    for question in built.questions:
        question.source_id = book.id
    db_session.flush()

    response = get_paper(auth_client, tokens, built.exam.id)

    assert response.status_code == 200, response.json()
    sections = response.json()["sections"]
    questions = [item["question"] for section in sections for item in section["items"]]
    assert [set(question) for question in questions] == [QUESTION_KEYS] * 5
    # ``record.source`` is how a practice exam was made, not where a question comes from.
    assert "source" not in set(walk_keys(sections))
    assert book.slug not in response.text


def test_a_mock_paper_has_no_checks_even_with_answer_rows(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    # A mock never has answer rows before submit; even if one existed, its key stays out.
    built = paper_exam(db_session, user)
    db_session.add(
        Answer(
            exam_id=built.exam.id,
            position=0,
            question_id=built.ids[0],
            chosen="B",
            key="B",
            is_correct=True,
            checked_at=utc_now(),
        )
    )
    db_session.flush()

    response = get_paper(auth_client, tokens, built.exam.id)

    assert response.json()["checks"] == []
    assert not set(walk_keys(response.json())) & {"key", "explanation"}
    assert EXPLANATION not in response.text


def test_a_practice_paper_sends_keys_only_for_checked_items(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user, mode="practice", source="fresh", timed=False)
    for index, chosen in ((2, "A"), (0, "B")):
        checked = auth_client.post(
            f"/api/exams/{built.exam.id}/items/{index}/check",
            json={"chosen": chosen},
            headers=tokens.headers(USER),
        )
        assert checked.status_code == 200, checked.json()

    body = get_paper(auth_client, tokens, built.exam.id).json()

    assert body["checks"] == [
        {"index": 0, "chosen": "B", "key": "B", "correct": True, "explanation": EXPLANATION},
        {"index": 2, "chosen": "A", "key": "B", "correct": False, "explanation": EXPLANATION},
    ]
    # Nothing else on the paper carries a key or an explanation.
    rest = {name: value for name, value in body.items() if name != "checks"}
    assert not set(walk_keys(rest)) & {"key", "explanation"}
    assert EXPLANATION not in str(rest)
    assert body["progress"]["timerOn"] is False


def paper_items(body: dict) -> list[dict]:
    return [item for section in body["sections"] for item in section["items"]]


def test_each_item_carries_the_students_open_report_and_still_no_key(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user)
    science = seeded_subject(db_session, slug="science")
    # One report from this exam, and one still open from an earlier exam with the same question.
    make_report(db_session, user, built, 1, reason="answer_key_wrong", note="Should be C")
    earlier = done_exam_of(db_session, user, science, [built.questions[3]])
    make_report(db_session, user, earlier, 0, reason="figure_problem")
    # Another student's report on a question of this paper is never shown.
    other = make_user(db_session, clerk_id="user_paper2")
    make_report(db_session, other, exam_of(db_session, other, science, [built.questions[2]]))

    response = get_paper(auth_client, tokens, built.exam.id)

    assert response.status_code == 200, response.json()
    reports = [item["report"] for item in paper_items(response.json())]
    assert (reports[0], reports[2], reports[4]) == (None, None, None)
    assert set(reports[1]) == {"reason", "note", "reportedAt"}
    assert (reports[1]["reason"], reports[1]["note"]) == ("answer_key_wrong", "Should be C")
    assert (reports[3]["reason"], reports[3]["note"]) == ("figure_problem", None)
    keys = set(walk_keys(response.json()))
    assert not keys & {"key", "explanation", "resolutionNote", "closedAt", "fixed"}
    assert EXPLANATION not in response.text


def test_a_closed_report_with_a_note_never_reaches_a_mock_paper(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    # Exam A: the question is reported and resolved with a note written for the student.
    first = done_paper(db_session, user)
    make_report(
        db_session,
        user,
        first,
        0,
        reason="answer_key_wrong",
        status="resolved",
        fixed=True,
        resolved_at=utc_now(),
        resolved_by="user_admin1",
        resolution_note="Key changed to C",
        note_shown=True,
    )
    # Mock B, in progress, repeats that question.
    math = seeded_subject(db_session, slug="math")
    second = exam_of(db_session, user, math, first.questions[:2])

    response = get_paper(auth_client, tokens, second.exam.id)

    assert response.status_code == 200, response.json()
    items = paper_items(response.json())
    assert [item["report"] for item in items] == [None, None]
    assert not set(walk_keys(items)) & {"resolutionNote", "status", "closedAt", "fixed"}
    assert "Key changed to C" not in response.text


def test_saved_progress_comes_back(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(
        db_session,
        user,
        ms_left=120_000,
        progress={
            "answers": {"made-up": "A"},
            "flags": [],
            "current": 3,
            "startedSubjects": ["math"],
            "timerOn": True,
        },
    )

    progress = get_paper(auth_client, tokens, built.exam.id).json()["progress"]

    assert progress["current"] == 3
    assert progress["startedSubjects"] == ["math"]
    assert progress["msLeft"] == 120_000


def test_the_paper_names_the_tab_that_saved_last(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user)
    before = get_paper(auth_client, tokens, built.exam.id).json()
    assert (before["progressRev"], before["progressTab"]) == (0, None)

    save = {
        "answers": {built.ids[0]: "B"},
        "flags": [],
        "current": 0,
        "startedSubjects": ["math"],
        "timerOn": True,
        "msLeft": 250_000,
        "tab": "tab-a",
        "seq": 1,
        "baseRev": 0,
    }
    saved = auth_client.put(
        f"/api/exams/{built.exam.id}/progress", json=save, headers=tokens.headers(USER)
    )
    assert saved.status_code == 204, saved.json()

    after = get_paper(auth_client, tokens, built.exam.id).json()
    assert (after["progressRev"], after["progressTab"]) == (1, "tab-a")


def test_a_saved_answer_whose_option_is_gone_is_not_sent_back(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user)
    first, second, *_ = built.ids  # the first question has four choices, A to D
    built.exam.progress = {"answers": {first: "E", second: "E"}, "timerOn": True}
    db_session.flush()

    progress = get_paper(auth_client, tokens, built.exam.id).json()["progress"]

    assert progress["answers"] == {second: "E"}


def test_unreadable_saved_progress_starts_fresh(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user, timed=False, progress={"current": "three"})

    progress = get_paper(auth_client, tokens, built.exam.id).json()["progress"]

    assert progress["current"] == 0
    assert progress["timerOn"] is False


def test_a_submitted_exam_has_no_paper(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user, status="done", submitted_at=utc_now())

    response = get_paper(auth_client, tokens, built.exam.id)

    assert response.status_code == 409
    assert response.json()["code"] == "exam_done"


def test_an_abandoned_exam_has_no_paper(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    built = paper_exam(db_session, user, status="abandoned", abandoned_at=utc_now())

    response = get_paper(auth_client, tokens, built.exam.id)

    assert response.status_code == 409
    assert response.json()["code"] == "exam_abandoned"


@pytest.mark.parametrize("exam_id", ["theirs", uuid.uuid4(), "not-a-uuid"])
def test_only_the_owner_sees_the_paper(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    exam_id: object,
) -> None:
    theirs = paper_exam(db_session, make_user(db_session, clerk_id="user_other1"))

    response = get_paper(auth_client, tokens, theirs.exam.id if exam_id == "theirs" else exam_id)

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"


def test_the_paper_needs_a_session(auth_client: TestClient) -> None:
    assert auth_client.get(f"/api/exams/{uuid.uuid4()}/paper").status_code == 401
