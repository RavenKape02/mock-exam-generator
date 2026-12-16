"""users_created_idx

Revision ID: 0023
Revises: 0022
Create Date: 2026-12-15

The admin account list shows the newest sign-ups first and pages by a
``(created_at, clerk_id)`` keyset. Without an index each page sorts the whole
``users`` table. ``last_active_at`` stays unindexed, so the activity bump on
each request can still be a HOT update. It is a plain ``CREATE INDEX``, not
``CONCURRENTLY``: the upgrade runs in one transaction and ``users`` is small.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0023"
down_revision: str | Sequence[str] | None = "0022"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_index(
        "users_created_idx",
        "users",
        [sa.text("created_at DESC"), sa.text("clerk_id DESC")],
    )


def downgrade() -> None:
    op.drop_index("users_created_idx", table_name="users")
