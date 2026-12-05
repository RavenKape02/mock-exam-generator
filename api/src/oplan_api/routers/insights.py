"""The student's progress page and dashboard, over their done exams of one level."""

from __future__ import annotations

from fastapi import APIRouter

from oplan_api.auth.deps import CurrentUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.schemas.exams import ExamLevel
from oplan_api.schemas.insights import ProgressReport
from oplan_api.services.progress_report import progress_report

router = APIRouter(tags=["results"])


@router.get("/progress")
def read_progress(
    level: ExamLevel, user: CurrentUser, db: DbSession, settings: AppSettings
) -> ProgressReport:
    """A score trend per subject, totals per topic and the four weakest topics."""
    return progress_report(db, user.clerk_id, level, settings.tz)
