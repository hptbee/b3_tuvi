# Thirty Supporting Stars × Twelve Functional Palaces — Campaign Disposition Matrix (`360` Cells)

Complete, deterministically verified `360`-cell disposition index (`30` supporting stars × `12` functional palaces) prepared under the Antigravity `[Anti2]` Supporting Knowledge campaign.

Run verification from the repository root:

```bash
node docs/engineering/release-preparation/supporting-thirty-campaign/build-matrix.mjs --check
node --test docs/engineering/release-preparation/supporting-thirty-campaign/build-matrix.test.mjs
```

## 1. Selected 30-Star Scope

- **Original 10 stars:** `ta_phu`, `huu_bat`, `van_xuong`, `van_khuc`, `thien_khoi`, `thien_viet`, `kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`.
- **Additional 20 stars:** `loc_ton`, `dia_khong`, `dia_kiep`, `thien_ma`, `thien_hinh`, `thien_dieu`, `thai_tue`, `tue_pha`, `tuong_quan`, `phuc_binh`, `dao_hoa`, `hong_loan`, `dau_quan`, `thien_khoc`, `thien_hu`, `dai_hao`, `tieu_hao`, `co_than`, `qua_tu`, `kiep_sat`.

## 2. Newly Authored INERT Campaign Batches (`23` Net-New Cells)

| Batch | Directory | Cells | Scope & Guardrails |
| --- | --- | ---: | --- |
| **Batch P1** | [batch-p1-yang-tuo-j2](./batches/batch-p1-yang-tuo-j2/README.md) | `6` | `kinh_duong` & `da_la` × `huynh_de` (`J2:572` + NAJ W1 `v2_f0004.jpg`), `phu_the` (`J2:596`, fail-closed `OD-P3-COSTARS`), `tu_tuc` (`J2:628`, `OD-H5` `J2:601` + `J2:604`, `SUP-SHA`/`SUP-SISHA` prerequisite closure, `applicableWhenSupShaEncoded: true`); respects `SUPGRP_NEVER_COHOST_PAIRS`. |
| **Batch P2** | [batch-p2-huo-ling-j2](./batches/batch-p2-huo-ling-j2/README.md) | `2` | `hoa_tinh` & `linh_tinh` × `phu_the` (`J2:597` / structured folio-level `w1FolioReference` `v2_f0006.jpg`); `CO_HOST_ONLY` (`[1, 3, 7, 9]`) + strict `FORBIDDEN_BRIGHTNESS_5` guard (`OD-SUPBR-EXT-01`). |
| **Batch P3** | [batch-p3-kong-jie-j3](./batches/batch-p3-kong-jie-j3/README.md) | `4` | `dia_khong` & `dia_kiep` × `tai_bach`, `phuc_duc` (`J3:566`, `L564–565` context + `ws3CollationAnchor` `dj3-opencc-mirror-of-ws3`); `CO_HOST_ONLY` (`[6, 12]`), `GR-01` `thien_khong` control isolation, `OD-SUP-J3-COMPOUND-PALACE-01`. |
| **Batch P4** | [batch-p4-dau-quan-j2-temporal](./batches/batch-p4-dau-quan-j2-temporal/README.md) | `11` | `dau_quan` × all `11` non-`menh` `J2` lines (`575..846`); top-level `requiredContracts` includes `MDC-D7/1`, fail-closed `MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL`, uniform `OD-SUP-XIONG-EX-01` across all `9` `兇` clauses, bare-`殺` `SUP-SHA`/`SUP-SISHA` closure on `phuc_duc`, exact `J2:575` `huynh_de` polarity, `OD-H5` notices (`tu_tuc`, `phu_mau`), SA-09 Group 2 cross-ref (`quan_loc`). |

All `23` net-new candidates remain strictly `WITHHELD`, `NOT_REGISTERED`, `registeredInV3Release: false`, `interpretationAllowed: false`, with `sourceAuthentication: "UNRESOLVED"` and `rights: "UNRESOLVED"`. Zero files in `backend/src/`, `frontend/`, `docs/knowledge/releases/`, or `wave7-release-queue.generated.json` were modified by these campaign batches (Wave 8 cross-batch & reachability validation lives in [supportingWave8BatchesP1P4Validation.test.mjs](../../../../backend/test/supportingWave8BatchesP1P4Validation.test.mjs)).

## 3. Mutually Exclusive 360-Cell `finalDisposition` Partition

| `finalDisposition` | Cell Count | Notes |
| --- | ---: | --- |
| `ALREADY_PREPARED_COHORT` | `100` | `105` Wave 5/6 `INERT` cohorts (includes `dia_kiep:menh` + `loc_ton:dien_trach` overlap cells). |
| `ALREADY_RELEASED_ONLY` | `8` | `9` total `RELEASED` V3 cells minus `dia_kiep:menh` counted above. |
| `ALREADY_BATCH_O_Q1B` | `2` | `thien_hinh:menh`, `thien_dieu:menh` (`OD-SUP-THAN-01#Q1b`). |
| `NEW_PREPARED_CAMPAIGN_BATCH_P1_P4` | `23` | Batches P1–P4 (`6 + 2 + 4 + 11`; `dau_quan:quan_loc` counted once here with SA-09 Group 2 cross-ref). |
| `RETRACTED_QUARANTINED` | `5` | `4` Wave 4 `co_than` cells + `hong_loan:no_boc` (quarantined; never resurrected). |
| `BLOCKED_NON_INDIVIDUAL_OR_CORRUPT_CLASSICAL` | `8` | `huu_bat:dien_trach` (`J3:257`), `dai_hao:dien_trach` (`J2:769`), `kiep_sat:tu_tuc` (`J2:601`), `linh_tinh:tat_ach` (`J2:685` corrupt token), `thai_tue:phuc_duc` (`J2:816` `歲君`), `thai_tue:thien_di` (`J3:433` formation couplet), `thien_hinh:phu_mau` & `huynh_de` (`J1` mixed scope). |
| `BLOCKED_OD_SUP_KV_01_POINT_2` | `12` | `thien_khoi`/`thien_viet` × `menh`, `phu_mau`, `phuc_duc`, `tai_bach`, `tu_tuc`, `phu_the`. |
| `BLOCKED_TAN_BIEN_OR_NON_CLASSICAL_SOURCE` | `158` | Pure Tân Biên / non-classical leads under `OD-SRC-TB-01` & Class D exclusion (incl. `9` SA-09 Group 3 cells); zero admissible `J1/J2/J3/W1` text. |
| `EXHAUSTED_ZERO_LEGITIMATE_HITS` | `44` | Wave 14 exhaustive corpus search returned zero legitimate hits. |
| **Total** | **`360`** | **`30` stars × `12` functional palaces (`100%` partitioned)** |

## 4. Secondary Leads & Governance Boundaries

- [source-leads.json](./source-leads.json) remains `DISCOVERY_ONLY_NOT_SOURCE_READY` (`newCandidates: 0`, `publication: "NONE"`).
- Related online edition lead notice: [Tiệp Lãm lead packet](../jielan-edition-lead-v1/README.md) (`UNRESOLVED`).
- No claim of human editorial approval, source authentication, rights clearance, or live runtime V3 serving is made for any `INERT` unit.
