# Wave 7 Supporting-Star Release Queue (`PHASE_B_SUPCTX_UNLOCKED_UNREGISTERED`)

> **Status:** `PHASE_B_SUPCTX_UNLOCKED_UNREGISTERED` — Generated from live `v3-release.v1.json`, all 14 Batches A–N manifests, `SA-13` source/rights audit, `SA-14` dependency optimizer, `SA-09` Batch O, and `SA-10` census leads.
> **Governance Invariant:** `promotionAuthorized: false` (full 14-batch pool), `liveAuthorityActive: true` (`authorityUnlockedCount: 28`), `registeredInV3Release: false`, `publication: WITHHELD`. Zero candidate units are registered or released until genuine Owner adoption ([Owner Wave 7 Request](../../../planning/adoption/pending/OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md)), reviewed pins, preflight with zero conflicts, and fresh independent Gemini editorial review (`b3-release-policy/3`).

## 1. Live Baseline & Queue Accounting

| Metric | Live Count / Value | Source / Invariant |
| --- | --- | --- |
| Canonical V3 release artifact | `237/248 RELEASED`, `11 WITHHELD` | [`v3-release.v1.json`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (LF SHA-256 `2ca7029ba07d82b74f0b1fe620564dc507a19c7f6b11ce5996310c4697862201`) |
| Supporting V3 contextual baseline | `34/35 RELEASED` across `33/948` cells | `1` `REGISTERED_WITHHELD` (`P2:loc_ton:dien_trach:1`, `HOLD_DO_NOT_SUBMIT`) |
| Prepared Batches A–N pool | `105` cohorts across `100` distinct cells (`0` validation errors) | `52` clean, `53` partial/ext-gated, `29` explicit preflight overlaps |
| Source & rights eligibility (`SA-13` / `b3-release-policy/3`) | `102` policy-eligible (`98` J2 + `4` Wikisource J1) / `3` locator-gated | `sourceAuthentication: UNRESOLVED`, `rights: UNRESOLVED` (disclosed via `PROVENANCE_NOTE_VI`) |
| Batch O remaining `SOURCE_READY` (`SA-09`) | `12` unprepared cells (`2` `Q1b` INERT specs, `1` D-7, `9` Tân Biên fail-closed) | [`batch-o-remaining-12-source-ready.v1.json`](../supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json) |
| Empirical census ceiling (`SA-10`) | `473/948 SOURCE_RESEARCHED`, `475 NO_SOURCE` unchanged | `12` pending `SET_A_W1_PROMOTION` leads (`expertVerified: false`) |

## 2. Phase A Mutually Exclusive Queue Buckets (`105` Prepared Cohorts)

| Phase A Bucket | Cohorts | Cells (Net-New Over V3) | Policy-Eligible / Gated | Required Contracts | Projected Cells (`SA-14` Wave) |
| --- | ---: | ---: | :---: | --- | --- |
| `WAVE_7_1_SUPCTX_CLEAN_J2` | 20 | 19 (0) | 20 / 0 | `MDC-SUPCTX/1` | 33 -> 33/948 |
| `WAVE_7_2_SUPBR_CLEAN_J2` | 8 | 8 (8) | 8 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1` | 33 -> 41/948 |
| `WAVE_7_3_SUPSET_CLEAN_J2` | 15 | 15 (14) | 15 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPSET/1` | 41 -> 55/948 |
| `WAVE_7_4_SUPGRP_CLEAN_J1_J2` | 6 | 6 (6) | 6 / 0 | `MDC-SUPCTX/1`, `MDC-SUPGRP/1` | 55 -> 61/948 |
| `WAVE_7_5_NON_J2_LOCATOR_GATED` | 3 | 2 (2) | 0 / 3 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPSET/1` | 61 -> 63/948 |
| `WAVE_7_6_OR_BRANCH_PARTIAL_MATCH` | 5 | 5 (5) | 5 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPSET/1` | 63 -> 113/948 |
| `WAVE_7_7_EXT_BLOCKED_FAIL_CLOSED` | 48 | 46 (45) | 48 / 0 | `MDC-SUPBR/1`, `MDC-SUPCTX/1`, `MDC-SUPGRP/1`, `MDC-SUPSET/1` | 63 -> 113/948 |

## 3. Preflight Cross-Batch Overlaps (`8` Explicit Conflicts, `0` Schema Errors)

Running `preflight-supporting-batches.mjs` across all 14 batches yields `0` validation errors and `8` intentional overlap/exclusion diagnostics that Post-Adoption Fast Lane selection must respect:

- **`MUTUALLY_EXCLUSIVE_CANDIDATE_CONFLICT`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:3`, `P2:loc_ton:dien_trach:4`): Multiple candidates in mutualExclusionGroup "LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES": P2:loc_ton:dien_trach:2, P2:loc_ton:dien_trach:3, P2:loc_ton:dien_trach:4
- **`NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`** on `huu_bat:tai_bach` (`P2:huu_bat:tai_bach:1`, `P2:huu_bat:tai_bach:2`): Non-disjoint candidates P2:huu_bat:tai_bach:1 vs P2:huu_bat:tai_bach:2 on huu_bat:tai_bach (docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:655): predicates lack complementary exclusion leaves on shared source clause
- **`NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:4`): Non-disjoint candidates P2:loc_ton:dien_trach:2 vs P2:loc_ton:dien_trach:4 on loc_ton:dien_trach (docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:783): both evaluate to MATCH on witness P2:loc_ton:dien_trach:2:positive
- **`NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT`** on `ta_phu:tai_bach` (`P2:ta_phu:tai_bach:1`, `P2:ta_phu:tai_bach:2`): Non-disjoint candidates P2:ta_phu:tai_bach:1 vs P2:ta_phu:tai_bach:2 on ta_phu:tai_bach (docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:655): predicates lack complementary exclusion leaves on shared source clause
- **`V3_REGISTERED_WITHHELD_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:1`, `P2:loc_ton:dien_trach:2`): Cell "loc_ton:dien_trach" already has REGISTERED_WITHHELD unit "P2:loc_ton:dien_trach:1" in v3-release.v1.json (declared supersedes)
- **`V3_REGISTERED_WITHHELD_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:1`, `P2:loc_ton:dien_trach:3`): Cell "loc_ton:dien_trach" already has REGISTERED_WITHHELD unit "P2:loc_ton:dien_trach:1" in v3-release.v1.json (declared supersedes)
- **`V3_REGISTERED_WITHHELD_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:1`, `P2:loc_ton:dien_trach:4`): Cell "loc_ton:dien_trach" already has REGISTERED_WITHHELD unit "P2:loc_ton:dien_trach:1" in v3-release.v1.json (declared supersedes)
- **`V3_RELEASED_CELL_OVERLAP`** on `dia_kiep:menh` (`P2:dia_kiep:menh:1`, `P2:dia_kiep:menh:2`): Cell "dia_kiep:menh" already has RELEASED unit "P2:dia_kiep:menh:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:3`): Cell "loc_ton:dien_trach" already has RELEASED unit "P2:loc_ton:dien_trach:2" in v3-release.v1.json
- **`V3_RELEASED_CELL_OVERLAP`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`, `P2:loc_ton:dien_trach:4`): Cell "loc_ton:dien_trach" already has RELEASED unit "P2:loc_ton:dien_trach:2" in v3-release.v1.json
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `da_la:quan_loc` (`P2:da_la:quan_loc:1`): unitId "P2:da_la:quan_loc:1" (v3u-UDI6ZGFfbGE6cXVhbl9sb2M6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:huynh_de` (`P2:huu_bat:huynh_de:1`): unitId "P2:huu_bat:huynh_de:1" (v3u-UDI6aHV1X2JhdDpodXluaF9kZTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:phu_mau` (`P2:huu_bat:phu_mau:1`): unitId "P2:huu_bat:phu_mau:1" (v3u-UDI6aHV1X2JhdDpwaHVfbWF1OjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:phuc_duc` (`P2:huu_bat:phuc_duc:1`): unitId "P2:huu_bat:phuc_duc:1" (v3u-UDI6aHV1X2JhdDpwaHVjX2R1Yzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:tat_ach` (`P2:huu_bat:tat_ach:1`): unitId "P2:huu_bat:tat_ach:1" (v3u-UDI6aHV1X2JhdDp0YXRfYWNoOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:thien_di` (`P2:huu_bat:thien_di:1`): unitId "P2:huu_bat:thien_di:1" (v3u-UDI6aHV1X2JhdDp0aGllbl9kaTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `huu_bat:tu_tuc` (`P2:huu_bat:tu_tuc:1`): unitId "P2:huu_bat:tu_tuc:1" (v3u-UDI6aHV1X2JhdDp0dV90dWM6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:dien_trach` (`P2:loc_ton:dien_trach:2`): unitId "P2:loc_ton:dien_trach:2" (v3u-UDI6bG9jX3RvbjpkaWVuX3RyYWNoOjI) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:phu_mau` (`P2:loc_ton:phu_mau:1`): unitId "P2:loc_ton:phu_mau:1" (v3u-UDI6bG9jX3RvbjpwaHVfbWF1OjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:phuc_duc` (`P2:loc_ton:phuc_duc:1`): unitId "P2:loc_ton:phuc_duc:1" (v3u-UDI6bG9jX3RvbjpwaHVjX2R1Yzox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `loc_ton:thien_di` (`P2:loc_ton:thien_di:1`): unitId "P2:loc_ton:thien_di:1" (v3u-UDI6bG9jX3Rvbjp0aGllbl9kaTox) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:dien_trach` (`P2:ta_phu:dien_trach:1`): unitId "P2:ta_phu:dien_trach:1" (v3u-UDI6dGFfcGh1OmRpZW5fdHJhY2g6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:huynh_de` (`P2:ta_phu:huynh_de:1`): unitId "P2:ta_phu:huynh_de:1" (v3u-UDI6dGFfcGh1Omh1eW5oX2RlOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:phu_mau` (`P2:ta_phu:phu_mau:1`): unitId "P2:ta_phu:phu_mau:1" (v3u-UDI6dGFfcGh1OnBodV9tYXU6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:tat_ach` (`P2:ta_phu:tat_ach:1`): unitId "P2:ta_phu:tat_ach:1" (v3u-UDI6dGFfcGh1OnRhdF9hY2g6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `ta_phu:thien_di` (`P2:ta_phu:thien_di:1`): unitId "P2:ta_phu:thien_di:1" (v3u-UDI6dGFfcGh1OnRoaWVuX2RpOjE) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_khuc:thien_di` (`P2:van_khuc:thien_di:1`): unitId "P2:van_khuc:thien_di:1" (v3u-UDI6dmFuX2todWM6dGhpZW5fZGk6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:tat_ach` (`P2:van_xuong:tat_ach:1`): unitId "P2:van_xuong:tat_ach:1" (v3u-UDI6dmFuX3h1b25nOnRhdF9hY2g6MQ) already exists in v3-release.v1.json with publication="released"
- **`V3_RELEASE_UNIT_ID_COLLISION`** on `van_xuong:thien_di` (`P2:van_xuong:thien_di:1`): unitId "P2:van_xuong:thien_di:1" (v3u-UDI6dmFuX3h1b25nOnRoaWVuX2RpOjE) already exists in v3-release.v1.json with publication="released"

## 4. Machine-Readable Artifact & Verifier

- Generated Queue Artifact: [`wave7-release-queue.generated.json`](./wave7-release-queue.generated.json)
- Generator & Drift Check CLI: [`scripts/release/build-wave7-supporting-queue.mjs`](../../../../scripts/release/build-wave7-supporting-queue.mjs) (`--write` / `--check`)
- Owner Decision Action Package: [`OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md`](../../../planning/adoption/pending/OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md)
