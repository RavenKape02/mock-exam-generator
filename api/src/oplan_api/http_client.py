"""One shared outbound HTTP client (Clerk's Backend API, later Turnstile).

It lives on ``app.state.http_client`` and is closed on shutdown. Tests swap it
for an ``httpx.Client`` with a ``MockTransport``, so no test makes a network call.
"""

from __future__ import annotations

import ssl
from functools import cache
from typing import Annotated

import certifi
import httpx
from fastapi import Depends, FastAPI, Request

TIMEOUT_SECONDS = 10.0


@cache
def tls_context() -> ssl.SSLContext:
    """One verified TLS context per process; loading the CA bundle is the slow part.

    It uses certifi's bundle, as httpx does by default, so it works the same in
    a slim container with no system CA store.
    """
    return ssl.create_default_context(cafile=certifi.where())


def make_http_client() -> httpx.Client:
    return httpx.Client(verify=tls_context(), timeout=TIMEOUT_SECONDS, follow_redirects=False)


def init_http_client(app: FastAPI) -> None:
    app.state.http_client = make_http_client()


def close_http_client(app: FastAPI) -> None:
    client: httpx.Client | None = getattr(app.state, "http_client", None)
    if client is not None:
        client.close()


def get_http_client(request: Request) -> httpx.Client:
    """FastAPI dependency: the app's outbound client."""
    return request.app.state.http_client


HttpClient = Annotated[httpx.Client, Depends(get_http_client)]
