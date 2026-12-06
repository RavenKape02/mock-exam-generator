"""drop seen_questions_recent_idx

Revision ID: 0018
Revises: 0017
Create Date: 2026-12-05

No query filters or sorts ``seen_questions`` by ``(user_id, last_seen_at)``:
the builder joins on the primary key and ranks staleness in Python. The index
only cost a second index write per seen row on every submit, and because it
covers ``last_seen_at`` (which every re-seen upsert sets) it ruled out HOT
updates. The table is small, so a plain ``DROP INDEX`` is fine.
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0018"
down_revision: str | Sequence[str] | None = "0017"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.drop_index("seen_questions_recent_idx", table_name="seen_questions")


def downgrade() -> None:
    op.create_index("seen_questions_recent_idx", "seen_questions", ["user_id", "last_seen_at"])
