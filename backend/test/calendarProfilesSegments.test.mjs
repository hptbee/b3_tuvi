// Segmented Vietnamese calendar profiles (vn-reference-v1, vn-historical-experimental-v1) and the published-reference check.
// Engineering evidence only. The profile tables are generated from the oracle, so agreement with the oracle is consistency;
// the independent checks are the hand-transcribed published fixtures (fixtures/publishedCalendarReferences.mjs).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { solarToLunar } from '../src/engine/lunar.js';
import { civilToJdn, convertWithProfile, getProfile, getProfileRows, resolveDate } from '../src/calendar/calendarProfiles.js';
import * as O from './fixtures/independentLunisolar.mjs';
import { NEAR_MARGINS } from '../scripts/buildCalendarProfiles.mjs';
import { REPORT_PATH, ROOT, publishedReferenceCheck, publishedReferences } from '../scripts/calendarImpactReport.mjs';

const REF = 'vn-reference-v1', HIST = 'vn-historical-experimental-v1';
const day = (iso) => { const [year, month, d] = iso.split('-').map(Number); return { year, month, day: d }; };
const at = (id, iso) => convertWithProfile(id, day(iso));
const triple = (r) => [r.lunar.lunarYear, r.lunar.lunarMonth, r.lunar.lunarDay, r.lunar.isLeapMonth];

test('vn-reference-v1: ranges, statuses and reason codes follow VN_HISTORICAL_CALENDAR_V3.md section 7.1', () => {
    const p = getProfile(REF);
    assert.deepEqual(p.range, { from: '1914-01-01', to: '2100-12-31' });
    assert.deepEqual(p.segments.map((s) => [s.segmentId, s.from, s.to, s.status, s.evidence.level]), [
        ['VR-1', '1914-01-01', '1928-12-31', 'SUPPORTED_WITH_CONVENTION', 'PLAUSIBLE_UNLOCATED'],
        ['VR-2a', '1929-01-01', '1945-12-31', 'SUPPORTED_WITH_CONVENTION', 'PLAUSIBLE_UNLOCATED'],
        ['VR-2b', '1946-01-01', '1967-12-31', 'SUPPORTED', 'SUPPORTED'],
        ['VR-3', '1968-01-01', '1975-12-31', 'SUPPORTED', 'SUPPORTED'],
        ['VR-4', '1976-01-01', '2100-12-31', 'SUPPORTED', 'SUPPORTED']]);
    // Never more than the research verdict: only SUPPORTED segments are SUPPORTED, plausible ones carry the reason code.
    for (const s of p.segments) {
        assert.equal(s.status === 'SUPPORTED', s.evidence.level === 'SUPPORTED', s.segmentId);
        assert.equal(s.reason, s.evidence.level === 'PLAUSIBLE_UNLOCATED' ? 'PLAUSIBLE_UNLOCATED' : null);
        assert.match(s.evidence.doc, /VN_HISTORICAL_CALENDAR_V3\.md section 7\.1/);
        assert.match(s.evidence.audit.ref, /CONVERTER_AUDIT_V3\.md/);
    }
    // The converter audit grades: 1968+ strong, 1929-1967 moderate, 1914-1928 weak to moderate; the switch year is only bracketed.
    const strength = Object.fromEntries(p.segments.map((s) => [s.segmentId, s.evidence.audit.strength]));
    assert.deepEqual(strength, { 'VR-1': 'WEAK_TO_MODERATE', 'VR-2a': 'MODERATE', 'VR-2b': 'MODERATE', 'VR-3': 'STRONG', 'VR-4': 'STRONG' });
    assert.match(p.segments[0].evidence.audit.note, /1920-11-10 and 1933-07-23/);

    for (const d of ['1913-12-31', '2101-01-01', '1800-01-01', '2199-12-31']) {
        const r = at(REF, d);
        assert.deepEqual([r.status, r.reason, r.lunar], ['UNRESOLVED', 'DATE_OUTSIDE_PROFILE_RANGE', null], d);
    }
    const plausible = at(REF, '1920-06-01');
    assert.deepEqual([plausible.status, plausible.reason], ['SUPPORTED_WITH_CONVENTION', 'PLAUSIBLE_UNLOCATED']);
    assert.ok(plausible.lunar);
    assert.deepEqual([at(REF, '1950-06-01').status, at(REF, '2024-02-10').status], ['SUPPORTED', 'SUPPORTED']);
    assert.deepEqual(triple(at(REF, '2024-02-10')), [2024, 1, 1, false]);
});

test('vn-reference-v1 windows: 1925, South 1955-1959 (oracle-derived), the four North/South windows', () => {
    const w = (id, iso) => { const r = at(id, iso); return [r.status, r.reason, r.lunar]; };
    assert.deepEqual(w(REF, '1925-01-24'), ['UNRESOLVED', 'CONVERTER_VS_HKO_1925_CONFLICT', null]);
    assert.deepEqual(w(REF, '1925-02-22'), ['UNRESOLVED', 'CONVERTER_VS_HKO_1925_CONFLICT', null]);
    assert.equal(at(REF, '1925-02-23').status, 'SUPPORTED_WITH_CONVENTION');
    assert.equal(at(REF, '1925-01-23').status, 'SUPPORTED_WITH_CONVENTION');
    const regional = ['1968-01-29..1968-02-27', '1969-02-16..1969-03-17', '1974-12-13..1975-01-11', '1975-04-11..1975-05-10'];
    for (const span of regional) {
        const [from, to] = span.split('..');
        for (const d of [from, to]) assert.deepEqual(w(REF, d), ['UNRESOLVED', 'NORTH_SOUTH_CALENDAR_DIFFERS', null], d);
    }
    const seg = (id) => getProfile(REF).segments.find((s) => s.segmentId === id);
    assert.deepEqual(seg('VR-3').windows.map((x) => `${x.from}..${x.to}`), regional);
    // South 1955-07-01..1959-12-31: exactly the days where UTC+7 and UTC+8 give different lunar dates, recomputed here from the oracle.
    const cal7 = O.buildCalendar(1954, 1960, { offset: 7 }), cal8 = O.buildCalendar(1954, 1960, { offset: 8 });
    const dayMap = (cal) => { const m = new Map(); for (const y of cal.years) for (const mo of y.months) m.set(mo.start, `${y.lunarYear}|${mo.month}|${mo.leap}`); return [...m.entries()].sort((a, b) => a[0] - b[0]); };
    const lunarOf = (entries, jd) => { let e = entries[0]; for (const x of entries) if (x[0] <= jd) e = x; return `${e[1]}|${jd - e[0] + 1}`; };
    const e7 = dayMap(cal7), e8 = dayMap(cal8), expected = [];
    for (let jd = O.dayNumber(1955, 7, 1); jd <= O.dayNumber(1959, 12, 31); jd++) if (lunarOf(e7, jd) !== lunarOf(e8, jd)) expected.push(O.isoOf(jd));
    const inWindow = (iso) => seg('VR-2b').windows.some((x) => iso >= x.from && iso <= x.to);
    assert.deepEqual(expected.filter((d) => !inWindow(d)), [], 'every differing day is inside a SOUTH window');
    for (const x of seg('VR-2b').windows) {
        assert.equal(x.reason, 'SOUTH_LUNAR_ZONE_1955_1959_UNRESOLVED');
        assert.ok(x.from >= '1955-07-01' && x.to <= '1959-12-31');
    }
    assert.equal(seg('VR-2b').windows.reduce((n, x) => n + (O.dayNumber(...x.to.split('-').map(Number)) - O.dayNumber(...x.from.split('-').map(Number)) + 1), 0), expected.length, 'windows hold no extra days');
    assert.ok(seg('VR-2b').windows.length > 0);
});

test('the 1929 meridian seam: no new moon from 1928-11 to 1929-03 lies within the 16:00-16:15 UT band where the choice matters', () => {
    const ev = O.computeEvents(1928, 1930);
    for (const m of ev.newMoons) {
        if (m.ut < O.gregorianToJd(1928, 11, 1) || m.ut > O.gregorianToJd(1929, 3, 1)) continue;
        const f = ((m.ut + 0.5) - Math.floor(m.ut + 0.5)) * 24;
        assert.ok(f < 15.9 || f > 16.35, `new moon ${O.jdToIsoMinute(m.ut)} near the seam`);
    }
    for (const id of [REF, HIST]) assert.deepEqual(JSON.parse(readFileSync(new URL(`../src/calendar/profiles/${id}.json`, import.meta.url), 'utf8')).generation.meridianSeamChecks, []);
});

test('vn-historical-experimental-v1: ranges and statuses follow section 7.2; converter segments delegate to solarToLunar', () => {
    const p = getProfile(HIST);
    assert.deepEqual(p.range, { from: '1800-01-01', to: '2199-12-31' });
    assert.deepEqual(p.segments.map((s) => [s.segmentId, s.source, s.status]), [
        ['VH-1', 'CONVERTER', 'SUPPORTED_WITH_CONVENTION'], ['VH-2', 'CONVERTER', 'SUPPORTED_WITH_CONVENTION'],
        ['VH-3/VR-1', 'TABLE', 'SUPPORTED_WITH_CONVENTION'], ['VH-3/VR-2a', 'TABLE', 'SUPPORTED_WITH_CONVENTION'], ['VH-3/VR-2b', 'TABLE', 'SUPPORTED'],
        ['VH-3/VR-3', 'TABLE', 'SUPPORTED'], ['VH-3/VR-4', 'TABLE', 'SUPPORTED'], ['VH-4', 'TABLE', 'SUPPORTED_WITH_CONVENTION']]);
    assert.deepEqual(['1799-12-31'].map((d) => [at(HIST, d).status, at(HIST, d).lunar]), [['BLOCKED', null]]);
    assert.deepEqual([at(HIST, '2200-01-01').status, at(HIST, '2200-01-01').lunar], ['UNRESOLVED', null]);
    // The converter tables are not copied: the profile file has no rows before 1914.
    assert.ok(getProfileRows(HIST)[0][0] <= civilToJdn(1914, 1, 1) && getProfileRows(HIST)[0][0] > civilToJdn(1913, 11, 1));
    // Outside the windows, VH-1 and VH-2 return exactly solarToLunar.
    const windows = p.segments.filter((s) => s.source === 'CONVERTER').flatMap((s) => s.windows);
    let compared = 0, withheld = 0;
    for (let jd = O.dayNumber(1800, 1, 1); jd <= O.dayNumber(1913, 12, 31); jd++) {
        const d = O.dayNumberToDate(jd), iso = O.isoOf(jd), r = convertWithProfile(HIST, d);
        if (windows.some((w) => iso >= w.from && iso <= w.to)) { assert.deepEqual([r.status, r.lunar], ['UNRESOLVED', null], iso); withheld++; continue; }
        const l = solarToLunar(d.day, d.month, d.year);
        assert.deepEqual(triple(r), [l.lunarYear, l.lunarMonth, l.lunarDay, l.isLeapMonth], iso);
        assert.equal(r.reason, 'PLAUSIBLE_UNLOCATED');
        compared++;
    }
    assert.ok(compared > 30000 && withheld > 1500, `${compared} compared, ${withheld} withheld`);
    const reasons = (iso) => at(HIST, iso).reason;
    assert.equal(reasons('1800-06-01'), 'TAY_SON_PERIOD_CALENDAR_UNKNOWN');
    assert.equal(reasons('1906-05-01'), 'HKO_1906_MONTH_4_CONFLICT');
    for (const d of ['1817-10-10', '1820-12-05', '1849-09-16', '1856-11-27', '1880-11-02']) assert.equal(reasons(d), 'QING_LATER_DAY_MONTH_START', d);
});

test('vn-historical-experimental-v1 equals vn-reference-v1 on every day of 1914-2100 and computes 2101-2199 with near rows withheld', () => {
    for (let jd = O.dayNumber(1914, 1, 1); jd <= O.dayNumber(2100, 12, 31); jd++) {
        const d = O.dayNumberToDate(jd), a = convertWithProfile(REF, d), b = convertWithProfile(HIST, d);
        assert.deepEqual([a.status, a.reason, a.lunar], [b.status, b.reason, b.lunar], O.isoOf(jd));
    }
    assert.deepEqual(at(HIST, '1925-01-24').lunar, null);
    const rows = getProfileRows(HIST);
    let supported = 0, near = 0;
    for (let jd = O.dayNumber(2101, 1, 1); jd <= O.dayNumber(2199, 12, 31); jd += 3) {
        const r = convertWithProfile(HIST, O.dayNumberToDate(jd));
        if (r.status === 'SUPPORTED_WITH_CONVENTION') { assert.equal(r.reason, 'COMPUTED_ASTRONOMY_DELTA_T_EXTRAPOLATED'); assert.ok(r.lunar); supported++; }
        else { assert.deepEqual([r.status, r.lunar], ['UNRESOLVED', null]); near++; }
    }
    assert.ok(supported > 10000 && near > 100 && rows.length > 3000);
    assert.equal(at(HIST, '2102-02-15').status === 'BLOCKED', false);
});

test('resolveDate reports the segment, and the near-margin is one build parameter recorded in every table', () => {
    assert.equal(resolveDate(REF, day('2024-02-10')).segmentId, 'VR-4');
    assert.equal(resolveDate(HIST, day('2024-02-10')).segmentId, 'VH-3/VR-4');
    assert.deepEqual({ ...NEAR_MARGINS }, { newMoonMin: O.NEW_MOON_MARGIN_MIN, termMin: O.TERM_MARGIN_MIN });
    for (const id of [REF, HIST, 'astro-utc7-v1']) {
        assert.equal(getProfile(id).generation.newMoonMarginMin, NEAR_MARGINS.newMoonMin);
        assert.equal(getProfile(id).generation.termMarginMin, NEAR_MARGINS.termMin);
    }
});

test('published references: vn-reference-v1 agrees with every Vietnamese statement it asserts and withholds the unexplained disagreements', () => {
    const refs = publishedReferences();
    assert.equal(refs.length, 271 + 16 + 6);
    const c = publishedReferenceCheck(REF, refs);
    assert.deepEqual(c.vietnameseStatementDisagreements, [], 'no Vietnamese statement is contradicted');
    const vn = c.byLevelAndCalendar['PUBLISHED_SECONDARY/VIETNAMESE'], lineage = c.byLevelAndCalendar['SAME_LINEAGE_AS_CONVERTER/VIETNAMESE'];
    assert.equal(vn.total, 15); assert.equal(vn.agree + vn.withheld, 15); assert.equal(vn.disagree, 0);
    assert.equal(lineage.total, 5); assert.equal(lineage.agree, 5); // reported apart, never independent support
    // The only withheld independent Vietnamese statements are the 1968 and 1969 Tet, inside the North/South windows.
    const withheldVn = refs.filter((r) => r.calendar === 'VIETNAMESE' && r.level === 'PUBLISHED_SECONDARY').filter((r) => !convertWithProfile(REF, day(r.solar)).lunar).map((r) => r.id).sort();
    assert.deepEqual(withheldVn, ['NHANDAN-REL:1968', 'NHANDAN-REL:1969']);
    // Unexplained disagreements are covered by UNRESOLVED / out-of-range, never a confident value.
    assert.deepEqual(c.unexplainedPre1968, [{ id: 'HKO:1906-04-24', outcome: 'outsideRange' }, { id: 'HKO:1925-01-24', outcome: 'withheld' }]);
    // HKO is the Chinese calendar: every remaining disagreement is a pinned expected meridian difference, none is unpinned.
    assert.deepEqual(Object.keys(c.disagreementsByLegacyPinnedClass), ['EXPECTED_MERIDIAN_DIFFERENCE']);
    const h = publishedReferenceCheck(HIST, refs);
    assert.deepEqual(h.vietnameseStatementDisagreements, []);
    assert.deepEqual(h.unexplainedPre1968.map((x) => x.outcome), ['withheld', 'withheld']);
    // Legacy: both unexplained rows are visible (1906 disagrees, 1925 is a window date).
    const legacy = publishedReferenceCheck('legacy-hnd-tables-v1', refs);
    assert.deepEqual(legacy.unexplainedPre1968, [{ id: 'HKO:1906-04-24', outcome: 'disagree' }, { id: 'HKO:1925-01-24', outcome: 'withheld' }]);
    for (const id of ['legacy-hnd-tables-v1', REF, HIST, 'astro-utc7-v1', 'astro-utc8-v1', 'astro-hmer-v1']) {
        const r = publishedReferenceCheck(id, refs);
        const total = Object.values(r.byLevelAndCalendar).reduce((n, x) => n + x.total, 0);
        assert.equal(total, refs.length, id);
        for (const x of Object.values(r.byLevelAndCalendar)) assert.equal(x.agree + x.disagree + x.withheld + x.outsideRange + x.blocked, x.total);
    }
});

test('the committed impact report holds the published-reference section for every profile', () => {
    const report = JSON.parse(readFileSync(new URL(`../../${REPORT_PATH}`, import.meta.url), 'utf8'));
    const refs = publishedReferences();
    assert.deepEqual(report.baseline.publishedReference, publishedReferenceCheck('legacy-hnd-tables-v1', refs));
    for (const id of Object.keys(report.profiles)) assert.deepEqual(report.profiles[id].publishedReference, publishedReferenceCheck(id, refs), id);
    assert.ok(ROOT.length > 0);
});
