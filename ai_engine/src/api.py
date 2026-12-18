"""
ArgusAI – AI Engine
  GET /health      liveness
  GET /stream      MJPEG stream  — consumed directly by <img> in the browser
  GET /analysis    latest JSON   — fallback REST endpoint
  WS  /ws/analysis WebSocket     — pushes analysis JSON whenever it updates
"""

import asyncio
import hashlib
import json
import os
import secrets
import threading
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, Header, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, Field

from src.proccesing.video_processor import VideoProcessor

# The backend must authorize a source before the AI engine opens a camera.
processor = VideoProcessor(source=None)
_sessions: dict[str, float] = {}
_sessions_lock = threading.Lock()
_SESSION_COOKIE = "argus_stream_session"


def _token_digest(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _check_internal_key(value: str | None) -> None:
    expected = os.environ.get("INTERNAL_API_KEY", "")
    if not expected or not value or not secrets.compare_digest(value, expected):
        raise HTTPException(status_code=401, detail="Invalid internal API key")


def _check_stream_session(token: str | None) -> None:
    if not token:
        raise HTTPException(status_code=401, detail="Camera session required")
    digest = _token_digest(token)
    now = time.monotonic()
    with _sessions_lock:
        expires_at = _sessions.get(digest)
        if expires_at is None or expires_at <= now:
            _sessions.pop(digest, None)
            raise HTTPException(status_code=401, detail="Camera session expired")


def _register_stream_session(token: str, ttl_seconds: int) -> None:
    now = time.monotonic()
    with _sessions_lock:
        for digest, expires_at in list(_sessions.items()):
            if expires_at <= now:
                del _sessions[digest]
        _sessions[_token_digest(token)] = now + ttl_seconds


class CameraSourceIn(BaseModel):
    source: str = Field(min_length=1, max_length=1000)


@asynccontextmanager
async def lifespan(app: FastAPI):
    processor.start()
    yield
    processor.stop()


app = FastAPI(title="ArgusAI AI Engine", lifespan=lifespan)

# ---------------------------------------------------------------------------
# MJPEG stream — browser <img src> consumes this directly.
# The browser drops frames automatically if it falls behind; no backpressure.
# ---------------------------------------------------------------------------
@app.get("/stream")
async def mjpeg_stream(request: Request):
    _check_stream_session(request.cookies.get(_SESSION_COOKIE))

    async def generate():
        last_jpeg = None
        while True:
            try:
                _check_stream_session(request.cookies.get(_SESSION_COOKIE))
            except HTTPException:
                return
            jpeg = processor.latest_frame()
            if jpeg is None or jpeg is last_jpeg:
                await asyncio.sleep(0.05)
                continue
            yield (
                b"--frame\r\n"
                b"Content-Type: image/jpeg\r\n\r\n"
                + jpeg +
                b"\r\n"
            )
            last_jpeg = jpeg

    return StreamingResponse(
        generate(),
        media_type="multipart/x-mixed-replace; boundary=frame",
        headers={
            "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
            "Pragma": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


# ---------------------------------------------------------------------------
# Analysis — REST fallback
# ---------------------------------------------------------------------------
@app.get("/health")
def health():
    return {"status": "ok", "service": "ai-engine"}


@app.get("/analysis")
def get_analysis(request: Request):
    _check_stream_session(request.cookies.get(_SESSION_COOKIE))
    data = processor.latest_analysis()
    return JSONResponse({**data, "ready": bool(data), "camera": processor.status()})


@app.get("/camera/status")
def camera_status(
    x_internal_key: str | None = Header(default=None, alias="X-Internal-Key"),
):
    _check_internal_key(x_internal_key)
    return processor.status()


@app.post("/camera/source")
def set_camera_source(
    body: CameraSourceIn,
    x_internal_key: str | None = Header(default=None, alias="X-Internal-Key"),
    x_stream_session: str | None = Header(default=None, alias="X-Stream-Session"),
    x_stream_session_ttl: int = Header(default=0, alias="X-Stream-Session-TTL"),
):
    _check_internal_key(x_internal_key)
    if not x_stream_session or not 1 <= x_stream_session_ttl <= 86_400:
        raise HTTPException(status_code=422, detail="Invalid stream session")

    source = body.source.strip()
    scheme, separator, remainder = source.partition("://")
    if separator:
        source = f"{scheme.lower()}://{remainder}"
    if source.isdigit():
        processor.set_source(int(source))
    elif source.startswith(("rtsp://", "rtsps://", "http://", "https://")):
        processor.set_source(source)
    else:
        raise HTTPException(
            status_code=422,
            detail="Use a webcam index or an RTSP/HTTP camera stream URL.",
        )
    _register_stream_session(x_stream_session, x_stream_session_ttl)
    return {"accepted": True, "camera": processor.status()}


@app.delete("/camera/session", status_code=204)
def revoke_camera_session(
    x_internal_key: str | None = Header(default=None, alias="X-Internal-Key"),
    x_stream_session: str | None = Header(default=None, alias="X-Stream-Session"),
):
    _check_internal_key(x_internal_key)
    if x_stream_session:
        with _sessions_lock:
            _sessions.pop(_token_digest(x_stream_session), None)


# ---------------------------------------------------------------------------
# WebSocket — analysis JSON only, no video bytes.
# Small messages; no backpressure risk.
# ---------------------------------------------------------------------------
@app.websocket("/ws/analysis")
async def ws_analysis(websocket: WebSocket):
    await websocket.accept()
    try:
        _check_stream_session(websocket.cookies.get(_SESSION_COOKIE))
    except HTTPException:
        await websocket.close(code=4401)
        return

    try:
        while True:
            try:
                _check_stream_session(websocket.cookies.get(_SESSION_COOKIE))
            except HTTPException:
                await websocket.close(code=4401)
                return
            data = processor.latest_analysis()

            payload = {**data, "ready": bool(data), "camera": processor.status()}

            await websocket.send_text(json.dumps(payload))
            await asyncio.sleep(0.2)  # Keep dashboard status responsive at 5 Hz max.

    except (WebSocketDisconnect, RuntimeError):
        pass
