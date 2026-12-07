"""sources and sections

Revision ID: 0003
Revises: 0002
Create Date: 2026-12-05

A source is one reviewer book in the bank (``upcat``, ``pisay1``, ...). A
section is one part of a source for one subject, with its printed directions.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0003"
down_revision: str | Sequence[str] | None = "0002"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "sources",
        sa.Column("id", sa.Integer(), sa.Identity(always=True), primary_key=True),
        sa.Column("slug", sa.Text(), nullable=False),
        sa.Column("level_id", sa.SmallInteger(), sa.ForeignKey("levels.id"), nullable=False),
        sa.Column("title", sa.Text(), nullable=True),
        sa.Column("publisher", sa.Text(), nullable=True),
        sa.Column("kind", sa.Text(), nullable=True),
        sa.Column("file", sa.Text(), nullable=True),
        sa.UniqueConstraint("slug"),
    )
    op.create_table(
        "sections",
        sa.Column("id", sa.Integer(), sa.Identity(always=True), primary_key=True),
        sa.Column("source_id", sa.Integer(), sa.ForeignKey("sources.id"), nullable=False),
        sa.Column("subject_id", sa.SmallInteger(), sa.ForeignKey("subjects.id"), nullable=False),
        sa.Column("code", sa.Text(), nullable=False),
        sa.Column("directions", sa.Text(), nullable=True),
        sa.UniqueConstraint("source_id", "subject_id", "code"),
    )


def downgrade() -> None:
    op.drop_table("sections")
    op.drop_table("sources")
