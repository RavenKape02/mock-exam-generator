"""Submitting an exam: grade it, save the scores and mark its questions seen, together.

The caller locks the exam row first and commits after, so the whole submit
is one transaction (Ch 3: saved scores are not lost or half-written) and two
submits of the same exam cannot both grade it.

A submit is never refused for its timing: answers matter more than the clock.
The server records the time left it can vouch for (``server_ms_left``, as for
a progress save) and marks a timed exam ``timer_interrupted`` when it was
submitted with the timer off or with its clock held past zero.
"""

from __future__ import annotations

from datetime import datetime

from sqlalchemy.orm import Session

from oplan_api.models import Exam
from oplan_api.schemas.submit import SubmitExam
from oplan_api.services.exam_state import ExamAbandonedError
from oplan_api.services.grading import grade_items, load_item_keys, save_answers
from oplan_api.services.progress import ExamShape, exam_shape, server_ms_left
from oplan_api.services.scores import save_scores
from oplan_api.services.seen import mark_seen
from oplan_api.services.timeutil import utc_now


def recorded_ms_left(shape: ExamShape, ms_left: int | None) -> int | None:
    """``ms_left`` capped at the exam's time, so a bad client value cannot fail the submit."""
    if ms_left is None:
        return None
    return min(ms_left, shape.total_ms)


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

    graded = grade_items(load_item_keys(session, exam.id), submission.answers)
    save_answers(session, exam.id, graded)
    save_scores(session, exam.id, exam.user_id, graded)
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
