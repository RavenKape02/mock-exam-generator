"""generation runs and items

Revision ID: 0014
Revises: 0013
Create Date: 2026-12-05

Records of the offline batch pipeline (Experiment 2). Each generated question
is a ``questions`` row with ``origin = 'generated'``; ``generation_items``
keeps what LLM 1 and LLM 2 said about it and the researcher's label. Passages
get an origin too, since a run can write new passages.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0014"
down_revision: str | Sequence[str] | None = "0013"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

HUMAN_LABELS = "'key_wrong_llm2_right', 'key_wrong_llm2_wrong', 'question_faulty', 'false_alarm'"


def upgrade() -> None:
    op.create_table(
        "generation_runs",
        sa.Column("id", sa.Text(), primary_key=True),
        sa.Column("level_id", sa.SmallInteger(), sa.ForeignKey("levels.id"), nullable=False),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("finished_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("status", sa.Text(), nullable=False),
        sa.Column(
            "counts_for_experiment", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column("llm1_provider", sa.Text(), nullable=False),
        sa.Column("llm1_model", sa.Text(), nullable=False),
        sa.Column("llm2_provider", sa.Text(), nullable=False),
        sa.Column("llm2_model", sa.Text(), nullable=False),
        sa.Column("prompt_version", sa.Text(), nullable=False),
        sa.Column("settings", postgresql.JSONB(), server_default=sa.text("'{}'"), nullable=False),
        sa.Column("note", sa.Text(), nullable=True),
        sa.CheckConstraint("status IN ('running', 'done', 'failed')", name="status"),
    )
    op.create_table(
        "generation_items",
        sa.Column("id", sa.BigInteger(), sa.Identity(always=True), primary_key=True),
        sa.Column("run_id", sa.Text(), sa.ForeignKey("generation_runs.id"), nullable=False),
        sa.Column("question_id", sa.Text(), sa.ForeignKey("questions.id"), nullable=False),
        sa.Column("subject_id", sa.SmallInteger(), sa.ForeignKey("subjects.id"), nullable=False),
        sa.Column("topic_id", sa.Integer(), sa.ForeignKey("topics.id"), nullable=False),
        sa.Column("kind", sa.Text(), nullable=False),
        sa.Column("variant_of", sa.Text(), sa.ForeignKey("questions.id"), nullable=True),
        sa.Column("passage_id", sa.Text(), sa.ForeignKey("passages.id"), nullable=True),
        sa.Column("attempt", sa.SmallInteger(), server_default=sa.text("1"), nullable=False),
        sa.Column("llm1_key", sa.CHAR(1), nullable=False),
        sa.Column("llm2_option_order", postgresql.ARRAY(sa.Text()), nullable=False),
        sa.Column("llm2_choice", sa.CHAR(1), nullable=True),
        sa.Column("llm2_answer", sa.CHAR(1), nullable=True),
        sa.Column("agreed", sa.Boolean(), nullable=False),
        sa.Column("human_label", sa.Text(), nullable=True),
        sa.Column("human_answer", sa.CHAR(1), nullable=True),
        sa.Column("human_note", sa.Text(), nullable=True),
        sa.Column("labelled_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("question_id"),
        sa.CheckConstraint("kind IN ('new', 'variant')", name="kind"),
        sa.CheckConstraint(f"human_label IN ({HUMAN_LABELS})", name="human_label"),
        # Agreements are not hand-checked (D8).
        sa.CheckConstraint("human_label IS NULL OR NOT agreed", name="human_label_disagreed"),
    )
    op.create_index(
        "generation_items_run_idx", "generation_items", ["run_id", "subject_id", "topic_id"]
    )

    op.add_column(
        "passages",
        sa.Column("origin", sa.Text(), server_default=sa.text("'bank'"), nullable=False),
    )
    op.create_check_constraint("origin", "passages", "origin IN ('bank', 'generated')")
    op.add_column("passages", sa.Column("run_id", sa.Text(), nullable=True))
    op.create_foreign_key(None, "passages", "generation_runs", ["run_id"], ["id"])


def downgrade() -> None:
    op.drop_column("passages", "run_id")
    op.drop_column("passages", "origin")
    op.drop_index("generation_items_run_idx", table_name="generation_items")
    op.drop_table("generation_items")
    op.drop_table("generation_runs")
