# Cluster 2 Decision Memo (`OD-COSTAR-PAIRING-01`) — Co-Star Pairing, Q1 Major-Tail, J3 Couplets & Tail Verbs (`INERT`)

> **Governance Posture:** `DRAFT_PENDING_OWNER_DECISION_INERT` (`WITHHELD` / `0` automatic releases).
> Backing evaluator & `1,440`-state geometry proof: [`cluster94InertEvaluator.mjs`](./cluster94InertEvaluator.mjs) (`evalCostarPairingLeaf`, `verifyCostarClusterGeometryAcrossCastStates`).

---

## 1. Exact Scope (`46` Cells / `48` Active Units — `2` Multi-Unit Cells `huu_bat:tai_bach`, `ta_phu:tai_bach`)

Pre-`#1028`, `43/46` cells had `OD-SUP-TIER1-01 (scope-003)` as their first unmet gate. With `scope-003` (`SUP-GRP`, `SUP-JI`, `SUP-SISHA`, `SUP-SHA`) now active on `main` (`84b94e33`), the remaining domain blockers across all `46` cells decompose cleanly into:

1. **Batch Q1 `Không-Kiếp` Co-Host (`12` cells / `12` units):** `dia_khong` & `dia_kiep` across `{huynh_de, tat_ach, thien_di, no_boc, quan_loc, dien_trach}`. Governed by [`Q1-COSTAR-MAJOR-TAIL/DECISION_MEMO.md`](../Q1-COSTAR-MAJOR-TAIL/DECISION_MEMO.md) (`OD-Q1-COSTAR-01`: `Q1-C1` entry-head vs inline major binding + `Q1-C2` pure `空劫` vs 6-malefic `羊陀火鈴空劫` split).
2. **J3 Compound `財福` Couplet (`4` cells / `4` units):** `dia_khong:{phuc_duc, tai_bach}`, `dia_kiep:{phuc_duc, tai_bach}`. Governed by [`WAVE8-SUPPORTING-BLOCKERS/OD-SUP-J3-COMPOUND-PALACE-01.memo.md`](../WAVE8-SUPPORTING-BLOCKERS/OD-SUP-J3-COMPOUND-PALACE-01.memo.md) (`OD-SUP-J3-COMPOUND-PALACE-01`, plus `OD-P3-COSTARS` on `dia_khong:tai_bach`).
3. **J2/Q2/R1B Co-Star Pairing, Tail Verbs & Major-Subject Scope (`30` cells / `32` units):**
   - `huu_bat` (`6` cells / `7` units), `ta_phu` (`7` cells / `8` units), `van_khuc` (`7` cells / `7` units), `van_xuong` (`7` cells / `7` units), `thien_khoi:quan_loc`, `thien_viet:quan_loc`, `dia_khong:menh`.
   - Governed by [`WAVE8-SUPPORTING-BLOCKERS/OD-P3-COSTARS-SUPPORTING-J2.spec.v1.json`](../WAVE8-SUPPORTING-BLOCKERS/OD-P3-COSTARS-SUPPORTING-J2.spec.v1.json) (`OD-P3-COSTARS`), [`SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md`](../SUP-EXT-BLOCKERS/DECISION_MEMO_AND_SPECS.md) (`OD-SUP-VERB-HAO-01` tail verbs `有/逢/遇/同`, odd tokens `羅陀`/`美陀`/`破殺`, `J2:807` open punctuation), `GEOMETRIC_DIA_KIEP_INVARIANT`, `OD-SUPBR-EXT-01` (for non-`J2` brightness stars), `OD-SUP-QUANTITY-01`, `OD-SUP-THAN-01`, `MDC-D3/1`, and `OD-SUPCTX-S4-01`.

---

## 2. Verified Engine Geometry Invariants (`1,440` Cast States)

Verified by `verifyCostarClusterGeometryAcrossCastStates` against [`supGrp.js`](../../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js):
- **`Thiên Khôi` + `Thiên Việt`:** `0 / 1,440` co-hosts; separation deltas strictly `{2, 6, 8, 10}` (`dist ∈ {2, 4, 6}`).
- **`Tả Phù` + `Hữu Bật` & `Văn Xương` + `Văn Khúc`:** Co-host strictly at `[2 (Sửu), 8 (Mùi)]`.
- **`Địa Không` + `Địa Kiếp`:** Co-host strictly at `[6 (Tị), 12 (Hợi)]` (Giờ Ngọ / Giờ Tí).

---

## 3. Smallest-Necessary Owner Options

- **Option A (Recommended Incremental Sequencing):**
  1. Decide `OD-Q1-COSTAR-01` (`Q1-C1-A` + `Q1-C2-SPLIT-Q1A` -> advances `6` pure `空劫` Q1a cells toward editorial review while keeping `6` compound Q1b cells fail-closed),
  2. Keep `OD-SUP-J3-COMPOUND-PALACE-01` (`4` cells) and `OD-SUP-VERB-HAO-01` (`有/逢/遇/同`/`耗忌`/`J2:807`) fail-closed `UNRESOLVED` until dedicated per-token rulings,
  3. Adopt `OD-P3-COSTARS` major-subject scope (`entry-head` vs `inline`) as a reusable rule across `J2`.
- **Option B (Keep All `46` Cells `INERT` / `UNRESOLVED`):** No new contract adoption; all `46` remain fail-closed.
