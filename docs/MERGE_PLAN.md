# BuildWise — Merge Readiness & PR Plan

Non-mutating dry-run merge audit performed from `master` (`cb5c1df`) on branch `agent/buildwise-merge-plan`. No branches were merged, pushed to `master`, or modified.

---

## 1. Branch Inventory (vs `master` at `cb5c1df`)

| Branch | Head | Base / Ancestry | Commits Ahead | Files Changed | Diff Stat | Summary |
| --- | --- | --- | ---: | ---: | --- | --- |
| `agent/explainer` | `f6a4ac2` | `master` (`cb5c1df`) | 1 | 1 | `306 +` | Adds `docs/EXPLAINER.md` (architecture, shared BOQ engine, API/guest fallback, AI advisor, key files map, CI, interview guide). |
| `agent/boq-tests` | `2c15846` | `master` (`cb5c1df`) | 1 | 2 | `395 +` | Adds `shared/estimator.test.ts` (`373 +`) and clamps scaled grey-structure BOQ rounding overflow against `materialsBudget` in `shared/estimator.ts` (`22 +`). |
| `agent/buildwise-readme-review` | `dd9057e` | `master` (`cb5c1df`) | 1 | 7 | `214 +`, `93 -` | Refreshes `README.md`, adds `docs/BUG_REVIEW.md`, and adds safe error/storage guards in `Dashboard.tsx`, `ResultCard.tsx`, `DownloadPDF.tsx`, `history.ts`, and `history.test.ts`. |
| `agent/buildwise-bugfix` | `5be4ef4` | `agent/buildwise-readme-review` (`dd9057e`) | 2 (`dd9057e`, `5be4ef4`) | 21 | `457 +`, `135 -` | Contains `dd9057e` verbatim plus 17-file follow-up (`284 +`, `83 -`): explicit optional `updateProjectSchema`, `workspaceLimiter`, `EMAIL_EXISTS` (`11000`), `parsedBrief` guard, tighter `"margin"` regex, `api.ts` non-JSON `500` classification, `recheckBackend` retry button, per-item `Dashboard` sync delete, `llmAdvisor.ts` non-sensitive warning logs, `AiAdvisorPanel` budget validation, `DownloadPDF` `isGenerating` guard + obsidian/terracotta RGB tokens, unit/API/E2E tests, and updated `docs/BUG_REVIEW.md`. |

Verified ancestry: `git merge-base --is-ancestor agent/buildwise-readme-review agent/buildwise-bugfix` exited `0` (i.e., `agent/buildwise-readme-review` is fully contained inside `agent/buildwise-bugfix`).

---

## 2. Dry-Run Merge Matrix (`git merge-tree --write-tree`)

All checks were executed without touching the working tree, index, or `master`. Exit code `0` means a conflict-free merge tree was computed.

### Each Branch into `master` (`cb5c1df`)

| Merge Pair | Exit Code | Result | Tree Hash | Conflicts |
| --- | ---: | --- | --- | --- |
| `master` + `agent/explainer` | `0` | Clean | `a5774cf4388582570245c5dedc7c1281267ce56f` | None |
| `master` + `agent/boq-tests` | `0` | Clean | `039ace163b68b0015a1a55392047ccfb3f265ab7` | None |
| `master` + `agent/buildwise-readme-review` | `0` | Clean | `15fa9850aea49bfe3e8e1834616a30f74c78b49f` | None |
| `master` + `agent/buildwise-bugfix` | `0` | Clean | `3d6b4fe080913341096111cec60b678562f0960a` | None |

### Pairwise Across Agent Branches

| Merge Pair | Exit Code | Result | Tree Hash | Conflicts |
| --- | ---: | --- | --- | --- |
| `agent/explainer` + `agent/boq-tests` | `0` | Clean | `ed01230cb62fc04f8818e34fe4b84aa3cfe94add` | None |
| `agent/explainer` + `agent/buildwise-readme-review` | `0` | Clean | `7cf0b6a470d0a166f09d646bf2fdbd0c196eb780` | None |
| `agent/explainer` + `agent/buildwise-bugfix` | `0` | Clean | `2dc6b4a99591b7f31448ba2c459570bcfc6f52c8` | None |
| `agent/boq-tests` + `agent/buildwise-readme-review` | `0` | Clean | `9af838165eaaab3b9552714f7706c9046c40df44` | None |
| `agent/boq-tests` + `agent/buildwise-bugfix` | `0` | Clean | `a1f7b1b26199f8f98b8e297584d6d5235baed3dd` | None |
| `agent/buildwise-readme-review` + `agent/buildwise-bugfix` | `0` | Clean (ancestor fast-forward) | `3d6b4fe080913341096111cec60b678562f0960a` | None |

---

## 3. Overlapping Files (from `git diff --name-only master..<branch>`)

| Branch Pair | Overlapping Files | Details |
| --- | ---: | --- |
| `agent/explainer` & `agent/boq-tests` | `0` | Disjoint (`docs/` vs `shared/estimator.*`). |
| `agent/explainer` & `agent/buildwise-readme-review` | `0` | Disjoint (`docs/EXPLAINER.md` vs `README.md`, `docs/BUG_REVIEW.md`, `src/`). |
| `agent/explainer` & `agent/buildwise-bugfix` | `0` | Disjoint. |
| `agent/boq-tests` & `agent/buildwise-readme-review` | `0` | Disjoint. |
| `agent/boq-tests` & `agent/buildwise-bugfix` | `0` | Both touch `shared/`, but different files (`shared/estimator.*` vs `shared/schemas.ts`, `shared/advisor.*`). |
| `agent/buildwise-readme-review` & `agent/buildwise-bugfix` | `7` | Expected because `bugfix` is stacked on `dd9057e`: `README.md`, `src/components/calculator/ResultCard.tsx`, `src/utils/history.ts`, `src/utils/history.test.ts` (identical to `dd9057e`), plus `docs/BUG_REVIEW.md`, `src/components/calculator/DownloadPDF.tsx`, `src/pages/Dashboard.tsx` (further modified in `5be4ef4`). |

---

## 4. Recommended PR Order

1. **`agent/boq-tests`** (`2c15846`) — Smallest code diff (2 files), adds deterministic BOQ edge-case tests and fixes grey-structure rounding overflow in `shared/estimator.ts`. Zero overlap with all other branches.
2. **`agent/buildwise-bugfix`** (`5be4ef4`) — Subsumes `agent/buildwise-readme-review` (`dd9057e`), including the high-severity `updateProjectSchema` fix, API/auth/advisor hardening, PDF updates, `README.md`, and `docs/BUG_REVIEW.md`.
   - **Close `agent/buildwise-readme-review` without merging** if merging `agent/buildwise-bugfix` directly.
   - If you prefer reviewing `agent/buildwise-readme-review` as a separate PR first, merge it using a **merge commit** (not squash merge) so `dd9057e` stays an ancestor of `master`; otherwise `agent/buildwise-bugfix` will replay `dd9057e` against the squashed commit on the 3 re-edited files (`docs/BUG_REVIEW.md`, `src/components/calculator/DownloadPDF.tsx`, `src/pages/Dashboard.tsx`).
3. **`agent/explainer`** (`f6a4ac2`) — Docs-only (`docs/EXPLAINER.md`), zero conflicts with any branch.
4. **Optional small follow-up docs sync PR** (after 1–3 land) — Reconcile the minor stale notes listed in Section 6 below.

---

## 5. Post-Merge Verification Commands

Matches both jobs in `.github/workflows/ci.yml` (`client` and `server`). Run after merging each code PR (steps 1 and 2); `agent/explainer` is docs-only, though running `npm test` is cheap.

**Root / Client (`BuildWise CI` → `Frontend & E2E Smoke`):**

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

**Server (`BuildWise CI` → `Backend API & Integration Tests`):**

```bash
npm --prefix server run typecheck
npm --prefix server run lint
npm --prefix server test
npm --prefix server run build
```

---

## 6. Risks & Cross-Branch Notes (From Inspected Diffs)

1. **Squash-merge trap between `readme-review` and `bugfix`:** Merging `agent/buildwise-readme-review` via squash creates a new SHA without `dd9057e` as an ancestor, risking unnecessary conflicts on `docs/BUG_REVIEW.md`, `DownloadPDF.tsx`, and `Dashboard.tsx` when `agent/buildwise-bugfix` merges next. Prefer merging `agent/buildwise-bugfix` directly and closing `readme-review`.
2. **Semantic interaction in `shared/` (no file conflict):**
   - `agent/boq-tests` edits `shared/estimator.ts` (`while (overflow > 0)` decrements the largest positive grey-structure item by `₹1` and recomputes `unitRate` when `scaleRatio !== 1`) and tests tiny positive areas including `0.005`–`0.1` sq.ft.
   - `agent/buildwise-bugfix` intentionally keeps `calculatorSchema.area` as `.positive()` (no higher minimum bound) in `shared/schemas.ts`, so `area: 0.1` remains valid across both branches. If a minimum area is added later as a product decision, update `shared/estimator.test.ts` accordingly.
   - `agent/buildwise-bugfix` replaces `createProjectSchema.partial()` with explicit optional fields + non-empty `.refine()` in `shared/schemas.ts`. Verify any future client PATCH payload sends at least one field.
3. **Stale documentation across parallel branches:**
   - On `agent/buildwise-bugfix`, `DownloadPDF.tsx` was updated from `[15, 23, 42]` / `[249, 115, 22]` to obsidian `[24, 23, 21]` and terracotta `[204, 91, 43]`, yet `README.md` (from `dd9057e`) and `docs/EXPLAINER.md` (on `agent/explainer`) still describe `DownloadPDF.tsx` as using legacy slate/orange RGB colors.
   - `README.md` and `docs/BUG_REVIEW.md` on `agent/buildwise-bugfix` still list the `shared/estimator.ts` rounding overflow bug as unfixed/deferred because `agent/boq-tests` had not merged yet. Once `agent/boq-tests` lands, mark it resolved in both docs.
   - `docs/EXPLAINER.md` was written against `master` (`cb5c1df`), before `agent/buildwise-bugfix` added `workspaceLimiter`, explicit `updateProjectSchema` fields (no `.default()`), Mongo `11000` → `EMAIL_EXISTS`, `parsedBrief` suppression when `input` is supplied, and `isGenerating` on PDF export.
4. **Coverage boundary in CI:** `.github/workflows/ci.yml` runs `npm run test:e2e` against `vite preview` without starting the Express backend or MongoDB, so authenticated cloud CRUD and live Gemini advisor paths remain covered only by server integration tests (`server/src/__tests__/api.test.ts` with `mongodb-memory-server`), not full-stack browser E2E.
5. **Unrun in this audit:** Only the `master` baseline `npm test` suite is executed on `agent/buildwise-merge-plan`. Combined post-merge trees (e.g., `boq-tests` + `bugfix` together) were verified conflict-free by `git merge-tree --write-tree`, not compiled or tested as merged working trees.
