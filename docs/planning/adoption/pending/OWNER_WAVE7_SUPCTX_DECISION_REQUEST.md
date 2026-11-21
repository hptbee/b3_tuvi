# Wave 7 Owner Decision Request — Supporting-Star Activation (`MDC-SUPCTX/1` First)

> **Status: `AWAITING_OWNER_DECISION / INERT`** — Refreshed against `main` (`9d5e3f3e`, post-Wave 7.5 `#843`/`#850`/`#851` & Wave 8 supporting handoff `#836`–`#838`; live `v3-release.v1.json` LF SHA-256 `091ef67c8b6b2106c48bce7359dac7bfa07d0682cf45db236e02b983c07c989c`, `218/229 RELEASED` — `203/213` Chính Tinh across `155/168` cells + `15/16` Phụ Tinh across `14/948` cells).
> **Governance Invariant:** This request **adopts nothing, activates no contract, writes no authority pin, authenticates no source, clears no third-party rights, and releases no public reading.** Every contract below stays `AI_DECISION_PENDING_OWNER_ADOPTION` (`INERT`) in [`contracts.js`](../../../../backend/src/knowledge/semantics/domainContracts/contracts.js) until the Owner (`hptbee`) posts an explicit GitHub issue/PR comment and Anti 1 merges the reviewed pin PR (`AUTHORITY_V2.scope-*.json`, `docs/planning/adoption/v2/*.adoption.v2.json`, `adoptionPins.v2.json`, and `V3_DOMAIN_AUTHORITY_V2_BASE`).
>
> **Companion References:** [Wave 8 Decision & Triage Package](./WAVE8_DECISION_AND_TRIAGE_PACKAGE.md) | [Wave 8 Supporting Handoff](../../../engineering/release-preparation/supporting-wave8-handoff/README.md) | [Wave 5 Full 7-Contract Package](./OWNER_WAVE5_DECISION_PACKAGE.md) | [Owner Decision Master Index](./OWNER_DECISION_MASTER_INDEX.md) | [Wave 7 Phase A Release Queue](../../../engineering/release-preparation/supporting-wave7-release-queue/README.md) | [MDC-SUP-ALL Simulation](./MDC-SUP-ALL/README.md)

---

## 1. Executive Decision Summary — Why Supporting Stars Are Blocked Today

- **Live Supporting Coverage (Verified on `9d5e3f3e`):** **`14/948` cells (`1.48%`)** (`15` `RELEASED` units, `1` `REGISTERED_WITHHELD` `P2:loc_ton:dien_trach:1`).
- **Prepared Inert Pool:** `105` cohorts across `100` distinct cells in Batches A–N (`0` preflight validation errors; `52` clean, `53` partial/ext-gated) + `2` Batch O `Q1b` INERT specs (`thien_hinh:menh`, `thien_dieu:menh`) + `23` Wave 8 30-star units (`P1`–`P4`), deduplicated in the [Wave 8 Supporting Handoff](../../../engineering/release-preparation/supporting-wave8-handoff/README.md) to **`130` `INERT` units across `125` cells (`461` `ENGINE_CAST` witnesses)**.
- **Active Supporting Authority Today:** `0/9` supporting decision keys (`docs/planning/adoption/v2/` holds only the `6` existing active files; `promotionAuthorized: false`; `activationAuthorized: false`).
- **Fastest, Narrowest Defensible Unblock:** **Option A — adopt `MDC-SUPCTX/1` (`["S1", "S2", "S3"]`, deferring `S4`)**. Only after explicit Owner adoption, `AUTHORITY_V2` pin merge, `WITHHELD` cohort registration (selecting at most ONE of `P2:loc_ton:dien_trach:2/:3`), and independent Gemini editorial review under `b3-release-policy/3` can that decision project **`19` conflict-free net-new cells** (conditional post-review projection: `14 -> 33 / 948`, **not** achieved coverage).

---

## 2. P0 Priority 1 — `MDC-SUPCTX/1` (`SUP-CTX-DFR/1`)

### 2.1 Canonical Keys & Disk-Verified LF SHA-256 Digests

- **Contract ID / Spec ID:** `MDC-SUPCTX/1` / `SUP-CTX-DFR/1`
- **Decision Keys:**
  - `S1` -> `MDC-SUPCTX/1#SUP-EX1` (own-entry contrary tail exclusion on favourable/neutral base in `J2:553–847`; **requires `SUP-ZONE`**)
  - `S2` -> `MDC-SUPCTX/1#SUP-ZONE` (bare `加`/`見` = host presence; unnamed `會` = 3-way `DSP-64`; `見` governs `湊`, bare `湊` UNRESOLVED; opposite-palace adverse star UNRESOLVED; `三方` disclosed)
  - `S3` -> `MDC-SUPCTX/1#SUP-SOLO` (`獨守`/`單居` 3-way across 14 main + 13 named minor stars; `NO_OTHER_STAR` disclosed non-computable; `J2:807` open punctuation excluded)
  - `S4` -> `MDC-SUPCTX/1#SUP-XIANGSHENG` (`相生` at `寅` only for single-element stars where SZ-A & SZ-B agree; **0 Wave 3/6 product unlock**)

| Artifact | Path | LF SHA-256 |
| --- | --- | --- |
| Contract Text (`c.docPath`) | [`MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md`](./MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md) | `bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c` |
| Decision Spec (`SUP-CTX-DFR/1`) | `docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json` | `7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4` |
| Staged Owner Adoption Template | `docs/planning/adoption/pending/MDC-SUPCTX/SUPCTX.adoption.v2.staged.json` | `83113b4a4dc42418a2922097c05d06b04e771cef35bf3ad66f08ea399adde1b8` |
| Staged Standalone Scope Extension | `docs/planning/adoption/pending/MDC-SUPCTX/AUTHORITY_V2.scope-supctx.staged.json` | `923e91eabd0d499dbd00e53a4c1f235e2d38951336cfa50ab73d4c14e40d0051` |
| Bound Source Corpus (`J2:553–847`) | `docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt` | `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7` |

### 2.2 Evidence, Contradictions, Rights & Dependency Closure

- **Source Evidence & Review:** Bound to single-star supporting entries in `derived-juan2.txt` `J2:553–847` (`b824c61e...`). Revision 2 incorporates all required wording changes from the independent `claude-fable-5-2` adversarial review (`ACCEPT-WITH-CHANGES`).
- **Contradictions & Unresolved Boundaries:**
  - Tail verbs `有`, `逢`, `同`, and bare `湊` remain `UNRESOLVED` (E1 Reading B, E2 Reading A).
  - Softening or aggravating tails against an adverse base are never excluded under `S1`.
  - `NO_OTHER_STAR` remains non-computable and disclosed (`ALTERNATIVE_NOT_COMPUTABLE:SOLO-DEF/NO_OTHER_STAR`); `J2:807` open punctuation stays `UNRESOLVED`.
  - `S4` (`SUP-XIANGSHENG`) has zero product unlock in Wave 3/6 and leaves `水` stars, non-`寅` branches, and two-element stars `UNRESOLVED`; the adversarial reviewer explicitly accepted deferring `S4`.
- **Source Authentication & Rights:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`. Under `b3-release-policy/3` and `OD-INTERP-01`, `J2` cohorts (`98/105`, including all `20` clean `SUPCTX` cohorts) are policy-eligible for canonical registration and independent editorial review with mandatory `PROVENANCE_NOTE_VI` disclosure; adoption authenticates no source and clears no rights.
- **Dependency Closure & Unlock Impact:**
  - Internal dependency: `SUP-EX1` (`S1`) requires `SUP-ZONE` (`S2`).
  - Downstream prerequisite: `MDC-SUPCTX/1` (`#SUP-ZONE`) is required by `MDC-SUPSET/1` (`#SUP-JI`, `#SUP-SISHA`, `#SUP-SHA`) and dual-gated `SUPBR`/`SUPGRP` cohorts.
  - **Standalone Unlock (`mask 1`):** `30` gate-unlocked cohorts across `29` cells = **`20` clean J2 cohorts across `19` net-new cells** (`Wave 7.1`: Batches A + B + `loc_ton:dien_trach:2/:3`, moving `14 -> 33 / 948` after editorial review; note `:2` and `:3` are mutually exclusive alternatives superseding withheld `P2:loc_ton:dien_trach:1`, so Anti 1 registers at most ONE), plus `1` `or`-branch partial match and `9` ext-blocked fail-closed cohorts.

### 2.3 Actionable Options for `MDC-SUPCTX/1` (and Supporting Bundle)

| Option | Scope | Immediate Clean Policy-Eligible Unlock | Projected Supporting Cells (Post-Review) | Recommendation & Rationale |
| --- | --- | --- | --- | --- |
| **Option A (Recommended)** | `MDC-SUPCTX/1` **`["S1", "S2", "S3"]`** (defer `S4`) | `20` clean J2 cohorts / `19` net-new cells (`Batch A + B + one loc_ton:dien_trach:2/:3`) | **`14 -> 33 / 948`** | **Narrowest defensible option.** Defers zero-impact `S4` while unblocking the entire Wave 7.1 fast lane and root `#SUP-ZONE` prerequisite. |
| **Option B** | Full `MDC-SUPCTX/1` **`["S1", "S2", "S3", "S4"]`** | Same `20` clean J2 cohorts / `19` net-new cells | **`14 -> 33 / 948`** | Equivalent Wave 7.1 unlock; pre-adopts narrow `寅` `相生` rule (`S4`). |
| **Option C** | Staged 4-Contract Bundle (`MDC-SUPCTX/1` + `MDC-SUPBR/1` + `MDC-SUPSET/1` + `MDC-SUPGRP/1`) | `49` clean policy-eligible J1/J2 cohorts / `47` net-new cells (+ `3` non-J2 plate-gated cohorts / `+2` cells after plate gate) | **`14 -> 33 -> 41 -> 55 -> 61 / 948`** (`63/948` after non-J2 plate clearance) | Maximum unlock from the 4 contracts alone; still leaves `48` ext-blocked cohorts fail-closed and `5` `or`-branch cohorts partial until `SUP-EXT-BLOCKERS`. |
| **Option D** | Defer / Reject all pending contracts | `0` cohorts / `0` cells | **`14 / 948`** (unchanged) | Keeps all 7 contracts `INERT`; no new supporting contextual publications possible. |

### 2.4 Complete Verified Candidate Table (`20` `WAVE_7_1_SUPCTX_CLEAN_J2` Cohorts / `19` Net-New Cells)

Every row below was re-verified on `main` `9d5e3f3e` against [`derived-juan2.txt`](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`20/20` LF span SHA-256 matches, `20/20` `offlineWitnessConsistent: true`, `42` total `ENGINE_CAST` witness controls, `0` preflight validation errors).

| # | Candidate `unitId` | Cell | Batch | `J2` Locator & LF Span SHA-256 (`12` hex) | Required `MDC-SUPCTX/1` Keys | `candidateDigestSha256` (`12` hex) | Witnesses (`tot / pos / neg`) | Conflict / Overlap Status |
| --: | --- | --- | --- | --- | --- | --- | :---: | --- |
| 1 | `P2:da_la:quan_loc:1` | `da_la:quan_loc` | Batch A | `J2:761` (`0dfa7485c105`) | `#SUP-SOLO` | `99049bcbe126` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 2 | `P2:huu_bat:huynh_de:1` | `huu_bat:huynh_de` | Batch A | `J2:570` (`9638f25b7cfb`) | `#SUP-EX1`, `#SUP-ZONE` | `09910e74145c` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 3 | `P2:huu_bat:phu_mau:1` | `huu_bat:phu_mau` | Batch A | `J2:839` (`c886aacf2480`) | `#SUP-EX1`, `#SUP-SOLO`, `#SUP-ZONE` | `394ed878e681` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 4 | `P2:huu_bat:phuc_duc:1` | `huu_bat:phuc_duc` | Batch A | `J2:808` (`4498813a4e9f`) | `#SUP-EX1`, `#SUP-ZONE` | `ed3db0206f7b` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 5 | `P2:huu_bat:tat_ach:1` | `huu_bat:tat_ach` | Batch A | `J2:681` (`b9e83d69d898`) | `#SUP-EX1`, `#SUP-SOLO`, `#SUP-ZONE` | `4b3c9a1e5256` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 6 | `P2:huu_bat:thien_di:1` | `huu_bat:thien_di` | Batch A | `J2:705` (`d2c1acd0e4a3`) | `#SUP-EX1`, `#SUP-ZONE` | `3ade7f0b481a` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 7 | `P2:huu_bat:tu_tuc:1` | `huu_bat:tu_tuc` | Batch A | `J2:624` (`baff0d7fc0df`) | `#SUP-EX1`, `#SUP-ZONE` | `be8b4acb80ab` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 8 | `P2:loc_ton:phu_mau:1` | `loc_ton:phu_mau` | Batch A | `J2:840` (`ac896b012d5e`) | `#SUP-EX1`, `#SUP-ZONE` | `bec38e06a38a` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 9 | `P2:loc_ton:phuc_duc:1` | `loc_ton:phuc_duc` | Batch A | `J2:809` (`15a7f7e5d20b`) | `#SUP-EX1`, `#SUP-ZONE` | `8672601d1799` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 10 | `P2:loc_ton:thien_di:1` | `loc_ton:thien_di` | Batch B | `J2:706` (`96ad06ce0f7c`) | `#SUP-EX1`, `#SUP-ZONE` | `387184680ea6` | `4 / 1 / 2` | `NET_NEW_UNREGISTERED_CELL` |
| 11 | `P2:ta_phu:dien_trach:1` | `ta_phu:dien_trach` | Batch B | `J2:782` (`c6e769759dd4`) | `#SUP-EX1`, `#SUP-ZONE` | `1e8bd6985442` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 12 | `P2:ta_phu:huynh_de:1` | `ta_phu:huynh_de` | Batch B | `J2:569` (`17b9d03f9a19`) | `#SUP-EX1`, `#SUP-ZONE` | `9f6c5f35fdef` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 13 | `P2:ta_phu:phu_mau:1` | `ta_phu:phu_mau` | Batch B | `J2:838` (`1a7dc4f63c21`) | `#SUP-EX1`, `#SUP-SOLO`, `#SUP-ZONE` | `a94568d5e0d1` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 14 | `P2:ta_phu:tat_ach:1` | `ta_phu:tat_ach` | Batch B | `J2:680` (`209be4f6dda6`) | `#SUP-EX1`, `#SUP-SOLO`, `#SUP-ZONE` | `4cb002cd9523` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 15 | `P2:ta_phu:thien_di:1` | `ta_phu:thien_di` | Batch B | `J2:704` (`95baf45af5b2`) | `#SUP-EX1`, `#SUP-ZONE` | `1354f851af49` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 16 | `P2:van_khuc:thien_di:1` | `van_khuc:thien_di` | Batch B | `J2:703` (`e963b414ea83`) | `#SUP-EX1`, `#SUP-ZONE` | `3df3846c2bdb` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 17 | `P2:van_xuong:tat_ach:1` | `van_xuong:tat_ach` | Batch B | `J2:678` (`10d2e657213f`) | `#SUP-EX1`, `#SUP-SOLO`, `#SUP-ZONE` | `da9492436ebd` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 18 | `P2:van_xuong:thien_di:1` | `van_xuong:thien_di` | Batch B | `J2:702` (`a00f59f62b91`) | `#SUP-EX1`, `#SUP-ZONE` | `26c60a9f9a96` | `2 / 1 / 1` | `NET_NEW_UNREGISTERED_CELL` |
| 19 | `P2:loc_ton:dien_trach:2` (`favourable`) | `loc_ton:dien_trach` | Batch M | `J2:783` (`b56f54f79ca3`) | `#SUP-EX1`, `#SUP-ZONE` | `9759e0eab782` | `2 / 1 / 1` | **Mutual exclusion (`LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES`)**; supersedes `WITHHELD` `P2:loc_ton:dien_trach:1` |
| 20 | `P2:loc_ton:dien_trach:3` (`unfavourable`) | `loc_ton:dien_trach` | Batch M | `J2:783` (`b56f54f79ca3`) | `#SUP-EX1`, `#SUP-ZONE` | `8c4c102b30f5` | `2 / 1 / 1` | **Mutual exclusion (`LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES`)**; supersedes `WITHHELD` `P2:loc_ton:dien_trach:1` |

- **Verified Dry-Run Planner Outcomes ([`plan-wave7-supporting-activation.mjs`](../../../../scripts/release/plan-wave7-supporting-activation.mjs)):**
  - Without `--select-exclusive`: fails closed (`activationStatus: "BLOCKED_UNRESOLVED_MUTUAL_EXCLUSION"`, `planClean: false`).
  - Selecting `P2:loc_ton:dien_trach:2`: `planClean: true`, `selectedUnitCount: 19`, `excludedAlternativeCount: 1`, `netNewCellCount: 19`, `dtoPassedCount: 19/19`, `activeConflictCount: 0`, `blockerCount: 0`, `activationAuthorized: false` (`BLOCKED_AWAITING_OWNER_ADOPTION`), `planSha256: c07344594e091db860d02e300b00ac047e5369061174a5784474c78e4bb57440`.
  - Selecting `P2:loc_ton:dien_trach:3`: `planClean: true`, `selectedUnitCount: 19`, `excludedAlternativeCount: 1`, `netNewCellCount: 19`, `dtoPassedCount: 19/19`, `activeConflictCount: 0`, `blockerCount: 0`, `activationAuthorized: false` (`BLOCKED_AWAITING_OWNER_ADOPTION`), `planSha256: 4a86ae4a12fd8876020ec3982d64a07327da7987219dceb5fd269ed779646a7c`.
  - Note: Sibling `P2:loc_ton:dien_trach:4` (Batch F, `WAVE_7_3_SUPSET_CLEAN_J2`) is part of the same `LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES` group and remains outside `WAVE_7_1_SUPCTX_CLEAN_J2`.

### 2.5 Risks, Fail-Closed Safeguards & Rollback Implications

- **Zero Automatic Publication:** Adopting `MDC-SUPCTX/1` unlocks contract evaluation only; every selected candidate must be registered `WITHHELD` (`publication: "WITHHELD"`) and pass per-digest independent Gemini editorial review under `b3-release-policy/3` before entering `v3-release.v1.json` as `RELEASED`.
- **Append-Only Governance & Rollback Mechanism:** `AUTHORITY_V2.scope-002.json`, `adoptionPins.v2.json`, and `ai-release-ledger.json` are strictly append-only on `main` (history is never rewritten). To roll back domain authority after adoption, revert `V3_DOMAIN_AUTHORITY_V2_BASE` in `v3Runtime.js` to a pre-adoption commit (or merge a forward-only superseding/revocation decision record + pin PR), which immediately causes the runtime gateway to withhold any `servedUnder`-dependent reading fail-closed (`not_evaluable`). To withhold an already-released unit, use an `OD-PP-1` commissioned rejection or a governed `V3-QA` text revision.
- **Mutual-Exclusion & Overlap Guard:** Registering both `P2:loc_ton:dien_trach:2` and `:3` (or `:4` later) violates `LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES`; `P2:loc_ton:dien_trach:1` must remain `HOLD_DO_NOT_SUBMIT` (`v3-release.v1.json`).
- **Source & Rights Posture:** `sourceAuthentication` and `rights` remain `UNRESOLVED`; mandatory `PROVENANCE_NOTE_VI` stays visible on all served public readings.

---

## 3. Prioritized Follow-On Supporting Contracts (`MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1`)

| Priority | Contract / Spec | Decision Keys & Statements | Contract & Spec LF SHA-256 | Dependencies & Key Guardrails | Incremental Clean Policy-Eligible Unlock |
| :---: | --- | --- | --- | --- | --- |
| **2** | **[`MDC-SUPBR/1`](./MDC-SUPBR/SUPPORTING_DECISION_CONTRACT_SUPBR.md)** (`SUP-BR-DFR/1`) | `S1` -> `MDC-SUPBR/1#SUP-BR` | Doc: `0be2dd5c07ad7d6a955a9ec998ba9b352a1b6b9e3009b101a239da69516a07f0`<br>Spec: `c8d3fd820cf536276fa2f5bceaa10c8776d3ec28c403fef1b4cdc46ce0d9bff4`<br>Profile `supbr-j2-wave3` v1: file `d616583e093f71d1f4ed268725ecd3c4e87811e75763e6e5f05c0c88bb4f0afb`, `contentSha256` `a9926378d7366e2b2a33ed233d07dda8c382696768e9bb6286a13d0c2e7bc4ff` | Only `van_khuc` (12), `kinh_duong` (8), `da_la` (8) from J2. Excludes `FORBIDDEN_BRIGHTNESS_5` (`hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, `van_xuong`), `loc_ton:menh`, `閑宮`, and `starStatus.json`. | Standalone `4` clean cells; **`+8` cells with `SUPCTX` (`33 -> 41 / 948`, Batch C)**. |
| **3** | **[`MDC-SUPSET/1`](./MDC-SUPSET/SUPPORTING_DECISION_CONTRACT_SUPSET.md)** (`SUP-SET-DFR/1`) | `S1` -> `#SUP-JI`<br>`S2` -> `#SUP-SISHA`<br>`S3` -> `#SUP-SHA` | Doc: `b00a1cc0b39324ec0189b1151cccc8d8e6f4e97c632b486ed376a35ff97906f3`<br>Spec: `cb841478a20bcc9bdc107771595a8bd729c2464cf1dab835a5d248f65d044464` | **Requires `MDC-SUPCTX/1#SUP-ZONE`** (`0` standalone unlocks). Mandatory host/co-host self-exclusion (`EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH`); wider arms (`JI_WIDER_ARM_UNRESOLVED`, `SHA_WIDER_ARM_UNRESOLVED`) stay disclosed `UNRESOLVED`. | **`+14` clean J2 cells (`41 -> 55 / 948`, Batch D + 6 J2 Batch E + `loc_ton:dien_trach:4`)** (`+2` more in Batch E `thien_ma:phu_the` require non-J2 locator/plate clearance). |
| **4** | **[`MDC-SUPGRP/1`](./MDC-SUPGRP/SUPPORTING_DECISION_CONTRACT_SUPGRP.md)** (`SUP-GRP-DFR/1`) | `S1` -> `MDC-SUPGRP/1#SUP-GRP` | Doc: `1f764c7e6edcb799bbb65cceb0e16d6da35c246c1a9e473f8f80ef053f5e083d`<br>Spec: `1561d92a1bac7b93b5d7e5297f76fb0ee6110d09b1418f82bab84b48caeeab86` | `CO_HOST_ONLY` for 10 classical co-hostable pairs. Hard-excludes `DZ1485`, `OD-SUP-KV-01` Point 2, and `SUPGRP_NEVER_COHOST_PAIRS` (e.g. `kinh_duong`+`da_la`). | Standalone `4` clean J1 cells (`thien_khoc`/`thien_hu` × `menh`/`phu_mau`); **`+6` clean J1/J2 cells in Wave 7.4 (`55 -> 61 / 948`, Batch K)** (`van_khuc:phuc_duc:1` needs `NAJ_W1` plate gate). |

Combined 4-contract staged scope extension: `docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-002.staged.json` (LF SHA-256 `f3fb4cb263c1dd19cb3594a33eae82769996d6256e62b277c5a9bf6e95ab5962`).

---

## 4. Extended Blockers & Dependent Non-Supporting Contracts (Separate Gates)

### 4.1 `SUP-EXT-BLOCKERS` (Post-`MDC-SUP*` Residual Operands — Default Recommendation: Keep Fail-Closed Until Narrow Rulings)
- Memo: [`SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md`](./SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md) (`ae4d554dff33efc7a67256d89895425588cd48cffa6fa2bd3a1d34653f6132d8`) | Spec: `supporting-extended-blockers-spec.v1.draft.json` (`731d3a037442f3863cc7d48226e5191e278fe360e82d416611f89057e9a0a3e6`).
- Covers `OD-SUPBR-EXT-01` (`26` non-J2 brightness cells — `Option A` fail-closed recommended), `OD-SUP-VERB-HAO-01` (`18` residual verb/`耗忌`/open-punctuation clauses — `Option A` fail-closed recommended), `OD-SUP-THAN-01` (`11` `Mệnh, Thân` / chapter-preamble cells including `2` Batch O `Q1b` specs + `9` Tân Biên cells gated on `OD-SRC-TB-01`), and `OD-SUP-W1-LEADS-01` (`13` W1 leads; preserves `473/948` non-fabricated ceiling).

### 4.2 Dependent Layer 2–4 Contracts (`D2-D4-D7-DFR/1` Spec SHA-256 `ac0df917e80dd1f7b07957c9376755fe6243199098e14f02245be3e415f4bed8`)

| Contract | Keys & Statements | Decision Record LF SHA-256 | Exact Scope & Strict Non-Prose Boundary |
| --- | --- | --- | --- |
| **[`MDC-D2/1`](./D2/DECISION_MEMO.md)** | `D2-STRUCT` (`S1`), `D2-DIGEST` (`S2`), `D2-UNIT` (`S3`, requires `S1+S2`) | `f50e46fc429666eceac4ce37b4305a2598944f3613224d8fcadcb60a63643c97` | Unblocks ONLY `FD-P3-28` (`P3C-28-02`, *Phiếm Thủy Đào Hoa*, `definitionDigestV1` `3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd`) for independent editorial review (`0` automatic publication). |
| **[`MDC-D4/1`](./D4/DECISION_MEMO.md)** | `D4-A` (`S1`) | `2c63c38a16fe2349ea5152d637b190cfbcfb8ec75fc48fd65d81715d48b4da22` | Authorizes ONLY bounded structural `method: 'NONE'` metadata & `presentationOrder`; **0 public synthesis prose** (`D4-R7` prose lock stays `WITHHELD`). |
| **[`MDC-D7/1`](./D7/DECISION_MEMO.md)** | `D7-LN1` (`S1`) | `7f1d2009bf3b559d94a30fef495abc0a9822fe0dcadeaf6ae0759228ccfa7d49` | Calculation-only `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` pointer with Natal-First ordering; **0 temporal prose**, `DAI_VAN`/`TIEU_VAN`/`LUU_NIEN` stay `UNRESOLVED`. |

---

## 5. Items That Must Remain `UNRESOLVED` (Regardless of `MDC-SUP*` Adoption)

- `sourceAuthentication` and `rights` across all classical & secondary texts (internal metadata; public prose uses `PROVENANCE_NOTE_VI` only).
- All **6 mandatory quarantine groups** (`GR-01` `天空` ≠ `thien_khong`, `GR-02` `兩重華蓋` ≠ `hoa_cai`, `GR-03` `武曲寡宿` ≠ `qua_tu`, `GR-04` office homonyms, `GR-05` `an_quang`/`thien_quy` silence, `GROUP-06` `DZ1485`/P0 retractions/`ID-HAO`/Class D IP).
- The `475` `NO_SOURCE` supporting cells and `12` unverified `SA-10` `SET_A_W1_PROMOTION` leads (`473/948` census unchanged).
- `P2:loc_ton:dien_trach:1` (`HOLD_DO_NOT_SUBMIT`), the `6` `OD-PP-1` `AI_REJECTED` Mệnh units, `4` blocked Quan Lộc batch-1 units, `13` unregistered Chính Tinh cells (`BD1:1, BD3:1, BOD:4, SL:3, NS:4`), and `NAJ W1` `HW-*` paleographic checks.

---

## 6. Copy-Paste GitHub Owner Decision Comments

### Option A (Recommended Narrowest Entry — `MDC-SUPCTX/1` `S1..S3`, Deferring `S4`)
```text
OD-SUPCTX-W7-01: As a one-off authority-model change to the AUTHORITY_V2 lane set up under OD-AUTH-HIST-1, limited to contract MDC-SUPCTX/1, I authorize scope extension AUTHORITY_V2.scope-002 adding MDC-SUPCTX/1 (decisions SUP-EX1, SUP-ZONE, SUP-SOLO) to the AUTHORITY_V2 scope, and at commit 9d5e3f3e7b27e52352cd8c0daa144b103aed397c I ADOPT SUP-CTX-DFR/1 (spec docs/planning/adoption/pending/MDC-SUPCTX/supporting-context-decisions.v1.draft.json, sha256 7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4; contract docs/planning/adoption/pending/MDC-SUPCTX/SUPPORTING_DECISION_CONTRACT_SUPCTX.md, sha256 bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c): statementsAdopted ["S1", "S2", "S3"] (deferring S4 SUP-XIANGSHENG). This adoption authenticates no source, clears no rights, and releases no unit without independent AI editorial review under Release Governance V2 (b3-release-policy/3).
```

### Option B (Full `MDC-SUPCTX/1` `S1..S4`)
```text
OD-SUPCTX-W7-01B: Same scope authorization as OD-SUPCTX-W7-01 for MDC-SUPCTX/1 at commit 9d5e3f3e7b27e52352cd8c0daa144b103aed397c (spec sha256 7fcf8b05280c852b88a3c6275e6f6f7afd14bafe383e04c768aecda7c9fea6b4; contract sha256 bd44ccf2a4f873e01269ea96a729060fad70058a57e9b54eac364952415f0f0c): statementsAdopted ["S1", "S2", "S3", "S4"]. Authenticates no source, clears no rights, and releases no unit without independent AI editorial review under b3-release-policy/3.
```

### Option C (Staged 4-Contract Supporting Bundle — `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPSET/1`, `MDC-SUPGRP/1`)
See `OD-SUP-ALL-01` in [OWNER_WAVE5_DECISION_PACKAGE.md](./OWNER_WAVE5_DECISION_PACKAGE.md) (authorizes `AUTHORITY_V2.scope-002` `f3fb4cb2...` across all 4 supporting contracts, `S1..S3` on `SUPCTX` + `S1` on `SUPBR` + `S1` on `SUPGRP` + `S1..S3` on `SUPSET`).

### Post-Comment Execution Steps (Anti 1 Only After Genuine Owner Comment)
1. Materialize `docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json` and adopted `docs/planning/adoption/v2/*.adoption.v2.json` bound to the Owner comment URL & timestamp.
2. Append LF SHA-256 pins to `authorityV2.js`, `v3Inputs.js`, and `adoptionPins.v2.json`; merge pin PR and advance `V3_DOMAIN_AUTHORITY_V2_BASE`.
3. Run `preflight-supporting-batches.mjs` on the unlocked wave subset (selecting at most ONE mutually exclusive `loc_ton:dien_trach:2/:3/:4` successor), register units `WITHHELD`, and submit for fresh independent `default`-tier Gemini editorial review under [OD-REV-DEFAULT-AGY-01](../OD-REV-DEFAULT-AGY-01.decision.md) (`carbon-high-editorial` `gemini-4-carbon-high` is currently registered in [`ai-reviewers.json`](../../../knowledge/releases/ai-reviewers.json); `gemini-4-hydrogen-high` would first require its own separate add-only registration PR by `antigravity-argon` plus `--write` release rebuilds).
