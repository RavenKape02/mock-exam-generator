"""GET /api/admin/study."""

from __future__ import annotations

from fastapi import APIRouter

from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.schemas.admin.study import Study, StudyAccounts
from oplan_api.services.admin.study import load_study
from oplan_api.services.timeutil import utc_now

router = APIRouter()


@router.get("/study")
def study(db: DbSession, settings: AppSettings, accounts: StudyAccounts = "students") -> Study:
    """Weekly totals, the repeat rate and score change, for students or for test accounts.

    ``students`` leaves out admins and test accounts; ``test`` counts test accounts only.
    """
    return load_study(db, settings, accounts, utc_now())
