"""Shared FastAPI dependencies: DB session, current user, role checks."""

import secrets
from typing import Annotated

from fastapi import Depends, Header, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from src.core.config import get_settings
from src.core.security import decode_access_token
from src.db.models import Exam, Role, User
from src.db.session import get_db

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login/form", auto_error=False)

DB = Annotated[Session, Depends(get_db)]


def get_current_user(db: DB, token: Annotated[str | None, Depends(oauth2_scheme)]) -> User:
    unauthorized = HTTPException(
        status.HTTP_401_UNAUTHORIZED, "Not authenticated", headers={"WWW-Authenticate": "Bearer"}
    )
    payload = decode_access_token(token) if token else None
    if not payload:
        raise unauthorized
    try:
        user = db.get(User, int(payload["sub"]))
    except (KeyError, ValueError):
        raise unauthorized
    if user is None or not user.is_active:
        raise unauthorized
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_admin(user: CurrentUser) -> User:
    if user.role != Role.ADMIN:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Admin role required")
    return user


AdminUser = Annotated[User, Depends(require_admin)]


def require_internal_key(x_internal_key: Annotated[str | None, Header()] = None) -> None:
    """Service-to-service auth for the AI engine."""
    expected = get_settings().INTERNAL_API_KEY
    if not expected or not x_internal_key or not secrets.compare_digest(x_internal_key, expected):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Invalid internal API key")


def can_access_exam(user: User, exam: Exam) -> bool:
    return user.role == Role.ADMIN or any(s.id == user.id for s in exam.supervisors)


def get_exam_for_user(db: Session, exam_id: int, user: User) -> Exam:
    exam = db.get(Exam, exam_id)
    if exam is None or not can_access_exam(user, exam):
        # Same response for "missing" and "not yours" so IDs are not leaked
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Exam not found")
    return exam


def get_or_404(db: Session, model, obj_id: int, name: str):
    obj = db.get(model, obj_id)
    if obj is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, f"{name} not found")
    return obj
