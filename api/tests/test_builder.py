from collections import Counter
from random import Random

import pytest

from oplan_api.services.builder import build_exam, build_subject, lay_out, section_minutes
from oplan_api.services.planner import TopicHistory
from tests.pools import pool, q, seen, singles


def build(questions, n, history=None, seed=7, **pool_args):
    return build_subject(pool(questions, **pool_args), n, history or {}, Random(seed))


def topic_counts(result) -> Counter[int]:
    return Counter(x.topic_id for x in result.questions)


# --- Step 7: unseen units per topic ------------------------------------------


def test_each_topic_gets_its_target_when_there_are_enough() -> None:
    result = build(singles(1, 10) + singles(2, 10) + singles(3, 10), 12)

    assert result.count == 12
    assert result.short_by == 0
    assert topic_counts(result) == {1: 4, 2: 4, 3: 4}
    assert result.charged == {1: 4, 2: 4, 3: 4}
    assert result.repeats == set()


def test_weak_topics_get_more_questions() -> None:
    history = {1: TopicHistory(correct=0, total=10), 2: TopicHistory(correct=10, total=10)}

    result = build(singles(1, 30) + singles(2, 30), 20, history)

    # x1 = 20/4 + 10 * 1 = 15, x2 = 5
    assert topic_counts(result) == {1: 15, 2: 5}


def test_seen_and_held_questions_are_not_picked_while_unseen_ones_last() -> None:
    questions = (
        singles(1, 5)
        + singles(1, 5, prefix="seen-", last_seen_at=seen(1))
        + singles(1, 5, prefix="held-", blocked=True)
    )

    result = build(questions, 5)

    assert {x.id for x in result.questions} == {f"t1-{i:02d}" for i in range(5)}


def test_a_chain_is_never_split_or_partly_seen() -> None:
    questions = [
        q("p1", 1, sort_key=1),
        q("c1", 1, sort_key=2, depends_on="p1"),
        q("p2", 1, sort_key=3),
        q("c2", 1, sort_key=4, depends_on="p2", last_seen_at=seen(1)),
        *singles(1, 3),
    ]

    for seed in range(20):
        ids = [x.id for x in build(questions, 4, seed=seed).questions]
        assert ("c1" in ids) == ("p1" in ids)
        assert "c2" not in ids and "p2" not in ids
        if "p1" in ids:
            assert ids.index("c1") == ids.index("p1") + 1


def test_the_same_seed_builds_the_same_exam() -> None:
    questions = singles(1, 20) + singles(2, 20)

    first = [x.id for x in build(questions, 10, seed=99).questions]
    again = [x.id for x in build(questions, 10, seed=99).questions]
    other = [x.id for x in build(questions, 10, seed=100).questions]

    assert first == again
    assert first != other


# --- Passages ------------------------------------------------------------------


def reading_pool(passages: int, topics: int = 3) -> list:
    """Each passage has one question per topic, like a college Reading passage."""
    return [
        q(f"p{p}-t{t}", t, sort_key=p * 10 + t, passage_id=f"passage-{p}")
        for p in range(passages)
        for t in range(1, topics + 1)
    ]


@pytest.mark.parametrize("seed", range(10))
def test_whole_passage_groups_are_preferred(seed: int) -> None:
    result = build(reading_pool(8), 6, seed=seed)

    assert result.count == 6
    assert topic_counts(result) == {1: 2, 2: 2, 3: 2}
    assert len({x.passage_id for x in result.questions}) == 2


# --- Step 8: shortfall ---------------------------------------------------------


def test_a_short_topic_hands_its_rest_to_the_others() -> None:
    result = build(singles(1, 2) + singles(2, 20) + singles(3, 20), 30)

    assert result.count == 30
    counts = topic_counts(result)
    assert counts[1] == 2
    assert counts[2] + counts[3] == 28
    assert abs(counts[2] - counts[3]) <= 1


def test_chains_too_big_for_their_share_still_fill_the_subject() -> None:
    # Targets 3/2/2. After the first pass topics 1 and 2 each have one chain of
    # two left and the shortfall of two splits 1/1, so neither fits; the last
    # pass takes one whole chain anyway.
    questions = [
        q("a1", 1), q("a1c", 1, depends_on="a1"), q("a2", 1), q("a2c", 1, depends_on="a2"),
        q("b1", 2), q("b1c", 2, depends_on="b1"), q("b2", 2), q("b2c", 2, depends_on="b2"),
        q("c1", 3),
    ]  # fmt: skip

    result = build(questions, 7)

    assert result.count == 7
    ids = {x.id for x in result.questions}
    for parent in ("a1", "a2", "b1", "b2"):
        assert (parent in ids) == (f"{parent}c" in ids)


# --- Step 9: least recently seen fallback -------------------------------------


def test_repeats_fill_the_gap_stalest_first() -> None:
    questions = [
        q("new", 1),
        q("old", 1, last_seen_at=seen(30)),
        q("older", 1, last_seen_at=seen(60)),
        q("recent", 1, last_seen_at=seen(1)),
    ]

    result = build(questions, 3)

    assert {x.id for x in result.questions} == {"new", "older", "old"}
    assert result.repeats == {"older", "old"}
    assert result.short_by == 0


def test_repeats_go_to_the_short_topics_first() -> None:
    questions = [
        *singles(1, 5),
        *singles(2, 1),
        q("seen-t1", 1, last_seen_at=seen(90)),
        q("seen-t2", 2, last_seen_at=seen(1)),
    ]

    # Targets 3/3: topic 1 is fine, topic 2 is short by 2. Shortfall moves 2 to
    # topic 1 (unseen first); no repeat is needed.
    assert build(questions, 6).repeats == set()

    # Topic 2 has no unseen question left, so its own repeat beats topic 1's
    # staler one.
    only_seen = [
        *singles(1, 1),
        q("seen-t1", 1, last_seen_at=seen(90)),
        q("seen-t2", 2, last_seen_at=seen(1)),
    ]
    result = build(only_seen, 2)
    assert {x.id for x in result.questions} == {"t1-00", "seen-t2"}


def test_held_questions_are_never_repeated() -> None:
    questions = [
        q("held", 1, blocked=True, last_seen_at=seen(90)),
        q("ok", 1, last_seen_at=seen(1)),
    ]

    result = build(questions, 2)

    assert [x.id for x in result.questions] == ["ok"]
    assert result.short_by == 1


def test_a_small_subject_gives_a_short_exam() -> None:
    result = build(singles(1, 3) + singles(2, 2), 10)

    assert result.count == 5
    assert result.short_by == 5


def test_an_empty_subject_gets_nothing() -> None:
    result = build([], 10)

    assert result.count == 0
    assert result.short_by == 10
    assert result.targets == []


# --- Topic practice -------------------------------------------------------------


def test_a_topic_run_gives_its_topic_every_question() -> None:
    result = build_subject(
        pool(singles(1, 20) + singles(2, 20) + singles(3, 20)), 10, {}, Random(7), topic_id=2
    )

    assert result.count == 10
    assert topic_counts(result) == {2: 10}
    assert [(t.topic_id, t.count) for t in result.targets] == [(2, 10)]


@pytest.mark.parametrize("seed", range(10))
def test_a_topic_run_never_picks_other_topics_even_when_short(seed: int) -> None:
    questions = [
        *singles(1, 3),
        *singles(1, 2, prefix="seen-", last_seen_at=seen(4)),
        # A chain rooted in topic 1 with a step in topic 2, and the reverse.
        q("root1", 1, sort_key=10),
        q("step2", 2, sort_key=11, depends_on="root1"),
        q("root2", 2, sort_key=12),
        q("step1", 1, sort_key=13, depends_on="root2"),
        # One passage shared by both topics.
        q("pas1", 1, sort_key=20, passage_id="P"),
        q("pas2", 2, sort_key=21, passage_id="P"),
        *singles(2, 30),
        *singles(2, 5, prefix="seen-", last_seen_at=seen(9)),
    ]

    result = build_subject(pool(questions), 20, {}, Random(seed), topic_id=1)

    picked = {x.id for x in result.questions}
    assert all(x.topic_id == 1 for x in result.questions)
    # The 3 unseen singles, root1 alone, pas1, then the 2 seen ones as repeats;
    # step1's parent is in topic 2, so it is left out with it.
    assert picked == {"t1-00", "t1-01", "t1-02", "root1", "pas1", "seen-t1-00", "seen-t1-01"}
    assert result.repeats == {"seen-t1-00", "seen-t1-01"}
    assert result.short_by == 13
    assert set(result.charged) == {1}


def test_a_topic_with_no_servable_questions_gets_nothing() -> None:
    result = build_subject(pool(singles(1, 10)), 10, {}, Random(7), topic_id=9)

    assert result.count == 0
    assert result.short_by == 10


# --- Order and numbering -------------------------------------------------------


@pytest.mark.parametrize("seed", range(10))
def test_passage_blocks_are_contiguous_and_in_bank_order(seed: int) -> None:
    questions = reading_pool(5) + singles(1, 6, prefix="solo-") + [
        q("par", 2, sort_key=1), q("dep", 3, sort_key=2, depends_on="par"),
    ]  # fmt: skip

    ordered = build(questions, 24, seed=seed).questions

    ids = [x.id for x in ordered]
    assert ids.index("dep") == ids.index("par") + 1
    runs = [x.passage_id for x in ordered if x.passage_id]
    blocks = [p for i, p in enumerate(runs) if i == 0 or runs[i - 1] != p]
    assert len(blocks) == len(set(blocks))
    for passage in set(blocks):
        keys = [x.sort_key for x in ordered if x.passage_id == passage]
        assert keys == sorted(keys)


def test_lay_out_numbers_across_sections_and_skips_empty_subjects() -> None:
    pools = [
        pool(singles(1, 5), subject_id=1),
        pool([], subject_id=2),
        pool(singles(7, 5), subject_id=3),
    ]

    builds = build_exam(pools, 3, {}, seed=5)
    items = lay_out(builds)

    assert [i.position for i in items] == list(range(6))
    assert [i.number for i in items] == list(range(1, 7))
    assert [i.section_position for i in items] == [0, 0, 0, 1, 1, 1]
    assert [i.subject_id for i in items] == [1, 1, 1, 3, 3, 3]
    assert [b.short_by for b in builds] == [0, 3, 0]
    assert lay_out(build_exam(pools, 3, {}, seed=5)) == items


def test_repeats_are_marked_on_the_laid_out_items() -> None:
    builds = build_exam([pool([q("a", 1), q("b", 1, last_seen_at=seen(5))])], 2, {}, seed=1)

    marks = {i.question.id: i.is_repeat for i in lay_out(builds)}

    assert marks == {"a": False, "b": True}


@pytest.mark.parametrize(
    ("count", "rate", "minutes"),
    [(60, 1.0, 60), (10, 1.5, 15), (7, 0.5, 4), (50, 1.1, 55), (25, 2.2, 55)],
)
def test_section_minutes_round_up(count: int, rate: float, minutes: int) -> None:
    assert section_minutes(count, rate) == minutes
