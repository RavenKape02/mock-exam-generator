"""Test doubles for the figure upload: an in-memory uploader and made-up figures."""

import threading
import time
from pathlib import Path

from oplan_api.loader.images import FigureError
from oplan_api.loader.upsert_figures import FigurePlan
from tests.bank_factory import write_image

BASE = "https://figures.example.test"


class FakeUploader:
    """Stores puts in memory; ``fail_on`` (a figure id) makes that figure's upload fail."""

    def __init__(self, fail_on: str | None = None, hold: float = 0.0) -> None:
        self.fail_on = fail_on
        self.hold = hold  # seconds each good upload takes
        self.objects: dict[str, bytes] = {}
        self.lock = threading.Lock()

    def put(self, key: str, data: bytes, content_type: str) -> None:
        assert content_type == "image/webp"
        if self.fail_on and f"/{self.fail_on}-" in key:
            raise FigureError(f"wrangler could not upload {key} (exit 1): made-up failure")
        time.sleep(self.hold)
        with self.lock:
            self.objects[key] = data


def make_plans(folder: Path, count: int, size: tuple[int, int] = (60, 30)) -> list[FigurePlan]:
    plans = []
    for i in range(count):
        path = folder / f"fig-{i}.webp"
        write_image(path, (size[0] + i, size[1]))  # each image differs, so each key does
        plans.append(FigurePlan(f"fig-{i}", path, "high_school", "book1"))
    return plans
