"""Admin questions: the list with filters and paging, detail, edit, remove and restore."""

from typing import Any

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import AuditLog, Passage, Question, Topic, User
from oplan_api.models.generation import HUMAN_LABELS
from oplan_api.schemas.admin.questions import HumanLabel
from oplan_api.services.timeutil import utc_now
from tests.admin_factory import ADMIN_ID, STUDENT_ID, make_fallback, make_generated, make_run
from tests.conftest import make_settings
from tests.factories import (
    add_item,
    add_section,
    make_exam,
    make_figure,
    make_question,
    make_topic,
    make_user,
    seeded_subject,
)
from tests.papers import paper_exam
from tests.results_factory import answered_exam
from tests.tokens import TokenFactory

BASE_URL = "https://figures.example.test"


@pytest.fixture
def settings() -> Settings:
    return make_settings(admin_clerk_ids=ADMIN_ID, figures_base_url=BASE_URL)


@pytest.fixture
def topic(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session))


def get(client: TestClient, tokens: TokenFactory, path: str, **params: Any):
    return client.get(f"/api/admin{path}", params=params, headers=tokens.headers(ADMIN_ID))


def listed(client: TestClient, tokens: TokenFactory, **params: Any) -> list[str]:
    response = get(client, tokens, "/questions", **params)
    assert response.status_code == 200, response.json()
    return [item["id"] for item in response.json()["items"]]


def edit_body(topic: Topic, **overrides: Any) -> dict[str, Any]:
    body: dict[str, Any] = {
        "topic": topic.slug,
        "stem": "What is two plus two?",
        "options": [
            {"label": "A", "text": "3"},
            {"label": "B", "text": "4"},
            {"label": "C", "text": "5"},
        ],
        "key": "B",
        "explanation": "Two and two make four.",
    }
    body.update(overrides)
    return body


def audit_rows(db_session: Session, question_id: str) -> list[AuditLog]:
    return list(
        db_session.scalars(
            select(AuditLog).where(AuditLog.target_id == question_id).order_by(AuditLog.id)
        )
    )


def test_human_label_wire_type_matches_the_check_constraint() -> None:
    assert HumanLabel.__args__ == HUMAN_LABELS


# --- list ---------------------------------------------------------------------


def test_the_list_pages_through_bank_questions_by_id(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    ids = sorted(make_question(db_session, topic, id=f"made-up-{n}").id for n in range(5))

    first = get(auth_client, tokens, "/questions", limit=2).json()
    second = get(auth_client, tokens, "/questions", limit=2, cursor=first["nextCursor"]).json()
    third = get(auth_client, tokens, "/questions", limit=2, cursor=second["nextCursor"]).json()

    assert first["total"] == second["total"] == 5
    pages = [first["items"], second["items"], third["items"]]
    assert [q["id"] for page in pages for q in page] == ids
    assert third["nextCursor"] is None


def test_a_bank_row_has_no_pool_fields(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    figure = make_figure(db_session, seeded_subject(db_session))
    make_question(db_session, topic, figure_id=figure.id, flags=["odd"])

    (item,) = get(auth_client, tokens, "/questions").json()["items"]

    assert item["source"] == "bank"
    assert (item["level"], item["subject"], item["topic"]) == ("college", "math", topic.slug)
    assert item["figure"] == {
        "url": f"{BASE_URL}/{figure.r2_key}",
        "width": 100,
        "height": 80,
        "alt": None,
        "variants": [],
    }
    assert item["flags"] == ["odd"]
    assert (item["keySource"], item["status"], item["editedAt"]) == ("printed", "active", None)
    assert item["language"] == "en"
    assert "outcome" not in item
    assert "runId" not in item


def test_pool_rows_carry_the_check_outcome(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    run = make_run(db_session, seeded_subject(db_session))
    agreed, _ = make_generated(db_session, run, topic, kind="variant")
    flagged, item = make_generated(db_session, run, topic, agreed=False)
    bank = make_question(db_session, topic)
    make_fallback(db_session, run, item, bank)

    body = get(auth_client, tokens, "/questions", source="pool").json()

    rows = {row["id"]: row for row in body["items"]}
    assert set(rows) == {agreed.id, flagged.id}
    assert rows[agreed.id]["outcome"] == "agreed"
    assert rows[agreed.id]["kind"] == "variant"
    assert rows[agreed.id]["replacedBy"] is None
    replaced = rows[flagged.id]
    assert (replaced["outcome"], replaced["status"]) == ("replaced", "flagged")
    assert (replaced["replacedBy"], replaced["runId"], replaced["itemId"]) == (
        bank.id,
        run.id,
        item.id,
    )
    assert replaced["llm2Answer"] == "D"
    assert listed(auth_client, tokens) == [bank.id]  # generated never in the bank list


def test_list_filters(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    subject = seeded_subject(db_session)
    other_topic = make_topic(db_session, subject)
    science = make_topic(db_session, seeded_subject(db_session, slug="science"))
    hs = make_topic(db_session, seeded_subject(db_session, "high_school", "math"))
    passage = Passage(id="made-up-passage", subject_id=subject.id, text="A made-up text.")
    db_session.add(passage)
    db_session.flush()
    plain = make_question(db_session, topic, id="f-plain", stem="Count the 100% red kites")
    with_figure = make_question(
        db_session, other_topic, id="f-figure", figure_id=make_figure(db_session, subject).id
    )
    with_passage = make_question(db_session, topic, id="f-passage", passage_id=passage.id)
    inactive = make_question(db_session, science, id="f-inactive", status="inactive")
    high_school = make_question(db_session, hs, id="f-hs")

    assert listed(auth_client, tokens, level="high_school") == [high_school.id]
    assert listed(auth_client, tokens, subject="science") == [inactive.id]
    assert listed(auth_client, tokens, topic=other_topic.slug) == [with_figure.id]
    assert listed(auth_client, tokens, status="inactive") == [inactive.id]
    assert listed(auth_client, tokens, figure="true") == [with_figure.id]
    assert with_figure.id not in listed(auth_client, tokens, figure="false")
    assert listed(auth_client, tokens, passage="true") == [with_passage.id]
    assert listed(auth_client, tokens, q="RED KITES") == [plain.id]
    assert listed(auth_client, tokens, q="100%") == [plain.id]
    assert listed(auth_client, tokens, q="f-pass") == [with_passage.id]
    assert listed(auth_client, tokens, q="_") == []  # LIKE wildcards are matched literally


def test_pool_filters_by_kind_and_outcome(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    run = make_run(db_session, seeded_subject(db_session))
    new, _ = make_generated(db_session, run, topic)
    variant, _ = make_generated(db_session, run, topic, kind="variant")
    flagged, _ = make_generated(db_session, run, topic, agreed=False)

    assert listed(auth_client, tokens, source="pool", kind="variant") == [variant.id]
    assert listed(auth_client, tokens, source="pool", outcome="replaced") == [flagged.id]
    assert sorted(listed(auth_client, tokens, source="pool", outcome="agreed")) == sorted(
        [new.id, variant.id]
    )


def test_filter_by_explanation_true_and_false(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    explained = make_question(db_session, topic, id="e-has", explanation="Because.")
    missing = make_question(db_session, topic, id="e-missing")

    assert listed(auth_client, tokens, explanation="true") == [explained.id]
    assert listed(auth_client, tokens, explanation="false") == [missing.id]
    assert listed(auth_client, tokens) == [explained.id, missing.id]
    body = get(auth_client, tokens, "/questions", explanation="false").json()
    assert body["total"] == 1


def test_blank_explanation_is_saved_as_none_and_counts_as_missing(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic, explanation="Because.")
    assert listed(auth_client, tokens, explanation="false") == []

    response = auth_client.patch(
        f"/api/admin/questions/{question.id}",
        json=edit_body(topic, explanation="   "),
        headers=tokens.headers(ADMIN_ID),
    )

    assert response.status_code == 200
    assert response.json()["explanation"] is None
    assert listed(auth_client, tokens, explanation="false") == [question.id]
    assert listed(auth_client, tokens, explanation="true") == []


def test_after_starts_after_that_id(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    ids = sorted(make_question(db_session, topic, id=f"after-{n}").id for n in range(4))

    body = get(auth_client, tokens, "/questions", after=ids[1], limit=1).json()

    assert [q["id"] for q in body["items"]] == [ids[2]]
    assert body["total"] == 4  # the total ignores where the page starts
    assert body["nextCursor"] is not None
    # The id does not have to match the filters: it is a plain "id >" comparison.
    assert listed(auth_client, tokens, after="after-") == ids
    assert listed(auth_client, tokens, after=ids[-1]) == []


def test_cursor_and_after_together_is_422(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    make_question(db_session, topic, id="both-1")
    make_question(db_session, topic, id="both-2")
    cursor = get(auth_client, tokens, "/questions", limit=1).json()["nextCursor"]

    response = get(auth_client, tokens, "/questions", cursor=cursor, after="both-1")

    assert response.status_code == 422
    assert response.json()["code"] == "validation"
    assert response.json()["message"] == "Send a cursor or an id to start after, not both."
    long_after = get(auth_client, tokens, "/questions", after="x" * 101)
    assert long_after.status_code == 422


@pytest.mark.parametrize(
    "params",
    [
        {"limit": 0},
        {"limit": 101},
        {"source": "elsewhere"},
        {"status": "gone"},
        {"cursor": "!!!"},
        {"q": "x" * 201},
    ],
)
def test_bad_list_parameters_are_refused(
    auth_client: TestClient, tokens: TokenFactory, params: dict[str, Any]
) -> None:
    response = get(auth_client, tokens, "/questions", **params)

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


# --- detail -------------------------------------------------------------------


def test_detail_has_the_passage_exam_use_and_audit_log(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    subject = seeded_subject(db_session)
    passage = Passage(id="made-up-p2", subject_id=subject.id, title="Kites", text="Made up.")
    db_session.add(passage)
    db_session.flush()
    question = make_question(db_session, topic, passage_id=passage.id)
    for user in (make_user(db_session), make_user(db_session)):
        exam = make_exam(db_session, user)
        add_section(db_session, exam, subject)
        add_item(db_session, exam, question, 0)
    auth_client.patch(
        f"/api/admin/questions/{question.id}",
        json=edit_body(topic),
        headers=tokens.headers(ADMIN_ID),
    )

    body = get(auth_client, tokens, f"/questions/{question.id}").json()

    assert body["passage"] == {"id": passage.id, "title": "Kites", "text": "Made up."}
    assert body["usedInExams"] == 2
    assert body["check"] is None
    assert [entry["action"] for entry in body["auditLog"]] == ["question.edit"]
    assert body["auditLog"][0]["actorId"] == ADMIN_ID


def test_detail_says_the_question_language(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic, language="fil", stem="Alin ang tama?")

    body = get(auth_client, tokens, f"/questions/{question.id}").json()

    assert (body["id"], body["language"]) == (question.id, "fil")


def test_detail_of_a_flagged_question_has_its_check(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    run = make_run(db_session, seeded_subject(db_session))
    flagged, _ = make_generated(db_session, run, topic, agreed=False)

    body = get(auth_client, tokens, f"/questions/{flagged.id}").json()

    assert body["status"] == "flagged"
    assert body["check"]["agreed"] is False
    assert body["check"]["llm1Key"] == "B"
    assert body["check"]["llm2OptionOrder"] == ["B", "A", "D", "C"]
    assert (body["check"]["llm2Choice"], body["check"]["llm2Answer"]) == ("C", "D")


def test_an_unknown_question_is_404(auth_client: TestClient, tokens: TokenFactory) -> None:
    response = get(auth_client, tokens, "/questions/no-such-question")

    assert response.status_code == 404
    assert response.json()["code"] == "not_found"


# --- edit ---------------------------------------------------------------------


def test_an_edit_saves_the_content_and_logs_it(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic)
    new_topic = make_topic(db_session, seeded_subject(db_session))

    response = auth_client.patch(
        f"/api/admin/questions/{question.id}",
        json=edit_body(new_topic, stem="  What is two plus two?  ", explanation="  "),
        headers=tokens.headers(ADMIN_ID),
    )

    assert response.status_code == 200
    body = response.json()
    assert body["topic"] == new_topic.slug
    assert body["stem"] == "What is two plus two?"
    assert [o["label"] for o in body["options"]] == ["A", "B", "C"]
    assert body["explanation"] is None  # blank means "No explanation yet"
    assert body["keySource"] == "printed"  # the key stayed B
    assert body["editedAt"] is not None
    (entry,) = audit_rows(db_session, question.id)
    assert (entry.action, entry.actor_id, entry.target_type) == (
        "question.edit",
        ADMIN_ID,
        "question",
    )
    assert entry.before is not None
    assert entry.after is not None
    assert entry.before["stem"] == "What is one plus one?"
    assert entry.after["topic"] == new_topic.slug


def test_changing_the_key_marks_it_fixed(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic)

    body = auth_client.patch(
        f"/api/admin/questions/{question.id}",
        json=edit_body(topic, key="C"),
        headers=tokens.headers(ADMIN_ID),
    ).json()

    assert (body["key"], body["keySource"]) == ("C", "fixed")


def test_an_unchanged_edit_is_a_no_op(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic, explanation="Because.")
    same = {
        "topic": topic.slug,
        "stem": question.stem,
        "options": question.options,
        "key": question.key,
        "explanation": "Because.",
    }

    response = auth_client.patch(
        f"/api/admin/questions/{question.id}", json=same, headers=tokens.headers(ADMIN_ID)
    )

    assert response.status_code == 200
    assert response.json()["editedAt"] is None
    assert audit_rows(db_session, question.id) == []


@pytest.mark.parametrize(
    "overrides",
    [
        {"key": "E"},  # not among the labels
        {"options": [{"label": "A", "text": "1"}]},  # one option
        {"options": [{"label": "A", "text": "1"}, {"label": "A", "text": "2"}], "key": "A"},
        {"options": [{"label": "A", "text": "1"}, {"label": "F", "text": "2"}], "key": "A"},
        {"options": [{"label": "A", "text": " "}, {"label": "B", "text": "2"}], "key": "A"},
        {"stem": "   "},
    ],
)
def test_bad_edits_are_refused(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    topic: Topic,
    overrides: dict[str, Any],
) -> None:
    question = make_question(db_session, topic)

    response = auth_client.patch(
        f"/api/admin/questions/{question.id}",
        json=edit_body(topic, **overrides),
        headers=tokens.headers(ADMIN_ID),
    )

    assert response.status_code == 422
    assert response.json()["code"] == "validation"
    assert db_session.get(Question, question.id).edited_at is None


def test_a_topic_from_another_subject_is_refused(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic)
    science = make_topic(db_session, seeded_subject(db_session, slug="science"))
    retired = make_topic(db_session, seeded_subject(db_session), is_active=False)

    for slug in (science.slug, retired.slug, "no-such-topic"):
        response = auth_client.patch(
            f"/api/admin/questions/{question.id}",
            json={**edit_body(topic), "topic": slug},
            headers=tokens.headers(ADMIN_ID),
        )
        assert response.status_code == 422
        assert response.json()["details"]["errors"][0]["loc"] == ["body", "topic"]


def test_editing_an_unknown_question_is_404(
    auth_client: TestClient, tokens: TokenFactory, topic: Topic
) -> None:
    response = auth_client.patch(
        "/api/admin/questions/nope", json=edit_body(topic), headers=tokens.headers(ADMIN_ID)
    )

    assert response.status_code == 404


@pytest.mark.parametrize(
    "overrides",
    [
        {"stem": "Two\u0000plus two?"},
        {"options": [{"label": "A", "text": "3\u0000"}, {"label": "B", "text": "4"}]},
    ],
)
def test_an_edit_with_a_nul_character_is_refused(
    auth_client: TestClient,
    tokens: TokenFactory,
    db_session: Session,
    topic: Topic,
    overrides: dict[str, Any],
) -> None:
    question = make_question(db_session, topic)
    body = edit_body(topic, key="A", **overrides)

    response = auth_client.patch(
        f"/api/admin/questions/{question.id}", json=body, headers=tokens.headers(ADMIN_ID)
    )

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


@pytest.mark.parametrize(
    "path",
    ["/questions?cursor=AA", "/questions?q=a%00b", "/questions/a%00b", "/runs/a%00b"],
)
def test_a_nul_character_in_the_url_is_refused(
    auth_client: TestClient, tokens: TokenFactory, path: str
) -> None:
    response = auth_client.get(f"/api/admin{path}", headers=tokens.headers(ADMIN_ID))

    assert response.status_code == 422
    assert response.json()["code"] == "validation"


# --- remove and restore -------------------------------------------------------


def remove(client: TestClient, tokens: TokenFactory, question_id: str, **body: Any):
    return client.request(
        "DELETE",
        f"/api/admin/questions/{question_id}",
        json=body or None,
        headers=tokens.headers(ADMIN_ID),
    )


def restore(client: TestClient, tokens: TokenFactory, question_id: str):
    return client.post(
        f"/api/admin/questions/{question_id}/restore", headers=tokens.headers(ADMIN_ID)
    )


def test_remove_is_a_soft_delete_with_a_reason(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic)

    response = remove(auth_client, tokens, question.id, reason="Reported in RQ3")

    assert response.status_code == 204
    db_session.refresh(question)
    assert question.status == "removed"
    assert question.removed_at is not None
    (entry,) = audit_rows(db_session, question.id)
    assert entry.action == "question.remove"
    assert entry.before == {"status": "active"}
    assert entry.after == {"status": "removed", "reason": "Reported in RQ3"}
    assert listed(auth_client, tokens, status="removed") == [question.id]


def test_removing_twice_changes_nothing(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic)

    assert remove(auth_client, tokens, question.id).status_code == 204
    assert remove(auth_client, tokens, question.id).status_code == 204

    assert len(audit_rows(db_session, question.id)) == 1


def test_restore_brings_back_the_old_status(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    run = make_run(db_session, seeded_subject(db_session))
    flagged, _ = make_generated(db_session, run, topic, agreed=False)
    active = make_question(db_session, topic)
    remove(auth_client, tokens, flagged.id)
    remove(auth_client, tokens, active.id)

    back_flagged = restore(auth_client, tokens, flagged.id)
    back_active = restore(auth_client, tokens, active.id)

    assert back_flagged.status_code == 200
    assert back_flagged.json()["status"] == "flagged"  # never served, even after a restore
    assert back_active.json()["status"] == "active"
    db_session.refresh(active)
    assert active.removed_at is None
    actions = [entry.action for entry in audit_rows(db_session, active.id)]
    assert actions == ["question.remove", "question.restore"]


def test_restore_without_a_log_entry_falls_back_by_origin(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    removed = make_question(
        db_session, topic, status="removed", removed_at=utc_now(), inactive_reason="bad"
    )

    assert restore(auth_client, tokens, removed.id).json()["status"] == "inactive"


def test_restoring_a_question_that_is_not_removed_is_409(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic)

    response = restore(auth_client, tokens, question.id)

    assert response.status_code == 409
    assert response.json()["code"] == "not_removed"


def test_remove_and_restore_of_an_unknown_question_are_404(
    auth_client: TestClient, tokens: TokenFactory
) -> None:
    assert remove(auth_client, tokens, "nope").status_code == 404
    assert restore(auth_client, tokens, "nope").status_code == 404


def test_a_key_fix_regrades_past_answers_everywhere_the_student_looks(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session
) -> None:
    built = paper_exam(db_session, make_user(db_session, clerk_id=STUDENT_ID))
    first, second, third, fourth, fifth = built.ids
    student = tokens.headers(STUDENT_ID)
    answers = {first: "B", second: "E", third: "B", fourth: "A", fifth: None}
    submitted = auth_client.post(
        f"/api/exams/{built.exam.id}/submit",
        json={"answers": answers, "reason": "submit"},
        headers=student,
    )
    assert submitted.status_code == 200, submitted.json()
    before = auth_client.get("/api/dashboard?level=college", headers=student).json()
    assert [point["percent"] for point in before["fullTrend"]] == [60]
    fixed = built.questions[3]  # answered A, graded wrong against B

    response = auth_client.patch(
        f"/api/admin/questions/{fixed.id}",
        json={
            "topic": "biology",
            "stem": fixed.stem,
            "options": fixed.options,
            "key": "A",
            "explanation": fixed.explanation,
        },
        headers=tokens.headers(ADMIN_ID),
    )

    assert response.status_code == 200, response.json()
    assert (response.json()["key"], response.json()["keySource"]) == ("A", "fixed")
    edit, regrade = audit_rows(db_session, fixed.id)
    assert (edit.action, regrade.action, regrade.actor_id) == (
        "question.edit",
        "question.regrade",
        ADMIN_ID,
    )
    assert (regrade.before, regrade.after) == (
        {"key": "B"},
        {"key": "A", "answers": 1, "exams": 1, "scoreChanges": 1},
    )
    # The re-grade writes with Core; the shared test session still holds the old exam row.
    db_session.expire_all()
    record = auth_client.get(f"/api/exams/{built.exam.id}", headers=student).json()
    assert record["regraded"] is True
    assert [(s["slug"], s["correct"], s["total"]) for s in record["subjects"]] == [
        ("math", 2, 2),
        ("science", 2, 3),
    ]
    assert [(t["topic"], t["correct"]) for t in record["topics"]] == [
        ("algebra", 2),
        ("biology", 2),
    ]
    reviewed = auth_client.get(f"/api/exams/{built.exam.id}/review", headers=student).json()
    item = reviewed["sections"][1]["items"][1]
    assert (item["question"]["key"], item["originalKey"], item["correct"]) == ("A", "B", True)
    assert item["editedAfter"] is False
    dashboard = auth_client.get("/api/dashboard?level=college", headers=student).json()
    assert [point["percent"] for point in dashboard["fullTrend"]] == [80]
    progress = auth_client.get("/api/progress?level=college", headers=student).json()
    trends = {s["slug"]: [p["percent"] for p in s["trend"]] for s in progress["subjects"]}
    assert trends["science"] == [67]
    assert {(t["topic"], t["correct"], t["total"]) for t in progress["topics"]} >= {
        ("biology", 2, 3)
    }


def test_a_key_fix_nobody_answered_logs_no_regrade(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic)

    response = auth_client.patch(
        f"/api/admin/questions/{question.id}",
        json=edit_body(topic, stem=question.stem, key="C"),
        headers=tokens.headers(ADMIN_ID),
    )

    assert response.status_code == 200
    assert [entry.action for entry in audit_rows(db_session, question.id)] == ["question.edit"]


def answer(
    db_session: Session,
    question: Question,
    chosen: str | None,
    user: User | None = None,
    **fields: Any,
) -> None:
    """One done exam (unless ``fields`` say otherwise) in which ``user`` picked ``chosen``."""
    answered_exam(
        db_session, user or make_user(db_session), utc_now(), [(question, chosen)], **fields
    )


def answer_stats(client: TestClient, tokens: TokenFactory, question: Question) -> dict[str, Any]:
    response = get(client, tokens, f"/questions/{question.id}")
    assert response.status_code == 200, response.json()
    return response.json()["answerStats"]


def test_answer_stats_count_each_option_and_blanks(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic)  # options A-D, key B
    student = make_user(db_session)
    for chosen in ("A", "B", "B", "C", None, None):
        answer(db_session, question, chosen, student)
    # A pick of an option an edit has since removed still counts, under its own label.
    answer(db_session, question, "E")

    stats = answer_stats(auth_client, tokens, question)

    assert stats == {
        "total": 7,
        "blank": 2,
        "right": 2,
        "percentRight": 29,
        "options": [
            {"label": "A", "count": 1},
            {"label": "B", "count": 2},
            {"label": "C", "count": 1},
            {"label": "D", "count": 0},
            {"label": "E", "count": 1},
        ],
        "regraded": 0,
    }


def test_answer_stats_use_the_current_key_and_count_old_keys(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic)  # key B
    for chosen in ("A", "B", "C"):
        answer(db_session, question, chosen)
    fixed = auth_client.patch(
        f"/api/admin/questions/{question.id}",
        json=edit_body(topic, stem=question.stem, options=question.options, key="A"),
        headers=tokens.headers(ADMIN_ID),
    )
    assert fixed.status_code == 200, fixed.json()
    db_session.expire_all()
    # Graded with the new key from the start, so not re-graded.
    answer(db_session, question, "A")

    stats = answer_stats(auth_client, tokens, question)

    assert (stats["total"], stats["right"], stats["percentRight"]) == (4, 2, 50)
    assert stats["regraded"] == 3
    assert [option["count"] for option in stats["options"]] == [2, 1, 1, 0]


def test_answer_stats_leave_out_admins(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic)
    answer(db_session, question, "A", make_user(db_session, clerk_id=ADMIN_ID))
    answer(db_session, question, "B", make_user(db_session, clerk_id=STUDENT_ID))
    # Test accounts are real takers, so they count.
    answer(db_session, question, "C", make_user(db_session, is_test_account=True))

    stats = answer_stats(auth_client, tokens, question)

    assert (stats["total"], stats["right"], stats["percentRight"]) == (2, 1, 50)
    assert [option["count"] for option in stats["options"]] == [0, 1, 1, 0]


def test_answer_stats_for_an_unused_question_are_zero(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(
        db_session,
        topic,
        options=[
            {"label": "A", "text": "1"},
            {"label": "B", "text": "2"},
        ],
    )
    # In an exam, but never answered (still in progress).
    exam = make_exam(db_session, make_user(db_session))
    add_section(db_session, exam, seeded_subject(db_session))
    add_item(db_session, exam, question, 0)

    stats = answer_stats(auth_client, tokens, question)

    assert stats == {
        "total": 0,
        "blank": 0,
        "right": 0,
        "percentRight": None,
        "options": [{"label": "A", "count": 0}, {"label": "B", "count": 0}],
        "regraded": 0,
    }


def test_answer_stats_ignore_in_progress_practice_rows(
    auth_client: TestClient, tokens: TokenFactory, db_session: Session, topic: Topic
) -> None:
    question = make_question(db_session, topic)
    practice: dict[str, Any] = {
        "type": "subject",
        "subject_id": topic.subject_id,
        "mode": "practice",
        "source": "fresh",
        "timed": False,
    }
    # A submitted practice counts like a mock.
    answer(db_session, question, "B", **practice)
    answer(db_session, question, "A")
    # Rows Check wrote in a practice still in progress, or later discarded, do not count.
    answer(db_session, question, "C", status="in_progress", **practice)
    answer(db_session, question, "D", status="abandoned", abandoned_at=utc_now(), **practice)

    stats = answer_stats(auth_client, tokens, question)

    assert (stats["total"], stats["right"], stats["percentRight"]) == (2, 1, 50)
    assert [option["count"] for option in stats["options"]] == [1, 1, 0, 0]
