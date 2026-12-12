# How the parts connect

```
Student app  5173 ─┐
Mentor app   5174 ─┼─ FastAPI (port 8000, or the next free one) ─ PostgreSQL in Docker (port 5433)
Admin app    5175 ─┘                                            └ uploaded files in backend/uploads
```

## Start

1. Open Docker Desktop.
2. First time only: `npm install`, then copy `backend/.env.example` to `backend/.env`.
3. `npm run portal`. It starts the database, applies migrations, loads the Amplified Track list when the database is empty, and runs the API and the three apps.

## Settings

| Where | Setting | Meaning |
|---|---|---|
| `backend/.env` | `DATABASE_URL` | The database. Port 5433 is the Docker one |
| | `JWT_SECRET` | Long random value that signs sessions. Use your own |
| | `DEMO_MODE` | `true` only on a developer computer: one shared sample password, and the API reference |
| | `EMAIL_DOMAIN` | `kct.ac.in`: the only address accounts may use |
| | `CORS_ORIGINS` | Addresses of the three web apps |
| | `UPLOAD_DIR`, `MAX_UPLOAD_MB` | Where files go, and the size limit |
| `.env.local` or the build | `VITE_API_BASE_URL` | Address of the API |
| | `VITE_USE_MOCKS` | `false` for the real server; `true` is practice mode (student app only) |
| | `VITE_DEMO_MODE` | `false` hides the sample-account buttons |
| when Vite runs | `PORTAL` | `student`, `mentor` or `admin` |

`npm run portal` sets the web app values itself.

## How a screen gets its data

- `src/modules/workspace/api.ts`: `useData(path)` reads, `save(method, path, body)` changes. After a save, every open screen loads again.
- `src/modules/student/services/`: the student's own screens. `index.ts` picks the server or the practice data.

## Tests

| Command | What |
|---|---|
| `cd backend && pytest` | API rules and permissions, on an in-memory database |
| `python backend/scripts/test_on_postgres.py` | Migrations and the same tests on a temporary PostgreSQL |
| `npm run test` | Web app unit tests. Needs Node 22.22 or newer |
| `npm run test:e2e` | Browser tests of the public website and practice mode |

## Known gaps

- Sign-in with the official Microsoft account is not connected yet. Until then people use a password from the admin, which only an admin can replace, and failed sign-ins are not limited.
- No email: notifications appear only inside the portal.
- When a session ends (8 hours), the portal asks the person to sign in again but does not move them to the login page by itself.
- Uploaded files are on the server's disk and are not virus scanned.
- Six older browser tests of the public website fail (menus and photos on the home page).
- AI features are not built.
