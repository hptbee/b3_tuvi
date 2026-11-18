# Supporting Wave 14 — Prepared `INERT` Cohorts (38 Units)

- **Status:** `NOT_REGISTERED` / `PENDING_CONTRACT_ADOPTION_INERT`
- **Schema:** `b3.supporting-wave14-prepared-cohorts/1` ([wave14-prepared-cohorts.json](wave14-prepared-cohorts.json))
- **Count:** **38** `INERT` prepared cohorts (**8** `MDC-SUPGRP/1` joint-clause + **15** Batch A + **15** Batch B) backed by **178** verified `ENGINE_CAST` controls, expanding the total prepared pool from `49` across `47` cells to **87** across **82** distinct cells ([contextual-wave-14/COVERAGE_REPORT.md](../../supporting-campaign/contextual-wave-14/COVERAGE_REPORT.md)).
- **Deferred units (excluded from this bundle):** `P2:van_khuc:menh:1` and `P2:loc_ton:menh:1` (pre-`J2:553` `Mệnh` multi-verse cells outside the current `J2:553–847` `MDC-SUPCTX/1` contract scope).
- **Contract Dependencies:** `MDC-SUPCTX/1`, `MDC-SUPBR/1`, `MDC-SUPGRP/1`, and `MDC-SUPSET/1` — all four remain `DRAFT_PENDING_LEAD_SELECTION` / strictly `INERT` on `AUTHORITY_V2`.
- **Frozen Research & Release Integrity:** Zero edits to `v3-release.v1.json`, `ai-release-ledger.json`, `frozen-research-manifest.json`, or frozen research artifacts.

## 1. Batch Breakdown

1. **`S4_SUPGRP_JOINT` (8 cohorts, `MDC-SUPGRP/1#SUP-GRP`):**
   - `P2:van_xuong:huynh_de:1`, `P2:van_khuc:huynh_de:1` ([derived-juan2.txt#L568](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt#L568))
   - `P2:ta_phu:tai_bach:1`, `P2:huu_bat:tai_bach:1`, `P2:ta_phu:tai_bach:2`, `P2:huu_bat:tai_bach:2` ([derived-juan2.txt#L655](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt#L655))
   - `P2:ta_phu:phu_the:1`, `P2:huu_bat:phu_the:1` ([derived-juan2.txt#L595](../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt#L595), preserving the `508/508` real-chart co-host geometry theorem)
2. **`S5_SOURCE_READY_AND_NAJ_W1_BATCH_A` (15 cohorts):**
   - `NAJ W1` Juan 4 restoration: `P2:van_khuc:phuc_duc:1` ([w1_juan4_restorations_wave13.txt#L13](../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt#L13), whole-file and line SHA-256 bound)
   - `J2` clean & partial cohorts across `Văn Khúc`, `Văn Xương`, `Lộc Tồn`, `Tả Phù`, and `Hữu Bật` (`tu_tuc` / `phu_mau` `OD-H5` notices enforced; explicit `Lộc Tồn` wider-arm self-exclusion disclosure included).
3. **`S6_SOURCE_READY_AND_NAJ_W1_BATCH_B` (15 cohorts):**
   - `NAJ W1` `v2_f0006` restoration: `P2:thien_ma:phu_the:2` ([w1_juan4_restorations_wave13.txt#L35](../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt#L35), disjoint `SUP-JI` arm complementary to `P2:thien_ma:phu_the:1` `SUP-SHA`)
   - `J2` `Kình Dương`, `Đà La`, `Hỏa Tinh`, and `Linh Tinh` cohorts (`Hỏa Tinh × Tử Tức` `OD-H5` notice + `EXCLUDE_HOST_AND_COHOSTS_FROM_SET_MATCH` disclosure included; zero forbidden `SUP-BR` usage across `hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, `van_xuong`).

## 2. Verification

- Verified via [supportingWave14Cohorts.test.mjs](../../../../backend/test/supportingWave14Cohorts.test.mjs):
  - All `38` cohorts have `registrationStatus === 'NOT_REGISTERED'`, aligned `requiredContracts` and `p2Unit.requiredDecisions`, zero duplicate IDs against `v3-release.v1.json` and the `49` prior prepared cohorts.
  - All `178` `ENGINE_CAST` controls evaluate to `UNRESOLVED` under live `AUTHORITY_V2` (`INERT`) and match expected statuses under simulated active contracts.
  - Clean 8-field Vietnamese `editorial` with zero Han characters, zero internal codes, zero `personalPredictionHits`, and valid `sectionNoticeProblem === null` for `phu_mau` and `tu_tuc`.
