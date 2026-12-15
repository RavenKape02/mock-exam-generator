"""exams_done_idx

Revision ID: 0022
Revises: 0021
Create Date: 2026-12-15

The dashboard, the progress report and the "previous score" lookup all read a
user's finished exams at one level, newest first. ``exams_user_idx`` sorts by
``created_at`` and covers every status, so those reads had to filter and sort
the user's whole history. This partial index holds only ``done`` exams, in the
order the queries ask for (``submitted_at DESC, id DESC``). It is a plain
``CREATE INDEX``, not ``CONCURRENTLY``: the upgrade runs in one transaction and
``exams`` is small.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0022"
down_revision: str | Sequence[str] | None = "0021"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_index(
        "exams_done_idx",
        "exams",
        ["user_id", "level_id", sa.text("submitted_at DESC"), sa.text("id DESC")],
        postgresql_where=sa.text("status = 'done'"),
    )


def downgrade() -> None:
    op.drop_index("exams_done_idx", table_name="exams")
