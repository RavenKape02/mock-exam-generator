"""Admin accounts (Clerk ids only), the RQ3 test flag and exam lookups."""

import uuid
from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import AuditLog
from oplan_api.services.timeutil import utc_now
from tests.admin_factory import ADMIN_ID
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

NOW = utc_now()


@pytest.fixture
def settings() -> Settings:
    return make_settings(admin_clerk_ids=ADMIN_ID)


def get(client: TestClient, tokens: TokenFactory, path: str, **params: object):
    return client.get(f"/api/admin{path}", params=params, headers=tokens.headers(ADMIN_ID))


def flag(client: TestClient, tokens: TokenFactory, clerk_id: str, value: object):
    return client.patch(
        f"/api/admin/users/{clerk_id}",
        json={"isTestAccount": value},
        headers=tokens.headers(ADMIN_ID),
    )


# --- users --------------------------------------------------------------------


def test_the_user_list_is_newest_first_with_done_exam_counts(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    old = make_user(db_session, clerk_id="user_old1", created_at=NOW - timedelta(days=9))
    tester = make_user(
        db_session,
        clerk_id="user_tester1",
        created_at=NOW - timedelta(days=1),
        is_test_account=True,
    )
    make_exam(db_session, old, status="done", submitted_at=NOW)
    make_exam(db_session, old, status="abandoned", abandoned_at=NOW)
    make_exam(db_session, old)  # in progress

    items = get(auth_client, tokens, "/users").json()["items"]

    # The admin's own row was created by this request, so it is the newest.
    assert [item["clerkId"] for item in items] == [ADMIN_ID, tester.clerk_id, old.clerk_id]
    row = items[2]
    assert row == {
        "clerkId": "user_old1",
        "createdAt": row["createdAt"],
        "lastActiveAt": row["lastActiveAt"],
        "isTestAccount": False,
        "examCount": 1,
    }


def test_the_user_list_filters_test_accounts(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    make_user(db_session, clerk_id="user_plain1")
    make_user(db_session, clerk_id="user_tester2", is_test_account=True)

    tests_only = get(auth_client, tokens, "/users", test="true").json()["items"]
    others = get(auth_client, tokens, "/users", test="false").json()["items"]

    assert [item["clerkId"] for item in tests_only] == ["user_tester2"]
    assert "user_tester2" not in {item["clerkId"] for item in others}


def test_flagging_a_test_account_is_logged(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    user = make_user(db_session, clerk_id="user_flagme1")

    response = flag(auth_client, tokens, user.clerk_id, True)

    assert response.status_code == 200
    assert response.json()["isTestAccount"] is True
    assert response.json()["examCount"] == 0
    db_session.refresh(user)
    assert user.is_test_account is True
    (entry,) = db_session.scalars(select(AuditLog).where(AuditLog.target_id == user.clerk_id))
    assert (entry.action, entry.target_type, entry.actor_id) == ("user.flag", "user", ADMIN_ID)
    assert (entry.before, entry.after) == ({"isTestAccount": False}, {"isTestAccount": True})


def test_setting_the_same_flag_again_logs_nothing(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    user = make_user(db_session, clerk_id="user_same1", is_test_account=True)

    assert flag(auth_client, tokens, user.clerk_id, True).status_code == 200

    assert list(db_session.scalars(select(AuditLog))) == []


def test_flagging_needs_a_real_boolean(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    user = make_user(db_session, clerk_id="user_strict1")

    assert flag(auth_client, tokens, user.clerk_id, "yes").status_code == 422
    assert flag(auth_client, tokens, user.clerk_id, None).status_code == 422


def test_flagging_an_unknown_user_is_404(auth_client: TestClient, tokens: TokenFactory) -> None:
    assert flag(auth_client, tokens, "user_nobody1", True).status_code == 404


# --- exam lookup --------------------------------------------------------------


def test_an_exam_lookup_lists_every_numbered_question(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    subject = seeded_subject(db_session)
    topic = make_topic(db_session, subject)
    student = make_user(db_session, clerk_id="user_participant1")
    exam = make_exam(db_session, student, question_count=2)
    add_section(db_session, exam, subject)
    first = make_question(db_session, topic)
    second = make_question(db_session, topic)
    add_item(db_session, exam, first, 0)
    add_item(db_session, exam, second, 1, is_repeat=True)

    response = get(auth_client, tokens, f"/exams/{exam.id}")

    assert response.status_code == 200
    body = response.json()
    assert body["userId"] == student.clerk_id
    assert body["status"] == "in-progress"
    assert body["record"]["id"] == str(exam.id)
    assert body["items"] == [
        {"n": 1, "questionId": first.id, "subject": "math", "topic": topic.slug, "isRepeat": False},
        {"n": 2, "questionId": second.id, "subject": "math", "topic": topic.slug, "isRepeat": True},
    ]


def test_an_abandoned_exam_has_no_record(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    exam = make_exam(db_session, make_user(db_session), status="abandoned", abandoned_at=NOW)

    body = get(auth_client, tokens, f"/exams/{exam.id}").json()

    assert (body["status"], body["record"], body["items"]) == ("abandoned", None, [])


@pytest.mark.parametrize("exam_id", [str(uuid.uuid4()), "not-a-uuid"])
def test_an_unknown_exam_is_404(
    auth_client: TestClient, tokens: TokenFactory, exam_id: str
) -> None:
    response = get(auth_client, tokens, f"/exams/{exam_id}")

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"
