"""Saving an in-progress exam's answers, flags, place and timer.

The body is checked against the exam itself: answers and flags only for its
own questions, the current index inside the exam, started subjects among its
sections, and no more time left than the exam was given. Nothing is graded here.

An answer whose label is no longer one of the question's options (an admin or a
bank reload changed the options during the exam) is dropped as a blank rather
than refused. The client resends every answer on each save, so refusing it
would fail every later save of the exam; grading treats such a label as blank
too.

Each save also records which page sent it (``writer``: the save count
``rev``, the page's ``tab`` id and its ``seq``), so that a late, older save
from the same page is skipped and a page that fell behind another tab or
device is refused instead of overwriting newer answers (``check_writer``).
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamItem, ExamSection, Question, Subject
from oplan_api.schemas.paper import ProgressSave
from oplan_api.services.timeutil import utc_now


class ProgressError(ValueError):
    """The progress does not fit the exam. The message is safe to show."""


class ProgressStaleError(Exception):
    """Another tab or device saved this exam after the sender loaded its paper."""


@dataclass(frozen=True, slots=True)
class WriterState:
    """The ``writer`` entry of ``exams.progress``: who saved last."""

    rev: int = 0
    tab: str | None = None
    seq: int = 0


def writer_state(exam: Exam) -> WriterState:
    """The exam's last writer; zeros for an exam never saved (or saved by an older page)."""
    raw = exam.progress.get("writer")
    if not isinstance(raw, dict):
        return WriterState()
    rev, tab, seq = raw.get("rev"), raw.get("tab"), raw.get("seq")
    return WriterState(
        rev=rev if isinstance(rev, int) else 0,
        tab=tab if isinstance(tab, str) else None,
        seq=seq if isinstance(seq, int) else 0,
    )


def check_writer(exam: Exam, tab: str | None, seq: int | None, base_rev: int | None) -> bool:
    """Whether a save from ``tab`` should be applied. The caller holds the row lock.

    False for an older save from the tab that saved last (it arrived after a
    newer one). Raises ``ProgressStaleError`` when another tab saved after this
    one loaded its paper (``base_rev`` is behind). A request without ``tab``
    is applied, as before.
    """
    if tab is None:
        return True
    state = writer_state(exam)
    if tab == state.tab:
        return seq is None or seq > state.seq
    if base_rev is not None and base_rev != state.rev:
        raise ProgressStaleError
    return True


@dataclass(frozen=True, slots=True)
class ExamShape:
    """What a progress object is checked against."""

    labels: dict[str, frozenset[str]]  # question id -> its option labels
    subjects: frozenset[str]
    question_count: int
    total_ms: int


def exam_shape(session: Session, exam: Exam) -> ExamShape:
    rows = session.execute(
        select(ExamItem.question_id, Question.options)
        .join(Question, Question.id == ExamItem.question_id)
        .where(ExamItem.exam_id == exam.id)
    ).all()
    sections = session.execute(
        select(Subject.slug, ExamSection.minutes)
        .join(Subject, Subject.id == ExamSection.subject_id)
        .where(ExamSection.exam_id == exam.id)
    ).all()
    return ExamShape(
        labels={qid: frozenset(o["label"] for o in options) for qid, options in rows},
        subjects=frozenset(slug for slug, _ in sections),
        question_count=len(rows),
        total_ms=sum(minutes for _, minutes in sections) * 60_000,
    )


def check_progress(progress: ProgressSave, shape: ExamShape) -> None:
    """Raise ``ProgressError`` unless ``progress`` fits the exam."""
    if any(qid not in shape.labels for qid in progress.answers):
        raise ProgressError("An answer is for a question that is not in this exam.")
    if any(qid not in shape.labels for qid in progress.flags):
        raise ProgressError("A flag is on a question that is not in this exam.")
    if progress.current >= shape.question_count:
        raise ProgressError("The current question is past the end of the exam.")
    if any(slug not in shape.subjects for slug in progress.started_subjects):
        raise ProgressError("A started subject is not part of this exam.")
    if progress.ms_left is not None and progress.ms_left > shape.total_ms:
        raise ProgressError("There is more time left than the exam allows.")


def stored_progress(progress: ProgressSave, shape: ExamShape) -> dict[str, object]:
    """The JSON kept in ``exams.progress``: blanks and stale labels dropped, flags deduped."""
    return {
        "answers": {
            qid: label
            for qid, label in progress.answers.items()
            if label is not None and label in shape.labels[qid]
        },
        "flags": list(dict.fromkeys(progress.flags)),
        "current": progress.current,
        "startedSubjects": list(dict.fromkeys(progress.started_subjects)),
        "timerOn": progress.timer_on,
    }


def save_progress(
    session: Session, exam: Exam, progress: ProgressSave, now: datetime | None = None
) -> bool:
    """Check ``progress`` against ``exam`` and store it. The caller commits.

    False when the save was skipped as an older save from the same tab;
    ``ProgressStaleError`` when another tab saved since this one loaded.
    """
    if not check_writer(exam, progress.tab, progress.seq, progress.base_rev):
        return False
    shape = exam_shape(session, exam)
    check_progress(progress, shape)
    stored = stored_progress(progress, shape)
    stored["writer"] = {
        "rev": writer_state(exam).rev + 1,
        "tab": progress.tab,
        "seq": progress.seq or 0,
    }
    exam.progress = stored
    exam.ms_left = progress.ms_left
    exam.progress_saved_at = now or utc_now()
    return True
