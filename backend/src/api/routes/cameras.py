"""
Cameras - read: any logged-in user (stream credentials hidden unless admin), write: admin
  GET    /cameras            ?room_id=
  POST   /cameras
  GET    /cameras/{id}
  PATCH  /cameras/{id}
  DELETE /cameras/{id}
"""

import re

from fastapi import APIRouter, status
from sqlalchemy import select

from src.api.deps import DB, AdminUser, CurrentUser, get_or_404
from src.db.models import Camera, Role, Room, User
from src.schemas import CameraIn, CameraOut, CameraUpdate

router = APIRouter(prefix="/cameras", tags=["cameras"])

_CREDENTIALS = re.compile(r"(?<=://)[^/@]+@")


def _out(camera: Camera, user: User) -> CameraOut:
    out = CameraOut.model_validate(camera)
    if user.role != Role.ADMIN:
        # rtsp://user:pass@host/... -> rtsp://***@host/...
        out.source = _CREDENTIALS.sub("***@", out.source)
    return out


@router.get("", response_model=list[CameraOut])
def list_cameras(user: CurrentUser, db: DB, room_id: int | None = None):
    q = select(Camera).order_by(Camera.name)
    if room_id is not None:
        q = q.where(Camera.room_id == room_id)
    return [_out(c, user) for c in db.scalars(q)]


@router.post("", response_model=CameraOut, status_code=status.HTTP_201_CREATED)
def create_camera(body: CameraIn, user: AdminUser, db: DB):
    if body.room_id is not None:
        get_or_404(db, Room, body.room_id, "Room")
    camera = Camera(**body.model_dump())
    db.add(camera)
    db.commit()
    return _out(camera, user)


@router.get("/{camera_id}", response_model=CameraOut)
def get_camera(camera_id: int, user: CurrentUser, db: DB):
    return _out(get_or_404(db, Camera, camera_id, "Camera"), user)


@router.patch("/{camera_id}", response_model=CameraOut)
def update_camera(camera_id: int, body: CameraUpdate, user: AdminUser, db: DB):
    camera = get_or_404(db, Camera, camera_id, "Camera")
    data = body.model_dump(exclude_unset=True)
    if data.get("room_id") is not None:
        get_or_404(db, Room, data["room_id"], "Room")
    for field, value in data.items():
        if value is None and field in ("name", "source", "is_active"):
            continue
        setattr(camera, field, value)
    db.commit()
    return _out(camera, user)


@router.delete("/{camera_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_camera(camera_id: int, _: AdminUser, db: DB):
    db.delete(get_or_404(db, Camera, camera_id, "Camera"))
    db.commit()
