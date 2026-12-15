"""The admin (researcher) API under /api/admin.

``require_admin`` guards the whole router, so every route added to one of the
sub-routers below is admin-only without having to remember it.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends

from oplan_api.auth.deps import require_admin
from oplan_api.routers.admin import (
    labels,
    overview,
    questions,
    reports,
    runs,
    study,
    users,
)

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])
router.include_router(overview.router)
router.include_router(questions.router)
router.include_router(runs.router)
router.include_router(labels.router)
router.include_router(users.router)
router.include_router(reports.router)
router.include_router(study.router)
