# Anti 1 Shared Synthesis M6/M7 Handoff Package (Wave 14 — Workstream A)

> **Status:** READY FOR ANTI 1 INTEGRATION — STRICTLY NON-ACTIVATING (`publication: "WITHHELD"`, `temporalProseAllowed: false`, `publicProseAllowed: false`, `netting: false`, `numericScoring: "FORBIDDEN"`). Zero activation of `D-2`, `D-4`, `D-5`, or `D-7`.

## 1. Handoff Scope & Ownership Boundary

Anti 3 Wave 14 Workstream A remediated all private integration-hub M6/M7 findings directly inside `backend/private/integrationHub/**` without touching Anti 1-owned `backend/src/**`. To resolve the remaining two shared-runtime consistency findings cleanly across the repository boundary, this package delivers a self-contained, verified Git unified diff for Anti 1:

- **Unified Diff Patch:** [`anti1-shared-synthesis-m6m7.patch`](./anti1-shared-synthesis-m6m7.patch)
- **Automated Patch & Boundary Verifier:** [`verify-anti1-patch.mjs`](./verify-anti1-patch.mjs)
- **Companion Private Consistency Report & Auditor:** [`m6m7-consistency-report.v1.json`](../../research-wave12/m6m7-private-consistency/m6m7-consistency-report.v1.json), [`README.md`](../../research-wave12/m6m7-private-consistency/README.md), and [`m6m7ConsistencyAuditor.js`](../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js)
- **Wave 14 Remediation Test Suite:** [`m6m7Wave14Remediation.test.mjs`](../../../../backend/test/m6m7Wave14Remediation.test.mjs)

## 2. Exact Findings Addressed by This Patch

| Finding | Severity | Shared-Runtime Fix in Patch | Private-Layer Companion (Already Committed) |
| :--- | :--- | :--- | :--- |
| `GAP_D7_AUTHORITY_KEY_DRIFT` | MEDIUM | Updates `buildTemporalBoundaryDisclosure` and `buildFourLayerIsolationSummary` in [`releasedSynthesisSections.js`](../../../../backend/src/interpretation/releasedSynthesisSections.js) to reference canonical `DK.D7_LN1` (`'MDC-D7/1#D7-LN1'`) instead of `'MDC-D7/1#D7'`, aligning `temporalBoundary` and `fourLayerIsolation` with `d7Temporal.js`, `wholeChart.domain.d7`, and `wholeChart.temporalReadiness`. | [`m6EvidenceBridge.js`](../../../../backend/private/integrationHub/m6EvidenceBridge.js) enforces defensive canonical mirror `d7AuthorityKey: 'MDC-D7/1#D7-LN1'` with `d7Adopted: false`. |
| `GAP_COUNTERVAILING_SCOPE_ASYMMETRY` | MEDIUM | Updates `buildUnresolvedAndCountervailing` in [`releasedSynthesisSections.js`](../../../../backend/src/interpretation/releasedSynthesisSections.js) to keep legacy `countervailingPairs` and `bySection.{menhThanCuc,phucTaiQuan,tamPhuongTuChinh}` backward-compatible while adding 12-palace `tamPhuongTuChinhByPalace`, `nonMenhTptcCountervailingPalaces`, `bySection.chartWideAll12Palaces`, and `chartWideCountervailingPairs` (`netting: false`, `winner: null`, `bothSidesKept: true`, `numericScoring: 'FORBIDDEN'`). | [`m6EvidenceBridge.js`](../../../../backend/private/integrationHub/m6EvidenceBridge.js) exposes 12-palace `tamPhuongTuChinhCountervailingByPalace` + `chartWideCountervailingPairs` (`0` dropped adverse units). |

The remaining three PR #903 M6/M7 findings (`GAP_TEMPORAL_PILOT_PROJECTION_DROPS`, `GAP_TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT`, and `GAP_M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT`) were 100% private-hub scoped and are already remediated to `0` occurrences in [`temporalPilot.js`](../../../../backend/private/integrationHub/temporalPilot.js), [`m6EvidenceBridge.js`](../../../../backend/private/integrationHub/m6EvidenceBridge.js), and [`wholeChartPipeline.js`](../../../../backend/private/integrationHub/wholeChartPipeline.js).

## 3. Exact Files Touched by `anti1-shared-synthesis-m6m7.patch`

1. [`backend/src/interpretation/releasedSynthesisSections.js`](../../../../backend/src/interpretation/releasedSynthesisSections.js) — canonical `DK.D7_LN1` key alignment and full 12-palace + chart-wide countervailing preservation in `buildUnresolvedAndCountervailing`. (Because both `releasedSynthesis.js` and `m6EvidenceBridge.js` consume `buildWave5ControlledSynthesis`, sync/async synthesis and bridge parity remain 100% bit-identical upon applying this single runtime file diff.)
2. [`backend/test/releasedSynthesisWave5.test.mjs`](../../../../backend/test/releasedSynthesisWave5.test.mjs) — adds Test 8 covering canonical `MDC-D7/1#D7-LN1` boundary disclosure and non-Mệnh cross-palace countervailing preservation.
3. [`backend/test/wave6ProductIntegration.test.mjs`](../../../../backend/test/wave6ProductIntegration.test.mjs) — aligns canonical `'MDC-D7/1#D7-LN1'` assertions in Test 2.

## 4. Non-Activation & Governance Guarantees

- **Zero domain activation:** `D-2`, `D-4`, `D-5`, and `D-7` remain strictly `NOT_ADOPTED` / `INACTIVE`. No file under `docs/planning/adoption/**`, `adoptionPins.v2.json`, or `v3-release.v1.json` is touched.
- **Zero public exposure:** `publication` remains `'WITHHELD'`, `temporalProseAllowed` remains `false`, `publicProseAllowed` remains `false`, and no Express route or frontend bundle imports private synthesis or temporal modules.
- **Zero polarity netting or scoring:** Every countervailing pair and 12-palace summary preserves `netting: false`, `winner: null`, `bothSidesKept: true`, `numericScoring: 'FORBIDDEN'`.

## 5. End-to-End Verification Evidence

1. **Patch applicability & scope guard against HEAD:**
   ```bash
   node docs/engineering/research-wave14/anti1-m6m7-handoff/verify-anti1-patch.mjs
   ```
2. **Isolated temp-clone end-to-end verification (executed prior to commit, temp clone deleted afterward):**
   - Applied `anti1-shared-synthesis-m6m7.patch` cleanly with `git apply` on a full temporary clone with Wave 14 private changes overlaid.
   - Executed `node --test backend/test/releasedSynthesis.test.mjs backend/test/releasedSynthesisSections.test.mjs backend/test/releasedSynthesisWave5.test.mjs backend/test/wave6ProductIntegration.test.mjs` → **34/34 tests PASS (`0` failures)**.
   - Executed `auditM6M7CohortConsistency()` across all 7 real `ENGINE_CAST` cohort charts → **all 5 M6/M7 findings resolved to `0` gaps** (`privateGapCount: 0`, `anti1SharedRuntimeGapCount: 0`, `distinctGapCodesFound: []`, `totalInvariantViolations: 0`, all 7 cases `AUDITED_CLEAN` with bit-identical `bridgeSynthesisParityOk: true`).
