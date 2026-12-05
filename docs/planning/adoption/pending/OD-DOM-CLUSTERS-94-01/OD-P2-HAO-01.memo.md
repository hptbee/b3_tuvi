# Cluster 1 Decision Memo (`OD-P2-HAO-01`) — Hao Identity, Bác Sĩ Ring Geometry & Impossible Clauses (`INERT`)

> **Governance Posture:** `DRAFT_PENDING_OWNER_DECISION_INERT` (`WITHHELD` / `0` automatic releases).
> Backing evaluator & `1,728`-state geometry proof: [`cluster94InertEvaluator.mjs`](./cluster94InertEvaluator.mjs) (`evalHaoIdentityLeaf`, `verifyHaoRingGeometryAcrossBirthStates`).

---

## 1. Exact Scope & Reconciliation (`22` Total Hao Cells = `8` Cluster + `11` Impossible + `3` Other-Primary)

1. **`CLUSTER_HAO_INTERPRETATION` (`8` cells / `8` units — in `OD-DOM-CLUSTERS-94-01`):**
   - `dai_hao:dien_trach`, `dai_hao:menh`, `dai_hao:phu_the`, `dai_hao:phuc_duc`
   - `tieu_hao:dien_trach`, `tieu_hao:menh`, `tieu_hao:phu_the`, `tieu_hao:phuc_duc`
   - Post-`#1028` blockers: `3` pure `GATE-P2-HAO-IDENTITY-05`, `3` `GATE-P2-HAO-IDENTITY-05 + OD-P3-COSTARS`, `2` `OD-P3-COSTARS + OD-SUP-THAN-01` (`dai_hao:menh`, `tieu_hao:menh`).
2. **Mathematically Unreachable Hao Clauses (`11` cells / `11` units — outside `94`, inside `184`; split `7` wholly impossible + `4` separable):**
   - **Wholly impossible (`7` cells, `0/1,728` across all cited clauses):** `dai_hao:{no_boc, phu_mau, quan_loc, tat_ach}` (`4`), `tieu_hao:{no_boc, phu_mau, tat_ach}` (`3`).
   - **Separable valid sub-clause with mandatory contradiction disclosure (`4` cells, silent deletion prohibited):** `dai_hao/tieu_hao:tai_bach` (`derived-juan2.txt:642` reachable, disclosing impossible `J2:648/655/656`) and `dai_hao/tieu_hao:tu_tuc` (`ws-toan-thu-wave13-excerpts.txt:2` reachable, disclosing impossible `J2:628` & `ws13:5`). Reconciled in [`noncluster-and-pipeline-closure.v1.json`](../../../../engineering/release-preparation/supporting-noncluster-and-pipeline-closure/noncluster-and-pipeline-closure.v1.json) (`#1033`) and [`cluster94Contracts.js`](../../../../../backend/src/knowledge/domain/cluster94Contracts.js) (`SEPARABLE_HAO_CELLS`).
   - Verified across all `1,728` natal birth states in [`tuviRules.mjs`](../../../../../backend/src/engine/tuviRules.mjs):
     - `dist(dai_hao, tieu_hao) = 6` (always 180° opposite),
     - `dist(hao, loc_ton) = 3` (always 90° square),
     - `dist(hao, kinh_duong / da_la) ∈ {2, 4}` (never co-occupying),
     - `0 / 1,728` reachable co-occupancies for any of the `11` impossible cells.
3. **Hao Cells with Non-Hao Primary Gates (`3` cells — outside `94`, inside `184`):**
   - `dai_hao:thien_di` (`GATE-PLATE-NAJ-03`), `tieu_hao:quan_loc` (`GATE-PLATE-NAJ-03`), `tieu_hao:thien_di` (`GATE-RIGHTS-WIKISOURCE-02`).

---

## 2. Core Domain Questions

1. **Identity Binding (`GATE-P2-HAO-IDENTITY-05`):** Does `J2` `大耗`/`小耗` bind strictly to the **Bác Sĩ ring** (`dai_hao` / `tieu_hao`, Quanshu Vol. 2 `天耗`/`小耗`), or also to Thái Tuế ring `tue_pha` (`歲破/大耗`) / Phá Quân (`化耗`)?
2. **Compound `耗忌` & `耗使` (`OD-SUP-VERB-HAO-01`):** How are `耗忌` (`J2:656/730/731/593/779`) and `耗使` (`J2:528`) resolved (D-3 `Hóa Kỵ` + `{dai_hao, tieu_hao}` vs malefic shorthand)?
3. **Impossible Clauses (`11` cells):** Never fabricate positive witnesses; either retire with impossibility disclosure or isolate under a distinct `tue_pha`/`化耗` rule if explicitly adopted.

---

## 3. Smallest-Necessary Owner Options

- **Option A (Recommended Fail-Closed Default):** Keep `OD-P2-HAO-01` `UNRESOLVED` for all `8` cluster cells and keep the `11` unreachable clauses permanently marked `MATHEMATICALLY_UNREACHABLE_CLAUSE` (`0` positive witnesses).
- **Option B (Strict Bác Sĩ Ring Binding for the `8` Reachable Cells Only):** Bind `dai_hao` / `tieu_hao` strictly to the Bác Sĩ ring (`locPos ± 9` / `locPos ± 3`), leave `tue_pha` / `Phá Quân` (`化耗`) / `耗忌` / `耗使` separated, and retain explicit non-synthesis disclosures on all `11` impossible cells (`OD-P3-COSTARS` & `OD-SUP-THAN-01` still govern the `5` co-gated cells; editorial + source/rights still required).
- **Option C (Defer):** Keep all `22` Hao cells `INERT`.
