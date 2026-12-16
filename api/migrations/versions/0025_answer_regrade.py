"""answer regrade

Revision ID: 0025
Revises: 0024
Create Date: 2026-12-15

When an admin (or a bank reload) changes a question's key, past answers to it
are re-graded: ``answers.original_key`` keeps the key the answer was first
graded with and ``regraded_at`` says when it changed. Both are NULL when the
answer was never re-graded, or when the key went back to the original; the
``regraded`` CHECK keeps them set or unset together. ``exams.regraded_at``
marks a finished exam with any re-graded answer, for the note on its results.

Every new column is nullable, so adding them is a metadata change. No index:
a re-grade finds answers through ``exam_items_question_idx`` and then the
answers primary key.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0025"
down_revision: str | Sequence[str] | None = "0024"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column("answers", sa.Column("original_key", sa.CHAR(1), nullable=True))
    op.add_column("answers", sa.Column("regraded_at", sa.DateTime(timezone=True), nullable=True))
    op.create_check_constraint(
        "regraded", "answers", "(original_key IS NULL) = (regraded_at IS NULL)"
    )
    op.add_column("exams", sa.Column("regraded_at", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column("exams", "regraded_at")
    op.drop_constraint("regraded", "answers", type_="check")
    op.drop_column("answers", "regraded_at")
    op.drop_column("answers", "original_key")
