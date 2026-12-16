"""Questions as the admin pages see them: with keys, flags and the LLM check."""

from __future__ import annotations

import datetime as dt
from typing import Annotated, Any, Literal, Self

from pydantic import (
    Field,
    SerializerFunctionWrapHandler,
    StringConstraints,
    model_serializer,
    model_validator,
)

from oplan_api.schemas.admin.audit import AuditEntry
from oplan_api.schemas.base import ApiModel
from oplan_api.schemas.common import FigureRef
from oplan_api.schemas.exams import ExamLevel, SubjectSlug
from oplan_api.schemas.paper import OptionLabel, OptionOut, PassageOut, QuestionLanguage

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
    language: QuestionLanguage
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


class OptionCount(ApiModel):
    label: OptionLabel
    count: int


class AnswerStats(ApiModel):
    """How students answered the question in submitted exams (mock and practice; admins left out).

    ``right`` compares each pick with today's key. ``regraded`` counts answers whose key was
    corrected after they were marked. ``options`` lists every option of the question in order,
    plus any label picked from an option an edit has since removed.
    """

    total: int
    blank: int
    right: int
    percent_right: int | None
    options: list[OptionCount]
    regraded: int


class AdminQuestionDetail(AdminQuestion):
    """One question with its passage, how many exams used it and, for pool rows, the check."""

    passage: PassageOut | None
    used_in_exams: int
    check: LlmCheck | None
    audit_log: list[AuditEntry]
    answer_stats: AnswerStats


# Whitespace is trimmed; an empty stem or option text is refused.
Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=20_000)]


class OptionIn(ApiModel):
    label: OptionLabel
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=5_000)]


class QuestionEdit(ApiModel):
    """A full edit of a question's content. ``key`` must be one of the option labels.

    Labels are distinct letters A-E, as the loader requires. An empty or blank
    explanation is saved as none ("No explanation yet").
    """

    topic: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
    stem: Text
    options: list[OptionIn] = Field(min_length=2, max_length=5)
    key: OptionLabel
    explanation: str | None = Field(max_length=20_000)

    @model_validator(mode="after")
    def _check_labels(self) -> Self:
        labels = [option.label for option in self.options]
        if len(set(labels)) != len(labels):
            raise ValueError("option labels must be different letters")
        if self.key not in labels:
            raise ValueError("the key must be one of the option labels")
        if self.explanation is not None and not self.explanation.strip():
            self.explanation = None
        return self


class RemoveQuestion(ApiModel):
    """Why a question is removed (say, an RQ3 report), kept in the audit log."""

    reason: Annotated[str, StringConstraints(strip_whitespace=True, max_length=1_000)] | None = None
