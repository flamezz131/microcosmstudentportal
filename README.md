# Sustainability Intelligence portal

The public website and project portals for Sustainability Intelligence
(Microcosm · Kumaraguru Institutions).

It has a public website and three separate portals: **student**, **mentor** and **admin**. The portals share one FastAPI
server and one PostgreSQL database, which runs in Docker.

## Quick start

1. Open Docker Desktop.
2. First time only: `npm install`, then copy `backend/.env.example` to `backend/.env`.
3. `npm run portal`

| | |
|---|---|
| Website and student portal | http://127.0.0.1:5173 |
| Mentor portal | http://127.0.0.1:5174 |
| Admin portal | http://127.0.0.1:5175 |

## Guides

| File | What it covers |
|---|---|
| **[docs/PROJECT_DOCUMENTATION.md](docs/PROJECT_DOCUMENTATION.md)** | **Start here:** the whole project, technology, files and what is left |
| [docs/PROJECT_TRACKER.md](docs/PROJECT_TRACKER.md) | Portals, tabs, roles, limits, reviews and how numbers are worked out |
| [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) | The Docker database and every table |
| [docs/API_CONTRACT.md](docs/API_CONTRACT.md) | Endpoints and rules |
| [docs/INTEGRATION_GUIDE.md](docs/INTEGRATION_GUIDE.md) | How the parts connect, settings, tests and known gaps |

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui conventions (`cva` + `cn`, `components.json`) ·
Motion for React · React Router · Lucide · React Hook Form + Zod · Vitest · Playwright.

## Commands (run from this folder)

```powershell
npm install            # install dependencies (once)
npm run portal         # the API and the student, mentor and admin portals (see docs/PROJECT_TRACKER.md)
npm run dev            # web app only, in practice mode  → http://127.0.0.1:5173
npm run typecheck      # TypeScript
npm run lint           # ESLint
npm run test           # unit tests (Vitest)
npm run build          # production build → dist/
npm run test:e2e       # browser tests (Playwright, uses installed Microsoft Edge; builds must be current)
npm run check          # typecheck + lint + unit tests + build
```

**Windows tip:** run commands from a path with an uppercase drive letter (`D:\…`, as PowerShell does).
From `d:\…` Vitest can load the setup file twice and fail with *"failed to find the current suite"*.

**Before `npm run test:e2e`:** run `npm run build` first; Playwright serves `dist/` with `vite preview`.
If a stale preview server is still on port 4173 it is reused, so stop it first.

## Demo login (practice mode)

For the real portals with shared data, use `npm run portal`; see [docs/PROJECT_TRACKER.md](docs/PROJECT_TRACKER.md).

Go to `/login` and click **Fill student**. In practice mode sign-in is **simulated**: nothing leaves the browser and it is not security.
Practice mode has the student portal only. Mentors and admins have their own apps on other ports.

## Folder map

| Path | What it holds |
|---|---|
| `src/app/` | `App.tsx` (providers), `router.tsx`, `RequireSession.tsx` (sends signed-out visitors to the login page) |
| `src/layouts/` | `PublicLayout` (navbar, page transitions, footer), `AuthLayout`, `DashboardLayout` |
| `src/pages/public/` | Home, About, Programs, ProgramDetail, AmplifiedTracks, Students, StudentProfile, Achievements, Projects, ProjectDetails, Events, GetInvolved, Contact, Legal, NotFound |
| `src/pages/auth/`, `src/pages/dashboards/` | Login and registration; the student dashboard layout |
| `src/portals/` | The three apps: tabs and routes for student, mentor and admin |
| `src/modules/workspace/` | Screens shared by the three portals |
| `src/components/sections/home/` | The landing-page sections (Hero … FinalCTA) |
| `src/components/{cards,common,navigation,forms,auth,animations,ui}/` | Reusable building blocks |
| `src/data/` | **All website content** (see below) |
| `src/services/` | `content.ts` (mock data service), `auth.ts` (sign-in), `live.ts` (refreshes open screens after a save) |
| `src/lib/` | `env.ts`, `validation.ts` (Zod), `motion.ts`, `utils.ts`, `nav.ts` |
| `src/styles/globals.css` | Design tokens (Deep Ocean & Aqua colours, fonts, radii, shadows, keyframes) |
| `public/images/` | Web-optimized organization photos (registry: `src/data/images.ts`) |
| `tests/e2e/` | Playwright tests |

## Editing content

All text, numbers and images live in `src/data/`. Every record has `isDemo`; demo content shows a
**Demo** / **Illustrative** label on the site.

- **Verified** (supplied by the team): Microcosm Amplified Track; elephant conservation computer vision
  with the Lakshmi Mittal and Family South Asia Institute, Harvard University; the campus Sustainability
  Dashboard and its launch; Dairy CV; 13 projects; the recruitment poster (open domains, 12 Oct 2026
  orientation in CV Raman Hall).
- **Still demo / placeholder:** student profiles (fictional, initials avatars only), upcoming events,
  most metrics, impact-story quotes, contact details, social links, and some project descriptions.
  Review `src/data/*.ts` with the project leads before publishing.

### Photos
All photos are referenced through one registry, `src/data/images.ts`. Change a photo there and every page follows.

- **Organization photos** (`public/images/*.jpg`): resized copies (≤ 1600 px, JPEG q80) of
  `D:\sustainabilityAI\src\images\` and the Figma reference hero. Originals are untouched (13–22 MB,
  over the repo's 5 MB pre-commit limit). The real group photos are each used **once per page**
  (team photo: About section; dashboard launch: featured achievement), so the same people are not repeated.
  The e2e test "home page shows the organization photos…" fails if a group photo appears twice on `/`.
- **Temporary reference photos** (Unsplash URLs, written as `ref(...)` in the registry): hero, page headers,
  programs, projects, the login visual and several cards. Replace them with organization photos later:
  put the resized file in `public/images/` and point the registry key at `/images/<file>.jpg`.
  If a remote photo fails to load, a branded gradient is shown.

### Theme and motion
- Palette **Deep Ocean & Aqua**: tokens in `src/styles/globals.css` (`abyss` / `navy` / `tide` dark surfaces,
  `ocean` / `aqua` / `sky` / `glow` accents, `cloud` / `frost` light surfaces, `ink` / `muted` text) and
  `--brand-gradient` (aqua → blue). Use the tokens, not raw hex values, in components.
- Page change: a navy curtain wipe (`components/animations/PageTransition.tsx`); the scroll-to-top happens
  in `AnimatePresence onExitComplete` (`layouts/PublicLayout.tsx`) while the curtain covers the screen.
- Scroll progress bar, heading mask reveals (`SectionHeading`, `PageHeader`), hero aurora light,
  button shine, and a cursor spotlight on cards (`.spotlight` class + one listener in `lib/spotlight.ts`).
- Everything honours the OS "reduce motion" setting: no curtain, short fades only.

## Security notes

- The server decides who may see and change what (`backend/app/modules/tracker/access.py`). `RequireSession` in the web app only sends signed-out visitors to the login page.
- The mentor and admin portals are separate builds on their own addresses. Nothing in the student build mentions them.
- No `dangerouslySetInnerHTML` (blocked by ESLint); React escapes all rendered text.
- Forms are validated with Zod on the client; the backend must validate again.
