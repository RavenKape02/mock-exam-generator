"""Batch pipeline runs as the admin pages see them."""

from __future__ import annotations

import datetime as dt
from typing import Literal

from oplan_api.schemas.admin.questions import AdminQuestion
from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.exams import ExamLevel, SubjectSlug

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


class RunTopicRow(ApiModel):
    """One topic of a run: questions generated, and how many LLM 2 agreed with or not."""

    subject: SubjectSlug
    topic: str
    name: str
    generated: int
    agreed: int
    replaced: int


class Run(RunSummary):
    """A run with its per-topic rows and the ids of the questions LLM 2 disagreed with."""

    rows: list[RunTopicRow]
    disagreement_ids: list[str]


class RunList(ApiModel):
    """Every run, newest first, and progress toward the planned number of runs."""

    runs: list[Run]
    runs_planned: int
    runs_done: int


class RunDetail(Run):
    """A run with its flagged questions in full, so the page needs one call.

    The plan's ``Run & {disagreements: AdminQuestion[]}`` would clash with the
    ``disagreements`` count, so the questions go in ``disagreementQuestions``.
    """

    disagreement_questions: list[AdminQuestion]
