"""Uploading figures: resize, key, put and record (fake uploader, made-up images)."""

from pathlib import Path

import pytest

from oplan_api.loader.figure_upload import FigureDone, format_upload_report, upload_figures
from tests.figure_fakes import BASE, FakeUploader, make_plans


def test_every_figure_is_resized_uploaded_and_recorded(tmp_path: Path) -> None:
    uploader = FakeUploader()
    recorded: list[FigureDone] = []
    report = upload_figures(
        make_plans(tmp_path, 5), base_url=BASE, uploader=uploader, record=recorded.append
    )
    assert report.ok
    assert report.uploaded == [f"fig-{i}" for i in range(5)]
    assert sorted(d.key for d in recorded) == sorted(uploader.objects)
    for done in recorded:
        assert done.uploaded
        assert done.key.startswith(f"high_school/book1/{done.id}-{done.image.sha256[:8]}")
        assert uploader.objects[done.key] == done.image.data


def test_large_figures_are_shrunk_before_upload(tmp_path: Path) -> None:
    recorded: list[FigureDone] = []
    upload_figures(
        make_plans(tmp_path, 1, size=(2800, 1400)),
        base_url=BASE,
        uploader=FakeUploader(),
        record=recorded.append,
    )
    assert (recorded[0].image.width, recorded[0].image.height) == (1400, 700)


def test_dry_run_uploads_and_records_nothing(tmp_path: Path) -> None:
    uploader = FakeUploader()
    recorded: list[FigureDone] = []
    report = upload_figures(
        make_plans(tmp_path, 3),
        base_url=BASE,
        uploader=uploader,
        record=recorded.append,
        dry_run=True,
    )
    assert report.uploaded == ["fig-0", "fig-1", "fig-2"]
    assert uploader.objects == {}
    assert recorded == []
    assert "would upload: 3" in format_upload_report(report)


@pytest.mark.parametrize("workers", [1, 4])
def test_report_lists_figures_in_id_order(tmp_path: Path, workers: int) -> None:
    report = upload_figures(
        reversed(make_plans(tmp_path, 6)), base_url=BASE, uploader=FakeUploader(), workers=workers
    )
    assert report.uploaded == sorted(report.uploaded)
