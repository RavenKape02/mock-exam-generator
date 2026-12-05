"""The signed-in user: role, settings and today's usage."""

from __future__ import annotations

from typing import Literal

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.usage import Usage

Role = Literal["student", "admin"]


class UserSettings(ApiModel):
    """Defaults the new-exam page starts from."""

    default_count: int
    timer_on_by_default: bool


class Me(ApiModel):
    """What the web app needs about the signed-in user. No name or email: Clerk keeps those."""

    role: Role
    is_test_account: bool
    settings: UserSettings
    usage: Usage
    exam_count: int
