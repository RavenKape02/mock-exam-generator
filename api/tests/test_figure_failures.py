"""A failed upload stops the run; figures done so far stay recorded."""

from pathlib import Path

import pytest

from oplan_api.loader.figure_upload import FigureDone, format_upload_report, upload_figures
from tests.figure_fakes import BASE, FakeUploader, make_plans


def test_a_failed_upload_stops_the_run(tmp_path: Path) -> None:
    plans = make_plans(tmp_path, 12)
    recorded: list[FigureDone] = []
    report = upload_figures(
        plans,
        base_url=BASE,
        uploader=FakeUploader(fail_on="fig-1", hold=0.2),
        record=recorded.append,
        workers=1,
    )
    assert not report.ok
    assert list(report.failed) == ["fig-1"]
    assert "made-up failure" in report.failed["fig-1"]
    assert report.not_started  # queued figures were dropped, not uploaded
    assert "fig-9" in report.not_started
    everything = report.uploaded + report.already_there + list(report.failed) + report.not_started
    assert sorted(everything) == sorted(p.id for p in plans)
    assert "fig-1" not in {d.id for d in recorded}  # its uploaded_at stays NULL
    assert {d.id for d in recorded} == set(report.uploaded)


def test_report_text_names_the_failure(tmp_path: Path) -> None:
    report = upload_figures(
        make_plans(tmp_path, 3),
        base_url=BASE,
        uploader=FakeUploader(fail_on="fig-0", hold=0.2),
        workers=1,
    )
    text = format_upload_report(report)
    assert "failed: 1" in text
    assert "fig-0: wrangler could not upload" in text
    assert "run again to finish" in text


def test_an_unreadable_figure_fails_like_an_upload(tmp_path: Path) -> None:
    plans = make_plans(tmp_path, 2)
    plans[0].path.write_bytes(b"not an image")
    report = upload_figures(plans, base_url=BASE, uploader=FakeUploader(), workers=1)
    assert list(report.failed) == ["fig-0"]


def test_a_recording_error_drops_the_queue_and_propagates(tmp_path: Path) -> None:
    uploader = FakeUploader(hold=0.1)

    def record(_done: FigureDone) -> None:
        raise RuntimeError("made-up database error")

    with pytest.raises(RuntimeError, match="made-up database error"):
        upload_figures(
            make_plans(tmp_path, 12), base_url=BASE, uploader=uploader, record=record, workers=1
        )
    assert len(uploader.objects) < 12


def test_a_rerun_after_a_failure_finishes_the_job(tmp_path: Path) -> None:
    plans = make_plans(tmp_path, 5)
    bucket = FakeUploader(fail_on="fig-2")
    upload_figures(plans, base_url=BASE, uploader=bucket, workers=1)
    bucket.fail_on = None
    there = {f"{BASE}/{key}" for key in bucket.objects}
    report = upload_figures(
        plans, base_url=BASE, uploader=bucket, exists=there.__contains__, workers=1
    )
    assert report.ok
    assert "fig-2" in report.uploaded
    assert len(report.uploaded) + len(report.already_there) == 5
    assert len(bucket.objects) == 5
