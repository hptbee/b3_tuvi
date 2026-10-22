// Black-box oracle test of the B3 default calendar convention `b3-vietnamese-utc7/v1` (Calendar V4).
// The adapter under test is convertB3({ day, month, year }) in backend/src/calendar/b3Calendar.js; nothing else from
// backend/src is imported, and no expected value comes from the adapter, the legacy converter or the Meeus oracle.
// Expected values: fixtures/b3Utc7References.mjs (published Vietnamese statements and JPL DE441 instants).
// Documentation: docs/engineering/calendar/ORACLE_V4.md.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as R from './fixtures/b3Utc7References.mjs';
import * as P from './fixtures/publishedNewMoons.mjs';
import * as V3 from './fixtures/publishedCalendarReferences.mjs';

const ADAPTER = new URL('../src/calendar/b3Calendar.js', import.meta.url);
let adapter = null, adapterError = null;
try { adapter = await import(ADAPTER.href); } catch (e) { adapterError = e; }
const requireAdapter = () => {
    // A missing adapter is UNKNOWN / INCOMPLETE, never a pass.
    assert.ok(adapter, `convertB3 adapter not loadable (${ADAPTER.pathname}): ${adapterError?.message}`);
    assert.equal(typeof adapter.convertB3, 'function', 'b3Calendar.js exports convertB3');
    return adapter.convertB3;
};
const parts = iso => { const [year, month, day] = iso.split('-').map(Number); return { day, month, year }; };
const lunarOf = res => ({ year: res.lunar.lunarYear, month: res.lunar.lunarMonth, day: res.lunar.lunarDay, leap: Boolean(res.lunar.isLeapMonth) });
const same = (a, b) => a.year === b.year && a.month === b.month && a.day === b.day && a.leap === b.leap;
const show = R.showLunar;

/**
 * Reference rows the adapter does not reproduce, with the reason (key: civil date). The test fails on any unlisted
 * disagreement and on any listed entry that no longer disagrees. Filled from the run against the merged adapter.
 */
const PINNED = Object.freeze({});

// ---- 1. fixture integrity --------------------------------------------------------------------------------------------
test('DE441 data: complete, consecutive, and identical to the V3 raw samples where they overlap', () => {
    assert.equal(R.NEW_MOONS.length, 2976);
    assert.equal(R.TERMS.length, 2887);
    for (let i = 1; i < R.NEW_MOONS.length; i++) {
        const gap = R.NEW_MOONS[i].tt - R.NEW_MOONS[i - 1].tt;
        assert.ok(gap > 29.25 && gap < 29.85, `lunation gap ${gap} at ${R.NEW_MOONS[i].utIso}`);
    }
    for (let i = 1; i < R.TERMS.length; i++) {
        const gap = R.TERMS[i].tt - R.TERMS[i - 1].tt;
        assert.ok(gap > 29.4 && gap < 31.5, `term gap ${gap} at ${R.TERMS[i].utIso}`);
    }
    assert.ok(R.NEW_MOONS[0].utIso < '1959-11-01' && R.NEW_MOONS.at(-1).utIso > '2200-02-01', 'covers lunar years 1959-2199');
    // Delta T: observed (Horizons) up to 2025 only.
    for (const e of [...R.NEW_MOONS, ...R.TERMS]) {
        const y = Number(e.utIso.slice(0, 4));
        if (y <= 2024) assert.equal(typeof e.deltaTH, 'number', e.utIso);
        if (y >= 2027) assert.equal(e.deltaTH, null, e.utIso);
    }
    let nNm = 0, nTerm = 0;
    for (const row of P.HORIZONS_NEW_MOONS) {
        const v = P.horizonsNewMoon(row), m = R.NEW_MOONS.find(e => Math.abs(e.tt - v.tt) < 1);
        if (!m) continue;
        nNm++;
        assert.ok(Math.abs(m.tt - v.tt) * 86400 < 1, `new moon ${m.utIso}: ${(m.tt - v.tt) * 86400} s from the V3 samples`);
    }
    for (const row of P.HORIZONS_SOLAR_TERMS) {
        const v = P.horizonsTerm(row), t = R.TERMS.find(e => e.deg === v.deg && Math.abs(e.tt - v.tt) < 1);
        if (!t) continue;
        nTerm++;
        assert.ok(Math.abs(t.tt - v.tt) * 86400 < 1, `term ${t.deg} ${t.utIso}`);
    }
    assert.equal(nNm, 185);
    assert.equal(nTerm, 70);
});

test('refined near-midnight instants: recomputed from their samples; decisions follow the era margin', () => {
    for (const r of R.NEAR_MIDNIGHT_REFINED) {
        const v = P.horizonsNewMoon(r.row);
        const tt = P.quadraticRoot(r.row[0], [0, 1, 2].map(i => ((v.moon[i] - v.sun[i] + 540) % 360) - 180), R.REFINED_STEP_DAYS);
        assert.ok(Math.abs(tt - r.row[0]) < R.REFINED_STEP_DAYS, `${r.id}: root inside the refined window`);
        const coarse = R.NEW_MOONS.find(e => Math.abs(e.tt - tt) < 0.01);
        assert.ok(coarse && Math.abs(coarse.tt - tt) * 86400 < 0.5, `${r.id}: 0.02 d root within 0.5 s of the refined root`);
        const { ut } = P.publishedUt(tt, r.row[7]);
        const local = ut + 0.5 + 7 / 24, frac = local - Math.floor(local);
        const seconds = (frac < 0.5 ? frac : frac - 1) * 86400;
        assert.ok(Math.abs(seconds - r.secondsFromMidnight) < 0.1, `${r.id}: ${seconds.toFixed(2)} s`);
        assert.equal(R.isoOf(Math.floor(local)), r.nominalMonthStart, r.id);
        assert.equal(coarse.decided, r.status === 'DECIDED', r.id);
    }
    // The two dates the Lead asked about.
    const y1967 = R.NEAR_MIDNIGHT_REFINED.find(r => r.id === 'nm_1967_07_07');
    const y2054 = R.NEAR_MIDNIGHT_REFINED.find(r => r.id === 'nm_2054_05_07');
    assert.equal(y1967.status, 'UNDECIDED');
    assert.equal(y2054.status, 'UNDECIDED');
    // Every new moon within 1.5 min of midnight is refined.
    const near = R.NEW_MOONS.filter(e => Math.abs(e.minutesFromMidnight) < 1.5).map(e => e.utIso);
    assert.equal(near.length, R.NEAR_MIDNIGHT_REFINED.length);
    // Observed era: between the 0.15 min instant bound and the 1 min decision margin lies only the 60-degree term of
    // 2004-05-20 (0.77 min before midnight), which moves no civil date; so both margins give the same uncertain days.
    const between = [...R.NEW_MOONS, ...R.TERMS].filter(e => e.deltaTH !== null && Math.abs(e.minutesFromMidnight) > 0.15 && Math.abs(e.minutesFromMidnight) <= 1);
    assert.deepEqual(between.map(e => `${e.kind} ${e.deg ?? ''} ${e.utIso}`), ['term 60 2004-05-20T16:59Z']);
    assert.deepEqual(R.de441Calendar().undecided.find(u => u.utIso === '2004-05-20T16:59Z').affected, []);
});

test('DE441 calendar: structure, undecided events, and no interaction between undecided events', () => {
    const cal = R.de441Calendar();
    // 240 lunar years with one Tết each; 12 or 13 months per year.
    const tets = new Map();
    for (const m of cal.months) if (m.month === 1 && !m.leap) tets.set(m.lunarYear, m.start);
    for (let y = 1960; y <= 2199; y++) assert.ok(tets.has(y), `Tết ${y}`);
    for (const m of cal.months) assert.ok([29, 30].includes(m.end - m.start), `month length at ${R.isoOf(m.start)}`);
    const undecidedIds = cal.undecided.map(u => `${u.kind === 'term' ? `term${u.deg}` : 'nm'} ${u.utIso}`);
    assert.deepEqual(undecidedIds, [
        'nm 1967-07-07T17:00Z', 'nm 2054-05-07T17:00Z', 'nm 2072-12-09T16:59Z', 'nm 2077-11-15T17:00Z', 'nm 2085-10-18T17:00Z',
        'nm 2125-01-04T16:57Z', 'nm 2130-05-07T16:58Z', 'nm 2138-04-09T17:03Z', 'nm 2149-08-03T17:03Z', 'nm 2150-05-26T16:59Z',
        'nm 2153-10-17T17:01Z', 'nm 2159-05-17T16:58Z', 'nm 2175-01-22T17:00Z', 'nm 2179-02-06T17:05Z', 'nm 2183-05-21T17:06Z',
        'nm 2188-04-26T17:02Z', 'nm 2199-01-26T16:58Z',
        'term60 2004-05-20T16:59Z', 'term120 2038-07-22T17:00Z', 'term150 2074-08-22T17:00Z', 'term300 2111-01-20T17:01Z', 'term300 2144-01-20T17:03Z',
        'term180 2157-09-22T16:56Z', 'term210 2180-10-22T16:58Z', 'term60 2186-05-20T17:03Z', 'term270 2186-12-21T16:59Z',
        'term120 2187-07-22T16:54Z', 'term150 2194-08-22T16:54Z']);
    // Undecided principal terms move no civil date; each undecided new moon moves one 30-day month, 2183 two months.
    for (const u of cal.undecided) {
        if (u.kind === 'term') assert.equal(u.affected.length, 0, u.utIso);
        else assert.equal(u.affected.length, u.utIso.startsWith('2183') ? 59 : 30, u.utIso);
    }
    assert.equal(cal.uncertain.size, 539);
    // Joint flip of every undecided event changes exactly the union of the single flips (no interaction).
    const flipped = new Map(cal.undecided.map(u => [u.tt, u.alternativeDay]));
    const joint = R.assembleWith(e => (flipped.has(e.tt) && !e.decided ? flipped.get(e.tt) : e.day));
    const from = R.jdnOf(R.SUPPORTED_RANGE.from), to = R.jdnOf(R.SUPPORTED_RANGE.to);
    let changed = 0;
    for (let d = from; d <= to; d++) {
        const a = R.lunarIn(cal.months, d), b = R.lunarIn(joint, d);
        if (!same(a, b)) { changed++; assert.ok(cal.uncertain.has(d), `joint flip changes ${R.isoOf(d)} only jointly`); assert.ok(cal.uncertain.get(d).candidates.some(c => same(c, b)), R.isoOf(d)); }
    }
    assert.equal(changed, cal.uncertain.size);
});

// ---- 2. the published statements agree with the DE441 calendar (evidence cross-check, no adapter) -------------------
const v3Vietnamese = [...V3.DATE_STATEMENTS, ...V3.REGIONAL_DATE_STATEMENTS]
    .filter(s => s.calendar === 'VIETNAMESE' && s.solar >= R.SUPPORTED_RANGE.from)
    .map(s => ({ id: s.id, solar: s.solar, lunar: s.lunar, level: s.level === 'SAME_LINEAGE_AS_CONVERTER' ? 'SAME_LINEAGE' : s.level }));
const publishedRows = [...R.NOTICE_STATEMENTS.map(s => ({ id: s.id, solar: s.solar, lunar: s.lunar, level: s.level })), ...v3Vietnamese];

test('published Vietnamese statements: sources recorded, quotes short, and every date equals the DE441 UTC+7 calendar', () => {
    for (const [key, s] of Object.entries(R.SOURCES)) {
        assert.match(s.url, /^https:\/\//, key);
        assert.ok(['PUBLISHED_REFERENCE', 'PUBLISHED_SECONDARY'].includes(s.level), key);
        assert.ok(s.quote.split(/\s+/).length <= 15, `${key}: quote over 15 words`);
    }
    for (const r of publishedRows) {
        const e = R.expectedOn(r.solar);
        assert.equal(e.certainty, 'DECIDED', r.id);
        assert.ok(same(e.lunar, r.lunar), `${r.id}: source ${show(r.lunar)}, DE441 ${show(e.lunar)}`);
    }
    // Relative statements (Nhân Dân 2006): Vietnamese Tết one day / one month before the Chinese (HKO) Tết.
    const hko = V3.hkoMonthStartRows();
    for (const s of V3.RELATIVE_TET_STATEMENTS) {
        const cn = hko.find(r => r.lunar.year === s.lunarYear && r.lunar.month === 1 && !r.lunar.leap && r.solar.startsWith(`${s.lunarYear}-`));
        const vnTet = R.de441Calendar().months.find(m => m.lunarYear === s.lunarYear && m.month === 1 && !m.leap).start;
        const gap = R.jdnOf(cn.solar) - vnTet;
        if (s.relation === 'ONE_DAY_BEFORE_CHINESE') assert.equal(gap, 1, `${s.lunarYear}`);
        else assert.ok(gap === 29 || gap === 30, `${s.lunarYear}: ${gap}`);
    }
    const counts = {};
    for (const r of publishedRows) counts[r.level] = (counts[r.level] ?? 0) + 1;
    assert.deepEqual(counts, { PUBLISHED_REFERENCE: 24, PUBLISHED_SECONDARY: 33, SAME_LINEAGE: 5 });
});

test('hand-written rows (changed months 1960-1967, 1985, 2007) equal the DE441 calendar', () => {
    for (const c of R.CHANGED_MONTHS_1960_1967) {
        const ev = R.NEW_MOONS.find(e => e.utIso === c.newMoonUt);
        assert.ok(ev, `${c.id}: DE441 new moon ${c.newMoonUt}`);
        assert.equal(ev.utc7, c.utc7, c.id);
        assert.ok(ev.decided && ev.minutesFromMidnight < -5, `${c.id}: decided, before UTC+7 midnight`);
        assert.ok(same(R.expectedOn(c.firstDay).lunar, c.month), c.id);
        assert.ok(same(R.expectedOn(c.lastDay).lunar, { ...c.month, day: c.length }), c.id);
        assert.equal(R.jdnOf(c.nextMonthStart) - R.jdnOf(c.firstDay), c.length, c.id);
        assert.equal(R.expectedOn(c.nextMonthStart).lunar.day, 1, c.id);
        assert.equal(R.expectedOn(c.firstDay).level, 'COMPUTED_FROM_PUBLISHED_ASTRONOMY', c.id);
    }
    for (const r of R.REQUESTED_YEAR_ROWS) assert.ok(same(R.expectedOn(r.solar).lunar, r.lunar), `${r.id}: ${show(R.expectedOn(r.solar).lunar)}`);
    const solstice1984 = R.TERMS.find(t => t.deg === 270 && t.utIso.startsWith('1984-12-21'));
    assert.equal(solstice1984.utc7, '1984-12-21 23:23');
});

// ---- 3. the adapter ---------------------------------------------------------------------------------------------------
test('adapter contract: convention, range edges refused or accepted, invalid dates refused', () => {
    const convertB3 = requireAdapter();
    if ('B3_CALENDAR_CONVENTION' in adapter) assert.equal(adapter.B3_CALENDAR_CONVENTION, R.CONVENTION);
    if ('B3_SUPPORTED_RANGE' in adapter) assert.deepEqual({ ...adapter.B3_SUPPORTED_RANGE }, { ...R.SUPPORTED_RANGE });
    for (const iso of ['1959-12-31', '2200-01-01', '1959-01-01', '1900-06-15', '1800-01-31', '1200-01-01', '2500-12-31']) {
        const res = convertB3(parts(iso));
        assert.equal(res.ok, false, iso);
        assert.equal(res.code, 'DATE_OUT_OF_SUPPORTED_RANGE', iso);
    }
    for (const iso of ['1960-01-01', '2199-12-31', '2000-02-29']) {
        const res = convertB3(parts(iso));
        assert.equal(res.ok, true, iso);
        assert.equal(res.calendar.convention, R.CONVENTION, iso);
        assert.ok(same(lunarOf(res), R.expectedOn(iso).lunar), `${iso}: ${show(lunarOf(res))}`);
    }
    for (const d of [{ day: 29, month: 2, year: 2023 }, { day: 29, month: 2, year: 2100 }, { day: 31, month: 4, year: 2000 },
        { day: 0, month: 1, year: 2000 }, { day: 1, month: 13, year: 2000 }, { day: 1.5, month: 1, year: 2000 }]) {
        const res = convertB3(d);
        assert.equal(res.ok, false, JSON.stringify(d));
        assert.equal(res.code, 'INVALID_DATE', JSON.stringify(d));
    }
    // The first and last supported days.
    assert.ok(same(lunarOf(convertB3(parts('1960-01-01'))), { year: 1959, month: 12, day: 3, leap: false }));
    assert.ok(same(lunarOf(convertB3(parts('2199-12-31'))), R.expectedOn('2199-12-31').lunar));
});

const checkRow = (convertB3, iso, expected, label, stats) => {
    const res = convertB3(parts(iso));
    assert.equal(res.ok, true, `${label} ${iso}: ${res.code}`);
    assert.equal(res.calendar.convention, R.CONVENTION, iso);
    assert.ok(['COMPUTED', 'BOUNDARY_UNCERTAIN'].includes(res.calendar.certainty), iso);
    if (res.calendar.certainty === 'BOUNDARY_UNCERTAIN') assert.ok(res.calendar.reason, `${iso}: uncertain without reason`);
    const got = lunarOf(res);
    if (expected.certainty === 'UNDECIDED') {
        assert.equal(res.calendar.certainty, 'BOUNDARY_UNCERTAIN', `${label} ${iso}: DE441 undecided (${expected.causes.join('; ')}) but adapter says ${res.calendar.certainty}`);
        assert.ok(expected.candidates.some(c => same(c, got)), `${label} ${iso}: ${show(got)} not in ${expected.candidates.map(show)}`);
        // M1: on a flagged day the value is the best astronomical estimate, the DE441 nominal date (expected.lunar), not merely a candidate.
        assert.ok(same(got, expected.lunar), `${label} ${iso}: flagged value ${show(got)} is not the DE441 nominal ${show(expected.lunar)}`);
        stats.uncertainFlagged++;
        return;
    }
    const pin = PINNED[iso];
    if (same(got, expected.lunar)) {
        assert.ok(!pin, `${iso} is pinned but agrees now; remove the pin`);
        stats.match++;
        if (res.calendar.certainty === 'BOUNDARY_UNCERTAIN') stats.decidedButFlagged.push(iso);
        return;
    }
    assert.ok(pin, `${label} ${iso}: adapter ${show(got)} (${res.calendar.certainty}), expected ${show(expected.lunar)} [${expected.level}]`);
    assert.equal(show(got), pin.adapter, `${iso}: pinned adapter value`);
    assert.equal(res.calendar.certainty, pin.certainty, `${iso}: pinned certainty`);
    stats.pinned.push(iso);
};

test('adapter reproduces every reference row (published statements, hand-written rows, generated DE441 rows)', () => {
    const convertB3 = requireAdapter();
    const stats = { match: 0, uncertainFlagged: 0, pinned: [], decidedButFlagged: [] };
    const rows = [
        ...publishedRows.map(r => ({ ...r, expected: { ...R.expectedOn(r.solar), lunar: r.lunar } })),
        ...R.CHANGED_MONTHS_1960_1967.flatMap(c => [c.firstDay, c.lastDay, c.nextMonthStart, R.isoOf(R.jdnOf(c.firstDay) - 1)]
            .map(solar => ({ id: c.id, solar, expected: R.expectedOn(solar) }))),
        ...R.REQUESTED_YEAR_ROWS.map(r => ({ id: r.id, solar: r.solar, expected: { ...R.expectedOn(r.solar), lunar: r.lunar } })),
        ...R.generatedRows().map(r => ({ id: r.id, solar: r.solar, expected: r })),
        ...R.NEAR_MIDNIGHT_REFINED.flatMap(r => [r.nominalMonthStart, R.isoOf(R.jdnOf(r.nominalMonthStart) - 1)]
            .map(solar => ({ id: r.id, solar, expected: R.expectedOn(solar) })))
    ];
    for (const r of rows) checkRow(convertB3, r.solar, r.expected, r.id, stats);
    console.log(`b3 oracle rows: ${rows.length}; match ${stats.match}; undecided flagged ${stats.uncertainFlagged}; pinned ${stats.pinned.length}; `
        + `decided but flagged by the adapter ${stats.decidedButFlagged.length}`);
});

test('adapter sweep: every civil day 1960-01-01..2199-12-31 equals the DE441 UTC+7 calendar or is flagged where DE441 is undecided', () => {
    const convertB3 = requireAdapter();
    const stats = { match: 0, uncertainFlagged: 0, pinned: [], decidedButFlagged: [] };
    const from = R.jdnOf(R.SUPPORTED_RANGE.from), to = R.jdnOf(R.SUPPORTED_RANGE.to);
    for (let d = from; d <= to; d++) { const iso = R.isoOf(d); checkRow(convertB3, iso, R.expectedOn(iso), 'sweep', stats); }
    assert.equal(stats.match + stats.uncertainFlagged + stats.pinned.length, to - from + 1);
    assert.equal(stats.uncertainFlagged, 539);
    assert.deepEqual(stats.pinned.sort(), Object.keys(PINNED).sort(), 'every pin is exercised');
    // The four changed months are corrections (adapter differs from legacy there and must be decided, not flagged).
    for (const c of R.CHANGED_MONTHS_1960_1967) assert.equal(convertB3(parts(c.firstDay)).calendar.certainty, 'COMPUTED', c.id);
    const byYear = {};
    for (const iso of stats.decidedButFlagged) byYear[iso.slice(0, 4)] = (byYear[iso.slice(0, 4)] ?? 0) + 1;
    console.log(`b3 oracle sweep: ${to - from + 1} days; match ${stats.match}; undecided flagged ${stats.uncertainFlagged}; `
        + `pinned ${stats.pinned.length}; decided by DE441 but flagged by the adapter ${stats.decidedButFlagged.length} ${JSON.stringify(byYear)}`);
});
