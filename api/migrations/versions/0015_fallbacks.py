"""fallbacks and run bank items

Revision ID: 0015
Revises: 0014
Create Date: 2026-12-05

A fallback is the bank question that replaces one flagged generated question
(the replacement rate). Figure questions taken straight from the bank go in
``run_bank_items`` instead, so they do not inflate that rate.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0015"
down_revision: str | Sequence[str] | None = "0014"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "fallbacks",
        sa.Column("id", sa.BigInteger(), sa.Identity(always=True), primary_key=True),
        sa.Column("run_id", sa.Text(), sa.ForeignKey("generation_runs.id"), nullable=False),
        sa.Column(
            "flagged_item_id",
            sa.BigInteger(),
            sa.ForeignKey("generation_items.id"),
            nullable=False,
        ),
        sa.Column("bank_question_id", sa.Text(), sa.ForeignKey("questions.id"), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.UniqueConstraint("flagged_item_id"),
    )
    op.create_table(
        "run_bank_items",
        sa.Column("run_id", sa.Text(), sa.ForeignKey("generation_runs.id"), primary_key=True),
        sa.Column("question_id", sa.Text(), sa.ForeignKey("questions.id"), primary_key=True),
        sa.Column("reason", sa.Text(), nullable=False),
        sa.CheckConstraint("reason IN ('figure', 'picture_passage')", name="reason"),
    )


def downgrade() -> None:
    op.drop_table("run_bank_items")
    op.drop_table("fallbacks")
