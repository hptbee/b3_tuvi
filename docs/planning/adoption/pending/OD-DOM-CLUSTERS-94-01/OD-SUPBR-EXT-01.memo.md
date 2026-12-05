# Cluster 3 Decision Memo (`OD-SUPBR-EXT-01`) — Non-`J2` Brightness, Hỏa/Linh Edition Clash & Quantity Thresholds (`INERT`)

> **Governance Posture:** `DRAFT_PENDING_OWNER_DECISION_INERT` (`WITHHELD` / `0` automatic releases).
> Backing evaluator & 12-branch conflict matrix: [`cluster94InertEvaluator.mjs`](./cluster94InertEvaluator.mjs) (`evalExtendedBrightnessLeaf`, `compareHoaLinhBrightnessTables`, `HOA_LINH_CROSS_EDITION_TABLES`).

---

## 1. Exact Scope (`26` Disjoint Cluster Cells + `2` Batch P2 Addendum Cells = `28` Marginal)

- **Disjoint `CLUSTER_EXTENDED_BRIGHTNESS` (`26` cells / `26` units):**
  - `hoa_tinh` (`7`: `huynh_de`, `menh`, `no_boc`, `phu_the`, `tai_bach`, `tat_ach`, `tu_tuc`)
  - `linh_tinh` (`10`: `dien_trach`, `huynh_de`, `menh`, `no_boc`, `phu_the`, `quan_loc`, `tai_bach`, `tat_ach`, `thien_di`, `tu_tuc`)
  - `kinh_duong` (`6`: `huynh_de`, `menh`, `phu_mau`, `phu_the`, `phuc_duc`, `tu_tuc`)
  - `da_la` (`3`: `huynh_de`, `phu_the`, `tu_tuc`)
- Note: `hoa_tinh:phu_the` and `linh_tinh:phu_the` sit in `CLUSTER_EXTENDED_BRIGHTNESS` here (`26` total) while [`OD-SUPBR-EXT-01-BATCH-P2-ADDENDUM.v1.json`](../WAVE8-SUPPORTING-BLOCKERS/OD-SUPBR-EXT-01-BATCH-P2-ADDENDUM.v1.json) reconciles `26 + 2 = 28` non-`supbr-j2-wave3` cells (`van_xuong`/`ta_phu`/`huu_bat` cells sit in `CLUSTER_COSTAR_PAIRING`).
- **Post-`#1028` Override Guard:** `hoa_tinh:no_boc` and `linh_tinh:dien_trach` have `or`-branches (`supctx_solo`, `supctx_zone_tail`, `supset_ji softening`) that match under active `scope-003` if evaluated alone; [`cluster94InertEvaluator.mjs`](./cluster94InertEvaluator.mjs) forces both to `UNRESOLVED` under `OD-SUPBR-EXT-01`.

---

## 2. Primary Cross-Edition Conflict (`Hỏa Tinh` / `Linh Tinh` 12 Branches)

| Edition / Proposal | `Hỏa Tinh` (12 Branches) | `Linh Tinh` (12 Branches) | Conflict Summary |
| :--- | :--- | :--- | :--- |
| **Qing Toàn Thư (`WQC` [`ws2-1963110.txt`](../../../../knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt) / `WS3`)** | `寅午戌=廟`, `巳酉丑=得地`, `申子辰=陷`, `亥卯未=利益` (`WS3` omits `利益`) | Same as `Hỏa Tinh` | Canonical Qing table |
| **Ming NAJ `W1V` ([`w1_tongyuan_E.txt`](../../../../knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt))** | `寅午戌=廟`, `巳酉丑=地`, `申子辰=陷` (`亥卯未` omitted) | `寅卯午戌=廟`, `辰巳未申=地`, `子丑酉亥=陷` | **`Linh Tinh` clashes across `7` branches `[2,4,5,8,9,10,12]` (`5` hard reversals `[2,5,9,10,12]`)** |
| **Wave 17 `RULE-BRIGHT-01/02`** | `寅午戌=miếu`, `申子辰=đắc`, `巳酉丑+亥卯未=hãm` | Same as `Hỏa Tinh` | Reverses `申子辰` (`陷 -> đắc`) & `巳酉丑` (`得地 -> hãm`) vs Toàn Thư |

Additional sub-gates: `J2:480` birth-year triads & `東南/西北` region (`hoa_tinh:menh`, `linh_tinh:menh`), `kinh_duong:menh` `閑宮` (`J2:459`), and `OD-SUP-QUANTITY-01` (`眾吉星` / `吉星多` / `>= 3` malefics in TPTC).

---

## 3. Smallest-Necessary Owner Options

- **Option A (Recommended Fail-Closed Baseline):** Keep `OD-SUPBR-EXT-01` `UNRESOLVED` (`BRIGHTNESS_NO_J2_TABLE`) for all `5` non-`J2`-table stars (`hoa_tinh`, `linh_tinh`, `ta_phu`, `huu_bat`, `van_xuong`) and `kinh_duong:menh` (`閑宮`), never reading `starStatus.json` and keeping `OD-SUP-QUANTITY-01` `UNRESOLVED`.
- **Option B (Explicit Secondary Profile Selection):** Owner selects ONE named primary witness table (e.g., Qing `WQC/WS3` or Ming `W1V`, never synthetic Wave 17 compromises) as an isolated secondary brightness profile with mandatory conflict disclosure, plus explicit numeric threshold for `OD-SUP-QUANTITY-01`.
- **Option C (Defer):** Keep all `26` cells `INERT`.
