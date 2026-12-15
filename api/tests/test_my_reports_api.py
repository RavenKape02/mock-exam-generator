"""GET /api/me/reports: a student's own reports, newest first, with what happened to each."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.models import Subject, User
from oplan_api.services.reports import MY_REPORTS_LIMIT
from oplan_api.services.text import snippet
from oplan_api.services.timeutil import utc_now
from tests.factories import make_user
from tests.papers import PaperExam
from tests.reports_factory import done_paper, exam_of, make_report
from tests.tokens import TokenFactory

USER = "user_myreports1"
OTHER = "user_myreports2"
ADMIN = "user_myreportsadmin"
ROW_KEYS = {
    "id",
    "examId",
    "examStatus",
    "index",
    "n",
    "subject",
    "stem",
    "reason",
    "note",
    "reportedAt",
    "status",
    "fixed",
    "closedAt",
    "resolutionNote",
}


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def paper(db_session: Session, user: User) -> PaperExam:
    return done_paper(db_session, user)


def my_reports(client: TestClient, tokens: TokenFactory, sub: str = USER) -> list[dict]:
    response = client.get("/api/me/reports", headers=tokens.headers(sub))
    assert response.status_code == 200
    return response.json()["items"]


def closed(status: str = "resolved", **fields: object) -> dict[str, object]:
    return {"status": status, "resolved_at": utc_now(), "resolved_by": ADMIN, **fields}


def test_your_reports_are_listed_newest_first_with_their_question(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user, paper: PaperExam
) -> None:
    older = make_report(db_session, user, paper, 1, reason="answer_key_wrong", note="Is it C?")
    newer = make_report(
        db_session,
        user,
        paper,
        3,
        **closed(resolution_note="Fixed the stem.", note_shown=True, fixed=True),
    )

    rows = my_reports(auth_client, tokens)

    assert [row["id"] for row in rows] == [newer.id, older.id]
    assert all(set(row) == ROW_KEYS for row in rows)
    first, second = rows
    assert (first["examId"], first["index"], first["n"], first["subject"]) == (
        str(paper.exam.id),
        3,
        4,
        "science",
    )
    assert first["stem"] == snippet(paper.questions[3].stem)
    assert first["examStatus"] == "done"
    assert (first["status"], first["fixed"], first["resolutionNote"]) == (
        "resolved",
        True,
        "Fixed the stem.",
    )
    assert first["closedAt"] is not None
    assert (second["index"], second["n"], second["subject"]) == (1, 2, "math")
    assert (second["reason"], second["note"], second["status"]) == (
        "answer_key_wrong",
        "Is it C?",
        "open",
    )
    assert (second["closedAt"], second["resolutionNote"]) == (None, None)
    assert second["reportedAt"] is not None


def test_only_your_own_reports_are_listed(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user, paper: PaperExam
) -> None:
    other = make_user(db_session, clerk_id=OTHER)
    math = db_session.get(Subject, paper.questions[0].subject_id)
    theirs = exam_of(
        db_session,
        other,
        math,
        paper.questions[:1],
        status="done",
        submitted_at=utc_now(),
        submit_reason="submit",
    )
    mine = make_report(db_session, user, paper, 0)
    make_report(db_session, other, theirs, 0)

    assert [row["id"] for row in my_reports(auth_client, tokens)] == [mine.id]


def test_no_reports_is_an_empty_list(auth_client: TestClient, tokens: TokenFactory, user) -> None:
    assert my_reports(auth_client, tokens) == []


def test_a_note_not_written_for_the_student_is_hidden(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user, paper: PaperExam
) -> None:
    make_report(db_session, user, paper, 0, **closed("dismissed", resolution_note="Admins only."))

    [row] = my_reports(auth_client, tokens)

    assert (row["status"], row["resolutionNote"]) == ("dismissed", None)


def test_a_report_resolved_before_resolving_meant_fixed_is_not_called_fixed(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user, paper: PaperExam
) -> None:
    """Admins once resolved reports on questions that were right as they were."""
    make_report(db_session, user, paper, 0, **closed())

    [row] = my_reports(auth_client, tokens)

    assert (row["status"], row["fixed"]) == ("resolved", False)


def test_a_note_on_a_report_from_an_unfinished_exam_is_hidden(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user, paper: PaperExam
) -> None:
    math = db_session.get(Subject, paper.questions[0].subject_id)
    running = exam_of(db_session, user, math, paper.questions[:1])
    make_report(
        db_session, user, running, 0, **closed(resolution_note="Key is C.", note_shown=True)
    )

    [row] = my_reports(auth_client, tokens)

    assert (row["examId"], row["examStatus"]) == (str(running.exam.id), "in-progress")
    assert (row["status"], row["resolutionNote"]) == ("resolved", None)


def test_the_list_stops_at_the_newest_50(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user, paper: PaperExam
) -> None:
    # Closed reports are not limited to one per question, so one item can hold them all.
    reports = [
        make_report(db_session, user, paper, 0, **closed()) for _ in range(MY_REPORTS_LIMIT + 1)
    ]

    rows = my_reports(auth_client, tokens)

    assert MY_REPORTS_LIMIT == 50
    assert [row["id"] for row in rows] == [r.id for r in reversed(reports)][:MY_REPORTS_LIMIT]


def test_listing_your_reports_needs_a_session(auth_client: TestClient) -> None:
    response = auth_client.get("/api/me/reports")

    assert response.status_code == 401
    assert response.json()["code"] == "unauthenticated"
