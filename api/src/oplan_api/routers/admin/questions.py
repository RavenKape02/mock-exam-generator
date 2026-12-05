"""The admin question bank and ready pool: list, detail, edit, remove and restore."""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Depends, Query

from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.schemas.admin.questions import (
    AdminQuestionDetail,
    AdminQuestionPage,
    Outcome,
    QuestionKind,
    QuestionSource,
    QuestionStatus,
)
from oplan_api.schemas.exams import ExamLevel, SubjectSlug
from oplan_api.services.admin.question_detail import load_question_detail
from oplan_api.services.admin.question_list import (
    CursorError,
    QuestionFilter,
    decode_cursor,
    list_questions,
)

router = APIRouter()


def question_filter(
    source: QuestionSource = "bank",
    level: ExamLevel | None = None,
    subject: SubjectSlug | None = None,
    topic: Annotated[str | None, Query(max_length=100)] = None,
    kind: QuestionKind | None = None,
    outcome: Outcome | None = None,
    status: QuestionStatus | None = None,
    figure: bool | None = None,
    passage: bool | None = None,
    q: Annotated[str | None, Query(max_length=200)] = None,
) -> QuestionFilter:
    """The list's query parameters. ``kind`` and ``outcome`` only match pool rows."""
    return QuestionFilter(
        source=source,
        level=level,
        subject=subject,
        topic=topic,
        kind=kind,
        outcome=outcome,
        status=status,
        figure=figure,
        passage=passage,
        q=q,
    )


@router.get("/questions")
def read_questions(
    db: DbSession,
    settings: AppSettings,
    filters: Annotated[QuestionFilter, Depends(question_filter)],
    cursor: Annotated[str | None, Query(max_length=400)] = None,
    limit: Annotated[int, Query(ge=1, le=100)] = 50,
) -> AdminQuestionPage:
    """Bank or pool questions matching the filters, ordered by id, one page at a time."""
    try:
        after = decode_cursor(cursor) if cursor is not None else None
    except CursorError:
        raise AppError(422, "validation", "That page link is not valid.") from None
    return list_questions(db, filters, limit, settings.figures_base_url, after)


def question_not_found() -> AppError:
    return AppError(404, "not_found", "We could not find that question.")


@router.get("/questions/{question_id}")
def read_question(question_id: str, db: DbSession, settings: AppSettings) -> AdminQuestionDetail:
    """One question with its passage, exam use and batch check (flagged and removed included)."""
    detail = load_question_detail(db, question_id, settings.figures_base_url)
    if detail is None:
        raise question_not_found()
    return detail
