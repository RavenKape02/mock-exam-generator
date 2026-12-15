"""GET /api/admin/overview: bank and pool sizes, student numbers and run progress."""

from datetime import timedelta

import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.services.timeutil import utc_now
from tests.admin_factory import (
    ADMIN_ID,
    make_bank_fill,
    make_fallback,
    make_generated,
    make_run,
)
from tests.conftest import make_settings
from tests.factories import make_exam, make_question, make_topic, make_user, seeded_subject
from tests.tokens import TokenFactory


@pytest.fixture
def settings() -> Settings:
    return make_settings(admin_clerk_ids=ADMIN_ID, runs_planned=40)


def overview(client: TestClient, tokens: TokenFactory) -> dict:
    response = client.get("/api/admin/overview", headers=tokens.headers(ADMIN_ID))
    assert response.status_code == 200
    return response.json()


def test_an_empty_database_lists_every_subject_with_zero(
    auth_client: TestClient, tokens: TokenFactory
) -> None:
    body = overview(auth_client, tokens)

    assert set(body["bankCounts"]) == {"college", "high_school"}
    assert set(body["bankCounts"]["college"].values()) == {0}
    assert body["poolCounts"] == body["bankCounts"]
    assert body["explainedCounts"] == body["bankCounts"]
    assert body["runsPlanned"] == 40
    assert body["runsDone"] == 0
    assert body["latestRun"] is None


def test_bank_counts_only_active_bank_questions(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    math = make_topic(db_session, seeded_subject(db_session))
    hs_science = make_topic(db_session, seeded_subject(db_session, "high_school", "science"))
    make_question(db_session, math)
    make_question(db_session, math)
    make_question(db_session, math, status="inactive")
    make_question(db_session, math, status="removed", removed_at=utc_now())
    make_question(db_session, hs_science)

    counts = overview(auth_client, tokens)["bankCounts"]

    assert counts["college"]["math"] == 2
    assert counts["college"]["science"] == 0
    assert counts["high_school"]["science"] == 1


def test_explained_counts_per_subject_ignore_inactive_and_pool(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    math = make_topic(db_session, seeded_subject(db_session))
    hs_science = make_topic(db_session, seeded_subject(db_session, "high_school", "science"))
    make_question(db_session, math, explanation="Because.")
    make_question(db_session, math, explanation="Also because.")
    make_question(db_session, math)  # missing one
    make_question(db_session, math, explanation="Hidden.", status="inactive")
    make_question(db_session, math, explanation="Gone.", status="removed", removed_at=utc_now())
    run = make_run(db_session, seeded_subject(db_session))
    make_generated(db_session, run, math, explanation="Written by the pipeline.")  # not bank
    make_question(db_session, hs_science, explanation="Because.")

    body = overview(auth_client, tokens)

    explained = body["explainedCounts"]
    assert explained["college"]["math"] == 2
    assert explained["college"]["science"] == 0
    assert explained["high_school"]["science"] == 1
    assert set(explained) == set(body["bankCounts"])
    assert {level: set(subjects) for level, subjects in explained.items()} == {
        level: set(subjects) for level, subjects in body["bankCounts"].items()
    }
    assert body["bankCounts"]["college"]["math"] == 3


def test_the_pool_is_active_generated_questions_plus_fallbacks(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    math = make_topic(db_session, seeded_subject(db_session))
    run = make_run(db_session, seeded_subject(db_session))
    make_generated(db_session, run, math)
    make_generated(db_session, run, math)
    _, flagged = make_generated(db_session, run, math, agreed=False)
    bank = make_question(db_session, math)
    make_fallback(db_session, run, flagged, bank)
    make_question(db_session, math)  # bank, not a fallback

    body = overview(auth_client, tokens)

    assert body["poolCounts"]["college"]["math"] == 3  # two agreed + one fallback
    assert body["bankCounts"]["college"]["math"] == 2  # generated never joins the bank


def test_student_stats_leave_admins_out(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    long_ago = utc_now() - timedelta(days=30)
    student = make_user(db_session, last_active_at=long_ago)
    make_user(db_session, last_active_at=long_ago)
    tester = make_user(db_session, is_test_account=True)
    make_exam(db_session, student, status="abandoned", abandoned_at=utc_now())
    make_exam(db_session, tester, created_at=utc_now() - timedelta(days=8))

    stats = overview(auth_client, tokens)["studentStats"]

    # The admin's own request created their users row; it is not counted.
    assert stats == {"signUps": 2, "testAccounts": 1, "examsThisWeek": 1, "activeToday": 1}


def test_runs_done_and_the_latest_run(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    subject = seeded_subject(db_session)
    math = make_topic(db_session, subject)
    now = utc_now()
    make_run(db_session, subject, started_at=now - timedelta(days=3))
    make_run(db_session, subject, started_at=now - timedelta(days=2), counts_for_experiment=False)
    latest = make_run(db_session, subject, started_at=now, status="running")
    make_generated(db_session, latest, math)
    _, flagged = make_generated(db_session, latest, math, agreed=False)
    make_fallback(db_session, latest, flagged, make_question(db_session, math))
    make_bank_fill(db_session, latest, make_question(db_session, math))

    body = overview(auth_client, tokens)

    assert body["runsDone"] == 1
    run = body["latestRun"]
    assert run["id"] == latest.id
    assert run["level"] == "college"
    assert run["status"] == "running"
    assert (run["generated"], run["disagreements"], run["fallbacks"], run["bankFills"]) == (
        2,
        1,
        1,
        1,
    )
    assert (run["llm1Model"], run["llm2Model"]) == ("writer-1", "checker-1")
