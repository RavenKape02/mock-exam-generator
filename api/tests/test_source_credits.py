"""Every bank source has a credit line in the web app, and no line names a real test.

The credits live in ``web-app/src/lib/data/sources.ts`` because the terms page
is prerendered and cannot ask the API for them. This keeps that file in step
with the loader's manifest.
"""

import re
from pathlib import Path

from oplan_api.loader.manifest import default_manifest

SOURCES_TS = Path(__file__).resolve().parents[2] / "web-app/src/lib/data/sources.ts"


def test_every_high_school_book_has_its_own_credit() -> None:
    credited = re.findall(r"slug: '([^']+)'", SOURCES_TS.read_text(encoding="utf-8"))
    books = [s.slug for s in default_manifest().sources if s.level == "high_school"]
    assert sorted(credited) == sorted(books)


def test_one_college_source_so_one_credit_covers_them_all() -> None:
    # sources.ts gives every college question the same line. A second college
    # source would be credited to the wrong reviewers, so it needs a slug there.
    college = [s.slug for s in default_manifest().sources if s.level == "college"]
    assert len(college) == 1


def test_credits_never_name_a_real_test() -> None:
    text = SOURCES_TS.read_text(encoding="utf-8")
    assert not re.search(r"upcat|pshs|philippine science", text, re.IGNORECASE)
