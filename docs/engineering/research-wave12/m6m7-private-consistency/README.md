# Wave 12 Track H — Private M6/M7 Synthesis & Temporal Consistency Audit

> **Status:** STRICTLY PRIVATE & `WITHHELD` (`interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`, `numericScoring: "FORBIDDEN"`, `polarityNetting: "FORBIDDEN"`, `datedEvents: "FORBIDDEN"`). No public HTTP response is modified, and no `D-2`, `D-4`, `D-5`, or `D-7` domain hold is relaxed.

## Scope & Owned Artifacts

- **Private Auditor Module:** [`m6m7ConsistencyAuditor.js`](../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js)
- **Deterministic Generator & Verifier:** [`build-and-verify.mjs`](./build-and-verify.mjs)
- **Machine-Readable Audit Report:** [`m6m7-consistency-report.v1.json`](./m6m7-consistency-report.v1.json)
- **Test & Public-Route Leak-Guard Suite:** [`m6m7Wave12Consistency.test.mjs`](../../../../backend/test/m6m7Wave12Consistency.test.mjs)

## Read-Only Inputs Inspected

The auditor reads the following existing private and synthesis layers strictly as read-only inputs (never mutating `backend/src/**` or `v3-release.v1.json`):

- [`wholeChartPipeline.js`](../../../../backend/private/integrationHub/wholeChartPipeline.js)
- [`m6EvidenceBridge.js`](../../../../backend/private/integrationHub/m6EvidenceBridge.js)
- [`temporalPilot.js`](../../../../backend/private/integrationHub/temporalPilot.js)
- [`unifiedEvidenceV2/index.js`](../../../../backend/private/unifiedEvidenceV2/index.js)
- [`releasedSynthesis.js`](../../../../backend/src/interpretation/releasedSynthesis.js)
- [`releasedSynthesisSections.js`](../../../../backend/src/interpretation/releasedSynthesisSections.js)
- [`wholeChartDossier.js`](../../../../backend/src/knowledge/semantics/interpretationV3/wholeChartDossier.js)
- [`d7Temporal.js`](../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js)
- [`temporalEvaluation.js`](../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js)

## Live V3 Runtime Baseline (Measured on `52093ddc`)

- **Canonical V3 Release Artifact:** `248` registered candidates (**`237` RELEASED / `11` WITHHELD**, `188` distinct star × function-palace cells).
- **Live Active Domain Decisions (`defaultV3Release.activeDecisionIds()`):** `20` active owner-adopted keys (`MDC-D1-D6/1#D1`, `MDC-D1-D6/1#DN-COMBINED`, `MDC-D3/1#L-10`, `MDC-D8/1#D8-REG`, `MDC-D8A/1#D8A-SOLO`, `MDC-P2BR/1#*`, `MDC-P2SETS/1#*`, `MDC-SUPCTX/1#*`).
- **Active Holds Strictly Preserved:** `D-2` (`MDC-D2/1#*`), `D-4` (`MDC-D4/1#D4-A`), `D-5` (`D5-VCD-BORROWING/v1`), and `D-7` (`MDC-D7/1#D7-LN1`) remain strictly `NOT_ADOPTED` / `INACTIVE`.

## Five Empirical M6/M7 Consistency Gaps Identified

Across a 7-chart real `ENGINE_CAST` cohort (covering 24 distinct released units across 9 functional palaces, same-palace and cross-palace countervailing polarities, Mệnh–Thân co-location, full Phúc–Tài–Quan triad coverage, 1984 UTC+7/UTC+8 sensitive dates, 1990 leap-month days 1–14, and pre-Tết boundary dates), the auditor detected **0 governance/invariant violations** and **5 genuine, reproducible consistency gaps**:

| Gap Code | Severity | Domain | Empirical Finding |
| :--- | :--- | :--- | :--- |
| `GAP_M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT` | HIGH | M6 Authority Sync | Live `defaultV3Release` carries 20 active owner-adopted decisions (`D-1`, `D-3 natal`, `D-8`, `D-8a`, `P2BR`, `P2SETS`, `SUPCTX`), while default-mode `m6EvidenceBridge` / `wholeChartPipeline` run `CLOSED_DEFAULT` and report `d1`, `d3Natal`, `d8`, `d8a` as `NOT_ADOPTED` blockers alongside units served under those very decisions. Genuine holds (`D-2`, `D-4`, `D-5`, `D-7`) stay `NOT_ADOPTED` in both. |
| `GAP_D7_AUTHORITY_KEY_DRIFT` | MEDIUM | M6/M7 Authority Contract | `releasedSynthesisSections.js` `buildTemporalBoundaryDisclosure` and `buildFourLayerIsolationSummary` check `MDC-D7/1#D7` instead of canonical `DK.D7_LN1` (`MDC-D7/1#D7-LN1`) used by `d7Temporal.js`, `wholeChart.domain.d7`, and `wholeChart.temporalReadiness`. |
| `GAP_TEMPORAL_PILOT_PROJECTION_DROPS` | MEDIUM | M7 Temporal Projection | `temporalPilot.js` emits `null` for `DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult.selectedBranchId`, `DV_4_MODERN_IZTRO.modernMajorPeriodResult.{startAge,endAge,selectedBranchId}`, and `b3TemporalEvaluation.layers[*].candidates[*].natalFunctionAtBranch` (reads `natalFunctionAtBranch` instead of `temporalEvaluation`'s `natalFunctionMapping`). The auditor cross-verifies `capabilityAtEvaluatedAge` vs `temporalEvaluation` and reconstructs verified structural positions. |
| `GAP_COUNTERVAILING_SCOPE_ASYMMETRY` | MEDIUM | M6 Countervailing Preservation | `wholeChart.countervailingGroups` only detects same-palace strict `favourable` + `unfavourable` pairs, and `wave5ControlledSynthesis.unresolvedAndCountervailing` only checks `tamPhuongTuChinh` for `menh`, omitting non-Mệnh Tam Phương Tứ Chính and chart-wide countervailing pairs (`3/7` cohort charts). The auditor verifies 100% adverse-unit retention and constructs complete 12-palace and chart-wide views with zero netting. |
| `GAP_TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT` | LOW | M7 Temporal Uncertainty | For natal leap-month days 1–14 (`W12-C06`, 1990-06-25, lunar day 3), classical Đại Vận fails closed with `BLOCKED` in `temporalPilot` vs `UNSUPPORTED_CONVENTION` in `temporalEvaluation` (both emit `null` branch). |

## Verified Invariants

1. **Mệnh–Thân–Cục & Tam Phương Tứ Chính + Phúc–Tài–Quan Structural Grounding:** Every palace relation across all 12 palaces matches `branchIndexRelations(branchId)` on the real normalized chart; `governsIsNeverOccupies === true`; every cited `unitId`/`starId`/`palaceId`/`contentDigest`/`servedUnder` matches the real chart occupancy and live `defaultV3Release.interpretIdentified(...)`; bit-identical parity between `buildReleasedSynthesis`, `buildReleasedChartSynthesis`, and `buildM6EvidenceBridgeSync`.
2. **Positive vs Countervailing Evidence Preservation:** `0` adverse (`unfavourable` or `mixed`) units dropped; `0` numeric scoring or polarity netting fields; `netting === false`, `winner === null`, `bothSidesKept === true`.
3. **Cross-School & Formation Boundary Holds:** Every cited unit carries verbatim source attribution with `crossSourceMerge: "FORBIDDEN"`; `D-2`, `D-4`, and `D-5` remain closed; `unifiedEvidenceV2` confirms matching VCD palaces and `D2`/`D4`/`D5` holds.
4. **Temporal Uncertainty Propagation (`D-7`):** All temporal layers (`DAI_VAN`, `TIEU_VAN`, `LUU_THAI_TUE`, `LUU_NIEN`) stay `UNRESOLVED` under live authority; `0` temporal prose items; `0` `datedEventProblems(...)`; explicit `PERIOD_POSITION_NOT_EVENT` and calendar uncertainty disclosures.
5. **Strict Public-Route & Frontend Isolation:** Live HTTP tests against `/api/released-interpretations/v3`, `/api/released-interpretations/v3/chart`, `/api/contextual-interpretations`, `/api/charts/generate`, and `/api/meanings/*` plus static scans of `backend/src/**` and `frontend/src/**` prove zero private M6/M7/formation/temporal leaks.

## Verification Commands

```bash
node docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs --check
node --test backend/test/m6m7Wave12Consistency.test.mjs
node scripts/check-doc-links.mjs
```
