"""users

Revision ID: 0007
Revises: 0006
Create Date: 2026-12-05

Only the Clerk user id is stored: no name, email or profile copy (Ch 3,
Ethics and privacy; RA 10173). The browser reads the email from clerk-js.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0007"
down_revision: str | Sequence[str] | None = "0006"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "users",
        sa.Column("clerk_id", sa.Text(), primary_key=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "last_active_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("default_count", sa.SmallInteger(), server_default=sa.text("60"), nullable=False),
        sa.Column(
            "timer_on_by_default", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column("is_test_account", sa.Boolean(), server_default=sa.text("false"), nullable=False),
        sa.CheckConstraint("clerk_id ~ '^user_[A-Za-z0-9]+$'", name="clerk_id"),
        sa.CheckConstraint("default_count IN (10, 20, 30, 40, 50, 60)", name="default_count"),
    )


def downgrade() -> None:
    op.drop_table("users")
