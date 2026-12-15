"""blank explanations become null

Revision ID: 0020
Revises: 0019
Create Date: 2026-12-15

The loader and the admin editor now store a blank explanation as NULL, so "has
an explanation" is simply ``explanation IS NOT NULL``. This clears the blanks
already in the table. It changes data only, so the downgrade does nothing: the
old blanks carried no text worth putting back.
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0020"
down_revision: str | Sequence[str] | None = "0019"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    # Whitespace-only, as Python's str.strip() sees it; btrim() alone trims only spaces.
    op.execute(r"UPDATE questions SET explanation = NULL WHERE explanation !~ '\S'")


def downgrade() -> None:
    pass
