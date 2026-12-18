"""Backend configuration, read from environment variables (or a .env file)."""

import secrets
import warnings
from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_REPO_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=(str(_REPO_ROOT / ".env"), ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    # ── Database ────────────────────────────────────────────────────────────
    # Supabase: dashboard → Connect → "Session pooler" connection string, e.g.
    #   postgresql://postgres.<project-ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres
    # Falls back to a local SQLite file for quick development.
    DATABASE_URL: str = "sqlite:///./argus.db"
    DB_CREATE_TABLES: bool = True  # create tables on startup (no migrations yet)

    # ── Auth ────────────────────────────────────────────────────────────────
    JWT_SECRET: str = ""
    JWT_ALGORITHM: str = "HS256"
    JWT_EXPIRE_MINUTES: int = 480
    SIGNUP_ENABLED: bool = False  # create accounts through an admin by default
    # Only allow sign-ups with this university e-mail domain, e.g. "uni-pr.edu" (empty = any)
    ALLOWED_EMAIL_DOMAIN: str = ""

    # First admin account, created on startup if no admin exists yet
    FIRST_ADMIN_EMAIL: str = ""
    FIRST_ADMIN_PASSWORD: str = ""
    FIRST_ADMIN_NAME: str = "Administrator"

    # Shared secret for backend-to-AI camera setup and service requests
    INTERNAL_API_KEY: str = ""

    CORS_ORIGINS: str = "http://localhost:5173"

    @field_validator("DATABASE_URL")
    @classmethod
    def _normalise_db_url(cls, v: str) -> str:
        # Use the psycopg (v3) driver for Postgres URLs copied from Supabase
        for prefix in ("postgres://", "postgresql://"):
            if v.startswith(prefix):
                return "postgresql+psycopg://" + v[len(prefix):]
        return v

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()]

    @property
    def is_postgres(self) -> bool:
        return self.DATABASE_URL.startswith("postgresql")


@lru_cache
def get_settings() -> Settings:
    s = Settings()
    if not s.JWT_SECRET:
        warnings.warn(
            "JWT_SECRET is not set - using a random secret. "
            "All tokens become invalid when the backend restarts.",
            stacklevel=2,
        )
        s.JWT_SECRET = secrets.token_urlsafe(48)
    return s
