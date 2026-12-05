"""Endpoints anyone can call, signed in or not."""

from __future__ import annotations

from fastapi import APIRouter, Response

from oplan_api.db import DbSession
from oplan_api.deps import AppSettings
from oplan_api.schemas.catalog import Catalog
from oplan_api.schemas.public import PublicConfig
from oplan_api.services.catalog import load_catalog

router = APIRouter(tags=["public"])

# Public data that changes only on a deploy or a bank load: browsers may keep it for 5 minutes.
PUBLIC_CACHE = "public, max-age=300"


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
def catalog(db: DbSession, settings: AppSettings, response: Response) -> Catalog:
    """Levels, subjects and topics, plus the question counts, daily limit and timer rate."""
    response.headers["Cache-Control"] = PUBLIC_CACHE
    return load_catalog(db, settings)
