"""exam items

Revision ID: 0010
Revises: 0009
Create Date: 2026-12-05

The questions of an exam, in order. ``number`` is what the student sees and
never changes. ``topic_id`` is a snapshot taken when the exam was built.
``question_id`` has no ON DELETE: questions are never hard-deleted.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0010"
down_revision: str | Sequence[str] | None = "0009"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "exam_items",
        sa.Column(
            "exam_id",
            postgresql.UUID(),
            sa.ForeignKey("exams.id", ondelete="CASCADE"),
            primary_key=True,
        ),
        sa.Column("position", sa.SmallInteger(), primary_key=True),
        sa.Column("number", sa.SmallInteger(), nullable=False),
        sa.Column("section_position", sa.SmallInteger(), nullable=False),
        sa.Column("subject_id", sa.SmallInteger(), sa.ForeignKey("subjects.id"), nullable=False),
        sa.Column("topic_id", sa.Integer(), sa.ForeignKey("topics.id"), nullable=False),
        sa.Column("question_id", sa.Text(), sa.ForeignKey("questions.id"), nullable=False),
        sa.Column("passage_id", sa.Text(), sa.ForeignKey("passages.id"), nullable=True),
        sa.Column("is_repeat", sa.Boolean(), server_default=sa.text("false"), nullable=False),
        sa.UniqueConstraint("exam_id", "number"),
        sa.UniqueConstraint("exam_id", "question_id"),
        sa.ForeignKeyConstraint(
            ["exam_id", "section_position"],
            ["exam_sections.exam_id", "exam_sections.position"],
        ),
    )
    op.create_index("exam_items_question_idx", "exam_items", ["question_id"])


def downgrade() -> None:
    op.drop_index("exam_items_question_idx", table_name="exam_items")
    op.drop_table("exam_items")
