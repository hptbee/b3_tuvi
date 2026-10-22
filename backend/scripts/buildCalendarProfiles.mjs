#!/usr/bin/env node
// Offline generator of the calendar-profile month-start tables (backend/src/calendar/profiles/*.json).
// Scripts may import the test oracle and the default converter; the runtime module backend/src/calendar/calendarProfiles.js
// may import neither the oracle nor any script.
//
// Usage
//   node scripts/buildCalendarProfiles.mjs           write every table
//   node scripts/buildCalendarProfiles.mjs --check   exit 1 if a committed table differs from a fresh build
//
// Adding a profile is a data addition: append a definition to PROFILE_DEFINITIONS and rebuild.
// A profile is either unsegmented (one table over its range) or segmented: contiguous segments, each with a source
// (TABLE = the profile's month-start table, CONVERTER = delegate to solarToLunar, NONE), an evidence status, and
// UNRESOLVED windows. Segment evidence points to docs/engineering/calendar/VN_HISTORICAL_CALENDAR_V3.md.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { solarToLunar } from '../src/engine/lunar.js';
import {
    BEIJING_LMT_HOURS, HISTORICAL_MERIDIAN_SEGMENTS, NEW_MOON_MARGIN_MIN, ORACLE_ID, TERM_MARGIN_MIN,
    buildCalendar, computeEvents, dayNumber, dayNumberToDate, historicalMeridianHours, isoOf, jdToIsoMinute
} from '../test/fixtures/independentLunisolar.mjs';

export const PROFILES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'calendar', 'profiles');
export const TABLE_SCHEMA = 'calendar-profile-table/v1';

/**
 * The near-boundary margins, in ONE place. A new moon closer than `newMoonMin` minutes to local midnight makes its month
 * start (and every lunar day number of that month) unasserted. The defaults are the oracle's own constants, so updating the
 * oracle (Worker C: margins from published new-moon data) or this object changes every table at the next rebuild.
 * `termMin` (solar terms, which decide leap-month placement) is applied inside the oracle; it can only be read here.
 */
export const NEAR_MARGINS = Object.freeze({ newMoonMin: NEW_MOON_MARGIN_MIN, termMin: TERM_MARGIN_MIN });
if (NEAR_MARGINS.termMin !== TERM_MARGIN_MIN) throw new Error('the solar-term margin is applied inside the oracle; change it there');

const DOC = 'docs/engineering/calendar/VN_HISTORICAL_CALENDAR_V3.md';
const ORACLE_REF = 'backend/test/fixtures/independentLunisolar.mjs (Meeus ch. 49 new moons, ch. 25 solar longitude, Espenak & Meeus 2006 Delta T)';
const AI_RECALL_NOTE = 'Change years 1929 (China UTC+8) and 1968 (North Vietnam UTC+7) were AI_RECALL in V2; VN_HISTORICAL_CALENDAR_V3.md section 2 now locates them as SUPPORTED for China (1929) and for North Vietnam (1968). Vietnam following 1929 is PLAUSIBLE_UNLOCATED.';
const H_MER_DESCRIPTION = `Oracle model H-MER: ${HISTORICAL_MERIDIAN_SEGMENTS.map((s) => `${s.from}..${s.to} ${s.label}`).join('; ')}.`;
const FIRST_LUNAR_YEAR = 1898, LAST_LUNAR_YEAR = 2102;        // unsegmented comparison profiles (1900-2100)
const HIST_FIRST_LUNAR_YEAR = 1798, HIST_LAST_LUNAR_YEAR = 2201; // segmented Vietnamese profiles (1800-2199)

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const jdOfIso = (iso) => { const [y, m, d] = iso.split('-').map(Number); return dayNumber(y, m, d); };
const isoOfJd = (jd) => isoOf(jd);
const hoursAt = (offset, ut) => (typeof offset === 'function' ? offset(ut) : offset);

// ---- rows -------------------------------------------------------------------------------------------------------
const calendarCache = new Map();
function oracleCalendar(offsetKey, offset, first, last) {
    const key = `${offsetKey}|${first}|${last}`;
    if (!calendarCache.has(key)) calendarCache.set(key, { cal: buildCalendar(first, last, { offset }), events: computeEvents(first, last) });
    return calendarCache.get(key);
}

/**
 * Rows [jdOfDay1, lunarYear, month, isLeap(0|1), near] for every month of the oracle calendar.
 * near: 0 asserted; 1 START (the new moon is within NEAR_MARGINS.newMoonMin of local midnight, so day 1 is not asserted);
 * 2 NUMBERING (the month number / year of this month depends on a near solar term or a near Tet; oracle variants).
 */
function allRows(offsetKey, offset, first, last) {
    const { cal, events } = oracleCalendar(offsetKey, offset, first, last);
    const distance = new Map(); // civil day number of a new moon -> minutes from local midnight
    for (const ev of events.newMoons) {
        const local = ev.ut + 0.5 + hoursAt(offset, ev.ut) / 24, day = Math.floor(local), frac = local - day;
        distance.set(day, Math.min(frac, 1 - frac) * 1440);
    }
    const rows = new Map();
    for (const year of cal.years) {
        const leapCandidates = [year.leapMonth, ...year.alternatives.leapMonth].filter((m) => m !== null);
        const leapFrom = year.nearBoundary.leap && leapCandidates.length ? Math.min(...leapCandidates) : null;
        year.months.forEach((m, i) => {
            let near = distance.get(m.start) < NEAR_MARGINS.newMoonMin ? 1 : 0;
            if (leapFrom !== null && m.month >= leapFrom) near = 2;
            if (year.nearBoundary.tet && (m.month === 1 || (year.months[i + 1]?.month === 1 && !year.months[i + 1].leap))) near = 2;
            rows.set(m.start, [m.start, year.lunarYear, m.month, m.leap ? 1 : 0, near]);
        });
    }
    return { rows: [...rows.values()].sort((a, b) => a[0] - b[0]), nearEvents: cal.nearEventCount };
}

function sliceRows(rows, from, to, label) {
    const lo = jdOfIso(from), hi = jdOfIso(to);
    const first = rows.findLastIndex((r) => r[0] <= lo);
    const last = rows.findIndex((r) => r[0] > hi);
    if (first < 0 || last < 0) throw new Error(`${label}: oracle rows do not cover ${from}..${to}`);
    const picked = rows.slice(first, last + 1); // the final row is the end sentinel of the last real month
    for (let i = 1; i < picked.length; i++) {
        const gap = picked[i][0] - picked[i - 1][0];
        if (gap < 29 || gap > 30) throw new Error(`${label}: month length ${gap} at jd ${picked[i - 1][0]}`);
    }
    return picked;
}

const lunarAtRow = (rows, jd) => {
    let lo = 0, hi = rows.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (rows[mid][0] <= jd) lo = mid + 1; else hi = mid; }
    const r = rows[lo - 1];
    return `${r[1]}|${r[2]}|${r[3]}|${jd - r[0] + 1}`;
};

// ---- windows ----------------------------------------------------------------------------------------------------
const mergeSpans = (spans) => {
    const sorted = [...spans].sort((a, b) => a.from - b.from);
    const out = [];
    for (const s of sorted) { const p = out.at(-1); if (p && s.from <= p.to + 1) p.to = Math.max(p.to, s.to); else out.push({ ...s }); }
    return out;
};
const toWindows = (spans, reason, segFrom, segTo) => mergeSpans(spans)
    .map((s) => ({ from: Math.max(s.from, jdOfIso(segFrom)), to: Math.min(s.to, jdOfIso(segTo)) })).filter((s) => s.from <= s.to)
    .map((s) => ({ from: isoOfJd(s.from), to: isoOfJd(s.to), status: 'UNRESOLVED', reason }));

/** Civil days of [from, to] whose lunar date (year, month, leap, day) differs between two row sets. */
function differingSpans(rowsA, rowsB, from, to) {
    const spans = [];
    for (let jd = jdOfIso(from); jd <= jdOfIso(to); jd++) {
        if (lunarAtRow(rowsA, jd) !== lunarAtRow(rowsB, jd)) { const p = spans.at(-1); if (p && p.to === jd - 1) p.to = jd; else spans.push({ from: jd, to: jd }); }
    }
    return spans;
}

/** Month spans of near rows (day before a near start, whole months), as civil-day spans. */
function nearSpans(rows, from, to) {
    const lo = jdOfIso(from), hi = jdOfIso(to), spans = [];
    for (let i = 0; i + 1 < rows.length; i++) {
        const [start, , , , near] = rows[i];
        if (near === 0) continue;
        const end = rows[i + 1][0] - 1;
        if (end < lo || start - 1 > hi) continue;
        spans.push({ from: near === 1 ? start - 1 : start, to: end });
    }
    return spans;
}

/** Month starts the converter places one day later than astronomy (VN_HISTORICAL_CALENDAR_V3.md section 4(b)): the whole converter month. */
function converterMonthSpan(astronomicalStartIso) {
    // The listed date is the oracle's (astronomical) start; the converter starts the month one day later.
    const start = jdOfIso(astronomicalStartIso) + 1, d0 = dayNumberToDate(start);
    const before = dayNumberToDate(start - 1);
    if (solarToLunar(d0.day, d0.month, d0.year).lunarDay !== 1 || solarToLunar(before.day, before.month, before.year).lunarDay === 1) throw new Error(`${astronomicalStartIso}: the converter month does not start the next day`);
    let end = start;
    for (;;) { const d = dayNumberToDate(end + 1); if (solarToLunar(d.day, d.month, d.year).lunarDay === 1) break; end++; }
    return { from: start - 1, to: end }; // the day before is lunar day 1 under astronomy and the last day of the old month in the converter
}

// ---- segments ---------------------------------------------------------------------------------------------------
const ORACLE_PROV = { kind: 'COMPUTED_ASTRONOMY', ref: ORACLE_REF };
const HKO_PROV = { kind: 'PUBLISHED_REFERENCE', ref: `${DOC} sections 2 and 8: Hong Kong Observatory month starts (Chinese calendar); 124 of 125 rows in 1914-1967 agree, the exception is 1925-01-24` };
const YTLIU_PROV = { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} section 2: ytliu0 rules and computation pages (Beijing mean time 1914-1928, 120 E from 1929)` };

const AUDIT_DOC = 'docs/engineering/calendar/CONVERTER_AUDIT_V3.md';
/** What the converter's own data pins, per segment (CONVERTER_AUDIT_V3.md; strength words are the audit's). */
const AUDIT = {
    'VR-1': { ref: `${AUDIT_DOC} CA-6, section 5.5`, strength: 'WEAK_TO_MODERATE', note: 'Beijing LMT fits every 1900-1928 month start except 1925; UTC+8 is excluded only by new moons inside the 10 min margin. The Beijing-to-UTC+8 switch is bracketed only between 1920-11-10 and 1933-07-23, so the 1929 change year is not pinned by the data.' },
    'VR-2a': { ref: `${AUDIT_DOC} CA-5, CA-6`, strength: 'MODERATE', note: 'UTC+8 fits all 482 month starts of 1929-1967; the switch from Beijing LMT lies somewhere in 1920-11-10..1933-07-23.' },
    'VR-2b': { ref: `${AUDIT_DOC} CA-5`, strength: 'MODERATE', note: 'UTC+8 fits all 482 month starts of 1929-1967 (Beijing LMT fails 4).' },
    'VR-3': { ref: `${AUDIT_DOC} CA-4`, strength: 'STRONG', note: 'UTC+7 from 1968 is sharply pinned: the change lies between 1967-12-02 and 1968-01-29.' },
    'VR-4': { ref: `${AUDIT_DOC} CA-4`, strength: 'STRONG', note: '2,870 month starts in 1968-2199 fit a UTC+7 window of [6:58.8, 7:00.2).' }
};

/** Segments shared by vn-reference (VR-n) and the 1914-2100 part of vn-historical-experimental (VH-3/VR-n). */
function referenceSegments(prefix, ctx) {
    const mk = (id, from, to, status, reason, meridian, level, docRef, provenance, windows) => ({
        segmentId: `${prefix}${id}`, from, to, source: 'TABLE', status, reason, meridian,
        evidence: { level, doc: docRef, audit: AUDIT[id] }, provenance, windows
    });
    const regional = ctx.northSouthSpans;
    return [
        mk('VR-1', '1914-01-01', '1928-12-31', 'SUPPORTED_WITH_CONVENTION', 'PLAUSIBLE_UNLOCATED', 'Beijing local mean time, 116 25 E = UT+7:45:40',
            'PLAUSIBLE_UNLOCATED', `${DOC} section 7.1 VR-1 (sections 1, 2)`, [ORACLE_PROV, HKO_PROV, YTLIU_PROV],
            [{ from: '1925-01-24', to: '1925-02-22', status: 'UNRESOLVED', reason: 'CONVERTER_VS_HKO_1925_CONFLICT' }]),
        mk('VR-2a', '1929-01-01', '1945-12-31', 'SUPPORTED_WITH_CONVENTION', 'PLAUSIBLE_UNLOCATED', 'UTC+8 (120 E)',
            'PLAUSIBLE_UNLOCATED', `${DOC} section 7.1 VR-2a (section 2: Vietnam following China's 1929 change is not located)`, [ORACLE_PROV, YTLIU_PROV], []),
        mk('VR-2b', '1946-01-01', '1967-12-31', 'SUPPORTED', null, 'UTC+8 (120 E)',
            'SUPPORTED', `${DOC} section 7.1 VR-2b (sections 2 and 3)`, [ORACLE_PROV, HKO_PROV, { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} section 2: Tran Tien Binh, publishers translated Chinese calendars 1946-1967` }],
            toWindows(ctx.southSpans, 'SOUTH_LUNAR_ZONE_1955_1959_UNRESOLVED', '1946-01-01', '1967-12-31')),
        mk('VR-3', '1968-01-01', '1975-12-31', 'SUPPORTED', null, 'UTC+7 (North Vietnam, Decision 121/CP)',
            'SUPPORTED', `${DOC} section 7.1 VR-3 (section 3; the South, UTC+8, differs in the four windows)`, [ORACLE_PROV, { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} sections 2 and 3: Tran Tien Binh, Nhan Dan 2006 (zone 7 from 1968-01-01)` }],
            toWindows(regional, 'NORTH_SOUTH_CALENDAR_DIFFERS', '1968-01-01', '1975-12-31')),
        mk('VR-4', '1976-01-01', '2100-12-31', 'SUPPORTED', null, 'UTC+7 (105 E)',
            'SUPPORTED', `${DOC} section 7.1 VR-4 (Nhan Dan 2006, SGGP 2006, government holiday notices 2024-2026)`, [ORACLE_PROV, { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} section 8: nine dated Vietnamese statements agree` }], [])
    ];
}

// ---- definitions ------------------------------------------------------------------------------------------------
const COMPARISON_RANGE = { from: '1900-01-01', to: '2100-12-31' };
export const PROFILE_DEFINITIONS = Object.freeze([
    {
        profileId: 'astro-utc7-v1', version: 1,
        label: 'Astronomical rule at pure UTC+7 (comparison profile)',
        range: COMPARISON_RANGE, rowRange: COMPARISON_RANGE, lunarYears: [FIRST_LUNAR_YEAR, LAST_LUNAR_YEAR],
        timeConvention: { code: 'UTC_PLUS_7', description: 'Month starts on the civil day (UTC+7) that contains the true new moon, for the whole range.' },
        offsetKey: 'utc7', offset: () => 7,
        generationOffset: { kind: 'fixed', hours: 7 },
        provenance: [{ kind: 'COMPUTED_ASTRONOMY', ref: ORACLE_REF }],
        evidenceStatus: [{ from: '1900-01-01', to: '2100-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'Computed astronomy at one fixed offset; no published calendar table is compared. After 2025 Delta T is extrapolated.' }]
    },
    {
        profileId: 'astro-utc8-v1', version: 1,
        label: 'Astronomical rule at pure UTC+8 (Chinese convention after 1929, comparison profile)',
        range: COMPARISON_RANGE, rowRange: COMPARISON_RANGE, lunarYears: [FIRST_LUNAR_YEAR, LAST_LUNAR_YEAR],
        timeConvention: { code: 'UTC_PLUS_8', description: 'Month starts on the civil day (UTC+8) that contains the true new moon, for the whole range.' },
        offsetKey: 'utc8', offset: () => 8,
        generationOffset: { kind: 'fixed', hours: 8 },
        provenance: [{ kind: 'COMPUTED_ASTRONOMY', ref: ORACLE_REF }],
        evidenceStatus: [{ from: '1900-01-01', to: '2100-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'Computed astronomy at one fixed offset; no published calendar table is compared. After 2025 Delta T is extrapolated.' }]
    },
    {
        profileId: 'astro-hmer-v1', version: 1,
        label: 'Astronomical rule under hypothesis H-MER (Beijing LMT to 1928, UTC+8 1929-1967, UTC+7 from 1968)',
        range: COMPARISON_RANGE, rowRange: COMPARISON_RANGE, lunarYears: [FIRST_LUNAR_YEAR, LAST_LUNAR_YEAR],
        timeConvention: { code: 'H_MER', description: `${H_MER_DESCRIPTION} ${AI_RECALL_NOTE}` },
        offsetKey: 'hmer', offset: historicalMeridianHours,
        generationOffset: { kind: 'model', model: 'historicalMeridianHours', segments: HISTORICAL_MERIDIAN_SEGMENTS.map((s) => ({ from: s.from, to: s.to, hours: s.hours, label: s.label })) },
        provenance: [
            { kind: 'COMPUTED_ASTRONOMY', ref: ORACLE_REF },
            { kind: 'AI_RECALL', ref: 'Hypothesis label kept from V2; the change years are located in V3, see VN_HISTORICAL_CALENDAR_V3.md section 2.' }
        ],
        evidenceStatus: [
            { from: '1900-01-01', to: '1928-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: `Beijing local mean time (${BEIJING_LMT_HOURS.toFixed(4)} h east). Before 1914 China used apparent time: not modelled.` },
            { from: '1929-01-01', to: '1967-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'UTC+8; SUPPORTED for China, PLAUSIBLE_UNLOCATED for Vietnam (V3 section 2).' },
            { from: '1968-01-01', to: '2100-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'UTC+7 (North Vietnam convention); the South kept UTC+8 until 1975 and is not modelled.' }
        ]
    },
    {
        profileId: 'vn-reference-v1', version: 1,
        label: 'Vietnamese reference calendar, 1914-2100 (segmented; Worker A section 7.1)',
        range: { from: '1914-01-01', to: '2100-12-31' }, rowRange: { from: '1914-01-01', to: '2100-12-31' }, lunarYears: [HIST_FIRST_LUNAR_YEAR, HIST_LAST_LUNAR_YEAR],
        timeConvention: { code: 'VN_REFERENCE_SEGMENTED', description: `Per segment: Beijing local mean time to 1928, UTC+8 1929-1967, UTC+7 from 1968 (the oracle's ${H_MER_DESCRIPTION}).` },
        offsetKey: 'hmer', offset: historicalMeridianHours,
        generationOffset: { kind: 'model', model: 'historicalMeridianHours', segments: HISTORICAL_MERIDIAN_SEGMENTS.map((s) => ({ from: s.from, to: s.to, hours: s.hours, label: s.label })) },
        provenance: [ORACLE_PROV, HKO_PROV, { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} sections 2, 3 and 7.1` }],
        outsideRange: 'UNRESOLVED',
        evidenceStatus: [
            { from: '1914-01-01', to: '1945-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'PLAUSIBLE_UNLOCATED for Vietnam; 1925-01-24..1925-02-22 UNRESOLVED.' },
            { from: '1946-01-01', to: '2100-12-31', status: 'SUPPORTED', note: 'With UNRESOLVED windows (South 1955-1959, North/South 1968-1975).' }
        ],
        segments: (ctx) => referenceSegments('', ctx)
    },
    {
        profileId: 'vn-historical-experimental-v1', version: 1,
        label: 'Vietnamese historical calendar, 1800-2199 (EXPERIMENTAL, opt-in; Worker A section 7.2)',
        range: { from: '1800-01-01', to: '2199-12-31' }, rowRange: { from: '1914-01-01', to: '2199-12-31' }, lunarYears: [HIST_FIRST_LUNAR_YEAR, HIST_LAST_LUNAR_YEAR],
        timeConvention: { code: 'VN_HISTORICAL_SEGMENTED', description: 'Per segment: converter tables 1800-1913 (not copied: delegated to solarToLunar), vn-reference conventions 1914-2100, UTC+7 computed 2101-2199.' },
        offsetKey: 'hmer', offset: historicalMeridianHours,
        generationOffset: { kind: 'model', model: 'historicalMeridianHours', segments: HISTORICAL_MERIDIAN_SEGMENTS.map((s) => ({ from: s.from, to: s.to, hours: s.hours, label: s.label })) },
        provenance: [ORACLE_PROV, { kind: 'ENGINE_CONVENTION', ref: 'backend/src/engine/lunar.js solarToLunar for 1800-1913' }, { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} sections 4 and 7.2` }],
        outsideRange: { before: 'BLOCKED', after: 'UNRESOLVED' },
        evidenceStatus: [
            { from: '1800-01-01', to: '1913-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'PLAUSIBLE_UNLOCATED converter tables with UNRESOLVED windows.' },
            { from: '1914-01-01', to: '2100-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'As vn-reference-v1.' },
            { from: '2101-01-01', to: '2199-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'COMPUTED_ASTRONOMY, Delta T extrapolated.' }
        ],
        segments: (ctx) => {
            const s1 = { segmentId: 'VH-1', from: '1800-01-01', to: '1813-01-31', source: 'CONVERTER', status: 'SUPPORTED_WITH_CONVENTION', reason: 'PLAUSIBLE_UNLOCATED',
                meridian: 'none: converter tables (Ho Ngoc Duc reconstruction of Van Toan / Dai Thong); no fixed meridian reproduces them',
                evidence: { level: 'PLAUSIBLE_UNLOCATED', doc: `${DOC} section 7.2 VH-1 (section 4(a))`, audit: { ref: `${AUDIT_DOC} CA-8, CA-9, CA-13`, strength: 'STRONG', note: 'Mean principal terms place the leap months (5/5 at a +2 to +5 h phase); new-moon scatter about +-30 min; no fixed meridian.' } },
                provenance: [{ kind: 'ENGINE_CONVENTION', ref: 'solarToLunar (converter tables, delegated, not copied)' }, { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} section 4: Archives VN 2024 (Van Toan to 1812), Ho Ngoc Duc histcal (same lineage)` }],
                windows: [{ from: '1800-01-01', to: '1801-12-31', status: 'UNRESOLVED', reason: 'TAY_SON_PERIOD_CALENDAR_UNKNOWN' }, ...toWindows(ctx.nearHistoricalSpans, 'ORACLE_NEAR_BOUNDARY_MONTH', '1800-01-01', '1813-01-31')] };
            const s2 = { segmentId: 'VH-2', from: '1813-02-01', to: '1913-12-31', source: 'CONVERTER', status: 'SUPPORTED_WITH_CONVENTION', reason: 'PLAUSIBLE_UNLOCATED',
                meridian: 'none: converter tables (Qing Thoi Hien calendar, approximated by Beijing local mean time)',
                evidence: { level: 'PLAUSIBLE_UNLOCATED', doc: `${DOC} section 7.2 VH-2 (section 4(b))`, audit: { ref: `${AUDIT_DOC} CA-7, CA-9, section 5.5`, strength: 'STRONG_COUNT_CAUSE_OPEN', note: '1813-1899 is NOT Beijing LMT: no fixed meridian fits (empty window); the data behave like UTC+8 with about +-20 min of new-moon scatter. 1900-1913 is the weakly supported Beijing-LMT period (CA-6).' } },
                provenance: [{ kind: 'ENGINE_CONVENTION', ref: 'solarToLunar (converter tables, delegated, not copied)' }, { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} section 4: Archives VN 2024, Tran Tien Binh, Maitre BEFEO 1909 (Hiep Ky = Qing method)` }],
                windows: [
                    { from: '1906-04-23', to: '1906-05-22', status: 'UNRESOLVED', reason: 'HKO_1906_MONTH_4_CONFLICT' },
                    ...toWindows(ctx.laterDaySpans, 'QING_LATER_DAY_MONTH_START', '1813-02-01', '1913-12-31'),
                    ...toWindows(ctx.nearHistoricalSpans, 'ORACLE_NEAR_BOUNDARY_MONTH', '1813-02-01', '1913-12-31')
                ].sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0)) };
            const s5 = { segmentId: 'VH-4', from: '2101-01-01', to: '2199-12-31', source: 'TABLE', status: 'SUPPORTED_WITH_CONVENTION', reason: 'COMPUTED_ASTRONOMY_DELTA_T_EXTRAPOLATED',
                meridian: 'UTC+7 (105 E)', evidence: { level: 'COMPUTED_ASTRONOMY', doc: `${DOC} section 7.2 VH-4 (V2 TSV-15)` },
                provenance: [ORACLE_PROV], windows: [] };
            return [s1, s2, ...referenceSegments('VH-3/', ctx), s5];
        }
    }
]);

// Specific windows come first so the most informative reason is reported; the generic oracle near-boundary months come last.
const rank = (w) => (w.reason === 'ORACLE_NEAR_BOUNDARY_MONTH' ? 1 : 0);
const sortWindows = (segments) => segments.map((s) => ({ ...s, windows: [...s.windows].sort((a, b) => rank(a) - rank(b) || (a.from < b.from ? -1 : a.from > b.from ? 1 : 0)) }));

/** Window inputs shared by the segmented profiles, all derived from the oracle or the converter (never typed). */
function segmentContext() {
    const utc7 = allRows('utc7', () => 7, HIST_FIRST_LUNAR_YEAR, HIST_LAST_LUNAR_YEAR).rows;
    const utc8 = allRows('utc8', () => 8, HIST_FIRST_LUNAR_YEAR, HIST_LAST_LUNAR_YEAR).rows;
    const hmer = allRows('hmer', historicalMeridianHours, HIST_FIRST_LUNAR_YEAR, HIST_LAST_LUNAR_YEAR).rows;
    const southSpans = differingSpans(utc7, utc8, '1955-07-01', '1959-12-31');
    const northSouthSpans = differingSpans(utc7, utc8, '1968-01-01', '1975-12-31');
    // Worker A section 3 lists the four North/South windows; the oracle must reproduce them exactly or the build stops.
    const stated = ['1968-01-29..1968-02-27', '1969-02-16..1969-03-17', '1974-12-13..1975-01-11', '1975-04-11..1975-05-10'];
    const computed = northSouthSpans.map((s) => `${isoOfJd(s.from)}..${isoOfJd(s.to)}`);
    if (JSON.stringify(stated) !== JSON.stringify(computed)) throw new Error(`North/South windows differ from VN_HISTORICAL_CALENDAR_V3.md section 3: ${computed.join(', ')}`);
    const laterDaySpans = ['1817-10-10', '1820-12-05', '1849-09-16', '1856-11-27', '1880-11-02'].map(converterMonthSpan);
    return { southSpans, northSouthSpans, laterDaySpans, nearHistoricalSpans: nearSpans(hmer, '1800-01-01', '1913-12-31') };
}

/** New moons within three days of a meridian change whose local civil day depends on which meridian is used (VR-2a check). */
function seamChecks() {
    const events = computeEvents(1927, 1969);
    const seams = [['1929-01-01', BEIJING_LMT_HOURS, 8], ['1968-01-01', 8, 7]];
    const out = [];
    for (const [seam, before, after] of seams) {
        const s = jdOfIso(seam);
        for (const ev of events.newMoons) {
            const dn = (h) => Math.floor(ev.ut + 0.5 + h / 24);
            if (Math.abs(ev.ut - s) > 3 || dn(before) === dn(after)) continue;
            out.push({ seam, newMoonUt: jdToIsoMinute(ev.ut), civilDayUnderEarlierMeridian: isoOfJd(dn(before)), civilDayUnderLaterMeridian: isoOfJd(dn(after)), meridianUsedByModel: historicalMeridianHours(ev.ut) === before ? 'earlier' : 'later' });
        }
    }
    return out;
}

// ---- files ------------------------------------------------------------------------------------------------------
export function buildProfileFile(definition, ctx) {
    const [first, last] = definition.lunarYears;
    const { rows: all, nearEvents } = allRows(definition.offsetKey, definition.offset, first, last);
    const rows = sliceRows(all, definition.rowRange.from, definition.rowRange.to, definition.profileId);
    const rowsSha256 = sha256(JSON.stringify(rows));
    const segments = definition.segments ? sortWindows(definition.segments(ctx)) : null;
    const generation = {
        oracleId: ORACLE_ID, offset: definition.generationOffset, firstLunarYear: first, lastLunarYear: last,
        newMoonMarginMin: NEAR_MARGINS.newMoonMin, termMarginMin: NEAR_MARGINS.termMin, nearEventCount: nearEvents,
        rowRange: definition.rowRange,
        rowFormat: ['jdOfDay1', 'lunarYear', 'month', 'isLeap', 'near(0 asserted|1 start not asserted|2 numbering not asserted)'],
        jdConvention: 'integer Julian Day Number (noon based) of the civil day, Gregorian calendar'
    };
    if (segments) {
        generation.windowsDerivedFrom = 'oracle rows (UTC+7 vs UTC+8 for the South and North/South windows; H-MER near rows for ORACLE_NEAR_BOUNDARY_MONTH) and the default converter (QING_LATER_DAY_MONTH_START); fixed windows are stated in VN_HISTORICAL_CALENDAR_V3.md';
        generation.meridianSeamChecks = seamChecks();
    }
    return {
        schema: TABLE_SCHEMA,
        profileId: definition.profileId, version: definition.version, label: definition.label,
        range: definition.range, timeConvention: definition.timeConvention, provenance: definition.provenance,
        evidenceStatus: definition.evidenceStatus,
        unsupportedHandling: { outsideRange: definition.outsideRange ?? 'BLOCKED', nearBoundary: 'UNRESOLVED', invalidInput: 'INVALID_INPUT' },
        ...(segments ? { segments } : {}),
        generation,
        dataSha256: rowsSha256,
        rowCount: rows.length,
        rows
    };
}

/** One row per line keeps diffs reviewable. */
export function serialize(file) {
    const { rows, ...head } = file;
    const headText = JSON.stringify(head, null, 2);
    return `${headText.slice(0, -2)},\n  "rows": [\n${rows.map((r) => `    ${JSON.stringify(r)}`).join(',\n')}\n  ]\n}\n`;
}

export function build({ check = false } = {}) {
    const problems = [];
    const ctx = segmentContext();
    for (const def of PROFILE_DEFINITIONS) {
        const text = serialize(buildProfileFile(def, ctx));
        JSON.parse(text);
        const path = join(PROFILES_DIR, `${def.profileId}.json`);
        if (check) {
            const have = existsSync(path) ? readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : null;
            if (have !== text) problems.push(`${def.profileId}: committed table differs from a fresh build`);
        } else writeFileSync(path, text);
    }
    return problems;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
    const check = process.argv.includes('--check');
    const problems = build({ check });
    if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
    else console.log(check ? 'calendar profile tables are up to date' : 'calendar profile tables written');
}
