"""The signed-in user: role, settings and today's usage."""

from __future__ import annotations

from datetime import date
from typing import Literal, Self

from pydantic import StrictBool, model_validator
from pydantic.alias_generators import to_camel

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.usage import Usage

Role = Literal["student", "admin"]
# Questions per subject; matches models.users.QUESTION_COUNTS (a test checks they agree).
QuestionCount = Literal[10, 20, 30, 40, 50, 60]


class UserSettings(ApiModel):
    """Defaults the new-exam page starts from, and the Learn settings.

    ``examDate`` is null until the student gives one. It can be in the past.
    ``buzz`` lets Learn give a tiny vibration after an answer (Android only).
    """

    default_count: int
    timer_on_by_default: bool
    exam_date: date | None
    buzz: bool


class SettingsPatch(ApiModel):
    """A partial settings update: send only the fields to change.

    ``null`` clears ``examDate`` and is refused for the rest. The route checks the
    date's range, because "today" depends on the time zone in the settings.
    """

    default_count: QuestionCount | None = None
    timer_on_by_default: StrictBool | None = None
    exam_date: date | None = None
    buzz: StrictBool | None = None

    @model_validator(mode="after")
    def _no_nulls(self) -> Self:
        for name in sorted(self.model_fields_set - {"exam_date"}):
            if getattr(self, name) is None:
                raise ValueError(f"{to_camel(name)} cannot be null")
        return self


class Me(ApiModel):
    """What the web app needs about the signed-in user. No name or email: Clerk keeps those."""

    role: Role
    is_test_account: bool
    settings: UserSettings
    usage: Usage
    exam_count: int


class DeleteAccount(ApiModel):
    """Deleting an account needs the word ``DELETE``, typed by the user."""

    confirm: Literal["DELETE"]
