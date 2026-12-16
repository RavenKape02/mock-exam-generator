"""Uploading figures: resize, key, put and record (fake uploader, made-up images)."""

import io
from pathlib import Path

import pytest
from PIL import Image

from oplan_api.loader.figure_upload import FigureDone, format_upload_report, upload_figures
from oplan_api.loader.images import FigureError
from oplan_api.services.figures import variant_key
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
    assert "copies to upload: 0" in format_upload_report(report)


@pytest.mark.parametrize("workers", [1, 4])
def test_report_lists_figures_in_id_order(tmp_path: Path, workers: int) -> None:
    report = upload_figures(
        reversed(make_plans(tmp_path, 6)), base_url=BASE, uploader=FakeUploader(), workers=workers
    )
    assert report.uploaded == sorted(report.uploaded)


def test_a_wide_figure_uploads_its_copies_before_the_main_object(tmp_path: Path) -> None:
    uploader = FakeUploader()
    recorded: list[FigureDone] = []
    report = upload_figures(
        make_plans(tmp_path, 1, size=(2000, 1000)),
        base_url=BASE,
        uploader=uploader,
        record=recorded.append,
    )
    done = recorded[0]
    assert done.variant_widths == (480, 960)
    assert done.copies_uploaded == 2
    assert list(uploader.objects) == [
        variant_key(done.key, 480),
        variant_key(done.key, 960),
        done.key,
    ]
    for width in (480, 960):
        with Image.open(io.BytesIO(uploader.objects[variant_key(done.key, width)])) as copy:
            assert copy.width == width
    assert report.copies_uploaded == 2
    assert "copies uploaded: 2" in format_upload_report(report)


def test_a_figure_between_the_sizes_gets_one_copy(tmp_path: Path) -> None:
    recorded: list[FigureDone] = []
    upload_figures(
        make_plans(tmp_path, 1, size=(700, 300)),
        base_url=BASE,
        uploader=FakeUploader(),
        record=recorded.append,
    )
    assert recorded[0].variant_widths == (480,)


def test_a_narrow_figure_has_no_copies(tmp_path: Path) -> None:
    uploader = FakeUploader()
    recorded: list[FigureDone] = []
    upload_figures(
        make_plans(tmp_path, 1), base_url=BASE, uploader=uploader, record=recorded.append
    )
    assert recorded[0].variant_widths == ()
    assert list(uploader.objects) == [recorded[0].key]


def test_a_rerun_backfills_a_missing_copy_only(tmp_path: Path) -> None:
    plans = make_plans(tmp_path, 1, size=(2000, 1000))
    first = FakeUploader()
    upload_figures(plans, base_url=BASE, uploader=first)
    main_key = list(first.objects)[-1]
    missing = variant_key(main_key, 960)
    in_r2 = {f"{BASE}/{key}" for key in first.objects if key != missing}

    second = FakeUploader()
    recorded: list[FigureDone] = []
    report = upload_figures(
        plans,
        base_url=BASE,
        uploader=second,
        exists=lambda url: url in in_r2,
        record=recorded.append,
    )
    assert list(second.objects) == [missing]
    assert report.already_there == ["fig-0"]
    assert report.copies_uploaded == 1
    assert recorded[0].variant_widths == (480, 960)  # both copies are in R2 now


def test_a_dry_run_counts_copies_but_uploads_nothing(tmp_path: Path) -> None:
    uploader = FakeUploader()
    report = upload_figures(
        make_plans(tmp_path, 2, size=(1000, 500)), base_url=BASE, uploader=uploader, dry_run=True
    )
    assert uploader.objects == {}
    assert report.copies_uploaded == 4
    assert "copies to upload: 4" in format_upload_report(report)


class FailingCopyUploader(FakeUploader):
    """Fails on the 960 copy, after the 480 copy went up."""

    def put(self, key: str, data: bytes, content_type: str) -> None:
        if "-w960" in key:
            raise FigureError(f"wrangler could not upload {key} (exit 1): made-up failure")
        super().put(key, data, content_type)


def test_a_failed_copy_fails_the_figure_before_its_main_object(tmp_path: Path) -> None:
    uploader = FailingCopyUploader()
    recorded: list[FigureDone] = []
    report = upload_figures(
        make_plans(tmp_path, 1, size=(2000, 1000)),
        base_url=BASE,
        uploader=uploader,
        record=recorded.append,
    )
    assert list(report.failed) == ["fig-0"]
    assert recorded == []
    assert [key for key in uploader.objects if "-w" not in key] == []  # no main object
