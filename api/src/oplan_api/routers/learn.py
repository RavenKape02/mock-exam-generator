"""Learn: today's review, a new Quick 5, and the answers the phone sends in the background.

These routes send keys with the questions, so feedback on the phone is instant.
They never send a question that is in the student's open exam.
"""

from __future__ import annotations

from fastapi import APIRouter, Response

from oplan_api.auth.deps import CurrentUser
from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.schemas.exams import ExamLevel
from oplan_api.schemas.learn import LearnReview
from oplan_api.services.learn.review import daily_review
from oplan_api.services.progress_report import level_id_of

router = APIRouter(tags=["learn"])


@router.get("/learn/review")
def read_review(
    user: CurrentUser, db: DbSession, settings: AppSettings, level: ExamLevel, response: Response
) -> LearnReview:
    """The questions due for review today, with their keys. Empty when nothing is due."""
    response.headers["Cache-Control"] = "no-store"
    return daily_review(db, user.clerk_id, level_id_of(db, level), settings)
