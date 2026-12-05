"""Admin runs (list and detail) and hand labels for the questions LLM 2 disagreed with."""

from datetime import timedelta
from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import AuditLog, GenerationItem, GenerationRun, Topic
from oplan_api.services.timeutil import utc_now
from tests.admin_factory import (
    ADMIN_ID,
    make_bank_fill,
    make_fallback,
    make_generated,
    make_run,
)
from tests.conftest import make_settings
from tests.factories import make_question, make_topic, seeded_subject
from tests.tokens import TokenFactory


@pytest.fixture
def settings() -> Settings:
    return make_settings(admin_clerk_ids=ADMIN_ID, runs_planned=12)


@pytest.fixture
def topics(db_session: Session) -> tuple[Topic, Topic, Topic]:
    math = seeded_subject(db_session)
    science = seeded_subject(db_session, slug="science")
    return (
        make_topic(db_session, math, name="Algebra", sort_order=2),
        make_topic(db_session, math, name="Arithmetic", sort_order=1),
        make_topic(db_session, science, name="Biology"),
    )


def get(client: TestClient, tokens: TokenFactory, path: str):
    return client.get(f"/api/admin{path}", headers=tokens.headers(ADMIN_ID))


def label(client: TestClient, tokens: TokenFactory, item_id: object, **body: Any):
    return client.patch(
        f"/api/admin/generation-items/{item_id}", json=body, headers=tokens.headers(ADMIN_ID)
    )


def seeded_run(db_session: Session, topics: tuple[Topic, Topic, Topic]) -> GenerationRun:
    """A run with two algebra (one flagged), one arithmetic and one flagged biology question."""
    algebra, arithmetic, biology = topics
    run = make_run(db_session, seeded_subject(db_session))
    make_generated(db_session, run, algebra)
    _, flagged = make_generated(db_session, run, algebra, agreed=False)
    make_generated(db_session, run, arithmetic)
    make_generated(db_session, run, biology, agreed=False)
    make_fallback(db_session, run, flagged, make_question(db_session, algebra))
    make_bank_fill(db_session, run, make_question(db_session, arithmetic))
    return run


# --- runs ---------------------------------------------------------------------


def test_the_run_list_is_newest_first_with_progress(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    subject = seeded_subject(db_session)
    now = utc_now()
    older = make_run(db_session, subject, started_at=now - timedelta(days=2))
    failed = make_run(db_session, subject, started_at=now - timedelta(days=1), status="failed")
    newest = make_run(db_session, subject, started_at=now, status="running")

    body = get(auth_client, tokens, "/runs").json()

    assert [run["id"] for run in body["runs"]] == [newest.id, failed.id, older.id]
    assert (body["runsPlanned"], body["runsDone"]) == (12, 1)
    assert body["runs"][0]["rows"] == []
    assert body["runs"][0]["disagreementIds"] == []


def test_a_run_has_per_topic_rows_and_counts(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    topics: tuple[Topic, Topic, Topic],
) -> None:
    run = seeded_run(db_session, topics)
    algebra, arithmetic, biology = topics

    (body,) = get(auth_client, tokens, "/runs").json()["runs"]

    assert (body["generated"], body["disagreements"], body["fallbacks"], body["bankFills"]) == (
        4,
        2,
        1,
        1,
    )
    # Subjects in catalog order, topics by sort order.
    assert body["rows"] == [
        {
            "subject": "math",
            "topic": arithmetic.slug,
            "name": "Arithmetic",
            "generated": 1,
            "agreed": 1,
            "replaced": 0,
        },
        {
            "subject": "math",
            "topic": algebra.slug,
            "name": "Algebra",
            "generated": 2,
            "agreed": 1,
            "replaced": 1,
        },
        {
            "subject": "science",
            "topic": biology.slug,
            "name": "Biology",
            "generated": 1,
            "agreed": 0,
            "replaced": 1,
        },
    ]
    flagged_ids = sorted(
        db_session.scalars(
            select(GenerationItem.question_id).where(
                GenerationItem.run_id == run.id, GenerationItem.agreed.is_(False)
            )
        )
    )
    assert body["disagreementIds"] == flagged_ids


def test_run_detail_has_the_flagged_questions_in_full(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    topics: tuple[Topic, Topic, Topic],
) -> None:
    run = seeded_run(db_session, topics)

    body = get(auth_client, tokens, f"/runs/{run.id}").json()

    assert body["id"] == run.id
    assert body["disagreements"] == 2
    questions = body["disagreementQuestions"]
    assert [q["id"] for q in questions] == body["disagreementIds"]
    assert {q["status"] for q in questions} == {"flagged"}
    assert {q["outcome"] for q in questions} == {"replaced"}
    assert all(q["key"] for q in questions)


def test_an_unknown_run_is_404(auth_client: TestClient, tokens: TokenFactory) -> None:
    response = get(auth_client, tokens, "/runs/run-none")

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"


# --- labels -------------------------------------------------------------------


@pytest.fixture
def flagged(db_session: Session, topics: tuple[Topic, Topic, Topic]) -> GenerationItem:
    run = make_run(db_session, seeded_subject(db_session))
    _, item = make_generated(db_session, run, topics[0], agreed=False)
    return item


def test_a_disagreement_can_be_labelled(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, flagged: GenerationItem
) -> None:
    response = label(
        auth_client,
        tokens,
        flagged.id,
        humanLabel="key_wrong_llm2_right",
        humanAnswer="D",
        humanNote="  B is a typo  ",
    )

    assert response.status_code == 200
    body = response.json()
    assert body["id"] == flagged.id
    assert (body["humanLabel"], body["humanAnswer"], body["humanNote"]) == (
        "key_wrong_llm2_right",
        "D",
        "B is a typo",
    )
    assert body["labelledAt"] is not None
    entry = db_session.scalar(select(AuditLog).where(AuditLog.action == "item.label"))
    assert entry is not None
    assert (entry.target_type, entry.target_id, entry.actor_id) == (
        "generation_item",
        str(flagged.id),
        ADMIN_ID,
    )
    assert entry.before == {"humanLabel": None, "humanAnswer": None, "humanNote": None}
    assert entry.after is not None
    assert entry.after["humanLabel"] == "key_wrong_llm2_right"


def test_a_label_shows_on_the_question(
    auth_client: TestClient, tokens: TokenFactory, flagged: GenerationItem
) -> None:
    label(auth_client, tokens, flagged.id, humanLabel="question_faulty")

    body = get(auth_client, tokens, f"/questions/{flagged.question_id}").json()

    assert body["humanLabel"] == "question_faulty"
    assert body["humanAnswer"] is None


def test_relabelling_replaces_the_label(
    auth_client: TestClient, tokens: TokenFactory, flagged: GenerationItem
) -> None:
    label(auth_client, tokens, flagged.id, humanLabel="question_faulty", humanAnswer="A")

    body = label(auth_client, tokens, flagged.id, humanLabel="false_alarm").json()

    assert (body["humanLabel"], body["humanAnswer"]) == ("false_alarm", None)


def test_an_agreed_item_cannot_be_labelled(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    topics: tuple[Topic, Topic, Topic],
) -> None:
    run = make_run(db_session, seeded_subject(db_session))
    _, agreed = make_generated(db_session, run, topics[0])

    response = label(auth_client, tokens, agreed.id, humanLabel="false_alarm")

    assert response.status_code == 422
    assert response.json()["code"] == "item_agreed"
    db_session.refresh(agreed)
    assert agreed.human_label is None


@pytest.mark.parametrize(
    "body",
    [
        {"humanLabel": "looks_fine"},
        {},
        {"humanLabel": "false_alarm", "humanAnswer": "F"},
        {"humanLabel": "false_alarm", "humanAnswer": "E"},  # not one of its four options
        {"humanLabel": "false_alarm", "humanNote": "x" * 2001},
    ],
)
def test_bad_labels_are_refused(
    auth_client: TestClient, tokens: TokenFactory, flagged: GenerationItem, body: dict[str, Any]
) -> None:
    response = label(auth_client, tokens, flagged.id, **body)

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


@pytest.mark.parametrize("item_id", ["999999", "abc", "-1", "0", "9" * 30])
def test_an_unknown_item_is_404(
    auth_client: TestClient, tokens: TokenFactory, item_id: str
) -> None:
    response = label(auth_client, tokens, item_id, humanLabel="false_alarm")

    assert response.status_code == 404
