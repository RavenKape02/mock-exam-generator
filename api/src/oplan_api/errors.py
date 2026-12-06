"""API errors and the JSON error envelope.

Every error response, whether raised by our code, by request validation or by
routing, has the body ``{"code": ..., "message": ..., "details": {...}}``.
"""

from __future__ import annotations

import logging
from collections.abc import Mapping
from http import HTTPStatus
from typing import Any

from fastapi import FastAPI, Request
from fastapi.encoders import jsonable_encoder
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import DataError
from sqlalchemy.exc import TimeoutError as PoolTimeoutError
from starlette.exceptions import HTTPException as StarletteHTTPException

from oplan_api.schemas.common import ErrorBody

logger = logging.getLogger(__name__)

# Codes for statuses that Starlette or FastAPI raise on their own.
HTTP_STATUS_CODES: Mapping[int, str] = {
    400: "bad_request",
    401: "unauthenticated",
    403: "forbidden",
    404: "not_found",
    405: "method_not_allowed",
    409: "conflict",
    413: "too_large",
    415: "unsupported_media_type",
    422: "validation",
    429: "rate_limited",
    502: "bad_gateway",
    503: "unavailable",
}

DEFAULT_MESSAGES: Mapping[str, str] = {
    "bad_request": "The request could not be read.",
    "unauthenticated": "Please log in to continue.",
    "forbidden": "You do not have access to this.",
    "not_found": "We could not find that.",
    "method_not_allowed": "That action is not allowed here.",
    "conflict": "That clashes with something that already exists.",
    "too_large": "The request is too large.",
    "unsupported_media_type": "The request must be sent as JSON.",
    "validation": "Some of the information sent is not valid.",
    "rate_limited": "Too many requests. Please wait a moment and try again.",
    "bad_gateway": "A service we rely on did not respond. Please try again.",
    "unavailable": "The service is unavailable right now. Please try again soon.",
    "internal": "Something went wrong on our side. Please try again.",
}


class AppError(Exception):
    """An error our own code raises on purpose, sent as the JSON envelope.

    Raise it from a route or a dependency, for example
    ``raise AppError(409, "in_progress", details={"id": exam_id})``.
    When ``message`` is left out, a default for the code (or the status) is used.
    """

    def __init__(
        self,
        status_code: int,
        code: str,
        message: str | None = None,
        details: Mapping[str, Any] | None = None,
        headers: Mapping[str, str] | None = None,
    ) -> None:
        self.status_code = status_code
        self.code = code
        self.message = message or default_message(code, status_code)
        self.details = dict(details or {})
        self.headers = dict(headers or {})
        super().__init__(f"{status_code} {code}: {self.message}")


def default_message(code: str, status_code: int) -> str:
    """A plain fallback sentence for a code, else for its HTTP status."""
    if code in DEFAULT_MESSAGES:
        return DEFAULT_MESSAGES[code]
    fallback = HTTP_STATUS_CODES.get(status_code, "internal")
    return DEFAULT_MESSAGES.get(fallback, DEFAULT_MESSAGES["internal"])


def error_response(
    status_code: int,
    code: str,
    message: str | None = None,
    details: Mapping[str, Any] | None = None,
    headers: Mapping[str, str] | None = None,
) -> JSONResponse:
    """Build the envelope response."""
    body = ErrorBody(
        code=code,
        message=message or default_message(code, status_code),
        details=dict(details or {}),
    )
    return JSONResponse(
        status_code=status_code,
        content=jsonable_encoder(body.model_dump()),
        headers=dict(headers) if headers else None,
    )


def validation_details(exc: RequestValidationError) -> dict[str, Any]:
    """FastAPI's validation errors, minus the echoed input.

    The rejected ``input`` is dropped so a token or answer sheet sent in a bad
    request is never reflected back, and ``ctx`` is dropped because it can hold
    exception objects that are not JSON.
    """
    errors = [
        {"loc": list(err.get("loc", ())), "msg": err.get("msg", ""), "type": err.get("type", "")}
        for err in exc.errors()
    ]
    return {"errors": errors}


async def _app_error_handler(_request: Request, exc: AppError) -> JSONResponse:
    return error_response(exc.status_code, exc.code, exc.message, exc.details, exc.headers)


async def _validation_handler(_request: Request, exc: RequestValidationError) -> JSONResponse:
    return error_response(422, "validation", details=validation_details(exc))


async def _http_exception_handler(_request: Request, exc: StarletteHTTPException) -> JSONResponse:
    code = HTTP_STATUS_CODES.get(exc.status_code, "http_error")
    # Starlette's detail is just the status phrase unless someone set it;
    # only a custom detail is worth showing.
    detail = exc.detail if isinstance(exc.detail, str) else None
    phrase_only = detail is None or detail == _status_phrase(exc.status_code)
    message = None if phrase_only else detail
    return error_response(exc.status_code, code, message, headers=exc.headers)


async def _unhandled_handler(_request: Request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error", exc_info=exc)
    return error_response(500, "internal")


# Postgres text cannot hold a NUL character. psycopg refuses one in a text
# parameter before sending it (no SQLSTATE); jsonb refuses "\u0000" with
# 22P05 (untranslatable_character). Both come from what the client sent.
UNTRANSLATABLE_CHARACTER = "22P05"
UNSTORABLE_TEXT_MESSAGE = "Text cannot contain NUL characters."


def is_unstorable_text(exc: DataError) -> bool:
    """Whether the database refused a value only because it held a NUL character."""
    if getattr(exc.orig, "sqlstate", None) == UNTRANSLATABLE_CHARACTER:
        return True
    return "NUL (0x00)" in str(exc.orig)


async def _data_error_handler(_request: Request, exc: DataError) -> JSONResponse:
    if not is_unstorable_text(exc):
        raise exc  # any other data error is a bug: the unhandled handler answers 500
    return error_response(422, "validation", UNSTORABLE_TEXT_MESSAGE)


async def _pool_timeout_handler(_request: Request, _exc: PoolTimeoutError) -> JSONResponse:
    # Every pooled connection stayed busy: the server is overloaded, not broken.
    logger.warning("no database connection free within the pool timeout")
    return error_response(503, "unavailable", headers={"Retry-After": "5"})


def _status_phrase(status_code: int) -> str:
    try:
        return HTTPStatus(status_code).phrase
    except ValueError:
        return ""


def register_error_handlers(app: FastAPI) -> None:
    """Send every error from ``app`` as the JSON envelope."""
    app.add_exception_handler(AppError, _app_error_handler)
    app.add_exception_handler(RequestValidationError, _validation_handler)
    app.add_exception_handler(StarletteHTTPException, _http_exception_handler)
    app.add_exception_handler(DataError, _data_error_handler)
    app.add_exception_handler(PoolTimeoutError, _pool_timeout_handler)
    app.add_exception_handler(Exception, _unhandled_handler)
