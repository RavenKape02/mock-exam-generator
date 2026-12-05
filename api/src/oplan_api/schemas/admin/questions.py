"""Questions as the admin pages see them: with keys, flags and the LLM check."""

from __future__ import annotations

import datetime as dt
from typing import Any, Literal

from pydantic import SerializerFunctionWrapHandler, model_serializer

from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.common import FigureRef
from oplan_api.schemas.exams import ExamLevel, SubjectSlug
from oplan_api.schemas.paper import OptionOut, PassageOut

QuestionSource = Literal["bank", "pool"]
QuestionStatus = Literal["active", "inactive", "flagged", "removed"]
KeySource = Literal["printed", "fixed"]
QuestionKind = Literal["new", "variant"]
Outcome = Literal["agreed", "replaced"]
# Same values as models.generation.HUMAN_LABELS (a test keeps them in step).
HumanLabel = Literal[
    "key_wrong_llm2_right", "key_wrong_llm2_wrong", "question_faulty", "false_alarm"
]

# Sent for pool rows only (the TypeScript type marks them optional).
POOL_ONLY = (
    "kind",
    "llm2Answer",
    "outcome",
    "runId",
    "itemId",
    "humanLabel",
    "humanAnswer",
    "humanNote",
    "replacedBy",
)


class AdminQuestion(ApiModel):
    """One question with everything the researcher needs.

    ``source`` is ``bank`` for bank questions and ``pool`` for generated ones.
    ``topic`` is the topic slug. Pool rows also carry the batch check:
    ``outcome`` is ``agreed`` when LLM 2 picked LLM 1's key and ``replaced``
    otherwise, ``replacedBy`` the bank question that took its place (if any),
    and ``itemId`` the generation item to label.
    """

    id: str
    source: QuestionSource
    level: ExamLevel
    subject: SubjectSlug
    topic: str
    stem: str
    figure: FigureRef | None
    passage_id: str | None
    depends_on: str | None
    options: list[OptionOut]
    key: str
    explanation: str | None
    status: QuestionStatus
    key_source: KeySource
    flags: list[str]
    edited_at: dt.datetime | None
    kind: QuestionKind | None = None
    llm2_answer: str | None = None
    outcome: Outcome | None = None
    run_id: str | None = None
    item_id: int | None = None
    human_label: HumanLabel | None = None
    human_answer: str | None = None
    human_note: str | None = None
    replaced_by: str | None = None

    @model_serializer(mode="wrap")
    def _drop_pool_fields_for_bank(self, handler: SerializerFunctionWrapHandler) -> dict[str, Any]:
        data: dict[str, Any] = handler(self)
        if self.source == "bank":
            for key in POOL_ONLY:
                data.pop(key, None)
        return data


class AdminQuestionPage(ApiModel):
    """One page of the question list, by id. ``total`` counts every match, not just this page."""

    items: list[AdminQuestion]
    total: int
    next_cursor: str | None


class LlmCheck(ApiModel):
    """What the batch check saw for a generated question.

    LLM 2 saw the options shuffled: ``llm2OptionOrder`` lists the original
    labels in the order shown, ``llm2Choice`` is the shuffled label it picked
    and ``llm2Answer`` that pick mapped back to the original option.
    """

    llm1_key: str
    llm2_option_order: list[str]
    llm2_choice: str | None
    llm2_answer: str | None
    agreed: bool
    attempt: int
    variant_of: str | None
    labelled_at: dt.datetime | None


class AdminQuestionDetail(AdminQuestion):
    """One question with its passage, how many exams used it and, for pool rows, the check."""

    passage: PassageOut | None
    used_in_exams: int
    check: LlmCheck | None
