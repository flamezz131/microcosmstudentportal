# Sustainability Intelligence: portal-web

The public website and role-based portal **frontend** for Sustainability Intelligence
(Microcosm · Kumaraguru Institutions).

> **Independent of the model work.** This folder does not import, read or configure anything in
> `backend/`, `training/`, `models/`, `evaluation/`, `rag/` or `data/`. The fine-tuned Qwen model is
> integrated **later**, only through the FastAPI backend's HTTP API (see *Backend integration*).

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · shadcn/ui conventions (`cva` + `cn`, `components.json`) ·
Motion for React · React Router · Lucide · React Hook Form + Zod · Vitest · Playwright.

## Commands (run from `D:\sustainabilityAI\portal-web`)

```powershell
npm install            # install dependencies (once)
npm run dev            # dev server  → http://127.0.0.1:5173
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

## Demo login

Go to `/login`, choose a role, then click **Fill demo account** (or type the email shown, with any
8+ character password). Sign-in is **simulated**: nothing leaves the browser and it is not security.
Dashboards: `/student/dashboard`, `/mentor/dashboard`, `/admin/dashboard`.

## Folder map

| Path | What it holds |
|---|---|
| `src/app/` | `App.tsx` (providers), `router.tsx` (all routes), `RequireRole.tsx` (demo route guard) |
| `src/layouts/` | `PublicLayout` (navbar, page transitions, footer), `AuthLayout`, `DashboardLayout` |
| `src/pages/public/` | Home, About, Programs, ProgramDetail, AmplifiedTracks, Students, StudentProfile, Achievements, Projects, ProjectDetails, Events, GetInvolved, Contact, Legal, NotFound |
| `src/pages/auth/`, `src/pages/dashboards/` | Login gateway; the three role dashboards |
| `src/components/sections/home/` | The landing-page sections (Hero … FinalCTA) |
| `src/components/{cards,common,navigation,forms,auth,animations,ui}/` | Reusable building blocks |
| `src/data/` | **All website content** (see below) |
| `src/services/` | `content.ts` (mock data service), `auth.ts` (simulated auth), `apiClient.ts` (future backend) |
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

## Backend integration (later)

- Configure via `.env.local` (copy `.env.example`). `VITE_*` values are **public**; never put secrets there.
- Components only call `src/services/*`. To go live, replace the mock bodies in `services/content.ts`
  and `services/auth.ts` with `apiRequest()` calls (`services/apiClient.ts`; cookie sessions, no tokens in
  localStorage). Planned endpoints are listed in `plannedEndpoints`.
- The Qwen assistant will be reached only via the backend (`POST /api/v1/ai/chat`); the browser never
  talks to Ollama or holds model credentials.

## Security notes

- Simulated login and `RequireRole` are UX only. Real authentication, authorization (RBAC + scopes) and
  document filtering must be enforced by the FastAPI backend and PostgreSQL RLS.
- No `dangerouslySetInnerHTML` (blocked by ESLint); React escapes all rendered text.
- Forms are validated with Zod on the client; the backend must validate again.
