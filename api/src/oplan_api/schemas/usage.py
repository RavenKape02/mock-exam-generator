"""The daily question limit as the web app shows it."""

from __future__ import annotations

from datetime import datetime

from oplan_api.schemas.base import ApiModel


class Usage(ApiModel):
    """Questions used today, the limit, what is left and when it resets (local midnight)."""

    used_today: int
    daily_limit: int
    left: int
    resets_at: datetime
