"""questions and their indexes

Revision ID: 0006
Revises: 0005
Create Date: 2026-12-05

Bank questions (``origin = 'bank'``) and, later, generated ones. Options are a
JSONB array of ``{"label", "text"}``; the loader checks that ``key`` is one of
the labels. Questions are never hard-deleted: an admin removal sets
``status = 'removed'`` and ``removed_at``, so past exams still load.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0006"
down_revision: str | Sequence[str] | None = "0005"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "questions",
        sa.Column("id", sa.Text(), primary_key=True),
        sa.Column("origin", sa.Text(), server_default=sa.text("'bank'"), nullable=False),
        sa.Column("subject_id", sa.SmallInteger(), sa.ForeignKey("subjects.id"), nullable=False),
        sa.Column("topic_id", sa.Integer(), nullable=False),
        sa.Column("source_id", sa.Integer(), sa.ForeignKey("sources.id"), nullable=True),
        sa.Column("passage_id", sa.Text(), sa.ForeignKey("passages.id"), nullable=True),
        sa.Column("depends_on", sa.Text(), sa.ForeignKey("questions.id"), nullable=True),
        sa.Column("figure_id", sa.Text(), sa.ForeignKey("figures.id"), nullable=True),
        sa.Column("figure_alt", sa.Text(), nullable=True),
        sa.Column("section_id", sa.Integer(), sa.ForeignKey("sections.id"), nullable=True),
        sa.Column("subsection", sa.Text(), nullable=True),
        sa.Column("printed_number", sa.Integer(), nullable=True),
        sa.Column("page", sa.Integer(), nullable=True),
        sa.Column("sort_key", sa.Integer(), server_default=sa.text("0"), nullable=False),
        sa.Column("stem", sa.Text(), nullable=False),
        sa.Column("options", postgresql.JSONB(), nullable=False),
        sa.Column("key", sa.CHAR(1), nullable=False),
        sa.Column("key_source", sa.Text(), server_default=sa.text("'printed'"), nullable=False),
        sa.Column("explanation", sa.Text(), nullable=True),
        sa.Column("topic_hint", sa.Text(), nullable=True),
        sa.Column("stimulus_note", sa.Text(), nullable=True),
        sa.Column(
            "flags", postgresql.ARRAY(sa.Text()), server_default=sa.text("'{}'"), nullable=False
        ),
        sa.Column("status", sa.Text(), server_default=sa.text("'active'"), nullable=False),
        sa.Column("inactive_reason", sa.Text(), nullable=True),
        sa.Column("edited_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("removed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        # The topic must belong to the question's subject.
        sa.ForeignKeyConstraint(["topic_id", "subject_id"], ["topics.id", "topics.subject_id"]),
        sa.CheckConstraint("origin IN ('bank', 'generated')", name="origin"),
        sa.CheckConstraint("key ~ '^[A-E]$'", name="key"),
        sa.CheckConstraint("key_source IN ('printed', 'fixed')", name="key_source"),
        sa.CheckConstraint("status IN ('active', 'inactive', 'flagged', 'removed')", name="status"),
        sa.CheckConstraint(
            "jsonb_typeof(options) = 'array' AND jsonb_array_length(options) BETWEEN 2 AND 5",
            name="options",
        ),
        sa.CheckConstraint("depends_on IS NULL OR depends_on <> id", name="depends_on"),
        sa.CheckConstraint("(status = 'removed') = (removed_at IS NOT NULL)", name="removed_at"),
    )
    op.create_index(
        "questions_pick_idx",
        "questions",
        ["subject_id", "topic_id"],
        postgresql_where=sa.text("status = 'active'"),
    )
    op.create_index(
        "questions_passage_idx",
        "questions",
        ["passage_id"],
        postgresql_where=sa.text("passage_id IS NOT NULL"),
    )
    op.create_index(
        "questions_depends_idx",
        "questions",
        ["depends_on"],
        postgresql_where=sa.text("depends_on IS NOT NULL"),
    )
    op.create_index(
        "questions_figure_idx",
        "questions",
        ["figure_id"],
        postgresql_where=sa.text("figure_id IS NOT NULL"),
    )
    op.create_index("questions_origin_idx", "questions", ["origin", "subject_id"])


def downgrade() -> None:
    for name in (
        "questions_origin_idx",
        "questions_figure_idx",
        "questions_depends_idx",
        "questions_passage_idx",
        "questions_pick_idx",
    ):
        op.drop_index(name, table_name="questions")
    op.drop_table("questions")
