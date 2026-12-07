"""A cap on request body size, enforced before anything reads the body.

FastAPI reads and parses a JSON body before any dependency (auth included)
runs, so without a cap anyone could make a worker buffer and parse a huge
body. This pure ASGI middleware answers 413 ``too_large`` when the declared
``Content-Length`` is over the cap, and counts the bytes as they arrive for
chunked bodies or a ``Content-Length`` that lies.
"""

from __future__ import annotations

from starlette.datastructures import Headers
from starlette.exceptions import HTTPException
from starlette.types import ASGIApp, Message, Receive, Scope, Send

from oplan_api.errors import error_response

# The biggest real body, an admin question edit (20k + 20k + 5 x 5k characters)
# with non-ASCII text escaped as \uXXXX, stays well under this.
MAX_BODY_BYTES = 1_000_000


class BodyTooLargeError(HTTPException):
    """Raised from ``receive`` once the body passes the cap.

    It is an ``HTTPException`` so FastAPI passes it on instead of turning it
    into a 400, and the app's handler answers with the 413 envelope.
    """

    def __init__(self) -> None:
        super().__init__(status_code=413)


class BodySizeLimitMiddleware:
    """Answer 413 for any HTTP request whose body is over ``max_bytes``."""

    def __init__(self, app: ASGIApp, max_bytes: int = MAX_BODY_BYTES) -> None:
        self.app = app
        self.max_bytes = max_bytes

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        declared = Headers(scope=scope).get("content-length")
        if declared is not None and declared.isdigit() and int(declared) > self.max_bytes:
            await _too_large(scope, receive, send)
            return

        received = 0
        started = False

        async def limited_receive() -> Message:
            nonlocal received
            message = await receive()
            if message["type"] == "http.request":
                received += len(message.get("body", b""))
                if received > self.max_bytes:
                    raise BodyTooLargeError
            return message

        async def tracking_send(message: Message) -> None:
            nonlocal started
            if message["type"] == "http.response.start":
                started = True
            await send(message)

        try:
            await self.app(scope, limited_receive, tracking_send)
        except BodyTooLargeError:
            if started:
                raise
            await _too_large(scope, receive, send)
        except ExceptionGroup as group:
            # Middleware that reads the body in a task group wraps the error.
            matched, rest = group.split(BodyTooLargeError)
            if matched is None or rest is not None or started:
                raise
            await _too_large(scope, receive, send)


async def _too_large(scope: Scope, receive: Receive, send: Send) -> None:
    response = error_response(413, "too_large")
    response.headers["Connection"] = "close"
    await response(scope, receive, send)
