# Bounded Carbon High Advisory Proposal — `D4-ENTAILMENT/v1` Successor Contract (`MDC-D4/1` Next Step)

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `interpretationAllowed: false`, `publicExposure: false`, `httpRoutes: false`, `scoring: "NONE"`, `netting: false`, `winner: null`, `winnerProfileId: null`, `universalPrecedence: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `decisionOutcome: "AI_ADVISORY_NO_OWNER_ADOPTION"`.
>
> **Scope:** Narrowly scoped engineering & Carbon High advisory proposal prepared under Anti 3 Phase 2 PR 5 (`Wave 26 Phase I`). This document adopts **nothing** on its own, modifies zero files in `backend/src/**` or `backend/private/unifiedEvidenceV2/**`, and keeps all public synthesis prose strictly `WITHHELD`.

---

## 1. Live Authority Baseline (`Scope-004` `MDC-D4/1#D4-A`)

Under `AUTHORITY_V2` Scope-004 ([`AUTHORITY_V2.scope-004.json`](../../../planning/adoption/v2/AUTHORITY_V2.scope-004.json), live on `main` at `V3_DOMAIN_AUTHORITY_V2_BASE = e66d483bd6d244bee657a0181f06be2f9faf6b64` via PR `#1052`) and [`D4.ai-delegated.v2.json`](../../../planning/adoption/v2/D4.ai-delegated.v2.json):

- **Active Key:** `MDC-D4/1#D4-A` (`D4-DFR/1` Option `S1`)
- **What `D4-A` Currently Permits:**
  - Removes the `D4_NOT_ADOPTED` hold inside [`d4Synthesis.js`](../../../../backend/src/knowledge/semantics/domainContracts/d4Synthesis.js) when a genuine combined `AUTHORITY_V2` capability is passed.
  - Locks `method: "NONE"`, `conclusion: null`, `verdict: null`, `score: null`, `grade: null`, `ranking: null`, `netting: false`, `interpretation: null`, `publication: "WITHHELD"`, `eligibleForText: false`.
  - Allows private claim-reference indexing (`makeClaim` + `synthesize`), D4-R2 declared contradictions (`winner: null`, `bothSidesKept: true`), D4-R3 unknown propagation (`UNKNOWN_STATES`), D4-R4 6-field attribution (`ATTRIBUTION_FIELDS`), and `presentationOrder` source-cited inspection-sequence metadata ONLY.
- **What `D4-A` Explicitly Leaves Unresolved (`D4-R7`):**
  1. Claim entailment successor contract (`ENTAILMENT_CONTRACT_NOT_ADOPTED`) and per-claim digest-bound editorial review (`PER_CLAIM_REVIEW_BOUND_TO_DIGEST`).
  2. Any public synthesis prose or automatic synthesis publication (strictly `WITHHELD`).
  3. Cross-section synthesis formulas, polarity netting, numeric scoring, or natal-vs-hạn precedence (`D4-C` permanently rejected).

---

## 2. Narrow Scope of Proposed `D4-ENTAILMENT/v1` Successor Contract

Anti 3 recommends a **strictly bounded, non-scoring, non-netting** successor contract **`D4-ENTAILMENT/v1`** for Anti 1 / Carbon High review covering ONLY three concrete bridges:

### 2.1 Bridge A — Wiring Live `MDC-D4/1#D4-A` Capability into Private Synthesis Consumers
- **Target (Anti 1 single-writer pass):** Pass `loadPublishedDomainAuthority()` (never a client flag, forged object, or simulated capability) into private `d4Synthesis.synthesize(...)` / `releasedSynthesis.js` / `unifiedEvidenceV2` consumers so `holds` moves cleanly from `['D4_NOT_ADOPTED']` to `[]` **while preserving `method: "NONE"`, `eligibleForText: false`, and `publication: "WITHHELD"`**.
- **Fail-closed default preserved:** Direct calls with `authority = null` or simulated/forged capabilities MUST continue to emit `holds: ['D4_NOT_ADOPTED']`.

### 2.2 Bridge B — Bounded Structural & Six Paired-Palace Axis Claim Entailment (Zero Prose)
- **Permitted Entailment Class (`STRUCTURAL_AND_SIX_AXIS_CLAIM_REF_ONLY`):**
  - Allows a private composite claim (`claim:L7:*` / `claim:L10:*`) to reference verified atomic evidence claims from `L1..L9` (via exact `claimId` + `claimDigest` + `ATTRIBUTION_FIELDS[6]`) when **all** premises are in `DETERMINATE_STATES` (`APPLIES`, `APPLIES_UNDER_CONVENTION`, `DOES_NOT_APPLY`, `EXCLUDED`, `COMPUTED`).
  - **Implemented Structural Invariants (`5/18`):** `R-AX01-03`, `R-AX02-03`, `R-AX04-02`, `R-AX05-01`, `R-AX06-02` evaluate cleanly to `state: "EVIDENCED"` (metadata/claim-ref only, `eligibleForText: false`).
  - **Upgraded `PARTIAL` Axis Rules (`8/18`):** `R-AX01-01`, `R-AX01-02`, `R-AX02-01`, `R-AX02-02`, `R-AX03-01`, `R-AX04-01`, `R-AX05-02`, `R-AX07-01` carry formal `d4Synthesis.js`-compatible `makeClaim()` envelopes separating their verified structural portion (`COMPUTED`) from their open gating holds (`MISSING_CLAUSE` / `UNRESOLVED_D5`), so D4-R3 keeps dependent interpretive claims narrowed to `UNKNOWN` until their named upstream gates (`D-1`, `D-2`, `D-3`, `D-5`, `SP-01`, `AM-BODY`, `GATE-EDITION-VARIANT-04`) close.
  - **Honest `BLOCKED_BY_GATE` Abstentions (`5/18`):** `R-AX03-02`, `R-AX03-03`, `R-AX06-01`, `R-AX07-02`, `R-AX07-03` stay strictly abstaining (`state: "UNKNOWN"` / `INSUFFICIENT_EVIDENCE`).
- **Mandatory D4-R3 Missing-Premise Narrowing Rule:**
  - Any premise in `PEER_UNKNOWN`, `PEER_MISSING`, `UNRESOLVED_D5`, `CALENDAR_BOUNDARY_UNCERTAIN`, `HOUR_UNKNOWN`, `MISSING_CLAUSE`, `UNRESOLVED`, `NOT_EVALUABLE`, `CONTESTED`, or `NOT_INTEGRATED` MUST deterministically narrow every dependent composite/axis claim to `state: "UNKNOWN"` (`conclusionCategory: "INSUFFICIENT_EVIDENCE"`) with structured `abstentionReasons[]` and `unresolvedAlternatives[]`.

### 2.3 Bridge C — Read-Only Live `v3-release.v1.json` Linkage into `unifiedEvidenceV2`
- **Problem Observed:** [`unifiedEvidenceV2/index.js`](../../../../backend/private/unifiedEvidenceV2/index.js) binds `M3_CROSS_WAVE_V1`, `M5_P3_V1`, and `LEGACY_V1` by reference, while live `v3-release.v1.json` currently serves **`1,151` released units across `1,081` unique `(starId, palace)` cells** (`14` major general + `79` supporting general + explicit `classical_rule` / `explicit_rule` / `derived_rule` contextual tags, with `11` withheld units strictly excluded).
- **Proposed Read-Only Bridge (Anti 1 Integration Blueprint):**
  - Bind served `v3Runtime.interpretIdentified()` identities (`unitId`, `candidateId`, `contentDigest`, `servedUnder`, `regime: 'derived_rule' | 'explicit_rule' | 'classical_rule'`) into `unifiedEvidenceV2` / `releasedSynthesis` claim-reference indices **by identity only** — zero prose concatenation, zero reading of WITHHELD packets, and zero mutation of `unifiedEvidenceV2/holds.js`.

---

## 3. Non-Negotiable Exclusions (Permanent Red Lines)

Even if `D4-ENTAILMENT/v1` is adopted by Carbon High / Owner:

1. **Zero Numeric Scoring / Zero Polarity Netting:** `scoring: "NONE"`, `netting: false`, `winner: null`, `winnerProfileId: null`, `universalPrecedence: false`.
2. **Zero Silent Cross-School Merge:** `nam_phai_toan_thu`, `trung_chau`, and `bac_phai_kham_thien` positions MUST remain side-by-side in `schoolDisagreements[]` and D4-R2 `declaredContradictions[]`.
3. **Zero Automatic Synthesis Prose Publication:** `eligibleForText` remains `false` and `publication` remains `"WITHHELD"` for every synthesized claim until a separate per-claim digest-bound editorial review passes `b3-release-policy/3`.
4. **Zero Medical / Mortality / Fertility / Dated-Event Claims:** Enforced on `R-AX04-01`, `R-AX06-01`, `R-AX07-01..03`, and all `L9_TEMPORAL_INTERACTION` records (`datedEventProblems() === 0`).

---

## 4. Reference Prototype & Verification Evidence

- Implemented (strictly `INERT` / `WITHHELD`) in [`multiLevelSynthesisV26.js`](../../../../backend/private/integrationHub/multiLevelSynthesisV26.js) (`evaluateTenLevelControlledSynthesis`, `evaluateSixPairedAxesV26`, `propagateSynthesisConflictsAndAbstentions`).
- Verified deterministically via `node --v8-pool-size=1 docs/engineering/research-wave26/controlled-synthesis-and-handoffs/build-and-verify.mjs --check` (`artifactSha256: 315f0235d90cb583b0abf0162897cdfedbba5777b7f041c670bf173f9d76b1fd`).
