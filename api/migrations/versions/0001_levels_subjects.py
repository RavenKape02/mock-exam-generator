"""levels and subjects, with seed rows

Revision ID: 0001
Revises:
Create Date: 2026-12-05
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0001"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

# (slug, name, exam_label, sort_order)
LEVELS = [
    ("college", "College entrance", "UPCAT", 1),
    ("high_school", "High school entrance", "PSHS NCE", 2),
]

# Per level, in the prototype's EXAM_SUBJECTS order (sort_order = position + 1):
# (slug, bank_slug, name, short_name)
SUBJECTS = {
    "college": [
        ("math", "mathematics", "Mathematics", "Math"),
        ("science", "science", "Science", "Science"),
        ("reading", "reading-comprehension", "Reading Comprehension", "Reading"),
        ("language", "language-proficiency", "Language Proficiency", "Language"),
    ],
    "high_school": [
        ("science", "science", "Science", "Science"),
        ("math", "mathematics", "Mathematics", "Math"),
        ("english", "english", "English", "English"),
        ("abstract", "abstract-reasoning", "Abstract Reasoning", "Abstract"),
    ],
}
# Every abstract reasoning question is a figure, so none can be generated.
FIGURE_ONLY = {("high_school", "abstract")}


def upgrade() -> None:
    op.create_table(
        "levels",
        sa.Column("id", sa.SmallInteger(), sa.Identity(always=True), primary_key=True),
        sa.Column("slug", sa.Text(), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("exam_label", sa.Text(), nullable=False),
        sa.Column("sort_order", sa.SmallInteger(), nullable=False),
        sa.Column("is_open", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.UniqueConstraint("slug"),
        sa.CheckConstraint("slug IN ('college', 'high_school')", name="slug"),
    )
    op.create_table(
        "subjects",
        sa.Column("id", sa.SmallInteger(), sa.Identity(always=True), primary_key=True),
        sa.Column("level_id", sa.SmallInteger(), sa.ForeignKey("levels.id"), nullable=False),
        sa.Column("slug", sa.Text(), nullable=False),
        sa.Column("bank_slug", sa.Text(), nullable=False),
        sa.Column("name", sa.Text(), nullable=False),
        sa.Column("short_name", sa.Text(), nullable=False),
        sa.Column("sort_order", sa.SmallInteger(), nullable=False),
        sa.Column("is_figure_only", sa.Boolean(), server_default=sa.text("false"), nullable=False),
        sa.Column("is_generatable", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.UniqueConstraint("level_id", "slug"),
        sa.UniqueConstraint("level_id", "bank_slug"),
    )

    levels = sa.table(
        "levels",
        sa.column("slug", sa.Text()),
        sa.column("name", sa.Text()),
        sa.column("exam_label", sa.Text()),
        sa.column("sort_order", sa.SmallInteger()),
    )
    op.bulk_insert(
        levels,
        [
            {"slug": slug, "name": name, "exam_label": label, "sort_order": order}
            for slug, name, label, order in LEVELS
        ],
    )
    insert_subject = sa.text(
        "INSERT INTO subjects (level_id, slug, bank_slug, name, short_name, sort_order,"
        " is_figure_only, is_generatable)"
        " SELECT id, :slug, :bank_slug, :name, :short, :sort_order, :figure_only, :generatable"
        " FROM levels WHERE slug = :level"
    )
    for level, subjects in SUBJECTS.items():
        for position, (slug, bank_slug, name, short) in enumerate(subjects):
            figure_only = (level, slug) in FIGURE_ONLY
            op.execute(
                insert_subject.bindparams(
                    level=level,
                    slug=slug,
                    bank_slug=bank_slug,
                    name=name,
                    short=short,
                    sort_order=position + 1,
                    figure_only=figure_only,
                    generatable=not figure_only,
                )
            )


def downgrade() -> None:
    op.drop_table("subjects")
    op.drop_table("levels")
