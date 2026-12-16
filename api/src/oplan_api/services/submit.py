"""Submitting an exam: grade it, save the scores and mark its questions seen, together.

The caller locks the exam row first and commits after, so the whole submit
is one transaction (Ch 3: saved scores are not lost or half-written) and two
submits of the same exam cannot both grade it.

In practice, items the student already locked with Check have their
``answers`` row and were marked seen then (``services/check.py``). A submit
keeps those rows as they are, whatever the submission says for them, grades
only the other items, and marks only those seen.

Flags are kept on the ``answers`` rows (``flagged``), checked rows included,
from the submission's ``flags`` or, for an older page that does not send them,
from the last progress save.

A submit is never refused for its timing: answers matter more than the clock.
The server records the time left it can vouch for (``server_ms_left``, as for
a progress save) and marks a timed exam ``timer_interrupted`` when it was
submitted with the timer off or with its clock held past zero.
"""

from __future__ import annotations

from collections.abc import Collection, Sequence
from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from oplan_api.models import Answer, Exam
from oplan_api.schemas.submit import SubmitExam
from oplan_api.services.exam_state import ExamAbandonedError
from oplan_api.services.grading import (
    GradedItem,
    ItemKey,
    grade_items,
    load_item_keys,
    save_answers,
)
from oplan_api.services.progress import ExamShape, exam_shape, server_ms_left
from oplan_api.services.scores import save_scores
from oplan_api.services.seen import mark_seen
from oplan_api.services.timeutil import utc_now


def recorded_ms_left(shape: ExamShape, ms_left: int | None) -> int | None:
    """``ms_left`` capped at the exam's time, so a bad client value cannot fail the submit."""
    if ms_left is None:
        return None
    return min(ms_left, shape.total_ms)


def checked_items(session: Session, exam: Exam, keys: Sequence[ItemKey]) -> list[GradedItem]:
    """The items already graded by a practice Check, as graded items.

    A mock has none, and the query is not run for it. Read after
    ``load_item_keys`` holds the questions, so a key fix that committed
    before is seen here (it re-graded the row), and a later one waits for
    this submit.
    """
    if exam.mode != "practice":
        return []
    rows = session.execute(
        select(Answer.position, Answer.chosen, Answer.key, Answer.is_correct).where(
            Answer.exam_id == exam.id
        )
    ).all()
    by_position = {item.position: item for item in keys}
    return [
        GradedItem(
            position=position,
            question_id=by_position[position].question_id,
            subject_id=by_position[position].subject_id,
            topic_id=by_position[position].topic_id,
            chosen=chosen,
            key=key,
            is_correct=is_correct,
        )
        for position, chosen, key, is_correct in rows
    ]


def flags_at_submit(exam: Exam, submission: SubmitExam) -> frozenset[str]:
    """The question ids flagged at the finish.

    A submission without ``flags`` (from a page older than flags kept at
    submit) falls back to the flags of the last progress save, so read this
    before the progress is cleared.
    """
    if submission.flags is not None:
        return frozenset(submission.flags)
    saved = (exam.progress or {}).get("flags") or []
    return frozenset(flag for flag in saved if isinstance(flag, str))


def flag_checked(
    session: Session, exam: Exam, positions: Collection[int], flagged: Collection[str]
) -> None:
    """Set ``flagged`` on the rows a practice Check wrote, in the same transaction as the submit."""
    if not positions:
        return
    session.execute(
        update(Answer)
        .where(Answer.exam_id == exam.id, Answer.position.in_(sorted(positions)))
        .values(flagged=Answer.question_id.in_(sorted(flagged)))
        .execution_options(synchronize_session="fetch")
    )


def submit_exam(
    session: Session, exam: Exam, submission: SubmitExam, now: datetime | None = None
) -> bool:
    """Grade ``exam`` with ``submission``. False when it was already graded (a repeat).

    Raises ``ExamAbandonedError`` for an abandoned exam. The server records
    the reason and the time left it can vouch for, and flags a time limit
    that did not hold, but never refuses a late submit: the timer can be
    switched off mid-exam, and on time-up the client submits by itself, maybe
    long after, once it is back online.
    """
    if exam.status == "done":
        return False
    if exam.status == "abandoned":
        raise ExamAbandonedError
    moment = now or utc_now()
    # Read before the progress is cleared below: the clock check needs the last save.
    shape = exam_shape(session, exam)
    clock = server_ms_left(exam, shape, submission.ms_left, moment)

    flagged = flags_at_submit(exam, submission)

    keys = load_item_keys(session, exam.id)
    checked = checked_items(session, exam, keys)
    done = {item.position for item in checked}
    graded = grade_items([k for k in keys if k.position not in done], submission.answers)
    save_answers(session, exam.id, graded, flagged)
    flag_checked(session, exam, done, flagged)
    save_scores(session, exam.id, exam.user_id, [*checked, *graded])
    mark_seen(session, exam.user_id, (item.question_id for item in graded), moment)

    exam.status = "done"
    exam.submitted_at = moment
    exam.submit_reason = submission.reason
    exam.ms_left = recorded_ms_left(shape, clock.ms_left)
    if exam.timed and (submission.ms_left is None or clock.held):
        exam.timer_interrupted = True
    exam.progress = {}
    session.flush()
    return True
