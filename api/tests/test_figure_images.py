"""Resizing and re-encoding figures with Pillow (made-up images only)."""

import hashlib
import io
from pathlib import Path

import pytest
from PIL import Image

from oplan_api.loader.images import MAX_WIDTH, FigureError, fit_width, resize_image


def _save(path: Path, size: tuple[int, int], mode: str = "RGB", fmt: str = "PNG") -> Path:
    color: object = (200, 30, 30, 128) if mode == "RGBA" else (200, 30, 30)
    if mode in ("L", "P"):
        color = 120
    Image.new(mode, size, color).save(path, format=fmt)
    return path


def _open(data: bytes) -> Image.Image:
    return Image.open(io.BytesIO(data))


@pytest.mark.parametrize(
    ("size", "expected"),
    [
        ((800, 600), (800, 600)),  # small: unchanged, never upscaled
        ((1400, 900), (1400, 900)),  # exactly the limit
        ((2800, 1000), (1400, 500)),  # halved, ratio kept
        ((3000, 1), (1400, 1)),  # never zero high
    ],
)
def test_fit_width(size: tuple[int, int], expected: tuple[int, int]) -> None:
    assert fit_width(*size) == expected


def test_wide_figure_is_shrunk_to_webp(tmp_path: Path) -> None:
    resized = resize_image(_save(tmp_path / "wide.png", (2100, 700)))
    assert (resized.width, resized.height) == (MAX_WIDTH, 467)
    assert resized.content_type == "image/webp"
    with _open(resized.data) as image:
        assert image.format == "WEBP"
        assert image.size == (MAX_WIDTH, 467)
    assert resized.nbytes == len(resized.data)
    assert resized.sha256 == hashlib.sha256(resized.data).hexdigest()


def test_small_figure_keeps_its_size(tmp_path: Path) -> None:
    resized = resize_image(_save(tmp_path / "small.webp", (300, 120), fmt="WEBP"))
    assert (resized.width, resized.height) == (300, 120)


def test_encoding_is_deterministic(tmp_path: Path) -> None:
    path = _save(tmp_path / "f.png", (1600, 900))
    assert resize_image(path).sha256 == resize_image(path).sha256


@pytest.mark.parametrize(("mode", "alpha"), [("RGBA", True), ("L", False), ("P", False)])
def test_modes_become_rgb_or_rgba(tmp_path: Path, mode: str, alpha: bool) -> None:
    resized = resize_image(_save(tmp_path / f"{mode}.png", (50, 40), mode=mode))
    with _open(resized.data) as image:
        assert image.mode == ("RGBA" if alpha else "RGB")


def test_exif_rotation_is_applied(tmp_path: Path) -> None:
    path = tmp_path / "rotated.jpg"
    exif = Image.Exif()
    exif[0x0112] = 6  # orientation: rotate 90 degrees clockwise to view
    Image.new("RGB", (60, 20), (10, 10, 10)).save(path, format="JPEG", exif=exif)
    resized = resize_image(path)
    assert (resized.width, resized.height) == (20, 60)


def test_unreadable_file_is_a_figure_error(tmp_path: Path) -> None:
    path = tmp_path / "broken.webp"
    path.write_bytes(b"not an image")
    with pytest.raises(FigureError, match=r"broken\.webp"):
        resize_image(path)


def test_a_phone_copy_is_resized_from_the_original(tmp_path: Path) -> None:
    resized = resize_image(_save(tmp_path / "wide.png", (2000, 1000)), 480)
    assert (resized.width, resized.height) == (480, 240)
    with _open(resized.data) as image:
        assert image.size == (480, 240)


def test_a_phone_copy_is_never_upscaled(tmp_path: Path) -> None:
    resized = resize_image(_save(tmp_path / "narrow.png", (300, 100)), 480)
    assert (resized.width, resized.height) == (300, 100)
