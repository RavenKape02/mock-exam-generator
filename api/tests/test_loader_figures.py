"""Figure grouping, shared alt text, file facts and R2 keys (no database)."""

import hashlib
from pathlib import Path

import pytest

from oplan_api.loader.errors import BankValidationError
from oplan_api.loader.manifest import load_manifest
from oplan_api.loader.reading import read_bank
from oplan_api.loader.upsert_figures import (
    figure_alt_override,
    plan_figures,
    r2_key,
    read_file_facts,
)
from tests.bank_factory import BOOK, edit_file, write_bank, write_image

ABSTRACT = f"_staging/{BOOK}/abstract-reasoning.json"


def test_only_referenced_figures_are_planned(tmp_path: Path) -> None:
    bank = write_bank(tmp_path)
    plans = plan_figures(read_bank(load_manifest(bank), bank))
    assert sorted(plans) == ["c-math-2", "h-ar-shared"]  # unused.webp is skipped
    assert (plans["h-ar-shared"].level, plans["h-ar-shared"].source) == ("high_school", BOOK)
    assert [q.id for q in plans["h-ar-shared"].questions] == ["h-ar-1", "h-ar-2"]


def test_shared_figure_keeps_the_longest_alt(tmp_path: Path) -> None:
    bank = write_bank(tmp_path)
    plan = plan_figures(read_bank(load_manifest(bank), bank))["h-ar-shared"]
    assert plan.alt == "Four shapes in a row, growing"
    first, second = plan.questions
    assert figure_alt_override(first, plan.alt) == "Four shapes"
    assert figure_alt_override(second, plan.alt) is None


def test_college_figure_has_no_alt(tmp_path: Path) -> None:
    bank = write_bank(tmp_path)
    plan = plan_figures(read_bank(load_manifest(bank), bank))["c-math-2"]
    assert plan.alt is None
    assert figure_alt_override(plan.questions[0], plan.alt) is None


def test_one_id_for_two_files_is_rejected(tmp_path: Path) -> None:
    bank = write_bank(tmp_path)
    write_image(bank / f"_staging/{BOOK}/other/h-ar-shared.webp")
    edit_file(
        bank,
        ABSTRACT,
        lambda d: d["questions"][1]["figure"].update(file="other/h-ar-shared.webp"),
    )
    with pytest.raises(BankValidationError, match="1 check"):
        plan_figures(read_bank(load_manifest(bank), bank))


def test_file_facts(tmp_path: Path) -> None:
    path = tmp_path / "f.webp"
    write_image(path, (40, 25))
    facts = read_file_facts(path)
    assert (facts.width, facts.height, facts.content_type) == (40, 25, "image/webp")
    assert facts.bytes == path.stat().st_size
    assert facts.sha256 == hashlib.sha256(path.read_bytes()).hexdigest()


def test_unreadable_image_is_a_validation_error(tmp_path: Path) -> None:
    path = tmp_path / "f.webp"
    path.write_bytes(b"not an image")
    with pytest.raises(BankValidationError):
        read_file_facts(path)


def test_r2_key_is_content_hashed() -> None:
    sha = "3fa9c2d1" + "0" * 56
    assert r2_key("high_school", "pisay1", "pisay1-ar-001", sha, ".WEBP") == (
        "high_school/pisay1/pisay1-ar-001-3fa9c2d1.webp"
    )
