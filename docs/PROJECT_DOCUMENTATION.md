# Microcosm Student Portal: project documentation

Status on 12 December 2026. The portal runs on a developer computer with the real Amplified Track list. It is not live yet; section 10 lists what is left.

## 1. What it is

A portal for Kumaraguru Microcosm to follow the students of the Amplified Track: who works on which project, what was finished, what is late and who needs help. It replaces spreadsheets and chat messages with one shared place.

It has a public website and three separate portals.

| Portal | For | Address on a developer computer |
|---|---|---|
| Website and Student portal | Visitors; students and team leads | http://127.0.0.1:5173 |
| Mentor portal | Staff mentors and student mentors | http://127.0.0.1:5174 |
| Admin portal | Admin | http://127.0.0.1:5175 |

## 2. What is in it now

| | |
|---|---|
| Students | 33 |
| Projects | 16, all marked *Planned* until the admin starts the semester |
| Staff mentors | 8, including the admin |
| Student mentors | 8 |
| Admin | Harshavarthan V, Student Technical Lead. He also mentors four projects, so the same account opens the Mentor portal |

| Project | Team lead | Staff mentor |
|---|---|---|
| Elephant Behavioural Analysis and Mitigation System (Harvard) | Vivekha E * | Nivetha R, Harshavarthan V |
| Dairy Cow (Computer Vision) | Swathi S * | Thanammal S R |
| Sustainability Intelligence Dashboard | Mukesh R * | Vishnu Narayan M N |
| Sugarcane Analytical Dashboard (EDF) | Mukesh R * | Hemalatha S |
| Farmer AI Bot (RAG Phone Call Bot) | Krishna Kumar R * | Nethaji Subash M |
| Institute AI Bot (RAG Phone Call Bot) | Yashvanthkumar M V * | Harshavarthan V |
| Wildlife AI Bot (RAG Phone Call Bot) | Mukesh R * | Harshavarthan V |
| Forest Fire Detection (UAV) | Sudhir K | Vishnu Narayan M N |
| Measuring AQI in Classrooms | Sri Nidhi N | Harshavarthan V |
| KSLI Website | Dhanya Shree C V | Nethaji Subash M |
| Samathur Wetland Website | Swathi S * | Keerthana N |
| Manaparai Intelligent Dashboard | Deepak M * | Nethaji Subash M |
| Used Product App | Dhanya V I * | Vishnu Narayan M N |
| Dry Waste and Wet Waste Classification App | *not chosen yet* | Vishnu Narayan M N |
| Fodder Biotech Project | Sree Ganesh C M | Thanammal S R |
| KIA Analytical Website Dashboard | Nivedha K * | Nandhini C |

\* also the student mentor of that project.

## 3. Technology

| Layer | What we use |
|---|---|
| Web apps | React 19, TypeScript 6, Vite 8, React Router 7 |
| Look | Tailwind CSS 4, Motion (animation), Lucide (icons) |
| Forms | React Hook Form and Zod on the login and contact forms |
| API | Python 3.11, FastAPI, Pydantic 2, Uvicorn |
| Database | PostgreSQL 16 in Docker; SQLAlchemy 2 and Alembic (versioned changes to the structure) |
| Sign-in | Email and password: bcrypt for passwords, signed JWT sessions that end after 8 hours |
| Files | Saved on the server's disk under random names, up to 5 MB each |
| Tests | pytest (API), Vitest (web apps), Playwright (browser) |

Charts, the Gantt timeline, the calendar and the task board are our own components, with no extra libraries.

## 4. How it is built

```
Student app  5173 ─┐
Mentor app   5174 ─┼─ FastAPI ─ PostgreSQL in Docker (port 5433)
Admin app    5175 ─┘     └ uploaded files on disk
```

- **Three builds from one source.** Each portal is its own web app. The student app contains no mentor or admin screen, menu or address.
- **One API.** It has 98 operations, and checks the person's role in the project on every request.
- **Roles live in the project.** One student can be a member of one project, lead another and mentor a third, with one login.
- **Wrong portal, same answer.** A right password on the wrong portal shows the same message as a wrong password.

## 5. What each person can do

| | Member | Team lead | Mentor | Admin |
|---|---|---|---|---|
| See | Own work, the plan | The whole team | The whole team | Everything |
| Assign tasks, plan weeks, set milestones | | Yes | Yes | Yes, in any project |
| Review work | | First check | Final approval with scores | Any stage |
| Weekly update on own work | Yes | Yes | Student mentors | |
| Weekly report on the project | Reads | Writes | Answers | Answers |
| Choose the team lead | | | Staff mentors | Yes |
| Manage accounts, teams, projects, events | | | | Yes |

### Tabs

| | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Student | Home | My Work | Reports | Profile | My Team | Events |
| Team lead | Home | My Work | Reports | Profile | Team Lead | Events |
| Staff mentor | Home | Projects | Daily Tasks | Students | Reviews | Events |
| Student mentor | Home | Mentoring | Reviews | My Work | Team Lead | Events |
| Admin | Dashboard | People | Projects | Reviews | Insights | Events |

### How work gets approved

1. A student submits a task or document.
2. The team lead checks it.
3. A mentor scores it and approves it.

Either reviewer can ask for changes. Every version and review is kept. Nobody reviews their own work.

## 6. Features that are finished

- **Accounts:** registration with approval, CSV import, admin editing of every detail, new passwords from the admin.
- **Teams:** members, team leads, student mentors and staff mentors. A promoted student gets the Team Lead tab within 30 seconds.
- **Projects:** objectives, dates, milestones, deliverables, team, health, timeline, completion and archive.
- **Tasks:** for one student or a group, with priority, due date, board, comments and proof files.
- **Weekly work:** weekly plan, student updates with feedback, and the team lead's project report.
- **Documents:** upload, versions, review and approval.
- **Blockers and meetings:** reporting, escalation, minutes and action items.
- **Events:** published by the admin to everyone or to chosen teams, with notifications and a list of who applied.
- **Insight:** dashboards, analytics, workload, calendar, search, CSV export, print, and an audit log.
- **Profiles:** photo, skills, GitHub and LinkedIn links, portfolio of approved work.
- **Screens:** light and dark mode, desktop and phone.

## 7. Where things are

```
backend/
  app/main.py                  starts the API
  app/core/                    settings, database connection, sign-in checks
  app/models/__init__.py       every database table
  app/api/v1/auth.py           login and registration
  app/api/v1/files.py          file downloads
  app/modules/student/         the student's own screens: tasks, updates, profile
  app/modules/tracker/         everything shared between people
    access.py                    who may see and change what  (start here)
    projects.py                  projects, teams, promotion, milestones, weekly plans
    work.py, workflow.py         tasks, documents and the review steps
    reports.py                   weekly project reports
    team.py                      blockers and meetings
    events.py                    events and who applied
    people.py                    accounts, performance, portfolio
    insight.py, metrics.py       dashboards, analytics, and how each number is worked out
    reminders.py                 due-date reminders
  app/load_track.py            loads the real list into the database
  data/amplified_track.json    the real list: students, mentors, projects
  alembic/versions/            changes to the database structure, 0001 to 0005
  tests/                       64 tests of the API

src/
  portals/student|mentor|admin/  tabs and pages of each portal
  modules/workspace/             screens shared by the three portals
    pages/                         one file per screen or group of screens
    components/                    board, timeline, dialogs, charts, review form
    api.ts                         reads and saves data
  modules/student/               the student's own screens
  pages/public/                  the public website
  pages/auth/                    login and registration
  layouts/DashboardLayout.tsx    the frame: tabs, search, notifications
  styles/globals.css             colours and fonts

scripts/portal.mjs             npm run portal
scripts/build.mjs              builds the three apps
docker-compose.yml             the PostgreSQL database
projects_mapping/              the two original documents
docs/                          all guides
```

### Other guides

| File | What it covers |
|---|---|
| [PROJECT_TRACKER.md](PROJECT_TRACKER.md) | Roles, rules, sample logins and how numbers are worked out |
| [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md) | All 27 tables and their columns |
| [API_CONTRACT.md](API_CONTRACT.md) | API endpoints |
| [INTEGRATION_GUIDE.md](INTEGRATION_GUIDE.md) | Settings, tests and how the parts connect |

## 8. Running it

1. Open Docker Desktop.
2. First time only: `npm install`, then copy `backend/.env.example` to `backend/.env`.
3. `npm run portal`

While `DEMO_MODE=true`, every account has the password `demo-password-123`. Sample logins are in [PROJECT_TRACKER.md](PROJECT_TRACKER.md).

| Task | Command |
|---|---|
| Back up the database | `docker compose exec -T db pg_dump -U portal portal > portal-backup.sql` |
| Test the API | `cd backend && pytest` |
| Test the web apps | `npm run test` (needs Node 22.22 or newer) |
| Build for hosting | `npm run build` makes `dist/`, `dist-mentor/` and `dist-admin/` |

## 9. Tests

| | Result |
|---|---|
| API tests, also run on PostgreSQL | 64 pass |
| Web app tests | 69 pass |
| Browser tests of the website | 48 pass, 6 fail. The 6 are older tests of the home page's photos, menu and header |

The main flows were also clicked through in a browser on a separate copy of the data: promotion, assigning, reviewing, admin changes, linked accounts and events.

## 10. What is left

### Information needed from the team

| | What | Why |
|---|---|---|
| 1 | Official `@kct.ac.in` email of every student and mentor | The current ones are placeholders. People cannot use Microsoft sign-in without the right address |
| 2 | Confirm Nivetha R, Hemalatha S, Keerthana N and Nandhini C | They mentor projects in the PDF but were not in the latest staff list. Their job titles are missing |
| 3 | Team lead for the Dry Waste and Wet Waste app | The document leaves it blank |
| 4 | Projects for Deivasri M and Prema D | They are in the track list but in no project |
| 5 | Sugarcane project team | The document says 8 members and lists 5 |
| 6 | Description of the Fodder Biotech project | The document leaves it blank |
| 7 | Semester start and end dates | The admin enters them with *Start the semester* |

### Must be done before students use it

| | Task |
|---|---|
| 1 | **Microsoft sign-in** with the college account. The college IT team has to register the app first |
| 2 | **Password safety** until then: let people change their password, and block repeated wrong attempts |
| 3 | **Turn off demo mode**, so the shared sample password and sample-login buttons are gone |
| 4 | **Hosting**: a server, HTTPS, and a separate address for each portal, with the admin one limited to the college network if possible |
| 5 | **Change the default database password** and the session secret |
| 6 | **Automatic backups** of the database and the uploaded files |
| 7 | **Commit the code to git.** None of the portal work has been committed yet |
| 8 | **Pilot** with one or two teams |

### Later

- Email notifications. Today they appear only inside the portal.
- Virus scan and shared storage for uploaded files.
- The public website still shows sample students, projects and events.
- The six older website tests need fixing.
- AI features from the workflow document: report summaries, risk detection and a document assistant.
- Support for more than one organization.
