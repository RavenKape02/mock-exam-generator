"""Taking an exam: the paper, saving progress and abandoning.

Every route answers 404 for an exam that is missing or belongs to someone
else, so exam ids cannot be probed. Progress saves and abandons lock the exam
row, so they cannot interleave with each other or with a submit.
"""

from __future__ import annotations

from fastapi import APIRouter, Response
from sqlalchemy.orm import Session

from oplan_api.auth.deps import CurrentUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.models import Exam
from oplan_api.rate_limit import WriteRateLimit
from oplan_api.schemas.paper import Paper, ProgressSave
from oplan_api.services.exam_access import ExamNotFoundError, owned_exam
from oplan_api.services.exam_state import (
    ExamAbandonedError,
    ExamDoneError,
    abandon_exam,
    require_in_progress,
)
from oplan_api.services.paper import load_paper
from oplan_api.services.progress import ProgressError, ProgressStaleError, save_progress

router = APIRouter(tags=["exams"])


def exam_done() -> AppError:
    return AppError(409, "exam_done", "This exam was already submitted.")


def exam_abandoned() -> AppError:
    return AppError(409, "exam_abandoned", "This exam was discarded.")


def progress_stale() -> AppError:
    return AppError(
        409,
        "progress_stale",
        "This exam was continued in another tab or on another device.",
    )


def exam_or_404(db: Session, user_id: str, exam_id: str, *, lock: bool = False) -> Exam:
    try:
        return owned_exam(db, user_id, exam_id, lock=lock)
    except ExamNotFoundError:
        raise AppError(404, "not_found", "We could not find that exam.") from None


def in_progress_or_409(exam: Exam) -> None:
    try:
        require_in_progress(exam)
    except ExamDoneError:
        raise exam_done() from None
    except ExamAbandonedError:
        raise exam_abandoned() from None


@router.get("/exams/{exam_id}/paper")
def read_paper(exam_id: str, user: CurrentUser, db: DbSession, settings: AppSettings) -> Paper:
    """The exam to answer: sections, numbered questions, passages and saved progress.

    It never contains a key or an explanation (``PaperQuestion`` has no such field).
    """
    exam = exam_or_404(db, user.clerk_id, exam_id)
    in_progress_or_409(exam)
    return load_paper(db, exam, settings)


@router.put("/exams/{exam_id}/progress", status_code=204, dependencies=[WriteRateLimit])
def put_progress(
    exam_id: str, progress: ProgressSave, user: CurrentUser, db: DbSession
) -> Response:
    """Save answers, flags, the current question and the timer. Nothing is graded.

    An older save from the same tab that arrives late is skipped (still 204);
    a save from a tab that fell behind another tab's save is 409 ``progress_stale``.
    """
    exam = exam_or_404(db, user.clerk_id, exam_id, lock=True)
    in_progress_or_409(exam)
    try:
        save_progress(db, exam, progress)
    except ProgressError as exc:
        db.rollback()
        raise AppError(422, "validation", str(exc)) from None
    except ProgressStaleError:
        db.rollback()
        raise progress_stale() from None
    db.commit()
    return Response(status_code=204)


@router.delete("/exams/{exam_id}", status_code=204, dependencies=[WriteRateLimit])
def delete_exam(exam_id: str, user: CurrentUser, db: DbSession) -> Response:
    """Abandon an in-progress exam. Repeating it is harmless; a submitted exam is 409.

    The questions it charged to today's limit stay charged.
    """
    exam = exam_or_404(db, user.clerk_id, exam_id, lock=True)
    try:
        abandon_exam(exam)
    except ExamDoneError:
        raise exam_done() from None
    db.commit()
    return Response(status_code=204)
