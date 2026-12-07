"""Figure references as the frontend sees them.

The database stores only each figure's R2 key. The public URL is built from
``FIGURES_BASE_URL`` at read time, so the figures domain can change without
a migration. Figures go straight from R2 to the browser, never through the API.
"""

from __future__ import annotations

from oplan_api.models.bank import Figure
from oplan_api.schemas.common import FigureRef


def figure_url(base_url: str, r2_key: str) -> str:
    """``FIGURES_BASE_URL`` + ``/`` + the key, with exactly one slash between them."""
    return f"{base_url.rstrip('/')}/{r2_key.lstrip('/')}"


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
    )
