"""Re-grading past answers when a question's key is fixed.

Core, not ORM, so the admin edit (``session.connection()``) and the bank loader
(a ``Connection``) share it. The caller holds the question row lock (FOR UPDATE,
or the loader's UPDATE) and commits; a submit reads its keys ``FOR SHARE``
(``grading.load_item_keys``), so a submit and a key fix never miss each other.

Every answer graded with another key gets the new one. ``original_key`` keeps
the key it was first graded with (cleared again when the key goes back to it).
The tallies (``exam_subject_scores``, ``exam_topic_results``) move by the
change, and only exist for done exams, so in-progress rows (a practice Check)
change no score. ``exams.regraded_at`` is stamped only on done exams: an exam
in progress may be locked by its own submit, which waits on this question.

Learn keeps answers of its own and a review list; both follow the fix too, after
the exams (``services/learn/regrade.py``). They are not part of ``RegradeResult``.
"""

from __future__ import annotations

import uuid
from collections import defaultdict
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import Connection, and_, bindparam, case, exists, select, update

from oplan_api.models import Answer, Exam, ExamItem, ExamSubjectScore, ExamTopicResult
from oplan_api.services.learn.regrade import apply_learn_regrade, learn_flips


@dataclass(frozen=True, slots=True)
class RegradeResult:
    answers: int  # answers whose key changed
    exams: int  # exams touched
    score_changes: int  # answers whose right/wrong flipped


def regrade_question(
    conn: Connection, question_id: str, new_key: str, now: datetime
) -> RegradeResult:
    """Re-grade every graded answer to ``question_id`` against ``new_key``.

    The done exams are locked first, by id, and then their answers and
    tallies, the order an account deletion's cascade takes them in, so a
    re-grade and a deletion (or two re-grades) wait for each other instead of
    deadlocking. In-progress exams are never locked: their own submit may hold
    them while it waits for this question.
    """
    # Read first: a flip compares the new key with how each answer is marked now.
    flips = learn_flips(conn, question_id, new_key)
    rows = conn.execute(
        select(
            Answer.exam_id,
            Answer.position,
            Answer.chosen,
            Answer.key,
            Answer.is_correct,
            Answer.original_key,
            ExamItem.subject_id,
            ExamItem.topic_id,
            Exam.status,
        )
        .join(
            ExamItem,
            and_(ExamItem.exam_id == Answer.exam_id, ExamItem.position == Answer.position),
        )
        .join(Exam, Exam.id == Answer.exam_id)
        .where(ExamItem.question_id == question_id, Answer.key != new_key)
        .order_by(Answer.exam_id, Answer.position)
    ).all()
    if not rows:
        apply_learn_regrade(conn, question_id, new_key, flips, now)
        return RegradeResult(answers=0, exams=0, score_changes=0)

    done = sorted({row.exam_id for row in rows if row.status == "done"})
    if done:
        conn.execute(
            select(Exam.id)
            .where(Exam.id.in_(done), Exam.status == "done")
            .order_by(Exam.id)
            .with_for_update()
        )

    updates = []
    by_subject: dict[tuple[uuid.UUID, int], int] = defaultdict(int)
    by_topic: dict[tuple[uuid.UUID, int], int] = defaultdict(int)
    flipped = 0
    for row in rows:
        now_correct = row.chosen is not None and row.chosen == new_key
        delta = int(now_correct) - int(row.is_correct)
        first = row.original_key or row.key
        back = new_key == first
        updates.append(
            {
                "e": row.exam_id,
                "p": row.position,
                "new_key": new_key,
                "new_correct": now_correct,
                "new_original": None if back else first,
                "new_regraded": None if back else now,
            }
        )
        if delta:
            flipped += 1
            by_subject[(row.exam_id, row.subject_id)] += delta
            by_topic[(row.exam_id, row.topic_id)] += delta

    conn.execute(
        update(Answer)
        .where(Answer.exam_id == bindparam("e"), Answer.position == bindparam("p"))
        .values(
            key=bindparam("new_key"),
            is_correct=bindparam("new_correct"),
            original_key=bindparam("new_original"),
            regraded_at=bindparam("new_regraded"),
        ),
        updates,
    )
    subject_moves = [
        {"e": exam_id, "s": subject_id, "d": delta}
        for (exam_id, subject_id), delta in sorted(by_subject.items())
        if delta
    ]
    if subject_moves:
        conn.execute(
            update(ExamSubjectScore)
            .where(
                ExamSubjectScore.exam_id == bindparam("e"),
                ExamSubjectScore.subject_id == bindparam("s"),
            )
            .values(correct=ExamSubjectScore.correct + bindparam("d")),
            subject_moves,
        )
    topic_moves = [
        {"e": exam_id, "t": topic_id, "d": delta}
        for (exam_id, topic_id), delta in sorted(by_topic.items())
        if delta
    ]
    if topic_moves:
        conn.execute(
            update(ExamTopicResult)
            .where(
                ExamTopicResult.exam_id == bindparam("e"),
                ExamTopicResult.topic_id == bindparam("t"),
            )
            .values(correct=ExamTopicResult.correct + bindparam("d")),
            topic_moves,
        )
    if done:
        # Marked while any of its answers stays re-graded; a key put back clears it.
        still_regraded = exists().where(Answer.exam_id == Exam.id, Answer.original_key.is_not(None))
        conn.execute(
            update(Exam)
            .where(Exam.id.in_(done), Exam.status == "done")
            .values(regraded_at=case((still_regraded, now), else_=None))
        )
    apply_learn_regrade(conn, question_id, new_key, flips, now)
    return RegradeResult(
        answers=len(rows),
        exams=len({row.exam_id for row in rows}),
        score_changes=flipped,
    )
