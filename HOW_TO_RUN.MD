# How to run ArgusAI

## Run with Docker Compose

1. Install and start Docker Desktop.
2. Copy `.env.example` to `.env`, set a strong `INTERNAL_API_KEY`, and set `FIRST_ADMIN_EMAIL` and `FIRST_ADMIN_PASSWORD` for the initial sign-in. The same internal key is passed to the backend and AI engine.
3. From the repository root, build and start all services:

   ```powershell
   docker compose up --build
   ```

4. Open the frontend at <http://localhost:5173/> and sign in with the initial admin account.

The service health endpoints are:
- Backend: <http://localhost:8000/health>

## Run locally from one editor terminal

With the project `.venv` and frontend dependencies installed, open a terminal at the repository root and run:

```powershell
.\start.ps1
```

The script starts all three services as hidden background processes, generates a temporary backend-to-AI key for that run, and uses the local SQLite database unless configured otherwise. Set `FIRST_ADMIN_EMAIL` and `FIRST_ADMIN_PASSWORD` in `.env` to create the first account. Public sign-up is disabled by default; admins can create supervisor accounts. Open <http://localhost:5173/> and sign in. Press **Ctrl+C** in the same terminal to stop the services. Logs are written to `.local-logs/`.

## Connect a Wi-Fi camera to the prototype

1. Make sure the camera and the computer running ArgusAI are on the same network.
2. In the camera's vendor app or settings, look for a local RTSP/ONVIF/stream option. If the camera only streams through its vendor cloud app, this prototype cannot connect to it directly; a compatible local bridge or stream source is needed.
3. Start the services using Docker Compose or the local script above, then open <http://localhost:5173/>.
4. Sign in, enter the camera's RTSP or HTTP stream URL in **Camera stream address**, then choose **Connect camera**. The backend checks the signed-in account and asks the AI engine to open the camera. It then gives the browser a time-limited, HTTP-only session cookie that expires with the login session; video and analysis go directly from the AI engine to the browser. A webcam index such as `0` can be used for a camera attached directly to the computer.

The URL is sent to the local AI service for the current run and is not saved in the database. Keep credentials in the URL private. If the dashboard says it cannot open the stream, verify the URL, camera stream settings, and that the computer running the AI service can reach the camera's IP and stream port. The overlay is drawn on the exact frame analyzed, so its update rate follows inference speed. The panel reports counts and confidence. This is a prototype, and detections need human interpretation.

The direct browser-to-AI feed uses the same host on port `8001`. The session cookie controls access; plain HTTP does not encrypt video or credentials in transit. Use HTTPS for any deployment where traffic crosses an untrusted network.


## Run live webcam pose detection

From the repository root, run:

```powershell
Set-Location ai_engine\src
..\..\.venv\Scripts\python.exe -m scripts.run_pose_estimation
```

The script opens camera 0 and displays live pose detections. Press `Q` or `Esc` in the camera window to exit. The first run downloads the `yolo11n-pose.pt` model if it is not already available.

# Notice
run_pose_estimation.py is a standalone script that does not require the backend or frontend services to be running. It is intended for testing and development purposes only. The pose detection model is not used in the backend service as per this version. Also, the script does not use the `ai_engine` package, so it can be run without installing the package. and it does not work in docker containers it can only work with local Python environments.   

To run the services in the background:

```powershell
docker compose up --build -d
```

To view their logs:

```powershell
docker compose logs -f
```

To stop the services:
```powershell
docker compose stop
```

To stop and remove the containers:

```powershell
docker compose down
```

Use `localhost` in browser URLs. The `0.0.0.0` address in the service startup configuration means “listen on all network interfaces”; it is not the address to enter in a browser.

## Backend authentication (login / sign-up)

1. Copy `.env.example` to `.env` and replace the example values for `INTERNAL_API_KEY`, `JWT_SECRET`, and `FIRST_ADMIN_EMAIL` / `FIRST_ADMIN_PASSWORD`. Set `DATABASE_URL` only if using Postgres; without it the backend uses a local SQLite file.
2. Start the backend; tables are created automatically on startup (with Row Level Security enabled on Supabase so the public REST API can't read them).
3. Open <http://localhost:8000/docs> to try the endpoints.

| Endpoint | Who | Purpose |
| --- | --- | --- |
| `POST /auth/signup` | anyone (if `SIGNUP_ENABLED`) | Create a supervisor account; returns a token |
| `POST /auth/login` | anyone | `{email, password}` → JWT access token |
| `GET/PATCH /auth/me` | logged in | View / edit own profile |
| `POST /auth/change-password` | logged in | Change own password |
| `GET/POST /users`, `GET/PATCH/DELETE /users/{id}` | admin | Manage accounts (delete = deactivate) |
| `/rooms`, `/cameras`, `/students` (+ `/students/bulk`) | read: logged in, write: admin | Exam halls, cameras (stream passwords hidden from non-admins), students |
| `/exams`, `PUT /exams/{id}/supervisors` | admin manages; supervisors see only exams assigned to them | Exam sessions |
| `POST /exams/{id}/start`, `/finish`, `GET /exams/{id}/report` | admin or assigned supervisor | Run an exam and see its event summary |
| `POST /events` | AI engine (`X-Internal-Key` header) | Record a suspicious-behaviour alert |
| `GET /events`, `POST /events/{id}/review` | admin or assigned supervisor | List alerts and mark them confirmed / dismissed |

Send the token as `Authorization: Bearer <token>`. Run the tests with `cd backend; python -m pytest tests`.
