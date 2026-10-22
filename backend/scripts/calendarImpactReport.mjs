#!/usr/bin/env node
// Calendar impact report (Calendar V3). Observed-only comparison of each calendar profile against the default
// converter (legacy-hnd-tables-v1 = solarToLunar). Every number comes from running both sides; nothing is estimated.
//
// Sections per profile:
//   calendarLevel  daily sweep over the profile's own range (1900-2100 for the astro-* comparison profiles): lunar-date, year,
//                  leap and month-start differences, split into asserted and withheld (UNRESOLVED / BLOCKED) days.
//   chartLevel     for every civil date whose lunar date differs (and is asserted by the profile), the chart is cast
//                  under both lunar dates for 12 hour branches x 2 genders with the unchanged engine, and the
//                  differences are counted (Menh/Than, star placements by star id, Tu Hoa, Cuc, claim eligibility).
//   publishedReference  agreement with the hand-transcribed published fixtures (backend/test/fixtures/publishedCalendarReferences.mjs),
//                  per independence level and calendar; same-lineage rows are kept apart.
// Only aggregate counts and calendar-fact date spans are stored; no per-chart birth rows.
// A profile's withheld dates are counted apart and never enter the difference counts.
//
// Modes
//   (default)  print a summary; writes nothing
//   --write    write docs/engineering/calendar/calendar-impact-report.json
//   --check    exit 1 if the committed report is stale; writes nothing
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { LEGACY_PROFILE_ID, civilToJdn, convertWithProfile, getProfile, getProfileRows, listProfileIds, resolveDate, unsafeTableAlternative } from '../src/calendar/calendarProfiles.js';
import { isUsableLunarDate } from '../src/engine/chartInput.js';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { interpretChart } from '../src/interpretation/pipeline.js';
import * as PUB from '../test/fixtures/publishedCalendarReferences.mjs';

export const REPORT_SCHEMA = 'calendar-impact-report/v2';
export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const REPORT_PATH = 'docs/engineering/calendar/calendar-impact-report.json';
export const HOURS = Object.freeze([0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22]); // one per hour branch
export const GENDERS = Object.freeze([-1, 1]);
const ERAS = Object.freeze([
    ['1800-1899', '1800-01-01', '1899-12-31'], ['1900-1913', '1900-01-01', '1913-12-31'], ['1914-1928', '1914-01-01', '1928-12-31'],
    ['1929-1967', '1929-01-01', '1967-12-31'], ['1968-1975', '1968-01-01', '1975-12-31'], ['1976-2100', '1976-01-01', '2100-12-31'],
    ['2101-2199', '2101-01-01', '2199-12-31']
]);

const iso = ({ year, month, day }) => `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
const sortKeys = (obj) => Object.fromEntries(Object.entries(obj).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
const bump = (obj, key) => { obj[key] = (obj[key] || 0) + 1; };
const dateOfIso = (text) => { const [year, month, day] = text.split('-').map(Number); return { year, month, day }; };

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

/**
 * Daily sweep of one profile against legacy over the profile's own range.
 * Returns { calendarLevel, differing: [{day, month, year, legacy, profile}] }.
 * Asserted = the profile returns a value. Withheld = UNRESOLVED or BLOCKED (lunar null); a withheld day "would differ" when the
 * profile's table holds a value that differs from the converter (a CONVERTER-sourced segment never differs by construction).
 */
export function calendarLevel(profileId) {
    const range = getProfile(profileId).range;
    const legacyStarts = new Set(), profileStarts = new Set();
    const legacyTet = new Map(), profileTet = new Map(), legacyLeap = new Map(), profileLeap = new Map();
    const differing = [], differingDates = [], unresolvedDates = [], blockedDates = [];
    const c = { sweepDays: 0, assertedDays: 0, unresolvedDays: 0, blockedDays: 0, unresolvedDaysThatWouldDiffer: 0, differingDays: 0, lunarYearChanged: 0,
        lunarMonthChanged: 0, lunarDayChanged: 0, leapFlagChanged: 0, monthStartDaysDiffer: 0, legacyUnusableDays: 0 };
    const byEra = {}, unresolvedByReason = {}, unresolvedByBasis = {}, blockedByReason = {}, assertedBySegment = {};
    for (const date of civilDays(range.from, range.to)) {
        const when = iso(date), eraName = eraOf(when);
        const era = byEra[eraName] ||= { assertedDays: 0, unresolvedDays: 0, blockedDays: 0, differingDays: 0, lunarYearChanged: 0 };
        const l = solarToLunar(date.day, date.month, date.year);
        c.sweepDays++;
        if (!isUsableLunarDate(l)) { c.legacyUnusableDays++; continue; }
        const r = resolveDate(profileId, date);
        if (!r.lunarFull) {
            if (r.status === 'BLOCKED') { c.blockedDays++; era.blockedDays++; blockedDates.push({ iso: when, jd: date.jd }); bump(blockedByReason, r.reason); continue; }
            c.unresolvedDays++; era.unresolvedDays++; unresolvedDates.push({ iso: when, jd: date.jd }); bump(unresolvedByReason, r.reason); bump(unresolvedByBasis, r.basis ?? 'UNSPECIFIED');
            const alt = unsafeTableAlternative(profileId, date);
            if (alt && !sameLunar(l, alt)) c.unresolvedDaysThatWouldDiffer++;
            continue;
        }
        const p = r.lunarFull;
        c.assertedDays++; era.assertedDays++; bump(assertedBySegment, r.segmentId ?? 'all');
        if (l.lunarDay === 1) legacyStarts.add(date.jd);
        if (p.lunarDay === 1) profileStarts.add(date.jd);
        if (l.lunarDay === 1 && l.lunarMonth === 1 && !l.isLeapMonth) legacyTet.set(l.lunarYear, when);
        if (p.lunarDay === 1 && p.lunarMonth === 1 && !p.isLeapMonth) profileTet.set(p.lunarYear, when);
        if (l.isLeapMonth) legacyLeap.set(l.lunarYear, l.lunarMonth);
        if (p.isLeapMonth) profileLeap.set(p.lunarYear, p.lunarMonth);
        if (sameLunar(l, p)) continue;
        c.differingDays++; era.differingDays++;
        if (l.lunarYear !== p.lunarYear) { c.lunarYearChanged++; era.lunarYearChanged++; }
        if (l.lunarMonth !== p.lunarMonth) c.lunarMonthChanged++;
        if (l.lunarDay !== p.lunarDay) c.lunarDayChanged++;
        if (l.isLeapMonth !== p.isLeapMonth) c.leapFlagChanged++;
        differing.push({ day: date.day, month: date.month, year: date.year, legacy: l, profile: p });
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
    const diffSpans = spansOf(differingDates), unresolvedSpans = spansOf(unresolvedDates), blockedSpans = spansOf(blockedDates);
    return {
        calendarLevel: {
            range, ...c, byEra, assertedBySegment: sortKeys(assertedBySegment), unresolvedByReason: sortKeys(unresolvedByReason), unresolvedByBasis: sortKeys(unresolvedByBasis), blockedByReason: sortKeys(blockedByReason),
            tetDateDiffers: { years: tetDiffer.length, rows: tetDiffer },
            leapMonthPlacementDiffers: { years: leapDiffer.length, rows: leapDiffer },
            differingSpans: { count: diffSpans.length, spans: diffSpans },
            unresolvedSpans: { count: unresolvedSpans.length, spans: unresolvedSpans },
            blockedSpans: { count: blockedSpans.length, spans: blockedSpans }
        },
        differing
    };
}

// ---- published references ---------------------------------------------------------------------------------------
const PINNED = new Map(PUB.PINNED_DISAGREEMENTS.map((p) => [p.id, p.class]));
const DAY_MS = 86400000;
const isoPlus = (text, days) => new Date(Date.parse(text) + days * DAY_MS).toISOString().slice(0, 10);

/** Every published reference as { id, level, calendar, kind, solar, lunar }. Relative Tet statements are resolved from the HKO rows (arithmetic only). */
export function publishedReferences() {
    const hko = PUB.hkoMonthStartRows();
    const refs = [
        ...hko.map((r) => ({ id: r.id, level: r.level, calendar: r.calendar, kind: 'hko_month_start', solar: r.solar, lunar: r.lunar })),
        ...PUB.DATE_STATEMENTS.map((s) => ({ id: s.id, level: s.level, calendar: s.calendar, kind: 'date_statement', solar: s.solar, lunar: s.lunar }))
    ];
    for (const s of PUB.RELATIVE_TET_STATEMENTS) {
        const i = hko.findIndex((r) => r.lunar.year === s.lunarYear && r.lunar.month === 1 && !r.lunar.leap && r.solar.startsWith(`${s.lunarYear}-`));
        if (i < 1) throw new Error(`HKO Tet ${s.lunarYear} not transcribed`);
        const solar = s.relation === 'ONE_DAY_BEFORE_CHINESE' ? isoPlus(hko[i].solar, -1) : hko[i - 1].solar;
        refs.push({ id: `NHANDAN-REL:${s.lunarYear}`, level: s.level, calendar: 'VIETNAMESE', kind: 'relative_tet', solar, lunar: { year: s.lunarYear, month: 1, day: 1, leap: false } });
    }
    return refs;
}

/** Agreement of one profile with every published reference. Outcomes: agree, disagree, withheld, outsideRange, blocked. */
export function publishedReferenceCheck(profileId, refs = publishedReferences()) {
    const byLevelAndCalendar = {}, disagreePinned = {}, withheldPinned = {};
    const disagreements = [], vietnameseDisagreements = [], unexplained = [];
    for (const ref of refs) {
        const res = convertWithProfile(profileId, dateOfIso(ref.solar));
        let outcome;
        if (res.lunar) outcome = res.lunar.lunarYear === ref.lunar.year && res.lunar.lunarMonth === ref.lunar.month && res.lunar.lunarDay === ref.lunar.day && res.lunar.isLeapMonth === ref.lunar.leap ? 'agree' : 'disagree';
        else if (res.reason === 'DATE_OUTSIDE_PROFILE_RANGE') outcome = 'outsideRange';
        else outcome = res.status === 'BLOCKED' ? 'blocked' : 'withheld';
        const row = byLevelAndCalendar[`${ref.level}/${ref.calendar}`] ||= { total: 0, agree: 0, disagree: 0, withheld: 0, outsideRange: 0, blocked: 0 };
        row.total++; row[outcome]++;
        const pinned = PINNED.get(ref.id) ?? 'NOT_PINNED';
        if (outcome === 'disagree') { bump(disagreePinned, pinned); disagreements.push(ref.id); if (ref.calendar === 'VIETNAMESE') vietnameseDisagreements.push(ref.id); }
        if (outcome === 'withheld' || outcome === 'outsideRange') bump(withheldPinned, pinned);
        if (pinned === 'UNEXPLAINED_PRE_1968') unexplained.push({ id: ref.id, outcome });
    }
    return {
        references: refs.length, byLevelAndCalendar: sortKeys(byLevelAndCalendar),
        disagreementsByLegacyPinnedClass: sortKeys(disagreePinned), withheldByLegacyPinnedClass: sortKeys(withheldPinned),
        unexplainedPre1968: unexplained, vietnameseStatementDisagreements: vietnameseDisagreements,
        disagreementIds: disagreements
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
    const refs = publishedReferences();
    const report = {
        schema: REPORT_SCHEMA,
        classification: 'internal engineering comparison of calendar profiles against the default converter; observed by running both sides; not a correctness verdict',
        baseline: { profileId: LEGACY_PROFILE_ID, converter: 'solarToLunar (unchanged)', publishedReference: publishedReferenceCheck(LEGACY_PROFILE_ID, refs) },
        sweep: { note: 'each profile is swept over its own range; hourBranchesPerDate x genders per differing date at chart level', hourBranchesPerDate: HOURS.length, genders: GENDERS.length },
        definitions: {
            differingDays: 'asserted civil days (the profile returns a value) whose lunar year, month, day or leap flag differs from solarToLunar',
            unresolvedDays: 'days the profile withholds (UNRESOLVED, lunar null): near-boundary months and the profile windows; unresolvedByReason names the cause',
            unresolvedDaysThatWouldDiffer: 'withheld days where the profile table holds a value that differs from the converter (a CONVERTER-sourced segment cannot differ)',
            blockedDays: 'days inside the profile range that return BLOCKED',
            monthStartDaysDiffer: 'civil days that are lunar day 1 under exactly one of the two calendars (asserted days only)',
            tuHoaChanged: 'pairs where the set of Tu Hoa associations (hoa star <- source star @ palace) differs; it moves with star placement as well as the year stem',
            tuHoaChangedWithYearStemChange: 'the Tu Hoa differences attributable to a year-stem change (canIndex differs); the stem alone selects the four source stars',
            chartPairs: 'differing dates x 12 hour branches x 2 genders; each pair is cast under the legacy and the profile lunar date with the unchanged engine',
            claimEligibility: 'existing pipeline eligibility flag per claim (read-only); gained = not eligible under legacy, eligible under the profile',
            publishedReference: 'agree / disagree / withheld (UNRESOLVED) / outsideRange / blocked per independence level and calendar; HKO rows are the CHINESE calendar, so disagreements after 1968 are expected (see disagreementsByLegacyPinnedClass); SAME_LINEAGE rows are never independent support'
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
            generation: { oracleId: record.generation.oracleId, marginSet: record.generation.marginSet, publishedInstants: record.generation.publishedInstants },
            version: record.version, dataSha256: record.dataSha256, rowCount: getProfileRows(id).length,
            provenanceKinds: [...new Set(record.provenance.map((p) => p.kind))].sort(), timeConvention: record.timeConvention.code,
            segments: record.segments ? record.segments.map((s) => ({ segmentId: s.segmentId, from: s.from, to: s.to, source: s.source, status: s.status, reason: s.reason, evidenceLevel: s.evidence.level, windows: s.windows.length, windowBases: Object.fromEntries(Object.entries(s.windows.reduce((m, w) => { m[w.basis] = (m[w.basis] || 0) + 1; return m; }, {})).sort()) })) : null,
            calendarLevel: cal, chartLevel: chart, publishedReference: publishedReferenceCheck(id, refs)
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
        console.log(`${id}: asserted ${c.assertedDays}, differing ${c.differingDays} (year ${c.lunarYearChanged}), unresolved ${c.unresolvedDays}, blocked ${c.blockedDays}; chart pairs ${k.chartPairs}, menh ${k.menhChanged}, than ${k.thanChanged}, cuc ${k.cucChanged}  [${timing[id].calendarMs}+${timing[id].chartMs} ms]`);
    }
    console.log(mode === 'check' ? 'calendar impact report is up to date' : mode === 'write' ? `wrote ${REPORT_PATH}` : 'nothing written (use --write)');
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
    try { main(process.argv.slice(2)); } catch (error) { console.error(`Calendar impact report failed: ${error.message}`); process.exitCode = 1; }
}
