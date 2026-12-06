"""Application settings, read from environment variables.

When they exist, the settings also read the repo-root ``.env`` (which holds the
Turnstile keys) and then ``api/.env``; a later file wins over an earlier one,
and real environment variables win over both. Both files are gitignored.
Empty values (``NAME=``) count as unset, so a fresh copy of ``.env.example`` is safe.
"""

from __future__ import annotations

from functools import lru_cache
from pathlib import Path
from typing import Annotated, Literal
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

API_DIR = Path(__file__).resolve().parents[2]
REPO_DIR = API_DIR.parent
ENV_FILES: tuple[Path, ...] = (REPO_DIR / ".env", API_DIR / ".env")
# The SvelteKit build (web-app/build). A relative STATIC_DIR is read from api/.
DEFAULT_STATIC_DIR = REPO_DIR / "web-app" / "build"

AppEnv = Literal["development", "test", "production"]
CommaList = Annotated[list[str], NoDecode]

DEFAULT_AUTHORIZED_PARTIES = [
    "https://oplanaral.tech",
    "https://www.oplanaral.tech",
    "http://localhost:5173",
    "http://localhost:8000",
]
DEFAULT_TURNSTILE_HOSTNAMES = ["oplanaral.tech", "www.oplanaral.tech", "localhost"]
LOG_LEVELS = ("critical", "error", "warning", "info", "debug")


class Settings(BaseSettings):
    """Every setting the API, Alembic and the bank loader read.

    Secret values are ``SecretStr`` so they never show up in a repr or a log.
    Comma-separated lists (``CORS_ORIGINS``, ``ADMIN_CLERK_IDS`` and so on) are
    split on commas, with blanks dropped.
    """

    model_config = SettingsConfigDict(
        env_file=ENV_FILES,
        env_file_encoding="utf-8",
        env_ignore_empty=True,
        extra="ignore",
        case_sensitive=False,
    )

    # App
    app_env: AppEnv = "development"
    log_level: str = "info"
    port: int = 8000
    web_concurrency: int = Field(default=2, ge=1)

    # Database
    database_url: SecretStr | None = None
    # Per uvicorn worker. 2 workers x (3 + 2) = 10 of Essential-0's 20
    # connections, leaving room for the release phase, the loader, psql and
    # an old dyno still holding its pool during a restart.
    db_pool_size: int = Field(default=3, ge=1)
    db_max_overflow: int = Field(default=2, ge=0)
    test_database_url: SecretStr | None = None

    # Web
    static_dir: Path | None = DEFAULT_STATIC_DIR
    cors_origins: CommaList = Field(default_factory=lambda: ["http://localhost:5173"])
    # In production, requests for www.<canonical_host> are redirected to it.
    canonical_host: str | None = None

    # Clerk
    clerk_publishable_key: str | None = None
    clerk_secret_key: SecretStr | None = None
    clerk_issuer: str | None = None
    clerk_authorized_parties: CommaList = Field(
        default_factory=lambda: list(DEFAULT_AUTHORIZED_PARTIES)
    )
    clerk_jwt_leeway_seconds: int = Field(default=5, ge=0)
    admin_clerk_ids: CommaList = Field(default_factory=list)

    # Turnstile
    turnstile_site_key: str | None = None
    turnstile_secret_key: SecretStr | None = None
    turnstile_allowed_hostnames: CommaList = Field(
        default_factory=lambda: list(DEFAULT_TURNSTILE_HOSTNAMES)
    )

    # Exams
    figures_base_url: str = "https://figures.oplanaral.tech"
    daily_limit: int = Field(default=1200, ge=0)
    minutes_per_question: float = Field(default=1.0, gt=0)
    timezone: str = "Asia/Manila"
    runs_planned: int = Field(default=100, ge=0)

    # Bank loader (offline)
    bank_dir: Path | None = None
    r2_bucket: str = "oplan-aral-figures"
    wrangler_bin: str | None = None

    @field_validator(
        "cors_origins",
        "clerk_authorized_parties",
        "admin_clerk_ids",
        "turnstile_allowed_hostnames",
        mode="before",
    )
    @classmethod
    def _split_commas(cls, value: object) -> object:
        if isinstance(value, str):
            return [part.strip() for part in value.split(",") if part.strip()]
        return value

    @field_validator("static_dir")
    @classmethod
    def _static_dir_from_api_dir(cls, value: Path | None) -> Path | None:
        """Read a relative ``STATIC_DIR`` from ``api/``, whatever the working directory."""
        if value is None or value.is_absolute():
            return value
        return (API_DIR / value).resolve()

    @field_validator("log_level")
    @classmethod
    def _known_log_level(cls, value: str) -> str:
        """Reject a level ``logging`` does not know, so a typo fails with a clear error."""
        level = value.strip().lower()
        if level not in LOG_LEVELS:
            raise ValueError(f"unknown log level: {value} (use one of {', '.join(LOG_LEVELS)})")
        return level

    @field_validator("figures_base_url")
    @classmethod
    def _strip_trailing_slash(cls, value: str) -> str:
        return value.rstrip("/")

    @field_validator("timezone")
    @classmethod
    def _known_timezone(cls, value: str) -> str:
        try:
            ZoneInfo(value)
        except (ZoneInfoNotFoundError, ValueError) as exc:
            raise ValueError(f"unknown time zone: {value}") from exc
        return value

    @property
    def is_production(self) -> bool:
        return self.app_env == "production"

    @property
    def tz(self) -> ZoneInfo:
        """The exam day's time zone (Manila by default)."""
        return ZoneInfo(self.timezone)


@lru_cache
def get_settings() -> Settings:
    """Return the process-wide settings, read once."""
    return Settings()
