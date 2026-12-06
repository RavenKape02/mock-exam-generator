"""Headers every response carries, pages and API alike.

- ``X-Robots-Tag: noindex, nofollow`` keeps the app out of search engines until
  the study ends.
- ``X-Content-Type-Options: nosniff`` makes browsers trust the Content-Type.
- ``Referrer-Policy: strict-origin-when-cross-origin`` sends only the origin
  to other sites.
- ``Content-Security-Policy: frame-ancestors 'none'`` and ``X-Frame-Options: DENY``
  stop other sites from framing the app (clickjacking). The Clerk and Turnstile
  iframes are frames inside the app, so they are not affected.
- In production only, ``Strict-Transport-Security`` makes browsers use HTTPS
  for a year after their first visit. ``includeSubDomains`` is left out until
  every subdomain (Clerk's, figures, mail) is confirmed HTTPS-only.

A response that already sets one of them keeps its own value.
"""

from __future__ import annotations

from starlette.datastructures import MutableHeaders
from starlette.types import ASGIApp, Message, Receive, Scope, Send

SECURITY_HEADERS: dict[str, str] = {
    "X-Robots-Tag": "noindex, nofollow",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Content-Security-Policy": "frame-ancestors 'none'",
    "X-Frame-Options": "DENY",
}
PRODUCTION_HEADERS: dict[str, str] = {
    "Strict-Transport-Security": "max-age=31536000",
}


class SecurityHeadersMiddleware:
    """Pure ASGI middleware that adds ``SECURITY_HEADERS`` to every HTTP response.

    With ``production``, ``PRODUCTION_HEADERS`` are added as well.
    """

    def __init__(self, app: ASGIApp, *, production: bool = False) -> None:
        self.app = app
        self.headers = SECURITY_HEADERS | (PRODUCTION_HEADERS if production else {})

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        async def send_with_headers(message: Message) -> None:
            if message["type"] == "http.response.start":
                headers = MutableHeaders(scope=message)
                for name, value in self.headers.items():
                    headers.setdefault(name, value)
            await send(message)

        await self.app(scope, receive, send_with_headers)
