"""learn tables, exam date and buzz

Revision ID: 0031
Revises: 0030
Create Date: 2026-12-23

The Learn tab keeps its own data, so it never writes to an exam or a score:

- ``review_items``: the questions a student got wrong and when each comes back.
- ``quick_sets``: each Quick 5 as it was given out.
- ``learn_answers``: every answer given in Learn.
- ``learn_finishes``: every lesson, Quick 5 and Daily review finished.

``users`` gets the exam date (for the study plan) and the buzz setting.

Every table goes with its user. They are created in this order on purpose: an
account deletion cascades in creation order, and a key fix locks rows in the
same order (services/regrade.py), so the two wait instead of deadlocking.

Locks: ``users`` takes a short ACCESS EXCLUSIVE lock for the two columns (a
constant default, so no rewrite), and the referenced tables a SHARE ROW
EXCLUSIVE lock for the foreign keys. The new tables are empty.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0031"
down_revision: str | Sequence[str] | None = "0030"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _user_id() -> sa.Column:
    return sa.Column(
        "user_id",
        sa.Text(),
        sa.ForeignKey("users.clerk_id", ondelete="CASCADE"),
        nullable=False,
    )


def _created_at() -> sa.Column:
    return sa.Column(
        "created_at",
        sa.DateTime(timezone=True),
        server_default=sa.text("now()"),
        nullable=False,
    )


def _topic_fkey() -> sa.ForeignKeyConstraint:
    return sa.ForeignKeyConstraint(["topic_id", "subject_id"], ["topics.id", "topics.subject_id"])


def upgrade() -> None:
    op.add_column("users", sa.Column("exam_date", sa.Date(), nullable=True))
    op.add_column(
        "users",
        sa.Column("buzz", sa.Boolean(), server_default=sa.text("true"), nullable=False),
    )

    op.create_table(
        "review_items",
        _user_id(),
        sa.Column("question_id", sa.Text(), sa.ForeignKey("questions.id"), nullable=False),
        sa.Column("stage", sa.SmallInteger(), server_default=sa.text("0"), nullable=False),
        sa.Column("due_on", sa.Date(), nullable=True),
        sa.Column("last_answer_at", sa.DateTime(timezone=True), nullable=False),
        _created_at(),
        sa.PrimaryKeyConstraint("user_id", "question_id"),
        sa.CheckConstraint("stage BETWEEN 0 AND 3", name="stage"),
        sa.CheckConstraint("(stage = 3) = (due_on IS NULL)", name="due_on"),
    )
    op.create_index(
        "review_items_due_idx",
        "review_items",
        ["user_id", "due_on"],
        postgresql_where=sa.text("due_on IS NOT NULL"),
    )

    op.create_table(
        "quick_sets",
        _user_id(),
        sa.Column("id", postgresql.UUID(), nullable=False),
        sa.Column("subject_id", sa.SmallInteger(), nullable=False),
        sa.Column("topic_id", sa.Integer(), nullable=False),
        sa.Column("question_ids", postgresql.ARRAY(sa.Text()), nullable=False),
        sa.Column("day", sa.Date(), nullable=False),
        _created_at(),
        sa.PrimaryKeyConstraint("user_id", "id"),
        _topic_fkey(),
        sa.CheckConstraint("cardinality(question_ids) BETWEEN 1 AND 5", name="question_ids"),
    )
    op.create_index(
        "quick_sets_topic_idx",
        "quick_sets",
        ["user_id", "topic_id", sa.text("created_at DESC")],
    )

    op.create_table(
        "learn_answers",
        _user_id(),
        sa.Column("id", postgresql.UUID(), nullable=False),
        sa.Column("kind", sa.Text(), nullable=False),
        sa.Column("subject_id", sa.SmallInteger(), nullable=False),
        sa.Column("topic_id", sa.Integer(), nullable=False),
        sa.Column("question_id", sa.Text(), sa.ForeignKey("questions.id"), nullable=True),
        sa.Column("set_id", postgresql.UUID(), nullable=True),
        sa.Column("lesson_id", sa.Text(), nullable=True),
        sa.Column("step_id", sa.Text(), nullable=True),
        sa.Column("chosen", sa.CHAR(1), nullable=True),
        sa.Column("is_correct", sa.Boolean(), nullable=False),
        sa.Column("answered_at", sa.DateTime(timezone=True), nullable=False),
        _created_at(),
        sa.PrimaryKeyConstraint("user_id", "id"),
        _topic_fkey(),
        sa.ForeignKeyConstraint(
            ["user_id", "set_id"], ["quick_sets.user_id", "quick_sets.id"], ondelete="CASCADE"
        ),
        sa.CheckConstraint("kind IN ('review', 'quick5', 'lesson')", name="kind"),
        sa.CheckConstraint("chosen ~ '^[A-E]$'", name="chosen"),
        sa.CheckConstraint(
            "(kind = 'lesson') = (lesson_id IS NOT NULL)"
            " AND (kind = 'lesson') = (step_id IS NOT NULL)"
            " AND (kind <> 'lesson') = (question_id IS NOT NULL)"
            " AND (kind <> 'lesson') = (chosen IS NOT NULL)"
            " AND (kind = 'quick5') = (set_id IS NOT NULL)",
            name="shape",
        ),
    )
    # A topic's latest answers, for its level.
    op.create_index(
        "learn_answers_topic_idx",
        "learn_answers",
        ["user_id", "topic_id", sa.text("answered_at DESC")],
        postgresql_where=sa.text("question_id IS NOT NULL"),
    )
    # A key fix finds every answer to its question.
    op.create_index(
        "learn_answers_question_idx",
        "learn_answers",
        ["question_id"],
        postgresql_where=sa.text("question_id IS NOT NULL"),
    )
    # The first answer to each question of a set counts.
    op.create_index(
        "learn_answers_set_idx",
        "learn_answers",
        ["user_id", "set_id", "question_id"],
        unique=True,
        postgresql_where=sa.text("set_id IS NOT NULL"),
    )

    op.create_table(
        "learn_finishes",
        _user_id(),
        sa.Column("id", postgresql.UUID(), nullable=False),
        sa.Column("kind", sa.Text(), nullable=False),
        sa.Column("level_id", sa.SmallInteger(), sa.ForeignKey("levels.id"), nullable=False),
        sa.Column("subject_id", sa.SmallInteger(), nullable=True),
        sa.Column("topic_id", sa.Integer(), nullable=True),
        sa.Column("lesson_id", sa.Text(), nullable=True),
        sa.Column("finished_at", sa.DateTime(timezone=True), nullable=False),
        _created_at(),
        sa.PrimaryKeyConstraint("user_id", "id"),
        _topic_fkey(),
        sa.CheckConstraint("kind IN ('review', 'quick5', 'lesson')", name="kind"),
        sa.CheckConstraint(
            "(kind = 'lesson') = (lesson_id IS NOT NULL)"
            " AND (kind = 'review') = (topic_id IS NULL)"
            " AND (topic_id IS NULL) = (subject_id IS NULL)",
            name="shape",
        ),
    )
    op.create_index(
        "learn_finishes_user_idx",
        "learn_finishes",
        ["user_id", sa.text("finished_at DESC")],
    )


def downgrade() -> None:
    op.drop_table("learn_finishes")
    op.drop_table("learn_answers")
    op.drop_table("quick_sets")
    op.drop_table("review_items")
    op.drop_column("users", "buzz")
    op.drop_column("users", "exam_date")
