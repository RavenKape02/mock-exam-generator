"""Response of ``GET /api/health``."""

from __future__ import annotations

from typing import Literal

from oplan_api.schemas.base import ApiModel


class Health(ApiModel):
    """The process is up (``status``); ``db`` says whether the database answers."""

    status: Literal["ok"]
    db: Literal["ok", "down"]
    version: str
