"""
ArgusAI Backend
  GET /health    liveness check
  GET /analysis  proxy to ai-engine (used by health checks / external tools)
  /auth/*        sign-up, login, current user, password change
  /users/*       user management (admin)
  /rooms/*, /cameras/*, /students/*, /exams/*, /events/*
  /docs          interactive API docs
"""

import os
from contextlib import asynccontextmanager

import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from src.api.routes import auth, cameras, events, exams, rooms, students, users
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


@app.get("/health")
def health() -> dict:
    return {"status": "ok", "service": "backend"}


@app.get("/analysis")
async def proxy_analysis():
    async with httpx.AsyncClient(timeout=5) as client:
        try:
            r = await client.get(f"{AI_ENGINE_URL}/analysis")
            return JSONResponse(r.json(), status_code=r.status_code)
        except httpx.RequestError:
            return JSONResponse({"ready": False, "person_count": 0, "persons": []})
