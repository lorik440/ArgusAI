# Backend Prototype Guide

## Goal

Keep the backend small. For this prototype, a professor should be able to:

1. Sign in.
2. Open a camera-viewing session.
3. Watch the live camera feed and its current analysis.
4. Close the session and sign out.

The backend should coordinate access to the session and camera. It should not run
the computer-vision models itself; that work belongs to the AI engine.

## Keep the scope basic

Use the existing FastAPI service and add only what the flow needs:

- **Professor login:** verify a professor account and create an authenticated
  session. Provision accounts for the demo; do not add public registration.
  Store password hashes, never plaintext passwords.
- **Viewing session:** record who opened the session and when it started and
  ended. A single active camera session is enough for the first demo. Use
  SQLite if these records need to survive a backend restart.
- **Camera access:** allow an authenticated professor to view the AI engine's
  stream and analysis. Route access through the backend so the browser cannot
  bypass login by connecting directly to the AI engine. Avoid duplicating
  inference or storing camera footage.
- **Logout and cleanup:** end the viewing session and invalidate the login
  session.

Avoid adding complex roles, dashboards, reporting, alerts, or integrations
until the basic professor-to-camera flow works. Do not record video for this
prototype.

## Suggested API

These are a small implementation target, not routes that currently exist:

| Route | Purpose |
| --- | --- |
| `POST /auth/login` | Sign in a professor |
| `POST /auth/logout` | Sign out |
| `POST /sessions` | Open a camera-viewing session |
| `POST /sessions/{session_id}/close` | Close that session |
| `GET /sessions/{session_id}/camera/stream` | Authenticated live camera feed |
| `GET /sessions/{session_id}/analysis` | Authenticated latest analysis |

Use a simple `HttpOnly`, `SameSite` session cookie for browser login. Keep
camera credentials and configuration out of source control. Make AI/camera
availability explicit: return a clear service error, such as HTTP 503, when the
AI engine cannot provide the feed or analysis. If the prototype is available
beyond a trusted local network, add HTTPS and suitable access controls before
sharing it.

## What exists today

The current backend in `src/main.py` provides:

- `GET /health` — backend liveness check.
- `GET /analysis` — proxy to the AI engine's latest analysis.

Professor login, session management, and authenticated camera access are not
implemented yet. The frontend currently connects directly to the AI engine for
the video stream and analysis WebSocket, so those connections are not protected
by backend login.

The AI engine provides `GET /stream`, `GET /analysis`, and
`WS /ws/analysis`. Keep it as the video/inference service; have the backend
authorize access when the login/session flow is added.

## Run the backend locally

From the repository root, install the backend dependencies and start the API:

```powershell
cd backend
python -m pip install -r requirements.txt
$env:AI_ENGINE_URL = "http://localhost:8001"
python -m uvicorn src.main:app --reload --host 127.0.0.1 --port 8000
```

The AI engine must be running separately for `/analysis` to return live data.
