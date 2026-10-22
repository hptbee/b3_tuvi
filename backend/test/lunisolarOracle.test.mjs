// Independent lunisolar oracle vs the production converter (solarToLunar, black box) and the internal
// lưu niên Thái Tuế pointer. The oracle (fixtures/independentLunisolar.mjs) is pure astronomy (Meeus
// ch. 7/25/49) plus the stated Vietnamese month rule; it never reads backend/src/engine/lunar.js.
// Engineering calendar evidence only: no fortune text, no expert verification.
// Evidence and the status recommendations built on it: docs/engineering/TEMPORAL_SOURCE_VALIDATION_V2.md.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { solarToLunar } from '../src/engine/lunar.js';
import { luuThaiTuePosition } from '../src/time/temporalStructure.js';
import { chartForDate } from './fixtures/timeContextChart.mjs';
import { newMoons as publishedNewMoons, localDay } from './fixtures/calendarUtc7.mjs';
import * as O from './fixtures/independentLunisolar.mjs';

const FIRST = 1800, LAST = 2199, CORE_FIRST = 1900, CORE_LAST = 2100;
const events = O.computeEvents(FIRST, LAST);
// Version 3 margins (measured against DE441; ORACLE_V3.md section 3) drive every assertion below. The version 2 model
// (flat 10 / 30 min) is kept only to re-derive the version 2 NEAR_BOUNDARY list (historical; the runtime window constant was
// removed in Calendar V4, the pointer now follows the B3 convention, see temporalEvidence.test.mjs).
const model = O.buildCalendar(FIRST, LAST, { events, offset: O.historicalMeridianHours });
const modelV2 = O.buildCalendar(FIRST, LAST, { events, offset: O.historicalMeridianHours, margins: 'v2' });
const yearOf = new Map(model.years.map(y => [y.lunarYear, y]));
const isNearYear = y => y.nearBoundary.tet || y.nearBoundary.leap;
const lunarAt = dn => { const d = O.dayNumberToDate(dn); return solarToLunar(d.day, d.month, d.year); };
const ref = JSON.parse(readFileSync(new URL('../src/data/placementReference.json', import.meta.url), 'utf8'));
const pinnedKeys = (kind, nearBoundary = false) => O.DIVERGENCES.filter(d => d.kind === kind && Boolean(d.nearBoundary) === nearBoundary)
    .map(d => `${d.kind}:${d.date}`).sort();
const counts = {};

// Converter facts per lunar year, from a day-by-day scan (independent of the oracle's month starts).
const converter = new Map();
for (let d = O.dayNumber(FIRST, 1, 1); d <= O.dayNumber(LAST, 12, 31); d++) {
    const l = lunarAt(d);
    if (!converter.has(l.lunarYear)) converter.set(l.lunarYear, { tet: null, leap: new Set(), starts: new Map() });
    const c = converter.get(l.lunarYear);
    if (l.lunarDay === 1) c.starts.set(d, `${l.lunarMonth}${l.isLeapMonth ? 'L' : ''}`);
    if (l.lunarDay === 1 && l.lunarMonth === 1 && !l.isLeapMonth) c.tet = d;
    if (l.isLeapMonth) c.leap.add(l.lunarMonth);
}

test('oracle new moons reproduce the 24 published AstroPixels instants (2007, 2023) within 2 minutes', () => {
    let maxMinutes = 0;
    for (const [year, list] of Object.entries(publishedNewMoons)) for (const s of list) {
        const utc = `${year}-${s}Z`, jd = Date.parse(utc) / 86400000 + 2440587.5;
        const nm = events.newMoons.reduce((b, e) => (Math.abs(e.ut - jd) < Math.abs(b.ut - jd) ? e : b));
        maxMinutes = Math.max(maxMinutes, Math.abs(nm.ut - jd) * 1440);
        // Same UTC+7 civil day as the published instant (no published instant is within 2 min of midnight).
        assert.equal((Math.floor(nm.ut + 0.5 + 7 / 24) - 2440588) * 86400000, localDay(utc, 7), utc);
    }
    assert.ok(maxMinutes <= 2, `max deviation ${maxMinutes} min`);
    counts.astroPixelsMaxMinutes = Number(maxMinutes.toFixed(2));
});

test('oracle reproduces the published Vietnamese Tết and leap-month tables; UTC+8 gives the reported Chinese dates', () => {
    for (const c of ref.tetDates.cases) {
        const y = yearOf.get(c.year);
        assert.equal(y.tet, O.dayNumber(c.year, c.month, c.day), `Tết ${c.year}`);
        assert.equal(y.branch, c.chiName);
    }
    for (const c of ref.leapMonths.cases) assert.equal(yearOf.get(c.year).leapMonth, c.lunarMonth, `leap ${c.year}`);
    // TEMPORAL_STRUCTURE_V1 2.3: China celebrated 30 Jan 1968, 20 Feb 1985, 18 Feb 2007 (UTC+8 calendar).
    const utc8 = O.buildCalendar(1968, 2007, { offset: 8 });
    const tet8 = y => utc8.years.find(r => r.lunarYear === y).tetIso;
    assert.deepEqual([tet8(1968), tet8(1985), tet8(2007)], ['1968-01-30', '1985-02-20', '2007-02-18']);
});

const nearList = m => m.years.filter(isNearYear).map(y => ({ lunarYear: y.lunarYear, tet: y.tetIso, leapMonth: y.leapMonth,
    nearTet: y.nearBoundary.tet, nearLeap: y.nearBoundary.leap, alternatives: y.alternatives,
    causes: y.causes.map(c => `${c.kind}${c.deg === null ? '' : ` ${c.deg}`} ${c.utIso} (${c.minutesFromLocalMidnight} min)`),
    converterTet: O.isoOf(converter.get(y.lunarYear).tet), converterLeap: [...converter.get(y.lunarYear).leap][0] ?? null }));

test('NEAR_BOUNDARY years are listed explicitly and pinned (never silently skipped)', () => {
    // Pinned with the converter's value for transparency; exact agreement is not asserted for the near property.
    const computed = nearList(model);
    assert.deepEqual(computed, O.NEAR_BOUNDARY_YEARS_V3);
    counts.nearBoundaryYears = computed.length;
    counts.nearBoundaryCore = computed.filter(y => y.lunarYear >= CORE_FIRST && y.lunarYear <= CORE_LAST).length;
    // Version 2 list (flat 10 / 30 min), still the basis of the runtime window constant.
    assert.deepEqual(nearList(modelV2), O.NEAR_BOUNDARY_YEARS);
    // Every version 3 near year is a version 2 near year (the margins only shrank up to 2025 and are equal after).
    const v2 = new Set(O.NEAR_BOUNDARY_YEARS.map(y => y.lunarYear));
    assert.ok(O.NEAR_BOUNDARY_YEARS_V3.every(y => v2.has(y.lunarYear)));
});

test('NEAR_BOUNDARY years: the converter value lies within the oracle candidates, otherwise it is a pinned divergence', () => {
    const pinned = O.DIVERGENCES.filter(d => d.nearBoundary).map(d => `${d.kind}:${d.date}`).sort();
    for (const m of [model, modelV2]) {
        const outside = [];
        for (const y of m.years.filter(isNearYear)) {
            const c = converter.get(y.lunarYear), leap = [...c.leap][0] ?? null;
            if (y.nearBoundary.tet && ![y.tetIso, ...y.alternatives.tet].includes(O.isoOf(c.tet))) outside.push(`tet:${y.tetIso}`);
            if (y.nearBoundary.leap && ![y.leapMonth, ...y.alternatives.leapMonth].includes(leap)) outside.push(`leap:${y.lunarYear}`);
        }
        assert.deepEqual(outside.sort(), pinned, m.margins);
    }
});

test('every lunar year: solarToLunar(Tết) is 1/1, the day before is not month 1, the branch changes exactly at Tết', () => {
    const mismatches = [];
    let agree = 0, core = 0, checked = 0;
    for (const y of model.years) {
        if (y.nearBoundary.tet || y.lunarYear === FIRST) continue;
        checked++;
        const t = lunarAt(y.tet), before = lunarAt(y.tet - 1);
        const ok = t.lunarDay === 1 && t.lunarMonth === 1 && !t.isLeapMonth && t.lunarYear === y.lunarYear && t.chiName === y.branch
            && before.lunarMonth !== 1 && before.lunarYear === y.lunarYear - 1 && before.chiName === O.yearBranch(y.lunarYear - 1)
            && converter.get(y.lunarYear).tet === y.tet;
        if (ok) { agree++; if (y.lunarYear >= CORE_FIRST && y.lunarYear <= CORE_LAST) core++; } else mismatches.push(`tet:${y.tetIso}`);
    }
    assert.deepEqual(mismatches.sort(), pinnedKeys('tet', false));
    Object.assign(counts, { tetChecked: checked, tetAgree: agree, tetAgreeCore: core });
});

test('leap-month agreement per lunar year (which month is leap, or none)', () => {
    const mismatches = [];
    let agree = 0, core = 0, checked = 0;
    for (const y of model.years) {
        if (y.nearBoundary.leap || y.lunarYear === FIRST || y.lunarYear === LAST) continue;
        checked++;
        const leaps = [...converter.get(y.lunarYear).leap];
        if (leaps.length <= 1 && (leaps[0] ?? null) === y.leapMonth) { agree++; if (y.lunarYear >= CORE_FIRST && y.lunarYear <= CORE_LAST) core++; }
        else mismatches.push(`leap:${y.lunarYear}`);
    }
    assert.deepEqual(mismatches.sort(), pinnedKeys('leap', false));
    Object.assign(counts, { leapChecked: checked, leapAgree: agree, leapAgreeCore: core });
});

test('every month start agrees, except near-midnight new moons (listed) and pinned divergences', () => {
    const mismatches = [];
    let agree = 0, near = 0;
    for (const y of model.years) {
        if (y.lunarYear === FIRST || y.lunarYear === LAST) continue;
        for (const m of y.months) {
            if (m.nearStart || isNearYear(y)) { near++; continue; }
            const label = `${m.month}${m.leap ? 'L' : ''}`;
            const l = lunarAt(m.start), before = lunarAt(m.start - 1);
            if (l.lunarDay === 1 && `${l.lunarMonth}${l.isLeapMonth ? 'L' : ''}` === label && before.lunarDay !== 1) agree++;
            else mismatches.push(`month_start:${O.isoOf(m.start)}`);
        }
    }
    assert.deepEqual(mismatches.sort(), pinnedKeys('month_start'));
    Object.assign(counts, { monthStartsAgree: agree, monthStartsNearOrNearYear: near });
});

test('every divergence has a documented reason and lies in the measured range', () => {
    for (const d of O.DIVERGENCES) {
        assert.ok(['tet', 'leap', 'month_start'].includes(d.kind) && typeof d.reason === 'string' && d.reason.length > 40, JSON.stringify(d));
        assert.ok(/^\d{4}(-\d{2}-\d{2})?$/.test(d.date));
    }
    counts.divergences = O.DIVERGENCES.length;
    counts.divergencesCore = O.DIVERGENCES.filter(d => Number(d.date.slice(0, 4)) >= CORE_FIRST && Number(d.date.slice(0, 4)) <= CORE_LAST).length;
});

test('meridian windows: pure UTC+7 vs the converter before 1968, and North (UTC+7) vs South (UTC+8) 1968-1975, are pinned', () => {
    const u7 = O.buildCalendar(FIRST, 1976, { events, offset: 7 }), u8 = O.buildCalendar(1968, 1976, { offset: 8 });
    const windows = [];
    for (const y of u7.years) {
        if (y.lunarYear > 1967) break;
        const m = yearOf.get(y.lunarYear);
        if (y.tet !== m.tet) windows.push({ kind: 'utc7_vs_historical_meridian', lunarYear: y.lunarYear, utc7Tet: y.tetIso, converterTet: O.isoOf(converter.get(y.lunarYear).tet) });
    }
    for (const y of u8.years) {
        const n = u7.years.find(r => r.lunarYear === y.lunarYear);
        if (y.lunarYear <= 1975 && y.tet !== n.tet) windows.push({ kind: 'north_utc7_vs_south_utc8', lunarYear: y.lunarYear, utc7Tet: n.tetIso, utc8Tet: y.tetIso });
    }
    assert.deepEqual(windows, O.MERIDIAN_YEAR_WINDOWS);
    // The converter follows the North (UTC+7) calendar from 1968.
    for (const w of windows.filter(x => x.kind === 'north_utc7_vs_south_utc8')) assert.equal(O.isoOf(converter.get(w.lunarYear).tet), w.utc7Tet);
});

test('the converter Tết and the Lập Xuân year differ on a pinned number of civil days (1900-2100)', () => {
    let differ = 0, total = 0;
    for (let d = O.dayNumber(1900, 1, 1); d <= O.dayNumber(2100, 12, 31); d++) {
        total++;
        const gy = O.dayNumberToDate(d).year, l = lunarAt(d);
        const solarYear = d >= O.lapXuanDay(gy, 7) ? gy : gy - 1;
        if (l.lunarYear !== solarYear) differ++;
    }
    assert.equal(total, 73414);
    assert.equal(differ, O.LAP_XUAN_DIFFERING_DAYS_1900_2100);
});

// Calendar V4: the pointer follows the B3 convention (UTC+7) over 1960..2199, so this sweep uses the UTC+7 oracle model (the
// H-MER `model` above still serves the converter comparisons). Dates whose lunar year is boundary-uncertain are UNRESOLVED.
const modelUtc7 = O.buildCalendar(1960, LAST, { events });
test('luuThaiTuePosition around every Tết 1960-2199 (B3 UTC+7 convention): new branch on Tết, previous branch the day before, palace branch = view branch', () => {
    const natal = chartForDate(15, 6, 1890);
    const branchOfPalace = new Map(natal.palaces.map(p => [p.id, p.branchName]));
    const view = dn => { const d = O.dayNumberToDate(dn); return luuThaiTuePosition(natal, { view: { date: d, timezone: 'Asia/Ho_Chi_Minh' }, conventions: { yearBoundary: 'lunar_new_year' } }); };
    let checked = 0;
    for (const y of modelUtc7.years) {
        if (y.lunarYear < 1960 || y.nearBoundary.tet) continue;
        const on = view(y.tet), before = view(y.tet - 1);
        if (on.status === 'UNRESOLVED' || before.status === 'UNRESOLVED') { assert.fail(`unexpected UNRESOLVED around the decided Tet ${y.tetIso}`); }
        assert.equal(on.status, 'SUPPORTED');
        assert.equal(on.branch, y.branch, `Tết ${y.tetIso}`);
        assert.equal(before.branch, O.yearBranch(y.lunarYear - 1), `eve of ${y.tetIso}`);
        assert.equal(branchOfPalace.get(on.palaceId), on.branch);
        assert.equal(branchOfPalace.get(before.palaceId), before.branch);
        checked++;
    }
    // Leap months cannot move the pointer: a leap month and the ordinary month of the same number give one branch.
    let leapPairs = 0;
    for (const y of modelUtc7.years) {
        if (y.lunarYear < 1960 || y.leapMonth === null || y.nearBoundary.leap || y.nearBoundary.tet) continue;
        const pair = y.months.filter(m => m.month === y.leapMonth);
        assert.equal(pair.length, 2);
        assert.deepEqual(pair.map(m => view(m.start).branch), [y.branch, y.branch]);
        leapPairs++;
    }
    // L7: the sweep must not silently check nothing. 240 lunar years 1960..2199 less the 4 whose Tết is near midnight
    // (2117, 2175, 2179, 2199, the year-uncertain dates) = 236 checked; 86 of the leap years have no near event.
    assert.deepEqual(modelUtc7.years.filter(y => y.nearBoundary.tet).map(y => y.lunarYear), [2117, 2175, 2179, 2199]);
    assert.equal(modelUtc7.years.length, 240);
    assert.equal(checked, 236);
    assert.equal(leapPairs, 86);
    counts.pointerTetChecks = checked;
});

test('summary (logged for the validation document)', () => {
    console.log(`lunisolar oracle ${O.ORACLE_ID}: ${JSON.stringify({ range: `${FIRST}-${LAST}`, core: `${CORE_FIRST}-${CORE_LAST}`, ...counts })}`);
});
