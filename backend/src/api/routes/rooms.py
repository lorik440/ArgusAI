"""
Rooms (exam halls) - read: any logged-in user, write: admin
  GET    /rooms
  POST   /rooms
  GET    /rooms/{id}
  PATCH  /rooms/{id}
  DELETE /rooms/{id}
"""

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from src.api.deps import DB, AdminUser, CurrentUser, get_or_404
from src.db.models import Room
from src.schemas import RoomIn, RoomOut, RoomUpdate

router = APIRouter(prefix="/rooms", tags=["rooms"])


def _commit(db: DB) -> None:
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "A room with this name already exists")


@router.get("", response_model=list[RoomOut])
def list_rooms(_: CurrentUser, db: DB):
    return db.scalars(select(Room).order_by(Room.name)).all()


@router.post("", response_model=RoomOut, status_code=status.HTTP_201_CREATED)
def create_room(body: RoomIn, _: AdminUser, db: DB):
    room = Room(**body.model_dump())
    db.add(room)
    _commit(db)
    return room


@router.get("/{room_id}", response_model=RoomOut)
def get_room(room_id: int, _: CurrentUser, db: DB):
    return get_or_404(db, Room, room_id, "Room")


@router.patch("/{room_id}", response_model=RoomOut)
def update_room(room_id: int, body: RoomUpdate, _: AdminUser, db: DB):
    room = get_or_404(db, Room, room_id, "Room")
    for field, value in body.model_dump(exclude_unset=True).items():
        if field == "name" and value is None:
            continue
        setattr(room, field, value)
    _commit(db)
    return room


@router.delete("/{room_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_room(room_id: int, _: AdminUser, db: DB):
    """Cameras and exams in the room are kept, with no room set."""
    db.delete(get_or_404(db, Room, room_id, "Room"))
    db.commit()
