"""Exams as built and taken: the exam, its sections, items and answers."""

from __future__ import annotations

import uuid
from datetime import datetime
from typing import Any

from sqlalchemy import (
    CHAR,
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Index,
    Integer,
    SmallInteger,
    Text,
    UniqueConstraint,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB, UUID
from sqlalchemy.orm import Mapped, mapped_column

from oplan_api.models.base import Base
from oplan_api.models.users import QUESTION_COUNTS_SQL


class Exam(Base):
    """One exam a user started.

    The daily limit is charged when it starts. ``exams_one_in_progress`` allows
    a single in-progress exam per user (resume or abandon). Only a submit sets
    ``status = 'done'`` and marks all its questions as seen; an abandoned exam
    marks only what was answered, flagged or open (a practice Check marks its
    item at once). The timer runs on the client; the server keeps the start
    (``created_at``) and submit times, never lets the time left go back up,
    and charges the time that passes while the page keeps saving
    (``services/progress.py`` ``server_ms_left``). ``timer_interrupted`` marks
    a timed exam whose time limit did not hold all the way: the timer was
    turned off, or the clock was held past zero.

    ``mode`` is ``'mock'`` or ``'practice'``. A practice session is untimed and
    has at most 30 questions. ``source`` says how it was built (``'fresh'`` or
    ``'mistakes'``) and is set for practice only. A fresh practice of one
    subject can keep to one ``topic_id`` of that subject (composite foreign
    key). A mistakes practice names the exam it came from in ``from_exam_id``,
    or leaves it NULL for mistakes across the level; deleting that exam keeps
    the practice and clears the link (``exams_from_exam_idx`` serves the SET
    NULL). In practice a checked answer writes its ``answers`` row before
    submit.
    """

    __tablename__ = "exams"
    __table_args__ = (
        CheckConstraint("type IN ('full', 'subject')", name="type"),
        CheckConstraint(f"per_subject IN ({QUESTION_COUNTS_SQL})", name="per_subject"),
        CheckConstraint("status IN ('in_progress', 'done', 'abandoned')", name="status"),
        CheckConstraint("question_count > 0", name="question_count"),
        CheckConstraint("submit_reason IN ('submit', 'time-up')", name="submit_reason"),
        CheckConstraint("ms_left >= 0", name="ms_left"),
        CheckConstraint("(type = 'subject') = (subject_id IS NOT NULL)", name="subject_id"),
        CheckConstraint("(status = 'done') = (submitted_at IS NOT NULL)", name="submitted_at"),
        CheckConstraint("(status = 'abandoned') = (abandoned_at IS NOT NULL)", name="abandoned_at"),
        CheckConstraint("mode IN ('mock', 'practice')", name="mode"),
        CheckConstraint("source IN ('fresh', 'mistakes')", name="source"),
        CheckConstraint("(mode = 'practice') = (source IS NOT NULL)", name="practice_source"),
        CheckConstraint("mode = 'mock' OR NOT timed", name="practice_untimed"),
        CheckConstraint("mode = 'mock' OR per_subject <= 30", name="practice_count"),
        CheckConstraint(
            "topic_id IS NULL OR (mode = 'practice' AND source = 'fresh' AND type = 'subject')",
            name="topic",
        ),
        CheckConstraint(
            "from_exam_id IS NULL OR (mode = 'practice' AND source = 'mistakes')", name="from_exam"
        ),
        # The topic must belong to the exam's subject (topics is UNIQUE on (id, subject_id)).
        ForeignKeyConstraint(["topic_id", "subject_id"], ["topics.id", "topics.subject_id"]),
        Index("exams_user_idx", "user_id", text("created_at DESC")),
        # Finished exams at one level, newest first: dashboard, progress, previous score.
        Index(
            "exams_done_idx",
            "user_id",
            "level_id",
            text("submitted_at DESC"),
            text("id DESC"),
            postgresql_where=text("status = 'done'"),
        ),
        Index(
            "exams_one_in_progress",
            "user_id",
            unique=True,
            postgresql_where=text("status = 'in_progress'"),
        ),
        # Serves ON DELETE SET NULL on from_exam_id; most exams have none.
        Index(
            "exams_from_exam_idx",
            "from_exam_id",
            postgresql_where=text("from_exam_id IS NOT NULL"),
        ),
    )

    id: Mapped[uuid.UUID] = mapped_column(
        UUID, primary_key=True, server_default=func.gen_random_uuid()
    )
    user_id: Mapped[str] = mapped_column(Text, ForeignKey("users.clerk_id", ondelete="CASCADE"))
    level_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("levels.id"))
    type: Mapped[str] = mapped_column(Text)  # 'full' | 'subject'
    subject_id: Mapped[int | None] = mapped_column(SmallInteger, ForeignKey("subjects.id"))
    per_subject: Mapped[int] = mapped_column(SmallInteger)
    timed: Mapped[bool] = mapped_column(Boolean)  # timer on when the exam started
    status: Mapped[str] = mapped_column(Text, server_default=text("'in_progress'"))
    question_count: Mapped[int] = mapped_column(SmallInteger)
    seed: Mapped[int] = mapped_column(BigInteger)  # RNG seed used to pick and order
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    submitted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    abandoned_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    submit_reason: Mapped[str | None] = mapped_column(Text)  # 'submit' | 'time-up'
    ms_left: Mapped[int | None] = mapped_column(Integer)
    # {answers, flags, current, startedSubjects, timerOn}, saved while the exam runs, plus the
    # server's own ``writer`` and ``clockOverMs`` entries (services/progress.py).
    progress: Mapped[dict[str, Any]] = mapped_column(JSONB, server_default=text("'{}'"))
    progress_saved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    timer_interrupted: Mapped[bool] = mapped_column(Boolean, server_default=text("false"))
    # Set when an answer in this finished exam was re-graded after a key fix.
    regraded_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    mode: Mapped[str] = mapped_column(Text, server_default=text("'mock'"))  # 'mock' | 'practice'
    source: Mapped[str | None] = mapped_column(Text)  # 'fresh' | 'mistakes'; practice only
    topic_id: Mapped[int | None] = mapped_column(Integer)  # fresh practice of one topic
    from_exam_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID, ForeignKey("exams.id", ondelete="SET NULL")
    )


class ExamSection(Base):
    """One subject block of an exam, in the order it is taken."""

    __tablename__ = "exam_sections"
    __table_args__ = (UniqueConstraint("exam_id", "subject_id"),)

    exam_id: Mapped[uuid.UUID] = mapped_column(
        UUID, ForeignKey("exams.id", ondelete="CASCADE"), primary_key=True
    )
    position: Mapped[int] = mapped_column(SmallInteger, primary_key=True)
    subject_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("subjects.id"))
    question_count: Mapped[int] = mapped_column(SmallInteger)
    minutes: Mapped[int] = mapped_column(SmallInteger)


class ExamItem(Base):
    """One question of an exam, at a fixed position.

    ``position`` is the 0-based index across the exam and ``number`` the stable
    1-based number the student sees. ``topic_id`` is a snapshot from build time.
    ``is_repeat`` marks a question picked by the least-recently-seen fallback.
    """

    __tablename__ = "exam_items"
    __table_args__ = (
        UniqueConstraint("exam_id", "number"),
        UniqueConstraint("exam_id", "question_id"),
        ForeignKeyConstraint(
            ["exam_id", "section_position"],
            ["exam_sections.exam_id", "exam_sections.position"],
        ),
        Index("exam_items_question_idx", "question_id"),
    )

    exam_id: Mapped[uuid.UUID] = mapped_column(
        UUID, ForeignKey("exams.id", ondelete="CASCADE"), primary_key=True
    )
    position: Mapped[int] = mapped_column(SmallInteger, primary_key=True)
    number: Mapped[int] = mapped_column(SmallInteger)
    section_position: Mapped[int] = mapped_column(SmallInteger)
    subject_id: Mapped[int] = mapped_column(SmallInteger, ForeignKey("subjects.id"))
    topic_id: Mapped[int] = mapped_column(Integer, ForeignKey("topics.id"))
    # No ON DELETE: questions are never hard-deleted, so reviews keep loading.
    question_id: Mapped[str] = mapped_column(Text, ForeignKey("questions.id"))
    passage_id: Mapped[str | None] = mapped_column(Text, ForeignKey("passages.id"))
    is_repeat: Mapped[bool] = mapped_column(Boolean, server_default=text("false"))


class Answer(Base):
    """A graded answer to one exam item. ``chosen`` is NULL when left blank.

    ``key`` is the key the answer is graded with, kept on the row so an edit to
    the question cannot change the score by accident. When a key is corrected
    and the answer re-graded, ``original_key`` keeps the key it was first
    graded with and ``regraded_at`` says when; both are NULL when it was never
    re-graded or the key went back to the original.

    Rows are written at submit, except in practice: Check writes the row of a
    checked item at once (``checked_at`` set), so rows can exist for an
    in-progress practice exam, and submit keeps them. Any statistic over
    answers must therefore join ``exams`` and filter ``status = 'done'``.

    ``flagged`` keeps the student's flag on the item, set at submit (checked
    rows too), so the review can show and filter flagged questions.
    """

    __tablename__ = "answers"
    __table_args__ = (
        ForeignKeyConstraint(
            ["exam_id", "position"],
            ["exam_items.exam_id", "exam_items.position"],
            ondelete="CASCADE",
        ),
        CheckConstraint("chosen ~ '^[A-E]$'", name="chosen"),
        CheckConstraint("(original_key IS NULL) = (regraded_at IS NULL)", name="regraded"),
    )

    exam_id: Mapped[uuid.UUID] = mapped_column(UUID, primary_key=True)
    position: Mapped[int] = mapped_column(SmallInteger, primary_key=True)
    question_id: Mapped[str] = mapped_column(Text, ForeignKey("questions.id"))
    chosen: Mapped[str | None] = mapped_column(CHAR(1))
    key: Mapped[str] = mapped_column(CHAR(1))
    is_correct: Mapped[bool] = mapped_column(Boolean)
    original_key: Mapped[str | None] = mapped_column(CHAR(1))
    regraded_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    # Set when a practice Check locked this answer before submit.
    checked_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    # The student's flag on this item when the exam was submitted.
    flagged: Mapped[bool] = mapped_column(Boolean, server_default=text("false"))
