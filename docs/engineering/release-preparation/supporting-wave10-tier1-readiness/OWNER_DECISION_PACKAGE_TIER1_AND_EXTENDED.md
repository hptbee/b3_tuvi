# Owner Decision Package — Tier-1 Supporting Scope (`33 -> 61/63`), `S4` Deadlock & Path to `150/948`

> **Governance Notice:** This document is a decision-facilitation brief for Owner (`hptbee`) review against main baseline commit **`13a2bfbfcf07a13af586032cbba0822914158df4`**. It adopts zero contracts, clears zero edition rights, approves zero editorial prose, and authorizes zero runtime serving by itself.

---

## 1. Option 1 (Immediate Tier-1 Clean Unlock: `33 -> 61/948`, `+28` Clean Cells)

Adopting **`AUTHORITY_V2.scope-003`** unlocks all three remaining pure-J2/J1 Tier-1 contracts (`MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1`) using the forward-only 6-key staged scope template added in PR `#889`, leaving the active `MDC-SUPCTX/1` (`S1–S3`) adoption (`048371b3`) untouched and omitting deadlocked `S4: SUP-XIANGSHENG`:

- **Staged Scope-003 Template:** [`AUTHORITY_V2.scope-003.staged.json`](../../../planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json)
  - LF SHA-256: `ac518d973767f01ee317d10917010ecbdcc72ea32e78d7ccb92f80ee1d34bdfb`
  - Required Companion Record Templates:
    - [`SUPBR.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json) (`62b5358e603d099bdc51341598e4b8cfb2d2cf62a94ace38fca8eb662cc1a8cd`)
    - [`SUPSET.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json) (`56e6a0078d5f94f12409cb9db0ff75e1fd9306f1d89d1458cdac806d505bdebf`)
    - [`SUPGRP.adoption.v2.staged.json`](../../../planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json) (`0af7b70a30d7b50ca8f0abe2c4ee86291ee78b83c25c17e6092e7c5024b8aeee`)

### Copy-Pasteable Owner Comment (`OD-SUP-TIER1-01` — Combined `SUPBR + SUPSET + SUPGRP`)

```text
OD-SUP-TIER1-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited to contracts MDC-SUPBR/1, MDC-SUPSET/1, and MDC-SUPGRP/1 and not a reusable policy, I authorize the scope extension AUTHORITY_V2.scope-003 adding MDC-SUPBR/1 (decision SUP-BR), MDC-SUPSET/1 (decisions SUP-JI, SUP-SISHA, SUP-SHA), and MDC-SUPGRP/1 (decision SUP-GRP) at commit 13a2bfbfcf07a13af586032cbba0822914158df4 (leaving already-active MDC-SUPCTX/1 S1–S3 intact and omitting S4: SUP-XIANGSHENG), and I ADOPT:
1. SUP-BR-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md sha256 0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0; spec docs/planning/adoption/pending/MDC-SUPBR/supporting-brightness-decisions.v1.draft.json sha256 c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4; profile backend/src/data/brightness-profiles/supporting/supbr-j2-wave3.v1.json file lfSha256 d616583e093f71d1f4ed268725ecd3c4e87811e75763e6e5f05c0c88bb4f0afb): S1.
2. SUP-SET-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md sha256 b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3; spec docs/planning/adoption/pending/MDC-SUPSET/supporting-set-decisions.v1.draft.json sha256 cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464): S1, S2, S3 (mandatory EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH).
3. SUP-GRP-DFR/1 (contract docs/planning/adoption/pending/MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md sha256 1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d; spec docs/planning/adoption/pending/MDC-SUPGRP/supporting-group-decisions.v1.draft.json sha256 1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86): S1 (CO_HOST_ONLY; DZ1485 and OD-SUP-KV-01 Point 2 remain hard-excluded).
This adoption authenticates no source, clears no rights, and publishes no interpretation without governed registration, independent Gemini editorial review, and runtime acceptance.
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
- **Wave 11 Readiness & Promotion Prerequisites Beyond Domain Adoption:** See [Wave 11 Readiness Audit & Stage 4 Prep](../supporting-wave11-readiness/README.md), [`tier1-28-editorial-and-source-readiness-audit.v1.json`](../supporting-wave11-readiness/tier1-28-editorial-and-source-readiness-audit.v1.json), and [`tier1d-plate-gated-hw02-hw06.v1.json`](../supporting-wave11-readiness/tier1d-plate-gated-hw02-hw06.v1.json). Post-adoption promotion still requires resolving source authenticity/rights (`24` `IZ-TRANSCRIPTION`, `4` `WS-CONTRIB`), aligning unused `requiredDecisions` across `12` Batch DE units (including `P2:da_la:phuc_duc:1` & `P2:kinh_duong:thien_di:1` retaining `MDC-SUPSET/1#SUP-JI`), addressing pre-editorial QA items (`18` flagged candidates), and obtaining independent Gemini `carbon-high-editorial` approvals (plus human `HW-02`/`HW-06` plate verification and W1 brightness profile binding before Stage 4 `61 -> 63`).
