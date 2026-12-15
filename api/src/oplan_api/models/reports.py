"""Students' reports of a wrong or unclear question, and what an admin did about them."""

from __future__ import annotations

import uuid
from datetime import datetime

from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    ForeignKeyConstraint,
    Identity,
    Index,
    SmallInteger,
    Text,
    func,
    text,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from oplan_api.models.base import Base

# Why a student reports a question (the web app words them for students).
REPORT_REASONS = ("answer_key_wrong", "question_error", "unclear", "figure_problem", "other")
REPORT_STATUSES = ("open", "resolved", "dismissed")
NOTE_MAX = 500
RESOLUTION_NOTE_MAX = 1000

_REASONS_SQL = ", ".join(f"'{reason}'" for reason in REPORT_REASONS)
_STATUSES_SQL = ", ".join(f"'{status}'" for status in REPORT_STATUSES)


class QuestionReport(Base):
    """One student's report on a question of their own exam.

    A report is made from the review of a submitted exam, or during a mock or
    practice session still being taken (never from a discarded one). While the
    exam is being taken, ``answer_key_wrong`` is accepted only for a practice
    item already locked with Check, since only then has the student seen the
    key. A report made during an exam that is later discarded keeps its item
    link, as exams are not deleted on discard.

    ``exam_id`` and ``position`` name the exam item it came from; the report is
    about that item's ``question_id``. A student has at most one open report
    per question (``question_reports_one_open``): reporting again changes its
    reason and note. Deleting the account deletes its reports (``reporter_id``
    cascades), and so does deleting the exam. Resolving or dismissing a report
    never changes the question; an admin edits it separately.

    The reporter sees their latest report on each question, open or closed,
    on the review and in "Your reports". The exam paper shows only their open
    report, as reason, note and date (``PaperReport``). ``resolution_note`` is shown to them
    only when ``note_shown`` is true (set when an admin closes the report with
    a note; older notes were written for admins only) and the report's own exam
    is done, so a note never reaches an exam still being taken. ``fixed`` says
    the report was resolved because the question was fixed; reports resolved
    before it existed may have been resolved with nothing wrong, so they stay
    false and the student reads "checked" rather than "fixed".
    """

    __tablename__ = "question_reports"
    __table_args__ = (
        ForeignKeyConstraint(
            ["exam_id", "position"],
            ["exam_items.exam_id", "exam_items.position"],
            ondelete="CASCADE",
        ),
        CheckConstraint(f"reason IN ({_REASONS_SQL})", name="reason"),
        CheckConstraint(f"status IN ({_STATUSES_SQL})", name="status"),
        CheckConstraint(f"char_length(note) <= {NOTE_MAX}", name="note"),
        CheckConstraint(
            f"char_length(resolution_note) <= {RESOLUTION_NOTE_MAX}", name="resolution_note"
        ),
        CheckConstraint(
            "(status = 'open') = (resolved_at IS NULL AND resolved_by IS NULL)", name="resolved"
        ),
        CheckConstraint("NOT fixed OR status = 'resolved'", name="fixed"),
        # The admin queue: one status, newest first, paged by id (ids rise with created_at).
        Index("question_reports_queue_idx", "status", text("id DESC")),
        Index("question_reports_question_idx", "question_id", "status"),
        Index(
            "question_reports_one_open",
            "reporter_id",
            "question_id",
            unique=True,
            postgresql_where=text("status = 'open'"),
        ),
        Index("question_reports_reporter_idx", "reporter_id"),
        Index("question_reports_exam_idx", "exam_id", "position"),
    )

    id: Mapped[int] = mapped_column(BigInteger, Identity(always=True), primary_key=True)
    # No ON DELETE: questions are never hard-deleted.
    question_id: Mapped[str] = mapped_column(Text, ForeignKey("questions.id"))
    reporter_id: Mapped[str] = mapped_column(Text, ForeignKey("users.clerk_id", ondelete="CASCADE"))
    exam_id: Mapped[uuid.UUID] = mapped_column(UUID)
    position: Mapped[int] = mapped_column(SmallInteger)
    reason: Mapped[str] = mapped_column(Text)
    note: Mapped[str | None] = mapped_column(Text)
    status: Mapped[str] = mapped_column(Text, server_default=text("'open'"))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    resolved_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    # The admin's Clerk id, with no foreign key (like audit_log.actor_id).
    resolved_by: Mapped[str | None] = mapped_column(Text)
    resolution_note: Mapped[str | None] = mapped_column(Text)
    # Whether the reporter may read resolution_note (see the class docstring).
    note_shown: Mapped[bool] = mapped_column(Boolean, server_default=text("false"))
    # Resolved because the question was fixed (see the class docstring).
    fixed: Mapped[bool] = mapped_column(Boolean, server_default=text("false"))
