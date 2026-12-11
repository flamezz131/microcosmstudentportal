# Database schema for the Student Portal

One PostgreSQL database shared with the Mentor and Admin portal. **Do not create duplicate tables.**
Tables owned by this module are marked **(student)**. The others are shared and are only read or lightly updated from the student side.

| Table | Owner | Main columns |
|---|---|---|
| users | shared | id, email, password_hash, role, full_name, is_active |
| roles | shared | id, name |
| student_profiles **(student, if not shared)** | student | user_id (PK, FK users), roll_number, department, year, headline, bio, skills (JSON list), interests (JSON list), github, linkedin, phone |
| projects | shared | id, slug, title, summary, description, status, start_date |
| project_members | shared | project_id, user_id, member_role, joined_at |
| mentor_assignments | shared | student_id, mentor_id, project_id |
| milestones | shared | id, project_id, title, due_date |
| tasks | shared | id, project_id, milestone_id, title, description, status, priority, due_date, progress (0-100), assigned_by, student_id, created_at, approved_at |
| task_comments | shared | id, task_id, author_id, text, created_at |
| task_submissions **(student)** | student | id, task_id, student_id, version, note, evidence_links (JSON list), submitted_at |
| reviews | shared | id, task_id, mentor_id, decision (approved / needs_changes / comment), text, created_at |
| progress_entries **(student)** | student | id, student_id, kind (weekly), week_start, work_completed, tasks_pending, challenges, skills_learned, project_contributions, next_week_plan, evidence_links (JSON list), hours, submitted_at. Unique (student_id, week_start) |
| events | shared | id, title, category, description, start_date, end_date, mode, location, organizer, eligibility, registration_deadline, link |
| event_registrations **(student)** | student | event_id, student_id, status (interested / registered / attended / evidence_submitted), evidence_links (JSON list), updated_at. PK (event_id, student_id) |
| notifications | shared | id, user_id, type, title, body, link, read_at, created_at |
| achievements | shared | id, student_id, title, kind, description, project_id, awarded_at |
| stored_files **(student)** | student | id, owner_id (user), filename, content_type, size, storage_name (random name on disk), created_at. Added by migration `0002` |
| audit_logs | shared | id, actor_id, action, entity, entity_id, detail (jsonb), created_at |

Notes:
- `tasks.status` is a PostgreSQL enum with exactly: `assigned, in_progress, submitted, needs_changes, approved, blocked, overdue`.
- The monthly summary is **not stored**. It is worked out from `progress_entries`, `tasks` and `milestones`.
- A milestone is "reached" when it has at least one task and all its tasks are `approved`. Its progress is the average task progress (approved counts as 100).
- Migrations: Alembic only. Student migrations must not edit shared tables owned by Developer 2 without agreeing in `INTEGRATION_GUIDE.md`.

Implemented in `backend/app/models/__init__.py` and migrations `backend/alembic/versions/0001_initial_tables.py` and `0002_evidence_files.py`. Lists are stored as JSON so SQLite (tests) and PostgreSQL behave the same. There is no separate `roles` table: `users.role` is an enum (`student, mentor, admin`). The task timeline on the dashboard is built from `audit_logs.kind`/`detail`.
