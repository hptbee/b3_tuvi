# Decision Contract — `MDC-MENH-RULE-E-NONNET/1` (`MENH-RULE-E-NONNET-DFR/1`) — Mệnh Rule-E Non-Netting Co-Serving

- **Contract ID:** `MDC-MENH-RULE-E-NONNET/1` (`adoptionName: "MENH-RULE-E-NONNET"`)
- **Decision Spec:** [`menh-rule-e-nonnet-decisions.v1.json`](./menh-rule-e-nonnet-decisions.v1.json) (`id: "MENH-RULE-E-NONNET-DFR/1"`, LF SHA-256 `94945fb17fa9462d2b1a0d7579910d17f531b4697b04f44039bb9fd6c3ac3401`)
- **Authority Lane:** `AUTHORITY_V2` (`AUTHORITY_V2.scope-009.json`, Commit 2)
- **Delegation Reference:** [`OD-DEL-CARBON-PHASE13-01`](../OD-DEL-CARBON-PHASE13-01.decision.md) (`OWNER-DELEGATION-2026-12-30`, `AI_DELEGATED_DOMAIN_DECISION`)
- **Primary Analysis:** [`PHASE13-SCOPE009-CONTRACTS.primary-analysis.md`](../records-2026-12-30/PHASE13-SCOPE009-CONTRACTS.primary-analysis.md) (`agentId: a778130b6f994671a`, `conversationId: c756eff2-3076-4385-8741-cb3ea950c74a`, LF SHA-256 `f04b6cac13a0a643903caa112f48b880b1a39ae8f105778b89bd88f65db23131`)
- **Independent Adversarial Review:** [`PHASE13-SCOPE009-CONTRACTS.adversarial-review.md`](../records-2026-12-30/PHASE13-SCOPE009-CONTRACTS.adversarial-review.md) (`agentId: a474f78c0e8d4e9b5`, `conversationId: d8041991-2038-4aa3-9733-00949897e645`, LF SHA-256 `971ea039a889d1b35be494ebde769fae5d8cd80320a931d701d730c85f4bd1f5`)
- **Governance Status:** `PROPOSED_AWAITING_OWNER_MERGE_TO_MAIN` · `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `expertVerified: false` · `claimedReleasedDelta: 0`

## Statement `S1` -> `MDC-MENH-RULE-E-NONNET/1#OD-MENH-RULE-E-NONNET-01`

Authorizes non-netting side-by-side runtime serving (`netting: false`, `scoring: "NONE"`, `winner: null`) of Mệnh (`palace === "menh"`) `STAR_PLACEMENT` units whose cross-wave evaluation returns `actual.result === "CONTESTED"` **if and only if ALL 5 invariants `(I1)`–`(I5)` hold**:

1. **`(I1)` Active `AUTHORITY_V2` Capability & Uniform Evaluation:** `MDC-MENH-RULE-E-NONNET/1#OD-MENH-RULE-E-NONNET-01` is active in `AUTHORITY_V2` (genuine non-simulated `OWNER_MODES` capability), and post-base-move `v3Execution.js` passes `{ calendarCertainty: 'COMPUTED', capability }` uniformly across both `WAVE_UNIT_SET` and `PHA_QUAN_MENH_R2_UNIT_IDS`.
2. **`(I2)` Intrinsic Self-Eligibility:** If `U.servedUnder` is present, `{ ...actual, result: actual.intrinsicResult }` passes `servedUnderDecision` (`intrinsicResult === "APPLIES_UNDER_CONVENTION"`, `conventions.length === 0`, `domainContracts.lifted === true`, empty `flags`/`reasons`, exact sorted `decisions` equality). If `U.servedUnder` is absent, `actual.intrinsicResult === "APPLIES"`, `actual.conventions.length === 0`, and `domainContracts` has empty `flags`/`reasons`.
3. **`(I3)` Zero `UNRESOLVED` / Unproven Absence-Guarded / Non-Evaluated `LIVE_PEER`s:** Every peer `P ∈ actual.peers` with `P.peerEffect === "LIVE_PEER"` satisfies (`P.availability === "EVALUATED"` OR (`P.availability === "MISSING_ENCODING_OR_BATCH_MEMBER"` AND `P.result === "DOES_NOT_APPLY"` with `P.absenceProof?.status === "NO_MATCH"`)) AND `P.result ∈ {"APPLIES", "APPLIES_UNDER_CONVENTION", "DOES_NOT_APPLY", "EXCLUDED"}`.
4. **`(I4)` Strict Transitive Co-Serving Closure (`CO_RELEASED_PEERS_REQUIRED` — Zero Dual-Disclosure-Only Bypass):** At least one `LIVE_PEER` has `P.result ∈ {"APPLIES", "APPLIES_UNDER_CONVENTION"}`, AND **every** such positive `LIVE_PEER` `P` is in `authorizedByCell(U.starId, "menh")` (`RELEASED`, excluding `OD-PP-1` permanently rejected `P2M3:pha_quan:menh:{04a,05,07,12,14}`), passes `(I2)` on the chart, AND transitively satisfies `(I3)` and `(I4)`. Dual-disclosure prose alone NEVER substitutes for co-releasing an unreleased opposing peer (`:19`, `:20`, `:23`, `:03a`, `:17`, `:15b`).
5. **`(I5)` Non-Netting Polarity Preservation:** Every co-served unit retains its authored `polarity` (`favourable` / `unfavourable` / `mixed`); zero numeric weighting, netting, or winner selection is performed.

## Explicit Fail-Closed Holds & `leftUnresolved`

- **`P2M3:pha_quan:menh:25` (`喜紫微有威權`, `J2:367`) stays fail-closed (`0 / 518,400` unlockable):** Dual-major `Sửu`/`Mùi` seats trigger `UNRESOLVED` (`D8A-SOLO`) on peers `:24a`/`:21a`, while solo `Thìn`/`Tuất` seats leave `:25` itself with open `conventions: ["DSP-64"]`.
- `EXTERNAL_ABSENCE_GUARD` (`thien_phu:05/06a/06b`, `tu_vi:09`), male `H-P2-1` (`pha_quan:22`), `D8A-SOLO` dual-major `Mệnh` seats, `Q-BR-01a` (`that_sat:03a` at `Thìn`), `B3-ADJ-v1-016` / `DSP-65` (`that_sat:09a`), and `OD-PP-1` rejected units (`pha_quan:menh:{04a,05,07,12,14}`) stay strictly fail-closed.
- `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`.
