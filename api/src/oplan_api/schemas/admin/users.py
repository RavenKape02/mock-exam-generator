"""Accounts as the admin pages see them: Clerk ids only, never names or emails."""

from __future__ import annotations

import datetime as dt

from pydantic import StrictBool

from oplan_api.schemas.base import ApiModel


class AdminUserRow(ApiModel):
    """One account. ``examCount`` counts submitted exams only."""

    clerk_id: str
    created_at: dt.datetime
    last_active_at: dt.datetime
    is_test_account: bool
    exam_count: int


class AdminUserList(ApiModel):
    items: list[AdminUserRow]


class UserFlag(ApiModel):
    """Mark or unmark an RQ3 test account."""

    is_test_account: StrictBool
