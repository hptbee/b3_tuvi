# `DAU-QUAN-NATAL-VS-ANNUAL-D7` Decision Memo — Natal Engine Placement vs Classical Annual/Monthly `Đẩu Quân` Clauses

> **Status:** `DRAFT_PENDING_OWNER_DECISION_INERT` (**`INERT`**).
> Technical boundary specification only: grants **no** owner adoption, source authentication (`UNRESOLVED`), rights clearance (`UNRESOLVED`), editorial approval, or public release authority (`WITHHELD`).
> Preserves frozen Wave-2/7 D7 artifacts [DECISION_MEMO.md](../D7/DECISION_MEMO.md), [D7.decision-record.md](../D7/D7.decision-record.md), and [D7.adoption.v2.staged.json](../D7/D7.adoption.v2.staged.json) byte-untouched.
> Canonical JSON artifact: [DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json](./DAU-QUAN-NATAL-VS-ANNUAL-D7.spec.v1.json), maintained by [build-and-verify.mjs](./build-and-verify.mjs).

---

## 1. The Structural Clash: Fixed Natal Engine Anchor vs Moving Annual/Monthly `Đẩu Quân`

- **Natal engine formula (`vn-tam-hop-default`, [tuviRules.mjs](../../../../../backend/src/engine/tuviRules.mjs)):**
  - Places natal `dau_quan` via `fixChi(thaiTuePos - anSaoMonth + hour)` where `thaiTuePos` is the **birth-year** Earthly Branch (Tân Biên §8.35 convention).
  - Verified across all `12 × 12 × 12 = 1,728` `(birthYearBranch, anSaoMonth, birthHour)` states with `0` mismatches against `D7_DAU_QUAN_BOUNDARY_LOCK` in [d7Temporal.js](../../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js).
- **Classical `Toàn Thư` Quyển 2 annual/monthly transit formula (`J2:575..846`):**
  - Uses `fixChi(viewingYearBranch - anSaoMonth + hour)` across the 11 non-`menh` palace transit rules (`過度`, `其年`, `其月`, `其年月`).
  - Across all `12 × 12 = 144` `(birthYearBranch, viewingYearBranch)` year pairs:
    - Coincides with natal `dau_quan` in **`12 / 144` (`1 / 12`)** years (`viewingYearBranch === birthYearBranch`, i.e., `Tuổi Thái Tuế`).
    - Diverges from natal `dau_quan` in **`132 / 144` (`11 / 12`)** years (`viewingYearBranch !== birthYearBranch`).
- **Safety conclusion:** Routing classical transit readings from [batch-p4-dau-quan-j2-temporal/batch.v1.json](../../../../engineering/release-preparation/supporting-thirty-campaign/batches/batch-p4-dau-quan-j2-temporal/batch.v1.json) onto the fixed natal `dau_quan` palace would misattribute annual/monthly transit predictions onto the natal chart in `11/12` years.

---

## 2. Why Adopting `MDC-D7/1#D7-LN1` Does **NOT** Unlock Batch P4

In [d7Temporal.js](../../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js) and [temporalEvaluation.js](../../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js):

1. `MDC-D7/1#D7-LN1` maps **solely** to `LUU_THAI_TUE_QUANSHU_YEAR_BRANCH` (`NOT_ADOPTED`, calculation-only `Lưu Thái Tuế` branch pointer with zero functional-palace rotation).
2. `NGUYET_HAN` remains strictly **`BLOCKED`** (`['E-A9-04', 'U-06']`), directly gating `tai_bach` (`J2:662`, `其月`) and `quan_loc` (`J2:764`, `其年月`).
3. Cross-palace natal checks (`phu_the` `J2:599` `又看人本命妻宮若克妻者…`; `tat_ach` `J2:686` `本生人有畏忌其年多災`), bare malefic/benefic tokens (`殺`, `兇`, `惡星`, `耗忌`, `Phùng/Ngộ`), and the `SA-09 Group 2` split on `dau_quan:quan_loc` (`J2:764` classical temporal vs `SUP-CTX2:dau_quan:quan_loc:T1-3.51` Tân Biên natal metadata-only under `OD-SRC-TB-01`) remain separate unresolved contracts.
4. Accordingly, `D7_DAU_QUAN_BOUNDARY_LOCK` (`adoptedByD7Ln1: false`, `status: 'INERT_NOT_ADOPTED'`) guarantees that **all 11 Batch P4 non-`menh` units remain `UNRESOLVED` / `WITHHELD`** even if `D7-LN1` is adopted.

---

## 3. All 11 Non-`Mệnh` Batch P4 Clauses (`derived-juan2.txt` `L575..846`)

| Unit | Palace | `J2` Line | Temporal Granularity | `NGUYET_HAN` Overlap | Cross-Palace Natal Check |
| --- | --- | --- | --- | --- | --- |
| `P2:dau_quan:huynh_de:1` | `huynh_de` | `575` | `ANNUAL_TRANSIT` (`過度`, `一年`) | No | — |
| `P2:dau_quan:phu_the:1` | `phu_the` | `599` | `ANNUAL_TRANSIT` (`過度`, `其年`) | No | `NATAL_PHU_THE_CROSS_PALACE_CONDITION` |
| `P2:dau_quan:tu_tuc:1` | `tu_tuc` | `632` | `TRANSIT_OVER_PASS_IMPLICIT_PERIOD` (`過度`) | No | — |
| `P2:dau_quan:tai_bach:1` | `tai_bach` | `662` | `MONTHLY_TRANSIT` (`其月`) | **Yes** | — |
| `P2:dau_quan:tat_ach:1` | `tat_ach` | `686` | `ANNUAL_TRANSIT` (`其年`) | No | `BEN_SHENG_REN_YOU_WEI_JI_OPERAND` |
| `P2:dau_quan:thien_di:1` | `thien_di` | `711` | `TRANSIT_OVER_PASS_IMPLICIT_PERIOD` (`過度`) | No | — |
| `P2:dau_quan:no_boc:1` | `no_boc` | `736` | `TRANSIT_OVER_PASS_IMPLICIT_PERIOD` (`過度`) | No | — |
| `P2:dau_quan:quan_loc:1` | `quan_loc` | `764` | `ANNUAL_AND_MONTHLY_TRANSIT` (`其年月`) | **Yes** | `SA-09` split vs `T1-3.51` |
| `P2:dau_quan:dien_trach:1` | `dien_trach` | `788` | `ANNUAL_TRANSIT` (`過度`, `其年`) | No | — |
| `P2:dau_quan:phuc_duc:1` | `phuc_duc` | `815` | `ANNUAL_TRANSIT` (`其年`) | No | — |
| `P2:dau_quan:phu_mau:1` | `phu_mau` | `846` | `TRANSIT_OVER_PASS_IMPLICIT_PERIOD` (`過度`) | No | — |
