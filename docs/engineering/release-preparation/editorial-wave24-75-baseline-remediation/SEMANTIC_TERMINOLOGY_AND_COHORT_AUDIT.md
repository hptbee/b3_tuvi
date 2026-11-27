# Workstream A08 — Semantic, Terminology & Cohort AST Audit

> **Scope:** Semantic and AST-accuracy audit across all `75` committed baseline units in [`wave24-editorial-75-baseline-remediation.v1.json`](wave24-editorial-75-baseline-remediation.v1.json) (`COHORT_A1..COHORT_A5`). Zero mutations to runtime code, release artifacts, or baseline fixtures.

---

## 1. Core Astronomical & Engine Zone Terms Audited

| Term | Classical Meaning | AST Representation in the 75 Units | Evaluated by Current AST? | Editorial Rule Enforced in Wave 24 |
| :--- | :--- | :--- | :---: | :--- |
| `đồng cung` | Stars residing in the exact same palace (`branchId` / `functionPalaceId`). | `same_palace` or `star_present` targeting `functionPalaceId` directly. | **YES** | Only `functionPalaceId` (`bản cung`) is checked by AST; never confuse `đồng cung` with opposite or trine influences. |
| `xung chiếu` | Influence projected across the wheel axis from the opposite palace (`+6` branches). | **None** in the 75 baseline units. | **NO** | Never claim AST excludes or hides a reading when adverse stars appear only in `xung chiếu`. |
| `cung đối diện` | The palace directly opposite `functionPalaceId` (`(branchId - 1 + 6) % 12 + 1`). | **None** in the 75 baseline units. | **NO** | Explicitly state AST checks `bản cung` only, does not evaluate `cung đối diện`, and keeps opposite-palace extension as an open convention note. |
| `tam hợp` | The two trine palaces flanking `functionPalaceId` at `+/-4` branches. | **None** in the 75 baseline units (`tam_phuong_tu_chinh` is absent). | **NO** | Explicitly state `hai cung tam hợp` are `không xét đến` and `không tự động đánh giá hay loại trừ`. |
| `tam phương tứ chính` | The 4-palace group: `bản cung` + `cung đối diện` + `hai cung tam hợp`. | `tam_phuong_tu_chinh` operator exists in engine, **absent** on all 75 units. | **NO** | Flag classical `tam phương tứ chính` / `hội` scope as open/unsettled rather than asserting runtime coverage. |
| Non-evaluation phrasing | Disclosure sentence matching both `main` and PR `#968` lint rules (`OPPOSITE` + `TRINE && NOT_EVALUATED`). | Checked by `trineDisclosureOf` in [`v3TrineDisclosure.test.mjs`](../../../../backend/test/v3TrineDisclosure.test.mjs). | N/A (prose) | Must pair `không xét đến` / `không tự động đánh giá` with the exact AST-tested adverse stars of that unit. |

---

## 2. Real Positive & Negative Counterexamples (Executed via `evalPredicateAst`)

1. **`xung chiếu` / `cung đối diện` non-suppression counterexample (`P2:tu_vi:tai_bach:2`, `COHORT_A1`):**
   - *Predecessor flaw:* `exclusionVi` ended with `"Khi các sát tinh nói trên chỉ nằm ở cung đối diện, việc có tính đến chúng hay không còn tùy quy ước, nên lời luận cũng không được hiển thị."`
   - *Engine reality (`evalPredicateAst`):* On birth chart `{1960-09-25, 09:00, gender: 1}` (`Tài Bạch` at `Tí`), `Địa Không` sits in `cung đối diện` (`Ngọ`), `Tài Bạch` itself has no excluded stars, and `evalPredicateAst` returns **`APPLIES`** (`cond: MATCH`, `excl: NO_MATCH`), **not** withheld/excluded.
   - *Wave 24 correction:* Replaces the overstated `"nên lời luận cũng không được hiển thị"` claim with AST-accurate disclosure: AST evaluates `cung Tài Bạch` only and does not hide/exclude via `cung đối diện`.
2. **`tam hợp` non-evaluation counterexample (`P2:vu_khuc:tu_tuc:1`, `COHORT_A1` & `P2:thien_dong:tai_bach:1`, `COHORT_A3`):**
   - *Positive trine non-evaluation proof:* On `{1960-03-16, 21:00, gender: -1}` for `P2:vu_khuc:tu_tuc:1`, `Kình Dương` and `Linh Tinh` sit in `hai cung tam hợp` (`Tỵ`/`Dậu`), yet `evalPredicateAst` returns **`APPLIES`**; when `Kình Dương` sits inside `Tử Tức` (`{1960-01-01, 05:00, gender: 1}`), `evalPredicateAst` returns **`EXCLUDED`**.
3. **AST adverse-star subset precision (`P2:pha_quan:phu_mau:1` & `P2:that_sat:huynh_de:1` & `P2:cu_mon:phu_the:1`):**
   - *Negative boilerplate counterexample:* Writing generic `"sáu sát tinh (Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không, Địa Kiếp)"` for these units would be **false**:
     - `P2:pha_quan:phu_mau:1` (`COHORT_A5`, A07 dual): AST checks **only** `Kình Dương` and `Hỏa Tinh` (`unresolved:formation`), **not** `Đà La`, `Linh Tinh`, `Địa Không`, or `Địa Kiếp`.
     - `P2:that_sat:huynh_de:1` (`COHORT_A4`, A07 dual): AST checks **only** `Kình Dương`, `Hỏa Tinh`, `Linh Tinh` (`unresolved:formation`), **not** `Đà La`, `Địa Không`, or `Địa Kiếp`.
     - `P2:cu_mon:phu_the:1` (`COHORT_A4`), `P2:liem_trinh:phu_the:1` (`COHORT_A5`), `P2:that_sat:phu_the:1` (`COHORT_A4`): AST checks **only** `Kình Dương`, `Đà La`, `Hỏa Tinh`, `Linh Tinh` under `brightness` (`H`), **not** `Địa Không` or `Địa Kiếp`.
4. **Mixed `DIRECT` vs `UNRESOLVED` vs `CO_STAR` AST modes (`P2:tu_vi:tat_ach:1`, `P2:liem_trinh:dien_trach:1`, `P2:that_sat:quan_loc:2`):**
   - `P2:tu_vi:tat_ach:1` (`COHORT_A1`): `Kình Dương, Linh Tinh, Địa Không, Địa Kiếp` are `DIRECT` exclusions; `Đà La, Hỏa Tinh` are `UNRESOLVED` branches.
   - `P2:liem_trinh:dien_trach:1` (`COHORT_A5`) & `P2:thien_co:dien_trach:1` (`COHORT_A2`): `Đà La, Linh Tinh` are `DIRECT`, `Kình Dương` is `BRIGHTNESS`, `Hỏa Tinh` is `UNRESOLVED`, and `Địa Không, Địa Kiếp` are `CO_STAR`-only (with `Hỏa Tinh` or `Văn Xương/Văn Khúc/Tả Phù/Lộc Tồn`).
   - `P2:cu_mon:tat_ach:1` (`COHORT_A4`): Predecessor had an `OPPOSITE` sentence only for `Hóa Kỵ`, leaving opposite-palace adverse stars unstated and `vùng tam phương` without `không xét`. Wave 24 adds explicit AST-accurate `cung đối diện` + `hai cung tam hợp` disclosures for the `6` adverse stars and `5` auxiliary stars (`UNRESOLVED`).

---

## 3. Cohort-Level AST Distribution Summary

- **`COHORT_A1` (`15` units — `tu_vi`, `vu_khuc`, `thai_duong`):** `15` `TRINE_ONLY`, `0` dual; covers `6`-malefic direct, `dien_trach` mixed (`CO_STAR`/`BRIGHTNESS`/`UNRESOLVED`), `tu_vi:phu_the:1` (`4` direct + `2` `UNRESOLVED` with `Tả/Hữu`), `tu_vi:tat_ach:1` (`4` direct + `2` `UNRESOLVED`), and `thai_duong:phuc_duc:1` (`MDC-D3/1#L-10` + `MDC-P2SETS/1#P2-HAO`).
- **`COHORT_A2` (`15` units — `thien_phu`, `thien_co`):** `15` `TRINE_ONLY`, `0` dual; covers `6`-malefic direct, `thien_co:dien_trach:1`, `thien_co:thien_di:1` (`4` direct + `2` `UNRESOLVED` with `Văn Xương/Hữu Bật`), `thien_co:phu_the:1`, and `thien_phu:phuc_duc:1`.
- **`COHORT_A3` (`15` units — `thien_tuong`, `thien_dong`):** `14` `TRINE_ONLY`, `1` A07 dual (`P2:thien_tuong:tat_ach:1`); covers `thien_tuong:tai_bach:2,3` (`MDC-D3/1#L-10` + `MDC-P2SETS/1#P2-HAO`), `thien_dong:dien_trach:1` (`5` direct + `Địa Kiếp` `CO_STAR`), and `thien_dong:phuc_duc:1` (`Hỏa/Linh` direct + others `BRIGHTNESS`/`CO_STAR`).
- **`COHORT_A4` (`15` units — `cu_mon`, `that_sat`):** `10` `TRINE_ONLY`, `5` A07 dual (`P2:cu_mon:phu_the:1`, `P2:cu_mon:thien_di:1`, `P2:that_sat:huynh_de:1`, `P2:that_sat:phu_the:1`, `P2:that_sat:tat_ach:1`); covers `4`-malefic `BRIGHTNESS`, `3`-malefic `UNRESOLVED`, `that_sat:quan_loc:2` (`Hỏa` direct, `Kình/Linh` `BRIGHTNESS`, `Đà` `UNRESOLVED`, `Không/Kiếp` `CO_STAR`), and `cu_mon:tat_ach:1` (`MDC-D3/1#L-10`).
- **`COHORT_A5` (`15` units — `liem_trinh`, `pha_quan`, `thien_luong`, `thai_am`):** `11` `TRINE_ONLY`, `4` A07 dual (`P2:liem_trinh:phu_the:1`, `P2:pha_quan:phu_mau:1`, `P2:pha_quan:tat_ach:1`, `P2:thien_luong:thien_di:1`); covers `2`-malefic `UNRESOLVED` (`pha_quan:phu_mau:1`), `4`-malefic `BRIGHTNESS` (`liem_trinh:phu_the:1`), and `pha_quan:dien_trach:1` (`MDC-D3/1#L-10` + `MDC-P2SETS/1#P2-HAO`).
