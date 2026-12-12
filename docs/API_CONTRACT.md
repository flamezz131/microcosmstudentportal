# API contract

The FastAPI backend serves all three portals. With `DEMO_MODE=true` the live reference is at `/docs` on the API.

- Base URL: `VITE_API_BASE_URL` (default `http://127.0.0.1:8000/api/v1`). The student's own screens use `/student`; everything shared between people is listed under *Shared endpoints* below.
- Sign in: `POST /auth/login` with `{email, password, portal}`, where `portal` is `student`, `mentor` or `admin`. A wrong portal answers exactly like a wrong password (401). The token belongs to that portal.
- Auth: `Authorization: Bearer <JWT>`. The student is always taken from the token. **No student id is ever sent in a URL or body.**
- JSON field names are **camelCase** (use a Pydantic alias generator `to_camel`, `populate_by_name=True`).
- Dates are `yyyy-mm-dd`; timestamps are ISO 8601 UTC strings.
- Errors: HTTP status plus `{"detail": "Short message a student can read"}`. Used statuses: 401 not signed in, 403 not allowed, 404 not found (also used for records that belong to someone else), 409 rule broken, 422 bad input.
- The TypeScript source of truth for every shape is `src/modules/student/types/index.ts`.
- The business rules are in `src/modules/student/services/rules.ts` and are tested in `rules.test.ts` and `mockApi.test.ts`. The backend must apply the same rules.

## Shared task statuses (do not add or rename)

`assigned`, `in_progress`, `submitted`, `needs_changes`, `approved`, `blocked`, `overdue`

Student moves (everything else is refused with 409, `approved` with 403):

| From | Student may move to |
|---|---|
| assigned | in_progress, blocked |
| in_progress | blocked (and `submitted` only through a submission) |
| needs_changes | in_progress, blocked (and `submitted` through a re-submission) |
| blocked | in_progress |
| overdue | in_progress, blocked |
| submitted, approved | nothing (locked) |

`overdue` is derived: an `assigned` or `in_progress` task whose `dueDate` is before today is returned as `overdue`.
A submission is accepted only when the task is `in_progress`, `needs_changes` or (derived) `overdue`. It sets the task to `submitted` and progress to 100. The leader checks it first, then the mentor approves it; both can set `needs_changes` (see `PROJECT_TRACKER.md`).

## Student endpoints

| Method and path | Purpose | Body | Returns |
|---|---|---|---|
| GET `/student/dashboard` | Everything the home screen needs | | `DashboardData` |
| GET `/student/profile` | Own profile | | `StudentProfileData` |
| PUT `/student/profile` | Change `bio, headline, skills, interests, github, linkedin, phone` only | `ProfileUpdate` | `StudentProfileData` |
| GET `/student/projects` | Projects the student is mapped to | | `ProjectSummary[]` |
| GET `/student/projects/{id}` | One project, with milestones and own tasks | | `ProjectDetail` |
| GET `/student/tasks` | Own tasks | | `TaskSummary[]` |
| GET `/student/tasks/{id}` | One task with comments, submissions, reviews | | `TaskDetail` |
| PATCH `/student/tasks/{id}/status` | Change status and/or percent done | `{status?, progress?}` | `TaskDetail` |
| POST `/student/tasks/{id}/comments` | Add a comment (1 to 1000 chars) | `{text}` | `TaskDetail` |
| POST `/student/tasks/{id}/submissions` | Submit or re-submit work | `{note, evidenceLinks[]}` | `TaskDetail` |
| GET `/student/tasks/{id}/submissions` | Own submissions for a task | | `TaskSubmission[]` |
| GET `/student/milestones` | Milestones of the student's projects | | `Milestone[]` |
| GET `/student/progress/weekly` | Past weekly updates, newest first | | `WeeklyProgress[]` |
| POST `/student/progress/weekly` | Send a weekly update | `WeeklyProgressInput` | `WeeklyProgress` |
| GET `/student/progress/monthly` | Monthly summary worked out from weekly updates and tasks | | `MonthlyProgress[]` |
| GET `/student/events` | Events with the student's own `myStatus` | | `StudentEvent[]` |
| GET `/student/events/{id}` | One event | | `StudentEvent` |
| POST `/student/events/{id}/register` | Respond to an event | `{status, evidenceLinks[]}` | `StudentEvent` |
| GET `/student/notifications` | Own notifications, newest first (the screen polls every 30 s) | | `PortalNotification[]` |
| PATCH `/student/notifications/{id}/read` | Mark one as read | | `PortalNotification` |
| POST `/student/notifications/read-all` | Mark all as read | | 204 |
| GET `/student/reports` | Data for the printable individual report | | `StudentReport` |
| GET `/student/achievements` | Own achievements | | `StudentAchievement[]` |
| POST `/student/files` | Upload one proof file (multipart field `file`) | file | 201 `{id, name, size, link}` |
| GET `/files/{id}` | Download a proof file (any signed-in role, see rules) | | file as attachment |

Attach an uploaded file by putting its `link` (`portal-file:<id>/<name>`) in any `evidenceLinks` list, next to normal web links.

## Shared endpoints

Used by every portal. What each person may see or change depends on their role in the project (see `PROJECT_TRACKER.md`). Lists accept `scope`: `mentor` (projects I mentor), `lead` (the project I lead) or `mine` (my own work).

**Accounts**

- `POST` `/auth/login`: Sign in to one portal
- `POST` `/auth/register`: A student asks for an account (needs approval)
- `GET` `/auth/me`: The signed-in account
- `GET POST` `/meetings`
- `DELETE PUT` `/meetings/{meeting_id}`
- `GET` `/me`: Who I am, and the projects I lead, mentor and work in
- `GET POST` `/people`
- `GET` `/people/available`
- `GET PATCH` `/people/{person_id}`
- `POST` `/people/{person_id}/password`: a new temporary password (admin)
- `GET` `/people/{person_id}/portfolio`
- `GET` `/people/{person_id}/photo`
- `PUT` `/me/photo`: Set or remove my profile photo
- `POST` `/people/import`
- `POST` `/people/{person_id}/status`

**Projects and weekly tracking**

- `GET POST` `/projects`
- `POST` `/projects/start`: start every planned project (admin)
- `GET PATCH` `/projects/{project_id}`
- `POST` `/projects/{project_id}/complete`
- `POST` `/projects/{project_id}/archive`
- `POST` `/projects/{project_id}/members`
- `DELETE` `/projects/{project_id}/members/{user_id}`
- `POST` `/projects/{project_id}/milestones`
- `DELETE PUT` `/projects/{project_id}/milestones/{row_id}`
- `POST` `/projects/{project_id}/deliverables`
- `DELETE PUT` `/projects/{project_id}/deliverables/{row_id}`
- `GET` `/projects/{project_id}/weeks/{week}`
- `PUT` `/projects/{project_id}/weeks`
- `POST` `/weekly-updates/{entry_id}/feedback`
- `GET` `/projects/{project_id}/activity`
- `GET` `/project-reports`
- `GET` `/projects/{project_id}/report-numbers/{week}`
- `PUT` `/projects/{project_id}/report`
- `POST` `/project-reports/{report_id}/feedback`

**Tasks, documents and reviews**

- `GET` `/files/{file_id}`: Download a file
- `GET POST` `/tasks`
- `DELETE GET PATCH` `/tasks/{task_id}`
- `POST` `/tasks/{task_id}/comments`
- `POST` `/tasks/{task_id}/review`
- `GET POST` `/documents`
- `GET` `/documents/{document_id}`
- `POST` `/documents/{document_id}/versions`
- `POST` `/documents/{document_id}/review`
- `GET` `/reviews/queue`

**Blockers and meetings**

- `GET POST` `/issues`
- `PATCH` `/issues/{issue_id}`
- `PATCH` `/action-items/{item_id}`

**Events**

- `GET POST` `/events`: events for me; an admin publishes one
- `DELETE PUT` `/events/{event_id}`: an admin changes or cancels one
- Students answer with `POST /student/events/{id}/register`

**Dashboards and more**

- `GET` `/overview`
- `GET` `/analytics`
- `GET` `/calendar`
- `GET` `/search`
- `GET` `/notifications`
- `GET` `/notifications/unread`
- `POST` `/notifications/read-all`
- `PATCH` `/notifications/{notification_id}/read`
- `GET` `/audit-logs`

## Validation of student input

- Weekly update: `workCompleted` and `nextWeekPlan` at least 5 characters; `weekStart` is normalised to that week's Monday and may not be in the future; one update per project per week (409; `projectId` is optional); `hours` 0 to 80; links must start with `http://` or `https://`.
- Submission: `note` at least 5 characters; each evidence item is an `http(s)://` link **or** a `portal-file:` link to a file the same student uploaded (someone else's or made-up file links answer 422).
- Upload: types `.pdf .png .jpg .jpeg .webp .docx .xlsx .pptx .txt .csv`, at most 5 MB (`MAX_UPLOAD_MB`), not empty. The first bytes of the file must match its type (413 too big, 422 wrong type).
- Event response `status`:
  - `interested` or `registered`: event not started; `registered` also needs the registration deadline not passed.
  - `attended`: student is `registered` and the event has started.
  - `evidence_submitted`: student is `attended` (or already `evidence_submitted`) and at least one evidence link exists.
- Profile: `bio` up to 500 chars; `github` and `linkedin` start with `http(s)://`; name, email and roll number are never editable here.

## Security rules

1. Every query is filtered by the student id from the token. Another student's record answers **404**.
2. A student can never write `approved`, `needs_changes`, reviews, mentor comments, achievements or another person's data.
3. Validate every body with Pydantic. Never trust `status` or `progress` from the client without the move table above.
4. Notifications are created by the server when a mentor assigns, reviews or approves a task, when a due date or event deadline is near, or when an achievement is awarded.
5. Uploaded files are stored under a random name outside the web root (`UPLOAD_DIR`); the student's file name is cleaned and never used as a path. Only the owner, a leader or mentor who shares a project with them, or management can download (anyone else gets 404). Downloads are sent as attachments with `X-Content-Type-Options: nosniff`.
6. Log task status changes, submissions and event responses in `audit_logs`.
