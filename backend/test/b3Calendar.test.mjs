// B3 default calendar adapter (Calendar V4): range, overrides, uncertain spans, legacy identity, freezing, data integrity.
// Expected override / uncertain values come from the independently derived list docs/engineering/calendar/b3-calendar-v1-expected.json
// (Worker A, not produced by the adapter build); nothing here is copied from the adapter's own output.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { solarToLunar } from '../src/engine/lunar.js';
import {
    B3_CALENDAR_CONVENTION, B3_OVERRIDES_SHA256, B3_SUPPORTED_RANGE, b3OverrideSpans, b3UncertainSpans, convertB3, publicCalendarBlock, validateOverridesFile
} from '../src/calendar/b3Calendar.js';
import { assembleWith, jdnOf, lunarIn } from './fixtures/b3Utc7References.mjs';
import { build as buildOverrides } from '../scripts/buildB3Calendar.mjs';

const EXPECTED = JSON.parse(readFileSync(new URL('../../docs/engineering/calendar/b3-calendar-v1-expected.json', import.meta.url), 'utf8'));
const TABLE_URL = new URL('../src/calendar/profiles/b3-vietnamese-utc7-v1.overrides.json', import.meta.url);

const parts = (iso) => { const [year, month, day] = iso.split('-').map(Number); return { day, month, year }; };
const addDays = (iso, n) => new Date(Date.parse(iso) + n * 864e5).toISOString().slice(0, 10);
const allDays = (from, to) => { const out = []; for (let d = from; d <= to; d = addDays(d, 1)) out.push(d); return out; };
const tuple = (l) => [l.lunarYear, l.lunarMonth, l.isLeapMonth, l.lunarDay];
const legacyOf = (iso) => { const p = parts(iso); return solarToLunar(p.day, p.month, p.year); };

test('constants and the supported range', () => {
    assert.equal(B3_CALENDAR_CONVENTION, 'b3-vietnamese-utc7/v1');
    assert.deepEqual({ ...B3_SUPPORTED_RANGE }, { from: '1960-01-01', to: '2199-12-31' });
    assert.ok(Object.isFrozen(B3_SUPPORTED_RANGE));
    assert.equal(EXPECTED.convention, B3_CALENDAR_CONVENTION);
    assert.deepEqual(EXPECTED.supportedRange, { ...B3_SUPPORTED_RANGE });
});

test('range edges: 1959-12-31 refused, 1960-01-01 and 2199-12-31 accepted, 2200 refused', () => {
    assert.deepEqual(convertB3(parts('1959-12-31')), { ok: false, code: 'DATE_OUT_OF_SUPPORTED_RANGE' });
    assert.deepEqual(convertB3(parts('2200-01-01')), { ok: false, code: 'DATE_OUT_OF_SUPPORTED_RANGE' });
    for (const iso of ['1960-01-01', '2199-12-31']) {
        const r = convertB3(parts(iso));
        assert.equal(r.ok, true, iso);
        assert.ok(r.lunar.lunarYear > 0);
    }
    for (const iso of ['1200-01-31', '1800-06-15', '1900-01-01', '2300-01-01']) assert.equal(convertB3(parts(iso)).code, 'DATE_OUT_OF_SUPPORTED_RANGE', iso);
});

test('L5 rule: a real date (safe-integer fields, month 1..12, day inside the proleptic Gregorian month) outside 1960..2199 is out of range; anything else is invalid', () => {
    const range = { ok: false, code: 'DATE_OUT_OF_SUPPORTED_RANGE' }, invalid = { ok: false, code: 'INVALID_DATE' };
    for (const year of [0, -5, 1, 1959, 2200, 9999, 10000, 20000, 99999, 275760, -271821]) assert.deepEqual(convertB3({ day: 15, month: 6, year }), range, `year ${year}`);
    assert.deepEqual(convertB3({ day: 29, month: 2, year: 0 }), range);   // year 0 is a leap year in the proleptic rule
    assert.deepEqual(convertB3({ day: 29, month: 2, year: 20000 }), range);
    assert.deepEqual(convertB3({ day: 29, month: 2, year: 1900 }), invalid); // not leap
    for (const year of [1e308, -1e308, 2 ** 53, Infinity, NaN, 1.5]) assert.deepEqual(convertB3({ day: 15, month: 6, year }), invalid, `year ${year}`);
    assert.deepEqual(convertB3({ day: 15, month: 6, year: 2 ** 53 - 1 }), range); // the largest safe integer is still a real, out-of-range date
});

test('invalid input never yields a value and never throws', () => {
    const bad = [null, undefined, 5, 'x', [], {}, { day: 1, month: 1 }, { day: 1.5, month: 1, year: 2000 }, { day: '1', month: 1, year: 2000 },
        { day: 30, month: 2, year: 2000 }, { day: 29, month: 2, year: 2001 }, { day: 0, month: 1, year: 2000 }, { day: 1, month: 13, year: 2000 },
        { day: 1, month: 1, year: NaN }, { day: 1, month: 1, year: Infinity }, { day: 31, month: 4, year: 2000 }, { day: 30, month: 2, year: 1959 }];
    for (const input of bad) assert.deepEqual(convertB3(input), { ok: false, code: 'INVALID_DATE' }, JSON.stringify(input));
    assert.equal(convertB3({ day: 29, month: 2, year: 2000 }).ok, true);
    assert.equal(convertB3({ day: 29, month: 2, year: 2100 }).code, 'INVALID_DATE');
});

test('override spans: first and last day, the day before and the day after', () => {
    assert.equal(EXPECTED.differingSpans.length, 4);
    for (const span of EXPECTED.differingSpans) {
        const first = convertB3(parts(span.from)), last = convertB3(parts(span.to));
        assert.deepEqual(tuple(first.lunar), [span.b3.first.lunarYear, span.b3.first.lunarMonth, span.b3.first.isLeapMonth, span.b3.first.lunarDay], span.from);
        assert.deepEqual(tuple(last.lunar), [span.b3.last.lunarYear, span.b3.last.lunarMonth, span.b3.last.isLeapMonth, span.b3.last.lunarDay], span.to);
        assert.equal(first.calendar.certainty, 'COMPUTED'); assert.equal(last.calendar.certainty, 'COMPUTED');
        assert.notDeepEqual(tuple(first.lunar), tuple(legacyOf(span.from)), 'the first day differs from legacy');
        for (const outside of [addDays(span.from, -1), addDays(span.to, 1)]) {
            const r = convertB3(parts(outside));
            assert.deepEqual(r.lunar, { ...legacyOf(outside) }, `${outside} is the legacy value`);
        }
    }
});

// Best astronomical estimate for an undecided day: the nominal date of the full JPL DE441 event fixture (Worker C,
// test/fixtures/de441Utc7Events.mjs through b3Utc7References.mjs), independent of the adapter and its build.
const de441Months = assembleWith();
const nominalOf = (iso) => { const l = lunarIn(de441Months, jdnOf(iso)); return { lunarYear: l.year, lunarMonth: l.month, isLeapMonth: l.leap, lunarDay: l.day }; };
const fields = (l) => ({ lunarYear: l.lunarYear, lunarMonth: l.lunarMonth, isLeapMonth: l.isLeapMonth, lunarDay: l.lunarDay });

test('uncertain spans: value = best DE441 estimate (legacy where equal), BOUNDARY_UNCERTAIN with the reason, neighbours COMPUTED', () => {
    assert.equal(EXPECTED.uncertainSpans.length, 37);
    for (const span of EXPECTED.uncertainSpans) {
        for (const iso of [span.from, addDays(span.from, 1), span.to]) {
            const r = convertB3(parts(iso));
            assert.equal(r.calendar.certainty, 'BOUNDARY_UNCERTAIN', iso);
            assert.equal(r.calendar.reason, span.reason, iso);
            assert.deepEqual(fields(r.lunar), nominalOf(iso), `${iso}: best astronomical estimate`);
        }
    }
    // A sample, spelled out: the new moon of 1967-07-07 17:00Z is 00:00 UTC+7 on 07-08 (within a minute of midnight).
    const sample = convertB3(parts('1967-07-07'));
    assert.deepEqual(sample.calendar, { convention: B3_CALENDAR_CONVENTION, certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' });
    const covered = new Set(EXPECTED.uncertainSpans.flatMap((s) => allDays(s.from, s.to)));
    for (const span of EXPECTED.uncertainSpans) for (const outside of [addDays(span.from, -1), addDays(span.to, 1)]) {
        if (!covered.has(outside)) assert.equal(convertB3(parts(outside)).calendar.certainty, 'COMPUTED', outside);
    }
});

test('daily scan of 1960-01-01..2199-12-31: legacy identity everywhere except the enumerated spans', () => {
    const overridden = new Map(), uncertain = new Map();
    for (const s of EXPECTED.differingSpans) allDays(s.from, s.to).forEach((d, i) => overridden.set(d, [s.b3.first.lunarYear, s.b3.first.lunarMonth, s.b3.first.isLeapMonth, s.b3.first.lunarDay + i]));
    for (const s of EXPECTED.uncertainSpans) for (const d of allDays(s.from, s.to)) uncertain.set(d, s.reason);
    assert.equal(overridden.size, 120); assert.equal(uncertain.size, 1139);
    let days = 0;
    for (const iso of allDays('1960-01-01', '2199-12-31')) {
        days++;
        const r = convertB3(parts(iso));
        assert.equal(r.ok, true, iso);
        if (uncertain.has(iso)) {
            assert.equal(r.calendar.certainty, 'BOUNDARY_UNCERTAIN', iso); assert.equal(r.calendar.reason, uncertain.get(iso), iso);
            assert.deepEqual(fields(r.lunar), nominalOf(iso), iso);
            if (iso >= '2054-05-07' && iso <= '2054-06-05') assert.notDeepEqual(tuple(r.lunar), tuple(legacyOf(iso)), `${iso}: the 2054 month follows DE441, not legacy`);
            if (iso >= '1967-07-07' && iso <= '1967-08-05') assert.deepEqual({ ...r.lunar }, { ...legacyOf(iso) }, `${iso}: DE441's nominal start is the legacy day`);
        } else if (overridden.has(iso)) {
            assert.equal(r.calendar.certainty, 'COMPUTED', iso);
            assert.deepEqual(tuple(r.lunar), overridden.get(iso), iso);
        } else {
            assert.deepEqual(r.calendar, { convention: B3_CALENDAR_CONVENTION, certainty: 'COMPUTED', reason: null }, iso);
            assert.deepEqual(r.lunar, { ...legacyOf(iso) }, `${iso}: legacy identity`);
        }
    }
    assert.equal(days, 87659);
});

test('the override result has the converter shape with a consistent Can Chi', () => {
    const r = convertB3(parts('1965-02-01')); // lunar year changes on this date
    const sameYear = legacyOf('1965-06-01');
    assert.equal(r.lunar.lunarYear, 1965);
    for (const k of ['canName', 'chiName', 'canIndex', 'chiIndex']) assert.equal(r.lunar[k], sameYear[k], k);
    assert.deepEqual(Object.keys(r.lunar).sort(), Object.keys(sameYear).sort());
});

test('results are deep-frozen fresh objects; build data is frozen and unchanged by calls', () => {
    const a = convertB3(parts('1961-05-14')), b = convertB3(parts('1961-05-14'));
    assert.deepEqual(a, b); assert.notEqual(a, b); assert.notEqual(a.lunar, b.lunar);
    for (const o of [a, a.lunar, a.calendar]) assert.ok(Object.isFrozen(o));
    assert.throws(() => { a.lunar.lunarDay = 9; }, TypeError);
    assert.throws(() => { a.calendar.certainty = 'x'; }, TypeError);
    const failure = convertB3(parts('1959-12-31'));
    assert.ok(Object.isFrozen(failure));
    const snapshot = JSON.stringify([b3OverrideSpans(), b3UncertainSpans()]);
    for (const iso of allDays('1967-06-01', '1967-12-31')) convertB3(parts(iso));
    assert.equal(JSON.stringify([b3OverrideSpans(), b3UncertainSpans()]), snapshot);
    for (const list of [b3OverrideSpans(), b3UncertainSpans()]) { assert.ok(Object.isFrozen(list)); assert.ok(list.every((s) => Object.isFrozen(s))); }
    assert.throws(() => b3OverrideSpans().push({}), TypeError);
    // A legacy-differing input to the legacy converter is not affected by the adapter.
    assert.deepEqual(tuple(legacyOf('1961-05-14')), [1961, 3, false, 30]);
});

test('public calendar block carries exactly convention, certainty and reason; no locator or internal field', () => {
    for (const iso of ['2000-01-01', '1961-05-14', '1967-07-07']) {
        const block = publicCalendarBlock(convertB3(parts(iso)));
        assert.deepEqual(Object.keys(block).sort(), ['certainty', 'convention', 'reason']);
        assert.doesNotMatch(JSON.stringify(convertB3(parts(iso))), /docs\/|backend\/|\.json|\.mjs|oracle|DE441|override|profile/i);
    }
});

test('publicAnalysis carries exactly three calendar fields: extra internal fields never reach the DTO', async () => {
    const { analyzeChartRequest } = await import('../src/interpretation/analyze.js');
    const { publicAnalysis } = await import('../src/interpretation/publicAnalysis.js');
    const internal = analyzeChartRequest({ day: 7, month: 7, year: 1967, hour: 8, gender: 1 }).body;
    assert.deepEqual(Object.keys(internal.calendar).sort(), ['certainty', 'convention', 'reason']);
    const leaky = { ...internal, calendar: { ...internal.calendar, oracleNote: 'docs/engineering/calendar/x.md', basis: 'NOMINAL_UNDER_UNCERTAINTY', profile: 'astro-utc7-v1' } };
    const dto = publicAnalysis(leaky);
    assert.deepEqual(dto.calendar, { convention: B3_CALENDAR_CONVENTION, certainty: 'BOUNDARY_UNCERTAIN', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' });
    assert.deepEqual(Object.keys(dto.calendar).sort(), ['certainty', 'convention', 'reason']);
    assert.doesNotMatch(JSON.stringify(dto), /oracleNote|NOMINAL_UNDER_UNCERTAINTY|astro-utc7|docs\/engineering/);
    // No calendar block on the internal analysis: none is invented.
    const { calendar, ...bare } = internal;
    assert.equal(Object.hasOwn(publicAnalysis(bare), 'calendar'), false);
});

test('the committed override table is integrity-checked and reproducible', () => {
    const file = JSON.parse(readFileSync(TABLE_URL, 'utf8'));
    assert.equal(validateOverridesFile(file), file);
    assert.equal(file.dataSha256, B3_OVERRIDES_SHA256);
    assert.match(B3_OVERRIDES_SHA256, /^[0-9a-f]{64}$/);
    assert.deepEqual(buildOverrides({ check: true }), [], 'buildB3Calendar --check');
    assert.equal(file.generation.counts.overrideDaysDecided, 120); assert.equal(file.generation.counts.overrideDaysNominal, 30);
    assert.equal(file.generation.counts.uncertainDays, 1139);
    assert.deepEqual(file.overrides.filter((o) => o.basis === 'NOMINAL_UNDER_UNCERTAINTY').map((o) => [o.from, o.to]), [['2054-05-07', '2054-05-07'], ['2054-05-08', '2054-06-05']]);
    assert.equal(file.overrides.filter((o) => o.basis === 'DECIDED').length, 4);
    // Tampering fails closed.
    const clone = () => structuredClone(file);
    const tamper = [
        (f) => { f.overrides[0].lunarStart[1] = 5; },
        (f) => { f.dataSha256 = '0'.repeat(64); },
        (f) => { f.schema = 'x'; },
        (f) => { f.convention = 'other'; }
    ];
    for (const mutate of tamper) { const f = clone(); mutate(f); assert.throws(() => validateOverridesFile(f), /b3 calendar override table/); }
    // Structural checks run after the hash: re-hash a hand-built bad table to prove they fire.
    const rehash = (f) => { const { dataSha256, ...rest } = f; return { ...rest, dataSha256: createHash('sha256').update(JSON.stringify(rest)).digest('hex') }; };
    const overlap = clone(); overlap.uncertain.push({ from: '1961-05-20', to: '1961-05-21', reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' });
    overlap.uncertain.sort((x, y) => (x.from < y.from ? -1 : 1));
    assert.throws(() => validateOverridesFile(rehash(overlap)), /decided override .* overlaps an uncertain span/);
    const stray = clone(); stray.overrides.push({ from: '2100-01-01', to: '2100-01-02', basis: 'NOMINAL_UNDER_UNCERTAINTY', lunarStart: [2099, 12, 0, 1] });
    assert.throws(() => validateOverridesFile(rehash(stray)), /not inside one uncertain span/);
    const noBasis = clone(); delete noBasis.overrides[0].basis;
    assert.throws(() => validateOverridesFile(rehash(noBasis)), /basis/);
    const badReason = clone(); badReason.uncertain[0].reason = 'WHATEVER';
    assert.throws(() => validateOverridesFile(rehash(badReason)), /reason/);
    const strayYear = clone(); strayYear.lunarYearUncertain = ['1990-06-15', ...strayYear.lunarYearUncertain];
    assert.throws(() => validateOverridesFile(rehash(strayYear)), /outside every uncertain span/);
    const unsortedYear = clone(); unsortedYear.lunarYearUncertain = [...unsortedYear.lunarYearUncertain].reverse();
    assert.throws(() => validateOverridesFile(rehash(unsortedYear)), /malformed or unsorted/);
    for (const [k, v] of [['from', '1959-01-01'], ['to', '2200-12-31']]) {
        const wrongRange = clone(); wrongRange.range[k] = v;
        assert.throws(() => validateOverridesFile(rehash(wrongRange)), /range mismatch/, k);
    }
    const outOfRange = clone(); outOfRange.overrides[0].from = '1959-12-31';
    assert.throws(() => validateOverridesFile(rehash(outOfRange)), /out of order or range/);
});

test('lunar-year-uncertain dates equal the independent list and lie inside uncertain spans', async () => {
    const { b3LunarYearUncertainDates, isB3LunarYearUncertain } = await import('../src/calendar/b3Calendar.js');
    const expected = EXPECTED.uncertainSpans.flatMap((s) => s.lunarYearChangesOn).sort();
    assert.deepEqual([...b3LunarYearUncertainDates()], expected);
    assert.equal(expected.length, 4);
    for (const iso of expected) {
        assert.equal(isB3LunarYearUncertain(parts(iso)), true, iso);
        assert.equal(convertB3(parts(iso)).calendar.certainty, 'BOUNDARY_UNCERTAIN', iso);
        for (const near of [addDays(iso, -1), addDays(iso, 1)]) assert.equal(isB3LunarYearUncertain(parts(near)), false, near);
    }
    assert.equal(isB3LunarYearUncertain(parts('1959-12-31')), false);
    assert.equal(isB3LunarYearUncertain({ day: 1, month: 1 }), false);
});

test('the compatibility report is reproducible and holds no birth rows', async () => {
    const { build, JSON_PATH } = await import('../scripts/calendarV4Compatibility.mjs');
    assert.deepEqual(build({ check: true }), [], 'calendarV4Compatibility --check');
    const text = readFileSync(JSON_PATH, 'utf8');
    const report = JSON.parse(text);
    assert.equal(report.levels.calendar.overriddenDays, 120);
    assert.equal(report.levels.calendar.uncertainDays, 1139);
    assert.equal(report.levels.interpretation.applicabilityCohort.inputsWhoseLunarDateChangesUnderB3, 0);
    assert.doesNotMatch(text, /"hour"|"gender"|"input"|chartMatches/);
});

test('isolation: the adapter imports no oracle, script or profile registry', () => {
    const own = readFileSync(new URL('../src/calendar/b3Calendar.js', import.meta.url), 'utf8');
    const imports = [...own.matchAll(/^import .* from '([^']+)'/gm)].map((m) => m[1]).sort();
    assert.deepEqual(imports, ['../engine/chartInput.js', '../engine/lunar.js', './b3Range.js', 'node:crypto', 'node:fs']);
    assert.doesNotMatch(own, /independentLunisolar|calendarProfiles|publishedNewMoons/);
});
