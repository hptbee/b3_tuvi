# Decision Contract — `MDC-SCOPE009-FORM/1` (`SCOPE009-FORM-DFR/1`) — Bounded Category-C Formation Rulings

- **Contract ID:** `MDC-SCOPE009-FORM/1` (`adoptionName: "SCOPE009-FORM"`; separate prefix so `MDC-SCOPE006-FORM/2` and `MDC-SCOPE007-FORM/1` are never re-declared and `MDC-SCOPE006-FORM/3` is never created)
- **Decision Spec:** [`scope009-form-decisions.v1.json`](./scope009-form-decisions.v1.json) (`id: "SCOPE009-FORM-DFR/1"`, LF SHA-256 `085655baa09c0a95f9a5ee89dc3ab2226bac3a6455ac72f6a4310501adfbd4ea`)
- **Authority Lane:** `AUTHORITY_V2` (`AUTHORITY_V2.scope-009.json`, Commit 2)
- **Delegation Reference:** [`OD-DEL-CARBON-PHASE13-01`](../OD-DEL-CARBON-PHASE13-01.decision.md) (`OWNER-DELEGATION-2026-12-30`, `AI_DELEGATED_DOMAIN_DECISION`)
- **Primary Analysis:** [`PHASE13-SCOPE009-FORM.primary-analysis.md`](../records-2026-12-30/PHASE13-SCOPE009-FORM.primary-analysis.md) (`agentId: a94b4b309a691d957`, `conversationId: 883f7c11-37ac-4192-92a0-9fa1314b8f9a`, LF SHA-256 `8f5b14c171fd8ba75641684d750d125bfe1b5bb0f95935a1207fd6e911470e40`)
- **Independent Adversarial Review:** [`PHASE13-SCOPE009-FORM.adversarial-review.md`](../records-2026-12-30/PHASE13-SCOPE009-FORM.adversarial-review.md) (`agentId: ae188a6e09205c6aa`, `conversationId: 0fadbef7-b8da-4d6d-a07d-8d169c2c1357`, LF SHA-256 `cc27756855c87aedc564718c9253fb423703d29922da00224569a87a7ae41158`)
- **Immutable Baselines Preserved:** [`DECISION_CONTRACT_SCOPE006_FORM_V2.md`](../contracts-2026-12-16/DECISION_CONTRACT_SCOPE006_FORM_V2.md) (`18746265917af831da157b3ed1dbb6795b3b0787b46b5bc113844100d9c86d77`), [`scope006-formation-decisions.v2.json`](../contracts-2026-12-16/scope006-formation-decisions.v2.json) (`cce01a6fd020122075f06984544d1a746deb62bef7ebe86d0d91eb394ccd5aba`), [`DECISION_CONTRACT_SCOPE007_FORM_V1.md`](../contracts-2026-12-27/DECISION_CONTRACT_SCOPE007_FORM_V1.md) (`8744ad3b626d6386f4d88c6c3dbaf46704805626b4305380a3ba0e7fac683ba6`), [`scope007-form-decisions.v1.json`](../contracts-2026-12-27/scope007-form-decisions.v1.json) (`0099e05da4cd08b4a693aa21aed74d461e87a9d1fb0fbf3e26a71c0910ee1519`)
- **Governance Status:** `PROPOSED_AWAITING_OWNER_MERGE_TO_MAIN` · `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `expertVerified: false` · `claimedReleasedDelta: 0` · `OD-SRC-TB-01` (`0` new *Tân Biên* text)

## Architecture & Additive Profile Invariants (`A-CORR-01..06`)

1. **`SCOPE006_DEFINITION_PROFILES` (`29` entries) and `isScope006CapabilityAuthorized` stay 100% untouched** (continuing to return `false` on all `14` `CATEGORY_C_SUBSTANTIVE_OWNER` profiles).
2. Scope-009 registers additive `SCOPE009_DEFINITION_PROFILES` (**strictly the `8` unlockable formations only**) and `isScope009FormationAuthorized(definition, authority, ctx)` in `backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js`, plus `SCOPE009_STAGED_KEYS` appended to `STAGED_KEYS` in `d245Contracts.js`.
3. The **`5` fail-closed held definitions** (`FD-01`, `FD-P3-27`, `W3-GATED-04-DINGGUI-01`, `FD-P3-25`, `W3-DISP-24-DINGFU_02`) are **excluded** from `SCOPE009_DEFINITION_PROFILES` and MUST remain `UNRESOLVED` / `CONTESTED` / `WITHHELD` (`0` automatic or fabricated unlocks).
4. **Two-PR & Wave 13G Synchronization Guard (`A-CORR-01`, `A-CORR-06`):** Neither Adoption PR A nor Base-Move PR B (`V3_DOMAIN_AUTHORITY_V2_BASE` in `v3Runtime.js`) touches `v3-release.v1.json`, `ai-release-ledger.json`, `v3Policy.js`, `v3Execution.js`, or `P3:formation:tai_loc_giap_ma:1` (`claimedReleasedDelta === 0`). All Wave `13G` candidate prose revisions, verified disk `ENGINE_CAST` witness pins (`A-CORR-02`), `SEC-03` VCD `Mệnh` non-occupancy synthesis guards (`A-CORR-03`, `A-CORR-04`), and fresh `b3-release-policy/3` editorial reviews execute strictly post-base-move in Wave `13G`.

## Five Normative Statements (`S1`–`S5`)

### `S1` -> `MDC-SCOPE009-FORM/1#S9-HOIHOP-TPTC` (`OD-S6-HOIHOP-01`)
- Binds `CONV-HOI-HOP-ZONE = "tam_phuong_tu_chinh"` strictly for `FD-06` (`combo_03` *Cơ Nguyệt Đồng Lương*, digest `c9714811b304290bb480d3ca90409b366ad02749f9b28c793b0411d4a9805672`) and `FD-P3-27` (`combo_27`) with mandatory `tam_hop` school disclosure and 3-of-4 + Thiên-Di 2-of-4 near-miss witnesses.
- Mod-4 pigeonhole theorem proves `0/518,400` divergence between `tam_hop` and `tam_phuong_tu_chinh` on `FD-06`; Wave `13G` must address the `2/18` VCD `Mệnh@Dần/Thân` states (`A-CORR-03`).
- `FD-P3-27` remains fail-closed `UNRESOLVED` / `WITHHELD` on `MANY_BAD` under `#S9-PREFACE-BREAKERS`.
- `CONV-CHIEU-ZONE` and `CONV-HOP-CHIEU-ZONE` remain permanently `UNAPPROVED`.

### `S2` -> `MDC-SCOPE009-FORM/1#S9-PREFACE-BREAKERS` (`OD-S6-PREFACE-BREAKERS-01`)
- Classifies companion auspicious amplification caveat (`w1_tongyuan_H.txt:53` `"加吉曜"` on `W3-DISP-24-DINGFU_02`) as non-gating while keeping ALL breaking exclusions and primary defining co-requisite `undefined_set` leaves strictly fail-closed `UNRESOLVED` / `WITHHELD` (`0` fabricated 7-star sets):
  - **`FD-01`** (`combo_01` *Tử Phủ Đồng Cung*): `REVIEW_A` breaking `"vô Sát"` `undefined_set` (`tu-phu-dong-cung/span.txt` contains **zero** parenthetical star list; no `FD-01_V2` may be derived from `span.txt` per `A-CORR-05`).
  - **`FD-P3-27`** (`combo_27` *Cự Hỏa Kình Dương*): adverse co-requisite `MANY_BAD` (`"nhiều sao xấu xa ác độc"`) on extreme `ải tử đầu hà` reading.
  - **`W3-GATED-04-DINGGUI-01`** (`dinggui-01` *Nhật Nguyệt Giáp Mệnh*): primary `w1_dingju_C.txt:35` co-requisite `undefined_set` `"cát tinh (吉星)"`.
- `W3-DISP-24-DINGFU_02` stays `CONTESTED` / `WITHHELD` under `#S9-MULTI-SCHOOL-CONTESTED`.

### `S3` -> `MDC-SCOPE009-FORM/1#S9-BARE-LOC-TON` (`OD-S6-BARE-LOC-01`)
- Authorizes Ming `W1` bare `"祿" = loc_ton` strictly for **`W3-PURE-06-DINGFU-03`** (`dingfu-03` *Tài Lộc Giáp Mã*, digest `838244b8092337f42eb37c62aaac8bea5e9112c13ff40155d7f67688a359d3f8`, `P3:formation:tai_loc_giap_ma:1`) with mandatory `Hóa Lộc` competing-reading disclosure and verified disk `ENGINE_CAST` witnesses (`POS` `1973-02-05 06:00 male`, `Hóa Lộc` flank separation `1973-02-08 06:00 male` per `A-CORR-02`).
- Preserves `P3:formation:tai_loc_giap_ma:1` `WITHHELD` (`AI_NO_DECISION`) across Adoption PR A and Base-Move PR B (`A-CORR-06`).
- Keeps *Tân Biên* **`FD-P3-25`** (`combo_25` *Lộc Phùng Xung Phá*, digest `52d2880934f88ea43898294e74f4f9ced2a6ae1a74ec714ed02442c67a2a0c40`) strictly `CONTESTED` / `UNRESOLVED` / `WITHHELD` (`winner: null`).

### `S4` -> `MDC-SCOPE009-FORM/1#S9-MULTI-SCHOOL-CONTESTED` (`OD-S6-MULTI-SCHOOL-CONTESTED-01`)
- Authorizes bounded multi-school disclosure & `S6-D2P3-EXT` tie-break (`winner: null`, `netting: false`, `scoring: "NONE"`) strictly for the `5` definitions below, requiring `MDC-D3/1#L-10` where `S6-D3-NATAL` is used and `s9MultiSchoolContested: true` in `scope006FormationReadiness.js` (leaving `SIM_ALL_SCOPE006` backward-compatible):
  1. **`W3-GATED-01-COMBO_15`** (`combo_15` *Thạch Trung Ẩn Ngọc*, digest `177824e88fa6a2cdda0eb4faf9a56f504e7cc9a7d07efbb14e18afd9c378cd98`) with mandatory `THACH_TRUNG_AN_NGOC_MENH` guard.
  2. **`W3-DISP-23-DINGGUI_25`** (`dinggui-25` *Minh Lộc Ám Lộc* W1, digest `3337c3f6835ac209326fa40181a9a5db59aef61ba5cd64a2b3870c6e1f28f674`) with distinct `formationName` (`"Minh Lộc Ám Lộc (Toàn Thư)"`), `cohostStarIds: ["hoa_loc"]`, non-netting `SHOWN_TOGETHER` alongside `am_loc:1`, and all internal tokens scrubbed from public prose.
  3. **`FD-V11A`** (`combo_11` *Thất Sát Triều Đẩu*, digest `b69defc831ef6cf5b6788b77fc392468f65c2f43dc05baf547aa546c81f0198e`) with mandatory `THAT_SAT_TRIEU_DAU_MENH` guard (and optional `quan_loc` sibling guarded by `THAT_SAT_TRIEU_DAU_QUAN_LOC`).
  4. **`FD-V05A`** (`combo_05` *Nhật Nguyệt Tịnh Minh*, digest `1426bc310accbdc34912eb4270187b99257ee333efa421c0a61f8792b3af8fed`) — **`menh` VCD ONLY**, strictly gated on `SEC-03` VCD `Mệnh` non-resident anchor extension + `NHAT_NGUYET_TINH_MINH_MENH` + `A-CORR-04` `D-5` non-occupancy synthesis guard; **`quan_loc` stays `WITHHELD`**.
  5. **`FD-V38B`** (`combo_38` *Nhật Nguyệt Đồng Lâm*, digest `531814c1ffe276054d73d36086634d9d5348a225a520adea70f6cbbfefa4e17a`) — **`menh` VCD ONLY**, strictly gated on `SEC-03` VCD `Mệnh` non-resident anchor extension + `NHAT_NGUYET_DONG_LAM_MENH` + `A-CORR-04` `D-5` non-occupancy synthesis guard; **`quan_loc` stays `WITHHELD`**.
- Keeps **`W3-DISP-24-DINGFU_02`** (`dingfu-02` *Nhật Nguyệt Giáp Tài*, digest `923dd2c708917583a3ea3bcafb655c80c82463586b26d9755cca7cd7cce3a7c5`) strictly `CONTESTED` / `WITHHELD` (`W1_QUANSHU` vs `TRUNG_CHAU`, `winner: null`).

### `S5` -> `MDC-SCOPE009-FORM/1#S9-COMBO19-MENH-ANCHOR` (`OD-S6-COMBO19-ANCHOR-01`)
- Authorizes bounded `target: "menh"` for **`FD-P3-19`** (`combo_19` *Lộc Mã Giao Trì*, digest `d41d3beeb94e4f0a4d9afbae682d91bf2a617a9dd5b42e578c2855ddf3a15212`) with mandatory `q3-t1-ma.txt` (`3.30. Thiên Mã`) palace-omission disclosure, non-netting companion-breaker disclosure (*Tử Mã*, *Phù Thi Mã*, *Cùng Đồ Mã*), and verified disk witnesses (`POS` `1974-01-26 12:00 male`, *Tử Mã* `1974-02-15 12:00 male` per `A-CORR-02`).

## Explicit `leftUnresolved`

- Held fail-closed formations: `FD-01`, `FD-P3-27`, `W3-GATED-04-DINGGUI-01`, `FD-P3-25`, `W3-DISP-24-DINGFU_02`, and `quan_loc` branches of `FD-V05A` and `FD-V38B`.
- `CONV-CHIEU-ZONE`, `CONV-HOP-CHIEU-ZONE`, `D-5` VCD borrowing (`borrowedStarsMutateOccupancy: false`), and all `9` non-delegable external holds (`Q-BR-01a`, `DN_BOUNDARY_OPEN`, `OD-SUPBR-EXT-01`, `OD-SUP-KV-01`, `OD-SUP-QUANTITY-01`, `B3-ADJ-v1-016`, `GATE-PLATE-NAJ-03`, `OD-RIGHTS-WIKISOURCE-02`, `OD-SRC-TB-01`).
- `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`.
