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

Every HTML page gets the public config (the same JSON as ``/api/public-config``)
written into its ``<head>`` as ``<script type="application/json"
id="oplan-public-config">``, so the app has the Clerk and Turnstile keys without
a round trip before it can start Clerk. It is data, not a script the browser
runs, and ``<``, ``>`` and ``&`` are escaped so no value can end the tag.

Pages that load Clerk (``/app``, ``/admin``, ``/login``, ``/signup``) also get a
preconnect to Clerk's Frontend API host and a preload of the pinned clerk-js
script there (plus Clerk's sign-in screens on the log-in pages), so the browser
fetches Clerk alongside the app's own scripts instead of after them. The build
writes the script paths to ``clerk-scripts.json`` (web-app
``src/lib/auth/clerk-scripts.ts``), the same paths the app adds the scripts from,
so the preloaded copy is the one the app uses.

Neither the build nor the config changes while the process runs, so each page is
read and filled in once, on its first request (off the event loop), and kept in
memory with an ETag. A revalidation that still matches gets a 304 without the
page. The ETag is weak because the gzip middleware sends the same page in two
encodings.
"""

from __future__ import annotations

import hashlib
import json
import logging
import mimetypes
from dataclasses import dataclass
from html import escape
from pathlib import Path

from fastapi import FastAPI
from starlette.concurrency import run_in_threadpool
from starlette.datastructures import Headers
from starlette.responses import FileResponse, Response
from starlette.types import ASGIApp, Receive, Scope, Send

from oplan_api.auth.clerk import issuer_from_publishable_key
from oplan_api.config import Settings
from oplan_api.schemas.public import PublicConfig

logger = logging.getLogger(__name__)

API_PREFIX = "api"
INDEX_PAGE = "index.html"
FALLBACK_PAGE = "200.html"
SPA_SECTIONS = frozenset({"app", "admin"})
CLERK_SECTIONS = frozenset({"app", "admin", "login", "signup"})
CLERK_UI_SECTIONS = frozenset({"login", "signup"})
CLERK_SCRIPTS_FILE = "clerk-scripts.json"
PAGE_METHODS = frozenset({"GET", "HEAD"})
IMMUTABLE_DIR = ("_app", "immutable")
CACHE_IMMUTABLE = "public, max-age=31536000, immutable"
CACHE_REVALIDATE = "no-cache"
HTML_HEAD = b"<head>"
CONFIG_ELEMENT_ID = "oplan-public-config"
# JSON is safe inside <script> once nothing in it can close the tag or open a comment.
JSON_ESCAPES = str.maketrans({"<": r"\u003c", ">": r"\u003e", "&": r"\u0026"})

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


def config_script(config: PublicConfig) -> str:
    """The public config as an inline JSON data block (never run as a script)."""
    data = json.dumps(config.model_dump(mode="json"), separators=(",", ":"), ensure_ascii=True)
    return (
        f'<script type="application/json" id="{CONFIG_ELEMENT_ID}">'
        f"{data.translate(JSON_ESCAPES)}</script>"
    )


def with_head(page: bytes, extra: str) -> bytes:
    """``page`` with ``extra`` added just inside its ``<head>``; unchanged without one."""
    if not extra:
        return page
    at = page.find(HTML_HEAD)
    if at < 0:
        return page
    end = at + len(HTML_HEAD)
    return page[:end] + extra.encode() + page[end:]


@dataclass(frozen=True, slots=True)
class ClerkScripts:
    """Clerk's Frontend API origin and the paths of its pinned scripts there."""

    origin: str
    js: str
    ui: str | None = None

    def links(self, *, with_ui: bool) -> str:
        """A preconnect for Clerk's API calls and preloads for the scripts a page runs.

        The preconnect has no ``crossorigin``: Clerk's API calls send credentials,
        and the scripts are CORS-anonymous, so each needs its own connection.
        """
        tags = [f'<link rel="preconnect" href="{escape(self.origin)}">']
        for path in (self.js, self.ui if with_ui else None):
            if path:
                url = escape(self.origin + path)
                tags.append(f'<link rel="preload" as="script" crossorigin href="{url}">')
        return "".join(tags)


def is_script_path(value: object) -> bool:
    """True for an absolute path on the Clerk host (not a URL to another host)."""
    return isinstance(value, str) and value.startswith("/") and not value.startswith("//")


def is_api_path(url_path: str) -> bool:
    """True for ``/api`` and anything under it."""
    first = url_path.lstrip("/").split("/", 1)[0]
    return first == API_PREFIX


def is_page(path: Path) -> bool:
    """True for the build's HTML pages."""
    return path.suffix.lower() == ".html"


@dataclass(frozen=True, slots=True)
class FilledPage:
    """A page as it is sent (the head filled in) and the ETag of those bytes."""

    body: bytes
    etag: str


def etag_for(body: bytes) -> str:
    """A weak ETag from a hash of ``body`` (weak: gzip may send it in another encoding)."""
    return f'W/"{hashlib.sha256(body).hexdigest()[:32]}"'


def etag_matches(if_none_match: str | None, etag: str) -> bool:
    """True when an If-None-Match header lists ``etag`` (weak comparison) or is ``*``."""
    if not if_none_match:
        return False
    tag = etag.removeprefix("W/")
    return any(
        candidate == "*" or candidate.removeprefix("W/") == tag
        for candidate in (part.strip() for part in if_none_match.split(","))
    )


class StaticSite:
    """An ASGI app that serves the build in ``root`` and hands misses to ``fallback``."""

    def __init__(
        self,
        root: Path,
        fallback: ASGIApp,
        config: PublicConfig | None = None,
        clerk: ClerkScripts | None = None,
    ) -> None:
        self.root = root.resolve()
        self.fallback = fallback
        self.head = config_script(config) if config else ""
        self.clerk = clerk
        # (page file, what goes in its head) -> the filled page. At most three heads per page.
        self.pages: dict[tuple[Path, str], FilledPage] = {}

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
        """Caching for every file."""
        return {"Cache-Control": self.cache_control(hit)}

    def clerk_links(self, url_path: str, hit: StaticHit) -> str:
        """Clerk's preconnect and preloads, for the pages that load Clerk."""
        section = url_path.strip("/").split("/", 1)[0]
        if self.clerk is None or hit.status != 200 or section not in CLERK_SECTIONS:
            return ""
        return self.clerk.links(with_ui=section in CLERK_UI_SECTIONS)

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
        response = await self.page(hit, scope) if is_page(hit.path) else self.file(hit)
        await response(scope, receive, send)

    def file(self, hit: StaticHit) -> Response:
        """A build file as it is on disk."""
        return FileResponse(
            hit.path,
            status_code=hit.status,
            media_type=media_type_for(hit.path),
            headers=self.headers(hit),
        )

    async def filled(self, path: Path, head: str) -> FilledPage:
        """``path`` with ``head`` in its ``<head>``: read once, off the event loop, then kept."""
        key = (path, head)
        page = self.pages.get(key)
        if page is None:
            body = with_head(await run_in_threadpool(path.read_bytes), head)
            page = self.pages[key] = FilledPage(body, etag_for(body))
        return page

    async def page(self, hit: StaticHit, scope: Scope) -> Response:
        """An HTML page with Clerk's preloads (where it loads Clerk) and the public config.

        A revalidation whose ETag still matches gets a 304 without the page; the
        shell sent with a 404 is always sent whole, so the 404 status reaches the client.
        """
        head = self.clerk_links(scope["path"], hit) + self.head
        page = await self.filled(hit.path, head)
        headers = {**self.headers(hit), "ETag": page.etag}
        if hit.status == 200 and etag_matches(Headers(scope=scope).get("if-none-match"), page.etag):
            return Response(status_code=304, headers=headers)
        response = Response(
            page.body,
            status_code=hit.status,
            media_type=media_type_for(hit.path),
            headers=headers,
        )
        if scope["method"] == "HEAD":
            # Content-Length already describes the page; HEAD sends it without the page.
            response.body = b""
        return response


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


def clerk_scripts(root: Path, settings: Settings) -> ClerkScripts | None:
    """Where Clerk's scripts are, from the key and the build; None if either is missing."""
    origin = clerk_origin(settings)
    if origin is None:
        return None
    try:
        paths = json.loads((root / CLERK_SCRIPTS_FILE).read_text(encoding="utf-8"))
    except OSError, ValueError:
        paths = None
    if not isinstance(paths, dict) or not is_script_path(paths.get("clerkJs")):
        logger.warning(
            "The build has no usable %s, so pages do not preload Clerk", CLERK_SCRIPTS_FILE
        )
        return None
    ui = paths.get("clerkUi")
    return ClerkScripts(origin, paths["clerkJs"], ui if is_script_path(ui) else None)


def mount_static(app: FastAPI, settings: Settings) -> None:
    """Serve the web app for every request no API route matches, if a build exists."""
    root = static_root(settings)
    if root is None:
        return
    app.router.default = StaticSite(
        root,
        fallback=app.router.default,
        config=PublicConfig.from_settings(settings),
        clerk=clerk_scripts(root, settings),
    )
