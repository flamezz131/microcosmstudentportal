# Database

PostgreSQL 16 in Docker, 27 tables. The tables are defined in `backend/app/models/__init__.py` and created by the Alembic migrations.

## Where it runs

| | |
|---|---|
| Container | `db` in `docker-compose.yml` (`postgres:16-alpine`) |
| Address | `127.0.0.1:5433`, database `portal`, user `portal` |
| Connection | `DATABASE_URL` in `backend/.env` (copy `backend/.env.example`; git ignores the real file) |
| Data | Docker volume `pgdata`. It survives restarts; `docker compose down -v` deletes it |

`npm run portal` starts the container, applies new migrations, and loads the Amplified Track list when the database is empty.

```
docker compose exec db psql -U portal                                   # open the database
docker compose exec -T db pg_dump -U portal portal > portal-backup.sql  # back it up
cd backend && alembic upgrade head                                      # apply migrations by hand
```

Uploaded files are stored in `UPLOAD_DIR` (default `backend/uploads`), not in the database. Back up both.

## How it fits together

`project_members` is the centre: it joins a person to a project with a role (member, lead or mentor), and every permission is worked out from it. Tasks, documents, weekly updates, reports, blockers and meetings all belong to a project.


## People

| Table | What it holds | Columns |
|---|---|---|
| `users` | Accounts: student, mentor (staff) or admin | id (PK), email, password_hash, role, full_name, is_active, status, created_at |
| `student_profiles` | Register number, department, skills, photo | user_id (PK) → users, roll_number, department, year, headline, bio, skills, interests, github, linkedin, phone, photo_file_id |
| `achievements` | Certificates, badges and awards | id (PK), student_id → users, title, kind, description, project_id → projects, awarded_at |

## Projects and teams

| Table | What it holds | Columns |
|---|---|---|
| `projects` | Projects, dates, final evaluation, archive | id (PK), title, summary, description, status, objectives, featured, start_date, end_date, repo_url, final_evaluation, completed_at, archived_at |
| `project_members` | Who is in a project. `team_role` is member, lead or mentor; `is_mentor` marks a student mentor who also works in it | project_id (PK) → projects, user_id (PK) → users, member_role, team_role, is_mentor, joined_at |
| `mentor_assignments` | Student and mentor pairs, kept in step with project_members | student_id (PK) → users, mentor_id (PK) → users, project_id (PK) → projects |
| `milestones` | Project milestones | id (PK), project_id → projects, title, due_date |
| `deliverables` | Required outputs; approved through a document | id (PK), project_id → projects, title, description, due_date, approved_at |
| `weekly_plans` | Objectives for a project week | id (PK), project_id → projects, week_start, objectives, expected_outcome, updated_by → users, updated_at |

## Tasks and reviews

| Table | What it holds | Columns |
|---|---|---|
| `tasks` | One row per student; `group_id` links a group task | id (PK), project_id → projects, milestone_id → milestones, student_id → users, assigned_by → users, title, description, status, priority, due_date, progress, created_at, approved_at, group_id, review_stage |
| `task_comments` | Comments on a task | id (PK), task_id → tasks, author_id → users, text, created_at |
| `task_submissions` | Every version a student hands in | id (PK), task_id → tasks, student_id → users, version, note, evidence_links, submitted_at |
| `reviews` | Team lead checks and mentor evaluations with scores | id (PK), task_id → tasks, mentor_id → users, decision, text, stage, scores, created_at |

## Documents and files

| Table | What it holds | Columns |
|---|---|---|
| `documents` | Reports and deliverables handed in | id (PK), project_id → projects, student_id → users, deliverable_id → deliverables, title, kind, period_start, period_end, status, created_at, updated_at |
| `document_versions` | Every version of a document | id (PK), document_id → documents, version, note, links, submitted_at |
| `document_reviews` | Reviews of a document version | id (PK), document_id → documents, version, reviewer_id → users, stage, decision, text, scores, created_at |
| `stored_files` | Uploaded files; the bytes are in UPLOAD_DIR | id (PK), owner_id → users, filename, content_type, size, storage_name, created_at |

## Weekly progress

| Table | What it holds | Columns |
|---|---|---|
| `progress_entries` | A student's weekly update for a project | id (PK), student_id → users, project_id → projects, week_start, work_completed, tasks_pending, challenges, skills_learned, project_contributions, next_week_plan, evidence_links, hours, submitted_at |
| `weekly_feedback` | Feedback on a weekly update | id (PK), entry_id → progress_entries, author_id → users, text, created_at |
| `project_reports` | The team lead's weekly project report and the mentor's answer | id (PK), project_id → projects, author_id → users, week_start, completed, challenges, next_plan, links, numbers, submitted_at, feedback, reviewer_id → users, reviewed_at |

## Blockers and meetings

| Table | What it holds | Columns |
|---|---|---|
| `issues` | Blockers, dependencies and risks | id (PK), project_id → projects, task_id → tasks, reporter_id → users, kind, title, description, severity, status, resolution, created_at, resolved_at |
| `meetings` | Meetings and mentoring sessions | id (PK), project_id → projects, kind, title, starts_at, location, minutes, created_by → users, created_at |
| `action_items` | Action items of a meeting | id (PK), meeting_id → meetings, text, owner_id → users, due_date, done |

## Events, notifications and log

| Table | What it holds | Columns |
|---|---|---|
| `events` | Events announced by an admin. `project_ids` lists the teams; empty means everyone | id (PK), title, category, description, start_date, end_date, mode, location, organizer, eligibility, registration_deadline, link, project_ids, created_by |
| `event_registrations` | A student's response to an event | event_id (PK) → events, student_id (PK) → users, status, evidence_links, updated_at |
| `notifications` | In-portal notifications | id (PK), user_id → users, type, title, body, link, dedupe_key, read_at, created_at |
| `audit_logs` | Who did what | id (PK), actor_id → users, action, entity, entity_id, kind, detail, project_id, created_at |

## Migrations

| | |
|---|---|
| `0001` | First tables: users, projects, tasks, progress, events |
| `0002` | `stored_files` |
| `0003` | Project tracker: deliverables, weekly plans, documents, blockers, meetings |
| `0004` | Three portals: `project_members.team_role`, `project_reports`; team leads become student accounts |
| `0005` | `project_members.is_mentor` (a lead who is also the student mentor), and events for chosen teams |

## Notes

- `tasks.status` is one of `assigned, in_progress, submitted, needs_changes, approved, blocked, overdue`. `overdue` is worked out when reading.
- One weekly update per student, project and week. One project report per project and week.
- Monthly summaries, verified progress, project health and lifecycle stage are calculated, never stored.
- Lists are stored as JSON so SQLite (used by the tests) and PostgreSQL behave the same.
- PostgreSQL keeps two unused values, `manager` and `leader`, in the `user_role` type. It cannot drop enum values.
- Change the structure only with a new Alembic migration.
