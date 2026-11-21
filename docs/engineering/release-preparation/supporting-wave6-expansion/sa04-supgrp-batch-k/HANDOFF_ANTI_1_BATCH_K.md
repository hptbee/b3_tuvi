# Wave 6 SA-04 — SUPGRP Batch K Co-Host/Group & W1 Evidence Audit (`Anti 2 -> Anti 1` Handoff)

> **Handoff Schema:** `b3.wave6-sa04-supgrp-k-audit/1` · **Task ID:** `W6-SA-04` · **Track:** Anti 2 Wave 6 Supporting-Star Knowledge Expansion (`SA-04`)
> **Generated At:** `2026-11-18T17:15:00Z` · **Authority Posture:** `WITHHELD` / `NOT_REGISTERED` (`registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`)

## 1. Executive Summary & Digest Pins

This package delivers the **SA-04 SUPGRP Batch K Co-Host/Group & W1 Primary Restoration Audit** across all **7 prepared cohorts** (`7` net-new `starId × functionalPalace` cells, `37` primary witness controls, and `8` supplemental solo-counterpart / both-absent negative controls):

| Artifact / Pin | Path | LF SHA-256 Digest / Count |
| --- | --- | --- |
| Machine-Readable Audit (`SA-04`) | [`supgrp-batch-k-audit.v1.json`](./supgrp-batch-k-audit.v1.json) | `schema: "b3.wave6-sa04-supgrp-k-audit/1"` (`7` cohorts / `3` sub-lanes) |
| Wave 5 Batch K Prepared Bundle | [`batch.v1.json`](../../supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json) | `668f2fea5a77e578b16724d7d5bb5c7670f1d8129499ea062f714ea5bd3fc5f7` |
| Wave 3 SUPGRP Prepared Cohorts | [`supgrp-prepared-cohorts.json`](../../supporting-toan-thu-wave3-supgrp-prepared/supgrp-prepared-cohorts.json) | `adea62bd41f7bf07541b29460e7c773383fd2383e9306facfdeba7267be87a92` |
| NAJ W1 Wave 3 Supporting Audit | [`naj-w1-wave3-supporting-audit.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/naj-w1-wave3-supporting-audit.json) | `8b46d0e35972ef24ba12eb83eb391cb7950d43871c2bd8a553dac2958c7556a5` |
| Anti 1 Review Package Digest | `buildAnti1ReviewPackage([batchKPath])` | `7449e3ff4d6e03450ee81ef9d073729027d6869abbfda4112232a958e80bad8b` |
| SUPGRP Domain Evaluator | [`supGrp.js`](../../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js) | `MDC-SUPGRP/1` (`SUP-GRP`, `CO_HOST_ONLY` / `TAM_PHUONG_TU_CHINH`) |
| Automated Verification Suite | [`supportingWave6Sa04SupgrpK.test.mjs`](../../../../../backend/test/supportingWave6Sa04SupgrpK.test.mjs) | `7` candidates + `8` supplemental negative controls + `3` sub-lanes + `#734` quarantine |

---

## 2. Three Actionable Sub-Lanes (K1 / K2 / K3)

Batch K (`batch-k-supgrp-cohost-ready`) partitions cleanly into **3 actionable sub-lanes** according to domain-contract adoption dependencies and source-provenance blockers:

| Sub-Lane | Cohorts (`Cells`) | Unit IDs | Required Contract Stack | Extra Registration Blockers | Source Provenance & Line Hash |
| --- | --- | --- | --- | --- | --- |
| **Sub-Lane K1** (Khốc–Hư Co-Host Pairs) | `4` (`4` net-new cells) | `P2:thien_khoc:menh:1`, `P2:thien_hu:menh:1`, `P2:thien_khoc:phu_mau:1`, `P2:thien_hu:phu_mau:1` | `MDC-SUPGRP/1` (`MDC-SUPGRP/1#SUP-GRP`) | `TOAN_THU_WIKISOURCE_J1` | [`qing-ku-xu.txt`](../../../../knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt) (`5b944e504295962041a721d271810a68728245e996f71e8020c61f00061d227b`), line `3` (`4068c3e1083b2777a04b6987bcf95008060571b4c288241c8dc4a62ccd43a928`) |
| **Sub-Lane K2** (Xương–Khúc Huynh Đệ Pure `J2`) | `2` (`2` net-new cells) | `P2:van_xuong:huynh_de:1`, `P2:van_khuc:huynh_de:1` | `MDC-SUPGRP/1 + MDC-SUPCTX/1` (`MDC-SUPGRP/1#SUP-GRP`, `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-ZONE`) | `[]` *(immediately release-eligible on pure `J2` once `SUPGRP + SUPCTX` are adopted)* | [`derived-juan2.txt`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`), line `568` / classical `J2:571` (`360682d839e1121401f3b5fb9b0dc3905eec75dbdedd6c959032b1c0b2d128d9`) |
| **Sub-Lane K3** (W1 Primary Restoration `v2_f0025`) | `1` (`1` net-new cell) | `P2:van_khuc:phuc_duc:1` | `MDC-SUPBR/1 + MDC-SUPCTX/1 + MDC-SUPSET/1` (`MDC-SUPBR/1#SUP-BR`, `MDC-SUPCTX/1#SUP-EX1`, `MDC-SUPCTX/1#SUP-ZONE`, `MDC-SUPSET/1#SUP-SET-JI`) | `W1_V2_F0025_PRIMARY_RESTORATION`, `W1_BRIGHTNESS_TABLE_CROSS_CHECK`, `SUPCTX_W1_RESTORATION_SCOPE` | [`w1_juan4_restorations_wave13.txt`](../../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt#L26) (`4d738791342337298b8274f6cd97df3bf5dc1ddf929daabfd796f731ecc8d7cd`), line `13` (`a8918f257e514c12984dea7be533d2f22c9293a0adbaaf1f9416c797ca45bbf7`) |

---

## 3. Cohort-by-Cohort Technical & Editorial Verification (`7` Candidates)

| Unit ID | Cell (`starId:palaceId`) | Sub-Lane | Group ID & Scope Mode | Required Counterpart / Self-Exclusion | Classical Clause | Editorial & Policy Invariants |
| --- | --- | --- | --- | --- | --- | --- |
| `P2:thien_hu:menh:1` | `thien_hu:menh` | `K1` | `supgrp_khoc_hu` (`CO_HOST_ONLY`) | Counterpart: `thien_khoc` at `menh` (`ty_4`, `ngo`, `mao`, `dau`, `suu`, `mui`) | `天哭天虛：為人主作事虛空，不聚財，一生招是非，只宜僧道九流，出祖離宗。` | `0` Han in 8 Vietnamese prose fields; `0` internal code leaks; `personalPredictionHits: []` |
| `P2:thien_hu:phu_mau:1` | `thien_hu:phu_mau` | `K1` | `supgrp_khoc_hu` (`CO_HOST_ONLY`) | Counterpart: `thien_khoc` at `phu_mau` (`ty_4`, `ngo`, `mao`, `dau`, `suu`, `mui`) | `天哭天虛：主早剋父母，六親無依，破蕩家財，不守祖業，只宜過房入贅。` | `OD-H5` `phu_mau` section notice verified (`sectionNoticeProblem: null`); kin/inheritance reading preserved without euphemism (`OD-INTERP-02`) |
| `P2:thien_khoc:menh:1` | `thien_khoc:menh` | `K1` | `supgrp_khoc_hu` (`CO_HOST_ONLY`) | Counterpart: `thien_hu` at `menh` (`ty_4`, `ngo`, `mao`, `dau`, `suu`, `mui`) | `天哭天虛：為人主作事虛空，不聚財，一生招是非，只宜僧道九流，出祖離宗。` | `0` Han in 8 Vietnamese prose fields; `0` internal code leaks; `personalPredictionHits: []` |
| `P2:thien_khoc:phu_mau:1` | `thien_khoc:phu_mau` | `K1` | `supgrp_khoc_hu` (`CO_HOST_ONLY`) | Counterpart: `thien_hu` at `phu_mau` (`ty_4`, `ngo`, `mao`, `dau`, `suu`, `mui`) | `天哭天虛：主早剋父母，六親無依，破蕩家財，不守祖業，只宜過房入贅。` | `OD-H5` `phu_mau` section notice verified (`sectionNoticeProblem: null`); kin/inheritance reading preserved without euphemism (`OD-INTERP-02`) |
| `P2:van_khuc:huynh_de:1` | `van_khuc:huynh_de` | `K2` | `supgrp_xuong_khuc` (`CO_HOST_ONLY`) | Counterpart: `van_xuong` at `huynh_de` + `only_supporting_stars_in_palace` | `昌曲在兄弟宮得地，主弟兄多貴，有文書之益。` | Pure `J2:568` (`J2:571`); no `brightness` op invoked; `extraRegistrationBlockers: []` |
| `P2:van_xuong:huynh_de:1` | `van_xuong:huynh_de` | `K2` | `supgrp_xuong_khuc` (`CO_HOST_ONLY`) | Counterpart: `van_khuc` at `huynh_de` + `only_supporting_stars_in_palace` | `昌曲在兄弟宮得地，主弟兄多貴，有文書之益。` | Enforces `FORBIDDEN_BRIGHTNESS_5`: `van_xuong` invokes `0` brightness ops and never requires `MDC-SUPBR/1#SUP-BR` |
| `P2:van_khuc:phuc_duc:1` | `van_khuc:phuc_duc` | `K3` | N/A (`SUPBR + SUPCTX + SUPSET`) | `supset_ji` with `selfExclusionStarIds: ["van_khuc"]` (`selfExclusionApplied: true`) | `文曲，廟旺吉集，福厚財豐，安逸快樂；陷地獨守，主心神不寧，聰明而勞碌。` | Restores W1 `v2_f0025 L` solo `文曲` Phúc Đức clause (see [`w1_juan4_restorations_wave13.txt`](../../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt#L26) noting `文曲獨守福德` corrupted to `文昌` in Qing `DJ2:684`) |

---

## 4. Co-Host Negative Controls Audit (`8` Supplemental + `4` Primary Controls)

Under [`supGrp.js`](../../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js) (`MDC-SUPGRP/1#SUP-GRP`, `scopeMode: "CO_HOST_ONLY"`), a Khốc–Hư co-host clause (`supgrp_khoc_hu`) is authorized **if and only if** both `thien_khoc` and `thien_hu` co-host the target palace (`menh` or `phu_mau`). Solo placement of either star or absence of both evaluates deterministically to `DOES_NOT_APPLY` (`status: "NO_MATCH"`):

| Unit ID | Control Slot | Chart Placement (`menh` / `phu_mau`) | Live `AUTHORITY_V2` | With `MDC-SUPGRP/1#SUP-GRP` | `evalSupGrpCohost` Reason |
| --- | --- | --- | --- | --- | --- |
| `P2:thien_hu:menh:1` | Primary `negative` | `menh@mui`: solo `["thien_khoc"]` (`thien_hu` at `phu_mau@than`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `HOST_ABSENT` (host `thien_hu` absent from `menh`) |
| `P2:thien_hu:menh:1` | `supplemental.soloThienHu` | `menh@mui`: solo `["thien_hu"]` (`thien_khoc` at `phu_mau@than`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `COHOST_PAIR_INCOMPLETE` (`missingStarIds: ["thien_khoc"]`) |
| `P2:thien_hu:menh:1` | `supplemental.bothAbsent` | `menh@mui`: `["tu_vi"]` (`thien_khoc`, `thien_hu` at `phu_mau@than`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `HOST_ABSENT` |
| `P2:thien_hu:phu_mau:1` | Primary `negative` | `phu_mau@mui`: solo `["thien_khoc"]` (`thien_hu` at `menh@ngo`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `HOST_ABSENT` (host `thien_hu` absent from `phu_mau`) |
| `P2:thien_hu:phu_mau:1` | `supplemental.soloThienHu` | `phu_mau@mui`: solo `["thien_hu"]` (`thien_khoc` at `menh@ngo`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `COHOST_PAIR_INCOMPLETE` (`missingStarIds: ["thien_khoc"]`) |
| `P2:thien_hu:phu_mau:1` | `supplemental.bothAbsent` | `phu_mau@mui`: `["tu_vi"]` (`thien_khoc`, `thien_hu` at `menh@ngo`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `HOST_ABSENT` |
| `P2:thien_khoc:menh:1` | Primary `negative` | `menh@mui`: solo `["thien_khoc"]` (`thien_hu` at `phu_mau@than`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `COHOST_PAIR_INCOMPLETE` (`missingStarIds: ["thien_hu"]`) |
| `P2:thien_khoc:menh:1` | `supplemental.soloThienHu` | `menh@mui`: solo `["thien_hu"]` (`thien_khoc` at `phu_mau@than`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `HOST_ABSENT` (host `thien_khoc` absent from `menh`) |
| `P2:thien_khoc:menh:1` | `supplemental.bothAbsent` | `menh@mui`: `["tu_vi"]` (`thien_khoc`, `thien_hu` at `phu_mau@than`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `HOST_ABSENT` |
| `P2:thien_khoc:phu_mau:1` | Primary `negative` | `phu_mau@mui`: solo `["thien_khoc"]` (`thien_hu` at `menh@ngo`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `COHOST_PAIR_INCOMPLETE` (`missingStarIds: ["thien_hu"]`) |
| `P2:thien_khoc:phu_mau:1` | `supplemental.soloThienHu` | `phu_mau@mui`: solo `["thien_hu"]` (`thien_khoc` at `menh@ngo`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `HOST_ABSENT` (host `thien_khoc` absent from `phu_mau`) |
| `P2:thien_khoc:phu_mau:1` | `supplemental.bothAbsent` | `phu_mau@mui`: `["tu_vi"]` (`thien_khoc`, `thien_hu` at `menh@ngo`) | `UNRESOLVED` | `NO_MATCH` (`DOES_NOT_APPLY`) | `HOST_ABSENT` |

---

## 5. School Boundaries & `#734` Quarantine Preservation (`6` Mandatory Groups)

Cross-verified against [`naj-w1-wave3-supporting-audit.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/naj-w1-wave3-supporting-audit.json), Batch K introduces **`0` collisions** with the 6 mandatory `#734` quarantined source groups and preserves strict school boundaries:

1. **`van_xuong` in `FORBIDDEN_BRIGHTNESS_5`:** `van_xuong`, `ta_phu`, `huu_bat`, `thien_khoi`, and `thien_viet` are absent from the NAJ W1 `v1_f0006–f0007` brightness table (`FORBIDDEN_BRIGHTNESS_5`). `P2:van_xuong:huynh_de:1` uses `supgrp_xuong_khuc` + `only_supporting_stars_in_palace` without any `brightness` condition (`hasBrightnessOp: false`).
2. **`ta_phu` / `huu_bat` Điền Trạch & Quan Lộc (`DJ2:607`, `DJ2:708`):** Remain `QUARANTINED_NEEDS_SEPARATE_GROUP_CONTRACT` (`0` overlap with Batch K).
3. **`van_xuong` / `van_khuc` Tật Ách (`DJ2:635`):** Remains `QUARANTINED_CORRUPTED_MAJOR_STAR_COLLISION` (`昌曲陷宮...` vs W1 `v2_f0020 R` `武曲陷宮...`; `0` overlap with Batch K).
4. **`loc_ton` Huynh Đệ & Phu Thê (`DJ2:568`, `DJ2:583`):** Remain `QUARANTINED_NEEDS_DUAL_AXIS_CONJUNCTION_CONTRACT` (`0` overlap with Batch K).
5. **`kinh_duong` / `da_la` / `hoa_tinh` / `linh_tinh` Tật Ách (`DJ2:640`, `DJ2:641`):** Remain `QUARANTINED_NEEDS_MULTI_STAR_SHAXING_CONTRACT` (`0` overlap with Batch K).
6. **61 Unregistered Identities (`UNREGISTERED_61_ABSENT`):** Verified absent from W1 `v2_f0017–f0027` (`0` fabricated prose or promotion in Batch K).

---

## 6. Structured 5-Point Cross-Swarm Handoff (`Anti 2 -> Anti 1` & `Anti 2 <-> Anti 3`)

### 6.1 `Anti 2 -> Anti 1` (`KA-03` Editorial Reviewer Swarm)
1. **Batch ID & Digest:** `batch-k-supgrp-cohost-ready` ([`batch.v1.json`](../../supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json), LF SHA-256: `668f2fea5a77e578b16724d7d5bb5c7670f1d8129499ea062f714ea5bd3fc5f7`; review package SHA-256: `7449e3ff4d6e03450ee81ef9d073729027d6869abbfda4112232a958e80bad8b`).
2. **Candidate Unit IDs (`7` units / `7` net-new cells):**
   - **Sub-Lane K1 (`4` Khốc–Hư):** `P2:thien_hu:menh:1`, `P2:thien_hu:phu_mau:1`, `P2:thien_khoc:menh:1`, `P2:thien_khoc:phu_mau:1`
   - **Sub-Lane K2 (`2` Xương–Khúc Huynh Đệ):** `P2:van_khuc:huynh_de:1`, `P2:van_xuong:huynh_de:1`
   - **Sub-Lane K3 (`1` W1 Primary Restoration):** `P2:van_khuc:phuc_duc:1`
3. **Source Evidence File & Line Hash Verification:**
   - **Sub-Lane K1:** [`qing-ku-xu.txt`](../../../../knowledge/research/supporting-stars-c2/evidence/qing-ku-xu.txt) (`5b944e504295962041a721d271810a68728245e996f71e8020c61f00061d227b`) line `3` (`4068c3e1083b2777a04b6987bcf95008060571b4c288241c8dc4a62ccd43a928`).
   - **Sub-Lane K2:** [`derived-juan2.txt`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) (`b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`) line `568` (`360682d839e1121401f3b5fb9b0dc3905eec75dbdedd6c959032b1c0b2d128d9`).
   - **Sub-Lane K3:** [`w1_juan4_restorations_wave13.txt`](../../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt#L26) (`4d738791342337298b8274f6cd97df3bf5dc1ddf929daabfd796f731ecc8d7cd`) line `13` (`a8918f257e514c12984dea7be533d2f22c9293a0adbaaf1f9416c797ca45bbf7`).
4. **Contract & Blocker Dependencies:**
   - **Sub-Lane K2 (`P2:van_khuc:huynh_de:1`, `P2:van_xuong:huynh_de:1`)** has `extraRegistrationBlockers: []` on pure `J2` and can proceed immediately upon `MDC-SUPGRP/1 + MDC-SUPCTX/1` adoption.
   - **Sub-Lane K1 (`4` Khốc–Hư cohorts)** requires `MDC-SUPGRP/1` plus `TOAN_THU_WIKISOURCE_J1` source-provenance clearance.
   - **Sub-Lane K3 (`P2:van_khuc:phuc_duc:1`)** requires `MDC-SUPBR/1 + MDC-SUPCTX/1 + MDC-SUPSET/1` plus `W1_V2_F0025_PRIMARY_RESTORATION` (`W1_BRIGHTNESS_TABLE_CROSS_CHECK`, `SUPCTX_W1_RESTORATION_SCOPE`).
5. **Verification Command:**
   ```bash
   node --test backend/test/supportingWave6Sa04SupgrpK.test.mjs
   ```

### 6.2 `Anti 2 <-> Anti 3` (`KA-04` Runtime/UI Integration Swarm)
- **Zero Premature Promotion:** All 7 Batch K candidates remain `WITHHELD` and `NOT_REGISTERED` (`registeredInV3Release: false`, `interpretationAllowed: false`), evaluating fail-closed to `UNRESOLVED` under live `AUTHORITY_V2`.
- **Unlock Sequence for Anti 3 Promotion Gate:**
  - Adopting `MDC-SUPGRP/1 + MDC-SUPCTX/1` unlocks **Sub-Lane K2 (`2` pure-`J2` cells: `van_xuong:huynh_de`, `van_khuc:huynh_de`)** with zero remaining source-registration blockers.
  - Adopting `MDC-SUPGRP/1` + clearing `TOAN_THU_WIKISOURCE_J1` unlocks **Sub-Lane K1 (`4` Khốc–Hư cells)**.
  - Adopting `MDC-SUPBR/1 + MDC-SUPCTX/1 + MDC-SUPSET/1` + clearing `W1_V2_F0025_PRIMARY_RESTORATION` unlocks **Sub-Lane K3 (`1` `van_khuc:phuc_duc` cell)**.
