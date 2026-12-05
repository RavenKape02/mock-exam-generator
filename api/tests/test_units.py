from oplan_api.services.units import build_units
from tests.pools import q, seen


def test_lone_questions_are_units_of_one() -> None:
    units = build_units([q("b", 1), q("a", 2)])

    assert [u.key for u in units] == ["a", "b"]
    assert all(u.size == 1 for u in units)


def test_a_chain_is_one_unit_charged_to_its_root_topic() -> None:
    units = build_units(
        [
            q("p", 1, sort_key=1),
            q("c2", 2, sort_key=3, depends_on="p"),
            q("c1", 3, sort_key=2, depends_on="p"),
            q("gc", 3, sort_key=4, depends_on="c1"),
        ]
    )

    (unit,) = units
    assert [x.id for x in unit.questions] == ["p", "c1", "gc", "c2"]
    assert unit.topic_id == 1
    assert unit.size == 4
    assert unit.sort_key == 1


def test_a_dependent_without_its_parent_is_dropped_with_its_own_dependents() -> None:
    units = build_units([q("orphan", 1, depends_on="gone"), q("child", 1, depends_on="orphan")])

    assert units == []


def test_a_parent_whose_dependent_is_missing_stands_alone() -> None:
    (unit,) = build_units([q("p", 1)])

    assert unit.size == 1


def test_cycles_are_dropped() -> None:
    assert build_units([q("a", 1, depends_on="b"), q("b", 1, depends_on="a")]) == []


def test_fresh_free_and_last_seen_look_at_every_member() -> None:
    (unit,) = build_units(
        [q("p", 1), q("c", 1, depends_on="p", last_seen_at=seen(3))],
    )
    (held,) = build_units([q("h", 1, blocked=True)])
    (new,) = build_units([q("n", 1)])

    assert not unit.fresh and unit.free and unit.last_seen_at == seen(3)
    assert not held.fresh and not held.free
    assert new.fresh and new.free and new.last_seen_at is None
