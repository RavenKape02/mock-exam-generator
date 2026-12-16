"""The admin report queue, one question's reports, resolve and dismiss, and the overview count."""

from __future__ import annotations

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import AuditLog, Question, QuestionReport, Subject, User
from oplan_api.services.admin.reports import snippet
from oplan_api.services.timeutil import utc_now
from tests.admin_factory import ADMIN_ID, STUDENT_ID
from tests.conftest import make_settings
from tests.factories import make_question, make_topic, make_user, seeded_subject
from tests.papers import PaperExam
from tests.reports_factory import done_exam_of, done_paper, make_report
from tests.tokens import TokenFactory

OTHER = "user_student2"


@pytest.fixture
def settings() -> Settings:
    return make_settings(admin_clerk_ids=ADMIN_ID)


@pytest.fixture
def student(db_session: Session) -> User:
    return make_user(db_session, clerk_id=STUDENT_ID)


@pytest.fixture
def paper(db_session: Session, student: User) -> PaperExam:
    return done_paper(db_session, student)


def get(client: TestClient, tokens: TokenFactory, path: str, **query: object):
    return client.get(f"/api/admin/{path}", params=query, headers=tokens.headers(ADMIN_ID))


def close(client: TestClient, tokens: TokenFactory, report_id: int, verb: str, body=None):
    return client.post(
        f"/api/admin/reports/{report_id}/{verb}", json=body, headers=tokens.headers(ADMIN_ID)
    )


def closed(status: str = "resolved") -> dict[str, object]:
    return {"status": status, "resolved_at": utc_now(), "resolved_by": ADMIN_ID}


def test_the_queue_lists_open_reports_newest_first_with_their_question(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, student, paper
) -> None:
    older = make_report(db_session, student, paper, 0, reason="answer_key_wrong", note="Is it C?")
    newer = make_report(db_session, student, paper, 3, reason="figure_problem")
    make_report(db_session, student, paper, 1, **closed())

    response = get(auth_client, tokens, "reports")

    assert response.status_code == 200
    body = response.json()
    assert body["total"] == 2
    assert body["nextCursor"] is None
    assert [r["id"] for r in body["items"]] == [newer.id, older.id]
    first = body["items"][1]
    assert first["questionId"] == paper.ids[0]
    assert (first["level"], first["subject"]) == ("college", "math")
    assert first["topic"] == "algebra"
    assert first["topicName"] == "Made-up topic"
    assert first["stem"] == "What is one plus one?"
    assert (first["reason"], first["note"], first["status"]) == (
        "answer_key_wrong",
        "Is it C?",
        "open",
    )
    assert first["openCount"] == 1
    assert first["resolvedAt"] is None
    assert "reporterId" not in first
    assert "examId" not in first


def test_open_count_counts_every_students_open_reports_on_the_question(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, student, paper
) -> None:
    other = make_user(db_session, clerk_id=OTHER)
    math = db_session.get(Subject, paper.questions[0].subject_id)
    theirs = done_exam_of(db_session, other, math, paper.questions[:1])
    make_report(db_session, student, paper, 0)
    make_report(db_session, other, theirs, 0)
    make_report(db_session, other, theirs, 0, **closed("dismissed"))

    items = get(auth_client, tokens, "reports").json()["items"]

    assert [r["openCount"] for r in items] == [2, 2]


def test_the_queue_filters_by_status_level_and_reason(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, student, paper
) -> None:
    unclear = make_report(db_session, student, paper, 0, reason="unclear")
    key = make_report(db_session, student, paper, 1, reason="answer_key_wrong")
    resolved = make_report(db_session, student, paper, 2, **closed())
    dismissed = make_report(db_session, student, paper, 3, **closed("dismissed"))
    hs_topic = make_topic(db_session, seeded_subject(db_session, "high_school", "science"))
    hs_question = make_question(db_session, hs_topic)
    hs_exam = done_exam_of(
        db_session, student, seeded_subject(db_session, "high_school", "science"), [hs_question]
    )
    hs = make_report(db_session, student, hs_exam, 0, reason="unclear")

    def ids(**query: object) -> list[int]:
        body = get(auth_client, tokens, "reports", **query).json()
        assert body["total"] == len(body["items"])
        return [r["id"] for r in body["items"]]

    assert ids() == [hs.id, key.id, unclear.id]
    assert ids(status="resolved") == [resolved.id]
    assert ids(status="dismissed") == [dismissed.id]
    assert ids(level="college") == [key.id, unclear.id]
    assert ids(level="high_school") == [hs.id]
    assert ids(reason="unclear") == [hs.id, unclear.id]
    assert ids(level="college", reason="unclear") == [unclear.id]
    assert ids(status="resolved", reason="unclear") == [resolved.id]
    assert ids(status="resolved", reason="answer_key_wrong") == []


@pytest.mark.parametrize(
    "query",
    [{"status": "closed"}, {"level": "grad"}, {"reason": "bad"}, {"limit": 0}, {"limit": 101}],
)
def test_bad_queue_filters_are_422(
    auth_client: TestClient, tokens: TokenFactory, query: dict
) -> None:
    assert get(auth_client, tokens, "reports", **query).status_code == 422


def test_the_queue_pages_with_a_cursor(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, student, paper
) -> None:
    made = [make_report(db_session, student, paper, i) for i in range(5)]
    newest_first = [r.id for r in reversed(made)]

    first = get(auth_client, tokens, "reports", limit=2).json()
    second = get(auth_client, tokens, "reports", limit=2, cursor=first["nextCursor"]).json()
    third = get(auth_client, tokens, "reports", limit=2, cursor=second["nextCursor"]).json()

    assert [first["total"], second["total"], third["total"]] == [5, 5, 5]
    assert [r["id"] for r in first["items"] + second["items"] + third["items"]] == newest_first
    assert third["nextCursor"] is None


@pytest.mark.parametrize(
    "cursor",
    ["!!!", "YWJj", "", "wrI", "MTExMTExMTExMTExMTExMTExMTE", "OTIyMzM3MjAzNjg1NDc3NTgwOA"],
)
def test_a_bad_cursor_is_422(auth_client: TestClient, tokens: TokenFactory, cursor: str) -> None:
    response = get(auth_client, tokens, "reports", cursor=cursor)

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


def test_the_stem_is_cut_to_a_snippet() -> None:
    assert snippet("Is **this** \n bold?") == "Is this bold?"
    table = "Use the data below.\n\n| Planet | Days |\n|---|---|\n| Mars | 687 |\n\nWhich is true?"
    assert snippet(table) == "Use the data below. Which is true?"
    # Absolute value bars are not a table.
    assert snippet("|x| = 3 or\n|y| = 4") == "|x| = 3 or |y| = 4"
    long = " ".join(["word"] * 60)
    cut = snippet(long)
    assert len(cut) <= 161
    assert cut.endswith("word…")


def test_a_questions_reports_list_every_status_newest_first(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, student, paper
) -> None:
    first = make_report(db_session, student, paper, 0, **closed("dismissed"))
    second = make_report(db_session, student, paper, 0, note="Still wrong")
    make_report(db_session, student, paper, 1)

    response = get(auth_client, tokens, f"questions/{paper.ids[0]}/reports")

    assert response.status_code == 200
    items = response.json()["items"]
    assert [r["id"] for r in items] == [second.id, first.id]
    assert [r["status"] for r in items] == ["open", "dismissed"]
    assert items[0]["note"] == "Still wrong"


def test_a_question_with_no_reports_lists_none(
    auth_client: TestClient, tokens: TokenFactory, paper: PaperExam
) -> None:
    response = get(auth_client, tokens, f"questions/{paper.ids[4]}/reports")

    assert response.status_code == 200
    assert response.json() == {"items": []}


def test_a_missing_questions_reports_are_not_found(
    auth_client: TestClient, tokens: TokenFactory, student
) -> None:
    response = get(auth_client, tokens, "questions/no-such-question/reports")

    assert response.status_code == 404


def audit_rows(db_session: Session, question_id: str) -> list[AuditLog]:
    return list(
        db_session.scalars(
            select(AuditLog)
            .where(AuditLog.target_type == "question", AuditLog.target_id == question_id)
            .order_by(AuditLog.id)
        )
    )


@pytest.mark.parametrize(("verb", "status"), [("resolve", "resolved"), ("dismiss", "dismissed")])
def test_closing_a_report_records_who_when_and_why_and_logs_it(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    student,
    paper,
    verb: str,
    status: str,
) -> None:
    report = make_report(db_session, student, paper, 0, note="Typo in the stem")
    question = db_session.get(Question, paper.ids[0])
    stem_before, key_before = question.stem, question.key

    response = close(auth_client, tokens, report.id, verb, {"note": "  Fixed the typo.  "})

    assert response.status_code == 200
    body = response.json()
    assert body["id"] == report.id
    assert body["status"] == status
    assert body["resolvedBy"] == ADMIN_ID
    assert body["resolutionNote"] == "Fixed the typo."
    assert body["resolvedAt"] is not None
    assert body["openCount"] == 0
    assert body["note"] == "Typo in the stem"  # the student's note stays with the closed report
    db_session.refresh(report)
    assert report.status == status
    assert (report.reason, report.note) == ("unclear", "Typo in the stem")
    assert report.note_shown  # a note written from now on is for the student too
    assert report.fixed is (status == "resolved")  # resolving now means the question was fixed
    [entry] = audit_rows(db_session, paper.ids[0])
    assert entry.actor_id == ADMIN_ID
    assert entry.action == f"report.{verb}"
    assert entry.before == {"reportId": report.id, "status": "open"}
    assert entry.after == {"reportId": report.id, "status": status, "note": "Fixed the typo."}
    db_session.refresh(question)
    assert (question.stem, question.key) == (stem_before, key_before)  # the question is untouched


def test_a_report_can_be_closed_without_a_note(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, student, paper
) -> None:
    report = make_report(db_session, student, paper, 0)

    response = close(auth_client, tokens, report.id, "dismiss")

    assert response.status_code == 200
    assert response.json()["resolutionNote"] is None
    assert get(auth_client, tokens, "reports").json()["total"] == 0
    db_session.refresh(report)
    assert report.note_shown is False


def test_a_closed_report_cannot_be_closed_again(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, student, paper
) -> None:
    report = make_report(db_session, student, paper, 0, **closed())

    response = close(auth_client, tokens, report.id, "dismiss")

    assert response.status_code == 409
    assert response.json()["code"] == "report_closed"
    assert audit_rows(db_session, paper.ids[0]) == []


def test_closing_a_missing_report_is_not_found(
    auth_client: TestClient, tokens: TokenFactory, student
) -> None:
    assert close(auth_client, tokens, 999_999, "resolve").status_code == 404


def test_a_resolution_note_over_1000_characters_is_422(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, student, paper
) -> None:
    report = make_report(db_session, student, paper, 0)

    response = close(auth_client, tokens, report.id, "resolve", {"note": "x" * 1001})

    assert response.status_code == 422
    db_session.refresh(report)
    assert report.status == "open"


def test_a_student_cannot_see_or_close_reports(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, student, paper
) -> None:
    report = make_report(db_session, student, paper, 0)
    headers = tokens.headers(STUDENT_ID)

    listed = auth_client.get("/api/admin/reports", headers=headers)
    resolved = auth_client.post(f"/api/admin/reports/{report.id}/resolve", headers=headers)

    assert (listed.status_code, resolved.status_code) == (403, 403)
    db_session.refresh(report)
    assert report.status == "open"


def test_the_overview_counts_open_reports(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, student, paper
) -> None:
    make_report(db_session, student, paper, 0)
    make_report(db_session, student, paper, 1)
    make_report(db_session, student, paper, 2, **closed())

    response = get(auth_client, tokens, "overview")

    assert response.json()["openReports"] == 2


def test_the_reports_table_refuses_bad_rows(db_session: Session, student, paper) -> None:
    dismissed_as_fixed = {
        "status": "dismissed",
        "resolved_at": utc_now(),
        "resolved_by": ADMIN_ID,
        "fixed": True,
    }
    for fields in (
        {"reason": "spam"},
        {"note": "x" * 501},
        {"status": "closed"},
        {"fixed": True},  # an open report cannot be fixed yet
        dismissed_as_fixed,
    ):
        with pytest.raises(IntegrityError), db_session.begin_nested():
            make_report(db_session, student, paper, 0, **fields)
    with pytest.raises(IntegrityError), db_session.begin_nested():
        make_report(db_session, student, paper, 0, status="resolved")  # no resolved_at / by
    with pytest.raises(IntegrityError), db_session.begin_nested():
        make_report(db_session, student, paper, 0)
        make_report(db_session, student, paper, 0)  # a second open report on the question
    assert db_session.scalars(select(QuestionReport)).all() == []
