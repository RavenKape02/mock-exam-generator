"""question reports

Revision ID: 0019
Revises: 0018
Create Date: 2026-12-06

A student who thinks a question or its key is wrong reports it from the review
of their own submitted exam; admins resolve or dismiss the report.

``reporter_id`` cascades from ``users`` so deleting an account deletes its
reports, and the composite key to ``exam_items`` ties every report to an item
of an exam (which cascades from ``exams`` in turn). A report written while the
account is being deleted fails its foreign key check instead of outliving the
account. ``resolved_by`` has no foreign key, like ``audit_log.actor_id``.

One open report per student and question: ``question_reports_one_open`` is the
target of the upsert that turns a second report into an update.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0019"
down_revision: str | Sequence[str] | None = "0018"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "question_reports",
        sa.Column("id", sa.BigInteger(), sa.Identity(always=True), primary_key=True),
        sa.Column("question_id", sa.Text(), sa.ForeignKey("questions.id"), nullable=False),
        sa.Column(
            "reporter_id",
            sa.Text(),
            sa.ForeignKey("users.clerk_id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("exam_id", postgresql.UUID(), nullable=False),
        sa.Column("position", sa.SmallInteger(), nullable=False),
        sa.Column("reason", sa.Text(), nullable=False),
        sa.Column("note", sa.Text(), nullable=True),
        sa.Column("status", sa.Text(), server_default=sa.text("'open'"), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("resolved_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("resolved_by", sa.Text(), nullable=True),
        sa.Column("resolution_note", sa.Text(), nullable=True),
        sa.ForeignKeyConstraint(
            ["exam_id", "position"],
            ["exam_items.exam_id", "exam_items.position"],
            ondelete="CASCADE",
        ),
        sa.CheckConstraint(
            "reason IN ('answer_key_wrong', 'question_error', 'unclear', 'figure_problem', "
            "'other')",
            name="reason",
        ),
        sa.CheckConstraint("status IN ('open', 'resolved', 'dismissed')", name="status"),
        sa.CheckConstraint("char_length(note) <= 500", name="note"),
        sa.CheckConstraint("char_length(resolution_note) <= 1000", name="resolution_note"),
        sa.CheckConstraint(
            "(status = 'open') = (resolved_at IS NULL AND resolved_by IS NULL)",
            name="resolved",
        ),
    )
    # The admin queue filters on status and pages newest first by id (ids rise with created_at).
    op.create_index(
        "question_reports_queue_idx",
        "question_reports",
        ["status", sa.text("id DESC")],
    )
    op.create_index("question_reports_question_idx", "question_reports", ["question_id", "status"])
    op.create_index(
        "question_reports_one_open",
        "question_reports",
        ["reporter_id", "question_id"],
        unique=True,
        postgresql_where=sa.text("status = 'open'"),
    )
    # The two cascades look reports up by account and by exam item.
    op.create_index("question_reports_reporter_idx", "question_reports", ["reporter_id"])
    op.create_index("question_reports_exam_idx", "question_reports", ["exam_id", "position"])


def downgrade() -> None:
    op.drop_index("question_reports_exam_idx", table_name="question_reports")
    op.drop_index("question_reports_reporter_idx", table_name="question_reports")
    op.drop_index("question_reports_one_open", table_name="question_reports")
    op.drop_index("question_reports_question_idx", table_name="question_reports")
    op.drop_index("question_reports_queue_idx", table_name="question_reports")
    op.drop_table("question_reports")
