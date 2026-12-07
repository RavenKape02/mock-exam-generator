"""Where a figure lives in R2: content-hashed keys and public URLs.

R2 keys are content-hashed: ``{level}/{source}/{id}-{sha8}.webp``, where
``sha8`` is the start of the uploaded bytes' sha256. A key therefore changes
whenever the bytes do, so an object is never overwritten and a cached copy
can never go stale.
"""

from __future__ import annotations

import re

from oplan_api.loader.images import ResizedImage
from oplan_api.loader.upsert_figures import r2_key

WEBP_SUFFIX = ".webp"
_SHA256 = re.compile(r"[0-9a-f]{64}")
_SEGMENT = re.compile(r"[a-z0-9][a-z0-9_-]*")


def figure_key(level: str, source: str, figure_id: str, image: ResizedImage) -> str:
    """The R2 key for a resized figure. Each part must be a plain, URL-safe slug."""
    for name, value in (("level", level), ("source", source), ("figure id", figure_id)):
        if not _SEGMENT.fullmatch(value):
            raise ValueError(f"{name} {value!r} is not a lowercase slug")
    if not _SHA256.fullmatch(image.sha256):
        raise ValueError("sha256 must be 64 lowercase hex digits")
    return r2_key(level, source, figure_id, image.sha256, WEBP_SUFFIX)


def public_url(base_url: str, key: str) -> str:
    """The object's address on the public figures domain."""
    return f"{base_url.rstrip('/')}/{key}"
