"""The public runtime config the web app reads before it starts."""

from __future__ import annotations

from oplan_api.schemas.base import ApiModel


class PublicConfig(ApiModel):
    """Public keys and URLs. None of these are secrets.

    They are served at runtime rather than baked into the frontend build, so
    one container image works in every environment and no key string is
    committed to the repo. A key that is not configured comes back as ``null``.
    """

    clerk_publishable_key: str | None
    turnstile_site_key: str | None
    figures_base_url: str
