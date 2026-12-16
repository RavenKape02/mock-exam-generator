"""Bank checks: every problem is reported, and a clean bank passes."""

from collections.abc import Callable
from pathlib import Path
from typing import Any

import pytest

from oplan_api.loader.errors import BankValidationError
from oplan_api.loader.manifest import load_manifest
from oplan_api.loader.reading import read_bank
from oplan_api.loader.validate import check_bank, find_problems
from tests.bank_factory import BOOK, edit_file, write_bank

MATH = "UPCAT/bank/mathematics.json"
READING = "UPCAT/bank/reading-comprehension.json"
SCIENCE = f"_staging/{BOOK}/science.json"
ENGLISH = f"_staging/{BOOK}/english.json"


def problems_after(tmp_path: Path, rel_path: str, change: Callable[[Any], Any]) -> list[str]:
    bank = write_bank(tmp_path)
    edit_file(bank, rel_path, change)
    return find_problems(read_bank(load_manifest(bank), bank))


def test_the_synthetic_bank_is_clean(tmp_path: Path) -> None:
    bank = write_bank(tmp_path)
    check_bank(read_bank(load_manifest(bank), bank))


def first_question(change: Callable[[dict[str, Any]], Any]) -> Callable[[Any], Any]:
    return lambda data: change(data["questions"][0])


@pytest.mark.parametrize(
    ("rel_path", "change", "message"),
    [
        (MATH, first_question(lambda q: q.update(key="E")), "key 'E' is not one of"),
        (MATH, first_question(lambda q: q.update(options=q["options"][:1])), "has 1 options"),
        (
            SCIENCE,
            first_question(lambda q: q["options"].append({"label": "F", "text": "f"})),
            "has 6 options",
        ),
        (
            MATH,
            first_question(lambda q: q["options"][0].update(label="B")),
            "distinct letters",
        ),
        (MATH, first_question(lambda q: q["options"][2].update(text="  ")), "no text"),
        (MATH, first_question(lambda q: q.update(topic="calculus")), "topic 'calculus'"),
        (
            SCIENCE,
            first_question(lambda q: q.update(subject="english")),
            "differs from the file's",
        ),
        (SCIENCE, first_question(lambda q: q.update(key_source="guessed")), "key_source"),
        (MATH, first_question(lambda q: q.update(passage_id="p-none")), "passage p-none"),
        (MATH, first_question(lambda q: q.update(depends_on="c-math-1")), "depends on itself"),
        (MATH, first_question(lambda q: q.update(depends_on="c-rc-1")), "not in the same file"),
        (
            MATH,
            first_question(lambda q: q.update(figure="figures/missing.webp")),
            "figure file not found: missing.webp",
        ),
        (ENGLISH, lambda d: d["passages"][0].update(language="de"), "unknown language"),
        (MATH, first_question(lambda q: q.update(language="tl")), "unknown language 'tl'"),
        (SCIENCE, first_question(lambda q: q.update(language="EN")), "unknown language 'EN'"),
        (MATH, lambda d: d["topics"].append(d["topics"][0]), "listed twice"),
        (READING, lambda d: d["questions"][1].update(depends_on="c-rc-3"), "depends_on loop"),
        (MATH, lambda d: d["questions"][1].update(id="c-math-1"), "also in"),
        (ENGLISH, lambda d: d["questions"][0].update(id="c-math-1"), "also in"),
        (
            ENGLISH,
            lambda d: d["passages"].append({**d["passages"][0]}),
            "passage h-en-p1 is also in",
        ),
    ],
)
def test_each_problem_is_reported(
    tmp_path: Path, rel_path: str, change: Callable[[Any], Any], message: str
) -> None:
    problems = problems_after(tmp_path, rel_path, change)
    assert any(message in problem for problem in problems), problems


def test_dropping_an_option_that_was_the_key_is_reported(tmp_path: Path) -> None:
    def drop_key(data: dict[str, Any]) -> None:
        data["questions"][0]["key"] = "D"
        data["questions"][0]["options"].pop()

    problems = problems_after(tmp_path, MATH, drop_key)
    assert any("key 'D'" in p for p in problems)


def test_check_bank_lists_every_problem(tmp_path: Path) -> None:
    bank = write_bank(tmp_path)

    def break_two(data: dict[str, Any]) -> None:
        data["questions"][0]["key"] = "E"
        data["questions"][1]["topic"] = "calculus"

    edit_file(bank, MATH, break_two)
    with pytest.raises(BankValidationError) as caught:
        check_bank(read_bank(load_manifest(bank), bank))
    assert len(caught.value.problems) == 2
    assert all(p.startswith(MATH) for p in caught.value.problems)
