"""
Students - read: any logged-in user, write: admin
  GET    /students          ?q= (search name / number / e-mail)
  POST   /students
  POST   /students/bulk     import a list; existing student numbers are skipped
  GET    /students/{id}
  PATCH  /students/{id}
  DELETE /students/{id}
"""

from fastapi import APIRouter, HTTPException, Query, status
from sqlalchemy import or_, select
from sqlalchemy.exc import IntegrityError

from src.api.deps import DB, AdminUser, CurrentUser, get_or_404
from src.db.models import Student
from src.schemas import BulkResult, StudentIn, StudentOut, StudentUpdate

router = APIRouter(prefix="/students", tags=["students"])


def _commit(db: DB) -> None:
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "A student with this number already exists")


@router.get("", response_model=list[StudentOut])
def list_students(
    _: CurrentUser,
    db: DB,
    q: str | None = None,
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
):
    query = select(Student).order_by(Student.full_name)
    if q:
        like = f"%{q.strip()}%"
        query = query.where(or_(
            Student.full_name.ilike(like),
            Student.student_number.ilike(like),
            Student.email.ilike(like),
        ))
    return db.scalars(query.limit(limit).offset(offset)).all()


@router.post("", response_model=StudentOut, status_code=status.HTTP_201_CREATED)
def create_student(body: StudentIn, _: AdminUser, db: DB):
    student = Student(**body.model_dump())
    db.add(student)
    _commit(db)
    return student


@router.post("/bulk", response_model=BulkResult)
def bulk_import(body: list[StudentIn], _: AdminUser, db: DB):
    numbers = [s.student_number for s in body]
    existing = set(db.scalars(select(Student.student_number).where(Student.student_number.in_(numbers))))
    created, skipped, seen = 0, [], set()
    for s in body:
        if s.student_number in existing or s.student_number in seen:
            skipped.append(s.student_number)
            continue
        seen.add(s.student_number)
        db.add(Student(**s.model_dump()))
        created += 1
    _commit(db)
    return BulkResult(created=created, skipped_existing=skipped)


@router.get("/{student_id}", response_model=StudentOut)
def get_student(student_id: int, _: CurrentUser, db: DB):
    return get_or_404(db, Student, student_id, "Student")


@router.patch("/{student_id}", response_model=StudentOut)
def update_student(student_id: int, body: StudentUpdate, _: AdminUser, db: DB):
    student = get_or_404(db, Student, student_id, "Student")
    for field, value in body.model_dump(exclude_unset=True).items():
        if value is None and field in ("student_number", "full_name"):
            continue
        setattr(student, field, value)
    _commit(db)
    return student


@router.delete("/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_student(student_id: int, _: AdminUser, db: DB):
    db.delete(get_or_404(db, Student, student_id, "Student"))
    db.commit()
