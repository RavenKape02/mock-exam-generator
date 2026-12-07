"""PATCH /api/admin/generation-items/{id}: the researcher's label for a disagreement."""

from __future__ import annotations

from fastapi import APIRouter

from oplan_api.auth.deps import AdminUser
from oplan_api.db import DbSession
from oplan_api.errors import AppError
from oplan_api.schemas.admin.labels import GenerationItemOut, ItemLabel
from oplan_api.services.admin.labels import (
    AnswerNotAnOptionError,
    ItemAgreedError,
    label_item,
    locked_item,
    parse_item_id,
)

router = APIRouter()


@router.patch("/generation-items/{item_id}")
def update_label(
    item_id: str, label: ItemLabel, admin: AdminUser, db: DbSession
) -> GenerationItemOut:
    """Label a generated question LLM 2 disagreed with. Agreed items are 422."""
    parsed = parse_item_id(item_id)
    item = locked_item(db, parsed) if parsed is not None else None
    if item is None:
        raise AppError(404, "not_found", "We could not find that generated question.")
    try:
        label_item(db, item, label, admin.clerk_id)
    except ItemAgreedError:
        raise AppError(
            422, "item_agreed", "Only questions LLM 2 disagreed with can be labelled."
        ) from None
    except AnswerNotAnOptionError:
        raise AppError(
            422,
            "validation",
            "The answer must be one of the question's options.",
            details={
                "errors": [
                    {"loc": ["body", "humanAnswer"], "msg": "not an option", "type": "option"}
                ]
            },
        ) from None
    db.commit()
    return GenerationItemOut.model_validate(item)
