"""The privacy policy and terms keep up with what the app stores.

The pages are static text in the web app, so nothing else fails when a new table
or browser storage key holds student data the policy does not mention.
"""

import re
from pathlib import Path

from oplan_api.models import Base

WEB_SRC = Path(__file__).resolve().parents[2] / "web-app/src"
PRIVACY = WEB_SRC / "routes/(legal)/privacy/+page.svelte"
TERMS = WEB_SRC / "routes/(legal)/terms/+page.svelte"

# Every table with a row per student, and the words the policy uses for it. A new
# table needs its own line under "What our server stores" and in the deletion list.
STUDENT_TABLES = {
    "exams": "Your exams:",
    "exam_topic_results": "your score for each subject and topic",
    "seen_questions": "Questions you have seen:",
    "saved_questions": "Questions you save:",
    "review_items": "Questions to review again:",
    "quick_sets": "Quick 5 sets:",
    "learn_answers": "Your Learn answers:",
    "learn_finishes": "Lessons and tasks you finish:",
    "usage_days": "Your daily count:",
    "question_reports": "Questions you report:",
}


def words(page: Path) -> str:
    """The page's source with line breaks and indents folded, as a browser reads it."""
    return " ".join(page.read_text(encoding="utf-8").split())


def storage_keys() -> set[str]:
    """The names the web app keeps things under in localStorage (they all start with oplan)."""
    sources = [p for ext in ("*.ts", "*.svelte", "*.html") for p in WEB_SRC.rglob(ext)]
    keys: set[str] = set()
    for path in sources:
        text = path.read_text(encoding="utf-8")
        if "localStorage" in text:
            keys.update(re.findall(r"'(oplan[-:][a-z:-]+)'", text))
    return keys


def test_every_table_about_a_student_is_in_the_privacy_policy() -> None:
    tables = {
        table.name
        for table in Base.metadata.tables.values()
        if any(key.column.table.name == "users" for key in table.foreign_keys)
    }
    policy = words(PRIVACY)

    assert tables == set(STUDENT_TABLES)
    assert [text for text in STUDENT_TABLES.values() if text not in policy] == []


def test_every_browser_storage_key_is_in_the_privacy_policy() -> None:
    keys = storage_keys()
    policy = words(PRIVACY)

    assert {"oplan-theme", "oplan-level", "oplan:exam:"} <= keys
    assert [key for key in sorted(keys) if f"<code>{key}</code>" not in policy] == []


def test_both_pages_took_effect_on_the_same_day() -> None:
    dates = [
        re.findall(r'effective(?:Label)?="([^"]+)"', page.read_text(encoding="utf-8"))
        for page in (PRIVACY, TERMS)
    ]

    assert len(dates[0]) == 2
    assert dates[0] == dates[1]


def test_the_promises_made_by_email_are_on_the_pages() -> None:
    policy, terms = words(PRIVACY), words(TERMS)

    assert "can't be deleted in Settings" in policy
    assert "we will delete it within 7 days" in policy
    assert "out of new exams while we check, and reply within 14 days" in terms
