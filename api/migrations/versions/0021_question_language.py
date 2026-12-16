"""question language

Revision ID: 0021
Revises: 0020
Create Date: 2026-12-15

Each question says which language its stem and options are written in, so the
app can mark Filipino questions with ``lang="fil"`` and screen readers read
them with Filipino sounds. The bank loader owns the value; existing rows get
``fil`` when their topic is one of the ``filipino-*`` topics, the same rule
the loader falls back on. A constant default keeps the new column a metadata
change, and the backfill touches only those few rows.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0021"
down_revision: str | Sequence[str] | None = "0020"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "questions",
        sa.Column("language", sa.Text(), server_default=sa.text("'en'"), nullable=False),
    )
    op.create_check_constraint("language", "questions", "language IN ('en', 'fil')")
    op.execute(
        "UPDATE questions q SET language = 'fil' FROM topics t "
        "WHERE t.id = q.topic_id AND t.slug LIKE 'filipino-%'"
    )


def downgrade() -> None:
    op.drop_constraint("language", "questions", type_="check")
    op.drop_column("questions", "language")
