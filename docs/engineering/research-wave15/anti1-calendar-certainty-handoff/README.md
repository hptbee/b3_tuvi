# Wave 15 Anti 1 Handoff — `normalizedChart.calendar` Certainty Propagation

> **Governance & Scope Notice:** Anti 3 (`ws15-b-temporal`) owns `backend/private/**` (integration hub & unified-evidence tools), Wave 15 tests, and engineering research artifacts only, and **never** edits `backend/src/**` in its committed branch. Private-layer calendar certainty fail-closed gating is already enforced directly in [`temporalPilot.js`](../../../../backend/private/integrationHub/temporalPilot.js), [`wholeChartPipeline.js`](../../../../backend/private/integrationHub/wholeChartPipeline.js), and [`m6EvidenceBridge.js`](../../../../backend/private/integrationHub/m6EvidenceBridge.js). This self-contained handoff package provides a minimal, verified unified diff for Anti 1 to propagate `convertB3` calendar certainty metadata onto `castLocalChart(input).normalizedChart.calendar` while keeping [`normalizeChart.js`](../../../../backend/src/engine/normalizeChart.js) byte-identical (preserving P5 runtime input pin `403af468...` in [`wholeChartDossier.js`](../../../../backend/src/knowledge/semantics/interpretationV3/wholeChartDossier.js)) and keeping every `chartDigest` and public HTTP response shape 100% unchanged across all shared runtime, M5/M6/UnifiedEvidence test-helper, and benchmark sites.

## 1. Root Cause in Shared `backend/src/**`

1. In [`natalCast.js`](../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js), `castLocalChart(input)` runs `const conversion = convertB3({ day, month, year })` and returns `{ lunarInfo: l, calendar: conversion.calendar, tuviInfo, normalizedChart: normalizeChart({ tuviInfo, lunarInfo: l, input: ... }) }`.
2. Because `castLocalChart` did not attach `calendar` onto `normalizedChart` (and `normalizeChart.js` itself is SHA-256 pinned at `403af468...` by `docs/knowledge/research/v3-p5-ref001-normalization-rebind/chart-synthesis.json`), `castLocalChart(input).normalizedChart` omitted `calendar.certainty` (`'COMPUTED'` vs `'BOUNDARY_UNCERTAIN'`) and `lunarYearUncertain`.
3. Consequently, downstream consumers receiving only `cast.normalizedChart` could not inspect `chart.calendar.certainty` directly unless they re-ran `convertB3(chart.input)` themselves.

## 2. Affected Files in Patch (9 Scoped Targets; `normalizeChart.js` Preserved Byte-Identical)

[`anti1-calendar-certainty-propagation.patch`](./anti1-calendar-certainty-propagation.patch) touches only 9 Anti 1-owned shared-runtime, test-helper, and benchmark files while leaving [`backend/src/engine/normalizeChart.js`](../../../../backend/src/engine/normalizeChart.js) untouched:

- [`backend/src/knowledge/semantics/interpretationV3/natalCast.js`](../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js) — attaches `calendar: { ...conversion.calendar, lunarYearUncertain: isB3LunarYearUncertain({ day, month, year }) }` onto `normalizedChart` inside `castLocalChart(input)` when `normalized.ok` is true (leaving `normalizeChart.js`, `POST /api/charts/generate`, `normalizedChartCastOf`, and P5 runtime input pins 100% unchanged).
- [`backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js`](../../../../backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js) — omits `calendar` when computing `chartDigest(chart)` so `chartDigest(castLocalChart(input).normalizedChart)` stays bit-for-bit identical to `chartDigest(normalizedChartCastOf(input).chart)` and all committed golden vectors.
- [`backend/src/knowledge/semantics/m6Evidence/index.js`](../../../../backend/src/knowledge/semantics/m6Evidence/index.js) — omits `calendar` when computing `revision` in `prepareM6Chart`.
- [`backend/src/knowledge/semantics/m6Successor/index.js`](../../../../backend/src/knowledge/semantics/m6Successor/index.js) — omits `calendar` when computing `revision` in `prepareM6SuccessorChart`.
- [`backend/src/knowledge/semantics/m5P3Adapter/index.js`](../../../../backend/src/knowledge/semantics/m5P3Adapter/index.js) — omits `calendar` when computing `revision` in `prepareM5P3Chart`.
- [`backend/test/helpers/m6Fixtures.mjs`](../../../../backend/test/helpers/m6Fixtures.mjs) — omits `calendar` when computing `committed().request.chartDigest` for M6/M6Successor/UnifiedEvidence test suites.
- [`backend/scripts/benchmarkM5P3.mjs`](../../../../backend/scripts/benchmarkM5P3.mjs), [`backend/scripts/benchmarkM6Evidence.mjs`](../../../../backend/scripts/benchmarkM6Evidence.mjs), and [`backend/scripts/benchUnifiedEvidence.mjs`](../../../../backend/scripts/benchUnifiedEvidence.mjs) — omit `calendar` in inline benchmark `chartDigest` helpers.

## 3. Reproduction & Verification

Run the deterministic patch scope and `git apply --check` verifier from repository root:

```bash
node docs/engineering/research-wave15/anti1-calendar-certainty-handoff/verify-anti1-calendar-patch.mjs
```

After Anti 1 applies [`anti1-calendar-certainty-propagation.patch`](./anti1-calendar-certainty-propagation.patch):

- `castLocalChart({ day: 7, month: 7, year: 1967, hour: 12, gender: 1 }).normalizedChart.calendar` equals `{ convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT', lunarYearUncertain: false }`.
- `castLocalChart({ day: 1, month: 2, year: 2117, hour: 12, gender: 1 }).normalizedChart.calendar` equals `{ convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT', lunarYearUncertain: true }`.
- `castLocalChart({ day: 15, month: 6, year: 1990, hour: 10, gender: 1 }).normalizedChart.calendar` equals `{ convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null, lunarYearUncertain: false }`.
- `chartDigest(castLocalChart(input).normalizedChart)` remains 100% unchanged across all `1960..2199` dates and across all `m6Evidence*`, `m6Successor*`, `unifiedEvidence*`, `finalUnifiedSecurity`, `productChartReadings`, `phiTinhLaiNhan`, `calculationAudit`, `b3CalendarRoutes`, `v3WaveRelease`, `luuHaCalculationIdentity`, and `releasedSynthesis*` suites.

## 4. Non-Activation & Governance Guarantees

- **Zero domain-hold activation:** `D-2`, `D-4`, `D-5`, and `D-7` remain `NOT_ADOPTED` (`zeroHoldActivationVerified: true`).
- **Zero silent calendar convention resolution:** `BOUNDARY_UNCERTAIN` dates are never coerced to `COMPUTED`, and leap-month / Tết / UTC+7 vs UTC+8 conventions are never silently overridden.
- **Zero publication or prose change:** `publication: 'WITHHELD'` and `interpretationAllowed: false` remain strictly enforced across all private structural and temporal evaluators.
