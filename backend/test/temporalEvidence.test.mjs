// Evidence status of the Thai Tue pointer by view date (TEMPORAL_SOURCE_VALIDATION_V2 rows TSV-05 .. TSV-23).
// Expected values come from the document's tables and from the oracle fixture lists (independentLunisolar.mjs),
// never from the code under test. The runtime window constant is cross-checked against those lists.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { luuThaiTuePosition } from '../src/time/temporalStructure.js';
import { createFortuneTimeContext } from '../src/time/timeContext.js';
import { WINDOW_DATES } from '../src/time/calendarEvidence.js';
import { MERIDIAN_YEAR_WINDOWS, NEAR_BOUNDARY_YEARS, DIVERGENCES } from './fixtures/independentLunisolar.mjs';
import { chartForDate } from './fixtures/timeContextChart.mjs';

const TZ = 'Asia/Ho_Chi_Minh';
const YB = 'YEAR_BOUNDARY_TET_VN_CONVENTION';
const dated = (iso, extra = {}) => { const [year, month, day] = iso.split('-').map(Number); return { view: { date: { day, month, year }, timezone: TZ }, conventions: { yearBoundary: 'lunar_new_year' }, ...extra }; };
const natalOld = chartForDate(15, 6, 1250); // natal lunar year 1250: every sampled view is on or after it
const ONE_DAY = 86400000;
const toIso = ms => new Date(ms).toISOString().slice(0, 10);
const ms = iso => Date.parse(`${iso}T00:00:00Z`);
// Civil days [from, to): the days on which two candidate calendars give different lunar years.
const span = (from, to) => { const out = []; for (let t = ms(from); t < ms(to); t += ONE_DAY) out.push(toIso(t)); return out; };

// Windows derived from the oracle fixture lists, for dates 1900..2199 only (TSV-13w .. TSV-15n).
function derivedWindows() {
    const out = {};
    const add = (days, code) => days.forEach(d => { out[d] = code; });
    for (const w of MERIDIAN_YEAR_WINDOWS) {
        if (w.lunarYear < 1900) continue;
        if (w.kind === 'north_utc7_vs_south_utc8') add(span(w.utc7Tet, w.utc8Tet), 'NORTH_SOUTH_CALENDAR_YEAR_DIVERGENCE');
        else add(span(w.utc7Tet, w.converterTet), 'UTC7_VS_HISTORICAL_MERIDIAN_YEAR_AMBIGUOUS');
    }
    for (const y of NEAR_BOUNDARY_YEARS) {
        if (y.lunarYear < 1900 || !y.nearTet) continue; // near leap months do not move the year
        for (const alt of y.alternatives.tet) {
            const [a, b] = [y.converterTet, alt].sort();
            add(span(a, b), 'CALENDAR_NEAR_BOUNDARY');
        }
    }
    for (const d of DIVERGENCES) if (d.kind === 'tet' && d.date >= '1900') add(span(d.oracle, d.converter), 'CONVERTER_TET_UNEXPLAINED');
    return out;
}

test('runtime window constant equals the dates derived from the oracle fixture lists', () => {
    const derived = derivedWindows();
    assert.equal(Object.keys(derived).length, 12);
    assert.deepEqual(WINDOW_DATES, derived);
    assert.ok(Object.isFrozen(WINDOW_DATES));
});

// [iso date, expected status, expected reason, expected conventionReasons (sorted)]
const ROWS = [
    // TSV-12: 1976..2100
    ['1976-01-01', 'SUPPORTED', null, [YB]], ['2024-06-01', 'SUPPORTED', null, [YB]], ['2100-12-31', 'SUPPORTED', null, [YB]],
    // TSV-13: 1968..1975 (North UTC+7)
    ['1968-01-02', 'SUPPORTED', null, ['CALENDAR_NORTH_UTC7_1968_1975', YB]], ['1970-06-01', 'SUPPORTED', null, ['CALENDAR_NORTH_UTC7_1968_1975', YB]],
    ['1975-12-31', 'SUPPORTED', null, ['CALENDAR_NORTH_UTC7_1968_1975', YB]],
    // TSV-14: 1900..1967 (Chinese meridian)
    ['1900-01-01', 'SUPPORTED', null, ['CALENDAR_PRE1968_CHINESE_MERIDIAN', YB]], ['1930-06-01', 'SUPPORTED', null, ['CALENDAR_PRE1968_CHINESE_MERIDIAN', YB]],
    ['1967-12-31', 'SUPPORTED', null, ['CALENDAR_PRE1968_CHINESE_MERIDIAN', YB]],
    // TSV-15: 2101..2199
    ['2101-01-01', 'SUPPORTED', null, ['CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED', YB]], ['2199-12-31', 'SUPPORTED', null, ['CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED', YB]],
    // TSV-16: 1800..1899
    ['1800-01-01', 'UNRESOLVED', 'VIEW_DATE_OUTSIDE_CORE_ORACLE_RANGE', [YB]], ['1850-06-01', 'UNRESOLVED', 'VIEW_DATE_OUTSIDE_CORE_ORACLE_RANGE', [YB]],
    ['1899-12-31', 'UNRESOLVED', 'VIEW_DATE_OUTSIDE_CORE_ORACLE_RANGE', [YB]],
    // TSV-17: 1200-01-31..1799 (runtime status BLOCKED_SOURCE)
    ['1799-12-31', 'BLOCKED_SOURCE', 'CONVERTER_RANGE_NOT_VALIDATED', [YB]], ['1500-06-01', 'BLOCKED_SOURCE', 'CONVERTER_RANGE_NOT_VALIDATED', [YB]],
    ['1251-06-01', 'BLOCKED_SOURCE', 'CONVERTER_RANGE_NOT_VALIDATED', [YB]]
];

test('every range row: status, reason and convention codes by view date (inside, edges, outside)', () => {
    for (const [iso, status, reason, conv] of ROWS) {
        const r = luuThaiTuePosition(natalOld, dated(iso));
        assert.deepEqual([iso, r.status, r.reason, r.conventionReasons], [iso, status, reason, conv]);
        const evidence = status === 'SUPPORTED' ? 'SUPPORTED_WITH_CONVENTION' : status === 'UNRESOLVED' ? 'UNRESOLVED' : 'BLOCKED';
        assert.equal(r.evidenceStatus, evidence, iso);
        if (status === 'SUPPORTED') assert.ok(r.branch !== null && r.palaceId !== null, iso);
        else assert.deepEqual([r.branch, r.palaceId, r.functionId, r.view.lunarYear, r.view.yearBranch], [null, null, null, null, null], iso);
        assert.deepEqual([r.interpretation, r.publicFortune], [null, false]);
    }
});

test('window dates are UNRESOLVED with their code and no position; the adjacent days are not', () => {
    const derived = derivedWindows();
    const range = iso => iso < '1968-01-01' ? 'CALENDAR_PRE1968_CHINESE_MERIDIAN' : iso < '1976-01-01' ? 'CALENDAR_NORTH_UTC7_1968_1975' : iso >= '2101-01-01' ? 'CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED' : null;
    for (const [iso, code] of Object.entries(derived)) {
        const r = luuThaiTuePosition(natalOld, dated(iso));
        assert.deepEqual([iso, r.status, r.reason, r.evidenceStatus, r.branch, r.palaceId, r.functionId], [iso, 'UNRESOLVED', code, 'UNRESOLVED', null, null, null]);
        assert.deepEqual(r.conventionReasons, [YB, ...(range(iso) ? [range(iso)] : [])].sort(), iso); // strongest status wins, all conventions reported
        for (const delta of [-1, 1]) {
            const next = toIso(ms(iso) + delta * ONE_DAY);
            if (derived[next]) continue;
            const n = luuThaiTuePosition(natalOld, dated(next));
            assert.deepEqual([next, n.status, n.evidenceStatus], [next, 'SUPPORTED', 'SUPPORTED_WITH_CONVENTION']);
        }
    }
});

test('the 1968-01-29 window does not touch the next day: Tet Mau Than is Than on 30 Jan 1968', () => {
    assert.equal(luuThaiTuePosition(natalOld, dated('1968-01-29')).status, 'UNRESOLVED');
    assert.equal(luuThaiTuePosition(natalOld, dated('1968-01-30')).branch, 'Thân');
});

test('caller-supplied yearBranch without a date: SUPPORTED, no calendar convention (TSV-05, TSV-09)', () => {
    for (const b of ['Tí', 'Thìn', 'Hợi']) {
        const r = luuThaiTuePosition(natalOld, { view: { yearBranch: b } });
        assert.deepEqual([r.status, r.evidenceStatus, r.conventionReasons, r.branch, r.view.origin], ['SUPPORTED', 'SUPPORTED', [], b, 'caller_supplied_branch']);
    }
    // A date that would be a window date is not consulted when only the branch is given.
    assert.equal(luuThaiTuePosition(natalOld, { view: { yearBranch: 'Thân' } }).evidenceStatus, 'SUPPORTED');
    // Existing refusals keep their runtime status; their evidence status is not SUPPORTED.
    const civil = luuThaiTuePosition(natalOld, { view: { year: 2024 } });
    assert.deepEqual([civil.status, civil.reason, civil.evidenceStatus], ['INVALID_INPUT', 'CIVIL_YEAR_NOT_ACCEPTED', 'BLOCKED']);
    const boundary = luuThaiTuePosition(natalOld, { ...dated('2024-06-01'), conventions: { yearBoundary: 'lap_xuan' } });
    assert.deepEqual([boundary.status, boundary.reason, boundary.evidenceStatus], ['UNSUPPORTED_CONVENTION', 'UNSUPPORTED_YEAR_BOUNDARY', 'BLOCKED']);
    const missing = luuThaiTuePosition(natalOld, {});
    assert.deepEqual([missing.status, missing.evidenceStatus, missing.conventionReasons], ['INSUFFICIENT_INPUT', 'UNRESOLVED', []]);
    const before = luuThaiTuePosition(chartForDate(15, 6, 1990), dated('1980-06-01'));
    assert.deepEqual([before.status, before.reason, before.evidenceStatus], ['INVALID_INPUT', 'VIEW_DATE_BEFORE_NATAL_YEAR', 'BLOCKED']);
});

test('natal-side conventions only where the chart carries the fact', () => {
    // TSV-11: natal birth in a leap month (4 Apr 2023 is in the leap month 2).
    const leap = chartForDate(4, 4, 2023);
    assert.equal(leap.lunar.isLeapMonth, true);
    assert.deepEqual(luuThaiTuePosition(leap, dated('2024-06-01')).conventionReasons, ['NATAL_LEAP_MONTH_CONVENTION', YB]);
    assert.equal(luuThaiTuePosition(chartForDate(1, 3, 2023), dated('2024-06-01')).conventionReasons.includes('NATAL_LEAP_MONTH_CONVENTION'), false);
    // TSV-20: view precedes the birth date inside the natal lunar year. Born 15 Jun 1990 (lunar 1990, about month 5); Tet 1990 = 27 Jan.
    const born = chartForDate(15, 6, 1990);
    assert.equal(luuThaiTuePosition(born, dated('1990-03-01')).conventionReasons.includes('VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR'), true);
    assert.equal(luuThaiTuePosition(born, dated('1990-12-01')).conventionReasons.includes('VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR'), false);
    assert.equal(luuThaiTuePosition(born, dated('1991-03-01')).conventionReasons.includes('VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR'), false);
    // The default test charts carry no solar birth date or hour (input has gender only): nothing is guessed from them.
    assert.equal(born.input.year, null);
    const chartWith = (chart, input) => ({ ...chart, input: { ...chart.input, ...input } });
    // TSV-23: natal solar date is a window date.
    const w = chartWith(born, { day: 3, month: 2, year: 1935, hour: null });
    assert.equal(luuThaiTuePosition(w, dated('2024-06-01')).conventionReasons.includes('NATAL_DATE_IN_AMBIGUOUS_CALENDAR_WINDOW'), true);
    assert.equal(luuThaiTuePosition(chartWith(born, { day: 4, month: 2, year: 1935 }), dated('2024-06-01')).conventionReasons.includes('NATAL_DATE_IN_AMBIGUOUS_CALENDAR_WINDOW'), false);
    // TSV-22: 23:xx on the last day before Tet (9 Feb 2024; Tet 10 Feb 2024). Hour 22 and unknown hour add nothing.
    const eve = chartForDate(9, 2, 2024);
    assert.equal(eve.lunar.lunarYear, 2023);
    const rollover = h => luuThaiTuePosition(chartWith(eve, { day: 9, month: 2, year: 2024, hour: h }), dated('2025-06-01')).conventionReasons.includes('NATAL_YEAR_TY_ROLLOVER_CONVENTION');
    assert.deepEqual([rollover(23), rollover(22), rollover(null)], [true, false, false]);
});

test('time context surfaces evidenceStatus and conventionReasons; UNRESOLVED and BLOCKED are under summary.unresolved', () => {
    const conv = { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' };
    const ctx = iso => createFortuneTimeContext(natalOld, { ...dated(iso), conventions: conv });
    const ok = ctx('2024-06-01').capabilities.luu_thai_tue;
    assert.deepEqual([ok.status, ok.evidenceStatus, ok.conventionReasons], ['SUPPORTED', 'SUPPORTED_WITH_CONVENTION', [YB]]);
    const s = ctx('2024-06-01').summary;
    assert.ok(s.supported.includes('luu_thai_tue'));
    assert.deepEqual(s.evidence.luu_thai_tue, { evidenceStatus: 'SUPPORTED_WITH_CONVENTION', conventionReasons: [YB] });
    const unresolved = ctx('1965-02-01');
    assert.deepEqual([unresolved.capabilities.luu_thai_tue.status, unresolved.capabilities.luu_thai_tue.branch], ['UNRESOLVED', null]);
    assert.deepEqual(unresolved.summary.unresolved.find(u => u.id === 'luu_thai_tue'),
        { id: 'luu_thai_tue', status: 'UNRESOLVED', reason: 'UTC7_VS_HISTORICAL_MERIDIAN_YEAR_AMBIGUOUS', evidenceStatus: 'UNRESOLVED', conventionReasons: ['CALENDAR_PRE1968_CHINESE_MERIDIAN', YB] });
    assert.equal(unresolved.structure.positions.some(p => p.capability === 'luu_thai_tue'), false);
    const blocked = ctx('1500-06-01');
    assert.deepEqual(blocked.summary.unresolved.find(u => u.id === 'luu_thai_tue'),
        { id: 'luu_thai_tue', status: 'BLOCKED_SOURCE', reason: 'CONVERTER_RANGE_NOT_VALIDATED', evidenceStatus: 'BLOCKED', conventionReasons: [YB] });
    // Branch-only path through the context is unaffected.
    const branchOnly = createFortuneTimeContext(natalOld, { view: { yearBranch: 'Thìn', timezone: TZ }, conventions: conv });
    assert.deepEqual([branchOnly.capabilities.luu_thai_tue.status, branchOnly.capabilities.luu_thai_tue.evidenceStatus, branchOnly.capabilities.luu_thai_tue.conventionReasons], ['SUPPORTED', 'SUPPORTED', []]);
    // Other capabilities carry no evidence fields.
    assert.equal(Object.hasOwn(ok, 'evidenceStatus') && Object.hasOwn(ctx('2024-06-01').capabilities.thien_duc, 'evidenceStatus'), false);
});
