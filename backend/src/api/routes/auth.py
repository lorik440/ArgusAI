"""
Authentication
  POST /auth/signup           create a supervisor account (if SIGNUP_ENABLED)
  POST /auth/login            JSON login -> JWT
  POST /auth/login/form       OAuth2 form login (used by the Swagger "Authorize" button)
  GET  /auth/me               current user
  PATCH /auth/me              update own profile
  POST /auth/change-password
"""

from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError

from src.api.deps import DB, CurrentUser
from src.core.config import get_settings
from src.core.security import create_access_token, hash_password, verify_password
from src.db.models import Role, User
from src.schemas import LoginIn, PasswordChange, ProfileUpdate, SignupIn, Token, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])

# Pre-computed hash so failed logins for unknown e-mails take as long as real ones
_DUMMY_HASH = hash_password("timing-equaliser")


def check_email_domain(email: str) -> None:
    domain = get_settings().ALLOWED_EMAIL_DOMAIN.strip().lower().lstrip("@")
    if domain and not email.lower().endswith("@" + domain):
        raise HTTPException(
            422, f"Use your university e-mail (@{domain})"
        )


def create_user(db: DB, *, email: str, full_name: str, password: str,
                role: str = Role.SUPERVISOR, department: str | None = None) -> User:
    email = email.lower()
    if db.scalar(select(User.id).where(func.lower(User.email) == email)):
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this e-mail already exists")
    user = User(email=email, full_name=full_name.strip(), password_hash=hash_password(password),
                role=role, department=department)
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this e-mail already exists")
    db.refresh(user)
    return user


def _authenticate(db: DB, email: str, password: str) -> Token:
    user = db.scalar(select(User).where(func.lower(User.email) == email.lower()))
    if user is None:
        verify_password(password, _DUMMY_HASH)
        ok = False
    else:
        ok = verify_password(password, user.password_hash)
    if not ok:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect e-mail or password")
    if not user.is_active:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "This account is disabled")

    user.last_login_at = datetime.now(timezone.utc)
    db.commit()
    token, expires_in = create_access_token(user.id, user.role)
    return Token(access_token=token, expires_in=expires_in, user=UserOut.model_validate(user))


@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
def signup(body: SignupIn, db: DB):
    if not get_settings().SIGNUP_ENABLED:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Sign-up is disabled; ask an administrator")
    check_email_domain(body.email)
    user = create_user(db, email=body.email, full_name=body.full_name,
                       password=body.password, department=body.department)
    token, expires_in = create_access_token(user.id, user.role)
    return Token(access_token=token, expires_in=expires_in, user=UserOut.model_validate(user))


@router.post("/login", response_model=Token)
def login(body: LoginIn, db: DB):
    return _authenticate(db, body.email, body.password)


@router.post("/login/form", response_model=Token, include_in_schema=False)
def login_form(form: Annotated[OAuth2PasswordRequestForm, Depends()], db: DB):
    return _authenticate(db, form.username, form.password)


@router.get("/me", response_model=UserOut)
def me(user: CurrentUser):
    return user


@router.patch("/me", response_model=UserOut)
def update_me(body: ProfileUpdate, user: CurrentUser, db: DB):
    for field, value in body.model_dump(exclude_unset=True).items():
        setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user


@router.post("/change-password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(body: PasswordChange, user: CurrentUser, db: DB):
    if not verify_password(body.current_password, user.password_hash):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Current password is incorrect")
    user.password_hash = hash_password(body.new_password)
    db.commit()
