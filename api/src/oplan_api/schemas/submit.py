"""Submitting an exam for grading."""

from __future__ import annotations

from typing import Annotated, Literal

from pydantic import Field, StrictInt, StringConstraints

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.paper import MAX_ITEMS, OptionLabel, QuestionKey


class SubmitExam(ApiModel):
    """The final answers and flags, the time left and why the exam ended.

    A null or missing answer is a blank. ``msLeft`` is null while the timer
    is off, which marks a timed exam as not timed throughout. ``reason`` is
    ``time-up`` when the client submits on its own because the timer ran out.
    Late submits are accepted; the server records the time left it can vouch
    for (never more than the last save, less the time that passed while the
    page kept saving).
    """

    answers: dict[QuestionKey, OptionLabel | None] = Field(
        default_factory=dict, max_length=MAX_ITEMS
    )
    # The questions flagged at the finish. Missing (an older page) means the
    # flags of the last progress save; ids outside the exam are ignored.
    flags: list[QuestionKey] | None = Field(default=None, max_length=MAX_ITEMS)
    ms_left: StrictInt | None = Field(default=None, ge=0)
    reason: Literal["submit", "time-up"]
    # Who submits, as in ``ProgressSave``: a submit from a tab whose paper is
    # older than another tab's save is 409 ``progress_stale``.
    tab: Annotated[str, StringConstraints(min_length=1, max_length=64)] | None = None
    base_rev: StrictInt | None = Field(default=None, ge=0)
