"""Questions never served: letter-only options, and ones judged unusable as printed."""

from collections.abc import Callable
from pathlib import Path
from typing import Any

from oplan_api.loader.inactive import (
    LETTER_ONLY_REASON,
    UNUSABLE_REASON,
    is_judged_unusable,
    is_letter_only,
    mark_inactive,
)
from oplan_api.loader.manifest import load_manifest
from oplan_api.loader.normalize import normalize_files
from oplan_api.loader.reading import read_bank
from oplan_api.loader.shapes import BankQuestion, FigureUse
from tests.bank_factory import BOOK, edit_file, opts, write_bank

JUDGED = "judge: unusable as printed - the figure is too blurry to read"


def question(**fields: object) -> BankQuestion:
    values: dict[str, object] = {
        "id": "q",
        "topic": "t",
        "stem": "Pick one.",
        "options": opts("A", "B", "C", "D"),
        "key": "A",
        "sort_key": 0,
    }
    values.update(fields)
    return BankQuestion(**values)  # type: ignore[arg-type]


def test_letter_only_without_figure_or_underline() -> None:
    assert is_letter_only(question())


def test_a_figure_or_underlined_parts_make_letters_meaningful() -> None:
    assert not is_letter_only(question(figure=FigureUse(Path("f.webp"), None)))
    assert not is_letter_only(question(stem="Which part is wrong? <u>He go</u> home."))


def test_real_option_text_is_fine() -> None:
    assert not is_letter_only(question(options=opts("A", "B", "C", "dog")))


def test_mark_inactive_after_normalizing(tmp_path: Path) -> None:
    bank = write_bank(tmp_path)
    files = read_bank(load_manifest(bank), bank)
    normalize_files(files)
    assert mark_inactive(files) == {LETTER_ONLY_REASON: ["h-ar-3"]}
    by_id = {q.id: q for f in files for q in f.questions}
    assert (by_id["h-ar-3"].status, by_id["h-ar-3"].inactive_reason) == (
        "inactive",
        LETTER_ONLY_REASON,
    )
    # Letters with a figure, and letters pointing at <u> parts, stay active.
    assert by_id["h-ar-1"].status == "active"
    assert by_id["c-lp-1"].status == "active"


def test_judge_unusable_flag_marks_inactive() -> None:
    assert is_judged_unusable(question(options=opts("1", "2", "3", "4"), flags=[JUDGED]))
    # Case and surrounding spaces do not matter.
    assert is_judged_unusable(question(flags=["  Judge: Unusable as printed (explanation check)"]))


def test_other_judge_flags_do_not() -> None:
    for flags in (["judge: key questionable"], ["unusable as printed"], ["note: judge: unusable"]):
        assert not is_judged_unusable(question(flags=flags))


def test_reasons_are_grouped(tmp_path: Path) -> None:
    bank = write_bank(tmp_path)
    ar, sci = f"_staging/{BOOK}/abstract-reasoning.json", f"_staging/{BOOK}/science.json"

    def flag(qids: set[str]) -> Callable[[dict[str, Any]], None]:
        def change(data: dict[str, Any]) -> None:
            for q in data["questions"]:
                if q["id"] in qids:
                    q["flags"] = [*q["flags"], JUDGED]

        return change

    # h-ar-3 is letter-only and judged: the letter-only reason wins.
    edit_file(bank, ar, flag({"h-ar-1", "h-ar-3"}))
    edit_file(bank, sci, flag({"h-sci-2"}))
    files = read_bank(load_manifest(bank), bank)
    normalize_files(files)
    assert mark_inactive(files) == {
        LETTER_ONLY_REASON: ["h-ar-3"],
        UNUSABLE_REASON: ["h-sci-2", "h-ar-1"],
    }
    by_id = {q.id: q for f in files for q in f.questions}
    assert (by_id["h-ar-1"].status, by_id["h-ar-1"].inactive_reason) == (
        "inactive",
        UNUSABLE_REASON,
    )
    assert by_id["h-ar-3"].inactive_reason == LETTER_ONLY_REASON
    assert by_id["h-ar-2"].status == "active"
