"""Learn's side of a key fix: re-mark the stored answers and move the review list.

Called by ``services/regrade.py``, so Core on a ``Connection``, with the question
already held. A student who was right all along stops seeing the question; one
who learned the wrong key sees it again.

Only a student's latest answer decides, over submitted exams and Learn. Nothing
here waits for a user row, because a sync, a submit or an account deletion holds
that while it waits for this question or for the rows below. The rows are
changed in the order a deletion cascades through them (``review_items``, then
``learn_answers``, each by ``user_id``), after the exams.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime
from zoneinfo import ZoneInfo

from sqlalchemy import (
    Connection,
    and_,
    bindparam,
    delete,
    literal,
    null,
    select,
    union_all,
    update,
)
from sqlalchemy.dialects.postgresql import distinct_on, insert

from oplan_api.models import Answer, Exam, ExamItem, LearnAnswer, ReviewItem, User
from oplan_api.services.learn.ladder import after_wrong
from oplan_api.services.timeutil import local_day

# A key fix has no request settings (the bank loader calls it too), so the day is fixed here.
MANILA = ZoneInfo("Asia/Manila")


@dataclass(frozen=True, slots=True)
class LearnFlips:
    """The students whose latest answer to the question changes sides with the new key."""

    now_right: list[str] = field(default_factory=list)
    # Each with the time of that answer.
    now_wrong: dict[str, datetime] = field(default_factory=dict)


def learn_flips(conn: Connection, question_id: str, new_key: str) -> LearnFlips:
    """Whose latest non-blank answer flips. Read before anything is re-marked.

    Answers in an exam still open, or discarded, do not count. Ties go to the
    exam, then to the higher id and position, so the choice is always the same.
    """
    in_exams = (
        select(
            Exam.user_id,
            Answer.chosen,
            Answer.is_correct,
            Exam.submitted_at.label("at"),
            literal(1).label("source"),
            Exam.id.label("source_id"),
            Answer.position,
        )
        .join(
            ExamItem,
            and_(ExamItem.exam_id == Answer.exam_id, ExamItem.position == Answer.position),
        )
        .join(Exam, Exam.id == Answer.exam_id)
        .where(
            ExamItem.question_id == question_id, Exam.status == "done", Answer.chosen.is_not(None)
        )
    )
    in_learn = select(
        LearnAnswer.user_id,
        LearnAnswer.chosen,
        LearnAnswer.is_correct,
        LearnAnswer.answered_at,
        literal(0),
        LearnAnswer.id,
        null(),
    ).where(LearnAnswer.question_id == question_id)
    both = union_all(in_exams, in_learn).subquery()
    latest = (
        select(both.c.user_id, both.c.chosen, both.c.is_correct, both.c.at)
        .ext(distinct_on(both.c.user_id))
        .order_by(
            both.c.user_id,
            both.c.at.desc(),
            both.c.source.desc(),
            both.c.source_id.desc(),
            both.c.position.desc(),
        )
    )
    flips = LearnFlips()
    for user_id, chosen, was_correct, at in conn.execute(latest):
        if chosen == new_key and not was_correct:
            flips.now_right.append(user_id)
        elif chosen != new_key and was_correct:
            flips.now_wrong[user_id] = at
    return flips


def apply_learn_regrade(
    conn: Connection, question_id: str, new_key: str, flips: LearnFlips, now: datetime
) -> None:
    """Move the review list for ``flips``, then re-mark every Learn answer to the question.

    Now right: off the list. Now wrong: back on the first rung, due tomorrow in
    Manila. The caller commits.
    """
    _move_reviews(conn, question_id, flips, now)

    held = conn.execute(
        select(LearnAnswer.user_id, LearnAnswer.id)
        .where(
            LearnAnswer.question_id == question_id,
            LearnAnswer.is_correct != (LearnAnswer.chosen == new_key),
        )
        .order_by(LearnAnswer.user_id, LearnAnswer.id)
        .with_for_update()
    ).all()
    if held:
        conn.execute(
            update(LearnAnswer)
            .where(LearnAnswer.question_id == question_id)
            .where(LearnAnswer.is_correct != (LearnAnswer.chosen == new_key))
            .values(is_correct=LearnAnswer.chosen == new_key)
        )


def _move_reviews(conn: Connection, question_id: str, flips: LearnFlips, now: datetime) -> None:
    students = sorted({*flips.now_right, *flips.now_wrong})
    if not students:
        return
    listed = set(
        conn.scalars(
            select(ReviewItem.user_id)
            .where(ReviewItem.question_id == question_id, ReviewItem.user_id.in_(students))
            .order_by(ReviewItem.user_id)
            .with_for_update()
        )
    )
    if off := listed.intersection(flips.now_right):
        conn.execute(
            delete(ReviewItem).where(
                ReviewItem.question_id == question_id, ReviewItem.user_id.in_(off)
            )
        )
    stage, due_on = after_wrong(local_day(now, MANILA))
    if again := listed.intersection(flips.now_wrong):
        conn.execute(
            update(ReviewItem)
            .where(ReviewItem.question_id == question_id, ReviewItem.user_id.in_(again))
            .values(stage=stage, due_on=due_on)
        )
    if new := sorted(flips.now_wrong.keys() - listed):
        # A new row needs its user to exist. SKIP LOCKED: an account being deleted right
        # now is left out instead of waited for, since its deletion may wait for us.
        student = (
            select(
                User.clerk_id,
                literal(question_id),
                literal(stage),
                literal(due_on),
                bindparam("answered_at", type_=ReviewItem.last_answer_at.type),
            )
            .where(User.clerk_id == bindparam("student"))
            .with_for_update(read=True, key_share=True, skip_locked=True)
        )
        conn.execute(
            insert(ReviewItem)
            .from_select(["user_id", "question_id", "stage", "due_on", "last_answer_at"], student)
            .on_conflict_do_nothing(),
            [{"student": user_id, "answered_at": flips.now_wrong[user_id]} for user_id in new],
        )
