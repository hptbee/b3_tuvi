# Wave 12 Track H (Reconciled in Wave 14 & Wave 15) — Private M6/M7 Synthesis & Temporal Consistency Audit

> **Status:** STRICTLY PRIVATE & `WITHHELD` (`interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`, `numericScoring: "FORBIDDEN"`, `polarityNetting: "FORBIDDEN"`, `datedEvents: "FORBIDDEN"`). No public HTTP response is modified, and no `D-2`, `D-4`, `D-5`, or `D-7` domain hold is relaxed.

## Scope & Owned Artifacts

- **Private Auditor Module:** [`m6m7ConsistencyAuditor.js`](../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js)
- **Deterministic Generator & Verifier:** [`build-and-verify.mjs`](./build-and-verify.mjs)
- **Machine-Readable Audit Report:** [`m6m7-consistency-report.v1.json`](./m6m7-consistency-report.v1.json)
- **Wave 12 Consistency & Public-Route Leak-Guard Suite:** [`m6m7Wave12Consistency.test.mjs`](../../../../backend/test/m6m7Wave12Consistency.test.mjs)
- **Wave 14 M6/M7 Remediation Suite:** [`m6m7Wave14Remediation.test.mjs`](../../../../backend/test/m6m7Wave14Remediation.test.mjs)
- **Verified Anti 1 Shared-Runtime Handoff Package:** [`anti1-m6m7-handoff/README.md`](../../research-wave14/anti1-m6m7-handoff/README.md) & [`anti1-shared-synthesis-m6m7.patch`](../../research-wave14/anti1-m6m7-handoff/anti1-shared-synthesis-m6m7.patch)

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

## Live V3 Runtime Baseline

- **Canonical V3 Release Artifact:** `248` registered candidates (**`237` RELEASED / `11` WITHHELD**, `188` distinct star × function-palace cells).
- **Live Active Domain Decisions (`defaultV3Release.activeDecisionIds()`):** `20` active owner-adopted keys (`MDC-D1-D6/1#D1`, `MDC-D1-D6/1#DN-COMBINED`, `MDC-D3/1#L-10`, `MDC-D8/1#D8-REG`, `MDC-D8A/1#D8A-SOLO`, `MDC-P2BR/1#*`, `MDC-P2SETS/1#*`, `MDC-SUPCTX/1#*`).
- **Active Holds Strictly Preserved:** `D-2` (`MDC-D2/1#*`), `D-4` (`MDC-D4/1#D4-A`), `D-5` (`D5-VCD-BORROWING/v1`), and `D-7` (`MDC-D7/1#D7-LN1`) remain strictly `NOT_ADOPTED` / `INACTIVE`.

## Post-Wave-15 / Wave-16 M6/M7 Consistency Reconciliation (0 Private Gaps, 0 Anti 1 Shared-Runtime Gaps)

Across the 7-chart real `ENGINE_CAST` cohort (covering 24 distinct released units across 9 functional palaces, same-palace and cross-palace countervailing polarities, Mệnh–Thân co-location, full Phúc–Tài–Quan triad coverage, 1984 UTC+7/UTC+8 sensitive dates, 1990 leap-month days 1–14, and pre-Tết boundary dates), the auditor confirms **0 invariant violations**, **0 private-layer gaps**, and **0 Anti 1-owned shared-runtime gaps** following integration of [`anti1-shared-synthesis-m6m7.patch`](../../research-wave14/anti1-m6m7-handoff/anti1-shared-synthesis-m6m7.patch) (`#926`), Wave 15 PRs `#925`–`#934` (`3455a367`, where `#925`'s `A1-FV3-02` `formationsV3/leaves.js` fix refreshed `unifiedEvidenceV2` `resultDigest` and `m6EvidenceBridge` `bridgeDigest` while keeping every `chartDigest` and `synthesisDigest` bit-for-bit identical), and Wave 16 shared-runtime integration of [`anti1-calendar-certainty-propagation.patch`](../../research-wave15/anti1-calendar-certainty-handoff/anti1-calendar-certainty-propagation.patch):

| Gap Code | Owner Scope | Post-Wave-15 Status | Empirical Verification |
| :--- | :--- | :--- | :--- |
| `GAP_M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT` | Private Integration Hub | **REMEDIATED (`0/7` charts)** | `m6EvidenceBridge` and `wholeChartPipeline` preserve `experimentalStructuralEnvelope.authorityMode === 'CLOSED_DEFAULT'` while exposing verified read-only `liveV3AuthoritySync` and `effectiveDomainStatus` derived strictly from `v3Runtime.activeDecisionIds()`. Adopted live V3 domains (`d1`, `d3Natal`, `d8`, `d8a`, `p2br`, `p2sets`, `supctx`) are no longer misreported as `NOT_ADOPTED` blockers, spoofed keys are stripped, and `d2`/`d4`/`d5`/`d7` remain `NOT_ADOPTED` blockers. |
| `GAP_TEMPORAL_PILOT_PROJECTION_DROPS` | Private Integration Hub | **REMEDIATED (`0/7` charts)** | `temporalPilot.js` deterministically derives `selectedBranchId` on `DV_1_CLASSICAL_QUANSHU` and `DV_4_MODERN_IZTRO`, maps `startAge`/`endAge` on `DV_4_MODERN_IZTRO`, and preserves both `natalFunctionMapping` and `natalFunctionAtBranch` across all `b3TemporalEvaluation` candidates (`0` dropped candidate mappings). |
| `GAP_TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT` | Private Integration Hub | **REMEDIATED (`0/7` charts)** | `temporalPilot.js` preserves backward-compatible `status: 'BLOCKED'` while adding canonical `canonicalCalculationStatus` (`'UNSUPPORTED_CONVENTION'` for leap-month days 1–14, `'COMPUTED'` for supported conventions) and explicit `calendarUncertaintyVocabularyBridge` (`'BLOCKED <-> UNSUPPORTED_CONVENTION'`) without silently resolving any convention. |
| `GAP_COUNTERVAILING_SCOPE_ASYMMETRY` | Anti 1 Shared Runtime (`backend/src/**`) | **REMEDIATED (`0/7` charts)** | Both private `m6EvidenceBridge.js` and shared `releasedSynthesisSections.js` expose full 12-palace `tamPhuongTuChinhByPalace` / `tamPhuongTuChinhCountervailingByPalace` + `chartWideCountervailingPairs` (`netting: false`, `winner: null`, `bothSidesKept: true`, `numericScoring: 'FORBIDDEN'`, `0` dropped adverse units). |
| `GAP_D7_AUTHORITY_KEY_DRIFT` | Anti 1 Shared Runtime (`backend/src/**`) | **REMEDIATED (`0/7` charts)** | Both private `m6EvidenceBridge.js` and shared `releasedSynthesisSections.js` (`buildTemporalBoundaryDisclosure` and `buildFourLayerIsolationSummary`) enforce canonical `d7AuthorityKey: 'MDC-D7/1#D7-LN1'` (`DK.D7_LN1`) with `d7Adopted: false`. |

## Verified Invariants

1. **Mệnh–Thân–Cục & Tam Phương Tứ Chính + Phúc–Tài–Quan Structural Grounding:** Every palace relation across all 12 palaces matches `branchIndexRelations(branchId)` on the real normalized chart; `governsIsNeverOccupies === true`; every cited `unitId`/`starId`/`palaceId`/`contentDigest`/`servedUnder` matches the real chart occupancy and live `defaultV3Release.interpretIdentified(...)`; bit-identical parity between `buildReleasedSynthesis`, `buildReleasedChartSynthesis`, and `buildM6EvidenceBridgeSync`.
2. **Positive vs Countervailing Evidence Preservation:** `0` adverse (`unfavourable` or `mixed`) units dropped; `0` numeric scoring or polarity netting fields; `netting === false`, `winner === null`, `bothSidesKept === true`.
3. **Cross-School & Formation Boundary Holds:** Every cited unit carries verbatim source attribution with `crossSourceMerge: "FORBIDDEN"`; `D-2`, `D-4`, and `D-5` remain closed; `unifiedEvidenceV2` confirms matching VCD palaces and `D2`/`D4`/`D5` holds.
4. **Temporal Uncertainty Propagation (`D-7`):** All temporal layers (`DAI_VAN`, `TIEU_VAN`, `LUU_THAI_TUE`, `LUU_NIEN`) stay `UNRESOLVED` under live authority; `0` temporal prose items; `0` `datedEventProblems(...)`; explicit `PERIOD_POSITION_NOT_EVENT` and normalized calendar uncertainty disclosures.
5. **Strict Public-Route & Frontend Isolation:** Live HTTP tests against `/api/released-interpretations/v3`, `/api/released-interpretations/v3/chart`, `/api/contextual-interpretations`, `/api/charts/generate`, and `/api/meanings/*` plus static scans of `backend/src/**` and `frontend/src/**` prove zero private M6/M7/formation/temporal leaks.

## Verification Commands

```bash
node docs/engineering/research-wave12/m6m7-private-consistency/build-and-verify.mjs --check
node docs/engineering/research-wave14/anti1-m6m7-handoff/verify-anti1-patch.mjs
node docs/engineering/research-wave15/anti1-calendar-certainty-handoff/verify-anti1-calendar-patch.mjs
node --test backend/test/m6m7Wave12Consistency.test.mjs backend/test/m6m7Wave14Remediation.test.mjs backend/test/m6m7Wave15SharedIntegration.test.mjs backend/test/wave16CalendarAndRuntimeIntegration.test.mjs
npm run docs:links
```
