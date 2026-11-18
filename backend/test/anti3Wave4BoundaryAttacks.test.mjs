// Independent Adversarial QA — Phase 1 Boundary & Governance Attack Suite (Wave 4 / Layer 1-3 Surfaces).
// Challenges B3 calendar boundaries, D-3 Tứ Hóa conflict cells, D-5 VCD borrowing/occupancy isolation,
// and D-2 / D-7 authority-spoofing resistance. Zero wall-clock timing assertions.
import test from 'node:test';
import assert from 'node:assert/strict';

import {
    buildHostileJsPayloads,
    buildSpoofedAuthorityPayloads,
    FORBIDDEN_EVALUATIVE_KEY_REGEX,
    assertZeroEvaluativeOrProseLeak,
    snapshotDeepClone,
    assertUnmutated,
} from './helpers/anti3AdversarialPayloads.mjs';

import { snapshotData } from '../src/knowledge/semantics/plainSnapshot.js';
import { convertB3, isB3LunarYearUncertain } from '../src/calendar/b3Calendar.js';
import { b3TetDate } from '../src/calendar/b3TetDate.js';
import { resolveDate } from '../src/calendar/calendarProfiles.js';
import { classifyViewDate } from '../src/time/calendarEvidence.js';
import { validateChartInput, DATE_OUT_OF_SUPPORTED_RANGE } from '../src/engine/chartInput.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { resolveAnSaoMonth } from '../src/engine/tuviRules.mjs';
import { getStarById } from '../src/engine/starCatalog.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { prepareTemporalNatal } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import {
    prepareTemporalEvaluationNatal,
    buildTemporalEvaluation,
    TEMPORAL_CONVENTIONS,
    TEMPORAL_EVALUATION_REQUEST_VERSION,
} from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    prepareTemporalClauseDefinition,
    validateTemporalClauseDefinition,
} from '../src/knowledge/semantics/interpretationV3/temporalClauseContract.js';
import {
    D3_PROFILE_ORDER,
    DK,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    profilePinsProblem,
    profileSetIdentity,
    runtimeCastingProblem,
    carriersByProfile,
    profileCells,
    unassignedCellGuard,
    createD3Hook,
} from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
    TU_HOA_SLOTS,
    TU_HOA_STEMS,
    tuHoaCarrier,
} from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import rawTuHoaProfiles from '../src/knowledge/tuHoa/profiles.v1.json' with { type: 'json' };
import rawTuHoaMap from '../src/data/tuHoaMap.json' with { type: 'json' };
import {
    d5S1Trigger,
    d5BorrowingEvidence,
    d5PalaceEvidence,
} from '../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import {
    applyD2Policy,
    d2UnitEligibility,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { d245Authority } from '../src/knowledge/semantics/domainContracts/d245Contracts.js';
import {
    d7ConventionAdoption,
    D7_WAVE2_BOUNDARY_LOCKS,
} from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';

const FUNCTIONS_12 = Object.freeze([
    'menh',
    'phu_mau',
    'phuc_duc',
    'dien_trach',
    'quan_loc',
    'no_boc',
    'thien_di',
    'tat_ach',
    'tai_bach',
    'tu_tuc',
    'phu_the',
    'huynh_de',
]);

const MAJOR_14 = Object.freeze([
    'tu_vi',
    'thien_phu',
    'thai_duong',
    'vu_khuc',
    'thien_dong',
    'liem_trinh',
    'thai_am',
    'tham_lang',
    'cu_mon',
    'thien_tuong',
    'thien_co',
    'thien_luong',
    'that_sat',
    'pha_quan',
]);

function makeCatalogStar(starId) {
    const entry = getStarById(starId);
    assert.ok(entry, `unknown starId ${starId}`);
    return { starId, category: entry.category };
}

function buildControlledD5Chart({ avoid = ['tu_tuc'], extra = {}, drop = [], duplicateMajors = [] } = {}) {
    const palaces = FUNCTIONS_12.map((functionId, idx) => ({
        id: String(idx + 1),
        functionId,
        branchId: idx + 1,
        stars: [],
    }));
    const targets = palaces.filter((p) => !avoid.includes(p.functionId));
    const majors = [...MAJOR_14.filter((id) => !drop.includes(id)), ...duplicateMajors];
    majors.forEach((id, idx) => {
        targets[idx % targets.length].stars.push(makeCatalogStar(id));
    });
    for (const [fid, items] of Object.entries(extra)) {
        const palace = palaces.find((p) => p.functionId === fid);
        assert.ok(palace, `missing palace ${fid}`);
        for (const item of items) {
            palace.stars.push(typeof item === 'string' ? makeCatalogStar(item) : item);
        }
    }
    const byStarId = {};
    for (const p of palaces) {
        for (const s of p.stars) {
            if (typeof s?.starId === 'string') {
                (byStarId[s.starId] ??= []).push({ palaceId: p.id, branchId: p.branchId });
            }
        }
    }
    return { palaces, byStarId };
}

function committedNatal(input) {
    const cast = castLocalChart(input);
    const digest = chartDigest(cast.normalizedChart);
    const prepared = prepareTemporalEvaluationNatal({
        input,
        chartDigest: digest,
        profile: LOCAL_PROFILE,
    });
    assert.equal(prepared.valid, true, `expected valid natal preparation for ${JSON.stringify(input)}`);
    return { cast, digest, handle: prepared.handle };
}

function temporalEvalRequest({
    year = 2026,
    month = 6,
    day = 15,
    nominalAge = 37,
    yearBoundary = 'lunar_new_year',
    ageConvention = 'caller_supplied_nominal_age',
} = {}) {
    return {
        schemaVersion: TEMPORAL_EVALUATION_REQUEST_VERSION,
        view: {
            date: { year, month, day },
            timezone: 'Asia/Ho_Chi_Minh',
        },
        conventions: {
            yearBoundary,
            ageConvention,
        },
        ...(nominalAge === null ? {} : { nominalAge }),
    };
}

test('Adversarial helper contracts: hostile JS/AST payloads fail closed across Layer 1-3 snapshot/casting/temporal gates with zero traps or prototype pollution', () => {
    const hostile = buildHostileJsPayloads();
    assert.equal(hostile.payloads.length, 11);

    // 1. Descriptor-safe snapshot & temporal preparation/validation gates must NEVER invoke caller getters or Proxy traps.
    for (const [name, payload] of Object.entries(hostile.byId)) {
        const snap = snapshotData(payload, { nodes: 64, depth: 8, keys: 32, string: 256 });
        if (name === 'protoPollution' || name === 'constructorProtoPollution' || name === 'throwingGetter' ||
            name === 'throwingProxy' || name === 'circularSelf' || name === 'depth45Object' ||
            name === 'astDepth9Bomb' || name === 'astNodes65Bomb' || name === 'sparseArray3' ||
            name === 'nonFiniteNumeric' || name === 'bigIntFields') {
            assert.equal(snap.ok, false, `snapshotData({nodes:64,depth:8}) must reject ${name}`);
        }
        assert.equal(prepareTemporalNatal(payload).valid, false, `prepareTemporalNatal must reject ${name}`);
        assert.equal(prepareTemporalEvaluationNatal(payload).valid, false, `prepareTemporalEvaluationNatal must reject ${name}`);
        assert.deepEqual(validateTemporalClauseDefinition(payload), { valid: false }, `validateTemporalClauseDefinition must reject ${name}`);
    }
    assert.equal(hostile.getTrapCount(), 0, 'descriptor-safe gates must invoke zero getters or Proxy traps');
    hostile.assertZeroPrototypePollution();

    // Valid prepared clause definition still validates cleanly after hostile bombardment.
    const validClause = prepareTemporalClauseDefinition('P7-T01');
    assert.deepEqual(validateTemporalClauseDefinition(validClause), { valid: true });
    assertZeroEvaluativeOrProseLeak(validClause);

    // 2. Direct calendar/input validators reject non-object, NaN/Infinity/-0, BigInt, sparse, and pollution payloads without polluting prototypes.
    for (const key of ['protoPollution', 'constructorProtoPollution', 'sparseArray3', 'nonFiniteNumeric', 'bigIntFields', 'circularSelf', 'depth45Object']) {
        assert.equal(convertB3(hostile.byId[key]).ok, false, `convertB3 must reject ${key}`);
        assert.equal(validateChartInput(hostile.byId[key]).ok, false, `validateChartInput must reject ${key}`);
    }
    hostile.assertZeroPrototypePollution();

    // 3. Evaluative/scoring/prose leak scanner catches forbidden keys and tampered sentinels.
    for (const leak of [
        { score: 0.75 },
        { scoreValue: 10 },
        { netScore: -2 },
        { weight: 1.5 },
        { weightFactor: 0.4 },
        { rank: 1 },
        { percentage: 85 },
        { confidence: 0.92 },
        { probability: 0.5 },
        { polarityNetting: 'NET_POSITIVE' },
        { netPolarity: 1 },
        { auspiciousScore: 3 },
        { publicProse: 'Đại cát đại lợi' },
        { proseText: 'Luận giải công khai' },
        { narrative: 'Story text' },
        { prose: { items: ['leaked temporal reading'] } },
        { interpretation: { state: 'READY', content: 'leaked' } },
        { publication: 'RELEASED' },
        { publicRelease: 'RELEASED' },
    ]) {
        assert.throws(() => assertZeroEvaluativeOrProseLeak(leak), /Forbidden|Inert sentinel|Sentinel|Unauthorized|Publication|Non-empty/);
    }
    assert.equal(FORBIDDEN_EVALUATIVE_KEY_REGEX.test('palaceId'), false);
    assert.equal(FORBIDDEN_EVALUATIVE_KEY_REGEX.test('branchIndex'), false);
});

test('1a. Birth calendar boundary: leap-month day-1/day-14 vs day-15 (1984/1985/1990) in B3 calendar, an-sao month, and temporalEvaluation', () => {
    // D-7 Wave-2 boundary locks explicitly pin 1960/1984/1990 leap sensitivity and 1984 UTC+7 vs UTC+8 leap-month-10 divergence.
    assert.deepEqual(D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.leapDay15.years, [1960, 1984, 1990]);
    assert.equal(D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.leapDay15.b3Rule, 'day15');
    assert.equal(D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.utc7VsUtc8Year1984.utc8LeapMonth10, 'UNRESOLVED');

    // In 1984-11-23 (inside the 1984-11-23..1984-12-31 UTC+7 vs UTC+8 divergence span):
    // B3 UTC+7 computes regular lunar month 11 day 1 (not leap), while astro-utc8-v1 fails closed as UNRESOLVED.
    const b3Nov1984 = convertB3({ year: 1984, month: 11, day: 23 });
    assert.equal(b3Nov1984.ok, true);
    assert.equal(b3Nov1984.lunar.lunarMonth, 11);
    assert.equal(b3Nov1984.lunar.lunarDay, 1);
    assert.equal(b3Nov1984.lunar.isLeapMonth, false);
    const utc8Nov1984 = resolveDate('astro-utc8-v1', { year: 1984, month: 11, day: 23 });
    assert.equal(utc8Nov1984.status, 'UNRESOLVED');
    assert.equal(utc8Nov1984.reason, 'MONTH_NUMBERING_DEPENDS_ON_NEAR_EVENT');
    assert.equal(utc8Nov1984.lunarFull, null);

    // Under Vietnamese UTC+7, that leap month shifts to 1985 lunar month 2 (day 1 = 1985-03-21, day 15 = 1985-04-04),
    // and 1990 has leap month 5 (day 1 = 1990-06-23, day 14 = 1990-07-06, day 15 = 1990-07-07).
    assert.equal(resolveAnSaoMonth(5, 1, true), 5);
    assert.equal(resolveAnSaoMonth(5, 14, true), 5);
    assert.equal(resolveAnSaoMonth(5, 15, true), 6);
    assert.equal(resolveAnSaoMonth(12, 14, true), 12);
    assert.equal(resolveAnSaoMonth(12, 15, true), 1);

    for (const [label, day1Input, day14Input, day15Input, expectedMonth] of [
        [
            '1985 leap month 2 (shifted from 1984 UTC+8 leap 10)',
            { year: 1985, month: 3, day: 21, hour: 12, gender: 1 },
            { year: 1985, month: 4, day: 3, hour: 12, gender: 1 },
            { year: 1985, month: 4, day: 4, hour: 12, gender: 1 },
            2,
        ],
        [
            '1990 leap month 5',
            { year: 1990, month: 6, day: 23, hour: 12, gender: 1 },
            { year: 1990, month: 7, day: 6, hour: 12, gender: 1 },
            { year: 1990, month: 7, day: 7, hour: 12, gender: 1 },
            5,
        ],
    ]) {
        const n1 = committedNatal(day1Input);
        const n14 = committedNatal(day14Input);
        const n15 = committedNatal(day15Input);

        assert.equal(n1.cast.lunarInfo.isLeapMonth, true, `${label} day 1 isLeapMonth`);
        assert.equal(n1.cast.lunarInfo.lunarDay, 1);
        assert.equal(n14.cast.lunarInfo.isLeapMonth, true, `${label} day 14 isLeapMonth`);
        assert.equal(n14.cast.lunarInfo.lunarDay, 14);
        assert.equal(n15.cast.lunarInfo.isLeapMonth, true, `${label} day 15 isLeapMonth`);
        assert.equal(n15.cast.lunarInfo.lunarDay, 15);

        // Engine day-15 split: days 1..14 keep month M; day 15 advances anSaoMonth to M + 1.
        assert.equal(n1.cast.normalizedChart.anSaoMonth, expectedMonth);
        assert.equal(n14.cast.normalizedChart.anSaoMonth, expectedMonth);
        assert.equal(n15.cast.normalizedChart.anSaoMonth, expectedMonth + 1);
        assert.notEqual(n14.digest, n15.digest, `${label} day 14 vs day 15 must change natal chart digest`);

        const req = temporalEvalRequest({ year: 2026, month: 6, day: 15, nominalAge: 37 });
        const ev1 = buildTemporalEvaluation(n1.handle, req);
        const ev14 = buildTemporalEvaluation(n14.handle, req);
        const ev15 = buildTemporalEvaluation(n15.handle, req);

        // Classical Đại Vận refuses leap days 1..14 (LEAP_MONTH_NATAL_CONVENTION_CONFLICT) -> physicalBranch null.
        for (const [tag, ev] of [['day1', ev1], ['day14', ev14]]) {
            const daiVan = ev.layers.find((l) => l.layerId === 'DAI_VAN');
            const classical = daiVan.candidates.find((c) => c.sourceProfileId === 'P7-C-CLASSICAL');
            const modern = daiVan.candidates.find((c) => c.sourceProfileId === 'P7-C-IZTRO');
            assert.equal(classical.calculationStatus, 'UNSUPPORTED_CONVENTION', `${label} ${tag}`);
            assert.ok(classical.reasonCodes.includes('LEAP_MONTH_NATAL_CONVENTION_CONFLICT'), `${label} ${tag}`);
            assert.equal(classical.physicalBranch, null, `${label} ${tag}`);
            assert.equal(modern.calculationStatus, 'SUPPORTED', `${label} ${tag}`);
            assert.equal(daiVan.agreement, 'SINGLE_PROFILE', `${label} ${tag}`);
            assert.equal(daiVan.resolution, 'UNRESOLVED', `${label} ${tag}`);
            assert.equal(daiVan.resolvedBranch, null, `${label} ${tag}`);
            assertZeroEvaluativeOrProseLeak(ev);
        }

        // On day 15, classical Đại Vận computes a branch, exposing school disagreement without resolving or netting.
        const daiVan15 = ev15.layers.find((l) => l.layerId === 'DAI_VAN');
        const classical15 = daiVan15.candidates.find((c) => c.sourceProfileId === 'P7-C-CLASSICAL');
        assert.equal(classical15.calculationStatus, 'SUPPORTED', `${label} day15`);
        assert.notEqual(classical15.physicalBranch, null, `${label} day15`);
        assert.equal(daiVan15.resolution, 'UNRESOLVED', `${label} day15`);
        assert.equal(daiVan15.resolvedBranch, null, `${label} day15`);
        if ( label.includes('1990') ) {
            assert.equal(daiVan15.agreement, 'PROFILES_DISAGREE');
            assert.ok(ev15.signals.some((s) => s.kind === 'PROFILE_DISAGREEMENT' && s.layerId === 'DAI_VAN'));
        }
        assertZeroEvaluativeOrProseLeak(ev15);
    }
});

test('1b. Birth calendar boundary: solar-to-lunar Tết year-stem transition (day before Tết vs Tết day) flips canIndex, natal Tứ Hóa, and temporal viewing year', () => {
    const tetTransitions = [
        { year: 1984, prevDate: { year: 1984, month: 2, day: 1 }, tetDate: { year: 1984, month: 2, day: 2 }, prevCan: 9, tetCan: 0, prevChi: 12, tetChi: 1 },
        { year: 1990, prevDate: { year: 1990, month: 1, day: 26 }, tetDate: { year: 1990, month: 1, day: 27 }, prevCan: 5, tetCan: 6, prevChi: 6, tetChi: 7 },
        { year: 2026, prevDate: { year: 2026, month: 2, day: 16 }, tetDate: { year: 2026, month: 2, day: 17 }, prevCan: 1, tetCan: 2, prevChi: 6, tetChi: 7 },
    ];

    for (const t of tetTransitions) {
        const tetInfo = b3TetDate(t.year);
        assert.equal(tetInfo.ok, true);
        assert.deepEqual(tetInfo.date, t.tetDate);

        const prevConv = convertB3(t.prevDate);
        const tetConv = convertB3(t.tetDate);
        assert.equal(prevConv.ok, true);
        assert.equal(tetConv.ok, true);
        assert.equal(prevConv.lunar.lunarYear, t.year - 1);
        assert.equal(prevConv.lunar.lunarMonth, 12);
        assert.equal(tetConv.lunar.lunarYear, t.year);
        assert.equal(tetConv.lunar.lunarMonth, 1);
        assert.equal(tetConv.lunar.lunarDay, 1);
        assert.equal(prevConv.lunar.canIndex, t.prevCan);
        assert.equal(tetConv.lunar.canIndex, t.tetCan);
        assert.equal((prevConv.lunar.canIndex + 1) % 10, tetConv.lunar.canIndex);
        assert.equal(prevConv.lunar.chiIndex, t.prevChi);
        assert.equal(tetConv.lunar.chiIndex, t.tetChi);

        // Natal casting across Tết boundary switches birth-year stem and natal Hóa Lộc carrier.
        const prevChart = castLocalChart({ ...t.prevDate, hour: 10, gender: 1 }).normalizedChart;
        const tetChart = castLocalChart({ ...t.tetDate, hour: 10, gender: 1 }).normalizedChart;
        assert.equal(prevChart.lunar.canIndex, t.prevCan);
        assert.equal(tetChart.lunar.canIndex, t.tetCan);
        const hoaLocSource = (chart) =>
            chart.palaces.flatMap((p) => p.stars).find((s) => s.canonicalName === 'Hóa Lộc')?.association?.sourceStarId;
        assert.equal(hoaLocSource(prevChart), tuHoaCarrier('RUNTIME_ENGINE', t.prevCan, 'hoa_loc'));
        assert.equal(hoaLocSource(tetChart), tuHoaCarrier('RUNTIME_ENGINE', t.tetCan, 'hoa_loc'));
        assert.notEqual(hoaLocSource(prevChart), hoaLocSource(tetChart));
    }

    // Temporal viewing-date Tết transition (2026-02-16 Ất Tị vs 2026-02-17 Bính Ngọ) + bare civil-year rejection.
    const natal = committedNatal({ year: 1990, month: 5, day: 15, hour: 10, gender: 1 });
    const preTetEval = buildTemporalEvaluation(natal.handle, temporalEvalRequest({ year: 2026, month: 2, day: 16, nominalAge: 37 }));
    const onTetEval = buildTemporalEvaluation(natal.handle, temporalEvalRequest({ year: 2026, month: 2, day: 17, nominalAge: 37 }));
    assert.equal(preTetEval.view.viewingLunarYear, 2025);
    assert.equal(preTetEval.view.yearStem, 'Ất');
    assert.equal(preTetEval.view.yearBranch, 'Tị');
    assert.equal(onTetEval.view.viewingLunarYear, 2026);
    assert.equal(onTetEval.view.yearStem, 'Bính');
    assert.equal(onTetEval.view.yearBranch, 'Ngọ');

    assert.throws(
        () => buildTemporalEvaluation(natal.handle, {
            schemaVersion: TEMPORAL_EVALUATION_REQUEST_VERSION,
            view: { date: { year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' },
            conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'caller_supplied_nominal_age' },
        }),
        /INVALID_TEMPORAL_EVALUATION_REQUEST/
    );
});

test('1c. Birth calendar boundary: Mão (05:00-07:00) & Dậu (17:00-19:00) hour-branch transitions and Tí midnight wrap-around', () => {
    // Mão = branch 4 (hours 5, 6); Dậu = branch 10 (hours 17, 18); Tí = branch 1 (hours 23, 0).
    const expectedBranches = [
        [22, 12], // Hợi
        [23, 1],  // Tí (early/late night wrap)
        [0, 1],   // Tí
        [1, 2],   // Sửu
        [4, 3],   // Dần -> Mão lower boundary
        [5, 4],   // Mão start
        [6, 4],   // Mão end
        [7, 5],   // Thìn -> Mão upper boundary
        [16, 9],  // Thân -> Dậu lower boundary
        [17, 10], // Dậu start
        [18, 10], // Dậu end
        [19, 11], // Tuất -> Dậu upper boundary
    ];
    for (const [hour, branch] of expectedBranches) {
        assert.equal(hourBranchIndex(hour), branch, `hour ${hour} -> branch ${branch}`);
    }

    const baseDate = { year: 1990, month: 8, day: 15, gender: 1 };
    const c4 = castLocalChart({ ...baseDate, hour: 4 });
    const c5 = castLocalChart({ ...baseDate, hour: 5 });
    const c6 = castLocalChart({ ...baseDate, hour: 6 });
    const c7 = castLocalChart({ ...baseDate, hour: 7 });
    assert.notEqual(c4.normalizedChart.menhPalaceId, c5.normalizedChart.menhPalaceId, '04:00 Dần vs 05:00 Mão shifts Mệnh');
    assert.equal(c5.normalizedChart.menhPalaceId, c6.normalizedChart.menhPalaceId, '05:00 vs 06:00 stay in Mão');
    assert.notEqual(c6.normalizedChart.menhPalaceId, c7.normalizedChart.menhPalaceId, '06:00 Mão vs 07:00 Thìn shifts Mệnh');

    const c16 = castLocalChart({ ...baseDate, hour: 16 });
    const c17 = castLocalChart({ ...baseDate, hour: 17 });
    const c18 = castLocalChart({ ...baseDate, hour: 18 });
    const c19 = castLocalChart({ ...baseDate, hour: 19 });
    assert.notEqual(c16.normalizedChart.menhPalaceId, c17.normalizedChart.menhPalaceId, '16:00 Thân vs 17:00 Dậu shifts Mệnh');
    assert.equal(c17.normalizedChart.menhPalaceId, c18.normalizedChart.menhPalaceId, '17:00 vs 18:00 stay in Dậu');
    assert.notEqual(c18.normalizedChart.menhPalaceId, c19.normalizedChart.menhPalaceId, '18:00 Dậu vs 19:00 Tuất shifts Mệnh');

    // Out-of-bounds and fractional/non-integer hours fail closed at input validation.
    for (const badHour of [-1, 24, 5.5, 17.5, '05:30', NaN, Infinity, null, undefined]) {
        assert.equal(validateChartInput({ ...baseDate, hour: badHour }).ok, false, `bad hour ${String(badHour)}`);
        assert.throws(() => castLocalChart({ ...baseDate, hour: badHour }), /INVALID_BIRTH_INPUT/);
    }
});

test('1d. Birth calendar boundary: out-of-range years (1800, 1959, 2200) and 2117-02-01 lunar-year boundary uncertainty fail closed', () => {
    for (const outDate of [
        { year: 1800, month: 6, day: 15 },
        { year: 1959, month: 12, day: 31 },
        { year: 2200, month: 1, day: 1 },
    ]) {
        assert.deepEqual(convertB3(outDate), { ok: false, code: DATE_OUT_OF_SUPPORTED_RANGE });
        const validated = validateChartInput({ ...outDate, hour: 12, gender: 1 });
        assert.equal(validated.ok, false);
        assert.equal(validated.code, DATE_OUT_OF_SUPPORTED_RANGE);
        assert.deepEqual(b3TetDate(outDate.year), { ok: false, code: 'YEAR_OUT_OF_SUPPORTED_RANGE' });
        assert.equal(classifyViewDate(outDate).evidence, 'BLOCKED');
        assert.equal(classifyViewDate(outDate).reason, 'OUTSIDE_PRODUCT_RANGE');
        assert.throws(() => castLocalChart({ ...outDate, hour: 12, gender: 1 }), /INVALID_BIRTH_INPUT/);
        assert.equal(
            prepareTemporalEvaluationNatal({
                input: { ...outDate, hour: 12, gender: 1 },
                chartDigest: '0'.repeat(64),
                profile: LOCAL_PROFILE,
            }).valid,
            false
        );
    }

    // 2117-02-01: new moon is ~9.6 min past UTC+7 local midnight -> BOUNDARY_UNCERTAIN lunar year, astro-* out-of-range BLOCKED.
    const d2117 = { year: 2117, month: 2, day: 1 };
    const b32117 = convertB3(d2117);
    assert.equal(b32117.ok, true);
    assert.equal(b32117.calendar.certainty, 'BOUNDARY_UNCERTAIN');
    assert.equal(b32117.calendar.reason, 'NEW_MOON_NEAR_LOCAL_MIDNIGHT');
    assert.equal(isB3LunarYearUncertain(d2117), true);
    assert.equal(classifyViewDate(d2117).evidence, 'UNRESOLVED');
    assert.equal(classifyViewDate(d2117).reason, 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    for (const astroProfile of ['astro-utc7-v1', 'astro-utc8-v1']) {
        const res = resolveDate(astroProfile, d2117);
        assert.equal(res.status, 'BLOCKED');
        assert.equal(res.reason, 'DATE_OUTSIDE_PROFILE_RANGE');
        assert.equal(res.lunarFull, null);
    }
    const vnExp2117 = resolveDate('vn-historical-experimental-v1', d2117);
    assert.equal(vnExp2117.status, 'UNRESOLVED');
    assert.equal(vnExp2117.reason, 'MONTH_START_DE441_UNDECIDED');
    assert.equal(vnExp2117.lunarFull, null);

    // Temporal evaluation with 2117-02-01 as viewing date withholds Lưu Thái Tuế & Tiểu Vận placement and emits CALENDAR_UNCERTAINTY.
    const natal1990 = committedNatal({ year: 1990, month: 5, day: 15, hour: 12, gender: 1 });
    const viewUncertainEval = buildTemporalEvaluation(
        natal1990.handle,
        temporalEvalRequest({ year: 2117, month: 2, day: 1, nominalAge: null, ageConvention: 'lunar_year_difference_plus_one' })
    );
    const ltt = viewUncertainEval.layers.find((l) => l.layerId === 'LUU_THAI_TUE');
    assert.equal(ltt.resolution, 'NOT_EVALUABLE');
    assert.equal(ltt.resolvedBranch, null);
    assert.ok(ltt.candidates.every((c) => c.physicalBranch === null));
    assert.ok(viewUncertainEval.signals.some((s) => s.kind === 'CALENDAR_UNCERTAINTY' && s.disposition === 'AFFECTED_LAYERS_NOT_PLACED'));
    assertZeroEvaluativeOrProseLeak(viewUncertainEval);

    // Temporal evaluation with 2117-02-01 as natal birth date closes Đại Vận & Tiểu Vận period capabilities.
    const natal2117 = committedNatal({ year: 2117, month: 2, day: 1, hour: 12, gender: 1 });
    const natalUncertainEval = buildTemporalEvaluation(
        natal2117.handle,
        temporalEvalRequest({ year: 2150, month: 6, day: 15, nominalAge: 34 })
    );
    for (const lid of ['DAI_VAN', 'TIEU_VAN']) {
        const layer = natalUncertainEval.layers.find((l) => l.layerId === lid);
        assert.equal(layer.resolution, 'NOT_EVALUABLE', `${lid} on uncertain natal date`);
        assert.equal(layer.resolvedBranch, null);
        assert.ok(layer.candidates.every((c) => c.physicalBranch === null));
    }
    assertZeroEvaluativeOrProseLeak(natalUncertainEval);
});

test('2a. Tứ Hóa table conflicts: exact 4 disputed cells across 10x4 stem-slot matrix and immutable profile/tuHoaMap pins', () => {
    const profilesBefore = snapshotDeepClone(rawTuHoaProfiles);
    const mapBefore = snapshotDeepClone(rawTuHoaMap);

    assert.equal(profilePinsProblem(), null);
    const setIdentity = profileSetIdentity();
    assert.equal(setIdentity.profileSet.length, 5);
    assert.equal(setIdentity.distinctContents, 4, 'RUNTIME_ENGINE and iztro-nanpai-2f00e2ab share contentSha256');

    const disputedCells = [];
    for (let stemIndex = 0; stemIndex < 10; stemIndex += 1) {
        const cells = profileCells(stemIndex, TU_HOA_SLOTS);
        assert.equal(cells.length, 4);
        for (const cell of cells) {
            assert.equal(cell.stem, TU_HOA_STEMS[stemIndex]);
            assert.deepEqual(Object.keys(cell.byProfile), [...D3_PROFILE_ORDER]);
            if (cell.disputed) disputedCells.push(cell);
        }
    }

    assert.deepEqual(
        disputedCells.map((c) => `${c.stem}:${c.slot}`),
        ['Canh:hoa_khoa', 'Canh:hoa_ky', 'Tân:hoa_quyen', 'Nhâm:hoa_khoa']
    );

    // Pin exact profile-level conflict split for all 4 disputed B3 cells.
    assert.deepEqual(carriersByProfile(6, 'hoa_khoa'), {
        'quanshu-ming-w1-ai': 'thien_dong',
        'quanshu-qing-ws2': 'thai_am',
        't1-tan-bien-8-23': 'thai_am',
        'iztro-nanpai-2f00e2ab': 'thai_am',
        RUNTIME_ENGINE: 'thai_am',
    });
    assert.deepEqual(carriersByProfile(6, 'hoa_ky'), {
        'quanshu-ming-w1-ai': 'thien_tuong',
        'quanshu-qing-ws2': 'thien_dong',
        't1-tan-bien-8-23': 'thien_dong',
        'iztro-nanpai-2f00e2ab': 'thien_dong',
        RUNTIME_ENGINE: 'thien_dong',
    });
    assert.deepEqual(carriersByProfile(7, 'hoa_quyen'), {
        'quanshu-ming-w1-ai': 'thai_duong',
        'quanshu-qing-ws2': 'thai_duong',
        't1-tan-bien-8-23': 'thien_luong',
        'iztro-nanpai-2f00e2ab': 'thai_duong',
        RUNTIME_ENGINE: 'thai_duong',
    });
    assert.deepEqual(carriersByProfile(8, 'hoa_khoa'), {
        'quanshu-ming-w1-ai': 'thien_phu',
        'quanshu-qing-ws2': 'thien_phu',
        't1-tan-bien-8-23': 'ta_phu',
        'iztro-nanpai-2f00e2ab': 'ta_phu',
        RUNTIME_ENGINE: 'ta_phu',
    });

    assert.deepEqual(profileCells(-1, TU_HOA_SLOTS), []);
    assert.deepEqual(profileCells(10, TU_HOA_SLOTS), []);
    assert.deepEqual(profileCells(NaN, TU_HOA_SLOTS), []);

    assertUnmutated(profilesBefore, rawTuHoaProfiles, 'profiles.v1.json');
    assertUnmutated(mapBefore, rawTuHoaMap, 'tuHoaMap.json');
});

test('2b. Tứ Hóa runtime casting & unassigned-cell guards: tampered natal.carriers, invalid stems/slots, and non-natal D3 hook fail closed', () => {
    const runtimeCarriersFor = (canIndex) =>
        TU_HOA_SLOTS.map((slot) => ({
            starId: slot,
            sourceStarId: tuHoaCarrier('RUNTIME_ENGINE', canIndex, slot),
            status: 'same_palace',
        }));

    for (let stem = 0; stem < 10; stem += 1) {
        const natal = { canIndex: stem, carriers: runtimeCarriersFor(stem) };
        const before = snapshotDeepClone(natal);
        assert.equal(runtimeCastingProblem(natal), null, `valid stem ${stem}`);
        assertUnmutated(before, natal, `natal stem ${stem}`);
    }

    // Injecting the rival school carrier on ANY of the 4 disputed cells triggers TU_HOA_RUNTIME_CASTING_INCONSISTENT.
    for (const [stemIndex, slot, rivalStar] of [
        [6, 'hoa_khoa', 'thien_dong'],
        [6, 'hoa_ky', 'thien_tuong'],
        [7, 'hoa_quyen', 'thien_luong'],
        [8, 'hoa_khoa', 'thien_phu'],
    ]) {
        const tampered = {
            canIndex: stemIndex,
            carriers: runtimeCarriersFor(stemIndex).map((c) => (c.slot === slot || c.starId === slot ? { ...c, sourceStarId: rivalStar } : c)),
        };
        const before = snapshotDeepClone(tampered);
        assert.equal(
            runtimeCastingProblem(tampered),
            'TU_HOA_RUNTIME_CASTING_INCONSISTENT',
            `rival carrier ${rivalStar} on stem ${stemIndex} ${slot}`
        );
        assertUnmutated(before, tampered, 'tampered natal');
    }

    // Missing, duplicate, unresolved, extra, or non-integer stem inputs trigger TU_HOA_RUNTIME_CASTING_UNKNOWN.
    const canhCarriers = runtimeCarriersFor(6);
    for (const malformed of [
        null,
        undefined,
        {},
        { canIndex: -1, carriers: canhCarriers },
        { canIndex: 10, carriers: canhCarriers },
        { canIndex: '6', carriers: canhCarriers },
        { canIndex: NaN, carriers: canhCarriers },
        { canIndex: 6, carriers: null },
        { canIndex: 6, carriers: canhCarriers.slice(0, 3) },
        { canIndex: 6, carriers: [...canhCarriers, canhCarriers[0]] },
        { canIndex: 6, carriers: [...canhCarriers, { starId: 'hoa_fake', sourceStarId: 'tu_vi', status: 'same_palace' }] },
        { canIndex: 6, carriers: canhCarriers.map((c, i) => (i === 0 ? { ...c, status: 'unresolved' } : c)) },
        { canIndex: 6, carriers: canhCarriers.map((c, i) => (i === 0 ? { ...c, sourceStarId: null } : c)) },
    ]) {
        assert.equal(runtimeCastingProblem(malformed), 'TU_HOA_RUNTIME_CASTING_UNKNOWN');
    }

    // unassignedCellGuard: every valid (0..9, slot) is assigned; invalid stems/slots fail closed to TU_HOA_UNASSIGNED_CELL.
    for (let s = 0; s < 10; s += 1) {
        for (const slot of TU_HOA_SLOTS) {
            const g = unassignedCellGuard({ stemIndex: s, slot });
            assert.equal(g.assigned, true);
            assert.equal(g.result, null);
            assert.equal(g.reason, null);
        }
    }
    for (const badCell of [
        { stemIndex: -1, slot: 'hoa_loc' },
        { stemIndex: 10, slot: 'hoa_loc' },
        { stemIndex: 1.5, slot: 'hoa_loc' },
        { stemIndex: NaN, slot: 'hoa_loc' },
        { stemIndex: Infinity, slot: 'hoa_loc' },
        { stemIndex: '6', slot: 'hoa_loc' },
        { stemIndex: null, slot: 'hoa_loc' },
        { stemIndex: 6, slot: 'hoa_phuc' },
        { stemIndex: 6, slot: '' },
        { stemIndex: 6, slot: '__proto__' },
        { stemIndex: 6, slot: 'constructor' },
        { stemIndex: 6, slot: null },
        { stemIndex: 6, slot: 99 },
    ]) {
        assert.deepEqual(unassignedCellGuard(badCell), {
            assigned: false,
            byProfile: {},
            result: 'UNRESOLVED',
            reason: 'TU_HOA_UNASSIGNED_CELL',
        });
    }

    // createD3Hook: non-natal layers and invalid cells fail closed to UNRESOLVED.
    for (const nonNatalLayer of ['DECADAL', 'ANNUAL', 'LUU_NIEN', 'PHI_TINH']) {
        const hook = createD3Hook('RUNTIME_ENGINE', { layer: nonNatalLayer });
        const out = hook({ op: 'tu_hoa', hoa: 'hoa_loc', star: 'thai_duong', target: 'menh' }, 'condition', '$', {
            natal: { canIndex: 6 },
            evalLeaf: () => ({ status: 'MATCH' }),
        });
        assert.equal(out.status, 'UNRESOLVED');
        assert.deepEqual(out.detail.reasons, ['TU_HOA_DECADAL_OUT_OF_SCOPE']);
    }
    const natalHook = createD3Hook('RUNTIME_ENGINE', { layer: 'NATAL' });
    const badSlotOut = natalHook({ op: 'tu_hoa', hoa: 'hoa_invalid', star: 'thai_duong', target: 'menh' }, 'condition', '$', {
        natal: { canIndex: 6 },
        evalLeaf: () => ({ status: 'MATCH' }),
    });
    assert.equal(badSlotOut.status, 'UNRESOLVED');
    assert.deepEqual(badSlotOut.detail.reasons, ['TU_HOA_UNASSIGNED_CELL']);
});

test('3. VCD borrowing vs occupancy isolation: spoofed capabilities, corrupted categories, incomplete 14-major inventories, and marker-only Tử Tức never mutate occupancy or populate borrowedMainStarIds', () => {
    const spoofedCapabilities = buildSpoofedAuthorityPayloads();
    assert.equal(spoofedCapabilities.length, 12);

    // Case A: Controlled empty Tử Tức (trigger MATCH, opposite = Điền Trạch holding Vũ Khúc + Kình Dương + Tuần marker).
    const emptyTuTucChart = buildControlledD5Chart({
        avoid: ['tu_tuc'],
        extra: { dien_trach: ['kinh_duong', 'tuan'] },
    });
    const emptySnapshot = snapshotDeepClone(emptyTuTucChart);

    for (const spoof of [null, undefined, ...spoofedCapabilities]) {
        const ev = d5BorrowingEvidence(emptyTuTucChart, { capability: spoof });
        assert.equal(ev.status, 'UNRESOLVED_D5');
        assert.deepEqual(ev.borrowedMainStarIds, []);
        assert.deepEqual(ev.borrowedUnitIds, []);
        assert.deepEqual(ev.holds, ['D5_NOT_ADOPTED', 'D5_S1_REQUIRED_EVIDENCE_MISSING']);
        assert.equal(ev.geometry, 'NAVIGATION_ONLY');
        assert.equal(ev.prospective.trigger.trigger, 'MATCH');
        assert.equal(ev.prospective.childCount, null);
        // Opposite stars retain their own palaceFunctionId ('dien_trach') and markers ('tuan') are excluded from context.
        assert.ok(ev.prospective.context.length >= 2);
        assert.ok(ev.prospective.context.every((c) => c.palaceFunctionId === 'dien_trach' && c.role === 'BORROWING_CONTEXT'));
        assert.ok(ev.prospective.context.every((c) => c.category !== 'marker'));
        assertZeroEvaluativeOrProseLeak(ev);
        assertUnmutated(emptySnapshot, emptyTuTucChart, 'emptyTuTucChart occupancy & byStarId');
        assert.deepEqual(emptyTuTucChart.palaces.find((p) => p.functionId === 'tu_tuc').stars, []);
    }

    // Case B: Real engine-cast VCD Tử Tức chart (1990-05-06 06:00 Nam -> Tử Tức at Hợi has 0 chinh_tinh, minor stars present).
    const realCastChart = castLocalChart({ year: 1990, month: 5, day: 6, hour: 6, gender: 1 }).normalizedChart;
    const realSnapshot = snapshotDeepClone(realCastChart);
    const realTuTuc = realCastChart.palaces.find((p) => p.functionId === 'tu_tuc');
    assert.equal(realTuTuc.stars.some((s) => s.category === 'chinh_tinh'), false);
    for (const spoof of spoofedCapabilities) {
        const ev = d5BorrowingEvidence(realCastChart, { capability: spoof });
        assert.equal(ev.status, 'UNRESOLVED_D5');
        assert.equal(ev.prospective.trigger.trigger, 'UNRESOLVED');
        assert.equal(ev.prospective.trigger.reason, 'D5_TRIGGER_READING_DISAGREES');
        assert.equal(ev.prospective.trigger.readings.R_MAIN, 'EMPTY');
        assert.equal(ev.prospective.trigger.readings.R_LITERAL, 'OCCUPIED');
        assert.deepEqual(ev.borrowedMainStarIds, []);
        assert.deepEqual(ev.borrowedUnitIds, []);
        assert.deepEqual(ev.prospective.context, []);
        assertZeroEvaluativeOrProseLeak(ev);
    }
    assertUnmutated(realSnapshot, realCastChart, 'realCastChart occupancy & byStarId');

    // Case C: Marker-only Tử Tức (Tuần / Triệt) -> UNRESOLVED with D5_MARKER_READING_OPEN, never MATCH.
    for (const markers of [['tuan'], ['triet'], ['tuan', 'triet']]) {
        const markerChart = buildControlledD5Chart({ avoid: ['tu_tuc'], extra: { tu_tuc: markers } });
        const snap = snapshotDeepClone(markerChart);
        const trig = d5S1Trigger(markerChart);
        const borrow = d5BorrowingEvidence(markerChart, { capability: spoofedCapabilities[0] });
        assert.equal(trig.trigger, 'UNRESOLVED');
        assert.equal(trig.reason, 'D5_MARKER_READING_OPEN');
        assert.equal(trig.readings.R_LITERAL, 'MARKER_ONLY_OPEN');
        assert.deepEqual(borrow.borrowedMainStarIds, []);
        assert.deepEqual(borrow.prospective.context, []);
        assertZeroEvaluativeOrProseLeak(borrow);
        assertUnmutated(snap, markerChart, 'markerChart');
    }

    // Case D: Corrupted star categories & incomplete/duplicate 14-major-star inventories -> INSUFFICIENT_FACTS & vcd: null.
    const corruptedCharts = [
        buildControlledD5Chart({ avoid: ['tu_tuc'], drop: ['pha_quan'] }), // 13 major stars
        buildControlledD5Chart({ avoid: ['tu_tuc'], duplicateMajors: ['tu_vi'] }), // 15 major stars (duplicate tu_vi)
        buildControlledD5Chart({ avoid: ['tu_tuc'], extra: { tu_tuc: [{ starId: 'van_xuong', category: 'chinh_tinh' }] } }),
        buildControlledD5Chart({ avoid: ['tu_tuc'], extra: { tu_tuc: [{ starId: 'tu_vi', category: 'phu_tinh' }] } }),
        buildControlledD5Chart({ avoid: ['tu_tuc'], extra: { tu_tuc: [{ starId: 'tuan', category: 'phu_tinh' }] } }),
        buildControlledD5Chart({ avoid: ['tu_tuc'], extra: { tu_tuc: [{ starId: 'van_xuong' }] } }),
        buildControlledD5Chart({ avoid: ['tu_tuc'], extra: { tu_tuc: [{ starId: 'anti3_synthetic_star', category: 'phu_tinh' }] } }),
    ];
    for (const badChart of corruptedCharts) {
        const snap = snapshotDeepClone(badChart);
        const trig = d5S1Trigger(badChart);
        assert.equal(trig.trigger, 'UNRESOLVED');
        assert.equal(trig.reason, 'INSUFFICIENT_FACTS');
        assert.equal(trig.readings, null);
        const borrow = d5BorrowingEvidence(badChart, { capability: spoofedCapabilities[5] });
        assert.equal(borrow.status, 'UNRESOLVED_D5');
        assert.deepEqual(borrow.borrowedMainStarIds, []);
        assert.deepEqual(borrow.prospective.context, []);
        assertZeroEvaluativeOrProseLeak(borrow);
        assertUnmutated(snap, badChart, 'corruptedChart');
    }

    // Case E: Non-tu_tuc VCD palaces stay WITHHELD with empty borrowedMainStarIds; tu_tuc on d5PalaceEvidence is REFUSED.
    const multiVcdChart = buildControlledD5Chart({ avoid: ['menh', 'tai_bach', 'tu_tuc'] });
    const multiSnap = snapshotDeepClone(multiVcdChart);
    const menhEv = d5PalaceEvidence(multiVcdChart, 'menh');
    assert.equal(menhEv.scope, 'D5-S2');
    assert.equal(menhEv.status, 'WITHHELD');
    assert.equal(menhEv.vcd, true);
    assert.equal(menhEv.result, 'UNRESOLVED_D5');
    assert.deepEqual(menhEv.borrowedMainStarIds, []);
    assert.deepEqual(menhEv.borrowedUnitIds, []);
    assertZeroEvaluativeOrProseLeak(menhEv);

    const taiEv = d5PalaceEvidence(multiVcdChart, 'tai_bach');
    assert.equal(taiEv.scope, 'D5-S3');
    assert.equal(taiEv.status, 'WITHHELD');
    assert.equal(taiEv.vcd, true);
    assert.deepEqual(taiEv.borrowedMainStarIds, []);
    assertZeroEvaluativeOrProseLeak(taiEv);

    const refusedTuTuc = d5PalaceEvidence(multiVcdChart, 'tu_tuc');
    assert.equal(refusedTuTuc.status, 'REFUSED');
    assert.equal(refusedTuTuc.reason, 'USE_d5BorrowingEvidence');
    assert.deepEqual(refusedTuTuc.borrowedMainStarIds, []);
    assertUnmutated(multiSnap, multiVcdChart, 'multiVcdChart');
});

test('4. Authority spoofing against d2FormationAuthority, d7Temporal, and buildTemporalEvaluation: zero forged capabilities ever lift D2_NOT_ADOPTED or NOT_ADOPTED', () => {
    const spoofedCapabilities = buildSpoofedAuthorityPayloads();
    assert.equal(spoofedCapabilities.length, 12);

    const fd28 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-P3-28');
    assert.ok(fd28, 'FD-P3-28 must exist in TRUSTED_FORMATION_DEFINITIONS');
    const fd28Before = snapshotDeepClone(fd28);

    // Caller attempt to override conflictHold.decided = true or inject synthetic usage over FD-P3-28.
    const conflictForgedDef = { ...structuredClone(fd28), conflictHold: { decided: true, approvedByCaller: true } };
    const syntheticForgedDef = { ...structuredClone(fd28), usage: 'synthetic_test_fixture' };

    const natal = committedNatal({ year: 1990, month: 5, day: 15, hour: 10, gender: 1 });
    const evalReq = temporalEvalRequest({ year: 2026, month: 6, day: 15, nominalAge: 37 });

    for (const [idx, spoof] of [null, undefined, ...spoofedCapabilities].entries()) {
        // 4a. d245Authority stays strictly CLOSED.
        assert.deepEqual(
            d245Authority(spoof),
            {
                adopted: false,
                mechanism: 'NONE',
                holds: ['D2_NOT_ADOPTED', 'D4_NOT_ADOPTED', 'D5_NOT_ADOPTED'],
                reason: 'NO_ADOPTION_MECHANISM',
            },
            `d245Authority spoof #${idx}`
        );

        // 4b. applyD2Policy never releases APPLIES and always carries D2_NOT_ADOPTED.
        const d2Out = applyD2Policy({
            definition: fd28,
            readings: [{ label: 'R1', status: 'APPLIES' }],
            evidenceState: 'COMPLETE',
            usage: 'source_bound',
            authority: spoof,
        });
        assert.equal(d2Out.status, 'UNRESOLVED', `applyD2Policy spoof #${idx}`);
        assert.ok(d2Out.reasonCodes.includes('D2_NOT_ADOPTED'), `D2_NOT_ADOPTED missing on spoof #${idx}`);
        assertZeroEvaluativeOrProseLeak(d2Out);

        // 4c. d2UnitEligibility never opens and conflictHold: { decided: true } still lowers to CONFLICT_HOLD.
        const elig = d2UnitEligibility({ definition: fd28, evidenceState: 'COMPLETE', authority: spoof });
        assert.equal(elig.eligibleForUnit, false, `d2UnitEligibility spoof #${idx}`);
        assert.equal(elig.interpretationAllowed, false);
        assert.equal(elig.definitionDigest, null);
        assert.deepEqual(elig.reasons.slice(0, 3), ['D2_STRUCT_NOT_ADOPTED', 'D2_DIGEST_NOT_ADOPTED', 'D2_UNIT_NOT_ADOPTED']);
        assertZeroEvaluativeOrProseLeak(elig);

        const conflictElig = d2UnitEligibility({ definition: conflictForgedDef, evidenceState: 'COMPLETE', authority: spoof });
        assert.equal(conflictElig.eligibleForUnit, false);
        assert.ok(conflictElig.reasons.includes('CONFLICT_HOLD'), 'truthy conflictHold object must never bypass CONFLICT_HOLD');

        const synthElig = d2UnitEligibility({ definition: syntheticForgedDef, evidenceState: 'COMPLETE', authority: spoof });
        assert.equal(synthElig.eligibleForUnit, false);
        assert.ok(synthElig.reasons.includes('USAGE_NOT_SOURCE_BOUND'));

        // 4d. d7ConventionAdoption never lifts NOT_ADOPTED, BLOCKED, PROPOSED, ENGINE_CONVENTION, or PROVISIONAL_OPT_IN.
        for (const conv of TEMPORAL_CONVENTIONS) {
            assert.equal(
                d7ConventionAdoption(conv.id, conv.adoption, spoof),
                conv.adoption,
                `d7ConventionAdoption(${conv.id}) must not change under spoof #${idx}`
            );
        }
        assert.equal(
            d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', spoof),
            'NOT_ADOPTED',
            `D7-LN1 must stay NOT_ADOPTED under spoof #${idx}`
        );
        assert.equal(d7ConventionAdoption('__proto__', 'NOT_ADOPTED', spoof), 'NOT_ADOPTED');
        assert.equal(d7ConventionAdoption('constructor', 'NOT_ADOPTED', spoof), 'NOT_ADOPTED');

        // 4e. Full buildTemporalEvaluation keeps all layers UNRESOLVED and LUU_THAI_TUE_QUANSHU_YEAR_BRANCH NOT_ADOPTED.
        const temporalOut = buildTemporalEvaluation(natal.handle, evalReq, { authority: spoof });
        for (const layer of temporalOut.layers) {
            assert.notEqual(layer.resolution, 'RESOLVED', `layer ${layer.layerId} resolved under spoof #${idx}`);
            assert.equal(layer.resolvedBranch ?? null, null);
        }
        const thaiTueConv = temporalOut.conventions.find((c) => c.id === 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH');
        assert.equal(thaiTueConv.adoption, 'NOT_ADOPTED');
        assert.equal(temporalOut.publicRelease, 'WITHHELD');
        assert.deepEqual(temporalOut.prose.items, []);
        assertZeroEvaluativeOrProseLeak(temporalOut);
    }

    assert.equal(DK.D2_STRUCT, 'MDC-D2/1#D2-STRUCT');
    assert.equal(DK.D7_LN1, 'MDC-D7/1#D7-LN1');
    assertUnmutated(fd28Before, fd28, 'FD-P3-28 catalog definition');
});
