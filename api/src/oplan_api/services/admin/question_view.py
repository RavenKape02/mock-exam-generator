"""Loading questions as ``AdminQuestion``s, with their LLM check, in one query."""

from __future__ import annotations

from collections.abc import Sequence
from typing import Any

from sqlalchemy import Row, Select, select
from sqlalchemy.orm import Session

from oplan_api.models import (
    Fallback,
    Figure,
    GenerationItem,
    Level,
    Question,
    Subject,
    Topic,
)
from oplan_api.schemas.admin.questions import AdminQuestion
from oplan_api.services.figures import figure_ref

# Question, level, subject and topic slugs, figure, generation item, fallback bank question id.
# The last three come from outer joins and are None when missing.
AdminColumns = tuple[Question, str, str, str, Figure, GenerationItem, str]
AdminRow = Row[*AdminColumns]


def admin_question_select() -> Select[*AdminColumns]:
    """Questions with their level, subject and topic slugs, figure, generation item and fallback.

    Every join is one-to-one (``generation_items.question_id`` and
    ``fallbacks.flagged_item_id`` are unique), so a question is never repeated.
    """
    return (
        select(
            Question,
            Level.slug,
            Subject.slug,
            Topic.slug,
            Figure,
            GenerationItem,
            Fallback.bank_question_id,
        )
        .join(Subject, Subject.id == Question.subject_id)
        .join(Level, Level.id == Subject.level_id)
        .join(Topic, Topic.id == Question.topic_id)
        .outerjoin(Figure, Figure.id == Question.figure_id)
        .outerjoin(GenerationItem, GenerationItem.question_id == Question.id)
        .outerjoin(Fallback, Fallback.flagged_item_id == GenerationItem.id)
    )


def to_admin_question(row: AdminRow, figures_base_url: str) -> AdminQuestion:
    """Build an ``AdminQuestion`` from one ``admin_question_select`` row.

    The figure is shown even before it is uploaded (students never get such a
    question), so a missing upload shows up as a broken image in the admin.
    """
    question, level, subject, topic, figure, item, replaced_by = row
    pool: dict[str, Any] = {}
    if item is not None:
        pool = {
            "kind": item.kind,
            "llm2_answer": item.llm2_answer,
            "outcome": "agreed" if item.agreed else "replaced",
            "run_id": item.run_id,
            "item_id": item.id,
            "human_label": item.human_label,
            "human_answer": item.human_answer,
            "human_note": item.human_note,
            "replaced_by": replaced_by,
        }
    return AdminQuestion(
        id=question.id,
        source="pool" if question.origin == "generated" else "bank",
        level=level,
        subject=subject,
        topic=topic,
        stem=question.stem,
        figure=figure_ref(figure, figures_base_url, question.figure_alt),
        passage_id=question.passage_id,
        depends_on=question.depends_on,
        options=question.options,
        key=question.key,
        explanation=question.explanation,
        language=question.language,
        status=question.status,
        key_source=question.key_source,
        flags=question.flags,
        edited_at=question.edited_at,
        **pool,
    )


def load_admin_questions(
    session: Session, ids: Sequence[str], figures_base_url: str
) -> list[AdminQuestion]:
    """The questions with these ids, ordered by id; unknown ids are skipped."""
    if not ids:
        return []
    rows = session.execute(
        admin_question_select().where(Question.id.in_(ids)).order_by(Question.id)
    )
    return [to_admin_question(row, figures_base_url) for row in rows]
