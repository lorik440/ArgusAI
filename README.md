# ArgusAI

[![License](https://img.shields.io/github/license/lorik440/ArgusAI?label=license)](LICENSE)
[![Last commit](https://img.shields.io/github/last-commit/lorik440/ArgusAI)](https://github.com/lorik440/ArgusAI/commits/main)
![Project status: prototype](https://img.shields.io/badge/status-prototype-blue)

ArgusAI is an early-stage project exploring how computer vision could help exam supervisors review classroom activity. The proposed system would analyze camera footage, identify events that may need attention, and present an explanation and supporting evidence for a human supervisor to review.

**This repository contains a local camera-analysis prototype, not a production monitoring system.** The dashboard can connect to a webcam or a network camera stream, show annotated video, and display person pose and common-object detections from YOLO. These detections are demonstrations and are not proof of misconduct or automated decisions about students.

## Intended workflow

The project architecture describes this high-level flow:

1. Receive and sample camera frames.
2. Detect people and relevant objects, then track them over time.
3. Turn detected signals into explainable events.
4. Send events and evidence to a backend.
5. Present them in a supervisor dashboard for human review.

This is the intended design, not functionality available in the current repository. See [docs/architecture.md](docs/architecture.md) for the architecture proposal.

## Current repository

| Path | Present contents / purpose |
| --- | --- |
| `ai_engine/` | Camera capture, YOLO pose/object inference, annotated MJPEG video, and live analysis API |
| `backend/` | FastAPI service for accounts and application data |
| `frontend/` | Vite dashboard with camera source entry, live feed, detections, and service status |
| `docs/architecture.md` | Proposed components, layout, and data flow |
| `docker-compose.yml` | Local Compose setup for the three starter services |
| `.env.example` | Empty placeholder for future environment configuration |

The camera prototype accepts webcam indices or RTSP/HTTP stream URLs. Many Wi-Fi cameras expose video only through a vendor cloud app; those cameras need a local streaming option or a compatible bridge before this prototype can read them. See [HOW_TO_RUN.MD](HOW_TO_RUN.MD) for setup notes.

## How to run
link to [HOW_TO_RUN.md](HOW_TO_RUN.md) for instructions on running the services with Docker Compose and local development.

## Repository hygiene

The `.gitignore` excludes environment files, model weights, recordings, and common local artifacts. Do not commit real student footage, credentials, or model weights. Use `.env.example` only for placeholder variable names and non-sensitive example values.

## License

This project is distributed under the GNU Affero General Public License v3.0; see [LICENSE](LICENSE). Third-party model, dataset, and dependency terms may impose additional requirements.
