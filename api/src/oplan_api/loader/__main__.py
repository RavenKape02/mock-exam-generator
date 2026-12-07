"""``oplan-load``: load the question bank into the database.

Runs offline on the owner's laptop, against whatever ``DATABASE_URL`` points to
(the local Docker database or Heroku's). Everything is written in one
transaction; ``--dry-run`` rolls it back after the report. ``--upload-figures``
then resizes every referenced figure and puts it in R2 through wrangler.
"""

from __future__ import annotations

import argparse
import sys
from collections.abc import Sequence
from pathlib import Path

from sqlalchemy import Engine
from sqlalchemy.engine import URL
from sqlalchemy.exc import SQLAlchemyError

from oplan_api.config import Settings, get_settings
from oplan_api.db import create_db_engine, normalize_database_url
from oplan_api.loader.errors import BankValidationError, LoaderError
from oplan_api.loader.figure_upload import format_upload_report, record_each, upload_figures
from oplan_api.loader.images import FigureError
from oplan_api.loader.manifest import LEVELS, load_manifest
from oplan_api.loader.pipeline import PreparedBank, prepare_bank, write_bank
from oplan_api.loader.public_check import PublicObjectCheck, public_check_client
from oplan_api.loader.report import format_report
from oplan_api.loader.wrangler import WranglerUploader, wrangler_command

EXIT_OK = 0
EXIT_FAILED = 1
EXIT_USAGE = 2
LOCAL_HOSTS = frozenset({"localhost", "127.0.0.1", "::1"})


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="oplan-load",
        description="Load the question bank into the database DATABASE_URL points to.",
    )
    parser.add_argument(
        "--bank",
        type=Path,
        metavar="DIR",
        help="the 'Question Bank' folder (default: BANK_DIR)",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="do everything, print the report, then roll back",
    )
    parser.add_argument(
        "--force-edited",
        action="store_true",
        help="overwrite questions an admin has edited with the bank's version",
    )
    parser.add_argument("--only", choices=LEVELS, help="load one level only")
    parser.add_argument(
        "--upload-figures",
        action="store_true",
        help="after the load, resize the figures and upload new ones to R2 (wrangler)",
    )
    return parser


def resolve_bank_dir(bank: Path | None, settings: Settings) -> Path:
    """The bank folder from ``--bank``, else ``BANK_DIR``. It must exist."""
    chosen = bank or settings.bank_dir
    if chosen is None:
        raise LoaderError("no bank folder: pass --bank or set BANK_DIR")
    resolved = chosen.expanduser().resolve()
    if not resolved.is_dir():
        raise LoaderError(f"bank folder not found: {resolved}")
    return resolved


def loader_database_url(settings: Settings) -> URL:
    """``DATABASE_URL``, with ``sslmode=require`` for any host that is not this machine."""
    if settings.database_url is None:
        raise LoaderError("DATABASE_URL is not set")
    try:
        url = normalize_database_url(settings.database_url.get_secret_value())
    except ValueError as exc:  # the message never repeats the URL
        raise LoaderError(str(exc)) from None
    remote = (url.host or "localhost") not in LOCAL_HOSTS
    return normalize_database_url(url, require_ssl=remote or settings.is_production)


def upload_bank_figures(
    bank: PreparedBank, engine: Engine, settings: Settings, *, dry_run: bool
) -> int:
    """Put the bank's figures in R2 and record each one; non-zero if any failed."""
    command = [] if dry_run else wrangler_command(settings.wrangler_bin)  # unused in a dry run
    uploader = WranglerUploader(command, settings.r2_bucket)
    with public_check_client() as client:
        report = upload_figures(
            bank.figures.values(),
            base_url=settings.figures_base_url,
            uploader=uploader,
            exists=PublicObjectCheck(client),
            record=record_each(engine),
            dry_run=dry_run,
        )
    print(format_upload_report(report))
    return EXIT_OK if report.ok else EXIT_FAILED


def run(args: argparse.Namespace, settings: Settings) -> int:
    """Check the whole bank first, write it in one transaction, then upload figures."""
    bank_dir = resolve_bank_dir(args.bank, settings)
    bank = prepare_bank(bank_dir, load_manifest(bank_dir).only(args.only))
    if args.upload_figures and not args.dry_run:
        wrangler_command(settings.wrangler_bin)  # fail before writing if wrangler is missing
    engine = create_db_engine(loader_database_url(settings), pool_size=1, max_overflow=0)
    try:
        with engine.connect() as conn, conn.begin() as transaction:
            result = write_bank(conn, bank, force_edited=args.force_edited)
            print(format_report(bank, result, dry_run=args.dry_run))
            if args.dry_run:
                transaction.rollback()
        if args.upload_figures:
            return upload_bank_figures(bank, engine, settings, dry_run=args.dry_run)
    finally:
        engine.dispose()
    return EXIT_OK


def main(argv: Sequence[str] | None = None, settings: Settings | None = None) -> int:
    args = build_parser().parse_args(argv)
    try:
        return run(args, settings or get_settings())
    except BankValidationError as exc:
        print(f"oplan-load: {exc}; nothing was written:", file=sys.stderr)
        for problem in exc.problems:
            print(f"  - {problem}", file=sys.stderr)
        return EXIT_FAILED
    except FigureError as exc:
        print(f"oplan-load: {exc}", file=sys.stderr)
        return EXIT_FAILED
    except LoaderError as exc:
        print(f"oplan-load: {exc}", file=sys.stderr)
        return EXIT_USAGE
    except SQLAlchemyError as exc:
        # The driver's own message: short, and it never holds the connection URL.
        reason = getattr(exc, "orig", None) or type(exc).__name__
        print(f"oplan-load: database error, nothing was written: {reason}", file=sys.stderr)
        return EXIT_FAILED


if __name__ == "__main__":
    raise SystemExit(main())
