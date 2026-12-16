"""Figure URLs built from FIGURES_BASE_URL (no database: plain model objects)."""

import pytest

from oplan_api.config import Settings
from oplan_api.models.bank import Figure
from oplan_api.services.figures import VARIANT_REV, figure_ref, figure_url
from tests.conftest import make_settings

KEY = "high_school/book1/book1-ar-001-0123abcd.webp"


def _figure(
    alt: str | None = "Four made-up shapes",
    width: int = 700,
    height: int = 350,
    variant_widths: tuple[int, ...] = (),
) -> Figure:
    return Figure(
        id="book1-ar-001",
        r2_key=KEY,
        width=width,
        height=height,
        alt=alt,
        variant_widths=list(variant_widths),
    )


@pytest.mark.parametrize("base", ["https://figures.example.test", "https://figures.example.test/"])
def test_url_joins_base_and_key_with_one_slash(base: str) -> None:
    assert figure_url(base, KEY) == f"https://figures.example.test/{KEY}"
    assert figure_url(base, "/" + KEY) == f"https://figures.example.test/{KEY}"


def test_ref_uses_the_configured_base_url() -> None:
    settings: Settings = make_settings(figures_base_url="https://cdn.example.test/")
    ref = figure_ref(_figure(), settings.figures_base_url)
    assert ref is not None
    assert ref.model_dump() == {
        "url": f"https://cdn.example.test/{KEY}",
        "width": 700,
        "height": 350,
        "alt": "Four made-up shapes",
        "variants": [],
    }


def test_question_alt_overrides_the_shared_alt() -> None:
    ref = figure_ref(_figure(), "https://f.example.test", alt="Shapes for this question")
    assert ref is not None
    assert ref.alt == "Shapes for this question"


def test_missing_alt_stays_null() -> None:
    ref = figure_ref(_figure(alt=None), "https://f.example.test")
    assert ref is not None
    assert ref.alt is None


def test_ref_lists_the_smaller_copies_with_their_urls_and_heights() -> None:
    figure = _figure(width=1400, height=876, variant_widths=(480, 960))
    ref = figure_ref(figure, "https://f.example.test/")
    assert ref is not None
    assert (ref.width, ref.height) == (1400, 876)
    stem = KEY.removesuffix(".webp")
    assert [variant.model_dump() for variant in ref.variants] == [
        {
            "url": f"https://f.example.test/{stem}-w480r{VARIANT_REV}.webp",
            "width": 480,
            "height": 300,
        },
        {
            "url": f"https://f.example.test/{stem}-w960r{VARIANT_REV}.webp",
            "width": 960,
            "height": 601,
        },
    ]


def test_a_very_flat_copy_is_at_least_one_pixel_high() -> None:
    ref = figure_ref(_figure(width=1400, height=1, variant_widths=(480,)), "https://f.example.test")
    assert ref is not None
    assert ref.variants[0].height == 1


def test_no_figure_gives_no_ref() -> None:
    assert figure_ref(None, "https://f.example.test") is None
