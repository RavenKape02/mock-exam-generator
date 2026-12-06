"""Request bodies over MAX_BODY_BYTES get 413 before auth or JSON parsing runs."""

from __future__ import annotations

from collections.abc import Iterator

import pytest
from fastapi.testclient import TestClient
from pydantic import ValidationError

from oplan_api.body_limit import MAX_BODY_BYTES
from oplan_api.schemas.paper import Progress
from oplan_api.schemas.submit import SubmitExam

OVERSIZED = b'{"answers": {"' + b"x" * MAX_BODY_BYTES + b'": "A"}, "reason": "submit"}'


def test_an_oversized_body_without_a_token_gets_413(client: TestClient) -> None:
    response = client.post(
        "/api/exams/abc/submit",
        content=OVERSIZED,
        headers={"Content-Type": "application/json"},
    )

    assert response.status_code == 413
    assert response.json()["code"] == "too_large"


def test_a_chunked_body_without_a_content_length_is_capped_too(client: TestClient) -> None:
    def chunks() -> Iterator[bytes]:
        step = 64 * 1024
        for start in range(0, len(OVERSIZED), step):
            yield OVERSIZED[start : start + step]

    response = client.put(
        "/api/exams/abc/progress",
        content=chunks(),
        headers={"Content-Type": "application/json"},
    )

    assert response.status_code == 413
    assert response.json()["code"] == "too_large"


def test_a_body_under_the_cap_reaches_auth(client: TestClient) -> None:
    response = client.post(
        "/api/exams/abc/submit",
        json={"answers": {}, "reason": "submit"},
    )

    assert response.status_code == 401


def test_long_question_ids_are_refused() -> None:
    long_id = "q" * 129

    with pytest.raises(ValidationError):
        Progress.model_validate({"answers": {long_id: "A"}, "timerOn": False})
    with pytest.raises(ValidationError):
        Progress.model_validate({"flags": [long_id], "timerOn": False})
    with pytest.raises(ValidationError):
        SubmitExam.model_validate({"answers": {long_id: "A"}, "reason": "submit"})
