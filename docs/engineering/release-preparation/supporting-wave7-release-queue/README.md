# Wave 7 Supporting-Star Release Queue (`PHASE_B_SUPCTX_UNLOCKED_UNREGISTERED`)

> **Status:** `PHASE_B_SUPCTX_UNLOCKED_UNREGISTERED` — Generated from live `v3-release.v1.json`, all 14 Batches A–N manifests, `SA-13` source/rights audit, `SA-14` dependency optimizer, `SA-09` Batch O, and `SA-10` census leads.
> **Governance Invariant:** `promotionAuthorized: false` (full 14-batch pool), `liveAuthorityActive: true` (`authorityUnlockedCount: 103`), `registeredInV3Release: false`, `publication: WITHHELD`. Zero candidate units are registered or released until genuine Owner adoption ([Owner Wave 7 Request](../../../planning/adoption/pending/OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md)), reviewed pins, preflight with zero conflicts, and fresh independent Gemini editorial review (`b3-release-policy/3`).

## 1. Live Baseline & Queue Accounting

| Metric | Live Count / Value | Source / Invariant |
| --- | --- | --- |
| Canonical V3 release artifact | `1151/1162 RELEASED`, `11 WITHHELD` | [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (LF SHA-256 `bea0e1c6ec7b08a037bebdd9a247571107296795c9534cf102998c3ab6c403db`) |
| Supporting V3 contextual baseline | `947/948 RELEASED` across `926/948` cells | `1` `REGISTERED_WITHHELD` (`P2:loc_ton:dien_trach:1`, `HOLD_DO_NOT_SUBMIT`) |
| Prepared Batches A–N pool | `105` cohorts across `100` distinct cells (`0` validation errors) | `52` clean, `53` partial/ext-gated, `130` explicit preflight overlaps |
| Source & rights eligibility (`SA-13` / `b3-release-policy/3`) | `102` policy-eligible (`98` J2 + `4` Wikisource J1) / `3` locator-gated | `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED` (disclosed via `PROVENANCE_NOTE_VI`) |
| Batch O remaining `SOURCE_READY` (`SA-09`) | `12` unprepared cells (`2` `Q1b` INERT specs, `1` D-7, `9` Tân Biên fail-closed) | [`batch-o-remaining-12-source-ready.v1.json`](../supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json) |
| Empirical census ceiling (`SA-10`) | `473/948 SOURCE_RESEARCHED`, `475 NO_SOURCE` unchanged | `12` pending `SET_A_W1_PROMOTION` leads (`expertVerified: false`) |

## 2. Phase A Mutually Exclusive Queue Buckets (`105` Prepared Cohorts)

| Phase A Bucket | Cohorts | Cells (Net-New Over V3) | Policy-Eligible / Gated | Required Contracts | Projected Cells (`SA-14` Wave) |
| --- | ---: | ---: | :---: | --- | --- |
| `WAVE_7_1_SUPCTX_CLEAN_J2` | 20 | 19 (0) | 20 / 0 | `MDC-SUPCTX/1` | 926 -> 926/948 |
| `WAVE_7_2_SUPBR_CLEAN_J2` | 8 | 8 (0) | 8 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1` | 926 -> 926/948 |
| `WAVE_7_3_SUPSET_CLEAN_J2` | 15 | 15 (0) | 15 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPSET/1` | 926 -> 926/948 |
| `WAVE_7_4_SUPGRP_CLEAN_J1_J2` | 6 | 6 (0) | 6 / 0 | `MDC-SUPCTX/1`, `MDC-SUPGRP/1` | 926 -> 926/948 |
| `WAVE_7_5_NON_J2_LOCATOR_GATED` | 3 | 2 (0) | 0 / 3 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPSET/1` | 926 -> 926/948 |
| `WAVE_7_6_OR_BRANCH_PARTIAL_MATCH` | 5 | 5 (0) | 5 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPSET/1` | 926 -> 926/948 |
| `WAVE_7_7_EXT_BLOCKED_FAIL_CLOSED` | 48 | 46 (0) | 48 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1` | 926 -> 926/948 |

## 3. Preflight Cross-Batch Overlaps (`8` Explicit Conflicts, `0` Schema Errors)

Running `preflight-supporting-batches.mjs` across all 14 batches yields `0` validation errors and `8` intentional overlap/exclusion diagnostics that Post-Adoption Fast Lane selection must respect:

- **`MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:3`, `P2:loc_ton:dien_trach:4`): Multiple candidates in mutualExclusionGroup "LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES": P2:loc_ton:dien_trach:2, P2:loc_ton:dien_trach:3, P2:loc_ton:dien_trach:4
- **`NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`** on `huu_bat:tai_bach` (`P2:huu_bat:tai_bach:1`, `P2:huu_bat:tai_bach:2`): Non-disjoint candidates P2:huu_bat:tai_bach:1 vs P2:huu_bat:tai_bach:2 on huu_bat:tai_bach (docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:655): predicates lack complementary exclusion leaves on shared source clause
- **`NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:4`): Non-disjoint candidates P2:loc_ton:dien_trach:2 vs P2:loc_ton:dien_trach:4 on loc_ton:dien_trach (docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:783): both evaluate to MATCH on witness P2:loc_ton:dien_trach:2:positive
- **`NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`** on `ta_phu:tai_bach` (`P2:ta_phu:tai_bach:1`, `P2:ta_phu:tai_bach:2`): Non-disjoint candidates P2:ta_phu:tai_bach:1 vs P2:ta_phu:tai_bach:2 on ta_phu:tai_bach (docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:655): predicates lack complementary exclusion leaves on shared source clause
- **`V3_REGISTERED_WITHHELD_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:1`, `P2:loc_ton:dien_trach:2`): Cell "loc_ton:dien_trach" already has REGISTERED_WITHHELD unit "P2:loc_ton:dien_trach:1" in v3-release.v1.json (declared supersedes)
- **`V3_REGISTERED_WITHHELD_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:1`, `P2:loc_ton:dien_trach:3`): Cell "loc_ton:dien_trach" already has REGISTERED_WITHHELD unit "P2:loc_ton:dien_trach:1" in v3-release.v1.json (declared supersedes)
- **`V3_REGISTERED_WITHHELD_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:1`, `P2:loc_ton:dien_trach:4`): Cell "loc_ton:dien_trach" already has REGISTERED_WITHHELD unit "P2:loc_ton:dien_trach:1" in v3-release.v1.json (declared supersedes)
- **`V3_RELEASED_CELL_OVERLAP`** on `da_la:phuc_duc` (`P2:da_la:phuc_duc:1`, `P2:da_la:phuc_duc:2`): Cell "da_la:phuc_duc" already has RELEASED unit "P2:da_la:phuc_duc:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `da_la:phuc_duc` (`P2:da_la:phuc_duc:1`, `P2:da_la:phuc_duc:3`): Cell "da_la:phuc_duc" already has RELEASED unit "P2:da_la:phuc_duc:3" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `da_la:phuc_duc` (`P2:da_la:phuc_duc:1`, `P2:da_la:phuc_duc:4`): Cell "da_la:phuc_duc" already has RELEASED unit "P2:da_la:phuc_duc:4" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `da_la:tai_bach` (`P2:da_la:tai_bach:1`, `P2:da_la:tai_bach:2`): Cell "da_la:tai_bach" already has RELEASED unit "P2:da_la:tai_bach:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `da_la:tai_bach` (`P2:da_la:tai_bach:1`, `P2:da_la:tai_bach:3`): Cell "da_la:tai_bach" already has RELEASED unit "P2:da_la:tai_bach:3" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `dia_kiep:menh` (`P2:dia_kiep:menh:1`, `P2:dia_kiep:menh:2`): Cell "dia_kiep:menh" already has RELEASED unit "P2:dia_kiep:menh:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `huu_bat:tai_bach` (`P2:huu_bat:tai_bach:1`, `P2:huu_bat:tai_bach:2`): Cell "huu_bat:tai_bach" already has RELEASED unit "P2:huu_bat:tai_bach:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `huu_bat:tai_bach` (`P2:huu_bat:tai_bach:1`, `P2:huu_bat:tai_bach:2`): Cell "huu_bat:tai_bach" already has RELEASED unit "P2:huu_bat:tai_bach:1" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `kinh_duong:phuc_duc` (`P2:kinh_duong:phuc_duc:1`, `P2:kinh_duong:phuc_duc:2`): Cell "kinh_duong:phuc_duc" already has RELEASED unit "P2:kinh_duong:phuc_duc:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `kinh_duong:phuc_duc` (`P2:kinh_duong:phuc_duc:1`, `P2:kinh_duong:phuc_duc:3`): Cell "kinh_duong:phuc_duc" already has RELEASED unit "P2:kinh_duong:phuc_duc:3" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `kinh_duong:phuc_duc` (`P2:kinh_duong:phuc_duc:1`, `P2:kinh_duong:phuc_duc:4`): Cell "kinh_duong:phuc_duc" already has RELEASED unit "P2:kinh_duong:phuc_duc:4" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `kinh_duong:thien_di` (`P2:kinh_duong:thien_di:1`, `P2:kinh_duong:thien_di:2`): Cell "kinh_duong:thien_di" already has RELEASED unit "P2:kinh_duong:thien_di:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `kinh_duong:thien_di` (`P2:kinh_duong:thien_di:1`, `P2:kinh_duong:thien_di:3`): Cell "kinh_duong:thien_di" already has RELEASED unit "P2:kinh_duong:thien_di:3" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `linh_tinh:thien_di` (`P2:linh_tinh:thien_di:1`, `P2:linh_tinh:thien_di:2`): Cell "linh_tinh:thien_di" already has RELEASED unit "P2:linh_tinh:thien_di:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:3`): Cell "loc_ton:dien_trach" already has RELEASED unit "P2:loc_ton:dien_trach:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:4`): Cell "loc_ton:dien_trach" already has RELEASED unit "P2:loc_ton:dien_trach:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `ta_phu:tai_bach` (`P2:ta_phu:tai_bach:1`, `P2:ta_phu:tai_bach:2`): Cell "ta_phu:tai_bach" already has RELEASED unit "P2:ta_phu:tai_bach:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `ta_phu:tai_bach` (`P2:ta_phu:tai_bach:1`, `P2:ta_phu:tai_bach:2`): Cell "ta_phu:tai_bach" already has RELEASED unit "P2:ta_phu:tai_bach:1" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `thien_ma:phu_the` (`P2:thien_ma:phu_the:1`, `P2:thien_ma:phu_the:2`): Cell "thien_ma:phu_the" already has RELEASED unit "P2:thien_ma:phu_the:1" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `van_khuc:no_boc` (`P2:van_khuc:no_boc:1`, `P2:van_khuc:no_boc:2`): Cell "van_khuc:no_boc" already has RELEASED unit "P2:van_khuc:no_boc:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `van_khuc:no_boc` (`P2:van_khuc:no_boc:1`, `P2:van_khuc:no_boc:3`): Cell "van_khuc:no_boc" already has RELEASED unit "P2:van_khuc:no_boc:3" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `van_khuc:quan_loc` (`P2:van_khuc:quan_loc:1`, `P2:van_khuc:quan_loc:2`): Cell "van_khuc:quan_loc" already has RELEASED unit "P2:van_khuc:quan_loc:2" in v3-release.v1.json
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `da_la:dien_trach` (`P2:da_la:dien_trach:1`): unitId "P2:da_la:dien_trach:1" (v3u-UDI6ZGFfbGE6ZGllbl90cmFjaDox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `da_la:menh` (`P2:da_la:menh:1`): unitId "P2:da_la:menh:1" (v3u-UDI6ZGFfbGE6bWVuaDox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `da_la:no_boc` (`P2:da_la:no_boc:1`): unitId "P2:da_la:no_boc:1" (v3u-UDI6ZGFfbGE6bm9fYm9jOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `da_la:phuc_duc` (`P2:da_la:phuc_duc:1`): unitId "P2:da_la:phuc_duc:1" (v3u-UDI6ZGFfbGE6cGh1Y19kdWM6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `da_la:quan_loc` (`P2:da_la:quan_loc:1`): unitId "P2:da_la:quan_loc:1" (v3u-UDI6ZGFfbGE6cXVhbl9sb2M6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `da_la:tai_bach` (`P2:da_la:tai_bach:1`): unitId "P2:da_la:tai_bach:1" (v3u-UDI6ZGFfbGE6dGFpX2JhY2g6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `da_la:thien_di` (`P2:da_la:thien_di:1`): unitId "P2:da_la:thien_di:1" (v3u-UDI6ZGFfbGE6dGhpZW5fZGk6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `dia_khong:menh` (`P2:dia_khong:menh:1`): unitId "P2:dia_khong:menh:1" (v3u-UDI6ZGlhX2tob25nOm1lbmg6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `hoa_tinh:dien_trach` (`P2:hoa_tinh:dien_trach:1`): unitId "P2:hoa_tinh:dien_trach:1" (v3u-UDI6aG9hX3Rpbmg6ZGllbl90cmFjaDox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `hoa_tinh:huynh_de` (`P2:hoa_tinh:huynh_de:1`): unitId "P2:hoa_tinh:huynh_de:1" (v3u-UDI6aG9hX3Rpbmg6aHV5bmhfZGU6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `hoa_tinh:menh` (`P2:hoa_tinh:menh:1`): unitId "P2:hoa_tinh:menh:1" (v3u-UDI6aG9hX3Rpbmg6bWVuaDox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `hoa_tinh:no_boc` (`P2:hoa_tinh:no_boc:1`): unitId "P2:hoa_tinh:no_boc:1" (v3u-UDI6aG9hX3Rpbmg6bm9fYm9jOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `hoa_tinh:phu_mau` (`P2:hoa_tinh:phu_mau:1`): unitId "P2:hoa_tinh:phu_mau:1" (v3u-UDI6aG9hX3Rpbmg6cGh1X21hdTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `hoa_tinh:quan_loc` (`P2:hoa_tinh:quan_loc:1`): unitId "P2:hoa_tinh:quan_loc:1" (v3u-UDI6aG9hX3Rpbmg6cXVhbl9sb2M6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `hoa_tinh:tai_bach` (`P2:hoa_tinh:tai_bach:1`): unitId "P2:hoa_tinh:tai_bach:1" (v3u-UDI6aG9hX3Rpbmg6dGFpX2JhY2g6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `hoa_tinh:thien_di` (`P2:hoa_tinh:thien_di:1`): unitId "P2:hoa_tinh:thien_di:1" (v3u-UDI6aG9hX3Rpbmg6dGhpZW5fZGk6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `hoa_tinh:tu_tuc` (`P2:hoa_tinh:tu_tuc:1`): unitId "P2:hoa_tinh:tu_tuc:1" (v3u-UDI6aG9hX3Rpbmg6dHVfdHVjOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:huynh_de` (`P2:huu_bat:huynh_de:1`): unitId "P2:huu_bat:huynh_de:1" (v3u-UDI6aHV1X2JhdDpodXluaF9kZTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:menh` (`P2:huu_bat:menh:1`): unitId "P2:huu_bat:menh:1" (v3u-UDI6aHV1X2JhdDptZW5oOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:no_boc` (`P2:huu_bat:no_boc:1`): unitId "P2:huu_bat:no_boc:1" (v3u-UDI6aHV1X2JhdDpub19ib2M6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:phu_mau` (`P2:huu_bat:phu_mau:1`): unitId "P2:huu_bat:phu_mau:1" (v3u-UDI6aHV1X2JhdDpwaHVfbWF1OjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:phu_the` (`P2:huu_bat:phu_the:1`): unitId "P2:huu_bat:phu_the:1" (v3u-UDI6aHV1X2JhdDpwaHVfdGhlOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:phuc_duc` (`P2:huu_bat:phuc_duc:1`): unitId "P2:huu_bat:phuc_duc:1" (v3u-UDI6aHV1X2JhdDpwaHVjX2R1Yzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:quan_loc` (`P2:huu_bat:quan_loc:1`): unitId "P2:huu_bat:quan_loc:1" (v3u-UDI6aHV1X2JhdDpxdWFuX2xvYzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:tai_bach` (`P2:huu_bat:tai_bach:1`): unitId "P2:huu_bat:tai_bach:1" (v3u-UDI6aHV1X2JhdDp0YWlfYmFjaDox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:tai_bach` (`P2:huu_bat:tai_bach:2`): unitId "P2:huu_bat:tai_bach:2" (v3u-UDI6aHV1X2JhdDp0YWlfYmFjaDoy) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:tat_ach` (`P2:huu_bat:tat_ach:1`): unitId "P2:huu_bat:tat_ach:1" (v3u-UDI6aHV1X2JhdDp0YXRfYWNoOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:thien_di` (`P2:huu_bat:thien_di:1`): unitId "P2:huu_bat:thien_di:1" (v3u-UDI6aHV1X2JhdDp0aGllbl9kaTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:tu_tuc` (`P2:huu_bat:tu_tuc:1`): unitId "P2:huu_bat:tu_tuc:1" (v3u-UDI6aHV1X2JhdDp0dV90dWM6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `kinh_duong:dien_trach` (`P2:kinh_duong:dien_trach:1`): unitId "P2:kinh_duong:dien_trach:1" (v3u-UDI6a2luaF9kdW9uZzpkaWVuX3RyYWNoOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `kinh_duong:menh` (`P2:kinh_duong:menh:1`): unitId "P2:kinh_duong:menh:1" (v3u-UDI6a2luaF9kdW9uZzptZW5oOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `kinh_duong:no_boc` (`P2:kinh_duong:no_boc:1`): unitId "P2:kinh_duong:no_boc:1" (v3u-UDI6a2luaF9kdW9uZzpub19ib2M6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `kinh_duong:phu_mau` (`P2:kinh_duong:phu_mau:1`): unitId "P2:kinh_duong:phu_mau:1" (v3u-UDI6a2luaF9kdW9uZzpwaHVfbWF1OjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `kinh_duong:phuc_duc` (`P2:kinh_duong:phuc_duc:1`): unitId "P2:kinh_duong:phuc_duc:1" (v3u-UDI6a2luaF9kdW9uZzpwaHVjX2R1Yzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `kinh_duong:quan_loc` (`P2:kinh_duong:quan_loc:1`): unitId "P2:kinh_duong:quan_loc:1" (v3u-UDI6a2luaF9kdW9uZzpxdWFuX2xvYzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `kinh_duong:tai_bach` (`P2:kinh_duong:tai_bach:1`): unitId "P2:kinh_duong:tai_bach:1" (v3u-UDI6a2luaF9kdW9uZzp0YWlfYmFjaDox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `kinh_duong:tat_ach` (`P2:kinh_duong:tat_ach:1`): unitId "P2:kinh_duong:tat_ach:1" (v3u-UDI6a2luaF9kdW9uZzp0YXRfYWNoOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `kinh_duong:thien_di` (`P2:kinh_duong:thien_di:1`): unitId "P2:kinh_duong:thien_di:1" (v3u-UDI6a2luaF9kdW9uZzp0aGllbl9kaTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `linh_tinh:dien_trach` (`P2:linh_tinh:dien_trach:1`): unitId "P2:linh_tinh:dien_trach:1" (v3u-UDI6bGluaF90aW5oOmRpZW5fdHJhY2g6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `linh_tinh:huynh_de` (`P2:linh_tinh:huynh_de:1`): unitId "P2:linh_tinh:huynh_de:1" (v3u-UDI6bGluaF90aW5oOmh1eW5oX2RlOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `linh_tinh:menh` (`P2:linh_tinh:menh:1`): unitId "P2:linh_tinh:menh:1" (v3u-UDI6bGluaF90aW5oOm1lbmg6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `linh_tinh:no_boc` (`P2:linh_tinh:no_boc:1`): unitId "P2:linh_tinh:no_boc:1" (v3u-UDI6bGluaF90aW5oOm5vX2JvYzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `linh_tinh:phuc_duc` (`P2:linh_tinh:phuc_duc:1`): unitId "P2:linh_tinh:phuc_duc:1" (v3u-UDI6bGluaF90aW5oOnBodWNfZHVjOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `linh_tinh:quan_loc` (`P2:linh_tinh:quan_loc:1`): unitId "P2:linh_tinh:quan_loc:1" (v3u-UDI6bGluaF90aW5oOnF1YW5fbG9jOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `linh_tinh:tai_bach` (`P2:linh_tinh:tai_bach:1`): unitId "P2:linh_tinh:tai_bach:1" (v3u-UDI6bGluaF90aW5oOnRhaV9iYWNoOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `linh_tinh:thien_di` (`P2:linh_tinh:thien_di:1`): unitId "P2:linh_tinh:thien_di:1" (v3u-UDI6bGluaF90aW5oOnRoaWVuX2RpOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `linh_tinh:tu_tuc` (`P2:linh_tinh:tu_tuc:1`): unitId "P2:linh_tinh:tu_tuc:1" (v3u-UDI6bGluaF90aW5oOnR1X3R1Yzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`): unitId "P2:loc_ton:dien_trach:2" (v3u-UDI6bG9jX3RvbjpkaWVuX3RyYWNoOjI) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:huynh_de` (`P2:loc_ton:huynh_de:1`): unitId "P2:loc_ton:huynh_de:1" (v3u-UDI6bG9jX3RvbjpodXluaF9kZTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:menh` (`P2:loc_ton:menh:1`): unitId "P2:loc_ton:menh:1" (v3u-UDI6bG9jX3RvbjptZW5oOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:no_boc` (`P2:loc_ton:no_boc:1`): unitId "P2:loc_ton:no_boc:1" (v3u-UDI6bG9jX3Rvbjpub19ib2M6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:phu_mau` (`P2:loc_ton:phu_mau:1`): unitId "P2:loc_ton:phu_mau:1" (v3u-UDI6bG9jX3RvbjpwaHVfbWF1OjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:phu_the` (`P2:loc_ton:phu_the:1`): unitId "P2:loc_ton:phu_the:1" (v3u-UDI6bG9jX3RvbjpwaHVfdGhlOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:phuc_duc` (`P2:loc_ton:phuc_duc:1`): unitId "P2:loc_ton:phuc_duc:1" (v3u-UDI6bG9jX3RvbjpwaHVjX2R1Yzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:quan_loc` (`P2:loc_ton:quan_loc:1`): unitId "P2:loc_ton:quan_loc:1" (v3u-UDI6bG9jX3RvbjpxdWFuX2xvYzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:tai_bach` (`P2:loc_ton:tai_bach:1`): unitId "P2:loc_ton:tai_bach:1" (v3u-UDI6bG9jX3Rvbjp0YWlfYmFjaDox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:tat_ach` (`P2:loc_ton:tat_ach:1`): unitId "P2:loc_ton:tat_ach:1" (v3u-UDI6bG9jX3Rvbjp0YXRfYWNoOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:thien_di` (`P2:loc_ton:thien_di:1`): unitId "P2:loc_ton:thien_di:1" (v3u-UDI6bG9jX3Rvbjp0aGllbl9kaTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:tu_tuc` (`P2:loc_ton:tu_tuc:1`): unitId "P2:loc_ton:tu_tuc:1" (v3u-UDI6bG9jX3Rvbjp0dV90dWM6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:dien_trach` (`P2:ta_phu:dien_trach:1`): unitId "P2:ta_phu:dien_trach:1" (v3u-UDI6dGFfcGh1OmRpZW5fdHJhY2g6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:huynh_de` (`P2:ta_phu:huynh_de:1`): unitId "P2:ta_phu:huynh_de:1" (v3u-UDI6dGFfcGh1Omh1eW5oX2RlOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:menh` (`P2:ta_phu:menh:1`): unitId "P2:ta_phu:menh:1" (v3u-UDI6dGFfcGh1Om1lbmg6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:no_boc` (`P2:ta_phu:no_boc:1`): unitId "P2:ta_phu:no_boc:1" (v3u-UDI6dGFfcGh1Om5vX2JvYzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:phu_mau` (`P2:ta_phu:phu_mau:1`): unitId "P2:ta_phu:phu_mau:1" (v3u-UDI6dGFfcGh1OnBodV9tYXU6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:phu_the` (`P2:ta_phu:phu_the:1`): unitId "P2:ta_phu:phu_the:1" (v3u-UDI6dGFfcGh1OnBodV90aGU6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:phuc_duc` (`P2:ta_phu:phuc_duc:1`): unitId "P2:ta_phu:phuc_duc:1" (v3u-UDI6dGFfcGh1OnBodWNfZHVjOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:quan_loc` (`P2:ta_phu:quan_loc:1`): unitId "P2:ta_phu:quan_loc:1" (v3u-UDI6dGFfcGh1OnF1YW5fbG9jOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:tai_bach` (`P2:ta_phu:tai_bach:1`): unitId "P2:ta_phu:tai_bach:1" (v3u-UDI6dGFfcGh1OnRhaV9iYWNoOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:tai_bach` (`P2:ta_phu:tai_bach:2`): unitId "P2:ta_phu:tai_bach:2" (v3u-UDI6dGFfcGh1OnRhaV9iYWNoOjI) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:tat_ach` (`P2:ta_phu:tat_ach:1`): unitId "P2:ta_phu:tat_ach:1" (v3u-UDI6dGFfcGh1OnRhdF9hY2g6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:thien_di` (`P2:ta_phu:thien_di:1`): unitId "P2:ta_phu:thien_di:1" (v3u-UDI6dGFfcGh1OnRoaWVuX2RpOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:tu_tuc` (`P2:ta_phu:tu_tuc:1`): unitId "P2:ta_phu:tu_tuc:1" (v3u-UDI6dGFfcGh1OnR1X3R1Yzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `thien_hu:menh` (`P2:thien_hu:menh:1`): unitId "P2:thien_hu:menh:1" (v3u-UDI6dGhpZW5faHU6bWVuaDox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `thien_hu:phu_mau` (`P2:thien_hu:phu_mau:1`): unitId "P2:thien_hu:phu_mau:1" (v3u-UDI6dGhpZW5faHU6cGh1X21hdTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `thien_khoc:menh` (`P2:thien_khoc:menh:1`): unitId "P2:thien_khoc:menh:1" (v3u-UDI6dGhpZW5fa2hvYzptZW5oOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `thien_khoc:phu_mau` (`P2:thien_khoc:phu_mau:1`): unitId "P2:thien_khoc:phu_mau:1" (v3u-UDI6dGhpZW5fa2hvYzpwaHVfbWF1OjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `thien_ma:phu_the` (`P2:thien_ma:phu_the:1`): unitId "P2:thien_ma:phu_the:1" (v3u-UDI6dGhpZW5fbWE6cGh1X3RoZTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:dien_trach` (`P2:van_khuc:dien_trach:1`): unitId "P2:van_khuc:dien_trach:1" (v3u-UDI6dmFuX2todWM6ZGllbl90cmFjaDox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:huynh_de` (`P2:van_khuc:huynh_de:1`): unitId "P2:van_khuc:huynh_de:1" (v3u-UDI6dmFuX2todWM6aHV5bmhfZGU6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:menh` (`P2:van_khuc:menh:1`): unitId "P2:van_khuc:menh:1" (v3u-UDI6dmFuX2todWM6bWVuaDox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:no_boc` (`P2:van_khuc:no_boc:1`): unitId "P2:van_khuc:no_boc:1" (v3u-UDI6dmFuX2todWM6bm9fYm9jOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:phu_mau` (`P2:van_khuc:phu_mau:1`): unitId "P2:van_khuc:phu_mau:1" (v3u-UDI6dmFuX2todWM6cGh1X21hdTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:phu_the` (`P2:van_khuc:phu_the:1`): unitId "P2:van_khuc:phu_the:1" (v3u-UDI6dmFuX2todWM6cGh1X3RoZTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:phuc_duc` (`P2:van_khuc:phuc_duc:1`): unitId "P2:van_khuc:phuc_duc:1" (v3u-UDI6dmFuX2todWM6cGh1Y19kdWM6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:quan_loc` (`P2:van_khuc:quan_loc:1`): unitId "P2:van_khuc:quan_loc:1" (v3u-UDI6dmFuX2todWM6cXVhbl9sb2M6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:tai_bach` (`P2:van_khuc:tai_bach:1`): unitId "P2:van_khuc:tai_bach:1" (v3u-UDI6dmFuX2todWM6dGFpX2JhY2g6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:tat_ach` (`P2:van_khuc:tat_ach:1`): unitId "P2:van_khuc:tat_ach:1" (v3u-UDI6dmFuX2todWM6dGF0X2FjaDox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:thien_di` (`P2:van_khuc:thien_di:1`): unitId "P2:van_khuc:thien_di:1" (v3u-UDI6dmFuX2todWM6dGhpZW5fZGk6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:tu_tuc` (`P2:van_khuc:tu_tuc:1`): unitId "P2:van_khuc:tu_tuc:1" (v3u-UDI6dmFuX2todWM6dHVfdHVjOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:dien_trach` (`P2:van_xuong:dien_trach:1`): unitId "P2:van_xuong:dien_trach:1" (v3u-UDI6dmFuX3h1b25nOmRpZW5fdHJhY2g6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:huynh_de` (`P2:van_xuong:huynh_de:1`): unitId "P2:van_xuong:huynh_de:1" (v3u-UDI6dmFuX3h1b25nOmh1eW5oX2RlOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:menh` (`P2:van_xuong:menh:1`): unitId "P2:van_xuong:menh:1" (v3u-UDI6dmFuX3h1b25nOm1lbmg6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:no_boc` (`P2:van_xuong:no_boc:1`): unitId "P2:van_xuong:no_boc:1" (v3u-UDI6dmFuX3h1b25nOm5vX2JvYzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:phu_mau` (`P2:van_xuong:phu_mau:1`): unitId "P2:van_xuong:phu_mau:1" (v3u-UDI6dmFuX3h1b25nOnBodV9tYXU6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:phu_the` (`P2:van_xuong:phu_the:1`): unitId "P2:van_xuong:phu_the:1" (v3u-UDI6dmFuX3h1b25nOnBodV90aGU6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:phuc_duc` (`P2:van_xuong:phuc_duc:1`): unitId "P2:van_xuong:phuc_duc:1" (v3u-UDI6dmFuX3h1b25nOnBodWNfZHVjOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:quan_loc` (`P2:van_xuong:quan_loc:1`): unitId "P2:van_xuong:quan_loc:1" (v3u-UDI6dmFuX3h1b25nOnF1YW5fbG9jOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:tai_bach` (`P2:van_xuong:tai_bach:1`): unitId "P2:van_xuong:tai_bach:1" (v3u-UDI6dmFuX3h1b25nOnRhaV9iYWNoOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:tat_ach` (`P2:van_xuong:tat_ach:1`): unitId "P2:van_xuong:tat_ach:1" (v3u-UDI6dmFuX3h1b25nOnRhdF9hY2g6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:thien_di` (`P2:van_xuong:thien_di:1`): unitId "P2:van_xuong:thien_di:1" (v3u-UDI6dmFuX3h1b25nOnRoaWVuX2RpOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:tu_tuc` (`P2:van_xuong:tu_tuc:1`): unitId "P2:van_xuong:tu_tuc:1" (v3u-UDI6dmFuX3h1b25nOnR1X3R1Yzox) already exists in v3-release.v1.json with publication="released"

## 4. Machine-Readable Artifact & Verifier

- Generated Queue Artifact: [`wave7-release-queue.generated.json`](./wave7-release-queue.generated.json)
- Generator & Drift Check CLI: [`scripts/release/build-wave7-supporting-queue.mjs`](../../../../scripts/release/build-wave7-supporting-queue.mjs) (`--write` / `--check`)
- Owner Decision Action Package: [`OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md`](../../../planning/adoption/pending/OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md)
