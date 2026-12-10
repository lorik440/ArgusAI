# ArgusAI

[![License](https://img.shields.io/github/license/lorik440/ArgusAI?label=license)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/lorik440/ArgusAI)](https://github.com/lorik440/ArgusAI/commits/main)
![Project status: prototype](https://img.shields.io/badge/status-prototype-orange)

ArgusAI is an early-stage prototype exploring how computer vision could help exam supervisors review classroom activity. It currently provides a live camera view with basic pose and object detection for a human supervisor.

**This is a prototype, not a production monitoring system.** Professor login, viewing sessions, event processing, and alerts are not implemented. Detection results must not be treated as proof of misconduct or as automated decisions about students.

## Intended workflow

The prototype currently supports live camera streaming and basic pose/object detection. The broader intended workflow is:

1. Receive and sample camera frames.
2. Detect people and relevant objects, then track them over time.
3. Turn detected signals into explainable events.
4. Send events and evidence to a backend.
5. Present them in a supervisor dashboard for human review.

The broader workflow is not fully implemented. See [docs/architecture.md](docs/architecture.md) for the architecture proposal.

## Current repository

| Path | Present contents / purpose |
| --- | --- |
| `ai_engine/` | FastAPI camera stream, pose/object detection, and analysis endpoints |
| `backend/` | FastAPI health endpoint and analysis proxy; no login/session flow yet |
| `frontend/` | Vite live camera dashboard with service status and analysis |
| `docs/architecture.md` | Proposed components, layout, and data flow |
| `docker-compose.yml` | Local Compose setup for the three starter services |
| `.env.example` | Empty placeholder for future environment configuration |

The backend does not yet authenticate professors or manage viewing sessions. See [backend/README.md](backend/README.md) for the minimal backend scope and suggested next steps. Keep the prototype on a trusted network; it is not ready for public deployment.

## How to run
link to [HOW_TO_RUN.md](HOW_TO_RUN.md) for instructions on running the services with Docker Compose and local development.

## Repository hygiene

The `.gitignore` excludes environment files, model weights, recordings, and common local artifacts. Do not commit real student footage, credentials, or model weights. Use `.env.example` only for placeholder variable names and non-sensitive example values.

## License

This project is distributed under the GNU Affero General Public License v3.0; see [LICENSE](LICENSE). Third-party model, dataset, and dependency terms may impose additional requirements.
