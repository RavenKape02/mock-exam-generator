"""The review of a done exam, built from its items and the answers saved at grading time.

The key shown is ``answers.key``, the key the answer is graded against, so the
review always agrees with the score. A key fix re-grades the answer
(``services/regrade.py``), so it then shows the corrected key, and the item's
``originalKey`` says what the key was at grading time.
"""

from __future__ import annotations

from collections import defaultdict

from sqlalchemy import and_, select
from sqlalchemy.orm import Session

from oplan_api.config import Settings
from oplan_api.models import (
    Answer,
    Exam,
    ExamItem,
    ExamSection,
    Figure,
    Passage,
    Question,
    Source,
    Subject,
    Topic,
)
from oplan_api.schemas.paper import OptionOut, PassageOut
from oplan_api.schemas.review import Review, ReviewItem, ReviewQuestion, ReviewSection
from oplan_api.services.figures import figure_ref
from oplan_api.services.records import exam_record
from oplan_api.services.reports import my_reports_for
from oplan_api.services.saved import saved_ids


def review_question(
    question: Question,
    topic: str,
    figure: Figure | None,
    source: str | None,
    key: str,
    base_url: str,
) -> ReviewQuestion:
    """``question`` with ``key``, its explanation and its source. Learn uses it too."""
    # Only an uploaded figure has a working URL.
    shown = figure if figure is not None and figure.uploaded_at is not None else None
    return ReviewQuestion(
        id=question.id,
        topic=topic,
        passage_id=question.passage_id,
        stem=question.stem,
        figure=figure_ref(shown, base_url, question.figure_alt),
        options=[OptionOut(label=o["label"], text=o["text"]) for o in question.options],
        depends_on=question.depends_on,
        language=question.language,
        key=key,
        explanation=question.explanation,
        source=source,
    )


def edited_after(question: Question, answer: Answer, exam: Exam) -> bool:
    """Whether an admin edited ``question`` after ``exam`` was submitted, without a key fix.

    A corrected key has its own note (``originalKey``), so it wins over this one.
    """
    return (
        answer.original_key is None
        and question.edited_at is not None
        and exam.submitted_at is not None
        and question.edited_at > exam.submitted_at
    )


def load_review(session: Session, exam: Exam, settings: Settings) -> Review:
    """Build the review of a done ``exam`` (record, sections, items with answers, passages).

    Each item also carries the exam owner's latest report on its question, if any,
    with what happened to it, and whether the owner has saved the question. Each
    question names the source it comes from, or null when it has none.
    """
    sections = session.execute(
        select(ExamSection.position, Subject.slug)
        .join(Subject, Subject.id == ExamSection.subject_id)
        .where(ExamSection.exam_id == exam.id)
        .order_by(ExamSection.position)
    ).all()
    rows = session.execute(
        select(ExamItem, Question, Topic.slug, Subject.slug, Figure, Source.slug, Answer)
        .join(Question, Question.id == ExamItem.question_id)
        .join(Topic, Topic.id == ExamItem.topic_id)
        .join(Subject, Subject.id == ExamItem.subject_id)
        .join(
            Answer,
            and_(Answer.exam_id == ExamItem.exam_id, Answer.position == ExamItem.position),
        )
        .outerjoin(Figure, Figure.id == Question.figure_id)
        .outerjoin(Source, Source.id == Question.source_id)
        .where(ExamItem.exam_id == exam.id)
        .order_by(ExamItem.position)
    ).all()

    question_ids = [row[1].id for row in rows]
    reports = my_reports_for(session, exam.user_id, question_ids)
    saved = saved_ids(session, exam.user_id, question_ids)
    items: dict[int, list[ReviewItem]] = defaultdict(list)
    passage_ids: set[str] = set()
    for item, question, topic, subject, figure, source, answer in rows:
        if question.passage_id:
            passage_ids.add(question.passage_id)
        items[item.section_position].append(
            ReviewItem(
                index=item.position,
                n=item.number,
                subject=subject,
                question=review_question(
                    question, topic, figure, source, answer.key, settings.figures_base_url
                ),
                chosen=answer.chosen,
                correct=answer.is_correct,
                flagged=answer.flagged,
                saved=question.id in saved,
                original_key=answer.original_key,
                edited_after=edited_after(question, answer, exam),
                report=reports.get(question.id),
            )
        )
    passages = (
        session.scalars(select(Passage).where(Passage.id.in_(passage_ids))).all()
        if passage_ids
        else []
    )
    return Review(
        record=exam_record(session, exam, settings.tz),
        sections=[ReviewSection(slug=slug, items=items[position]) for position, slug in sections],
        passages={p.id: PassageOut(id=p.id, title=p.title, text=p.text) for p in passages},
    )
