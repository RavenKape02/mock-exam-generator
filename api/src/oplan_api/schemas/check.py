"""Checking one practice answer before the session is finished.

Only a practice session can be checked. A check locks the answer: it is
graded at once against the key, and checking again returns the same result.
"""

from __future__ import annotations

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.common import OptionLabel


class CheckIn(ApiModel):
    """The option the student locks in."""

    chosen: OptionLabel


class CheckResult(ApiModel):
    """One checked practice answer: the label locked in, the key at check time, the explanation.

    ``index`` is the item's 0-based position in the exam. ``key`` is the key the
    answer is graded with; a later key fix re-grades it, so it can change.
    """

    index: int
    chosen: OptionLabel
    key: str
    correct: bool
    explanation: str | None
