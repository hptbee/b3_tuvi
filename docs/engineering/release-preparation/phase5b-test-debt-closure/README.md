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

## F04 — Remaining Test Debt Closure (`NEON-P5C-09`) & Unregistered Suite Audit

- **`NEON-P5C-09` (`backend/test/ownerWave5DecisionPackage.test.mjs`):**
  - Separated frozen Wave 5 pre-release documentation pins in [OWNER_WAVE5_DECISION_PACKAGE.md](../../../planning/adoption/pending/OWNER_WAVE5_DECISION_PACKAGE.md) and [OWNER_DECISION_MASTER_INDEX.md](../../../planning/adoption/pending/OWNER_DECISION_MASTER_INDEX.md) (`cb6ba49c2770894c79aa6344ab437f33a201eca9c0324d83dda09609972ce00d`) from the live released [candidate.authored.json](../p3-pilot-fd-p3-28/candidate.authored.json) LF SHA-256 (`2ff8eb32f1455bbd89b8d347138b8dc2a85588886465efea585700d3c5e02b8d`) and canonical [v3-release.v1.json](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (`P3:formation:phiem_thuy_dao_hoa:1` / `v3u-UDM6Zm9ybWF0aW9uOnBoaWVtX3RodXlfZGFvX2hvYTox`, `publication: "released"`, `contentDigest: "4dd2aee1128ab63692db2c5475f915a1a3b9adfafbe83e4ac44e06c55022aae2"`).
  - Registered `test/ownerWave5DecisionPackage.test.mjs` in `unitTests` inside [runTests.mjs](../../../../backend/scripts/runTests.mjs) (`551` total registered: `428` unit, `123` integration, `13` serial; `3` external `docs/` + `548` `backend/test/`).
  - Updated [verify.mjs](../wave25-test-completeness/verify.mjs) (`verifyLiveInventory` & `verifyWave25LiveV2`) to validate explicit `promotions` of `lane === null` historical `executable_test_suite` entries while keeping [wave25-test-completeness.v1.json](../wave25-test-completeness/wave25-test-completeness.v1.json) and [wave25-test-completeness.live-v2.json](../wave25-test-completeness/wave25-test-completeness.live-v2.json) byte-for-byte untouched, with positive/negative promotion tests in [wave25TestCompleteness.test.mjs](../../../../backend/test/wave25TestCompleteness.test.mjs).
- **Full Audit of Remaining `101` Unregistered `backend/test/*.test.mjs` Suites (`0` Actionable Omissions):**
  - Executed all `101` remaining suites (`40` PASS, `50` FAIL, `11` TIMEOUT at `60s` under `4`-way concurrency):
    - `active_research_verifier` (`71`): `36` PASS, `32` FAIL, `3` TIMEOUT — inert Wave 3-23 campaign/packet verifiers.
    - `historical_snapshot` (`21`): `2` PASS, `15` FAIL, `4` TIMEOUT — frozen pre-Scope-004/005 or pre-fix snapshots.
    - `pr_branch_scoped_guard` (`9`): `2` PASS, `3` FAIL, `4` TIMEOUT — branch-scoped `git diff origin/main...HEAD` guards.
  - Spot-checked suites: `test/ownerDecisionQueue.test.mjs` (`FAIL` — subtest 1 pin mismatch on `wave16-that-sat-19-isolated-handoff.v1.json` + historical `14/14` & `16/79` doc locks) and `test/supportingCensusWave3.test.mjs` (`PASS` — frozen Wave 2/3 `RELEASED: 11` census).
- **`scripts/**/*.test.mjs` (`98`) & `docs/**/*.test.mjs` (`227`) Audit:**
  - `docs/**/*.test.mjs`: `3` registered in `runTests.mjs`; remaining `224` are research/campaign/pending-adoption packet validators (`chinh-tinh-final-13.test.mjs` and `cluster94AndGated184.test.mjs` each fail 1 subtest on pre-Scope-004/005 baseline drift).
  - `scripts/**/*.test.mjs`: `scripts/release/*.test.mjs` (`53`: `24` PASS, `19` FAIL on pre-Scope-004/005 batch snapshots / pre-revision digests, `10` TIMEOUT at `30s` under 4-way concurrency; `prepare-quan-loc-cohort.test.mjs` passes `10/10` standalone); `scripts/trust/trust-roots.test.mjs` now passes `68/68` after registering `temporalClauseReadiness.js -> d7Temporal.js` in `scripts/trust/trust-roots.json` and `docs/planning/OD_M1_FINAL_DECISIONS.md`; `scripts/qa/audit-supporting-150-inventory.test.mjs` and `supporting-150-owner-path.test.mjs` fail on pre-Scope-004/005 expectations; `authority-contract.test.mjs` and `policy-history-contract.test.mjs` are env-bound (`B3_QA_REVIEW_ROOT`, `B3_QA_REVIEW_SHA`).

See [phase5b-test-debt-census.v1.json](phase5b-test-debt-census.v1.json) for the per-suite failure and unregistered-audit breakdown.
