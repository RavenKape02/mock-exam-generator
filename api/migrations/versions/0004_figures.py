"""figures

Revision ID: 0004
Revises: 0003
Create Date: 2026-12-05

One row per figure file uploaded to R2 by the bank loader. The id is the
file's basename without its extension; ``r2_key`` includes a short hash of the
uploaded bytes, so a changed figure gets a new URL.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0004"
down_revision: str | Sequence[str] | None = "0003"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "figures",
        sa.Column("id", sa.Text(), primary_key=True),
        sa.Column("source_id", sa.Integer(), sa.ForeignKey("sources.id"), nullable=False),
        sa.Column("r2_key", sa.Text(), nullable=False),
        sa.Column("original_path", sa.Text(), nullable=False),
        sa.Column("source_sha256", sa.CHAR(64), nullable=False),
        sa.Column("sha256", sa.CHAR(64), nullable=False),
        sa.Column(
            "content_type", sa.Text(), server_default=sa.text("'image/webp'"), nullable=False
        ),
        sa.Column("width", sa.Integer(), nullable=False),
        sa.Column("height", sa.Integer(), nullable=False),
        sa.Column("bytes", sa.Integer(), nullable=False),
        sa.Column("alt", sa.Text(), nullable=True),
        sa.Column("uploaded_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("r2_key"),
        sa.CheckConstraint("width > 0", name="width"),
        sa.CheckConstraint("height > 0", name="height"),
        sa.CheckConstraint("bytes > 0", name="bytes"),
    )


def downgrade() -> None:
    op.drop_table("figures")
