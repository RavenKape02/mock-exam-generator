"""Serve the built web app (SvelteKit, adapter-static) from the API's origin.

The site is plugged in as the router's default app, so it only sees requests
that no API route matched. A GET or HEAD outside ``/api`` resolves, in order:

1. the exact file under the static dir;
2. ``<path>.html``, because the site uses ``trailingSlash = 'never'`` and
   prerendered pages are ``foo.html``;
3. ``/`` serves ``index.html``;
4. ``/app``, ``/app/*``, ``/admin`` and ``/admin/*`` serve the SPA fallback
   ``200.html`` with status 200, so reloads and deep links to real exam ids work;
5. anything else serves ``200.html`` with status 404, and the client router
   shows the app's error page.

Every other request (an unknown ``/api`` path, a POST to a page) gets the
usual JSON 404. Paths are resolved and must stay inside the static dir.

Files under ``_app/immutable/`` have content hashes in their names, so they are
cached for a year; everything else (the pages above all) is ``no-cache``, so a
new deploy shows up on the next load.

Pages other than the landing page also send ``Link: <clerk host>; rel=preconnect``
when a Clerk key is set. Every app and log-in page loads Clerk from its Frontend
API host, which the page only learns after ``/api/public-config``; the header lets
the browser open that connection while the app's own scripts are still loading.
"""

from __future__ import annotations

import logging
import mimetypes
from dataclasses import dataclass
from pathlib import Path

from fastapi import FastAPI
from starlette.responses import FileResponse
from starlette.types import ASGIApp, Receive, Scope, Send

from oplan_api.auth.clerk import issuer_from_publishable_key
from oplan_api.config import Settings

logger = logging.getLogger(__name__)

API_PREFIX = "api"
INDEX_PAGE = "index.html"
FALLBACK_PAGE = "200.html"
SPA_SECTIONS = frozenset({"app", "admin"})
PAGE_METHODS = frozenset({"GET", "HEAD"})
IMMUTABLE_DIR = ("_app", "immutable")
CACHE_IMMUTABLE = "public, max-age=31536000, immutable"
CACHE_REVALIDATE = "no-cache"

# Fixed types for what a SvelteKit build holds. mimetypes alone is not enough:
# on Windows it reads the registry, which can map .js to text/plain, and with
# nosniff the browser would then refuse to run the scripts.
MEDIA_TYPES: dict[str, str] = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".mjs": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".webmanifest": "application/manifest+json",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".avif": "image/avif",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".txt": "text/plain",
    ".xml": "application/xml",
}


@dataclass(frozen=True, slots=True)
class StaticHit:
    """The file to send for a request path, and the status to send it with."""

    path: Path
    status: int


def media_type_for(path: Path) -> str:
    """The Content-Type for a file, by extension."""
    known = MEDIA_TYPES.get(path.suffix.lower())
    if known:
        return known
    guessed, _ = mimetypes.guess_type(path.name)
    return guessed or "application/octet-stream"


def is_api_path(url_path: str) -> bool:
    """True for ``/api`` and anything under it."""
    first = url_path.lstrip("/").split("/", 1)[0]
    return first == API_PREFIX


class StaticSite:
    """An ASGI app that serves the build in ``root`` and hands misses to ``fallback``."""

    def __init__(self, root: Path, fallback: ASGIApp, preconnect: str | None = None) -> None:
        self.root = root.resolve()
        self.fallback = fallback
        self.preconnect = preconnect

    def _inside(self, relative: str) -> Path | None:
        """The resolved file for ``relative`` if it is a file inside the root, else None."""
        try:
            candidate = (self.root / relative).resolve()
        except OSError, ValueError:
            return None
        if not candidate.is_relative_to(self.root) or not candidate.is_file():
            return None
        return candidate

    def find(self, url_path: str) -> StaticHit | None:
        """Resolve a request path to a file and status (steps 1 to 5 above).

        None means there is nothing to serve, not even the fallback page.
        """
        relative = url_path.strip("/")
        if not relative:
            index = self._inside(INDEX_PAGE)
            return StaticHit(index, 200) if index else None

        for name in (relative, f"{relative}.html"):
            found = self._inside(name)
            if found:
                return StaticHit(found, 200)

        fallback = self._inside(FALLBACK_PAGE)
        if fallback is None:
            return None
        section = relative.split("/", 1)[0]
        return StaticHit(fallback, 200 if section in SPA_SECTIONS else 404)

    def cache_control(self, hit: StaticHit) -> str:
        """A year for hashed build files, revalidate-every-time for the rest."""
        parts = hit.path.relative_to(self.root).parts
        if hit.status == 200 and parts[: len(IMMUTABLE_DIR)] == IMMUTABLE_DIR:
            return CACHE_IMMUTABLE
        return CACHE_REVALIDATE

    def headers(self, hit: StaticHit) -> dict[str, str]:
        """Caching for every file, and the Clerk preconnect for pages that load Clerk."""
        headers = {"Cache-Control": self.cache_control(hit)}
        is_page = hit.path.suffix.lower() == ".html" and hit.path.name != INDEX_PAGE
        if self.preconnect and is_page:
            headers["Link"] = f"<{self.preconnect}>; rel=preconnect; crossorigin"
        return headers

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if (
            scope["type"] != "http"
            or scope["method"] not in PAGE_METHODS
            or is_api_path(scope["path"])
        ):
            await self.fallback(scope, receive, send)
            return
        hit = self.find(scope["path"])
        if hit is None:
            await self.fallback(scope, receive, send)
            return
        response = FileResponse(
            hit.path,
            status_code=hit.status,
            media_type=media_type_for(hit.path),
            headers=self.headers(hit),
        )
        await response(scope, receive, send)


def static_root(settings: Settings) -> Path | None:
    """The build folder to serve, or None when it is unset or missing."""
    if settings.static_dir is None:
        return None
    if not settings.static_dir.is_dir():
        logger.warning(
            "STATIC_DIR %s is not a folder, so the web app is not served", settings.static_dir
        )
        return None
    return settings.static_dir


def clerk_origin(settings: Settings) -> str | None:
    """Clerk's Frontend API origin, from the publishable key; None without a usable key."""
    if not settings.clerk_publishable_key:
        return None
    try:
        return issuer_from_publishable_key(settings.clerk_publishable_key)
    except ValueError:
        return None


def mount_static(app: FastAPI, settings: Settings) -> None:
    """Serve the web app for every request no API route matches, if a build exists."""
    root = static_root(settings)
    if root is None:
        return
    app.router.default = StaticSite(
        root, fallback=app.router.default, preconnect=clerk_origin(settings)
    )
