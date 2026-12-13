# Phase 4 WS-A Stabilization Census (`stabilization-census.v1.json`)

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `interpretationAllowed: false` | `publicExposure: false` | `claimedReleasedDelta: 0` | `scoring: "NONE"` | `netting: false`.

---

## 1. Classification Summary

All `19` baseline findings observed on `origin/main@407fac23` plus `1` resolved intermediate pre-merge registration tracking item (`CENSUS-20` on commit `affb2ba7`) are classified in [`stabilization-census.v1.json`](./stabilization-census.v1.json) using the 5-category taxonomy:

| Category | Count | Items & Status |
| :--- | :---: | :--- |
| **Genuine implementation defect** | `10` | `9` resolved (`p3FormationPilotFdP328`, `supportingIdentityPlacementAudit`, `trust-roots.json`/`OD_M1_FINAL_DECISIONS.md`, `m2-vu-khuc.engine-cast.json`, `backendHardening`, `domainContractsTrust`, `tuHoaProfile`, `derivedMajorBasis.js`, `m6TemporalObservation` verified); `1` open out-of-scope planning script (`scripts/planning/build-chinhtinh-coverage.mjs --check` missing Scope-005 `LEFT_RULES`) |
| **Genuine editorial defect** | `1` | `backend/test/v3TrineDisclosure.test.mjs` (`3` hard `P2-SISHA` + `1` `newOffender` from PR `#1074`); remediated & verified in [`trine-disclosure-pr1074-remediation`](../trine-disclosure-pr1074-remediation/README.md) awaiting `gemini-4-carbon-high` `V3-QA-348..351` & editorial reviews |
| **Obsolete test expectation** | `7` | `local-gate.test.mjs` (resolved in WS-A against `102` `extended_research` `.test.mjs` suites + `71` helpers/fixtures = `173` `lane: null` entries; loophole closed; `24/24` PASS); frozen pre-Scope-004/pre-168-completion snapshots (`anti3Wave25IntegrationCacheAndReadiness`, `m6m7Wave14Remediation`, `m6m7Wave15SharedIntegration`, `anti3Wave24IntegrationAndQa`, `anti3Wave24PhiTinhTemporal`); intermediate pre-registration tracking item `CENSUS-20` (`wave25TestCompleteness` `5/5`, `fixtureClasses` PASS, `local-gate.test.mjs` `24/24`) resolved by registering `test/phase4TrineDisclosureReviewReady.test.mjs` in `backend/scripts/runTests.mjs:437` and `docs/engineering/TEST_FIXTURES.md:926` |
| **Environment limitation** | `0` primary (`1` secondary) | `anti3Wave24IntegrationAndQa.test.mjs` secondary `600s` shared-CPU VM timeout (primary cause: `Obsolete test expectation`) |
| **Explicitly deferred requirement** | `2` | `scripts/research/validate-research.mjs` (`12` M1 research-freeze hash problems — M1 DEFERRED 2026-11-01) and `backend/test/starRuntimePackaging.test.mjs` / `deploy/*` (`Docker DEFERRED` 2026-11-02) |

---

## 2. Verification Note

- Zero mutations to SHA-pinned Wave 26 frozen files (`multiLevelSynthesisV26.js`, `wave26-controlled-synthesis-and-golden.v1.json`, Wave 24/25 snapshot files), `v3-release.v1.json`, `deploy/*`, `.dockerignore`, or `.github/*`; `backend/scripts/runTests.mjs` and `docs/engineering/TEST_FIXTURES.md` were updated solely to register `test/phase4TrineDisclosureReviewReady.test.mjs`.
- Check markdown links via `npm run docs:links`.

---

## 3. Final Phase 4 Full-System Closure Census (`main@3340c622`)

[`phase4-final-census.v1.json`](./phase4-final-census.v1.json) captures the uncontended, machine-verified full regression census executed after `[Anti1]` PRs `#1086`–`#1095` on `origin/main` (`3340c622`):

- **Frontend (`frontend/`):** `103/103` test files PASS (`1,932/1,932` tests, `0` failed, `0` skipped across uncontended odd/even `--maxWorkers=1` shards), `npm run lint` PASS (`0` errors), `npm run build` PASS (`124` modules transformed in `3.24s`). Browser Playwright E2E `NOT_RUN` (`TEST_STRATEGY.md` / Docker deferred).
- **Backend (`backend/scripts/runTests.mjs`, `545/545` unique registered files run):** **`506` PASS, `39` FAIL/TIMEOUT (`0` Phase 4 regressions remaining):**
  - `1` Genuine editorial defect (pre-existing PR `#1074`): `test/v3TrineDisclosure.test.mjs` (`4` items already remediated & waiting `gemini-4-carbon-high`).
  - `2` Explicitly deferred requirements (`Docker DEFERRED`): `test/starRuntimePackaging.test.mjs`, `test/v3PublicGateway.test.mjs`.
  - `3` Environment limitations (`>420s`–`540s` solo cap on 2-vCPU VM without assertion failure): `test/domainContractsD1Delegated.test.mjs`, `test/domainContracts.integration.test.mjs`, `test/v3Publication.test.mjs`.
  - `33` Pre-existing obsolete test expectations / historical snapshot allowlist drifts (zero introduced by Phase 4; `anti3Wave4BaselineAndPublicIsolation` and `anti3Wave4AstExtAndParityAdversarial` both flipped `FAIL -> PASS` in PR `#1095`).
- **Repo Governance Checks:** `buildV3Release --check` (`1,236/1,247`, LF SHA-256 `6d9e4da5...`), `buildStarRelease --check` (`14/14` major, `79/79` supporting), `buildContextualRelease --check`, `verify:local:test` (`34/34`), `docs:links` (`1,985` files, `0` broken), `migrate.js --check`, and `m6m7Wave12Consistency` + `m6m7LiveSuccessor` (`10/10`, `037adfd9...`) all **PASS**.
