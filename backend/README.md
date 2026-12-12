# Portal backend (FastAPI)

Portal API for Kumaraguru Microcosm. The easiest way to run it is `npm run portal` from the repo root.

## Run

`npm run portal` from the repo root starts PostgreSQL in Docker, this API and the three web apps.

Only the API, on your own:

```
docker compose up -d --wait db          # from the repo root: PostgreSQL on 127.0.0.1:5433
cd backend
cp .env.example .env                    # then set your own JWT_SECRET
pip install -r requirements-dev.txt
alembic upgrade head
python -m app.load_track                # the Amplified Track list (data/amplified_track.json)
uvicorn app.main:app --reload
```

The API can also run in Docker: `docker compose --profile api up -d --build` (port 8010).

The database is described in [docs/DATABASE_SCHEMA.md](../docs/DATABASE_SCHEMA.md), and roles and rules in [docs/PROJECT_TRACKER.md](../docs/PROJECT_TRACKER.md).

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
app/modules/tracker   projects, tasks, documents, reviews, people, analytics (all roles)
app/api/v1      auth and the combined router
app/seed.py     demo data (DEMO_MODE only)
alembic         migrations (0001 all tables, 0002 stored_files, 0003 project tracker, 0004 three portals)
tests           pytest, uses an in-memory SQLite database
```

## Rules to keep

- The student always comes from the JWT. No student id in any URL or body.
- Another student's record answers 404.
- Task statuses are shared: `assigned, in_progress, submitted, needs_changes, approved, blocked, overdue`.
- The rules are in `app/modules/student/rules.py` and match `src/modules/student/services/rules.ts`.
- A real deployment needs its own `JWT_SECRET` (32+ characters); the API refuses to start otherwise unless `DEMO_MODE=true`.
