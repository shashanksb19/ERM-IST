# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

**Run the service locally:**
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Run all tests:**
```bash
pytest tests/
```

**Run a single test file:**
```bash
pytest tests/unit/test_user_schemas.py -v
```

**Run tests with coverage:**
```bash
pytest --cov=app tests/
```

**Run database migrations (local):**
```bash
USER_SERVICE_ENV=local bash scripts/run_flyway_migration.sh
```

**Docker Compose (local stack with PostgreSQL):**
```bash
docker-compose up
```

**Lint / format:**
```bash
ruff check app/ tests/
black app/ tests/
```

**Type check:**
```bash
mypy app/
```

## Architecture

### Service Overview

FastAPI microservice for Microsoft Azure AD (MSAL) OAuth SSO and JWT token management. It acts as an auth gateway — every authenticated request across the ERM platform goes through this service. URL prefix for all routes is `/user` (e.g. `/user/auth/login`, `/user/me`).

### Multi-Tenant Design

The service runs against multiple tenant databases simultaneously. Tenants (`vdr`, `erm`, `workbench`) each have their own PostgreSQL database and connection pool, initialized at startup. The `X-Platform` header on each request selects which tenant pool to use. Platform routing flows: `X-Platform header → get_platform_from_header() → AsyncTenantConnectionPools.get_pool(platform) → conn`.

Tenant DB configs are in `Settings.tenant_databases` (built from `VDR_DB_*`, `ERM_DB_*`, `WORKBENCH_DB_*` env vars). Each platform can also have its own MSAL Azure AD app registration (per-env overrides like `VDR_MSAL_CLIENT_ID_DEV`).

### Key Modules

- **`app/config/__init__.py`** — `Settings` (pydantic-settings). Loads secrets from AWS Secrets Manager first, then env vars, then `.env.local`. `get_settings()` returns a cached singleton. The env prefix is `USER_SERVICE_`.
- **`app/db/tenant_pools.py`** — `TenantConnectionPools` (sync) and `AsyncTenantConnectionPools` (async) class-level singletons initialized in `app/startup.py`. Each connection sets `search_path` to the tenant schema on creation.
- **`app/microsoft_sso/core/security.py`** — JWT creation/decoding, token blacklist (with a 120s process-local cache — NOT cross-worker). `create_access_token`, `create_refresh_token`, `decode_token`, `async_blacklist_token`.
- **`app/microsoft_sso/core/msal_client.py`** — MSAL client wrapper for Azure AD token acquisition.
- **`app/microsoft_sso/dao/async_user_dao.py`** — `AsyncUserDAO` and `AsyncTokenBlacklistDAO`, used by all endpoints. Sync `UserDAO` exists as fallback in `dao/user_dao.py`.
- **`app/microsoft_sso/endpoints/auth.py`** — OAuth flow endpoints: `/auth/login`, `/auth/callback`, `/auth/refresh`, `/auth/logout`, `/auth/search`, `/auth/search-erm`, `/auth/api-token` (automation), `/auth/litellm/credentials`.
- **`app/microsoft_sso/endpoints/me.py`** — `/me` (GET) and `/me/preferences` (PATCH), for the authenticated user's own profile.
- **`app/litellm/`** — LiteLLM admin client and per-user virtual key provisioning (lazy-created on first call to `/auth/litellm/credentials`).

### Auth Flow

1. `GET /user/auth/login?env=dev&platform=erm` → returns Microsoft OAuth URL with signed JWT state (platform embedded).
2. Microsoft redirects to `GET /user/auth/callback?code=...&state=...&env=dev` → exchanges code via MSAL, creates/updates user in the tenant DB, returns access token in response body; refresh token is set as `erm_refresh` httpOnly cookie (scoped to `/user/auth`).
3. `POST /user/auth/refresh` reads `erm_refresh` cookie, validates the refresh token, runs "Linked Refresh" (validates MSAL session is still live), rotates the refresh token.
4. `POST /user/auth/logout` blacklists tokens and performs family revocation (all sessions for that user become invalid via `revoked_before` timestamp in the DB).

### Token Security Notes

- Refresh tokens are delivered exclusively via `erm_refresh` httpOnly cookie (not response body). Access tokens are in the response body.
- Refresh token reuse triggers family revocation (OWASP pattern): the entire user's token family is killed.
- The in-process blacklist cache has a **120-second TTL** and is **not cross-worker**. Blacklisting on one uvicorn worker doesn't instantly propagate to others.
- Role resolution (`_normalize_roles`) runs at callback time: Azure AD roles → fallback to `["User"]` if empty, with allowlist for bootstrap admins via `USER_SERVICE_FORCE_ADMIN_ROLE_EMAILS`.

### Database Migrations

Migrations use Flyway. Migration scripts are in `migrations/flyway/`. **Never enable auto-migration in the container** (`docker-entrypoint.sh`'s auto-migration block is intentionally disabled). The only correct apply path is `scripts/run_flyway_migration.sh` — in CD this runs as a Helm pre-install Job. See `RUNBOOK.md` for multi-tenant failure recovery.

### Security Conventions

- Response bodies never echo raw exception text or driver errors (R08 pattern throughout `main.py`).
- Email addresses are redacted in application logs via `redact_email_for_log()`; plaintext emails only appear in `AUDIT_LOGGER` (`audit.user_search`) for forensic compliance.
- `safe_query_str` dependency rejects C0 control chars on query parameters.
- `safe_errors` strips the `input` field from Pydantic validation errors before returning to clients.
- CORS `allow_origins` is an explicit allowlist — `allow_credentials=True` is incompatible with `allow_origins=["*"]`.

### Configuration Precedence

Settings priority (highest first): constructor args → AWS Secrets Manager → env vars → `.env.local` → dotenv. In local dev, `USER_SERVICE_ENV=local` triggers `.env.local` loading. In deployed environments, AWS Secrets Manager provides `USER_SERVICE_JWT_SECRET_KEY` and `USER_SERVICE_LITELLM_ADMIN_KEY`.

### Test Structure

- `tests/unit/` — Pure unit tests, no DB or HTTP. FastAPI `TestClient` with dependency overrides is the standard pattern for endpoint tests.
- `tests/integration/` — Endpoint tests using TestClient with overridden `get_current_user` and `get_async_db_connection` dependencies (no real DB required).
- `tests/migrations/` — Migration-specific tests.
- `tests/litellm/` — LiteLLM client/DAO tests.
- `tests/security/` — Security-focused tests (e.g. user search enumeration).
