# Wave 16 Workstream A — Read-Only Evidence-Readiness Contract & Anti 1 Autonomous-Authority Handoff

> **Governance Lock (`INERT` / `WITHHELD` — Evidence Classification Is Never Permission to Publish):**
> - Machine-verified backing artifact: [`evidence-readiness-contract-and-241-ledger.v1.json`](evidence-readiness-contract-and-241-ledger.v1.json) (`packageSha256 = 03857b6541e255870ef66caaec7349bc591509d3561c9ce25c1c09c41608953b`).
> - Executable read-only interface: [`evidenceReadinessContract.mjs`](evidenceReadinessContract.mjs).
> - Baseline `origin/main`: `3455a3672e571b9e18ffac226bb292e1a1b15724` (post-PRs `#925–#934`). `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`.

---

## 1. Contract Specification (`b3.anti2-evidence-readiness-contract/1`)

Every candidate or source package emits **all 10 mandatory fields** (`identifiers`, `sources`, `evidenceProfile`, `sourceAuthentication`, `rightsClearance`, `semanticPredicate`, `witnesses`, `editorial`, `openDecisionsAndDependencies`, `immutableProvenance` with `proofReceiptSha256 = sha256(canonicalJson(recordWithoutReceipt))`) and resolves deterministically via fail-closed precedence (`1 -> 7`) to one of the **7 exact machine-readable outcomes**:

1. **`INSUFFICIENT_EVIDENCE`** — missing required source span/SHA-256, missing live `ENGINE_CAST` witnesses, or `editorialReadiness === "NOT_AUTHORED"`.
2. **`BLOCKED_WITH_EVIDENCE`** — evidence & proofs are complete on disk, but a mathematically unreachable clause (`11` Hao Bác Sĩ-ring clauses) or unbuilt temporal engine (`29` `MDC-D7/1` cells) prevents evaluation.
3. **`NEEDS_SOURCE_AUTHENTICATION`** — gated on human paleographer / physical-plate verification (`GATE-PLATE-NAJ-03`, `expertVerified: false`).
4. **`NEEDS_RIGHTS_CLEARANCE`** — gated on an explicit legal/licensing blocker prior to V3 registration (`GATE-RIGHTS-WIKISOURCE-02`).
5. **`NEEDS_DOMAIN_DECISION`** — evidence & rights-precedent posture are satisfied; single next unmet gate is an un-adopted Owner domain decision (`OD-SUP-TIER1-01`, `OD-Q1-COSTAR-01`, `OD-SUP-VERB-HAO-01`, etc.).
6. **`NEEDS_EDITORIAL_REVIEW`** — active domain authority & rights posture satisfied, automated prechecks pass, awaiting genuine digest-bound Gemini editorial review (`b3-release-policy/3`).
7. **`EVIDENCE_READY`** — full evidence, active domain authority, and Gemini editorial approval satisfied (`isPermissionToPublish: false` STILL enforced; never replaces Anti 1's canonical release gate).

**Anti-Impersonation Guards (`GUARD-IMP-01..09`):** Reject fail-closed any record asserting `ownerAuthorized: true`, `releaseAuthorized: true`, `isPermissionToPublish: true`, `interpretationAllowed: true`, `sourceAuthentication: "AUTHENTICATED"` without external COI receipt, `rights: "CLEARED"` without external legal receipt, missing `automatedPrecheckIsNotApproval: true`, or unreleased records claiming `APPROVED_GEMINI_RELEASED` / `RELEASED` (`10/10` negative attack vectors verified rejected).

---

## 2. Exact 7-Outcome Distribution Across All `241` Supporting-Star Cells & `33` Atomic Tier-1 Units

| Machine-Readable Outcome | All `241` Cells (`33` rel + `208` unrel) | `208` Unreleased Cells | `33` Atomic Pure-J2 Tier-1 (Live `3455a367`) | `33` Atomic Pure-J2 (Projected Post-`scope-003`) |
| :--- | ---: | ---: | ---: | ---: |
| **`EVIDENCE_READY`** | **`33`** | `0` | `0` | `0` |
| **`NEEDS_EDITORIAL_REVIEW`** | **`0`** | `0` | `0` | **`33`** |
| **`NEEDS_DOMAIN_DECISION`** | **`118`** | `118` | **`33`** | `0` |
| **`NEEDS_RIGHTS_CLEARANCE`** | **`23`** | `23` | `0` | `0` |
| **`NEEDS_SOURCE_AUTHENTICATION`** | **`27`** | `27` | `0` | `0` |
| **`BLOCKED_WITH_EVIDENCE`** | **`40`** | `40` | `0` | `0` |
| **`INSUFFICIENT_EVIDENCE`** | **`0`** | `0` | `0` | `0` |
| **Total** | **`241`** | **`208`** | **`33`** (`20` single + `13` split) | **`33`** |

- **Evidence Completeness Highlight:** All `24` PR `#928` pure-J2 Tier-1 cells (`33` atomic units) have `evidenceCompleteAwaitingGovernance: true` (**`57 / 241`** total evidence-complete cells on disk, `33` released + `24` awaiting `OD-SUP-TIER1-01`).
- **Non-Exclusive Marginal Gate Counts (`208` Unreleased):** `29` temporal `MDC-D7/1` + `11` impossible Hao (`= 40` `BLOCKED_WITH_EVIDENCE`, `0` overlap); `37` marginal `GATE-PLATE-NAJ-03` (`27` primary + `7` temporal + `3` Hao); `31` marginal `GATE-RIGHTS-WIKISOURCE-02` (`23` primary + `6` temporal + `2` Hao).
- **Cryptographic Receipts:** `276 / 276` `proofReceiptSha256` hashes (`241` cells + `33` atomic units + `2` sample vectors) verified against `backend/src/knowledge/stars/starContent.js:canonicalJson`.
