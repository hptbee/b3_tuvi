# Phase 8C — Formations & Interacting Conditions Report

**Scope:** `P8C-01` .. `P8C-05` from [Phase 8 — Deep interpretation and chart coverage](../../../planning/PHASE_8_DEEP_INTERPRETATION.md)
**Branch:** `anti1/p8c-formations-interactions` (base `7601612d`)
**Governance locks:** Zero changes to `v3-release.v1.json`, `ai-release-ledger.json`, `v3Content.js`, `v3Inputs.js`, or authority pins. `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `expertVerified: false`, `scoring: NONE`, `netting: false`, `winner: null`.

## 1. Executive Summary

- **P8C-01 (22/22 4-Stage Inventory & Presentation Join):** Added `FORMATION_LIFECYCLE_METADATA_W12_7` in `backend/src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js` covering the 7 previously unmapped Wave-12 formations (`W3-GATED-09-DINGPIN-08`, `W3-DISP-20-PATTERNS_21`, `W3-GATED-05-DINGGUI-22`, `W3-GATED-06-DINGPIN-01`, `W3-GATED-07-DINGPIN-05`, `W3-GATED-08-DINGPIN-06`, `W3-DISP-22-DINGGUI_08_V2`). `publicFormationLifecycleFor(spec.definitionId)` now returns validated 4-axis lifecycle metadata for **22/22** registered `P3:formation:*` units (`21` released + `1` honestly withheld `tai_loc_giap_ma:1`).
- **Non-breaking Scope-007 Readiness Join:** Extended `backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js` with `FORMATION_DEFINITIONS_SCOPE007_MING_W1`, `SCOPE007_ADDITIVE_ROSTER`, and `resolveScope006OrScope007Definition` so `W3-DISP-22-DINGGUI_08_V2` resolves cleanly by `definitionId` while keeping historical `W3-DISP-22-DINGGUI_08` untouched on `'dinggui-08'`, `'W3-DISP-22-DINGGUI_08'`, and `'P3:formation:loc_ma_boi_an:1'`.
- **P8C-02 & P8C-03 (Witnesses & Interacting Conditions):** Verified live `ENGINE_CAST` positive (`APPLIES_UNDER_CONVENTION` + live public DTO), single-condition near-miss (`DOES_NOT_APPLY`), and unknown-operand fail-closed witnesses (`markersKnown: false` for `SP-01` units, disputed D-3 stems for `S6-D3-NATAL` units, uncertain calendar across all `22/22` units, and quarantined-profile isolation for `W3-DISP-20-PATTERNS_21` / `W3-DISP-21-PATTERNS_27`).
- **P8C-04 (Order-Permutation Invariance & Non-Collapsing Deduplication):** Hardened `analyzeFormationSet` (`backend/src/knowledge/semantics/formationsV3/structure.js`) to canonically sort `coexistingSupportAndDisruption`, `partialMitigations`, `competingTransformations`, and `contestedLifecycles`, and hardened `formationPeerDedupeKey` + `buildFormationLayerModel` (`frontend/src/tuvi/readingLayers.js`) to include `polarity` in the dedupe key and canonically sort `releasedPeers`, `peerStarIds`, and `peerStarNames`.
- **P8C-05 (Public Boundaries):** Re-verified live HTTP `POST /api/released-interpretations/v3` positives/negatives, legacy `/api/combinations` & `/api/combinations/match` prose redaction, zero private-token/Han/internal-ID leaks, and chart-route `formations: { availability: 'withheld', interpretation: null, method: 'NONE' }`.

## 2. Complete 22-Unit 4-Stage Inventory (`P8C-01`)

| # | Unit ID | Definition ID | Formation ID | Registered Anchor | Source Span & Lines | Detector Digest (12) | Presentation Lifecycle (4-axis) | Release / Ledger Status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `P3:formation:phiem_thuy_dao_hoa:1` | `FD-P3-28` | `combo_28` | `menh` | `docs/knowledge/passages/phiem-thuy-dao-hoa/span.txt` (1-2) | `3bfde274f057` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 2 | `P3:formation:cu_nhat_dong_cung:1` | `FD-V07A` | `combo_07` | `menh` | `docs/knowledge/passages/cu-nhat-dong-cung/span.txt` (1-2) | `8efc1e4d7739` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 3 | `P3:formation:tham_vu_dong_hanh:1` | `FD-V12A` | `combo_12` | `menh` | `docs/knowledge/passages/tham-vu-dong-hanh/span.txt` (1-2) | `3f8bc2004c2d` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 4 | `P3:formation:nhat_le_trung_thien:1` | `FD-V55A` | `combo_55` | `menh` | `docs/knowledge/passages/nhat-le-trung-thien/span.txt` (1-2) | `3d6aa31077f2` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 5 | `P3:formation:phu_bat_giap_menh:1` | `W3-PURE-01-PATTERNS-19` | `patterns-19` | `menh` | `w1_tongyuan_E.txt` (168) | `5a88aaae8fe5` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 6 | `P3:formation:xuong_khuc_giap_menh:1` | `W3-PURE-02-PATTERNS-20` | `patterns-20` | `menh` | `w1_shisi_A.txt` (21-25) | `07fba04cf7bc` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 7 | `P3:formation:nguyet_sinh_thuong_hai:1` | `W3-PURE-03-DINGGUI-04` | `dinggui-04` | `dien_trach` | `w1_dingju_C.txt` (36) | `590606862784` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 8 | `P3:formation:phu_bat_cung_chu:1` | `W3-PURE-04-DINGGUI-05` | `dinggui-05` | `menh` | `w1_dingju_C.txt` (37) | `9df65f8d78a6` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 9 | `P3:formation:vu_khuc_thu_vien:1` | `W3-PURE-05-DINGGUI-18` | `dinggui-18` | `menh` | `w1_dingju_C.txt` (43) | `361545b24bd4` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 10 | `P3:formation:tai_loc_giap_ma:1` | `W3-PURE-06-DINGFU-03` | `dingfu-03` | `menh` | `w1_dingju_C.txt` (30) | `838244b80923` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `withheld` (`AI_NO_DECISION`) |
| 11 | `P3:formation:nhat_nguyet_chieu_bich:1` | `W3-PURE-07-DINGFU-05` | `dingfu-05` | `dien_trach` | `w1_dingju_C.txt` (31) | `26efa3afeb29` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 12 | `P3:formation:luong_trung_hoa_cai:1` | `W3-GATED-09-DINGPIN-08` | `dingpin-08` | `menh` | `w1_dingju_C.txt` (55) | `a7f2f9634084` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` *(wired in 8C)* | `released` (approved) |
| 13 | `P3:formation:de_ngo_hung_do:1` | `W3-GATED-02-COMBO_44` | `combo_44` | `menh` | `w1_tongyuan_D.txt` (40) | `6fd0861b1c04` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 14 | `P3:formation:nhat_nguyet_tat_ach:1` | `W3-GATED-03-COMBO_45` | `combo_45` | `tat_ach` *(note §4)* | `w1_tongyuan_D.txt` (152) | `55704730bccb` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 15 | `P3:formation:khoi_viet_giap_menh:1` | `W3-DISP-20-PATTERNS_21` | `patterns-21` | `menh` | `w1_tongyuan_E.txt` (159) | `50568125cc75` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` *(wired in 8C)* | `released` (approved) |
| 16 | `P3:formation:hoa_linh_giap_menh:1` | `W3-DISP-21-PATTERNS_27` | `patterns-27` | `menh` | `w1_tongyuan_E.txt` (151) | `a102942432fa` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 17 | `P3:formation:quyen_loc_sinh_phung:1` | `W3-GATED-05-DINGGUI-22` | `dinggui-22` | `menh` | `w1_dingju_C.txt` (47) | `cba82aac6c4f` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` *(wired in 8C)* | `released` (approved) |
| 18 | `P3:formation:sinh_bat_phung_thoi:1` | `W3-GATED-06-DINGPIN-01` | `dingpin-01` | `menh` | `w1_dingju_C.txt` (52) | `4abe93d75d57` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` *(wired in 8C)* | `released` (approved) |
| 19 | `P3:formation:tai_du_tu_cuu:1` | `W3-GATED-07-DINGPIN-05` | `dingpin-05` | `menh` | `w1_dingju_C.txt` (54) | `337006f2a0ba` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` *(wired in 8C)* | `released` (approved) |
| 20 | `P3:formation:nhat_sinh_co_ban:1` | `W3-GATED-08-DINGPIN-06` | `dingpin-06` | `menh` | `w1_dingju_C.txt` (54) | `194b8c0df144` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` *(wired in 8C)* | `released` (approved) |
| 21 | `P3:formation:khong_kiep_giap_menh:1` | `W3-W1-COMBO_57` | `combo_57` | `menh` | `w1_shisi_A.txt` (30-34) | `4739e1f3d690` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` | `released` (approved) |
| 22 | `P3:formation:loc_ma_boi_an:1` | `W3-DISP-22-DINGGUI_08_V2` | `dinggui-08` | `menh` | `w1_dingju_C.txt` (38) | `45192723512a` | `SOURCE_BACKED/UNRESOLVED/UNRESOLVED/UNRESOLVED` *(wired in 8C)* | `released` (approved) |

## 3. Verified Wave-12 Witnesses (`P8C-02` & `P8C-03`)

All 11 Wave-12 formations are verified live in `backend/test/phase8cFormationsMatrix.test.mjs`:

| Unit ID | Positive `ENGINE_CAST` (`APPLIES_UNDER_CONVENTION`) | Single-Condition Near-Miss (`DOES_NOT_APPLY`) | Single Missing / Violated Condition | Unknown-Operand Fail-Closed Control |
| --- | --- | --- | --- | --- |
| `luong_trung_hoa_cai:1` | `1974-01-05 h02 M` | `1970-02-26 h12 M` | `loc_ton + hoa_loc` in `menh`, missing `dia_khong`/`dia_kiep` | D-3 closed -> `UNRESOLVED`; uncertain calendar -> `not_evaluable` |
| `de_ngo_hung_do:1` | `1972-06-20 h00 M` | `1970-01-05 h08 M` | `tu_vi` in `menh`, missing `hoa_quyen`/`hoa_loc` on `tu_vi` | Disputed stem Tân (`1971-06-25 h08 M`) -> `UNRESOLVED` |
| `nhat_nguyet_tat_ach:1` | `1970-01-05 h20 M` | `1970-01-05 h04 M` | `thai_duong` in `tat_ach`, missing `tuan`/`triet`/`dia_khong` | `markersKnown: false` (`SYNTHETIC_PARTIAL`) -> `UNRESOLVED` (`MARKER_PLACEMENT_MISSING`) |
| `khoi_viet_giap_menh:1` | `1972-02-20 h20 M` | `1970-01-05 h02 M` | `thien_khoi` on one flank only, missing `thien_viet` on opposite flank | Quarantined `MODERN_HEURISTIC_DO_NOT_ADOPT` -> `QUARANTINED_SCHOOL_PROFILE_REJECTED` |
| `hoa_linh_giap_menh:1` | `1970-02-12 h00 M` | `1970-02-12 h02 M` | Both `hoa_tinh` + `linh_tinh` on same flank (not `flank_split`) | Quarantined `MODERN_HEURISTIC_DO_NOT_ADOPT` -> `QUARANTINED_SCHOOL_PROFILE_REJECTED` |
| `quyen_loc_sinh_phung:1` | `1967-09-15 h18 M` | `1985-02-15 h08 M` | `hoa_quyen` + `hoa_loc` in `menh`, fails J2 M/V brightness (`Lợi ích`) | Disputed stem Tân (`1971-02-25 h00 M`) -> `UNRESOLVED` |
| `sinh_bat_phung_thoi:1` | `1970-01-20 h20 M` | `1970-01-05 h14 M` | `liem_trinh` in `menh`, missing `tuan`/`triet`/`dia_khong` | `markersKnown: false` (`SYNTHETIC_PARTIAL`) -> `UNRESOLVED` (`MARKER_PLACEMENT_MISSING`) |
| `tai_du_tu_cuu:1` | `1970-03-05 h04 M` | `1970-01-12 h10 M` | `vu_khuc` in `menh`, missing `liem_trinh` in `than` | Uncertain calendar -> `not_evaluable` |
| `nhat_sinh_co_ban:1` | `1964-08-26 h21 M` | `1977-12-15 h20 M` | `pha_quan` in `menh@Dần`, fails J2 Hãm (`Đắc địa` vs T1 `H`) | J2 unmarked/overlay seats (`Tý`/`Thân`/`Hợi`, see `w12FormationAuthorityAndBrightness.test.mjs`) -> `UNRESOLVED` |
| `khong_kiep_giap_menh:1` | `1971-10-19 h10 M` | `1970-01-01 h02 M` | `dia_khong` + `dia_kiep` split-flank `menh`, missing `hoa_ky` in `menh` | Disputed stem Canh (`1970-10-05 h10 M`) -> `UNRESOLVED` |
| `loc_ma_boi_an:1` | `1993-06-05 h12 M` | `1961-11-04 h22 M` | `thien_ma` + `thien_tuong` in `menh`, `loc_ton` at CCW (`-1`) instead of CW (`+1`) | Uncertain calendar -> `not_evaluable`; missing Scope-007 authority keys -> fail-closed `null` (see `w12FormationAuthorityAndBrightness.test.mjs`) |

## 4. Remaining Boundaries & Explicit Holds

1. **`P3:formation:tai_loc_giap_ma:1` (`W3-PURE-06-DINGFU-03`) Hold Preserved:** Remains `withheld` with reason `AI_NO_DECISION` in `v3-release.v1.json` and `aiVerification: []` in `ai-release-ledger.json`. Verified unserved across live runtime and HTTP on its positive `ENGINE_CAST` witness (`1988-02-15 h16 M`).
2. **`P3:formation:nhat_nguyet_tat_ach:1` (`W3-GATED-03-COMBO_45`) `tat_ach`-Only Registration Boundary:** While the structural detector `W3-GATED-03-COMBO_45` encodes both `tat_ach` and `menh` anchors (`w1_tongyuan_D.txt:L152` `命宮亦然`), the canonical V3 registration `P3:formation:nhat_nguyet_tat_ach:1` is anchored strictly to `palace: 'tat_ach'`. Verified on `1970-01-05 h06 M` (luminary + Không Vong at `menh` only, absent at `tat_ach`): neither `menh` nor `tat_ach` selection leaks `nhat-nguyet-tat-ach` prose publicly. Extending prose to `menh` would require a separate source-pinned candidate and editorial review.
3. **Historical `W3-DISP-22-DINGGUI_08` vs Additive `W3-DISP-22-DINGGUI_08_V2`:** `scope006FormationReadiness.js` preserves `'dinggui-08'`, `'W3-DISP-22-DINGGUI_08'`, and `'P3:formation:loc_ma_boi_an:1'` mapped to historical `W3-DISP-22-DINGGUI_08`, while resolving `'W3-DISP-22-DINGGUI_08_V2'` via `SCOPE007_ADDITIVE_ROSTER` and `DEF_BY_KEY`. `publicFormationLifecycleFor('W3-DISP-22-DINGGUI_08')` remains `null` while `publicFormationLifecycleFor('W3-DISP-22-DINGGUI_08_V2')` returns `PUBLIC_LIFECYCLE_CLEAN`.
4. **Chart-Route & Legacy Combination Holds:** `POST /api/released-interpretations/v3/chart` keeps `formations: { availability: 'withheld', interpretation: null, method: 'NONE' }` and `synthesis: { availability: 'withheld', interpretation: null, method: 'NONE' }`. Legacy `/api/combinations` and `/api/combinations/match` keep `interpretationReleased: false` with zero catalog prose.
5. **Unresolved External Gates:** `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED`, `expertVerified: false`, `GATE-PLATE-NAJ-03`, `GATE-HIST-AUTH-04`, `OD-RIGHTS-WIKISOURCE-02`, and `OD-SRC-TB-01` remain unchanged.
