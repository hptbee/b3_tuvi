# Phase 5B WS1 — Test Debt Closure and Regression Census

Baseline commit: `ed133c7df43ff848b26796511cb1325f362fd775` (`origin/main` after PR #1099).
Branch: `anti1/p5b-test-debt-closure`.

## Before / After Execution Summary

| Surface | Baseline (`ed133c7d`) | After WS1 Fixes | Deferred / Env-Bound |
|---|---|---|---|
| Backend (`node backend/scripts/runTests.mjs`, `TEST_JOBS=2`) | `505 / 545` PASS (`40` FAIL, `0` timeouts) | **`543 / 545` PASS** (`2` FAIL, `0` non-deferred FAIL) | `2` Docker-deferred (`starRuntimePackaging.test.mjs`, `v3PublicGateway.test.mjs`) |
| Frontend (`npm test`, `eslint`, `vite build`) | `103 / 103` files (`1,932 / 1,932` tests), lint PASS, build PASS | Unchanged (`103 / 103` files PASS) | None |
| `scripts/release/ai-review-tools.test.mjs` | `3` failed (`record:` tests on `cu_mon`, `thien_luong`, `thien_co`) | **`10 / 10` PASS** | None |
| `scripts/release/prepare-quan-loc-cohort.test.mjs` | Failed (stale snapshot `155/1163/1153`) | **`10 / 10` PASS** | None |
| `scripts/release/prepare-quan-loc-batch2-cohort.test.mjs` | Failed (stale snapshot) | **`8 / 8` PASS** | None |
| `scripts/release/report-supporting-campaign.test.mjs` | Failed (`947/948` -> `1010/1012`) | **`13 / 13` PASS** | None |
| `scripts/planning/build-chinhtinh-coverage.mjs --check` | Failed (Scope-004/005 `LEFT_RULES` gaps) | **PASS** (`COVERAGE_MATRIX.md` updated to `168/168`) | None |
| Core gates (`verify:local:test`, `buildV3Release --check`, `check-star-ledger --all`, `docs:links`, `git diff --check`) | PASS | **PASS** | `authority-contract.test.mjs` requires `B3_QA_REVIEW_ROOT` & `B3_QA_REVIEW_SHA` |

## Root-Cause Summary

1. **1 Real Production Defect Fixed (`goldenChartCorpusPhase4.js`):** Replaced `new URL('.', repoRootUrl).pathname` with `fileURLToPath(repoRootUrl)` so Windows paths do not fail with `/D:/...` `ENOENT` in `phase4GoldenAdversarialSuite.test.mjs`.
2. **HTTP Non-Substitution Preserved (`Wave 15` & `Wave 24`):** Because `1,094 / 1,094` reachable major + supporting cells are now canonically released (`dynamicUnreleasedCell === null`), updated `runLivePublicHttpDisclosureCheck` and `runLiveHttpIsolationGuard` to test an isolated `createApp({ v3Release: createV3Interpreter([]) })` negative control over HTTP so `Cache-Control: no-store` and OD-UX-01 non-substitution stay genuinely verified.
3. **37 Stale Pre-Scope-004/005 & Pre-#1099 Snapshots/Allowlists Updated:** Classified and updated root-cause assertions across static allowlists (`p2BrightnessCompilePath`, `temporalStructure`, `tuHoaProfile`, `domainAuthorityHistoryRegression`, `cluster94Contracts`), monotonic release bounds (`Wave 19`, `Wave 24`, `Wave 25`, `v3WaveRelease`, `p2BatchGServed`, `supportingCanonical948Successor`), pinned pending `MDC-SUPCTX-S4` verification (without modifying pinned Owner artifacts), and generated cohort/wave reports.
4. **2 Docker-Deferred Suites Left Untouched:** `test/starRuntimePackaging.test.mjs` and `test/v3PublicGateway.test.mjs` remain intentionally failing/unmodified under the `AGENTS.md` Docker deferral directive.

See [phase5b-test-debt-census.v1.json](phase5b-test-debt-census.v1.json) for the per-suite failure breakdown.
