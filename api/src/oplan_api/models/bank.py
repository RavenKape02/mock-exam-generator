"""Bank content: figures, passages and questions."""

from __future__ import annotations

from datetime import datetime

from sqlalchemy import (
    CHAR,
    CheckConstraint,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    Integer,
    SmallInteger,
    Text,
    func,
)
from sqlalchemy import text as sql_text  # `text` is also a Passage column
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column

from oplan_api.models.base import Base


class Figure(Base):
    """A figure image in R2, served from ``FIGURES_BASE_URL`` + ``r2_key``."""

    __tablename__ = "figures"
    __table_args__ = (
        CheckConstraint("width > 0", name="width"),
        CheckConstraint("height > 0", name="height"),
        CheckConstraint("bytes > 0", name="bytes"),
        CheckConstraint(
            "cardinality(variant_widths) <= 4 AND 0 < ALL(variant_widths)", name="variant_widths"
        ),
    )

    # The file's basename without its extension, e.g. 'pisay1-ar-001'.
    id: Mapped[str] = mapped_column(Text, primary_key=True)
    source_id: Mapped[int] = mapped_column(Integer, ForeignKey("sources.id"))
    r2_key: Mapped[str] = mapped_column(Text, unique=True)
    original_path: Mapped[str] = mapped_column(Text)  # relative to BANK_DIR
    source_sha256: Mapped[str] = mapped_column(CHAR(64))  # of the original file
    sha256: Mapped[str] = mapped_column(CHAR(64))  # of the uploaded (resized) bytes
    content_type: Mapped[str] = mapped_column(Text, server_default=sql_text("'image/webp'"))
    width: Mapped[int] = mapped_column(Integer)
    height: Mapped[int] = mapped_column(Integer)
    bytes: Mapped[int] = mapped_column(Integer)
    # The longest alt text among the questions that use the figure.
    alt: Mapped[str | None] = mapped_column(Text)
    uploaded_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    # Widths of the smaller copies in R2, smallest first; empty until uploaded or
    # when the figure is already narrow. Keys come from services.figures.variant_key.
    variant_widths: Mapped[list[int]] = mapped_column(
        ARRAY(SmallInteger), server_default=sql_text("'{}'")
    )


class Passage(Base):
    """A reading passage shared by a group of questions."""

    __tablename__ = "passages"
    __table_args__ = (
        CheckConstraint("language IN ('en', 'fil')", name="language"),
        CheckConstraint("origin IN ('bank', 'generated')", name="origin"),
        Index("passages_subject_idx", "subject_id"),
    )

    id: Mapped[str] = mapped_column(Text, primary_key=True)
    subject_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("subjects.id"))
    source_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("sources.id"))
    title: Mapped[str | None] = mapped_column(Text)
    language: Mapped[str | None] = mapped_column(Text)  # NULL when unknown (college)
    text: Mapped[str] = mapped_column(Text)
    origin: Mapped[str] = mapped_column(Text, server_default=sql_text("'bank'"))
    run_id: Mapped[str | None] = mapped_column(Text, ForeignKey("generation_runs.id"))


class Question(Base):
    """A multiple-choice question from the bank or, later, the batch pipeline.

    ``options`` is a list of ``{"label": "A", "text": "..."}``. ``flags`` and
    ``key`` are never sent to a student in an exam before it is graded; Learn sends
    the key with each question it gives (never one in the student's open exam).
    Questions are never hard-deleted; ``status = 'removed'`` is the admin soft delete.
    """

    __tablename__ = "questions"
    __table_args__ = (
        # The topic must belong to the question's subject.
        ForeignKeyConstraint(["topic_id", "subject_id"], ["topics.id", "topics.subject_id"]),
        CheckConstraint("origin IN ('bank', 'generated')", name="origin"),
        CheckConstraint("key ~ '^[A-E]$'", name="key"),
        CheckConstraint("key_source IN ('printed', 'fixed')", name="key_source"),
        CheckConstraint("status IN ('active', 'inactive', 'flagged', 'removed')", name="status"),
        CheckConstraint("language IN ('en', 'fil')", name="language"),
        CheckConstraint(
            "jsonb_typeof(options) = 'array' AND jsonb_array_length(options) BETWEEN 2 AND 5",
            name="options",
        ),
        CheckConstraint("depends_on IS NULL OR depends_on <> id", name="depends_on"),
        CheckConstraint("(status = 'removed') = (removed_at IS NOT NULL)", name="removed_at"),
        Index(
            "questions_pick_idx",
            "subject_id",
            "topic_id",
            postgresql_where=sql_text("status = 'active'"),
        ),
        Index(
            "questions_passage_idx",
            "passage_id",
            postgresql_where=sql_text("passage_id IS NOT NULL"),
        ),
        Index(
            "questions_depends_idx",
            "depends_on",
            postgresql_where=sql_text("depends_on IS NOT NULL"),
        ),
        Index(
            "questions_figure_idx", "figure_id", postgresql_where=sql_text("figure_id IS NOT NULL")
        ),
        Index("questions_origin_idx", "origin", "subject_id"),
    )

    id: Mapped[str] = mapped_column(Text, primary_key=True)
    origin: Mapped[str] = mapped_column(Text, server_default=sql_text("'bank'"))
    subject_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("subjects.id"))
    topic_id: Mapped[int] = mapped_column(Integer)
    source_id: Mapped[int | None] = mapped_column(
        Integer, ForeignKey("sources.id")
    )  # NULL: generated
    passage_id: Mapped[str | None] = mapped_column(Text, ForeignKey("passages.id"))
    depends_on: Mapped[str | None] = mapped_column(Text, ForeignKey("questions.id"))
    figure_id: Mapped[str | None] = mapped_column(Text, ForeignKey("figures.id"))
    figure_alt: Mapped[str | None] = mapped_column(Text)  # per-question alt override
    section_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("sections.id"))
    subsection: Mapped[str | None] = mapped_column(Text)
    printed_number: Mapped[int | None] = mapped_column(Integer)
    page: Mapped[int | None] = mapped_column(Integer)
    sort_key: Mapped[int] = mapped_column(
        Integer, server_default=sql_text("0")
    )  # order in its file
    stem: Mapped[str] = mapped_column(Text)
    options: Mapped[list[dict[str, str]]] = mapped_column(JSONB)
    key: Mapped[str] = mapped_column(CHAR(1))
    key_source: Mapped[str] = mapped_column(Text, server_default=sql_text("'printed'"))
    explanation: Mapped[str | None] = mapped_column(Text)
    # Language of the stem and options ('en' or 'fil'); the bank owns it.
    language: Mapped[str] = mapped_column(Text, server_default=sql_text("'en'"))
    topic_hint: Mapped[str | None] = mapped_column(Text)
    stimulus_note: Mapped[str | None] = mapped_column(Text)
    flags: Mapped[list[str]] = mapped_column(ARRAY(Text), server_default=sql_text("'{}'"))
    status: Mapped[str] = mapped_column(Text, server_default=sql_text("'active'"))
    inactive_reason: Mapped[str | None] = mapped_column(Text)
    edited_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))  # admin edits
    removed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
