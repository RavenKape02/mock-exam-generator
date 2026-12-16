"""Taking an exam: the paper, saving progress, checking a practice answer and abandoning.

Every route answers 404 for an exam that is missing or belongs to someone
else, so exam ids cannot be probed. Progress saves, checks and abandons lock
the exam row, so they cannot interleave with each other or with a submit.
"""

from __future__ import annotations

from typing import Annotated

from fastapi import APIRouter, Path, Response
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from oplan_api.auth.deps import CurrentUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.models import Answer, Exam, ExamItem
from oplan_api.rate_limit import WriteRateLimit
from oplan_api.schemas.check import CheckIn, CheckResult
from oplan_api.schemas.paper import Paper, ProgressSave
from oplan_api.services.check import (
    ItemNotFoundError,
    NotAnOptionError,
    NotPracticeError,
    check_item,
)
from oplan_api.services.exam_access import ExamNotFoundError, owned_exam
from oplan_api.services.exam_state import (
    ExamAbandonedError,
    ExamDoneError,
    abandon_exam,
    require_in_progress,
)
from oplan_api.services.paper import load_paper, saved_progress
from oplan_api.services.progress import ProgressError, ProgressStaleError, save_progress
from oplan_api.services.seen import mark_seen
from oplan_api.services.timeutil import utc_now

router = APIRouter(tags=["exams"])

# exam_items.position is a SMALLINT.
MAX_POSITION = 32_767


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


def item_not_found() -> AppError:
    return AppError(404, "not_found", "We could not find that question in this exam.")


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


@router.post(
    "/exams/{exam_id}/items/{index}/check",
    dependencies=[WriteRateLimit],
    responses={
        404: {"description": "Not your exam, or no item at that position"},
        409: {"description": "exam_done, exam_abandoned, or not_practice for a mock"},
        422: {"description": "The label is not one of the question's options"},
    },
)
def check_answer(
    exam_id: str,
    index: Annotated[int, Path(ge=0, le=MAX_POSITION)],
    body: CheckIn,
    user: CurrentUser,
    db: DbSession,
) -> CheckResult:
    """Lock practice answer ``index`` (0-based) and say whether it is right, and why.

    The answer is graded now and kept for the submit; its question counts as
    seen. Checking it again returns the first result, whatever label is sent.
    A mock is 409 ``not_practice`` before anything about its questions is read.
    """
    exam = exam_or_404(db, user.clerk_id, exam_id, lock=True)
    in_progress_or_409(exam)
    try:
        result = check_item(db, exam, index, body.chosen, utc_now())
    except NotPracticeError:
        raise AppError(409, "not_practice", "Answers show after you submit a mock exam.") from None
    except ItemNotFoundError:
        raise item_not_found() from None
    except NotAnOptionError:
        db.rollback()
        raise AppError(422, "validation", "That is not one of this question's options.") from None
    db.commit()
    return result


def seen_at_discard(db: Session, exam: Exam) -> list[str]:
    """The questions a discarded exam marks seen: answered, flagged or open at ``current``.

    Read from the saved progress; an exam never saved opens at question 0, so
    that one counts. Ids that are not in the exam are ignored, and so are
    questions the exam already has an answer row for: a practice Check marked
    those seen already (R13).
    """
    progress = saved_progress(exam)
    ids = {qid for qid, chosen in progress.answers.items() if chosen is not None}
    ids.update(progress.flags)
    checked = select(Answer.question_id).where(
        Answer.exam_id == exam.id, Answer.question_id == ExamItem.question_id
    )
    return list(
        db.scalars(
            select(ExamItem.question_id)
            .where(
                ExamItem.exam_id == exam.id,
                or_(ExamItem.question_id.in_(ids), ExamItem.position == progress.current),
                ~checked.exists(),
            )
            .order_by(ExamItem.position)
        )
    )


@router.delete("/exams/{exam_id}", status_code=204, dependencies=[WriteRateLimit])
def delete_exam(exam_id: str, user: CurrentUser, db: DbSession) -> Response:
    """Abandon an in-progress exam. Repeating it is harmless; a submitted exam is 409.

    The questions it charged to today's limit stay charged. The questions the
    student saw (answered, flagged or open) count as seen, so they do not come
    back as new; the rest of the paper stays unseen. A repeat marks nothing.
    """
    exam = exam_or_404(db, user.clerk_id, exam_id, lock=True)
    try:
        abandoned = abandon_exam(exam)
    except ExamDoneError:
        raise exam_done() from None
    if abandoned:
        mark_seen(db, user.clerk_id, seen_at_discard(db, exam), utc_now())
    db.commit()
    return Response(status_code=204)
