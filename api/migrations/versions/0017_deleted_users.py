"""deleted users

Revision ID: 0017
Revises: 0016
Create Date: 2026-12-05

A short-lived tombstone per deleted account. Clerk session tokens stay valid
for about a minute after the account is deleted, and the first request with
one would otherwise re-create the ``users`` row. The API refuses a token whose
Clerk id is here, and drops rows older than a day.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0017"
down_revision: str | Sequence[str] | None = "0016"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "deleted_users",
        sa.Column("clerk_id", sa.Text(), primary_key=True),
        sa.Column(
            "deleted_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
    )


def downgrade() -> None:
    op.drop_table("deleted_users")
