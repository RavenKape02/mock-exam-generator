"""Grading and results: submitting an exam.

Every route answers 404 for an exam that is missing or belongs to someone
else (``exam_or_404``), so exam ids cannot be probed.
"""

from __future__ import annotations

from fastapi import APIRouter

from oplan_api.auth.deps import CurrentUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.routers.taking import exam_abandoned, exam_or_404
from oplan_api.schemas.exam_record import ExamRecord
from oplan_api.schemas.submit import SubmitExam
from oplan_api.services.exam_state import ExamAbandonedError
from oplan_api.services.records import exam_record
from oplan_api.services.submit import submit_exam

router = APIRouter(tags=["exams"])


@router.post("/exams/{exam_id}/submit")
def submit(
    exam_id: str, submission: SubmitExam, user: CurrentUser, db: DbSession, settings: AppSettings
) -> ExamRecord:
    """Grade the exam and return its record. Repeating a submit returns the same record.

    The exam row is locked, so a submit cannot interleave with a progress save,
    an abandon or another submit. A repeat (say, a retry after a dropped
    connection) changes nothing, even if its answers differ.
    """
    exam = exam_or_404(db, user.clerk_id, exam_id, lock=True)
    try:
        submit_exam(db, exam, submission)
    except ExamAbandonedError:
        raise exam_abandoned() from None
    db.commit()
    return exam_record(db, exam, settings.tz)
