"""A small made-up question bank on disk, for the loader tests.

It copies the real bank's layout and quirks, never its content: college files
without ``passage_id``/``depends_on`` keys, ``**bold**`` underlines, a figure
path string, a passage with a depends_on chain; high-school files with five
options, True/False, sections with and without directions, a shared figure
with two alt texts, and a broken letter-only question.
"""

from __future__ import annotations

import copy
import json
from pathlib import Path
from typing import Any

from PIL import Image

BOOK = "book1"  # the made-up high-school source


def opts(*texts: str) -> list[dict[str, str]]:
    return [{"label": "ABCDE"[i], "text": text} for i, text in enumerate(texts)]


def college_math() -> dict[str, Any]:
    return {
        "exam": "UPCAT",
        "subject": "mathematics",
        "topics": [
            {"slug": "arithmetic", "name": "Arithmetic"},
            {"slug": "geometry", "name": "Geometry"},
        ],
        "questions": [
            # No passage_id or depends_on keys at all, as in some college files.
            {
                "id": "c-math-1",
                "topic": "arithmetic",
                "stem": "What is 2 + 3?",
                "figure": None,
                "options": opts("4", "5", "6", "7"),
                "key": "B",
                "explanation": "Two plus three is five.",
            },
            {
                "id": "c-math-2",
                "topic": "geometry",
                "stem": "How many sides does the shape have?",
                "figure": "figures/c-math-2.webp",
                "options": opts("3", "4", "5", "6"),
                "key": "A",
                "explanation": None,
            },
            {
                "id": "c-math-3",
                "topic": "arithmetic",
                "stem": "Compute **3 x 3**.",  # bold, but not an underline
                "figure": None,
                "options": opts("6", "9", "12", "8"),
                "key": "B",
                "explanation": None,
            },
        ],
    }


def college_reading() -> dict[str, Any]:
    return {
        "exam": "UPCAT",
        "subject": "reading-comprehension",
        "topics": [{"slug": "details", "name": "Details"}],
        "passages": [{"id": "c-rc-p1", "text": "A made-up story about a red kite."}],
        "questions": [
            # Listed child first, so the loader must insert parents first.
            {
                "id": "c-rc-3",
                "topic": "details",
                "passage_id": "c-rc-p1",
                "depends_on": "c-rc-2",
                "stem": "And after that?",
                "figure": None,
                "options": opts("It fell", "It flew", "It sank", "It hid"),
                "key": "B",
                "explanation": None,
            },
            {
                "id": "c-rc-1",
                "topic": "details",
                "passage_id": "c-rc-p1",
                "depends_on": None,
                "stem": "What color was the kite?",
                "figure": None,
                "options": opts("Red", "Blue", "Green", "Pink"),
                "key": "A",
                "explanation": None,
            },
            {
                "id": "c-rc-2",
                "topic": "details",
                "passage_id": "c-rc-p1",
                "depends_on": "c-rc-1",
                "stem": "What happened next?",
                "figure": None,
                "options": opts("Rain", "Wind", "Snow", "Fog"),
                "key": "B",
                "explanation": None,
            },
        ],
    }


def college_language() -> dict[str, Any]:
    return {
        "exam": "UPCAT",
        "subject": "language-proficiency",
        "topics": [{"slug": "english-grammar", "name": "English Grammar"}],
        "passages": [],
        "questions": [
            {
                "id": "c-lp-1",
                "topic": "english-grammar",
                "passage_id": None,
                "stem": "Which underlined word is wrong? She **go** to **school**.",
                "figure": None,
                "options": opts("A", "B", "C", "D"),
                "key": "A",
                "explanation": None,
            }
        ],
    }


def hs_question(qid: str, section: str, subject: str, topic: str, **fields: Any) -> dict[str, Any]:
    question: dict[str, Any] = {
        "id": qid,
        "section": section,
        "subject": subject,
        "subsection": None,
        "printed_number": 1,
        "page": 10,
        "stem": f"Made-up question {qid}?",
        "passage_id": None,
        "depends_on": None,
        "stimulus_note": None,
        "figure": None,
        "options": opts("one", "two", "three", "four"),
        "key": "C",
        "key_source": "printed",
        "explanation": None,
        "topic": topic,
        "topic_hint": None,
        "flags": [],
    }
    question.update(fields)
    return question


def hs_file(subject: str, topics: list[tuple[str, str]], **fields: Any) -> dict[str, Any]:
    data: dict[str, Any] = {
        "level": "high_school",
        "subject": subject,
        "source": {
            "file": "Made-up Reviewer.pdf",
            "title": "Made-up Reviewer",
            "publisher": "Nobody",
            "kind": "free",
        },
        "directions": {},
        "topics": [{"slug": slug, "name": name} for slug, name in topics],
        "passages": [],
        "questions": [],
    }
    data.update(fields)
    return data


def hs_science() -> dict[str, Any]:
    return hs_file(
        "science",
        [("matter", "Matter"), ("life-science", "Life Science")],
        directions={"sci": "Choose the best answer."},
        questions=[
            hs_question(
                "h-sci-1",
                "sci",
                "science",
                "matter",
                options=opts("a", "b", "c", "d", "e"),
                key="E",
                key_source="fixed",
                flags=["key fixed by hand"],
            ),
            hs_question(
                "h-sci-2",
                "sci",
                "science",
                "life-science",
                options=opts("True", "False"),
                key="A",
                topic_hint="cells",
            ),
            # A section with no directions in the file.
            hs_question("h-sci-3", "sci-extra", "science", "matter", subsection="part b"),
        ],
    )


def hs_english() -> dict[str, Any]:
    return hs_file(
        "english",
        [("reading-comprehension", "Reading Comprehension")],
        directions={"verbal": "Read the passage."},
        passages=[{"id": "h-en-p1", "language": "en", "title": "Kites", "text": "Kites fly."}],
        questions=[
            hs_question(
                "h-en-1",
                "verbal",
                "english",
                "reading-comprehension",
                passage_id="h-en-p1",
                stimulus_note="Refer to the passage.",
            ),
        ],
    )


def hs_abstract() -> dict[str, Any]:
    shared = "figures/h-ar-shared.webp"
    letters = opts("A", "B", "C", "D")
    return hs_file(
        "abstract-reasoning",
        [("figure-series", "Figure Series")],
        directions={"ar": "Which figure comes next?"},
        questions=[
            hs_question(
                "h-ar-1",
                "ar",
                "abstract-reasoning",
                "figure-series",
                figure={"file": shared, "alt": "Four shapes"},
                options=letters,
                key="A",
            ),
            hs_question(
                "h-ar-2",
                "ar",
                "abstract-reasoning",
                "figure-series",
                figure={"file": shared, "alt": "Four shapes in a row, growing"},
                options=letters,
                key="B",
            ),
            # Letter-only options and no figure: cannot be answered.
            hs_question(
                "h-ar-3", "ar", "abstract-reasoning", "figure-series", options=letters, key="D"
            ),
        ],
    )


def write_image(path: Path, size: tuple[int, int] = (30, 20), color: str = "white") -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    Image.new("RGB", size, color).save(path, "WEBP")


def write_json(path: Path, data: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=1), encoding="utf-8")


BANK_TOML = f"""
[[source]]
slug = "upcat"
level = "college"
dir = "UPCAT/bank"
files = ["mathematics.json", "reading-comprehension.json", "language-proficiency.json"]

[[source]]
slug = "{BOOK}"
level = "high_school"
dir = "_staging/{BOOK}"
files = ["science.json", "english.json", "abstract-reasoning.json"]
"""

FILES = {
    "UPCAT/bank/mathematics.json": college_math,
    "UPCAT/bank/reading-comprehension.json": college_reading,
    "UPCAT/bank/language-proficiency.json": college_language,
    f"_staging/{BOOK}/science.json": hs_science,
    f"_staging/{BOOK}/english.json": hs_english,
    f"_staging/{BOOK}/abstract-reasoning.json": hs_abstract,
}
QUESTION_COUNT = 14


def write_bank(root: Path, overrides: dict[str, dict[str, Any]] | None = None) -> Path:
    """Write the made-up bank (plus a bank.toml naming its files) under ``root``."""
    for rel_path, build in FILES.items():
        data = copy.deepcopy((overrides or {}).get(rel_path) or build())
        write_json(root / rel_path, data)
    write_image(root / "UPCAT/bank/figures/c-math-2.webp")
    write_image(root / f"_staging/{BOOK}/figures/h-ar-shared.webp", (40, 25))
    write_image(root / f"_staging/{BOOK}/figures/unused.webp")
    (root / "bank.toml").write_text(BANK_TOML, encoding="utf-8")
    return root


def edit_file(root: Path, rel_path: str, change: Any) -> None:
    """Load a written bank file, let ``change(data)`` edit it, and write it back."""
    path = root / rel_path
    data = json.loads(path.read_text(encoding="utf-8"))
    change(data)
    write_json(path, data)
