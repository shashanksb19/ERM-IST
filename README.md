# ERM Impact Significance Tool (IST)

## Setup

### 1. Azure App Registration (for Microsoft SSO)

1. Go to [portal.azure.com](https://portal.azure.com) → Azure Active Directory → App registrations
2. New registration: name **ERM IST POC**
3. Redirect URI: `http://localhost:5173/auth/callback` (Single-page application)
4. After creation: copy **Application (client) ID** → `AZURE_CLIENT_ID`
5. Certificates & secrets → New client secret → copy value → `AZURE_CLIENT_SECRET`
6. Copy **Directory (tenant) ID** → `AZURE_TENANT_ID`

---

### 2. Backend

```bash
# From project root
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate

pip install -r backend/requirements.txt

cp backend/.env.example backend/.env
# Edit backend/.env and fill in AZURE_CLIENT_ID, AZURE_CLIENT_SECRET, AZURE_TENANT_ID

uvicorn backend.main:app --reload --port 8000
```

API runs at: http://localhost:8000

The database (`ist.db`) is created automatically on first run and seeded with 3 demo users and 3 demo projects.

---

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at: http://localhost:5173

---

## Demo credentials (basic login)

Any email + any password works. Use one of the seeded accounts for the correct name to appear:

| Email | Name | Role |
|---|---|---|
| colin.miller@erm.com | Colin Miller | Admin |
| niki.paille@erm.com | Niki Paille | Owner |
| ankit.b@greychain.com | Ankit Bansal | Owner |

---

## Microsoft SSO flow

1. User clicks **Sign in with Microsoft** on the login page
2. Frontend calls `GET /api/auth/microsoft/url`
3. Backend builds Microsoft OAuth2 URL via MSAL and returns it
4. Frontend redirects to `login.microsoftonline.com`
5. Microsoft redirects back to `/auth/callback?code=...&state=...`
6. `AuthCallbackPage` calls `POST /api/auth/microsoft/callback` with `{ code, state }`
7. Backend exchanges code for tokens via MSAL, extracts user info, upserts user in DB, returns session token
8. Frontend stores token and user in `localStorage`, navigates to `/dashboard`

---

## Project structure

```
/
├── backend/
│   ├── main.py          FastAPI app entry point
│   ├── database.py      SQLAlchemy engine + session
│   ├── models.py        User + Project ORM models
│   ├── schemas.py       Pydantic request/response schemas
│   ├── seed_data.py     Idempotent seed (3 users, 3 projects)
│   ├── routers/
│   │   ├── auth.py      /api/auth/* endpoints
│   │   └── projects.py  /api/projects endpoints
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── api/client.js        Axios instance + named API functions
│   │   ├── pages/
│   │   │   ├── LoginPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   └── CreateProjectPage.jsx
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProjectCard.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── App.jsx              React Router v6 + ProtectedRoute
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
└── README.md
```
# IST-private-dev
# ERM-IST
