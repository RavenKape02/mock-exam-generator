"""Labelling disagreements. Agreements are never hand-checked (D8)."""

from __future__ import annotations

from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from oplan_api.models import GenerationItem, Question
from oplan_api.schemas.admin.labels import ItemLabel
from oplan_api.services.admin.audit import write_audit
from oplan_api.services.timeutil import utc_now

MAX_BIGINT = 2**63 - 1


class ItemAgreedError(Exception):
    """LLM 2 agreed with this item, so it takes no label."""


class AnswerNotAnOptionError(ValueError):
    """``humanAnswer`` is not one of the question's option labels."""


def parse_item_id(raw: str) -> int | None:
    """The item id from a URL, or None when it cannot be one (so it is simply not found)."""
    if not raw.isascii() or not raw.isdigit():
        return None
    value = int(raw)
    return value if 0 < value <= MAX_BIGINT else None


def locked_item(session: Session, item_id: int) -> GenerationItem | None:
    return session.scalar(
        select(GenerationItem)
        .where(GenerationItem.id == item_id)
        .with_for_update()
        .execution_options(populate_existing=True)
    )


def _label_state(item: GenerationItem) -> dict[str, Any]:
    return {
        "humanLabel": item.human_label,
        "humanAnswer": item.human_answer,
        "humanNote": item.human_note,
    }


def label_item(session: Session, item: GenerationItem, label: ItemLabel, actor_id: str) -> None:
    """Save the label on a locked item and log it. Relabelling replaces the old label."""
    if item.agreed:
        raise ItemAgreedError(item.id)
    if label.human_answer is not None:
        options = session.scalar(select(Question.options).where(Question.id == item.question_id))
        labels = {option.get("label") for option in options or []}
        if label.human_answer not in labels:
            raise AnswerNotAnOptionError(label.human_answer)
    before = _label_state(item)
    item.human_label = label.human_label
    item.human_answer = label.human_answer
    item.human_note = label.human_note or None
    item.labelled_at = utc_now()
    session.flush()
    write_audit(
        session,
        actor_id=actor_id,
        action="item.label",
        target_type="generation_item",
        target_id=str(item.id),
        before=before,
        after=_label_state(item),
    )
