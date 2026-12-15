"""Normalizing college stems and blank explanations."""

from pathlib import Path

from oplan_api.loader.manifest import load_manifest
from oplan_api.loader.normalize import normalize_files, underline_bold
from oplan_api.loader.reading import read_bank
from tests.bank_factory import write_bank


def test_bold_in_an_underline_stem_becomes_u_tags() -> None:
    stem = "Which underlined word is wrong? She **go** to **school**."
    assert underline_bold(stem) == "Which underlined word is wrong? She <u>go</u> to <u>school</u>."


def test_underline_check_ignores_case_and_word_form() -> None:
    assert underline_bold("UNDERLINED: **a**") == "UNDERLINED: <u>a</u>"
    assert underline_bold("Choose the underlining that fits **b**") == (
        "Choose the underlining that fits <u>b</u>"
    )


def test_bold_elsewhere_is_left_alone() -> None:
    assert underline_bold("Compute **3 x 3**.") == "Compute **3 x 3**."


def test_only_college_files_are_rewritten(tmp_path: Path) -> None:
    bank = write_bank(tmp_path)
    files = read_bank(load_manifest(bank), bank)
    for bank_file in files:
        if bank_file.level == "high_school":
            bank_file.questions[0].stem = "The underlined **x**"
    normalize_files(files)
    stems = {q.id: q.stem for f in files for q in f.questions}
    assert stems["c-lp-1"].endswith("She <u>go</u> to <u>school</u>.")
    assert stems["c-math-3"] == "Compute **3 x 3**."
    assert stems["h-sci-1"] == "The underlined **x**"


def test_blank_explanation_becomes_none(tmp_path: Path) -> None:
    bank = write_bank(tmp_path)
    files = read_bank(load_manifest(bank), bank)
    by_id = {q.id: q for f in files for q in f.questions}
    by_id["c-math-1"].explanation = "  \n\t "
    by_id["c-math-2"].explanation = ""
    by_id["h-sci-1"].explanation = " "
    by_id["c-math-3"].explanation = " Keep my spaces. "
    normalize_files(files)
    assert [by_id[qid].explanation for qid in ("c-math-1", "c-math-2", "h-sci-1")] == [None] * 3
    assert by_id["c-math-3"].explanation == " Keep my spaces. "
