"""seen questions

Revision ID: 0013
Revises: 0012
Create Date: 2026-12-05

Which questions each user has seen in a submitted exam, and when last. The
builder prefers unseen questions and falls back to the least recently seen.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0013"
down_revision: str | Sequence[str] | None = "0012"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "seen_questions",
        sa.Column(
            "user_id",
            sa.Text(),
            sa.ForeignKey("users.clerk_id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("question_id", sa.Text(), sa.ForeignKey("questions.id"), primary_key=True),
        sa.Column("first_seen_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("last_seen_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("times_seen", sa.Integer(), server_default=sa.text("1"), nullable=False),
        sa.CheckConstraint("times_seen >= 1", name="times_seen"),
    )
    op.create_index("seen_questions_recent_idx", "seen_questions", ["user_id", "last_seen_at"])


def downgrade() -> None:
    op.drop_index("seen_questions_recent_idx", table_name="seen_questions")
    op.drop_table("seen_questions")
