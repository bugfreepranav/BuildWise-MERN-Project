# BuildWise — Technical Explainer

A code-grounded guide to how BuildWise works end to end, citing real modules, formulas, schemas, API routes, fallbacks, and interview talking points.

> **Branch Baseline:** Current behavior below describes **`master` (`cb5c1df`)**. Items marked **pending `agent/boq-tests` (`2c15846`)** or **pending `agent/buildwise-docs-sync` (`1db5abf`, which includes `agent/buildwise-readme-review` `dd9057e` and `agent/buildwise-bugfix` `5be4ef4`)** are **not on `master` yet** and arrive when those branches merge.

---

## 1. What BuildWise Is & Overall Architecture

BuildWise is a full-stack **TypeScript MERN** construction cost estimation and project-planning web application (`master` deploys the frontend SPA on Vercel; `render.yaml` defines the backend blueprint for Render + MongoDB).

Users can:
- Preview live construction estimates on the landing page (`src/components/home/Hero.tsx`) using the custom `ScrubField` and rolling `Counter` (`src/components/reactbits/`).
- Run a full preliminary Bill of Quantities (BOQ) estimate with `Chart.js` visualizations, side-by-side quality tier comparison, and a 2-page PDF export (`src/pages/Calculator.tsx`, `src/components/calculator/`).
- Enter a natural-language project brief in the **AI Scope & Budget Advisor** (`src/components/calculator/AiAdvisorPanel.tsx`) to parse parameters, check target budget status, and apply verified optimization scenarios.
- Browse filterable case studies and an accessible keyboard lightbox gallery (`src/pages/Projects.tsx`, `src/pages/Gallery.tsx`) with 1-click calculator prefill URLs (`buildCalculatorUrl` in `src/utils/history.ts`).
- Save estimates either in the browser (`localStorage`, guest fallback) or in MongoDB behind HTTP-only JWT cookie authentication (`src/pages/Login.tsx`, `src/pages/Dashboard.tsx`), and submit contact inquiries (`src/pages/Contact.tsx`).
- Switch between **Light**, **Dark**, and **System** themes with a pre-paint initializer script (`index.html`, `src/context/ThemeContext.tsx`, `src/index.css`).

### High-Level Architecture & Data Flow

```text
                         shared/ (Isomorphic TypeScript Core)
               domain.ts · estimator.ts · advisor.ts · schemas.ts
                      /                                 \
   (Bundled by Vite 8; re-exported                (Bundled by esbuild;
    via src/utils/*.ts & direct imports)           imported via ../../../shared/*.js)
                    /                                     \
  React 19 SPA (src/)                               Express 5 API (server/src/)
  ├─ TanStack Query + React Hook Form + Zod         ├─ helmet, cors, rateLimit, cookieParser
  ├─ AuthContext (cookie session + offline flag)    ├─ validateBody(zodSchema)
  ├─ ThemeContext (light/dark/system)               ├─ requireAuth (HTTP-only JWT cookie)
  ├─ apiFetch (credentials: "include")              ├─ Routes: auth, projects, estimates,
  ├─ Guest fallback: localStorage (max 10 items)    │          inquiries, advisor, health
  ├─ Offline advisor fallback: runLocalAdvisor()    ├─ services/llmAdvisor.ts (optional Gemini)
  └─ PDF export: dynamic jsPDF + autoTable          └─ Mongoose 9 → MongoDB
```

**Request flow for saving a cloud estimate:**
1. Client validates calculator inputs via `calculatorSchema` (`shared/schemas.ts`) in `src/components/calculator/CalculatorForm.tsx`.
2. `estimatesApi.create` (`src/services/buildwiseApi.ts`) calls `POST /api/estimates` via `apiFetch` (`src/services/api.ts`) with `credentials: "include"`.
3. `server/src/app.ts` applies `helmet`, allowlisted `cors`, `express.json({ limit: "64kb" })`, and `cookieParser`.
4. `requireAuth` (`server/src/middleware/auth.ts`) verifies the JWT cookie and attaches `req.userId`.
5. `validateBody(createEstimateSchema)` (`server/src/middleware/validate.ts`) parses and strips/validates `req.body`.
6. If `projectId` is provided, `server/src/routes/estimates.ts` confirms it is a valid `ObjectId` **and** owned by `req.userId`.
7. The server **ignores any client-submitted totals** and recomputes `result = calculateEstimate(input)` using `shared/estimator.ts`.
8. `EstimateModel.create(...)` persists `{ owner, project, label, rateVersion: "v1", input, result }` to MongoDB and returns `201`.

**Development proxy vs. production base URL:**
- In local dev, `vite.config.js` proxies `/api/*` to `http://localhost:5000`.
- In production, `resolveApiUrl` (`src/services/api.ts`) prefixes requests with `VITE_API_URL` (trailing slashes stripped). On `master`, any non-JSON response throws `ApiError` with `isUnavailable: true` (`API_UNAVAILABLE`). **Pending `agent/buildwise-docs-sync` (`5be4ef4`):** narrows `API_UNAVAILABLE` to non-JSON `response.ok`, `404`, or `>= 502` responses so HTML `500` error pages throw `HTTP_ERROR` (`isUnavailable: false`) instead of looking like an offline backend.

---

## 2. Shared Deterministic Bill of Quantities (BOQ) Engine

The BOQ engine lives in two pure, side-effect-free modules with zero React or Express dependencies:
- **`shared/domain.ts`** — Static baseline constants, types, and multipliers (not a live market price feed).
- **`shared/estimator.ts`** — Pure calculation functions (`estimateDuration`, `buildCoreEstimate`, exported `calculateEstimate`).

### Inputs (`EstimateInput`)

Defined in `shared/estimator.ts` and validated by `calculatorSchema` in `shared/schemas.ts`:

| Field | Allowed Values / Bounds | Notes |
|---|---|---|
| `area` | finite positive number, `<= 1,000,000` | Single-floor footprint area in sq.ft |
| `type` | `"Residential" \| "Villa / Duplex" \| "Commercial"` | Drives rate multiplier, duration factor, material thumb-rules, and cost shares |
| `quality` | `"Basic" \| "Standard" \| "Premium"` | Selects baseline sq.ft rate and material unit rates |
| `locationTier` | `"Tier 1 (Metro)" \| "Tier 2 (City)" \| "Tier 3 (Town)"` | City multiplier (`1.18`, `1.0`, `0.9`) |
| `floors` | `1 \| 2 \| 3 \| 4 \| 5` | Floor count & structural multiplier |
| `includeContingency` | `boolean` | Adds optional 5% buffer (`CONTINGENCY_RATE = 0.05`) |
| `customRatePerSqft` | optional finite number, `500..50,000` | Overrides indicative sq.ft rate; ignored when generating `tierComparison` |

### Domain Constants (`shared/domain.ts`)

- **Base sq.ft rates (`COST_PER_SQFT`):** `Basic: 1800`, `Standard: 2200`, `Premium: 2800`
- **Location multipliers (`LOCATION_TIER_CONFIG`):** `Tier 1 (Metro): 1.18`, `Tier 2 (City): 1.0`, `Tier 3 (Town): 0.9`
- **Floor multipliers (`FLOOR_MULTIPLIER`):** `1: 1`, `2: 1.95`, `3: 2.9`, `4: 3.88`, `5: 4.88`
- **Construction type configs (`CONSTRUCTION_TYPE_CONFIG`):**
  - `Residential`: `rateMultiplier: 1.0`, `durationFactor: 1.0`, material factors per sq.ft `{ cement: 0.4, steel: 4.0, bricks: 8, sand: 1.8, aggregate: 1.5 }`, cost shares `{ materials: 0.55, labour: 0.25, finishing: 0.15, mepAndMisc: 0.05 }`
  - `Villa / Duplex`: `rateMultiplier: 1.12`, `durationFactor: 1.1`, material factors `{ cement: 0.42, steel: 4.3, bricks: 8.5, sand: 1.9, aggregate: 1.6 }`, cost shares `{ materials: 0.52, labour: 0.23, finishing: 0.19, mepAndMisc: 0.06 }`
  - `Commercial`: `rateMultiplier: 1.25`, `durationFactor: 1.2`, material factors `{ cement: 0.48, steel: 5.2, bricks: 9, sand: 2.1, aggregate: 1.8 }`, cost shares `{ materials: 0.5, labour: 0.22, finishing: 0.16, mepAndMisc: 0.12 }`
- **Material base unit rates (`MATERIAL_BASE_RATES`):**
  - `Basic`: `{ cement: 390, steel: 65, bricks: 8, sand: 52, aggregate: 42 }`
  - `Standard`: `{ cement: 420, steel: 70, bricks: 9, sand: 60, aggregate: 48 }`
  - `Premium`: `{ cement: 460, steel: 76, bricks: 11, sand: 70, aggregate: 56 }`

### Calculation Logic (`buildCoreEstimate` & `calculateEstimate`)

1. `totalArea = area * floors`
2. `effectiveRatePerSqft = Math.round(isCustomRate ? customRatePerSqft : COST_PER_SQFT[quality] * typeCfg.rateMultiplier * cityMultiplier)`
3. `baseCost = Math.round(area * effectiveRatePerSqft * FLOOR_MULTIPLIER[floors])`
4. `contingencyCost = includeContingency ? Math.round(baseCost * CONTINGENCY_RATE) : 0`; `totalCost = baseCost + contingencyCost`
5. **Category split:** `materials`, `labour`, and `finishing` are rounded shares of `baseCost`; `mepAndMisc = baseCost - materials - labour - finishing` so the four buckets reconcile exactly to `baseCost`.
6. **Material quantities:** Rounded **up** (`Math.ceil(totalArea * factor)`) for `cement` (Bags), `steel` (Kg), `bricks` (Units), `sand` (cu.ft), and `aggregate` (cu.ft).
7. **Reconciled BOQ line items:**
   - Each unit rate is `Math.round(baseRate * cityMultiplier)`.
   - If the sum of raw material costs (`rawSum`) exceeds `materialsBudget` (for example under a very low `customRatePerSqft`), every line item is scaled by `scaleRatio = materialsBudget / rawSum` and its displayed `unitRate` is adjusted proportionally (`Math.round(cost / quantity)`).
   - **Rounding-overflow edge case:** On `master`, per-line rounding of scaled grey-structure items can overshoot `materialsBudget` by `₹1` on tiny schema-valid areas (e.g., `0.025` sq.ft). **Pending `agent/boq-tests` (`2c15846`, `shared/estimator.ts`):** adds a `while (overflow > 0)` clamp that subtracts `₹1` from the largest positive grey-structure item (recomputing `unitRate = Math.round(item.cost / item.quantity)` when `scaleRatio !== 1` and `item.quantity` is set), alongside edge-case coverage in `shared/estimator.test.ts`.
   - Whatever remains (`Math.max(0, materialsBudget - greyStructureTotal)`) becomes the `"Plumbing, Electrical & Hardware"` lump-sum item (`key: "otherMaterials"`, `quantity: null`, `unitRate: null`), so the BOQ table sums accurately to `costBreakdown.materials`.
8. **Duration (`estimateDuration`):** Based on `scaledArea = totalArea * durationFactor`: `< 1000` → `"6 - 8 Months"`, `< 2200` → `"8 - 12 Months"`, `< 4500` → `"12 - 18 Months"`, otherwise `"18 - 24 Months"`.
9. **Tier comparison:** `calculateEstimate` calls `buildCoreEstimate` three times across `QUALITY_TYPES` with `customRatePerSqft: undefined` so market-rate tiers remain comparable even when the user enters a custom rate override.

### How Frontend & Backend Share `shared/`

- **Frontend:** `tsconfig.json` includes `["src", "shared"]` with `"moduleResolution": "bundler"`. Wrappers `src/utils/estimator.ts`, `src/utils/schemas.ts`, and `src/utils/constants.ts` re-export from `../../shared/*.js` (Vite resolves `.js` specifiers to `.ts` sources), while `AiAdvisorPanel.tsx`, `Login.tsx`, `AuthContext.tsx`, and `buildwiseApi.ts` also import directly from `shared/`.
- **Backend:** `server/tsconfig.json` includes `["src", "../shared"]` (excluding `../shared/**/*.test.ts`) with `"moduleResolution": "NodeNext"` and maps `"zod": ["./node_modules/zod/index.d.ts"]` + `"zod/*": ["./node_modules/zod/*"]` so `shared/schemas.ts` resolves `zod` from `server/node_modules`. `server/vitest.config.ts` mirrors that alias for Vitest, and `server/package.json` uses `esbuild` (`--bundle --platform=node --format=esm --packages=external`) to bundle `server/src/index.ts` and imported `../shared/*.ts` files into `server/dist/index.js`.
- **Single-repo trade-off:** No separate published npm package is needed, but `shared/` files must use `.js` relative import extensions (`./domain.js`) to satisfy NodeNext ESM resolution on the server.

---

## 3. API, Authentication, Guest Fallback & Data Models

### Express App & Middleware (`server/src/app.ts`, `server/src/index.ts`)

`createApp()` builds the Express 5 app without binding a port (allowing Supertest to import it directly), while `server/src/index.ts` loads dotenv, connects MongoDB via `connectDatabase`, starts listening on `env.PORT` (default `5000`), and closes gracefully on `SIGINT`/`SIGTERM`.

- **Security & parsing:** `trust proxy: 1`, `helmet()`, `cors` (comma-separated `CLIENT_ORIGIN` allowlist with `credentials: true`; requests with no `Origin` header are allowed), `express.json({ limit: "64kb" })`, `cookieParser()`.
- **Rate limiters (`express-rate-limit`, in-memory):**
  - `/api/auth`: `30` requests / 15 min (`1000` when `NODE_ENV === "test"`)
  - `/api/inquiries`: `15` requests / 15 min (`1000` in test)
  - `/api/advisor`: `40` requests / 15 min (`1000` in test)
  - `/api/projects` and `/api/estimates` have **no** dedicated rate limiters on `master`. **Pending `agent/buildwise-docs-sync` (`5be4ef4`, `server/src/app.ts`):** attaches `workspaceLimiter` (`120` requests / 15 min; `1000` in test) to both routers.
- **Error handling (`server/src/middleware/errorHandler.ts`):** Maps `AppError` → its status/code, `ZodError` → `400 VALIDATION_ERROR` (with `err.flatten()`), Mongoose `CastError` → `400 INVALID_ID`, Mongoose `ValidationError` → `400 VALIDATION_ERROR`, Mongo duplicate key `11000` → `409 CONFLICT`, unknown `/api/*` → `404 NOT_FOUND`, and everything else → `500 INTERNAL_ERROR`.
- **Env validation (`server/src/config/env.ts`):** Parsed via Zod. In `production`, missing `MONGODB_URI` or missing/`< 32`-char `JWT_SECRET` throws on startup. Outside production, it falls back to `mongodb://127.0.0.1:27017/buildwise` and a hardcoded `DEV_FALLBACK_SECRET`.

### Endpoints

| Method & Path | Auth | Validation Schema (`shared/schemas.ts`) | Behavior |
|---|---|---|---|
| `GET /api/health` | Public | — | Returns `{ ok: true, service: "buildwise-api", db }` using Mongoose `readyState` (`getDbStatus()`). |
| `POST /api/auth/register` | Public | `registerSchema` | Checks duplicate email (`409 EMAIL_EXISTS`), hashes password with `bcryptjs` (cost `12`), creates user, signs 7-day JWT cookie, returns `201`. **Pending `agent/buildwise-docs-sync` (`5be4ef4`):** also catches Mongo duplicate-key `code === 11000` races to return `409 EMAIL_EXISTS` instead of generic `CONFLICT`. |
| `POST /api/auth/login` | Public | `loginSchema` | Queries `+passwordHash`, verifies with `bcrypt.compare`, sets cookie, returns `{ user: { id, name, email } }` or `401 INVALID_CREDENTIALS`. |
| `POST /api/auth/logout` | Public | — | Clears auth cookie (`clearAuthCookie`), returns `{ ok: true }`. |
| `GET /api/auth/me` | Cookie | — | Looks up `req.userId` (`.lean()`); returns user or `401`. |
| `GET /api/projects` | Cookie | — | Lists projects where `owner: userId`, sorted newest first. |
| `POST /api/projects` | Cookie | `createProjectSchema` | Creates project scoped to `owner: userId`, returns `201`. |
| `GET /api/projects/:id` | Cookie | ObjectId check | Returns project if owned by `userId`, else `404` (never leaks existence). |
| `PATCH /api/projects/:id` | Cookie | `updateProjectSchema` | Updates owned project via `$set` with `returnDocument: "after"` and `runValidators: true`. On `master`, `updateProjectSchema` uses `createProjectSchema.partial()` (which preserves `.default(...)` wrappers). **Pending `agent/buildwise-docs-sync` (`5be4ef4`, `shared/schemas.ts`):** replaces it with explicit optional fields (no `.default()`) plus `.refine((v) => Object.keys(v).length > 0)` so `{}` fails with `400 VALIDATION_ERROR` and omitted fields are preserved. |
| `DELETE /api/projects/:id` | Cookie | ObjectId check | Deletes owned project and **unlinks** its estimates (`project: null`) so estimate history is preserved. |
| `GET /api/estimates` | Cookie | Optional `?projectId=` ObjectId check | Lists estimates owned by `userId`, populating `project` (`name`, `constructionType`). |
| `POST /api/estimates` | Cookie | `createEstimateSchema` | Verifies optional `projectId` belongs to `userId`, recomputes `result = calculateEstimate(input)`, stores with `rateVersion: "v1"`, returns `201`. |
| `GET /api/estimates/:id` | Cookie | ObjectId check | Returns owned estimate with populated project, else `404`. |
| `DELETE /api/estimates/:id` | Cookie | ObjectId check | Deletes owned estimate, returns `{ ok: true }`. |
| `POST /api/inquiries` | Public | `contactSchema` | Persists public contact inquiry with `status: "new"`, returns `201`. |
| `POST /api/advisor/analyze` | Public | `advisorRequestSchema` | Parses brief (if provided), computes BOQ + advisory deterministically, optionally enriches with Gemini narrative. **Pending `agent/buildwise-docs-sync` (`5be4ef4`, `server/src/routes/advisor.ts`):** suppresses `parsedBrief` (`!input && brief ? parseProjectBrief(brief) : null`) when explicit `input` drives the estimate. |

### Auth Cookie & Guest Fallback

- **Cookies (`server/src/middleware/auth.ts`):** 7-day JWT signed with `HS256` default (`{ sub: userId }`), stored in `COOKIE_NAME` (default `buildwise_token`) with `httpOnly: true`, `sameSite: isProd ? "none" : "lax"`, `secure: isProd`, `path: "/"`, `maxAge: 7 days`. Cross-origin Vercel → Render cookies rely on `sameSite: "none"` + `secure: true` over HTTPS.
- **Guest fallback (`src/context/AuthContext.tsx`, `src/utils/history.ts`, `src/pages/Dashboard.tsx`):**
  - On mount, `AuthProvider` queries `GET /api/auth/me` (`retry: false`, `staleTime: 60_000`). A `401` resolves cleanly to `user: null` (signed-out guest); a network/HTML/`>= 502` `ApiError` marks `isBackendAvailable = false`. **Pending `agent/buildwise-docs-sync` (`5be4ef4`):** exposes `recheckBackend` (`refetch()`) and adds a **Retry connection** button to `/login`'s offline banner.
  - When unauthenticated (or backend offline), saving an estimate writes to `localStorage` under `buildwise_estimate_history_v1` (capped at `MAX_HISTORY_ITEMS = 10`, validated on read with `isValidSavedEstimate`, and wrapped in `try/catch` for malformed JSON or storage errors). **Pending `agent/buildwise-docs-sync` (`dd9057e`):** tightens `isValidSavedEstimate` to require finite `totalCost`, array `boqItems`/`tierComparison`, and object `materials`/`costBreakdown`; wraps `ResultCard` `onSave` in `try/catch` and adds `onError` toasts to `Dashboard` delete mutations.
  - After signing in, `Dashboard.tsx` shows a banner offering **"Sync Local Drafts to Cloud"**, which uploads each local estimate sequentially (`for (const item of items) await estimatesApi.create(...)`). On `master`, `localStorage` is only cleared in `onSuccess` after the entire loop completes; **pending `agent/buildwise-docs-sync` (`5be4ef4`):** deletes each draft immediately after its own `POST` succeeds (`deleteEstimateFromHistory(item.id)`) and invalidates `["estimates"]` on both success and error so retries do not duplicate uploaded items.
  - On `/contact`, if `inquiriesApi.submit` throws `ApiError` with `isUnavailable: true`, the form shows an info toast noting validation succeeded while the cloud API is offline.

### MongoDB Models (`server/src/models/`)

| Model | Key Fields & Constraints | Notes / Caveats |
|---|---|---|
| `User` (`User.ts`) | `name` (max 80), `email` (unique, lowercase), `passwordHash` (`select: false`), timestamps | `passwordHash` is excluded from queries unless explicitly selected during login. |
| `Project` (`Project.ts`) | `owner` (`ObjectId → User`, indexed), `name` (max 120), `location` (max 120), `description` (max 1000), `constructionType` (enum from `shared/domain.ts`), timestamps | Deleting a project preserves its estimates by setting `project: null`. |
| `Estimate` (`Estimate.ts`) | `owner` (indexed `ObjectId → User`), `project` (nullable indexed `ObjectId → Project`), `label` (max 140), `rateVersion` (default `"v1"`), `input` (`Mixed`), `result` (`Mixed`), timestamps | `rateVersion` is currently a static `"v1"` placeholder hook; `input` and `result` use `Schema.Types.Mixed` rather than strict Mongoose sub-schemas (validated at the route boundary by Zod + server recomputation). |
| `Inquiry` (`Inquiry.ts`) | `name` (max 100), `email` (lowercase), `phone` (max 20), `message` (max 2000), `status` (`"new" \| "reviewed"`, default `"new"`), timestamps | **Stub/gap:** no admin `GET`/`PATCH` API route or dashboard inbox UI exists to view or triage saved inquiries yet. |

---

## 4. AI Scope & Budget Advisor

The advisor deliberately splits **deterministic parsing and math** from **optional LLM prose**:

1. **Brief parsing (`parseProjectBrief` in `shared/advisor.ts`):**
   - Regex-based parser (no LLM needed to extract parameters).
   - **Budget extraction (`extractBudgetInr`):** Supports `cr`/`crore`, `lakh`/`lac`/`l`, and `₹`/`rs`/`inr` values `>= 100,000`.
   - **Area:** Matches `sq.ft`/`sqft`/`square feet`/`sft` within `100..1,000,000`; defaults to `1500` sq.ft and logs an assumption.
   - **Floors:** Supports `G+0`..`G+4` (mapped to `1..5`), explicit `1–5 floors/storeys/stories/levels`, or `duplex` (`2`); defaults to `1`.
   - **Type, quality, city tier & contingency:** Keyword matching (`commercial/office/retail...`, `villa/duplex/bungalow...`, `premium/luxury...`, `basic/economy...`, metro cities → Tier 1, town/rural → Tier 3, named Tier 2 cities like Ranchi/Jaipur → Tier 2, `contingency/buffer/approval/margin` → `true`), logging every assumption applied. **Pending `agent/buildwise-docs-sync` (`5be4ef4`, `shared/advisor.ts`):** tightens bare `margin` to `(?:safety|cost)\s+margin` so unrelated phrases like `"small margin of error"` do not trigger the 5% contingency buffer.
2. **Deterministic BOQ analysis (`analyzeEstimateBudget` in `shared/advisor.ts`):**
   - Calls `calculateEstimate` (or reuses `precomputed`).
   - Identifies top 2 primary material cost drivers (excluding `otherMaterials`) plus material & labour percentage shares.
   - Sets `budgetStatus`: `"none"` (no target), `"within"` (`totalCost <= target`), `"tight"` (`<= target * 1.05`), or `"over"` (`> target * 1.05`).
   - Generates up to **4** verified scenarios (`recommendations.slice(0, 4)`), each backed by an actual `calculateEstimate` run:
     - Finish quality step-down (`Premium → Standard`, `Standard → Basic`).
     - If over budget: right-sized footprint (`Math.floor((area * ratio) / 10) * 10`, floor `200` sq.ft) and phased floors (`floors - 1` when `floors > 1`).
     - If within budget: quality upgrade (if still `<= target`) and enabling the 5% contingency buffer (if still `<= target`).
   - Returns explicit `limitations` disclaimers.
3. **Optional Gemini narrative (`generateAdvisorNarrative` in `server/src/services/llmAdvisor.ts`):**
   - Called by `POST /api/advisor/analyze` (`server/src/routes/advisor.ts`) after deterministic calculation.
   - If `GEMINI_API_KEY` is unset, immediately returns `null` (`mode: "deterministic"`).
   - Otherwise sends a `POST` to `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent` (default model `gemini-2.5-flash`) with header `x-goog-api-key`, `temperature: 0.2`, `maxOutputTokens: 260`, and `AbortSignal.timeout(6000)`.
   - The prompt instructs Gemini strictly to summarize in 3 bullets and **only cite the numbers supplied**.
   - Any non-OK HTTP status, timeout, network error, or empty candidate text returns `null` — the endpoint still responds `200` with `mode: "deterministic"` and full verified BOQ/advisory data. **Pending `agent/buildwise-docs-sync` (`5be4ef4`):** logs a non-sensitive `console.warn` outside `test` containing only the HTTP status or `Error.name` (never API keys or user briefs).
4. **Frontend offline fallback (`src/components/calculator/AiAdvisorPanel.tsx`):**
   - Validates input client-side with `advisorRequestSchema`, then calls `POST /api/advisor/analyze`.
   - If `advisorApi.analyze` throws `ApiError` with `isUnavailable: true` (e.g., backend offline in standalone Vercel deployment), `runLocalAdvisor` executes the **exact same** `parseProjectBrief`, `calculateEstimate`, and `analyzeEstimateBudget` in the browser and renders `mode: "deterministic"`. **Pending `agent/buildwise-docs-sync` (`5be4ef4`):** mirrors `parsedBrief` suppression (`!params.input && params.brief`), validates typed `targetBudgetRaw` fallback (`Number.isFinite && > 0`), and notes `(AI summary cleared for updated scope)` in the toast when applying a recommendation clears a prior narrative.

---

## 5. Key Files Map

| Area | File Path | Responsibility |
|---|---|---|
| Shared core | `shared/domain.ts` | Baseline rates, multipliers, material factors, cost shares, enums |
| Shared core | `shared/estimator.ts` | `calculateEstimate`, BOQ reconciliation, duration & tier comparison |
| Shared core | `shared/advisor.ts` | `parseProjectBrief`, `analyzeEstimateBudget` |
| Shared core | `shared/schemas.ts` | Zod schemas shared by RHF forms and Express middleware |
| Server bootstrap | `server/src/index.ts`, `server/src/app.ts` | DB connect, port listen, security middleware, rate limits, router mounts |
| Server config | `server/src/config/env.ts`, `server/src/config/db.ts` | Zod env checks, Mongoose connect/disconnect/status |
| Server middleware | `server/src/middleware/{auth,validate,errorHandler}.ts` | HTTP-only JWT cookie auth, Zod body validation, central error mapping |
| Server models | `server/src/models/{User,Project,Estimate,Inquiry}.ts` | Mongoose schemas |
| Server routes | `server/src/routes/{auth,projects,estimates,inquiries,advisor}.ts` | REST endpoints |
| Server LLM | `server/src/services/llmAdvisor.ts` | Optional Gemini narrative with 6s timeout & `null` fallback |
| Client routing/app | `src/App.tsx`, `src/routes/AppRoutes.tsx`, `src/layouts/MainLayout.tsx` | Providers, lazy routes, toast container, Navbar/Footer shell |
| Client state | `src/context/{AuthContext,ThemeContext}.tsx` | Cookie auth + offline flag; Light/Dark/System theme state |
| Client API | `src/services/{api,buildwiseApi}.ts` | `apiFetch`, `ApiError`, endpoint clients |
| Client calculator | `src/components/calculator/{AiAdvisorPanel,CalculatorForm,ResultCard,CostPieChart,MaterialBarChart,DownloadPDF}.tsx` | Advisor UI, RHF calculator, BOQ & charts, dynamic PDF export |
| Client UI & polish | `src/components/common/{Navbar,Footer,Select,ThemeToggle}.tsx`, `src/components/reactbits/{Counter,CountUp,ScrubField,SpotlightCard}.tsx` | Navigation, custom ARIA dropdown, theme switcher, React Bits adaptations |
| Client utilities | `src/utils/{constants,estimator,schemas,history,theme}.ts` | Re-exports, `localStorage` history, URL prefill builder, theme helpers |
| Tests | `shared/advisor.test.ts`, `src/utils/*.test.ts`, `src/services/api.test.ts`, `server/src/__tests__/api.test.ts`, `e2e/smoke.spec.ts` (+ `shared/estimator.test.ts` pending `agent/boq-tests`) | Unit, API integration (`mongodb-memory-server`), and Playwright E2E tests |
| CI & Deploy | `.github/workflows/ci.yml`, `render.yaml`, `vercel.json`, `vite.config.js`, `playwright.config.ts` | CI pipeline, hosting configs, dev proxy |
| Docs | `DESIGN.md`, `PROJECT_STATUS.md`, `README.md`, `docs/EXPLAINER.md` | Design tokens, status/roadmap, setup guide, this explainer |

**Known placeholders / incomplete items in code:**
- `server/src/models/Inquiry.ts` has no read/update admin endpoint or UI inbox.
- `Estimate.rateVersion` is hardcoded to `"v1"`; `shared/domain.ts` rates are static indicative baselines (no live pricing API or city-editable rate cards).
- `src/components/calculator/DownloadPDF.tsx`: on `master`, uses legacy slate/orange RGB colors (`[15, 23, 42]`, `[249, 115, 22]`) and lacks `try/catch` or double-click protection. **Pending `agent/buildwise-docs-sync` (`dd9057e` + `5be4ef4`):** adds `try/catch` with error toast, `isGenerating` disabled state (`Generating PDF...`, reset in `finally`), and `DESIGN.md` obsidian (`[24, 23, 21]`) / terracotta (`[204, 91, 43]`) banner and table header colors. Dark Mode `<canvas>` chart capture (light ticks/labels on white PDF pages) remains deferred on both.
- `server/src/middleware/auth.ts` has no password-reset, email verification, refresh token, or revocation flow.
- `shared/estimator.ts`: sub-sq.ft BOQ rounding overshoot (`master`) is fixed on pending `agent/boq-tests` (`2c15846`), not yet on `master`.

---

## 6. How to Run Locally

Prerequisites: Node.js 22 (matching `.github/workflows/ci.yml`) and a MongoDB instance if you want full cloud auth/persistence (optional for guest mode and tests).

```bash
# 1. Install frontend and backend dependencies
npm ci
npm --prefix server ci

# 2. Optional: configure backend env from template (do not commit .env)
# Copy server/.env.example to server/.env and supply local values:
#   NODE_ENV=development, PORT=5000, MONGODB_URI, JWT_SECRET,
#   CLIENT_ORIGIN=http://localhost:5173, COOKIE_NAME=buildwise_token,
#   optional GEMINI_API_KEY and GEMINI_MODEL

# 3. Start backend (port 5000) and frontend (port 5173)
npm --prefix server run dev
npm run dev
```

Vite proxies `/api/*` to `http://localhost:5000` (`vite.config.js`). You can also run `npm run dev` alone to exercise the calculator, local history, and offline deterministic advisor without MongoDB or the API running.

### Verification Commands

```bash
# Frontend (root vitest.config.ts excludes server/ and e2e/)
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium   # one-time browser install if needed
npm run test:e2e

# Backend (uses mongodb-memory-server; no external MongoDB required)
npm --prefix server run typecheck
npm --prefix server run lint
npm --prefix server test
npm --prefix server run build
```

---

## 7. How CI Works (`.github/workflows/ci.yml`)

Triggered on every `push` and `pull_request` targeting `master` or `main`, running two parallel jobs on `ubuntu-latest` with Node 22:

1. **`client` (`Frontend & E2E Smoke`):** `npm ci` → `npm run typecheck` → `npm run lint` → `npm test` → `npm run build` → `npx playwright install chromium --with-deps` → `npm run test:e2e`. Playwright (`playwright.config.ts`) starts `npm run preview -- --port 4173 --host 127.0.0.1 --strictPort` against the built `dist/` bundle (`reuseExistingServer: !process.env.CI`). Note that CI runs E2E **without** the Express server, so `/api/auth/me` fails at the proxy and tests validate the guest/offline fallback paths.
2. **`server` (`Backend API & Integration Tests`):** In `server/`: `npm ci` → `npm run typecheck` → `npm run lint` → `npm test` (Supertest + `mongodb-memory-server` with mocked `fetch` for Gemini) → `npm run build` (`esbuild`).

---

## 8. Defend It in Interview (Code-Grounded Q&A)

**Q: Why share `shared/` between frontend and backend instead of duplicating logic?**
A: Cost math, Zod bounds, and brief parsing must match across preview, offline fallback, and persistence. Sharing `domain.ts`, `estimator.ts`, `advisor.ts`, and `schemas.ts` avoids drift, and `POST /api/estimates` ignores client-submitted totals and recomputes `calculateEstimate(input)` on the server. Trade-off: `server/tsconfig.json` and `server/vitest.config.ts` must alias `zod`, and `shared/` uses `.js` relative imports for `NodeNext`.

**Q: How does the BOQ engine stay deterministic and prevent rounding drift?**
A: Every multiplier and rate in `shared/domain.ts` is static (`rateVersion: "v1"`), quantities round up (`Math.ceil`), and `mepAndMisc` / `otherMaterials` absorb remainders so buckets and BOQ rows reconcile. On `master`, scaled grey-structure rows can still overshoot `materialsBudget` by `₹1` on tiny areas (e.g., `0.025` sq.ft); pending `agent/boq-tests` (`2c15846`) adds a `while (overflow > 0)` clamp on the largest positive row and tests edge cases in `shared/estimator.test.ts`.

**Q: What subtle Zod bug did you catch with `PATCH /api/projects/:id`?**
A: On `master`, `updateProjectSchema` uses `createProjectSchema.partial()`, which keeps `.default(...)` wrappers active in Zod — empty `{}` payloads pass validation and omitting `location`/`description`/`constructionType` resets them to defaults during a rename. Pending `agent/buildwise-docs-sync` (`5be4ef4`) fixes it with explicit optional fields (no `.default()`) plus `.refine((v) => Object.keys(v).length > 0)`.

**Q: Why split the AI Scope & Budget Advisor into deterministic logic plus an optional LLM?**
A: LLMs hallucinate arithmetic and time out unpredictably. `parseProjectBrief`, `calculateEstimate`, and `analyzeEstimateBudget` run deterministically with zero API cost so every figure and recommendation delta is reproducible. Gemini (`server/src/services/llmAdvisor.ts`) only summarizes supplied numbers (`temperature: 0.2`, `maxOutputTokens: 260`, `AbortSignal.timeout(6000)`) and falls back to `mode: "deterministic"` (`200 OK`) if unset or failing.

**Q: What guardrails protect the advisor against misleading outputs?**
A: The prompt forbids inventing numbers, `advisorRequestSchema` bounds inputs client- and server-side, and pending `agent/buildwise-docs-sync` (`5be4ef4`) adds three more guards: suppressing `parsedBrief` when explicit `input` overrides `brief`, tightening bare `"margin"` to `(?:safety|cost)\s+margin`, validating `targetBudgetRaw` (`Number.isFinite && > 0`) on recommendation apply, noting when an old AI narrative is cleared, and logging only non-sensitive HTTP status/`Error.name` warnings outside `test`.

**Q: Why HTTP-only JWT cookies, and what are the auth trade-offs?**
A: Storing the 7-day JWT in an `httpOnly` cookie (`sameSite: "none"` + `secure` in production for Vercel → Render) prevents JS token theft via XSS. Pre-check returns `409 EMAIL_EXISTS` (pending `5be4ef4` also maps Mongo `11000` race errors to `EMAIL_EXISTS`). Trade-off: no refresh rotation, revocation list, password reset, email verification, or CSRF double-submit token yet — CORS allowlisting (`CLIENT_ORIGIN`) is the primary cross-origin guard today.

**Q: What are the trade-offs of the guest `localStorage` fallback?**
A: Visitors can use the calculator, charts, PDF export, and deterministic advisor immediately without signup or a live backend. Limits: `10`-item cap in one browser, no cross-device sync or project folders, data loss on storage clear, and sequential `POST` uploads on login. Pending `agent/buildwise-docs-sync` mitigates two sharp edges: strict `isValidSavedEstimate` checks (`dd9057e`) and deleting each draft immediately after its own `POST` succeeds (`5be4ef4`) so retries never duplicate uploaded items.

**Q: How does the client distinguish an offline API from a real backend crash?**
A: `apiFetch` flags errors with `isUnavailable: true` so guest/offline fallbacks only trigger when the API is unreachable. On `master`, any non-JSON response sets `isUnavailable: true`; pending `agent/buildwise-docs-sync` (`5be4ef4`) narrows that to non-JSON `response.ok`, `404`, or `>= 502` responses (treating HTML `500` as `HTTP_ERROR` with `isUnavailable: false`) and adds `recheckBackend` / **Retry connection** on `/login` so transient failures aren't stuck for `60s`.

**Q: How is testing structured, and what is NOT covered in CI?**
A: Three layers: fast root Vitest unit tests (`src/utils/*.test.ts`, `src/services/api.test.ts`, `shared/advisor.test.ts`, plus `shared/estimator.test.ts` pending `agent/boq-tests`), Express + Supertest + `mongodb-memory-server` integration tests (`server/src/__tests__/api.test.ts`, covering auth, cross-user `404` isolation, tampered-total recomputation, and mocked Gemini fallback), and Playwright E2E (`e2e/smoke.spec.ts`). Honest gap: CI runs Playwright against `vite preview` with no Express/MongoDB backend, so authenticated cloud CRUD and PDF binary contents are not exercised end-to-end in CI.

**Q: Where are the current scaling and UX limits?**
A: `express-rate-limit` uses in-memory stores (breaks across multiple replicas without Redis; `/api/projects` and `/api/estimates` also lack dedicated limiters on `master` until `workspaceLimiter` arrives in pending `5be4ef4`). `Estimate.input`/`result` are Mongoose `Mixed`, `rateVersion` is static `"v1"`, `Inquiry` has no admin inbox, `generateAdvisorNarrative` awaits up to 6s inside the request handler, and `DownloadPDF.tsx` captures `<canvas>` charts directly so Dark Mode labels can appear faint on white PDF pages (while `isGenerating` and `DESIGN.md` RGB colors arrive with pending `5be4ef4`).
