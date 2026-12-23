"""seed the review lists

Revision ID: 0032
Revises: 0031
Create Date: 2026-12-23

Daily review starts with something in it: each student gets the 45 newest
questions whose latest answer was wrong, all due today in Manila. The daily cap
of 15 spreads them over three days.

Only submitted exams count, of both levels, mock and practice. A blank is not an
answer, so a question answered wrong and then left blank still counts as wrong,
and one answered right later does not. Questions that are not active are left out.

Data only, one read of ``answers`` and one insert. An exam submitted while the
release runs is missed, which is accepted. The downgrade does nothing: 0031 drops
the table.
"""

from collections.abc import Sequence

from alembic import op

revision: str = "0032"
down_revision: str | Sequence[str] | None = "0031"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

SEED = """
INSERT INTO review_items (user_id, question_id, stage, due_on, last_answer_at)
SELECT user_id, question_id, 0, (now() AT TIME ZONE 'Asia/Manila')::date, submitted_at
FROM (
  SELECT latest.*, row_number() OVER (
    PARTITION BY user_id ORDER BY submitted_at DESC, exam_id DESC, position DESC) AS n
  FROM (
    SELECT DISTINCT ON (e.user_id, a.question_id)
      e.user_id, a.question_id, a.is_correct, e.submitted_at, a.exam_id, a.position
    FROM answers a JOIN exams e ON e.id = a.exam_id
    WHERE e.status = 'done' AND a.chosen IS NOT NULL
    ORDER BY e.user_id, a.question_id, e.submitted_at DESC, e.id DESC, a.position DESC
  ) latest
  JOIN questions q ON q.id = latest.question_id AND q.status = 'active'
  WHERE NOT latest.is_correct
) ranked
WHERE n <= 45
ON CONFLICT DO NOTHING
"""


def upgrade() -> None:
    op.execute(SEED)


def downgrade() -> None:
    pass
