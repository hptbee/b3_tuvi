# Wave 15 Workstream B — Temporal & Calendar Edge Cases Hardening

> **Governance & Scope Notice:** All private evaluators remain strictly `publication: 'WITHHELD'` and `interpretationAllowed: false`, with zero activation of `D-2`, `D-4`, `D-5`, or `D-7`, zero silent calendar convention resolution, and zero edits to `backend/src/**`, active authority pins, or release ledgers.

## 1. Remediated Wave 14 Temporal & Calendar Edge Cases

1. **Defect 1 — Future-date `2117-02-01` & month-level `1967-07-07` fail-closed temporal evaluation ([`temporalPilot.js`](../../../../backend/private/integrationHub/temporalPilot.js)):**
   - `validatePilotNatalInput` and `evaluateTemporalPilotOnChart` now explicitly check `isB3LunarYearUncertain(...)` and `convertB3(...).calendar.certainty === 'COMPUTED'` before building Stages 1–5 or any Three-Plate envelope, using structured integer `dateFields: { year, month, day }` rather than raw ISO date strings so `datedEventProblems(...)` is strictly empty (`0`) and `auditTemporalThreePlateOutput(res).ok === true`.
   - Natal year-boundary uncertain dates (`2117-02-01`, `2175-01-22`, `2179-02-06`, `2199-01-26`) return `{ ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', publication: 'WITHHELD', interpretationAllowed: false }`.
   - Month-level `BOUNDARY_UNCERTAIN` natal or viewing dates (`1967-07-07`) return `{ ok: false, status: 'UNRESOLVED', reasonCode: 'NOT_EVALUABLE_CALENDAR', publication: 'WITHHELD', interpretationAllowed: false }`.
   - Both `verifyM7TemporalAuthorityAndConventions` and exported alias `evaluateM7TemporalVerification` (re-exported in [`index.js`](../../../../backend/private/integrationHub/index.js)) propagate `status: 'UNRESOLVED'` and the exact calendar-uncertainty `reasonCode`, never `'OUTPUT_AUDIT_FAILED'`.

2. **Defect 2 — Future birth years & temporal query age/year bounds ([`wholeChartPipeline.js`](../../../../backend/private/integrationHub/wholeChartPipeline.js)):**
   - When `viewDate` and `queryYear` are omitted by the caller, `resolveSafeBirthAndViewDates` computes a deterministic `COMPUTED` mid-year `viewDate` relative to `chart.lunar.lunarYear` and `cucNumber` (`computedLunarNominalAge >= cucNumber` within B3's `1960..2199` range), so future `COMPUTED` birth years (`2040-06-15`, `2099-06-15`, `2190-06-15`) evaluate cleanly (`ok: true`, `trungChauThreePlate.ok === true`).
   - Explicit queries preceding birth (`queryYear < birthYear`, `viewDate` before birth, or `age < 1`) fail closed with `status: 'NOT_EVALUABLE'`, `reasonCode: 'TEMPORAL_QUERY_PRECEDES_BIRTH'`.
   - Explicit pre-Đại-Vận queries (`age < cucNumber` or `derivedLunarAge < cucNumber`, as well as `2199` ceiling births whose first Đại Vận decade starts past `2199`) fail closed with `status: 'NOT_EVALUABLE'`, `reasonCode: 'AGE_BEFORE_DAI_VAN_START'`.
   - `evaluateFourLayerNormalizedChart` never emits `ok: false` with `reasonCode: null` or `status: 'EVALUATED_WITHHELD'`.

3. **Defect 3 — Calendar certainty parity & verified Anti 1 handoff ([`wholeChartPipeline.js`](../../../../backend/private/integrationHub/wholeChartPipeline.js), [`m6EvidenceBridge.js`](../../../../backend/private/integrationHub/m6EvidenceBridge.js), [`e2eDemonstration.js`](../../../../backend/private/integrationHub/e2eDemonstration.js)):**
   - `wholeChartPipeline.js` (`checkNatalCalendarCertainty`) and `m6EvidenceBridge.js` (`assembleBridgeFromResolvedComponents`, including when a caller supplies a prebuilt `releasedSynthesis`) enforce canonical `convertB3` + `isB3LunarYearUncertain` + `chart.calendar?.certainty` fail-closed gating.
   - `m6EvidenceBridge.js` aligns explicit `{ v3Runtime: null }` across `buildM6EvidenceBridgeSync`, `buildM6EvidenceBridge`, and `assembleBridgeFromResolvedComponents`.
   - Self-contained Anti 1 handoff package in [`../anti1-calendar-certainty-handoff/README.md`](../anti1-calendar-certainty-handoff/README.md) provides [`anti1-calendar-certainty-propagation.patch`](../anti1-calendar-certainty-handoff/anti1-calendar-certainty-propagation.patch) and [`verify-anti1-calendar-patch.mjs`](../anti1-calendar-certainty-handoff/verify-anti1-calendar-patch.mjs).

## 2. Deterministic Verification

```bash
node docs/engineering/research-wave15/temporal-calendar-hardening/build-and-verify.mjs --check
node --test backend/test/anti3Wave15TemporalCalendar.test.mjs
```

Committed artifact: [`temporal-calendar-hardening.v1.json`](./temporal-calendar-hardening.v1.json).
