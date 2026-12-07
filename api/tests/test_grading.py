"""Grading items and tallying scores, without the database."""

from oplan_api.services.grading import ItemKey, grade_items
from oplan_api.services.scores import tally

ABCD = frozenset("ABCD")


def item(position: int, key: str = "B", *, subject: int = 1, topic: int = 10) -> ItemKey:
    return ItemKey(
        position=position,
        question_id=f"q{position}",
        subject_id=subject,
        topic_id=topic,
        labels=ABCD,
        key=key,
    )


def test_a_matching_label_is_correct_and_any_other_is_wrong() -> None:
    graded = grade_items([item(0), item(1)], {"q0": "B", "q1": "C"})

    assert [(g.chosen, g.key, g.is_correct) for g in graded] == [
        ("B", "B", True),
        ("C", "B", False),
    ]


def test_blanks_and_labels_outside_the_options_are_wrong_and_saved_as_blank() -> None:
    graded = grade_items([item(0), item(1), item(2)], {"q0": None, "q2": "E"})

    assert [(g.chosen, g.is_correct) for g in graded] == [(None, False)] * 3


def test_answers_for_questions_outside_the_exam_are_ignored() -> None:
    graded = grade_items([item(0)], {"q0": "B", "elsewhere": "A"})

    assert [g.question_id for g in graded] == ["q0"]


def test_items_keep_their_positions_and_topic_snapshot() -> None:
    graded = grade_items([item(3, subject=2, topic=7)], {})

    assert (graded[0].position, graded[0].subject_id, graded[0].topic_id) == (3, 2, 7)


def test_tally_counts_every_item_per_subject_and_topic() -> None:
    graded = grade_items(
        [
            item(0, subject=1, topic=10),
            item(1, subject=1, topic=10),
            item(2, subject=1, topic=11),
            item(3, subject=2, topic=20),
        ],
        {"q0": "B", "q1": "A", "q2": "B"},
    )

    tallies = tally(graded)

    assert {s: (t.correct, t.total) for s, t in tallies.subjects.items()} == {1: (2, 3), 2: (0, 1)}
    assert {t: (s, x.correct, x.total) for t, (s, x) in tallies.topics.items()} == {
        10: (1, 1, 2),
        11: (1, 1, 1),
        20: (2, 0, 1),
    }
