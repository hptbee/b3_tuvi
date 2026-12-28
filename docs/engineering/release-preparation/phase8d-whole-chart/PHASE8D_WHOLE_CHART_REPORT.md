# Phase 8D — Whole-Chart Synthesis & Reading UX Report (`P8D-01`–`P8D-06`)

- **Branch:** `anti1/p8d-whole-chart-reading`
- **Base commit:** `24fa94ed`
- **Scope:** Whole-chart seven-theme synthesis integrity, star-palace deduplication and chart-reset UX, backend Vô Chính Diệu (VCD) Mệnh parity on `structural-synthesis /1`, multi-route public HTTP parity, API contract reconciliation, and frontend UX/accessibility verification.
- **Release & authority impact:** `0` new interpretation releases, `0` authority/pin mutations, `0` edits to `v3-release.v1.json`, `ai-release-ledger.json`, `v3Content.js`, or `v3Inputs.js`. `scoring: "NONE"`, `netting: false`, `winner: null`, and `publication: "WITHHELD"` remain enforced throughout.

## 1. Task Summary (`P8D-01`–`P8D-06`)

| ID | Deliverable | Status | Primary Evidence |
| --- | --- | --- | --- |
| `P8D-01` | Map all seven themes to all scoped palaces without truncation or duplicate facts; expose per-theme `epistemicCounts` (`favourable`, `unfavourable`, `mixedOrNeutral`, `notEvaluable`) and truthful `epistemicBadgeId` / `epistemicStatus`. | Verified | `frontend/src/tuvi/readingLayers.js`, `frontend/src/tuvi/phase8dWholeChartUx.test.jsx` |
| `P8D-02` | Pilot `tinh_cam_gia_dao` (Phu Thê + Tử Tức + Phụ Mẫu + Huynh Đệ) with Mệnh and Phúc Đức across the 11-layer hub; render per-theme non-netting epistemic counts in Layer 11 (`ControlledSummaryLayerPanel.jsx`). | Verified | `frontend/src/components/readingHub/ControlledSummaryLayerPanel.jsx`, `frontend/src/components/ElevenLayerReadingHub.css`, `frontend/src/tuvi/phase8dWholeChartUx.test.jsx` |
| `P8D-03` | Replace fragile `JSON.stringify(it)` deduplication in `SupportingStarContextualPanel` with canonical `formationPeerDedupeKey`; include chart identity (`chartKey`) in `GeneralStarDisclosure` React `key` across Layer 3 and Layer 4 so `<details open>` resets cleanly on chart switch. | Verified | `frontend/src/components/readingHub/StarPalaceLayers.jsx`, `frontend/src/components/ElevenLayerReadingHub.jsx`, `frontend/src/tuvi/phase8dWholeChartUx.test.jsx` |
| `P8D-04` | Restore VCD Mệnh flanking formation parity (`authorizedVcdFlankingMenhStars()`) in `backend/src/interpretation/releasedSynthesis.js` (`selectRuntime` + `evaluatePalace`) matching `selection /2` and `chart /2`, filtering strictly to `formation_peer` items without mutating occupancy or leaking withheld records. | Verified | `backend/src/interpretation/releasedSynthesis.js`, `backend/test/phase8dPublicApiParity.test.mjs` |
| `P8D-05` | Add multi-route live HTTP parity suite across `POST /api/released-interpretations/v3`, `POST /api/released-interpretations/v3/chart`, and `POST /api/v3/structural-synthesis` (normal, VCD Mệnh flanking, multi-formation, calendar-uncertain, negative withheld/leak controls); register in `runTests.mjs` and `TEST_FIXTURES.md`; reconcile [PUBLIC_API_CONTRACT_V1.md](../../PUBLIC_API_CONTRACT_V1.md) §15–16. | Verified | `backend/test/phase8dPublicApiParity.test.mjs`, `backend/scripts/runTests.mjs`, [TEST_FIXTURES.md](../../TEST_FIXTURES.md), [PUBLIC_API_CONTRACT_V1.md](../../PUBLIC_API_CONTRACT_V1.md) |
| `P8D-06` | Verify overview (`ChartOverview`), palace details (`PalaceDetails`), glossary disclosure (`GeneralStarDisclosure`), and 11-layer hub accessibility (`axe-core`) & Vietnamese clarity across empty, partial, conflicting, VCD, and uncertain states; publish Wave 8D report. | Verified | `frontend/src/tuvi/phase8dWholeChartUx.test.jsx`, `frontend/src/components/ElevenLayerReadingHub.test.jsx`, this report |

## 2. Per-Theme Audit & Before/After Examples

### `tinh_cam_gia_dao` (Phu Thê · Tử Tức · Phụ Mẫu · Huynh Đệ)

- **Before (`readingLayers.js`):** `groundedFacts: [...scopeSummaryList.slice(0, 3), ...spec.extraFacts]` silently dropped `Huynh đệ` (the 4th scoped palace) and appended a redundant `extraFacts` entry (`Cung Tử tức tọa thủ ...`), causing `Tử tức` to appear twice while `Huynh đệ` was omitted.
- **After (`readingLayers.js`):** All scoped palaces are preserved without `.slice(0, 3)` truncation and deduplicated by canonical fact key (`palace:<fnId>` / normalized extra fact). On VCD Tử Tức charts, the VCD geometry disclosure (`Tử tức: Vô Chính Diệu (sao đối cung chỉ tham chiếu hình học, không đổi sao tọa thủ)`) replaces the plain Tử Tức line cleanly in place, keeping exactly 4 grounded facts with zero duplication.

### Per-Theme Epistemic Status & Non-Netting Indicators

| Theme (`id`) | Scoped Palaces | Epistemic Badge Logic | Non-Netting Counts Rendered (when `readingsReady`) |
| --- | --- | --- | --- |
| `tinh_cach_hanh_vi` | `menh`, Thân, `phuc_duc` | `unresolved` if calendar uncertain, fetch failed, or scoped `notEvaluable > 0` with `0` released; `source_conditional` if released evidence in scope; else `structural_analysis`. | `Cát · Hung · Trung tính/Hỗn hợp · Chưa xác định` |
| `su_nghiep_cong_viec` | `quan_loc`, `menh`, `thien_di` | Same truthful epistemic precedence. | Same parallel counts, `polarityNetting: false`, `numericScore: null` |
| `tai_chinh` | `tai_bach`, `dien_trach`, `phuc_duc` | Same truthful epistemic precedence (verified `unresolved` when `tai_bach` is `not_evaluable` with `0` released). | Same parallel counts |
| `tinh_cam_gia_dao` | `phu_the`, `tu_tuc`, `phu_mau`, `huynh_de` | Same truthful epistemic precedence; preserves both favourable and unfavourable readings side by side. | Same parallel counts |
| `giao_tiep_xa_hoi` | `thien_di`, `no_boc`, `huynh_de` | Same truthful epistemic precedence. | Same parallel counts |
| `diem_manh_can_luu_y` | All 12 palaces | Chart-wide totals including `notEvaluableCount` across major, supporting, and formation peers. | Same parallel counts |
| `xu_huong_van_han` | `menh`, Thân (`TEMPORAL_BOUNDARY_ONLY`) | Escalates to `unresolved` whenever `hasTemporalUncertainty` is true (e.g. `hour === 23`, leap day `<= 15`, or uncertain calendar), even if natal Mệnh has released readings. | Same parallel counts when natal readings ready |

When `readingsReady` is `false` (loading, error, idle, or uncertain calendar), the per-theme counts line is suppressed so loading/error states never masquerade as `0 mục Cát`.

## 3. Cross-Route Public HTTP Parity (`P8D-04` & `P8D-05`)

- **Root cause fixed in `backend/src/interpretation/releasedSynthesis.js`:**
  1. `selectRuntime()` did not forward optional `authorizedVcdFlankingMenhStars`, stripping it from the wrapped runtime facade.
  2. `evaluatePalace()` iterated only `palace.stars`, missing authorized VCD Mệnh flanking anchor stars (`ta_phu`, `van_xuong`, `thien_khoi`, `hoa_tinh`) that sit in adjacent palaces when Mệnh has no chính tinh.
- **Fix:** Forward `authorizedVcdFlankingMenhStars` in `selectRuntime()` and evaluate eligible absent flanking anchor stars strictly on VCD Mệnh in `evaluatePalace()`, accepting only `content.regime === 'formation_peer'` items without mutating `palace.structure.stars` or `d5Menh.occupies`.
- **Verified live HTTP witnesses (`backend/test/phase8dPublicApiParity.test.mjs`):**
  - **Normal chart** (`1990-06-15`, `hour: 8`, `gender: 1`): exact reading parity between `chart /2` and `selection /2`; `structural-synthesis /1` returns `evaluated`, `d4Summary.availability: "released"`, `d5Menh.borrowedStarsMutateOccupancy: false`, `d7Temporal` `decadeStem: null`.
  - **VCD Mệnh flanking chart** (`1970-03-05`, `hour: 0`, `gender: 1`): Mệnh is VCD and `hoa_tinh` flanks Mệnh. All 3 routes agree on `hoa-linh-giap-menh` (`P3:formation:hoa_linh_giap_menh:1` cited in `d4Summary.summary.referencedUnitIds`) while `d5Menh.isVcd === true`, `d5Menh.occupies` contains zero `chinh_tinh` and zero `hoa_tinh`, and absent non-flanking stars (`tu_vi`, `loc_ton`) return `no_applicable`.
  - **Multi-formation chart** (`1970-05-12`, `hour: 16`, `gender: 1`): simultaneous formations (`tai-du-tu-cuu`, `nhat-sinh-co-ban`, `nguyet-sinh-thuong-hai`) preserve non-netting `peerPolicy`, match across `chart /2` and `selection /2`, and keep `chart /2` `formations`/`synthesis` withheld.
  - **Calendar-uncertain charts** (`1967-07-07`, `2117-02-01`): fail closed to `not_evaluable` across all 3 routes (`held: true`, `d4Summary.availability: "withheld"` on `structural-synthesis /1`).
  - **Negative controls:** zero withheld candidates/unit IDs (`v3-release.v1.json`, including `tai_loc_giap_ma`), zero forbidden leak keys/schema strings, zero raw Han characters; defense-in-depth unit test confirms non-`formation_peer` items returned for an absent VCD Mệnh anchor star are dropped by `evaluatePalace`.

## 4. Verification Results

All checks below were executed directly in the `anti1/p8d-whole-chart-reading` worktree:

| Check | Result | Details |
| --- | --- | --- |
| `node --test backend/test/phase8dPublicApiParity.test.mjs` | **PASS** | `5/5` tests passed |
| `node --test backend/test/releasedSynthesis.test.mjs backend/test/publicApiContract.test.mjs backend/test/v3ChartReadingsParityAndPerf.test.mjs` | **PASS** | `52/52` tests passed |
| `node --test backend/test/releasedSynthesisSections.test.mjs backend/test/releasedSynthesisWave5.test.mjs` | **PASS** | `16/16` tests passed (`8 + 8`) |
| `node --test backend/test/productChartReadings.test.mjs` | **PASS** | `10/10` tests passed |
| `npx vitest run` (in `frontend/`) | **PASS** | `112/112` test files, `2,062/2,062` tests passed (pre-review full run); post-review targeted re-run `54/54` passed (`phase8dWholeChartUx.test.jsx` `6/6`, `ElevenLayerReadingHub.test.jsx` `40/40`, `readingLayers.temporal.test.js` `8/8`) |
| `npm --prefix frontend run lint` | **PASS** | `0` errors, `0` warnings |
| `npm --prefix frontend run build` | **PASS** | Vite production bundle built cleanly (`1.37s`) |
| `npm run verify:local:test` | **PASS** | `34/34` tests passed |
| `node docs/engineering/release-preparation/wave25-test-completeness/verify.mjs` (`--check` & `--check-live`) | **PASS** | `ok: true`, `566` registered tests (`439` unit, `127` integration, `13` serial), `TEST_FIXTURES.md` 1:1 parity |
| `npm run docs:links` | **PASS** | `0` broken links across repository markdown files |
| `git diff --check` | **PASS** | Clean whitespace and formatting |
| LF line-ending hygiene (`check-lf.mjs`) | **PASS** | `CR_FILES=0` across all modified/created files |
