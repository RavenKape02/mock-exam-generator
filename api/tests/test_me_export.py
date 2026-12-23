"""Download my data: GET /api/me/export."""

from __future__ import annotations

import json
from collections.abc import Iterator
from datetime import UTC, date, datetime, timedelta
from typing import Any

import httpx
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select, update
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import (
    Answer,
    Exam,
    Question,
    SavedQuestion,
    SeenQuestion,
    Topic,
    UsageDay,
    User,
)
from oplan_api.services import my_data
from tests.conftest import make_settings
from tests.factories import (
    add_item,
    add_section,
    make_exam,
    make_question,
    make_topic,
    make_user,
    seeded_subject,
)
from tests.learn_factory import (
    make_answer,
    make_finish,
    make_lesson_answer,
    make_review,
    make_set,
)
from tests.papers import PaperExam
from tests.reports_factory import make_report
from tests.results_factory import answered_exam
from tests.tokens import TokenFactory

USER = "user_exporter1"
OTHER = "user_exporter2"
ADMIN = "user_exportadmin"
DAY = datetime(2026, 12, 1, 2, 0, tzinfo=UTC)

STEM = "Made-up stem that stays in the bank."
OPTION = "Made-up option text that stays in the bank"
EXPLANATION = "Made-up explanation that stays in the bank."
ADMIN_NOTE = "Made-up note for admins only."

TOP_KEYS = {
    "exportedAt",
    "about",
    "account",
    "exams",
    "discardedExams",
    "usage",
    "seenQuestions",
    "savedQuestions",
    "reports",
    "reviews",
    "quickSets",
    "learnAnswers",
    "learnFinishes",
}
# Bank content and admin-only fields: none of these may be a field anywhere in the file.
FORBIDDEN_KEYS = {
    "key",
    "originalKey",
    "stem",
    "options",
    "explanation",
    "passage",
    "progress",
    "resolvedBy",
    "noteShown",
    "reporterId",
    "userId",
    "clerkId",
    "seed",
}


@pytest.fixture
def settings() -> Settings:
    return make_settings(admin_clerk_ids=ADMIN)


@pytest.fixture
def user(db_session: Session) -> User:
    return make_user(db_session, clerk_id=USER)


@pytest.fixture
def topic(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session), slug="algebra")


def questions(db_session: Session, topic: Topic, count: int) -> list[Question]:
    return [
        make_question(
            db_session,
            topic,
            stem=STEM,
            options=[{"label": label, "text": f"{OPTION} {label}"} for label in "ABCD"],
            explanation=EXPLANATION,
        )
        for _ in range(count)
    ]


def asked_and_chosen(asked: list[Question]) -> list[tuple[Question, str | None]]:
    return [(question, "B") for question in asked]


def export(client: TestClient, tokens: TokenFactory, sub: str = USER) -> httpx.Response:
    response = client.get("/api/me/export", headers=tokens.headers(sub))
    assert response.status_code == 200
    return response


def field_names(value: Any) -> Iterator[str]:
    """Every object key in a JSON value, at any depth."""
    if isinstance(value, dict):
        for name, inner in value.items():
            yield name
            yield from field_names(inner)
    elif isinstance(value, list):
        for inner in value:
            yield from field_names(inner)


def test_export_needs_a_token(auth_client: TestClient) -> None:
    response = auth_client.get("/api/me/export")

    assert response.status_code == 401
    assert response.json()["code"] == "unauthenticated"


def test_a_new_student_gets_an_empty_file(auth_client: TestClient, tokens: TokenFactory) -> None:
    body = export(auth_client, tokens).json()

    assert set(body) == TOP_KEYS
    assert body["account"]["settings"] == {
        "defaultCount": 60,
        "timerOnByDefault": True,
        "examDate": None,
        "buzz": True,
    }
    assert body["account"]["isTestAccount"] is False
    assert body["account"]["createdAt"]
    assert body["account"]["lastActiveAt"]
    for name in TOP_KEYS - {"exportedAt", "about", "account"}:
        assert body[name] == [], name


def test_the_file_is_an_attachment_named_by_the_manila_day(
    auth_client: TestClient, tokens: TokenFactory, monkeypatch: pytest.MonkeyPatch
) -> None:
    # 17:30 UTC on the 14th is already the 15th in Manila.
    monkeypatch.setattr(
        "oplan_api.routers.me.utc_now", lambda: datetime(2026, 12, 14, 17, 30, tzinfo=UTC)
    )

    response = export(auth_client, tokens)

    assert response.headers["content-type"] == "application/json"
    assert (
        response.headers["content-disposition"]
        == 'attachment; filename="oplan-aral-my-data-2026-12-15.json"'
    )
    assert response.headers["cache-control"] == "no-store"
    assert response.json()["exportedAt"] == "2026-12-14T17:30:00Z"


def test_a_done_exam_comes_with_its_answers_and_flags(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    right, wrong, blank = questions(db_session, topic, 3)
    older = answered_exam(db_session, user, DAY, [(right, "B")])
    exam = answered_exam(
        db_session, user, DAY + timedelta(days=1), [(right, "B"), (wrong, "C"), (blank, None)]
    )
    flagged = db_session.get(Answer, (exam.id, 1))
    assert flagged is not None
    flagged.flagged = True
    db_session.flush()

    body = export(auth_client, tokens).json()

    assert [e["record"]["id"] for e in body["exams"]] == [str(exam.id), str(older.id)]
    newest = body["exams"][0]
    assert newest["record"]["status"] == "done"
    assert newest["record"]["answered"] == 2
    assert newest["answers"] == [
        {
            "n": n,
            "subject": "math",
            "topic": "algebra",
            "questionId": question.id,
            "chosen": chosen,
            "correct": correct,
            "flagged": flag,
        }
        for n, question, chosen, correct, flag in (
            (1, right, "B", True, False),
            (2, wrong, "C", False, True),
            (3, blank, None, False, False),
        )
    ]


def test_an_exam_in_progress_never_shows_how_its_answers_were_graded(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    """A practice Check writes graded rows before submit: they must wait for the submit too."""
    first, second = questions(db_session, topic, 2)
    exam = answered_exam(
        db_session,
        user,
        DAY,
        [(first, "A"), (second, "B")],
        status="in_progress",
        type="subject",
        subject_id=topic.subject_id,
        mode="practice",
        source="fresh",
        timed=False,
    )
    exam.progress = {"answers": {first.id: "A", second.id: "B"}}
    db_session.flush()
    assert len(db_session.scalars(select(Answer)).all()) == 2

    response = export(auth_client, tokens)

    [only] = response.json()["exams"]
    assert only["answers"] == []
    assert only["record"]["status"] == "in-progress"
    assert only["record"]["subjects"] == []
    assert only["record"]["topics"] == []
    assert only["record"]["answered"] == 2
    assert first.id not in response.text
    assert "correct" not in set(field_names(response.json()))


def test_an_exam_submitted_while_the_file_is_built_keeps_its_answers_out(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    user: User,
    topic: Topic,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """The exam is listed as in progress, so the file must not hold its graded answers."""
    asked = questions(db_session, topic, 2)
    done = answered_exam(db_session, user, DAY, asked_and_chosen(asked[:1]))
    running = answered_exam(
        db_session, user, DAY, asked_and_chosen(asked[1:]), status="in_progress"
    )
    real = my_data._answers

    def submit_first(session: Session, exam_ids: Any) -> Any:
        # Another request's submit: the rows change, this session's objects do not.
        session.execute(
            update(Exam)
            .where(Exam.id == running.id)
            .values(status="done", submitted_at=DAY)
            .execution_options(synchronize_session=False)
        )
        return real(session, exam_ids)

    monkeypatch.setattr(my_data, "_answers", submit_first)

    response = export(auth_client, tokens)

    exams = {e["record"]["id"]: e for e in response.json()["exams"]}
    assert len(exams[str(done.id)]["answers"]) == 1
    assert exams[str(running.id)]["record"]["status"] == "in-progress"
    assert exams[str(running.id)]["answers"] == []
    assert asked[1].id not in response.text


def test_a_discarded_exam_is_listed_without_its_questions(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    [question] = questions(db_session, topic, 1)
    exam = answered_exam(
        db_session,
        user,
        DAY,
        [(question, "A")],
        status="abandoned",
        abandoned_at=DAY + timedelta(hours=1),
        type="subject",
        subject_id=topic.subject_id,
        mode="practice",
        source="fresh",
        topic_id=topic.id,
        timed=False,
    )

    response = export(auth_client, tokens)

    body = response.json()
    assert body["exams"] == []
    assert body["discardedExams"] == [
        {
            "id": str(exam.id),
            "level": "college",
            "type": "subject",
            "subject": "math",
            "mode": "practice",
            "source": "fresh",
            "topic": "algebra",
            "fromExam": None,
            "perSubject": 10,
            "questionCount": 1,
            "timed": False,
            "createdAt": "2026-12-01T02:00:00Z",
            "discardedAt": "2026-12-01T03:00:00Z",
        }
    ]
    assert question.id not in response.text


def test_a_discarded_exam_keeps_how_it_was_set_up(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    """The timer choice of a mock, and the exam a retry of mistakes came from."""
    done = answered_exam(db_session, user, DAY, asked_and_chosen(questions(db_session, topic, 1)))
    make_exam(
        db_session, user, status="abandoned", created_at=DAY, abandoned_at=DAY, per_subject=30
    )
    make_exam(
        db_session,
        user,
        status="abandoned",
        created_at=DAY + timedelta(days=1),
        abandoned_at=DAY + timedelta(days=1),
        mode="practice",
        source="mistakes",
        from_exam_id=done.id,
        timed=False,
    )

    discarded = export(auth_client, tokens).json()["discardedExams"]

    setup = ("mode", "source", "topic", "fromExam", "perSubject", "timed")
    assert [tuple(exam[name] for name in setup) for exam in discarded] == [
        ("practice", "mistakes", None, str(done.id), 10, False),
        ("mock", None, None, None, 30, True),
    ]


def test_usage_seen_and_saved_questions_are_newest_first(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    first, second = questions(db_session, topic, 2)
    exam = answered_exam(db_session, user, DAY, [(first, "A"), (second, "B")])
    for position, question in enumerate((first, second)):
        at = DAY + timedelta(days=position)
        db_session.add_all(
            [
                UsageDay(user_id=USER, day=date(2026, 12, 1 + position), questions=10 + position),
                SeenQuestion(
                    user_id=USER,
                    question_id=question.id,
                    first_seen_at=DAY,
                    last_seen_at=at,
                    times_seen=1 + position,
                ),
                SavedQuestion(
                    user_id=USER,
                    question_id=question.id,
                    exam_id=exam.id,
                    position=position,
                    created_at=at,
                ),
            ]
        )
    db_session.flush()

    body = export(auth_client, tokens).json()

    assert body["usage"] == [
        {"day": "2026-12-02", "questions": 11},
        {"day": "2026-12-01", "questions": 10},
    ]
    assert body["seenQuestions"] == [
        {
            "questionId": question.id,
            "firstSeenAt": "2026-12-01T02:00:00Z",
            "lastSeenAt": last,
            "timesSeen": times,
        }
        for question, last, times in (
            (second, "2026-12-02T02:00:00Z", 2),
            (first, "2026-12-01T02:00:00Z", 1),
        )
    ]
    assert body["savedQuestions"] == [
        {"questionId": question.id, "examId": str(exam.id), "savedAt": saved}
        for question, saved in (
            (second, "2026-12-02T02:00:00Z"),
            (first, "2026-12-01T02:00:00Z"),
        )
    ]


def test_reports_carry_their_outcome_but_never_an_admin_only_note(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    asked = questions(db_session, topic, 3)
    done = PaperExam(answered_exam(db_session, user, DAY, [(q, "A") for q in asked]), asked)
    running = PaperExam(
        answered_exam(db_session, user, DAY, [(asked[0], None)], status="in_progress"), asked[:1]
    )
    closed = {"status": "resolved", "resolved_at": DAY, "resolved_by": ADMIN}
    make_report(db_session, user, done, 0, note="Mine", created_at=DAY)
    make_report(
        db_session, user, done, 1, **closed, resolution_note="For you", note_shown=True, fixed=True
    )
    make_report(db_session, user, done, 2, **closed, resolution_note=ADMIN_NOTE)
    # Written for the student, but their exam is still running: it could name the key.
    make_report(
        db_session, user, running, 0, **closed, resolution_note="Key changed to C", note_shown=True
    )

    response = export(auth_client, tokens)

    reports = response.json()["reports"]
    assert [(r["questionId"], r["examId"]) for r in reports] == [
        (asked[0].id, str(running.exam.id)),
        (asked[2].id, str(done.exam.id)),
        (asked[1].id, str(done.exam.id)),
        (asked[0].id, str(done.exam.id)),
    ]
    assert [r["resolutionNote"] for r in reports] == [None, None, "For you", None]
    assert [r["fixed"] for r in reports] == [False, False, True, False]
    assert reports[3] == {
        "questionId": asked[0].id,
        "examId": str(done.exam.id),
        "reason": "unclear",
        "note": "Mine",
        "reportedAt": "2026-12-01T02:00:00Z",
        "status": "open",
        "fixed": False,
        "closedAt": None,
        "resolutionNote": None,
    }
    assert reports[2]["closedAt"] == "2026-12-01T02:00:00Z"
    for hidden in (ADMIN_NOTE, "Key changed to C", ADMIN):
        assert hidden not in response.text


def test_every_report_is_included_past_the_fifty_shown_in_settings(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    asked = questions(db_session, topic, 51)
    done = PaperExam(answered_exam(db_session, user, DAY, [(q, "A") for q in asked]), asked)
    for position in range(51):
        make_report(db_session, user, done, position)

    assert len(export(auth_client, tokens).json()["reports"]) == 51


def test_learn_data_is_newest_first(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    first, second = questions(db_session, topic, 2)
    lesson = "college/math/algebra/1-like-terms"
    level_id = seeded_subject(db_session).level_id
    make_review(db_session, user, first, due_on=date(2026, 12, 4), last_answer_at=DAY)
    make_review(db_session, user, second, stage=3, last_answer_at=DAY + timedelta(days=1))
    old = make_set(db_session, user, topic, [first], created_at=DAY)
    new = make_set(db_session, user, topic, [second, first], created_at=DAY + timedelta(days=1))
    make_answer(db_session, user, second, "A", kind="quick5", set_id=new.id, answered_at=DAY)
    make_lesson_answer(db_session, user, topic, answered_at=DAY + timedelta(days=1))
    make_answer(db_session, user, first, answered_at=DAY + timedelta(days=2))
    make_finish(db_session, user, level_id, finished_at=DAY)
    make_finish(
        db_session,
        user,
        level_id,
        topic,
        kind="lesson",
        lesson_id=lesson,
        finished_at=DAY + timedelta(days=1),
    )

    body = export(auth_client, tokens).json()

    assert body["reviews"] == [
        {
            "questionId": second.id,
            "stage": 3,
            "dueOn": None,
            "lastAnswerAt": "2026-12-02T02:00:00Z",
        },
        {
            "questionId": first.id,
            "stage": 0,
            "dueOn": "2026-12-04",
            "lastAnswerAt": "2026-12-01T02:00:00Z",
        },
    ]
    place = {"subject": "math", "topic": "algebra"}
    assert body["quickSets"] == [
        {
            "id": str(new.id),
            **place,
            "questionIds": [second.id, first.id],
            "createdAt": "2026-12-02T02:00:00Z",
        },
        {
            "id": str(old.id),
            **place,
            "questionIds": [first.id],
            "createdAt": "2026-12-01T02:00:00Z",
        },
    ]
    nothing = {"questionId": None, "lessonId": None, "stepId": None, "chosen": None}
    assert body["learnAnswers"] == [
        {
            **nothing,
            **place,
            "kind": "review",
            "questionId": first.id,
            "chosen": "B",
            "correct": True,
            "answeredAt": "2026-12-03T02:00:00Z",
        },
        {
            **nothing,
            **place,
            "kind": "lesson",
            "lessonId": lesson,
            "stepId": "s1",
            "correct": True,
            "answeredAt": "2026-12-02T02:00:00Z",
        },
        {
            **nothing,
            **place,
            "kind": "quick5",
            "questionId": second.id,
            "chosen": "A",
            "correct": False,
            "answeredAt": "2026-12-01T02:00:00Z",
        },
    ]
    assert body["learnFinishes"] == [
        {
            "kind": "lesson",
            "level": "college",
            **place,
            "lessonId": lesson,
            "finishedAt": "2026-12-02T02:00:00Z",
        },
        {
            "kind": "review",
            "level": "college",
            "subject": None,
            "topic": None,
            "lessonId": None,
            "finishedAt": "2026-12-01T02:00:00Z",
        },
    ]


def test_a_learn_answer_hides_its_letter_while_the_question_is_in_the_open_exam(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    """Exams reuse questions seen in Learn, and a right answer's letter is the key."""
    right, wrong, elsewhere = questions(db_session, topic, 3)
    other = make_user(db_session, clerk_id=OTHER)
    quick = make_set(db_session, user, topic, [right, wrong, elsewhere])
    for question, chosen in ((right, "B"), (wrong, "A"), (elsewhere, "B")):
        make_answer(db_session, user, question, chosen, kind="quick5", set_id=quick.id)
    # Someone else's open exam hides nothing in this student's file.
    exam, theirs = make_exam(db_session, user), make_exam(db_session, other)
    for paper, asked in ((exam, [right, wrong]), (theirs, [elsewhere])):
        add_section(db_session, paper, seeded_subject(db_session))
        for position, question in enumerate(asked):
            add_item(db_session, paper, question, position)

    def answers() -> dict[str, tuple[str | None, bool]]:
        rows = export(auth_client, tokens).json()["learnAnswers"]
        return {row["questionId"]: (row["chosen"], row["correct"]) for row in rows}

    assert answers() == {
        right.id: (None, True),
        wrong.id: (None, False),
        elsewhere.id: ("B", True),
    }

    exam.status, exam.submitted_at = "done", DAY
    db_session.flush()

    assert answers() == {
        right.id: ("B", True),
        wrong.id: ("A", False),
        elsewhere.id: ("B", True),
    }


def fill(db_session: Session, user: User, asked: list[Question]) -> list[Exam]:
    """One row of everything the file covers for ``user``, over the same questions."""
    done = answered_exam(db_session, user, DAY, [(q, "B") for q in asked])
    running = make_exam(db_session, user)
    dropped = make_exam(db_session, user, status="abandoned", abandoned_at=DAY)
    make_report(db_session, user, PaperExam(done, asked), 0, note=f"Note by {user.clerk_id}")
    db_session.add_all(
        [
            UsageDay(user_id=user.clerk_id, day=date(2026, 12, 1), questions=len(asked)),
            SeenQuestion(
                user_id=user.clerk_id,
                question_id=asked[0].id,
                first_seen_at=DAY,
                last_seen_at=DAY,
            ),
            SavedQuestion(
                user_id=user.clerk_id, question_id=asked[0].id, exam_id=done.id, position=0
            ),
        ]
    )
    make_review(db_session, user, asked[0])
    topic = db_session.get(Topic, asked[0].topic_id)
    assert topic is not None
    quick = make_set(db_session, user, topic, asked)
    make_answer(db_session, user, asked[0], kind="quick5", set_id=quick.id)
    make_finish(db_session, user, done.level_id, topic, id=quick.id)
    return [done, running, dropped]


def test_another_students_data_never_appears(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    other = make_user(db_session, clerk_id=OTHER)
    asked = questions(db_session, topic, 2)
    mine = fill(db_session, user, asked)
    theirs = fill(db_session, other, asked[:1])

    for sub, own, foreign, answers in ((USER, mine, theirs, 2), (OTHER, theirs, mine, 1)):
        response = export(auth_client, tokens, sub)
        body = response.json()

        assert {e["record"]["id"] for e in body["exams"]} == {str(own[0].id), str(own[1].id)}
        assert sum(len(e["answers"]) for e in body["exams"]) == answers
        assert [e["id"] for e in body["discardedExams"]] == [str(own[2].id)]
        assert body["usage"] == [{"day": "2026-12-01", "questions": answers}]
        assert len(body["seenQuestions"]) == 1
        assert [s["examId"] for s in body["savedQuestions"]] == [str(own[0].id)]
        assert [r["note"] for r in body["reports"]] == [f"Note by {sub}"]
        assert len(body["quickSets"][0]["questionIds"]) == answers
        for name in ("reviews", "quickSets", "learnAnswers", "learnFinishes"):
            assert len(body[name]) == 1, name
        for exam in foreign:
            assert str(exam.id) not in response.text


def test_no_question_text_or_right_answers_anywhere(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    asked = questions(db_session, topic, 2)
    fill(db_session, user, asked)

    response = export(auth_client, tokens)

    for content in (STEM, OPTION, EXPLANATION):
        assert content not in json.dumps(response.json())
    assert FORBIDDEN_KEYS.isdisjoint(field_names(response.json()))
    # A wrong answer says only that it was wrong, so the key cannot be read off it.
    assert set(response.json()["exams"][-1]["answers"][0]) == {
        "n",
        "subject",
        "topic",
        "questionId",
        "chosen",
        "correct",
        "flagged",
    }


def test_an_admin_gets_only_their_own_data(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, user: User, topic: Topic
) -> None:
    """There is no way to ask for someone else's file: extra parameters change nothing."""
    fill(db_session, user, questions(db_session, topic, 1))

    response = auth_client.get(f"/api/me/export?userId={USER}", headers=tokens.headers(ADMIN))

    assert auth_client.get("/api/me", headers=tokens.headers(ADMIN)).json()["role"] == "admin"
    assert response.status_code == 200
    assert response.json()["exams"] == []
    assert response.json()["reports"] == []


def test_the_export_has_no_rate_limit(auth_client: TestClient, tokens: TokenFactory) -> None:
    assert [export(auth_client, tokens).status_code for _ in range(5)] == [200] * 5
