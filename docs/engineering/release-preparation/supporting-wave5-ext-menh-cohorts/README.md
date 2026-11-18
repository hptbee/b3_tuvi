# Supporting Wave 5 — Extended `Mệnh` Prepared `INERT` Cohorts (6 Units)

- **Status:** `NOT_REGISTERED` / `PENDING_CONTRACT_ADOPTION_INERT` (`registeredInV3Release: false`, `interpretationAllowed: false`, `editorialRelease: WITHHELD`)
- **Schema:** `b3.supporting-wave5-ext-menh-cohorts/1` ([wave5-ext-menh-cohorts.json](wave5-ext-menh-cohorts.json)), also packaged in unified Wave 5 release-batch format (`b3.supporting-wave5-release-batch/1`) as **Batch N** ([batch.v1.json](../supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json))
- **Count:** **6** `INERT` prepared cohorts backed by **18** verified `ENGINE_CAST` controls, closing **all 6** remaining `J2` pre-`J2:553` `Mệnh` `SOURCE_READY` cells identified in [source-ready-30-disposition.json](../supporting-wave15-prepared-cohorts/source-ready-30-disposition.json).
- **Cumulative Prepared Supporting Inventory:** Expands the prepared supporting-star contextual pool from `99` cohorts across `94` distinct cells (`81/99` `SOURCE_READY` prepared) to **105 prepared cohorts across 100 distinct cells** (**`87/99` `SOURCE_READY` cells prepared**, leaving **`0`** unprepared `J2` `SOURCE_READY` cells across the entire 948-cell supporting matrix; the remaining `12` unprepared `SOURCE_READY` cells are strictly `11` `OD-SUP-THAN-01` cells + `1` `MDC-D7/1` temporal `dau_quan:quan_loc` cell).
- **Frozen Release & Census Isolation:** Zero edits to `v3-release.v1.json`, `supporting-star-release.v1.json`, `census-wave14.generated.json`, `wave15-prepared-cohorts.json`, `adoptionPins*.json`, or `domainContracts/*`.

## 1. Cohort Summary

| Unit ID | Cell | Primary `J2` Line | Paired Context Lines | `native_sex` | `FORBIDDEN_BRIGHTNESS_5` Guard | Self-Exclusion Disclosure |
| --- | --- | :---: | :---: | :---: | --- | --- |
| `P2:van_xuong:menh:1` | `van_xuong:menh` | `J2:394` | `J2:393`, `J2:395` | `male` | Zero `brightness` leaf; zero `SUP-BR` | `van_xuong` excluded from `SUP-JI` |
| `P2:ta_phu:menh:1` | `ta_phu:menh` | `J2:419` | `J2:418`, `J2:420` | `male` | Zero `brightness` leaf; zero `SUP-BR` | `ta_phu` excluded from `SUP-JI` |
| `P2:huu_bat:menh:1` | `huu_bat:menh` | `J2:430` | `J2:429`, `J2:431` | `male` | Zero `brightness` leaf; zero `SUP-BR` | `huu_bat` excluded from `SUP-JI` |
| `P2:kinh_duong:menh:1` | `kinh_duong:menh` | `J2:458` | `J2:456`, `J2:457`, `J2:459` | `male` | `閑宮` (`J2:459`) kept fail-closed `UNRESOLVED` | `kinh_duong` excluded from `SUP-SISHA` |
| `P2:hoa_tinh:menh:1` | `hoa_tinh:menh` | `J2:479` | `J2:478`, `J2:480` | *(general + `女命`)* | Zero `brightness` leaf; zero `SUP-BR` | `hoa_tinh` excluded from `SUP-SISHA` |
| `P2:linh_tinh:menh:1` | `linh_tinh:menh` | `J2:485` | `J2:484` | *(general + `女命`)* | Zero `brightness` leaf; zero `SUP-BR` | `linh_tinh` excluded from `SUP-SISHA` |

## 2. Verification

- Verified via [validate-sup-ext-blockers.mjs](../../../../scripts/research/validate-sup-ext-blockers.mjs) and [supportingWave5ExtBlockers.test.mjs](../../../../backend/test/supportingWave5ExtBlockers.test.mjs):
  - All `6` cohorts are `NOT_REGISTERED`, free of ID collisions against `v3-release.v1.json` and all `99` prior prepared cohorts, and bind exact `derived-juan2.txt` whole-file and line LF SHA-256 digests.
  - All `18` `ENGINE_CAST` controls evaluate to `UNRESOLVED` under live `AUTHORITY_V2` (`INERT`) and match expected fail-closed statuses (`UNRESOLVED` on host-present matching sex, `NO_MATCH` on `femaleControl` for units 1–4 and on `negative` controls for all 6) under simulated active `SUPPORTING_REACHABLE_DECISION_KEYS`.
  - Clean 8-field Vietnamese `editorial` with zero Han characters, zero internal code leaks, and `personalPredictionHits === []` across all 8 fields (`OD-INTERP-01`, `OD-INTERP-02`, `OD-UX-01`).
