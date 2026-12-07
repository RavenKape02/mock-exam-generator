"""Audit log entries as the admin pages see them."""

from __future__ import annotations

import datetime as dt
from typing import Any

from oplan_api.schemas.base import ApiModel


class AuditEntry(ApiModel):
    """One admin action on a target, with the target's state before and after."""

    id: int
    actor_id: str
    action: str
    before: dict[str, Any] | None
    after: dict[str, Any] | None
    created_at: dt.datetime
