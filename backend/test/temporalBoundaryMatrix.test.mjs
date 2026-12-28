// W5 P6D-T004: Cross-surface Temporal Boundary Matrix Regression Suite (top-level .test.mjs).
// Covers all 8 boundary classes across canonical backend runtimes plus direct FE/BE parity
// by importing pure ESM frontend/src/tuvi/readingLayers.js for classifyTetVsLapXuanWindow
// (while checking DV-1/DV-4 formulas against each side independently).
// Strictly self-contained (zero backend/private imports, zero subdirectories, zero local paths,
// LF-only, explicit tuHoaProfileId so it stays independent of default profile changes).

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { createApp } from '../src/app.js';
import {
    B3_CERTAINTY,
    convertB3,
    isB3LunarYearUncertain,
} from '../src/calendar/b3Calendar.js';
import { DIA_CHI } from '../src/engine/constants.js';
import { evaluateDeepStarPalaceInteractions } from '../src/interpretation/deepStarPalaceInteractions.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateSharedTinhHe60 } from '../src/knowledge/semantics/starSystems60/sharedTinhHeRuntime.js';
import {
    evaluateSharedTuHoaPhiTinh,
    findDatedEventProblems,
} from '../src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { VIEW_ONLY_HOLD_REASON_CODES, validatePublicStructuralResponse } from '../src/routes/structuralSynthesisRoutes.js';
import { CLASSICAL_MAJOR_PROFILE, classicalMajorCapability } from '../src/time/classicalMajor.js';
import { MODERN_MAJOR_PROFILE, modernMajorCapability } from '../src/time/modernMajor.js';
import {
    TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES,
    buildSharedTemporalIntelligenceEnvelope,
    classifyTetVsLapXuanWindow as classifyTetVsLapXuanBackend,
    evaluatePublicTemporalDisplaySurface,
} from '../src/time/sharedTemporalDisplay.js';
import { timeOverlay } from '../src/time/timeEngine.js';
import { mapChart } from '../../frontend/src/tuvi/chartModel.js';
import {
    buildTemporalDisplayModel,
    classifyTetVsLapXuanWindow as classifyTetVsLapXuanFrontend,
} from '../../frontend/src/tuvi/readingLayers.js';

const __filename = fileURLToPath(import.meta.url);
const AUTHORITY = loadPublishedDomainAuthority();
const VIEW_2026 = Object.freeze({ date: { year: 2026, month: 6, day: 1 }, timezone: 'Asia/Ho_Chi_Minh' });
const BIRTH_1970 = Object.freeze({ year: 1970, month: 6, day: 15, hour: 10, gender: 1 });
const EXPECTED_1984_HOLD_CODE = 'CALENDAR_1984_UTC7_VS_UTC8_HOLD';
const D7_NOT_ADOPTED_CODE = 'D7_ASSESS_V1_NOT_ADOPTED';

function evalTemporal(birth, view = VIEW_2026) {
    return buildSharedTemporalIntelligenceEnvelope(birth, view, { authority: AUTHORITY });
}

function evalPublic(birth, view = VIEW_2026) {
    return evaluatePublicTemporalDisplaySurface(birth, view, { authority: AUTHORITY });
}

function evalTuHoa(input) {
    return evaluateSharedTuHoaPhiTinh(input, {
        authority: AUTHORITY,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
}

function buildClass8BackendSamples() {
    const sampleBirths = [
        { birth: { year: 2023, month: 1, day: 21, hour: 23, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 2023, month: 1, day: 21, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 2023, month: 3, day: 10, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 2023, month: 3, day: 31, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 2023, month: 4, day: 5, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 2023, month: 4, day: 10, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 1990, month: 7, day: 7, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 1984, month: 5, day: 30, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 1984, month: 11, day: 23, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 1984, month: 5, day: 29, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: BIRTH_1970, view: { date: { year: 1984, month: 6, day: 28 }, timezone: 'Asia/Ho_Chi_Minh' } },
        { birth: { year: 1990, month: 2, day: 4, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 2024, month: 2, day: 8, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 2023, month: 1, day: 25, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 1990, month: 6, day: 15, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 1967, month: 7, day: 7, hour: 10, gender: 1 }, view: VIEW_2026 },
        { birth: { year: 2150, month: 6, day: 15, hour: 10, gender: 1 }, view: { date: { year: 2160, month: 8, day: 1 }, timezone: 'Asia/Ho_Chi_Minh' } },
        { birth: { year: 2117, month: 2, day: 1, hour: 10, gender: 1 }, view: { date: { year: 2120, month: 6, day: 1 }, timezone: 'Asia/Ho_Chi_Minh' } },
        { birth: { year: 2150, month: 7, day: 15, hour: 10, gender: 1 }, view: { date: { year: 2160, month: 6, day: 1 }, timezone: 'Asia/Ho_Chi_Minh' } },
        { birth: { year: 2199, month: 12, day: 31, hour: 10, gender: -1 }, view: { date: { year: 2199, month: 12, day: 31 }, timezone: 'Asia/Ho_Chi_Minh' } },
        { birth: { year: 1984, month: 6, day: 15, hour: 10, gender: 1 }, view: { ...VIEW_2026, nominalAge: 1 } },
        { birth: { year: 1984, month: 6, day: 15, hour: 10, gender: 1 }, view: { ...VIEW_2026, nominalAge: 150 } },
        { birth: { year: 1990, month: 6, day: 15, hour: 10, gender: 1 }, view: { date: { year: 1990, month: 6, day: 14 }, timezone: 'Asia/Ho_Chi_Minh' } },
    ];
    const envelopes = sampleBirths.flatMap(({ birth, view }) => [evalTemporal(birth, view), evalPublic(birth, view)]);
    const tuHoaResults = [
        { year: 2023, month: 1, day: 21, hour: 23, gender: 1 },
        { year: 2023, month: 1, day: 21, hour: 10, gender: 1 },
        { year: 2023, month: 3, day: 31, hour: 10, gender: 1 },
        { year: 2023, month: 4, day: 5, hour: 10, gender: 1 },
        { year: 1990, month: 7, day: 7, hour: 10, gender: 1 },
        { year: 1967, month: 7, day: 7, hour: 10, gender: 1 },
        { year: 2117, month: 2, day: 1, hour: 10, gender: 1 },
        { year: 2150, month: 7, day: 15, hour: 10, gender: 1 },
    ].map((birth) => evalTuHoa(birth));
    return { envelopes, tuHoaResults };
}

function classifyLeapZone(lunar) {
    if (!lunar.isLeapMonth) return 'none';
    if (lunar.lunarDay < 15) return 'days_1_14';
    if (lunar.lunarDay === 15) return 'day_15';
    return 'days_16_30';
}

function isIn1984DivergenceWindow({ year, month, day }) {
    if (year !== 1984) return false;
    const key = month * 100 + day;
    return (key >= 530 && key <= 628) || (key >= 1123 && key <= 1231);
}

describe('W5 P6D-T004 Temporal Boundary Matrix (Backend + FE/BE Parity)', () => {
    it('stays LF-clean and ends with a trailing newline', () => {
        const raw = fs.readFileSync(__filename);
        assert.equal(raw.includes(0x0d), false, 'test file must use LF line endings');
        assert.equal(raw.at(-1), 0x0a, 'test file must end with LF');
    });

    it('Class 1: 23:00 Giao Thua & Late-Ty hour 23 fails closed across all 4 runtimes while hour 10 control passes', () => {
        const lateTyBirth = { year: 2023, month: 1, day: 21, hour: 23, gender: 1 };
        const controlBirth = { year: 2023, month: 1, day: 21, hour: 10, gender: 1 };
        const lateTyCast = castLocalChart(lateTyBirth).normalizedChart;
        const controlCast = castLocalChart(controlBirth).normalizedChart;

        const envLate = evalTemporal(lateTyBirth);
        assert.equal(envLate.ok, false);
        assert.equal(envLate.status, 'UNRESOLVED');
        assert.equal(envLate.reasonCode, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');
        assert.equal(envLate.canSelectSingleChart, false);

        const pubLate = evalPublic(lateTyBirth);
        assert.equal(pubLate.held, true);
        assert.equal(pubLate.luuThaiTue, null);
        assert.equal(pubLate.dv5Parallel, null);
        assert.ok(pubLate.reasonCodes.includes('DUAL_CANDIDATE_LATE_TY_BOUNDARY'));

        const tinhHeLate = evaluateSharedTinhHe60(lateTyBirth, { authority: AUTHORITY });
        assert.equal(tinhHeLate.ok, false);
        assert.equal(tinhHeLate.status, 'UNRESOLVED');
        assert.equal(tinhHeLate.reasonCode, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');

        const deepLate = evaluateDeepStarPalaceInteractions(lateTyCast);
        assert.equal(deepLate.ok, false);
        assert.equal(deepLate.status, 'UNRESOLVED');
        assert.equal(deepLate.reasonCode, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');

        const tuHoaLate = evalTuHoa(lateTyBirth);
        assert.equal(tuHoaLate.ok, false);
        assert.equal(tuHoaLate.status, 'UNRESOLVED');
        assert.equal(tuHoaLate.reasonCode, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');

        // hour: 10 control succeeds across all 4 runtimes
        const envCtrl = evalTemporal(controlBirth);
        assert.equal(envCtrl.ok, true);
        assert.equal(envCtrl.reasonCode, null);
        assert.equal(evaluateSharedTinhHe60(controlBirth, { authority: AUTHORITY }).ok, true);
        assert.equal(evaluateDeepStarPalaceInteractions(controlCast).ok, true);
        assert.equal(evalTuHoa(controlBirth).ok, true);
    });

    it('Class 2: leap month 4 zones (none, days_1_14, day_15, days_16_30) + 1990 leap 5 day 15', () => {
        const cases = [
            { birth: { year: 2023, month: 3, day: 10, hour: 10, gender: 1 }, zone: 'none', expectedMonth: 2, expectedDay: 19, leap: false },
            { birth: { year: 2023, month: 3, day: 31, hour: 10, gender: 1 }, zone: 'days_1_14', expectedMonth: 2, expectedDay: 10, leap: true },
            { birth: { year: 2023, month: 4, day: 5, hour: 10, gender: 1 }, zone: 'day_15', expectedMonth: 2, expectedDay: 15, leap: true },
            { birth: { year: 2023, month: 4, day: 10, hour: 10, gender: 1 }, zone: 'days_16_30', expectedMonth: 2, expectedDay: 20, leap: true },
            { birth: { year: 1990, month: 7, day: 7, hour: 10, gender: 1 }, zone: 'day_15', expectedMonth: 5, expectedDay: 15, leap: true },
        ];

        for (const c of cases) {
            const conv = convertB3({ year: c.birth.year, month: c.birth.month, day: c.birth.day });
            assert.equal(conv.ok, true);
            assert.equal(conv.lunar.isLeapMonth, c.leap);
            assert.equal(conv.lunar.lunarMonth, c.expectedMonth);
            assert.equal(conv.lunar.lunarDay, c.expectedDay);
            assert.equal(classifyLeapZone(conv.lunar), c.zone);

            const cast = castLocalChart(c.birth).normalizedChart;
            const env = evalTemporal(c.birth);
            const pub = evalPublic(c.birth);
            const th = evaluateSharedTinhHe60(c.birth, { authority: AUTHORITY });
            const deep = evaluateDeepStarPalaceInteractions(cast);
            const tuHoa = evalTuHoa(c.birth);

            if (c.zone === 'day_15') {
                assert.equal(env.ok, false);
                assert.equal(env.status, 'UNRESOLVED');
                assert.equal(env.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');
                assert.ok(pub.reasonCodes.includes('LEAP_MONTH_DAY15_SPLIT_CONFLICT'));
                assert.ok(pub.reasonCodes.includes('LEAP_MONTH_DAY_LE_15_HOLD'));
                assert.equal(th.ok, false);
                assert.equal(th.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');
                assert.equal(deep.ok, false);
                assert.equal(deep.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');
                assert.equal(tuHoa.ok, false);
                assert.equal(tuHoa.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');
            } else if (c.zone === 'days_1_14') {
                assert.equal(env.ok, true);
                assert.equal(env.dv5Parallel.dv1Candidate.status, 'BLOCKED');
                assert.equal(env.dv5Parallel.dv1Candidate.reason, 'CLASSICAL_DV1_LEAP_DAY_1_14_BLOCKED');
                assert.equal(env.dv5Parallel.dv4Candidate.status, 'SUPPORTED_CANDIDATE');
                assert.equal(env.dv5Parallel.dv4Candidate.natalLeapDay1To14Disclosed, true);
                assert.equal(pub.held, true);
                assert.ok(pub.reasonCodes.includes('LEAP_MONTH_DAY_LE_15_HOLD'));
                assert.equal(th.ok, true);
                assert.equal(deep.ok, true);
                assert.equal(tuHoa.ok, true);
            } else {
                assert.equal(env.ok, true);
                assert.equal(env.dv5Parallel.dv1Candidate.status, 'SUPPORTED_WITH_CONVENTION');
                assert.equal(env.dv5Parallel.dv4Candidate.status, 'SUPPORTED_CANDIDATE');
                assert.equal(pub.reasonCodes.includes('LEAP_MONTH_DAY_LE_15_HOLD'), false);
                assert.equal(pub.reasonCodes.includes('LEAP_MONTH_DAY15_SPLIT_CONFLICT'), false);
                assert.equal(th.ok, true);
                assert.equal(deep.ok, true);
                assert.equal(tuHoa.ok, true);
            }
        }
    });

    it('Class 3: 1984 UTC+7 vs UTC+8 divergence on all 10 boundary dates + full 366-day scan (69 in / 297 out)', () => {
        const boundaryDates = [
            { year: 1984, month: 2, day: 29, divergent: false, in1984: true },
            { year: 1984, month: 3, day: 15, divergent: false, in1984: true },
            { year: 1984, month: 5, day: 29, divergent: false, in1984: true },
            { year: 1984, month: 5, day: 30, divergent: true, in1984: true },
            { year: 1984, month: 6, day: 28, divergent: true, in1984: true },
            { year: 1984, month: 6, day: 29, divergent: false, in1984: true },
            { year: 1984, month: 11, day: 22, divergent: false, in1984: true },
            { year: 1984, month: 11, day: 23, divergent: true, in1984: true },
            { year: 1984, month: 12, day: 31, divergent: true, in1984: true },
            { year: 1985, month: 1, day: 1, divergent: false, in1984: false },
        ];

        for (const d of boundaryDates) {
            const label = `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
            assert.equal(isIn1984DivergenceWindow(d), d.divergent, `${label} helper check`);

            // As birth date (view=2026-06-01)
            const asBirth = evalTemporal({ year: d.year, month: d.month, day: d.day, hour: 10, gender: 1 }, VIEW_2026);
            assert.equal(asBirth.ok, true, `${label} as birth must stay computable`);
            const birthReasons = asBirth.temporalAssessment.publicSurfaceBoundary.reasonCodes;
            assert.equal(birthReasons.includes(EXPECTED_1984_HOLD_CODE), d.divergent, `${label} as birth hold flag`);
            assert.equal(birthReasons.includes(D7_NOT_ADOPTED_CODE), false, `${label} as birth D7 active on live Scope-006`);
            assert.equal(
                asBirth.temporalAssessment.publicSurfaceBoundary.d7AssessActive,
                true,
                `${label} as birth d7AssessActive true`,
            );
            assert.equal(asBirth.calendarGuard.year1984Disclosure !== null, d.in1984, `${label} as birth year1984Disclosure`);
            if (d.in1984) {
                assert.equal(asBirth.calendarGuard.year1984Disclosure.withinDivergenceSpan, d.divergent, `${label} as birth withinDivergenceSpan`);
            }

            // As view date (birth=1970-06-15)
            const asView = evalTemporal(BIRTH_1970, { date: { year: d.year, month: d.month, day: d.day }, timezone: 'Asia/Ho_Chi_Minh' });
            assert.equal(asView.ok, true, `${label} as view must stay computable`);
            const viewReasons = asView.temporalAssessment.publicSurfaceBoundary.reasonCodes;
            assert.equal(viewReasons.includes(EXPECTED_1984_HOLD_CODE), d.divergent, `${label} as view hold flag`);
            assert.equal(viewReasons.includes(D7_NOT_ADOPTED_CODE), false, `${label} as view D7 active on live Scope-006`);
            assert.equal(
                asView.temporalAssessment.publicSurfaceBoundary.d7AssessActive,
                true,
                `${label} as view d7AssessActive true`,
            );
            assert.equal(asView.calendarGuard.year1984Disclosure !== null, d.in1984, `${label} as view year1984Disclosure`);
            if (d.in1984) {
                assert.equal(asView.calendarGuard.year1984Disclosure.withinDivergenceSpan, d.divergent, `${label} as view withinDivergenceSpan`);
            }
        }

        // Exact 366-day scan across leap year 1984: 30 (May 30..Jun 28) + 39 (Nov 23..Dec 31) = 69 divergent, 297 non-divergent.
        let total = 0;
        let divergent = 0;
        let nonDivergent = 0;
        let span1 = 0;
        let span2 = 0;
        for (let dt = new Date(Date.UTC(1984, 0, 1)); dt.getUTCFullYear() === 1984; dt.setUTCDate(dt.getUTCDate() + 1)) {
            const viewDate = { year: dt.getUTCFullYear(), month: dt.getUTCMonth() + 1, day: dt.getUTCDate() };
            total += 1;
            const res = buildSharedTemporalIntelligenceEnvelope(
                BIRTH_1970,
                { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' },
                { authority: AUTHORITY },
            );
            assert.equal(res.calendarGuard.year1984Disclosure !== null, true);
            const hasHold = res.temporalAssessment.publicSurfaceBoundary.reasonCodes.includes(EXPECTED_1984_HOLD_CODE);
            const expectedHold = isIn1984DivergenceWindow(viewDate);
            assert.equal(hasHold, expectedHold);
            if (hasHold) {
                divergent += 1;
                if (viewDate.month <= 6) span1 += 1;
                else span2 += 1;
            } else {
                nonDivergent += 1;
            }
        }
        assert.equal(total, 366);
        assert.equal(span1, 30);
        assert.equal(span2, 39);
        assert.equal(divergent, 69);
        assert.equal(nonDivergent, 297);
    });

    it('Class 4: E-4b Tet vs Lap Xuan 4-status window with 100% BE/FE classifyTetVsLapXuanWindow parity', () => {
        const matrix = [
            { date: { year: 1990, month: 2, day: 2 }, expectedStatus: 'POST_TET_PRE_LAP_XUAN', expectedDivergent: true },
            { date: { year: 1990, month: 2, day: 3 }, expectedStatus: 'APPROXIMATE_SOLAR_TERM_WINDOW', expectedDivergent: true },
            { date: { year: 1990, month: 2, day: 4 }, expectedStatus: 'APPROXIMATE_SOLAR_TERM_WINDOW', expectedDivergent: true },
            { date: { year: 1990, month: 2, day: 5 }, expectedStatus: 'APPROXIMATE_SOLAR_TERM_WINDOW', expectedDivergent: true },
            { date: { year: 1990, month: 2, day: 6 }, expectedStatus: 'NO_TET_LAP_XUAN_DIVERGENCE', expectedDivergent: false },
            { date: { year: 2024, month: 2, day: 6 }, expectedStatus: 'PRE_TET_POST_LAP_XUAN', expectedDivergent: true },
            { date: { year: 2024, month: 2, day: 8 }, expectedStatus: 'PRE_TET_POST_LAP_XUAN', expectedDivergent: true },
            { date: { year: 2023, month: 1, day: 25 }, expectedStatus: 'POST_TET_PRE_LAP_XUAN', expectedDivergent: true },
            { date: { year: 1990, month: 6, day: 15 }, expectedStatus: 'NO_TET_LAP_XUAN_DIVERGENCE', expectedDivergent: false },
            { date: { year: 2024, month: 3, day: 1 }, expectedStatus: 'NO_TET_LAP_XUAN_DIVERGENCE', expectedDivergent: false },
        ];

        const seenStatuses = new Set();
        for (const item of matrix) {
            const conv = convertB3(item.date);
            assert.equal(conv.ok, true);
            const be = classifyTetVsLapXuanBackend(item.date, conv.lunar.lunarYear);
            const fe = classifyTetVsLapXuanFrontend(item.date, conv.lunar.lunarYear);
            assert.equal(be.windowStatus, item.expectedStatus);
            assert.equal(be.divergesOrUncertain, item.expectedDivergent);
            assert.equal(fe.windowStatus, be.windowStatus, 'FE/BE windowStatus parity');
            assert.equal(fe.divergesOrUncertain, be.divergesOrUncertain, 'FE/BE divergesOrUncertain parity');
            assert.equal(fe.tetYearRelativeToCivil, be.tetYearRelativeToCivil, 'FE/BE tetYearRelativeToCivil parity');
            seenStatuses.add(be.windowStatus);

            const env = evalTemporal({ ...item.date, hour: 10, gender: 1 }, VIEW_2026);
            assert.equal(env.calendarGuard.e4bTetVsLapXuan.birth.windowStatus, item.expectedStatus);
            assert.equal(
                env.temporalAssessment.publicSurfaceBoundary.reasonCodes.includes('E4B_TET_VS_LAP_XUAN_HOLD'),
                item.expectedDivergent,
            );
        }
        assert.deepEqual([...seenStatuses].sort(), [
            'APPROXIMATE_SOLAR_TERM_WINDOW',
            'NO_TET_LAP_XUAN_DIVERGENCE',
            'POST_TET_PRE_LAP_XUAN',
            'PRE_TET_POST_LAP_XUAN',
        ]);
    });

    it('Class 5: month-level BOUNDARY_UNCERTAIN (1967-07-07, 2150-06-15) fails closed across all backend layers', () => {
        for (const date of [
            { year: 1967, month: 7, day: 7 },
            { year: 2150, month: 6, day: 15 },
        ]) {
            const birth = { ...date, hour: 10, gender: 1 };
            const conv = convertB3(date);
            assert.equal(conv.calendar.certainty, B3_CERTAINTY.BOUNDARY_UNCERTAIN);
            assert.equal(isB3LunarYearUncertain(date), false);

            const cast = castLocalChart(birth).normalizedChart;
            const v3 = defaultV3Release.interpret(birth, { starId: 'tu_vi', palaceId: 'menh' });
            assert.equal(v3.availability, 'not_evaluable');

            const overlay = timeOverlay(cast, { viewYearBranch: 'Ngọ' }, conv.calendar);
            for (const key of ['thien_duc', 'nguyet_duc']) {
                assert.equal(overlay.capabilities[key].palaceMapping, 'not_applied');
                assert.equal(overlay.capabilities[key].palaceId, null);
                assert.equal(overlay.capabilities[key].functionId, null);
                assert.equal(overlay.capabilities[key].functionLabel, null);
            }

            const viewDate = { year: Math.max(2026, date.year), month: 8, day: 1 };
            const env = evalTemporal(birth, { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' });
            assert.equal(env.ok, false);
            assert.equal(env.status, 'UNRESOLVED');
            assert.equal(env.reasonCode, 'CALENDAR_MONTH_OR_DAY_BOUNDARY_UNCERTAIN');

            const tuHoa = evalTuHoa(birth);
            assert.equal(tuHoa.ok, false);
            assert.equal(tuHoa.status, 'UNRESOLVED');
            assert.equal(tuHoa.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const tinhHe = evaluateSharedTinhHe60(birth, { authority: AUTHORITY });
            assert.equal(tinhHe.ok, false);
            assert.equal(tinhHe.status, 'UNRESOLVED');
            assert.equal(tinhHe.reasonCode, 'CALENDAR_BOUNDARY_UNCERTAIN');

            const deep = evaluateDeepStarPalaceInteractions(cast);
            assert.equal(deep.ok, false);
            assert.equal(deep.status, 'UNRESOLVED');
            assert.equal(deep.reasonCode, 'CALENDAR_BOUNDARY_UNCERTAIN');
        }
    });

    it('Class 6: lunar-year BOUNDARY_UNCERTAIN (2117-02-01) fails closed distinctly from Class 5 vs COMPUTED 2150-07-15 & 2199-12-31', () => {
        const yrDate = { year: 2117, month: 2, day: 1 };
        const yrBirth = { ...yrDate, hour: 10, gender: 1 };
        const yrConv = convertB3(yrDate);
        assert.equal(yrConv.calendar.certainty, B3_CERTAINTY.BOUNDARY_UNCERTAIN);
        assert.equal(isB3LunarYearUncertain(yrDate), true);

        const yrCast = castLocalChart(yrBirth).normalizedChart;
        assert.equal(defaultV3Release.interpret(yrBirth, { starId: 'tu_vi', palaceId: 'menh' }).availability, 'not_evaluable');

        const yrOverlay = timeOverlay(yrCast, { viewYearBranch: 'Ngọ' }, yrConv.calendar);
        assert.equal(yrOverlay.capabilities.thien_duc.palaceMapping, 'not_applied');
        assert.equal(yrOverlay.capabilities.thien_duc.palaceId, null);
        assert.equal(yrOverlay.capabilities.nguyet_duc.palaceMapping, 'not_applied');
        assert.equal(yrOverlay.capabilities.nguyet_duc.palaceId, null);

        const yrEnv = evalTemporal(yrBirth, { date: { year: 2120, month: 6, day: 1 }, timezone: 'Asia/Ho_Chi_Minh' });
        assert.equal(yrEnv.ok, false);
        assert.equal(yrEnv.status, 'UNRESOLVED');
        assert.equal(yrEnv.reasonCode, 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');

        const yrTinhHe = evaluateSharedTinhHe60(yrBirth, { authority: AUTHORITY });
        assert.equal(yrTinhHe.ok, false);
        assert.equal(yrTinhHe.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

        const yrTuHoa = evalTuHoa(yrBirth);
        assert.equal(yrTuHoa.ok, false);
        assert.equal(yrTuHoa.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

        const yrDeep = evaluateDeepStarPalaceInteractions(yrCast);
        assert.equal(yrDeep.ok, false);
        assert.equal(yrDeep.reasonCode, 'CALENDAR_BOUNDARY_UNCERTAIN');

        // Clean COMPUTED controls in 2100..2199
        for (const ctrl of [
            { birth: { year: 2150, month: 7, day: 15, hour: 10, gender: 1 }, view: { date: { year: 2160, month: 6, day: 1 }, timezone: 'Asia/Ho_Chi_Minh' } },
            { birth: { year: 2199, month: 12, day: 31, hour: 10, gender: -1 }, view: { date: { year: 2199, month: 12, day: 31 }, timezone: 'Asia/Ho_Chi_Minh' } },
        ]) {
            const conv = convertB3({ year: ctrl.birth.year, month: ctrl.birth.month, day: ctrl.birth.day });
            assert.equal(conv.calendar.certainty, B3_CERTAINTY.COMPUTED);
            assert.equal(isB3LunarYearUncertain({ year: ctrl.birth.year, month: ctrl.birth.month, day: ctrl.birth.day }), false);
            const cast = castLocalChart(ctrl.birth).normalizedChart;
            assert.notEqual(defaultV3Release.interpret(ctrl.birth, { starId: 'tu_vi', palaceId: 'menh' }).availability, 'not_evaluable');
            assert.equal(timeOverlay(cast, { viewYearBranch: 'Ngọ' }, conv.calendar).capabilities.thien_duc.palaceMapping, 'mapped');
            assert.equal(evalTemporal(ctrl.birth, ctrl.view).ok, true);
            assert.equal(evaluateSharedTinhHe60(ctrl.birth, { authority: AUTHORITY }).ok, true);
            assert.equal(evalTuHoa(ctrl.birth).ok, true);
            assert.equal(evaluateDeepStarPalaceInteractions(cast).ok, true);
        }
    });

    it('Class 7: pre-Cuc, decade boundaries, post-12th-decade, viewDate < birthDate, & 4-quadrant DV-1/DV-4 parity', () => {
        const quadrants = [
            { label: 'Dương Nam', birth: { year: 1984, month: 6, day: 15, hour: 10, gender: 1 }, expectedDir: 1 },
            { label: 'Âm Nam', birth: { year: 1985, month: 6, day: 15, hour: 10, gender: 1 }, expectedDir: -1 },
            { label: 'Dương Nữ', birth: { year: 1984, month: 6, day: 15, hour: 10, gender: -1 }, expectedDir: -1 },
            { label: 'Âm Nữ', birth: { year: 1985, month: 6, day: 15, hour: 10, gender: -1 }, expectedDir: 1 },
        ];

        for (const q of quadrants) {
            const cast = castLocalChart(q.birth).normalizedChart;
            const conv = convertB3({ year: q.birth.year, month: q.birth.month, day: q.birth.day });
            const first = cast.cuc.number;
            const menhBranch = cast.palaces.find((p) => p.isMenh).branchId;
            const wrap12 = (n) => ((((n - 1) % 12) + 12) % 12) + 1;

            // Pre-Cuc ages: 1 and first - 1
            for (const age of [1, first - 1]) {
                const env = evalTemporal(q.birth, { ...VIEW_2026, nominalAge: age });
                assert.equal(env.dv5Parallel.daiVanBoundsStatus, 'BEFORE_FIRST_PERIOD_PRE_CUC', `${q.label} age=${age}`);
                assert.equal(env.dv5Parallel.dv1Candidate.branchId, null);
                assert.equal(env.dv5Parallel.dv4Candidate.branchId, null);
                assert.equal(classicalMajorCapability(cast, { gender: q.birth.gender, majorPeriod: { profile: CLASSICAL_MAJOR_PROFILE, nominalAge: age } }).status, 'NOT_APPLIED');
                assert.equal(modernMajorCapability(cast, { gender: q.birth.gender, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: age } }, conv.calendar).status, 'not_applied');
            }

            // Exact decade boundaries inside 12 decades
            for (const [age, expectedK] of [[first, 0], [first + 9, 0], [first + 10, 1], [first + 119, 11]]) {
                const env = evalTemporal(q.birth, { ...VIEW_2026, nominalAge: age });
                assert.equal(env.dv5Parallel.daiVanBoundsStatus, 'IN_RANGE', `${q.label} age=${age}`);
                const expectedDv1Branch = wrap12(menhBranch + q.expectedDir * (expectedK + 1));
                const expectedDv4Branch = wrap12(menhBranch + q.expectedDir * expectedK);

                const dv1Raw = classicalMajorCapability(cast, { gender: q.birth.gender, majorPeriod: { profile: CLASSICAL_MAJOR_PROFILE, nominalAge: age } });
                const dv4Raw = modernMajorCapability(cast, { gender: q.birth.gender, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: age } }, conv.calendar);

                assert.equal(env.dv5Parallel.dv1Candidate.branchId, expectedDv1Branch, `${q.label} DV-1 k+1`);
                assert.equal(env.dv5Parallel.dv1Candidate.branchName, DIA_CHI[expectedDv1Branch]);
                assert.equal(dv1Raw.branch, DIA_CHI[expectedDv1Branch]);
                assert.equal(env.dv5Parallel.dv1Candidate.periodIndex, expectedK);

                assert.equal(env.dv5Parallel.dv4Candidate.branchId, expectedDv4Branch, `${q.label} DV-4 k`);
                assert.equal(env.dv5Parallel.dv4Candidate.branchName, DIA_CHI[expectedDv4Branch]);
                assert.equal(dv4Raw.branch, DIA_CHI[expectedDv4Branch]);
                assert.equal(env.dv5Parallel.dv4Candidate.periodIndex, expectedK);
                assert.equal(env.dv5Parallel.dv1VsDv4AgreeOnBranch, false);
            }

            // Post-12th decade ages: first + 120, 150, 160
            for (const age of [first + 120, 150, 160]) {
                const env = evalTemporal(q.birth, { ...VIEW_2026, nominalAge: age });
                assert.equal(env.dv5Parallel.daiVanBoundsStatus, 'AFTER_LAST_PERIOD_POST_12TH_DECADE', `${q.label} age=${age}`);
                assert.equal(env.dv5Parallel.dv1Candidate.branchId, null);
                assert.equal(env.dv5Parallel.dv4Candidate.branchId, null);
            }
        }

        // viewDate < birthDate fails closed
        const beforeBirth = evalTemporal(
            { year: 1990, month: 6, day: 15, hour: 10, gender: 1 },
            { date: { year: 1990, month: 6, day: 14 }, timezone: 'Asia/Ho_Chi_Minh' },
        );
        assert.equal(beforeBirth.ok, false);
        assert.equal(beforeBirth.status, 'BLOCKED');
        assert.equal(beforeBirth.reasonCode, 'VIEW_PRECEDES_BIRTH_DATE');
    });

    it('Class 8: anti-prediction, zero dated-event problems, and held sub-system invariants across standalone boundary samples', () => {
        const { envelopes, tuHoaResults } = buildClass8BackendSamples();
        assert.ok(envelopes.length >= 25, 'must audit envelopes across Classes 1..7');
        assert.ok(tuHoaResults.length >= 8, 'must audit Tu Hoa results across Classes 1..6');

        for (const env of envelopes) {
            assert.deepEqual(findDatedEventProblems(env), []);
            assert.equal(env.datedEventProblemsCount, 0);
            assert.equal(env.scoring, 'NONE');
            assert.equal(env.netting, false);
            assert.equal(env.winner, null);
            assert.equal(env.winnerProfileId, null);
            assert.equal(env.publication, 'WITHHELD');
            assert.equal(env.publicRelease, 'WITHHELD');
            assert.equal(env.tieuVanHold.status, 'WITHHELD_NOT_ADOPTED');
            assert.equal(env.dauQuanHold.status, 'BLOCKED');
            assert.equal(env.nguyetHanHold.status, 'BLOCKED');
            assert.ok(env.filteredOutSurfaces.includes('DAI_VAN_TU_HOA'));
            assert.ok(env.filteredOutSurfaces.includes('ANNUAL_TU_HOA'));
            assert.deepEqual(env.filteredOutSurfaces, [...TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES]);
            if (env.dv5Parallel) {
                assert.equal(env.dv5Parallel.winner, null);
                assert.equal(env.dv5Parallel.dv1Candidate.adoption, 'NOT_ADOPTED');
                assert.equal(env.dv5Parallel.dv4Candidate.adoption, 'NOT_ADOPTED');
            }
            if (env.temporalAssessment) {
                assert.equal(env.temporalAssessment.governance.datedEventProblemsCount, 0);
                assert.equal(env.temporalAssessment.governance.scoring, 'NONE');
                assert.equal(env.temporalAssessment.governance.netting, false);
                assert.equal(env.temporalAssessment.governance.winner, null);
            }
        }

        for (const res of tuHoaResults) {
            assert.deepEqual(findDatedEventProblems(res), []);
            assert.equal(res.scoring, 'NONE');
            assert.equal(res.netting, false);
            assert.equal(res.winner, null);
            assert.equal(res.publication, 'WITHHELD');
        }
    });
});

// Phase 8E (P8E-01 .. P8E-04): Comprehensive Temporal Boundary, Profile Invariance,
// Tieu Han / Luu Nien Parity, View-Only Hold Preservation, and 10 Filtered Surfaces Matrix.
describe('Phase 8E (P8E-01..P8E-04) Temporal Hardening & Parity Matrix', () => {
    const ALL_FIVE_CUC_BIRTHS = Object.freeze([
        { cuc: 2, birth: { year: 1970, month: 6, day: 15, hour: 18, gender: 1 } },
        { cuc: 2, birth: { year: 1970, month: 6, day: 15, hour: 18, gender: -1 } },
        { cuc: 3, birth: { year: 1971, month: 6, day: 15, hour: 6, gender: 1 } },
        { cuc: 3, birth: { year: 1971, month: 6, day: 15, hour: 6, gender: -1 } },
        { cuc: 4, birth: { year: 1970, month: 6, day: 15, hour: 2, gender: 1 } },
        { cuc: 4, birth: { year: 1970, month: 6, day: 15, hour: 2, gender: -1 } },
        { cuc: 5, birth: { year: 1970, month: 6, day: 15, hour: 6, gender: 1 } },
        { cuc: 5, birth: { year: 1970, month: 6, day: 15, hour: 6, gender: -1 } },
        { cuc: 6, birth: { year: 1970, month: 6, day: 15, hour: 10, gender: 1 } },
        { cuc: 6, birth: { year: 1970, month: 6, day: 15, hour: 10, gender: -1 } },
    ]);

    const ALL_TEN_STEM_BIRTHS = Object.freeze([
        { stemIndex: 0, stemName: 'Giáp', birth: { year: 1994, month: 6, day: 15, hour: 2, gender: 1 } },
        { stemIndex: 1, stemName: 'Ất', birth: { year: 1975, month: 6, day: 15, hour: 2, gender: 1 } },
        { stemIndex: 2, stemName: 'Bính', birth: { year: 1976, month: 6, day: 15, hour: 2, gender: 1 } },
        { stemIndex: 3, stemName: 'Đinh', birth: { year: 1977, month: 6, day: 15, hour: 2, gender: 1 } },
        { stemIndex: 4, stemName: 'Mậu', birth: { year: 1978, month: 6, day: 15, hour: 2, gender: 1 } },
        { stemIndex: 5, stemName: 'Kỷ', birth: { year: 1979, month: 6, day: 15, hour: 2, gender: 1 } },
        { stemIndex: 6, stemName: 'Canh', birth: { year: 1970, month: 6, day: 15, hour: 2, gender: 1 } },
        { stemIndex: 7, stemName: 'Tân', birth: { year: 1971, month: 6, day: 15, hour: 2, gender: 1 } },
        { stemIndex: 8, stemName: 'Nhâm', birth: { year: 1972, month: 6, day: 15, hour: 2, gender: 1 } },
        { stemIndex: 9, stemName: 'Quý', birth: { year: 1973, month: 6, day: 15, hour: 2, gender: 1 } },
    ]);

    it('P8E-01: covers all 5 Cuc (2..6) x both genders, range edges (1959-12-31/1960-01-01/2199-12-31/2200-01-01), nominalAge 0, Cuc 6 ages 125 & 126, and leap day 15 vs day 16', () => {
        const seenCucs = new Set();
        for (const item of ALL_FIVE_CUC_BIRTHS) {
            const cast = castLocalChart(item.birth).normalizedChart;
            assert.equal(cast.cuc.number, item.cuc, `expected Cuc ${item.cuc}`);
            seenCucs.add(cast.cuc.number);

            // nominalAge === 0 fails closed across shared display, public surface, classical & modern capabilities
            const age0Env = evalTemporal(item.birth, { ...VIEW_2026, nominalAge: 0 });
            assert.equal(age0Env.ok, false);
            assert.equal(age0Env.status, 'BLOCKED');
            assert.equal(age0Env.reasonCode, 'INVALID_NOMINAL_AGE');
            const age0Pub = evalPublic(item.birth, { ...VIEW_2026, nominalAge: 0 });
            assert.equal(age0Pub.held, true);
            assert.ok(age0Pub.reasonCodes.includes('INVALID_NOMINAL_AGE'));
            assert.equal(
                classicalMajorCapability(cast, { gender: item.birth.gender, majorPeriod: { profile: CLASSICAL_MAJOR_PROFILE, nominalAge: 0 } }).status,
                'NOT_APPLIED',
            );
            assert.equal(
                modernMajorCapability(cast, { gender: item.birth.gender, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 0 } }).status,
                'not_applied',
            );

            // Pre-Cuc (cuc - 1), first valid (cuc), last valid (cuc + 119), post-12th (cuc + 120)
            const pre = evalTemporal(item.birth, { ...VIEW_2026, nominalAge: item.cuc - 1 });
            assert.equal(pre.dv5Parallel.daiVanBoundsStatus, 'BEFORE_FIRST_PERIOD_PRE_CUC');
            assert.equal(pre.dv5Parallel.dv1Candidate.branchId, null);
            assert.equal(pre.dv5Parallel.dv4Candidate.branchId, null);

            const first = evalTemporal(item.birth, { ...VIEW_2026, nominalAge: item.cuc });
            assert.equal(first.dv5Parallel.daiVanBoundsStatus, 'IN_RANGE');
            assert.equal(first.dv5Parallel.dv1Candidate.periodIndex, 0);
            assert.equal(first.dv5Parallel.dv4Candidate.periodIndex, 0);
            assert.equal(first.dv5Parallel.dv1Candidate.startAge, item.cuc);
            assert.equal(first.dv5Parallel.dv4Candidate.startAge, item.cuc);

            const last = evalTemporal(item.birth, { ...VIEW_2026, nominalAge: item.cuc + 119 });
            assert.equal(last.dv5Parallel.daiVanBoundsStatus, 'IN_RANGE');
            assert.equal(last.dv5Parallel.dv1Candidate.periodIndex, 11);
            assert.equal(last.dv5Parallel.dv4Candidate.periodIndex, 11);
            assert.equal(last.dv5Parallel.dv1Candidate.endAge, item.cuc + 119);
            assert.equal(last.dv5Parallel.dv4Candidate.endAge, item.cuc + 119);

            const post = evalTemporal(item.birth, { ...VIEW_2026, nominalAge: item.cuc + 120 });
            assert.equal(post.dv5Parallel.daiVanBoundsStatus, 'AFTER_LAST_PERIOD_POST_12TH_DECADE');
            assert.equal(post.dv5Parallel.dv1Candidate.branchId, null);
            assert.equal(post.dv5Parallel.dv4Candidate.branchId, null);
        }
        assert.deepEqual([...seenCucs].sort((a, b) => a - b), [2, 3, 4, 5, 6]);

        // Explicit Cuc 6 age 125 (in-range 12th decade) vs age 126 (post-12th / out of modern 1..125 cap)
        const cuc6Birth = { year: 1970, month: 6, day: 15, hour: 10, gender: 1 };
        const cuc6Cast = castLocalChart(cuc6Birth).normalizedChart;
        assert.equal(cuc6Cast.cuc.number, 6);
        const age125 = evalTemporal(cuc6Birth, { ...VIEW_2026, nominalAge: 125 });
        assert.equal(age125.dv5Parallel.daiVanBoundsStatus, 'IN_RANGE');
        assert.equal(age125.dv5Parallel.dv1Candidate.periodIndex, 11);
        assert.equal(age125.dv5Parallel.dv1Candidate.startAge, 116);
        assert.equal(age125.dv5Parallel.dv1Candidate.endAge, 125);
        assert.equal(age125.dv5Parallel.dv4Candidate.periodIndex, 11);
        assert.equal(age125.dv5Parallel.dv4Candidate.endAge, 125);
        assert.equal(
            modernMajorCapability(cuc6Cast, { gender: 1, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 125 } }).status,
            'branch_placed',
        );
        const age126 = evalTemporal(cuc6Birth, { ...VIEW_2026, nominalAge: 126 });
        assert.equal(age126.dv5Parallel.daiVanBoundsStatus, 'AFTER_LAST_PERIOD_POST_12TH_DECADE');
        assert.equal(age126.dv5Parallel.dv1Candidate.branchId, null);
        assert.equal(age126.dv5Parallel.dv4Candidate.branchId, null);
        assert.equal(
            modernMajorCapability(cuc6Cast, { gender: 1, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 126 } }).reason,
            'invalid_major_period',
        );

        // Supported range edges: 1960-01-01 & 2199-12-31 succeed; 1959-12-31 & 2200-01-01 fail closed OUTSIDE_PRODUCT_RANGE
        const minEdge = evalTemporal({ year: 1960, month: 1, day: 1, hour: 10, gender: 1 }, VIEW_2026);
        assert.equal(minEdge.ok, true);
        assert.equal(evalPublic({ year: 1960, month: 1, day: 1, hour: 10, gender: 1 }, VIEW_2026).held, false);

        for (const outDate of [{ year: 1959, month: 12, day: 31 }, { year: 2200, month: 1, day: 1 }]) {
            assert.equal(convertB3(outDate).ok, false);
            const outBirth = evalTemporal({ ...outDate, hour: 10, gender: 1 }, VIEW_2026);
            assert.equal(outBirth.ok, false);
            assert.equal(outBirth.status, 'BLOCKED');
            assert.equal(outBirth.reasonCode, 'OUTSIDE_PRODUCT_RANGE');

            const outView = evalTemporal(BIRTH_1970, { date: outDate, timezone: 'Asia/Ho_Chi_Minh' });
            assert.equal(outView.ok, false);
            assert.equal(outView.status, 'BLOCKED');
            assert.equal(outView.reasonCode, 'OUTSIDE_PRODUCT_RANGE');
        }

        // Exact leap day 15 (held) vs leap day 16 (open) transition for both natal and view dates
        const leap15Date = { year: 2023, month: 4, day: 5 };
        const leap16Date = { year: 2023, month: 4, day: 6 };
        const conv16 = convertB3(leap16Date);
        assert.equal(conv16.ok, true);
        assert.equal(conv16.lunar.isLeapMonth, true);
        assert.equal(conv16.lunar.lunarDay, 16);

        const natalLeap15Pub = evalPublic({ ...leap15Date, hour: 10, gender: 1 }, VIEW_2026);
        assert.equal(natalLeap15Pub.held, true);
        assert.ok(natalLeap15Pub.reasonCodes.includes('LEAP_MONTH_DAY15_SPLIT_CONFLICT'));
        assert.ok(natalLeap15Pub.reasonCodes.includes('LEAP_MONTH_DAY_LE_15_HOLD'));

        const natalLeap16Env = evalTemporal({ ...leap16Date, hour: 10, gender: 1 }, { ...VIEW_2026, nominalAge: 10 });
        assert.equal(natalLeap16Env.ok, true);
        assert.equal(natalLeap16Env.dv5Parallel.dv1Candidate.status, 'SUPPORTED_WITH_CONVENTION');
        assert.equal(natalLeap16Env.dv5Parallel.dv4Candidate.status, 'SUPPORTED_CANDIDATE');
        const natalLeap16Pub = evalPublic({ ...leap16Date, hour: 10, gender: 1 }, { ...VIEW_2026, nominalAge: 10 });
        assert.equal(natalLeap16Pub.held, false);
        assert.deepEqual(natalLeap16Pub.reasonCodes, []);

        const viewLeap15Pub = evalPublic(BIRTH_1970, { date: leap15Date, timezone: 'Asia/Ho_Chi_Minh' });
        assert.equal(viewLeap15Pub.held, true);
        assert.ok(viewLeap15Pub.reasonCodes.includes('VIEW_LEAP_MONTH_DAY_LE_15_HOLD'));
        const viewLeap16Pub = evalPublic(BIRTH_1970, { date: leap16Date, timezone: 'Asia/Ho_Chi_Minh' });
        assert.equal(viewLeap16Pub.held, false);
        assert.deepEqual(viewLeap16Pub.reasonCodes, []);
    });

    it('P8E-02 & P8E-03: explicit DV-1 vs DV-4 profiles, Tieu Han / Luu Nien FE-BE parity, natal invariance, and view-only hold preservation over HTTP', async () => {
        const realLog = console.log;
        const realError = console.error;
        console.log = () => {};
        console.error = () => {};
        const app = createApp({ publicRateLimit: { limit: 100000, windowMs: 60000 } });
        const server = await new Promise((resolve) => {
            const s = app.listen(0, '127.0.0.1', () => resolve(s));
        });
        const base = `http://127.0.0.1:${server.address().port}`;
        const post = async (route, body) => {
            const res = await fetch(base + route, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            return { status: res.status, json: await res.json() };
        };

        try {
            const birth = { year: 1990, month: 6, day: 15, hour: 8, gender: 1 };
            const genRes = await post('/api/charts/generate', birth);
            assert.equal(genRes.status, 200);
            const baselineChartJson = JSON.stringify(genRes.json.normalizedChart);

            // 1. P8E-02: Strict natal invariance across viewing years, nominal ages, and analyze temporal options
            const synth2026 = await post('/api/v3/structural-synthesis', { birth, view: { year: 2026, month: 6, day: 15, nominalAge: 37 } });
            const synth2035 = await post('/api/v3/structural-synthesis', { birth, view: { year: 2035, month: 6, day: 15, nominalAge: 46 } });
            const synthPreCuc = await post('/api/v3/structural-synthesis', { birth, view: { year: 1991, month: 6, day: 15, nominalAge: 2 } });
            for (const r of [synth2026, synth2035, synthPreCuc]) {
                assert.equal(r.status, 200);
                assert.equal(r.json.held, false);
                assert.equal(r.json.d4Summary.availability, 'released');
                assert.equal(r.json.d5Menh.held, false);
                assert.equal(validatePublicStructuralResponse(r.json).ok, true);
            }
            assert.equal(JSON.stringify(synth2026.json.d4Summary), JSON.stringify(synth2035.json.d4Summary));
            assert.equal(JSON.stringify(synth2026.json.d4Summary), JSON.stringify(synthPreCuc.json.d4Summary));
            assert.equal(JSON.stringify(synth2026.json.d5Menh), JSON.stringify(synth2035.json.d5Menh));
            assert.equal(JSON.stringify(synth2026.json.d5Menh), JSON.stringify(synthPreCuc.json.d5Menh));
            assert.notEqual(synth2026.json.d7Temporal.luuThaiTue.yearBranch, synth2035.json.d7Temporal.luuThaiTue.yearBranch);
            assert.equal(synth2026.json.d7Temporal.dv5Parallel.winner, null);
            assert.equal(synth2026.json.d7Temporal.dv5Parallel.dv1Candidate.profileId, CLASSICAL_MAJOR_PROFILE);
            assert.equal(synth2026.json.d7Temporal.dv5Parallel.dv4Candidate.profileId, MODERN_MAJOR_PROFILE);
            assert.equal(synth2026.json.d7Temporal.dv5Parallel.dv1VsDv4AgreeOnBranch, false);

            // Analyze route: adding explicit majorPeriod / minorPeriod / viewYearBranch leaves natal statements byte-identical
            const analyzeBase = await post('/api/interpretations/analyze', birth);
            const analyzeWithPeriods = await post('/api/interpretations/analyze', {
                ...birth,
                viewYearBranch: 'Ngọ',
                majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 37 },
                minorPeriod: { profile: 'iztro-pinned-age1-sex-triad', nominalAge: 37 },
            });
            assert.equal(analyzeBase.status, 200);
            assert.equal(analyzeWithPeriods.status, 200);
            assert.equal(JSON.stringify(analyzeBase.json.statements), JSON.stringify(analyzeWithPeriods.json.statements));
            assert.equal(analyzeBase.json.time.capabilities.dai_han_modern.status, 'not_applied');
            assert.equal(analyzeBase.json.time.capabilities.tieu_han_modern.status, 'not_applied');
            assert.equal(analyzeBase.json.time.capabilities.tieu_han.status, 'blocked');
            assert.equal(analyzeWithPeriods.json.time.capabilities.tieu_han_modern.status, 'branch_placed');
            assert.equal(analyzeWithPeriods.json.time.capabilities.tieu_han_modern.publicFortune, false);
            assert.equal(analyzeWithPeriods.json.time.capabilities.tieu_han_modern.interpretation, null);
            assert.equal(analyzeWithPeriods.json.time.capabilities.dai_han_modern.branch, synth2026.json.d7Temporal.dv5Parallel.dv4Candidate.branchName);
            const localChart = castLocalChart({ ...birth, name: '' }).normalizedChart;
            assert.equal(JSON.stringify(localChart.palaces), JSON.stringify(genRes.json.normalizedChart.palaces));
            assert.equal(JSON.stringify(localChart.byStarId), JSON.stringify(genRes.json.normalizedChart.byStarId));
            assert.equal(JSON.stringify(genRes.json.normalizedChart), baselineChartJson);

            // 2. P8E-03: Backend d7Temporal Luu Thai Tue vs Frontend Layer 10 buildTemporalDisplayModel parity across years
            const feChart = mapChart(genRes.json);
            for (const [viewYear, expectedAge] of [[2024, 35], [2026, 37], [2031, 42]]) {
                const beRes = await post('/api/v3/structural-synthesis', {
                    birth,
                    view: { year: viewYear, month: 6, day: 15, nominalAge: expectedAge },
                });
                const feModel = buildTemporalDisplayModel(
                    feChart,
                    '',
                    genRes.json.calendar,
                    genRes.json.lunarInfo,
                    birth,
                    { viewYear, nominalAge: expectedAge },
                );
                assert.equal(beRes.json.d7Temporal.held, false);
                assert.equal(feModel.calendarUncertainty.hasUncertainty, false);
                assert.equal(feModel.luuThaiTue.branch, beRes.json.d7Temporal.luuThaiTue.yearBranch);
                assert.equal(feModel.luuThaiTue.position, beRes.json.d7Temporal.luuThaiTue.branchId);
                assert.equal(feModel.tieuVan.held, true);
                assert.equal(feModel.tieuVan.status, beRes.json.d7Temporal.tieuVanHold.status);
                const activeRow = feModel.daiVanParallel.comparisonRows[feModel.ageLookup.activePeriodIndex];
                assert.equal(activeRow.dv1Classical.position, beRes.json.d7Temporal.dv5Parallel.dv1Candidate.branchId);
                assert.equal(activeRow.dv1Classical.branchName, beRes.json.d7Temporal.dv5Parallel.dv1Candidate.branchName);
                assert.equal(activeRow.dv4Modern.position, beRes.json.d7Temporal.dv5Parallel.dv4Candidate.branchId);
                assert.equal(activeRow.dv4Modern.branchName, beRes.json.d7Temporal.dv5Parallel.dv4Candidate.branchName);
            }

            // Missing inputs never infer an active period or year branch on FE Layer 10
            const feEmpty = buildTemporalDisplayModel(feChart, '', genRes.json.calendar, genRes.json.lunarInfo, birth, {});
            assert.equal(feEmpty.luuThaiTue, null);
            assert.equal(feEmpty.ageLookup.status, 'NOT_SELECTED');
            assert.equal(feEmpty.ageLookup.activePeriodIndex, null);

            // 3. P8E-03 & P8E-05: View-only holds strictly preserve natal d4Summary & d5Menh while failing closed d7Temporal
            const viewOnlyHoldMatrix = [
                { label: 'view leap day 10', birth, cleanView: { year: 2026, month: 6, day: 15 }, heldView: { year: 2023, month: 3, day: 31 }, expectedReason: 'VIEW_LEAP_MONTH_DAY_LE_15_HOLD' },
                { label: 'view leap day 15', birth, cleanView: { year: 2026, month: 6, day: 15 }, heldView: { year: 2023, month: 4, day: 5 }, expectedReason: 'VIEW_LEAP_MONTH_DAY15_SPLIT_CONFLICT' },
                { label: 'view E-4b window', birth, cleanView: { year: 2026, month: 6, day: 15 }, heldView: { year: 2024, month: 2, day: 8 }, expectedReason: 'E4B_TET_VS_LAP_XUAN_HOLD' },
                { label: 'view 1984 divergent', birth: BIRTH_1970, cleanView: { year: 2026, month: 6, day: 15 }, heldView: { year: 1984, month: 6, day: 15 }, expectedReason: 'CALENDAR_1984_UTC7_VS_UTC8_HOLD' },
                { label: 'view month boundary uncertain', birth: { year: 1965, month: 6, day: 15, hour: 8, gender: 1 }, cleanView: { year: 2026, month: 6, day: 15 }, heldView: { year: 1967, month: 7, day: 7 }, expectedReason: 'VIEW_CALENDAR_CERTAINTY_NOT_COMPUTED' },
                { label: 'view lunar year uncertain', birth, cleanView: { year: 2026, month: 6, day: 15 }, heldView: { year: 2117, month: 2, day: 1 }, expectedReason: 'VIEW_CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN' },
                { label: 'view precedes birth', birth: { year: 2050, month: 6, day: 15, hour: 8, gender: 1 }, cleanView: { year: 2060, month: 6, day: 15 }, heldView: undefined, expectedReason: 'VIEW_PRECEDES_BIRTH_DATE' },
            ];
            for (const tc of viewOnlyHoldMatrix) {
                const cleanRes = await post('/api/v3/structural-synthesis', { birth: tc.birth, view: tc.cleanView });
                const heldReq = tc.heldView === undefined ? { birth: tc.birth } : { birth: tc.birth, view: tc.heldView };
                const heldRes = await post('/api/v3/structural-synthesis', heldReq);
                assert.equal(cleanRes.status, 200, tc.label);
                assert.equal(heldRes.status, 200, tc.label);
                assert.equal(cleanRes.json.held, false, tc.label);
                assert.equal(heldRes.json.held, true, tc.label);
                assert.ok(heldRes.json.holdReasons.includes(tc.expectedReason), `${tc.label}: ${JSON.stringify(heldRes.json.holdReasons)}`);
                assert.equal(cleanRes.json.holdScope, 'NONE', tc.label);
                assert.equal(heldRes.json.holdScope, 'VIEW_ONLY', tc.label);
                assert.equal(heldRes.json.d4Summary.availability, 'released', `${tc.label}: preserve natal d4Summary`);
                assert.deepEqual(heldRes.json.d4Summary.summary, cleanRes.json.d4Summary.summary, `${tc.label}: byte-identical d4Summary.summary`);
                for (const natalThemeId of ['personality_behavior', 'career_development', 'financial_tendencies', 'relationships_family', 'social_interactions', 'strengths_vulnerabilities']) {
                    assert.deepEqual(
                        heldRes.json.d4Summary.sevenThemes.themesById[natalThemeId],
                        cleanRes.json.d4Summary.sevenThemes.themesById[natalThemeId],
                        `${tc.label}: byte-identical natal theme ${natalThemeId}`,
                    );
                }
                assert.equal(heldRes.json.d4Summary.sevenThemes.themesById.life_period_tendencies.viewOnlyTemporalHold, true, tc.label);
                assert.equal(heldRes.json.d4Summary.sevenThemes.themesById.life_period_tendencies.status, 'VIEW_ONLY_TEMPORAL_HOLD', tc.label);
                assert.equal(heldRes.json.d5Menh.authorityActive, true, `${tc.label}: preserve natal d5Menh`);
                assert.deepEqual(heldRes.json.d5Menh, cleanRes.json.d5Menh, `${tc.label}: byte-identical d5Menh`);
                assert.equal(heldRes.json.d7Temporal.held, true, tc.label);
                assert.equal(heldRes.json.d7Temporal.luuThaiTue, null, tc.label);
                assert.equal(heldRes.json.d7Temporal.dv5Parallel, null, tc.label);
                assert.equal(validatePublicStructuralResponse(heldRes.json).ok, true, tc.label);
            }
        } finally {
            await new Promise((resolve) => server.close(resolve));
            console.log = realLog;
            console.error = realError;
        }
    });

    it('P8E-04: locks all 10 filtered temporal surfaces, null decadeStem across all 10 stems, and zero leaked temporal Tu Hoa or predictions', () => {
        const expected10Surfaces = [
            'ANNUAL_THIEN_MA_T1',
            'P7_T05',
            'ANNUAL_THIEN_DUC_NGUYET_DUC',
            'DAI_VAN_TU_HOA',
            'ANNUAL_TU_HOA',
            'T1_ANNUAL_LUU_BRANCH_IDS',
            'CAT3E_DAU_QUAN_11_PALACES',
            'NGUYET_HAN',
            'DONG_HAN_CHILDHOOD',
            'GENERIC_LUU_NIEN',
        ];
        assert.equal(TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES.length, 10);
        assert.deepEqual([...TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES], expected10Surfaces);

        const disputedStemNames = new Set(['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý']);
        for (const entry of ALL_TEN_STEM_BIRTHS) {
            const env = evalTemporal(entry.birth, { ...VIEW_2026, nominalAge: 35 });
            const pub = evalPublic(entry.birth, { ...VIEW_2026, nominalAge: 35 });
            assert.equal(env.ok, true, entry.stemName);
            assert.equal(pub.held, false, entry.stemName);
            assert.equal(env.natalAnchor.yearStem, entry.stemName);
            assert.deepEqual(env.filteredOutSurfaces, expected10Surfaces);
            assert.deepEqual(pub.filteredOutSurfaces, expected10Surfaces);

            // Both DV-1 and DV-4 must always withhold decade stem & non-natal Tu Hoa across all 10 stems
            for (const surface of [env, pub]) {
                assert.equal(surface.dv5Parallel.dv1Candidate.decadeStem, null, `${entry.stemName} dv1 decadeStem`);
                assert.equal(surface.dv5Parallel.dv4Candidate.decadeStem, null, `${entry.stemName} dv4 decadeStem`);
                assert.equal(surface.dv5Parallel.dv1Candidate.decadeTuHoaStatus, 'WITHHELD_NON_NATAL_L10');
                assert.equal(surface.dv5Parallel.dv4Candidate.decadeTuHoaStatus, 'WITHHELD_NON_NATAL_L10');
                assert.equal(surface.nguyetHanHold.status, 'BLOCKED');
                assert.equal(surface.dauQuanHold.status, 'BLOCKED');
                assert.equal(surface.tieuVanHold.status, 'WITHHELD_NOT_ADOPTED');
                assert.equal(surface.interpretation, null);
                assert.equal(surface.publication, 'WITHHELD');
                assert.equal(surface.datedEventProblemsCount, 0);
                assert.deepEqual(findDatedEventProblems(surface), []);
                assert.equal(JSON.stringify(surface).includes('generalTuHoaLibrary'), false);
            }

            // Disputed natal stems keep disputed slots gated while non-natal Tu Hoa stays strictly WITHHELD
            const natalTuHoa = env.temporalAssessment.natalBaseline.natalTuHoaSummary;
            assert.equal(natalTuHoa.timing, 'NATAL');
            assert.equal(natalTuHoa.nonNatalStatus, 'WITHHELD');
            assert.equal(natalTuHoa.disputedSlotCount > 0, disputedStemNames.has(entry.stemName), entry.stemName);
        }
    });

    it('SEC-01 & SEC-02: unknown, empty, or unattributed d7Temporal hold reasons fail closed to natalHeld and guard blocks held responses with leaked temporal pointers', async () => {
        // Bare unattributed codes must NOT be in the strict VIEW_ONLY_HOLD_REASON_CODES allowlist
        assert.equal(VIEW_ONLY_HOLD_REASON_CODES.has('CALENDAR_1984_UTC7_VS_UTC8_HOLD'), false);
        assert.equal(VIEW_ONLY_HOLD_REASON_CODES.has('E4B_TET_VS_LAP_XUAN_HOLD'), false);
        assert.equal(VIEW_ONLY_HOLD_REASON_CODES.has('TEMPORAL_SURFACE_HELD'), false);
        assert.equal(VIEW_ONLY_HOLD_REASON_CODES.has('VIEW_LEAP_MONTH_DAY_LE_15_HOLD'), true);
        assert.equal(VIEW_ONLY_HOLD_REASON_CODES.has('VIEW_PRECEDES_BIRTH_DATE'), true);

        const realLog = console.log;
        const realError = console.error;
        console.log = () => {};
        console.error = () => {};

        const cleanBirth = { year: 1990, month: 6, day: 15, hour: 8, gender: 1 };
        const cleanView = { year: 2026, month: 6, day: 15 };
        const makeHeldTemporal = (reasonCodes, overrides = {}) => ({
            schema: 'b3.public.temporal-surface/1',
            scoring: 'NONE',
            netting: false,
            winner: null,
            winnerProfileId: null,
            publication: 'WITHHELD',
            publicRelease: 'WITHHELD',
            held: true,
            availability: 'withheld',
            reasonCodes,
            luuThaiTue: null,
            dv5Parallel: null,
            ...overrides,
        });

        const failClosedCases = [
            { label: 'unknown future d7 reason', reasonCodes: ['UNKNOWN_FUTURE_HOLD_CODE'], expectedReason: 'UNKNOWN_FUTURE_HOLD_CODE' },
            { label: 'empty d7 reasonCodes', reasonCodes: [], expectedReason: 'TEMPORAL_SURFACE_HELD' },
            { label: 'unattributed bare 1984 code on non-1984 view', reasonCodes: ['CALENDAR_1984_UTC7_VS_UTC8_HOLD'], expectedReason: 'CALENDAR_1984_UTC7_VS_UTC8_HOLD' },
            { label: 'unattributed bare E-4b code on non-E-4b view', reasonCodes: ['E4B_TET_VS_LAP_XUAN_HOLD'], expectedReason: 'E4B_TET_VS_LAP_XUAN_HOLD' },
            { label: 'mixed allowlisted view + unknown reason', reasonCodes: ['VIEW_LEAP_MONTH_DAY_LE_15_HOLD', 'UNATTRIBUTED_INTERNAL_HOLD'], expectedReason: 'UNATTRIBUTED_INTERNAL_HOLD' },
        ];

        try {
            for (const tc of failClosedCases) {
                const app = createApp({
                    publicRateLimit: { limit: 1000, windowMs: 60000 },
                    structuralSynthesis: {
                        authority: AUTHORITY,
                        evaluateTemporalSurface: () => makeHeldTemporal(tc.reasonCodes),
                    },
                });
                const srv = await new Promise((resolve) => {
                    const s = app.listen(0, '127.0.0.1', () => resolve(s));
                });
                try {
                    const res = await fetch(`http://127.0.0.1:${srv.address().port}/api/v3/structural-synthesis`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ birth: cleanBirth, view: cleanView }),
                    });
                    const body = await res.json();
                    assert.equal(res.status, 200, tc.label);
                    assert.equal(body.held, true, tc.label);
                    assert.equal(body.availability, 'not_evaluable', tc.label);
                    assert.ok(body.holdReasons.includes(tc.expectedReason), `${tc.label}: ${JSON.stringify(body.holdReasons)}`);
                    // Must fail closed for d4Summary and d5Menh (never default to view-only!)
                    assert.equal(body.d4Summary.availability, 'withheld', `${tc.label}: d4Summary must be withheld`);
                    assert.equal(body.d5Menh.held, true, `${tc.label}: d5Menh must be held`);
                    assert.equal(body.d7Temporal.held, true, tc.label);
                    assert.equal(body.d7Temporal.luuThaiTue, null, tc.label);
                    assert.equal(body.d7Temporal.dv5Parallel, null, tc.label);
                    assert.equal(validatePublicStructuralResponse(body).ok, true, tc.label);
                } finally {
                    await new Promise((resolve) => srv.close(resolve));
                }
            }

            // SEC-02 HTTP guard check: if a held response leaks non-null luuThaiTue/dv5Parallel or held:false, route returns 500 PUBLIC_RESPONSE_GUARD_FAILED
            const leakyApp = createApp({
                publicRateLimit: { limit: 1000, windowMs: 60000 },
                structuralSynthesis: {
                    authority: AUTHORITY,
                    evaluateTemporalSurface: () => makeHeldTemporal(['UNKNOWN_FUTURE_HOLD_CODE'], {
                        luuThaiTue: { branchId: 7, yearBranch: 'Ngọ' },
                    }),
                },
            });
            const leakySrv = await new Promise((resolve) => {
                const s = leakyApp.listen(0, '127.0.0.1', () => resolve(s));
            });
            try {
                const res = await fetch(`http://127.0.0.1:${leakySrv.address().port}/api/v3/structural-synthesis`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ birth: cleanBirth, view: cleanView }),
                });
                const body = await res.json();
                assert.equal(res.status, 500);
                assert.equal(body.code, 'PUBLIC_RESPONSE_GUARD_FAILED');
            } finally {
                await new Promise((resolve) => leakySrv.close(resolve));
            }
        } finally {
            console.log = realLog;
            console.error = realError;
        }
    });
});
