"""exams and exam sections

Revision ID: 0009
Revises: 0008
Create Date: 2026-12-05

An exam is charged to the daily limit when it starts. A user has at most one
exam in progress (``exams_one_in_progress``): they resume it or abandon it.
Only a submitted exam (``status = 'done'``) marks its questions as seen.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0009"
down_revision: str | Sequence[str] | None = "0008"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "exams",
        sa.Column(
            "id", postgresql.UUID(), server_default=sa.text("gen_random_uuid()"), primary_key=True
        ),
        sa.Column(
            "user_id",
            sa.Text(),
            sa.ForeignKey("users.clerk_id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("level_id", sa.SmallInteger(), sa.ForeignKey("levels.id"), nullable=False),
        sa.Column("type", sa.Text(), nullable=False),
        sa.Column("subject_id", sa.SmallInteger(), sa.ForeignKey("subjects.id"), nullable=True),
        sa.Column("per_subject", sa.SmallInteger(), nullable=False),
        sa.Column("timed", sa.Boolean(), nullable=False),
        sa.Column("status", sa.Text(), server_default=sa.text("'in_progress'"), nullable=False),
        sa.Column("question_count", sa.SmallInteger(), nullable=False),
        sa.Column("seed", sa.BigInteger(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("submitted_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("abandoned_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("submit_reason", sa.Text(), nullable=True),
        sa.Column("ms_left", sa.Integer(), nullable=True),
        sa.Column("progress", postgresql.JSONB(), server_default=sa.text("'{}'"), nullable=False),
        sa.Column("progress_saved_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint("type IN ('full', 'subject')", name="type"),
        sa.CheckConstraint("per_subject IN (10, 20, 30, 40, 50, 60)", name="per_subject"),
        sa.CheckConstraint("status IN ('in_progress', 'done', 'abandoned')", name="status"),
        sa.CheckConstraint("question_count > 0", name="question_count"),
        sa.CheckConstraint("submit_reason IN ('submit', 'time-up')", name="submit_reason"),
        sa.CheckConstraint("ms_left >= 0", name="ms_left"),
        sa.CheckConstraint("(type = 'subject') = (subject_id IS NOT NULL)", name="subject_id"),
        sa.CheckConstraint("(status = 'done') = (submitted_at IS NOT NULL)", name="submitted_at"),
        sa.CheckConstraint(
            "(status = 'abandoned') = (abandoned_at IS NOT NULL)", name="abandoned_at"
        ),
    )
    op.create_index("exams_user_idx", "exams", ["user_id", sa.text("created_at DESC")])
    op.create_index(
        "exams_one_in_progress",
        "exams",
        ["user_id"],
        unique=True,
        postgresql_where=sa.text("status = 'in_progress'"),
    )
    op.create_table(
        "exam_sections",
        sa.Column(
            "exam_id",
            postgresql.UUID(),
            sa.ForeignKey("exams.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("position", sa.SmallInteger(), primary_key=True),
        sa.Column("subject_id", sa.SmallInteger(), sa.ForeignKey("subjects.id"), nullable=False),
        sa.Column("question_count", sa.SmallInteger(), nullable=False),
        sa.Column("minutes", sa.SmallInteger(), nullable=False),
        sa.UniqueConstraint("exam_id", "subject_id"),
    )


def downgrade() -> None:
    op.drop_table("exam_sections")
    op.drop_index("exams_one_in_progress", table_name="exams")
    op.drop_index("exams_user_idx", table_name="exams")
    op.drop_table("exams")
