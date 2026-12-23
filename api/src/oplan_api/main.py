"""The FastAPI app factory.

Run it in development with
``uv run uvicorn oplan_api.main:create_app --factory --reload``.
"""

from __future__ import annotations

import logging
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from oplan_api.auth.clerk import build_verifier
from oplan_api.body_limit import BodySizeLimitMiddleware
from oplan_api.config import Settings, get_settings
from oplan_api.db import dispose_db, init_db
from oplan_api.errors import register_error_handlers
from oplan_api.http_client import close_http_client, init_http_client
from oplan_api.https_redirect import HttpsRedirectMiddleware
from oplan_api.rate_limit import init_rate_limiter
from oplan_api.routers import (
    admin,
    exams,
    health,
    insights,
    learn,
    me,
    public,
    reports,
    results,
    saved,
    taking,
)
from oplan_api.routers.health import app_version
from oplan_api.security_headers import SecurityHeadersMiddleware
from oplan_api.static import mount_static

API_PREFIX = "/api"
# Responses smaller than this are sent as they are; gzip would not pay off.
GZIP_MINIMUM_BYTES = 1024


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Close the database pool and the outbound HTTP client when the server stops."""
    yield
    close_http_client(app)
    dispose_db(app)


def create_app(settings: Settings | None = None) -> FastAPI:
    """Build the app. Tests pass their own ``settings``; production reads the environment."""
    settings = settings or get_settings()
    logging.basicConfig(level=settings.log_level.upper())

    app = FastAPI(
        title="Oplan Aral API",
        version=app_version(),
        # The interactive docs are handy locally but stay off in production.
        docs_url=None if settings.is_production else f"{API_PREFIX}/docs",
        redoc_url=None,
        openapi_url=None if settings.is_production else f"{API_PREFIX}/openapi.json",
        lifespan=lifespan,
    )
    app.state.settings = settings
    app.state.clerk_verifier = build_verifier(settings)
    init_db(app, settings)
    init_http_client(app)
    init_rate_limiter(app)

    register_error_handlers(app)

    # Production is one origin (pages and API on oplanaral.tech), so CORS stays
    # off there. In dev, Vite proxies /api, and CORS is only a fallback.
    if not settings.is_production and settings.cors_origins:
        app.add_middleware(
            CORSMiddleware,
            allow_origins=settings.cors_origins,
            allow_credentials=False,
            allow_methods=["*"],
            allow_headers=["Authorization", "Content-Type"],
        )

    app.add_middleware(GZipMiddleware, minimum_size=GZIP_MINIMUM_BYTES)
    # Outside everything that could read the body, so an oversized body gets
    # 413 before FastAPI buffers and parses it (and before auth runs).
    app.add_middleware(BodySizeLimitMiddleware)
    if settings.is_production:
        app.add_middleware(HttpsRedirectMiddleware, canonical_host=settings.canonical_host)
    # Added last, so it wraps the others and every response gets the headers.
    app.add_middleware(SecurityHeadersMiddleware, production=settings.is_production)

    app.include_router(health.router, prefix=API_PREFIX)
    app.include_router(public.router, prefix=API_PREFIX)
    app.include_router(me.router, prefix=API_PREFIX)
    # exams before taking, so /exams/plan is matched before any /exams/{id} route.
    app.include_router(exams.router, prefix=API_PREFIX)
    app.include_router(taking.router, prefix=API_PREFIX)
    app.include_router(results.router, prefix=API_PREFIX)
    app.include_router(reports.router, prefix=API_PREFIX)
    app.include_router(saved.router, prefix=API_PREFIX)
    app.include_router(insights.router, prefix=API_PREFIX)
    app.include_router(learn.router, prefix=API_PREFIX)
    app.include_router(admin.router, prefix=API_PREFIX)
    # Last: the web app answers whatever no API route matched.
    mount_static(app, settings)
    return app
