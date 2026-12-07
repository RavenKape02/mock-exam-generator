"""The base model every API schema extends."""

from __future__ import annotations

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class ApiModel(BaseModel):
    """A Pydantic model that speaks camelCase on the wire.

    Python code uses snake_case attributes; JSON in and out uses camelCase keys
    to match the frontend's TypeScript types. Input is accepted in either
    form, output always uses the camelCase alias, and unknown input keys are
    rejected so a typo in a request body is a 422 rather than silently ignored.
    ``from_attributes`` lets a schema be built straight from an ORM object.
    """

    model_config = ConfigDict(
        alias_generator=to_camel,
        serialize_by_alias=True,
        validate_by_name=True,
        validate_by_alias=True,
        from_attributes=True,
        extra="forbid",
    )
