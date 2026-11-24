# Owner Decision Package — Tier-1 Supporting Scope (`33 -> 61/63`), `S4` Deadlock & Path to `150/948`

> **Governance Notice:** This document is a decision-facilitation brief for Owner (`hptbee`) review against main baseline commit **`bce34b376faf34093d58dc94b6ac13a20f3600ce`** (updated from prior `13a2bfbf...` / `8f0b8f85...` anchors; all pinned contract, spec, and brightness-profile digests remain identical). It adopts zero contracts, clears zero edition rights, approves zero editorial prose, and authorizes zero runtime serving by itself.

---

## 1. Option 1 (Immediate Tier-1 Clean Unlock: `33 -> 61/948`, `+28` Clean Cells)

Adopting **`AUTHORITY_V2.scope-003`** unlocks all three remaining pure-J2/J1 Tier-1 contracts (`MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1`) using the forward-only 6-key staged scope template added in PR `#889`, leaving the active `MDC-SUPCTX/1` (`S1–S3`) adoption (`048371b3`) untouched and omitting deadlocked `S4: SUP-XIANGSHENG`:

- **Staged Scope-003 Template:** [`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json)
  - LF SHA-256: `ac518d973767f01ee317d10917010ecbdcc72ea32e78d7ccb92f80ee1d34bdfb`
  - Required Companion Record Templates:
    - [`SUPBR.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json) (`62b5358e603d099bdc51341598e4b8cfb2d2cf62a94ace38fca8eb662cc1a8cd`)
    - [`SUPSET.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json) (`56e6a0078d5f94f12409cb9db0ff75e1fd9306f1d89d1458cdac806d505bdebf`)
    - [`SUPGRP.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json) (`0af7b70a30d7b50ca8f0abe2c4ee86291ee78b83c25c17e6092e7c5024b8aeee`)

### Copy-Pasteable Draft Owner Comment (`OD-SUP-TIER1-01` — Combined `SUPBR + SUPSET + SUPGRP`, `DRAFT — NOT YET AUTHORIZED BY OWNER`)

```text
DRAFT — NOT YET AUTHORIZED BY OWNER

OD-SUP-TIER1-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited strictly to contracts MDC-SUPBR/1, MDC-SUPSET/1, and MDC-SUPGRP/1 (generic reusable scope extensions remain PROPOSED and are not adopted as settled policy), I authorize the scope extension docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json adding MDC-SUPBR/1 (decision SUP-BR), MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA), and MDC-SUPGRP/1 (decision SUP-GRP) on main baseline commit bce34b376faf34093d58dc94b6ac13a20f3600ce (leaving active AUTHORITY_V2.scope-002.json sha256 b30a45d8aa21f92d4575b2107a815b4e66395e8ceb57e5bbd05a1432b6c66295 for MDC-SUPCTX/1 S1–S3 intact and keeping S4: SUP-XIANGSHENG deferred), and I ADOPT:

1. SUP-BR-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md lfSha256 0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0; spec docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json lfSha256 c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4; bound profile backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json file lfSha256 d616583e093f71d1f4ed268725ecd3c4e87811e75763e6e5f05c0c88bb4f0afb, contentSha256 a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff; reviewedCommit e0eb34cb597f4ebbaefdf042d1522f90fb807e3e): Statement S1 (TOAN_THU_J2 only for van_khuc, kinh_duong, da_la; 閑宮, impossible Lộc Tồn-ring branches, all 26/28 non-J2 brightness cells, NAJ W1 HW-02, and starStatus.json overwrite remain excluded).

2. SUP-SET-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md lfSha256 b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3; spec docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json lfSha256 cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statements S1, S2, S3 (mandatory EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH across core and wider arms; GUI, D-3 without supporting D-3 adoption, KONG_JIE_IN_SISHA, and 兇殺/惡殺/諸殺/耗殺 remain excluded).

3. SUP-GRP-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md lfSha256 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d; spec docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json lfSha256 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86; reviewedCommit bc96447fabbbab7297505d3940e84c3a4d9cad56): Statement S1 (CO_HOST_ONLY; explicitly carving out OD-SUP-PAIR-01 §3 bullet 1 solely for reachable same-palace CO_HOST_ONLY P2 units while strictly preserving OD-SUP-KV-01 Point 2 barring Thiên Khôi–Thiên Việt 12 palace cells, OD-SUP-PAIR-01 §3 bullet 2 on unverified witness variants, DZ1485, COSTAR_RELATION_SCOPE, LIMITED_TEMPORAL, LIMITED_COMPOUND, and ODD_TOKEN).

Two-PR & non-grant boundary: Adoption PR 1 pins AUTHORITY_V2.scope-003.json and {SUPBR,SUPSET,SUPGRP}.adoption.v2.json without advancing V3_DOMAIN_AUTHORITY_V2_BASE; runtime activation requires a separate post-merge base-move PR. This decision authenticates no historical source (sourceAuthentication stays "UNRESOLVED"), clears no copyright or edition rights (rights stays "UNRESOLVED", and WS-CONTRIB Batch K1 remains gated on GATE-RIGHTS-WIKISOURCE-02 prior to V3 registration), and approves or releases zero V3 interpretation units without governed WITHHELD registration, digest-bound Gemini editorial review (b3-release-policy/3), and regression validation.
```

> **If adopting only a single standalone contract instead of `scope-003`:**
> - **Standalone `MDC-SUPBR/1` (`+8` cells, `33 -> 41`):** [`AUTHORITY_V2.scope-supbr.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/AUTHORITY_V2.scope-supbr.staged.json) (`386034d6...`) — uses Wave 10 package [`tier1-supbr-batch-c.v1.json`](./tier1-supbr-batch-c.v1.json).
> - **Standalone `MDC-SUPSET/1` (`+10` cells `33 -> 43` without `SUPBR`, or `+14` with `SUPBR`):** [`AUTHORITY_V2.scope-supset-extension.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/AUTHORITY_V2.scope-supset-extension.staged.json) (`846ab0526e3c473852363cf399d004d5dbcc6926951e829277871d11ff92137f`) — uses [`tier1-supset-batch-de.v1.json`](./tier1-supset-batch-de.v1.json).
> - **Standalone `MDC-SUPGRP/1` (`+6` cells, `33 -> 39` or `55 -> 61`):** [`AUTHORITY_V2.scope-supgrp-extension.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/AUTHORITY_V2.scope-supgrp-extension.staged.json) (`abceea855ef7eb275bf894b0d622aa9d5ce3b07d9931f5d4c5eb2603551ba244`) — uses [`tier1-supgrp-batch-k.v1.json`](./tier1-supgrp-batch-k.v1.json).

---

## 2. Standalone Human Verification Checklist for W1 Plates (`61 -> 63/948`, `+2` Cells)

Two Tier-1 cells separated from the clean Wave 10 packages require **human/Owner paleographic plate verification** alongside `MDC-SUPSET/1` (and `MDC-SUPBR/1` + W1 scope for Văn Khúc):

1. **`HW-06` (`W1-J4-PHUTHE-THIENMA` — `P2:thien_ma:phu_the:1` & `:2`):**
   - Plate: `stream-b/naj_w1/v2_f0006.jpg` (SHA-256 prefix `470fa0ebc8bfa336`, documented in [`NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md`](../../../planning/adoption/pending/W1-J4-CORRECTIONS/NAJ_W1_CLASSICAL_CORRECTIONS_DISPOSITION.md)).
   - Verification required: Confirm standalone entry separating `天馬坐妻宮必主得妻才...` from `J2:598` fusion with `天魁`/`天鉞`, and authorize non-J2 locator gating (`NON_J2_LOCATOR_GATED`).
2. **`HW-02` (`W1-J4-PHUCDUC-VANKHUC` — `P2:van_khuc:phuc_duc:1`):**
   - Plate: `stream-b/naj_w1/v2_f0025.jpg` (SHA-256 prefix `63a473e8936c6ead`, crop `da48e04738aa590a`).
   - Verification required: Confirm standalone entry `文曲廟旺享福一世安逸加吉星福壽雙全見羊陀火鈴空劫心身也不寧靜`, plus explicit W1 restoration scope & brightness table cross-check rulings (`W1_V2_F0025_PRIMARY_RESTORATION`, `W1_BRIGHTNESS_TABLE_CROSS_CHECK`, `SUPCTX_W1_RESTORATION_SCOPE` enforced by `--release-qa`).

---

## 3. Architectural Resolution Options for `S4: SUP-XIANGSHENG` Deadlock

- **Root Cause (`authorityV2.js:90-107, 197-223`):** `AUTHORITY_V2.scope-002.json` already declared `contractId: "MDC-SUPCTX/1"` with `["SUP-EX1", "SUP-ZONE", "SUP-SOLO"]` (leaving `SUP-XIANGSHENG` unadopted per `OD-SUPCTX-W7-01`). `parseV2ScopeExtension()` rejects any subsequent extension declaring an already-seen `contractId`, and each `contractId` maps to a single immutable `SUPCTX.adoption.v2.json` file.
- **Decision Options to Unblock `S4` (needed by Stage 5 Extended Wave — formalized in [`MDC-SUPCTX-S4/DECISION_MEMO.md`](../../../planning/adoption/pending/MDC-SUPCTX-S4/DECISION_MEMO.md) & [`supctx-s4-deadlock-resolution.spec.v1.json`](../../../planning/adoption/pending/MDC-SUPCTX-S4/supctx-s4-deadlock-resolution.spec.v1.json)):**
  - **Option A (Recommended — Clean Append-Only):** Introduce a dedicated versioned contract ID **`MDC-SUPCTX-S4/1`** containing decision **`SUP-XIANGSHENG`** pointing to [`SUPPORTING_DECISION_CONTRACT_SUPCTX.md`](../../../planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md) (`S4`), so it adopts through the standard immutable `AUTHORITY_V2` scope-extension + record flow without modifying `parseV2ScopeExtension()` or existing `SUPCTX.adoption.v2.json`.
  - **Option B (Loader Mechanism Amendment):** Owner explicitly authorizes an additive amendment to `authorityV2.js` and `authority-v2-adapter.mjs` permitting decision-key widening across scope extensions and versioned successor adoption records (`SUPCTX.r1.adoption.v2.json`) for partially adopted contracts.

---

## 4. Machine-Indexed Roadmap Summary Beyond `63 -> 150 -> 178/948`

Full machine-checked ledger: [`supporting-150-corrected-roadmap.v1.json`](./supporting-150-corrected-roadmap.v1.json).

1. **Stage 5 (`63 -> 127`, `+64` cells):** Wave 5/8 Extended Blockers Bundle ([`SUP-EXT-BLOCKERS`](../../../planning/adoption/pending/SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md), [`WAVE8-SUPPORTING-BLOCKERS`](../../../planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/README.md)): `OD-SUPBR-EXT-01` (26 non-J2 brightness cells), `OD-SUP-VERB-HAO-01` (18 clauses), `OD-SUP-THAN-01` (`Q1a`/`Q1b`), `OD-P3-COSTARS`, `OD-SUP-J3-COMPOUND-PALACE-01`, `MDC-D3/1`, and `S4: SUP-XIANGSHENG` (Section 3 above).
2. **Stage 6 (`127 -> 138`, `+11` Đẩu Quân cells):** Governed by `d7Ln1NonUnlockLock` ([`DAU-QUAN-NATAL-VS-ANNUAL-D7.memo.md`](../../../planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS/DAU-QUAN-NATAL-VS-ANNUAL-D7.memo.md)): `MDC-D7/1#D7-LN1` unlocks **0/11** cells by itself; also requires a dedicated `DAU-QUAN-NATAL-VS-ANNUAL` / `NGUYET_HAN` boundary contract, `OD-SUP-EXING-EX-01` / `XIONG-EX-01` / `NATAL-HOST-SENSITIVITY`, and preserving `P2:dau_quan:quan_loc:1` SA-09 Group 2 (`J2:764` temporal vs Tân Biên `T1-3.51` metadata under `OD-SRC-TB-01`).
3. **Stage 7 (`138 -> 150`, `+12` cells — Target Threshold):** Anti 3 Batch Q1 ([`batch-q1-khong-kiep-j2-cohost`](../supporting-150-expansion-anti3/batches/batch-q1-khong-kiep-j2-cohost/README.md)) requires `MDC-SUPGRP/1` plus a new decision contract/spec for `COSTAR_MAJOR_AND_TAIL_SCOPE` — formalized as `INERT` options (`Q1-C1` & `Q1-C2` pure vs compound split) in [`Q1-COSTAR-MAJOR-TAIL/DECISION_MEMO.md`](../../../planning/adoption/pending/Q1-COSTAR-MAJOR-TAIL/DECISION_MEMO.md) & [`COSTAR-MAJOR-AND-TAIL-SCOPE.spec.v1.json`](../../../planning/adoption/pending/Q1-COSTAR-MAJOR-TAIL/COSTAR-MAJOR-AND-TAIL-SCOPE.spec.v1.json).
4. **Stages 8–10 (`150 -> 178`, `+28` Reserve Cells):** Anti 3 Batches Q2 (`+10`), Q3 (`+10`), Q4 (`+8`) require dedicated rulings across `J3` compound palaces, `NAJ W1` Juan 5a / `Tong Yuan` / `Gu Sui Fu` variants, `Quan Phủ` ring identity, `WS1` `thien_ma:menh`, and fixed-seat `thien_su:tat_ach` / `thien_thuong:no_boc`.

---

## 5. Wave 11 Baseline Re-Verification & Readiness Cross-Check (No Duplicate Package)

- **Re-verified Baseline Anchor (post-PR `#900`):** `origin/main` `8f0b8f85d183c17109e9ef6ec32ac4e8b068209c` confirms **all staged SHA-256 digests pinned in Sections 1–4 remain unchanged**, `0` Owner approvals exist for `OD-SUP-TIER1-01` / `AUTHORITY_V2.scope-003.staged.json`, and `AUTHORITY_V2` (`048371b397227c5c585fb26be3c106e1a71eddd7`) keeps `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1`, and `S4: SUP-XIANGSHENG` strictly `INERT`. Note: When adopting against post-PR `#900` `main`, update only the anchor SHA string in the Owner action comment (`8f0b8f85d183c17109e9ef6ec32ac4e8b068209c` supersedes `13a2bfbf...`; all artifact/contract/spec/profile SHA-256 digests stay identical).
- **Wave 11 Readiness & Promotion Prerequisites Beyond Domain Adoption:** Superseded by Wave 12 remediation (`PR #905`, resolving all `18/28` pre-editorial flags -> `28/28` `PASS_PRECHECK` in [`tier1-28-editorial-remediated.v1.json`](../supporting-wave12-tier1-remediation/tier1-28-editorial-remediated.v1.json) and auditing the `12` Batch DE `requiredDecisions` units + Kleene proof in [`wave12-pipeline-remediation-audit.v1.json`](../supporting-wave12-tier1-remediation/wave12-pipeline-remediation-audit.v1.json)) and Wave 12 source/rights triage (`PR #907`, [`SOURCE_PROVENANCE_AND_RIGHTS_TRIAGE.md`](../supporting-wave12-source-expansion/SOURCE_PROVENANCE_AND_RIGHTS_TRIAGE.md)). See [Wave 11 Readiness Audit & Stage 4 Prep](../supporting-wave11-readiness/README.md) for [`tier1d-plate-gated-hw02-hw06.v1.json`](../supporting-wave11-readiness/tier1d-plate-gated-hw02-hw06.v1.json).

---

## 6. Wave 13 Carbon-Led Comprehensive Decision Review & Tier-1 Readiness (`OD-SUP-TIER1-01`)

Verified deterministically against `origin/main` **`bce34b376faf34093d58dc94b6ac13a20f3600ce`** (`PRs #901–#908`, `V3_DOMAIN_AUTHORITY_V2_BASE` unchanged at `048371b397227c5c585fb26be3c106e1a71eddd7`, `33/948` Phụ Tinh cells / `237/248` total V3 `RELEASED`; machine-checked artifact: [`od-sup-tier1-01-carbon-review.v1.json`](./od-sup-tier1-01-carbon-review.v1.json), verified via [`build-carbon-decision-review.mjs`](./build-carbon-decision-review.mjs)).

### 6.1 Consolidated Carbon High Decision Summary (`AWAITING_OWNER_DECISION`)

| Contract (`Spec`) | Decision Key(s) & Statements | Carbon High Recommendation | Confidence | Risk Rating | Blocking Evidence / Scope Condition |
| --- | --- | --- | :---: | :---: | --- |
| **`MDC-SUPBR/1`** (`SUP-BR-DFR/1`) | `MDC-SUPBR/1#SUP-BR` (`S1`) | **`ADOPT_AS_PROPOSED`** | **HIGH** | **`LOW–MEDIUM`** | None for adoption (`supbr-j2-wave3.v1.json` pinned `contentSha256: a9926378...`; `0/28` non-J2 cells or `RT` touched; requires Owner `OD-SUP-TIER1-01`). |
| **`MDC-SUPSET/1`** (`SUP-SET-DFR/1`) | `MDC-SUPSET/1#SUP-JI`, `#SUP-SISHA`, `#SUP-SHA` (`S1–S3`) | **`ADOPT_AS_PROPOSED`** | **HIGH** | **`LOW`** | None for adoption (`S1–S3` must adopt together so `parseV2ScopeExtension` never strands `SUP-SISHA`/`SUP-SHA`; keep frozen `L6` header untouched for `b00a1cc0...`). |
| **`MDC-SUPGRP/1`** (`SUP-GRP-DFR/1`) | `MDC-SUPGRP/1#SUP-GRP` (`S1: CO_HOST_ONLY`) | **`ADOPT_AS_PROPOSED`** | **HIGH** | **`LOW`** *(contract)* / **`MEDIUM`** *(Batch K1 registration)* | Adoption ready (`OD-SUP-PAIR-01` §3 bullet 1 carve-out for reachable `CO_HOST_ONLY` cells; `OD-SUP-KV-01` Point 2 intact). Post-adoption V3 registration requires `v3Inputs.js:90` `namedStars()` extension and Owner ruling on `GATE-RIGHTS-WIKISOURCE-02` for `Batch K1` (`4` Khốc–Hư cells). |

### 6.2 Key Classical, Semantic, Rights & Engineering Findings

1. **Contract & Classical Verification (`28/28` Tier-1 Candidates `VERIFIED`):**
   - **`MDC-SUPBR/1`:** Exact `derived-juan2.txt` (`TOAN_THU_J2`) mapping for `van_khuc` (12/12 branches; unstated `得地`/`和平` return `NO_MATCH`), `kinh_duong` (8 reachable; Four Sheng `寅申巳亥` `[3,6,9,12]` structurally impossible from 10-stem `Lộc Tồn` ring), and `da_la` (8 reachable; Four Zheng `子午卯酉` `[1,4,7,10]` structurally impossible). Unmapped `閑宮` (`J2:459`), `W1_NAJ` `HW-02`, all `26/28` non-J2 brightness cells, and conflicting `starStatus.json` (`RT`: 5 `Văn Khúc` polarity flips) remain strictly isolated (`UNRESOLVED`).
   - **`MDC-SUPSET/1`:** `SUP-JI` (`JI-B'` 7 stars per `J2:85`), `SUP-SISHA` (`四殺` in host palace), and `SUP-SHA` (narrowed bare `殺/煞`, with runtime `REG-S9-08` restricting verbs to `gia/kien/hoi` so `有/逢` stay gated under `OD-SUP-VERB-HAO-01`) enforce `{host} ∪ cohosts` self-exclusion across **all 4** core and wider-arm arrays (`supSet.js:147–222`) and close over active `MDC-SUPCTX/1#SUP-ZONE`. Wider arms (`JI_WIDER_ARM_UNRESOLVED`, `SHA_WIDER_ARM_UNRESOLVED`), `GUI`, `D-3`, `KONG_JIE_IN_SISHA`, and `兇殺/惡殺/諸殺/耗殺` stay fail-closed.
   - **`MDC-SUPGRP/1`:** Enforces same-palace co-occupancy (`branch delta = 0`, 2-star arity, duplicate/non-member guards, mandatory `relationNoticeVi` + `sourceDisclosureVi`). Preserves `Khốc–Hư` `[1,7]` vs VN *Nam Phái* `Lục Bại` boundary (`[2,4,9] ∩ [1,7] = ∅`), notes `Hỏa–Linh` school placement divergence (`0` Tier-1 units), and preserves `DZ1485`, `OD-SUP-KV-01` Point 2, `COSTAR_RELATION_SCOPE`, `LIMITED_TEMPORAL`, `LIMITED_COMPOUND`, and `ODD_TOKEN`.
2. **Adversarial & Post-Adoption Guardrails (0 Pinned Artifacts Invalidated):**
   - **`reviewedCommit` Ancestry Trap:** Earliest valid `main` commits matching both `.md` contract and `.v1.draft.json` spec digests are **`e0eb34cb597f4ebbaefdf042d1522f90fb807e3e`** (`#682`) for `MDC-SUPBR/1` and **`bc96447fabbbab7297505d3940e84c3a4d9cad56`** (`#728`) for `MDC-SUPSET/1` & `MDC-SUPGRP/1` (PRs `#713/#727/#699` fail `REVIEWED_CONTENT_CHANGED`). Use canonical 6-key `AUTHORITY_V2.scope-003.staged.json` (`ac518d97...`), never legacy 9-key `scope-supset.staged.json` / `scope-supgrp.staged.json`.
   - **`v3Inputs.js:90, 155` `namedStars()` Extension (Required Before Batch K Registration):** `cohortRecords()` validates `cohostStarIds` against `namedStars([u.condition, u.exclusion])`, which inspects `n.starId` and `n.starIds` but not `n.stars` on `{ op: "supgrp_cohost", stars: [...] }`. Extend `namedStars()` alongside `V3_DECISION_FOR_BLOCKER` & `V3_V2_SCOPE_EXTENSIONS` when registering Tier-1 cohorts.
   - **Multi-Regime Bundling Choices & Offline Helper Notes:** At post-adoption V3 registration, choose split `wave14Regimes`/`regimeSplit` vs aligned prose for 4 bundled units (`P2:da_la:phuc_duc:1`, `P2:kinh_duong:thien_di:1`, `P2:van_khuc:no_boc:1`, `P2:da_la:tai_bach:1`). Harden unpinned offline `supportingPendingEval.js` (`:170` Kleene order, `:248` sourceless `{ source: 'J2' }` fallback, `:81` `cohostStarIds` default) before Stage 5.
3. **Source & Rights Separation (`0/28` Authenticated, `0/28` Rights-Cleared):**
   - **24 `IZ-TRANSCRIPTION` cells (`derived-juan2.txt`):** `GATE-RIGHTS-IZTRO-01` (root MIT `LICENSE` vs `© 2025 iztro.com All rights reserved` page footer) remains open on the Owner/Legal queue; follows existing ~222 `J2` V3 units (`rights: "UNRESOLVED"`, `PROVENANCE_NOTE_VI`) once `scope-003` activates -> **`33 -> 57 / 948`** (`24` pure-`J2` cells) ready for `WITHHELD` registration + 1-per-digest `carbon-high-editorial` review (`b3-release-policy/3`).
   - **4 `WS-CONTRIB` cells (`Batch K1` Khốc–Hư, `qing-ku-xu.txt` `oldid=7913704`):** `GATE-RIGHTS-WIKISOURCE-02` does not block adopting `MDC-SUPGRP/1`, **but gates V3 registration (`57 -> 61 / 948`)** until Owner rules on CC BY-SA 3.0/4.0 + GFDL attribution/share-alike vs `sources.json:21` (`"Không chép nguyên văn."`) and a new `J1` verifier in `v3Inputs.js`.
4. **Tier-1 Conditional Trajectory (`0` Automatic V3 Releases):**
   - Live `048371b3`: `33/948` (`0/28` units `MATCH`, `125/125` controls `UNRESOLVED`).
   - `+ MDC-SUPBR/1`: `33 -> 41/948` (`+8` Batch C); `+ MDC-SUPSET/1` with `SUPBR`: `41 -> 55/948` (`+14` Batch DE; or `33 -> 43/948` standalone); `+ MDC-SUPGRP/1`: `55 -> 57/948` pure-`J2` (`+2` Batch K2) and `57 -> 61/948` (`+4` Batch K1 after `GATE-RIGHTS-WIKISOURCE-02`). All `28` candidates remain `WITHHELD` until governed registration, independent `carbon-high-editorial` review, `buildV3Release.mjs`, and post-merge base acceptance.
