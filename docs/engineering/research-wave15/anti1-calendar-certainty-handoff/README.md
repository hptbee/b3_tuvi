# Wave 15 Anti 1 Handoff — `normalizedChart.calendar` Certainty Propagation

> **Governance & Scope Notice:** Anti 3 (`ws15-b-temporal`) owns `backend/private/integrationHub/**`, Wave 15 tests, and engineering research artifacts only, and **never** edits `backend/src/**` in its committed branch. Private-layer calendar certainty fail-closed gating is already enforced directly in [`temporalPilot.js`](../../../../backend/private/integrationHub/temporalPilot.js), [`wholeChartPipeline.js`](../../../../backend/private/integrationHub/wholeChartPipeline.js), and [`m6EvidenceBridge.js`](../../../../backend/private/integrationHub/m6EvidenceBridge.js). This self-contained handoff package provides a minimal, verified unified diff for Anti 1 to propagate `convertB3` calendar certainty metadata onto `castLocalChart(input).normalizedChart.calendar` while keeping every `chartDigest` and public HTTP response shape 100% unchanged.

## 1. Root Cause in Shared `backend/src/**`

1. In [`natalCast.js`](../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js), `castLocalChart(input)` runs `const conversion = convertB3({ day, month, year })` and returns `{ lunarInfo: l, calendar: conversion.calendar, tuviInfo, normalizedChart: normalizeChart({ tuviInfo, lunarInfo: l, input: ... }) }`.
2. In [`normalizeChart.js`](../../../../backend/src/engine/normalizeChart.js), `normalizeChart({ tuviInfo, lunarInfo, input })` did not accept an optional `calendar` block, so `castLocalChart(input).normalizedChart` omitted `calendar.certainty` (`'COMPUTED'` vs `'BOUNDARY_UNCERTAIN'`) and `lunarYearUncertain`.
3. Consequently, downstream consumers receiving only `cast.normalizedChart` could not inspect `chart.calendar.certainty` directly unless they re-ran `convertB3(chart.input)` themselves.

## 2. Affected `backend/src/**` Files in Patch

[`anti1-calendar-certainty-propagation.patch`](./anti1-calendar-certainty-propagation.patch) touches only 6 Anti 1-owned `backend/src/**` files:

- [`backend/src/engine/normalizeChart.js`](../../../../backend/src/engine/normalizeChart.js) — accepts optional `source.calendar` (`{ convention, certainty, reason, lunarYearUncertain? }`) and attaches `calendar` onto `normalizedChart` **only** when provided by the caller (leaving `POST /api/charts/generate` and `normalizedChartCastOf` public/sidecar shapes byte-for-byte unchanged).
- [`backend/src/knowledge/semantics/interpretationV3/natalCast.js`](../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js) — passes `{ ...conversion.calendar, lunarYearUncertain: isB3LunarYearUncertain({ day, month, year }) }` into `normalizeChart(...)` inside `castLocalChart(input)`.
- [`backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js`](../../../../backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js) — omits `calendar` when computing `chartDigest(chart)` so `chartDigest(castLocalChart(input).normalizedChart)` stays bit-for-bit identical to `chartDigest(normalizedChartCastOf(input).chart)` and all committed golden vectors.
- [`backend/src/knowledge/semantics/m6Evidence/index.js`](../../../../backend/src/knowledge/semantics/m6Evidence/index.js) — omits `calendar` when computing `revision` in `prepareM6Chart`.
- [`backend/src/knowledge/semantics/m6Successor/index.js`](../../../../backend/src/knowledge/semantics/m6Successor/index.js) — omits `calendar` when computing `revision` in `prepareM6SuccessorChart`.
- [`backend/src/knowledge/semantics/m5P3Adapter/index.js`](../../../../backend/src/knowledge/semantics/m5P3Adapter/index.js) — omits `calendar` when computing `revision` in `prepareM5P3Chart`.

## 3. Reproduction & Verification

Run the deterministic patch scope and `git apply --check` verifier from repository root:

```bash
node docs/engineering/research-wave15/anti1-calendar-certainty-handoff/verify-anti1-calendar-patch.mjs
```

After Anti 1 applies [`anti1-calendar-certainty-propagation.patch`](./anti1-calendar-certainty-propagation.patch):

- `castLocalChart({ day: 7, month: 7, year: 1967, hour: 12, gender: 1 }).normalizedChart.calendar` equals `{ convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT', lunarYearUncertain: false }`.
- `castLocalChart({ day: 1, month: 2, year: 2117, hour: 12, gender: 1 }).normalizedChart.calendar` equals `{ convention: 'b3-vietnamese-utc7/v1', certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT', lunarYearUncertain: true }`.
- `castLocalChart({ day: 15, month: 6, year: 1990, hour: 10, gender: 1 }).normalizedChart.calendar` equals `{ convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null, lunarYearUncertain: false }`.
- `chartDigest(castLocalChart(input).normalizedChart)` remains 100% unchanged across all `1960..2199` dates.

## 4. Non-Activation & Governance Guarantees

- **Zero domain-hold activation:** `D-2`, `D-4`, `D-5`, and `D-7` remain `NOT_ADOPTED` (`zeroHoldActivationVerified: true`).
- **Zero silent calendar convention resolution:** `BOUNDARY_UNCERTAIN` dates are never coerced to `COMPUTED`, and leap-month / Tết / UTC+7 vs UTC+8 conventions are never silently overridden.
- **Zero publication or prose change:** `publication: 'WITHHELD'` and `interpretationAllowed: false` remain strictly enforced across all private structural and temporal evaluators.
