"""Pipeline records: only disagreements get a human label, one item per question."""

from datetime import UTC, datetime
from typing import Any

import pytest
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from oplan_api.models import GenerationItem, GenerationRun, Passage, Question, Topic
from tests.factories import make_question, make_topic, next_id, seeded_subject

NOW = datetime(2026, 12, 5, 9, 0, tzinfo=UTC)


def make_run(session: Session, topic: Topic) -> GenerationRun:
    subject_level = seeded_subject(session).level_id
    run = GenerationRun(
        id=next_id("test-run"),
        level_id=subject_level,
        started_at=NOW,
        status="running",
        llm1_provider="made-up",
        llm1_model="model-1",
        llm2_provider="made-up",
        llm2_model="model-2",
        prompt_version="v0",
    )
    session.add(run)
    session.flush()
    return run


def make_item(
    session: Session, run: GenerationRun, question: Question, **fields: Any
) -> GenerationItem:
    values: dict[str, Any] = {
        "kind": "new",
        "llm1_key": "B",
        "llm2_option_order": ["C", "A", "D", "B"],
        "llm2_choice": "D",
        "llm2_answer": "B",
        "agreed": True,
    }
    values.update(fields)
    item = GenerationItem(
        run_id=run.id,
        question_id=question.id,
        subject_id=question.subject_id,
        topic_id=question.topic_id,
        **values,
    )
    session.add(item)
    session.flush()
    return item


@pytest.fixture
def topic(db_session: Session) -> Topic:
    return make_topic(db_session, seeded_subject(db_session))


def test_an_agreement_cannot_carry_a_human_label(db_session: Session, topic: Topic) -> None:
    run = make_run(db_session, topic)
    question = make_question(db_session, topic, origin="generated")

    with pytest.raises(IntegrityError, match="generation_items_human_label_disagreed_check"):
        make_item(db_session, run, question, agreed=True, human_label="false_alarm")


def test_a_disagreement_can_be_labelled(db_session: Session, topic: Topic) -> None:
    run = make_run(db_session, topic)
    question = make_question(db_session, topic, origin="generated", status="flagged")

    item = make_item(db_session, run, question, agreed=False, human_label="question_faulty")

    assert item.id is not None


def test_a_human_label_must_be_known(db_session: Session, topic: Topic) -> None:
    run = make_run(db_session, topic)
    question = make_question(db_session, topic, origin="generated")

    with pytest.raises(IntegrityError, match="generation_items_human_label_check"):
        make_item(db_session, run, question, agreed=False, human_label="looks_odd")


def test_a_generated_question_has_one_item(db_session: Session, topic: Topic) -> None:
    run = make_run(db_session, topic)
    question = make_question(db_session, topic, origin="generated")
    make_item(db_session, run, question)

    with pytest.raises(IntegrityError, match="generation_items_question_id_key"):
        make_item(db_session, run, question, attempt=2)


def test_passages_default_to_the_bank_and_can_name_their_run(
    db_session: Session, topic: Topic
) -> None:
    run = make_run(db_session, topic)
    bank = Passage(id=next_id("test-p"), subject_id=topic.subject_id, text="A made-up passage.")
    generated = Passage(
        id=next_id("test-p"),
        subject_id=topic.subject_id,
        text="Another made-up passage.",
        origin="generated",
        run_id=run.id,
    )
    db_session.add_all([bank, generated])
    db_session.flush()
    db_session.refresh(bank)

    assert bank.origin == "bank"
    assert bank.run_id is None
