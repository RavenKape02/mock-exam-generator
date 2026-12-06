"""Endpoints anyone can call, signed in or not."""

from __future__ import annotations

import time

from fastapi import APIRouter, Request, Response

from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.schemas.catalog import Catalog
from oplan_api.schemas.public import PublicConfig
from oplan_api.services.catalog import load_catalog

router = APIRouter(tags=["public"])

# Public data that changes only on a deploy or a bank load: browsers may keep it for 5 minutes.
PUBLIC_CACHE = "public, max-age=300"
# Each worker also keeps the catalog in memory this long, so anonymous callers
# cannot make every request hit the database.
CATALOG_TTL_SECONDS = 60.0


@router.get("/public-config")
def public_config(settings: AppSettings, response: Response) -> PublicConfig:
    """The Clerk publishable key, the Turnstile site key and the figures base URL."""
    response.headers["Cache-Control"] = PUBLIC_CACHE
    return PublicConfig(
        clerk_publishable_key=settings.clerk_publishable_key,
        turnstile_site_key=settings.turnstile_site_key,
        figures_base_url=settings.figures_base_url,
    )


@router.get("/catalog")
def catalog(request: Request, db: DbSession, settings: AppSettings, response: Response) -> Catalog:
    """Levels, subjects and topics, plus the question counts, daily limit and timer rate.

    Served from a per-worker copy up to ``CATALOG_TTL_SECONDS`` old. The session
    only opens a connection if the copy is missing or stale.
    """
    response.headers["Cache-Control"] = PUBLIC_CACHE
    cached: tuple[float, Catalog] | None = getattr(request.app.state, "catalog_cache", None)
    now = time.monotonic()
    if cached is not None and now - cached[0] < CATALOG_TTL_SECONDS:
        return cached[1]
    fresh = load_catalog(db, settings)
    request.app.state.catalog_cache = (now, fresh)
    return fresh
