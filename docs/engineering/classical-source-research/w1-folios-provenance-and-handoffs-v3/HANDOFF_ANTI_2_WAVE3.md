# Wave-3 Anti 2 Handoff — Post-Wave-13 `473 -> 500/948`, `99` `SOURCE_READY`, `49/47` Cohorts & Layer-1 Guardrails (`a5fada80`)

- **Package:** `w1-folios-provenance-and-handoffs-v3` | **Baseline commit:** `a5fada80d1b47e08e5a7457b9a7d6be8e33381b8`
- **Audience:** **Anti 2** (Supporting-Star Contextual Coverage Post-Wave 13, Layer-1 School Verification, `1581 Tiệp Lãm`/VN Provenance & Guardrails)
- **Machine Payload:** [w1-wave3-folios-and-provenance-matrix.json](./w1-wave3-folios-and-provenance-matrix.json) (verified by [verify-w1-wave3-and-handoffs.mjs](../../../../scripts/research/verify-w1-wave3-and-handoffs.mjs))
- **Status Guard:** `sourceAuthentication: "UNRESOLVED"` · `rights: "UNRESOLVED"` · `editorialRelease: "WITHHELD"` · `expertVerified: false` · `modernCopyrightedTextExcluded: true` · `sourceFidelity: "NOT_REVIEWED"` · `traditionalValidation: "NONE"`.
- **Unmerged Wave-3 Sibling Packages (plain paths only; never relative links until merged):**
  - `docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/` (W3-PR1)
  - `docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/` (W3-PR2)
  - `docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/` (W3-PR3)

---

## 1. Wave-13 Census Sync (`DRIFT-03`) & `49` Cohorts Across `47` Distinct Cells

1. **Fix `DRIFT-03` in [census.mjs](../../supporting-campaign/contextual-wave-13/census.mjs#L88) & [COVERAGE_REPORT.md](../../supporting-campaign/contextual-wave-13/COVERAGE_REPORT.md#L9-L10):**
   - Unioning all `7` prepared cohort packets yields **`49` unique `unitId`s across `47` distinct cells** (matching [supporting-campaign/README.md](../../supporting-campaign/README.md#L10)): `supctx` (`13/12`: `loc_ton:dien_trach` `:2/:3`), `supctx-next-6` (`6/6`), `supbr` (`7/7`), `supgrp` (`4/4`), `supset` (`17/17`, incl. `loc_ton:dien_trach:4`), `wave4` (`0/0`, `2` quarantined `co_than`), and [supporting-wave13-prepared-cohorts](../../release-preparation/supporting-wave13-prepared-cohorts/README.md) (`2/2`: `P2:loc_ton:thien_di:1`, `P2:van_khuc:phu_mau:1`).
   - `census.mjs:88` currently hardcodes `44 + w13Distinct` (`= 46`), perpetuating the `REC-CENSUS-01` `44`-vs-`45` off-by-1 error; replace `44` with `45` (or compute dynamically across all `7` cohort files) so `preparedCellsTotal = 47`.
   - Synchronize `census-wave13.generated.json` and `COVERAGE_REPORT.md:10` with post-`#728` [v3-release.v1.json](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) counts (**`15 RELEASED` in `14` cells**, **`1 WITHHELD`** `P2:loc_ton:dien_trach:1`), replacing the stale pre-`#728` `12 RELEASED` / `11` cells / `4 WITHHELD` header.
2. **Wave-13 Additions (`464 -> 473/948`):** Preserves `-2` P0 retractions (`hoa_cai:no_boc`, `hong_loan:no_boc`), adds `5` `B_CLASSICAL_PR722_INTEGRATION` (`thien_hy:phu_the`, `bac_si:menh`, `thanh_long:menh`, `tu_phu:menh`, `quan_phu_1ee7:menh` — see [w1_juan4_restorations_wave13.txt](../../../knowledge/research/knowledge-wave-13/w1_juan4_restorations_wave13.txt)) and `4` `C_TAN_BIEN_GROUP_SCAN` (`tieu_hao:dien_trach`, `bach_ho:tai_bach`, `thien_khoc:tai_bach`, `thien_hu:tai_bach`), leaving **`359` `BLOCKED_WITH_EVIDENCE`**, **`99` `SOURCE_READY`**, and **`475` `NO_SOURCE`**. All `83` `#722` `RF-*` IDs, `49` prepared `P2:*` cohorts, and `213` V3 candidates have **`0` ID collisions**.

---

## 2. `99` `SOURCE_READY` & `49` Prepared Cohorts Decomposition by `MDC-SUP*`

- **Zero New Host-Only Yield:** Among all `99` `SOURCE_READY` unregistered cells and all `49` prepared cohorts, **`0`** new units qualify as contract-free host-only cells (`P2:da_la:tat_ach:1`, `P2:hoa_tinh:phuc_duc:1`, `P2:dia_kiep:menh:2` were already released in `#728`).
- **`49` Prepared Cohorts (`47` Distinct Cells = `41` `SOURCE_READY` + `4` `SUPGRP` `BLOCKED_WITH_EVIDENCE` + `2` `REGISTERED_WITHHELD`):**
  - Contract prerequisites ([supSet.js](../../../../backend/src/knowledge/semantics/domainContracts/supSet.js#L53-L57)): `MDC-SUPSET/1` depends on `MDC-SUPCTX/1#SUP-ZONE`, so adopting `MDC-SUPSET/1` alone yields `0/49` unlocks.
  - Cumulative positive-match unlock curve across adopted contracts:
    - `[]` -> `0/49` cohorts (`0` cells)
    - `[MDC-SUPBR/1]` -> `3/49` (`3` cells, `3` `SOURCE_READY`)
    - `[MDC-SUPGRP/1]` -> `4/49` (`4` cells, `0` `SOURCE_READY` — all `4` are `BLOCKED_WITH_EVIDENCE` `thien_khoc/thien_hu` × `menh/phu_mau`)
    - `[MDC-SUPCTX/1]` -> `20/49` (`19` cells, `18` `SOURCE_READY`; unlocks Wave-13 `P2:loc_ton:thien_di:1`)
    - `[MDC-SUPCTX/1, MDC-SUPBR/1]` -> `28/49` (`27` cells, `26` `SOURCE_READY`; unlocks Wave-13 `P2:van_khuc:phu_mau:1`)
    - `[MDC-SUPCTX/1, MDC-SUPBR/1, MDC-SUPSET/1]` -> `45` gate-unlocked cohorts (`43` cells), `39` positive-match (`37` cells, `36` `SOURCE_READY`, `5` extra-unresolved fail-closed)
    - All `4` (`+ MDC-SUPGRP/1`) -> `49` gate-unlocked (`47` cells), `43` positive-match (`41` cells, `36` `SOURCE_READY`)
- **`58` Unprepared `SOURCE_READY` Cells (`99 - 41 = 58`):**
  - **`5` immediately actionable under staged triple (`MDC-SUPBR/1 + MDC-SUPCTX/1 + MDC-SUPSET/1`):** `kinh_duong:thien_di`, `da_la:phuc_duc`, `da_la:no_boc`, `da_la:thien_di`, `van_khuc:tat_ach`.
  - **`53` blocked beyond staged `MDC-SUP*`:** `26` non-`J2` brightness profile gaps, `8` unsupported verb/token, `6` `OD-SUP-THAN-01 Q1` + `5` `Q2`, `5` `hao_ky` / co-star, `2` pre-553 Mệnh essays, `1` temporal + undefined set.

---

## 3. `475` `NO_SOURCE` Closure Audit (`27`-Cell Gap to `500/948`)

Exhaustive scan across **`32` committed `W1` & Q&A files** finds **`0` clean standalone promotable `NO_SOURCE` cells** and only **`4` bounded cross-reference / placement leads** (`W3S15-BOUNDED-01..04`: `cu_mon` opposite `bach_ho`, `thai_am` wife-significator trio held in Wave 13, `thai_duong:tu_tuc` `bat_toa` homonym-gated, `thien_thuong:no_boc` fixed-seat placement/clamping at [w1_tongyuan_H.txt](../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_H.txt#L24)). Exact structural partition of the `475` `NO_SOURCE` cells:

| Structural Partition of `475` `NO_SOURCE` Cells | Cells |
|---|---:|
| P0 retracted human-adjudication cells (`hoa_cai:no_boc`, `hong_loan:no_boc`) | `2` |
| Structurally unreachable natal fixed-seat cells (`thien_thuong` / `thien_su` outside fixed seats) | `20` |
| Fixed-seat placement & clamping-only cell (`thien_thuong:no_boc`) | `1` |
| Homonym & classical-silence guarded Priority-3 cells (`GR-01..GR-05`) | `63` |
| Completely unattested `0/12` stars (`7` stars × `12` after `tu_phu:menh` moved in Wave 13) | `84` |
| Other partially researched stars' unattested palace cells | `305` |
| **Total `NO_SOURCE`** | **`475`** |

**Actionable path:** Do not fabricate cells from committed `W1`/Q&A fragments. Closing the `27`-cell gap to `500/948` requires new un-transcribed primary `NAJ W1` plate reads (e.g., `v1_f0078 R–L`, `v1_f0079 R–L`) or Wikisource `卷一`/`卷二` Q&A verified against `W1`; otherwise issue an exhaustive `NO_SOURCE` closure report documenting the `473/948` verified ceiling.

---

## 4. Layer-1 `#727` Audit, `NAJ W1` / *Tiệp Lãm* / VN Provenance & Mandatory Quarantines

- **Layer-1 `#727` Audit & `schoolProfile.js` (`3/10` wired):** [vn-tam-hop-foundation-audit-v1](../../supporting-campaign/vn-tam-hop-foundation-audit-v1/README.md) proves `100%` Layer-1 coordinate parity across `150` `(cucId, day)` states (`2,100` cells), `40` `tuHoaMap` cells (`36/40` unanimous), `60/360` `Thiên Quý` reverse overlap (days `{2,8,14,20,26}`), and **`15` deliberate VN divergences**. In [schoolProfile.js](../../../../backend/src/engine/schoolProfile.js#L6-L48) + [tuviRules.mjs](../../../../backend/src/engine/tuviRules.mjs#L221-L274), only `3/10` flags (`chuMenhBy`, `vanTinhNham`, `luuHaTable`) are wired while `7/10` (`chuThanNgo`, `ducBy`, `phaToaiBy`, `duongPhuBy`, `leapMonth`, `tyHour`, `thienThuongSwap`) remain descriptive metadata.
- **New Wave-3 `NAJ W1` & *Tiệp Lãm* / VN Provenance Constraints:**
  - `1581 Tiệp Lãm` `12865_P_1655225484638.jpg` (`10×22`), `4096` (`○安恩光天貴訣`, `○安天才天壽台輔封誥訣`), and `4912` (`地空` + `○安天空訣` TOC) vs `NAJ W1 v1_f0074–0083` (`0` hits) confirm structural non-identity between 1581 *Jielan* and `NAJ W1` (`v2_f0029 R c3` also flags `魁鈴` typo in `卷之四` `父母`).
  - Keep **Nguyễn Phát Lộc** (*Tử Vi Hàm Số* & *Tử Vi Tổng Hợp*) strictly distinct from **Nguyễn Mạnh Bảo** (*Tử-vi bổ-túc* 1958, `LCCN 90147980`, `rightsCode: "ic"`), keep Toyo Bunko `VII-3-157` (`106001887`) as unimaged `鈔本` under `無〈序〉`, and never cite `V1/V2` (Vũ Tài Lục) as independent Chinese evidence.
- **Zero-Tolerance Quarantines (`GR-01..GR-05` + `XIAOER_I_72_75_PLUS_GR_07` + `Class D` IP):**
  - `天空` in *Toàn Thư* = `dia_khong` (never `thien_khong`); `兩重華蓋` ≠ `hoa_cai`; `武曲寡宿` ≠ `qua_tu`; `台輔/三台/八座` office/6-palace terms ≠ `thai_phu/tam_thai/bat_toa`; `an_quang/thien_quy` Chinese *Toàn Thư* silence (`0` hits); preserve `hoa_cai:no_boc` & `hong_loan:no_boc` P0 retractions + `I:72–75` `tieu_hao` omission; exclude all Master Ni `CC BY-NC-SA 4.0` commentary directories, unverified `0/75` classics data, pre-generated chart archives, commercial transcription portals, and the `2016` `ISBN 978-988-8317-12-7` editorial apparatus.
