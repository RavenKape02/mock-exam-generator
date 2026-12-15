"""Admin accounts (Clerk ids only), the RQ3 test flag and exam lookups."""

import base64
import uuid
from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import AuditLog
from oplan_api.services.exam_list import encode_cursor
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

    body = get(auth_client, tokens, "/users").json()

    # The admin's own row was created by this request, so it is the newest.
    items = body["items"]
    assert [item["clerkId"] for item in items] == [ADMIN_ID, tester.clerk_id, old.clerk_id]
    assert (body["total"], body["nextCursor"]) == (3, None)
    row = items[2]
    assert row == {
        "clerkId": "user_old1",
        "createdAt": row["createdAt"],
        "lastActiveAt": row["lastActiveAt"],
        "isTestAccount": False,
        "isAdmin": False,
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


def b64(text: str) -> str:
    return base64.urlsafe_b64encode(text.encode()).decode().rstrip("=")


def test_user_list_pages_newest_first(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    make_user(db_session, clerk_id="user_page1", created_at=NOW - timedelta(days=1))
    # Two sign-ups in the same instant: the larger Clerk id comes first.
    make_user(db_session, clerk_id="user_page2", created_at=NOW - timedelta(days=2))
    make_user(db_session, clerk_id="user_page3", created_at=NOW - timedelta(days=2))

    first = get(auth_client, tokens, "/users", limit=2).json()
    second = get(auth_client, tokens, "/users", limit=2, cursor=first["nextCursor"]).json()

    assert [item["clerkId"] for item in first["items"]] == [ADMIN_ID, "user_page1"]
    assert [item["clerkId"] for item in second["items"]] == ["user_page3", "user_page2"]
    assert (first["total"], second["total"]) == (4, 4)
    assert first["nextCursor"] is not None
    assert second["nextCursor"] is None


def test_user_list_total_and_test_filter(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    make_user(db_session, clerk_id="user_plain2")
    make_user(db_session, clerk_id="user_tester3", is_test_account=True)
    make_user(db_session, clerk_id="user_tester4", is_test_account=True)

    tests_only = get(auth_client, tokens, "/users", test="true", limit=1).json()
    others = get(auth_client, tokens, "/users", test="false").json()

    assert tests_only["total"] == 2
    assert [item["clerkId"] for item in tests_only["items"]] == ["user_tester4"]
    assert tests_only["nextCursor"] is not None
    assert others["total"] == 2  # user_plain2 and the admin
    assert {item["clerkId"] for item in others["items"]} == {"user_plain2", ADMIN_ID}


def test_user_search_by_part_of_the_clerk_id_escapes_like(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    make_user(db_session, clerk_id="user_FindMe7")
    make_user(db_session, clerk_id="user_other7")

    found = get(auth_client, tokens, "/users", q=" findme ").json()
    # Unescaped, "_" and "%" would match any character and "se_" would match "user".
    underscore = get(auth_client, tokens, "/users", q="se_").json()
    percent = get(auth_client, tokens, "/users", q="%").json()

    assert [item["clerkId"] for item in found["items"]] == ["user_FindMe7"]
    assert found["total"] == 1
    assert (underscore["total"], underscore["items"]) == (0, [])
    assert (percent["total"], percent["items"]) == (0, [])
    assert get(auth_client, tokens, "/users", q="x" * 65).status_code == 422


@pytest.mark.parametrize(
    "cursor",
    [
        "not a cursor!",
        b64("yesterday|user_abc1"),
        b64("2026-12-01T08:00:00|user_abc1"),  # no time zone
        b64("2026-12-01T08:00:00+00:00|"),  # no Clerk id
    ],
)
def test_bad_user_cursor_is_422(auth_client: TestClient, tokens: TokenFactory, cursor: str) -> None:
    response = get(auth_client, tokens, "/users", cursor=cursor)

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


def test_admin_rows_are_marked(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    make_user(db_session, clerk_id="user_student9")

    items = get(auth_client, tokens, "/users").json()["items"]

    assert {item["clerkId"]: item["isAdmin"] for item in items} == {
        ADMIN_ID: True,
        "user_student9": False,
    }


def test_get_one_user(auth_client: TestClient, tokens: TokenFactory, db_session: Session) -> None:
    user = make_user(db_session, clerk_id="user_single1", is_test_account=True)
    make_exam(db_session, user, status="done", submitted_at=NOW)
    make_exam(
        db_session,
        user,
        status="done",
        submitted_at=NOW,
        mode="practice",
        source="fresh",
        timed=False,
    )
    make_exam(db_session, user)  # in progress

    response = get(auth_client, tokens, f"/users/{user.clerk_id}")

    assert response.status_code == 200
    body = response.json()
    assert (body["clerkId"], body["isTestAccount"], body["isAdmin"]) == (
        "user_single1",
        True,
        False,
    )
    assert body["examCount"] == 2
    assert get(auth_client, tokens, f"/users/{ADMIN_ID}").json()["isAdmin"] is True


def test_get_unknown_user_is_404(auth_client: TestClient, tokens: TokenFactory) -> None:
    response = get(auth_client, tokens, "/users/user_nobody2")

    assert response.status_code == 404
    body = response.json()
    assert (body["code"], body["message"]) == ("not_found", "We could not find that account.")


def test_user_exams_pages_and_skips_abandoned(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    user = make_user(db_session, clerk_id="user_history1")
    other = make_user(db_session, clerk_id="user_history2")
    oldest = make_exam(
        db_session,
        user,
        status="done",
        created_at=NOW - timedelta(days=3),
        submitted_at=NOW - timedelta(days=3),
    )
    practice = make_exam(
        db_session,
        user,
        status="done",
        mode="practice",
        source="fresh",
        timed=False,
        created_at=NOW - timedelta(days=2),
        submitted_at=NOW - timedelta(days=2),
    )
    make_exam(
        db_session,
        user,
        status="abandoned",
        created_at=NOW - timedelta(days=1, hours=12),
        abandoned_at=NOW - timedelta(days=1),
    )
    running = make_exam(db_session, user, created_at=NOW - timedelta(hours=1))
    make_exam(db_session, other, status="done", submitted_at=NOW)

    first = get(auth_client, tokens, f"/users/{user.clerk_id}/exams", limit=2)
    assert first.status_code == 200, first.json()
    page = first.json()
    rest = get(
        auth_client, tokens, f"/users/{user.clerk_id}/exams", limit=2, cursor=page["nextCursor"]
    ).json()

    assert [item["id"] for item in page["items"]] == [str(running.id), str(practice.id)]
    assert [item["status"] for item in page["items"]] == ["in-progress", "done"]
    assert [item["id"] for item in rest["items"]] == [str(oldest.id)]
    assert rest["nextCursor"] is None
    bad = get(auth_client, tokens, f"/users/{user.clerk_id}/exams", cursor="not a cursor!")
    assert (bad.status_code, bad.json()["code"]) == (422, "validation")
    too_many = get(auth_client, tokens, f"/users/{user.clerk_id}/exams", limit=51)
    assert too_many.status_code == 422


def test_user_exams_of_unknown_user_is_404(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    # Even a well-formed cursor gets the 404 first.
    stranger = make_user(db_session, clerk_id="user_stranger1")
    cursor = encode_cursor(make_exam(db_session, stranger))

    response = get(auth_client, tokens, "/users/user_nobody3/exams", cursor=cursor)

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"


def test_flagging_a_test_account_is_logged(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    user = make_user(db_session, clerk_id="user_flagme1")

    response = flag(auth_client, tokens, user.clerk_id, True)

    assert response.status_code == 200
    assert response.json()["isTestAccount"] is True
    assert response.json()["isAdmin"] is False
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
    snippet = "What is one plus one?"
    assert body["items"] == [
        {
            "n": 1,
            "questionId": first.id,
            "subject": "math",
            "topic": topic.slug,
            "isRepeat": False,
            "snippet": snippet,
        },
        {
            "n": 2,
            "questionId": second.id,
            "subject": "math",
            "topic": topic.slug,
            "isRepeat": True,
            "snippet": snippet,
        },
    ]


def test_exam_lookup_items_have_snippets(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    subject = seeded_subject(db_session)
    topic = make_topic(db_session, subject)
    exam = make_exam(db_session, make_user(db_session), question_count=2)
    add_section(db_session, exam, subject)
    short = make_question(db_session, topic, stem="Find **x**  if\n\n2x = 6.")
    long = make_question(db_session, topic, stem="word " * 60)
    add_item(db_session, exam, short, 0)
    add_item(db_session, exam, long, 1)

    items = get(auth_client, tokens, f"/exams/{exam.id}").json()["items"]

    assert items[0]["snippet"] == "Find x if 2x = 6."
    assert items[1]["snippet"].endswith("…")
    assert len(items[1]["snippet"]) <= 161
    assert "\n" not in items[1]["snippet"]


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
