# BuildWise — Code & Bug Review

Audit of `src/`, `server/`, and `shared/`. Initial small safe fixes landed on `agent/buildwise-readme-review`; follow-up safe, well-scoped fixes landed on `agent/buildwise-bugfix` (branched from `agent/buildwise-readme-review`); documentation reconciliation landed on `agent/buildwise-docs-sync`; API contract tests landed on `agent/buildwise-api-tests`; CORS `403` fix and frontend component tests landed on `agent/buildwise-frontend-tests`; BOQ rounding overflow landed on `master` via `agent/boq-tests` (`97ef304`). Dark Mode PDF chart capture fix landed on `agent/bugfix-e2e`.

---

## Fixed on `agent/buildwise-readme-review`

| # | File & Line | Severity | Finding | Fix Applied |
|---|---|---|---|---|
| 1 | `src/pages/Dashboard.tsx:180-208` | Medium | `deleteProjectMutation` and `deleteEstimateMutation` omitted `onError` handlers, so failed deletes silently did nothing. | Added `onError` toast handlers using `ApiError` message fallback. |
| 2 | `src/components/calculator/ResultCard.tsx:56-67` | Medium | `handleSaveClick` awaited `onSave(...)` without `try/catch`, producing unhandled promise rejections on failed cloud saves. | Wrapped `await onSave(...)` in `try/catch` (caller `onError` displays the toast; `setLabel("")` skips on error). |
| 3 | `src/components/calculator/DownloadPDF.tsx:17-197` | Medium | `generatePDF` lacked `try/catch` around dynamic `jspdf`/`jspdf-autotable` imports, chart capture, and `doc.save()`. | Wrapped `generatePDF` in `try/catch` with user-facing error toast. |
| 4 | `src/utils/history.ts:52-68` | Low | `isValidSavedEstimate` only checked `typeof result.totalCost === "number"`, allowing partial corrupted `localStorage` entries to crash `ResultCard`. | Hardened guard to verify finite `totalCost`, array `boqItems`/`tierComparison`, and object `materials`/`costBreakdown`. Covered in `src/utils/history.test.ts`. |

---

## Fixed on `agent/buildwise-bugfix`

| # | File & Line | Severity | Finding | Fix Applied & Verification |
|---|---|---|---|---|
| 5 | `shared/schemas.ts:102-125` | **High** | `createProjectSchema.partial()` kept Zod `.default(...)` wrappers active: empty `{}` PATCH payloads passed validation **and** renaming a project (`{ name }`) silently reset `location`, `description`, and `constructionType` to `""`, `""`, and `"Residential"`. | Replaced with explicit optional fields (no `.default()`) + `.refine((v) => Object.keys(v).length > 0)`. Verified both empty-`{}` `400 VALIDATION_ERROR` and omitted-field preservation in `server/src/__tests__/api.test.ts`. |
| 6 | `server/src/routes/advisor.ts:25-27` & `src/components/calculator/AiAdvisorPanel.tsx:37-38` | Low | Supplying both `brief` and explicit `input` returned `parsedBrief` from `brief` even though `estimate` was computed from `input`, causing mismatched extracted tags. | Set `parsedBrief = !input && brief ? parseProjectBrief(brief) : null` in both server route and local offline fallback. Tested in `server/src/__tests__/api.test.ts`. |
| 7 | `shared/advisor.ts:179-180` | Low | Bare `"margin"` keyword triggered 5% contingency on unrelated phrases like `"small margin of error"`. | Tightened pattern to `\b(?:contingency\|buffer\|approvals?\|(?:safety\|cost)\s+margin)\b`. Tested in `shared/advisor.test.ts`. |
| 8 | `server/src/app.ts:63-69,80-81` | Medium | `/api/projects` and `/api/estimates` had no dedicated rate limiters. | Added `workspaceLimiter` (`120` req / 15 min; `1000` in test) to both routers. (Shared Redis store remains deferred — see below.) |
| 9 | `server/src/routes/auth.ts:25-31,46-57` | Low | Concurrent duplicate registrations hit Mongo error `11000` and returned generic `CONFLICT` instead of `EMAIL_EXISTS`. | Caught `code === 11000` in `/register` returning `409 EMAIL_EXISTS` (matching the existing `findOne` pre-check). Verified `EMAIL_EXISTS` code in `server/src/__tests__/api.test.ts`. |
| 10 | `src/services/api.ts:53-65` | Low | Non-JSON `500` HTML error pages were misclassified as `isUnavailable: true` (`API_UNAVAILABLE`), conflating backend crashes with an offline API. | Only treat non-JSON `response.ok`, `404`, or `>= 502` responses as `API_UNAVAILABLE`; return `HTTP_ERROR` with `isUnavailable: false` for other non-JSON responses. Tested in `src/services/api.test.ts`. |
| 11 | `src/context/AuthContext.tsx:16,27,48-50` & `src/pages/Login.tsx:110-128` | Low | Transient initial `/api/auth/me` failure latched `isBackendAvailable` to `false` for `60s` with no retry control on `/login`. | Exposed `recheckBackend` (`refetch()`) and added a **Retry connection** button in `/login`'s offline banner. Tested via Playwright `e2e/smoke.spec.ts` (alongside advisor `500` UI error-alert coverage). |
| 12 | `src/pages/Dashboard.tsx:210-248` | Low | Sequential `syncLocalMutation` only cleared `localStorage` in `onSuccess` after all uploads succeeded, so a failure on item 3/5 left items 1–2 stored locally and duplicated them on retry. | Remove each draft from `localStorage` and React state immediately after its individual `POST` succeeds, and invalidate `["estimates"]` on both success and error. |
| 13 | `server/src/services/llmAdvisor.ts:59-79` | Low | Upstream Gemini errors/timeouts returned `null` silently with zero server diagnostics. | Added non-sensitive `console.warn` outside `test` logging only HTTP status or `Error.name` (never API keys or user briefs). |
| 14 | `src/components/calculator/AiAdvisorPanel.tsx:126-156` | Low | Applying a recommendation parsed `targetBudgetRaw` without validating `Number.isFinite` / `> 0` and silently cleared `narrative`. | Validated typed budget fallback (`Number.isFinite && > 0`) and noted `(AI summary cleared for updated scope)` in the toast when a narrative is reset. |
| 15 | `src/components/calculator/DownloadPDF.tsx:1,17-22,33-38,98,122,142,151,166,200-213` | Low | Export button lacked `isGenerating` double-click protection, and header/table colors used legacy slate/orange RGB values instead of `DESIGN.md` tokens. | Added `isGenerating` disabled state (`Generating PDF...`, reset in `finally`) and aligned banner/header RGB colors to obsidian (`[24, 23, 21]`) and terracotta (`[204, 91, 43]`). |

---

## Fixed on `agent/buildwise-frontend-tests`

| # | File & Line | Severity | Finding | Fix Applied & Verification |
|---|---|---|---|---|
| 16 | `server/src/app.ts:33` | Low | Disallowed CORS origins passed a plain `Error` to `errorHandler`, returning `500 INTERNAL_ERROR` instead of `403`. | Passed `new AppError(403, "Origin not allowed by CORS", "CORS_FORBIDDEN")` while leaving allowed-origin behavior unchanged. Verified blocked `403 CORS_FORBIDDEN` and allowed `200` origin headers in `server/src/__tests__/api.test.ts`. |

---

## Resolved on `master` via `agent/boq-tests` (`97ef304`) & Fixed on `agent/bugfix-e2e`

| # | File & Line | Severity | Finding | Fix Applied & Verification |
|---|---|---|---|---|
| 17 | `shared/estimator.ts:201-221` | Medium | Scaled grey-structure BOQ items could overshoot `materialsBudget` by `₹1` on tiny schema-valid areas (e.g., `area: 0.025`). | Merged via `agent/boq-tests` (`97ef304`): `while (overflow > 0)` decrements the largest positive item by `₹1` and recomputes `unitRate`. Covered in `shared/estimator.test.ts`. |
| 18 | `src/utils/pdfCharts.ts` & `src/components/calculator/DownloadPDF.tsx` | Medium | Chart `<canvas>` snapshots captured in Dark Mode carried light grey legend/tick text onto the white PDF background. | Extracted `captureChartForPdf` (`agent/bugfix-e2e` → `agent/dark-pdf-check`) to synchronously apply light-mode legend/tick/grid/pie-border colors with `chart.update("none")`, capture PNG, and restore original colors in `finally`. Unit-tested in `src/utils/pdfCharts.test.ts`; 2-page PDF layout visually inspected locally via Node `jsPDF` (canvas chart PNGs require browser run). |

---

## Deferred / Skipped Items (With Reasons)

| File & Line | Severity | Finding | Why Deferred |
|---|---|---|---|
| `shared/schemas.ts:9-15` | Low | `calculatorSchema.area` uses `.positive()` without a practical minimum (e.g., `10` or `100` sq.ft). | **Product decision** — changing accepted bounds alters public validation semantics (and `shared/estimator.test.ts` asserts `0.1` is accepted). |
| `server/src/middleware/auth.ts:12-28` | Medium | Stateless 7-day JWT cookies lack CSRF double-submit tokens, refresh rotation, logout revocation, password reset, and email verification. | **Architecture/product decision** — changes cross-origin cookie/session contract and requires email infrastructure not provisioned here. |
| `server/src/app.ts` (rate-limit store) | Medium | `express-rate-limit` uses default in-memory stores rather than Redis. | **Infra / paid service** — single Render instance does not require Redis; provision a shared store before horizontal scaling. |
| `server/src/routes/inquiries.ts:1-23` | Medium | `POST /api/inquiries` stores leads, but no admin `GET`/`PATCH` API or dashboard inbox exists. | **Product decision** — `User` model currently has no `role`/`isAdmin` authorization field or triage workflow. |
| `server/src/models/Estimate.ts:23-35` & `server/src/routes/estimates.ts:27-35` | Low | `input`/`result` use `Schema.Types.Mixed`, `rateVersion` is hardcoded `"v1"`, and `GET /api/estimates` is unpaginated. | **Schema/API contract evolution** — best paired with Phase 7 versioned city rate cards and live DB datasets. |
| `shared/advisor.ts:154-177` (`"city"` keyword) | Low | Bare `"city"` keyword maps to `Tier 2 (City)` even without a city name. | **Low-impact ambiguity** — left untouched because `"my city"`/`"in a city"` phrasing is often intentionally Tier 2. |
