"""The paper of an in-progress exam: sections, numbered questions, passages and progress.

Questions are read into ``PaperQuestion``, which has no ``key`` or
``explanation`` field, so neither can leak into the response by accident.
The only keys on a paper are in ``checks``: a practice session's answers the
student already locked with Check. A mock never runs that query. Each item's
``report`` is the student's open report only (``PaperReport``), so an admin's
note on a closed report never reaches a paper.
"""

from __future__ import annotations

from collections import defaultdict
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import Exam, ExamItem, ExamSection, Figure, Passage, Question, Subject, Topic
from oplan_api.schemas.paper import (
    OptionOut,
    Paper,
    PaperItem,
    PaperQuestion,
    PaperSection,
    PassageOut,
    Progress,
)
from oplan_api.schemas.reports import PaperReport
from oplan_api.services.check import load_checks
from oplan_api.services.figures import figure_ref
from oplan_api.services.progress import writer_state
from oplan_api.services.records import exam_record, timer_on
from oplan_api.services.reports import my_reports_for

# Saved in ``exams.progress``; the timer state comes from there too, ``msLeft`` from its column.
_PROGRESS_KEYS = frozenset({"answers", "flags", "current", "startedSubjects"})


def saved_progress(exam: Exam) -> Progress:
    """The exam's saved progress, with defaults for a paper never saved before.

    The progress was checked when it was saved, so it is read back as is;
    anything unreadable (an older shape) falls back to a fresh start.
    """
    data: dict[str, Any] = {
        key: value for key, value in exam.progress.items() if key in _PROGRESS_KEYS
    }
    data["timerOn"] = timer_on(exam)
    data["msLeft"] = exam.ms_left
    try:
        return Progress.model_validate(data)
    except ValueError:
        return Progress(timer_on=exam.timed, ms_left=exam.ms_left)


def _question(
    question: Question, topic: str, figure: Figure | None, base_url: str
) -> PaperQuestion:
    # Only an uploaded figure has a working URL. Exams are built from uploaded
    # figures only; this guards against a figure re-keyed after the exam began.
    shown = figure if figure is not None and figure.uploaded_at is not None else None
    return PaperQuestion(
        id=question.id,
        topic=topic,
        passage_id=question.passage_id,
        stem=question.stem,
        figure=figure_ref(shown, base_url, question.figure_alt),
        options=[OptionOut(label=o["label"], text=o["text"]) for o in question.options],
        depends_on=question.depends_on,
        language=question.language,
    )


def load_paper(session: Session, exam: Exam, settings: Settings) -> Paper:
    """Build the paper of ``exam`` in five queries (record, sections, items, passages, reports).

    A practice session takes a sixth, for its checked answers.
    """
    sections = session.execute(
        select(ExamSection.position, ExamSection.minutes, Subject.slug)
        .join(Subject, Subject.id == ExamSection.subject_id)
        .where(ExamSection.exam_id == exam.id)
        .order_by(ExamSection.position)
    ).all()
    rows = session.execute(
        select(ExamItem, Question, Topic.slug, Subject.slug, Figure)
        .join(Question, Question.id == ExamItem.question_id)
        .join(Topic, Topic.id == ExamItem.topic_id)
        .join(Subject, Subject.id == ExamItem.subject_id)
        .outerjoin(Figure, Figure.id == Question.figure_id)
        .where(ExamItem.exam_id == exam.id)
        .order_by(ExamItem.position)
    ).all()

    reports = my_reports_for(
        session, exam.user_id, {question.id for _, question, *_ in rows}, open_only=True
    )
    items: dict[int, list[PaperItem]] = defaultdict(list)
    passage_ids: set[str] = set()
    for item, question, topic, subject, figure in rows:
        report = reports.get(question.id)
        if question.passage_id:
            passage_ids.add(question.passage_id)
        items[item.section_position].append(
            PaperItem(
                index=item.position,
                n=item.number,
                subject=subject,
                question=_question(question, topic, figure, settings.figures_base_url),
                report=None
                if report is None
                else PaperReport(
                    reason=report.reason, note=report.note, reported_at=report.reported_at
                ),
            )
        )
    passages = (
        session.scalars(select(Passage).where(Passage.id.in_(passage_ids))).all()
        if passage_ids
        else []
    )
    progress = saved_progress(exam)
    writer = writer_state(exam)
    # Drop a saved answer whose option no longer exists (the options were edited
    # during the exam), so the page does not show a choice it cannot display.
    labels = {question.id: {o["label"] for o in question.options} for _, question, *_ in rows}
    progress.answers = {
        qid: label
        for qid, label in progress.answers.items()
        if label is None or label in labels.get(qid, ())
    }
    return Paper(
        record=exam_record(session, exam, settings.tz),
        sections=[
            PaperSection(slug=slug, minutes=minutes, items=items[position])
            for position, minutes, slug in sections
        ],
        passages={p.id: PassageOut(id=p.id, title=p.title, text=p.text) for p in passages},
        progress=progress,
        progress_rev=writer.rev,
        progress_tab=writer.tab,
        checks=load_checks(session, exam),
    )
