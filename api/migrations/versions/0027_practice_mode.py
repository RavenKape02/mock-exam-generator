"""practice mode

Revision ID: 0027
Revises: 0026
Create Date: 2026-12-15

A practice session is an exam with ``mode = 'practice'``: untimed, at most 30
questions, built fresh (one subject, optionally one ``topic_id``) or from the
student's mistakes (``from_exam_id`` names the exam they came from, or NULL
for the latest answer per question across the level). ``source`` is set for
practice and only for practice. Every existing exam becomes a mock through the
``'mock'`` default, with no backfill, and every new CHECK holds for old rows.
The ``topic`` and ``from_exam`` CHECKs also test ``mode``: ``source`` is NULL
on a mock, and a comparison with NULL would let a mock carry a topic or a
source exam.

The topic must belong to the exam's subject, so its foreign key is composite
(``topics`` is UNIQUE on ``(id, subject_id)``). Deleting an exam keeps the
practice sessions made from it and clears their ``from_exam_id``; the partial
index ``exams_from_exam_idx`` keeps that ON DELETE SET NULL from scanning
``exams`` once for every deleted exam (deleting an account deletes them all).

In practice an answer can be checked before submit. That writes its
``answers`` row early, with ``checked_at`` set, so ``answers`` rows can exist
for an in-progress exam from now on.

Every new column is nullable or has a constant default, so adding the
columns is a metadata change; the new CHECKs and foreign keys each read
``exams`` once to validate it.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0027"
down_revision: str | Sequence[str] | None = "0026"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "exams", sa.Column("mode", sa.Text(), server_default=sa.text("'mock'"), nullable=False)
    )
    op.add_column("exams", sa.Column("source", sa.Text(), nullable=True))
    op.add_column("exams", sa.Column("topic_id", sa.Integer(), nullable=True))
    op.add_column("exams", sa.Column("from_exam_id", postgresql.UUID(), nullable=True))
    op.create_check_constraint("mode", "exams", "mode IN ('mock', 'practice')")
    op.create_check_constraint("source", "exams", "source IN ('fresh', 'mistakes')")
    op.create_check_constraint(
        "practice_source", "exams", "(mode = 'practice') = (source IS NOT NULL)"
    )
    op.create_check_constraint("practice_untimed", "exams", "mode = 'mock' OR NOT timed")
    op.create_check_constraint("practice_count", "exams", "mode = 'mock' OR per_subject <= 30")
    op.create_check_constraint(
        "topic",
        "exams",
        "topic_id IS NULL OR (mode = 'practice' AND source = 'fresh' AND type = 'subject')",
    )
    op.create_check_constraint(
        "from_exam", "exams", "from_exam_id IS NULL OR (mode = 'practice' AND source = 'mistakes')"
    )
    op.create_foreign_key(None, "exams", "topics", ["topic_id", "subject_id"], ["id", "subject_id"])
    op.create_foreign_key(None, "exams", "exams", ["from_exam_id"], ["id"], ondelete="SET NULL")
    op.create_index(
        "exams_from_exam_idx",
        "exams",
        ["from_exam_id"],
        postgresql_where=sa.text("from_exam_id IS NOT NULL"),
    )

    op.add_column("answers", sa.Column("checked_at", sa.DateTime(timezone=True), nullable=True))


def downgrade() -> None:
    op.drop_column("answers", "checked_at")

    op.drop_index("exams_from_exam_idx", table_name="exams")
    op.drop_constraint("exams_from_exam_id_fkey", "exams", type_="foreignkey")
    op.drop_constraint("exams_topic_id_subject_id_fkey", "exams", type_="foreignkey")
    for name in (
        "from_exam",
        "topic",
        "practice_count",
        "practice_untimed",
        "practice_source",
        "source",
        "mode",
    ):
        op.drop_constraint(name, "exams", type_="check")
    op.drop_column("exams", "from_exam_id")
    op.drop_column("exams", "topic_id")
    op.drop_column("exams", "source")
    op.drop_column("exams", "mode")
