# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Dev Commands

### Backend
Run all backend commands from the **project root** (`IST/`), not from `backend/`. The package uses relative imports and must be invoked as a module.

```bash
# Activate virtualenv
source venv/bin/activate

# Start with hot-reload
uvicorn backend.main:app --reload --port 8000

# Reset database (drop all data, re-seed on next start)
rm ist.db

# Verify DB + seed without starting server
python3 -c "from backend.database import init_db, SessionLocal; from backend.seed_data import seed_data; init_db(); db = SessionLocal(); seed_data(db); db.close(); print('OK')"
```

### Frontend
```bash
cd frontend
npm run dev        # dev server at http://localhost:5173
npm run build      # production build (use to check for errors)
npm run lint       # ESLint
npm run preview    # preview production build
```

There are no automated tests. `npm run build` is the primary correctness check.

---

## Architecture

### Backend (`backend/`)

FastAPI app structured as a Python package. Entry point is `backend/main.py`.

| File | Purpose |
|---|---|
| `database.py` | SQLAlchemy engine, `SessionLocal`, `Base`, `get_db()` dep, `init_db()` |
| `models.py` | `User` and `Project` ORM models |
| `schemas.py` | Pydantic v2 request/response models — includes `SmeEntry` |
| `seed_data.py` | Idempotent seed — 6 users, 3 projects (checks before inserting) |
| `routers/auth.py` | `/api/auth/*` — basic login + Microsoft MSAL OAuth2 |
| `routers/projects.py` | `/api/projects` CRUD |

**Auth model:** No real JWT. Tokens are the string `mock-jwt-{user_id}`. The `/api/auth/me` endpoint parses the user ID directly from this string. Microsoft SSO uses real MSAL `ConfidentialClientApplication`; the auth code flow state is stored in a module-level dict (`_auth_flows`) keyed by OAuth state param.

**`progress_pct`** is a computed field added at query time in `routers/projects.py`, not stored in the DB: `draft→10, in_review→55, active→75`.

**CORS** is locked to `http://localhost:5173`. Change in `main.py` if the frontend port changes.

**Database** (`ist.db`) is created at startup via `lifespan` and auto-seeded. Delete `ist.db` to reset to seed state.

### Project model fields

| Field | Type | Notes |
|---|---|---|
| `name` | String | Required |
| `project_number` | String (unique) | Required |
| `client_name` | String (nullable) | Client organisation |
| `sharepoint_url` | String (nullable) | For future AI ingestion |
| `country` | String | Regional label e.g. "ANZ (Australia & New Zealand)" |
| `jurisdiction` | String | "canada" or "international" — derived from country in UI |
| `industry` | String | From INDUSTRIES dropdown |
| `sub_industry` | String (nullable) | Typeahead, filtered by industry |
| `description` | String (nullable) | Max 300 chars enforced in UI |
| `date_open` / `draft_due` / `filing_date` | Date (nullable) | ISO date |
| `pic_name` | String | Partner in Charge |
| `pm_name` | String | Project Manager |
| `ia_lead_name` | String (nullable) | ESIA Owner / IA Lead |
| `smes` | JSON | List of `{name, discipline}` objects |
| `phases` | JSON | List of phase name strings |
| `sync_to_report_builder` | Boolean | Default False |
| `status` | String | "draft" \| "active" \| "in_review" |

### Frontend (`frontend/src/`)

Plain React 19 + JSX. No TypeScript. No Redux. No component library.

```
api/client.js       Axios instance (baseURL: localhost:8000/api) + auth interceptor
App.jsx             React Router v6 routes + ProtectedRoute + AuthCallbackPage
pages/              LoginPage, DashboardPage, CreateProjectPage, ProjectPage
components/         Navbar, ProjectCard, StatusBadge
```

**Routing:**
- `/` → LoginPage (split-screen: dark green branding left, white login right)
- `/auth/callback` → AuthCallbackPage (Microsoft OAuth redirect handler)
- `/dashboard` → DashboardPage (project cards grid + Pending Approvals sidebar)
- `/create-project` → CreateProjectPage (single white card, 5 sections, "Generate Project" CTA)
- `/project/:id` → ProjectPage (11-step workflow sidebar + 4 functional pages)

**Auth state:** `localStorage.getItem("ist_token")` and `localStorage.getItem("ist_user")` (JSON-stringified `LoginResponse`). Sign-out clears both keys.

**API client** (`src/api/client.js`) attaches the token as `Authorization: Bearer <token>` on every request via an Axios request interceptor. Exports: `login`, `getMicrosoftAuthUrl`, `microsoftCallback`, `getMe`, `getProjects`, `getProject(id)`, `createProject`.

---

## Design System

The UI uses a **light theme** with a **dark forest green** brand accent. All colors are written as Tailwind arbitrary values — there is no semantic abstraction layer.

| Token | Value | Where used |
|---|---|---|
| Page background | `#F5F7F8` | All page `min-h-screen` wrappers |
| Navbar / hero bg | `#0B2318` | Navbar, login page left panel |
| Primary teal | `#00C898` | Buttons, focus rings, progress bars, approved state |
| Teal hover | `#00b386` | Button hover |
| Dark navy text | `#0C3547` | Headings, card titles, body text |
| Card surface | `white` | All section cards |
| Card border | `gray-200` / `#E5E7EB` | Card outlines |
| Muted text | `gray-400` / `gray-500` | Labels, secondary text |

**Project page design tokens** (inline styles, not Tailwind):

| Token | Value |
|---|---|
| Teal | `#1D9E75` |
| Amber | `#BA7517` |
| Red | `#A32D2D` |
| Border | `#E2E8F0` |
| Background | `#F8F9FA` |

**Standard input class** (reused across forms):
```
bg-white border border-gray-300 text-[#0C3547] rounded-lg px-3 py-2 text-sm w-full
focus:outline-none focus:border-[#00C898] focus:ring-1 focus:ring-[#00C898]
placeholder:text-gray-400
```

**ERM logo** is a 36-ray SVG sunburst (inline, no image file). Defined in `Navbar.jsx`, `LoginPage.jsx`, and `ProjectPage.jsx`. `centerFill` prop lets it adapt to different backgrounds.

**Progress bar gradient:** `linear-gradient(to right, #1B4332, #34D399)`

**No `<form>` elements** anywhere in the React code — all form submissions use `div` + `onClick`.

---

## Key Flows

### Microsoft SSO
1. Frontend calls `GET /api/auth/microsoft/url` → backend generates MSAL auth code flow, stores it in `_auth_flows[state]`, returns `auth_uri`
2. Browser redirects to Microsoft
3. Microsoft redirects to `/auth/callback?code=...&state=...`
4. `AuthCallbackPage` calls `POST /api/auth/microsoft/callback` with `{ code, state }`
5. Backend retrieves stored flow by `state`, calls `acquire_token_by_auth_code_flow`, upserts user, returns `LoginResponse`

**Azure env vars required** (in `backend/.env`): `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `AZURE_TENANT_ID`, `REDIRECT_URI`. Without these, only basic login works.

### Basic Login
`POST /api/auth/login` accepts any email + any password. Creates user if not found. Returns `mock-jwt-{id}`.

---

## Project Page Workflow (ProjectPage.jsx)

The project page has a left sidebar with 11 numbered workflow steps and a main content area. Navigation is purely client-side (React state), no URL params for the active step.

| Step | Label | Status | Implementation |
|---|---|---|---|
| 1 | Project Setup | Approved | Read-only project detail summary |
| 2 | Project Activities | Approved | Activity library table + confirmed activities by phase |
| 3 | Resources | Approved | 4 resource column cards (Physical/Biological/Biophysical/Social) |
| 4 | Interaction Matrix | Approved | Activity × resource matrix with filter pills |
| 5 | Methodology | Pending Approval | Duration/frequency defs + magnitude + significance matrices |
| 6–11 | Various | Not Started | Locked placeholder |

All workflow data (activities, resources, matrix cells, methodology) is **frontend-only state** in `ProjectPage.jsx` — not persisted to the backend.

---

## Pending Approvals / Audit Log

Both are **frontend-only state** in `DashboardPage.jsx` — not persisted to the backend. `INITIAL_APPROVALS` and `INITIAL_AUDIT_LOG` are hardcoded arrays converted to `useState`. Approve/suggest-changes actions mutate this local state and prepend entries to the audit log.
