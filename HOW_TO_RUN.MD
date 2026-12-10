# How to run ArgusAI

## Run with Docker Compose

1. Install and start Docker Desktop.
2. From the repository root, build and start all services:

   ```powershell
   docker compose up --build
   ```

3. Open the frontend at <http://localhost:5173/>.

The service health endpoints are:
- Backend: <http://localhost:8000/health>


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

1. Copy `.env.example` to `.env` and fill in `DATABASE_URL` (Supabase → **Connect** → *Session pooler* URI), `JWT_SECRET`, and `FIRST_ADMIN_EMAIL` / `FIRST_ADMIN_PASSWORD`. Without `DATABASE_URL` the backend uses a local SQLite file.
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
