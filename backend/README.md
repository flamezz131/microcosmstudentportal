# Portal backend (FastAPI)

Student Portal API for Kumaraguru Microcosm. Mentor and admin endpoints are added by Developer 2 in `app/api/v1/router.py`.

## Run with Docker (PostgreSQL)

```
docker compose up --build            # from the repo root
docker compose exec backend python -m app.seed   # demo data, developer machines only
```

API docs: http://127.0.0.1:8000/docs. Demo sign-in: `demo.student@example.edu` / `demo-password-123`.

## Run without Docker (SQLite, quick check)

```
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt
export DEMO_MODE=true            # Windows PowerShell: $env:DEMO_MODE="true"
alembic upgrade head && python -m app.seed
uvicorn app.main:app --reload
```

## Tests

```
cd backend && pytest
```

Run the same tests and the migration on a real PostgreSQL, without Docker:

```
pip install pixeltable-pgserver
python scripts/test_on_postgres.py
```

Or against your own database: `TEST_DATABASE_URL=postgresql+psycopg2://... pytest` (the test tables are dropped and recreated, so use an empty test database).

Proof files are saved in `UPLOAD_DIR` (default `./uploads`, ignored by git). Back this folder up with the database.

## Layout

```
app/core        settings, database, JWT and password hashing, sign-in checks
app/models      every table (shared with the mentor/admin module)
app/modules/student   router, rules, schemas and service for /api/v1/student
app/api/v1      auth and the combined router
app/seed.py     demo data (DEMO_MODE only)
alembic         migrations (0001 all tables, 0002 stored_files)
tests           pytest, uses an in-memory SQLite database
```

## Rules to keep

- The student always comes from the JWT. No student id in any URL or body.
- Another student's record answers 404.
- Task statuses are shared: `assigned, in_progress, submitted, needs_changes, approved, blocked, overdue`.
- The rules are in `app/modules/student/rules.py` and match `src/modules/student/services/rules.ts`.
- A real deployment needs its own `JWT_SECRET` (32+ characters); the API refuses to start otherwise unless `DEMO_MODE=true`.
