# Supporting Stars 948-Cell Mathematical Reachability Verification (Phase F3)

> **FAIL-CLOSED GOVERNANCE LOCK:** `status: "INERT"`, `publication: "WITHHELD"`, `registeredInV3Release: false`, `interpretationAllowed: false`, `ownerAuthorized: false`, `releaseAuthorized: false`, `isPermissionToPublish: false`, `claimedReleasedDelta: 0`, `sourceAuthentication: "UNRESOLVED"`, `rights: "UNRESOLVED"`, `expertVerified: false`.

- **Schema:** `b3.supporting-948-reachability-verification/1`
- **Canonical `packageSha256`:** `a2d5976c633e634b6355785f45f21e8b1a3903b3c4fef37ba8395635ae28900b`
- **Artifact:** [`supporting-948-reachability-verification.v1.json`](supporting-948-reachability-verification.v1.json)
- **Deterministic Verifier:** [`verify.mjs`](verify.mjs) (`--check`, `--check --full-sweep`, `--write`)
- **Executable Test Suite:** [`reachability.test.mjs`](reachability.test.mjs)

---

## 1. Exact 948-Cell Reachability Summary & Reconciliation

Independent verification across all `79` `phu_tinh` stars ([`supporting-star-release.v1.json`](../../../../backend/src/knowledge/stars/supporting-star-release.v1.json)) × `12` functional palaces ([`palaceCatalog.js`](../../../../backend/src/engine/palaceCatalog.js)) = **`948` canonical cells** confirms **zero reclassifications**, **zero newly discovered unreachable cells**, and **zero falsely claimed unreachable cells** relative to [`successor.v2.json`](../supporting-wave19-canonical-948-census/successor.v2.json):

| Metric | Count | Verification Basis |
| --- | ---: | --- |
| Canonical Denominator (`79 × 12`) | **948** | Preserved intact (`0` denominator shrinkage) |
| Mathematically Reachable Cells | **926** | Witnessed on `59` real `COMPUTED` (`!isB3LunarYearUncertain`) Gregorian charts via both `normalizedChartCastOf` & `castLocalChart`, plus `216,000`-cast `calculateTuVi` sweep |
| Mathematically Unreachable Cells | **22** | Exact match with `successor.v2.json` (`22`), Wave 22 (`22`), and Wave 23 (`22`); strict superset of Wave 19 / `successor.v1.json` (`2`) |
| Reclassified vs `successor.v2.json` | **0** | `newlyDiscoveredUnreachableCount = 0`, `falselyClaimedUnreachableCount = 0` |
| Stars Reaching 12 Palaces & 12 Branches | **52** | `624` reachable cells |
| Stars Reaching 12 Palaces, `<12` Branches | **25** | `300` reachable cells (branch-restricted, yet `menh` ranges freely over `1..12`) |
| Stars Reaching `<12` Palaces, 12 Branches | **2** | `thien_thuong` (`no_boc` only), `thien_su` (`tat_ach` only): `2` reachable + `22` unreachable |

---

## 2. Exact Proof Basis for the 22 Mathematically Unreachable Cells

In [`tuviRules.mjs`](../../../../backend/src/engine/tuviRules.mjs) (`calculateTuVi`) and [`schoolProfile.js`](../../../../backend/src/engine/schoolProfile.js):
- Functional palaces are assigned clockwise from `menh` (`boxes[fixChi(menh + i)].cungName = CUNG_CHUC[i]`), where `CUNG_CHUC[5] = "NÔ BỘC"` (`no_boc`) and `CUNG_CHUC[7] = "TẬT ÁCH"` (`tat_ach`).
- `Thiên Thương` is placed unconditionally at `fixChi(menh + 5)` (`no_boc` only), and `Thiên Sứ` is placed unconditionally at `fixChi(menh + 7)` (`tat_ach` only), with `DEFAULT_SCHOOL.thienThuongSwap = false`.
- Even under a hypothetical Âm Nam / Dương Nữ swap convention, `thien_thuong` and `thien_su` could only swap between `no_boc` and `tat_ach`; the other `20` non-seat cells remain unconditionally unreachable across both conventions.

1. **`thien_thuong` (`11` unreachable cells; reachable ONLY at `no_boc`):**
   `thien_thuong:dien_trach`, `thien_thuong:huynh_de`, `thien_thuong:menh`, `thien_thuong:phu_mau`, `thien_thuong:phu_the`, `thien_thuong:phuc_duc`, `thien_thuong:quan_loc`, `thien_thuong:tai_bach`, `thien_thuong:tat_ach`, `thien_thuong:thien_di`, `thien_thuong:tu_tuc`.
2. **`thien_su` (`11` unreachable cells; reachable ONLY at `tat_ach`):**
   `thien_su:dien_trach`, `thien_su:huynh_de`, `thien_su:menh`, `thien_su:no_boc`, `thien_su:phu_mau`, `thien_su:phu_the`, `thien_su:phuc_duc`, `thien_su:quan_loc`, `thien_su:tai_bach`, `thien_su:thien_di`, `thien_su:tu_tuc`.

---

## 3. Reconciliation of Sub-Cell, Co-Host, Branch & Temporal Boundaries

All other mathematical impossibilities documented in the repository restrict **multi-star co-residence, Earthly Branch subsets, or natal-vs-annual coincidence** inside reachable stars—none eliminate any additional `starId:palaceId` cell from the `948` matrix:

1. **`SUPGRP` Co-Host Pairs** ([`supGrp.js`](../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js), [`supGrpGeometry.test.mjs`](../../../../backend/test/supGrpGeometry.test.mjs)): `kinh_duong:da_la`, `thien_khoi:thien_viet`, `thai_phu:phong_cao`, and `co_than:qua_tu` never co-host; `hoa_tinh:linh_tinh` co-host strictly on `[1, 3, 7, 9]`. All `10` individual stars still reach `12/12` functional palaces.
2. **Văn Xương vs Không/Kiếp Co-Host** ([`vx-khong-kiep-reachability.test.mjs`](../phu-the-d2-source-successor/vx-khong-kiep-reachability.test.mjs)): `van_xuong` (`12 - h`) never co-hosts with `dia_khong` (`13 - h`) or `dia_kiep` (`11 + h`) in any palace. Each star still reaches `12/12` functional palaces.
3. **`D7` Natal vs Annual Đẩu Quân** ([`supportingWave8BlockerBoundaries.test.mjs`](../../../../backend/test/supportingWave8BlockerBoundaries.test.mjs)): natal vs annual `dau_quan` coincides in `1/12` viewing years and diverges in `11/12`. Natal `dau_quan` reaches `12/12` functional palaces.
4. **Wave 24 Hao Impossible Co-Host Clauses (`11` cells)** ([`wave24-supporting-quality-and-cohorts.v1.json`](../supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json)): `GATE-P2-HAO-IDENTITY-05 (MATHEMATICALLY_UNREACHABLE_CLAUSE)` flags specific co-host predicates (e.g. `dist(kinh, hao) in {2, 4}`, `dist(dai_hao, tieu_hao) = 6`), while all `24/24` `dai_hao` and `tieu_hao` star-palace cells remain cell-reachable.
5. **`25` Branch-Restricted Supporting Stars:** e.g., `thien_la` (`[5]`), `dia_vong` (`[11]`), `pha_toai` (`[2, 6, 10]`), `thien_ma`/`kiep_sat`/`co_than` (`[3, 6, 9, 12]`), `hoa_cai`/`qua_tu` (`[2, 5, 8, 11]`), `dao_hoa` (`[1, 4, 7, 10]`), `thien_khoi` (`[1, 2, 4, 7, 12]`), `thien_viet` (`[3, 6, 8, 9, 10]`), `kinh_duong` (excludes Tứ Sinh `[3, 6, 9, 12]`), `da_la`/`quoc_an`/`duong_phu` (exclude Tứ Chính `[1, 4, 7, 10]`), `loc_ton`/`bac_si`/`tieu_hao`/`phi_liem`/`dai_hao`/`van_tinh`/`thien_phuc` (exclude Tứ Mộ `[2, 5, 8, 11]`), `thien_tru` (`[1, 3, 6, 7, 9, 10, 11]`), `thien_quan` (`[3..8, 10..12]`), `luu_ha` (`[3..12]`). Because `menh` ranges independently over all `12` branches via `(anSaoMonth, hour)`, all `25 × 12 = 300` star-palace cells are reachable.

---

## 4. Verification

```bash
node docs/engineering/release-preparation/supporting-948-reachability-verification/verify.mjs --check
node docs/engineering/release-preparation/supporting-948-reachability-verification/verify.mjs --check --full-sweep
node --test docs/engineering/release-preparation/supporting-948-reachability-verification/reachability.test.mjs
node scripts/check-doc-links.mjs
```
