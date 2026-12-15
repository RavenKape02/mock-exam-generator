"""Accounts as the admin pages see them: Clerk ids only, never names or emails."""

from __future__ import annotations

import datetime as dt

from pydantic import StrictBool

from oplan_api.schemas.base import ApiModel


class AdminUserRow(ApiModel):
    """One account. ``examCount`` counts submitted exams only.

    ``isAdmin`` says the id is in ``ADMIN_CLERK_IDS``, so the list can label it.
    """

    clerk_id: str
    created_at: dt.datetime
    last_active_at: dt.datetime
    is_test_account: bool
    is_admin: bool
    exam_count: int


class AdminUserPage(ApiModel):
    """A page of accounts, newest sign-ups first.

    ``total`` counts every account that matches the filters, not only this page;
    ``nextCursor`` is null on the last page.
    """

    items: list[AdminUserRow]
    total: int
    next_cursor: str | None


class UserFlag(ApiModel):
    """Mark or unmark an RQ3 test account."""

    is_test_account: StrictBool
