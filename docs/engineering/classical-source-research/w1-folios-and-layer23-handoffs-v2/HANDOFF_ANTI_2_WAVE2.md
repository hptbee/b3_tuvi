# Wave-2 Anti 2 Handoff — Post-Wave-12 `464 -> 500/948` (`+36` Gap), `W1` Missing-Star Audit & Predicate Alignment (`fe40f2c8`)

- **Package:** `w1-folios-and-layer23-handoffs-v2` | **Baseline commit:** `fe40f2c88249b44b081346d83e4ba6065dc4ed43`
- **Audience:** **Anti 2** (Supporting-Star Contextual Coverage Post-Wave 12, Wave 13 Intake, Placement/Brightness Alignment & `supSet.js` Fixes)
- **Machine Payload:** [w1-new-folios-and-reconciliation.json](./w1-new-folios-and-reconciliation.json) (verified by [verify-w1-wave2-and-handoffs.mjs](../../../../scripts/research/verify-w1-wave2-and-handoffs.mjs))
- **Status Guard:** `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `editorialRelease: "WITHHELD"` · `expertVerified: false` · `modernCopyrightedTextExcluded: true`.
- **Wave-2 Sibling Packages (referenced by path only until all companion PRs merge):**
  - `docs/engineering/classical-source-research/trung-chau-star-systems-v1/` (Stream W2-A)
  - `docs/engineering/classical-source-research/classical-formations-predicates-v2/` (Stream W2-B)
  - `docs/engineering/classical-source-research/tu-hoa-phi-tinh-temporal-v1/` (Stream W2-C)

---

## 1. Post-Wave-12 `464 -> 500/948` Exact `+36` `NO_SOURCE` Target Plan

### 1.1 Reconciled Wave 11 (`#722`) -> Wave 12 (`#719`) Census (`census-wave12.generated.json`)
From [census-wave12.generated.json](../../supporting-campaign/contextual-wave-12/census-wave12.generated.json) and [COVERAGE_REPORT.md](../../supporting-campaign/contextual-wave-12/COVERAGE_REPORT.md) (`79` stars × `12` functional palaces = `948` cells):

| Operational Bucket | Wave 11 (`#722`) | Wave 12 (`#719`, `+46`) | Exact Anti-2 Disposition |
|---|---:|---:|---|
| **`RELEASED`** | `11` (`12` units) | **`11`** (`12` units) | Unchanged; live published & chart-witnessed. |
| **`REGISTERED_WITHHELD`** | `4` (`4` units) | **`4`** (`4` units) | Submit `3` eligible bundles (`P2:da_la:tat_ach:1`, `P2:hoa_tinh:phuc_duc:1`, `P2:dia_kiep:menh:2`) to `carbon-high-editorial`; keep `P2:loc_ton:dien_trach:1` held. |
| **`SOURCE_READY` (unregistered)** | `99` (`52` authored) | **`99`** (`52` authored) | Computable under staged/existing contracts; does NOT close `NO_SOURCE`. Includes next `2` clean units: `loc_ton:thien_di` (`J2:706`) & `van_khuc:phu_mau` (`J2:837`). |
| **`BLOCKED_WITH_EVIDENCE`** | `304` | **`350`** (`+46`) | All `46` Wave-12 cells (`A1_CH4_15: 30`, `A2_CH4_19_23_PT3: 11`, `A_CROSS_PALACE_SCAN: 4`, `B_CLASSICAL_AUDIT: 1`; `8` rejected by Agent I) land here. |
| **Total `SOURCE_RESEARCHED`** | `418` | **`464`** (`+46`) | Preserves `-2` P0 retractions (`hoa_cai:no_boc`, `hong_loan:no_boc`). |
| **`NO_SOURCE` (`31` Priority-3 stars)** | `100` (`272/372`) | **`86`** (`286/372`) | `14` stars now `12/12`; `17` Priority-3 stars retain **`86`** `NO_SOURCE`. |
| **`NO_SOURCE` (`48` other stars)** | `430` (`146/576`) | **`398`** (`178/576`) | `8` stars remain `0/12` (`tu_phu, long_duc, thien_tai, thien_tho, duong_phu, nguyet_duc, van_tinh, thien_tru`). |
| **Total `NO_SOURCE`** | `530` | **`484`** | `86 + 398 = 484` (`464 + 484 = 948`). |
| **Exact Remaining Gap to `500/948`** | `82` | **`36`** | **`500 - 464 = 36` verified `NO_SOURCE -> SOURCE_RESEARCHED` cells needed.** |

### 1.2 Actionable `+36` Target Pools (`484` Available `NO_SOURCE` Cells)

| Track / Pool | Live `fe40f2c8` `NO_SOURCE` Targets | Cells in Pool | Yield Strategy & Scope Guards |
|---|---|---:|---|
| **A1. Committed `W1` `f79` & `H` Leads** | `thien_hy:phu_the` ([w1_juan3_f79_C.txt#L8-L9](../../../knowledge/research/knowledge-wave-3/temporal/w1_juan3_f79_C.txt#L8-L9)), `thien_thuong:phu_mau` & `thien_thuong:thien_di` ([w1_tongyuan_H.txt#L25](../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L25), [#L78](../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L78)), `thien_dieu` `三宮` ([juan1-fawei-excerpt.txt#L14](../../../knowledge/research/knowledge-first-batch-9/juan1-fawei-excerpt.txt#L14)), `W1` `v1_f0075/78` transcriptions | `4+` | Immediate non-Tân-Biên classical intake; preserve age-phase (`f79`), four-sha (`H:78`), and `三宮` scope gates explicitly. |
| **A2. Committed `W1` `小兒命` (`I:72–75`)** | `bac_si:menh`, `thanh_long:menh`, `quan_phu_1ee7:menh` ([w1_juan5a_I.txt#L72-L75](../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt#L72-L75)) | `3` | Requires explicit `XIAOER_PEDIATRIC_AND_PHYSIOGNOMY_SCOPE` ruling before indexing. |
| **B1. Wave 13 Tân Biên — Near-Complete (`1–2` left)** | `dai_hao (phu_mau)`, `dau_quan (menh)`, `phuc_binh (phu_mau)`, `tang_mon (thien_di, phu_the)`, `thai_tue (dien_trach, no_boc)`, `tieu_hao (phu_mau, dien_trach)`, `tuong_quan (phu_mau, tat_ach)`, `thien_hinh (no_boc, phu_the)`, `thien_ma (no_boc, tu_tuc)` (`15` active + `hong_loan:no_boc` P0-retracted = `16`) | `16` (`15` active) | Highest-yield chapter closure sweep (`OD-SRC-TB-01` compliant; **never** substitute `CC BY-NC-SA 4.0` Master Ni text for `thien_ma`). |
| **B2. Wave 13 Tân Biên — Medium Pool (`3–6` left)** | `co_than (3)`, `qua_tu (3)`, `thien_dieu (3)`, `an_quang (4)`, `long_tri (4)`, `phuong_cac (4)`, `thien_hu (4)`, `thien_khoc (4)`, `thien_quy (4)`, `bach_ho (5)`, `hoa_cai (6, incl. P0-retracted no_boc)`, `tau_thu (6)`, `thien_hy (6)` | `56` (`55` active) | Sweep Tân Biên Ch 3–23 remaining minor-star clauses; apply Agent I quarantines strictly. |
| **B3. Wave 13 Tân Biên — Broad & `0/12` Pools (`7–12` left)** | `34` stars with `7–11` `NO_SOURCE` (`5` Priority-3 homonym stars `44` + `29` non-31 stars `272` = `316`) + `8` `0/12` stars (`96`: `tu_phu, long_duc, thien_tai, thien_tho, duong_phu, nguyet_duc, van_tinh, thien_tru`) | `412` | Closing just `36` verified cells across all `484` `NO_SOURCE` cells achieves **`500/948`**. |

*(Note **`REC-CENSUS-01`**: The `47` prepared Wave-3 cohort units span **`45`** distinct cells — not `44` as written in [CURRENT_STATUS.md](../../../planning/CURRENT_STATUS.md#L15) & [supporting-campaign/README.md](../../supporting-campaign/README.md#L14) — because only `loc_ton:dien_trach` has >1 prepared unit `:2, :3, :4`.)*

---

## 2. Wave-12 Absorptions Against `#722` (`0` Collisions) & `#719` Erratum (`REC-TB-01`)

### 2.1 Deduplication & Wave-12 Absorption Summary (`structured-candidates.json` vs `#719`)
All `83` `RF-*` candidateIds in [structured-candidates.json](../evidence-candidates-and-handoffs-v1/structured-candidates.json) are `100%` unique (`0` duplicates) and completely disjoint in ID namespace from the `47` `P2:*` prepared units and `46` Wave-12 cells:
- **`RF-P3-non31-w1-untapped-minor-stars`:** Of `42` `(star x [menh, phu_mau, thien_di])` tuples (`14` non-31 stars), `16` were pre-Wave-12 researched, **`2` were absorbed in Wave 12** (`tau_thu:menh` via `4.2.24`, `bach_ho:phu_mau` via [qa-am-excerpt.txt#L5](../../../knowledge/research/knowledge-first-batch-10/qa-am-excerpt.txt#L5)), and **`24` tuples remain `NO_SOURCE`** (including `I:72-75` `menh` & `H:25,78` `phu_mau`/`thien_di`).
- **Updated homonym-guarded Priority-3 candidates:** Wave 12 added `thien_hy:menh/tat_ach` (`thien_hy:phu_the` stays `NO_SOURCE`), `tang_mon:phu_mau/quan_loc/no_boc` (`thien_di/phu_the` stay `NO_SOURCE`; `juan1-fawei:L10` temporal pair stays unindexed), `thien_khong:phuc_duc/huynh_de` (`8` `NO_SOURCE` guarded), `qua_tu:menh` (`hoa_cai 6 + qua_tu 3` guarded), `thai_phu:menh/phong_cao:menh/tam_thai:menh,tat_ach/bat_toa:menh,tat_ach` (`36` `NO_SOURCE` guarded), and `an_quang:menh/thien_quy:menh` (`8` `NO_SOURCE` remain; Chinese *Toàn Thư* silence intact).
- **Separate Source-Bound Unit Guard:** `supset-prepared-cohorts.json` prepares `P2:thien_ma:phu_the:1` (`J3:518 + J2:516`); preserve `RF-P3-phu_the-thien_ma-W1-restoration` (`NAJ W1 v2_f0006 L8` standalone separation from `天魁天鉞`) as a **distinct source-bound unit (`:2`)** — never duplicate `:1`. Likewise keep Layer-3 `juan1-fawei:L10` temporal `thien_khoc + tang_mon` separate from natal `SUPGRP`/Wave-12 cells.

### 2.2 `#719` Erratum Notice (`REC-TB-01`) & `NAJ W1 v1_f0074–0083` Missing-Star Audit
- **`REC-TB-01` Erratum Note for Anti 2:** `#719` [toyo-bunko-jielan-research-v2/sources.json](../../release-preparation/toyo-bunko-jielan-research-v2/sources.json#L134) records `luoHongxianPrefaceStatus: "PRESENT_IN_CHEN_2021_TABLE"` (`有〈序〉`). Direct inspection of `7502.pdf` pp. 60–62 (`Stream W2-D` / `#718`) proves Chen pp. 60–61 Table Rows 3–4 classify Toyo Bunko `全集` under **`無〈序〉`** (`NO PREFACE`) and p. 62 reiterates that both Baohetang and Jinling Tang Qian prints lack Luo's preface, while `VII-3-157` (`106001887`) is `鈔本` (`hasImage: false`, `REC-TB-02/03`). Do not treat Toyo Bunko `VII-3-157` as a Luo-prefaced Ming print in supporting provenance notes.
- **`NAJ W1` `v1_f0074–0083` Missing-Star & Placement Audit (`Stream W2-D`):**
  - **`恩光天貴`:** **`0`** occurrences across `v1_f0074–0083`.
  - **`天廚`:** **`0`** occurrences across `v1_f0074–0083`.
  - **`地空`:** **`0`** occurrences (`5` `天空`, all hour-based at `v1_f0077 R c5` `亥上起子順安劫 逆回便是天空鄉`).
  - **9 extra 1581 *Jielan* Leaf 5 TOC stars (`天官貴人`, `天福貴人`, `孤辰`, `寡宿`, `劫殺`, `華蓋`, `桃花殺`, `大耗殺`, `破碎殺`):** **`0`** occurrences in `v1_f0074–0083`.
  - **Woodblock placement anomalies verified on `v1_f0075`–`0078`:** `v1_f0075 R c6` ink block `墨釘` (~7 chars in `文昌文曲`); `75 L c2` `逆至生月便調停` (not `正月`); `75 L c4` omits `戌`; `75 L c8` `丙丁猪鷄位` (`鷄`, not `狗`); `76 L c6` `亥卯未人酉戌房` (`酉`, no direction rule); `77 L c2` `奴夾地`; `78 L c6` `〔男命順 / 女命逆〕` on `長生` contradicted by `卷之六` charts.

---

## 3. `supSet.js` Alignment, Placement Discrepancies & Brightness Quarantine

### 3.1 `supSet.js` / `supportingPendingEval.js` Predicate & Pinyin Fixes Required Before `MDC-SUP*` Adoption
1. **Replace Pinyin Keys (`SUPSET-BUG-04`):** In [SUPSET.ai-delegated.draft.json](../../../planning/adoption/pending/MDC-SUPSET/SUPSET.ai-delegated.draft.json#L24-L27), replace `'zi_wei'`, `'tian_fu'`, `'tai_yang'`, `'tai_yin'` with canonical B3 IDs `'tu_vi'`, `'thien_phu'`, `'thai_duong'`, `'thai_am'`.
2. **Fix Wider-Arm `UNRESOLVED` & `P2-SHA` Host Guard (`SUPSET-BUG-01`, `SUPSET-BUG-02`):** In [supSet.js](../../../../backend/src/knowledge/semantics/domainContracts/supSet.js#L138-L145) & [supportingPendingEval.js](../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js#L73-L77), evaluate `UNRESOLVED` (never `NO_MATCH`) when `SUP-JI` wider-arm stars appear without a core `JI-B'` match; implement the `MDC-P2SETS/1#P2-SHA` host-palace guard (`that_sat`, `dia_khong`, `dia_kiep`, `kiep_sat` -> `UNRESOLVED`) in `supset_sha`; keep mandatory `excluded = new Set([hostStarId, ...cohostStarIds])` active in `supSet.js:128-131`.
3. **Registry, Wiring & `star` vs `starId` Schema Isolation (`SUPSET-BUG-03/05`, `SUPCTX-BUG-01..04`, `SUPBR-BUG-01..04`):** Register `MDC-SUPSET/1` & `MDC-SUPGRP/1` in `contracts.js`; split `6` mixed-polarity `SUPSET` cohorts and isolate `8` extra-unresolved cohorts; wire `supctx_xiangsheng` and reject unapproved verbs (`有/逢/同`) in `evalSupZoneTail`; keep `supBr.js` `star` brightness schema isolated from `formationsV3` `starId`.

### 3.2 Exact Placement & Brightness Divergences (`Stream W2-A` & `Stream W2-E`)
- **`Thiên Quý` (`60 / 360`, days `1, 7, 13, 19, 25`):** B3 `vanKhuc - day + 2` (reverse) vs upstream `vanKhuc + day - 2` (forward); `Ân Quang` matches `360 / 360`. Keep `SOURCE_AMBIGUOUS`.
- **`Thiên Trù` (`9 / 10`):** B3 `Quý -> Tuất` (`T1 §8.32`) vs upstream `SCHOOL_AX.TC` / `iztro` `Quý -> Hợi` (`癸豬堂`). Record as `SOURCE_VARIANT`.
- **`Bác Sĩ 12 — Quan Phủ` (`12 / 12 × 2`):** B3 `bsArray.json` `Quan Phủ` (`quan_phu_1ee7`, `官府`) vs `T1` literal `Quan Phù` (homonymous with `Thái Tuế[4]` `quan_phu_f9`). Keep identity separation & `SOURCE_AMBIGUOUS`.
- **`Hỏa / Linh` (`168 / 288`):** Upstream counts always forward; B3 reverses by `isThuan` (`T1`) while using `Hợi-Mão-Mùi` `Dậu/Tuất` start (modern/*Quanshu* hybrid vs `T1` literal `Dần/Tuất`). Note `W1 v1_f0076 L c6` literally carves `酉`.
- **`Chủ Thân Ngọ` (`11 / 12`, `18,192 / 26,328` dataset charts):** All `8,136` diffs are `Canh Ngọ` (`1990`): B3 `tuviRules.mjs` `Ngọ -> Linh Tinh` (P0) vs upstream `Ngọ -> Hỏa Tinh`.
- **`SB_QS` `鈴星` Copy Bug:** Reject upstream `SB_QS` / `iztro` `鈴星` brightness (verbatim copy of `火星` row `[陷,得,庙,利,...]`).
- **`SB_ZZ` vs `T1` ([starStatus.json](../../../../backend/src/data/starStatus.json)):** `SB_ZZ` (`Renhuai123` Trung Châu 5-tier table: `105/168` vs `SB_QS` with `63` major diffs; `58/168` vs `T1` `starStatus.json` with `14` reversals; `479/528` supporting vs `SB_QS` with `6` reversals; dead `SCHOOL_BRIGHTNESS_ZZ` `28/168`; `Kình/Đà` spans `8` palaces) stays strictly quarantined under Trung Châu `SCHOOL_RULE`; disclose `starStatus.json`'s `8` unsourced supporting/`Tứ Hóa` rows as `"chưa có nguồn"` (`D6-B`) without promotion.

---

## 4. Six Mandatory Homonym & License Quarantines (Zero Tolerance)

1. **`天空` in *Toàn Thư* (`W1/WS*/J2/J3`) = hour-based `dia_khong`, NEVER `thien_khong`:** Confirmed by `v1_f0077 R c5` (`0` `地空`) and 1581 *Jielan* Leaf 3; protects `8` remaining `NO_SOURCE` cells on `thien_khong` plus `tai_bach` `BLK`.
2. **`兩重華蓋` (`w1_dingju_C.txt#L55`) ≠ `hoa_cai`:** Denotes double `Lộc` + `Không Kiếp`; protects `6` `NO_SOURCE` + preserved P0 retraction `hoa_cai:no_boc`.
3. **`武曲寡宿` (`w1_tongyuan_E.txt#L26`) ≠ `qua_tu`:** Epithet for `Vũ Khúc`; protects `3` `NO_SOURCE` on `qua_tu`.
4. **`台輔 / 三台 / 八座` Office-Title & 6-Palace Homonyms ≠ `thai_phu / tam_thai / bat_toa`:** Protects `36` remaining `NO_SOURCE` cells (`10 + 10 + 8 + 8`).
5. **`an_quang / thien_quy` Chinese *Toàn Thư* Silence:** `0` prose hits across `W1` (incl. `v1_f0074–0083`), `J2`, `J3`, `WS*`, `QA` (Wave-12 `menh` came solely from `Tân Biên 4.2.6`); never cite `DZ1485` `天乙=天貴`.
6. **Agent I Rejections & License/Provenance Quarantines:** Preserve all `8` Wave-12 rejections (`quan_phu_1ee7:menh`, `hong_loan:no_boc`, `hoa_cai:no_boc`, `hi_than:dien_trach/huynh_de`, `thien_dieu:no_boc` 6.3 chart, `quoc_an:dien_trach/tai_bach` 19.1.1); NEVER import `CC BY-NC-SA 4.0` Master Ni directories (even for `thien_ma:no_boc/tu_tuc`), `0/75` modern classics compilations, `19` modern heuristic detectors, `2016` ISBN `9789888317127` annotations/dependent web sites, or cite Toyo Bunko `VII-3-157` as a Ming woodblock.
