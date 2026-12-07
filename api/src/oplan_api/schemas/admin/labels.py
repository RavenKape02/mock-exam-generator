"""Hand labels for the generated questions LLM 2 disagreed with (D7)."""

from __future__ import annotations

import datetime as dt
from typing import Annotated

from pydantic import StringConstraints

from oplan_api.schemas.admin.questions import HumanLabel, QuestionKind
from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.paper import OptionLabel


class ItemLabel(ApiModel):
    """The researcher's verdict. ``humanAnswer`` is the right option, when there is one."""

    human_label: HumanLabel
    human_answer: OptionLabel | None = None
    human_note: (
        Annotated[str, StringConstraints(strip_whitespace=True, max_length=2_000)] | None
    ) = None


class GenerationItemOut(ApiModel):
    """One generated question's check record, with its label."""

    id: int
    run_id: str
    question_id: str
    kind: QuestionKind
    llm1_key: str
    llm2_answer: str | None
    agreed: bool
    human_label: HumanLabel | None
    human_answer: str | None
    human_note: str | None
    labelled_at: dt.datetime | None
