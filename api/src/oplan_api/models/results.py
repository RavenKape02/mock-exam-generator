"""Results written at grading time: scores, topic results and seen questions."""

from __future__ import annotations

import uuid

from sqlalchemy import CheckConstraint, ForeignKey, Index, Integer, SmallInteger, Text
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
