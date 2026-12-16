# Phase 5A Authority, Doctrinal Resolution & Neon Handoff Package

> **Governance Lock (`INERT` / `WITHHELD`):** `status: "INERT"` | `publication: "WITHHELD"` | `editorialRelease: "WITHHELD"` | `ownerAuthorized: false` | `releaseAuthorized: false` | `isPermissionToPublish: false` | `interpretationAllowed: false` | `publicExposure: false` | `runtimeActivated: false` | `claimedReleasedDelta: 0` | `expertVerified: false` | `sourceAuthentication: "UNRESOLVED"` | `rights: "UNRESOLVED"` | `scoring: "NONE"` | `netting: false` | `winner: null`

---

## 1. Package Deliverables & Pinned Hash

- **Decision & Handoff JSON:** [`phase5a-decision-and-handoff.v1.json`](./phase5a-decision-and-handoff.v1.json)
- **Pinned `packageSha256`:** `f7427b84c5315fcdff2dc3525e5db3174271eff9236edd58f5f6f0d0f6e6d3e6`
- **Deterministic Verifier:** [`verify.mjs`](./verify.mjs) (`--write` / `--check`)
- **Owner Adoption Brief:** [`OWNER_DECISION_PACKAGE_PHASE5A.md`](./OWNER_DECISION_PACKAGE_PHASE5A.md)
- **Proposed Delegation Record:** [`OD-DEL-CARBON-PHASE5A-01.decision.md`](../../../planning/adoption/OD-DEL-CARBON-PHASE5A-01.decision.md) (`OWNER-DELEGATION-2026-12-13`, `PROPOSED_AWAITING_OWNER_MERGE`)
- **Paired Evidence Records:** [`PHASE5A-DOCTRINAL.primary-analysis.md`](../../../planning/adoption/records-2026-12-13/PHASE5A-DOCTRINAL.primary-analysis.md), [`PHASE5A-DOCTRINAL.adversarial-review.md`](../../../planning/adoption/records-2026-12-13/PHASE5A-DOCTRINAL.adversarial-review.md)
- **Proposed Contract Specs (`contracts-2026-12-13/`):** [`DECISION_CONTRACT_SCOPE006_DELEGATED.md`](../../../planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_SCOPE006_DELEGATED.md), [`DECISION_CONTRACT_D4_SUMMARY.md`](../../../planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D4_SUMMARY.md), [`DECISION_CONTRACT_D5_MENH_STRUCT.md`](../../../planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D5_MENH_STRUCT.md), [`DECISION_CONTRACT_D7_ASSESS.md`](../../../planning/adoption/contracts-2026-12-13/DECISION_CONTRACT_D7_ASSESS.md)

---

## 2. Live Post-PR-#1097 Baseline Summary

- **`origin/main` Commit:** `9a1f4c9d` (PR `#1097` closed all `4` PR `#1074` trine-disclosure findings via `V3-QA-348..351` and `REVISIONS-46..47`; `v3TrineDisclosure.test.mjs` `9/9` PASS, `0` new offenders).
- **Canonical Release Artifact (`v3-release.v1.json`):** `1,247` registered = `1,236` `released` + `11` `withheld` (`1,197` runtime-authorized servable; LF SHA-256 `2164e9a5058dac127b73be801241df2ca9e9795375b0f8d6af827ff032ddbec8`).
- **Active `AUTHORITY_V2` Lane:** `V3_DOMAIN_AUTHORITY_V2_BASE = fd6c5e1ad851531c5b3273fdcfc70be535bb4759` (`53` unique V2 keys verified across `AUTHORITY_V2.genesis.json` + `scope-001..005`; `54` combined active keys noted in [`CURRENT_STATUS.md`](../../../planning/CURRENT_STATUS.md)).
- **`29`-Formation Disposition Census (`24` Bucket A/B + `5` Wave-4 Bucket C — Synchronized After Phase 5C Remediation):** `0` `ELIGIBLE_AFTER_ADOPTION`, `22` `REQUIRES_OWNER_DECISION` (incl. `3` Bucket A, `dingfu-03`, `3` Wave-4, plus newly unblocked `combo_19`, `combo_27`, `combo_45`, `patterns-21`, `patterns-27`), `0` `REQUIRES_EDITORIAL_REVISION` (down from `6`), `7` `REQUIRES_IMPLEMENTATION_FIX` (`combo_15`, `dinggui-01`, `dinggui-08`, `combo_57`, `combo_58`, plus newly editorial-clean `combo_44` and `dinggui-25`), `0` `SOURCE_BLOCKED` (down from `1`), `0` `REJECTED`. See [Phase 5C Delta](../phase5c-domain-editorial-and-lifecycle/OWNER_DECISION_DELTA_PHASE5C.md).

---

## 3. Verification

```bash
node docs/engineering/release-preparation/phase5a-authority-and-neon-handoff/verify.mjs --check
```
