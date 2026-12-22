# BuildWise — Project Structure, Completed Work & Future Scope

**Repository:** `https://github.com/bugfreepranav/BuildWise-MERN-Project` (`master`)
**Live Frontend:** `https://build-wise-mern-project.vercel.app/`
**Latest Pushed Commit:** `af00bef` (`feat: UI redesign with DESIGN.md, custom Select, and Light/Dark/System themes`)

BuildWise is a full-stack **TypeScript MERN** construction cost estimation and project planning web application. It combines a shared deterministic Bill of Quantities (BOQ) engine, an AI Scope & Budget Advisor, Chart.js cost visualizations, multi-page jsPDF proposal exports, Light/Dark/System theming, and an Express 5 + MongoDB cloud API with automatic `localStorage` guest fallback.

---

## 1. Tech Stack Summary

| Layer | Technologies Used |
|---|---|
| **Frontend (`src/`)** | React 19, TypeScript 6, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, TanStack Query v5, React Hook Form + Zod v4, Chart.js (`react-chartjs-2`), `jsPDF` + `jspdf-autotable`, Framer Motion, React Toastify, Lucide React |
| **Shared Core (`shared/`)** | Pure TypeScript domain constants, BOQ estimator, deterministic scope/budget advisor, and Zod validation schemas shared across browser and API |
| **Backend (`server/`)** | Node.js, Express 5, TypeScript, Mongoose 9 (MongoDB), HTTP-only JWT (`jsonwebtoken`), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`, `esbuild`, `tsx` |
| **Design System** | Custom editorial & architectural workbench system documented in [`DESIGN.md`](./DESIGN.md) (`Newsreader` display serif, `Inter` UI sans, `JetBrains Mono` `tabular-nums`, Light/Dark/System semantic CSS variables) |
| **Testing & CI** | Vitest (`shared/` + `src/` unit tests & `server/` integration tests with Supertest + `mongodb-memory-server`), Playwright headless E2E (`e2e/smoke.spec.ts`), GitHub Actions (`.github/workflows/ci.yml`) |
| **Hosting Targets** | Frontend SPA via Vercel (`vercel.json`), Backend API blueprint via Render (`render.yaml`) |

---

## 2. Project Directory Structure

```text
Buildwise/
├── .github/
│   └── workflows/
│       └── ci.yml                       # GitHub Actions CI (client unit/build/Playwright + server tests/build)
├── e2e/
│   └── smoke.spec.ts                    # Playwright E2E checks (quick preview, validations, AI advisor, themes)
├── public/
│   └── favicon.svg                      # Obsidian & terracotta brand icon
├── shared/                              # Isomorphic core shared by frontend and Express API
│   ├── advisor.ts                       # Natural-language scope parser, budget gap analysis & optimization engine
│   ├── advisor.test.ts                  # Advisor unit tests (5 tests)
│   ├── domain.ts                        # Construction types, quality tiers, metro multipliers, floor factors, rates
│   ├── estimator.ts                     # Deterministic BOQ calculator, material quantities & 3-tier comparison
│   └── schemas.ts                       # Shared Zod schemas (auth, calculator, advisor, projects, estimates, inquiry)
├── src/                                 # React + TypeScript client workspace
│   ├── assets/images/                   # 7 optimized WebP architectural photos (hero, service1-3, project1-3)
│   ├── components/
│   │   ├── calculator/
│   │   │   ├── AiAdvisorPanel.tsx       # Obsidian workbench for brief parsing & scenario application
│   │   │   ├── CalculatorForm.tsx       # React Hook Form + Zod calculator, saved cloud/browser history cards
│   │   │   ├── CostPieChart.tsx         # Theme-aware Cost Distribution Pie chart (Chart.js)
│   │   │   ├── DownloadPDF.tsx          # Dynamic-import 2-page PDF proposal exporter with embedded charts
│   │   │   ├── MaterialBarChart.tsx     # Theme-aware Material Cost Breakdown (₹) bar chart (Chart.js)
│   │   │   └── ResultCard.tsx           # Cost headline, BOQ ledger table, 3-tier comparison & save actions
│   │   ├── common/
│   │   │   ├── Footer.tsx               # 4-column obsidian footer
│   │   │   ├── Navbar.tsx               # Sticky translucent header, desktop links, ThemeToggle & mobile drawer
│   │   │   ├── Select.tsx               # Accessible custom ARIA combobox/listbox dropdown (light & dark)
│   │   │   └── ThemeToggle.tsx          # 3-mode theme switcher (Light / Dark / System)
│   │   └── home/
│   │       ├── Hero.tsx                 # Drafting-grid hero + live obsidian Quick Estimator card
│   │       ├── Stats.tsx                # Track-record metrics grid
│   │       ├── AboutPreview.tsx         # Why BuildWise value cards
│   │       ├── ServicesPreview.tsx      # Construction service cards + optional deliverables checklist
│   │       ├── ProjectsPreview.tsx      # Showcase portfolio cards with "Estimate Similar" calculator links
│   │       ├── WhyChooseUs.tsx          # Features list + Engineering Standard obsidian card
│   │       ├── ProcessTimeline.tsx      # 4-stage Planning → Handover workflow
│   │       ├── Testimonials.tsx         # Editorial quote cards
│   │       └── ContactCTA.tsx           # Terracotta consultation & calculator banner
│   ├── context/
│   │   ├── AuthContext.tsx              # Cookie-based auth state + offline backend availability flag
│   │   └── ThemeContext.tsx             # Light / Dark / System provider & OS color-scheme listener
│   ├── layouts/
│   │   └── MainLayout.tsx               # Shared Navbar + outlet + Footer shell
│   ├── pages/                           # Lazy-loaded route views (Home eagerly loaded)
│   │   ├── Home.tsx
│   │   ├── About.tsx
│   │   ├── Services.tsx
│   │   ├── Projects.tsx                 # Category-filtered case studies
│   │   ├── Gallery.tsx                  # Filterable grid + accessible keyboard lightbox modal
│   │   ├── Calculator.tsx
│   │   ├── Contact.tsx                  # Validated inquiry form connected to POST /api/inquiries
│   │   ├── Dashboard.tsx                # Cloud workspace (projects CRUD + charts) & offline localStorage fallback
│   │   ├── Login.tsx                    # Sign In / Create Account tabs with API offline notice
│   │   └── NotFound.tsx
│   ├── routes/
│   │   └── AppRoutes.tsx                # Route definitions & Suspense lazy fallback
│   ├── services/
│   │   ├── api.ts                       # Typed fetch wrapper with ApiError & offline detection
│   │   ├── api.test.ts                  # API wrapper unit tests (3 tests)
│   │   └── buildwiseApi.ts              # Auth, Projects, Estimates, Inquiries & Advisor endpoints
│   ├── utils/
│   │   ├── constants.ts                 # Re-exports domain enums + showcase projects/services copy
│   │   ├── estimator.ts                 # Re-exports shared/estimator.ts
│   │   ├── estimator.test.ts            # Estimator calculation unit tests (7 tests)
│   │   ├── history.ts                   # Browser localStorage draft persistence & query-string builder
│   │   ├── history.test.ts              # History persistence unit tests (3 tests)
│   │   ├── schemas.ts                   # Calculator & contact schemas re-export
│   │   ├── theme.ts                     # Theme preference normalization, OS resolution & DOM application
│   │   └── theme.test.ts                # Theme resolution unit tests (3 tests)
│   ├── App.tsx                          # QueryClientProvider, ThemeProvider, AuthProvider & themed ToastContainer
│   ├── index.css                        # Tailwind v4 setup, @theme inline light/dark CSS tokens & .bw-grid-paper
│   └── main.tsx                         # React root entry point
├── server/                              # Express 5 REST API workspace
│   ├── src/
│   │   ├── __tests__/
│   │   │   └── api.test.ts              # Supertest + mongodb-memory-server integration test suite
│   │   ├── config/
│   │   │   ├── db.ts                    # Mongoose connection & connection health helper
│   │   │   └── env.ts                   # Zod-validated environment variable parser
│   │   ├── middleware/
│   │   │   ├── auth.ts                  # JWT HTTP-only cookie verification & req.user attachment
│   │   │   ├── errorHandler.ts          # Centralized error serialization
│   │   │   └── validate.ts              # Zod request body validation middleware
│   │   ├── models/
│   │   │   ├── User.ts
│   │   │   ├── Project.ts
│   │   │   ├── Estimate.ts
│   │   │   └── Inquiry.ts
│   │   ├── routes/
│   │   │   ├── auth.ts                  # /api/auth (register, login, logout, me)
│   │   │   ├── projects.ts              # /api/projects (owner-scoped CRUD)
│   │   │   ├── estimates.ts             # /api/estimates (server-recomputed BOQ estimates CRUD)
│   │   │   ├── inquiries.ts             # /api/inquiries (public validated submission)
│   │   │   └── advisor.ts               # /api/advisor/analyze
│   │   ├── services/
│   │   │   └── llmAdvisor.ts            # Optional Gemini narrative layer over deterministic advisor
│   │   ├── app.ts                       # Helmet, CORS, rate limiters, JSON limits, health check & router mount
│   │   └── index.ts                     # HTTP listener bootstrap
│   ├── .env.example
│   ├── eslint.config.js
│   ├── package.json
│   ├── tsconfig.json
│   └── vitest.config.ts
├── .env.example                         # Optional frontend VITE_API_URL template
├── .gitignore
├── DESIGN.md                            # UI design specification & token reference
├── PROJECT_STATUS.md                    # This structure, milestone ledger, and future roadmap
├── README.md                            # Setup, scripts, API table & deployment documentation
├── eslint.config.js
├── index.html                           # Pre-paint theme initializer script + Google Fonts
├── package.json
├── playwright.config.ts
├── render.yaml                          # Render deployment spec for server/
├── tsconfig.json
├── vercel.json                          # Vercel SPA fallback (preserving /api/*)
├── vite.config.js                       # React, Tailwind v4 & /api -> localhost:5000 dev proxy
└── vitest.config.ts
```

---

## 3. Work Done Until Now (Commit-Backed Ledger)

1. **Phase 0 — TypeScript Migration, Routing & Optimization (`44dfc0a`)**
   - Migrated legacy JSX source files to strict TypeScript (`.ts`/`.tsx`).
   - Configured clean SPA routing (`src/routes/AppRoutes.tsx` with lazy route code-splitting + `vercel.json` rewrites).
   - Replaced heavy unoptimized imagery with 7 compressed `.webp` architectural images under `src/assets/images/`.

2. **Phase 1 — Deterministic BOQ Engine, Tier Comparison, Charts & PDF (`d036904`)**
   - Built `shared/domain.ts` and `shared/estimator.ts` supporting `Residential`, `Villa / Duplex`, and `Commercial` builds across `Basic` (₹1,800/sq.ft baseline), `Standard` (₹2,200/sq.ft), and `Premium` (₹2,800/sq.ft), Metro/City/Town multipliers (`1.18`, `1.0`, `0.9`), `1–5` floor structural multipliers, optional 5% contingency buffer, and custom rate override.
   - Outputs itemized quantities & rupee estimates (`Cement`, `Steel`, `Bricks`, `Sand`, `Aggregate`, and `Plumbing/Electrical`), `Side-by-Side Quality Tier Comparison`, `Chart.js` Cost Distribution Pie & Material Bar charts, and lazy-loaded 2-page PDF exports (`jsPDF` + `jspdf-autotable`).

3. **Phases 2 & 3 — Showcase UX, Local History, Shared Schemas & Express MERN API (`ee2e0f6`)**
   - Added category filtering on `/projects`, interactive keyboard-accessible lightbox (`Escape`, `ArrowLeft`, `ArrowRight`) on `/gallery`, and 1-click query-string calculator prefilling (`buildCalculatorUrl`).
   - Added guest browser `localStorage` saved-estimate history (`src/utils/history.ts`).
   - Built the modular Express 5 + Mongoose 9 + TypeScript backend in `server/` with `User`, `Project`, `Estimate`, and `Inquiry` models, `bcryptjs` password hashing, HTTP-only JWT cookies, CORS allowlisting, Helmet headers, Express rate limiting, and `mongodb-memory-server` API integration tests.

4. **Phase 4 — Full-Stack MERN Frontend Integration (`8074c0f`)**
   - Connected React frontend to `server/` via typed `fetch` wrapper (`src/services/api.ts`), `AuthContext.tsx`, and TanStack Query (`Dashboard.tsx`, `CalculatorForm.tsx`, `Login.tsx`, `Contact.tsx`).
   - Implemented signed-in `/dashboard` project creation/renaming/deletion, server-verified estimate saving, local-draft-to-cloud sync banner, saved-budget bar comparison chart, and resilient offline fallback notices when the backend is unavailable.

5. **Phase 5 — CI/CD, Playwright E2E & Deployment Configs (`bec0f91`)**
   - Added `.github/workflows/ci.yml` running both frontend (`typecheck`, `lint`, Vitest, `vite build`, Chromium Playwright E2E) and backend (`typecheck`, `lint`, Vitest + `mongodb-memory-server`, `esbuild` bundle).
   - Added `render.yaml` deployment blueprint for the API service and comprehensive `README.md`.

6. **Phase 6 — Deterministic-Grounded AI Scope & Budget Advisor (`2833c0d`)**
   - Added `shared/advisor.ts`, `server/src/routes/advisor.ts`, `server/src/services/llmAdvisor.ts`, and `src/components/calculator/AiAdvisorPanel.tsx`.
   - Parses natural-language briefs (area, floors, construction type, finish quality, city tier, and lakh/crore budget targets), detects budget overages cleanly, generates verified BOQ optimization scenarios apply-able in 1 click, falls back to local client analysis if `/api/advisor/analyze` is offline, and supports optional Gemini prose explanation (`GEMINI_API_KEY`) without hallucinated math.

7. **UI Redesign, Custom Accessible Select & Light/Dark/System Themes (`af00bef`)**
   - Created [`DESIGN.md`](./DESIGN.md) inspired by `VoltAgent/awesome-design-md` (`claude` warm editorial cream `#faf9f5` canvas + `retool`/`sanity` obsidian `#181715` workbenches + `#cc5b2b` terracotta CTAs + `Newsreader`/`Inter`/`JetBrains Mono` typography).
   - Replaced all 9 native browser `<select>` popups with a shared accessible [`Select`](./src/components/common/Select.tsx) (`light` & `dark` variants, viewport flip detection, ARIA `combobox`/`listbox` semantics, keyboard support).
   - Fixed nested mobile Calculator card paddings and CSS Grid Chart.js `<canvas>` sizing so `375px` mobile screens render with zero horizontal page overflow.
   - Added persistent **Light / Dark / System** theming (`index.html` pre-paint script, `ThemeContext.tsx`, `ThemeToggle.tsx`, `@theme inline` tokens in `src/index.css`, theme-adaptive Chart.js charts & Toastify, unit tests, and E2E reload/OS-media test).

---

## 4. Verification Snapshot (Latest Observed Frontend Run)

Verified against commit `af00bef` (client production bundle without local Express server running):
- `npm run typecheck`: passed (`tsc --noEmit`)
- `npm run lint`: passed (`eslint .`)
- `npm test`: passed (`5` Vitest files, `21` unit tests across `shared/advisor.test.ts`, `src/services/api.test.ts`, `src/utils/estimator.test.ts`, `src/utils/history.test.ts`, `src/utils/theme.test.ts`)
- `npm run build`: passed (`vite build`)
- `npm run test:e2e`: passed (`4` Playwright E2E tests including Light/Dark/System persistence & OS `prefers-color-scheme` switching)
- Visual verification confirmed desktop (`1280x800`) and mobile (`375x812`) rendering across Light, Dark, Hero Quick Estimator, Calculator BOQ/Charts, Gallery lightbox, and Login with `0` uncaught JS exceptions.

*(Backend `server/` Vitest suite was verified in Phase 5/6 CI and was not re-run in this documentation-only step because no files under `server/` changed in the UI commit `af00bef`.)*

---

## 5. Future Scope & Next Planned Phases

Everything below is **planned / not yet implemented** and represents clear high-impact next milestones:

### Near-Term Polish & Production Cloud Activation
- **Live Render + MongoDB Atlas Activation**: Deploy `server/` using `render.yaml`, connect MongoDB Atlas (`MONGODB_URI`), set `CLIENT_ORIGIN=https://build-wise-mern-project.vercel.app` and `GEMINI_API_KEY`, and set `VITE_API_URL` in Vercel so production `/login`, `/dashboard`, `/contact`, and cloud-saved estimates operate end to end.
- **Documentation & PDF Aesthetic Alignment**: Update [`DESIGN.md`](./DESIGN.md) to document Dark Mode tokens (`html.dark`), `ThemeToggle`, and custom `<Select>`; update PDF header/table accent colors in [`DownloadPDF.tsx`](./src/components/calculator/DownloadPDF.tsx) from legacy slate/orange RGB values to BuildWise's obsidian (`#181715`) & terracotta (`#cc5b2b`) palette; verify keyboard `Enter` reopen behavior across headless and desktop browsers on closed `<Select>` triggers.

### Phase 7 — Deeper Estimation & Analytics Capabilities
- **Stage-Wise Construction Payment Schedule**: Break estimated totals into typical milestone tranches (Excavation/Foundation, Plinth & Superstructure, Masonry & Plastering, MEP Rough-in, Flooring & Finishing) in UI and PDF proposals.
- **Editable City / Custom Material Rate Cards**: Allow users to customize individual unit rates (`Cement` per bag, `Steel` per kg, `Bricks`, `Sand`, `Aggregate`, or local masonry rate) cleanly inside `/calculator` and store rate overrides per saved scenario.
- **Multi-Estimate Side-by-Side Diff View (`/dashboard`)**: Compare 2–3 saved estimates or revisions directly (highlighting cost deltas by category and material tonnage variance).
- **CSV / Excel BOQ Export**: Export itemized BOQ quantities and unit rates alongside PDF proposals for contractor tendering.

### Phase 8 — Project Workspace, Sharing & Lead Management
- **Shareable Read-Only Proposal Links**: Generate signed/tokenized public read-only links for saved estimates so clients can review BOQ breakdowns without creating an account.
- **Inquiry Admin / Lead Triage View**: Expose persisted `Inquiry` submissions from `MongoDB` in a role-guarded engineer/admin workspace view rather than database-only storage.
- **Account Recovery & Profile Management**: Add password change, password reset flow, and user profile updates alongside existing cookie JWT auth.

### Phase 9 — Advanced AI & Observability
- **Regional Specification & Value-Engineering Copilot**: Extend `shared/advisor.ts` + `llmAdvisor.ts` to explain trade-offs between multi-floor layouts, structural steel grades, and finishing packages using structured deterministic cost diffs.
- **Production Observability & Automated Live Smoke Checks**: Add structured request/error logging in `server/` and a post-deploy smoke workflow verifying `/api/health` and live frontend-to-API connectivity.
