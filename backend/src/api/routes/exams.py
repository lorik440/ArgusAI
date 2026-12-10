"""
Exams - admins see and manage all exams; supervisors see the exams they are assigned to
  GET    /exams                    ?status=  ?upcoming=true
  POST   /exams                    admin
  GET    /exams/{id}
  PATCH  /exams/{id}               admin
  DELETE /exams/{id}               admin (also deletes its events)
  PUT    /exams/{id}/supervisors   admin - replace the assigned supervisors
  POST   /exams/{id}/start         admin or assigned supervisor
  POST   /exams/{id}/finish        admin or assigned supervisor
  GET    /exams/{id}/report        event summary
"""

from datetime import datetime, timezone
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import func, select

from src.api.deps import DB, AdminUser, CurrentUser, get_exam_for_user, get_or_404
from src.db.models import Event, Exam, ExamStatus, Role, Room, User, exam_supervisors
from src.schemas import ExamIn, ExamOut, ExamReport, ExamUpdate, SupervisorAssign, _aware

router = APIRouter(prefix="/exams", tags=["exams"])


def _load_supervisors(db: DB, user_ids: list[int]) -> list[User]:
    ids = set(user_ids)
    if not ids:
        return []
    users = db.scalars(select(User).where(User.id.in_(ids), User.is_active)).all()
    missing = ids - {u.id for u in users}
    if missing:
        raise HTTPException(422, f"Unknown or inactive user ids: {sorted(missing)}")
    return list(users)


@router.get("", response_model=list[ExamOut])
def list_exams(
    user: CurrentUser,
    db: DB,
    status_: Annotated[str | None, Query(alias="status")] = None,
    upcoming: bool = False,
):
    q = select(Exam).order_by(Exam.start_time.desc())
    if user.role != Role.ADMIN:
        q = q.join(exam_supervisors).where(exam_supervisors.c.user_id == user.id)
    if status_:
        q = q.where(Exam.status == status_)
    if upcoming:
        q = q.where(Exam.end_time >= datetime.now(timezone.utc),
                    Exam.status.in_([ExamStatus.SCHEDULED, ExamStatus.LIVE]))
        q = q.order_by(None).order_by(Exam.start_time)
    return db.scalars(q).unique().all()


@router.post("", response_model=ExamOut, status_code=status.HTTP_201_CREATED)
def create_exam(body: ExamIn, admin: AdminUser, db: DB):
    if body.room_id is not None:
        get_or_404(db, Room, body.room_id, "Room")
    exam = Exam(**body.model_dump(exclude={"supervisor_ids"}), created_by_id=admin.id)
    exam.supervisors = _load_supervisors(db, body.supervisor_ids)
    db.add(exam)
    db.commit()
    return exam


@router.get("/{exam_id}", response_model=ExamOut)
def get_exam(exam_id: int, user: CurrentUser, db: DB):
    return get_exam_for_user(db, exam_id, user)


@router.patch("/{exam_id}", response_model=ExamOut)
def update_exam(exam_id: int, body: ExamUpdate, _: AdminUser, db: DB):
    exam = get_or_404(db, Exam, exam_id, "Exam")
    data = body.model_dump(exclude_unset=True)
    if data.get("room_id") is not None:
        get_or_404(db, Room, data["room_id"], "Room")
    if "status" in data and exam.status in (ExamStatus.LIVE, ExamStatus.FINISHED):
        raise HTTPException(status.HTTP_409_CONFLICT, f"Cannot change status of a {exam.status} exam")
    for field, value in data.items():
        if value is None and field in ("title", "start_time", "end_time", "status"):
            continue
        setattr(exam, field, value)
    if _aware(exam.end_time) <= _aware(exam.start_time):
        db.rollback()
        raise HTTPException(422, "end_time must be after start_time")
    db.commit()
    return exam


@router.delete("/{exam_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_exam(exam_id: int, _: AdminUser, db: DB):
    db.delete(get_or_404(db, Exam, exam_id, "Exam"))
    db.commit()


@router.put("/{exam_id}/supervisors", response_model=ExamOut)
def assign_supervisors(exam_id: int, body: SupervisorAssign, _: AdminUser, db: DB):
    exam = get_or_404(db, Exam, exam_id, "Exam")
    exam.supervisors = _load_supervisors(db, body.user_ids)
    db.commit()
    return exam


@router.post("/{exam_id}/start", response_model=ExamOut)
def start_exam(exam_id: int, user: CurrentUser, db: DB):
    exam = get_exam_for_user(db, exam_id, user)
    if exam.status != ExamStatus.SCHEDULED:
        raise HTTPException(status.HTTP_409_CONFLICT, f"Exam is {exam.status}, not scheduled")
    exam.status = ExamStatus.LIVE
    exam.started_at = datetime.now(timezone.utc)
    db.commit()
    return exam


@router.post("/{exam_id}/finish", response_model=ExamOut)
def finish_exam(exam_id: int, user: CurrentUser, db: DB):
    exam = get_exam_for_user(db, exam_id, user)
    if exam.status != ExamStatus.LIVE:
        raise HTTPException(status.HTTP_409_CONFLICT, f"Exam is {exam.status}, not live")
    exam.status = ExamStatus.FINISHED
    exam.finished_at = datetime.now(timezone.utc)
    db.commit()
    return exam


@router.get("/{exam_id}/report", response_model=ExamReport)
def exam_report(exam_id: int, user: CurrentUser, db: DB):
    exam = get_exam_for_user(db, exam_id, user)

    def counts(column) -> dict[str, int]:
        rows = db.execute(
            select(column, func.count()).where(Event.exam_id == exam.id).group_by(column)
        ).all()
        return {k: n for k, n in rows}

    by_status = counts(Event.status)
    return ExamReport(
        exam=ExamOut.model_validate(exam),
        total_events=sum(by_status.values()),
        by_status=by_status,
        by_type=counts(Event.event_type),
    )
