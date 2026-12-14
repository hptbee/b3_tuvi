# OD-DEL-CARBON-PHASE5A-01: Bounded Campaign Delegation Proposal for Phase 5A Domain Authority & Doctrinal Resolution (`PROPOSED_AWAITING_OWNER_MERGE`)

> **Governance Lock:** `status: "PROPOSED_AWAITING_OWNER_MERGE"` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `interpretationAllowed: false` | `publicExposure: false` | `runtimeActivated: false` | `claimedReleasedDelta: 0` | `expertVerified: false` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"`

---

## 1. Owner Delegation Instruction (Verbatim Proposed Campaign Scope)

Recorded verbatim from Section 4 (*Bounded Owner Delegation*) of the Owner-initiated Phase 5A campaign specification (`2026-12-13`), preserved as a **proposed** bounded delegation record for registration (`OWNER-DELEGATION-2026-12-13` in `backend/src/knowledge/semantics/domainContracts/delegatedDecision.js`) via the follow-up Owner-merged adoption PR (`AUTHORITY_V2.scope-006.json`). Zero files in `backend/src/**` or `docs/planning/adoption/v2/**` are mutated in this PR.

> The repository Owner intends Carbon High to resolve eligible outstanding technical, semantic, interpretive, and domain-contract decisions in this campaign.
>
> This instruction provides a proposed new bounded delegation for the repository to record and validate.
>
> Where repository policy permits new AI-delegated domain decisions, Carbon High may select the most defensible source-grounded option within the explicitly defined campaign scope.
>
> For keys excluded from the previous delegation, establish a new properly scoped delegation record before treating them as delegated.
>
> This does NOT constitute:
>
> - Automatic Owner adoption of a specific contract.
> - Authorization to bypass Owner-merge requirements.
> - Human paleographic verification.
> - Copyright or rights clearance.
> - Authentication of an unavailable primary source.
> - Editorial approval of any candidate.
> - Permission to override repository security or publication gates.
>
> If a decision genuinely cannot be delegated under repository policy, produce a concise decision-ready Owner package with options, recommendation, evidence, consequences, and affected candidates.
>
> Never fabricate an Owner statement, approval, or signature.

---

## 2. Clean Charter & `AUTHORITY_V2` Add-Only Scope Boundaries

Under [`authorityV2.js`](../../../backend/src/knowledge/semantics/domainContracts/authorityV2.js) (lines `68–96`), [`contracts.js`](../../../backend/src/knowledge/semantics/domainContracts/contracts.js) (line `531` `DECISION_ID_NOT_UNIQUE`), [`OD-DEL-CARBON-PHASE3-01.decision.md`](./OD-DEL-CARBON-PHASE3-01.decision.md), and [`AUTHORITY_V2.scope-005.json`](./v2/AUTHORITY_V2.scope-005.json), existing `scope-001..005` contracts are **immutable and add-only**:

- `OD-DEL-CARBON-PHASE3-01` & `AUTHORITY_V2.scope-005.json` (`53` V2 keys across genesis + `scope-001..005`) strictly bound `MDC-D2P3/1#D2P-3` to `{FD-V07A, FD-V12A, FD-V55A}` and `MDC-D3/1#L-10` to natal P2/L-10 scope only, and kept all remaining formation keys out of scope.
- Neither existing contract IDs nor existing decision ID suffixes (`k.split('#')[1]`) may be widened or reused without violating add-only immutability or triggering `DECISION_ID_NOT_UNIQUE`.
- Therefore, **ALL Phase 5A domain resolutions require new, globally unique contract IDs and decision keys under `OWNER-DELEGATION-2026-12-13` + Owner-merged `AUTHORITY_V2.scope-006.json`** (`PROPOSED_AWAITING_OWNER_MERGE`):
  1. **Proposed `MDC-SCOPE006-FORM/1` ([`DECISION_CONTRACT_SCOPE006_DELEGATED.md`](./contracts-2026-12-13/DECISION_CONTRACT_SCOPE006_DELEGATED.md)):** Mints `8` unique formation keys (`S6-D2P3-EXT`, `S6-D2P5-HOIHOP`, `S6-D2P7-PREFACE`, `S6-D2P8-OPS`, `S6-D1-MENH`, `S6-D3-NATAL`, `S6-SP01-KONG`, `S6-EXT07-OFFSET`) while leaving `D-5` strictly `OUT_OF_SCOPE_KEEP_WITHHELD` for Scope-006 (`0/24` Bucket A+B dependency).
  2. **Proposed `MDC-D4-SUMMARY/1#D4-SUMMARY-V1` ([`DECISION_CONTRACT_D4_SUMMARY.md`](./contracts-2026-12-13/DECISION_CONTRACT_D4_SUMMARY.md)):** Bounded traceable structural-index public projection of already-released units only (`method: "NONE"`, `scoring: "NONE"`, `netting: false`, `winner: null`, `freeFormProseAllowed: false`, `verifyUnitClaim` across all 6 sections, `traceStatus === "COMPLETE"`, `<= 256 KiB`, plus independent `b3-release-policy/3` review on any fixed static templates).
  3. **Proposed `MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1` ([`DECISION_CONTRACT_D5_MENH_STRUCT.md`](./contracts-2026-12-13/DECISION_CONTRACT_D5_MENH_STRUCT.md)):** Zero-borrowing Mệnh VCD structural & 4-school dispute disclosure ONLY, preserving `D5-S2` star borrowing, `brightnessAtEmptyBranch`, occupancy mutation, `D5-S1b`, and `D5-S3` formally `BLOCKED`/`WITHHELD`.
  4. **Proposed `MDC-D7-ASSESS/1#D7-ASSESS-V1` ([`DECISION_CONTRACT_D7_ASSESS.md`](./contracts-2026-12-13/DECISION_CONTRACT_D7_ASSESS.md)):** Bounded structural `b3.temporal-assessment/1` (`<= 128 KiB`, `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` + `DV-5` parallel `DV-1`/`DV-4` `winner: null` + natal-only `L-10` Tứ Hóa), preserving all `10` filtered temporal surfaces, `D7_DAU_QUAN_BOUNDARY_LOCK` (`132/144`), `Phi Tinh` `TOPOLOGY_ONLY_NO_SEMANTIC_RULE`, and `datedEventProblemsCount === 0`.

---

## 3. Immutable Non-Delegable Exclusions (Preserved Untouched)

1. **`GATE-PLATE-NAJ-03`:** `expertVerified: false` across all woodblock plates (`W1` NAJ folios, `9` `巻之六` charts, `v2_f0007.jpg`).
2. **`OD-RIGHTS-WIKISOURCE-02`:** `rights: "UNRESOLVED"` across all records; zero CC BY-SA or third-party rights clearance claimed.
3. **`GATE-HIST-AUTH-04`:** `sourceAuthentication: "UNRESOLVED"` across all records (`OD-REL-04` disclosure intact).
4. **`OD-SRC-TB-01`:** Zero new *Tân Biên* text added (`0` characters beyond pre-2026-11-14 committed `span.txt` passages); barred *Tân Biên* §4/§10.1/Supporting texts remain excluded.
5. **Class D Unacquired Print Corpus:** Explicit *Trung Châu* 60 Tinh Hệ (`explicitTrungChauPrintVerified: false`) and *Khâm Thiên* Tứ Hóa / Phi Tinh prose remain unavailable and non-fabricated.
6. **Product / Authority / Governance Hard Locks:** `0` automatic editorial releases (`b3-release-policy/3` `gemini-4-carbon-high` / `gemini-4-hydrogen-high` / `gemini-4-carbon-medium` digest-bound review required per unit/template); `scoring: "NONE"`, `netting: false`, `winner: null`; zero dated-event, mortality, medical, or fertility certainty predictions; `borrowedStarsMutateOccupancy: false`; `Docker DEFERRED`; `M0/M1 DEFERRED`.

---

## 4. Verification & Two-PR Activation Rule

1. **Pre-Adoption Audit Trail:** Paired primary doctrinal analysis ([`PHASE5A-DOCTRINAL.primary-analysis.md`](./records-2026-12-13/PHASE5A-DOCTRINAL.primary-analysis.md)) and separate independent adversarial review ([`PHASE5A-DOCTRINAL.adversarial-review.md`](./records-2026-12-13/PHASE5A-DOCTRINAL.adversarial-review.md)), SHA-256 verified by [`verify.mjs`](../../engineering/release-preparation/phase5a-authority-and-neon-handoff/verify.mjs).
2. **Adoption & Base-Move Split (`delegatedDecision.js` & `authorityV2.js`):** Even after Owner acceptance via GitHub Issue/PR permalink, runtime activation still requires (a) registering `OWNER-DELEGATION-2026-12-13`, valid `AGENT_ID` (`/^a[0-9a-f]{16}$/`) records in `docs/planning/adoption/v2/`, `adoptionPins.v2.json`, and `AUTHORITY_V2.scope-006.json` in `V2_SCOPE_EXTENSIONS` (`Adoption PR A`), and (b) advancing `V3_DOMAIN_AUTHORITY_V2_BASE` in [`v3Runtime.js`](../../../backend/src/knowledge/v3Release/v3Runtime.js) / [`publishedAuthority.js`](../../../backend/src/knowledge/semantics/domainContracts/publishedAuthority.js) (`Base-Move PR B`). No specific contract is treated as adopted until those merged PRs land on `main`.
