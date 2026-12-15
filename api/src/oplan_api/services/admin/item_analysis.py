"""How students answered one question: the share right and the spread of picks."""

from __future__ import annotations

from collections import Counter
from collections.abc import Sequence

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from oplan_api.models import Answer, Exam, ExamItem, Question
from oplan_api.schemas.admin.questions import AnswerStats, OptionCount
from oplan_api.services.scoring import percent


def answer_stats(session: Session, question: Question, admin_ids: Sequence[str]) -> AnswerStats:
    """Answers to ``question`` in submitted exams, mock and practice alike, admins left out.

    Only ``status = 'done'`` exams count: a practice Check writes its row before submit, so an
    in-progress (or later discarded) practice can hold rows that are not final. Test accounts
    count, because they are real takers. ``right`` compares each pick with today's key, and
    ``regraded`` counts the answers whose key was corrected after they were marked.
    """
    regraded = Answer.original_key.is_not(None)
    rows = session.execute(
        select(Answer.chosen, regraded, func.count())
        .join(
            ExamItem,
            (ExamItem.exam_id == Answer.exam_id) & (ExamItem.position == Answer.position),
        )
        .join(Exam, Exam.id == Answer.exam_id)
        .where(
            ExamItem.question_id == question.id,
            Exam.status == "done",
            Exam.user_id.not_in(admin_ids),
        )
        .group_by(Answer.chosen, regraded)
    )
    picks: Counter[str | None] = Counter()
    regraded_count = 0
    for chosen, was_regraded, count in rows:
        picks[chosen] += count
        if was_regraded:
            regraded_count += count
    total = picks.total()
    right = picks[question.key]
    # Every option of the question in order, plus any label picked before an edit removed it.
    labels = {option["label"] for option in question.options}
    labels.update(label for label in picks if label is not None)
    return AnswerStats(
        total=total,
        blank=picks[None],
        right=right,
        percent_right=percent(right, total) if total else None,
        options=[
            OptionCount.model_validate({"label": label, "count": picks[label]})
            for label in sorted(labels)
        ],
        regraded=regraded_count,
    )
