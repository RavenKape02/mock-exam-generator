"""Submitting an exam: grade it, save the scores and mark its questions seen, together.

The caller locks the exam row first and commits after, so the whole submit
is one transaction (Ch 3: saved scores are not lost or half-written) and two
submits of the same exam cannot both grade it.
"""

from __future__ import annotations

from datetime import datetime

from sqlalchemy.orm import Session

from oplan_api.models import Exam
from oplan_api.schemas.submit import SubmitExam
from oplan_api.services.exam_state import ExamAbandonedError
from oplan_api.services.grading import grade_items, load_item_keys, save_answers
from oplan_api.services.scores import save_scores
from oplan_api.services.seen import mark_seen
from oplan_api.services.timeutil import utc_now


def submit_exam(
    session: Session, exam: Exam, submission: SubmitExam, now: datetime | None = None
) -> bool:
    """Grade ``exam`` with ``submission``. False when it was already graded (a repeat).

    Raises ``ExamAbandonedError`` for an abandoned exam. The server records
    ``msLeft`` and the reason but does not enforce a deadline: the timer can
    be switched off mid-exam, and on time-up the client submits by itself.
    """
    if exam.status == "done":
        return False
    if exam.status == "abandoned":
        raise ExamAbandonedError
    moment = now or utc_now()

    graded = grade_items(load_item_keys(session, exam.id), submission.answers)
    save_answers(session, exam.id, graded)
    save_scores(session, exam.id, exam.user_id, graded)
    mark_seen(session, exam.user_id, (item.question_id for item in graded), moment)

    exam.status = "done"
    exam.submitted_at = moment
    exam.submit_reason = submission.reason
    exam.ms_left = submission.ms_left
    exam.progress = {}
    session.flush()
    return True
