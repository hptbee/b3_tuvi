# Phase 10G (`P10G-01`–`P10G-04`) — Integrated Synthesis, Temporal Profiles & Public Boundary Verification Report

- **Branch / Base:** `anti1/p10g-synthesis-temporal-ux` (from `7478336555c9c44c57a6a4d52b1dac5882077aa0`)
- **Scope:** All four Phase 10G tasks (`P10G-01`, `P10G-02`, `P10G-03`, `P10G-04`) per [PHASE_10_SCOPE008_AND_CHART_COVERAGE.md](../../../planning/PHASE_10_SCOPE008_AND_CHART_COVERAGE.md).
- **Ownership & Governance Boundaries Preserved:** Zero edits to `AUTHORITY_V2`, `contracts.js`, `delegatedDecision.js`, `v3Runtime.js` authority pins, `v3-release.v1.json`, `ai-reviews/`, `revisions/`, or `docs/planning/{CURRENT_STATUS,MASTER_ROADMAP}.md`. Zero polarity netting (`netting: false`), zero numerical scoring (`scoring: 'NONE'`), `winner: null`, `decadeStem: null`, `WITHHELD_NON_NATAL_L10`, `datedEventProblemsCount: 0`, and fail-closed `SEC-01`/`SEC-02` public guards intact.

## Task-by-Task Verification & Evidence

### 1. `P10G-01` — Mệnh–Tài–Quan & Phu Thê–Mệnh–Phúc Đức Journeys
- **Real server-cast single-modifier pairs verified end-to-end (zero netting, zero scoring):**
  1. **Mệnh–Tài–Quan pair (modifier: `huu_bat` at Mệnh):**
     - Chart A (`1990-10-10 12:00`, male) vs Chart B (`1991-04-22 02:00`, male): identical Mệnh branch & major hosts (`tham_lang`, `tu_vi`), differing in ONE key local modifier (`huu_bat` present only on Chart A).
     - Exact before/after V3 shift: Chart A serves both `M3:menh:tu_vi:19b` (`unfavourable`) and `P3:formation:phu_bat_cung_chu:1` (`favourable`) side-by-side (`groups.countervailing` preserved with `bothSidesKept: true`, `netting: false`, `winner: null`; UI journey state `Cát–Hung song hành`), whereas Chart B serves `M3:menh:tu_vi:19b` (`unfavourable`) alone.
  2. **Mệnh–Tài–Quan pair (modifier: `kinh_duong` at Quan Lộc):**
     - Chart C (`1982-04-10 02:00`, male) vs Chart D (`1989-04-22 02:00`, male): identical Quan Lộc branch & major hosts (`liem_trinh`, `that_sat`), differing in ONE key local modifier (`kinh_duong` present only on Chart D).
     - Exact before/after V3 shift: Chart C serves `P2:liem_trinh:quan_loc:2` (`neutral`) + `P2:that_sat:quan_loc:2` (`favourable`); adding `kinh_duong` on Chart D removes `P2:that_sat:quan_loc:2` while retaining `P2:liem_trinh:quan_loc:2`.
  3. **Phu Thê–Mệnh–Phúc Đức pair (modifier: `thien_viet` at Phúc Đức):**
     - Chart E (`1994-04-22 02:00`, male) vs Chart F (`1982-04-10 02:00`, male): identical Phúc Đức branch & major host (`thien_tuong`) with `van_khuc`, differing in ONE key local modifier (`thien_viet` present only on Chart F).
     - Exact before/after V3 shift: Chart E serves `P2:thien_tuong:phuc_duc:2` (`favourable`), while Chart F with `thien_viet` does not.
- **Single `Tử Tức` (`tu_tuc`) retention:** Verified across normal, VCD Mệnh (`1970-03-05 00:00`), and Tết Đinh Mùi 2027 (`2027-02-06 08:00`) charts that `relationships_family` (`tinh_cam_gia_dao`) retains `['phu_the', 'tu_tuc', 'phu_mau', 'huynh_de']` with `tu_tuc` appearing **strictly once** (zero duplicate palace sections in backend themes, frontend `thematicBuckets`, `phuTheFamily` journey, and `ChartPrintSummary`).

### 2. `P10G-02` — All 7 Themes, All 11 Reading Layers & Reading Hub UX Verification
- **Backend 7 themes & 11 domains:** Verified on `1990-06-15`, `1970-03-05` (VCD Mệnh), and `2027-02-06` (Mùng 1 Tết Đinh Mùi) that all 7 `SEVEN_THEME_IDS`, all 11 `ELEVEN_SYNTHESIS_DOMAIN_IDS`, and all 6+1 canonical axes (`SYNTH-AX-01`..`SYNTH-AX-07`) are covered with exact disjoint `uniqueToThemeUnitIds` / `sharedUnitIds` partitions (`overlapDisclosed: true`, `totalThemeUnitReferences > uniqueCitedUnitCount`) and side-by-side non-netted contradictions (`bothSidesKept: true`, `netting: false`, `winner: null`).
- **Frontend 11 layers & UX polish (`frontend/src/components/ElevenLayerReadingHub.css`):**
  - Identified and fixed three concrete responsive/a11y/print CSS gaps:
    1. Added `.hub-control-label input` and `.hub-control-label input:focus-visible` styling matching `.hub-control-label select` (`44px` minimum touch target, `box-sizing: border-box`, `3px` focus-visible outline) for Layer 10's four live view/age inputs.
    2. Added `.hub-table-wrap` responsive horizontal scroll wrapper (`max-width: 100%; overflow-x: auto;`) for the 5-column DV-1 vs DV-4 comparison table on narrow mobile viewports, with `overflow: visible` under `@media print`.
    3. Moved `.hub-journeys-section` / `.hub-journey-grid` above `@media (max-width: 640px)` and included `.hub-journey-grid`, `.hub-tuhoa-profiles`, and `.hub-layer-controls` in the mobile single-column stack rule so cascade order cannot override mobile layout.
- **Vitest coverage (`frontend/src/tuvi/phase10gSynthesisTemporalUx.test.jsx`):** Verified full traversal across all 11 layers & 7 themes with shared/unique disclosure and side-by-side contradictions, mobile responsive CSS rules, print surface/classes (`ChartPrintSummary` + `@media print`), full keyboard navigation (3-school tablist, 11-layer tablist with wrap-around, Prev/Next & journey jump heading focus), and full chart-switch reset behavior (palace dropdown, Layer 10 inputs & view-only hold, Layer 11 Theme 7 escalation, and `GeneralStarDisclosure` `<details>`).

### 3. `P10G-03` — Đại hạn, Tiểu hạn & Lưu niên Under Explicit Profiles
- **Explicit temporal profile comparison (`1990-06-15 08:00`, Cục 5, nominal age 37, view `2026-06-15`):**
  - Classical Đại hạn (`quanshu-classical-major-v1`): `SUPPORTED` at `Ngọ` (`quan_loc`).
  - Modern Đại hạn (`iztro-modern-major-v1`): `SUPPORTED` at `Tị` (`dien_trach`) — distinct from classical, zero silent fallback, `winner: null`, `decadeStem: null` on public surface.
  - Modern Tiểu hạn (`iztro-modern-minor-v1`): `SUPPORTED` at `Thìn` (`phuc_duc`) under explicit opt-in, while classical `tieu_han` stays `BLOCKED_SOURCE` and public `tieuVanHold.status === 'WITHHELD_NOT_ADOPTED'`.
  - Lưu Thái Tuế (`quanshu-ming-qing-year-branch-palace-v1`): advances cleanly across viewing years (`2026 -> Ngọ`, `2027 -> Mùi`, `2028 -> Thân`), while generic `luu_nien` stays `BLOCKED_SOURCE`.
- **Natal byte-invariance across viewing dates:** Serialized normalized chart JSON (`sha256`) and live HTTP `POST /api/v3/structural-synthesis` `d4Summary` and `d5Menh` are byte-identical across clean viewing dates (`2026-06-15`, `2027-06-15`, `2028-06-15`).
- **Temporal boundary matrix verified (backend + live HTTP + frontend `convertB3Client`):**
  - **Late Tý (`23:00`):** `1990-06-15 23:00` and Giao Thừa `2027-02-05 23:00` fail closed (`DUAL_CANDIDATE_LATE_TY_BOUNDARY`, `holdScope: 'NATAL'`, null temporal pointers); `luuThaiTuePosition` flags `NATAL_YEAR_TY_ROLLOVER_CONVENTION` on `2027-02-05 23:00`.
  - **Leap months (2023 leap month 2):** `2023-03-31` (day 10) -> `LEAP_MONTH_DAY_LE_15_HOLD`; `2023-04-05` (day 15) -> `LEAP_MONTH_DAY15_SPLIT_CONFLICT` + `LEAP_MONTH_DAY_LE_15_HOLD`; `2023-04-06` (day 16) -> unheld (`held: false`) with explicit leap disclosure (`natalIsLeapMonth: true`, `natalLunarDay: 16`, `leapMonthFortuneStatus: 'BLOCKED'`, DV-1 `Hợi`, DV-4 `Tí`).
  - **Tết vs Lập Xuân (`E-4b`) including real Tết Đinh Mùi 2027 birth charts:**
    - `2027-02-04 08:00` (28 tháng Chạp Bính Ngọ): `COMPUTED`, `APPROXIMATE_SOLAR_TERM_WINDOW`, `E4B_TET_VS_LAP_XUAN_HOLD`, `holdScope: 'NATAL'`.
    - `2027-02-05 08:00` (29 tháng Chạp Bính Ngọ): `COMPUTED`, `APPROXIMATE_SOLAR_TERM_WINDOW`, `E4B_TET_VS_LAP_XUAN_HOLD`, `holdScope: 'NATAL'` (and `23:00` adds `DUAL_CANDIDATE_LATE_TY_BOUNDARY`).
    - `2027-02-06 08:00` (Mùng 1 Tết Đinh Mùi): `COMPUTED`, `NO_TET_LAP_XUAN_DIVERGENCE`, `held: false`, `holdScope: 'NONE'`, `d4Summary.availability: 'released'`, `luuThaiTue: 'Mùi'`, `dv1: 'Dậu'`, `dv4: 'Tuất'`.
    - Also verified `2024-02-08` (`PRE_TET_POST_LAP_XUAN`) and `2023-01-25` (`POST_TET_PRE_LAP_XUAN`), plus exact `convertB3Client` parity with backend `convertB3` across `2027-01-29`, `2027-02-04`, `2027-02-05`, `2027-02-06`, and `2027-02-12`.
  - **`1984` boundary & Đại hạn period edges:** Verified exact boundaries around both 1984 UTC+7/UTC+8 divergence spans (`1984-05-29` out / `05-30..06-28` held / `06-29` & `11-22` out / `11-23..12-31` held) and all Đại hạn period edges for Cục 5 (`age 4` pre-Cục / `5..14` period 0 / `15` period 1 / `124` period 11 end / `125` post-12th-decade) on both backend and frontend.
  - **Unsupported lunar-month claims stay private:** `NGUYET_HAN`, `CAT3E_DAU_QUAN_11_PALACES`, `DAI_VAN_TU_HOA`, `ANNUAL_TU_HOA`, `DONG_HAN_CHILDHOOD`, and all 10 `TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES` remain locked (`nguyetHanHold.status === 'BLOCKED'`, `dauQuanHold.status === 'BLOCKED'`, `datedEventProblemsCount === 0`).

### 4. `P10G-04` — Public Boundaries & Usability Under Partial Evidence
- **D4 reviewed templates:** Live HTTP `/api/v3/structural-synthesis` passes committed digest lock (`computeD4StaticTemplatesDigest()`); tampered review digest fails closed with `d4Summary.availability === 'withheld'` and `D4_STATIC_TEMPLATES_DIGEST_MISMATCH`.
- **D5 geometry:** Verified on both VCD Mệnh (`1970-03-05`) and non-VCD Mệnh (`1990-06-15`) that `borrowedStarsMutateOccupancy: false`, `oppositeStemBorrowed: false`, `brightnessAtEmptyBranch: 'NOT_EVALUATED'`, `proseAllowed: false`, and `publication: 'WITHHELD'`.
- **D7 limits:** Response stays strictly under `256 KiB` total / `128 KiB` temporal surface, with `decadeStem: null`, `WITHHELD_NON_NATAL_L10`, `datedEventProblemsCount: 0`, and zero forbidden leak keys/schemas/Han.
- **View-only temporal holds retain eligible natal facts:** Viewing `1990-06-15` on `2027-02-04`, `2027-02-05`, or `2023-04-05` produces `holdScope: 'VIEW_ONLY'`, `d7Temporal.held === true`, Theme 7 `VIEW_ONLY_TEMPORAL_HOLD`, while `d4Summary.summary`, Themes 1–6, and `d5Menh` remain byte-identical (mirrored in Layer 10 + Layer 11 UI).
- **Unrecognized hold codes stay fail-closed:** Injected `UNRECOGNIZED_P10G_HOLD_CODE` and empty `reasonCodes: []` default to `holdScope: 'NATAL'`, withholding `d4Summary` and holding `d5Menh` and `d7Temporal`.
- **Zero forecast from missing evidence:** Under partial and empty (`0` released units) V3 runtimes, all 7 themes & 11 layers remain usable, missing palaces are explicitly disclosed (`missingPalaceIds` / `GAP_TEXT_VI` / `Thiếu dữ liệu phát hành`), `interpretation: null`, `freeFormProseAllowed: false`, `datedEventProblemsCount: 0`, and zero forecasts are generated.

## Verification Artifacts & Commands

- New backend verification suite: [phase10gSynthesisTemporalBoundaries.test.mjs](../../../../backend/test/phase10gSynthesisTemporalBoundaries.test.mjs) (registered in [runTests.mjs](../../../../backend/scripts/runTests.mjs) and classified in [TEST_FIXTURES.md](../../TEST_FIXTURES.md)).
- New frontend verification suite: [phase10gSynthesisTemporalUx.test.jsx](../../../../frontend/src/tuvi/phase10gSynthesisTemporalUx.test.jsx).
- UX CSS polish: [ElevenLayerReadingHub.css](../../../../frontend/src/components/ElevenLayerReadingHub.css).
- Executed verification gates (all PASS):
  - `node --test backend/test/phase10gSynthesisTemporalBoundaries.test.mjs` (4/4 PASS)
  - `node --test backend/test/wave25TestCompleteness.test.mjs` (6/6 PASS)
  - `node --test backend/test/phase9fgSynthesisTemporal.test.mjs backend/test/temporalBoundaryMatrix.test.mjs backend/test/phaseHTemporalDoctrinalDisplay.test.mjs backend/test/phase8dPublicApiParity.test.mjs` (31/31 PASS)
  - `npx vitest run src/tuvi/phase10gSynthesisTemporalUx.test.jsx src/tuvi/phase9fgSynthesisTemporal.test.jsx src/tuvi/phase8dWholeChartUx.test.jsx src/tuvi/readingLayers.temporal.test.js src/components/ElevenLayerReadingHub.test.jsx src/components/ChartPrintSummary.test.jsx --maxWorkers=2` (83/83 PASS)
  - `npm --prefix frontend run lint` & `npm --prefix frontend run build`
  - `npm run docs:links`, `git diff --check`, and byte-level LF check (`CR_FILES=0`)
