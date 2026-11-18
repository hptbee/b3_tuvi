# SA-09 — Remaining 12 `SOURCE_READY` Cells Investigation & Batch O Disposition Dossier

- **Subagent:** `SA-09`
- **Batch ID:** `batch-o-remaining-12-source-ready`
- **Manifest:** [`batch-o-remaining-12-source-ready.v1.json`](batch-o-remaining-12-source-ready.v1.json)
- **Schema:** `b3.wave6-sa09-remaining-12-source-ready/1`
- **Status:** `INVESTIGATED_AND_PACKAGED_PENDING_DECISIONS_INERT`
- **Publication / V3 Registration:** `WITHHELD` (`registeredInV3Release: false`, `interpretationAllowed: false`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`)

---

## 1. Complete `SOURCE_READY` Accounting (`87 + 12 = 99`)

Across the 948-cell supporting-star catalog (`473` `SOURCE_RESEARCHED` / `475` `NO_SOURCE`), exactly **99 distinct cells** carry `SOURCE_READY` status:

1. **Prepared through Wave 15** ([`source-ready-30-disposition.json`](../../supporting-wave15-prepared-cohorts/source-ready-30-disposition.json)): `99` prepared cohorts covering `94` distinct cells, of which **`81`** are `SOURCE_READY` cells (`18` `SOURCE_READY` cells remained unprepared after Wave 15: `6` pre-`J2:553` Mệnh essays + `11` `OD-SUP-THAN-01` cells + `1` `dau_quan:quan_loc` temporal/natal cell).
2. **Prepared in Wave 5 Batch N** ([`wave5-ext-menh-cohorts.json`](../../supporting-wave5-ext-menh-cohorts/wave5-ext-menh-cohorts.json)): **`6`** pre-`J2:553` Mệnh essay cells (`hoa_tinh:menh`, `huu_bat:menh`, `kinh_duong:menh`, `linh_tinh:menh`, `ta_phu:menh`, `van_xuong:menh`), advancing the prepared pool to `105` cohorts / `100` distinct cells and **`87` prepared `SOURCE_READY` cells** (`81 + 6 = 87`).
3. **Remaining `12` `SOURCE_READY` cells packaged in Batch O** ([`than-and-w1-leads-audit.v1.json`](../../../../planning/adoption/pending/SUP-EXT-BLOCKERS/than-and-w1-leads-audit.v1.json)):
   - **Group 1 (`2` cells — Classical *Toàn Thư* `諸星問答` `OD-SUP-THAN-01#Q1b`):** `thien_hinh:menh` (`P2:thien_hinh:menh:1`) and `thien_dieu:menh` (`P2:thien_dieu:menh:1`), authored as full `INERT` candidates with 8-field Vietnamese editorial, fail-closed `p2Unit` AST predicates, and 6 real `ENGINE_CAST` controls (3 per unit, including Thân != Mệnh non-conflation witnesses).
   - **Group 2 (`1` cell — Temporal / Natal Split Dossier):** `dau_quan:quan_loc`, strictly isolating the classical Layer-3 temporal annual/monthly pointer `J2:764` (`MDC-D7/1`) from the metadata-only Tân Biên natal witness `T1-3.51` (`OD-SRC-TB-01` + `AUSPICIOUS_SET_AND_QUANTITY_THRESHOLD`).
   - **Group 3 (`9` cells — Metadata-Only Fail-Closed Tân Biên `OD-SUP-THAN-01` Dispositions):** `4` `Q1a` Mệnh/Thân cells (`tue_pha:menh`, `thien_ma:menh`, `dao_hoa:menh`, `hong_loan:menh`) and `5` `Q2` chapter-introduction caution cells (`thai_tue:phu_the`, `tuong_quan:phu_the`, `phuc_binh:phu_the`, `thien_khoc:tat_ach`, `thien_hu:tat_ach`), recorded with exact SHA-256 evidence pins and zero raw Tân Biên text per `OD-SRC-TB-01`.

$$\text{Prepared Pool } (87) + \text{Batch O Remaining } (12) = 99 \text{ Total } \texttt{SOURCE\_READY} \text{ Cells}$$

---

## 2. Group 1 — Authored Classical *Toàn Thư* `諸星問答` `Q1b` `INERT` Candidates (`2` Cells)

Unlike the 9 Tân Biên cells under [`OD-SUP-THAN-01.draft.md`](../../../supporting-campaign/contextual-wave-2/OD-SUP-THAN-01.draft.md), `thien_hinh:menh` and `thien_dieu:menh` are grounded in committed classical Chinese primary text from *Tử Vi Đẩu Số Toàn Thư* (`諸星問答`). Each is authored as an `INERT` candidate in [`batch-o-remaining-12-source-ready.v1.json`](batch-o-remaining-12-source-ready.v1.json) without converting the `守命身` / `守身命` compound into ordinary Mệnh-only prose or allowing Thân occupancy to match a Mệnh unit.

| Unit ID | Cell | Evidence File & LF SHA-256 | Line 3 Clause & LF SHA-256 | Fail-Closed Predicate Operands | Editorial Digest SHA-256 |
| --- | --- | --- | --- | --- | --- |
| `P2:thien_hinh:menh:1` | `thien_hinh:menh` | [`qing-hinh.txt`](../../supporting-five-foundation/evidence/qing-hinh.txt) (`2f81dddfa611714459b75ada1d99592fa3329d570c0171ac49cf3903332012f2`) | `天刑守命身，不為僧道定主孤刑，不夭則貧。父母兄弟不得全，二限逢之主出家，官事牢獄失財，入廟則吉。` (`5038ef9cbaa6454ed7c639838fd9dbe71d60ca967cf65009d04de53c5ffc9e69`) | `star_present(thien_hinh@menh)` + `unresolved(OD_SUP_THAN_01_Q1B_SHEN_MING_SCOPE)` + `unresolved(THIEN_HINH_MIAO_REVERSAL_UNRESOLVED)` | `e5898f15b093525dc5fb537029dc1dcf34d46fab66d96f211fffe98f2a21840b` |
| `P2:thien_dieu:menh:1` | `thien_dieu:menh` | [`qing-dieu.txt`](../../supporting-five-foundation/evidence/qing-dieu.txt) (`f1e82bc1cf91e5300eff700fe23bb66b9719c5c5243295c5fb895326810ff525`) | `天姚守身命，心性陰毒，多疑恐、善顏色、風流多婢、主淫。` (`5775aed069e19c8d33062192081cac0411172cd5ea19d70cd6a81d0f8320ddc4`) | `star_present(thien_dieu@menh)` + `unresolved(OD_SUP_THAN_01_Q1B_SHEN_MING_SCOPE)` | `74f25f5947d95f794cac7afd214c950701d9e2b3b2aa76216e9ffe7d7f7dfc89` |

### Policy & Non-Conflation Verification (`Group 1`)
- **8-Field Editorial Policy (`OD-INTERP-01` / `OD-INTERP-02`):** Both candidates pass `validEditorial`, contain `0` Han characters (`/[\u4e00-\u9fff]/`), `0` internal code leaks, and `0` `personalPredictionHits`, while preserving unsoftened classical adverse and kin/longevity/morality readings (`cô độc, hình khắc, không yểu thì bần; cha mẹ, anh em không được toàn vẹn` and `tâm tính âm độc, đa nghi, hay sợ... phong lưu, nhiều tỳ nữ và chủ dâm`).
- **Real `ENGINE_CAST` Controls & Thân != Mệnh Non-Conflation Proof (`6` controls):**
  - `P2:thien_hinh:menh:1`:
    1. `unresolvedHostMatch` (`1984-01-01` hour `10` male; Mệnh at Mùi `branchId=8` with `thien_hinh`, Thân at Tị `branchId=6`): evaluates `UNRESOLVED` (`UNRESOLVED_OPERAND:OD_SUP_THAN_01_Q1B_SHEN_MING_SCOPE`).
    2. `negativeAbsent` (`1984-01-01` hour `0` male; Mệnh at Tí `branchId=1` without `thien_hinh`): evaluates `NO_MATCH` (semantic `DOES_NOT_APPLY`).
    3. `thanNotEqualMenhControl` (`1984-01-01` hour `14` male; Mệnh at Tị `branchId=6` without `thien_hinh`, Thân at Mùi `branchId=8` `phuc_duc` WITH `thien_hinh`): evaluates `NO_MATCH` (semantic `DOES_NOT_APPLY`), proving Thân occupancy never matches a Mệnh unit.
  - `P2:thien_dieu:menh:1`:
    1. `unresolvedHostMatch` (`1984-01-01` hour `2` male; Mệnh at Hợi `branchId=12` with `thien_dieu`, Thân at Sửu `branchId=2`): evaluates `UNRESOLVED` (`UNRESOLVED_OPERAND:OD_SUP_THAN_01_Q1B_SHEN_MING_SCOPE`).
    2. `negativeAbsent` (`1984-01-01` hour `0` male; Mệnh at Tí `branchId=1` without `thien_dieu`): evaluates `NO_MATCH` (semantic `DOES_NOT_APPLY`).
    3. `thanNotEqualMenhControl` (`1984-01-01` hour `22` male; Mệnh at Sửu `branchId=2` without `thien_dieu`, Thân at Hợi `branchId=12` `phu_the` WITH `thien_dieu`): evaluates `NO_MATCH` (semantic `DOES_NOT_APPLY`), proving Thân occupancy never matches a Mệnh unit.

---

## 3. Group 2 — Temporal / Natal Split Dossier for `dau_quan:quan_loc` (`1` Cell)

The `dau_quan:quan_loc` cell is packaged as a strict dual-witness split dossier in [`batch-o-remaining-12-source-ready.v1.json`](batch-o-remaining-12-source-ready.v1.json) to prevent conflating Layer-3 annual/monthly transit pointers with Layer-2 natal palace readings:

1. **Classical Layer-3 Temporal Witness (`J2:764`):**
   - **Source:** [`derived-juan2.txt`](../../../../knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt) line `764` (file LF SHA-256 `b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7`, line LF SHA-256 `c48007d509ec1822c43f5ebccb8c90b4f6310942052844e84ae5591053216bf2`).
   - **Clause:** `鬥君遇吉其年月財官旺，逢兇忌財官不顯達，有勞祿奔波。`
   - **Gate & Isolation:** Gated on `MDC-D7/1` (`TEMPORAL_DOU_JUN_NOT_NATAL_PALACE`). Because `其年月財官旺` explicitly addresses annual/monthly temporal transit (`鬥君`), it is strictly excluded from natal `MDC-SUPCTX/1` and is **never** converted into ordinary natal Quan Lộc prose.
2. **Tân Biên Layer-2 Natal Witness (`T1-3.51`, Metadata-Only):**
   - **Evidence Pin:** [`t1-3-51.txt`](../../supporting-tanbien-pairs-1/evidence/t1-3-51.txt) (`1842af4e321bcd855befd2260e115be9adaeaaa842c4b86d9e58ab269cdedda5`), proposal ID `SUP-CTX2:dau_quan:quan_loc:T1-3.51`.
   - **Gate & Isolation:** Metadata-only pin with **zero raw Tân Biên text reproduced** per `OD-SRC-TB-01`. Gated on `OD-SRC-TB-01` local PDF page reproduction/acquisition replay and `AUSPICIOUS_SET_AND_QUANTITY_THRESHOLD`.

---

## 4. Group 3 — Metadata-Only Fail-Closed Dispositions for the 9 Tân Biên `OD-SUP-THAN-01` Cells (`Q1a` = 4, `Q2` = 5)

All 9 Tân Biên cells under [`OD-SUP-THAN-01.draft.md`](../../../supporting-campaign/contextual-wave-2/OD-SUP-THAN-01.draft.md) are packaged as metadata-only fail-closed dispositions (`rawTanBienTextIncluded: false`, `convertedToNatalPalaceProse: false`):

| # | Cell | Sub-Question | Source Track | Section | Committed Evidence Path | Evidence LF SHA-256 | Required Decisions |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `tue_pha:menh` | `Q1a` | `TAN_BIEN` | `T1-3.62` | [`tue-pha.txt`](../../supporting-cohort-d-1/evidence/tue-pha.txt) | `d88ca3e9aa1d519fcd9904c62490678afa4985697664bb53f174e8addbd7ac03` | `OD-SUP-THAN-01#Q1a`, `OD-SRC-TB-01` |
| 2 | `thien_ma:menh` | `Q1a` | `TAN_BIEN` | `T1-3.30` | [`q3-t1-ma.txt`](../../../../knowledge/research/v3-f01-source-closure/evidence/q3-t1-ma.txt) | `0c12cce3095a168f98d33040d33dabae6b41502b32c3f3fd4e2592e88d483ac1` | `OD-SUP-THAN-01#Q1a`, `OD-SRC-TB-01` |
| 3 | `dao_hoa:menh` | `Q1a` | `TAN_BIEN` | `T1-3.36` | [`t1-3-36.txt`](../../supporting-tanbien-pairs-1/evidence/t1-3-36.txt) | `de12dbc85d3ef0b3f39f31a3007cf4d07a079539293425f389d02166e688bbdc` | `OD-SUP-THAN-01#Q1a`, `OD-SRC-TB-01` |
| 4 | `hong_loan:menh` | `Q1a` | `TAN_BIEN` | `T1-3.36` | [`t1-3-36.txt`](../../supporting-tanbien-pairs-1/evidence/t1-3-36.txt) | `de12dbc85d3ef0b3f39f31a3007cf4d07a079539293425f389d02166e688bbdc` | `OD-SUP-THAN-01#Q1a`, `OD-SRC-TB-01` |
| 5 | `thai_tue:phu_the` | `Q2` | `TAN_BIEN_CH14` | `T1-Ch14-Intro` | [`chapter.txt`](../../../supporting-campaign/phuc-binh-phu-the/evidence/chapter.txt) | `1ac9ce129b2cb6f10415a99256804509cf758dd843faffe82b2f4c701319c182` | `OD-SUP-THAN-01#Q2`, `OD-SRC-TB-01` |
| 6 | `tuong_quan:phu_the` | `Q2` | `TAN_BIEN_CH14` | `T1-14.27` | [`section.txt`](../../../supporting-campaign/phuc-binh-phu-the/evidence/section.txt) | `79253f4701c3da84df30efec6e974e647a1cfe489e1d2f425e0e7f3c428e8499` | `OD-SUP-THAN-01#Q2`, `OD-SRC-TB-01` |
| 7 | `phuc_binh:phu_the` | `Q2` | `TAN_BIEN_CH14` | `T1-14.26` | [`section.txt`](../../../supporting-campaign/phuc-binh-phu-the/evidence/section.txt) | `79253f4701c3da84df30efec6e974e647a1cfe489e1d2f425e0e7f3c428e8499` | `OD-SUP-THAN-01#Q2`, `OD-SRC-TB-01` |
| 8 | `thien_khoc:tat_ach` | `Q2` | `TAN_BIEN_CH11` | `T1-Ch11-Intro` | `null` (pending local PDF p.181 capture) | `null` | `OD-SUP-THAN-01#Q2`, `OD-SRC-TB-01` |
| 9 | `thien_hu:tat_ach` | `Q2` | `TAN_BIEN_CH11` | `T1-Ch11-Intro` | `null` (pending local PDF p.181 capture) | `null` | `OD-SUP-THAN-01#Q2`, `OD-SRC-TB-01` |

---

## 5. Verification Suite

Run the dedicated SA-09 test suite:

```bash
node --test backend/test/supportingWave6Sa09Remaining12.test.mjs
```
