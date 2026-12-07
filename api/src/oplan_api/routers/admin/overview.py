"""GET /api/admin/overview."""

from __future__ import annotations

from fastapi import APIRouter

from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.schemas.admin.overview import Overview
from oplan_api.services.admin.overview import load_overview

router = APIRouter()


@router.get("/overview")
def overview(db: DbSession, settings: AppSettings) -> Overview:
    """Bank and pool sizes, student numbers and run progress for the admin home page."""
    return load_overview(db, settings)
