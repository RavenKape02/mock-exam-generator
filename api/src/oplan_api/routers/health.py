"""Liveness check for Heroku and uptime monitors."""

from __future__ import annotations

import logging
from importlib.metadata import PackageNotFoundError, version
from typing import Annotated

from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from oplan_api.schemas.health import Health

logger = logging.getLogger(__name__)
router = APIRouter(tags=["health"])


def app_version() -> str:
    """The installed package version, or ``0.0.0`` when run from a bare checkout."""
    try:
        return version("oplan-api")
    except PackageNotFoundError:
        return "0.0.0"


def database_answers(request: Request) -> bool:
    """Run ``SELECT 1``; ``False`` when no database is set up or it does not answer."""
    factory: sessionmaker[Session] | None = getattr(request.app.state, "session_factory", None)
    if factory is None:
        return False
    try:
        with factory() as session:
            session.execute(text("SELECT 1"))
    except SQLAlchemyError as exc:
        # The exception text can include the host, never the password; keep it short.
        logger.warning("health check: database did not answer (%s)", type(exc).__name__)
        return False
    return True


@router.get("/health", responses={503: {"model": Health, "description": "Database down"}})
def health(response: Response, db_ok: Annotated[bool, Depends(database_answers)]) -> Health:
    """Report that the process is up and whether the database answers (503 when it does not)."""
    if not db_ok:
        response.status_code = 503
    return Health(status="ok", db="ok" if db_ok else "down", version=app_version())
