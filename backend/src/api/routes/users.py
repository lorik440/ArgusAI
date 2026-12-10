"""
User management (admin only)
  GET    /users
  POST   /users
  GET    /users/{id}
  PATCH  /users/{id}
  DELETE /users/{id}     deactivates the account (keeps history)
"""

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select

from src.api.deps import DB, AdminUser
from src.api.routes.auth import create_user
from src.core.security import hash_password
from src.db.models import Role, User
from src.schemas import UserCreate, UserOut, UserUpdate

router = APIRouter(prefix="/users", tags=["users"])


def _get(db: DB, user_id: int) -> User:
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found")
    return user


def _ensure_other_admin_left(db: DB, user: User) -> None:
    others = db.scalar(
        select(User.id).where(User.role == Role.ADMIN, User.is_active, User.id != user.id).limit(1)
    )
    if not others:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Cannot remove the last active admin")


@router.get("", response_model=list[UserOut])
def list_users(_: AdminUser, db: DB, role: str | None = None, active: bool | None = None):
    q = select(User).order_by(User.full_name)
    if role:
        q = q.where(User.role == role)
    if active is not None:
        q = q.where(User.is_active == active)
    return db.scalars(q).all()


@router.post("", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def add_user(body: UserCreate, _: AdminUser, db: DB):
    return create_user(db, email=body.email, full_name=body.full_name, password=body.password,
                       role=body.role, department=body.department)


@router.get("/{user_id}", response_model=UserOut)
def get_user(user_id: int, _: AdminUser, db: DB):
    return _get(db, user_id)


@router.patch("/{user_id}", response_model=UserOut)
def update_user(user_id: int, body: UserUpdate, _: AdminUser, db: DB):
    user = _get(db, user_id)
    data = body.model_dump(exclude_unset=True)

    demoting = data.get("role", user.role) != Role.ADMIN or data.get("is_active") is False
    if user.role == Role.ADMIN and demoting:
        _ensure_other_admin_left(db, user)

    if "password" in data:
        password = data.pop("password")
        if password:
            user.password_hash = hash_password(password)
    for field, value in data.items():
        if value is not None or field == "department":
            setattr(user, field, value)
    db.commit()
    db.refresh(user)
    return user


@router.delete("/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def deactivate_user(user_id: int, _: AdminUser, db: DB):
    user = _get(db, user_id)
    if user.role == Role.ADMIN:
        _ensure_other_admin_left(db, user)
    user.is_active = False
    db.commit()
