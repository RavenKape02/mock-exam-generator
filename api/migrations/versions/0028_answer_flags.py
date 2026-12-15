"""answer flags

Revision ID: 0028
Revises: 0027
Create Date: 2026-12-15

``answers.flagged`` keeps the flags a student set while taking the exam, so
they survive the submit and the review can filter by them. Before this, flags
lived only in ``exams.progress``, which a submit clears, so every existing
answer starts unflagged: those flags are gone.

A constant default, so adding the column is a metadata change.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0028"
down_revision: str | Sequence[str] | None = "0027"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "answers",
        sa.Column("flagged", sa.Boolean(), server_default=sa.text("false"), nullable=False),
    )


def downgrade() -> None:
    op.drop_column("answers", "flagged")
