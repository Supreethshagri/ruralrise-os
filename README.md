# RuralRise OS

Personalized AI Workforce Enablement System for [B2R](https://b2r.in/).

An operating system that onboards rural workers onto client projects — personalizing learning paths, tracking readiness, and flagging risks so trainers coach instead of check, and ops can predict capacity.

## Tech Stack

- **Backend:** FastAPI (Python)
- **Database & Auth:** Supabase (PostgreSQL + Auth + Storage)
- **Frontend:** React + Vite + Tailwind CSS

## Project Structure

```
ruralrise-os/
├── app/                    # FastAPI backend
│   ├── main.py             # App entry point, router registration
│   ├── config.py           # Settings from environment variables
│   ├── database.py         # Supabase client initialization
│   ├── auth.py             # JWT auth + role-based access control
│   ├── routers/            # API route handlers
│   │   ├── auth.py         # Login (email/OTP), token refresh
│   │   ├── users.py        # Profile CRUD, role management
│   │   ├── projects.py     # Projects, SOPs, trainee assignment
│   │   ├── learning.py     # Onboarding paths, modules
│   │   ├── assessments.py  # Create, submit, score assessments
│   │   ├── progress.py     # Trainee + project progress
│   │   ├── risk.py         # Risk flags management
│   │   └── dashboard.py    # Trainer + Ops dashboards
│   └── services/           # Business logic
│       ├── user_service.py
│       ├── project_service.py
│       ├── learning_service.py
│       ├── assessment_service.py
│       ├── progress_service.py
│       ├── risk_service.py
│       └── ai_service.py   # AI features (placeholder)
├── frontend/               # React frontend
│   └── src/
│       ├── lib/            # Supabase client, API helper
│       ├── context/        # Auth state management
│       ├── components/     # Layout, shared components
│       └── pages/          # Login, Dashboard, Paths, Progress, etc.
├── requirements.txt
└── .env.example
```

## Setup

### Prerequisites

- Python 3.11+
- Node.js 18+
- A Supabase project with the database schema already applied

### Backend

```bash
# Install dependencies
pip install -r requirements.txt

# Copy and fill in environment variables
cp .env.example .env
# Edit .env with your Supabase URL and keys

# Run the server
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`. Swagger docs at `http://localhost:8000/docs`.

### Frontend

```bash
cd frontend

# Install dependencies
npm install

# Copy and fill in environment variables
cp .env.example .env
# Edit .env with your Supabase URL and anon key

# Run dev server
npm run dev
```

The frontend will be available at `http://localhost:5173`. API calls are proxied to the backend.

## Users & Roles

| Role | Access |
|------|--------|
| **Trainee** | View own paths, complete modules, take assessments, see progress |
| **Trainer** | View assigned trainees, monitor progress, manage risk flags |
| **Ops Manager** | Full access: projects, SOPs, trainee assignment, analytics, risk |

## API Endpoints

| Group | Key Endpoints |
|-------|--------------|
| Auth | `POST /api/v1/auth/login`, `/auth/login-otp`, `/auth/verify-otp` |
| Users | `GET /api/v1/users/me`, `POST /api/v1/users` |
| Projects | `CRUD /api/v1/projects`, `POST /{id}/assign`, SOPs |
| Learning | `GET /api/v1/learning/paths/me`, module start/complete |
| Assessments | `POST /api/v1/assessments`, `POST /{id}/submit` |
| Progress | `GET /api/v1/progress/me`, `/progress/projects/{id}` |
| Risk | `GET /api/v1/risk/flags`, resolve/dismiss, `POST /risk/detect` |
| Dashboard | `GET /api/v1/dashboard/trainer`, `/dashboard/ops` |

## Design Constraints

Built for real rural conditions:

- **Low bandwidth** — small payloads, minimal assets, text-first content
- **Low cost** — Supabase free tier compatible, no heavy infrastructure
- **Irregular schedules** — progress saves instantly, pick up anytime
- **Large cohorts** — role-based dashboards with aggregate views
- **Limited senior staff** — automated risk detection reduces manual checking

## Roadmap

- **Phase 1 (Current):** Core CRUD, manual paths, basic risk flags, role-based dashboards
- **Phase 2:** AI-powered SOP parsing, auto-generated learning paths, adaptive difficulty, AI Q&A bot
- **Phase 3:** ML quality prediction, capacity planning, offline sync, multi-language support
