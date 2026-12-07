"""Made-up batch pipeline records (runs, generated items, fallbacks) for the admin tests."""

from __future__ import annotations

from typing import Any

from sqlalchemy.orm import Session

from oplan_api.models import (
    Fallback,
    GenerationItem,
    GenerationRun,
    Question,
    RunBankItem,
    Subject,
    Topic,
)
from oplan_api.services.timeutil import utc_now
from tests.factories import make_question, next_id

ADMIN_ID = "user_admin1"
STUDENT_ID = "user_student1"


def make_run(session: Session, subject: Subject, **fields: Any) -> GenerationRun:
    """A finished run of ``subject``'s level that counts for the experiment."""
    values: dict[str, Any] = {
        "id": next_id("run"),
        "level_id": subject.level_id,
        "started_at": utc_now(),
        "status": "done",
        "llm1_provider": "made-up",
        "llm1_model": "writer-1",
        "llm2_provider": "made-up",
        "llm2_model": "checker-1",
        "prompt_version": "v1",
    }
    values.update(fields)
    run = GenerationRun(**values)
    session.add(run)
    session.flush()
    return run


def make_generated(
    session: Session,
    run: GenerationRun,
    topic: Topic,
    *,
    agreed: bool = True,
    kind: str = "new",
    **question_fields: Any,
) -> tuple[Question, GenerationItem]:
    """A generated question and its item. A disagreement is flagged, as the pipeline does."""
    question_fields.setdefault("status", "active" if agreed else "flagged")
    question = make_question(
        session, topic, id=next_id("gen-q"), origin="generated", **question_fields
    )
    item = GenerationItem(
        run_id=run.id,
        question_id=question.id,
        subject_id=topic.subject_id,
        topic_id=topic.id,
        kind=kind,
        llm1_key=question.key,
        llm2_option_order=["B", "A", "D", "C"],
        llm2_choice="A" if agreed else "C",
        llm2_answer=question.key if agreed else "D",
        agreed=agreed,
    )
    session.add(item)
    session.flush()
    return question, item


def make_fallback(
    session: Session, run: GenerationRun, item: GenerationItem, bank_question: Question
) -> Fallback:
    fallback = Fallback(run_id=run.id, flagged_item_id=item.id, bank_question_id=bank_question.id)
    session.add(fallback)
    session.flush()
    return fallback


def make_bank_fill(session: Session, run: GenerationRun, question: Question) -> RunBankItem:
    fill = RunBankItem(run_id=run.id, question_id=question.id, reason="figure")
    session.add(fill)
    session.flush()
    return fill
