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
import { CLASSICAL_MAJOR_PROFILE, classicalMajorCapability } from '../src/time/classicalMajor.js';
import { MODERN_MAJOR_PROFILE, modernMajorCapability } from '../src/time/modernMajor.js';
import {
    TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES,
    buildSharedTemporalIntelligenceEnvelope,
    classifyTetVsLapXuanWindow as classifyTetVsLapXuanBackend,
    evaluatePublicTemporalDisplaySurface,
} from '../src/time/sharedTemporalDisplay.js';
import { timeOverlay } from '../src/time/timeEngine.js';
import {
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
            assert.equal(birthReasons.includes(D7_NOT_ADOPTED_CODE), true, `${label} as birth D7 hold tracked separately`);
            assert.equal(
                birthReasons.filter((r) => r !== D7_NOT_ADOPTED_CODE).includes(EXPECTED_1984_HOLD_CODE),
                d.divergent,
                `${label} as birth 1984 hold independent of D7_ASSESS_V1_NOT_ADOPTED`,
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
            assert.equal(viewReasons.includes(D7_NOT_ADOPTED_CODE), true, `${label} as view D7 hold tracked separately`);
            assert.equal(
                viewReasons.filter((r) => r !== D7_NOT_ADOPTED_CODE).includes(EXPECTED_1984_HOLD_CODE),
                d.divergent,
                `${label} as view 1984 hold independent of D7_ASSESS_V1_NOT_ADOPTED`,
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
