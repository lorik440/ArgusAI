"""Create tables and the first admin account."""

import logging

from sqlalchemy import select, text

from src.core.config import get_settings
from src.core.security import hash_password
from src.db import models
from src.db.session import Base, SessionLocal, engine

log = logging.getLogger("argus.db")


def create_tables() -> None:
    Base.metadata.create_all(engine)
    if get_settings().is_postgres:
        _enable_rls()


def _enable_rls() -> None:
    """
    Supabase exposes the `public` schema through its REST API (PostgREST).
    Enabling Row Level Security with no policies blocks the anon/authenticated
    API keys from reading these tables; the backend connects as the database
    owner, which bypasses RLS, so it is unaffected.
    """
    with engine.begin() as conn:
        for table in Base.metadata.sorted_tables:
            conn.execute(text(f'ALTER TABLE "{table.name}" ENABLE ROW LEVEL SECURITY'))


def ensure_first_admin() -> None:
    s = get_settings()
    if not (s.FIRST_ADMIN_EMAIL and s.FIRST_ADMIN_PASSWORD):
        return
    with SessionLocal() as db:
        has_admin = db.scalar(
            select(models.User.id).where(models.User.role == models.Role.ADMIN).limit(1)
        )
        if has_admin:
            return
        db.add(
            models.User(
                email=s.FIRST_ADMIN_EMAIL.lower(),
                full_name=s.FIRST_ADMIN_NAME,
                password_hash=hash_password(s.FIRST_ADMIN_PASSWORD),
                role=models.Role.ADMIN,
            )
        )
        db.commit()
        log.info("Created first admin account %s", s.FIRST_ADMIN_EMAIL)


def init_db() -> None:
    if get_settings().DB_CREATE_TABLES:
        create_tables()
    ensure_first_admin()
