"""figure width variants

Revision ID: 0030
Revises: 0029
Create Date: 2026-12-15

Phones get smaller copies of each figure (srcset), so they no longer download
the 1,400px object. ``figures.variant_widths`` lists the widths of the copies
uploaded next to the main object, smallest first; each copy's key is the main
key plus ``-w{width}r{rev}`` (services/figures.py ``variant_key``). Every
existing row starts with no copies; running ``oplan-load --upload-figures``
once uploads them and fills the column.

A constant default, so adding the column is a metadata change.
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision: str = "0030"
down_revision: str | Sequence[str] | None = "0029"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "figures",
        sa.Column(
            "variant_widths",
            postgresql.ARRAY(sa.SmallInteger()),
            server_default=sa.text("'{}'"),
            nullable=False,
        ),
    )
    op.create_check_constraint(
        "variant_widths",
        "figures",
        "cardinality(variant_widths) <= 4 AND 0 < ALL(variant_widths)",
    )


def downgrade() -> None:
    op.drop_constraint("variant_widths", "figures", type_="check")
    op.drop_column("figures", "variant_widths")
