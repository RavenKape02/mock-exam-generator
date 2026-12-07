"""Small types shared across the API."""

from __future__ import annotations

from typing import Any

from pydantic import Field

from oplan_api.schemas.base import ApiModel


class ErrorBody(ApiModel):
    """The one shape every API error uses.

    ``code`` is a stable machine-readable slug (``daily_limit``, ``not_found``),
    ``message`` a plain sentence the UI can show, and ``details`` any extra data
    the client needs (for example the id of an exam already in progress).
    """

    code: str
    message: str
    details: dict[str, Any] = Field(default_factory=dict)


class FigureRef(ApiModel):
    """A figure the browser loads straight from the public figures domain."""

    url: str
    width: int
    height: int
    alt: str | None = None
