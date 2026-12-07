"""Batch pipeline runs (Experiment 2): the list and one run."""

from __future__ import annotations

from fastapi import APIRouter

from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.errors import AppError
from oplan_api.schemas.admin.runs import RunDetail, RunList
from oplan_api.services.admin.run_pages import list_runs, run_detail

router = APIRouter()


@router.get("/runs")
def read_runs(db: DbSession, settings: AppSettings) -> RunList:
    """Every run, newest first, with per-topic rows and progress toward the planned runs."""
    return list_runs(db, settings)


@router.get("/runs/{run_id}")
def read_run(run_id: str, db: DbSession, settings: AppSettings) -> RunDetail:
    """One run with its flagged questions in full."""
    detail = run_detail(db, run_id, settings)
    if detail is None:
        raise AppError(404, "not_found", "We could not find that run.")
    return detail
