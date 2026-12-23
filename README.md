# BuildWise — Construction Cost Estimation & Project Planning (MERN)

**Live Frontend:** https://build-wise-mern-project.vercel.app/

BuildWise is a full-stack TypeScript **MERN** web application for estimating residential, villa/duplex, and commercial construction costs, generating itemized Bills of Quantities (BOQ), comparing quality tiers, exporting 2-page PDF proposals, and managing cloud-synced projects (with automatic `localStorage` guest fallback).

---

## Features (Grounded in Code)

- **Hero Quick Estimator (`/`):** Interactive drag-or-type `ScrubField` (`src/components/reactbits/ScrubField.tsx`), rolling `Counter` rupee total, custom accessible `Select` dropdowns (`src/components/common/Select.tsx`), scroll-triggered `CountUp` stats (`500+`, `20+`, `100%`), `SpotlightCard` highlights, and 1-click carry-over into `/calculator`.
- **Deterministic BOQ Cost Calculator (`/calculator`):** Computes total cost, duration bucket (`6–24` months), material quantities (`Cement`, `Steel`, `Bricks`, `Sand`, `Aggregate`, plus `Plumbing, Electrical & Hardware` lump sum), and `Basic`/`Standard`/`Premium` side-by-side tier comparison using `shared/domain.ts` and `shared/estimator.ts`. Supports `1–5` floors, `Tier 1 (Metro)` / `Tier 2 (City)` / `Tier 3 (Town)` multipliers, optional `5%` contingency buffer, and optional custom `₹/sq.ft` rate override.
- **Visualizations & Proposal PDF:** Theme-aware `Chart.js` Cost Distribution Pie & ₹-scaled Material Cost Breakdown Bar charts (`src/components/calculator/CostPieChart.tsx`, `MaterialBarChart.tsx`) plus dynamic-import 2-page PDF export (`jsPDF` + `jspdf-autotable` in `DownloadPDF.tsx`) with `isGenerating` double-click protection and `DESIGN.md` obsidian (`[24, 23, 21]`) / terracotta (`[204, 91, 43]`) banner and table header colors.
- **AI Scope & Budget Advisor (`/calculator`):** Parses natural-language project briefs (`"1800 sq ft G+1 duplex villa in Ranchi within 65 lakh"`) deterministically via regex (`shared/advisor.ts`), suppresses `parsedBrief` when explicit `input` is supplied (so extracted tags always match the computed estimate), checks budget headroom/overage, offers up to 4 verified optimization scenarios with 1-click apply, optionally adds a Gemini narrative (`GEMINI_API_KEY`) via `POST /api/advisor/analyze`, and falls back to running the same deterministic engine locally if the API is offline.
- **Portfolio, Services & Gallery (`/about`, `/services`, `/projects`, `/gallery`):** Category-filtered case studies, keyboard-accessible lightbox (`Escape`, `ArrowLeft`, `ArrowRight`), and `"Estimate Similar"` query-string calculator prefill.
- **Cloud Workspace & Guest Fallback (`/login`, `/dashboard`, `/contact`):** HTTP-only JWT cookie auth, owner-scoped project CRUD, server-recomputed estimate saving (ignoring tampered client totals), sequential local-draft-to-cloud sync, saved estimate cost bar chart, and persisted contact inquiries. When signed out or offline, saving falls back cleanly to browser `localStorage` (up to `10` items).
- **Light / Dark / System Theming:** Pre-paint script in `index.html`, `ThemeContext.tsx`, `ThemeToggle.tsx` (desktop header + mobile drawer), `@theme inline` CSS tokens in `src/index.css`, and theme-aware `Select`, `Chart.js`, and toast notifications.

---

## Architecture Overview

```text
shared/  (domain.ts, estimator.ts, advisor.ts, schemas.ts)
   ├── consumed by src/ (React 19 + Vite 8 + Tailwind v4 SPA)
   └── consumed by server/ (Express 5 + Mongoose 9 API bundled via esbuild)
```

- **Frontend (`src/`):** React 19, TypeScript 6, Vite 8, Tailwind CSS v4, React Router v7 (lazy routes), TanStack Query v5, React Hook Form + Zod v4, Chart.js (`react-chartjs-2`), `jsPDF` + `jspdf-autotable`, Framer Motion, React Toastify, Lucide React.
- **Shared Core (`shared/`):** Pure TypeScript domain constants, BOQ math, brief parser/advisor, and Zod schemas shared identically by client and API.
- **Backend (`server/`):** Node.js, Express 5, TypeScript, Mongoose 9 (MongoDB), HTTP-only JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `esbuild`, `tsx`.
- **Testing & CI:** Vitest (unit + `shared/` tests at root; Supertest + `mongodb-memory-server` API tests in `server/`), Playwright E2E (`e2e/smoke.spec.ts`), GitHub Actions (`.github/workflows/ci.yml`).
- **Docs:** [`DESIGN.md`](./DESIGN.md), [`PROJECT_STATUS.md`](./PROJECT_STATUS.md).

---

## Repository Layout

```text
Buildwise/
├── .github/workflows/ci.yml     # Client + Playwright E2E + Server CI jobs
├── docs/                        # Technical review notes (e.g. BUG_REVIEW.md)
├── e2e/smoke.spec.ts            # Playwright E2E smoke tests (runs against vite preview)
├── shared/                      # Isomorphic domain constants, BOQ engine, advisor & Zod schemas
├── src/
│   ├── assets/images/           # Optimized WebP architectural imagery
│   ├── components/              # calculator/, common/, home/, reactbits/
│   ├── context/                 # AuthContext.tsx, ThemeContext.tsx
│   ├── layouts/                 # MainLayout.tsx
│   ├── pages/                   # Home, About, Services, Projects, Gallery, Calculator, Contact, Dashboard, Login, NotFound
│   ├── routes/                  # Lazy-loaded AppRoutes.tsx
│   ├── services/                # api.ts, buildwiseApi.ts
│   └── utils/                   # constants, estimator/schemas re-exports, history, theme, unit tests
├── server/
│   ├── src/
│   │   ├── config/              # env.ts, db.ts
│   │   ├── middleware/          # auth.ts, validate.ts, errorHandler.ts
│   │   ├── models/              # User.ts, Project.ts, Estimate.ts, Inquiry.ts
│   │   ├── routes/              # auth, projects, estimates, inquiries, advisor
│   │   ├── services/            # llmAdvisor.ts (optional Gemini narrative)
│   │   └── __tests__/           # api.test.ts (Supertest + mongodb-memory-server)
│   └── .env.example
├── .env.example                 # Optional frontend VITE_API_URL template
├── render.yaml                  # Render deployment blueprint for server/
└── vercel.json                  # Vercel SPA rewrites (excluding /api/*)
```

---

## Local Setup

### 1. Install Dependencies

Requires Node.js 22 (matching `.github/workflows/ci.yml`). MongoDB is optional for guest-only calculator usage and automated tests (`mongodb-memory-server`).

```bash
git clone https://github.com/bugfreepranav/BuildWise-MERN-Project.git
cd BuildWise-MERN-Project

npm ci
npm --prefix server ci
```

### 2. Environment Variables (Names & Placeholders Only)

Frontend (optional `.env` at repo root — see `.env.example`; local dev proxies `/api` to `http://localhost:5000` via `vite.config.js`):

| Variable | Purpose | Placeholder |
|---|---|---|
| `VITE_API_URL` | Hosted API origin in production (no trailing slash) | `<your-api-origin>` |

Backend (`server/.env` copied from `server/.env.example` — never commit `.env`):

| Variable | Required in Production | Placeholder / Default |
|---|---|---|
| `NODE_ENV` | No | `development` (`production` on host) |
| `PORT` | No | `5000` |
| `MONGODB_URI` | **Yes** | `<mongodb-connection-uri>` |
| `JWT_SECRET` | **Yes** (`>= 32` chars) | `<random-secret-min-32-chars>` |
| `CLIENT_ORIGIN` | Recommended | `http://localhost:5173` (comma-separated origins allowed) |
| `COOKIE_NAME` | No | `buildwise_token` |
| `GEMINI_API_KEY` | No (optional AI narrative) | `<gemini-api-key>` |
| `GEMINI_MODEL` | No | `gemini-2.5-flash` |

### 3. Start Dev Servers

```bash
# Terminal 1: Express API (port 5000)
npm --prefix server run dev

# Terminal 2: Vite frontend (port 5173)
npm run dev
```

---

## API Endpoints (`server/`)

| Method & Path | Auth | Description |
|---|---|---|
| `GET /api/health` | Public | API & Mongoose connection status |
| `POST /api/auth/register` | Public | Register user (`bcryptjs` cost 12, returns `409 EMAIL_EXISTS` on duplicate email including Mongo `11000` race) & set HTTP-only JWT cookie |
| `POST /api/auth/login` | Public | Authenticate user & set HTTP-only JWT cookie |
| `POST /api/auth/logout` | Public | Clear authentication cookie |
| `GET /api/auth/me` | Cookie | Return authenticated user |
| `GET / POST /api/projects` | Cookie | List or create owner-scoped projects |
| `GET / PATCH / DELETE /api/projects/:id` | Cookie | Read, update (`PATCH` uses explicit optional `updateProjectSchema` requiring at least one field; omitted fields preserved), or delete owned project (preserves estimates with `project: null`) |
| `GET / POST /api/estimates` | Cookie | List (optional `?projectId=`) or create server-recomputed estimates |
| `GET / DELETE /api/estimates/:id` | Cookie | Read or delete owned estimate |
| `POST /api/inquiries` | Public | Validate and persist a contact inquiry (`status: "new"`) |
| `POST /api/advisor/analyze` | Public | Deterministic brief parse (`parsedBrief` suppressed when explicit `input` is provided) + BOQ optimization + optional Gemini narrative |

---

## Test & CI Commands

```bash
# Frontend (root vitest.config.ts excludes server/ and e2e/)
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium   # one-time setup
npm run test:e2e

# Backend (uses mongodb-memory-server; no external MongoDB required)
npm --prefix server run typecheck
npm --prefix server run lint
npm --prefix server test
npm --prefix server run build
```

`.github/workflows/ci.yml` runs both job sets (`client` + Playwright E2E and `server` + `esbuild`) on every push and pull request to `master`/`main`. Note that Playwright E2E runs against `vite preview` without the Express API running, so it exercises guest/offline fallback paths.

---

## Deployment

- **Frontend (Vercel):** Built from repo root (`npm run build` → `dist/`). Set `VITE_API_URL` in Vercel Project Settings to connect to a hosted API.
- **Backend (Render):** Blueprint at `render.yaml` (`rootDir: server`, `npm ci && npm run build` → `npm start`, health check `/api/health`).

---

## Known Limitations

- **Indicative static rates:** Baseline rates in `shared/domain.ts` are fixed planning constants (`rateVersion: "v1"`), not live market quotes or contractor bids.
- **No inquiry admin inbox:** `POST /api/inquiries` persists submissions to MongoDB, but there is no admin `GET`/`PATCH` API or dashboard UI to review them yet.
- **PDF export in Dark Mode:** `DownloadPDF.tsx` uses `DESIGN.md` obsidian (`[24, 23, 21]`) / terracotta (`[204, 91, 43]`) banner and table colors and guards against double-clicks with `isGenerating`, but still captures `<canvas>` charts directly (`toBase64Image()`), so light chart labels/ticks in dark theme can appear faint on white PDF pages.
- **Single-instance rate limiting & auth scope:** `/api/projects` and `/api/estimates` use `workspaceLimiter` (`120` req / 15 min; `1000` in `test`), alongside limiters on auth, inquiries, and advisor, but `express-rate-limit` uses default in-memory stores rather than Redis. Stateless 7-day JWT cookies also lack refresh rotation, revocation, password reset, email verification, or CSRF double-submit tokens.
- **Guest fallback limits:** `localStorage` history is capped at `10` entries on a single browser, and cloud sync on login uploads drafts sequentially (non-transactional).
- **Review backlog:** See [`docs/BUG_REVIEW.md`](./docs/BUG_REVIEW.md) for fixed and deferred findings. The sub-sq.ft BOQ rounding overflow edge case in `shared/estimator.ts` is **not** fixed on this branch (its fix lives on `agent/boq-tests`, pending merge).

---

## License

MIT License.
