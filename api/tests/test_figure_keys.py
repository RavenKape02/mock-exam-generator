"""Content-hashed R2 keys and public URLs for figures."""

import hashlib

import pytest

from oplan_api.loader.images import ResizedImage
from oplan_api.loader.r2 import figure_key, public_url


def _image(data: bytes = b"made-up webp bytes") -> ResizedImage:
    return ResizedImage(data, 10, 10, hashlib.sha256(data).hexdigest())


def test_key_uses_the_first_eight_hex_digits_of_the_new_bytes() -> None:
    image = _image()
    key = figure_key("high_school", "book1", "book1-ar-001", image)
    assert key == f"high_school/book1/book1-ar-001-{image.sha256[:8]}.webp"


def test_key_changes_when_the_bytes_change() -> None:
    one = figure_key("college", "upcat", "c-math-2", _image(b"one"))
    two = figure_key("college", "upcat", "c-math-2", _image(b"two"))
    assert one != two


@pytest.mark.parametrize(
    ("level", "source", "figure_id"),
    [
        ("College", "upcat", "c-1"),
        ("college", "up cat", "c-1"),
        ("college", "upcat", "../c-1"),
        ("college", "upcat", ""),
    ],
)
def test_key_parts_must_be_slugs(level: str, source: str, figure_id: str) -> None:
    with pytest.raises(ValueError, match="slug"):
        figure_key(level, source, figure_id, _image())


def test_key_needs_a_full_sha256() -> None:
    with pytest.raises(ValueError, match="sha256"):
        figure_key("college", "upcat", "c-1", ResizedImage(b"x", 1, 1, "abc"))


@pytest.mark.parametrize("base", ["https://figures.example.test", "https://figures.example.test/"])
def test_public_url(base: str) -> None:
    assert public_url(base, "college/upcat/c-1-0123abcd.webp") == (
        "https://figures.example.test/college/upcat/c-1-0123abcd.webp"
    )
