# Phase 3 Decision Contract `MDC-D4-ENTAIL/1` (`D4-ENTAIL-DFR/1`) — Structural-Only `D4-ENTAILMENT/v1`

- **Contract ID:** `MDC-D4-ENTAIL/1` (`adoptionName: "D4-ENTAIL"`)
- **Decision Spec:** [`d4-entailment-decisions.v1.json`](./d4-entailment-decisions.v1.json)
- **Baseline Contract:** [`D4_SYNTHESIS_METHOD_CONTRACT.md`](../../D4_SYNTHESIS_METHOD_CONTRACT.md)
- **Campaign Delegation:** [`OD-DEL-CARBON-PHASE3-01`](../OD-DEL-CARBON-PHASE3-01.decision.md)
- **Paired Carbon High Evidence:** [`PHASE3-SCOPE005.primary-analysis.md`](../records-2026-12-07/PHASE3-SCOPE005.primary-analysis.md), [`PHASE3-SCOPE005.adversarial-review.md`](../records-2026-12-07/PHASE3-SCOPE005.adversarial-review.md)
- **Release Posture:** Staged structural contract only (`eligibleForText: false`, `publication: "WITHHELD"`, `0` automatic V3 releases).

## Normative Statement

- **`S1` (`D4-ENTAILMENT-V1`):** Authorize Bridges A, B, and C connecting Layer-4 synthesis (`releasedSynthesis.js` / `multiLevelSynthesisV26.js`) to verified structural claim references across the `18` axis rules (`5` evidenced, `8` partial via `makeClaim`, `5` abstaining fail-closed), strictly separated from any downstream public presentation contract (`D4-TRACEABLE-SUMMARY/v1`).

## Mandatory Fail-Closed Invariants

1. **Zero Public Prose / Zero Scoring:** `eligibleForText: false`, `publication: "WITHHELD"`, `method: "NONE"`, `scoring: "NONE"`, `netting: false`, `winner: null`.
2. **Strict Downstream Separation (`D4-R7`):** `D4-TRACEABLE-SUMMARY/v1` is NOT bundled here and remains a separate downstream contract requiring `MDC-D4/1#D4-A` + `MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1` + `traceStatus === "COMPLETE"` + `D4-R7` per-claim digest-bound review and `256 KiB` budget verification.
3. **Fail-Closed Authority & Identity:** `authority: null`, simulated, or forged objects retain `holds: ["D4_NOT_ADOPTED"]`; synthesis reads only released identities and never `WITHHELD` packets.
