"""
ArgusAI – AI Engine
  GET /health      liveness
  GET /stream      MJPEG stream  — consumed directly by <img> in the browser
  GET /analysis    latest JSON   — fallback REST endpoint
  WS  /ws/analysis WebSocket     — pushes analysis JSON whenever it updates
"""

import asyncio
import json
import os
import time
from contextlib import asynccontextmanager

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse

from src.proccesing.video_processor import VideoProcessor

CAMERA_SOURCE: str | int = os.environ.get(
    "CAMERA_SOURCE",
    "0",
)
if isinstance(CAMERA_SOURCE, str) and CAMERA_SOURCE.isdigit():
    CAMERA_SOURCE = int(CAMERA_SOURCE)

processor = VideoProcessor(source=CAMERA_SOURCE)


@asynccontextmanager
async def lifespan(app: FastAPI):
    processor.start()
    yield
    processor.stop()


app = FastAPI(title="ArgusAI AI Engine", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# MJPEG stream — browser <img src> consumes this directly.
# The browser drops frames automatically if it falls behind; no backpressure.
# ---------------------------------------------------------------------------
@app.get("/stream")
def mjpeg_stream():
    def generate():
        while True:
            jpeg = processor.latest_frame()
            if jpeg is None:
                time.sleep(0.05)
                continue
            yield (
                b"--frame\r\n"
                b"Content-Type: image/jpeg\r\n\r\n"
                + jpeg +
                b"\r\n"
            )
            time.sleep(1 / 25)  # 25 fps ceiling

    return StreamingResponse(
        generate(),
        media_type="multipart/x-mixed-replace; boundary=frame",
        headers={"Cache-Control": "no-cache"},
    )


# ---------------------------------------------------------------------------
# Analysis — REST fallback
# ---------------------------------------------------------------------------
@app.get("/health")
def health():
    return {"status": "ok", "service": "ai-engine", "inference_available": True}


@app.get("/analysis")
def get_analysis():
    data = processor.latest_analysis()
    if not data:
        return JSONResponse({"ready": False, "person_count": 0, "persons": []})
    return JSONResponse({**data, "ready": True})


# ---------------------------------------------------------------------------
# WebSocket — analysis JSON only, no video bytes.
# Small messages; no backpressure risk.
# ---------------------------------------------------------------------------
@app.websocket("/ws/analysis")
async def ws_analysis(websocket: WebSocket):
    await websocket.accept()
    last_count = -1

    try:
        while True:
            data = processor.latest_analysis()

            # Only push when person count changes to avoid flooding
            current_count = data.get("person_count", 0) if data else 0
            payload = {**data, "ready": True} if data else {"ready": False, "person_count": 0, "persons": []}

            await websocket.send_text(json.dumps(payload))
            last_count = current_count

            await asyncio.sleep(0.2)   # push analysis at 5 Hz max

    except WebSocketDisconnect:
        pass
