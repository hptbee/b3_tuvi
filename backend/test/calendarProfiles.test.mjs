// Calendar profiles (Calendar V3): registry contract, table structure, fail-closed handling, isolation and the
// impact report. Engineering evidence only.
//
// Honesty note: the month-start tables are GENERATED from the independent oracle (fixtures/independentLunisolar.mjs).
// Comparing them with the oracle's Tet dates is therefore a consistency check of the table build and the lookup, not
// independent evidence of the calendar. Independent evidence lives in lunisolarOracle.test.mjs and the published fixtures.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { solarToLunar } from '../src/engine/lunar.js';
import {
    LEGACY_PROFILE_ID, PROFILE_STATUS, civilToJdn, convertWithProfile, getProfile, getProfileRows, listProfileIds, validateTableFile, unsafeLookupRaw
} from '../src/calendar/calendarProfiles.js';
import * as O from './fixtures/independentLunisolar.mjs';
import { build as buildTables, PROFILE_DEFINITIONS } from '../scripts/buildCalendarProfiles.mjs';
import { REPORT_PATH, ROOT, calendarLevel, chartLevel } from '../scripts/calendarImpactReport.mjs';

const BACKEND = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TABLE_IDS = listProfileIds().filter((id) => id !== LEGACY_PROFILE_ID);
const COMPARISON_IDS = TABLE_IDS.filter((id) => id.startsWith('astro-')); // unsegmented, 1900-2100
const day = (iso) => { const [year, month, d] = iso.split('-').map(Number); return { year, month, day: d }; };
const dateOfJd = (jd) => O.dayNumberToDate(jd);

test('registry lists the legacy profile, the three comparison table profiles and the two Vietnamese segmented profiles', () => {
    assert.deepEqual(listProfileIds(), [LEGACY_PROFILE_ID, 'astro-hmer-v1', 'astro-utc7-v1', 'astro-utc8-v1', 'vn-historical-experimental-v1', 'vn-reference-v1']);
    assert.deepEqual(PROFILE_DEFINITIONS.map((d) => d.profileId).sort(), TABLE_IDS);
    for (const id of listProfileIds()) {
        const p = getProfile(id);
        assert.equal(p.profileId, id);
        assert.ok(p.label && p.version >= 1 && p.range.from < p.range.to && p.provenance.length && p.evidenceStatus.length);
        assert.ok(p.provenance.every((x) => ['PUBLISHED_REFERENCE', 'PUBLISHED_SECONDARY', 'PUBLISHED_ASTRONOMY', 'COMPUTED_ASTRONOMY', 'ENGINE_CONVENTION', 'AI_RECALL'].includes(x.kind)));
    }
    assert.equal(getProfile('astro-hmer-v1').provenance.some((x) => x.kind === 'AI_RECALL'), true, 'H-MER change years are labelled AI_RECALL');
    assert.equal(getProfile('astro-utc7-v1').provenance.some((x) => x.kind === 'AI_RECALL'), false);
    assert.equal(getProfile('nope'), null);
});

test('civilToJdn agrees with the oracle day number', () => {
    for (let jd = O.dayNumber(1900, 1, 1); jd <= O.dayNumber(2100, 12, 31); jd += 17) {
        const d = dateOfJd(jd);
        assert.equal(civilToJdn(d.year, d.month, d.day), jd);
    }
});

test('legacy profile is identical to solarToLunar on a dense sample and blocks outside 1800-2199', () => {
    let n = 0, unresolved = 0;
    for (let jd = O.dayNumber(1800, 1, 1); jd <= O.dayNumber(2199, 12, 31); jd += (n % 3) + 5, n++) {
        const d = dateOfJd(jd), l = solarToLunar(d.day, d.month, d.year), r = convertWithProfile(LEGACY_PROFILE_ID, d);
        assert.notEqual(r.status, PROFILE_STATUS.BLOCKED);
        if (r.status === 'UNRESOLVED') { assert.equal(r.lunar, null, 'an UNRESOLVED legacy date carries no value'); unresolved++; continue; }
        assert.deepEqual(r.lunar, { lunarYear: l.lunarYear, lunarMonth: l.lunarMonth, lunarDay: l.lunarDay, isLeapMonth: l.isLeapMonth, canName: l.canName, chiName: l.chiName });
    }
    for (let jd = O.dayNumber(2023, 1, 1); jd <= O.dayNumber(2024, 12, 31); jd++) {
        const d = dateOfJd(jd), l = solarToLunar(d.day, d.month, d.year), r = convertWithProfile(LEGACY_PROFILE_ID, d);
        assert.deepEqual([r.lunar.lunarYear, r.lunar.lunarMonth, r.lunar.lunarDay, r.lunar.isLeapMonth], [l.lunarYear, l.lunarMonth, l.lunarDay, l.isLeapMonth]);
    }
    assert.ok(unresolved > 1000, 'the 1800-1899 range is UNRESOLVED and withheld');
    assert.equal(convertWithProfile(LEGACY_PROFILE_ID, { day: 31, month: 12, year: 1799 }).status, 'BLOCKED');
    assert.equal(convertWithProfile(LEGACY_PROFILE_ID, { day: 1, month: 1, year: 2200 }).lunar, null);
    // Evidence status mirrors calendarEvidence.
    const w = convertWithProfile(LEGACY_PROFILE_ID, day('1850-06-01'));
    assert.deepEqual([w.status, w.lunar], ['UNRESOLVED', null]);
    const t = convertWithProfile(LEGACY_PROFILE_ID, day('1925-01-24'));
    assert.deepEqual([t.status, t.reason, t.lunar], ['UNRESOLVED', 'CONVERTER_TET_UNEXPLAINED', null]);
    assert.equal(convertWithProfile(LEGACY_PROFILE_ID, day('2024-02-10')).status, 'SUPPORTED_WITH_CONVENTION');
});

test('table structure: sorted rows, 29/30 day months, coherent numbering, lookups match the tables own month starts', () => {
    for (const id of COMPARISON_IDS) {
        const rows = getProfileRows(id), rec = getProfile(id);
        assert.ok(rows.length > 2400);
        assert.ok(rows[0][0] <= civilToJdn(1900, 1, 1) && rows.at(-1)[0] > civilToJdn(2100, 12, 31));
        for (let i = 1; i < rows.length; i++) {
            const [p, c] = [rows[i - 1], rows[i]], gap = c[0] - p[0];
            assert.ok(gap === 29 || gap === 30, `${id} month length ${gap}`);
            if (c[3] === 1) { assert.equal(c[2], p[2], `${id}: leap month repeats the number`); assert.equal(c[1], p[1]); }
            else {
                const base = p[3] === 1 ? p[2] : p[2]; // the number is that of the previous (leap or not) month
                assert.equal(c[2], base === 12 ? 1 : base + 1, `${id}: month number sequence at jd ${c[0]}`);
                assert.equal(c[1], base === 12 ? p[1] + 1 : p[1], `${id}: lunar year changes only after month 12`);
            }
        }
        // Lookup against the table's own starts (structural, near rows excluded here and tested separately).
        for (let i = 1; i < rows.length - 1; i++) {
            const [start, year, month, leap, near] = rows[i];
            const lo = Math.max(start, civilToJdn(1900, 1, 1)), hi = Math.min(rows[i + 1][0] - 1, civilToJdn(2100, 12, 31));
            if (near !== 0 || rows[i + 1][4] === 1 || lo > hi) continue;
            for (const jd of [lo, Math.floor((lo + hi) / 2), hi]) {
                const r = convertWithProfile(id, dateOfJd(jd));
                assert.equal(r.status, 'SUPPORTED_WITH_CONVENTION');
                assert.deepEqual([r.lunar.lunarYear, r.lunar.lunarMonth, r.lunar.lunarDay, r.lunar.isLeapMonth], [year, month, jd - start + 1, leap === 1]);
            }
        }
        // can/chi derive from the lunar year with the converter's own naming rule.
        const r = convertWithProfile(id, day('2024-02-10'));
        assert.deepEqual([r.lunar.canName, r.lunar.chiName], ['Giáp', 'Thìn']);
        assert.equal(rec.range.from, '1900-01-01');
    }
});

test('Tet dates of the astro profiles match the oracle that generated them (consistency check, not independent evidence)', () => {
    const offsets = { 'astro-utc7-v1': 7, 'astro-utc8-v1': 8, 'astro-hmer-v1': O.historicalMeridianHours };
    const events = O.computeEvents(1899, 2101);
    for (const [id, offset] of Object.entries(offsets)) {
        const model = O.buildCalendar(1899, 2101, { events, offset });
        let checked = 0, nearSkipped = 0;
        for (const y of model.years) {
            if (y.lunarYear < 1901 || y.lunarYear > 2100) continue;
            const tet = day(y.tetIso), r = convertWithProfile(id, tet);
            if (y.nearBoundary.tet) { nearSkipped++; assert.equal(r.status, 'UNRESOLVED', `${id} ${y.lunarYear} near Tet is withheld`); continue; }
            assert.equal(r.status, 'SUPPORTED_WITH_CONVENTION', `${id} ${y.tetIso}`);
            assert.deepEqual([r.lunar.lunarYear, r.lunar.lunarMonth, r.lunar.lunarDay, r.lunar.isLeapMonth], [y.lunarYear, 1, 1, false], `${id} Tet ${y.lunarYear}`);
            const before = convertWithProfile(id, dateOfJd(O.dayNumber(tet.year, tet.month, tet.day) - 1));
            if (before.lunar) assert.deepEqual([before.lunar.lunarYear, before.lunar.lunarMonth], [y.lunarYear - 1, 12]);
            checked++;
        }
        assert.ok(checked >= 190, `${id} checked ${checked}`);
        assert.ok(nearSkipped < 12);
    }
});

test('near-boundary and out-of-range dates are withheld, never a confident value (near is a bit set; the day before a START month too)', () => {
    for (const id of COMPARISON_IDS) {
        const rows = getProfileRows(id);
        let startRows = 0, numberingRows = 0, both = 0;
        for (let i = 1; i < rows.length - 1; i++) {
            const [start, , , , near, basis] = rows[i];
            assert.ok(near >= 0 && near <= 3 && (basis === 0 || basis === 1));
            if (start < civilToJdn(1900, 1, 3) || rows[i + 1][0] > civilToJdn(2100, 12, 29)) continue;
            if (near === 3) both++;
            const withheld = (jd, why) => {
                const r = convertWithProfile(id, dateOfJd(jd));
                assert.equal(r.status, 'UNRESOLVED', `${id} ${why} jd ${jd}`);
                assert.equal(r.lunar, null);
                return r.reason;
            };
            if (near & 1) { // START: every day of the month, and the day before
                startRows++;
                for (const jd of [start - 1, start, start + 10, rows[i + 1][0] - 1]) assert.match(withheld(jd, 'START'), /^MONTH_(START|NUMBERING)_/);
            }
            if (near & 2) { // NUMBERING
                numberingRows++;
                assert.match(withheld(start + 3, 'NUMBERING'), /^MONTH_(START|NUMBERING)_/);
            }
            if (rows[i + 1][4] & 1) withheld(rows[i + 1][0] - 1, 'day before a START month');
        }
        assert.ok(startRows > 0, `${id} has near start rows`);
        assert.ok(id === 'astro-utc8-v1' ? numberingRows > 0 : true);
        assert.ok(both >= 0);
        for (const d of ['1899-12-31', '2101-01-01', '1800-01-01', '2199-12-31']) {
            const r = convertWithProfile(id, day(d));
            assert.equal(r.status, 'BLOCKED', `${id} ${d}`); assert.equal(r.lunar, null); assert.equal(r.reason, 'DATE_OUTSIDE_PROFILE_RANGE');
        }
        assert.equal(convertWithProfile(id, day('1900-01-01')).status === 'BLOCKED', false);
        assert.equal(convertWithProfile(id, day('2100-12-31')).status === 'BLOCKED', false);
    }
});

test('validateTableFile fails closed on a malformed or tampered profile file (review L1)', () => {
    const base = JSON.parse(readFileSync(new URL('../src/calendar/profiles/vn-reference-v1.json', import.meta.url), 'utf8'));
    const NAME = 'vn-reference-v1.json';
    const rehash = (file) => { const { dataSha256, ...rest } = file; return { ...file, dataSha256: createHash('sha256').update(JSON.stringify(rest)).digest('hex') }; };
    const clone = () => structuredClone(base);
    const rejects = (mutate, pattern, { resign = true } = {}) => {
        const file = clone();
        mutate(file);
        assert.throws(() => validateTableFile(resign ? rehash(file) : file, NAME), pattern);
    };
    assert.doesNotThrow(() => validateTableFile(clone(), NAME));
    // The hash covers the whole file: editing any field without re-signing is caught.
    rejects((x) => { x.rows[5][1] += 1; }, /dataSha256 mismatch/, { resign: false });
    rejects((x) => { x.segments[2].status = 'SUPPORTED_WITH_CONVENTION'; }, /dataSha256 mismatch/, { resign: false });
    rejects((x) => { x.segments[3].windows.pop(); }, /dataSha256 mismatch/, { resign: false });
    rejects((x) => { x.label = 'edited'; }, /dataSha256 mismatch/, { resign: false });
    // Structural checks run even when the file is re-signed.
    rejects((x) => { [x.rows[10], x.rows[11]] = [x.rows[11], x.rows[10]]; }, /rows not sorted|month length/);
    rejects((x) => { x.rows[20][0] += 3; }, /month length/);
    rejects((x) => { x.rows[20][4] = 4; }, /near code 4/);
    rejects((x) => { x.rows[20][4] = -1; }, /near code -1/);
    rejects((x) => { x.rows[20][2] = 13; }, /month 13/);
    rejects((x) => { x.rows[20][2] = 0; }, /month 0/);
    rejects((x) => { x.rows[20][3] = 2; }, /leap flag/);
    rejects((x) => { x.rows[20][5] = 2; }, /basis/);
    rejects((x) => { x.rows[20].pop(); }, /6-tuples/);
    rejects((x) => { x.rows[20][1] = 1.5; }, /6-tuples/);
    rejects((x) => { x.rowCount += 1; }, /bad rows/);
    rejects((x) => { x.schema = 'calendar-profile-table/v1'; }, /bad schema/);
    rejects((x) => { x.segments[1].from = '1929-01-02'; }, /not contiguous/);
    rejects((x) => { x.segments[4].to = '2100-12-30'; }, /segments do not end/);
    rejects((x) => { x.segments[0].source = 'INVENTED'; }, /source/);
    rejects((x) => { x.segments[0].status = 'INVALID_INPUT'; }, /status/);
    rejects((x) => { x.segments[0].windows[0].status = 'SUPPORTED'; }, /windows/);
    rejects((x) => { delete x.segments[0].windows[0].basis; }, /windows/);
    rejects((x) => { x.segments[0].windows[0].from = '1900-01-01'; }, /windows/);
    rejects((x) => { x.segments[0].evidence = {}; }, /evidence/);
    rejects((x) => { x.rows = x.rows.slice(0, 1000); x.rowCount = 1000; }, /do not cover the TABLE segments/);
    rejects((x) => { x.provenance = [{ kind: 'MADE_UP', ref: 'x' }]; }, /provenance/);
    // Unsegmented profile: rows must cover the range.
    const flat = JSON.parse(readFileSync(new URL('../src/calendar/profiles/astro-utc7-v1.json', import.meta.url), 'utf8'));
    flat.rows = flat.rows.slice(0, 2000); flat.rowCount = 2000;
    assert.throws(() => validateTableFile(rehash(flat), 'astro-utc7-v1.json'), /rows do not cover the range/);
    assert.throws(() => validateTableFile(rehash(base), 'wrong-name.json'), /profileId does not match/);
    // An unknown near code that slipped past validation would still fail closed (all bits set) in the lookup: covered by validation above.
});

test('strict input validation returns INVALID_INPUT and never throws or converts', () => {
    const bad = [null, undefined, 5, 'x', [], {}, { day: 1, month: 1 }, { day: '1', month: 1, year: 2000 }, { day: 1.5, month: 1, year: 2000 },
        { day: 1, month: 13, year: 2000 }, { day: 1, month: 0, year: 2000 }, { day: 0, month: 1, year: 2000 }, { day: 30, month: 2, year: 2000 },
        { day: 29, month: 2, year: 1900 }, { day: 31, month: 4, year: 2000 }, { day: NaN, month: 1, year: 2000 }, { day: 1, month: 1, year: Infinity },
        { day: 1, month: 1, year: 1500 }, { day: 1, month: 1, year: 10000 }, { day: true, month: 1, year: 2000 }];
    for (const id of listProfileIds()) for (const input of bad) {
        const r = convertWithProfile(id, input);
        assert.equal(r.status, 'INVALID_INPUT', `${id} ${JSON.stringify(input)}`);
        assert.equal(r.lunar, null); assert.equal(typeof r.reason, 'string');
    }
    for (const id of [undefined, null, 7, {}, 'missing-profile', '__proto__', 'constructor']) {
        const r = convertWithProfile(id, day('2000-01-01'));
        assert.equal(r.status, 'INVALID_INPUT'); assert.equal(r.reason, 'UNKNOWN_PROFILE'); assert.equal(r.lunar, null);
    }
    assert.equal(convertWithProfile('astro-utc7-v1', day('2000-02-29')).status, 'SUPPORTED_WITH_CONVENTION');
});

test('results and profile records are deep-frozen and the module keeps no mutable state', () => {
    const r = convertWithProfile('astro-utc7-v1', day('2024-02-10'));
    for (const frozen of [r, r.lunar, getProfile('astro-utc7-v1'), getProfile('astro-utc7-v1').provenance, getProfile('astro-utc7-v1').provenance[0],
        getProfile(LEGACY_PROFILE_ID), getProfileRows('astro-utc7-v1'), getProfileRows('astro-utc7-v1')[0], convertWithProfile('astro-utc7-v1', null)]) {
        assert.ok(Object.isFrozen(frozen));
    }
    assert.throws(() => { r.lunar.lunarDay = 99; }, TypeError);
    assert.throws(() => { getProfileRows('astro-utc7-v1')[0][1] = 0; }, TypeError);
    assert.throws(() => { getProfile('astro-utc7-v1').range.from = '1800-01-01'; }, TypeError);
    const again = convertWithProfile('astro-utc7-v1', day('2024-02-10'));
    assert.deepEqual(again, r);
    assert.notEqual(again, r, 'each call returns a fresh object');
});

test('isolation: nothing outside backend/src/calendar and the scripts/tests imports the profile module, and it imports no test or script code', () => {
    const walk = (dir) => readdirSync(dir).flatMap((n) => { const p = join(dir, n); return statSync(p).isDirectory() ? (n === 'node_modules' ? [] : walk(p)) : [p]; });
    const sources = [...walk(join(BACKEND, 'src')), join(BACKEND, 'server.js')].filter((f) => /\.(js|mjs)$/.test(f));
    const outside = sources.filter((f) => relative(join(BACKEND, 'src', 'calendar'), f).startsWith('..'));
    assert.ok(outside.length > 50);
    // Calendar V4: the default pipeline may import the B3 convention adapter (b3Calendar.js, b3Range.js) but never the profile registry.
    const offenders = outside.filter((f) => /calendarProfiles|calendar\/profiles|\.\.?\/calendar\/(?!b3Calendar\.js|b3Range\.js)/.test(readFileSync(f, 'utf8')));
    assert.deepEqual(offenders.map((f) => relative(BACKEND, f)), []);
    for (const name of ['engine', 'interpretation', 'routes', 'time']) assert.ok(statSync(join(BACKEND, 'src', name)).isDirectory());
    const own = readFileSync(join(BACKEND, 'src', 'calendar', 'calendarProfiles.js'), 'utf8');
    const imports = [...own.matchAll(/^import .* from '([^']+)'/gm)].map((m) => m[1]);
    assert.deepEqual(imports.sort(), ['../engine/chartInput.js', '../engine/lunar.js', './legacyConverterEvidence.js', 'node:crypto', 'node:fs']);
    assert.doesNotMatch(own, /independentLunisolar/);
});

test('profile tables are reproducible from the oracle (buildCalendarProfiles --check)', () => {
    assert.deepEqual(buildTables({ check: true }), []);
});

test('impact report: calendar level reproduces the committed report; chart level is internally consistent', () => {
    const report = JSON.parse(readFileSync(join(ROOT, REPORT_PATH), 'utf8'));
    assert.equal(report.schema, 'calendar-impact-report/v2');
    assert.deepEqual(Object.keys(report.profiles).sort(), TABLE_IDS);
    for (const id of TABLE_IDS) {
        const committed = report.profiles[id], { calendarLevel: cal, differing } = calendarLevel(id);
        assert.equal(cal.legacyUnusableDays, 0);
        assert.equal(committed.dataSha256, getProfile(id).dataSha256);
        assert.deepEqual(committed.calendarLevel, cal, `${id} calendar level is stale; run node scripts/calendarImpactReport.mjs --write`);
        assert.equal(cal.assertedDays + cal.unresolvedDays + cal.blockedDays, cal.sweepDays);
        assert.equal(cal.sweepDays, civilToJdn(...Object.values(day(getProfile(id).range.to))) - civilToJdn(...Object.values(day(getProfile(id).range.from))) + 1);
        assert.equal(differing.length, cal.differingDays);
        assert.equal(committed.chartLevel.differingDates, cal.differingDays);
        assert.equal(committed.chartLevel.chartPairs, cal.differingDays * 24);
        assert.ok(Object.keys(committed).every((k) => !/birth|rows/i.test(k)), 'no per-chart rows');
        // Every committed difference is observed on both sides: legacy value differs from the asserted profile value.
        for (const d of differing.slice(0, 50)) {
            assert.notDeepEqual([d.legacy.lunarYear, d.legacy.lunarMonth, d.legacy.lunarDay, d.legacy.isLeapMonth],
                [d.profile.lunarYear, d.profile.lunarMonth, d.profile.lunarDay, d.profile.isLeapMonth]);
            assert.equal(unsafeLookupRaw(id, civilToJdn(d.year, d.month, d.day)).near, 0);
        }
    }
    // Chart level on a tiny sample: identical lunar dates change nothing; a real difference is counted.
    const a = calendarLevel('astro-hmer-v1').differing.slice(0, 3);
    const same = chartLevel(a.map((d) => ({ ...d, profile: d.legacy })));
    assert.equal(same.chartPairs, 72);
    assert.equal(same.menhChanged + same.thanChanged + same.cucChanged + same.tuHoaChanged + same.anyStarPlacementChanged + same.claimEligibility.chartPairsWithAnyEligibilityChange, 0);
    const diff = chartLevel(a);
    assert.equal(diff.chartPairs, 72);
    assert.ok(diff.anyStarPlacementChanged > 0);
});
