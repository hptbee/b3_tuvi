# Owner Decision Queue — Reconciled Pending Approvals & Canonical Action Guide

> [!IMPORTANT]
> **GOVERNANCE STATUS: `AWAITING_OWNER_DECISION` (`INERT` / Fail-Closed)**
> - Machine-verified manifest: [`owner-decision-queue.v1.json`](owner-decision-queue.v1.json) (`packageSha256 = d5e98785f97afa4ca651e4e9df7db07a6eba04fe21a67644b793be34f9e926d2`).
> - Baseline `origin/main`: reconciled through Wave 25 `2c3d0ce5` (canonical queue manifest pinned from `#941`–`#946`; Tier-1 brief updated in [`OWNER_DECISION_BRIEF_TIER1_OD_SUP_OD_DEL.md`](../../../engineering/release-preparation/supporting-wave25-activation-readiness/OWNER_DECISION_BRIEF_TIER1_OD_SUP_OD_DEL.md), canonical census `335`/`334`/`301` in [`successor.v2.json`](../../../engineering/release-preparation/supporting-wave19-canonical-948-census/successor.v2.json), and `REVISIONS-33..38` [`91` staged editorial corrections] awaiting authorized `gemini-4-carbon-high` review).
> - Governance Invariants: `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`.
> - Current live released counts (recomputed directly from [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json), LF SHA-256 `ffb83a08...`):
>   - **Total V3 contextual units:** **`237 / 248` RELEASED** (`11` WITHHELD).
>   - **Chính Tinh (Major Stars):** **`155 / 168` distinct cells** (`203` units) — **`14 / 14` Mệnh cells (already 100% complete)** + **`141 / 154` non-Mệnh cells**.
>   - **Phụ Tinh (Supporting Stars):** **`33 / 948` distinct cells** (`34` units) across **`16 / 79` distinct supporting stars**.
> - **Zero AI Fabrication Rule:** Under `AUTHORITY_V2`, no AI agent can self-authorize an Owner decision, adopt a domain contract, authenticate a source, or clear legal rights. Items activate **only** after an authentic Owner comment is recorded on a GitHub PR or issue, followed by reviewed adoption PRs and independent Gemini editorial verification.
>
> **Post-`#1027`–`#1039` & Tier-1 Release Queue Reconciliation (`2026-12-05`, atop `origin/main` `f1d44e2d`):**
> - **Queue 1 (`OD-SUP-TIER1-01` + `OD-DEL-TIER1-01`):** `OD-SUP-TIER1-01` **ADOPTED & RELEASED** via Issue `#1026`, PR `#1027` (`84b94e33`), PR `#1028` (`V3_DOMAIN_AUTHORITY_V2_BASE = 84b94e339e3cecacdf661e5ed07ff06caca3804c`), PR `#1029` (`c1c40683`), and `gemini-4-carbon-high` editorial reviews (`REVISIONS-34..35`): all **`33/33`** Tier-1 atomic units (`24` pure-`J2` cells) + remediated `W25-D-01`/`W25-D-02` are **`RELEASED`** (**`270/281`** V3 `RELEASED`, `11` `WITHHELD`, **`57/948`** supporting cells / **`67/68`** units `RELEASED`, `v3-release.v1.json` LF SHA-256 `ef5d375eab0352711b909735bff012ca9c45515ceabbdda77087d111d86473b2`, [`TIER1_REVIEW_SUBMISSION_INDEX.md`](../../../engineering/release-preparation/supporting-toan-thu-tier1-w26-context-1/TIER1_REVIEW_SUBMISSION_INDEX.md)); `OD-DEL-TIER1-01` live autonomous production was not needed for Tier-1 completion.
> - **Queue 3 (`OD-DOM-CLUSTERS-94-01`):** Spec & `INERT` evaluators landed in PR `#1032` (`75fec5d2`, corrected `94` cells / `96` units across `8 + 46 + 26 + 14`), production contracts [`cluster94Contracts.js`](../../../../backend/src/knowledge/domain/cluster94Contracts.js) + `AUTHORITY_V2.scope-004.staged.json` landed in PR `#1037` (`69124cc3`), `18`-cell `INERT` Level C pilot landed in PR `#1039` (`f1d44e2d`), and consolidated Owner & rights/plate decision templates (`OD-DOM-CLUSTERS-94-01`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SUP-THAN-01`, `MDC-D7/1`, optional `OD-RIGHTS-IZTRO-01`) sit in [`OWNER_CONSOLIDATED_NEXT_DECISIONS.md`](../../../engineering/release-preparation/supporting-noncluster-and-pipeline-closure/OWNER_CONSOLIDATED_NEXT_DECISIONS.md) (`#1033`). Historical Wave 25 baseline table below is retained unchanged for pinned manifest parity.

---

## 1. Executive Queue Summary (Zero Double-Counting: `131` Distinct Cells / `144` Additional Units)

| Queue ID | Priority | Decision Key | Distinct New Cells | Additional Units | Decision Category | Impact & Scope |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **Queue 1** | **`P0_IMMEDIATE`** | **`OD-SUP-TIER1-01` + `OD-DEL-TIER1-01`** | **`24`** | **`33`** | Owner Domain Adoption + Bounded Delegation | Conditional `33 -> 57 / 948` supporting cells (`16 -> 17 / 79` distinct stars; adds `kinh_duong`). `BOUNDED_TIER1_RELEASE` risk class. |
| **Queue 2** | **`P0_IMMEDIATE`** | **`M3:menh:that_sat:19`** | **`0`** | **`1`** | Isolated Successor Promotion | Additional Mệnh interpretation unit on already-released cell `that_sat:menh` (Mệnh is already `14/14` stars). Conditional `237 -> 238` V3 units. |
| **Queue 3** | **`P1_NEAR_TERM`** | **`OD-DOM-CLUSTERS-94-01`** | **`94`** | **`97`** | Owner Domain Specification Adoption | Remaining 4 non-Tier-1 clusters (`8 + 46 + 26 + 14 = 94` cells; the other `24` of `118` `NEEDS_DOMAIN_DECISION` cells are in Queue 1). |
| **Queue 4** | **`P3_RESEARCH`** | **`OD-CT13-01..06`** | **`13`** | **`13`** | Owner Rulings + External Evidence | All `13` remaining unreleased non-Mệnh Major-Star cells (`141 -> 154 / 154` non-Mệnh; `155 -> 168 / 168` total Chính Tinh). |
| **Total** | — | — | **`131`** | **`144`** | — | **Zero double counting (`24 + 0 + 94 + 13 = 131` unique cells).** |

---

## 2. Queue 1 (P0): Tier-1 Pure-J2 Domain Adoption (`OD-SUP-TIER1-01`) & Bounded Delegation (`OD-DEL-TIER1-01`)

Three distinct governance boundaries apply and must not be conflated:
1. **Owner Domain Adoption (`OD-SUP-TIER1-01`):** Adopts `MDC-SUPBR/1` (`S1`), `MDC-SUPSET/1` (`S1–S3`), and `MDC-SUPGRP/1` (`S1`) via [`AUTHORITY_V2.scope-003.staged.json`](MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json) per the canonical reviewed-commit and SHA-256 pins in [`OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md`](../../../engineering/release-preparation/supporting-wave15-authority-readiness/OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md). Requires a two-PR adoption + `V3_DOMAIN_AUTHORITY_V2_BASE` base-move sequence and authorizes **`0` automatic V3 releases**.
2. **Bounded Autonomous Delegation (`OD-DEL-TIER1-01`):** Authorizes Anti 1 to execute the staged post-adoption workflow within [`OD-DEL-TIER1-01.delegation.proposed.json`](AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json) (LF SHA-256 `714ca04ffd89ec5a94a1ba03a750f06871b0e8b036f3a51ee178ed6fdfd781a5`; guide: [`OWNER_DELEGATION_PROPOSAL_TIER1.md`](AUTONOMOUS-DELEGATION/OWNER_DELEGATION_PROPOSAL_TIER1.md)) strictly for the **`24` pure-J2 cells (`33` atomic units: `20` single-regime + `13` split-regime)**.
3. **External Source/Rights Boundary:** `sourceAuthentication` and `rights` remain **`UNRESOLVED`**. Wikisource Batch K1 (`GATE-RIGHTS-WIKISOURCE-02`), plate-gated NAJ candidates (`GATE-PLATE-NAJ-03`), and `GATE-RIGHTS-IZTRO-01` remain strictly excluded.

- **Risk Class:** `BOUNDED_TIER1_RELEASE` (bounded governance risk). Conditional release progression (`33 -> 41 -> 55 -> 57` supporting cells; `16 -> 17 / 79` distinct supporting stars) still requires distinct independent verification, digest-bound `gemini-4-carbon-high` editorial review, and post-adoption guardrails.

### Copy-Paste Owner Approval Comment (Canonical `AUTHORITY_V2` + Delegation):
```markdown
OD-SUP-TIER1-01 APPROVED (Option B: adopt MDC-SUPBR/1 S1, MDC-SUPSET/1 S1-S3, MDC-SUPGRP/1 S1 via AUTHORITY_V2.scope-003.staged.json per pinned LF SHA-256 and reviewedCommit ancestry in OWNER_GITHUB_APPROVAL_INSTRUCTIONS.md; two-PR adoption + V3_DOMAIN_AUTHORITY_V2_BASE move; 0 automatic releases; sourceAuthentication/rights remain UNRESOLVED).
OD-DEL-TIER1-01 APPROVED (pin 714ca04ffd89ec5a94a1ba03a750f06871b0e8b036f3a51ee178ed6fdfd781a5; bounded to 24 pure-J2 cells / 33 atomic units; Wikisource Batch K1 & plate-gated NAJ excluded; every stage requires independent verifier & digest-bound gemini-4-carbon-high editorial review).
```

---

## 3. Queue 2 (P0): Additional Mệnh Interpretation Unit (`M3:menh:that_sat:19`)

- **Clarification (Unit vs Cell):** Mệnh is **already `14 / 14` distinct Major Stars RELEASED** (`that_sat:menh` is already covered by `M3:menh:that_sat:02`). Queue 2 promotes **`+1` additional interpretation unit** (`M3:menh:that_sat:19`, `v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ`) on `that_sat:menh` (`+0` new distinct cells; `203 -> 204` Major-Star units; `237 -> 238` total V3 units conditional on fresh Round-2 editorial review).
- **Specification:** [`wave16-that-sat-19-isolated-handoff.v1.json`](../../../engineering/release-preparation/chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json) & [`OWNER_AND_EDITORIAL_HANDOFF.md`](../../../engineering/release-preparation/chinhtinh-wave16-isolated-loader/OWNER_AND_EDITORIAL_HANDOFF.md).
- **Isolation Guarantee:** Uses `wave2ThatSat19IsolatedSuccessor.js` so `M3:menh:liem_trinh:09` (`contentDigest = 18991308...`) and all existing released V3 units remain unaffected.

### Copy-Paste Owner Approval Comment:
```markdown
M3:menh:that_sat:19 ISOLATED PROMOTION APPROVED (authorize opt-in wave2ThatSat19IsolatedSuccessor.js wiring preserving M3:menh:liem_trinh:09 digest 18991308...; release remains gated on fresh Round-2 gemini-4-carbon-high editorial approval and regression checks).
```

---

## 4. Queue 3 (P1): Remaining 4 Supporting-Star Domain Decision Clusters (`OD-DOM-CLUSTERS-94-01`)

- **Scope (`94` distinct non-Tier-1 cells):** Covers the **4 remaining** non-Tier-1 clusters from [`supporting-wave17-domain-clusters.v1.json`](../../../engineering/release-preparation/supporting-wave17-domain-clusters/supporting-wave17-domain-clusters.v1.json) (the other `24` of the `118` `NEEDS_DOMAIN_DECISION` cells are already in Queue 1):
  1. **`OD-P2-HAO-01` (`8` cells):** Đại Hao / Tiểu Hao pair vs single host semantics and Bác Sĩ ring binding.
  2. **`OD-COSTAR-PAIRING-01` (`46` cells):** Auxiliary and malefic co-star pairing formations across 6 auspicious and 4 malefic pairs.
  3. **`OD-SUPBR-EXT-01` (`26` cells):** Hỏa Tinh and Linh Tinh brightness tables across 12 earth branches and degradation rules.
  4. **`OD-SPEC-AUX-VAR-01` (`14` cells):** Classical edition variants, female chart multi-palace scopes, and disciplinary conjunctions.
- **Specification:** [`README.md`](../../../engineering/release-preparation/supporting-wave17-domain-clusters/README.md). Grants **`0` automatic releases**.

### Copy-Paste Owner Approval Comment:
```markdown
OD-DOM-CLUSTERS-94-01 APPROVED (authorize specification & predicate compilation for the 4 non-Tier-1 clusters totaling 94 cells: OD-P2-HAO-01 [8], OD-COSTAR-PAIRING-01 [46], OD-SUPBR-EXT-01 [26], OD-SPEC-AUX-VAR-01 [14]; 0 automatic releases).
```

---

## 5. Queue 4 (P3): Final 13 Non-Mệnh Chính Tinh Cells (`OD-CT13-01..06`)

- **Scope (`13` distinct non-Mệnh cells):** Covers all **13** remaining unreleased Major-Star cells (`141 -> 154 / 154` non-Mệnh; `155 -> 168 / 168` total Chính Tinh cells: `8` `NON_ABSENT_J2_WITHHELD_SUCCESSOR` + `5` `ABSENT_OWN_ENTRY_IN_J2_AND_W1_J4`).
- **Specification:** [`OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md`](CHINHTINH-FINAL-13/OWNER_CHINHTINH_FINAL_13_DECISION_PACKAGE.md) & [`chinh-tinh-final-13-evidence.v1.json`](CHINHTINH-FINAL-13/chinh-tinh-final-13-evidence.v1.json).
- **Status:** Requires explicit Owner sub-rulings and human `HW-*` plate verification where noted.
