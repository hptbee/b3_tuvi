// Anti 3 Wave 15 — Workstream B (P0) Temporal & Calendar Edge Cases Hardening Test Suite.
// Verifies clean fail-closed behavior and backward compatibility across all 3 remaining Wave 14
// temporal & calendar defects, boundary dates, zero dated-event leaks, M6 { v3Runtime: null } parity,
// and the self-contained Anti 1 normalizedChart.calendar handoff patch.
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    convertB3,
    isB3LunarYearUncertain,
    b3LunarYearUncertainDates,
} from '../src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { castLocalChart, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareV3Chart, inspectV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { auditTemporalThreePlateOutput } from '../private/phiTinh/temporalAndThreePlate.js';

import {
    evaluateTemporalPilotOnChart,
    verifyM7TemporalAuthorityAndConventions,
    evaluateM7TemporalVerification,
} from '../private/integrationHub/temporalPilot.js';
import {
    runFourLayerChartPipeline,
    evaluateFourLayerNormalizedChart,
    evaluateWholeChartPipeline,
    verifyWholeChartPipelineCompleteness,
} from '../private/integrationHub/wholeChartPipeline.js';
import {
    buildM6EvidenceBridgeSync,
    buildM6EvidenceBridge,
} from '../private/integrationHub/m6EvidenceBridge.js';
import * as integrationHub from '../private/integrationHub/index.js';
import {
    verifyAnti1CalendarPatch,
    parseCalendarPatchTargetsAndAddedLines,
} from '../../docs/engineering/research-wave15/anti1-calendar-certainty-handoff/verify-anti1-calendar-patch.mjs';

function assertZeroDatedLeaksAndWithheld(obj, label) {
    assert.equal(obj.publication, 'WITHHELD', `${label}: publication must be WITHHELD`);
    assert.equal(obj.interpretationAllowed, false, `${label}: interpretationAllowed must be false`);
    const problems = datedEventProblems(obj);
    assert.deepEqual(problems, [], `${label}: datedEventProblems must be empty, got ${problems.join(', ')}`);
}

test('1 (Defect 1): future lunar-year uncertain dates (2117-02-01 & all b3LunarYearUncertainDates) and month-level uncertain dates (1967-07-07) fail closed in temporalPilot & M7 verification with zero datedEventProblems', () => {
    const yearUncertainIsos = b3LunarYearUncertainDates();
    assert.ok(yearUncertainIsos.includes('2117-02-01'));
    assert.equal(yearUncertainIsos.length, 4);

    // 1a. Exact Wave 14 reproduction on 2117-02-01 + all 4 lunar-year uncertain dates (canonical B3 gender 1/-1)
    for (const iso of yearUncertainIsos) {
        const [year, month, day] = iso.split('-').map(Number);
        assert.equal(isB3LunarYearUncertain({ day, month, year }), true, `${iso} must be lunar-year uncertain`);

        const viewYear = Math.min(2199, year + 33);
        const viewDate = { day: 15, month: 6, year: viewYear };
        const pilotRes = evaluateTemporalPilotOnChart(
            { day, month, year, hour: 12, gender: 1 },
            { viewDate },
        );

        assert.equal(pilotRes.ok, false, `${iso}: ok must be false`);
        assert.equal(pilotRes.status, 'UNRESOLVED', `${iso}: status must be UNRESOLVED`);
        assert.equal(pilotRes.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN', `${iso}: reasonCode`);
        assert.notEqual(pilotRes.reasonCode, 'OUTPUT_AUDIT_FAILED', `${iso}: must never hit OUTPUT_AUDIT_FAILED`);
        assert.equal(pilotRes.natalAnchor, null);
        assert.equal(pilotRes.profileTransformations, null);
        assert.equal(pilotRes.calendarUncertainty?.scope, 'NATAL_BIRTH_DATE');
        assert.equal(pilotRes.calendarUncertainty?.certainty, 'BOUNDARY_UNCERTAIN');
        assert.equal(pilotRes.calendarUncertainty?.lunarYearUncertain, true);
        assert.equal(pilotRes.calendarUncertainty?.conventionResolvedSilently, false);
        assert.deepEqual(pilotRes.calendarUncertainty?.dateFields, { year, month, day });
        assertZeroDatedLeaksAndWithheld(pilotRes, `pilot:${iso}`);
        assert.equal(auditTemporalThreePlateOutput(pilotRes).ok, true, `${iso}: auditTemporalThreePlateOutput`);

        // Verify both M7 verification entrypoints (explicit viewDate and default omitted queryContext)
        for (const fn of [
            verifyM7TemporalAuthorityAndConventions,
            evaluateM7TemporalVerification,
            integrationHub.evaluateM7TemporalVerification,
        ]) {
            const m7Explicit = fn({ day, month, year, hour: 12, gender: 1 }, { viewDate });
            assert.equal(m7Explicit.ok, false);
            assert.equal(m7Explicit.status, 'UNRESOLVED');
            assert.equal(m7Explicit.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
            assertZeroDatedLeaksAndWithheld(m7Explicit, `m7Explicit:${iso}`);
            assert.equal(auditTemporalThreePlateOutput(m7Explicit).ok, true);

            const m7Default = fn({ day, month, year, hour: 12, gender: -1 });
            assert.equal(m7Default.ok, false);
            assert.equal(m7Default.status, 'UNRESOLVED');
            assert.equal(m7Default.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
            assertZeroDatedLeaksAndWithheld(m7Default, `m7Default:${iso}`);
            assert.equal(auditTemporalThreePlateOutput(m7Default).ok, true);
        }
    }

    // 1b. Non-integer gender string 'male' on 2117-02-01 is rejected fail-closed as INVALID_CHART_INPUT with zero ISO leaks
    const stringGenderRes = evaluateTemporalPilotOnChart(
        { day: 1, month: 2, year: 2117, hour: 12, gender: 'male' },
        { viewDate: { day: 15, month: 6, year: 2150 } },
    );
    assert.equal(stringGenderRes.ok, false);
    assert.equal(stringGenderRes.status, 'BLOCKED');
    assert.equal(stringGenderRes.reasonCode, 'INVALID_CHART_INPUT');
    assertZeroDatedLeaksAndWithheld(stringGenderRes, 'pilot:stringGender');
    assert.equal(auditTemporalThreePlateOutput(stringGenderRes).ok, true);

    // 1b-ii (F1 regression): throwing own getter or hostile Proxy on birthInput.year never crashes resolveDefaultM7ViewDate
    let getterInvoked = false;
    const throwingYearBirth = { day: 15, month: 6, hour: 12, gender: 1 };
    Object.defineProperty(throwingYearBirth, 'year', {
        enumerable: true,
        get() {
            getterInvoked = true;
            throw new Error('HOSTILE_YEAR_GETTER_EXECUTED');
        },
    });
    const m7GetterDefault = verifyM7TemporalAuthorityAndConventions(throwingYearBirth);
    const m7GetterUndefined = evaluateM7TemporalVerification(throwingYearBirth, undefined);
    assert.equal(getterInvoked, false, 'Hostile year getter must never be invoked');
    for (const r of [m7GetterDefault, m7GetterUndefined]) {
        assert.equal(r.ok, false);
        assert.equal(r.status, 'BLOCKED');
        assert.equal(r.reasonCode, 'INVALID_CHART_INPUT');
        assertZeroDatedLeaksAndWithheld(r, 'm7:throwingYearGetter');
        assert.equal(auditTemporalThreePlateOutput(r).ok, true);
    }

    const proxyBirth = new Proxy(
        { day: 15, month: 6, year: 2040, hour: 12, gender: 1 },
        {
            get() {
                throw new Error('HOSTILE_PROXY_GET_EXECUTED');
            },
        },
    );
    const m7ProxyRes = evaluateM7TemporalVerification(proxyBirth);
    assert.equal(m7ProxyRes.ok, false);
    assert.equal(m7ProxyRes.status, 'BLOCKED');
    assert.equal(m7ProxyRes.reasonCode, 'INVALID_CHART_INPUT');

    // 1c. Month-level BOUNDARY_UNCERTAIN natal date (1967-07-07) fails closed with NOT_EVALUABLE_CALENDAR
    const monthUncBirth = { day: 7, month: 7, year: 1967, hour: 12, gender: 1 };
    assert.equal(convertB3(monthUncBirth).calendar.certainty, 'BOUNDARY_UNCERTAIN');
    assert.equal(isB3LunarYearUncertain(monthUncBirth), false);

    const monthUncPilot = evaluateTemporalPilotOnChart(
        monthUncBirth,
        { viewDate: { day: 15, month: 6, year: 2026 } },
    );
    assert.equal(monthUncPilot.ok, false);
    assert.equal(monthUncPilot.status, 'UNRESOLVED');
    assert.equal(monthUncPilot.reasonCode, 'NOT_EVALUABLE_CALENDAR');
    assert.equal(monthUncPilot.calendarUncertainty?.lunarYearUncertain, false);
    assert.equal(monthUncPilot.calendarUncertainty?.conventionResolvedSilently, false);
    assertZeroDatedLeaksAndWithheld(monthUncPilot, 'pilot:1967-07-07');
    assert.equal(auditTemporalThreePlateOutput(monthUncPilot).ok, true);

    const monthUncM7 = evaluateM7TemporalVerification(monthUncBirth);
    assert.equal(monthUncM7.ok, false);
    assert.equal(monthUncM7.status, 'UNRESOLVED');
    assert.equal(monthUncM7.reasonCode, 'NOT_EVALUABLE_CALENDAR');
    assertZeroDatedLeaksAndWithheld(monthUncM7, 'm7:1967-07-07');

    // 1d. Month-level BOUNDARY_UNCERTAIN viewing date (1967-07-07) on COMPUTED 1960-06-15 natal chart fails closed
    const monthUncView = evaluateTemporalPilotOnChart(
        { day: 15, month: 6, year: 1960, hour: 10, gender: 1 },
        { viewDate: { day: 7, month: 7, year: 1967 } },
    );
    assert.equal(monthUncView.ok, false);
    assert.equal(monthUncView.status, 'UNRESOLVED');
    assert.equal(monthUncView.reasonCode, 'NOT_EVALUABLE_CALENDAR');
    assert.equal(monthUncView.calendarUncertainty?.scope, 'VIEW_DATE');
    assertZeroDatedLeaksAndWithheld(monthUncView, 'pilot:view-1967-07-07');
    assert.equal(auditTemporalThreePlateOutput(monthUncView).ok, true);

    // 1e. Year-level BOUNDARY_UNCERTAIN viewing date (2117-02-01) on COMPUTED 1990-06-15 natal chart preserves Wave 5 UNRESOLVED stage contract
    const yearUncView = evaluateTemporalPilotOnChart(
        { day: 15, month: 6, year: 1990, hour: 10, gender: 1 },
        { viewDate: { day: 1, month: 2, year: 2117 } },
    );
    assert.equal(yearUncView.status, 'UNRESOLVED');
    assert.equal(yearUncView.reasonCode, 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');
    assert.equal(yearUncView.luuNienPointer.luuThaiTueLayerResolution, 'NOT_EVALUABLE');
    assert.equal(yearUncView.profileTransformations.inertThreePlateOverlay, null);
    assertZeroDatedLeaksAndWithheld(yearUncView, 'pilot:view-2117-02-01');
    assert.equal(auditTemporalThreePlateOutput(yearUncView).ok, true);
});

test('2 (Defect 2): future birth years (2040-06-15, 2099-06-15) succeed with default options while queryYear < birthYear and pre-Dai-Van ages fail closed with explicit non-null reasonCode', () => {
    for (const [label, birth] of [
        ['2040-06-15', { day: 15, month: 6, year: 2040, hour: 12, gender: 1 }],
        ['2099-06-15', { day: 15, month: 6, year: 2099, hour: 12, gender: -1 }],
        ['2190-06-15', { day: 15, month: 6, year: 2190, hour: 6, gender: 1 }],
    ]) {
        // Default call (no queryYear / viewDate / age): valid relative to natal lunarYear and cucNumber
        const pipeDefault = runFourLayerChartPipeline(birth);
        assert.equal(pipeDefault.ok, true, `${label} default ok`);
        assert.equal(pipeDefault.status, 'EVALUATED_WITHHELD', `${label} status`);
        assert.equal(pipeDefault.reasonCode, null, `${label} reasonCode`);
        assert.equal(pipeDefault.layers.layer3.temporalPointers.daiVanAndTrangSinh.ok, true);
        assert.equal(pipeDefault.layers.layer3.temporalPointers.tieuVanAndLuuTinh.ok, true);
        assert.equal(pipeDefault.layers.layer3.temporalPointers.trungChauThreePlate.ok, true);
        assertZeroDatedLeaksAndWithheld(pipeDefault, `wholeChartDefault:${label}`);

        const wholeDefault = evaluateWholeChartPipeline(birth);
        assert.equal(wholeDefault.ok, true, `${label} evaluateWholeChartPipeline ok`);
        assert.equal(wholeDefault.provenance.resultDigest, pipeDefault.provenance.resultDigest);

        const completeness = verifyWholeChartPipelineCompleteness(birth);
        assert.equal(completeness.ok, true, `${label} completeness ok`);
        assert.equal(completeness.complete, true);

        const m7Default = evaluateM7TemporalVerification(birth);
        assert.equal(m7Default.ok, true, `${label} M7 default ok`);
        assertZeroDatedLeaksAndWithheld(m7Default, `m7Default:${label}`);
    }

    // Explicit queryYear = 2026 < birthYear (2040): fails closed with TEMPORAL_QUERY_PRECEDES_BIRTH (never ok:false + reasonCode:null)
    const futureBirth2040 = { day: 15, month: 6, year: 2040, hour: 12, gender: 1 };
    for (const badOpts of [
        { queryYear: 2026 },
        { queryYear: 2039 },
        { viewDate: { day: 15, month: 6, year: 2026 } },
        { viewDate: { day: 14, month: 6, year: 2040 } },
        { age: 0 },
        { nominalAge: -5 },
    ]) {
        const res = runFourLayerChartPipeline(futureBirth2040, badOpts);
        assert.equal(res.ok, false, `Expected fail-closed for ${JSON.stringify(badOpts)}`);
        assert.equal(res.status, 'NOT_EVALUABLE');
        assert.equal(res.reasonCode, 'TEMPORAL_QUERY_PRECEDES_BIRTH');
        assert.ok(res.reasonCodes.includes('TEMPORAL_QUERY_PRECEDES_BIRTH'));
        assertZeroDatedLeaksAndWithheld(res, `precedesBirth:${JSON.stringify(badOpts)}`);
    }

    // Explicit pre-Đại-Vận age / queryYear (2040-06-15 hour 12 male has cucNumber = 6 -> ages 1..5 precede Đại Vận start)
    const cast2040 = castLocalChart(futureBirth2040).normalizedChart;
    assert.ok(cast2040.cuc.number >= 2);
    for (const preDvOpts of [
        { age: 1 },
        { nominalAge: cast2040.cuc.number - 1 },
        { queryYear: 2041 },
        { viewDate: { day: 15, month: 6, year: 2041 } },
    ]) {
        const res = evaluateWholeChartPipeline(futureBirth2040, preDvOpts);
        assert.equal(res.ok, false, `Expected pre-Dai-Van fail-closed for ${JSON.stringify(preDvOpts)}`);
        assert.equal(res.status, 'NOT_EVALUABLE');
        assert.equal(res.reasonCode, 'AGE_BEFORE_DAI_VAN_START');
        assert.ok(res.reasonCodes.includes('AGE_BEFORE_DAI_VAN_START'));
        assertZeroDatedLeaksAndWithheld(res, `preDaiVan:${JSON.stringify(preDvOpts)}`);
    }

    // B3 upper-ceiling birth year 2199-06-15 where natalLunarYear + cucNumber - 1 > 2199 fails closed cleanly with non-null reasonCode
    const ceiling2199 = runFourLayerChartPipeline({ day: 15, month: 6, year: 2199, hour: 12, gender: 1 });
    assert.equal(ceiling2199.ok, false);
    assert.equal(ceiling2199.status, 'NOT_EVALUABLE');
    assert.equal(ceiling2199.reasonCode, 'AGE_BEFORE_DAI_VAN_START');
    assertZeroDatedLeaksAndWithheld(ceiling2199, 'ceiling:2199-06-15');

    // Explicit valid future queryYear >= natalLunarYear + cucNumber - 1 succeeds cleanly
    const explicitValid2040 = runFourLayerChartPipeline(futureBirth2040, { queryYear: 2055, age: 16 });
    assert.equal(explicitValid2040.ok, true);
    assert.equal(explicitValid2040.status, 'EVALUATED_WITHHELD');
    assert.equal(explicitValid2040.reasonCode, null);
    assert.equal(explicitValid2040.layers.layer3.temporalPointers.trungChauThreePlate.ok, true);

    // F3 regression: when BOTH viewDate and queryYear are provided, mismatching or non-integer queryYear fails closed
    for (const mismatchOpts of [
        { viewDate: { day: 15, month: 6, year: 2050 }, queryYear: 2051 },
        { viewDate: { day: 15, month: 6, year: 2050 }, queryYear: '2050' },
        { viewDate: { day: 15, month: 6, year: 2050 }, queryYear: null },
    ]) {
        const misRes = runFourLayerChartPipeline(futureBirth2040, mismatchOpts);
        assert.equal(misRes.ok, false);
        assert.equal(misRes.status, 'NOT_EVALUABLE');
        assert.equal(misRes.reasonCode, 'QUERY_YEAR_VIEW_DATE_MISMATCH');
        assertZeroDatedLeaksAndWithheld(misRes, `mismatch:${JSON.stringify(mismatchOpts)}`);
    }
    const matchingBoth = runFourLayerChartPipeline(futureBirth2040, {
        viewDate: { day: 15, month: 6, year: 2050 },
        queryYear: 2050,
    });
    assert.equal(matchingBoth.ok, true);
    assert.equal(matchingBoth.status, 'EVALUATED_WITHHELD');
});

test('3 (Defect 3): calendar certainty parity across wholeChartPipeline, temporalPilot, and m6EvidenceBridge (including prebuilt synthesis bypass & { v3Runtime: null } parity)', async () => {
    const monthUnc = { day: 7, month: 7, year: 1967, hour: 12, gender: 1 };
    const yearUnc = { day: 1, month: 2, year: 2117, hour: 12, gender: 1 };
    const computedBirth = { day: 15, month: 6, year: 1990, hour: 10, gender: 1 };

    // 3a. wholeChartPipeline (raw birth + already-cast normalizedChart) fails closed on 1967-07-07 and 2117-02-01
    for (const [label, birth, expectedReason] of [
        ['1967-07-07', monthUnc, 'NOT_EVALUABLE_CALENDAR'],
        ['2117-02-01', yearUnc, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'],
    ]) {
        const cast = castLocalChart(birth);
        // When Anti 1 handoff patch is applied, cast.normalizedChart.calendar is also populated with BOUNDARY_UNCERTAIN
        if (cast.normalizedChart.calendar) {
            assert.equal(cast.normalizedChart.calendar.certainty, 'BOUNDARY_UNCERTAIN');
            assert.equal(
                cast.normalizedChart.calendar.lunarYearUncertain,
                expectedReason === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
            );
        }

        const rRaw = runFourLayerChartPipeline(birth);
        const rNorm = evaluateFourLayerNormalizedChart(cast.normalizedChart);
        const rWhole = evaluateWholeChartPipeline(cast);
        const rComp = verifyWholeChartPipelineCompleteness(birth);

        for (const rep of [rRaw, rNorm, rWhole, rComp]) {
            assert.equal(rep.ok, false, `${label} pipeline must fail closed`);
            assert.equal(rep.status, 'UNRESOLVED', `${label} status must be UNRESOLVED`);
            assert.equal(rep.reasonCode, expectedReason, `${label} reasonCode`);
            assert.ok(rep.reasonCodes.includes('NOT_EVALUABLE_CALENDAR'));
            assertZeroDatedLeaksAndWithheld(rep, `pipeline:${label}`);
        }

        // m6EvidenceBridge sync + async + prebuilt-synthesis bypass attempt all refuse fail-closed
        const validSynBridge = buildM6EvidenceBridgeSync(computedBirth);
        assert.equal(validSynBridge.ok, true);
        const fakePrebuiltSyn = {
            schema: validSynBridge.releasedEditorialEnvelope.schema,
            ok: true,
            palaces: [],
            wholeChart: {},
            sections: {},
            evidenceUnits: [],
            temporalBoundary: {},
            fourLayerIsolation: {},
        };

        const m6Sync = buildM6EvidenceBridgeSync(birth);
        const m6Async = await buildM6EvidenceBridge(birth);
        const m6BypassAttempt = buildM6EvidenceBridgeSync(birth, { releasedSynthesis: fakePrebuiltSyn });

        for (const m6Rep of [m6Sync, m6Async, m6BypassAttempt]) {
            assert.equal(m6Rep.ok, false, `${label} m6EvidenceBridge must fail closed`);
            assert.equal(m6Rep.code, 'NOT_EVALUABLE_CALENDAR');
            assert.equal(m6Rep.reasonCode, expectedReason);
            assert.ok(m6Rep.reasonCodes.includes('NOT_EVALUABLE_CALENDAR'));
            assertZeroDatedLeaksAndWithheld(m6Rep, `m6:${label}`);
        }
    }

    // 3b. Synthetic inputless chart with normalizedChart.calendar.certainty === 'BOUNDARY_UNCERTAIN' also fails closed
    const cleanChart = structuredClone(castLocalChart(computedBirth).normalizedChart);
    cleanChart.input = { name: '', day: null, month: null, year: null, hour: null, gender: null };
    cleanChart.calendar = {
        convention: 'b3-vietnamese-utc7/v1',
        certainty: 'BOUNDARY_UNCERTAIN',
        reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT',
        lunarYearUncertain: false,
    };
    const synUncRes = evaluateFourLayerNormalizedChart(cleanChart);
    assert.equal(synUncRes.ok, false);
    assert.equal(synUncRes.status, 'UNRESOLVED');
    assert.equal(synUncRes.reasonCode, 'NOT_EVALUABLE_CALENDAR');

    // 3b-ii (F4 regression): non-plain or malformed chart.calendar values fail closed (never coerced to null)
    for (const badCalendar of ['BOUNDARY_UNCERTAIN', ['BOUNDARY_UNCERTAIN'], 123, true, { certainty: 42 }, { lunarYearUncertain: 'yes' }]) {
        const badWithInput = structuredClone(castLocalChart(computedBirth).normalizedChart);
        badWithInput.calendar = badCalendar;
        const rWithInput = evaluateFourLayerNormalizedChart(badWithInput);
        assert.equal(rWithInput.ok, false);
        assert.equal(rWithInput.status, 'NOT_EVALUABLE');
        assert.equal(rWithInput.reasonCode, 'NOT_EVALUABLE_CALENDAR');

        const badInputless = structuredClone(castLocalChart(computedBirth).normalizedChart);
        badInputless.input = { name: '', day: null, month: null, year: null, hour: null, gender: null };
        badInputless.calendar = badCalendar;
        const rInputless = evaluateFourLayerNormalizedChart(badInputless);
        assert.equal(rInputless.ok, false);
        assert.equal(rInputless.status, 'NOT_EVALUABLE');
        assert.equal(rInputless.reasonCode, 'NOT_EVALUABLE_CALENDAR');
    }

    // 3c. Minor Wave 14 P2 parity: explicit { v3Runtime: null } matches default v3Runtime across sync & async m6EvidenceBridge
    const bDefaultSync = buildM6EvidenceBridgeSync(computedBirth);
    const bNullSync = buildM6EvidenceBridgeSync(computedBirth, { v3Runtime: null });
    const bDefaultAsync = await buildM6EvidenceBridge(computedBirth);
    const bNullAsync = await buildM6EvidenceBridge(computedBirth, { v3Runtime: null });

    assert.equal(bNullSync.ok, true);
    assert.equal(bNullAsync.ok, true);
    assert.equal(bNullSync.liveV3AuthoritySync.syncStatus, 'SYNCED_WITH_VERIFIED_LIVE_V3_RUNTIME');
    assert.equal(bNullAsync.liveV3AuthoritySync.syncStatus, 'SYNCED_WITH_VERIFIED_LIVE_V3_RUNTIME');
    assert.equal(bNullSync.bridgeDigest, bDefaultSync.bridgeDigest);
    assert.equal(bNullAsync.bridgeDigest, bDefaultAsync.bridgeDigest);
    assert.equal(bNullSync.bridgeDigest, bNullAsync.bridgeDigest);
});

test('4: boundary dates — leap-month days 1-14 vs 15-30 (1990-06-25/07-06/07-07/07-10), late-Ti 23:30, pre-Tet vs Tet 2026-02-16/17, UTC+7 vs UTC+8 1984, and missing birth time HOUR_UNKNOWN', () => {
    const view2026 = { day: 15, month: 6, year: 2026 };

    // 4a. Leap-month 5 of Canh Ngọ 1990: days 1..14 (1990-06-25 day 3, 1990-07-06 day 14) vs days 15..30 (1990-07-07 day 15, 1990-07-10 day 18)
    for (const [iso, expectedLunarDay, inDays1To14, expectedAnSaoMonth] of [
        ['1990-06-25', 3, true, 5],
        ['1990-07-06', 14, true, 5],
        ['1990-07-07', 15, false, 6],
        ['1990-07-10', 18, false, 6],
    ]) {
        const [year, month, day] = iso.split('-').map(Number);
        const birth = { day, month, year, hour: 12, gender: -1 };
        const cast = castLocalChart(birth);
        assert.equal(cast.lunarInfo.isLeapMonth, true, `${iso} isLeapMonth`);
        assert.equal(cast.lunarInfo.lunarMonth, 5, `${iso} lunarMonth`);
        assert.equal(cast.lunarInfo.lunarDay, expectedLunarDay, `${iso} lunarDay`);
        assert.equal(cast.normalizedChart.anSaoMonth, expectedAnSaoMonth, `${iso} anSaoMonth day-15 split`);

        const pilot = evaluateTemporalPilotOnChart(birth, { viewDate: view2026 });
        assert.equal(pilot.ok, true, `${iso} pilot ok`);
        const dv1 = pilot.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult;
        const leapSens = pilot.natalAnchor.calendarBoundaryCertainty.leapMonthDay15Sensitivity;
        assert.equal(leapSens.natalInDays1To14LeapWindow, inDays1To14);
        assert.equal(leapSens.natalInDay15PlusLeapWindow, !inDays1To14);
        if (inDays1To14) {
            assert.equal(dv1.status, 'BLOCKED');
            assert.equal(dv1.canonicalCalculationStatus, 'UNSUPPORTED_CONVENTION');
            assert.equal(dv1.selectedBranchId, null);
        } else {
            assert.equal(dv1.status, 'SUPPORTED_WITH_CONVENTION');
            assert.equal(dv1.canonicalCalculationStatus, 'COMPUTED');
            assert.ok(dv1.selectedBranchId >= 1 && dv1.selectedBranchId <= 12);
        }
        assertZeroDatedLeaksAndWithheld(pilot, `leap:${iso}`);
    }

    // 4b. Late-Tí (23:00-23:59): integer hour 23 maps to Tí branch (1) on SAME civil date; non-integer '23:30' / 23.5 fails closed
    assert.equal(hourBranchIndex(23), 1);
    assert.equal(hourBranchIndex(0), 1);
    const earlyTi = castLocalChart({ day: 15, month: 6, year: 1990, hour: 0, gender: 1 });
    const lateTi = castLocalChart({ day: 15, month: 6, year: 1990, hour: 23, gender: 1 });
    assert.deepEqual(lateTi.lunarInfo, earlyTi.lunarInfo, 'B3 keepSolarDate: hour 23 stays on same civil/lunar day');
    assert.equal(lateTi.normalizedChart.menhPalaceId, earlyTi.normalizedChart.menhPalaceId);
    const lateTiPilot = evaluateTemporalPilotOnChart(
        { day: 15, month: 6, year: 1990, hour: 23, gender: 1 },
        { viewDate: view2026 },
    );
    assert.equal(lateTiPilot.ok, true);
    assertZeroDatedLeaksAndWithheld(lateTiPilot, 'lateTi:hour23');

    for (const nonIntHour of ['23:30', 23.5, 24, -1]) {
        const badBirth = { day: 15, month: 6, year: 1990, hour: nonIntHour, gender: 1 };
        assert.equal(evaluateTemporalPilotOnChart(badBirth, { viewDate: view2026 }).ok, false);
        assert.equal(runFourLayerChartPipeline(badBirth).ok, false);
        assert.equal(buildM6EvidenceBridgeSync(badBirth).ok, false);
    }

    // 4c. Pre-Tết (2026-02-16 Ất Tỵ 12/29) vs Tết (2026-02-17 Bính Ngọ 1/1)
    const preTetConv = convertB3({ day: 16, month: 2, year: 2026 });
    const tetConv = convertB3({ day: 17, month: 2, year: 2026 });
    assert.equal(preTetConv.calendar.certainty, 'COMPUTED');
    assert.equal(tetConv.calendar.certainty, 'COMPUTED');
    assert.equal(preTetConv.lunar.lunarYear, 2025);
    assert.equal(preTetConv.lunar.canName, 'Ất');
    assert.ok(['Tị', 'Tỵ'].includes(preTetConv.lunar.chiName));
    assert.equal(tetConv.lunar.lunarYear, 2026);
    assert.equal(tetConv.lunar.canName, 'Bính');
    assert.equal(tetConv.lunar.chiName, 'Ngọ');

    const base1990 = { day: 15, month: 6, year: 1990, hour: 10, gender: 1 };
    const pilotPreTetView = evaluateTemporalPilotOnChart(base1990, { viewDate: { day: 16, month: 2, year: 2026 } });
    const pilotTetView = evaluateTemporalPilotOnChart(base1990, { viewDate: { day: 17, month: 2, year: 2026 } });
    assert.equal(pilotPreTetView.ok, true);
    assert.equal(pilotTetView.ok, true);
    assert.equal(pilotPreTetView.luuNienPointer.viewingLunarYear, 2025);
    assert.equal(pilotTetView.luuNienPointer.viewingLunarYear, 2026);
    assert.notEqual(pilotPreTetView.luuNienPointer.ln1BranchId, pilotTetView.luuNienPointer.ln1BranchId);
    assert.equal(
        pilotTetView.unresolvedBoundaries.boundaries.CALENDAR_BOUNDARY_SENSITIVITY.unchosenAlternative,
        'LAP_XUAN',
    );
    assertZeroDatedLeaksAndWithheld(pilotPreTetView, 'preTet:2026-02-16');
    assertZeroDatedLeaksAndWithheld(pilotTetView, 'tet:2026-02-17');

    // Natal charts on 2026-02-16 and 2026-02-17 also succeed through wholeChartPipeline default viewDate
    assert.equal(runFourLayerChartPipeline({ day: 16, month: 2, year: 2026, hour: 8, gender: 1 }).ok, true);
    assert.equal(runFourLayerChartPipeline({ day: 17, month: 2, year: 2026, hour: 8, gender: 1 }).ok, true);

    // 4d. UTC+7 vs UTC+8 1984 sensitive year (1984-06-15 & 1984-12-10)
    for (const birth1984 of [
        { day: 15, month: 6, year: 1984, hour: 6, gender: 1 },
        { day: 10, month: 12, year: 1984, hour: 6, gender: -1 },
    ]) {
        const p1984 = evaluateTemporalPilotOnChart(birth1984, { viewDate: view2026 });
        assert.equal(p1984.ok, true);
        const utcSens = p1984.natalAnchor.calendarBoundaryCertainty.utc7VsUtc8Sensitivity;
        assert.equal(utcSens.natalYearIs1984SensitiveYear, true);
        assert.equal(utcSens.civilDaysDiverged1984, 69);
        assert.equal(utcSens.divergentWindows1984.length, 2);
        assertZeroDatedLeaksAndWithheld(p1984, `utc1984:${birth1984.month}-${birth1984.day}`);
    }

    // 4e. Missing birth time (HOUR_UNKNOWN / null / undefined) fails closed without silent hour substitution
    for (const missingHourBirth of [
        { day: 15, month: 6, year: 1990, gender: 1 },
        { day: 15, month: 6, year: 1990, hour: undefined, gender: 1 },
        { day: 15, month: 6, year: 1990, hour: null, gender: 1 },
        { day: 15, month: 6, year: 1990, hour: 'HOUR_UNKNOWN', gender: 1 },
    ]) {
        const pMiss = evaluateTemporalPilotOnChart(missingHourBirth, { viewDate: view2026 });
        assert.equal(pMiss.ok, false);
        assert.equal(pMiss.reasonCode, 'INVALID_CHART_INPUT');

        const wMiss = runFourLayerChartPipeline(missingHourBirth);
        assert.equal(wMiss.ok, false);
        assert.equal(wMiss.reasonCode, 'INVALID_BIRTH_INPUT');

        const mMiss = buildM6EvidenceBridgeSync(missingHourBirth);
        assert.equal(mMiss.ok, false);
        assert.equal(mMiss.reasonCode, 'INVALID_CHART_INPUT');
    }

    // V3 chart context explicitly flags requiredInputMissing when chart.input.hour is null
    const hourlessChart = structuredClone(castLocalChart(base1990).normalizedChart);
    hourlessChart.input.hour = null;
    const prepHourless = prepareV3Chart(hourlessChart, { ...LOCAL_PROFILE, hourBranch: 1 });
    assert.equal(prepHourless.valid, true);
    assert.equal(inspectV3Chart(prepHourless.handle).requiredInputMissing, true);
    assert.equal(typeof chartDigest(castLocalChart(base1990).normalizedChart), 'string');
});

test('5: verify-anti1-calendar-patch.mjs validates Anti 1 calendar certainty handoff patch cleanly and rejects out-of-scope or silent-COMPUTED diffs', () => {
    const res = verifyAnti1CalendarPatch();
    assert.equal(res.ok, true, `Expected clean Anti 1 calendar patch verification, got errors: ${res.errors.join(', ')}`);
    assert.equal(res.gitApplyClean, true);
    assert.equal(res.zeroHoldActivationVerified, true);
    assert.equal(res.lfOnlyVerified, true);
    assert.equal(res.targets.length, 9);
    assert.equal(res.targets.includes('backend/src/engine/normalizeChart.js'), false, 'normalizeChart.js stays untouched to preserve P5 runtime input pin');
    assert.ok(res.targets.includes('backend/src/knowledge/semantics/interpretationV3/natalCast.js'));
    assert.ok(res.targets.includes('backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js'));
    assert.ok(res.targets.includes('backend/test/helpers/m6Fixtures.mjs'));
    assert.ok(res.targets.includes('backend/scripts/benchmarkM5P3.mjs'));
    assert.ok(res.targets.includes('backend/scripts/benchmarkM6Evidence.mjs'));
    assert.ok(res.targets.includes('backend/scripts/benchUnifiedEvidence.mjs'));
    assert.equal(res.targets.some((t) => t.startsWith('backend/private/')), false);
    assert.equal(res.targets.some((t) => t.startsWith('docs/planning/adoption/')), false);

    const syntheticBadPatch = [
        'diff --git a/backend/private/integrationHub/temporalPilot.js b/backend/private/integrationHub/temporalPilot.js',
        '--- a/backend/private/integrationHub/temporalPilot.js',
        '+++ b/backend/private/integrationHub/temporalPilot.js',
        '@@ -1 +1 @@',
        '+const x = 1;',
        'diff --git a/backend/src/engine/normalizeChart.js b/backend/src/engine/normalizeChart.js',
        '--- a/backend/src/engine/normalizeChart.js',
        '+++ b/backend/src/engine/normalizeChart.js',
        '@@ -1 +1 @@',
        "+const bad = { certainty: 'COMPUTED', d7Adopted: true };",
    ].join('\n');
    const parsedBad = parseCalendarPatchTargetsAndAddedLines(syntheticBadPatch);
    assert.deepEqual(parsedBad.targets, [
        'backend/private/integrationHub/temporalPilot.js',
        'backend/src/engine/normalizeChart.js',
    ]);
    assert.equal(parsedBad.srcAddedLines.length, 1);
    assert.match(parsedBad.srcAddedLines[0].content, /certainty:\s*'COMPUTED'/);
});
