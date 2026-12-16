"""report note shown

Revision ID: 0026
Revises: 0025
Create Date: 2026-12-15

``question_reports.note_shown`` says the admin's resolution note was written
for the student to see. Closing a report with a note sets it from now on.
Notes written before this were meant for admins only, so every existing row
starts false and keeps its note hidden from the student.

``question_reports.fixed`` says an admin resolved the report because the
question was fixed. Closing a report sets it from now on. Before this, admins
also resolved reports on questions that were right as they were, so every
existing row starts false and the student reads "checked", never "fixed". The
``fixed`` CHECK allows it only on a resolved report.

Constant defaults, so adding the columns is a metadata change.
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
    op.add_column(
        "question_reports",
        sa.Column("fixed", sa.Boolean(), server_default=sa.text("false"), nullable=False),
    )
    op.create_check_constraint("fixed", "question_reports", "NOT fixed OR status = 'resolved'")


def downgrade() -> None:
    op.drop_constraint("fixed", "question_reports", type_="check")
    op.drop_column("question_reports", "fixed")
    op.drop_column("question_reports", "note_shown")
