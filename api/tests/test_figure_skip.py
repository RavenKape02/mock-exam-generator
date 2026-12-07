"""Skipping figures whose content-hashed key already answers on the public domain."""

from pathlib import Path

import httpx
import pytest

from oplan_api.loader.figure_upload import FigureDone, upload_figures
from oplan_api.loader.images import FigureError
from oplan_api.loader.public_check import PublicObjectCheck
from tests.figure_fakes import BASE, FakeUploader, make_plans


def _check(handler) -> PublicObjectCheck:
    return PublicObjectCheck(httpx.Client(transport=httpx.MockTransport(handler)))


@pytest.mark.parametrize(("status", "there"), [(200, True), (404, False), (403, False)])
def test_head_status_decides(status: int, there: bool) -> None:
    seen: list[httpx.Request] = []

    def handler(request: httpx.Request) -> httpx.Response:
        seen.append(request)
        return httpx.Response(status)

    assert _check(handler)(f"{BASE}/college/upcat/c-1-0123abcd.webp") is there
    assert seen[0].method == "HEAD"
    assert str(seen[0].url) == f"{BASE}/college/upcat/c-1-0123abcd.webp"


def test_a_redirect_is_not_followed_or_trusted() -> None:
    check = _check(lambda _r: httpx.Response(301, headers={"Location": f"{BASE}/elsewhere"}))
    assert check(f"{BASE}/k.webp") is False


def test_an_unreachable_domain_stops_the_run() -> None:
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ConnectError("made-up DNS failure", request=request)

    with pytest.raises(FigureError, match="could not reach"):
        _check(handler)(f"{BASE}/k.webp")


def test_figures_already_in_r2_are_not_uploaded_but_still_recorded(tmp_path: Path) -> None:
    plans = make_plans(tmp_path, 4)
    first = FakeUploader()
    upload_figures(plans, base_url=BASE, uploader=first)
    in_r2 = {f"{BASE}/{key}" for key in list(first.objects)[:2]}

    second = FakeUploader()
    recorded: list[FigureDone] = []
    report = upload_figures(
        plans,
        base_url=BASE,
        uploader=second,
        exists=_check(lambda r: httpx.Response(200 if str(r.url) in in_r2 else 404)),
        record=recorded.append,
    )
    assert report.ok
    assert len(report.already_there) == 2
    assert len(report.uploaded) == 2
    assert {f"{BASE}/{key}" for key in second.objects}.isdisjoint(in_r2)
    assert len(recorded) == 4  # skipped figures still get their row pointed at R2
