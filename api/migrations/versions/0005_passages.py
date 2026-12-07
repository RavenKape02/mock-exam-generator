"""passages

Revision ID: 0005
Revises: 0004
Create Date: 2026-12-05

Reading passages shared by a group of questions. Bank ids are kept.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0005"
down_revision: str | Sequence[str] | None = "0004"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "passages",
        sa.Column("id", sa.Text(), primary_key=True),
        sa.Column("subject_id", sa.SmallInteger(), sa.ForeignKey("subjects.id"), nullable=False),
        sa.Column("source_id", sa.Integer(), sa.ForeignKey("sources.id"), nullable=True),
        sa.Column("title", sa.Text(), nullable=True),
        sa.Column("language", sa.Text(), nullable=True),
        sa.Column("text", sa.Text(), nullable=False),
        sa.CheckConstraint("language IN ('en', 'fil')", name="language"),
    )
    op.create_index("passages_subject_idx", "passages", ["subject_id"])


def downgrade() -> None:
    op.drop_index("passages_subject_idx", table_name="passages")
    op.drop_table("passages")
