# Wave 25 Workstream C (`C01–C10`) — Backend Test Completeness & Runner Registration

> **GOVERNANCE LOCK (`INERT` / `WITHHELD` / `AI_NO_DECISION`):**
> - `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `registeredInV3Release: false`
> - `interpretationAllowed: false` | `publicExposure: false` | `ownerAuthorized: false` | `releaseAuthorized: false` | `claimedReleasedDelta: 0`
> - **Canonical Inventory Artifact:** [`wave25-test-completeness.v1.json`](wave25-test-completeness.v1.json) (`packageSha256 = 5a8a2079e2baaa68753cbbbd5b0762b592f5f0569cbd80bcc4f8651f56f1c99b`)
> - **Baseline `origin/main`:** `2f472925f4701402ea02f19e90ee29c369df59b5` (`2f472925`)

---

## 1. Exact Counts Before & After Wave 25

| Metric | Before (`2f472925`) | After (Wave 25) | Delta |
| :--- | ---: | ---: | ---: |
| Disk files under `backend/test/` | `691` | `693` | `+2` (`wave25TestCompleteness.test.mjs`, `anti3Wave25IntegrationCacheAndReadiness.test.mjs`) |
| Executable `.test.mjs` suites in `backend/test/` | `620` | `622` | `+2` |
| Helper / fixture / JSON files in `backend/test/` | `71` | `71` | `0` |
| External `../docs/` entries in `runTests.mjs` | `3` | `3` | `0` |
| Total inventory entries (`backend/test/` + external) | `694` | `696` | `+2` |
| `runTests.mjs` `unitTests` | `355` | `404` | `+49` |
| `runTests.mjs` `integrationTests` | `94` | `119` | `+25` |
| `runTests.mjs` `serialTests` | `10` | `11` | `+1` |
| `runTests.mjs` total registered suites | `449` | `523` | `+74` |
| Unregistered `extended_research` `.test.mjs` suites | `174` | `102` | `-72` net (`74` registered incl. `2` new) |
| — Active research-packet / campaign verifiers | — | `72` | — |
| — PR-branch-scoped diff-guard verifiers | — | `9` | — |
| — Historical pre-update / pre-fix snapshots (preserved) | — | `21` | — |
| `scripts/**/*.test.mjs` suites (external to `backend/test/`) | `97` | `97` | `0` |

### Registry Hardening (`validateRegistry`)
[`runTests.mjs`](../../../../backend/scripts/runTests.mjs) now exports and invokes `validateRegistry()` before execution, failing closed on:
- Duplicate entries within or across `unitTests`, `integrationTests`, and `serialTests` (`0` found)
- Missing, stale, backslashed, or out-of-bounds paths (`0` found)
- Case-mismatched paths verified segment-by-segment via `fs.readdirSync` on case-insensitive Windows NTFS (`0` found)
- Unregistered entries in `serialTests` (`0` found)

---

## 2. Newly Registered Mandatory Suites (`+74`)

- **Release / Reviewer / Authority / Served-V3 / Calendar / Synthesis (`unitTests` + `integrationTests`):**
  - `test/aiReviewerCarbonMedium.test.mjs` (`OD-REV-CARBON-01` & `OD-REV-DEFAULT-AGY-01` policy)
  - `test/v3DualAuthorityThaiDuong.test.mjs`, `test/chinhTinhWave16IsolatedLoader.test.mjs`
  - `test/p2Decisions2Served.integration.test.mjs` (deduplicated with [`run-parallel.mjs`](../../../../scripts/qa/run-parallel.mjs)), `test/v3Wave7ChinhTinhServed.integration.test.mjs`, `test/v3WaveABCServed.integration.test.mjs`
  - `test/releasedSynthesisWave5.test.mjs`, `test/wave6ProductIntegration.test.mjs`, `test/wave16CalendarAndRuntimeIntegration.test.mjs`
  - `test/supportingToanThuWave3B.test.mjs`, `test/supportingToanThuWave3C.test.mjs`, `test/supportingWithheldBundles.test.mjs`, `test/supportingDecisionPackages.test.mjs`, `test/supportingIdentityPlacementAudit.test.mjs`
  - `test/supBrContractPrep.test.mjs`, `test/supBrPreparedBugfixes.test.mjs`, `test/supCtxContractPrep.test.mjs`, `test/supGrpGeometry.test.mjs`, `test/supGrpPackage.test.mjs`, `test/supGrpUnit.test.mjs`, `test/supSetEval.test.mjs`, `test/supSetPackage.test.mjs`
- **Wave 24–25 Anti 1, Anti 2 & Anti 3 Regressions:**
  - `test/anti2Wave24Editorial75Remediation.test.mjs` (`#998`, 75-unit trine disclosure remediation)
  - `test/anti3Wave24ControlledSynthesis.test.mjs` (`#1000`), `test/anti3Wave24PhiTinhTemporal.test.mjs` (`#1003`), `test/anti3Wave24FormationsGapsAndParity.test.mjs` (`#1004`), `test/anti3Wave24IntegrationAndQa.test.mjs` (`#1005`, also in `serialTests` for wall-clock latency assertions)
  - `test/anti1Wave25Baseline75Cohorts.test.mjs`, `test/anti1Wave25Revisions33Submission.test.mjs` (integration lane), `test/anti2Wave25DraftRepairAndWitnesses.test.mjs`, `test/anti2Wave25GatedAndEditorialAudit.test.mjs`, `test/anti2Wave25SourcesAndHandoffs.test.mjs`, `test/anti3Wave25ControlledSynthesisCorrectness.test.mjs`, `test/anti3Wave25D3GatesAndFormationParity.test.mjs`, `test/anti3Wave25TuHoaPhiTinhTemporal.test.mjs`, `test/wave25AuthorityCompletion.test.mjs`, `test/wave25CanonicalCensusSuccessorV2.test.mjs`, `test/wave25Tier1ActivationAndDelegation.test.mjs`
- **Private-Engine, Four-Layer, Security, Formations, Phi Tinh & Trung Châu Regressions:**
  - `test/anti3CrossSchoolParity.test.mjs`, `test/anti3FormationExtCompleteness.test.mjs`, `test/anti3P1RemediationAdversarial.test.mjs`, `test/anti3Wave4DeepAdversarial.test.mjs`, `test/anti3Wave4SecurityHardening.test.mjs`, `test/anti3Wave5CrossSchoolVerification.test.mjs`, `test/anti3Wave5GoldenCorpus.test.mjs`, `test/anti3Wave6IndependentMathOracle.test.mjs`, `test/anti3Wave6SupportingWitnesses.test.mjs`, `test/controlledSynthesisDiagnostic.test.mjs`, `test/formationsV3Wave15Fixes.test.mjs`, `test/locTonDienTrachLineage.test.mjs`, `test/phiTinhWave12CrossSchool.test.mjs`, `test/phiTinhWave14Hardening.test.mjs`, `test/trungChauWave16Formations.test.mjs`, `test/tuHoaLaiNhan120Engine.test.mjs`, `test/vnTamHopFoundation.test.mjs`, `test/wave25TestCompleteness.test.mjs`
  - Integration lane: `test/anti3E2eDemo.test.mjs`, `test/anti3IntegrationHub.test.mjs`, `test/anti3Wave5FourLayerPipeline.test.mjs`, `test/anti3Wave5HandoffsAndIntegration.test.mjs`, `test/anti3Wave5M6EvidenceBridge.test.mjs`, `test/anti3Wave5SecurityAdversarialQa.test.mjs`, `test/anti3Wave5TemporalPilot.test.mjs`, `test/anti3Wave14FourLayerAdversarial.test.mjs`, `test/anti3Wave15SecurityAdversarialQa.test.mjs`, `test/anti3Wave15TemporalCalendar.test.mjs`, `test/m6m7Wave12Consistency.test.mjs`, `test/m6m7Wave14Remediation.test.mjs`, `test/m6m7Wave15SharedIntegration.test.mjs`, `test/p3FormationPilotFdP328.test.mjs`, `test/trungChau58PipelineIntegration.test.mjs`, `test/trungChauWave12Formations.test.mjs`, `test/trungChauWave14FormationsHardening.test.mjs`, `test/anti3Wave25IntegrationCacheAndReadiness.test.mjs`

[`TEST_FIXTURES.md`](../../TEST_FIXTURES.md) now classifies all Wave 24–25 suites (including the 4 Wave 24 Anti 3 suites, `wave25TestCompleteness.test.mjs`, and the 12 Wave 25 suites) so `test/fixtureClasses.test.mjs` stays green.

---

## 3. Windows EPERM, Docker Packaging & Known Honest Failures

- **Windows Symlink / Junction (`win32`):**
  - Directory junctions succeed without elevated privileges (`aiReleasePolicy.test.mjs`, `anti3Wave5FdP328Pilot.test.mjs`, `v3PublishedSupportingClosure.test.mjs` pass).
  - Unprivileged file symlinks hit `EPERM` and skip/note honestly: `supportingCohortCRegistration.test.mjs` (`# SKIP`), `supportingQuocAnRegistration.test.mjs` (`# SKIP`), and `supportingSourceContext.test.mjs` (`File symlink case NOT_RUN: EPERM`).
- **Docker Packaging Scope (Owner Directive 2026-11-02):**
  - Docker builds remain **DEFERRED**; `deploy/backend.Dockerfile` and `.dockerignore` are untouched.
  - `test/starRuntimePackaging.test.mjs` stays registered in `unitTests` and retains its **2 known failing `deploy/backend.Dockerfile` V3 packaging checks** (`5/7` subtests pass, `2/7` fail).
- **Known Registered Pre-Existing Blocked Suites (`74/74` newly registered pass post-`#1020`; `wave16CalendarAndRuntimeIntegration` fixed by `#1018`, `anti3Wave24IntegrationAndQa` fixed in baseline remediation, and the `5` `#1009` formation suites fixed by `#1020`):**
  - `test/v3TrineDisclosure.test.mjs` (`unitTests`): resolved in PR `#968` (`9/9` subtests PASS after `V3-QA-11..26` / `REVISIONS-32..33`).
- **Preserved Extended / Historical Research Suites (`102` suites):**
  - No historical test files were deleted. `21` pre-update/pre-fix snapshot suites (including Wave 24 `#999` `anti2Wave24Tier1AndDecisions.test.mjs` and `#1001` `anti2Wave24AdvancedEvidence.test.mjs`, plus pre-`#1009` `combo_22` bypass audit snapshots `anti2Wave25Anti3Validation.test.mjs` and `wave25Wave24IntegrationAudit.test.mjs`) and `9` PR-branch-scoped `origin/main...HEAD` diff-guard suites (including `#997` `anti2Wave24SupportingQuality.test.mjs` and `#1002` `anti2Wave24ArchivesAndReconciliation.test.mjs`) stay in `extended_research` rather than mandatory `runTests.mjs`.

---

## 4. Verification & Extended Research Commands

```bash
# Mandatory runner & completeness checks
node docs/engineering/release-preparation/wave25-test-completeness/verify.mjs --check
node --test backend/test/runTestsScheduling.test.mjs backend/test/runTestsPool.test.mjs backend/test/fixtureClasses.test.mjs backend/test/wave25TestCompleteness.test.mjs
node scripts/check-doc-links.mjs

# Full mandatory backend runner (unit / integration / all)
npm --prefix backend run test:unit
npm --prefix backend run test:integration
npm --prefix backend test

# Extended research lanes (run on clean main for PR-branch-scoped Anti 2 suites)
node --test backend/test/anti2Wave23*.test.mjs backend/test/anti2Wave24SupportingQuality.test.mjs backend/test/anti2Wave24ArchivesAndReconciliation.test.mjs
node --test backend/test/anti3Supporting150*.test.mjs backend/test/ownerDecisionQueue.test.mjs backend/test/supportingWave17DomainClusters.test.mjs backend/test/supportingWave18Expansion.test.mjs backend/test/supportingWave19Canonical948Census.test.mjs backend/test/supportingWave20ExternalAcquisition.test.mjs
```

## Live inventory successor

The v1 package above records the canonical inventory (including `#1022`'s `anti3Wave25IntegrationCacheAndReadiness.test.mjs` / `m6m7Wave12Consistency.test.mjs` registrations, `#992`'s `m6m7LiveSuccessor.test.mjs`, `cluster94Contracts.test.mjs`, and `controlledDerivedSupportingPilot.test.mjs`). The separately pinned [live overlay](wave25-test-completeness.live-v2.json) (`packageSha256 = 26c0892151ce57b965a8c48b9bec5dadc6e099805c56bb3afa1579301357a22b`) binds that canonical package with zero additional uninventoried suites (`additions: []`). The separately named `--check-live` verifier requires the entire live test tree and runner registry to match the canonical inventory plus any explicit additions, with fixture classification and serial lanes intact. Both packages remain INERT and WITHHELD.
