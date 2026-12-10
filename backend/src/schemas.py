"""Pydantic request / response models."""

from datetime import datetime, timezone
from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator, model_validator

RoleLiteral = Literal["admin", "supervisor"]


def _aware(v: datetime | None) -> datetime | None:
    # SQLite drops tz info; treat naive datetimes as UTC
    if v is not None and v.tzinfo is None:
        return v.replace(tzinfo=timezone.utc)
    return v


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: str
    full_name: str
    role: RoleLiteral
    department: str | None = None
    is_active: bool
    created_at: datetime
    last_login_at: datetime | None = None

    @field_validator("created_at", "last_login_at")
    @classmethod
    def _tz(cls, v):
        return _aware(v)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    user: UserOut


class SignupIn(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=1, max_length=200)
    password: str = Field(min_length=8, max_length=128)
    department: str | None = Field(default=None, max_length=200)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class PasswordChange(BaseModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=1, max_length=200)
    department: str | None = Field(default=None, max_length=200)


class UserCreate(SignupIn):
    role: RoleLiteral = "supervisor"


class UserUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=1, max_length=200)
    role: RoleLiteral | None = None
    department: str | None = None
    is_active: bool | None = None
    password: str | None = Field(default=None, min_length=8, max_length=128)


# ── Shared ────────────────────────────────────────────────────────────────────
class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class UserBrief(ORM):
    id: int
    full_name: str
    email: str


# ── Rooms ─────────────────────────────────────────────────────────────────────
class RoomIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    building: str | None = Field(default=None, max_length=200)
    capacity: int | None = Field(default=None, ge=1)


class RoomUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    building: str | None = Field(default=None, max_length=200)
    capacity: int | None = Field(default=None, ge=1)


class RoomOut(ORM):
    id: int
    name: str
    building: str | None
    capacity: int | None


# ── Cameras ───────────────────────────────────────────────────────────────────
class CameraIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    room_id: int | None = None
    source: str = Field(min_length=1, max_length=500, description="RTSP URL or webcam index, e.g. 0")
    is_active: bool = True


class CameraUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    room_id: int | None = None
    source: str | None = Field(default=None, min_length=1, max_length=500)
    is_active: bool | None = None


class CameraOut(ORM):
    id: int
    name: str
    room_id: int | None
    source: str
    is_active: bool


# ── Students ──────────────────────────────────────────────────────────────────
class StudentIn(BaseModel):
    student_number: str = Field(min_length=1, max_length=50)
    full_name: str = Field(min_length=1, max_length=200)
    email: EmailStr | None = None
    program: str | None = Field(default=None, max_length=200)


class StudentUpdate(BaseModel):
    student_number: str | None = Field(default=None, min_length=1, max_length=50)
    full_name: str | None = Field(default=None, min_length=1, max_length=200)
    email: EmailStr | None = None
    program: str | None = Field(default=None, max_length=200)


class StudentOut(ORM):
    id: int
    student_number: str
    full_name: str
    email: str | None
    program: str | None


class BulkResult(BaseModel):
    created: int
    skipped_existing: list[str]


# ── Exams ─────────────────────────────────────────────────────────────────────
class ExamIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    course_code: str | None = Field(default=None, max_length=50)
    room_id: int | None = None
    start_time: datetime
    end_time: datetime
    notes: str | None = None
    supervisor_ids: list[int] = []

    @model_validator(mode="after")
    def _check_times(self):
        if _aware(self.end_time) <= _aware(self.start_time):
            raise ValueError("end_time must be after start_time")
        return self


class ExamUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    course_code: str | None = Field(default=None, max_length=50)
    room_id: int | None = None
    start_time: datetime | None = None
    end_time: datetime | None = None
    notes: str | None = None
    status: Literal["scheduled", "cancelled"] | None = None


class ExamOut(ORM):
    id: int
    title: str
    course_code: str | None
    room: RoomOut | None
    start_time: datetime
    end_time: datetime
    status: str
    notes: str | None
    started_at: datetime | None
    finished_at: datetime | None
    supervisors: list[UserBrief]

    @field_validator("start_time", "end_time", "started_at", "finished_at")
    @classmethod
    def _tz(cls, v):
        return _aware(v)


class SupervisorAssign(BaseModel):
    user_ids: list[int]


class ExamReport(BaseModel):
    exam: ExamOut
    total_events: int
    by_status: dict[str, int]
    by_type: dict[str, int]


# ── Events ────────────────────────────────────────────────────────────────────
class EventIngest(BaseModel):
    """Alert sent by the AI engine (authenticated with X-Internal-Key)."""
    exam_id: int | None = None
    camera_id: int | None = None
    student_id: int | None = None
    event_type: str = Field(min_length=1, max_length=50)
    score: float = Field(default=0.0, ge=0, le=1)
    description: str = Field(default="", max_length=2000)
    details: dict[str, Any] = {}
    snapshot_url: str | None = Field(default=None, max_length=500)
    occurred_at: datetime | None = None


class ReviewIn(BaseModel):
    status: Literal["confirmed", "dismissed", "pending"]
    note: str | None = Field(default=None, max_length=2000)


class EventOut(ORM):
    id: int
    exam_id: int | None
    camera_id: int | None
    student: StudentOut | None
    event_type: str
    score: float
    description: str
    details: dict[str, Any]
    snapshot_url: str | None
    status: str
    reviewed_by: UserBrief | None
    review_note: str | None
    reviewed_at: datetime | None
    occurred_at: datetime

    @field_validator("occurred_at", "reviewed_at")
    @classmethod
    def _tz(cls, v):
        return _aware(v)
