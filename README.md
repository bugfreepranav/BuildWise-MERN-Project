# BuildWise — Construction Cost Estimation & Project Planning (MERN)

**Live Frontend:** https://build-wise-mern-project.vercel.app/

BuildWise is a full-stack TypeScript **MERN** web application for estimating residential, villa/duplex, and commercial construction costs, generating itemized Bills of Quantities (BOQ), comparing quality tiers, exporting multi-page PDF proposals, and managing cloud-synced construction projects.

---

## Key Features

- **Instant Hero Quick Preview, AI Scope Advisor & Full BOQ Calculator (`/calculator`)**
  - Includes a deterministic-grounded **AI Scope & Budget Advisor** that parses natural-language briefs (`"1800 sq ft G+1 duplex villa in Ranchi within 65 lakh"`), computes budget headroom/overage, recommends verified cost-optimization scenarios, and optionally enriches explanations via Gemini (`GEMINI_API_KEY`) without inventing prices.
  - Estimates total construction cost, duration, and material quantities (`Cement`, `Steel`, `Bricks`, `Sand`, `Aggregate`, plus Plumbing/Electrical & Hardware) based on built-up area, construction type (`Residential`, `Villa / Duplex`, `Commercial`), material quality (`Basic`, `Standard`, `Premium`), city tier (`Tier 1`, `Tier 2`, `Tier 3`), floors (`1–5`), optional 5% contingency buffer, and optional custom rate override.
  - Reconciles itemized material costs directly with the Cost Distribution Pie Chart and ₹-scaled Material Cost Bar Chart (`Chart.js`).
  - Compares `Basic`, `Standard`, and `Premium` tiers side-by-side.
- **Proposal PDF Export (`jsPDF` + `jspdf-autotable`)**
  - Generates a 2-page branded proposal PDF including project parameters, cost summary, itemized BOQ table, tier comparison, embedded Pie & Bar charts, and rate-assumption disclaimers.
- **Portfolio & Interactive Gallery (`/projects`, `/gallery`, `/services`, `/about`)**
  - Category-filterable project portfolio, deliverables breakdowns, accessible lightbox modal (`Escape`, arrow navigation), and 1-click **"Estimate Similar"** URL prefill into `/calculator`.
- **Cloud Workspace & Offline Guest Fallback (`/login`, `/dashboard`, `/contact`)**
  - When connected to the Express + MongoDB backend, users can register/sign in with HTTP-only JWT cookies, manage named projects, save server-verified estimates, sync local browser drafts to MongoDB, compare saved estimate budgets, and submit persisted inquiries on `/contact`.
  - When unauthenticated or used standalone without a backend, `/calculator` and `/dashboard` fall back seamlessly to `localStorage` estimate history.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, TanStack Query, React Hook Form + Zod, Chart.js (`react-chartjs-2`), `jsPDF` + `jspdf-autotable`, Framer Motion, React Toastify, Lucide React
- **Backend:** Node.js, Express 5, TypeScript, Mongoose 9 (MongoDB), JWT (HTTP-only cookies), `bcryptjs`, Helmet, CORS, Express Rate Limit, `esbuild`
- **Shared Core:** `shared/` (`domain.ts`, `estimator.ts`, `advisor.ts`, `schemas.ts`) shared between browser and API
- **Testing & CI:** Vitest, Supertest, `mongodb-memory-server`, Playwright, GitHub Actions (`.github/workflows/ci.yml`)

---

## Repository Structure

```text
Buildwise/
├── .github/workflows/ci.yml   # Client + Playwright E2E + Server API CI pipeline
├── e2e/smoke.spec.ts          # Playwright browser smoke suite
├── public/                    # Static favicon
├── shared/                    # Shared TypeScript constants, Zod schemas & BOQ estimator
├── src/                       # React + TypeScript frontend
│   ├── assets/images/         # Optimized WebP architectural imagery
│   ├── components/            # calculator/, common/, home/
│   ├── context/               # AuthContext
│   ├── layouts/               # MainLayout
│   ├── pages/                 # Home, About, Services, Projects, Gallery, Calculator, Contact, Dashboard, Login, NotFound
│   ├── routes/                # Lazy-loaded AppRoutes
│   ├── services/              # Typed fetch client & API endpoints
│   └── utils/                 # Constants, localStorage history, re-exports & unit tests
├── server/                    # Express + TypeScript + Mongoose backend
│   ├── src/
│   │   ├── config/            # Environment validation & MongoDB connection
│   │   ├── middleware/        # HTTP-only JWT auth, Zod validation, centralized error handler
│   │   ├── models/            # User, Project, Estimate, Inquiry Mongoose schemas
│   │   ├── routes/            # /api/auth, /api/projects, /api/estimates, /api/inquiries
│   │   └── __tests__/         # Supertest + mongodb-memory-server integration tests
│   └── .env.example
├── .env.example               # Frontend optional VITE_API_URL template
├── render.yaml                # Render deployment blueprint for server/
└── vercel.json                # Vercel SPA rewrites (excluding /api/*)
```

---

## Local Development

### 1. Clone & Install

```bash
git clone https://github.com/bugfreepranav/BuildWise-MERN-Project.git
cd BuildWise-MERN-Project

# Frontend dependencies
npm ci

# Backend dependencies
npm --prefix server ci
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and set your MongoDB URI and JWT secret:

```bash
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/buildwise
JWT_SECRET=replace-with-at-least-32-random-characters-in-production
CLIENT_ORIGIN=http://localhost:5173
COOKIE_NAME=buildwise_token
```

In local development, Vite proxies `/api/*` requests to `http://localhost:5000` automatically (configured in `vite.config.js`), so `.env` at the repository root is optional.

### 3. Run Development Servers

```bash
# Terminal 1: Start Express API (port 5000)
npm --prefix server run dev

# Terminal 2: Start Vite frontend (port 5173)
npm run dev
```

---

## Verification Scripts

```bash
# Frontend checks
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e

# Backend checks (uses mongodb-memory-server; no external DB required)
npm --prefix server run typecheck
npm --prefix server run lint
npm --prefix server test
npm --prefix server run build
```

---

## API Endpoints (`server/`)

| Method & Path | Auth | Description |
|---|---|---|
| `GET /api/health` | Public | API & MongoDB connection health status |
| `POST /api/auth/register` | Public | Register user & set HTTP-only JWT cookie |
| `POST /api/auth/login` | Public | Authenticate user & set HTTP-only JWT cookie |
| `POST /api/auth/logout` | Public | Clear authentication cookie |
| `GET /api/auth/me` | Cookie | Return currently authenticated user |
| `GET / POST /api/projects` | Cookie | List or create owner-scoped projects |
| `GET / PATCH / DELETE /api/projects/:id` | Cookie | Read, update, or delete owned project (preserves estimates) |
| `GET / POST /api/estimates` | Cookie | List or create server-recomputed BOQ estimates |
| `GET / DELETE /api/estimates/:id` | Cookie | Read or delete an owned estimate |
| `POST /api/inquiries` | Public | Validate and persist a contact inquiry |
| `POST /api/advisor/analyze` | Public | Parse brief, compute deterministic BOQ optimization, and optional Gemini narrative |

---

## Deployment

- **Frontend (Vercel):** Deployed directly from repository root (`npm run build` -> `dist/`). Set `VITE_API_URL` in Vercel Project Settings to your hosted API origin (e.g., `https://buildwise-api.onrender.com`) to enable cloud login/persistence in production.
- **Backend (Render + MongoDB Atlas):** Use `render.yaml` (`rootDir: server`, `npm ci && npm run build` -> `npm start`) and configure `MONGODB_URI`, `JWT_SECRET`, and `CLIENT_ORIGIN=https://build-wise-mern-project.vercel.app`.

---

## License

MIT License.
