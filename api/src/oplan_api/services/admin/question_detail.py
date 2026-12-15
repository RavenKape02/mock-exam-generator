"""One question for the admin detail page: passage, exam use and the batch check."""

from __future__ import annotations

from collections.abc import Sequence

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.models import ExamItem, GenerationItem, Passage, Question
from oplan_api.schemas.admin.questions import AdminQuestionDetail, LlmCheck
from oplan_api.schemas.paper import PassageOut
from oplan_api.services.admin.audit import audit_entries
from oplan_api.services.admin.item_analysis import answer_stats
from oplan_api.services.admin.question_view import admin_question_select, to_admin_question


def llm_check(item: GenerationItem | None) -> LlmCheck | None:
    if item is None:
        return None
    return LlmCheck(
        llm1_key=item.llm1_key,
        llm2_option_order=item.llm2_option_order,
        llm2_choice=item.llm2_choice,
        llm2_answer=item.llm2_answer,
        agreed=item.agreed,
        attempt=item.attempt,
        variant_of=item.variant_of,
        labelled_at=item.labelled_at,
    )


def used_in_exams(session: Session, question_id: str) -> int:
    """Exams of any status that hold the question (an exam holds a question at most once)."""
    return (
        session.scalar(
            select(func.count()).select_from(ExamItem).where(ExamItem.question_id == question_id)
        )
        or 0
    )


def load_question_detail(
    session: Session, question_id: str, figures_base_url: str, admin_ids: Sequence[str]
) -> AdminQuestionDetail | None:
    """The question, whatever its status (flagged and removed included), or None.

    ``admin_ids`` are left out of the answer statistics.
    """
    row = session.execute(admin_question_select().where(Question.id == question_id)).one_or_none()
    if row is None:
        return None
    question: Question = row[0]
    item: GenerationItem | None = row[5]
    passage = session.get(Passage, question.passage_id) if question.passage_id else None
    return AdminQuestionDetail(
        **dict(to_admin_question(row, figures_base_url)),
        passage=PassageOut.model_validate(passage) if passage is not None else None,
        used_in_exams=used_in_exams(session, question_id),
        check=llm_check(item),
        audit_log=audit_entries(session, "question", question_id),
        answer_stats=answer_stats(session, question, admin_ids),
    )
