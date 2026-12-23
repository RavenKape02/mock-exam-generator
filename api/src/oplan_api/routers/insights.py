"""The student's progress page, dashboard and Learn tab, each for one level."""

from __future__ import annotations

from fastapi import APIRouter

from oplan_api.auth.deps import CurrentUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.schemas.exams import ExamLevel
from oplan_api.schemas.insights import Dashboard, ProgressReport
from oplan_api.schemas.learn_home import LearnHome
from oplan_api.services.dashboard import dashboard
from oplan_api.services.learn.home import learn_home
from oplan_api.services.progress_report import progress_report

router = APIRouter(tags=["results"])


@router.get("/progress")
def read_progress(
    level: ExamLevel, user: CurrentUser, db: DbSession, settings: AppSettings
) -> ProgressReport:
    """A score trend per subject, totals per topic and the four weakest topics."""
    return progress_report(db, user.clerk_id, level, settings.tz)


@router.get("/dashboard")
def read_dashboard(
    level: ExamLevel, user: CurrentUser, db: DbSession, settings: AppSettings
) -> Dashboard:
    """The exam in progress, the latest results, the full-exam trend and today's usage."""
    return dashboard(db, user.clerk_id, level, settings)


@router.get("/learn")
def read_learn(
    level: ExamLevel, user: CurrentUser, db: DbSession, settings: AppSettings
) -> LearnHome:
    """The streak, what is left to do today, and every topic's level."""
    return learn_home(db, user, level, settings)
