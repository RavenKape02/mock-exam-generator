"""Letter-only questions with nothing to read the letters against."""

from pathlib import Path

from oplan_api.loader.inactive import LETTER_ONLY_REASON, is_letter_only, mark_inactive
from oplan_api.loader.manifest import load_manifest
from oplan_api.loader.normalize import normalize_files
from oplan_api.loader.reading import read_bank
from oplan_api.loader.shapes import BankQuestion, FigureUse
from tests.bank_factory import opts, write_bank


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
    assert mark_inactive(files) == ["h-ar-3"]
    by_id = {q.id: q for f in files for q in f.questions}
    assert (by_id["h-ar-3"].status, by_id["h-ar-3"].inactive_reason) == (
        "inactive",
        LETTER_ONLY_REASON,
    )
    # Letters with a figure, and letters pointing at <u> parts, stay active.
    assert by_id["h-ar-1"].status == "active"
    assert by_id["c-lp-1"].status == "active"
