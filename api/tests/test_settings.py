import pytest
from pydantic import ValidationError

from oplan_api.config import DEFAULT_AUTHORIZED_PARTIES, DEFAULT_STATIC_DIR, Settings
from tests.conftest import make_settings


def test_defaults_match_the_plan() -> None:
    settings = make_settings(app_env="development")

    assert settings.daily_limit == 1200
    assert settings.minutes_per_question == 1.0
    assert settings.timezone == "Asia/Manila"
    assert settings.runs_planned == 100
    assert settings.db_pool_size == 5
    assert settings.db_max_overflow == 5
    assert settings.clerk_jwt_leeway_seconds == 5
    assert settings.cors_origins == ["http://localhost:5173"]
    assert settings.clerk_authorized_parties == DEFAULT_AUTHORIZED_PARTIES
    assert settings.admin_clerk_ids == []
    assert settings.figures_base_url == "https://figures.oplanaral.tech"
    assert settings.r2_bucket == "oplan-aral-figures"
    assert settings.is_production is False


def test_comma_lists_are_split_and_blanks_dropped(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("ADMIN_CLERK_IDS", " user_a, ,user_b,")
    monkeypatch.setenv("TURNSTILE_ALLOWED_HOSTNAMES", "example.test")

    settings = Settings(_env_file=None)

    assert settings.admin_clerk_ids == ["user_a", "user_b"]
    assert settings.turnstile_allowed_hostnames == ["example.test"]


def test_empty_values_count_as_unset(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("STATIC_DIR", "")
    monkeypatch.setenv("DAILY_LIMIT", "")

    settings = Settings(_env_file=None)

    assert settings.static_dir == DEFAULT_STATIC_DIR
    assert settings.daily_limit == 1200


def test_env_file_values_are_read(tmp_path) -> None:
    env_file = tmp_path / ".env"
    env_file.write_text("DAILY_LIMIT=300\nUNRELATED_KEY=ignored\n", encoding="utf-8")

    settings = Settings(_env_file=env_file)

    assert settings.daily_limit == 300


def test_secrets_are_hidden_in_repr() -> None:
    settings = make_settings(turnstile_secret_key="made-up-secret", clerk_secret_key="other")

    assert "made-up-secret" not in repr(settings)
    assert settings.turnstile_secret_key is not None
    assert settings.turnstile_secret_key.get_secret_value() == "made-up-secret"


def test_unknown_timezone_is_rejected() -> None:
    with pytest.raises(ValidationError):
        make_settings(timezone="Mars/Olympus_Mons")


def test_timezone_property_gives_a_zoneinfo() -> None:
    assert make_settings().tz.key == "Asia/Manila"


def test_figures_base_url_loses_its_trailing_slash() -> None:
    assert make_settings(figures_base_url="https://cdn.example.test/").figures_base_url == (
        "https://cdn.example.test"
    )


def test_log_level_is_case_insensitive() -> None:
    assert make_settings(log_level=" DEBUG ").log_level == "debug"


def test_unknown_log_level_is_rejected() -> None:
    with pytest.raises(ValidationError):
        make_settings(log_level="verbose")


def test_production_flag() -> None:
    assert make_settings(app_env="production").is_production is True


def test_bad_app_env_is_rejected() -> None:
    with pytest.raises(ValidationError):
        make_settings(app_env="staging")
