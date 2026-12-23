# BuildWise — Code & Bug Review

Audit of `src/`, `server/`, and `shared/` performed on branch `agent/buildwise-readme-review` (branched from `master` at `cb5c1df`). Only small, safe fixes with low blast radius were applied directly on this branch; broader architectural items are documented below with suggested fixes.

---

## Fixed on This Branch

| # | File & Line | Severity | Finding | Fix Applied |
|---|---|---|---|---|
| 1 | `src/pages/Dashboard.tsx:180-208` | Medium | `deleteProjectMutation` and `deleteEstimateMutation` omitted `onError` handlers (unlike `createProjectMutation`, `updateProjectMutation`, and `syncLocalMutation`), so failed deletes silently did nothing with no user feedback. | Added `onError` toast handlers using `ApiError` message fallback. |
| 2 | `src/components/calculator/ResultCard.tsx:56-67` | Medium | `handleSaveClick` awaited `onSave(...)` without `try/catch`; when `saveCloudMutation.mutateAsync` threw on a failed API save, it produced an unhandled promise rejection in the console. | Wrapped `await onSave(...)` in `try/catch` (caller `onError` still surfaces the toast and `setLabel("")` still skips on error). |
| 3 | `src/components/calculator/DownloadPDF.tsx:17-197` | Medium | `generatePDF` had no `try/catch` around dynamic `import("jspdf")`, `import("jspdf-autotable")`, chart base64 capture, or `doc.save()`. | Wrapped `generatePDF` in `try/catch` displaying a user-facing error toast on failure. |
| 4 | `src/utils/history.ts:52-68` | Low | `isValidSavedEstimate` only checked `typeof result.totalCost === "number"`, allowing corrupted `localStorage` records missing `boqItems`, `tierComparison`, `materials`, or `costBreakdown` to crash `ResultCard` when loaded. | Hardened guard to verify finite `totalCost`, array `boqItems`/`tierComparison`, and object `materials`/`costBreakdown`. Added unit test in `src/utils/history.test.ts`. |

---

## Documented Findings (Not Changed on This Branch)

### Shared BOQ Engine & Validation (`shared/`)

| File & Line | Severity | Finding | Suggested Fix |
|---|---|---|---|
| `shared/estimator.ts:201-205` | Medium | When `rawSum > materialsBudget` and `scaleRatio < 1`, per-line `Math.round` can push `greyStructureTotal` above `materialsBudget` (verified: `area: 0.025`, `Commercial`, `Premium`, `Tier 1 (Metro)`, `1` floor, `customRatePerSqft: 500` gives `materialsBudget: 7`, `boqSum: 8`), while `Math.max(0, ...)` clamps `otherMaterials` to `0` and breaks `boqSum === costBreakdown.materials`. | Subtract rounding overflow from the largest positive grey-structure BOQ item and recalculate its scaled `unitRate` (note: already fixed separately on branch `agent/boq-tests`). |
| `shared/schemas.ts:9-15` | Low | `calculatorSchema.area` uses `.positive()` without a practical minimum (e.g., `.min(1)` or `.min(100)`), allowing sub-square-foot values like `0.001` that trigger the scaling/rounding edge cases above. | Set an intentional minimum (such as `.min(10)` or `.min(100)`) if sub-sq.ft inputs aren't meant to be accepted. |
| `shared/schemas.ts:102` | Low | `updateProjectSchema = createProjectSchema.partial()` accepts an empty `{}` PATCH payload as valid. | Add `.refine((v) => Object.keys(v).length > 0, "Provide at least one field to update")`. |
| `shared/schemas.ts:115-133` | Low | `advisorRequestSchema` allows supplying both `brief` and `input` simultaneously; `server/src/routes/advisor.ts:29` uses `input` for the estimate while still returning `parsedBrief` for `brief`, which can show extracted tags that disagree with the computed estimate. | Either enforce mutual exclusion (`brief` XOR `input`) or return `parsedBrief: null` when explicit `input` takes precedence. |
| `shared/advisor.ts:154-177` | Low | Brief parsing regexes are order-sensitive and match bare keywords (e.g., `"city"` forces `Tier 2`, `"margin"` enables contingency even in unrelated phrases like `"small margin of error"`). | Tighten keyword patterns (e.g., require budget/buffer context for `margin`, add explicit confidence/unmatched warnings) and keep all assumptions visible. |

### Auth, Security & Guest Fallback (`server/`, `src/context/`, `src/services/`)

| File & Line | Severity | Finding | Suggested Fix |
|---|---|---|---|
| `server/src/middleware/auth.ts:12-28` | Medium | Stateless 7-day JWT cookies lack CSRF protection (production uses `SameSite=None; Secure` for Vercel → Render cross-origin requests), refresh-token rotation, or server-side revocation. | Add a double-submit CSRF token or custom header check on state-changing routes, shorten access token lifetime with refresh rotation, and add logout revocation if needed for sensitive accounts. |
| `server/src/app.ts:42-62,73-74` | Medium | `express-rate-limit` uses default in-memory stores (counters reset on restart and do not share state across multiple replicas), and `/api/projects` and `/api/estimates` have no dedicated rate limiters. | Attach rate limiters to `/api/projects` and `/api/estimates`; back `express-rate-limit` with a shared store (e.g., Redis) before scaling past one instance. |
| `server/src/routes/inquiries.ts:1-23` | Medium | Public `POST /api/inquiries` stores leads with `status: "new"`, but no authenticated admin `GET`/`PATCH` endpoint or dashboard UI exists to read or triage them. | Add role-gated admin inquiry endpoints (`GET /api/inquiries`, `PATCH /api/inquiries/:id`) and a leads tab in `/dashboard`. |
| `server/src/routes/auth.ts:25-34` | Low | Duplicate email check uses `findOne` before `create`; under concurrent registration requests, the second hits Mongo error `11000`, mapped by `server/src/middleware/errorHandler.ts:63-68` to generic `CONFLICT` instead of `EMAIL_EXISTS`. | Catch `code === 11000` specifically in `/register` (returning `EMAIL_EXISTS`) or standardize on `CONFLICT` in client logic. |
| `server/src/models/Estimate.ts:23-35` | Low | `input` and `result` use `mongoose.Schema.Types.Mixed` (relying solely on Zod route validation and server recomputation), and `rateVersion` is hardcoded to `"v1"`. | Define typed nested sub-schemas if direct DB scripts will write estimates, and tie `rateVersion` to a real versioned rate-card table when introducing editable city rates. |
| `server/src/routes/estimates.ts:27-35` | Low | `GET /api/estimates` returns all user estimates without pagination (`limit`/`skip` or cursor). | Add bounded pagination (`limit`, `skip` / cursor) as saved histories grow. |
| `src/context/AuthContext.tsx:26-45` | Low | Initial `/api/auth/me` query sets `retry: false` and `staleTime: 60_000`; a transient startup error latches `isBackendAvailable` to `false` with no retry button on `/login`. | Add a manual retry action on the offline banner or retry once on transient `5xx`/network failures. |
| `src/services/api.ts:53-75` | Low | Any non-JSON response (including an HTML `500` proxy/error page) is marked `isUnavailable: true` (`API_UNAVAILABLE`), which conflates genuine backend crashes with an unconfigured/offline API. | Distinguish network/`502-504`/HTML-`200` SPA fallback from non-JSON `500` server errors when displaying messages. |
| `src/pages/Dashboard.tsx:210-228` | Low | Local-draft cloud sync uploads items sequentially in a `for` loop (`await estimatesApi.create(...)`). If item 3 of 5 fails, items 1–2 remain persisted while `localStorage` is not cleared, so retrying duplicates items 1–2. | Add a transactional/bulk `POST /api/estimates/batch` endpoint or remove each item from `localStorage` immediately after its individual `POST` succeeds. |

### AI Advisor Fallbacks (`server/src/services/`, `src/components/calculator/`)

| File & Line | Severity | Finding | Suggested Fix |
|---|---|---|---|
| `server/src/services/llmAdvisor.ts:56-73` | Low | Upstream Gemini failures, `429` quota errors, timeouts (`6s`), and missing `GEMINI_API_KEY` all return `null` with no structured server logging, making production LLM outages invisible. | Emit minimal structured logs (status code / error type only — never API keys or full user prompts) when Gemini returns non-OK or times out. |
| `src/components/calculator/AiAdvisorPanel.tsx:122-145` | Low | Applying a recommendation silently clears `narrative` (`null`) and resets `mode` to `"deterministic"`, and reads `targetBudgetRaw` without checking `Number.isFinite(parsed) && parsed > 0`. | Guard `nextTarget` with `Number.isFinite(n) && n > 0` and briefly note when an AI narrative was cleared due to changed parameters. |

### PDF Generation (`src/components/calculator/DownloadPDF.tsx`)

| File & Line | Severity | Finding | Suggested Fix |
|---|---|---|---|
| `src/components/calculator/DownloadPDF.tsx:167-179` | Medium | `pieChartRef.current?.toBase64Image()` and `barChartRef.current?.toBase64Image()` capture transparent `<canvas>` snapshots directly. When the user is in **Dark Mode**, Chart.js renders light grey legends/ticks (`#cbccc4` / `#9e9a92`), making chart labels faint or illegible against the white PDF page. | Temporarily paint/render light-theme chart colors or export via an offscreen canvas with a white background and dark legend/tick palette before embedding in the PDF. |
| `src/components/calculator/DownloadPDF.tsx:30,34,94,118,162` | Low | PDF banner and table headers still use legacy slate/orange RGB values (`[15, 23, 42]` and `[249, 115, 22]`) rather than `DESIGN.md`'s obsidian (`#181715`) and terracotta (`#cc5b2b`). | Update `setFillColor`/`setTextColor`/`headStyles.fillColor` to `[24, 23, 21]` and `[204, 91, 43]`. |
| `src/components/calculator/DownloadPDF.tsx:199-206` | Low | Export button has no `isGenerating` disabled state, allowing rapid double-clicks to trigger duplicate lazy chunk imports and downloads. | Track `isGenerating` boolean state around `generatePDF` and disable the button while exporting. |
