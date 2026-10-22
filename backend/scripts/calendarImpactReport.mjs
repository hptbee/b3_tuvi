#!/usr/bin/env node
// Calendar impact report (Calendar V3). Observed-only comparison of each table calendar profile against the default
// converter (legacy-hnd-tables-v1 = solarToLunar). Every number comes from running both sides; nothing is estimated.
//
// Two separate sections per profile:
//   calendarLevel  daily sweep 1900-01-01..2100-12-31: lunar-date, year, leap and month-start differences.
//   chartLevel     for every civil date whose lunar date differs (and is asserted by the profile), the chart is cast
//                  under both lunar dates for 12 hour branches x 2 genders with the unchanged engine, and the
//                  differences are counted (Menh/Than, star placements by star id, Tu Hoa, Cuc, claim eligibility).
// Only aggregate counts and calendar-fact date spans are stored; no per-chart birth rows.
// A profile's UNRESOLVED dates (near-boundary, not asserted) are counted apart and never enter the difference counts.
//
// Modes
//   (default)  print a summary; writes nothing
//   --write    write docs/engineering/calendar/calendar-impact-report.json
//   --check    exit 1 if the committed report is stale; writes nothing
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { civilToJdn, getProfile, getProfileRows, listProfileIds, lookupRaw, LEGACY_PROFILE_ID } from '../src/calendar/calendarProfiles.js';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';

export const REPORT_SCHEMA = 'calendar-impact-report/v1';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPORT_PATH = 'docs/engineering/calendar/calendar-impact-report.json';
export const SWEEP = Object.freeze({ from: '1900-01-01', to: '2100-12-31' });
export const HOURS = Object.freeze([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]); // one per hour branch
export const GENDERS = Object.freeze([-1, 1]);
const ERAS = Object.freeze([
    ['1900-1928', '1900-01-01', '1928-12-31'], ['1929-1967', '1929-01-01', '1967-12-31'],
    ['1968-1975', '1968-01-01', '1975-12-31'], ['1976-2100', '1976-01-01', '2100-12-31']
]);

const iso = ({ year, month, day }) => `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
const sortKeys = (obj) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

function* civilDays(from, to) {
    const [fy, fm, fd] = from.split('-').map(Number), [ty, tm, td] = to.split('-').map(Number);
    const end = civilToJdn(ty, tm, td);
    let y = fy, m = fm, d = fd;
    const dim = (yy, mm) => [31, (yy % 4 === 0 && yy % 100 !== 0) || yy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mm - 1];
    for (let jd = civilToJdn(fy, fm, fd); jd <= end; jd++) {
        yield { year: y, month: m, day: d, jd };
        if (++d > dim(y, m)) { d = 1; if (++m > 12) { m = 1; y++; } }
    }
}
const spansOf = (dates) => { // dates: [{iso, jd}] ascending; contiguous civil days merge
    const spans = [];
    let start = null, prev = null;
    for (const x of dates) {
        if (prev && x.jd === prev.jd + 1) { prev = x; continue; }
        if (start) spans.push(start.iso === prev.iso ? start.iso : `${start.iso}..${prev.iso}`);
        start = prev = x;
    }
    if (start) spans.push(start.iso === prev.iso ? start.iso : `${start.iso}..${prev.iso}`);
    return spans;
};
const sameLunar = (a, b) => a.lunarYear === b.lunarYear && a.lunarMonth === b.lunarMonth && a.lunarDay === b.lunarDay && a.isLeapMonth === b.isLeapMonth;
const eraOf = (isoDate) => ERAS.find(([, from, to]) => isoDate >= from && isoDate <= to)[0];

/** Daily sweep of one table profile against legacy. Returns { calendarLevel, differing: [{day, month, year, legacy, profile}] }. */
export function calendarLevel(profileId) {
    const legacyStarts = new Set(), profileStarts = new Set();
    const legacyTet = new Map(), profileTet = new Map(), legacyLeap = new Map(), profileLeap = new Map();
    const differing = [], differingDates = [], unresolvedDates = [], unresolvedDiffering = [];
    const c = { sweepDays: 0, assertedDays: 0, unresolvedDays: 0, unresolvedDaysThatWouldDiffer: 0, differingDays: 0, lunarYearChanged: 0,
        lunarMonthChanged: 0, lunarDayChanged: 0, leapFlagChanged: 0, monthStartDaysDiffer: 0 };
    const byEra = Object.fromEntries(ERAS.map(([name]) => [name, { assertedDays: 0, unresolvedDays: 0, differingDays: 0, lunarYearChanged: 0 }]));
    for (const date of civilDays(SWEEP.from, SWEEP.to)) {
        const when = iso(date), era = byEra[eraOf(when)];
        const l = solarToLunar(date.day, date.month, date.year);
        if (!l.lunarYear) throw new Error(`legacy converter returned no lunar year for ${when}`);
        const hit = lookupRaw(profileId, date.jd);
        if (!hit) throw new Error(`profile ${profileId} has no row for ${when}`);
        c.sweepDays++;
        const differs = !sameLunar(l, hit.lunar);
        if (hit.near) {
            c.unresolvedDays++; era.unresolvedDays++; unresolvedDates.push({ iso: when, jd: date.jd });
            if (differs) { c.unresolvedDaysThatWouldDiffer++; unresolvedDiffering.push({ iso: when, jd: date.jd }); }
            continue;
        }
        c.assertedDays++; era.assertedDays++;
        if (l.lunarDay === 1) legacyStarts.add(date.jd);
        if (hit.lunar.lunarDay === 1) profileStarts.add(date.jd);
        if (l.lunarDay === 1 && l.lunarMonth === 1 && !l.isLeapMonth) legacyTet.set(l.lunarYear, when);
        if (hit.lunar.lunarDay === 1 && hit.lunar.lunarMonth === 1 && !hit.lunar.isLeapMonth) profileTet.set(hit.lunar.lunarYear, when);
        if (l.isLeapMonth) legacyLeap.set(l.lunarYear, l.lunarMonth);
        if (hit.lunar.isLeapMonth) profileLeap.set(hit.lunar.lunarYear, hit.lunar.lunarMonth);
        if (!differs) continue;
        c.differingDays++; era.differingDays++;
        if (l.lunarYear !== hit.lunar.lunarYear) { c.lunarYearChanged++; era.lunarYearChanged++; }
        if (l.lunarMonth !== hit.lunar.lunarMonth) c.lunarMonthChanged++;
        if (l.lunarDay !== hit.lunar.lunarDay) c.lunarDayChanged++;
        if (l.isLeapMonth !== hit.lunar.isLeapMonth) c.leapFlagChanged++;
        differing.push({ day: date.day, month: date.month, year: date.year, legacy: l, profile: hit.lunar });
        differingDates.push({ iso: when, jd: date.jd });
    }
    const startDiff = [...new Set([...legacyStarts, ...profileStarts])].filter((jd) => legacyStarts.has(jd) !== profileStarts.has(jd));
    c.monthStartDaysDiffer = startDiff.length;
    const years = [...new Set([...legacyTet.keys(), ...profileTet.keys()])].sort((a, b) => a - b);
    const tetDiffer = years.filter((y) => legacyTet.has(y) && profileTet.has(y) && legacyTet.get(y) !== profileTet.get(y))
        .map((y) => ({ lunarYear: y, legacy: legacyTet.get(y), profile: profileTet.get(y) }));
    const leapYears = [...new Set([...legacyLeap.keys(), ...profileLeap.keys()])].sort((a, b) => a - b);
    const leapDiffer = leapYears.filter((y) => legacyLeap.get(y) !== profileLeap.get(y))
        .map((y) => ({ lunarYear: y, legacyLeapMonth: legacyLeap.get(y) ?? null, profileLeapMonth: profileLeap.get(y) ?? null }));
    return {
        calendarLevel: {
            ...c, byEra, tetDateDiffers: { years: tetDiffer.length, rows: tetDiffer },
            leapMonthPlacementDiffers: { years: leapDiffer.length, rows: leapDiffer },
            differingSpans: { count: spansOf(differingDates).length, spans: spansOf(differingDates) },
            unresolvedSpans: { count: spansOf(unresolvedDates).length, spans: spansOf(unresolvedDates) }
        },
        differing
    };
}

// ---- chart level ------------------------------------------------------------------------------------------------
const palaceKey = (list) => list.slice().sort().join('+');
function summarizeChart(lunar, hour, gender, cache) {
    const key = `${lunar.lunarYear}|${lunar.lunarMonth}|${lunar.lunarDay}|${lunar.isLeapMonth ? 1 : 0}|${hour}|${gender}`;
    if (cache.has(key)) return cache.get(key);
    const chart = normalizeChart({ input: {}, lunarInfo: lunar, tuviInfo: calculateTuVi(lunar.canIndex, lunar.chiIndex, lunar.lunarDay, lunar.lunarMonth, hourBranchIndex(hour), gender, lunar.isLeapMonth) });
    if (!chart.ok) throw new Error(`chart cast failed for ${key}`);
    const reading = interpretChart(chart);
    if (!reading.ok) throw new Error(`interpretation unavailable for ${key}`);
    const stars = {};
    for (const [id, instances] of Object.entries(chart.byStarId)) stars[id] = palaceKey(instances.map((s) => s.palaceId));
    const hoa = chart.palaces.flatMap((p) => p.stars.filter((s) => s.association?.type === 'tu_hoa')
        .map((s) => `${s.canonicalName}<-${s.association.sourceName}@${p.id}`)).sort().join('|');
    const eligible = new Set(), claimIds = new Set();
    for (const st of reading.statements.filter((s) => !s.thanOverlay)) for (const g of st.claimApplicability) { claimIds.add(g.claimId); if (g.eligible) eligible.add(g.claimId); }
    const out = { menh: chart.menhPalaceId, than: chart.thanPalaceId, cuc: chart.cuc.number, canIndex: chart.lunar.canIndex, stars, hoa, eligible, claimIds };
    cache.set(key, out);
    return out;
}

export function chartLevel(differing) {
    const cache = new Map();
    const c = { differingDates: differing.length, chartPairs: 0, lunarYearChangedPairs: 0, menhChanged: 0, thanChanged: 0, cucChanged: 0,
        yearStemChanged: 0, tuHoaChanged: 0, tuHoaChangedWithYearStemChange: 0, tuHoaChangedWithoutYearStemChange: 0, anyStarPlacementChanged: 0 };
    const starChanges = {}, perClaim = {};
    let eligibilityPairsChanged = 0;
    for (const d of differing) {
        for (const hour of HOURS) for (const gender of GENDERS) {
            const a = summarizeChart(d.legacy, hour, gender, cache), b = summarizeChart(d.profile, hour, gender, cache);
            c.chartPairs++;
            if (d.legacy.lunarYear !== d.profile.lunarYear) c.lunarYearChangedPairs++;
            if (a.menh !== b.menh) c.menhChanged++;
            if (a.than !== b.than) c.thanChanged++;
            if (a.cuc !== b.cuc) c.cucChanged++;
            const stem = a.canIndex !== b.canIndex;
            if (stem) c.yearStemChanged++;
            if (a.hoa !== b.hoa) { c.tuHoaChanged++; if (stem) c.tuHoaChangedWithYearStemChange++; else c.tuHoaChangedWithoutYearStemChange++; }
            let anyStar = false;
            for (const id of new Set([...Object.keys(a.stars), ...Object.keys(b.stars)])) {
                if (a.stars[id] !== b.stars[id]) { starChanges[id] = (starChanges[id] || 0) + 1; anyStar = true; }
            }
            if (anyStar) c.anyStarPlacementChanged++;
            let changed = false;
            for (const id of new Set([...a.claimIds, ...b.claimIds])) {
                const row = perClaim[id] ||= { legacyEligible: 0, profileEligible: 0, gained: 0, lost: 0 };
                const was = a.eligible.has(id), now = b.eligible.has(id);
                row.legacyEligible += Number(was); row.profileEligible += Number(now);
                if (!was && now) { row.gained++; changed = true; }
                if (was && !now) { row.lost++; changed = true; }
            }
            if (changed) eligibilityPairsChanged++;
        }
    }
    return {
        ...c, distinctChartsCast: cache.size,
        starPlacementChangedPairsByStarId: sortKeys(starChanges),
        claimEligibility: { chartPairsWithAnyEligibilityChange: eligibilityPairsChanged, perClaim: sortKeys(perClaim) }
    };
}

export function computeReport() {
    const report = {
        schema: REPORT_SCHEMA,
        classification: 'internal engineering comparison of calendar profiles against the default converter; observed by running both sides; not a correctness verdict',
        baseline: { profileId: LEGACY_PROFILE_ID, converter: 'solarToLunar (unchanged)' },
        sweep: { ...SWEEP, hourBranchesPerDate: HOURS.length, genders: GENDERS.length },
        definitions: {
            differingDays: 'asserted civil days (profile not near a boundary) whose lunar year, month, day or leap flag differs from solarToLunar',
            monthStartDaysDiffer: 'civil days that are lunar day 1 under exactly one of the two calendars (asserted days only)',
            tuHoaChanged: 'pairs where the set of Tu Hoa associations (hoa star <- source star @ palace) differs; it moves with star placement as well as the year stem',
            tuHoaChangedWithYearStemChange: 'the Tu Hoa differences attributable to a year-stem change (canIndex differs); the stem alone selects the four source stars',
            chartPairs: 'differing dates x 12 hour branches x 2 genders; each pair is cast under the legacy and the profile lunar date with the unchanged engine',
            claimEligibility: 'existing pipeline eligibility flag per claim (read-only); gained = not eligible under legacy, eligible under the profile'
        },
        profiles: {}
    };
    const timing = {};
    for (const id of listProfileIds().filter((p) => p !== LEGACY_PROFILE_ID)) {
        const record = getProfile(id);
        const t0 = Date.now();
        const { calendarLevel: cal, differing } = calendarLevel(id);
        const t1 = Date.now();
        const chart = chartLevel(differing);
        timing[id] = { calendarMs: t1 - t0, chartMs: Date.now() - t1 };
        report.profiles[id] = {
            version: record.version, dataSha256: record.dataSha256, rowCount: getProfileRows(id).length,
            provenanceKinds: [...new Set(record.provenance.map((p) => p.kind))].sort(), timeConvention: record.timeConvention.code,
            calendarLevel: cal, chartLevel: chart
        };
    }
    return { report, timing };
}

const serialize = (report) => `${JSON.stringify(report, null, 2)}\n`;

function main(argv) {
    const mode = argv.includes('--check') ? 'check' : argv.includes('--write') ? 'write' : 'print';
    const { report, timing } = computeReport();
    const text = serialize(report), path = join(ROOT, REPORT_PATH);
    if (mode === 'write') writeFileSync(path, text);
    if (mode === 'check') {
        const have = existsSync(path) ? readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : null;
        if (have !== text) { console.error(`${REPORT_PATH} is stale; run: node scripts/calendarImpactReport.mjs --write`); process.exitCode = 1; return; }
    }
    for (const [id, p] of Object.entries(report.profiles)) {
        const c = p.calendarLevel, k = p.chartLevel;
        console.log(`${id}: differing days ${c.differingDays} (year ${c.lunarYearChanged}), unresolved ${c.unresolvedDays}; chart pairs ${k.chartPairs}, menh ${k.menhChanged}, than ${k.thanChanged}, cuc ${k.cucChanged}  [${timing[id].calendarMs}+${timing[id].chartMs} ms]`);
    }
    console.log(mode === 'check' ? 'calendar impact report is up to date' : mode === 'write' ? `wrote ${REPORT_PATH}` : 'nothing written (use --write)');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
    try { main(process.argv.slice(2)); } catch (error) { console.error(`Calendar impact report failed: ${error.message}`); process.exitCode = 1; }
}
