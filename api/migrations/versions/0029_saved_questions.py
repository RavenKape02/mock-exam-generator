"""saved questions

Revision ID: 0029
Revises: 0028
Create Date: 2026-12-15

``saved_questions`` is a student's list of questions saved from the review of
their own submitted exams: one row per student and question, so saving the
same question again from another exam keeps the first row and its exam item.

``user_id`` cascades from ``users``, so deleting an account deletes its list,
and the composite key to ``exam_items`` cascades too, so a row never outlives
the exam it links to. ``question_id`` has a plain foreign key: questions are
never hard-deleted (a retired question stays saved, and its review still loads).

A new table, so nothing else is locked beyond the referenced tables' SHARE ROW
EXCLUSIVE lock for the foreign keys.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0029"
down_revision: str | Sequence[str] | None = "0028"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "saved_questions",
        sa.Column(
            "user_id",
            sa.Text(),
            sa.ForeignKey("users.clerk_id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("question_id", sa.Text(), sa.ForeignKey("questions.id"), nullable=False),
        sa.Column("exam_id", postgresql.UUID(), nullable=False),
        sa.Column("position", sa.SmallInteger(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.PrimaryKeyConstraint("user_id", "question_id"),
        sa.ForeignKeyConstraint(
            ["exam_id", "position"],
            ["exam_items.exam_id", "exam_items.position"],
            ondelete="CASCADE",
        ),
    )
    # The saved list pages newest first: a (created_at, question_id) keyset per user.
    op.create_index(
        "saved_questions_user_idx",
        "saved_questions",
        ["user_id", sa.text("created_at DESC"), sa.text("question_id DESC")],
    )
    # The exam-item cascade looks rows up by exam item.
    op.create_index("saved_questions_item_idx", "saved_questions", ["exam_id", "position"])


def downgrade() -> None:
    op.drop_index("saved_questions_item_idx", table_name="saved_questions")
    op.drop_index("saved_questions_user_idx", table_name="saved_questions")
    op.drop_table("saved_questions")
