"""Figure references as the frontend sees them.

The database stores only each figure's R2 key. The public URL is built from
``FIGURES_BASE_URL`` at read time, so the figures domain can change without
a migration. Figures go straight from R2 to the browser, never through the API.

Wide figures also have smaller copies in R2 for phones (``figures.variant_widths``).
A copy's key is derived from the main key (:func:`variant_key`), so the loader
that uploads them and the API that links them agree without storing more keys.
"""

from __future__ import annotations

import posixpath

from oplan_api.models.bank import Figure
from oplan_api.schemas.common import FigureRef, FigureVariant

# The smaller copies the loader makes of every figure wider than them, smallest first.
VARIANT_WIDTHS = (480, 960)
# Part of every copy's key. Copy keys hold no hash of the copy's own bytes, and R2 serves
# them as immutable, so bump this only when the copies' bytes change while the main key
# stays the same (say, a new way of resizing only the copies).
#
# Do not bump it for new VARIANT_WIDTHS (a new width has its own key) or for new WebP
# settings (they change the main object's bytes, so its key and every copy's key change
# too). The rev is not stored with the row, so until the deploy the old API would link
# copies of the rewritten rows under the old rev, and those are not in R2. For the same
# reason, ship a bump on its own, with nothing else that adds or changes figures.
#
# For all three, run the new loader (``oplan-load --upload-figures``) before the new API
# goes live.
VARIANT_REV = 1


def variant_key(r2_key: str, width: int) -> str:
    """The R2 key of the ``width``-pixel copy: ``-w{width}r{rev}`` before the extension.

    ``college/upcat/c-math-1-1a2b3c4d.webp`` -> ``college/upcat/c-math-1-1a2b3c4d-w480r1.webp``.
    """
    if width <= 0:
        raise ValueError(f"a copy's width must be positive, not {width}")
    stem, extension = posixpath.splitext(r2_key)
    return f"{stem}-w{width}r{VARIANT_REV}{extension}"


def variant_widths_for(main_width: int) -> tuple[int, ...]:
    """The copy widths a figure gets: each of :data:`VARIANT_WIDTHS` narrower than it."""
    return tuple(width for width in VARIANT_WIDTHS if width < main_width)


def figure_url(base_url: str, r2_key: str) -> str:
    """``FIGURES_BASE_URL`` + ``/`` + the key, with exactly one slash between them."""
    return f"{base_url.rstrip('/')}/{r2_key.lstrip('/')}"


def _variants(figure: Figure, base_url: str) -> list[FigureVariant]:
    """The figure's smaller copies, smallest first.

    Each height is worked out from the main object's size. The loader resizes a copy from
    the original file, so the stored copy can be a pixel taller or shorter.
    """
    return [
        FigureVariant(
            url=figure_url(base_url, variant_key(figure.r2_key, width)),
            width=width,
            height=max(1, round(figure.height * width / figure.width)),
        )
        for width in figure.variant_widths
    ]


def figure_ref(figure: Figure | None, base_url: str, alt: str | None = None) -> FigureRef | None:
    """The ``FigureRef`` for a question's figure, or ``None`` when it has none.

    ``alt`` is the question's own alt text (``questions.figure_alt``); when it
    is unset, the figure's shared alt is used.
    """
    if figure is None:
        return None
    return FigureRef(
        url=figure_url(base_url, figure.r2_key),
        width=figure.width,
        height=figure.height,
        alt=alt or figure.alt,
        variants=_variants(figure, base_url),
    )
