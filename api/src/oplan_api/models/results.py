"""Results written at grading time: scores, topic results and seen questions."""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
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
    """A question a user has seen in a submitted exam (abandoned exams do not count).

    The builder prefers unseen questions, then the least recently seen.
    """

    __tablename__ = "seen_questions"
    __table_args__ = (
        CheckConstraint("times_seen >= 1", name="times_seen"),
        Index("seen_questions_recent_idx", "user_id", "last_seen_at"),
    )

    user_id: Mapped[str] = mapped_column(
        Text, ForeignKey("users.clerk_id", ondelete="CASCADE"), primary_key=True
    )
    question_id: Mapped[str] = mapped_column(Text, ForeignKey("questions.id"), primary_key=True)
    first_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    last_seen_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    times_seen: Mapped[int] = mapped_column(Integer, server_default=text("1"))
