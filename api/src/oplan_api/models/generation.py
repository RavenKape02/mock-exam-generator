"""Batch pipeline records for Experiment 2: runs, items, fallbacks, run bank items."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from sqlalchemy import (
    CHAR,
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Identity,
    Index,
    Integer,
    SmallInteger,
    Text,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column

from oplan_api.models.base import Base

# How the researcher labels a disagreement between LLM 1's key and LLM 2 (D7).
HUMAN_LABELS = ("key_wrong_llm2_right", "key_wrong_llm2_wrong", "question_faulty", "false_alarm")
_HUMAN_LABELS_SQL = ", ".join(f"'{label}'" for label in HUMAN_LABELS)


class GenerationRun(Base):
    """One run of the offline pipeline for one level, e.g. ``run-001``."""

    __tablename__ = "generation_runs"
    __table_args__ = (CheckConstraint("status IN ('running', 'done', 'failed')", name="status"),)

    id: Mapped[str] = mapped_column(Text, primary_key=True)
    level_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("levels.id"))
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    status: Mapped[str] = mapped_column(Text)
    counts_for_experiment: Mapped[bool] = mapped_column(Boolean, server_default=text("true"))
    llm1_provider: Mapped[str] = mapped_column(Text)
    llm1_model: Mapped[str] = mapped_column(Text)
    llm2_provider: Mapped[str] = mapped_column(Text)
    llm2_model: Mapped[str] = mapped_column(Text)
    prompt_version: Mapped[str] = mapped_column(Text)
    settings: Mapped[dict[str, Any]] = mapped_column(JSONB, server_default=text("'{}'"))
    note: Mapped[str | None] = mapped_column(Text)


class GenerationItem(Base):
    """One generated question and what each LLM said about it.

    LLM 2 sees the options shuffled: ``llm2_option_order`` holds the original
    labels in the order shown, ``llm2_choice`` the shuffled label it picked and
    ``llm2_answer`` that pick mapped back to the original option. Only
    disagreements get a ``human_label`` (D8).
    """

    __tablename__ = "generation_items"
    __table_args__ = (
        CheckConstraint("kind IN ('new', 'variant')", name="kind"),
        CheckConstraint(f"human_label IN ({_HUMAN_LABELS_SQL})", name="human_label"),
        CheckConstraint("human_label IS NULL OR NOT agreed", name="human_label_disagreed"),
        Index("generation_items_run_idx", "run_id", "subject_id", "topic_id"),
    )

    id: Mapped[int] = mapped_column(BigInteger, Identity(always=True), primary_key=True)
    run_id: Mapped[str] = mapped_column(Text, ForeignKey("generation_runs.id"))
    question_id: Mapped[str] = mapped_column(Text, ForeignKey("questions.id"), unique=True)
    subject_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("subjects.id"))
    topic_id: Mapped[int] = mapped_column(Integer, ForeignKey("topics.id"))
    kind: Mapped[str] = mapped_column(Text)  # 'new' | 'variant'
    variant_of: Mapped[str | None] = mapped_column(Text, ForeignKey("questions.id"))
    passage_id: Mapped[str | None] = mapped_column(Text, ForeignKey("passages.id"))
    attempt: Mapped[int] = mapped_column(SmallInteger, server_default=text("1"))
    llm1_key: Mapped[str] = mapped_column(CHAR(1))
    llm2_option_order: Mapped[list[str]] = mapped_column(ARRAY(Text))
    llm2_choice: Mapped[str | None] = mapped_column(CHAR(1))
    llm2_answer: Mapped[str | None] = mapped_column(CHAR(1))
    agreed: Mapped[bool] = mapped_column(Boolean)
    human_label: Mapped[str | None] = mapped_column(Text)
    human_answer: Mapped[str | None] = mapped_column(CHAR(1))
    human_note: Mapped[str | None] = mapped_column(Text)
    labelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))


class Fallback(Base):
    """The bank question that replaced one flagged generated question."""

    __tablename__ = "fallbacks"

    id: Mapped[int] = mapped_column(BigInteger, Identity(always=True), primary_key=True)
    run_id: Mapped[str] = mapped_column(Text, ForeignKey("generation_runs.id"))
    flagged_item_id: Mapped[int] = mapped_column(
        BigInteger, ForeignKey("generation_items.id"), unique=True
    )
    bank_question_id: Mapped[str] = mapped_column(Text, ForeignKey("questions.id"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class RunBankItem(Base):
    """A figure question a run took straight from the bank (not a fallback)."""

    __tablename__ = "run_bank_items"
    __table_args__ = (CheckConstraint("reason IN ('figure', 'picture_passage')", name="reason"),)

    run_id: Mapped[str] = mapped_column(Text, ForeignKey("generation_runs.id"), primary_key=True)
    question_id: Mapped[str] = mapped_column(Text, ForeignKey("questions.id"), primary_key=True)
    reason: Mapped[str] = mapped_column(Text)  # 'figure' | 'picture_passage'
