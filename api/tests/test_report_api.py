"""POST /api/exams/{id}/items/{index}/report: a student reports a question of their own exam.

From the review of a submitted exam, or during a mock or practice session.
"""

from __future__ import annotations

import typing
import uuid

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.models import Answer, QuestionReport, Subject, User
from oplan_api.models.reports import REPORT_REASONS, REPORT_STATUSES
from oplan_api.rate_limit import Limit, RateLimiter
from oplan_api.schemas.reports import ReportExamStatus, ReportReason, ReportStatus
from oplan_api.services.reports import REPORT_EXAM_STATUS
from oplan_api.services.timeutil import utc_now
from tests.factories import add_item, make_user
from tests.papers import PaperExam, paper_exam
from tests.reports_factory import done_exam_of, done_paper, make_report
from tests.tokens import TokenFactory

USER = "user_reporter1"
OTHER = "user_reporter2"


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def paper(db_session: Session, user: User) -> PaperExam:
    return done_paper(db_session, user)


def report(
    client: TestClient,
    tokens: TokenFactory,
    exam_id: object,
    index: object = 0,
    body: object = None,
    sub: str = USER,
):
    return client.post(
        f"/api/exams/{exam_id}/items/{index}/report",
        json={"reason": "answer_key_wrong"} if body is None else body,
        headers=tokens.headers(sub),
    )


def open_reports(db_session: Session, user_id: str = USER) -> list[QuestionReport]:
    return list(
        db_session.scalars(
            select(QuestionReport)
            .where(QuestionReport.reporter_id == user_id)
            .order_by(QuestionReport.id)
            .execution_options(populate_existing=True)
        )
    )


def test_the_wire_values_match_the_database() -> None:
    assert set(typing.get_args(ReportReason)) == set(REPORT_REASONS)
    assert set(typing.get_args(ReportStatus)) == set(REPORT_STATUSES)
    assert set(typing.get_args(ReportExamStatus)) == set(REPORT_EXAM_STATUS.values())


def test_a_report_is_saved_against_the_items_question(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper: PaperExam
) -> None:
    response = report(
        auth_client,
        tokens,
        paper.exam.id,
        index=1,
        body={"reason": "answer_key_wrong", "note": "  The answer should be C.  "},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["reason"] == "answer_key_wrong"
    assert body["note"] == "The answer should be C."
    assert set(body) == {
        "reason",
        "note",
        "reportedAt",
        "status",
        "fixed",
        "closedAt",
        "resolutionNote",
    }
    assert (body["status"], body["fixed"], body["closedAt"], body["resolutionNote"]) == (
        "open",
        False,
        None,
        None,
    )
    [saved] = open_reports(db_session)
    assert saved.question_id == paper.ids[1]
    assert (saved.exam_id, saved.position) == (paper.exam.id, 1)
    assert saved.status == "open"
    assert saved.resolved_at is None


def test_a_blank_note_is_saved_as_none(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper: PaperExam
) -> None:
    response = report(auth_client, tokens, paper.exam.id, body={"reason": "other", "note": "   "})

    assert response.status_code == 200
    assert response.json()["note"] is None
    assert open_reports(db_session)[0].note is None


def test_reporting_again_changes_the_open_report(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper: PaperExam
) -> None:
    first = report(auth_client, tokens, paper.exam.id, body={"reason": "unclear", "note": "Hm"})
    second = report(auth_client, tokens, paper.exam.id, body={"reason": "figure_problem"})

    assert second.status_code == 200
    assert second.json()["reason"] == "figure_problem"
    assert second.json()["note"] is None
    assert second.json()["reportedAt"] == first.json()["reportedAt"]
    [saved] = open_reports(db_session)
    assert (saved.reason, saved.note) == ("figure_problem", None)


def test_the_same_question_in_another_exam_changes_the_same_report(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, paper
) -> None:
    # A later exam that repeats the first question, as its third item.
    math = db_session.get(Subject, paper.questions[0].subject_id)
    again = done_exam_of(db_session, user, math, [paper.questions[1], *paper.questions[2:3]])
    add_item(db_session, again.exam, paper.questions[0], 2)
    report(auth_client, tokens, paper.exam.id, index=0, body={"reason": "unclear"})

    response = report(auth_client, tokens, again.exam.id, index=2, body={"reason": "other"})

    assert response.status_code == 200
    [saved] = open_reports(db_session)
    assert saved.reason == "other"
    assert (saved.exam_id, saved.position) == (paper.exam.id, 0)  # where it was first reported


def test_a_closed_report_does_not_stop_a_new_one(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, paper
) -> None:
    make_report(
        db_session,
        user,
        paper,
        0,
        status="dismissed",
        resolved_at=utc_now(),
        resolved_by="user_admin1",
    )

    response = report(auth_client, tokens, paper.exam.id, index=0)

    assert response.status_code == 200
    assert [r.status for r in open_reports(db_session)] == ["dismissed", "open"]


def test_two_students_report_the_same_question_separately(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper: PaperExam
) -> None:
    other = make_user(db_session, clerk_id=OTHER)
    math = db_session.get(Subject, paper.questions[0].subject_id)
    theirs = done_exam_of(db_session, other, math, paper.questions[:1])
    report(auth_client, tokens, paper.exam.id, index=0)

    response = report(auth_client, tokens, theirs.exam.id, index=0, sub=OTHER)

    assert response.status_code == 200
    assert len(open_reports(db_session)) == 1
    assert [r.question_id for r in open_reports(db_session, OTHER)] == [paper.ids[0]]


def test_reporting_needs_a_session(auth_client: TestClient, paper: PaperExam) -> None:
    response = auth_client.post(
        f"/api/exams/{paper.exam.id}/items/0/report", json={"reason": "unclear"}
    )

    assert response.status_code == 401
    assert response.json()["code"] == "unauthenticated"


def test_someone_elses_exam_is_not_found(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper: PaperExam
) -> None:
    make_user(db_session, clerk_id=OTHER)

    response = report(auth_client, tokens, paper.exam.id, sub=OTHER)

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"
    assert open_reports(db_session) == []
    assert open_reports(db_session, OTHER) == []


@pytest.mark.parametrize("exam_id", [uuid.uuid4(), "not-a-uuid"])
def test_a_missing_exam_is_not_found(
    auth_client: TestClient, tokens: TokenFactory, user: User, exam_id: object
) -> None:
    response = report(auth_client, tokens, exam_id)

    assert response.status_code == 404


def test_a_position_past_the_last_item_is_not_found(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper: PaperExam
) -> None:
    response = report(auth_client, tokens, paper.exam.id, index=5)

    assert response.status_code == 404
    assert response.json()["message"] == "We could not find that question in this exam."
    assert open_reports(db_session) == []


@pytest.mark.parametrize("index", [-1, 32_768, "two"])
def test_a_malformed_position_is_422(
    auth_client: TestClient, tokens: TokenFactory, paper: PaperExam, index: object
) -> None:
    response = report(auth_client, tokens, paper.exam.id, index=index)

    assert response.status_code == 422


def practice_paper(db_session: Session, user: User, **fields: object) -> PaperExam:
    """The five-question paper as a practice session, in progress unless told."""
    return paper_exam(db_session, user, mode="practice", source="fresh", timed=False, **fields)


def check(client: TestClient, tokens: TokenFactory, exam_id: object, index: int) -> None:
    checked = client.post(
        f"/api/exams/{exam_id}/items/{index}/check",
        json={"chosen": "A"},
        headers=tokens.headers(USER),
    )
    assert checked.status_code == 200, checked.json()


def test_a_question_can_be_reported_during_a_mock(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    running = paper_exam(db_session, user)

    response = report(
        auth_client, tokens, running.exam.id, index=2, body={"reason": "unclear", "note": "Typo"}
    )

    assert response.status_code == 200, response.json()
    body = response.json()
    assert (body["reason"], body["note"], body["status"]) == ("unclear", "Typo", "open")
    # The answer to a report carries nothing about the key.
    assert not set(body) & {"key", "chosen", "correct", "explanation"}
    [saved] = open_reports(db_session)
    assert saved.question_id == running.ids[2]
    assert (saved.exam_id, saved.position) == (running.exam.id, 2)


def test_your_reports_say_when_the_exam_has_no_review_to_link_to(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    """A report made mid-mock keeps its exam, which may still be running or be discarded."""
    running = paper_exam(db_session, user)
    assert (
        report(auth_client, tokens, running.exam.id, body={"reason": "unclear"}).status_code == 200
    )

    def listed_status() -> str:
        response = auth_client.get("/api/me/reports", headers=tokens.headers(USER))
        assert response.status_code == 200
        [row] = response.json()["items"]
        assert row["examId"] == str(running.exam.id)
        return row["examStatus"]

    assert listed_status() == "in-progress"
    discarded = auth_client.delete(f"/api/exams/{running.exam.id}", headers=tokens.headers(USER))
    assert discarded.status_code == 204
    assert listed_status() == "abandoned"
    # The review the row would link to is refused, which is why the row says so.
    review = auth_client.get(f"/api/exams/{running.exam.id}/review", headers=tokens.headers(USER))
    assert review.status_code == 409


def test_the_answer_key_cannot_be_reported_during_a_mock(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    running = paper_exam(db_session, user)
    # Even an answer row with checked_at (a mock never has one) does not open the key reason.
    db_session.add(
        Answer(
            exam_id=running.exam.id,
            position=0,
            question_id=running.ids[0],
            chosen="B",
            key="B",
            is_correct=True,
            checked_at=utc_now(),
        )
    )
    db_session.flush()

    response = report(auth_client, tokens, running.exam.id, index=0)

    assert response.status_code == 422
    assert response.json()["code"] == "validation"
    assert response.json()["message"] == "You can report the answer key once you've seen it."
    assert open_reports(db_session) == []


def test_the_answer_key_can_be_reported_on_a_checked_practice_question(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    practice = practice_paper(db_session, user)
    check(auth_client, tokens, practice.exam.id, 3)

    response = report(auth_client, tokens, practice.exam.id, index=3)

    assert response.status_code == 200, response.json()
    assert response.json()["reason"] == "answer_key_wrong"
    [saved] = open_reports(db_session)
    assert (saved.question_id, saved.reason) == (practice.ids[3], "answer_key_wrong")


def test_the_answer_key_cannot_be_reported_on_an_unchecked_practice_question(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    practice = practice_paper(db_session, user)
    check(auth_client, tokens, practice.exam.id, 3)

    unchecked = report(auth_client, tokens, practice.exam.id, index=1)
    other_reason = report(auth_client, tokens, practice.exam.id, index=1, body={"reason": "other"})

    assert unchecked.status_code == 422
    assert unchecked.json()["code"] == "validation"
    assert other_reason.status_code == 200
    [saved] = open_reports(db_session)
    assert (saved.position, saved.reason) == (1, "other")


def test_the_answer_key_can_be_reported_from_any_submitted_exam(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    # Once submitted, the review shows every key, checked or not.
    finished = practice_paper(
        db_session, user, status="done", submitted_at=utc_now(), submit_reason="submit"
    )

    response = report(auth_client, tokens, finished.exam.id, index=1)

    assert response.status_code == 200, response.json()
    assert open_reports(db_session)[0].reason == "answer_key_wrong"


def test_an_abandoned_exam_cannot_be_reported_from(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User
) -> None:
    dropped = paper_exam(db_session, user, status="abandoned", abandoned_at=utc_now())

    response = report(auth_client, tokens, dropped.exam.id)
    unclear = report(auth_client, tokens, dropped.exam.id, body={"reason": "unclear"})

    assert response.status_code == 409
    assert response.json()["code"] == "exam_abandoned"
    assert unclear.status_code == 409
    assert unclear.json()["code"] == "exam_abandoned"
    assert open_reports(db_session) == []


@pytest.mark.parametrize(
    "body",
    [
        {},
        {"reason": "wrong"},
        {"reason": "unclear", "note": "x" * 501},
        {"reason": "unclear", "note": 5},
        {"reason": "unclear", "questionId": "test-q-1"},
    ],
)
def test_a_bad_report_is_422(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, paper, body: dict
) -> None:
    response = report(auth_client, tokens, paper.exam.id, body=body)

    assert response.status_code == 422
    assert response.json()["code"] == "validation"
    assert open_reports(db_session) == []


def test_a_note_of_500_characters_after_trimming_is_fine(
    auth_client: TestClient, tokens: TokenFactory, paper: PaperExam
) -> None:
    note = "  " + "x" * 500 + "  "

    response = report(auth_client, tokens, paper.exam.id, body={"reason": "other", "note": note})

    assert response.status_code == 200
    assert len(response.json()["note"]) == 500


class _Frozen(RateLimiter):
    """No refill between requests, so the test does not depend on how fast it runs."""

    def wait_seconds(self, name: str, key: str, limit: Limit, now: float | None = None) -> float:
        return super().wait_seconds(name, key, limit, now=1000.0)


def test_reports_are_rate_limited_per_user(
    auth_app: FastAPI, auth_client: TestClient, tokens: TokenFactory, db_session, paper
) -> None:
    auth_app.state.rate_limiter = _Frozen()

    statuses = [report(auth_client, tokens, paper.exam.id).status_code for _ in range(21)]

    assert statuses[:20] == [200] * 20
    assert statuses[20] == 429
    assert auth_client.post(
        f"/api/exams/{paper.exam.id}/items/0/report",
        json={"reason": "unclear"},
        headers=tokens.headers(USER),
    ).headers["retry-after"]
    count = select(func.count()).select_from(QuestionReport)
    assert db_session.scalar(count) == 1
