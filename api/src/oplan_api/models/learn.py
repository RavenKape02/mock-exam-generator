"""Learn: the review list, Quick 5 sets, and the answers and finishes sent from the phone.

Learn has tables of its own, so nothing a student does there changes an exam,
the weak-topic split or the study data. Levels, the streak and the plan are
computed from these rows on read.

The tables are declared in the order an account deletion cascades through them
(the order migration 0031 creates them in). Code that locks rows in more than
one of them keeps to that order (see ``services/user_lock.py``).
"""

from __future__ import annotations

import uuid
from datetime import date, datetime

from sqlalchemy import (
    CHAR,
    Boolean,
    CheckConstraint,
    Date,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    Integer,
    SmallInteger,
    Text,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import ARRAY, UUID
from sqlalchemy.orm import Mapped, mapped_column

from oplan_api.models.base import Base


class ReviewItem(Base):
    """One question a student got wrong, and when it comes back.

    ``stage`` is the rung of the ladder (``services/learn/ladder.py``): 0 to 2
    wait for ``due_on``, 3 is done and has no date. ``last_answer_at`` is the
    answer that last moved the row, so an older answer that arrives late
    changes nothing.
    """

    __tablename__ = "review_items"
    __table_args__ = (
        CheckConstraint("stage BETWEEN 0 AND 3", name="stage"),
        CheckConstraint("(stage = 3) = (due_on IS NULL)", name="due_on"),
        Index(
            "review_items_due_idx",
            "user_id",
            "due_on",
            postgresql_where=text("due_on IS NOT NULL"),
        ),
    )

    user_id: Mapped[str] = mapped_column(
        Text, ForeignKey("users.clerk_id", ondelete="CASCADE"), primary_key=True
    )
    question_id: Mapped[str] = mapped_column(Text, ForeignKey("questions.id"), primary_key=True)
    stage: Mapped[int] = mapped_column(SmallInteger, server_default=text("0"))
    due_on: Mapped[date | None] = mapped_column(Date)
    last_answer_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class QuickSet(Base):
    """A Quick 5 as it was given out: up to five questions of one topic, in player order.

    ``id`` is made on the phone before the first request, so asking again (a
    reload, a lost reply) finds the same set and is not charged twice. ``day``
    is the Manila day it was given out and charged to.
    """

    __tablename__ = "quick_sets"
    __table_args__ = (
        # The topic must belong to the set's subject.
        ForeignKeyConstraint(["topic_id", "subject_id"], ["topics.id", "topics.subject_id"]),
        CheckConstraint("cardinality(question_ids) BETWEEN 1 AND 5", name="question_ids"),
        Index("quick_sets_topic_idx", "user_id", "topic_id", text("created_at DESC")),
    )

    user_id: Mapped[str] = mapped_column(
        Text, ForeignKey("users.clerk_id", ondelete="CASCADE"), primary_key=True
    )
    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True)
    subject_id: Mapped[int] = mapped_column(SmallInteger)
    topic_id: Mapped[int] = mapped_column(Integer)
    question_ids: Mapped[list[str]] = mapped_column(ARRAY(Text))
    day: Mapped[date] = mapped_column(Date)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class LearnAnswer(Base):
    """One answer given in Learn: a review, a Quick 5 question or a lesson step.

    ``id`` is made on the phone, so an answer sent twice is stored once. A bank
    question is graded here from ``chosen``; a lesson step's result comes from
    the phone, because lessons live in the web app. ``answered_at`` is worked
    out from the answer's age, not the phone's clock. The topic is a snapshot
    from when it was answered.
    """

    __tablename__ = "learn_answers"
    __table_args__ = (
        ForeignKeyConstraint(["topic_id", "subject_id"], ["topics.id", "topics.subject_id"]),
        ForeignKeyConstraint(
            ["user_id", "set_id"], ["quick_sets.user_id", "quick_sets.id"], ondelete="CASCADE"
        ),
        CheckConstraint("kind IN ('review', 'quick5', 'lesson')", name="kind"),
        CheckConstraint("chosen ~ '^[A-E]$'", name="chosen"),
        CheckConstraint(
            "(kind = 'lesson') = (lesson_id IS NOT NULL)"
            " AND (kind = 'lesson') = (step_id IS NOT NULL)"
            " AND (kind <> 'lesson') = (question_id IS NOT NULL)"
            " AND (kind <> 'lesson') = (chosen IS NOT NULL)"
            " AND (kind = 'quick5') = (set_id IS NOT NULL)",
            name="shape",
        ),
        # A topic's latest answers, for its level.
        Index(
            "learn_answers_topic_idx",
            "user_id",
            "topic_id",
            text("answered_at DESC"),
            postgresql_where=text("question_id IS NOT NULL"),
        ),
        # A key fix finds every answer to its question.
        Index(
            "learn_answers_question_idx",
            "question_id",
            postgresql_where=text("question_id IS NOT NULL"),
        ),
        # The first answer to each question of a set counts.
        Index(
            "learn_answers_set_idx",
            "user_id",
            "set_id",
            "question_id",
            unique=True,
            postgresql_where=text("set_id IS NOT NULL"),
        ),
    )

    user_id: Mapped[str] = mapped_column(
        Text, ForeignKey("users.clerk_id", ondelete="CASCADE"), primary_key=True
    )
    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True)
    kind: Mapped[str] = mapped_column(Text)  # 'review' | 'quick5' | 'lesson'
    subject_id: Mapped[int] = mapped_column(SmallInteger)
    topic_id: Mapped[int] = mapped_column(Integer)
    question_id: Mapped[str | None] = mapped_column(Text, ForeignKey("questions.id"))
    set_id: Mapped[uuid.UUID | None] = mapped_column(UUID)
    lesson_id: Mapped[str | None] = mapped_column(Text)
    step_id: Mapped[str | None] = mapped_column(Text)
    chosen: Mapped[str | None] = mapped_column(CHAR(1))
    is_correct: Mapped[bool] = mapped_column(Boolean)
    answered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class LearnFinish(Base):
    """A lesson, Quick 5 or Daily review the student finished: one mark for that day.

    A Quick 5's finish uses its set's id, so a set finishes once. A Daily review
    covers the whole level, so it has no topic.
    """

    __tablename__ = "learn_finishes"
    __table_args__ = (
        ForeignKeyConstraint(["topic_id", "subject_id"], ["topics.id", "topics.subject_id"]),
        CheckConstraint("kind IN ('review', 'quick5', 'lesson')", name="kind"),
        CheckConstraint(
            "(kind = 'lesson') = (lesson_id IS NOT NULL)"
            " AND (kind = 'review') = (topic_id IS NULL)"
            " AND (topic_id IS NULL) = (subject_id IS NULL)",
            name="shape",
        ),
        Index("learn_finishes_user_idx", "user_id", text("finished_at DESC")),
    )

    user_id: Mapped[str] = mapped_column(
        Text, ForeignKey("users.clerk_id", ondelete="CASCADE"), primary_key=True
    )
    id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True)
    kind: Mapped[str] = mapped_column(Text)  # 'review' | 'quick5' | 'lesson'
    level_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("levels.id"))
    subject_id: Mapped[int | None] = mapped_column(SmallInteger)
    topic_id: Mapped[int | None] = mapped_column(Integer)
    lesson_id: Mapped[str | None] = mapped_column(Text)
    finished_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
