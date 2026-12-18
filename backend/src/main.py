"""
ArgusAI Backend
  GET /health    liveness check
  GET /analysis  authenticated proxy to ai-engine
  /auth/*        sign-up, login, current user, password change
  /users/*       user management (admin)
  /rooms/*, /cameras/*, /students/*, /exams/*, /events/*
  /docs          interactive API docs
"""

import os
import secrets
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from src.api.routes import auth, cameras, events, exams, rooms, students, users
from src.api.deps import CurrentUser
from src.core.config import get_settings
from src.db.init_db import init_db


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="ArgusAI Backend", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=get_settings().cors_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["Authorization", "Content-Type", "X-Internal-Key"],
)

for r in (auth, users, rooms, cameras, students, exams, events):
    app.include_router(r.router)

AI_ENGINE_URL = os.environ.get("AI_ENGINE_URL", "http://ai-engine:8001")
_SESSION_COOKIE = "argus_stream_session"


class CameraSourceIn(BaseModel):
    source: str = Field(min_length=1, max_length=1000)


@app.get("/camera/status")
async def camera_status(_: CurrentUser):
    """Expose AI-engine camera status to an authenticated supervisor."""
    internal_key = get_settings().INTERNAL_API_KEY
    if not internal_key:
        raise HTTPException(status_code=503, detail="Camera service authentication is not configured")
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            response = await client.get(
                f"{AI_ENGINE_URL}/camera/status",
                headers={"X-Internal-Key": internal_key},
            )
            response.raise_for_status()
            return response.json()
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="AI engine is unavailable") from exc


@app.post("/camera/source")
async def set_camera_source(
    body: CameraSourceIn,
    request: Request,
    browser_response: Response,
    _: CurrentUser,
):
    """Authorize a camera session before giving the browser direct feed access."""
    settings = get_settings()
    if not settings.INTERNAL_API_KEY:
        raise HTTPException(status_code=503, detail="Camera service authentication is not configured")

    ttl_seconds = max(1, min(settings.JWT_EXPIRE_MINUTES * 60 - 60, 86_400))
    stream_token = secrets.token_urlsafe(32)
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            engine_response = await client.post(
                f"{AI_ENGINE_URL}/camera/source",
                json=body.model_dump(),
                headers={
                    "X-Internal-Key": settings.INTERNAL_API_KEY,
                    "X-Stream-Session": stream_token,
                    "X-Stream-Session-TTL": str(ttl_seconds),
                },
            )
            if engine_response.is_error:
                detail = engine_response.json().get("detail", "AI engine rejected the camera source")
                raise HTTPException(status_code=engine_response.status_code, detail=detail)
            result = engine_response.json()
            previous_token = request.cookies.get(_SESSION_COOKIE)
            if previous_token:
                try:
                    await client.delete(
                        f"{AI_ENGINE_URL}/camera/session",
                        headers={
                            "X-Internal-Key": settings.INTERNAL_API_KEY,
                            "X-Stream-Session": previous_token,
                        },
                    )
                except httpx.HTTPError:
                    pass
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Could not reach the AI engine") from exc

    browser_response.set_cookie(
        key=_SESSION_COOKIE,
        value=stream_token,
        max_age=ttl_seconds,
        httponly=True,
        secure=(
            request.url.scheme == "https"
            or request.url.hostname not in {"localhost", "127.0.0.1", "::1"}
        ),
        samesite="strict",
        path="/",
    )
    return result


@app.delete("/camera/session", status_code=204)
async def end_camera_session(
    request: Request,
    browser_response: Response,
    _: CurrentUser,
):
    """Revoke the browser's direct feed access when the supervisor logs out."""
    stream_token = request.cookies.get(_SESSION_COOKIE)
    settings = get_settings()
    if stream_token and settings.INTERNAL_API_KEY:
        try:
            async with httpx.AsyncClient(timeout=3) as client:
                await client.delete(
                    f"{AI_ENGINE_URL}/camera/session",
                    headers={
                        "X-Internal-Key": settings.INTERNAL_API_KEY,
                        "X-Stream-Session": stream_token,
                    },
                )
        except httpx.HTTPError:
            pass
    browser_response.delete_cookie(_SESSION_COOKIE, path="/", samesite="strict")


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "backend"}


@app.get("/analysis")
async def proxy_analysis(request: Request, _: CurrentUser):
    stream_token = request.cookies.get(_SESSION_COOKIE)
    if not stream_token:
        raise HTTPException(status_code=401, detail="Camera session required")
    async with httpx.AsyncClient(timeout=5) as client:
        try:
            r = await client.get(
                f"{AI_ENGINE_URL}/analysis",
                cookies={_SESSION_COOKIE: stream_token},
            )
            return JSONResponse(r.json(), status_code=r.status_code)
        except httpx.RequestError:
            return JSONResponse({"ready": False, "person_count": 0, "persons": []})
