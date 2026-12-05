"""topics

Revision ID: 0002
Revises: 0001
Create Date: 2026-12-05

Topics are data: the bank loader upserts them. Slugs are unique per subject
only, because the same slug can name a subject at one level and a topic at
another (``reading-comprehension``).
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0002"
down_revision: str | Sequence[str] | None = "0001"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "topics",
        sa.Column("id", sa.Integer(), sa.Identity(always=True), primary_key=True),
        sa.Column("subject_id", sa.SmallInteger(), sa.ForeignKey("subjects.id"), nullable=False),
        sa.Column("slug", sa.Text(), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("sort_order", sa.SmallInteger(), nullable=False),
        sa.Column("is_active", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.UniqueConstraint("subject_id", "slug"),
        # Target of the composite foreign key from questions (topic must match subject).
        sa.UniqueConstraint("id", "subject_id"),
    )


def downgrade() -> None:
    op.drop_table("topics")
