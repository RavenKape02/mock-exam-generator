"""subject scores and topic results

Revision ID: 0012
Revises: 0011
Create Date: 2026-12-05

Written once when an exam is graded. ``exam_topic_results.user_id`` is
denormalized so the weak-topic weights (w_t) read one index.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0012"
down_revision: str | Sequence[str] | None = "0011"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "exam_subject_scores",
        sa.Column(
            "exam_id",
            postgresql.UUID(),
            sa.ForeignKey("exams.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("subject_id", sa.SmallInteger(), sa.ForeignKey("subjects.id"), primary_key=True),
        sa.Column("correct", sa.SmallInteger(), nullable=False),
        sa.Column("total", sa.SmallInteger(), nullable=False),
        sa.CheckConstraint("correct >= 0", name="correct"),
        sa.CheckConstraint("total >= correct", name="total"),
    )
    op.create_table(
        "exam_topic_results",
        sa.Column(
            "exam_id",
            postgresql.UUID(),
            sa.ForeignKey("exams.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column(
            "user_id",
            sa.Text(),
            sa.ForeignKey("users.clerk_id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("subject_id", sa.SmallInteger(), sa.ForeignKey("subjects.id"), nullable=False),
        sa.Column("topic_id", sa.Integer(), sa.ForeignKey("topics.id"), primary_key=True),
        sa.Column("correct", sa.SmallInteger(), nullable=False),
        sa.Column("total", sa.SmallInteger(), nullable=False),
        sa.CheckConstraint("correct >= 0", name="correct"),
        sa.CheckConstraint("total >= correct", name="total"),
    )
    op.create_index(
        "exam_topic_results_user_idx",
        "exam_topic_results",
        ["user_id", "subject_id", "topic_id"],
    )


def downgrade() -> None:
    op.drop_index("exam_topic_results_user_idx", table_name="exam_topic_results")
    op.drop_table("exam_topic_results")
    op.drop_table("exam_subject_scores")
