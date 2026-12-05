"""answers

Revision ID: 0011
Revises: 0010
Create Date: 2026-12-05

One graded answer per exam item, blanks included (``chosen`` NULL). The key at
grading time is copied into ``key``, so a later fix to a question's key does
not silently change old scores.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0011"
down_revision: str | Sequence[str] | None = "0010"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "answers",
        sa.Column("exam_id", postgresql.UUID(), primary_key=True),
        sa.Column("position", sa.SmallInteger(), primary_key=True),
        sa.Column("question_id", sa.Text(), sa.ForeignKey("questions.id"), nullable=False),
        sa.Column("chosen", sa.CHAR(1), nullable=True),
        sa.Column("key", sa.CHAR(1), nullable=False),
        sa.Column("is_correct", sa.Boolean(), nullable=False),
        sa.ForeignKeyConstraint(
            ["exam_id", "position"],
            ["exam_items.exam_id", "exam_items.position"],
            ondelete="CASCADE",
        ),
        sa.CheckConstraint("chosen ~ '^[A-E]$'", name="chosen"),
    )


def downgrade() -> None:
    op.drop_table("answers")
