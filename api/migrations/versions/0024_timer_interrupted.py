"""timer interrupted

Revision ID: 0024
Revises: 0023
Create Date: 2026-12-15

True when a timed exam's time limit did not hold all the way: the student
turned the timer off at some point, or the server found the clock held past
zero while the page kept saving. Results can then label the exam "Time limit
turned off", and study queries can leave such exams out. A constant default
keeps the new column a metadata change.

Old rows get a best-effort backfill: a done timed exam submitted with the
timer off has ``ms_left`` NULL, and an in-progress one has ``timerOn`` false
in its saved progress.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0024"
down_revision: str | Sequence[str] | None = "0023"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "exams",
        sa.Column(
            "timer_interrupted", sa.Boolean(), server_default=sa.text("false"), nullable=False
        ),
    )
    op.execute(
        "UPDATE exams SET timer_interrupted = true WHERE timed AND ("
        "(status = 'done' AND ms_left IS NULL) OR "
        "(status = 'in_progress' AND progress->>'timerOn' = 'false'))"
    )


def downgrade() -> None:
    op.drop_column("exams", "timer_interrupted")
