# Phase 13A — Measurement Correction, 50,000-Chart Deterministic Corpus, Sealed Holdout & Phase 12 Baseline Report

**Baseline Commit SHA:** `78bac5bee56b6476227f459c8d6d2fec4cd2a65e` (Phase 12 Complete, PR #1195 merged)
**Canonical Release Artifact:** `v3-release.v1.json` LF SHA-256 `eabbe5bdcecc7a7ae395eb17a0ce0b9db79832a795e0d43a7acddf05102baed5`
**Canonical AI Ledger:** `ai-release-ledger.json` LF SHA-256 `9570e81bdb2d8694fcef3777f0e22507052370b36058a2ed22c225dbf5a9c5b3`
**Inventory & Authority:** `1616` registered / `1593` `RELEASED` / `23` `WITHHELD` / `1587` `SERVED` (`MAJ_EXP=487`, `SUP_EXP=230`, `LEVEL_C=847`, `FORMATION=29`); `74` active authority keys on `V3_DOMAIN_AUTHORITY_V2_BASE = a4d1dd919f99771bd0484d9f01517e79edc9de9e`.
**Governance:** Read-only P0 measurement baseline executed BEFORE any Phase 13 coverage additions. Zero frozen Phase 8/9/10A/10H artifacts modified; zero individual holdout chart rows committed; `Docker`, `M0`, `M1` remain `DEFERRED`.

---

## 1. Anti-Gaming Meaningful Coverage Contract (`phase13MeaningfulCoverage.mjs`)

- **Strict 12 Canonical Function Palaces (`PALACE_FUNCTION_ORDER`, NEVER 13):** `menh, phu_mau, phuc_duc, dien_trach, quan_loc, no_boc, thien_di, tat_ach, tai_bach, tu_tuc, phu_the, huynh_de`.
- **`Thân` Reported Separately (`thanHostPalace`, `governsIsNeverOccupies: true`):** `Thân` is an overlay on one of the 12 canonical function palaces and is NEVER counted as a 13th palace.
- **Four Non-Gamed Palace Tiers:**
  - **`TIER_1_EXPLICIT_SUBSTANTIVE`**: palace has `>= 1` strictly clean (`availability === "released" && undetermined === false`) item from `major_explicit` (`TIER_1A`), `supporting_explicit` (`TIER_1B`), or `formation_peer` (`TIER_1C`) — **strictly EXCLUDING all `derived_rule` (`MDC-LEVELC-MAJOR/1` and Supporting `LEVEL_C`) and `derived_fallback` (`MDC-LEVELC/2`)**.
  - **`TIER_2_PEER_TAINTED_EXPLICIT`**: fails Tier 1 clean, has `>= 1` `availability === "released" && undetermined === true` explicit/formation item.
  - **`TIER_3_DERIVED_ONLY`**: zero Tier 1/2 explicit/formation readings; covered only by `major_derived` and/or `supporting_derived` (`LEVEL_C`).
  - **`TIER_4_UNCOVERED_GAP`**: zero released readings of any regime.
- **Public-Envelope Parity Check:** `60` stratified charts verified against `releasedChartReadings(input)` with **`0` mismatches** (`exactParityVerified: true`).

---

## 2. Exact `1,683 -> 1,681` Non-Regression Proof (Phase 11 `402c9274` -> Phase 12 `78bac5be`)

> **Verdict:** `zeroRegressionVerified = true`. Phase 11 CURRENT_STATUS.md reported 1,683/1,728 (5,302 released, 1,174 derived) from a different ad-hoc grid/gender schedule, whereas Phase 12 reported 1,681/1,728 (5,381 released, 1,137 derived) on 1984..1995 d=15 alt_ym while also counting undetermined=true inside "released". Under matched configs on 1984..1995 d=15, Phase 11 -> Phase 12 has strictly 0 slot losses, 0 clean losses, and 0 chart losses on BOTH gender=1 (1,684->1,685 released; 1,663->1,667 strict clean) and alt_ym (1,679->1,681 released; 1,662->1,667 strict clean).

| Pinned `1,728`-Chart Grid Config (`1984..1995` × `12m` × `d=15` × `12` even h) | Phase 11 (`402c9274`, `1,539` rel) | Phase 12 (`78bac5be`, `1,593` rel) | Paired Slot Gains | Paired Slot Losses | Chart Gains / Losses |
| --- | --- | --- | ---: | ---: | --- |
| `gender = 1` | `5163` rel / `4695` clean / `1684` charts rel (`1663` clean) | **`5368`** rel / **`4889`** clean / **`1685`** charts rel (**`1667`** clean) | `+205` rel / `+194` clean | **`0` rel / `0` clean** | `+1` rel (`+4` clean) / **`0` losses** |
| `alt_ym` (`(y+m)%2===0 ? 1 : -1`) | `5180` rel / `4658` clean / `1679` charts rel (`1662` clean) | **`5381`** rel / **`4848`** clean / **`1681`** charts rel (**`1667`** clean) | `+201` rel / `+190` clean | **`0` rel / `0` clean** | `+2` rel (`+5` clean) / **`0` losses** |

---

## 3. Cross-Cohort Phase 12 (`78bac5be`) Baseline Summary (All 6 Comparable Cohorts)

| Cohort | Charts | Major Slots | Clean Major (%) | Explicit Clean (%) | Derived Major | Formation-Only | Undet Peers (%) | `not_evaluable` (%) | Charts `>=1` Clean (%) | Empty Major | Empty Tier-1 | Errors |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **1. Dev 10k (`phase8Corpus`)** | 10,000 | 140,000 | 28,766 (20.55%) | 20,298 (14.5%) | 6,577 | 1,891 | 3,006 (2.15%) | 43,368 (30.98%) | 9,673 (96.73%) | 327 | 9 | 0 |
| **2. Tết 2027 624-Input (`338` groups)** | 624 | 8,736 | 1,810 (20.72%) | 1,236 (14.15%) | 452 | 122 | 192 (2.2%) | 2,940 (33.65%) | 598 (95.83%) | 26 | 4 | 0 |
| **3. Legacy Tết 168 *(secondary only)*** | 168 | 2,352 | 415 (17.64%) | 272 (11.56%) | 118 | 25 | 46 (1.96%) | 846 (35.97%) | 161 (95.83%) | 7 | 4 | 0 |
| **4a. Pinned Grid 1,728 (`alt_ym`)** | 1,728 | 24,192 | 4,848 (20.04%) | 3,363 (13.9%) | 1,137 | 348 | 533 (2.2%) | 7,547 (31.2%) | 1,667 (96.47%) | 61 | 1 | 0 |
| **4b. Pinned Grid 1,728 (`gender=1`)** | 1,728 | 24,192 | 4,889 (20.21%) | 3,367 (13.92%) | 1,137 | 385 | 479 (1.98%) | 7,474 (30.89%) | 1,667 (96.47%) | 61 | 2 | 0 |
| **5. Sealed Phase 10 Holdout (`2.4k`)** | 2,400 | 33,600 | 7,003 (20.84%) | 4,900 (14.58%) | 1,578 | 525 | 737 (2.19%) | 10,434 (31.05%) | 2,318 (96.58%) | 82 | 3 | 0 |
| **6a. NEW Phase 13 Dev 50k (`20` shards)** | 50,000 | 700,000 | 143,477 (20.5%) | 100,258 (14.32%) | 33,201 | 10,018 | 15,357 (2.19%) | 218,130 (31.16%) | 48,324 (96.65%) | 1676 | 25 | 0 |
| **6b. NEW Sealed Phase 13 Holdout (`3k`)** | 3,000 | 42,000 | 8,447 (20.11%) | 5,953 (14.17%) | 1,918 | 576 | 900 (2.14%) | 13,179 (31.38%) | 2,884 (96.13%) | 116 | 2 | 0 |

### Phase 10H (`0b0e8a86`) -> Phase 12 (`78bac5be`) Cumulative Delta (Same Cohorts)

- **Dev 10k (`140,000` major slots):** Clean `26,566 -> 28,766` (**`+2,200`**), Explicit Clean `18,098 -> 20,298` (**`+2,200`**), `not_evaluable` `39,037 -> 43,368` (`+4,331`), Empty Major Charts `407 -> 327` (`-80`).
- **Sealed Phase 10 Holdout (`2,400` charts / `33,600` slots):** Clean `6,484 -> 7,003` (**`+519`**), Explicit Clean `4,381 -> 4,900` (**`+519`**), `not_evaluable` `9,437 -> 10,434` (`+997`).
- **Tết 2027 `624`-Input (`338` groups):** Clean `1664 -> 1810` (**`+146`**), Explicit Clean `1090 -> 1236` (**`+146`**), Empty Inputs `26 -> 26` (Empty Distinct Groups: `15 -> 15`).

---

## 4. Tier-1 Meaningful Palace Coverage Distribution (Strictly Excluding All Derived / Level-C)

| Cohort | Charts | Mean Tier-1 | Mean Tier-1A | `0` Palaces | `1-3` Palaces | `4-6` Palaces | `7-9` Palaces | `10-11` Palaces | `12` Palaces | All 4 Priority Tier-1 | `Thân` Host Tier-1 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Dev 10k | 10,000 | 5.02 | 1.84 | 9 (0.09%) | 1575 (15.75%) | 6744 (67.44%) | 1659 (16.59%) | 13 (0.13%) | 0 (0%) | 230 (2.3%) | 4488 (44.88%) |
| Tết 2027 624 | 624 | 5.07 | 1.79 | 4 (0.64%) | 94 (15.06%) | 398 (63.78%) | 128 (20.51%) | 0 (0%) | 0 (0%) | 0 (0%) | 298 (47.76%) |
| Legacy Tết 168 | 168 | 4.25 | 1.48 | 4 (2.38%) | 43 (25.6%) | 111 (66.07%) | 10 (5.95%) | 0 (0%) | 0 (0%) | 0 (0%) | 66 (39.29%) |
| Grid 1,728 (`alt_ym`) | 1,728 | 4.97 | 1.77 | 1 (0.06%) | 278 (16.09%) | 1163 (67.3%) | 284 (16.44%) | 2 (0.12%) | 0 (0%) | 44 (2.55%) | 776 (44.91%) |
| Sealed P10 Holdout `2.4k` | 2,400 | 5.02 | 1.84 | 3 (0.13%) | 364 (15.17%) | 1650 (68.75%) | 381 (15.88%) | 2 (0.08%) | 0 (0%) | 43 (1.79%) | 1060 (44.17%) |
| **Phase 13 Dev 50k** | 50,000 | 5.01 | 1.82 | 25 (0.05%) | 8057 (16.11%) | 33733 (67.47%) | 8102 (16.2%) | 82 (0.16%) | 1 (0%) | 1266 (2.53%) | 22554 (45.11%) |
| **Sealed P13 Holdout `3k`** | 3,000 | 4.99 | 1.79 | 2 (0.07%) | 486 (16.2%) | 2048 (68.27%) | 461 (15.37%) | 3 (0.1%) | 0 (0%) | 66 (2.2%) | 1335 (44.5%) |

### Full `0..12` Tier-1 Meaningful Palace Histogram (`50,000`-Chart Dev Baseline)

| Tier-1 Palaces (`0..12`) | `0` | `1` | `2` | `3` | `4` | `5` | `6` | `7` | `8` | `9` | `10` | `11` | `12` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Tier-1 (1A+1B+1C)** | 25 | 321 | 1845 | 5891 | 10538 | 12724 | 10471 | 5667 | 1938 | 497 | 75 | 7 | 1 |
| **Tier-1A (Major Explicit)** | 6401 | 14639 | 15445 | 9534 | 3272 | 656 | 53 | 0 | 0 | 0 | 0 | 0 | 0 |

---

## 5. `50,000`-Chart Stratification & Sealed `3,000`-Chart 5-Way Zero-Overlap Proof

- **Phase 13 Dev 50k (`phase13Corpus50k.mjs`):** `50,000` unique `COMPUTED` charts across `20` shards (`48,176` unique natal groups): `4/4` eras (`1960..2199`), `12/12` lunar months, leap months explicitly covered (`leapDayLe15 = 752`, `leapDayGt15 = 702`), `12/12` hour branches, `2/2` genders, `144/144` layouts, `288/288` layout×gender, `60/60` Jiazi, `300/300` Jiazi×Cục. Manifest SHA-256: `f1c1dec26c430eb8f8bb23dd12b3682bfd34464281f22f45daf730d665b27ec3`.
- **Sealed Phase 13 Holdout 3k:** `3,000` unseen `COMPUTED` charts (`2,987` unique natal groups, `144/144` layouts, `288/288` layout×gender), **`strictFiveWayZeroOverlapVerified: true`** (`0` overlap by both `inputKey` and `groupKey` against Phase 8 `10k`, Phase 9 `2.4k`, Phase 10 `2.4k`, curated/boundary witnesses, Tết 2027 `720`, AND Phase 13 Dev `50k`). Zero individual holdout rows committed; `holdoutRowsDigest = 57b914151c350200eaf085cc73e45869c9b0b3353f48e556ed33c0f69f8a5b3e`.

---

## 6. Empty-Chart & `not_evaluable` Root-Cause Cluster Ranking (`50,000`-Chart Dev Baseline)

### Top 15 `not_evaluable` Major Cells (`starId|palaceId`)

| Rank | Cell (`starId|palaceId`) | `not_evaluable` Slots (out of `700,000`) |
| ---: | --- | ---: |
| 1 | `thai_duong|tai_bach` | 3,821 |
| 2 | `thai_duong|no_boc` | 3,642 |
| 3 | `cu_mon|thien_di` | 3,016 |
| 4 | `tham_lang|tai_bach` | 3,003 |
| 5 | `that_sat|tu_tuc` | 2,868 |
| 6 | `thien_luong|tai_bach` | 2,826 |
| 7 | `tham_lang|phu_the` | 2,788 |
| 8 | `vu_khuc|tat_ach` | 2,741 |
| 9 | `tham_lang|huynh_de` | 2,691 |
| 10 | `thien_dong|tai_bach` | 2,596 |
| 11 | `that_sat|menh` | 2,580 |
| 12 | `tham_lang|tu_tuc` | 2,514 |
| 13 | `pha_quan|tai_bach` | 2,483 |
| 14 | `tham_lang|dien_trach` | 2,437 |
| 15 | `tu_vi|huynh_de` | 2,399 |

### Top 15 Empty-Major-Chart Blocking Layouts (`menhBranch:tuviBranch`) & Blocking Cells

| Rank | Blocking Layout (`menh:tuvi`) | Empty Major Charts | Top Blocking Cell in Empty Major Charts | Count |
| ---: | --- | ---: | --- | ---: |
| 1 | `8:7` | 153 | `thien_phu|huynh_de` | 411 |
| 2 | `1:4` | 138 | `thien_luong|thien_di` | 371 |
| 3 | `5:7` | 87 | `cu_mon|phuc_duc` | 276 |
| 4 | `7:10` | 81 | `thien_dong|phu_the` | 270 |
| 5 | `0:5` | 72 | `that_sat|phu_the` | 243 |
| 6 | `2:6` | 69 | `that_sat|no_boc` | 235 |
| 7 | `10:5` | 66 | `cu_mon|tat_ach` | 234 |
| 8 | `11:4` | 62 | `thien_phu|phu_mau` | 233 |
| 9 | `6:6` | 62 | `thien_tuong|tai_bach` | 228 |
| 10 | `2:1` | 59 | `that_sat|tat_ach` | 227 |
| 11 | `4:4` | 57 | `thai_duong|tai_bach` | 222 |
| 12 | `6:11` | 56 | `tham_lang|dien_trach` | 220 |
| 13 | `0:4` | 53 | `cu_mon|quan_loc` | 212 |
| 14 | `10:10` | 51 | `thien_tuong|menh` | 197 |
| 15 | `4:11` | 50 | `thien_co|phu_the` | 194 |

---

## 7. Tết Đinh Mùi 2027 (`624` Inputs / `338` Groups) Female-Chart Spotlight & Weak-Group Inventory

| Gender Slice (`624` Inputs / `338` Groups) | Major Clean (%) | Priority-4 Major Clean (%) | Mean Tier-1 Palaces | Mean Tier-1A Palaces | All 4 Priority Tier-1 (%) | `Thân` Host Tier-1 (%) | Empty Major | Empty Tier-1 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Male (`312` inputs)** | 906 (20.74%) | 324 (22.5%) | 5.135 | 1.769 | 0 (0%) | 172 (55.13%) | 12 | 2 |
| **Female (`312` inputs)** | 904 (20.7%) | 352 (24.44%) | 5.006 | 1.821 | 0 (0%) | 126 (40.38%) | 14 | 2 |
| **Male (`169` distinct groups)** | 489 (20.67%) | 174 (22.31%) | 5.012 | 1.751 | 0 (0%) | 90 (53.25%) | 7 | 1 |
| **Female (`169` distinct groups)** | 487 (20.58%) | 187 (23.97%) | 4.923 | 1.805 | 0 (0%) | 72 (42.6%) | 8 | 1 |

- **Remaining Weak / Empty Groups (`338` distinct groups):** `15` empty-major groups, `2` empty-Tier-1 groups, `20` weakly covered (`<= 2` Tier-1 palaces) groups. Full per-group root-cause inventory lives in [`phase13a-tet2027-624-baseline.v1.json`](phase13a-tet2027-624-baseline.v1.json).
- **Adjacent Controls (`2027-01-29` & `2027-02-12`, `96` inputs):** Clean `246/1344` (`18.3%`), Mean Tier-1 Palaces `4.917`, `0` errors.

---

## 8. Committed Artifact Digests

- [`phase13a-baseline.v1.json`](phase13a-baseline.v1.json) — `deterministicDigest`: `a0cd4359b53e2bb87b7f51b32680fc06e1e79231debbc1ed50be2e9221ddee22`
- [`phase13a-tet2027-624-baseline.v1.json`](phase13a-tet2027-624-baseline.v1.json) — `deterministicDigest`: `4f2908abd9d89143f1809bee7b4ba4c1556ccb657335486f7f3d67227c263f5c`
- [`phase13a-50k-and-holdout-manifest.v1.json`](phase13a-50k-and-holdout-manifest.v1.json) — `deterministicDigest`: `0701fc192153cd4947e1d39a939f8d30947a567e8ed0a5b1cc04f7464ceb794d`

