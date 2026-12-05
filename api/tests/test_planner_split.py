from fractions import Fraction
from itertools import product

import pytest

from oplan_api.services.planner import (
    TopicHistory,
    TopicSlot,
    largest_remainder,
    split_counts,
)


def slots(k: int) -> list[TopicSlot]:
    return [TopicSlot(topic_id=100 + i, sort_order=i + 1) for i in range(k)]


def counts(targets: list) -> list[int]:
    return [t.count for t in targets]


def test_no_history_splits_evenly() -> None:
    targets = split_counts(slots(5), 60, {})

    assert counts(targets) == [12] * 5
    assert all(t.share == 12 and t.miss_rate is None for t in targets)


def test_an_uneven_even_split_gives_the_extra_to_the_lowest_sort_order() -> None:
    # 10 over 4 topics: 2.5 each; the two leftovers go to sort orders 1 and 2.
    assert counts(split_counts(slots(4), 10, {})) == [3, 3, 2, 2]


def test_a_user_who_never_missed_gets_an_even_split() -> None:
    history = {t.topic_id: TopicHistory(correct=5, total=5) for t in slots(3)}

    targets = split_counts(slots(3), 30, history)

    assert counts(targets) == [10, 10, 10]
    assert [t.miss_rate for t in targets] == [0, 0, 0]


def test_weak_topics_get_more_questions() -> None:
    topics = slots(4)
    history = {
        topics[0].topic_id: TopicHistory(correct=2, total=10),  # w = 0.8
        topics[1].topic_id: TopicHistory(correct=8, total=10),  # w = 0.2
        topics[2].topic_id: TopicHistory(correct=10, total=10),  # w = 0
    }

    targets = split_counts(topics, 60, history)

    # x = 60/8 + 30 * w / 1.0  ->  7.5 + 24, 7.5 + 6, 7.5, 7.5
    assert [t.share for t in targets] == [Fraction(63, 2), Fraction(27, 2), 7.5, 7.5]
    assert sum(counts(targets)) == 60
    # 31.5 and 13.5 round up (higher w wins the .5 ties); the two w = 0 topics stay at 7.
    assert counts(targets) == [32, 14, 7, 7]
    assert targets[3].miss_rate is None


def test_ties_go_to_the_higher_miss_rate_then_the_lower_sort_order() -> None:
    topics = [TopicSlot(topic_id=1, sort_order=3), TopicSlot(2, 1), TopicSlot(3, 2)]
    # Equal history -> equal w, so 10/3 each; the one leftover goes to sort_order 1.
    history = {t.topic_id: TopicHistory(correct=1, total=2) for t in topics}

    assert counts(split_counts(topics, 10, history)) == [3, 4, 3]


@pytest.mark.parametrize(("n", "k"), list(product([10, 20, 30, 40, 50, 60], [1, 2, 3, 5, 7, 9])))
def test_counts_always_add_up_exactly(n: int, k: int) -> None:
    topics = slots(k)
    history = {
        t.topic_id: TopicHistory(correct=i % 4, total=3 + i % 5) for i, t in enumerate(topics)
    }

    assert sum(counts(split_counts(topics, n, history))) == n
    assert sum(counts(split_counts(topics, n, {}))) == n


def test_no_topics_means_no_targets() -> None:
    assert split_counts([], 60, {}) == []


def test_largest_remainder_uses_tie_keys_in_order() -> None:
    shares = [Fraction(5, 2), Fraction(5, 2), Fraction(5, 2), Fraction(5, 2)]

    assert largest_remainder(10, shares, [(4,), (3,), (2,), (1,)]) == [2, 2, 3, 3]


def test_largest_remainder_favors_bigger_fractions() -> None:
    shares = [Fraction(31, 10), Fraction(29, 10), Fraction(4)]

    assert largest_remainder(10, shares, [(0,), (1,), (2,)]) == [3, 3, 4]


def test_largest_remainder_rejects_mismatched_keys() -> None:
    with pytest.raises(ValueError):
        largest_remainder(1, [Fraction(1)], [])
