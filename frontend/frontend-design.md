# GreyChain Frontend — Claude Code Guide

## Project Overview

Enterprise-grade React application for GreyChain's Environmental Risk Management (ERM) platform. Features AI-powered report generation, knowledge base chat, project management, and real-time collaboration infrastructure.

---

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Framework | React + TypeScript | 19.2 / ~5.9 (strict) |
| Bundler | Vite | 7.2 |
| State | Redux Toolkit + Redux-Persist | 2.11 / 6.0 |
| Routing | React Router DOM | 7.9 |
| UI Library | Ant Design | 5.28 |
| Rich Text | TipTap | 3.20 |
| Charts | Recharts | 3.8 |
| HTTP | Axios (3 instances) | 1.13 |
| Styles | SCSS + CSS Custom Properties | — |
| Testing | Vitest + Playwright | 4.0 / 1.60 |

**No Tailwind.** Do not add Tailwind classes. All styling goes through SCSS + CSS variables + Ant Design overrides.

---

## Directory Structure

```
src/
  components/          # Feature-domain components (PascalCase dirs)
  pages/               # Route-level page containers
  layout/
    app/               # AppLayout — sidebar + header wrapper
    auth/              # AuthLayout — login/callback wrapper
  routes/
    persistLogin/      # Token bootstrap guard
    protectedRoute/    # Auth-required guard
  store/               # Redux slices by domain
  services/            # Axios API clients + service functions
  shared/              # constants.ts, images.ts, helpers, hooks, types
  hooks/               # Custom React hooks
  types/               # TypeScript type definitions
  mocks/               # Dev/test mocks
```

---

## Design System

### Color Palette

All colors are CSS custom properties defined in `src/index.scss` `:root` and `/public/assets/scss/variables.scss`.

```scss
/* Brand greens */
--primary: #012c12              /* Dark green — primary brand */
--primary-green: #019a20        /* Mid green — success / accent */
--primary-btn-bg: #00ffbe       /* CTA button background (cyan-green) */
--primary-btn-hover-bg: #00e5aa /* CTA hover state */
--text-dark-green: #0a2b14      /* Darkest text on green */
--text-muted-green: #657a6b     /* Secondary/muted text */

/* Neutrals */
--white: #ffffff
--text-light: #ffffff
--text-dark: #000000
--grey: #c4c4c4
--white-smoke: #f5f5f5

/* Surfaces */
--modal-bg: #F7F9F7
--modal-border: #d3dfd48c
--input-border: #d3dfd4d9
--border-color: #D3DFD4

/* Semantic */
--info-color: #007a8e
--danger-color: #c10007
--warning-color: #f8a815
--success-color: #019a20

/* Phase 8 Validation tokens */
--val-primary: #16A34A
--val-cta-accent: #00FFBE
--val-badge-green: #05DF72
--val-warning-orange: #FE9A00
--val-diff-yellow: #FEE685
--val-diff-green-bg: #DCFCE7
```

**Rule:** Always use CSS variables, never hardcode hex values in component SCSS.

### Typography

- Font family: `"Figtree", sans-serif` (loaded as custom font in `/public/assets/fonts/`)
- Base size: 12px paragraph / body text
- Default weight: 400
- Common sizes: 10px, 12px, 14px, 16px, 18px, 20px, 22px

### Spacing

- Gaps and padding in 5px increments (5, 10, 15, 20px)
- Common border-radius:
  - `var(--border-radius)` = 3px (default)
  - `var(--border-radius-5)` = 5px

### Scrollbar

```scss
::-webkit-scrollbar { width: 5px; }
::-webkit-scrollbar-thumb { background: #c4c4c4; }
::-webkit-scrollbar-track { background: #f5f5f5; }
```

---

## Component Conventions

### File Structure

Each component lives in its own directory with colocated styles and tests:

```
components/
  deleteModal/
    DeleteModal.tsx        ← component
    DeleteModal.scss       ← colocated styles
    __tests__/
      DeleteModal.test.tsx
```

- **Component files:** PascalCase (`DeleteModal.tsx`)
- **Style files:** Match component name exactly (`DeleteModal.scss`)
- **Hook files:** camelCase with `use` prefix (`useChat.ts`)
- **Service files:** camelCase (`knowledgeAIChat.ts`)
- **Interface files:** `*.interface.ts` inside `store/` subdirs

### Props Pattern

Define props as a TypeScript interface at the top of the file, before the component:

```typescript
interface DeleteModalProps {
  isOpen: boolean;
  modalTitle: string;
  handleCancel: () => void;
  handleRemove: () => void;
  isLoading?: boolean;
  message?: string;
  buttonText?: string;
  danger?: boolean;
}

const DeleteModal = ({
  isOpen,
  modalTitle,
  handleCancel,
  handleRemove,
  isLoading,
  message,
  buttonText = "Remove",
  danger = true,
}: DeleteModalProps) => { ... };
```

### Import Order

1. External libraries (`react`, `antd`, `react-router-dom`, `react-redux`)
2. Store and services (`../../store`, `../../services/...`)
3. Shared utilities and constants (`../../shared`)
4. Local components
5. SCSS styles (always last)

```typescript
import { Modal, Button } from "antd";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { someAction } from "../../store/someSlice";
import { someService } from "../../services/someService";
import { PATHS, IMAGES } from "../../shared";
import ChildComponent from "../childComponent/ChildComponent";
import "./ComponentName.scss";
```

---

## Styling Rules

### SCSS Pattern

- Every component gets its own `.scss` file — no global utility classes in component files
- Use the component's root class as the BEM block, nest selectors inside it
- Override Ant Design components via the parent class:

```scss
.delete-modal {
  .ant-modal-title {
    font-size: 16px;
    color: var(--text-dark-green);
  }

  .delete-content {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
}
```

### Global Utility Classes (use these, don't reinvent them)

Defined in `src/index.scss`:

```scss
.primary-btn          /* CTA button — cyan-green bg, bold text */
.secondary-btn        /* Outlined button */
.transparent-btn      /* No background */
.w-100                /* width: 100% */
.d-flex               /* display: flex */
.align-items-center   /* align-items: center */
.gap-5                /* gap: 5px */
.text-center          /* text-align: center */
```

### Ant Design Overrides

Override Ant Design styles at the global level in `src/index.scss`, scoped to the parent component class where possible. Do NOT use `:global()` inside component SCSS files — add global Ant Design overrides to `src/index.scss`.

### Animations

```scss
/* Fade-in for tab/page transitions */
@keyframes rg-tab-fadein {
  from { opacity: 0; }
  to   { opacity: 1; }
}

/* Always add reduced-motion guard */
@media (prefers-reduced-motion: reduce) {
  .animated-element { animation: none; }
}
```

---

## Icon System

Icons use an **SVG mask-image technique** — not font icons, not inline SVG.

```tsx
// In JSX:
<i className="erm-icon home" />
<i className="erm-icon chat" />
<i className="erm-icon projects" />
```

```scss
/* In icons.scss — how it works */
.erm-icon {
  display: inline-block;
  mask-size: contain;
  mask-position: 50% 50%;
  mask-repeat: no-repeat;
  background: currentColor;   /* color controlled by CSS color property */
}
.erm-icon[class*="home"] {
  mask-image: url(/assets/icons/home.svg);
}
```

**To add a new icon:** Place the SVG in `/public/assets/icons/` and add the mask-image rule to `/public/assets/scss/icons.scss`.

---

## State Management

### Redux Slice Anatomy

```typescript
// store/myFeature/myFeature.slice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface MyFeatureState {
  items: Item[];
  isLoading: boolean;
}

const initialState: MyFeatureState = {
  items: [],
  isLoading: false,
};

const myFeatureSlice = createSlice({
  name: "myFeature",
  initialState,
  reducers: {
    setIsLoading(state, { payload }: PayloadAction<boolean>) {
      state.isLoading = payload;
    },
    setItems(state, { payload }: PayloadAction<Item[]>) {
      state.items = payload;
    },
  },
});

export const { setIsLoading, setItems } = myFeatureSlice.actions;
export default myFeatureSlice.reducer;
```

### Persisted vs. Non-persisted State

- Most slices are **persisted** to `localStorage` via `redux-persist` (key: `"erm-frontend"`)
- Feature-flag slices (e.g., `analyserFeatures`) are **NOT persisted** — they fetch fresh from the backend on every load
- Add new slices to the `whitelist` in `store/store.ts` only if they need persistence

### Selectors

```typescript
// In components — always type the selector
const isLoading = useSelector((state: RootState) => state.myFeature.isLoading);
```

---

## API Layer

### Three Axios Instances (defined in `src/services/apiClients.ts`)

| Instance | Base URL | Use |
|----------|----------|-----|
| `ragApi` | `configs.BASE_URL` | Main AI/chat endpoints |
| `userPermissionApi` | `configs.SERVICE_BASE_URL` | Auth, user, permissions (httpOnly cookie) |
| `ingestionApi` | `configs.INGESTION_BASE_URL` | File ingestion / document processing |

All three have automatic 401 → token refresh interceptors with a singleton lock to prevent race conditions.

### Service Function Pattern

```typescript
// src/services/myFeature.ts
import { get, post } from "./apiClients"; // helper wrappers
import { store } from "../store/store";
import { setIsLoading, setItems } from "../store/myFeature/myFeature.slice";
import { toast } from "react-toastify";

export const getItems = async (projectId: string) => {
  try {
    store.dispatch(setIsLoading(true));
    const res = await get(ragApi, `/projects/${projectId}/items`);
    store.dispatch(setItems(res.data));
    return res;
  } catch (error: any) {
    toast.error("Failed to load items. Please try again");
    return error;
  } finally {
    store.dispatch(setIsLoading(false));
  }
};
```

### Streaming (SSE)

Use `fetchWithAuthRetry` from `apiClients.ts` for Server-Sent Events endpoints — it handles token refresh and retry on 401.

---

## Routing

### Paths

All routes are defined as an enum in `src/shared/constants.ts`:

```typescript
enum PATHS {
  home = "/",
  chat = "/chat",
  login = "/login",
  authCallback = "/callback",
  projects = "/projects",
  projectDetails = "/project-details",
  reportGenerator = "/report-generator",
  reportDashboard = "/report-dashboard",
  // ...
}
```

Always import from `PATHS` — never use string literals for routes.

### Route Guards

- `PersistLogin` — outer guard; bootstraps auth tokens from httpOnly cookie before rendering
- `ProtectedRoute` — requires authentication; redirects to `/login` if not authenticated
- `AppLayout` — wraps all authenticated routes with sidebar + header

---

## Forms

Forms use **Ant Design Form** components with controlled state (no Formik, no React Hook Form):

```typescript
interface IFormValues {
  name: string;
  description: string;
}

const [formValues, setFormValues] = useState<IFormValues>({
  name: "",
  description: "",
});

// In JSX:
<Form layout="vertical">
  <Form.Item label="Name" required>
    <Input
      value={formValues.name}
      onChange={(e) => setFormValues({ ...formValues, name: e.target.value })}
      maxLength={500}
      placeholder="Enter name"
    />
  </Form.Item>
</Form>
```

---

## Ant Design Usage

- **Modals:** Always set `centered`, `maskClosable={false}`, and explicit `width`
- **Buttons:** Use `type="primary"` for CTA actions, or apply `.primary-btn` class for custom-styled buttons
- **Table/Select dropdowns:** Customize via `dropdownClassName` or parent class SCSS overrides
- **DatePicker:** Use Dayjs as the date library (already configured in `main.tsx`)
- **Notifications/Toasts:** Use `react-toastify` (`toast.success`, `toast.error`), not Ant Design's notification API

---

## Error Handling

### API Errors

- Every service function wraps calls in `try/catch/finally`
- User-visible errors → `toast.error(...)` from `react-toastify`
- 403 typed errors (e.g., `NOT_PROJECT_ADMIN`, `SELF_MUTATION`) are handled in the Axios interceptor in `apiClients.ts` — do not re-handle them in service functions

### Component Errors

- Root error boundary: `RouteErrorFallback` registered on the root `<Route>` in `App.tsx`
- Use React Error Boundaries for isolated feature areas that should not crash the whole page

### Loading States

- Dispatch `setIsLoading(true/false)` from Redux slices to track async states
- Show `<Spin />` or skeleton components while loading — do not show empty states until load is confirmed finished

---

## Rich Text Editor (TipTap)

The editor is in `src/components/reportGenerator/richTextEditor/RichTextEditor.tsx`. Extensions include: StarterKit, Underline, TextAlign, Link, Color, Highlight, Table, TaskList, Image, and more.

```typescript
const editor = useEditor({
  extensions,
  content,           // HTML string
  editable,          // boolean
  onUpdate: ({ editor }) => onUpdate?.(editor.getHTML()),
});
```

Return value is always **HTML string** — do not return Markdown from this editor.

---

## Testing

- **Unit/Integration:** Vitest + `@testing-library/react`
  - Test files live in `__tests__/` subdirectory next to the component
  - Name: `ComponentName.test.tsx`
- **E2E:** Playwright (`playwright/` directory)
- Run tests: `npm run test`

---

## Common Pitfalls

1. **No Tailwind** — never add Tailwind classes; use SCSS + CSS variables
2. **No hardcoded colors** — always use `var(--color-name)`
3. **No hardcoded routes** — always use `PATHS` enum
4. **Axios instance choice matters** — use `userPermissionApi` for anything auth/permission-related (it needs `withCredentials: true` for the httpOnly refresh cookie)
5. **Redux-Persist whitelist** — if you add a new slice that should survive page refresh, add it to the `whitelist` in `store/store.ts`
6. **TipTap collaboration is disabled** — the Yjs/Y-Websocket infrastructure exists but is intentionally not wired up; do not enable it without explicit instruction
7. **Icons via CSS mask** — do not add `<svg>` inline or import SVG as React component; use the `erm-icon` class system
8. **Toast for errors, not Ant Design notification** — the project standardized on `react-toastify`
