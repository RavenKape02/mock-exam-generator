"""``--upload-figures``: resize every referenced figure and put it in R2.

Each figure is resized, given its content-hashed key and uploaded, four at a
time. As soon as one is in R2 its ``figures`` row gets the new key, size,
sha256 and ``uploaded_at``, in its own small transaction. A failed upload
stops the run: figures already done stay recorded, the failed one keeps
``uploaded_at`` NULL, and a re-run picks up where it stopped.

Figures wider than the phone sizes also get smaller copies (480 and 960 pixels
wide, see ``services.figures``), uploaded **before** the main object. So a main
object in R2 always has its copies next to it, and a re-run that finds the main
object still uploads any copy that is missing. That is how figures uploaded
before the copies existed get theirs: run ``--upload-figures`` again.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable
from concurrent.futures import Future, ThreadPoolExecutor, as_completed
from dataclasses import dataclass, field
from typing import Protocol

from sqlalchemy import Connection, Engine, bindparam, case, func, update
from sqlalchemy.exc import SQLAlchemyError

from oplan_api.loader.images import FigureError, ResizedImage, resize_image
from oplan_api.loader.r2 import figure_key, public_url
from oplan_api.loader.sqlupsert import table
from oplan_api.loader.upsert_figures import FigurePlan
from oplan_api.services.figures import variant_key, variant_widths_for

UPLOAD_WORKERS = 4

ExistsCheck = Callable[[str], bool]


class Uploader(Protocol):
    def put(self, key: str, data: bytes, content_type: str) -> None: ...


@dataclass(frozen=True, slots=True)
class FigureDone:
    """A figure that is in R2, either uploaded now or found there already."""

    id: str
    key: str
    image: ResizedImage
    uploaded: bool
    # The copies now in R2 next to the main object, smallest first.
    variant_widths: tuple[int, ...] = ()
    # How many of those copies this run uploaded (or would upload, on a dry run).
    copies_uploaded: int = 0


@dataclass(slots=True)
class UploadReport:
    uploaded: list[str] = field(default_factory=list)
    already_there: list[str] = field(default_factory=list)
    failed: dict[str, str] = field(default_factory=dict)
    not_started: list[str] = field(default_factory=list)
    copies_uploaded: int = 0
    dry_run: bool = False

    @property
    def ok(self) -> bool:
        return not self.failed and not self.not_started


def never_there(_url: str) -> bool:
    return False


def process_figure(
    plan: FigurePlan,
    *,
    base_url: str,
    uploader: Uploader,
    exists: ExistsCheck = never_there,
    dry_run: bool = False,
) -> FigureDone:
    """Resize one figure and upload it, and its smaller copies, unless they are in R2.

    The copies go first, each resized from the original file for quality, so
    the main object is only ever in R2 with its copies. A failed copy raises
    before the main object goes up, and the figure is not recorded.
    """
    image = resize_image(plan.path)
    key = figure_key(plan.level, plan.source, plan.id, image)
    widths = variant_widths_for(image.width)
    copies = 0
    for width in widths:
        copy_key = variant_key(key, width)
        if exists(public_url(base_url, copy_key)):
            continue
        copies += 1
        if not dry_run:
            copy = resize_image(plan.path, width)
            uploader.put(copy_key, copy.data, copy.content_type)
    if exists(public_url(base_url, key)):
        return FigureDone(plan.id, key, image, False, widths, copies)
    if not dry_run:
        uploader.put(key, image.data, image.content_type)
    return FigureDone(plan.id, key, image, True, widths, copies)


def upload_figures(
    plans: Iterable[FigurePlan],
    *,
    base_url: str,
    uploader: Uploader,
    exists: ExistsCheck = never_there,
    record: Callable[[FigureDone], None] | None = None,
    dry_run: bool = False,
    workers: int = UPLOAD_WORKERS,
) -> UploadReport:
    """Process every figure, ``workers`` at a time, and stop at the first failure.

    ``record`` runs on the calling thread for each figure that is in R2. With
    ``dry_run`` nothing is uploaded or recorded; the report then lists what
    would be uploaded.
    """
    report = UploadReport(dry_run=dry_run)
    ordered = sorted(plans, key=lambda p: p.id)
    pool = ThreadPoolExecutor(max_workers=workers, thread_name_prefix="figure")
    futures: dict[Future[FigureDone], str] = {}
    try:
        for plan in ordered:
            future = pool.submit(
                process_figure,
                plan,
                base_url=base_url,
                uploader=uploader,
                exists=exists,
                dry_run=dry_run,
            )
            futures[future] = plan.id
        for future in as_completed(futures):
            figure_id = futures[future]
            if future.cancelled():
                continue
            try:
                done = future.result()
            except (FigureError, ValueError) as exc:
                report.failed[figure_id] = str(exc)
                for other in futures:
                    other.cancel()
                continue
            (report.uploaded if done.uploaded else report.already_there).append(done.id)
            report.copies_uploaded += done.copies_uploaded
            if record is not None and not dry_run:
                record(done)
    finally:
        # On any unexpected error, drop the queued figures instead of uploading them all.
        pool.shutdown(wait=True, cancel_futures=True)
    report.not_started = sorted(fid for fut, fid in futures.items() if fut.cancelled())
    report.uploaded.sort()
    report.already_there.sort()
    return report


def mark_uploaded(conn: Connection, done: FigureDone) -> None:
    """Point the figure's row at its R2 object and the copies next to it.

    ``uploaded_at`` keeps its first value while the key stays the same, so a
    re-run that finds every object in place changes nothing.
    """
    figures = table("figures")
    statement = (
        update(figures)
        .where(figures.c.id == bindparam("figure_id"))
        .values(
            r2_key=bindparam("new_key"),
            sha256=bindparam("new_sha256"),
            content_type=bindparam("new_content_type"),
            width=bindparam("new_width"),
            height=bindparam("new_height"),
            bytes=bindparam("new_bytes"),
            variant_widths=bindparam("new_variant_widths"),
            uploaded_at=case(
                (
                    figures.c.uploaded_at.is_(None)
                    | figures.c.r2_key.is_distinct_from(bindparam("new_key")),
                    func.now(),
                ),
                else_=figures.c.uploaded_at,
            ),
        )
    )
    conn.execute(
        statement,
        {
            "figure_id": done.id,
            "new_key": done.key,
            "new_sha256": done.image.sha256,
            "new_content_type": done.image.content_type,
            "new_width": done.image.width,
            "new_height": done.image.height,
            "new_bytes": done.image.nbytes,
            "new_variant_widths": list(done.variant_widths),
        },
    )


def record_each(engine: Engine) -> Callable[[FigureDone], None]:
    """A ``record`` callback that commits each figure's row on its own.

    A database error here comes after the bank load has committed, so it is
    raised as a :class:`FigureError` that says so, not as a load failure.
    """

    def record(done: FigureDone) -> None:
        try:
            with engine.begin() as conn:
                mark_uploaded(conn, done)
        except SQLAlchemyError as exc:
            # The driver's own message: short, and it never holds the connection URL.
            reason = getattr(exc, "orig", None) or type(exc).__name__
            raise FigureError(
                f"figure {done.id} is in R2 but its row could not be updated ({reason}); "
                "the bank load was kept, run --upload-figures again to finish"
            ) from None

    return record


def format_upload_report(report: UploadReport) -> str:
    verb = "would upload" if report.dry_run else "uploaded"
    lines = [
        "Figures:",
        f"  {verb}: {len(report.uploaded)}",
        f"  already in R2: {len(report.already_there)}",
        f"  {'copies to upload' if report.dry_run else 'copies uploaded'}: "
        f"{report.copies_uploaded}",
    ]
    if report.failed:
        lines.append(f"  failed: {len(report.failed)}")
        lines.extend(f"    - {fid}: {reason}" for fid, reason in sorted(report.failed.items()))
    if report.not_started:
        lines.append(f"  not started (run again to finish): {len(report.not_started)}")
    return "\n".join(lines)
