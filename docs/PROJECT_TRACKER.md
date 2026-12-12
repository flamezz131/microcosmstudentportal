# The three portals: how they work

AI features and some security items (MFA, Microsoft SSO, password reset, login attempt limits, backups) are **not** built.

## Run it

`npm run portal` starts the API and three separate web apps:

| Portal | Address on this computer | Who can sign in |
|---|---|---|
| Student (and the public website) | http://127.0.0.1:5173/login | Students, including team leads |
| Mentor | http://127.0.0.1:5174/login | Staff mentors, and students or admins who mentor a running project |
| Admin | http://127.0.0.1:5175/login | Admins |

Data is in PostgreSQL in Docker, so Docker Desktop must be running (see `DATABASE_SCHEMA.md`). The Amplified Track list is loaded the first time. To start over, stop it and run `docker compose down -v`, which deletes all portal data.

## The real data

`backend/data/amplified_track.json` holds the Amplified Track list from the two documents in `projects_mapping/`: 33 students, 8 staff mentors, 8 student mentors and 16 projects with their leads. Its `notes` say where the documents disagreed and what was used.

- `python -m app.load_track` adds what is missing. It keeps edits made in the portal, so change people and projects in the Admin portal, not in the file.
- **Emails are placeholders** in the college format: the roll number for students (`24bad075@kct.ac.in`) and `name.initial@kct.ac.in` for staff. An admin corrects them under People, *Edit details*. Only `@kct.ac.in` addresses are accepted (`EMAIL_DOMAIN`).
- With `DEMO_MODE=true` every account has the password `demo-password-123`. With `DEMO_MODE=false` each account gets its own, written once to `backend/initial-logins.csv`.
- Projects start as *Planned*. The admin presses **Start the semester** on the Projects page and gives the dates; weekly updates are expected from then on.

| To try | Portal | Email |
|---|---|---|
| Student | Student | `25bad077@kct.ac.in` (Pooja T) |
| Team lead | Student | `25bee126@kct.ac.in` (Sudhir K) |
| Student mentor who leads | Mentor, or Student | `24bad075@kct.ac.in` (Mukesh R) |
| Staff mentor | Mentor | `vishnunarayan.mn@kct.ac.in`, `nethajisubash.m@kct.ac.in`, `thanammal.sr@kct.ac.in` |
| Admin, who also mentors | Admin, or Mentor | `harshavarthan.v@kct.ac.in` (Harshavarthan V) |

The older demo data (`python -m app.seed`) is used by the tests only.

`npm run dev` alone is practice mode: sample data for one student and no server.

## Keeping the mentor and admin portals private

- They are separate builds (`dist/`, `dist-mentor/`, `dist-admin/`). The student build contains no mentor or admin screen, menu or address.
- A right password on the wrong portal gets the same answer as a wrong password.
- The sign-in token names its portal. A student mentor has mentor rights only with a token from the mentor portal.
- The server checks the person's role on every request, so knowing an address gives nothing.
- **When you go live:** put each build on its own address. Keep the admin address inside the college network or VPN if you can. Do not set `DEMO_MODE` (it creates sample accounts and serves the API reference) and build with `VITE_DEMO_MODE=false`, which hides the sample-account buttons.

## Roles

An account is a student, a staff mentor or an admin. Leading and mentoring are roles **inside a project**, so there is no separate login for a team lead: the Team Lead tab appears within 30 seconds of being promoted, in the same session.

- **Team lead:** chosen by the project's staff mentor or an admin, on the project's Overview page. A project has one lead; the previous one becomes a member.
- **Student mentor:** marked by an admin. They keep working in the project, and usually lead it too. The mark opens the mentor portal for them.
- **Admin who mentors:** uses the same email in both portals. Admin rights count only in the admin portal.
- **Admin:** can do everything for any student: assign tasks in any project, edit every detail including the email, set a task's status, approve at any stage, delete tasks, and give a new password.

| In a project | Member | Team lead | Mentor (staff or student) | Admin |
|---|---|---|---|---|
| See | own work, the plan, project reports | the whole team | the whole team | everything |
| Assign tasks, plan weeks, milestones, deliverables | | yes | yes | yes |
| Review work | | first check | final approval with scores | |
| Weekly project report | read | write | answer | answer |
| Change the team, complete or archive | | | | yes |

There is no limit on how many projects someone leads or mentors. The Workload page shows who is busy.

## Tabs: five for the work, and Events

| | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Student | Home | My Work | Reports | Profile | My Team | Events |
| Team lead | Home | My Work | Reports | Profile | **Team Lead** | Events |
| Staff mentor | Home | Projects | Daily Tasks | Students | Reviews | Events |
| Student mentor | Home | Mentoring | Reviews | My Work | Team Lead or My Team | Events |
| Admin | Dashboard | People | Projects | Reviews | Insights | Events |

Each tab holds related views. They are defined in `src/portals/<portal>/config.ts`, and a test checks them.

## Review path

Student submits → team lead checks → mentor scores and approves. Either can ask for changes, and the new version starts again with the lead. The lead's own work, and work in a project without a lead, goes straight to the mentor. Someone who is both lead and student mentor gives the final evaluation directly when signed in to the mentor portal. Nobody reviews their own work. Versions and reviews are never overwritten. A deliverable is approved when the mentor approves a document submitted for it.

## Events

An admin publishes an event for everyone or for chosen teams. The members, team lead, student mentor and staff mentors of those teams get a notification, and open Events pages show it within 15 seconds. Students answer *I have applied* or *I am interested*; their lead and mentors see the answers for their team, and the admin sees all of them. People are reminded two days before the last day to apply, and told when the date or place changes or the event is cancelled.

## How the numbers are worked out (`tracker/metrics.py`)

- **Verified progress**: approved tasks and deliverables out of all of them. The percentage a student reports is never used.
- **On time**: first submission by the due date, out of tasks submitted or past due.
- **Weekly updates sent**: finished weeks with an update, from joining until the project ends.
- **Mentor score**: average of all 1 to 5 scores. **Sent back**: change requests out of everything submitted.
- **Workload**: open tasks. Light up to 2, balanced 3 to 5, heavy 6 or more.
- **Health**: *delayed* when past the end date, or at least 2 tasks are late and they are half or more of the open ones. *At risk* when anything is late, a blocker is escalated or high severity, or time used is more than 25 points ahead of verified progress.
- The lifecycle stage (Created to Archival) is read from what has happened, not set by hand.

Reminders are created when a person opens the portal, so there is no background job. There is no email.

## Code

- `src/portals/student|mentor|admin/`: tabs and routes of each app. `PORTAL=mentor` picks the app when Vite runs (`vite.config.ts`).
- `src/modules/workspace/`: the shared screens. `src/modules/student/`: the student's own screens.
- `backend/app/modules/tracker/`: `access` (who may do what), `projects`, `work` (tasks, documents, reviews), `reports` (weekly project reports), `team` (blockers, meetings), `people`, `insight` (dashboards, analytics, calendar, search, audit).
- Migrations `0003` (tracker tables) and `0004` (three portals: project roles and weekly project reports).
- Portal colours: `html[data-area="portal"]` in `src/styles/globals.css`. The public website keeps its own palette.
