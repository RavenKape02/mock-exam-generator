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

The timer runs on the page, but the server keeps it honest (``server_ms_left``):
the time left never goes back up, and while the page keeps saving with the
clock running, the time that passed since the last save is charged. A clock
held more than a minute past zero, or a timer turned off, marks a timed exam
``timer_interrupted``. A long gap (tab closed, "Save and leave", offline) is
not charged: the clock pauses then, and the page's own value is trusted.
"""

from __future__ import annotations

from collections.abc import Collection, Mapping
from dataclasses import dataclass
from datetime import datetime, timedelta
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import Exam, ExamItem, ExamSection, Question, Subject
from oplan_api.schemas.paper import ProgressSave
from oplan_api.services.timeutil import utc_now

# The page saves every 30 s while its clock runs; a gap up to 2.5 times that still
# counts as "open and saving all along".
HEARTBEAT_GAP = timedelta(seconds=75)
# Allowance per save for the page's save delay and the network.
CLOCK_SLACK_MS = 5_000
# How far past zero the server's clock may go, while the page still claims time
# left, before the time limit counts as not held.
OVER_TIME_GRACE_MS = 60_000
# Server-only entry of ``exams.progress``: how far past zero the server's clock is.
CLOCK_OVER_KEY = "clockOverMs"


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
    subject_at: tuple[str, ...]  # the subject slug of each position, in order


def exam_shape(session: Session, exam: Exam) -> ExamShape:
    rows = session.execute(
        select(ExamItem.question_id, Question.options, Subject.slug)
        .join(Question, Question.id == ExamItem.question_id)
        .join(Subject, Subject.id == ExamItem.subject_id)
        .where(ExamItem.exam_id == exam.id)
        .order_by(ExamItem.position)
    ).all()
    sections = session.execute(
        select(Subject.slug, ExamSection.minutes)
        .join(Subject, Subject.id == ExamSection.subject_id)
        .where(ExamSection.exam_id == exam.id)
    ).all()
    return ExamShape(
        labels={qid: frozenset(o["label"] for o in options) for qid, options, _ in rows},
        subjects=frozenset(slug for slug, _ in sections),
        question_count=len(rows),
        total_ms=sum(minutes for _, minutes in sections) * 60_000,
        subject_at=tuple(slug for _, _, slug in rows),
    )


def clock_running(timer_on: bool, current: int, started: Collection[str], shape: ExamShape) -> bool:
    """Whether the page's clock runs: the timer is on and the current subject has begun.

    Mirrors the page's ``timerOn && !onIntro``: a subject's intro pauses the clock.
    """
    return (
        timer_on and 0 <= current < len(shape.subject_at) and shape.subject_at[current] in started
    )


def _stored_clock_running(progress: Mapping[str, Any], shape: ExamShape) -> bool:
    """``clock_running`` for the progress stored at the last save (any odd shape: paused)."""
    timer_on, current, started = (
        progress.get("timerOn"),
        progress.get("current"),
        progress.get("startedSubjects"),
    )
    if timer_on is not True or type(current) is not int or not isinstance(started, list):
        return False
    return clock_running(True, current, started, shape)


def _stored_over_ms(progress: Mapping[str, Any]) -> int:
    over = progress.get(CLOCK_OVER_KEY)
    return over if type(over) is int and over > 0 else 0


@dataclass(frozen=True, slots=True)
class ServerClock:
    """What ``server_ms_left`` decided for one save or submit."""

    ms_left: int | None  # the time left to store
    held: bool  # the page claims time left with the server's clock over a minute past zero
    over_ms: int  # how far past zero the server's clock is, kept for the next save


def server_ms_left(exam: Exam, shape: ExamShape, sent_ms: int | None, now: datetime) -> ServerClock:
    """The time left the server can vouch for, from the page's ``sent_ms`` and the last save.

    1. Time never goes back up: a value above the stored one is lowered to it.
    2. If the stored progress had the clock running and the last save was at
       most ``HEARTBEAT_GAP`` ago (the page was open and saving all along), the
       time since then is charged, less ``CLOCK_SLACK_MS``. The server's clock
       may go past zero; how far is kept in ``exams.progress`` so a page that
       holds its clock keeps falling behind, and past ``OVER_TIME_GRACE_MS``
       the clock counts as ``held``.
    3. With a longer gap, or a paused clock, nothing is charged: the page's
       value is trusted, still capped by step 1.

    A null ``sent_ms`` (timer off) stores null and charges nothing.
    """
    over = _stored_over_ms(exam.progress)
    if sent_ms is None:
        return ServerClock(ms_left=None, held=False, over_ms=over)
    ms = sent_ms if exam.ms_left is None else min(sent_ms, exam.ms_left)
    saved_at = exam.progress_saved_at
    if (
        exam.ms_left is None
        or saved_at is None
        or not _stored_clock_running(exam.progress, shape)
        or now - saved_at > HEARTBEAT_GAP
    ):
        return ServerClock(ms_left=ms, held=False, over_ms=over)
    elapsed = max(0, (now - saved_at) // timedelta(milliseconds=1))
    bound = exam.ms_left - over - elapsed + CLOCK_SLACK_MS
    over = max(0, -bound)
    return ServerClock(
        ms_left=min(ms, max(0, bound)),
        held=over > OVER_TIME_GRACE_MS and sent_ms > 0,
        over_ms=over,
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

    The time left stored is the one ``server_ms_left`` vouches for. A timed
    exam saved with the timer off, with the timer on but no time left sent,
    or with its clock held past zero, is marked ``timer_interrupted`` for
    good. A timer-on save without a time left keeps the server's own clock
    rather than storing null, so a later save cannot raise the time again.

    False when the save was skipped as an older save from the same tab;
    ``ProgressStaleError`` when another tab saved since this one loaded.
    """
    if not check_writer(exam, progress.tab, progress.seq, progress.base_rev):
        return False
    shape = exam_shape(session, exam)
    check_progress(progress, shape)
    moment = now or utc_now()
    no_time_sent = progress.timer_on and progress.ms_left is None
    sent_ms = exam.ms_left if no_time_sent else progress.ms_left
    clock = server_ms_left(exam, shape, sent_ms, moment)
    stored = stored_progress(progress, shape)
    stored["writer"] = {
        "rev": writer_state(exam).rev + 1,
        "tab": progress.tab,
        "seq": progress.seq or 0,
    }
    if clock.over_ms:
        stored[CLOCK_OVER_KEY] = clock.over_ms
    exam.progress = stored
    exam.ms_left = clock.ms_left
    exam.progress_saved_at = moment
    if exam.timed and (not progress.timer_on or no_time_sent or clock.held):
        exam.timer_interrupted = True
    return True
