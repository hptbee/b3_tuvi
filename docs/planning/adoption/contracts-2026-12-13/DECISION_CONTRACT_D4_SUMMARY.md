# Phase 5A Decision Contract `MDC-D4-SUMMARY/1` (`D4-SUMMARY-DFR/1`) — Bounded Public Traceable Whole-Chart Structural Summary

- **Contract ID:** `MDC-D4-SUMMARY/1` (`adoptionName: "D4-SUMMARY"`)
- **Decision Spec:** [`d4-summary-decisions.v1.json`](./d4-summary-decisions.v1.json)
- **Baseline Contract:** [`D4_SYNTHESIS_METHOD_CONTRACT.md`](../../D4_SYNTHESIS_METHOD_CONTRACT.md) (superseding nothing; downstream of active `MDC-D4/1#D4-A` & `MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1`)
- **Campaign Delegation Proposal:** [`OD-DEL-CARBON-PHASE5A-01`](../OD-DEL-CARBON-PHASE5A-01.decision.md) (`OWNER-DELEGATION-2026-12-13`)
- **Paired Doctrinal & Adversarial Evidence:** [`PHASE5A-DOCTRINAL.primary-analysis.md`](../records-2026-12-13/PHASE5A-DOCTRINAL.primary-analysis.md), [`PHASE5A-DOCTRINAL.adversarial-review.md`](../records-2026-12-13/PHASE5A-DOCTRINAL.adversarial-review.md)
- **Governance Posture:** `PROPOSED_AWAITING_OWNER_ADOPTION` (`ownerAuthorized: false`, `releaseAuthorized: false`, `runtimeActivated: false`, `claimedReleasedDelta: 0`, `freeFormProseAllowed: false`).

## Normative Statement

- **`D4-SUMMARY-V1` (Traceable Public Structural Index Over Released Units Only):** Downstream of active `MDC-D4/1#D4-A` and `MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1`, authorize deterministic public projection of [`D4-TRACEABLE-SUMMARY/v1`](../../../../backend/src/interpretation/releasedSynthesisSections.js) (`6` sections: `primaryStructuralThemes`, `supportingEvidence`, `mitigatingAggravatingConditions`, `contradictions`, `schoolDifferences`, `unresolvedGaps`) and [`b3.controlled-seven-themes/1`](../../../../backend/src/interpretation/releasedSynthesisSections.js) (`7` theme buckets over `6+1` canonical axes `SYNTH-AX-01..07`) **solely as traceable, non-scored, non-netted structural evidence indices** referencing already-released, digest-verified units (`contentDigest` + `claimDigest`), with audited static templates under `b3-release-policy/3`.

## Mandatory Fail-Closed Invariants & Adversarial Hardening Conditions

1. **Strict Authority & Trace-Completeness Prerequisite:** Both `buildD4TraceableSummary` and `buildControlledSevenThemesSynthesis` (`releasedSynthesisSections.js:2659-3556`) MUST verify active `D4_A + D4_ENTAILMENT_V1 + D4-SUMMARY-V1` in `DECISION_LANES.V2`, directly scan `palaces[].groups.unresolved` + `unknownPropagation` (`SELECTION_TRACE_INCOMPLETE` -> fail closed), and clear/withhold public synthesis (`synthesis.availability === 'withheld'`) on `calendarUncertain`, `hourUncertain`, or incomplete trace (`silentDropCount: 0`).
2. **Full 6-Section Digest & Claim Verification:** Extend `verifyUnitClaim` (`releasedSynthesisSections.js:2099-2104`) and `collectUnitIds` (`:2659-3021`) so EVERY entry across ALL `6` sections (including `contradictions`, `schoolDifferences`, and `unresolvedGaps`) and ALL `7` themes validates `(unitId, contentDigest)` and `claimDigest` against `servedUnitMap` (`WITHHELD` / unregistered / tampered units -> fail closed `WITHHELD_TRACEABILITY_ERROR`).
3. **No Polarity Mixing, No Interpolated Prose, No Scoring/Netting:**
   - Separate `'neutral'` and `'mixed'` units cleanly from `'favourable'` supporting vs `'unfavourable'` countervailing tags (`releasedSynthesisSections.js:2933-2934`; `bothSidesKept: true`).
   - Strip or replace unreviewed count-interpolated `summaryLinesVi` sentences (`:2958-2959`) with fixed static section/theme templates independently approved under `b3-release-policy/3` (`gemini-4-carbon-high` / `gemini-4-hydrogen-high`).
   - Enforce `method: "NONE"`, `scoring: "NONE"`, `numericScoring: "FORBIDDEN"`, `netting: false`, `winner: null`, `winnerProfileId: null`, `datedEventProblems === 0`, and `<= 262,144` bytes (`256 KiB`).
4. **Backend/Bridge/Frontend Parity:** Reconcile `SYNTH-AX-01..07` across backend `7` themes (explicitly retaining `SYNTH-AX-07` `tat_ach` rather than dropping it); clean stale `NEVER_ACTIVATED_HOLD_PREFIXES` (`'MDC-D2/'`, `'MDC-D4/'`, `'MDC-D5/'`, `'MDC-D7/'`) in `backend/private/integrationHub/m6EvidenceBridge.js:649-657,745-780,817-820`; and replace client-side heuristics, opposite-pair `CANONICAL_SIX_AXES` (`frontend/src/tuvi/readingLayers.js:64-71`), and `targetPosForFn` silent `chart?.menhId` fallback (`:1111`) in `ElevenLayerReadingHub.jsx` with the audited backend DTO.
