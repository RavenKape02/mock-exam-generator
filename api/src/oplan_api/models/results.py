"""Results written at grading time (scores, topic results, seen questions) and saved questions."""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    Integer,
    SmallInteger,
    Text,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from oplan_api.models.base import Base


class ExamSubjectScore(Base):
    """Correct answers out of the total for one subject of a graded exam."""

    __tablename__ = "exam_subject_scores"
    __table_args__ = (
        CheckConstraint("correct >= 0", name="correct"),
        CheckConstraint("total >= correct", name="total"),
    )

    exam_id: Mapped[uuid.UUID] = mapped_column(
        UUID, ForeignKey("exams.id", ondelete="CASCADE"), primary_key=True
    )
    subject_id: Mapped[int] = mapped_column(
        SmallInteger, ForeignKey("subjects.id"), primary_key=True
    )
    correct: Mapped[int] = mapped_column(SmallInteger)
    total: Mapped[int] = mapped_column(SmallInteger)


class ExamTopicResult(Base):
    """Correct answers out of the total for one topic of a graded exam.

    ``user_id`` is denormalized from the exam so the weak-topic weights (w_t)
    are one index scan.
    """

    __tablename__ = "exam_topic_results"
    __table_args__ = (
        CheckConstraint("correct >= 0", name="correct"),
        CheckConstraint("total >= correct", name="total"),
        Index("exam_topic_results_user_idx", "user_id", "subject_id", "topic_id"),
    )

    exam_id: Mapped[uuid.UUID] = mapped_column(
        UUID, ForeignKey("exams.id", ondelete="CASCADE"), primary_key=True
    )
    user_id: Mapped[str] = mapped_column(Text, ForeignKey("users.clerk_id", ondelete="CASCADE"))
    subject_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("subjects.id"))
    topic_id: Mapped[int] = mapped_column(Integer, ForeignKey("topics.id"), primary_key=True)
    correct: Mapped[int] = mapped_column(SmallInteger)
    total: Mapped[int] = mapped_column(SmallInteger)


class SeenQuestion(Base):
    """A question a user has seen: in a submitted exam, at a practice Check, or at a discard.

    An abandoned exam marks only what was answered, flagged or open. The
    builder prefers unseen questions, then the least recently seen.
    """

    __tablename__ = "seen_questions"
    __table_args__ = (CheckConstraint("times_seen >= 1", name="times_seen"),)

    user_id: Mapped[str] = mapped_column(
        Text, ForeignKey("users.clerk_id", ondelete="CASCADE"), primary_key=True
    )
    question_id: Mapped[str] = mapped_column(Text, ForeignKey("questions.id"), primary_key=True)
    first_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    times_seen: Mapped[int] = mapped_column(Integer, server_default=text("1"))


class SavedQuestion(Base):
    """A question a student saved from the review of one of their submitted exams.

    One row per student and question: saving it again from another exam keeps
    this row, and with it the first exam item (``exam_id``, ``position``), which
    the saved list links to. Deleting the account or that exam deletes the row.
    Questions are never hard-deleted, so a retired question stays saved.
    """

    __tablename__ = "saved_questions"
    __table_args__ = (
        ForeignKeyConstraint(
            ["exam_id", "position"],
            ["exam_items.exam_id", "exam_items.position"],
            ondelete="CASCADE",
        ),
        # The saved list pages newest first: a (created_at, question_id) keyset per user.
        Index(
            "saved_questions_user_idx",
            "user_id",
            text("created_at DESC"),
            text("question_id DESC"),
        ),
        # The exam-item cascade looks rows up by exam item.
        Index("saved_questions_item_idx", "exam_id", "position"),
    )

    user_id: Mapped[str] = mapped_column(
        Text, ForeignKey("users.clerk_id", ondelete="CASCADE"), primary_key=True
    )
    question_id: Mapped[str] = mapped_column(Text, ForeignKey("questions.id"), primary_key=True)
    exam_id: Mapped[uuid.UUID] = mapped_column(UUID)
    position: Mapped[int] = mapped_column(SmallInteger)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=text("now()")
    )
