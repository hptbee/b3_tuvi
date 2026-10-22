// Evidence status of the Thai Tue pointer by view date (Calendar V4 rules, docs/planning/CALENDAR_V4_DAIHAN_PLAN.md section 2.3).
// Expected values come from the owner range decision (OD-CAL-01), the plan, and Worker A's independently derived list
// docs/engineering/calendar/b3-calendar-v1-expected.json -- never from the code under test. The runtime year-uncertain set is
// cross-checked against that list. (The pre-V4 hand-listed meridian / North-South windows are historical notes only, OD-CAL-04.)
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { luuThaiTuePosition } from '../src/time/temporalStructure.js';
import { createFortuneTimeContext } from '../src/time/timeContext.js';
import { classifyViewDate } from '../src/time/calendarEvidence.js';
import { b3LunarYearUncertainDates, isB3LunarYearUncertain } from '../src/calendar/b3Calendar.js';
import { chartForDate } from './fixtures/timeContextChart.mjs';

const EXPECTED = JSON.parse(readFileSync(new URL('../../docs/engineering/calendar/b3-calendar-v1-expected.json', import.meta.url), 'utf8'));
const TZ = 'Asia/Ho_Chi_Minh';
const YB = 'YEAR_BOUNDARY_TET_VN_CONVENTION';
const B3 = 'B3_VIETNAMESE_UTC7_V1';
const FUTURE = 'CALENDAR_FUTURE_DELTA_T_EXTRAPOLATED';
const UNCERTAIN_YEAR = 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN';
const dated = (iso, extra = {}) => { const [year, month, day] = iso.split('-').map(Number); return { view: { date: { day, month, year }, timezone: TZ }, conventions: { yearBoundary: 'lunar_new_year' }, ...extra }; };
const natalOld = chartForDate(15, 6, 1250); // natal lunar year 1250: every sampled view is on or after it
const ONE_DAY = 86400000;
const toIso = ms => new Date(ms).toISOString().slice(0, 10);
const ms = iso => Date.parse(`${iso}T00:00:00Z`);
// The dates whose lunar YEAR is boundary-uncertain, from Worker A's independent list.
const independentYearUncertain = () => EXPECTED.uncertainSpans.flatMap(s => s.lunarYearChangesOn).sort();

test('the runtime year-uncertain set equals the independent list (cross-check, not the code under test)', () => {
    const expected = independentYearUncertain();
    assert.deepEqual(expected, ['2117-02-01', '2175-01-22', '2179-02-06', '2199-01-26']);
    assert.deepEqual([...b3LunarYearUncertainDates()], expected);
    assert.ok(Object.isFrozen(b3LunarYearUncertainDates()));
    for (const iso of expected) {
        const [year, month, day] = iso.split('-').map(Number);
        assert.equal(isB3LunarYearUncertain({ year, month, day }), true, iso);
    }
    // Everything else in the product range is year-certain (the classifier reports exactly four UNRESOLVED dates).
    let unresolved = 0;
    for (let t = ms('1960-01-01'); t <= ms('2199-12-31'); t += ONE_DAY) {
        const d = new Date(t);
        const cls = classifyViewDate({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() });
        if (cls.evidence === 'UNRESOLVED') { unresolved++; assert.ok(expected.includes(toIso(t)), toIso(t)); assert.equal(cls.reason, UNCERTAIN_YEAR); }
        else assert.equal(cls.evidence, 'SUPPORTED_WITH_CONVENTION', toIso(t));
    }
    assert.equal(unresolved, 4);
});

test('classifyViewDate: outside 1960-01-01..2199-12-31 is BLOCKED (OUTSIDE_PRODUCT_RANGE); the edges are supported', () => {
    for (const [year, month, day] of [[1959, 12, 31], [1900, 6, 1], [1800, 1, 1], [1500, 6, 1], [2200, 1, 1]]) {
        assert.deepEqual(classifyViewDate({ year, month, day }), { evidence: 'BLOCKED', reason: 'OUTSIDE_PRODUCT_RANGE', conventionReasons: [YB] }, `${year}-${month}-${day}`);
    }
    for (const [year, month, day] of [[1960, 1, 1], [2199, 12, 31]]) {
        assert.deepEqual(classifyViewDate({ year, month, day }), { evidence: 'SUPPORTED_WITH_CONVENTION', reason: null, conventionReasons: year > 2025 ? [B3, FUTURE, YB] : [B3, YB] });
    }
    // Q3: Delta T is observed to 2025 and extrapolated after; the reason is added on dates after 2025-12-31 and never changes a value.
    assert.deepEqual(classifyViewDate({ year: 2025, month: 12, day: 31 }).conventionReasons, [B3, YB]);
    assert.deepEqual(classifyViewDate({ year: 2026, month: 1, day: 1 }).conventionReasons, [B3, FUTURE, YB]);
    assert.deepEqual(classifyViewDate({ year: 2117, month: 2, day: 1 }).conventionReasons, [B3, FUTURE, YB]);
});

// [iso date, expected status, expected reason, expected conventionReasons (sorted)]
const ROWS = [
    // 1960..2199 is one range under the B3 convention (no per-range codes)
    ['1960-01-01', 'SUPPORTED', null, [B3, YB]], ['1968-01-02', 'SUPPORTED', null, [B3, YB]], ['1975-12-31', 'SUPPORTED', null, [B3, YB]],
    ['1976-01-01', 'SUPPORTED', null, [B3, YB]], ['2024-06-01', 'SUPPORTED', null, [B3, YB]], ['2100-12-31', 'SUPPORTED', null, [B3, FUTURE, YB]],
    ['2101-01-01', 'SUPPORTED', null, [B3, FUTURE, YB]], ['2199-12-31', 'SUPPORTED', null, [B3, FUTURE, YB]],
    // The year-uncertain dates
    ['2117-02-01', 'UNRESOLVED', UNCERTAIN_YEAR, [B3, FUTURE, YB]], ['2199-01-26', 'UNRESOLVED', UNCERTAIN_YEAR, [B3, FUTURE, YB]]
];

test('every range row: status, reason and convention codes by view date', () => {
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

test('view dates outside the product range are refused as INVALID_VIEW_DATE before any evidence (no branch)', () => {
    for (const iso of ['1959-12-31', '1900-01-01', '1800-01-01', '1500-06-01', '1251-06-01', '2200-01-01']) {
        const r = luuThaiTuePosition(natalOld, dated(iso));
        assert.deepEqual([iso, r.status, r.reason, r.branch, r.palaceId], [iso, 'INVALID_INPUT', 'INVALID_VIEW_DATE', null, null]);
        assert.equal(r.evidenceStatus, 'BLOCKED', iso);
    }
});

test('year-uncertain dates are UNRESOLVED with their code and no position; the adjacent days are not', () => {
    for (const iso of independentYearUncertain()) {
        const r = luuThaiTuePosition(natalOld, dated(iso));
        assert.deepEqual([iso, r.status, r.reason, r.evidenceStatus, r.branch, r.palaceId, r.functionId], [iso, 'UNRESOLVED', UNCERTAIN_YEAR, 'UNRESOLVED', null, null, null]);
        assert.deepEqual(r.conventionReasons, [B3, FUTURE, YB], iso);
        for (const delta of [-1, 1]) {
            const next = toIso(ms(iso) + delta * ONE_DAY);
            const n = luuThaiTuePosition(natalOld, dated(next));
            assert.deepEqual([next, n.status, n.evidenceStatus], [next, 'SUPPORTED', 'SUPPORTED_WITH_CONVENTION']);
        }
    }
});

test('uncertain days whose lunar YEAR cannot change stay SUPPORTED (1967-07-07 and 2054-05-07 only have a day/month uncertainty)', () => {
    for (const iso of ['1967-07-07', '2054-05-07', '2031-04-21']) {
        const span = EXPECTED.uncertainSpans.find(s => s.from === iso);
        assert.ok(span && span.lunarYearChangesOn.length === 0, iso);
        const r = luuThaiTuePosition(natalOld, dated(iso));
        assert.deepEqual([iso, r.status, r.evidenceStatus], [iso, 'SUPPORTED', 'SUPPORTED_WITH_CONVENTION']);
    }
});

test('1968-01-29 is an ordinary date under the convention: Tet Mau Than is Than on 29 and 30 Jan 1968', () => {
    assert.equal(luuThaiTuePosition(natalOld, dated('1968-01-29')).branch, 'Thân');
    assert.equal(luuThaiTuePosition(natalOld, dated('1968-01-30')).branch, 'Thân');
    assert.equal(luuThaiTuePosition(natalOld, dated('1968-01-28')).branch, 'Mùi'); // eve: lunar 1967 (Dinh Mui)
});

test('1965 Tet pointer: 1965-02-01 is already Al Ti (B3 UTC+7 Tet), the day before is still Giap Thin', () => {
    // Legacy (UTC+8 table) puts Tet on 1965-02-02; the B3 convention puts it on 1965-02-01 (override span 1965-02-01..03-02).
    const natal = chartForDate(15, 6, 1960);
    const on = luuThaiTuePosition(natal, dated('1965-02-01')), eve = luuThaiTuePosition(natal, dated('1965-01-31')), next = luuThaiTuePosition(natal, dated('1965-02-02'));
    assert.deepEqual([on.status, on.view.lunarYear, on.view.yearBranch, on.branch], ['SUPPORTED', 1965, 'Tị', 'Tị']);
    assert.deepEqual([eve.status, eve.view.lunarYear, eve.view.yearBranch, eve.branch], ['SUPPORTED', 1964, 'Thìn', 'Thìn']);
    assert.deepEqual([next.view.lunarYear, next.branch], [1965, 'Tị']);
    assert.deepEqual(on.conventionReasons, [B3, YB]); // no window code any more
    const ctx = createFortuneTimeContext(natal, { ...dated('1965-02-01'), conventions: { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' } });
    assert.deepEqual([ctx.view.lunarYear, ctx.view.yearStem, ctx.view.yearBranch], [1965, 'Ất', 'Tị']);
    assert.equal(ctx.capabilities.luu_thai_tue.status, 'SUPPORTED');
});

test('caller-supplied yearBranch without a date: SUPPORTED, no calendar convention (TSV-05, TSV-09)', () => {
    for (const b of ['Tí', 'Thìn', 'Hợi']) {
        const r = luuThaiTuePosition(natalOld, { view: { yearBranch: b } });
        assert.deepEqual([r.status, r.evidenceStatus, r.conventionReasons, r.branch, r.view.origin], ['SUPPORTED', 'SUPPORTED', [], b, 'caller_supplied_branch']);
    }
    // A date that would be a year-uncertain date is not consulted when only the branch is given.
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
    assert.deepEqual(luuThaiTuePosition(leap, dated('2024-06-01')).conventionReasons, [B3, 'NATAL_LEAP_MONTH_CONVENTION', YB]);
    assert.equal(luuThaiTuePosition(chartForDate(1, 3, 2023), dated('2024-06-01')).conventionReasons.includes('NATAL_LEAP_MONTH_CONVENTION'), false);
    // TSV-20: view precedes the birth date inside the natal lunar year. Born 15 Jun 1990 (lunar 1990, about month 5); Tet 1990 = 27 Jan.
    const born = chartForDate(15, 6, 1990);
    assert.equal(luuThaiTuePosition(born, dated('1990-03-01')).conventionReasons.includes('VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR'), true);
    assert.equal(luuThaiTuePosition(born, dated('1990-12-01')).conventionReasons.includes('VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR'), false);
    assert.equal(luuThaiTuePosition(born, dated('1991-03-01')).conventionReasons.includes('VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR'), false);
    // The default test charts carry no solar birth date or hour (input has gender only): nothing is guessed from them.
    assert.equal(born.input.year, null);
    const chartWith = (chart, input) => ({ ...chart, input: { ...chart.input, ...input } });
    // TSV-23 (Calendar V4): the natal solar date is one whose lunar year is boundary-uncertain under the B3 convention.
    const w = chartWith(born, { day: 1, month: 2, year: 2117, hour: null });
    assert.equal(luuThaiTuePosition(w, dated('2124-06-01')).conventionReasons.includes('NATAL_DATE_IN_AMBIGUOUS_CALENDAR_WINDOW'), true);
    assert.equal(luuThaiTuePosition(chartWith(born, { day: 2, month: 2, year: 2117 }), dated('2124-06-01')).conventionReasons.includes('NATAL_DATE_IN_AMBIGUOUS_CALENDAR_WINDOW'), false);
    // The pre-V4 window date 3 Feb 1935 is not special any more.
    assert.equal(luuThaiTuePosition(chartWith(born, { day: 3, month: 2, year: 1935 }), dated('2024-06-01')).conventionReasons.includes('NATAL_DATE_IN_AMBIGUOUS_CALENDAR_WINDOW'), false);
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
    assert.deepEqual([ok.status, ok.evidenceStatus, ok.conventionReasons], ['SUPPORTED', 'SUPPORTED_WITH_CONVENTION', [B3, YB]]);
    const s = ctx('2024-06-01').summary;
    assert.ok(s.supportedWithConvention.includes('luu_thai_tue') && !s.supported.includes('luu_thai_tue'));
    assert.deepEqual(s.evidence.luu_thai_tue, { evidenceStatus: 'SUPPORTED_WITH_CONVENTION', conventionReasons: [B3, YB] });
    const unresolved = ctx('2117-02-01');
    assert.deepEqual([unresolved.capabilities.luu_thai_tue.status, unresolved.capabilities.luu_thai_tue.branch], ['UNRESOLVED', null]);
    assert.deepEqual(unresolved.summary.unresolved.find(u => u.id === 'luu_thai_tue'),
        { id: 'luu_thai_tue', status: 'UNRESOLVED', reason: UNCERTAIN_YEAR, evidenceStatus: 'UNRESOLVED', conventionReasons: [B3, FUTURE, YB] });
    assert.equal(unresolved.structure.positions.some(p => p.capability === 'luu_thai_tue'), false);
    // Outside the product range the whole context is INVALID_INPUT (INVALID_VIEW_DATE); the pointer is closed and carries no value.
    const blocked = ctx('1500-06-01');
    assert.deepEqual([blocked.status, blocked.reasons[0]], ['INVALID_INPUT', 'INVALID_VIEW_DATE']);
    assert.deepEqual([blocked.capabilities.luu_thai_tue.status, blocked.capabilities.luu_thai_tue.branch], ['INVALID_INPUT', null]);
    // Branch-only path through the context is unaffected.
    const branchOnly = createFortuneTimeContext(natalOld, { view: { yearBranch: 'Thìn', timezone: TZ }, conventions: conv });
    assert.deepEqual([branchOnly.capabilities.luu_thai_tue.status, branchOnly.capabilities.luu_thai_tue.evidenceStatus, branchOnly.capabilities.luu_thai_tue.conventionReasons], ['SUPPORTED', 'SUPPORTED', []]);
    // Other capabilities carry no evidence fields.
    assert.equal(Object.hasOwn(ok, 'evidenceStatus') && Object.hasOwn(ctx('2024-06-01').capabilities.thien_duc, 'evidenceStatus'), false);
});

test('year-uncertain dates close every year-keyed capability and null the year fields; an ordinary date is the control', () => {
    const conv = { ageConvention: 'lunar_year_difference_plus_one', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' };
    const ctx = (natal, iso) => createFortuneTimeContext(natal, { ...dated(iso), conventions: conv });
    const cases = [
        // [natal chart, uncertain date, control date, control lunar year, control branch, control age (lunar year difference + 1)]
        [chartForDate(15, 6, 2050), '2117-02-01', '2117-06-01', 2117, 'Sửu', 68],
        [chartForDate(15, 6, 2100), '2175-01-22', '2175-06-01', 2175, 'Hợi', 76]
    ];
    for (const [natal, iso, control, lunarYear, branch, age] of cases) {
        const w = ctx(natal, iso);
        assert.deepEqual([w.view.lunarYear, w.view.yearStem, w.view.yearBranch, w.view.origin], [null, null, null, 'not_available'], iso);
        assert.equal(w.derived.viewLunarCalendar, null); assert.equal(w.derived.age, null);
        assert.ok(w.reasons.includes(UNCERTAIN_YEAR), iso); // derived age closes: it is keyed to the lunar year
        for (const id of ['luu_thai_tue', 'thien_duc', 'nguyet_duc']) {
            const c = w.capabilities[id];
            assert.deepEqual([id, c.status, c.reason, c.branch, c.palaceId, c.functionId], [id, 'UNRESOLVED', UNCERTAIN_YEAR, null, null, null]);
            assert.ok(w.summary.unresolved.some(u => u.id === id && u.status === 'UNRESOLVED' && u.reason === UNCERTAIN_YEAR), id);
            assert.equal([...w.summary.supported, ...w.summary.supportedWithConvention].includes(id), false, id);
        }
        assert.equal(w.structure.positions.some(p => ['luu_thai_tue', 'thien_duc', 'nguyet_duc'].includes(p.capability)), false);
        // Control: the ordinary date reports the year, derives the age and places the annual stars.
        const c = ctx(natal, control);
        assert.deepEqual([c.view.lunarYear, c.view.yearBranch, c.derived.age], [lunarYear, branch, age], control);
        assert.equal(c.capabilities.thien_duc.status, 'SUPPORTED'); assert.equal(c.capabilities.nguyet_duc.status, 'SUPPORTED');
        assert.equal(c.capabilities.luu_thai_tue.branch, branch);
        assert.deepEqual(c.summary.supportedWithConvention, ['luu_thai_tue']);
        assert.deepEqual([...c.summary.supported].sort(), ['nguyet_duc', 'thien_duc']);
    }
    // Before the product range the same capabilities are closed with INVALID_INPUT (the date is refused outright).
    const plain = { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' };
    const old = createFortuneTimeContext(natalOld, { ...dated('1500-06-01'), conventions: plain });
    for (const id of ['luu_thai_tue', 'thien_duc', 'nguyet_duc']) assert.deepEqual([old.capabilities[id].status, old.capabilities[id].branch], ['INVALID_INPUT', null]);
    assert.equal(old.view.lunarYear, null);
    // A caller-supplied yearBranch with no date is unaffected: it still places thien_duc, nguyet_duc and the pointer.
    const bo = createFortuneTimeContext(natalOld, { view: { yearBranch: 'Thân', timezone: TZ }, conventions: plain });
    assert.deepEqual([bo.view.yearBranch, bo.capabilities.thien_duc.status, bo.capabilities.luu_thai_tue.status], ['Thân', 'SUPPORTED', 'SUPPORTED']);
    assert.deepEqual(bo.summary.supportedWithConvention, []);
});

test('one policy per DTO: a branch-only pointer closes with its siblings when the context gate (timezone) closes them', () => {
    const plain = { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year', leapMonth: 'not_applied' };
    const noTz = createFortuneTimeContext(natalOld, { view: { yearBranch: 'Thìn' }, conventions: plain });
    const sib = noTz.capabilities.thien_duc;
    assert.equal(sib.status, 'INSUFFICIENT_INPUT'); assert.equal(noTz.capabilities.nguyet_duc.status, 'INSUFFICIENT_INPUT');
    const p = noTz.capabilities.luu_thai_tue;
    assert.deepEqual([p.status, p.reason, p.branch, p.palaceId, p.evidenceStatus], [sib.status, sib.reason, null, null, 'UNRESOLVED']);
    assert.equal(noTz.structure.positions.some(x => x.capability === 'luu_thai_tue'), false);
    // The standalone pointer keeps TSV-05.
    assert.equal(luuThaiTuePosition(natalOld, { view: { yearBranch: 'Thìn' } }).status, 'SUPPORTED');
});

test('TSV-20 ordering with leap months: ordinary month m precedes leap month m (2023 leap month 2: 22 Mar to 19 Apr)', () => {
    // Ordinary month 2 runs 20 Feb to 21 Mar 2023 (30 days); leap month 2 starts 22 Mar 2023, so 5 Apr is leap day 15.
    const fires = (natal, iso) => luuThaiTuePosition(natal, dated(iso)).conventionReasons.includes('VIEW_PRECEDES_BIRTH_IN_NATAL_YEAR');
    const leapBorn = chartForDate(5, 4, 2023);
    assert.equal(leapBorn.lunar.isLeapMonth, true);
    assert.equal(fires(leapBorn, '2023-03-21'), true);  // last day of ordinary month 2 is before the leap-month birth
    assert.equal(fires(leapBorn, '2023-04-01'), true);  // leap day 11 < 15
    assert.equal(fires(leapBorn, '2023-04-10'), false); // leap day 20 > 15
    assert.equal(fires(leapBorn, '2023-05-01'), false); // month 3
    const ordinaryBorn = chartForDate(21, 3, 2023);
    assert.equal(ordinaryBorn.lunar.isLeapMonth, false);
    assert.equal(fires(ordinaryBorn, '2023-04-05'), false); // leap month 2 is after ordinary month 2
    assert.equal(fires(ordinaryBorn, '2023-03-01'), true);  // ordinary day 10 < 30
});

test('TSV-22 rollover flag: only clock hour 23 on the eve of Tet; hour 0 and others do not', () => {
    const eve = chartForDate(9, 2, 2024); // Tet 2024 is 10 Feb
    const flag = h => luuThaiTuePosition({ ...eve, input: { ...eve.input, day: 9, month: 2, year: 2024, hour: h } }, dated('2025-06-01')).conventionReasons.includes('NATAL_YEAR_TY_ROLLOVER_CONVENTION');
    assert.deepEqual([flag(23), flag(0), flag(1), flag(12), flag(22), flag(null)], [true, false, false, false, false, false]);
    // Not on the eve: hour 23 on an ordinary day adds nothing.
    const plainDay = chartForDate(8, 2, 2024);
    assert.equal(luuThaiTuePosition({ ...plainDay, input: { ...plainDay.input, day: 8, month: 2, year: 2024, hour: 23 } }, dated('2025-06-01')).conventionReasons.includes('NATAL_YEAR_TY_ROLLOVER_CONVENTION'), false);
});
