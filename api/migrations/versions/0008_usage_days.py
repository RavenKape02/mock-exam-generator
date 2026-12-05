"""daily usage

Revision ID: 0008
Revises: 0007
Create Date: 2026-12-05

Questions charged per user per Asia/Manila calendar day (the daily limit).
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0008"
down_revision: str | Sequence[str] | None = "0007"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "usage_days",
        sa.Column(
            "user_id",
            sa.Text(),
            sa.ForeignKey("users.clerk_id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("day", sa.Date(), primary_key=True),
        sa.Column("questions", sa.Integer(), nullable=False),
        sa.CheckConstraint("questions >= 0", name="questions"),
    )


def downgrade() -> None:
    op.drop_table("usage_days")
