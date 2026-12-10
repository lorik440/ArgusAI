"""
Events (suspicious-behaviour alerts)
  POST /events               AI engine only (X-Internal-Key header)
  GET  /events               ?exam_id= ?status= ?event_type= ?camera_id=
  GET  /events/{id}
  POST /events/{id}/review   mark confirmed / dismissed / back to pending

Admins see every event; supervisors see events of exams they are assigned to.
"""

from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select

from src.api.deps import DB, CurrentUser, can_access_exam, get_or_404, require_internal_key
from src.db.models import Camera, Event, EventStatus, Exam, ExamStatus, Role, Student, exam_supervisors
from src.schemas import EventIngest, EventOut, ReviewIn

router = APIRouter(prefix="/events", tags=["events"])


@router.post(
    "",
    response_model=EventOut,
    status_code=status.HTTP_201_CREATED,
    dependencies=[Depends(require_internal_key)],
)
def ingest_event(body: EventIngest, db: DB):
    camera = get_or_404(db, Camera, body.camera_id, "Camera") if body.camera_id else None
    if body.student_id:
        get_or_404(db, Student, body.student_id, "Student")

    exam_id = body.exam_id
    if exam_id:
        get_or_404(db, Exam, exam_id, "Exam")
    elif camera and camera.room_id:
        # No exam given: attach to the exam currently live in the camera's room
        exam_id = db.scalar(
            select(Exam.id)
            .where(Exam.room_id == camera.room_id, Exam.status == ExamStatus.LIVE)
            .order_by(Exam.started_at.desc())
            .limit(1)
        )

    event = Event(
        **body.model_dump(exclude={"exam_id", "occurred_at"}),
        exam_id=exam_id,
        occurred_at=body.occurred_at or datetime.now(timezone.utc),
    )
    db.add(event)
    db.commit()
    return event


@router.get("", response_model=list[EventOut])
def list_events(
    user: CurrentUser,
    db: DB,
    exam_id: int | None = None,
    status_: Annotated[str | None, Query(alias="status")] = None,
    event_type: str | None = None,
    camera_id: int | None = None,
    limit: int = Query(200, ge=1, le=1000),
    offset: int = Query(0, ge=0),
):
    q = select(Event).order_by(Event.occurred_at.desc())
    if user.role != Role.ADMIN:
        q = q.join(exam_supervisors, exam_supervisors.c.exam_id == Event.exam_id).where(
            exam_supervisors.c.user_id == user.id
        )
    if exam_id is not None:
        q = q.where(Event.exam_id == exam_id)
    if status_:
        q = q.where(Event.status == status_)
    if event_type:
        q = q.where(Event.event_type == event_type)
    if camera_id is not None:
        q = q.where(Event.camera_id == camera_id)
    return db.scalars(q.limit(limit).offset(offset)).all()


def _get_event(db: DB, event_id: int, user) -> Event:
    event = db.get(Event, event_id)
    allowed = event is not None and (
        user.role == Role.ADMIN
        or (event.exam_id is not None and can_access_exam(user, db.get(Exam, event.exam_id)))
    )
    if not allowed:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Event not found")
    return event


@router.get("/{event_id}", response_model=EventOut)
def get_event(event_id: int, user: CurrentUser, db: DB):
    return _get_event(db, event_id, user)


@router.post("/{event_id}/review", response_model=EventOut)
def review_event(event_id: int, body: ReviewIn, user: CurrentUser, db: DB):
    event = _get_event(db, event_id, user)
    event.status = body.status
    event.review_note = body.note
    if body.status == EventStatus.PENDING:
        event.reviewed_by_id = None
        event.reviewed_at = None
    else:
        event.reviewed_by_id = user.id
        event.reviewed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(event)
    return event
