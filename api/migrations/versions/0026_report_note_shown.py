"""report note shown

Revision ID: 0026
Revises: 0025
Create Date: 2026-12-15

``question_reports.note_shown`` says the admin's resolution note was written
for the student to see. Closing a report with a note sets it from now on.
Notes written before this were meant for admins only, so every existing row
starts false and keeps its note hidden from the student.

A constant default, so adding the column is a metadata change.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0026"
down_revision: str | Sequence[str] | None = "0025"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "question_reports",
        sa.Column("note_shown", sa.Boolean(), server_default=sa.text("false"), nullable=False),
    )


def downgrade() -> None:
    op.drop_column("question_reports", "note_shown")
