"""Reading college and high-school files into the common shape."""

from pathlib import Path
from typing import Any

import pytest

from oplan_api.loader.errors import BankFormatError
from oplan_api.loader.language import assign_languages
from oplan_api.loader.manifest import load_manifest
from oplan_api.loader.read_college import read_college_file
from oplan_api.loader.read_hs import read_hs_file
from oplan_api.loader.reading import read_bank
from tests import bank_factory
from tests.bank_factory import BOOK, edit_file, write_bank

MATH = "UPCAT/bank/mathematics.json"
READING = "UPCAT/bank/reading-comprehension.json"
LANGUAGE = "UPCAT/bank/language-proficiency.json"
ENGLISH = f"_staging/{BOOK}/english.json"
SCIENCE = f"_staging/{BOOK}/science.json"
ABSTRACT = f"_staging/{BOOK}/abstract-reasoning.json"


@pytest.fixture
def bank(tmp_path: Path) -> Path:
    return write_bank(tmp_path)


def test_reads_every_listed_file_in_order(bank: Path) -> None:
    files = read_bank(load_manifest(bank), bank)
    assert [f.rel_path for f in files] == list(bank_factory.FILES)
    assert sum(len(f.questions) for f in files) == bank_factory.QUESTION_COUNT


def test_college_file_without_passage_and_depends_keys(bank: Path) -> None:
    math = read_college_file(bank / MATH, MATH, "upcat")
    assert (math.level, math.source, math.bank_subject, math.subject) == (
        "college",
        "upcat",
        "mathematics",
        "math",
    )
    first = math.questions[0]
    assert (first.passage_id, first.depends_on, first.section, first.page) == (
        None,
        None,
        None,
        None,
    )
    assert (first.key_source, first.flags, first.sort_key) == ("printed", [], 0)
    assert first.options[1] == {"label": "B", "text": "5"}
    assert math.passages == []
    assert math.source_meta is None


def test_college_figure_string_becomes_a_figure_use(bank: Path) -> None:
    second = read_college_file(bank / MATH, MATH, "upcat").questions[1]
    assert second.figure is not None
    assert second.figure.figure_id == "c-math-2"
    assert second.figure.path == (bank / "UPCAT/bank/figures/c-math-2.webp").resolve()
    assert second.figure.alt is None


def test_college_figure_object_keeps_its_alt(bank: Path) -> None:
    edit_file(
        bank,
        MATH,
        lambda d: d["questions"][1].update(
            figure={"file": "figures/c-math-2.webp", "alt": "A right triangle"}
        ),
    )
    figure = read_college_file(bank / MATH, MATH, "upcat").questions[1].figure
    assert figure is not None
    assert figure.path == (bank / "UPCAT/bank/figures/c-math-2.webp").resolve()
    assert (figure.figure_id, figure.alt) == ("c-math-2", "A right triangle")


def test_college_figure_object_with_null_alt_has_no_alt(bank: Path) -> None:
    edit_file(
        bank,
        MATH,
        lambda d: d["questions"][1].update(figure={"file": "figures/c-math-2.webp", "alt": None}),
    )
    figure = read_college_file(bank / MATH, MATH, "upcat").questions[1].figure
    assert figure is not None
    assert (figure.figure_id, figure.alt) == ("c-math-2", None)


def test_college_flags_are_optional(bank: Path) -> None:
    flag = "judge: unusable as printed (the figure is missing)"
    edit_file(bank, MATH, lambda d: d["questions"][1].update(flags=[flag]))
    math = read_college_file(bank / MATH, MATH, "upcat")
    assert math.questions[0].flags == []
    assert math.questions[1].flags == [flag]


def test_college_flags_must_be_strings(bank: Path) -> None:
    edit_file(bank, MATH, lambda d: d["questions"][0].update(flags=["ok", 3]))
    with pytest.raises(BankFormatError, match="'flags' must be a list of strings"):
        read_college_file(bank / MATH, MATH, "upcat")


def test_college_figure_object_without_file_is_rejected(bank: Path) -> None:
    edit_file(bank, MATH, lambda d: d["questions"][1].update(figure={"alt": "A triangle"}))
    with pytest.raises(BankFormatError, match="'file' must be a non-empty string"):
        read_college_file(bank / MATH, MATH, "upcat")


def test_college_figure_of_another_type_is_rejected(bank: Path) -> None:
    edit_file(bank, MATH, lambda d: d["questions"][1].update(figure=["figures/c-math-2.webp"]))
    with pytest.raises(BankFormatError, match="'figure' must be a path"):
        read_college_file(bank / MATH, MATH, "upcat")


def test_college_file_with_a_high_school_level_is_rejected(bank: Path) -> None:
    edit_file(bank, MATH, lambda d: d.update(level="high_school"))
    with pytest.raises(BankFormatError, match="level"):
        read_college_file(bank / MATH, MATH, "upcat")


def test_high_school_file_keeps_every_field(bank: Path) -> None:
    science = read_hs_file(bank / SCIENCE, SCIENCE, BOOK)
    assert science.subject == "science"
    assert science.directions == {"sci": "Choose the best answer."}
    assert science.source_meta is not None
    assert science.source_meta.title == "Made-up Reviewer"
    first = science.questions[0]
    assert (first.section, first.page, first.key, first.key_source) == ("sci", 10, "E", "fixed")
    assert first.flags == ["key fixed by hand"]
    assert len(first.options) == 5
    assert science.questions[2].subsection == "part b"


def test_high_school_figure_object_keeps_its_alt(bank: Path) -> None:
    abstract = read_hs_file(bank / ABSTRACT, ABSTRACT, BOOK)
    figure = abstract.questions[0].figure
    assert figure is not None
    assert (figure.figure_id, figure.alt) == ("h-ar-shared", "Four shapes")
    assert abstract.subject == "abstract"


def test_high_school_question_missing_a_key_is_rejected(bank: Path) -> None:
    edit_file(bank, SCIENCE, lambda d: d["questions"][0].pop("topic_hint"))
    with pytest.raises(BankFormatError, match="missing topic_hint"):
        read_hs_file(bank / SCIENCE, SCIENCE, BOOK)


def test_high_school_file_with_the_wrong_level_is_rejected(bank: Path) -> None:
    edit_file(bank, SCIENCE, lambda d: d.update(level="college"))
    with pytest.raises(BankFormatError, match="level"):
        read_hs_file(bank / SCIENCE, SCIENCE, BOOK)


def test_missing_file_and_bad_json(bank: Path) -> None:
    with pytest.raises(BankFormatError, match="not found"):
        read_college_file(bank / "nope.json", "nope.json", "upcat")
    (bank / MATH).write_text("{not json", encoding="utf-8")
    with pytest.raises(BankFormatError, match="not valid JSON"):
        read_college_file(bank / MATH, MATH, "upcat")


def test_wrong_types_are_rejected(bank: Path) -> None:
    edit_file(bank, SCIENCE, lambda d: d["questions"][0].update(page="ten"))
    with pytest.raises(BankFormatError, match="'page' must be an integer"):
        read_hs_file(bank / SCIENCE, SCIENCE, BOOK)


def test_null_option_text_is_read_as_empty(bank: Path) -> None:
    edit_file(bank, MATH, lambda d: d["questions"][0]["options"][0].update(text=None))
    math = read_college_file(bank / MATH, MATH, "upcat")
    assert math.questions[0].options[0]["text"] == ""


def _add_filipino_questions(data: dict[str, Any]) -> None:
    data["topics"].append({"slug": "filipino-grammar", "name": "Filipino Grammar"})
    base = data["questions"][0]
    data["questions"] += [
        {**base, "id": "c-lp-fil", "topic": "filipino-grammar", "stem": "Alin ang tama?"},
        {
            **base,
            "id": "c-lp-fil-en",
            "topic": "filipino-grammar",
            "stem": "Choose the correct sequence.",
            "language": "en",
        },
    ]


def _filipino_passage(data: dict[str, Any]) -> None:
    data["passages"][0]["language"] = "fil"
    data["questions"][0]["language"] = "en"  # c-rc-3: its own key beats the passage's


def test_language_defaults_and_overrides(bank: Path) -> None:
    edit_file(bank, LANGUAGE, _add_filipino_questions)
    edit_file(bank, READING, _filipino_passage)
    files = read_bank(load_manifest(bank), bank)
    read = {q.id: q.language for f in files for q in f.questions}
    assert (read["c-lp-fil-en"], read["c-rc-3"], read["c-lp-fil"]) == ("en", "en", None)

    assign_languages(files)
    languages = {q.id: q.language for f in files for q in f.questions}
    # 1. The question's own key, even in a filipino-* topic or under a Filipino passage.
    assert (languages["c-lp-fil-en"], languages["c-rc-3"]) == ("en", "en")
    # 2. Else the passage's language: Filipino here, English for the high-school passage.
    assert (languages["c-rc-1"], languages["c-rc-2"]) == ("fil", "fil")
    assert languages["h-en-1"] == "en"
    # 3. Else Filipino for a filipino-* topic.
    assert languages["c-lp-fil"] == "fil"
    # 4. Else English.
    assert (languages["c-lp-1"], languages["c-math-1"]) == ("en", "en")
    assert set(languages.values()) == {"en", "fil"}


def test_language_must_be_a_string(bank: Path) -> None:
    edit_file(bank, SCIENCE, lambda data: data["questions"][0].update(language=1))
    with pytest.raises(BankFormatError, match="'language' must be a string or null"):
        read_bank(load_manifest(bank), bank)
