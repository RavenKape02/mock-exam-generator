"""Batch pipeline runs as the admin pages see them."""

from __future__ import annotations

import datetime as dt
from typing import Literal

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exams import ExamLevel

RunStatus = Literal["running", "done", "failed"]


class RunSummary(ApiModel):
    """One run's headline numbers.

    ``date`` is the Manila day the run started. ``disagreements`` counts the
    generated questions LLM 2 disagreed with, ``fallbacks`` the bank questions
    that replaced them and ``bankFills`` the figure questions taken straight
    from the bank (counted apart, so they do not inflate the replacement rate).
    """

    id: str
    level: ExamLevel
    status: RunStatus
    date: dt.date
    started_at: dt.datetime
    finished_at: dt.datetime | None
    counts_for_experiment: bool
    llm1_model: str
    llm2_model: str
    generated: int
    disagreements: int
    fallbacks: int
    bank_fills: int
