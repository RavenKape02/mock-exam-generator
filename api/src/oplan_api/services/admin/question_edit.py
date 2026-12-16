"""Admin edits to a question's content, each one written to the audit log.

A changed key re-grades every past answer to the question in the same
transaction, logged as ``question.regrade`` when any answer changed.
"""

from __future__ import annotations

from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import Question, Topic
from oplan_api.schemas.admin.questions import QuestionEdit
from oplan_api.services.admin.audit import write_audit
from oplan_api.services.regrade import regrade_question
from oplan_api.services.timeutil import utc_now


class UnknownTopicError(ValueError):
    """The topic is not an active topic of the question's subject."""


def locked_question(session: Session, question_id: str) -> Question | None:
    """The question row, locked until the transaction ends, or None."""
    return session.scalar(
        select(Question)
        .where(Question.id == question_id)
        .with_for_update()
        .execution_options(populate_existing=True)
    )


def _topic_for(session: Session, question: Question, slug: str) -> Topic:
    """The topic ``slug`` of the question's subject. Its current topic is kept even if retired."""
    topic = session.scalar(
        select(Topic).where(Topic.subject_id == question.subject_id, Topic.slug == slug)
    )
    if topic is None or (not topic.is_active and topic.id != question.topic_id):
        raise UnknownTopicError(slug)
    return topic


def content_state(question: Question, topic_slug: str) -> dict[str, Any]:
    """The editable fields, as the audit log stores them."""
    return {
        "topic": topic_slug,
        "stem": question.stem,
        "options": question.options,
        "key": question.key,
        "keySource": question.key_source,
        "explanation": question.explanation,
    }


def edit_question(session: Session, question: Question, edit: QuestionEdit, actor_id: str) -> bool:
    """Apply ``edit`` to a locked question. Returns False when nothing changed.

    A changed key marks the key as ``fixed`` (no longer the printed one) and
    re-grades the past answers to the question. ``edited_at`` is set, so the
    bank loader leaves the edit alone.
    """
    topic = _topic_for(session, question, edit.topic)
    current_slug = session.scalar(select(Topic.slug).where(Topic.id == question.topic_id)) or ""
    before = content_state(question, current_slug)
    options = [{"label": option.label, "text": option.text} for option in edit.options]
    if (topic.id, edit.stem, options, edit.key, edit.explanation) == (
        question.topic_id,
        question.stem,
        question.options,
        question.key,
        question.explanation,
    ):
        return False
    old_key = question.key
    if edit.key != old_key:
        question.key_source = "fixed"
    question.topic_id = topic.id
    question.stem = edit.stem
    question.options = options
    question.key = edit.key
    question.explanation = edit.explanation
    now = utc_now()
    question.edited_at = question.updated_at = now
    session.flush()
    write_audit(
        session,
        actor_id=actor_id,
        action="question.edit",
        target_type="question",
        target_id=question.id,
        before=before,
        after=content_state(question, topic.slug),
    )
    if edit.key != old_key:
        result = regrade_question(session.connection(), question.id, edit.key, now)
        if result.answers:
            write_audit(
                session,
                actor_id=actor_id,
                action="question.regrade",
                target_type="question",
                target_id=question.id,
                before={"key": old_key},
                after={
                    "key": edit.key,
                    "answers": result.answers,
                    "exams": result.exams,
                    "scoreChanges": result.score_changes,
                },
            )
    return True
