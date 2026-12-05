"""Is a figure already in R2? Ask the public figures domain.

Because keys are content-hashed, a ``HEAD`` on the object's public URL that
answers 200 means the identical bytes are already in the bucket, so the
upload can be skipped. R2 is the source of truth, so this works even against
a fresh database.
"""

from __future__ import annotations

from dataclasses import dataclass

import httpx

from oplan_api.loader.images import FigureError

HEAD_TIMEOUT_SECONDS = 20
USER_AGENT = "oplan-load (figure check)"


@dataclass(slots=True)
class PublicObjectCheck:
    """``check(url)`` is True when the object answers 200 (redirects are not followed).

    Any other status means "upload it": putting the same bytes again is
    harmless. Only a failure to reach the domain at all stops the run.
    """

    client: httpx.Client

    def __call__(self, url: str) -> bool:
        try:
            response = self.client.head(url, follow_redirects=False)
        except httpx.HTTPError as exc:
            raise FigureError(f"could not reach {url} ({type(exc).__name__}: {exc})") from None
        return response.status_code == httpx.codes.OK


def public_check_client() -> httpx.Client:
    """An HTTP client for :class:`PublicObjectCheck`, shared by the upload threads."""
    return httpx.Client(
        timeout=HEAD_TIMEOUT_SECONDS,
        headers={"User-Agent": USER_AGENT},
        limits=httpx.Limits(max_connections=8),
    )
