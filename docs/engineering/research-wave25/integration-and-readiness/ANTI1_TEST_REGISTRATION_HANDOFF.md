# Anti 1 Test Registration & Runner Handoff (Wave 25 Cohort 4)

## Required 5-Point Handoff Record

1. **Source Anti & Target Anti / PR / Branch:** `Source Anti: Anti 3` (Cohort 4 Integration & Readiness) -> `Target Anti: Anti 1` (Release Commander); PR `#1019`, branch `anti3/wave25-integration-cache-and-readiness` (rebased/merged with `main` through `#1017` and `#1018`, plus Cohort 4 commits; exact latest commit SHA recorded in git history for `#1019`).
2. **Scope, Owned Files & Integration Writer:** Single Anti 3 Cohort 4 writer. Owned files: `backend/private/integrationHub/{index,m6EvidenceBridge,wholeChartPipeline}.js`, `backend/test/anti3Wave25IntegrationCacheAndReadiness.test.mjs`, and `docs/engineering/research-wave25/integration-and-readiness/*`. `backend/scripts/runTests.mjs`, `docs/engineering/TEST_FIXTURES.md`, `backend/src/**`, `docs/planning/**`, and `m6m7-consistency-report.v1.json` remain untouched (`status: "INERT"`, `publication: "WITHHELD"`).
3. **Evidence, Verification & Explicit Unrun Checks:** Verified via `node --v8-pool-size=1 docs/engineering/research-wave25/integration-and-readiness/build-and-verify.mjs --check`, `node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave25IntegrationCacheAndReadiness.test.mjs`, and `npm run docs:links`. **Unrun / deferred checks:** `NOT_RUN — Docker DEFERRED` (Owner directive 2026-11-02); `M0/M1 DEFERRED` (Owner directive 2026-11-01); full `npm test` deferred to Anti 1 post-registration integration; and [`anti3Wave24IntegrationAndQa.test.mjs`](../../../../backend/test/anti3Wave24IntegrationAndQa.test.mjs#L171) line `171` currently fails against `main` because it still asserts the pre-`#1018` `#986` `reportDigest` (`b6fc7454...`) while `m6m7-consistency-report.v1.json` now holds `4a422de8...`.
4. **Remaining Blockers, Source/Rights & Owner Decisions:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `D-2`, `D-3` (non-natal & hub formation leaves), `D-4`, `D-5`, `D-7`, and `SP-01` remain strictly unactivated (`false`).
5. **Next Implementation Task & Acceptance Criteria:** Register only the truly missing suites below in `backend/scripts/runTests.mjs` and `docs/engineering/TEST_FIXTURES.md` (zero duplicate registry entries), update `anti3Wave24IntegrationAndQa.test.mjs:171` to `#1018` `4a422de8...`, and coordinate Anti 2 `E01` alignment to `#1009`.

---

## 1. Accurate Inventory vs `backend/scripts/runTests.mjs` and `TEST_FIXTURES.md` (Post-`#1017` / `#1018`)

> **WARNING — DO NOT DUPLICATE EXISTING ENTRIES:** `validateRegistry()` at [`backend/scripts/runTests.mjs`](../../../../backend/scripts/runTests.mjs#L695) throws `Duplicate test registry entry` if any existing path is added a second time.

### A. Truly Unregistered Suites Requiring Registration (`runTests.mjs` / `TEST_FIXTURES.md`)

| Suite File | `TEST_FIXTURES.md` Status | `runTests.mjs` Status | Action for Anti 1 |
| :--- | :--- | :--- | :--- |
| [`anti3Wave25IntegrationCacheAndReadiness.test.mjs`](../../../../backend/test/anti3Wave25IntegrationCacheAndReadiness.test.mjs) | **Missing** (needs `Property/invariant or adversarial fixture`) | **Missing** | Register in `integrationTests` (starts ephemeral `createApp()` HTTP server; tests F/G/H, `ALLOWED_BRIDGE_OPTION_KEYS`, malformed `releasedSynthesis`, `{ v3Runtime: undefined }` diag+axes parity, `#983`/`#976` cache, HTTP isolation) and add row to `TEST_FIXTURES.md` |
| [`m6m7Wave12Consistency.test.mjs`](../../../../backend/test/m6m7Wave12Consistency.test.mjs) | Registered (`Engineering regression / synthetic fixture`) | **Missing** | Register in `integrationTests` *(verify against `#1018` `4a422de8...` report digest first)* |
| [`anti2Wave25Anti3Validation.test.mjs`](../../../../backend/test/anti2Wave25Anti3Validation.test.mjs) | Registered ([`TEST_FIXTURES.md`](../../TEST_FIXTURES.md#L892)) | **Missing** | Register in `unitTests` *(after Anti 2 updates E01 `combo_22` expectation from pre-`#1009` `MATCH` to post-`#1009` `UNRESOLVED`)* |
| [`anti3Wave15FormationsCrossSchool.test.mjs`](../../../../backend/test/anti3Wave15FormationsCrossSchool.test.mjs) | Registered | **Missing** | Register in `unitTests` |
| [`anti3Supporting150BatchesQ1Q2.test.mjs`](../../../../backend/test/anti3Supporting150BatchesQ1Q2.test.mjs), [`anti3Supporting150BatchesQ3Q4AndHandoff.test.mjs`](../../../../backend/test/anti3Supporting150BatchesQ3Q4AndHandoff.test.mjs), [`anti3Supporting150PartitionAndWitnesses.test.mjs`](../../../../backend/test/anti3Supporting150PartitionAndWitnesses.test.mjs) | Registered | **Missing** (`3` suites) | Register in `unitTests` |
| Anti 2 Wave 21–24 private suites (`19` files under `backend/test/anti2Wave2{1,2,3,4}*.test.mjs` excluding already-registered `anti2Wave24Editorial75Remediation.test.mjs`) | Registered | **Missing** (`19` suites) | Register in `unitTests` per Anti 1 batch policy |

### B. Suites ALREADY Registered in Both `backend/scripts/runTests.mjs` and `TEST_FIXTURES.md` (Do Not Re-Add)

- **Wave 25 (`runTests.mjs:415-417`, `TEST_FIXTURES.md:899-901`):** `anti3Wave25ControlledSynthesisCorrectness.test.mjs`, `anti3Wave25D3GatesAndFormationParity.test.mjs`, `anti3Wave25TuHoaPhiTinhTemporal.test.mjs`; Anti 2 Wave 25 suites (`anti2Wave25DraftRepairAndWitnesses.test.mjs`, `anti2Wave25GatedAndEditorialAudit.test.mjs`, `anti2Wave25SourcesAndHandoffs.test.mjs`).
- **Wave 24 (`runTests.mjs:400-403,442,556`, `TEST_FIXTURES.md:895-898`):** `anti3Wave24ControlledSynthesis.test.mjs`, `anti3Wave24PhiTinhTemporal.test.mjs`, `anti3Wave24FormationsGapsAndParity.test.mjs`, `controlledSynthesisDiagnostic.test.mjs`, and `anti3Wave24IntegrationAndQa.test.mjs` *(already in both `serialTests` L442 and `integrationTests` L556 — only needs line `171` `#986` digest pin updated to `#1018` `4a422de8...`)*.
- **Wave 5–15 (`runTests.mjs:454,548-558`):** `privatePipelineCacheCorrectness.test.mjs` (L454), `anti3Wave5FourLayerPipeline.test.mjs` (L548), `anti3Wave5HandoffsAndIntegration.test.mjs` (L549), `anti3Wave5M6EvidenceBridge.test.mjs` (L550), `anti3Wave5SecurityAdversarialQa.test.mjs` (L551), `anti3Wave5TemporalPilot.test.mjs` (L552), `anti3Wave14FourLayerAdversarial.test.mjs` (L553), `anti3Wave15SecurityAdversarialQa.test.mjs` (L554), `anti3Wave15TemporalCalendar.test.mjs` (L555), `m6m7Wave14Remediation.test.mjs` (L557), `m6m7Wave15SharedIntegration.test.mjs` (L558).

---

## 2. Exact Verification Commands for Anti 1 & Windows Runner Guidance

Use sequential execution (`--v8-pool-size=1 --test-concurrency=1`) on Windows to prevent V8 Zone/commit OOM when running heavy full-chart suites:

```powershell
# 1. Wave 25 Cohort 1-4 deterministic artifact checks
node --v8-pool-size=1 docs/engineering/research-wave25/d3-gates-and-formation-parity/build-and-verify.mjs --check
node --v8-pool-size=1 docs/engineering/research-wave25/tuhoa-phitinh-temporal/build-and-verify.mjs --check
node --v8-pool-size=1 docs/engineering/research-wave25/controlled-synthesis-correctness/build-and-verify.mjs --check
node --v8-pool-size=1 docs/engineering/research-wave25/integration-and-readiness/build-and-verify.mjs --check

# 2. Wave 25 Cohort 1-4 + Cache + M6/M7 test suites (sequential on Windows)
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave25IntegrationCacheAndReadiness.test.mjs
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave25D3GatesAndFormationParity.test.mjs
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave25TuHoaPhiTinhTemporal.test.mjs
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/anti3Wave25ControlledSynthesisCorrectness.test.mjs
node --v8-pool-size=1 --test --test-concurrency=1 backend/test/privatePipelineCacheCorrectness.test.mjs

# 3. Doc links & authority contract
npm run docs:links
npm run verify:authority-contract
```

## 3. Coordinated Post-Wave-25 Actions for Anti 1 & Anti 2

1. **Anti 1 (`anti3Wave24IntegrationAndQa.test.mjs:171` `#1018` digest alignment):** PR `#1018` already refreshed [`m6m7-consistency-report.v1.json`](../../research-wave12/m6m7-private-consistency/m6m7-consistency-report.v1.json) to `4a422de8...` (`0` drift on `main`; `software.lfSha256: null` since `m6m7-private-consistency/build-and-verify.mjs` does not invoke `fingerprint.js`). Anti 1 should update [`anti3Wave24IntegrationAndQa.test.mjs`](../../../../backend/test/anti3Wave24IntegrationAndQa.test.mjs#L171) line `171` from the stale `#986` digest `b6fc7454...` to `4a422de8...` (and check `m6m7Wave12Consistency.test.mjs` parity before adding it to `runTests.mjs`).
2. **Anti 2 (`anti2Wave25Anti3Validation.test.mjs` / `verify.mjs` E01 update):** Update `E01` `combo_22` expectation in [`wave25-anti3-evidence-validation.v1.json`](../../release-preparation/advanced-wave25-anti3-validation/wave25-anti3-evidence-validation.v1.json) and [`verify.mjs`](../../release-preparation/advanced-wave25-anti3-validation/verify.mjs) from `OPEN_DEFECT_REPRODUCED` (`MATCH`) to `REMEDIATED_CLOSED_DEFAULT` (`UNRESOLVED` / `BLOCKED_OPERAND:tu_hoa`) matching PR `#1009`.
3. **Anti 1 (`wave25Wave24IntegrationAudit.test.mjs` line 65):** Same `combo_22` `UNRESOLVED` update after `#1009` closed the bypass.
