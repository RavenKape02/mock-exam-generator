"""Saved questions: PUT/DELETE /api/exams/{id}/items/{index}/saved and GET /api/saved."""

from __future__ import annotations

import base64
import uuid
from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, SavedQuestion, Subject, User
from oplan_api.services.saved import encode_saved_cursor
from oplan_api.services.timeutil import utc_now
from tests.factories import add_item, make_user
from tests.papers import PaperExam, paper_exam
from tests.reports_factory import done_exam_of, done_paper
from tests.tokens import TokenFactory

USER = "user_saver1"
OTHER = "user_saver2"
DAY = datetime(2026, 12, 1, 2, 0, tzinfo=UTC)
ROW_KEYS = {"examId", "index", "n", "subject", "topic", "stem", "hasFigure", "savedAt"}


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def paper(db_session: Session, user: User) -> PaperExam:
    return done_paper(db_session, user)


def save(client: TestClient, tokens: TokenFactory, exam_id: object, index: object = 0, sub=USER):
    return client.put(f"/api/exams/{exam_id}/items/{index}/saved", headers=tokens.headers(sub))


def unsave(client: TestClient, tokens: TokenFactory, exam_id: object, index: object = 0, sub=USER):
    return client.delete(f"/api/exams/{exam_id}/items/{index}/saved", headers=tokens.headers(sub))


def listed(client: TestClient, tokens: TokenFactory, query: str = "level=college", sub=USER):
    return client.get(f"/api/saved?{query}", headers=tokens.headers(sub))


def saved_rows(db_session: Session, user_id: str = USER) -> list[SavedQuestion]:
    return list(
        db_session.scalars(
            select(SavedQuestion)
            .where(SavedQuestion.user_id == user_id)
            .order_by(SavedQuestion.created_at, SavedQuestion.question_id)
            .execution_options(populate_existing=True)
        )
    )


def plant(
    db_session: Session, user: User, paper: PaperExam, position: int, created_at: datetime
) -> SavedQuestion:
    row = SavedQuestion(
        user_id=user.clerk_id,
        question_id=paper.questions[position].id,
        exam_id=paper.exam.id,
        position=position,
        created_at=created_at,
    )
    db_session.add(row)
    db_session.flush()
    return row


# --- PUT and DELETE -----------------------------------------------------------


def test_saving_keeps_the_question_with_its_exam_item(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper: PaperExam
) -> None:
    response = save(auth_client, tokens, paper.exam.id, index=1)

    assert response.status_code == 200
    assert set(response.json()) == {"savedAt"}
    [row] = saved_rows(db_session)
    assert row.question_id == paper.ids[1]
    assert (row.exam_id, row.position) == (paper.exam.id, 1)
    assert response.json()["savedAt"] == row.created_at.isoformat().replace("+00:00", "Z")


def test_saving_twice_keeps_one_row_and_the_first_time(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper: PaperExam
) -> None:
    first = save(auth_client, tokens, paper.exam.id)
    second = save(auth_client, tokens, paper.exam.id)

    assert second.status_code == 200
    assert second.json() == first.json()
    assert len(saved_rows(db_session)) == 1


def test_saving_the_same_question_from_another_exam_keeps_the_first_link(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, paper
) -> None:
    math = db_session.get(Subject, paper.questions[0].subject_id)
    again = done_exam_of(db_session, user, math, paper.questions[1:2])
    add_item(db_session, again.exam, paper.questions[0], 1)
    first = save(auth_client, tokens, paper.exam.id, index=0)

    response = save(auth_client, tokens, again.exam.id, index=1)

    assert response.status_code == 200
    assert response.json() == first.json()
    [row] = saved_rows(db_session)
    assert (row.exam_id, row.position) == (paper.exam.id, 0)


def test_unsaving_removes_the_question_wherever_it_was_saved_from(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, paper
) -> None:
    math = db_session.get(Subject, paper.questions[0].subject_id)
    again = done_exam_of(db_session, user, math, paper.questions[:1])
    save(auth_client, tokens, paper.exam.id, index=0)
    save(auth_client, tokens, paper.exam.id, index=1)

    response = unsave(auth_client, tokens, again.exam.id, index=0)

    assert response.status_code == 204
    assert response.content == b""
    assert [r.question_id for r in saved_rows(db_session)] == [paper.ids[1]]


def test_unsaving_a_question_that_is_not_saved_is_fine(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper: PaperExam
) -> None:
    save(auth_client, tokens, paper.exam.id)

    statuses = [unsave(auth_client, tokens, paper.exam.id).status_code for _ in range(2)]

    assert statuses == [204, 204]
    assert saved_rows(db_session) == []


@pytest.mark.parametrize("call", [save, unsave])
def test_an_exam_in_progress_cannot_be_saved_from(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, call
) -> None:
    running = paper_exam(db_session, user)

    response = call(auth_client, tokens, running.exam.id)

    assert response.status_code == 409
    assert response.json()["code"] == "exam_not_done"
    assert response.json()["message"] == "Submit this exam before you save its questions."
    assert saved_rows(db_session) == []


@pytest.mark.parametrize("call", [save, unsave])
def test_an_abandoned_exam_cannot_be_saved_from(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, call
) -> None:
    dropped = paper_exam(db_session, user, status="abandoned", abandoned_at=utc_now())

    response = call(auth_client, tokens, dropped.exam.id)

    assert response.status_code == 409
    assert response.json()["code"] == "exam_abandoned"


@pytest.mark.parametrize("call", [save, unsave])
def test_someone_elses_exam_is_not_found(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper, call
) -> None:
    make_user(db_session, clerk_id=OTHER)
    save(auth_client, tokens, paper.exam.id)

    response = call(auth_client, tokens, paper.exam.id, sub=OTHER)

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"
    assert saved_rows(db_session, OTHER) == []
    assert len(saved_rows(db_session)) == 1  # the owner's save is untouched


@pytest.mark.parametrize("exam_id", [uuid.uuid4(), "not-a-uuid"])
def test_a_missing_exam_is_not_found(
    auth_client: TestClient, tokens: TokenFactory, user: User, exam_id: object
) -> None:
    assert save(auth_client, tokens, exam_id).status_code == 404
    assert unsave(auth_client, tokens, exam_id).status_code == 404


@pytest.mark.parametrize("call", [save, unsave])
def test_a_position_past_the_last_item_is_not_found(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper, call
) -> None:
    response = call(auth_client, tokens, paper.exam.id, index=5)

    assert response.status_code == 404
    assert response.json()["message"] == "We could not find that question in this exam."
    assert saved_rows(db_session) == []


@pytest.mark.parametrize("index", [-1, 32_768, "two"])
def test_a_malformed_position_is_422(
    auth_client: TestClient, tokens: TokenFactory, paper: PaperExam, index: object
) -> None:
    assert save(auth_client, tokens, paper.exam.id, index=index).status_code == 422
    assert unsave(auth_client, tokens, paper.exam.id, index=index).status_code == 422


def test_saving_needs_a_session(auth_client: TestClient, paper: PaperExam) -> None:
    for method in ("PUT", "DELETE"):
        response = auth_client.request(method, f"/api/exams/{paper.exam.id}/items/0/saved")

        assert response.status_code == 401
    assert auth_client.get("/api/saved?level=college").status_code == 401


def test_deleting_the_exam_deletes_its_saved_questions(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper: PaperExam
) -> None:
    save(auth_client, tokens, paper.exam.id, index=0)
    save(auth_client, tokens, paper.exam.id, index=3)

    db_session.execute(delete(Exam).where(Exam.id == paper.exam.id))
    db_session.expunge_all()

    assert saved_rows(db_session) == []


# --- GET /api/saved -------------------------------------------------------------


def test_the_list_shows_each_saved_question_newest_first(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, paper
) -> None:
    paper.questions[3].stem = "A **bold** stem\nover two lines."
    db_session.flush()
    for position, days in ((0, 0), (1, 1), (3, 2), (4, 3)):
        plant(db_session, user, paper, position, DAY + timedelta(days=days))

    response = listed(auth_client, tokens)

    assert response.status_code == 200
    body = response.json()
    assert body["nextCursor"] is None
    assert [set(row) for row in body["items"]] == [ROW_KEYS] * 4
    assert [(r["index"], r["n"], r["subject"]) for r in body["items"]] == [
        (4, 5, "science"),
        (3, 4, "science"),
        (1, 2, "math"),
        (0, 1, "math"),
    ]
    assert {r["examId"] for r in body["items"]} == {str(paper.exam.id)}
    assert body["items"][1]["stem"] == "A bold stem over two lines."
    assert body["items"][3]["topic"] == "algebra"
    assert body["items"][3]["savedAt"] == "2026-12-01T02:00:00Z"
    # Only an uploaded figure counts: the last science question's never was.
    assert [r["hasFigure"] for r in body["items"]] == [False, False, True, False]


def test_the_list_keeps_to_the_level_and_the_subject(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, paper
) -> None:
    for position in range(5):
        plant(db_session, user, paper, position, DAY + timedelta(hours=position))

    science = listed(auth_client, tokens, "level=college&subject=science").json()
    high_school = listed(auth_client, tokens, "level=high_school").json()

    assert [r["index"] for r in science["items"]] == [4, 3, 2]
    assert high_school == {"items": [], "nextCursor": None}


def test_pages_follow_the_cursor_without_gaps_or_repeats(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, paper
) -> None:
    # Two saves at the same moment are ordered by question id.
    for position, hours in ((0, 0), (1, 1), (2, 1), (3, 2), (4, 3)):
        plant(db_session, user, paper, position, DAY + timedelta(hours=hours))

    seen: list[int] = []
    cursor = None
    pages = 0
    while True:
        query = "level=college&limit=2" + (f"&cursor={cursor}" if cursor else "")
        body = listed(auth_client, tokens, query).json()
        seen += [r["index"] for r in body["items"]]
        pages += 1
        cursor = body["nextCursor"]
        if cursor is None:
            break

    tied = sorted([1, 2], key=lambda p: paper.ids[p], reverse=True)
    assert seen == [4, 3, *tied, 0]
    assert pages == 3


def test_other_users_saved_questions_are_never_listed(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, paper
) -> None:
    other = make_user(db_session, clerk_id=OTHER)
    math = db_session.get(Subject, paper.questions[0].subject_id)
    theirs = done_exam_of(db_session, other, math, paper.questions[:2])
    plant(db_session, other, theirs, 0, DAY)
    plant(db_session, user, paper, 1, DAY)

    mine = listed(auth_client, tokens).json()
    others = listed(auth_client, tokens, sub=OTHER).json()

    assert [(r["examId"], r["index"]) for r in mine["items"]] == [(str(paper.exam.id), 1)]
    assert [(r["examId"], r["index"]) for r in others["items"]] == [(str(theirs.exam.id), 0)]


@pytest.mark.parametrize(
    "query",
    [
        "",
        "level=middle_school",
        "level=college&subject=english",
        "level=college&subject=history",
        "level=college&limit=0",
        "level=college&limit=101",
        "level=college&cursor=not-a-cursor",
        "level=college&cursor=" + base64.urlsafe_b64encode(b"2026-12-01T02:00:00+00:00|").decode(),
        "level=college&cursor=" + base64.urlsafe_b64encode(b"2026-12-01T02:00:00|q").decode(),
    ],
)
def test_a_bad_list_query_is_422(
    auth_client: TestClient, tokens: TokenFactory, user: User, query: str
) -> None:
    response = listed(auth_client, tokens, query)

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


def test_a_cursor_from_the_api_is_accepted(
    auth_client: TestClient, tokens: TokenFactory, user: User
) -> None:
    cursor = encode_saved_cursor(DAY, "test-q-1")

    response = listed(auth_client, tokens, f"level=college&cursor={cursor}")

    assert response.status_code == 200
    assert response.json() == {"items": [], "nextCursor": None}
