from dataclasses import dataclass

import pytest
from pydantic import ValidationError

from oplan_api.schemas.base import ApiModel


class Usage(ApiModel):
    used_today: int
    daily_limit: int


def test_dumps_camel_case() -> None:
    usage = Usage(used_today=3, daily_limit=10)

    assert usage.model_dump() == {"usedToday": 3, "dailyLimit": 10}
    assert usage.model_dump_json() == '{"usedToday":3,"dailyLimit":10}'


def test_accepts_camel_and_snake_input() -> None:
    assert Usage.model_validate({"usedToday": 1, "dailyLimit": 2}).used_today == 1
    assert Usage.model_validate({"used_today": 1, "daily_limit": 2}).daily_limit == 2


def test_rejects_unknown_keys() -> None:
    with pytest.raises(ValidationError):
        Usage.model_validate({"usedToday": 1, "dailyLimit": 2, "extra": True})


def test_builds_from_attributes() -> None:
    @dataclass
    class Row:
        used_today: int
        daily_limit: int
        unrelated: str = "ignored"

    assert Usage.model_validate(Row(4, 5)).model_dump() == {"usedToday": 4, "dailyLimit": 5}
