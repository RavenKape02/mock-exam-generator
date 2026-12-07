from collections.abc import Callable
from urllib.parse import parse_qs

import httpx
import pytest

from oplan_api.services.turnstile import (
    SITEVERIFY_URL,
    TEST_SECRET_ALWAYS_PASSES,
    TEST_TOKEN,
    TurnstileError,
    client_ip,
    verify_turnstile,
)

SECRET = "made-up-turnstile-secret"
HOSTS = ["oplanaral.tech", "localhost"]
PASSING = {"success": True, "hostname": "oplanaral.tech", "action": "start-exam"}


def client_for(handler: Callable[[httpx.Request], httpx.Response]) -> httpx.Client:
    return httpx.Client(transport=httpx.MockTransport(handler))


def answering(body: object, status: int = 200) -> httpx.Client:
    return client_for(lambda _request: httpx.Response(status, json=body))


def verify(client: httpx.Client, **overrides) -> None:
    args = {
        "secret": SECRET,
        "token": "made-up-token",
        "remote_ip": "203.0.113.7",
        "allowed_hostnames": HOSTS,
    }
    args.update(overrides)
    verify_turnstile(client, **args)


def test_a_passing_token_sends_the_documented_form() -> None:
    sent: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        sent.append(request)
        return httpx.Response(200, json=PASSING)

    verify(client_for(handler))

    (request,) = sent
    assert str(request.url) == SITEVERIFY_URL
    assert request.method == "POST"
    form = parse_qs(request.content.decode())
    assert form["secret"] == [SECRET]
    assert form["response"] == ["made-up-token"]
    assert form["remoteip"] == ["203.0.113.7"]
    assert len(form["idempotency_key"][0]) == 36


def test_remote_ip_is_left_out_when_unknown() -> None:
    sent: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        sent.append(request)
        return httpx.Response(200, json=PASSING)

    verify(client_for(handler), remote_ip=None)

    assert "remoteip" not in parse_qs(sent[0].content.decode())


def test_hostnames_match_without_case() -> None:
    verify(answering({**PASSING, "hostname": "LocalHost"}))


@pytest.mark.parametrize(
    "body",
    [
        {"success": False, "error-codes": ["timeout-or-duplicate"]},
        {"success": "true", "hostname": "oplanaral.tech", "action": "start-exam"},
        {**PASSING, "hostname": "evil.example"},
        {**PASSING, "hostname": None},
        {**PASSING, "action": "login"},
        {key: value for key, value in PASSING.items() if key != "action"},
        ["not", "an", "object"],
    ],
)
def test_anything_but_a_clean_pass_fails(body: object) -> None:
    with pytest.raises(TurnstileError):
        verify(answering(body))


def test_a_server_error_fails() -> None:
    with pytest.raises(TurnstileError, match="500"):
        verify(answering(PASSING, status=500))


def test_a_non_json_answer_fails() -> None:
    client = client_for(lambda _r: httpx.Response(200, content=b"<html>"))

    with pytest.raises(TurnstileError, match="JSON"):
        verify(client)


def test_a_timeout_fails() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ReadTimeout("too slow", request=request)

    with pytest.raises(TurnstileError, match="ReadTimeout"):
        verify(client_for(handler))


def test_a_missing_secret_fails_without_calling_cloudflare() -> None:
    def handler(_request: httpx.Request) -> httpx.Response:
        raise AssertionError("must not be called")

    with pytest.raises(TurnstileError, match="not set"):
        verify(client_for(handler), secret=None)


def test_errors_never_contain_the_token_or_secret() -> None:
    try:
        verify(answering({"success": False, "error-codes": ["invalid-input-response"]}))
    except TurnstileError as exc:
        assert "made-up-token" not in str(exc)
        assert SECRET not in str(exc)
    else:
        pytest.fail("expected a TurnstileError")


@pytest.mark.parametrize(
    ("headers", "expected"),
    [
        # A client-sent CF-Connecting-IP is ignored (the records are DNS-only).
        ({"cf-connecting-ip": "198.51.100.1", "x-forwarded-for": "203.0.113.9"}, "203.0.113.9"),
        # Heroku appends the real address; earlier hops are client-controlled.
        ({"x-forwarded-for": "198.51.100.1, 203.0.113.9"}, "203.0.113.9"),
        ({"x-forwarded-for": " "}, None),
        ({}, None),
    ],
)
def test_client_ip(headers: dict[str, str], expected: str | None) -> None:
    assert client_ip(headers) == expected


# Shape of Cloudflare's answer to the always-pass test secret: no real hostname or action.
TEST_ANSWER = {"success": True, "hostname": "example.com", "action": ""}


def test_the_dummy_token_is_checked_with_the_test_secret_when_allowed() -> None:
    sent: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        sent.append(request)
        return httpx.Response(200, json=TEST_ANSWER)

    verify(client_for(handler), token=TEST_TOKEN, allow_test_keys=True)

    form = parse_qs(sent[0].content.decode())
    assert form["secret"] == [TEST_SECRET_ALWAYS_PASSES]
    assert form["response"] == [TEST_TOKEN]


def test_the_dummy_token_works_without_a_real_secret_when_allowed() -> None:
    verify(answering(TEST_ANSWER), secret=None, token=TEST_TOKEN, allow_test_keys=True)


def test_the_dummy_token_uses_the_real_secret_and_checks_when_not_allowed() -> None:
    sent: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        sent.append(request)
        return httpx.Response(200, json=TEST_ANSWER)

    with pytest.raises(TurnstileError, match="hostname"):
        verify(client_for(handler), token=TEST_TOKEN)
    assert parse_qs(sent[0].content.decode())["secret"] == [SECRET]


def test_a_real_token_is_checked_as_usual_when_test_keys_are_allowed() -> None:
    with pytest.raises(TurnstileError, match="hostname"):
        verify(answering(TEST_ANSWER), allow_test_keys=True)
