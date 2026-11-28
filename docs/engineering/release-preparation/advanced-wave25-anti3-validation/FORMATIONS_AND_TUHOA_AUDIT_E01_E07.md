# Wave 25 Formations & Tứ Hóa / Temporal Validation Audit (`E01–E07`)

- **Workstream:** `[Anti2][SchoolEvidence]` Wave 25 Workstream E (`E01–E07`, `P0/P1`)
- **Evaluated Anti 3 Wave 24 PRs:** `#1004`, `#1003`, `#1000`, `#1005`
- **Canonical Machine Artifact:** [wave25-anti3-evidence-validation.v1.json](./wave25-anti3-evidence-validation.v1.json)
- **Governance Locks:** `status: "INERT"`, `publication: "WITHHELD"`, `editorialRelease: "WITHHELD"`, `claimedReleasedDelta: 0`, `decisionOutcome: "AI_NO_DECISION"`, `winnerProfileId: null`, `scoring: "NONE"`, `netting: false`, `universalPrecedence: null`, `definiteFutureEventPredictionsAllowed: false`

## 1. E01 — `combo_22` (`relative_offset_branch`) D-3 Bypass Audit

**Verdict: OPEN DEFECT REPRODUCED on `#1004`.**
PR `#1004` did not modify [`operatorsBasicExt.js`](../../../../backend/private/formationsV3Ext/operatorsBasicExt.js). In `evaluateRelativeOffsetBranchLeaf` (L1385–1416 -> `evalStarsQuantifiedInBranches` L1021–1045), `starIds` containing `tu_hoa` category stars (`hoa_loc`, `hoa_quyen`, `hoa_khoa`, `hoa_ky`) still read `chart.byStarId[starId]` directly without checking `d3TuHoaActive`.

On live witness **`1975-03-14 h=22 gender=1`** (`Ất` year, `Mệnh=Thìn(5)` `thien_tuong`, `hoa_loc` at `Mão(4)` `offset=-1`) with **D-3 closed** (`authorityMode: "NONE"`, `authorityGranted: false`):
- **Public `formationsV3`:** Does not accept `relative_offset_branch` (V1 leaf set excludes `EXT-07`; `evaluateFormation('FD-01')` returns `DOES_NOT_APPLY`; public exposure blocked).
- **`evaluateTreeV3Ext` (`A3-SPEC-WM22-07` `astTrees[0].ast`, `schoolProfileId: "TRUNG_CHAU"`):** Returns **`status: "MATCH"`** via leaf `$.items[3].items[0]` (`relative_offset_branch` matching `hoa_loc` at `branchId: 4`).
- **`evaluateRelativeOffsetBranchLeaf` direct:** Returns **`status: "MATCH"`**.
- **`evaluateWave12Formation(chart, 'WF12-08')`:** Returns **`state: "CUU_GIAI_RESTORED"`** (`rescues: ["RST_TAI_AM_FLANK_CONTAINMENT"]`, only gating stem `Canh` at L1798).
- **`evaluateWm22Combo22ThienTuongFlankCanonical` (`wave24FormationsReconciliation.js`):** Returns **`state: "THANH_CACH"`**, `reconciledPaths.ext07TaiAmGiapAn: "MATCH"`, `blockingContracts: []` (only gates `stemName === 'Canh'` at L2873 while `estHoaLocFlank` relies on `spec.astTrees[0].ast`).
- **`integrationHub` (`evaluatePrivateStructural` & `evaluateWholeChartPipeline` with `includeWave24Reconciliation: true`):** Both propagate `C02_combo_22.state: "THANH_CACH"`.

**Required Anti 3 Fix:** Gate `tu_hoa` starIds in `evaluateRelativeOffsetBranchLeaf` (and `co_host_any_palace`) on `d3TuHoaActive === true`, and block unapproved D-3 `hoa_loc` matches in `evaluateWm22Combo22ThienTuongFlankCanonical` and `WF12-08`.

## 2. E02 — `combo_46` AST/Procedural Parity & Budget Audit

**Verdict: REMEDIATED AND PARITY VERIFIED in `#1004`.**
- [`evaluateExt.js`](../../../../backend/private/formationsV3Ext/evaluateExt.js) L909 raised `guardSafePlainData` to `{ maxDepth: 24, maxNodes: 2048 }` while retaining the `64`-AST-node / depth-`8` AST limits in `validateTreeV3Ext`.
- [`wave16FormationsExt.js`](../../../../backend/private/trungChau60/wave16FormationsExt.js) L3376 aligned procedural `WF16-07` to `getTptcStarIds(chart, coHostPalace.functionId)`.
- Live verification across all `5` geometry classes (`1971-02-15 h=12` `SAME_PALACE` `PHA_CACH`, `1971-08-15 h=4` `TRINE_ONLY` `PHA_CACH`, `1972-05-15 h=4` `OPPOSITE_AND_TRINE` `PHA_CACH`, `1970-01-05 h=12` `OUTSIDE_TPTC` `DAC_CACH`, `1974-01-01 h=0` `NO_COHOST` `KHONG_THANH_CACH`) confirms `proceduralMatchesCanonicalTptcAst === true` and `targetOnlyDivergesFromTptc === true` on `TRINE_ONLY` / `OPPOSITE_AND_TRINE`.
- Adversarial budget checks: valid `64`-AST-node tree (`> 256` JSON nodes) validates and evaluates (`NO_MATCH`); `81`-AST-node tree fails closed (`TREE_NODES_EXCEEDED`); `300`-item payload (`> 2048` JSON nodes) fails closed (`DEFINITION_INVALID` / `TREE_NODES_EXCEEDED`); `16`-depth `not` chain fails closed (`TREE_DEPTH_EXCEEDED`).

## 3. E03–E04 — `combo_01, 03, 09, 10, 41a/b` & `63`-Formation Accounting

- **`combo_01` (`evaluateWm22Combo01TuPhu`) — OPEN BREAKER GAP:** [`wave24FormationsReconciliation.js`](../../../../backend/private/trungChau60/wave24FormationsReconciliation.js) L1010 and `#989` `spec.astTrees[1].ast` still check only `['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep']`, omitting `hoa_tinh` and `linh_tinh`. On live witness `1977-06-23 h=8` (`linh_tinh` in `Mệnh Dần` alongside `tu_vi + thien_phu`, `loc_ton + ta_phu + huu_bat` in TPTC), `evaluateWm22Combo01TuPhu` returns `state: "THANH_CACH"`, `matchedBreakerStars: []`, `activeBreakers: []`, `astPhases.breaker: "NO_MATCH"` both without and with `probeToken`. Meanwhile `verifyCombo01LocTonKinhDaInvariant` passes (`0/10` co-TPTC) and `1974-05-02 h=6` reproduces `CUU_GIAI_RESTORED` (`bothKept: true`) under `probeToken` / `UNRESOLVED` when D-3 is closed.
- **`combo_03` (`evaluateWm22Combo03CoNguyetDongLuong`):** Fails closed `UNRESOLVED` without `CONV-HOI-HOP-ZONE`; under `tam_phuong_tu_chinh` + `probeToken`, `1974-01-23 h=4` yields `THANH_CACH` (`stabilizerActive: true`) and `1975-03-12 h=8` yields `PHA_CACH_BROKEN` (`BRK_MENH_TARGET_HOA_KY`).
- **`combo_09` (`evaluateWm22Combo09NguyetLangThienMon`):** `0/22` clean `Tý`-hour under `DN_AGREE_STRICT` (`1974-11-15 h=0` `PHA_CACH_BROKEN` w/ `probeToken`); `Hợi`-hour `1976-10-10 h=22` fails closed `UNRESOLVED(DN_BOUNDARY_OPEN)` under `DN_AGREE_STRICT` vs `THANH_CACH` under `MAO_THAN_CIVIL` + `probeToken`.
- **`combo_10` (`evaluateWm22Combo10NhatChieuLoiMon`):** `sourceStarId: "thai_duong"` scoping confirmed on `1985-08-15 h=8` (`thaiDuongHoaKyScopedStatus: "NO_MATCH"`, `anyStarHoaKyInTptcStatus: "MATCH"`, `nonThaiDuongHoaKyExcluded: true`); `1978-09-12 h=12` (`THANH_CACH`) vs `1975-03-25 h=0` (`PHA_CACH_BROKEN` `BRK_NIGHT_BIRTH_AT_MAO`).
- **`combo_41a/b` (`evaluateCombo41SplitFormations`):** Clean split `WF24-41A` / `WF24-41B` (`canonicalCombo41Count: 1`, `catalogSubEntriesCount: 2`, `subEntriesIndividuallyCountedToward63: false`, `zeroKeyCollision: true`), verified across `1974-01-01 h=0` (`41a THANH_CACH`), `1975-09-10 h=10` (`41a PHA_CACH_BROKEN`), `1976-05-12 h=22` (`41b THANH_CACH`), `1978-05-12 h=22` (`legacy WF16-05 DAC_CACH` vs `41b PHA_CACH_CONDITIONAL` `dongThamTptcAndStemMatched: false`), and `1986-05-12 h=22` (`41b PHA_CACH_BROKEN`).
- **`63`-Formation Accounting & Aliases:** [`extendedFormationsUnified.js`](../../../../backend/private/trungChau60/extendedFormationsUnified.js) `verifyTrungChau63CatalogDisposition()` passes exact `36 + 12 + 10 + 1 + 4 = 63 / 63` (`overlapCount: 0`, `omissionCount: 0`, `forcedSyntheticFormationsCount: 0`). All `24` gap entries, `11/11` mathematical invariants (`0` impossible states, `0` invented restorations), and `4` deprecated formations (`combo_31, combo_42, combo_51, combo_52`) verify with `0` double-counting.

## 4. E05–E07 — `#1003` Tứ Hóa (`400`), `44` Wanli 1607 & `WPQ-01..08` Temporal

- **Tứ Hóa (`crossSchoolTuHoaMatrixExt.js`):** [`crossSchoolTuHoaMatrixExt.js`](../../../../backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js) holds `10` profiles × `10` stems × `4` slots = `400` slots (`381` attested, `19` `UNRESOLVED_OR_GATED`), `winnerProfileId: null`. Khâm Thiên (`bac-phai-kham-thien-attested-partial`) preserves **`21/40` attested / `19/40` `UNRESOLVED_OR_GATED`** with zero cross-profile fallback (`compareChartTuHoaPlacementsAcrossProfiles` returns `resolutionStatus: "UNRESOLVED_OR_GATED"`, `carrierStarId: null` on missing cells).
- **Wanli 1607 (`wanli1607HistoricalComparison.js`):** [`wanli1607HistoricalComparison.js`](../../../../backend/private/phiTinh/wanli1607HistoricalComparison.js) serves all `44` records (`6 CONDITIONAL_EQUIVALENCE`, `10 NAME_COLLISION`, `23 PLACEMENT_CONFLICT`, `5 PALACE_SCOPE_CONFLICT`, `0 VERIFIED_EQUIVALENT`), `namPhaiCastRulesUnchanged: true`, zero B3 digest mutation on `1990-06-15 h=8`, `conditionalEquivalenceAutoPromoted: false`, `autoEquivalentToNamPhai: false`, `releasableInV3: false`.
- **WPQ Temporal (`temporalWpqContracts.js`):** [`temporalWpqContracts.js`](../../../../backend/private/phiTinh/temporalWpqContracts.js) maps all `8/8` `WPQ-01..08` contracts (`silentSubstitutionAllowed: false`). Live boundary witnesses:
  - **`2023-04-05 h=10`** (leap month `2`, day `15`): `b3AnSaoMonth: 3` (day-15 rollover), `classicalMajorLeapGateStatus: "SUPPORTED_WITH_CONVENTION"`, `WPQ-04` `UNRESOLVED` (`MDC-D7/1#DAU-QUAN-NATAL-VS-ANNUAL`), `lifeEventPredictionsEmitted: 0`.
  - **`1995-10-03 h=10`** (leap month `8`, day `10`): `b3AnSaoMonth: 8`, `classicalMajorLeapGateStatus: "BLOCKED"` (`LEAP_MONTH_NATAL_CONVENTION_CONFLICT`), `iztroModernMajor.branchName: "Dần"`.
  - **`2117-02-01 h=10`:** Fails closed `UNRESOLVED` (`LUNAR_YEAR_BOUNDARY_UNCERTAIN`) in both `evaluateAllWpqTemporalPredicates` and `evaluateDauQuanAndLeapBoundaryContract`.
