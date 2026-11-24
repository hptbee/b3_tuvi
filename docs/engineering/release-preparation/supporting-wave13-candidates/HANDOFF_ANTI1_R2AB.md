# Anti 2 -> Anti 1 Handoff Package — Wave 13 Batches `R2A` & `R2B` (12 Net-New Cells)

1. **Batch IDs & Package Digests:**
   - `batch-r2a-w1-palace-and-axis` (`7` cells): `packageSha256 = a5591f837bc3676bb49955a983e0864b5f1183c53e1d9d6fb913d9f36b846c78`
   - `batch-r2b-qing-taizuo-and-dauquan` (`5` cells): `packageSha256 = 8ed7468275d471b9fd111d6ada4ff14e6203458f146311f827605051bbe25ea6`
   - Upstream discovery manifest: [`wave13-supporting-source-discoveries.v1.json`](../supporting-wave13-source-expansion/wave13-supporting-source-discoveries.v1.json) (`packageSha256 = 9658d9cc6e8584498f8e1d9ae49f6e2f2aa4ce3ba4e47421767238441c1dee4c`)
2. **Unit IDs (`12`):** `P2:thien_la:menh:1`, `P2:dia_vong:menh:1`, `P2:thai_tue:tai_bach:1`, `P2:thai_tue:quan_loc:1`, `P2:thien_khoi:thien_di:1`, `P2:thien_viet:thien_di:1`, `P2:hong_loan:phu_the:1`, `P2:tam_thai:menh:1`, `P2:bat_toa:menh:1`, `P2:tam_thai:quan_loc:1`, `P2:bat_toa:tu_tuc:1`, `P2:dau_quan:menh:1`.
3. **Net-New Distinct Cells:** `12` (`0` overlap with `178` baseline, `38` Wave 12, or `43` barred/quarantined/unreachable; pipeline `216 -> 228 / 948`).
4. **Verified Source Passages & Digests:** All 12 candidates bind verbatim on-disk LF spans (`fileLfSha256`, `lineSha256`, `clauseSha256`) across Ming NAJ `W1` (`w1_dingju_C.txt`, `w1_tongyuan_E.txt`, `w1_gusui_F.txt`), Qing Q&A (`qa-ziwei-excerpt.txt`, `qa-duong-excerpt.txt`), and SHA-1-verified bounded Wikisource excerpts (`ws-toan-thu-wave13-excerpts.txt`).
5. **School Disagreements & Edition Variants:** Preserved explicitly on `thien_la:menh` / `dia_vong:menh` (Ming `辰休戌囚` vs Qing abbreviated line), `hong_loan:phu_the` (Ming `[喪/喜]其[妻?]` gutter uncertainty vs Qing `丧其妻`), and `bat_toa:tu_tuc` (Qing-only solo `八座` awaiting Ming collation). Zero *Tân Biên* (`OD-SRC-TB-01`), *Trung Châu*, or `DZ1485` contamination.
6. **Semantic Predicates:** Every unit encodes `star_present(palace, starId)` + explicit fail-closed `op: "unresolved"` leaf with `selfExclusionApplied: true`.
7. **`ENGINE_CAST` Witnesses:** `24` numeric server-cast controls (`12` `hostUnresolved` -> `UNRESOLVED`, `12` `negative` -> `NO_MATCH`), validated via `validateChartInput` + `evaluateSupportingPendingUnit`.
8. **Rights & Authenticity Status:** `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`.
9. **Required Domain Decisions:** `MDC-SUPCTX/1#SUP-ZONE` (active in V2 base), `MDC-SUPGRP/1#SUP-GRP` (INERT), plus open gates `GATE-PLATE-NAJ-03`, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-BRANCH-LOCUS-LAVONG-06`, `GATE-D7-TEMPORAL-SCOPE-07`, `GATE-BAT-TOA-SOLO-COLLATION-08`, and `OD-SUP-THAN-01`.
10. **Independent Verification Verdict:** Phase E Independent Read-Only Evidence Verifier: **`VERDICT: PASS`** (`12/12` verified, all mandatory caveats enforced).
11. **Release-Readiness Classification:** `TIER_2_EXT_BLOCKER_GATED` — `PENDING_CONTRACT_AND_EXT_BLOCKER_ADOPTION_INERT` (`0` ready for immediate public release; `0` registered or released by Anti 2).
12. **Remaining Blockers:** Owner adoption of `MDC-SUPGRP/1`, `MDC-D7/1` temporal rules, fixed-branch La Võng ruling, `OD-SUP-THAN-01`, human paleographic sign-off on `NAJ W1` plates, Wikisource rights gate, and subsequent independent `gemini-4-carbon-high` editorial review.

## Per-Unit Summary Table

| # | Unit ID | Cell | Clause SHA | Polarity | Required Decisions | Extra Blocked Operands |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `P2:thien_la:menh:1` | `thien_la:menh` | `746754e4387e` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE` | `BRANCH_THIN_TUAT_LA_VONG_DISJUNCTION; CHAO_ZONE_OCCUPY_VS_FACE; COSTAR_TU_VI_PHA_QUAN_AND_KINH_DUONG_TEMPORAL_SPLIT; LA_VONG_BRANCH_LOCUS_VS_STAR_ENTITY` |
| 2 | `P2:dia_vong:menh:1` | `dia_vong:menh` | `746754e4387e` | `UNFAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE` | `BRANCH_THIN_TUAT_LA_VONG_DISJUNCTION; CHAO_ZONE_OCCUPY_VS_FACE; COSTAR_TU_VI_PHA_QUAN_AND_KINH_DUONG_TEMPORAL_SPLIT; LA_VONG_BRANCH_LOCUS_VS_STAR_ENTITY` |
| 3 | `P2:thai_tue:tai_bach:1` | `thai_tue:tai_bach` | `cd1c4709fc85` | `MIXED` | `MDC-SUPCTX/1#SUP-ZONE` | `COMPOUND_THREE_PALACE_THIEN_DI_TAI_BACH_QUAN_LOC; HUALU_KE_QUAN_COMBINATOR; JUJI_YOU_MENH_PREREQUISITE; TEMPORAL_NATAL_VS_LIUNIAN_TAISUI` |
| 4 | `P2:thai_tue:quan_loc:1` | `thai_tue:quan_loc` | `cd1c4709fc85` | `MIXED` | `MDC-SUPCTX/1#SUP-ZONE` | `COMPOUND_THREE_PALACE_THIEN_DI_TAI_BACH_QUAN_LOC; HUALU_KE_QUAN_COMBINATOR; JUJI_YOU_MENH_PREREQUISITE; TEMPORAL_NATAL_VS_LIUNIAN_TAISUI` |
| 5 | `P2:thien_khoi:thien_di:1` | `thien_khoi:thien_di` | `d03c6dea336b` | `FAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `GENG_HUI_JIHUA_ENHANCER_OR_PREREQUISITE; OD_SUP_THAN_01_SHENMING_DUIGONG_SCOPE; ZUOGUI_XIANGGUI_OPPOSITE_THIEN_VIET_AT_MENH` |
| 6 | `P2:thien_viet:thien_di:1` | `thien_viet:thien_di` | `d03c6dea336b` | `FAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `GENG_HUI_JIHUA_ENHANCER_OR_PREREQUISITE; OD_SUP_THAN_01_SHENMING_DUIGONG_SCOPE; ZUOGUI_XIANGGUI_OPPOSITE_THIEN_KHOI_AT_MENH` |
| 7 | `P2:hong_loan:phu_the:1` | `hong_loan:phu_the` | `4989eb116b5a` | `MIXED` | `MDC-SUPCTX/1#SUP-ZONE` | `MARRIAGE_VERSE_VS_EXPLICIT_PHU_THE_SCOPE; OPPOSITE_HONG_HY_AGE_THRESHOLD_30_50; W1_FOLIO_UNCERTAIN_VARIANT_TEXT` |
| 8 | `P2:tam_thai:menh:1` | `tam_thai:menh` | `0b5b0833373c` | `FAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COHOST_AND_BRIGHTNESS_PREREQUISITES; PAIR_TAM_THAI_BAT_TOA_DEPENDENCY` |
| 9 | `P2:bat_toa:menh:1` | `bat_toa:menh` | `0b5b0833373c` | `FAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `COHOST_AND_BRIGHTNESS_PREREQUISITES; PAIR_TAM_THAI_BAT_TOA_DEPENDENCY` |
| 10 | `P2:tam_thai:quan_loc:1` | `tam_thai:quan_loc` | `e8ac6f860b1c` | `FAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `KUIYUE_SANTAI_HUI_JIXING_COMBINATOR; ZIWEI_COHOST_AND_QUAN_LOC_SHEN_MING_SCOPE` |
| 11 | `P2:bat_toa:tu_tuc:1` | `bat_toa:tu_tuc` | `ba4b6c50b8a3` | `FAVOURABLE` | `MDC-SUPCTX/1#SUP-ZONE, MDC-SUPGRP/1#SUP-GRP` | `BAT_TOA_SOLO_VS_PAIR_AND_MING_COLLATION; THAI_DUONG_COHOST_AND_MIAOWANG_PREREQUISITE` |
| 12 | `P2:dau_quan:menh:1` | `dau_quan:menh` | `503e9b678de2` | `MIXED` | `MDC-SUPCTX/1#SUP-ZONE` | `D7_TEMPORAL_DAU_QUAN_OVERPASS_SCOPE; GENERAL_TRANSIT_RULE_AT_END_OF_MENH_SECTION` |
