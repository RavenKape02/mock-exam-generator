"""Migrations go up, down and up again, and say exactly what the models say.

Everything runs inside the test's transaction (Postgres DDL is transactional),
so the shared test schema is untouched afterwards.
"""

from datetime import UTC, datetime
from pathlib import Path

from alembic import command
from alembic.script import ScriptDirectory
from sqlalchemy import Connection, bindparam, text
from sqlalchemy.orm import Session

from oplan_api.loader.manifest import load_manifest
from oplan_api.loader.pipeline import prepare_bank, write_bank
from oplan_api.models import Base
from tests import bank_factory
from tests.conftest import alembic_config
from tests.factories import make_question, make_topic, make_user, seeded_subject
from tests.results_factory import answered_exam

MODELS_SCHEMA = "models_check"


def app_tables(connection: Connection, schema: str = "public") -> set[str]:
    rows = connection.execute(
        text("SELECT tablename FROM pg_tables WHERE schemaname = :schema"), {"schema": schema}
    )
    return {name for (name,) in rows} - {"alembic_version"}


def revision_ids() -> list[str]:
    """Every revision id, oldest first."""
    script = ScriptDirectory.from_config(alembic_config())
    return [rev.revision for rev in reversed(list(script.walk_revisions()))]


def schema_definitions(connection: Connection, schema: str) -> dict[str, str]:
    """Every constraint and index in ``schema``, as Postgres itself prints them.

    ``alembic check`` does not compare CHECK constraints or partial-index
    predicates, so this compares Postgres' own rendering of both sides.
    """
    # Names visible on the search path print without a schema prefix.
    connection.execute(text(f"SET LOCAL search_path TO {schema}"))
    constraints = connection.execute(
        text(
            "SELECT t.relname, c.conname, pg_get_constraintdef(c.oid)"
            " FROM pg_constraint c"
            " JOIN pg_class t ON t.oid = c.conrelid"
            " JOIN pg_namespace n ON n.oid = t.relnamespace"
            " WHERE n.nspname = :schema AND t.relname <> 'alembic_version'"
        ),
        {"schema": schema},
    )
    indexes = connection.execute(
        text(
            "SELECT tablename, indexname, indexdef FROM pg_indexes"
            " WHERE schemaname = :schema AND tablename <> 'alembic_version'"
        ),
        {"schema": schema},
    )
    connection.execute(text("SET LOCAL search_path TO public"))
    definitions = {f"constraint {table}.{name}": sql for table, name, sql in constraints}
    definitions.update(
        {f"index {table}.{name}": sql.replace(f"{schema}.", "") for table, name, sql in indexes}
    )
    return definitions


def test_revisions_are_numbered_in_order() -> None:
    ids = revision_ids()

    assert ids[:16] == [f"{n:04d}" for n in range(1, 17)]
    assert ids == [f"{n:04d}" for n in range(1, len(ids) + 1)]


def test_downgrade_base_removes_every_table(db_connection: Connection) -> None:
    command.downgrade(alembic_config(db_connection), "base")

    assert app_tables(db_connection) == set()


def test_up_down_up_leaves_the_same_schema(db_connection: Connection) -> None:
    before = schema_definitions(db_connection, "public")
    config = alembic_config(db_connection)

    command.downgrade(config, "base")
    command.upgrade(config, "head")

    assert schema_definitions(db_connection, "public") == before
    command.check(config)


def test_every_step_downgrades_and_upgrades(db_connection: Connection) -> None:
    config = alembic_config(db_connection)
    command.downgrade(config, "base")

    seen: set[str] = set()
    for revision in revision_ids():
        command.upgrade(config, revision)
        added = app_tables(db_connection) - seen
        command.downgrade(config, "-1")
        assert app_tables(db_connection) == seen, f"{revision} did not downgrade cleanly"
        command.upgrade(config, revision)
        assert app_tables(db_connection) - seen == added, f"{revision} did not re-upgrade"
        seen |= added

    assert seen == set(Base.metadata.tables)


def test_seed_rows_come_back_after_a_round_trip(db_connection: Connection) -> None:
    def seeds() -> list[tuple[str, str]]:
        rows = db_connection.execute(
            text(
                "SELECT l.slug, s.slug FROM subjects s JOIN levels l ON l.id = s.level_id"
                " ORDER BY l.sort_order, s.sort_order"
            )
        )
        return [tuple(row) for row in rows]

    before = seeds()
    config = alembic_config(db_connection)
    command.downgrade(config, "base")
    command.upgrade(config, "head")

    assert len(before) == 8
    assert seeds() == before


def test_models_create_the_same_constraints_and_indexes(db_connection: Connection) -> None:
    db_connection.execute(text(f"CREATE SCHEMA {MODELS_SCHEMA}"))
    Base.metadata.create_all(
        db_connection.execution_options(schema_translate_map={None: MODELS_SCHEMA})
    )

    from_models = schema_definitions(db_connection, MODELS_SCHEMA)
    from_migrations = schema_definitions(db_connection, "public")

    assert from_models == from_migrations


def test_0020_turns_blank_explanations_into_null(db_connection: Connection, tmp_path: Path) -> None:
    bank = bank_factory.write_bank(tmp_path)
    write_bank(db_connection, prepare_bank(bank, load_manifest(bank)))
    blanks = {"c-math-1": "", "c-math-2": "   ", "c-math-3": "\n\t "}
    for qid, explanation in blanks.items():
        db_connection.execute(
            text("UPDATE questions SET explanation = :e WHERE id = :id"),
            {"e": explanation, "id": qid},
        )
    db_connection.execute(text("UPDATE questions SET explanation = ' Kept. ' WHERE id = 'c-rc-1'"))
    config = alembic_config(db_connection)
    command.downgrade(config, "0019")

    command.upgrade(config, "0020")

    rows = db_connection.execute(
        text("SELECT id, explanation FROM questions WHERE id IN :ids ORDER BY id").bindparams(
            bindparam("ids", expanding=True)
        ),
        {"ids": [*blanks, "c-rc-1"]},
    )
    assert dict(rows.all()) == {
        "c-math-1": None,
        "c-math-2": None,
        "c-math-3": None,
        "c-rc-1": " Kept. ",
    }
    command.upgrade(config, "head")


def test_0021_marks_filipino_topics_fil(db_connection: Connection, tmp_path: Path) -> None:
    bank = bank_factory.write_bank(tmp_path)
    write_bank(db_connection, prepare_bank(bank, load_manifest(bank)))
    config = alembic_config(db_connection)
    command.downgrade(config, "0020")
    db_connection.execute(
        text(
            "UPDATE topics SET slug = 'filipino-grammar' "
            "WHERE id = (SELECT topic_id FROM questions WHERE id = 'c-lp-1')"
        )
    )

    command.upgrade(config, "0021")

    rows = db_connection.execute(text("SELECT id, language FROM questions"))
    languages = dict(rows.all())
    assert languages.pop("c-lp-1") == "fil"
    assert set(languages.values()) == {"en"}
    command.upgrade(config, "head")


def test_0024_marks_old_exams_whose_time_limit_did_not_hold(db_connection: Connection) -> None:
    config = alembic_config(db_connection)
    command.downgrade(config, "0023")
    # One user per exam (one exam in progress per user), named for the case.
    rows = {
        "user_doneTimerOff": ("true", "done", None, "{}"),
        "user_doneTimed": ("true", "done", 5_000, "{}"),
        "user_runningTimerOff": ("true", "in_progress", 90_000, '{"timerOn": false}'),
        "user_runningTimed": ("true", "in_progress", 90_000, '{"timerOn": true}'),
        "user_untimedDone": ("false", "done", None, "{}"),
        "user_abandonedTimerOff": ("true", "abandoned", 90_000, '{"timerOn": false}'),
    }
    for name, (timed, status, ms_left, progress) in rows.items():
        db_connection.execute(text("INSERT INTO users (clerk_id) VALUES (:id)"), {"id": name})
        db_connection.execute(
            text(
                "INSERT INTO exams (user_id, level_id, type, per_subject, timed, status,"
                " question_count, seed, submitted_at, abandoned_at, ms_left, progress)"
                " SELECT :id, min(id), 'full', 10, CAST(:timed AS boolean), :status, 40, 1,"
                " CASE WHEN :status = 'done' THEN now() END,"
                " CASE WHEN :status = 'abandoned' THEN now() END,"
                " :ms_left, CAST(:progress AS jsonb) FROM levels"
            ),
            {
                "id": name,
                "timed": timed,
                "status": status,
                "ms_left": ms_left,
                "progress": progress,
            },
        )

    command.upgrade(config, "0024")

    flags = db_connection.execute(
        text("SELECT user_id, timer_interrupted FROM exams WHERE user_id IN :ids").bindparams(
            bindparam("ids", expanding=True)
        ),
        {"ids": list(rows)},
    )
    assert dict(flags.all()) == {
        "user_doneTimerOff": True,
        "user_doneTimed": False,
        "user_runningTimerOff": True,
        "user_runningTimed": False,
        "user_untimedDone": False,
        "user_abandonedTimerOff": False,
    }
    command.upgrade(config, "head")


def test_0025_adds_the_regrade_columns_empty(db_connection: Connection) -> None:
    def columns() -> set[str]:
        rows = db_connection.execute(
            text(
                "SELECT table_name || '.' || column_name FROM information_schema.columns"
                " WHERE table_schema = 'public' AND column_name IN"
                " ('original_key', 'regraded_at')"
            )
        )
        return set(rows.scalars())

    config = alembic_config(db_connection)
    command.downgrade(config, "0024")
    assert columns() == set()
    db_connection.execute(text("INSERT INTO users (clerk_id) VALUES ('user_beforeRegrade')"))
    db_connection.execute(
        text(
            "INSERT INTO exams (user_id, level_id, type, per_subject, timed, status,"
            " question_count, seed, submitted_at)"
            " SELECT 'user_beforeRegrade', min(id), 'full', 10, true, 'done', 40, 1, now()"
            " FROM levels"
        )
    )

    command.upgrade(config, "0025")

    assert columns() == {"answers.original_key", "answers.regraded_at", "exams.regraded_at"}
    check = db_connection.execute(
        text(
            "SELECT pg_get_constraintdef(oid) FROM pg_constraint"
            " WHERE conname = 'answers_regraded_check'"
        )
    ).scalar_one()
    assert check == "CHECK (((original_key IS NULL) = (regraded_at IS NULL)))"
    regraded_at = db_connection.execute(
        text("SELECT regraded_at FROM exams WHERE user_id = 'user_beforeRegrade'")
    ).scalar_one()
    assert regraded_at is None
    command.upgrade(config, "head")


def test_0026_keeps_notes_and_outcomes_from_before_it_hidden(
    db_connection: Connection, tmp_path: Path
) -> None:
    bank = bank_factory.write_bank(tmp_path)
    write_bank(db_connection, prepare_bank(bank, load_manifest(bank)))
    config = alembic_config(db_connection)
    command.downgrade(config, "0025")
    db_connection.execute(text("INSERT INTO users (clerk_id) VALUES ('user_beforeNoteShown')"))
    exam_id = db_connection.execute(
        text(
            "INSERT INTO exams (user_id, level_id, type, per_subject, timed, status,"
            " question_count, seed, submitted_at)"
            " SELECT 'user_beforeNoteShown', s.level_id, 'full', 10, false, 'done', 1, 1, now()"
            " FROM questions q JOIN subjects s ON s.id = q.subject_id WHERE q.id = 'c-math-1'"
            " RETURNING id"
        )
    ).scalar_one()
    db_connection.execute(
        text(
            "INSERT INTO exam_sections (exam_id, position, subject_id, question_count, minutes)"
            " SELECT :exam, 0, subject_id, 1, 1 FROM questions WHERE id = 'c-math-1'"
        ),
        {"exam": exam_id},
    )
    db_connection.execute(
        text(
            "INSERT INTO exam_items (exam_id, position, number, section_position, subject_id,"
            " topic_id, question_id)"
            " SELECT :exam, 0, 1, 0, subject_id, topic_id, id FROM questions"
            " WHERE id = 'c-math-1'"
        ),
        {"exam": exam_id},
    )
    db_connection.execute(
        text(
            "INSERT INTO question_reports (question_id, reporter_id, exam_id, position, reason,"
            " status, resolved_at, resolved_by, resolution_note)"
            " VALUES ('c-math-1', 'user_beforeNoteShown', :exam, 0, 'unclear', 'resolved',"
            " now(), 'user_admin1', 'Written for admins only.')"
        ),
        {"exam": exam_id},
    )

    command.upgrade(config, "0026")

    # Resolved before resolving meant "fixed": the student reads "checked", and no note.
    shown, fixed = db_connection.execute(
        text(
            "SELECT note_shown, fixed FROM question_reports"
            " WHERE reporter_id = 'user_beforeNoteShown'"
        )
    ).one()
    assert (shown, fixed) == (False, False)
    for name in ("note_shown", "fixed"):
        column = db_connection.execute(
            text(
                "SELECT is_nullable, column_default FROM information_schema.columns"
                " WHERE table_name = 'question_reports' AND column_name = :name"
            ),
            {"name": name},
        ).one()
        assert tuple(column) == ("NO", "false")
    command.upgrade(config, "head")


def test_0027_makes_every_existing_exam_a_mock(db_connection: Connection) -> None:
    config = alembic_config(db_connection)
    command.downgrade(config, "0026")
    # A timed full mock and an untimed 60-per-subject one: both stay valid as mocks.
    for name, timed, per_subject in (("user_oldTimed", True, 10), ("user_oldLong", False, 60)):
        db_connection.execute(text("INSERT INTO users (clerk_id) VALUES (:id)"), {"id": name})
        db_connection.execute(
            text(
                "INSERT INTO exams (user_id, level_id, type, per_subject, timed, status,"
                " question_count, seed, submitted_at)"
                " SELECT :id, min(id), 'full', :n, :timed, 'done', 4 * :n, 1, now() FROM levels"
            ),
            {"id": name, "n": per_subject, "timed": timed},
        )

    command.upgrade(config, "0027")

    rows = db_connection.execute(
        text(
            "SELECT user_id, mode, source, topic_id, from_exam_id FROM exams"
            " WHERE user_id IN ('user_oldTimed', 'user_oldLong')"
        )
    )
    assert {row[0]: tuple(row[1:]) for row in rows} == {
        "user_oldTimed": ("mock", None, None, None),
        "user_oldLong": ("mock", None, None, None),
    }
    checked_at = db_connection.execute(
        text(
            "SELECT is_nullable, column_default FROM information_schema.columns"
            " WHERE table_name = 'answers' AND column_name = 'checked_at'"
        )
    ).one()
    assert tuple(checked_at) == ("YES", None)
    index = db_connection.execute(
        text("SELECT indexdef FROM pg_indexes WHERE indexname = 'exams_from_exam_idx'")
    ).scalar_one()
    assert index.endswith("(from_exam_id) WHERE (from_exam_id IS NOT NULL)")
    command.upgrade(config, "head")


def test_0028_adds_answer_flags_unflagged(db_connection: Connection) -> None:
    def flagged() -> tuple[str, str | None] | None:
        row = db_connection.execute(
            text(
                "SELECT is_nullable, column_default FROM information_schema.columns"
                " WHERE table_name = 'answers' AND column_name = 'flagged'"
            )
        ).one_or_none()
        return None if row is None else tuple(row)

    config = alembic_config(db_connection)
    command.downgrade(config, "0027")
    assert flagged() is None

    command.upgrade(config, "0028")

    assert flagged() == ("NO", "false")
    command.upgrade(config, "head")


def test_0029_adds_saved_questions_with_its_cascades(db_connection: Connection) -> None:
    def foreign_keys() -> dict[str, str]:
        rows = db_connection.execute(
            text(
                "SELECT conname, pg_get_constraintdef(oid) FROM pg_constraint"
                " WHERE conrelid = 'saved_questions'::regclass AND contype IN ('f', 'p')"
            )
        )
        return {name: definition for name, definition in rows}

    config = alembic_config(db_connection)
    command.downgrade(config, "0028")
    assert "saved_questions" not in app_tables(db_connection)

    command.upgrade(config, "0029")

    assert foreign_keys() == {
        "saved_questions_pkey": "PRIMARY KEY (user_id, question_id)",
        "saved_questions_user_id_fkey": (
            "FOREIGN KEY (user_id) REFERENCES users(clerk_id) ON DELETE CASCADE"
        ),
        "saved_questions_question_id_fkey": "FOREIGN KEY (question_id) REFERENCES questions(id)",
        "saved_questions_exam_id_position_fkey": (
            'FOREIGN KEY (exam_id, "position") REFERENCES exam_items(exam_id, "position")'
            " ON DELETE CASCADE"
        ),
    }
    indexes = db_connection.execute(
        text("SELECT indexname FROM pg_indexes WHERE tablename = 'saved_questions'")
    ).scalars()
    assert set(indexes) == {
        "saved_questions_pkey",
        "saved_questions_user_idx",
        "saved_questions_item_idx",
    }
    command.upgrade(config, "head")


def test_0030_adds_figure_copies_empty(db_connection: Connection) -> None:
    def variant_widths() -> tuple[str, str | None] | None:
        row = db_connection.execute(
            text(
                "SELECT is_nullable, column_default FROM information_schema.columns"
                " WHERE table_name = 'figures' AND column_name = 'variant_widths'"
            )
        ).one_or_none()
        return None if row is None else tuple(row)

    def checks() -> set[str]:
        rows = db_connection.execute(
            text(
                "SELECT conname FROM pg_constraint"
                " WHERE conrelid = 'figures'::regclass AND contype = 'c'"
            )
        )
        return set(rows.scalars())

    config = alembic_config(db_connection)
    command.downgrade(config, "0029")
    assert variant_widths() is None
    assert "figures_variant_widths_check" not in checks()

    command.upgrade(config, "0030")

    assert variant_widths() == ("NO", "'{}'::smallint[]")
    assert "figures_variant_widths_check" in checks()
    command.upgrade(config, "head")


def test_0031_adds_the_learn_tables(db_connection: Connection) -> None:
    tables = ["review_items", "quick_sets", "learn_answers", "learn_finishes"]
    config = alembic_config(db_connection)
    command.downgrade(config, "0030")
    assert app_tables(db_connection).isdisjoint(tables)
    db_connection.execute(text("INSERT INTO users (clerk_id) VALUES ('user_beforeLearn')"))

    command.upgrade(config, "0031")

    assert set(tables) <= app_tables(db_connection)
    # An account deletion cascades in creation order, which the lock order relies on.
    created = db_connection.execute(
        text("SELECT relname FROM pg_class WHERE relname IN :names ORDER BY oid").bindparams(
            bindparam("names", expanding=True)
        ),
        {"names": tables},
    ).scalars()
    assert list(created) == tables
    cascades = db_connection.execute(
        text(
            "SELECT conrelid::regclass::text FROM pg_constraint"
            " WHERE confrelid = 'users'::regclass AND contype = 'f' AND confdeltype = 'c'"
        )
    ).scalars()
    assert set(tables) <= set(cascades)
    user = db_connection.execute(
        text("SELECT exam_date, buzz FROM users WHERE clerk_id = 'user_beforeLearn'")
    ).one()
    assert tuple(user) == (None, True)
    command.upgrade(config, "head")


def test_0032_seeds_the_45_newest_mistakes(db_connection: Connection) -> None:
    session = Session(bind=db_connection, join_transaction_mode="create_savepoint")
    topic = make_topic(session, seeded_subject(session))
    user = make_user(session, clerk_id="user_seeded1")
    questions = [make_question(session, topic, id=f"seed-{n:02d}") for n in range(49)]
    fixed, blank_only, wrong_then_blank, running = (
        make_question(session, topic, id=f"seed-{name}")
        for name in ("fixed", "blank", "wrong-then-blank", "running")
    )
    retired = make_question(session, topic, id="seed-retired", status="inactive")
    old, new = datetime(2026, 12, 1, 9, tzinfo=UTC), datetime(2026, 12, 8, 9, tzinfo=UTC)
    # 21 wrong in the older exam, then 29 in the newer one: 50 in all. The five oldest are
    # the lowest positions of the older exam.
    answered_exam(
        session,
        user,
        old,
        [(q, "A") for q in questions[:20]] + [(fixed, "A"), (wrong_then_blank, "A")],
    )
    answered_exam(
        session,
        user,
        new,
        [(q, "A") for q in questions[20:]]
        + [(fixed, "B"), (blank_only, None), (wrong_then_blank, None), (retired, "A")],
        mode="practice",
        source="fresh",
        timed=False,
        type="subject",
        subject_id=topic.subject_id,
    )
    answered_exam(
        session,
        user,
        new,
        [(running, "A")],
        status="in_progress",
        mode="practice",
        source="fresh",
        timed=False,
        type="subject",
        subject_id=topic.subject_id,
    )
    session.commit()
    config = alembic_config(db_connection)
    command.downgrade(config, "0030")

    command.upgrade(config, "0032")

    rows = db_connection.execute(
        text(
            "SELECT question_id, stage, last_answer_at,"
            " due_on = (now() AT TIME ZONE 'Asia/Manila')::date AS today FROM review_items"
            " WHERE user_id = 'user_seeded1'"
        )
    ).all()
    # The wrong answer that was later left blank is the older exam's newest place.
    expected = {q.id for q in questions[5:]} | {wrong_then_blank.id}
    assert len(rows) == 45
    assert {row.question_id for row in rows} == expected
    assert all(row.stage == 0 and row.today for row in rows)
    assert {row.last_answer_at for row in rows} == {old, new}
    command.upgrade(config, "head")
