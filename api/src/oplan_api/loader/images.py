"""Resize and re-encode figures before they go to R2.

The bank's figures are page-resolution crops. Each one is scaled down to at
most :data:`MAX_WIDTH` pixels wide (never up) and saved as WebP, which cuts
most of the bytes while staying sharp on a phone or a laptop screen. The
smaller copies for phones (``services.figures.VARIANT_WIDTHS``) are made the
same way, from the original file, with a smaller ``max_width``.
"""

from __future__ import annotations

import hashlib
import io
from dataclasses import dataclass
from pathlib import Path

from PIL import Image, ImageOps, UnidentifiedImageError

from oplan_api.loader.errors import LoaderError

MAX_WIDTH = 1400
# Changing these gives every figure a new main key, and so new copy keys: run the new loader
# before the new API, and leave services.figures.VARIANT_REV alone (see its comment).
WEBP_QUALITY = 85
WEBP_METHOD = 6  # slowest, smallest output; the loader runs offline
WEBP_CONTENT_TYPE = "image/webp"


class FigureError(LoaderError):
    """A figure could not be processed or uploaded. Figures done so far are kept."""


@dataclass(frozen=True, slots=True)
class ResizedImage:
    """The bytes to upload and the facts the ``figures`` row records about them."""

    data: bytes
    width: int
    height: int
    sha256: str
    content_type: str = WEBP_CONTENT_TYPE

    @property
    def nbytes(self) -> int:
        return len(self.data)


def fit_width(width: int, height: int, max_width: int = MAX_WIDTH) -> tuple[int, int]:
    """The size to save at: ``max_width`` wide at most, aspect ratio kept, never upscaled."""
    if width <= max_width:
        return width, height
    return max_width, max(1, round(height * max_width / width))


def _webp_ready(image: Image.Image) -> Image.Image:
    """Convert to RGB, or RGBA when the image has any transparency."""
    has_alpha = image.mode in ("RGBA", "LA", "PA") or "transparency" in image.info
    target = "RGBA" if has_alpha else "RGB"
    return image if image.mode == target else image.convert(target)


def resize_image(path: Path, max_width: int = MAX_WIDTH) -> ResizedImage:
    """Read ``path``, shrink it to fit ``max_width`` and re-encode it as WebP.

    EXIF orientation is applied first, so a rotated photo stays upright once
    its metadata is dropped. The output is deterministic for the same input
    and Pillow build, so its sha256 can name the R2 object.
    """
    try:
        with Image.open(path) as opened:
            image = ImageOps.exif_transpose(opened)
            image = _webp_ready(image)
            size = fit_width(image.width, image.height, max_width)
            if size != image.size:
                image = image.resize(size, Image.Resampling.LANCZOS)
            buffer = io.BytesIO()
            image.save(
                buffer,
                format="WEBP",
                quality=WEBP_QUALITY,
                method=WEBP_METHOD,
                exif=b"",
                icc_profile=None,
            )
    except (UnidentifiedImageError, OSError) as exc:
        raise FigureError(f"figure {path.name} could not be re-encoded ({exc})") from None
    data = buffer.getvalue()
    return ResizedImage(
        data=data,
        width=size[0],
        height=size[1],
        sha256=hashlib.sha256(data).hexdigest(),
    )
