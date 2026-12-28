# Phase 9F (Reader-Facing Synthesis & Print) + Phase 9G (Live Temporal Interpretation) Report

- **Branch / Base:** `anti1/p9fg-synthesis-temporal` (from `6d97e1de`)
- **Scope:** Phase 9F (`P9F-01`–`P9F-04`) and Phase 9G (`P9G-01`–`P9G-04`) per [PHASE_9_KNOWLEDGE_DEPTH.md](../../../planning/PHASE_9_KNOWLEDGE_DEPTH.md).
- **Governance boundaries preserved:** Zero changes to `v3-release.v1.json`, `ai-release-ledger.json`, `v3Content.js`, `v3Inputs.js`, or any authority/adoption pins. Zero polarity netting (`netting: false`), zero numerical scoring (`scoring: 'NONE'`), `winner: null`, `decadeStem: null`, `WITHHELD_NON_NATAL_L10`, `datedEventProblemsCount: 0`, and `SEC-01`/`SEC-02` fail-closed guards intact.

## Summary of Implemented Changes

### Phase 9F — Reader-Facing Synthesis & Print (`P9F-01`–`P9F-04`)
1. **`P9F-01` — Per-Theme Unique-vs-Shared Evidence Map & Theme 7 Natal Bleed Fix:**
   - `backend/src/interpretation/releasedSynthesisSections.js`: added per-theme `uniqueToThemeUnitIds`, `sharedUnitIds`, `sharedWithThemeIds`, and `missingPalaceIds` on each theme entry and top-level `themeEvidenceMap` alongside existing `uniqueCitedUnitCount` / `totalThemeUnitReferences` (`overlapDisclosed: true`).
   - `frontend/src/tuvi/readingLayers.js` & `frontend/src/components/readingHub/ControlledSummaryLayerPanel.jsx`: surfaced `uniqueCitedUnitCount`, `totalThemeUnitReferences`, and explicit shared-palace cross-reference notices (`evidenceOverlapSummary`, per-theme `overlapNoticeVi`). Eliminated natal `menh` + `than` polarity bleed from Theme 7 (`xu_huong_van_han`, `timingScope: 'TEMPORAL_BOUNDARY_ONLY'`): Theme 7 sets `epistemicCounts: null` and renders `.hub-theme-temporal-status` (`Lưu Thái Tuế`, `DV-1`/`DV-4`, and active hold status) with zero natal `Cát/Hung` double-counting.
2. **`P9F-02` & `P9F-03` — Chart-Specific Modifier Contrast & Focused Journeys:**
   - `frontend/src/tuvi/readingLayers.js`: upgraded `summarizeScope` to include local palace modifiers (`Cát tinh`, `Sát tinh`, `Tuần/Triệt`, unanimous natal `Tứ Hóa` only) and per-palace evidence state (`Thuận chiều Cát` / `Nghiêng chiều Hung` / `Cát–Hung song hành` / `Chưa xác định` / `Thiếu dữ liệu phát hành`) without importing claims across palaces. Two charts with identical major hosts and different supporting/modifier stars produce clearly distinct grounded facts.
   - `frontend/src/components/readingHub/ControlledSummaryLayerPanel.jsx`: added structured journey sections with direct jump buttons (`Xem cung ...`) for `Hành trình Mệnh – Tài Bạch – Quan Lộc` (`P9F-02`) and `Hành trình Phu Thê – Mệnh – Phúc Đức & 4 cung Gia đạo` (`P9F-03`, preserving `phu_the`, `tu_tuc` once, `phu_mau`, `huynh_de`).
3. **`P9F-04` — Print View (`ChartPrintSummary.jsx`) & Print CSS Fix:**
   - `frontend/src/components/ChartPrintSummary.jsx` & `frontend/src/components/TuViChart.jsx`: added top-level `.print-uncertainty-banner` above `.print-palace-inventory` when `calendarUncertain === true`; added concise uncollapsed `.print-controlled-summary` covering 6+1 axes, narrow VCD D5 status, DV-1/DV-4 temporal boundary block, and 7 themes with zero interactive controls, zero `<details>/<summary>`, zero raw internal IDs, and zero Han; fixed `hasBothPolarities` to trigger the non-netting notice across both major/formation items and `supportingSummary`.
   - `frontend/src/components/ElevenLayerReadingHub.css`: changed `.eleven-layer-hub` under `@media print` from `break-inside: avoid` to `break-inside: auto`.

### Phase 9G — Live Temporal Interpretation (`P9G-01`–`P9G-04`)
4. **`P9G-01` — `DV-1` vs `DV-4` Natal Baseline Facts & Cục / Start-Age Convention Notes:**
   - `frontend/src/tuvi/readingLayers.js` & `frontend/src/components/readingHub/TemporalLayerPanel.jsx`: surfaced `cucNumber`, exact DV-1 (adjacent `Phụ mẫu`/`Huynh đệ`) vs DV-4 (`Mệnh`) period-start formulas, `Cục` vs `Cục − 1` convention disagreement (`START_AGE_CUC_VS_CUC_MINUS_1_CONVENTION`), and per-palace `natalBaseline` facts (natal major stars, Tuần/Triệt, natal released reading existence, explicitly labeled *dữ kiện nguyên cục — không phải dự đoán vận hạn*) in DV-1/DV-4 active decade cards and comparison rows.
5. **`P9G-02` — Live View Date (`year/month/day`) & "Không đổi (Nguyên cục) vs Thay đổi theo thời điểm xem":**
   - `frontend/src/tuvi/clientB3Calendar.js`: added pure-JS client mirror of B3 Calendar V4 (`convertB3Client`, 1960–2199, including all 6 overrides, 37 uncertain spans, and 4 lunar-year-uncertain dates) verified for exact parity against backend `convertB3`.
   - `frontend/src/components/ElevenLayerReadingHub.jsx`, `frontend/src/components/readingHub/TemporalLayerPanel.jsx`, `frontend/src/tuvi/readingLayers.js`: added optional `Tháng dương lịch xem` and `Ngày dương lịch xem` inputs wired into `evaluateViewDateBoundary`, triggering live Tết vs Lập Xuân, 1984 UTC+7/UTC+8, and view leap day `<= 15` holds, plus the 2-column `Không đổi (Nguyên cục) vs Thay đổi theo thời điểm xem` comparison block.
   - `backend/src/time/sharedTemporalDisplay.js`: added non-speculative `changedVsInvariant` structural metadata to `evaluatePublicTemporalDisplaySurface` keeping `decadeStem: null`, `WITHHELD_NON_NATAL_L10`, `datedEventProblemsCount: 0`, and payload well within the 128 KiB budget.
6. **`P9G-03` — Time-Dependent Tứ Hóa & Lưu Nguyệt Source/Operand Disclosure:**
   - `frontend/src/tuvi/readingLayers.js` & `frontend/src/components/readingHub/TemporalLayerPanel.jsx`: added `filteredSurfaceDisclosures` (10 plain-Vietnamese disclosures distinguishing `Tranh chấp bảng quy ước phái`, `Thiếu toán hạng đầu vào đã phê duyệt`, and `Chưa có quy tắc cổ điển đồng thuận`, preserving `decadeStem: null`, `WITHHELD_NON_NATAL_L10`, and existing 4-item `heldItems`).
7. **`P9G-04` — Combined Narrative & View-Only Temporal Holds Across All 7 Themes:**
   - `backend/src/routes/structuralSynthesisRoutes.js`: added explicit `holdScope: 'NONE' | 'VIEW_ONLY' | 'NATAL'` (checked by `validatePublicStructuralResponse`), preserved valid natal `d4Summary` (summary + Themes 1–6) and `d5Menh` verbatim on view-only holds while annotating Theme 7 (`life_period_tendencies`) in `themesById` and `themes` with `viewOnlyTemporalHold: true` and `status: 'VIEW_ONLY_TEMPORAL_HOLD'`, and kept `SEC-01` (unknown hold -> `NATAL`) and `SEC-02` (`held` -> `d7Temporal.held === true` and null pointers) fail-closed.
   - `frontend/src/components/ElevenLayerReadingHub.jsx` & `frontend/src/tuvi/readingLayers.js`: forwarded Layer 10's live view-only hold state into `buildControlledSummaryModel` so Theme 7 escalates to `unresolved` while Themes 1–6 remain intact.

## Verification Evidence

- Backend test suites:
  - `backend/test/phase9fgSynthesisTemporal.test.mjs` (registered in `backend/scripts/runTests.mjs` & `docs/engineering/TEST_FIXTURES.md`)
  - `backend/test/releasedSynthesis.test.mjs`, `backend/test/releasedSynthesisSections.test.mjs`, `backend/test/publicApiContract.test.mjs`, `backend/test/temporalBoundaryMatrix.test.mjs`, `backend/test/phase8dPublicApiParity.test.mjs`, `backend/test/phaseHTemporalDoctrinalDisplay.test.mjs`
- Frontend Vitest suites:
  - `frontend/src/tuvi/phase9fgSynthesisTemporal.test.jsx` (6 tests), `frontend/src/tuvi/phase8dWholeChartUx.test.jsx` (6 tests), `frontend/src/tuvi/readingLayers.temporal.test.js` (11 tests), `frontend/src/components/ElevenLayerReadingHub.test.jsx` (40 tests), `frontend/src/components/ChartPrintSummary.test.jsx` (13 tests) — **76/76 PASS**.
- Build, lint & repository gates:
  - `npm --prefix frontend run lint` — PASS (0 errors).
  - `npm --prefix frontend run build` — PASS (145 modules).
  - `npm run verify:local:test`, `node docs/engineering/release-preparation/wave25-test-completeness/verify.mjs --check`, `npm run docs:links`, `git diff --check`, and byte-level LF check (`CR_FILES=0`) — executed prior to handoff (see final command summary).

## Independent Review Remediation (`603e69a1` & `b41cd2ad`)

- **`F2` / `F-01` & `N1` (`frontend/src/tuvi/readingLayers.js`):** `evaluateViewDateBoundary` fails closed (`invalidViewDateInput: true`, `INVALID_VIEW_DATE`, `hasViewHold: true`, `holdScope: 'VIEW_ONLY'`, null `luuThaiTue`/`daiVanParallel`) on any invalid/out-of-range `viewYear` (`1959`, `2200`, `NaN`, non-numeric — both full-date and year-only with `viewYearBranch`/`nominalAge`). Pre-Tết dates inside `1960..2199` (e.g. `1960-01-15` -> lunar 1959) derive `derivedBranch` directly from `liveConv.lunar.chiName`.
- **`F1` / `F-02` (`frontend/src/tuvi/readingLayers.js`):** `buildControlledSummaryModel` gates unanimous natal Tứ Hóa attribution on `readingsUncertain || boundary.isHourUncertain || boundary.leapZone === 'day_15' || boundary.e4bWindow || boundary.is1984Divergent` and matches carriers strictly by star name consistent with Layer 8.
- **`F3`, `F-03`, `N2` (`backend/src/routes/structuralSynthesisRoutes.js`):** Theme 7 `VIEW_ONLY_TEMPORAL_HOLD` annotation updates `counts.unresolvedAssumptions` to equal `unresolvedAssumptionIds.length`; `sanitizeTemporalSurface`, `validatePublicStructuralResponse`, and `CHART_CAST_FAILED` enforce `changedVsInvariant.decadeStem === null` and null active pointers when `held === true`.
- **`F4` & `F-06` (`frontend/src/tuvi/readingLayers.js`):** When `hasNatalHold === true` (e.g. Late Tý `hour === 23` or uncertain calendar), `changedVsInvariant.invariantFactsVi` emits explicit natal-hold copy without leaking `rawCucNumber`/`cucName`; `buildControlledSummaryModel` propagates `temporalModel.holdScope === 'NATAL'` as well as `'VIEW_ONLY'`.
- **`F-04` & `N3` (`frontend/src/tuvi/clientB3Calendar.js`, `frontend/src/components/ChartPrintSummary.jsx`):** `convertB3Client` rejects non-plain and prototype-inherited date objects via `Object.getPrototypeOf` + `Object.hasOwn`; `ChartPrintSummary` derives `effectiveCalendarUncertain` from both `calendarUncertain` and `isCalendarBoundaryUncertain(calendar, lunarInfo)`.
