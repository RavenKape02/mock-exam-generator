"""Grading and results: submitting an exam, reading its result and reviewing it.

Every route answers 404 for an exam that is missing or belongs to someone
else (``exam_or_404``), so exam ids cannot be probed.
"""

from __future__ import annotations

from fastapi import APIRouter

from oplan_api.auth.deps import CurrentUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.rate_limit import WriteRateLimit
from oplan_api.routers.taking import exam_abandoned, exam_or_404, progress_stale
from oplan_api.schemas.exam_record import ExamRecord
from oplan_api.schemas.results import ExamDetail
from oplan_api.schemas.review import Review
from oplan_api.schemas.submit import SubmitExam
from oplan_api.services.exam_state import ExamAbandonedError
from oplan_api.services.learn.review_list import add_exam_mistakes
from oplan_api.services.progress import ProgressStaleError, check_writer
from oplan_api.services.records import exam_record
from oplan_api.services.review import load_review
from oplan_api.services.scoring import previous_score
from oplan_api.services.submit import submit_exam
from oplan_api.services.user_lock import lock_user

router = APIRouter(tags=["exams"])


@router.post("/exams/{exam_id}/submit", dependencies=[WriteRateLimit])
def submit(
    exam_id: str, submission: SubmitExam, user: CurrentUser, db: DbSession, settings: AppSettings
) -> ExamRecord:
    """Grade the exam and return its record. Repeating a submit returns the same record.

    The exam row is locked, so a submit cannot interleave with a progress save,
    an abandon or another submit. A repeat (say, a retry after a dropped
    connection) changes nothing, even if its answers differ. A submit from a tab
    whose paper is older than another tab's save is 409 ``progress_stale``, so a
    forgotten tab cannot grade stale answers.

    The wrong answers also go on the student's review list. The student is locked
    before the exam, so a submit and a Learn sync take turns on that list instead
    of each holding a row the other wants.
    """
    if not lock_user(db, user.clerk_id):
        # The account (and with it the exam) was deleted while this request ran.
        raise AppError(404, "not_found", "We could not find that exam.")
    exam = exam_or_404(db, user.clerk_id, exam_id, lock=True)
    if exam.status == "in_progress":
        try:
            check_writer(exam, submission.tab, None, submission.base_rev)
        except ProgressStaleError:
            raise progress_stale() from None
    try:
        if submit_exam(db, exam, submission):
            add_exam_mistakes(db, exam, settings.tz)
    except ExamAbandonedError:
        raise exam_abandoned() from None
    db.commit()
    return exam_record(db, exam, settings.tz)


@router.get("/exams/{exam_id}")
def read_exam(exam_id: str, user: CurrentUser, db: DbSession, settings: AppSettings) -> ExamDetail:
    """One exam's record and the score of the last done exam like it.

    An abandoned exam has no record and is not found, as in the exam list.
    """
    exam = exam_or_404(db, user.clerk_id, exam_id)
    if exam.status == "abandoned":
        raise AppError(404, "not_found", "We could not find that exam.")
    record = exam_record(db, exam, settings.tz)
    return ExamDetail(**dict(record), previous=previous_score(db, exam, settings.tz))


@router.get("/exams/{exam_id}/review")
def read_review(exam_id: str, user: CurrentUser, db: DbSession, settings: AppSettings) -> Review:
    """Every question of a done exam with its key, explanation and the answer given.

    An exam still in progress is 409 ``exam_not_done``: keys never reach a
    student before the exam is submitted.
    """
    exam = exam_or_404(db, user.clerk_id, exam_id)
    if exam.status == "abandoned":
        raise exam_abandoned()
    if exam.status != "done":
        raise AppError(409, "exam_not_done", "Submit this exam to see the answers.")
    return load_review(db, exam, settings)
