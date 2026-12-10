"""
ArgusAI Backend
  GET /health    liveness check
  GET /analysis  proxy to ai-engine (used by health checks / external tools)
"""

import os

import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

app = FastAPI(title="ArgusAI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET"],
    allow_headers=["*"],
)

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
