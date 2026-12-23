from collections.abc import Callable, Iterator
from datetime import UTC, date, datetime, timedelta
from typing import get_args

import httpx
import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import func, select, update
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.http_client import TIMEOUT_SECONDS
from oplan_api.models import (
    Answer,
    DeletedUser,
    Exam,
    ExamItem,
    ExamSection,
    ExamSubjectScore,
    ExamTopicResult,
    QuestionReport,
    SavedQuestion,
    SeenQuestion,
    UsageDay,
    User,
)
from oplan_api.models.users import QUESTION_COUNTS
from oplan_api.schemas.me import QuestionCount
from oplan_api.services.timeutil import local_day, utc_now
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
from tests.tokens import TokenFactory

ADMIN_ID = "user_admin1"
FAKE_SECRET = "made-up-clerk-secret"
DEFAULT_SETTINGS = {
    "defaultCount": 60,
    "timerOnByDefault": True,
    "examDate": None,
    "buzz": True,
}


@pytest.fixture
def settings() -> Settings:
    return make_settings(admin_clerk_ids=ADMIN_ID, clerk_secret_key=FAKE_SECRET)


def today() -> date:
    return local_day(utc_now(), make_settings().tz)


# --- GET /api/me ------------------------------------------------------------


def test_me_needs_a_token(auth_client: TestClient) -> None:
    response = auth_client.get("/api/me")

    assert response.status_code == 401
    assert response.json()["code"] == "unauthenticated"


def test_me_for_a_new_student(auth_client: TestClient, tokens: TokenFactory) -> None:
    response = auth_client.get("/api/me", headers=tokens.headers("user_fresh1"))

    assert response.status_code == 200
    body = response.json()
    assert body["role"] == "student"
    assert body["isTestAccount"] is False
    assert body["settings"] == DEFAULT_SETTINGS
    assert body["examCount"] == 0
    usage = body["usage"]
    assert usage["usedToday"] == 0
    assert usage["dailyLimit"] == 1200
    assert usage["left"] == 1200
    assert usage["resetsAt"].endswith("T00:00:00+08:00")


def test_me_says_admin_for_listed_ids(auth_client: TestClient, tokens: TokenFactory) -> None:
    assert auth_client.get("/api/me", headers=tokens.headers(ADMIN_ID)).json()["role"] == "admin"


def test_me_reports_usage_test_flag_and_done_exams(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    user = make_user(db_session, clerk_id="user_busy1", is_test_account=True)
    db_session.add(UsageDay(user_id=user.clerk_id, day=today(), questions=240))
    make_exam(db_session, user, status="done", submitted_at=func.now(), submit_reason="submit")
    make_exam(db_session, user, status="done", submitted_at=func.now(), submit_reason="submit")
    make_exam(db_session, user, status="abandoned", abandoned_at=func.now())
    make_exam(db_session, user)  # in progress

    body = auth_client.get("/api/me", headers=tokens.headers("user_busy1")).json()

    assert body["isTestAccount"] is True
    assert body["usage"]["usedToday"] == 240
    assert body["usage"]["left"] == 960
    assert body["examCount"] == 2


def test_me_never_returns_personal_data(auth_client: TestClient, tokens: TokenFactory) -> None:
    body = auth_client.get("/api/me", headers=tokens.headers("user_private1")).json()

    assert set(body) == {"role", "isTestAccount", "settings", "usage", "examCount"}


# --- PATCH /api/me/settings -------------------------------------------------


def test_question_count_choices_match_the_database() -> None:
    assert get_args(QuestionCount) == QUESTION_COUNTS


def test_patch_settings_changes_every_field(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    exam_date = today() + timedelta(days=60)
    changes = {
        "defaultCount": 20,
        "timerOnByDefault": False,
        "examDate": exam_date.isoformat(),
        "buzz": False,
    }

    response = auth_client.patch(
        "/api/me/settings",
        headers=tokens.headers("user_set1"),
        json=changes,
    )

    assert response.status_code == 200
    assert response.json() == changes
    user = db_session.get(User, "user_set1", populate_existing=True)
    assert user is not None
    assert (user.default_count, user.timer_on_by_default) == (20, False)
    assert (user.exam_date, user.buzz) == (exam_date, False)


def test_patch_settings_leaves_unsent_fields_alone(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    exam_date = today() + timedelta(days=60)
    make_user(
        db_session,
        clerk_id="user_set2",
        default_count=30,
        timer_on_by_default=False,
        exam_date=exam_date,
        buzz=False,
    )

    response = auth_client.patch(
        "/api/me/settings", headers=tokens.headers("user_set2"), json={"defaultCount": 50}
    )

    assert response.json() == {
        "defaultCount": 50,
        "timerOnByDefault": False,
        "examDate": exam_date.isoformat(),
        "buzz": False,
    }


def test_an_empty_patch_changes_nothing(auth_client: TestClient, tokens: TokenFactory) -> None:
    response = auth_client.patch("/api/me/settings", headers=tokens.headers("user_set3"), json={})

    assert response.status_code == 200
    assert response.json() == DEFAULT_SETTINGS


@pytest.mark.parametrize(
    "body",
    [
        {"defaultCount": 25},
        {"defaultCount": "20"},
        {"defaultCount": None},
        {"timerOnByDefault": None},
        {"timerOnByDefault": "yes"},
        {"timerOnByDefault": 1},
        {"buzz": None},
        {"buzz": "yes"},
        {"examDate": "soon"},
        {"examDate": "2027-02-30"},
        {"theme": "dark"},
    ],
)
def test_bad_settings_are_422(auth_client: TestClient, tokens: TokenFactory, body: dict) -> None:
    response = auth_client.patch("/api/me/settings", headers=tokens.headers("user_set4"), json=body)

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


def patch_exam_date(client: TestClient, tokens: TokenFactory, value: str | None) -> httpx.Response:
    return client.patch(
        "/api/me/settings", headers=tokens.headers("user_set5"), json={"examDate": value}
    )


@pytest.mark.parametrize("days", [0, 730])
def test_the_exam_date_can_be_set_and_cleared(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, days: int
) -> None:
    value = (today() + timedelta(days=days)).isoformat()

    response = patch_exam_date(auth_client, tokens, value)

    assert response.status_code == 200
    assert response.json() == {**DEFAULT_SETTINGS, "examDate": value}
    me = auth_client.get("/api/me", headers=tokens.headers("user_set5")).json()
    assert me["settings"]["examDate"] == value

    assert patch_exam_date(auth_client, tokens, None).json() == DEFAULT_SETTINGS
    user = db_session.get(User, "user_set5", populate_existing=True)
    assert user is not None
    assert user.exam_date is None


@pytest.mark.parametrize("days", [-1, 731])
def test_an_exam_date_out_of_range_changes_nothing(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, days: int
) -> None:
    make_user(db_session, clerk_id="user_set5")

    response = auth_client.patch(
        "/api/me/settings",
        headers=tokens.headers("user_set5"),
        json={"examDate": (today() + timedelta(days=days)).isoformat(), "buzz": False},
    )

    assert response.status_code == 422
    assert response.json()["code"] == "validation"
    assert response.json()["message"] == "Pick a date from today to two years from now."
    user = db_session.get(User, "user_set5", populate_existing=True)
    assert user is not None
    assert (user.exam_date, user.buzz) == (None, True)


def test_the_first_exam_date_allowed_is_today_in_manila(
    auth_client: TestClient, tokens: TokenFactory, monkeypatch: pytest.MonkeyPatch
) -> None:
    # 17:30 UTC on the 14th is already the 15th in Manila.
    monkeypatch.setattr(
        "oplan_api.routers.me.utc_now", lambda: datetime(2026, 12, 14, 17, 30, tzinfo=UTC)
    )

    assert patch_exam_date(auth_client, tokens, "2026-12-14").status_code == 422
    assert patch_exam_date(auth_client, tokens, "2026-12-15").status_code == 200


def test_a_past_exam_date_does_not_block_other_settings(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    past = today() - timedelta(days=5)
    make_user(db_session, clerk_id="user_set6", exam_date=past)

    response = auth_client.patch(
        "/api/me/settings", headers=tokens.headers("user_set6"), json={"buzz": False}
    )

    assert response.status_code == 200
    assert response.json() == {**DEFAULT_SETTINGS, "examDate": past.isoformat(), "buzz": False}


def test_patch_settings_needs_a_token(auth_client: TestClient) -> None:
    response = auth_client.patch("/api/me/settings", json={"defaultCount": 20})

    assert response.status_code == 401


# --- DELETE /api/me ---------------------------------------------------------

Handler = Callable[[httpx.Request], httpx.Response]


@pytest.fixture
def clerk_calls(auth_app: FastAPI) -> Iterator[Callable[[Handler], list[httpx.Request]]]:
    """Point the app's HTTP client at a fake Clerk; returns the requests it received."""
    clients: list[httpx.Client] = []

    def use(handler: Handler) -> list[httpx.Request]:
        seen: list[httpx.Request] = []

        def record(request: httpx.Request) -> httpx.Response:
            seen.append(request)
            return handler(request)

        # The same default timeout as the app's shared client.
        client = httpx.Client(transport=httpx.MockTransport(record), timeout=TIMEOUT_SECONDS)
        clients.append(client)
        auth_app.state.http_client = client
        return seen

    yield use
    for client in clients:
        client.close()


def delete_me(client: TestClient, tokens: TokenFactory, sub: str, body: object) -> httpx.Response:
    return client.request("DELETE", "/api/me", headers=tokens.headers(sub), json=body)


def rows_for(db_session: Session, user_id: str) -> tuple[int, int, int]:
    def count(model: type, column: object) -> int:
        return db_session.scalar(select(func.count()).select_from(model).where(column == user_id))

    return (
        count(User, User.clerk_id),
        count(Exam, Exam.user_id),
        count(UsageDay, UsageDay.user_id),
    )


@pytest.fixture
def doomed(db_session: Session) -> User:
    user = make_user(db_session, clerk_id="user_doomed1")
    db_session.add(UsageDay(user_id=user.clerk_id, day=today(), questions=60))
    make_exam(db_session, user, status="done", submitted_at=func.now(), submit_reason="submit")
    return user


def test_delete_me_removes_every_row_and_the_clerk_user(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    seen = clerk_calls(lambda _request: httpx.Response(200, json={"deleted": True}))

    response = delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"})

    assert response.status_code == 204
    assert response.content == b""
    assert rows_for(db_session, doomed.clerk_id) == (0, 0, 0)
    [request] = seen
    assert request.method == "DELETE"
    assert str(request.url) == "https://api.clerk.com/v1/users/user_doomed1"
    assert request.headers["authorization"] == f"Bearer {FAKE_SECRET}"


def test_clerk_call_uses_a_short_timeout(
    auth_client: TestClient, tokens: TokenFactory, doomed: User, clerk_calls
) -> None:
    seen = clerk_calls(lambda _request: httpx.Response(200, json={"deleted": True}))

    assert delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"}).status_code == 204

    [request] = seen
    assert request.extensions["timeout"] == {"connect": 5.0, "read": 5.0, "write": 5.0, "pool": 5.0}


def test_a_deleted_accounts_unexpired_token_cannot_recreate_it(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    clerk_calls(lambda _request: httpx.Response(200, json={"deleted": True}))
    assert delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"}).status_code == 204

    # Another open tab still holds a session token that has not expired yet.
    response = auth_client.get("/api/me", headers=tokens.headers(doomed.clerk_id))

    assert response.status_code == 401
    assert rows_for(db_session, doomed.clerk_id) == (0, 0, 0)


def test_a_failed_deletion_leaves_no_tombstone(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    clerk_calls(lambda _request: httpx.Response(500))
    assert delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"}).status_code == 502

    assert auth_client.get("/api/me", headers=tokens.headers(doomed.clerk_id)).status_code == 200


def test_delete_me_counts_a_clerk_404_as_done(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    clerk_calls(lambda _request: httpx.Response(404, json={"errors": []}))

    response = delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"})

    assert response.status_code == 204
    assert rows_for(db_session, doomed.clerk_id) == (0, 0, 0)


def refuse(_request: httpx.Request) -> httpx.Response:
    return httpx.Response(500, json={"errors": [{"message": "made up"}]})


def time_out(request: httpx.Request) -> httpx.Response:
    raise httpx.ConnectTimeout("made up", request=request)


@pytest.mark.parametrize("handler", [refuse, time_out], ids=["clerk 500", "clerk timeout"])
def test_delete_me_rolls_back_when_clerk_fails(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    doomed: User,
    clerk_calls,
    handler: Handler,
) -> None:
    clerk_calls(handler)

    response = delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"})

    assert response.status_code == 502
    assert response.json()["code"] == "clerk_failed"
    assert FAKE_SECRET not in response.text
    assert rows_for(db_session, doomed.clerk_id) == (1, 1, 1)


def test_delete_me_without_a_secret_key_deletes_nothing(
    auth_app: FastAPI, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    auth_app.state.settings = make_settings()
    seen = clerk_calls(lambda _request: httpx.Response(200))
    with TestClient(auth_app) as client:
        response = delete_me(client, tokens, doomed.clerk_id, {"confirm": "DELETE"})

    assert response.status_code == 502
    assert seen == []
    assert rows_for(db_session, doomed.clerk_id) == (1, 1, 1)


@pytest.mark.parametrize("body", [{}, {"confirm": "delete"}, {"confirm": "yes"}, None])
def test_delete_me_needs_the_confirm_word(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    doomed: User,
    clerk_calls,
    body,
) -> None:
    seen = clerk_calls(lambda _request: httpx.Response(200))

    response = delete_me(auth_client, tokens, doomed.clerk_id, body)

    assert response.status_code == 422
    assert seen == []
    assert rows_for(db_session, doomed.clerk_id) == (1, 1, 1)


def test_delete_me_refuses_a_study_account_and_deletes_nothing(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    doomed.is_test_account = True
    db_session.flush()
    seen = clerk_calls(lambda _request: httpx.Response(200))

    response = delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"})

    assert response.status_code == 403
    assert response.json()["code"] == "study_account"
    assert "privacy@oplanaral.tech" in response.json()["message"]
    assert seen == []
    assert rows_for(db_session, doomed.clerk_id) == (1, 1, 1)
    # No tombstone either: the account still works.
    assert db_session.get(DeletedUser, doomed.clerk_id) is None
    assert auth_client.get("/api/me", headers=tokens.headers(doomed.clerk_id)).status_code == 200


def test_delete_me_refuses_an_account_marked_after_the_request_began(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    """An admin's mark can land between reading the user and deleting: the row itself decides."""
    seen = clerk_calls(lambda _request: httpx.Response(200))
    # Another request's write: the row changes, the object the request already holds does not.
    db_session.execute(
        update(User)
        .where(User.clerk_id == doomed.clerk_id)
        .values(is_test_account=True)
        .execution_options(synchronize_session=False)
    )
    assert doomed.is_test_account is False

    response = delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"})

    assert response.status_code == 403
    assert response.json()["code"] == "study_account"
    assert seen == []
    assert rows_for(db_session, doomed.clerk_id) == (1, 1, 1)
    assert db_session.get(DeletedUser, doomed.clerk_id) is None


def test_unmarked_study_account_can_delete(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    seen = clerk_calls(lambda _request: httpx.Response(200, json={"deleted": True}))
    doomed.is_test_account = True
    db_session.flush()
    assert delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"}).status_code == 403

    doomed.is_test_account = False
    db_session.flush()

    assert delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"}).status_code == 204
    assert len(seen) == 1
    assert rows_for(db_session, doomed.clerk_id) == (0, 0, 0)


def test_delete_me_needs_a_token(auth_client: TestClient, clerk_calls) -> None:
    seen = clerk_calls(lambda _request: httpx.Response(200))

    response = auth_client.request("DELETE", "/api/me", json={"confirm": "DELETE"})

    assert response.status_code == 401
    assert seen == []


def test_delete_me_leaves_other_users_alone(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    other = make_user(db_session, clerk_id="user_bystander1")
    make_exam(db_session, other)
    clerk_calls(lambda _request: httpx.Response(200))

    delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"})

    assert rows_for(db_session, other.clerk_id) == (1, 1, 0)


def test_delete_me_removes_a_graded_exam_with_all_its_rows(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    subject = seeded_subject(db_session)
    topic = make_topic(db_session, subject)
    question = make_question(db_session, topic)
    exam = make_exam(
        db_session, doomed, status="done", submitted_at=func.now(), submit_reason="submit"
    )
    add_section(db_session, exam, subject)
    add_item(db_session, exam, question, 0)
    now = utc_now()
    db_session.add_all(
        [
            Answer(
                exam_id=exam.id,
                position=0,
                question_id=question.id,
                chosen="A",
                key="B",
                is_correct=False,
            ),
            ExamSubjectScore(exam_id=exam.id, subject_id=subject.id, correct=0, total=1),
            ExamTopicResult(
                exam_id=exam.id,
                user_id=doomed.clerk_id,
                subject_id=subject.id,
                topic_id=topic.id,
                correct=0,
                total=1,
            ),
            SeenQuestion(
                user_id=doomed.clerk_id,
                question_id=question.id,
                first_seen_at=now,
                last_seen_at=now,
            ),
        ]
    )
    db_session.flush()
    clerk_calls(lambda _request: httpx.Response(200))

    response = delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"})

    assert response.status_code == 204
    db_session.expunge_all()
    for model in (ExamSection, ExamItem, Answer, ExamSubjectScore, ExamTopicResult):
        assert (
            db_session.scalar(
                select(func.count()).select_from(model).where(model.exam_id == exam.id)
            )
            == 0
        ), model.__name__
    assert (
        db_session.scalar(
            select(func.count())
            .select_from(SeenQuestion)
            .where(SeenQuestion.user_id == doomed.clerk_id)
        )
        == 0
    )
    assert rows_for(db_session, doomed.clerk_id) == (0, 0, 0)


def test_delete_me_removes_the_students_question_reports(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    subject = seeded_subject(db_session)
    question = make_question(db_session, make_topic(db_session, subject))
    exam = make_exam(
        db_session, doomed, status="done", submitted_at=func.now(), submit_reason="submit"
    )
    add_section(db_session, exam, subject)
    add_item(db_session, exam, question, 0)
    other = make_user(db_session, clerk_id="user_bystander2")
    theirs = make_exam(
        db_session, other, status="done", submitted_at=func.now(), submit_reason="submit"
    )
    add_section(db_session, theirs, subject)
    add_item(db_session, theirs, question, 0)
    for user, held in ((doomed, exam), (other, theirs)):
        db_session.add(
            QuestionReport(
                question_id=question.id,
                reporter_id=user.clerk_id,
                exam_id=held.id,
                position=0,
                reason="answer_key_wrong",
                note="Made-up note",
            )
        )
    # A report an admin already closed goes too: it still carries the student's note.
    db_session.add(
        QuestionReport(
            question_id=question.id,
            reporter_id=doomed.clerk_id,
            exam_id=exam.id,
            position=0,
            reason="unclear",
            status="resolved",
            resolved_at=utc_now(),
            resolved_by=ADMIN_ID,
        )
    )
    db_session.flush()
    clerk_calls(lambda _request: httpx.Response(200))

    response = delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"})

    assert response.status_code == 204
    db_session.expunge_all()
    left = db_session.scalars(select(QuestionReport.reporter_id)).all()
    assert left == [other.clerk_id]


def test_delete_me_removes_the_students_saved_questions(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, doomed: User, clerk_calls
) -> None:
    subject = seeded_subject(db_session)
    question = make_question(db_session, make_topic(db_session, subject))
    other = make_user(db_session, clerk_id="user_bystander3")
    for user in (doomed, other):
        exam = make_exam(
            db_session, user, status="done", submitted_at=func.now(), submit_reason="submit"
        )
        add_section(db_session, exam, subject)
        add_item(db_session, exam, question, 0)
        db_session.add(
            SavedQuestion(
                user_id=user.clerk_id, question_id=question.id, exam_id=exam.id, position=0
            )
        )
    db_session.flush()
    clerk_calls(lambda _request: httpx.Response(200))

    response = delete_me(auth_client, tokens, doomed.clerk_id, {"confirm": "DELETE"})

    assert response.status_code == 204
    db_session.expunge_all()
    left = db_session.scalars(select(SavedQuestion.user_id)).all()
    assert left == [other.clerk_id]
