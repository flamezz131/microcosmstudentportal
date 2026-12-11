# Student Portal: integration guide

## What exists today

The student screens are finished and run on a **practice service** (nothing leaves the browser). The real backend has not been built.

```
src/modules/student/
  pages/        13 screens (one file each)
  components/   shared pieces (status badge, progress bar, task card, chart, empty/error/loading)
  services/     index.ts picks the service
                mockApi.ts  practice service with the real rules
                httpApi.ts  real service that calls FastAPI
                rules.ts    business rules (also tested)
  hooks/        useStudentData (loading, errors, refresh, polling)
  types/        every data shape (the API contract in TypeScript)
  data/seed.ts  sample data (all marked Demo)
  routes.tsx    the 13 /student/* routes
```

Routes: `/student/dashboard, /profile, /projects, /projects/:projectId, /tasks, /tasks/:taskId, /milestones, /progress, /events, /events/:eventId, /notifications, /reports, /achievements`. Two extra demo pages remain from the first round: `/student/leaderboard` and `/student/assistant`.

## How to switch to the real backend

1. Build the endpoints in `docs/API_CONTRACT.md` (FastAPI, `/api/v1/student/...`).
2. In `.env.local` set `VITE_USE_MOCKS=false` and `VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1`.
3. After sign-in, store the JWT in `sessionStorage` under the key `portal.accessToken` (`httpApi.ts` sends it). Replace the simulated sign-in in `src/services/auth.ts` with a call to the backend login when it exists.
4. Run the app. No screen code changes. If a screen shows a wrong field, the backend response differs from `types/index.ts`; fix the backend.

## Rules for the two developers

- Developer 2 (mentor and admin) writes the mentor review that sets `approved` or `needs_changes`, the task assignment, and the notifications that appear in the student screens. The student side only reads them.
- The status list is shared. Neither side may add a status without both agreeing and updating `types/index.ts` and `rules.ts`.
- The Qwen model and training code is never touched.

## Backend status

Built in `backend/` (see `backend/README.md`): FastAPI, SQLAlchemy 2.0, Alembic migrations `0001` and `0002`, JWT login (`POST /api/v1/auth/login`), every `/api/v1/student` endpoint in `API_CONTRACT.md`, proof-file upload and download, demo seed, and 37 pytest tests (rules, ownership, validation, files). `docker-compose.yml` starts PostgreSQL and the API.

Tested on SQLite **and on a real PostgreSQL** (embedded server, `python backend/scripts/test_on_postgres.py`): migrations up, check, down (no enum types left) and up again, plus all 37 tests. **The Docker files themselves have not been built yet** (no Docker in the build sandbox): run `docker compose up --build` once and check `/docs`.

The React sign-in uses the real login when `VITE_USE_MOCKS=false` (token kept under `portal.accessToken`). With the default `VITE_USE_MOCKS=true` the practice sign-in and practice data are used. Demo accounts for the real backend (after `python -m app.seed`): `demo.student@example.edu`, `mentor1@example.edu`, `admin@example.edu`, password `demo-password-123`.

## Not done yet (honest list)

- `docker compose up --build` has not been run yet.
- When a login token expires (8 hours), the next request answers 401 and the screen shows "Please sign in again." There is no automatic redirect to the login page yet.
- Uploaded files are saved on the server's disk. For a real launch, move them to object storage and add a virus scan.
- The report is printable (choose "Save as PDF"). A server-made PDF is not built.
- Mentor review, task assignment and notification creation belong to Developer 2. Until then, seed data or direct database rows create them.
