# Wave 14 — Full 241-Cell Supporting-Star Release-Readiness Priority Queue

> **Governance Lock (`INERT` / `WITHHELD`):** Machine-verified backing artifact [`supporting-241-cell-release-readiness-queue.v1.json`](supporting-241-cell-release-readiness-queue.v1.json) (`packageSha256 = ab95fcd7a5124a6a43960d17e2f573fec8d9a0f975be786f1f633873d57eef6a`). Extends [`supporting-150-corrected-roadmap.v1.json`](../supporting-wave10-tier1-readiness/supporting-150-corrected-roadmap.v1.json) across all `241` distinct Supporting-Star pipeline cells with `0` edits to Anti 1 canonical files.

---

## 1. Canonical 241-Cell Invariant Proof (`0` Duplicates, `0` Barred Overlap)

- **Released baseline (`v3-release.v1.json` 1:1 parity):** **`33`** distinct cells (`CAT1` `14` + `CAT2` `19`; `34` active released units + `1` withheld `P2:loc_ton:dien_trach:1`).
- **Unreleased candidate backlog:** **`208`** distinct cells (`211` active units; `3` dual-unit cells: `thien_ma:phu_the`, `ta_phu:tai_bach`, `huu_bat:tai_bach`).
- **Total classical pipeline:** **`241 / 948`** distinct cells (`25.42%`, `245` active units), **`0`** duplicate cells, **`0`** duplicate active unitIds, **`0`** overlap with the **`43`** barred/quarantined/fixed-seat-unreachable cells (`664` cells outside pipeline).

---

## 2. Ranked Release-Readiness Priority Tiers (`208` Unreleased Cells)

| Priority Tier | Cells | Active Units | Avg Score | Composition | Key Gate & Cross-Workstream Note |
| :--- | ---: | ---: | ---: | :--- | :--- |
| **`P0_IMMEDIATE_33_TO_57`** | **`24`** | `24` | `95.67` | Pure-J2 Tier-1 (`Batch C` 8 + `Batch DE` 14 + `Batch K2` 2) | Unlocked by **`OD-SUP-TIER1-01`** (`scope-003`). Follows exact **`226`**-unit J2 V3 precedent (JSON enum label `IZ_J2_PRECEDENT_222_UNITS` reflects PR `#909`'s `~222` estimate). Programmatically `PASS_PRECHECK_REMEDIATED` in Wave 12; apply Wave 14 Workstream B's 4 pure-J2 pre-editorial fixes (`P2:van_khuc:no_boc:1`, `P2:da_la:tai_bach:1`, `P2:loc_ton:tat_ach:1`, `P2:da_la:menh:1`) and 4 multi-regime splits before `gemini-4-carbon-high` submission. |
| **`P1_NEAR_TERM_57_TO_61`** | **`4`** | `4` | `89.00` | Wikisource Batch K1 (`thien_khoc`/`thien_hu` at `menh`/`phu_mau`) | Requires `OD-SUP-TIER1-01` + `v3Inputs.js:90` `namedStars()` `n.stars` + `J1` verifier + **`GATE-RIGHTS-WIKISOURCE-02`** + minor `"bán"` fix on `P2:thien_hu:phu_mau:1`. |
| **`P2_PLATE_GATED_61_TO_63`** | **`2`** | `3` | `57.00` | Tier-1D `HW-02` (`van_khuc:phuc_duc`) & `HW-06` (`thien_ma:phu_the`) | Requires human paleographer inspection (`expertVerified=true`, **`GATE-PLATE-NAJ-03`**) + non-J2 locator scope. |
| **`P3_EXTENDED_J2_COHORT_63_TO_139`** | **`76`** | `78` | `66.66` | `CAT3C` (5) + `CAT3D` (59 / 61u) + promoted pure-J2 `Batch Q1` (12) | Needs `OD-Q1-COSTAR-01` (`+12` pure-J2 fast win), `OD-SUP-VERB-HAO-01`, `OD-SUPBR-EXT-01`, `OD-P3-COSTARS`, `MDC-SUPCTX-S4/1`, plus `11` Wave 12 editorial overlays (`2` temporal-flagged cells). |
| **`P4_CLASSICAL_EXPANSION_W12_W13_Q2_Q4`** | **`91`** | `91` | `46.89` | `Q2–Q4` (28) + Wave 12 `R1A–R1C` (38) + Wave 13 `R2A–R2D` (25) | Multi-gate classical expansion (`GATE-P2-HAO-IDENTITY-05`, `GATE-EDITION-VARIANT-04`, `GATE-RIGHTS-WIKISOURCE-02`, `GATE-PLATE-NAJ-03`, `GATE-BRANCH-LOCUS-LAVONG-06`, `16` cross-tier temporal cells incl. `dau_quan:menh`). |
| **`P5_TEMPORAL_D7_BLOCKED`** | **`11`** | `11` | `48.00` | `CAT3E` Đẩu Quân non-Mệnh (`29` total temporal cells across all tiers) | Governed by `d7Ln1NonUnlockLock`: requires dedicated `DAU-QUAN-NATAL-VS-ANNUAL` / `NGUYET_HAN` temporal engine contract. |

---

## 3. Owner-Action ROI Leverage Ladder (Ordered by Net-New Yield / Effort)

| Rank | Owner Action | Direct Net-New Cells | Downstream Enabled (Excl. Direct) | Relative Effort | ROI (`direct / effort`) | Target Milestone |
| :---: | :--- | ---: | ---: | ---: | ---: | :--- |
| 1 | **`OD-SUP-TIER1-01`** (`AUTHORITY_V2.scope-003`) | **`+24`** | `+184` | `1.0` | **`24.0`** | `33 -> 57 / 948` (Immediate P0) |
| 2 | **`OD-SUP-VERB-HAO-01` + `OD-SUPBR-EXT-01`** | **`+33`** | `+43` | `2.5` | **`13.2`** | Core P3 J2 wave |
| 3 | **`OD-Q1-COSTAR-01`** (`Batch Q1` staged spec) | **`+12`** | `0` | `1.5` | **`8.0`** | Pure-J2 fast leap (outranks temporal `CAT3E`) |
| 4 | **`OD-P3-COSTARS`** | **`+13`** | `+35` | `2.0` | **`6.5`** | Extended P3 co-star cohort |
| 5 | **`MDC-D7/1` Temporal Engine** | **`+29`** | `0` | `5.0` | **`5.8`** | All 12/12 Đẩu Quân + 17 temporal P3/P4 (defer behind natal J2) |
| 6 | **`GATE-P2-HAO-IDENTITY-05`** (`R2C/R2D` bare `耗`) | **`+11`** | `+9` | `2.0` | **`5.5`** | Wave 13 J2 Hao cells (informed by `W14-WSC-FIND-01`) |
| 7 | **`MDC-D3/1` + `OD-SUP-RING-HOMONYM-01` + `GATE-BRANCH-LOCUS-LAVONG-06`** | **`+19`** | `+15` | `4.0` | **`4.75`** | Remaining non-temporal CAT3D (`D3`/Batch L) & P4 W1/Qing cells |
| 8 | **`GATE-RIGHTS-WIKISOURCE-02`** | **`+4`** | `+26` | `1.5` | **`2.67`** | `57 -> 61 / 948` (P1 Batch K1 + 26 downstream WS cohorts) |
