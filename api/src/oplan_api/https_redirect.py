"""Production redirects: plain HTTP to HTTPS, and ``www.`` to the canonical host.

Heroku's router answers custom domains on plain HTTP too and does not redirect,
and the Cloudflare records stay DNS-only, so the app does it. The router always
sets ``X-Forwarded-Proto``; a request that came in over ``http`` gets a 308 to
the same path and query over ``https``. A request with no such header (a local
``curl`` straight at the container) is served as it is.

With ``CANONICAL_HOST`` set (for example ``oplanaral.tech``), a request for
``www.<canonical host>`` gets a 308 to the canonical host, so ``www`` never
serves a second copy of the app.
"""

from __future__ import annotations

from starlette.datastructures import Headers
from starlette.responses import RedirectResponse
from starlette.types import ASGIApp, Receive, Scope, Send


class HttpsRedirectMiddleware:
    """Pure ASGI middleware that sends HTTP and ``www`` requests to the canonical HTTPS URL."""

    def __init__(self, app: ASGIApp, canonical_host: str | None = None) -> None:
        self.app = app
        self.canonical_host = canonical_host.lower() if canonical_host else None

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        headers = Headers(scope=scope)
        host = headers.get("host", "").lower()
        target_host = host
        if self.canonical_host and host == f"www.{self.canonical_host}":
            target_host = self.canonical_host
        proto = headers.get("x-forwarded-proto", "").split(",")[0].strip().lower()

        if host and (proto == "http" or target_host != host):
            path = scope.get("raw_path") or scope["path"].encode()
            url = f"https://{target_host}{path.decode('latin-1')}"
            if scope.get("query_string"):
                url += "?" + scope["query_string"].decode("latin-1")
            response = RedirectResponse(url, status_code=308)
            await response(scope, receive, send)
            return

        await self.app(scope, receive, send)
