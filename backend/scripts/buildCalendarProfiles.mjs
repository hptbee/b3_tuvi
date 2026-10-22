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
    BEIJING_LMT_HOURS, HISTORICAL_MERIDIAN_SEGMENTS, MARGINS, ORACLE_ID,
    buildCalendar, computeEvents, dayNumber, dayNumberToDate, historicalMeridianHours, isoOf, jdToIsoMinute, newMoonMarginMinutes
} from '../test/fixtures/independentLunisolar.mjs';
import * as PUBN from '../test/fixtures/publishedNewMoons.mjs';

export const PROFILES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'calendar', 'profiles');
export const TABLE_SCHEMA = 'calendar-profile-table/v2';

/**
 * The near-boundary margins, in ONE place: the oracle's margin set (independentLunisolar.mjs MARGINS). 'v3' is the measured
 * set (new moon: 1 min up to 2025, 10 min after; solar term: 30 min); 'v2' (flat 10 / 30 min) stays reproducible for comparison
 * (`MARGIN_SET=v2 node scripts/buildCalendarProfiles.mjs --check` fails against the committed v3 tables by design).
 * An event closer than its margin to local midnight is "near" unless a published DE441 instant decides its side.
 */
export const MARGIN_SET = process.env.MARGIN_SET ?? 'v3';
export const NEAR_MARGINS = MARGINS[MARGIN_SET];
if (!NEAR_MARGINS) throw new Error(`unknown margin set ${MARGIN_SET}`);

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
// near is a bit set: NEAR_START (1) the month's day 1 is not asserted, NEAR_NUMBERING (2) the month number / year is not asserted.
// The day before a START month is withheld too (it may be day 1 of the new month). basis: 0 the cause is oracle-only
// (no published instant), 1 every cause has a published DE441 instant that does not decide the local day.
export const NEAR_START = 1, NEAR_NUMBERING = 2;

/** Published DE441 instants of new moons and principal terms (publishedNewMoons.mjs), as UT with their uncertainty. */
function publishedInstants() {
    const newMoons = PUBN.HORIZONS_NEW_MOONS.map((row) => {
        const e = PUBN.horizonsNewMoon(row), p = PUBN.publishedUt(e.tt, e.deltaTH);
        return { ut: p.ut, uncertaintyMin: p.uncertaintyMin };
    }).sort((a, b) => a.ut - b.ut);
    const terms = new Map();
    for (const row of PUBN.HORIZONS_SOLAR_TERMS) {
        const e = PUBN.horizonsTerm(row);
        if (typeof e.deltaTH !== 'number' && PUBN.yearOfJd(e.tt) <= PUBN.LAST_OBSERVED_DELTA_T_YEAR) continue;
        const p = PUBN.publishedUt(e.tt, e.deltaTH);
        if (!terms.has(e.deg)) terms.set(e.deg, []);
        terms.get(e.deg).push({ ut: p.ut, uncertaintyMin: p.uncertaintyMin });
    }
    return { newMoons, terms };
}
const PUBLISHED = publishedInstants();
const nearestWithin = (list, ut, maxDays) => {
    let best = null;
    for (const p of list) { const d = Math.abs(p.ut - ut); if (d < maxDays && (best === null || d < Math.abs(best.ut - ut))) best = p; }
    return best;
};
const publishedFor = (ev) => (ev.kind === 'new_moon' ? nearestWithin(PUBLISHED.newMoons, ev.ut, 0.5) : nearestWithin(PUBLISHED.terms.get(ev.deg) ?? [], ev.ut, 5));

const yearOfUt = (ut) => Math.floor(2000 + (ut - 2451545) / 365.25);
export const minutesFromLocalMidnight = (ut, offset) => {
    const local = ut + 0.5 + hoursAt(offset, ut) / 24, frac = local - Math.floor(local);
    return Math.min(frac, 1 - frac) * 1440;
};
/** Margin of an oracle event under the active margin set (minutes). */
export const marginOfEvent = (ev) => (ev.kind === 'new_moon' ? NEAR_MARGINS.newMoon : NEAR_MARGINS.term)(yearOfUt(ev.ut));

/**
 * Substitute the published DE441 instant for every oracle event that has one, and classify each event at `offset`:
 * FAR (outside the margin), DECIDED (inside the margin but the published instant is farther from local midnight than its
 * uncertainty), UNDECIDED (published, within its uncertainty of midnight) or ORACLE_NEAR (inside the margin, no published instant).
 */
export function classifiedEvents(events, offset) {
    const info = new Map();
    const sub = (ev) => {
        const p = publishedFor(ev);
        const out = p ? { ...ev, ut: p.ut } : ev;
        const dist = minutesFromLocalMidnight(out.ut, offset);
        let state = 'FAR';
        // Where Delta T is predicted (after LAST_OBSERVED_DELTA_T_YEAR) the oracle keeps a floor margin (10 min / 30 min) above the
        // 3-sigma uncertainty of the published instant; a published instant inside that margin is therefore never decided (fail closed).
        const predicted = yearOfUt(out.ut) > PUBN.LAST_OBSERVED_DELTA_T_YEAR;
        const threshold = p ? (predicted ? Math.max(p.uncertaintyMin, marginOfEvent(out)) : p.uncertaintyMin) : Infinity;
        if (dist < marginOfEvent(out)) state = !p ? 'ORACLE_NEAR' : dist > threshold ? 'DECIDED' : 'UNDECIDED';
        info.set(out, { state, published: Boolean(p), dist, decidedByPublished: Boolean(p) && dist > threshold });
        return out;
    };
    return { events: { newMoons: events.newMoons.map(sub), terms: events.terms.map(sub) }, info };
}

const calendarCache = new Map();
function oracleCalendar(offsetKey, offset, first, last) {
    const key = `${offsetKey}|${first}|${last}|${MARGIN_SET}`;
    if (!calendarCache.has(key)) {
        const { events, info } = classifiedEvents(computeEvents(first, last), offset);
        calendarCache.set(key, { cal: buildCalendar(first, last, { offset, events, margins: MARGIN_SET }), events, info });
    }
    return calendarCache.get(key);
}

/**
 * Rows [jdOfDay1, lunarYear, month, isLeap(0|1), near(0..3), basis(0|1)] for every month of the oracle calendar, built with the
 * published DE441 instants substituted for the oracle's own. Also returns per-row facts for window derivation.
 */
function allRows(offsetKey, offset, first, last) {
    const { cal, events, info } = oracleCalendar(offsetKey, offset, first, last);
    const startEvent = new Map(); // civil day number -> new-moon event that starts the month
    for (const ev of events.newMoons) startEvent.set(Math.floor(ev.ut + 0.5 + hoursAt(offset, ev.ut) / 24), ev);
    const byKey = new Map();
    for (const ev of [...events.newMoons, ...events.terms]) byKey.set(`${ev.kind}|${ev.deg ?? ''}|${jdToIsoMinute(ev.ut)}`, ev);
    const rows = new Map(), facts = new Map(), tetStarts = new Map();
    for (const year of cal.years) {
        // A year's numbering is unasserted when some cause (an event whose move across midnight changes Tet or the leap month)
        // is not decided by a published instant.
        let numbering = 0, numberingBasis = 1;
        for (const c of year.causes) {
            const ev = byKey.get(`${c.kind}|${c.deg ?? ''}|${c.utIso}`);
            const st = ev ? info.get(ev).state : 'ORACLE_NEAR';
            if (st === 'DECIDED') continue;
            numbering = NEAR_NUMBERING;
            if (st !== 'UNDECIDED') numberingBasis = 0;
        }
        const leapCandidates = [year.leapMonth, ...year.alternatives.leapMonth].filter((m) => m !== null);
        const leapFrom = numbering && year.nearBoundary.leap && leapCandidates.length ? Math.min(...leapCandidates) : null;
        year.months.forEach((m, i) => {
            const ev = startEvent.get(m.start);
            const st = ev ? info.get(ev) : null;
            let near = 0, basis = 1, sawBasis = false;
            const add = (bit, b) => { near |= bit; basis = sawBasis ? Math.min(basis, b) : b; sawBasis = true; };
            if (st && (st.state === 'ORACLE_NEAR' || st.state === 'UNDECIDED')) add(NEAR_START, st.state === 'UNDECIDED' ? 1 : 0);
            if (leapFrom !== null && m.month >= leapFrom) add(NEAR_NUMBERING, numberingBasis);
            if (numbering && year.nearBoundary.tet && m.month === 1 && !m.leap) { add(NEAR_NUMBERING, numberingBasis); tetStarts.set(m.start, numberingBasis); }
            rows.set(m.start, [m.start, year.lunarYear, m.month, m.leap ? 1 : 0, near, near ? basis : 0]);
            facts.set(m.start, { startPublished: Boolean(st?.published), startDecided: Boolean(st?.decidedByPublished) });
        });
    }
    const sorted = [...rows.values()].sort((a, b) => a[0] - b[0]);
    // A near Tet also leaves the month before it (month 12 of the previous lunar year) unasserted.
    for (const [start, b] of tetStarts) {
        const i = sorted.findIndex((r) => r[0] === start);
        if (i > 0) { const prev = sorted[i - 1]; prev[5] = prev[4] ? Math.min(prev[5], b) : b; prev[4] |= NEAR_NUMBERING; }
    }
    const states = [...info.values()];
    return {
        rows: sorted, facts,
        counts: { nearEvents: cal.nearEventCount, publishedInstantsUsed: states.filter((s) => s.published).length,
            decided: states.filter((s) => s.state === 'DECIDED').length, undecided: states.filter((s) => s.state === 'UNDECIDED').length, oracleNear: states.filter((s) => s.state === 'ORACLE_NEAR').length }
    };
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
// Every window records its basis:
//   DE441_DECIDED_CONTRADICTS_CONVERTER  a published DE441 instant decides the astronomical day and the converter differs
//   ORACLE_CONTRADICTS_CONVERTER         the (undecided-by-DE441 or unpublished) oracle value differs from the converter, and the oracle is not near
//   DE441_UNDECIDED                      a published instant lies within its uncertainty of local midnight
//   ORACLE_NEAR                          the oracle's event is inside its margin and no published instant exists
//   PUBLISHED_REFERENCE_CONFLICT         a published calendar (HKO) and the converter disagree
//   REGIONAL_CALENDAR_DIFFERENCE         North (UTC+7) vs South (UTC+8) differ
//   SOUTH_ZONE_UNRESOLVED                South 1955-1959: zone 7 or 8 for the lunar calendar is unresolved (one footnote)
//   TAY_SON_PERIOD_UNKNOWN               calendar of the Tay Son period not modelled
const mergeSpans = (spans) => {
    const sorted = [...spans].sort((a, b) => a.from - b.from);
    const out = [];
    for (const s of sorted) { const p = out.at(-1); if (p && s.from <= p.to + 1) p.to = Math.max(p.to, s.to); else out.push({ ...s }); }
    return out;
};
const toWindows = (spans, reason, basis, segFrom, segTo) => mergeSpans(spans)
    .map((s) => ({ from: Math.max(s.from, jdOfIso(segFrom)), to: Math.min(s.to, jdOfIso(segTo)) })).filter((s) => s.from <= s.to)
    .map((s) => ({ from: isoOfJd(s.from), to: isoOfJd(s.to), status: 'UNRESOLVED', reason, basis }));

/** Civil days of [from, to] whose lunar date (year, month, leap, day) differs between two row sets. */
function differingSpans(rowsA, rowsB, from, to) {
    const spans = [];
    for (let jd = jdOfIso(from); jd <= jdOfIso(to); jd++) {
        if (lunarAtRow(rowsA, jd) !== lunarAtRow(rowsB, jd)) { const p = spans.at(-1); if (p && p.to === jd - 1) p.to = jd; else spans.push({ from: jd, to: jd }); }
    }
    return spans;
}

/** Row and near state of a civil day, exactly as the runtime reads it (the day before a START month is withheld). */
function rowStateAt(rows, jd) {
    let lo = 0, hi = rows.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (rows[mid][0] <= jd) lo = mid + 1; else hi = mid; }
    const i = lo - 1, r = rows[i];
    let near = r[4], basis = r[5];
    if (jd === rows[i + 1][0] - 1 && rows[i + 1][4] & NEAR_START) { near |= NEAR_START; basis = near === NEAR_START ? rows[i + 1][5] : Math.min(basis, rows[i + 1][5]); }
    return { row: r, near, basis, lunar: `${r[1]}|${r[2]}|${r[3]}|${jd - r[0] + 1}` };
}

/**
 * Windows for a segment that delegates to the converter: every day where the corrected oracle table is near (not asserted) or
 * differs from the converter. The converter is never silently trusted where astronomy and the converter disagree.
 */
function converterWindows(rows, facts, from, to) {
    const buckets = new Map(); // `${reason}|${basis}` -> spans
    for (let jd = jdOfIso(from); jd <= jdOfIso(to); jd++) {
        const st = rowStateAt(rows, jd), d = dayNumberToDate(jd);
        let key = null;
        const l = solarToLunar(d.day, d.month, d.year);
        if (!st.near && `${l.lunarYear}|${l.lunarMonth}|${l.isLeapMonth ? 1 : 0}|${l.lunarDay}` !== st.lunar) {
            key = facts.get(st.row[0])?.startDecided ? 'CONVERTER_DIVERGES_FROM_ASTRONOMY|DE441_DECIDED_CONTRADICTS_CONVERTER' : 'CONVERTER_DIVERGES_FROM_ASTRONOMY|ORACLE_CONTRADICTS_CONVERTER';
        } else if (st.near) key = st.basis === 1 ? 'DE441_UNDECIDED_BOUNDARY_MONTH|DE441_UNDECIDED' : 'ORACLE_NEAR_BOUNDARY_MONTH|ORACLE_NEAR';
        if (!key) continue;
        if (!buckets.has(key)) buckets.set(key, []);
        const spans = buckets.get(key), p = spans.at(-1);
        if (p && p.to === jd - 1) p.to = jd; else spans.push({ from: jd, to: jd });
    }
    return [...buckets.entries()].flatMap(([key, spans]) => { const [reason, basis] = key.split('|'); return toWindows(spans, reason, basis, from, to); });
}

// ---- historical scatter ------------------------------------------------------------------------------------------
// The converter segments before 1914 reproduce Qing / Nguyen calendar computations whose new-moon times scatter against modern
// astronomy (CONVERTER_AUDIT_V3.md CA-9, CA-13: about +-30 min before 1813; CA-7: about +-20 min in 1813-1899). The 1-minute modern
// margin says nothing about what those calendars decided, so each CONVERTER segment carries its own documented scatter margin for
// new moons (and keeps the solar-term margin at 30 min). An event inside that margin withholds every day whose lunar date changes
// when the event is moved to the other side of local midnight, whether or not DE441 and the converter agree.
export const HISTORICAL_SCATTER = Object.freeze([
    Object.freeze({ segmentId: 'VH-1', from: '1800-01-01', to: '1813-01-31', newMoonMinutes: 30, termMinutes: 30, basis: 'CONVERTER_AUDIT_V3.md CA-9, CA-13 (new-moon scatter about +-30 min)' }),
    Object.freeze({ segmentId: 'VH-2', from: '1813-02-01', to: '1913-12-31', newMoonMinutes: 20, termMinutes: 30, basis: 'CONVERTER_AUDIT_V3.md CA-7, CA-9 (new-moon scatter about +-20 min)' })
]);
const scatterOf = (ut) => HISTORICAL_SCATTER.find((s) => { const d = isoOf(Math.floor(ut + 0.5)); return d >= s.from && d <= s.to; }) ?? HISTORICAL_SCATTER.at(-1);
const scatterMargin = (ev) => { const s = scatterOf(ev.ut); return ev.kind === 'new_moon' ? s.newMoonMinutes : s.termMinutes; };
const YEAR_DAYS = 365.25;

/** Civil-day spans whose lunar date changes when one scatter-near event of the H-MER calendar is moved across local midnight. */
function scatterSpans(from, to) {
    const offset = historicalMeridianHours;
    const { events } = classifiedEvents(computeEvents(HIST_FIRST_LUNAR_YEAR, 1916), offset);
    const monthList = (cal) => cal.years.flatMap((y) => y.months.map((m) => [m.start, y.lunarYear, m.month, m.leap ? 1 : 0])).sort((a, b) => a[0] - b[0]);
    const tupleAt = (months, jd) => { let lo = 0, hi = months.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (months[mid][0] <= jd) lo = mid + 1; else hi = mid; } const m = months[lo - 1]; return m ? `${m[1]}|${m[2]}|${m[3]}|${jd - m[0] + 1}` : null; };
    const lo = jdOfIso(from), hi = jdOfIso(to), jds = new Set();
    for (const ev of [...events.newMoons, ...events.terms]) {
        const centre = Math.floor(ev.ut + 0.5);
        if (centre < lo - 60 || centre > hi + 60) continue;
        const dist = minutesFromLocalMidnight(ev.ut, offset);
        if (dist >= scatterMargin(ev)) continue;
        const local = ev.ut + 0.5 + hoursAt(offset, ev.ut) / 24, frac = local - Math.floor(local);
        const moved = { ...ev, ut: ev.ut + (frac < 0.5 ? -1 : 1) * (2 * dist + 0.2) / 1440 };
        const within = (e) => Math.abs(e.ut - ev.ut) < 4 * YEAR_DAYS;
        const nominal = { newMoons: events.newMoons.filter(within), terms: events.terms.filter(within) };
        const variant = { newMoons: nominal.newMoons.map((e) => (e === ev ? moved : e)), terms: nominal.terms.map((e) => (e === ev ? moved : e)) };
        const y = yearOfUt(ev.ut);
        const a = monthList(buildCalendar(y - 1, y + 1, { offset, events: nominal, margins: MARGIN_SET })), b = monthList(buildCalendar(y - 1, y + 1, { offset, events: variant, margins: MARGIN_SET }));
        for (let jd = centre - 200; jd <= centre + 200; jd++) {
            const ta = tupleAt(a, jd), tb = tupleAt(b, jd);
            if (ta !== null && tb !== null && ta !== tb && jd >= lo && jd <= hi) jds.add(jd);
        }
    }
    const spans = [];
    for (const jd of [...jds].sort((x, y) => x - y)) { const p = spans.at(-1); if (p && p.to === jd - 1) p.to = jd; else spans.push({ from: jd, to: jd }); }
    return spans;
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
            [{ from: '1925-01-24', to: '1925-02-22', status: 'UNRESOLVED', reason: 'CONVERTER_VS_HKO_1925_CONFLICT', basis: 'PUBLISHED_REFERENCE_CONFLICT' }]),
        mk('VR-2a', '1929-01-01', '1945-12-31', 'SUPPORTED_WITH_CONVENTION', 'PLAUSIBLE_UNLOCATED', 'UTC+8 (120 E)',
            'PLAUSIBLE_UNLOCATED', `${DOC} section 7.1 VR-2a (section 2: Vietnam following China's 1929 change is not located)`, [ORACLE_PROV, YTLIU_PROV], []),
        mk('VR-2b', '1946-01-01', '1967-12-31', 'SUPPORTED', null, 'UTC+8 (120 E)',
            'SUPPORTED', `${DOC} section 7.1 VR-2b (sections 2 and 3)`, [ORACLE_PROV, HKO_PROV, { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} section 2: Tran Tien Binh, publishers translated Chinese calendars 1946-1967` }],
            toWindows(ctx.southSpans, 'SOUTH_LUNAR_ZONE_1955_1959_UNRESOLVED', 'SOUTH_ZONE_UNRESOLVED', '1946-01-01', '1967-12-31')),
        mk('VR-3', '1968-01-01', '1975-12-31', 'SUPPORTED', null, 'UTC+7 (North Vietnam, Decision 121/CP)',
            'SUPPORTED', `${DOC} section 7.1 VR-3 (section 3; the South, UTC+8, differs in the four windows)`, [ORACLE_PROV, { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} sections 2 and 3: Tran Tien Binh, Nhan Dan 2006 (zone 7 from 1968-01-01)` }],
            toWindows(regional, 'NORTH_SOUTH_CALENDAR_DIFFERS', 'REGIONAL_CALENDAR_DIFFERENCE', '1968-01-01', '1975-12-31')),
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
                nearMargin: HISTORICAL_SCATTER[0],
                provenance: [{ kind: 'ENGINE_CONVENTION', ref: 'solarToLunar (converter tables, delegated, not copied)' }, { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} section 4: Archives VN 2024 (Van Toan to 1812), Ho Ngoc Duc histcal (same lineage)` }],
                windows: [{ from: '1800-01-01', to: '1801-12-31', status: 'UNRESOLVED', reason: 'TAY_SON_PERIOD_CALENDAR_UNKNOWN', basis: 'TAY_SON_PERIOD_UNKNOWN' }, ...ctx.converterWindowsVH1, ...toWindows(ctx.scatter, 'HISTORICAL_SCATTER_BOUNDARY_MONTH', 'HISTORICAL_SCATTER_MARGIN', '1800-01-01', '1813-01-31')] };
            const s2 = { segmentId: 'VH-2', from: '1813-02-01', to: '1913-12-31', source: 'CONVERTER', status: 'SUPPORTED_WITH_CONVENTION', reason: 'PLAUSIBLE_UNLOCATED',
                meridian: 'none: converter tables (Qing Thoi Hien calendar, approximated by Beijing local mean time)',
                evidence: { level: 'PLAUSIBLE_UNLOCATED', doc: `${DOC} section 7.2 VH-2 (section 4(b))`, audit: { ref: `${AUDIT_DOC} CA-7, CA-9, section 5.5`, strength: 'STRONG_COUNT_CAUSE_OPEN', note: '1813-1899 is NOT Beijing LMT: no fixed meridian fits (empty window); the data behave like UTC+8 with about +-20 min of new-moon scatter. 1900-1913 is the weakly supported Beijing-LMT period (CA-6).' } },
                nearMargin: HISTORICAL_SCATTER[1],
                provenance: [{ kind: 'ENGINE_CONVENTION', ref: 'solarToLunar (converter tables, delegated, not copied)' }, { kind: 'PUBLISHED_SECONDARY', ref: `${DOC} section 4: Archives VN 2024, Tran Tien Binh, Maitre BEFEO 1909 (Hiep Ky = Qing method)` }],
                windows: [
                    { from: '1906-04-23', to: '1906-05-22', status: 'UNRESOLVED', reason: 'HKO_1906_MONTH_4_CONFLICT', basis: 'PUBLISHED_REFERENCE_CONFLICT' },
                    ...ctx.converterWindowsVH2,
                    ...toWindows(ctx.scatter, 'HISTORICAL_SCATTER_BOUNDARY_MONTH', 'HISTORICAL_SCATTER_MARGIN', '1813-02-01', '1913-12-31')
                ].sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0)) };
            const s5 = { segmentId: 'VH-4', from: '2101-01-01', to: '2199-12-31', source: 'TABLE', status: 'SUPPORTED_WITH_CONVENTION', reason: 'COMPUTED_ASTRONOMY_DELTA_T_EXTRAPOLATED',
                meridian: 'UTC+7 (105 E)', evidence: { level: 'COMPUTED_ASTRONOMY', doc: `${DOC} section 7.2 VH-4 (V2 TSV-15)` },
                provenance: [ORACLE_PROV], windows: [] };
            return [s1, s2, ...referenceSegments('VH-3/', ctx), s5];
        }
    }
]);

// Specific windows come first so the most informative reason is reported; the generic oracle near-boundary months come last.
const rank = (w) => (/BOUNDARY_MONTH$/.test(w.reason) ? 2 : /^(HKO_|CONVERTER_VS_HKO|TAY_SON)/.test(w.reason) ? 0 : 1);
const sortWindows = (segments) => segments.map((s) => ({ ...s, windows: [...s.windows].sort((a, b) => rank(a) - rank(b) || (a.from < b.from ? -1 : a.from > b.from ? 1 : 0)) }));

/** Window inputs shared by the segmented profiles, all derived from the oracle or the converter (never typed). */
function segmentContext() {
    const utc7 = allRows('utc7', () => 7, HIST_FIRST_LUNAR_YEAR, HIST_LAST_LUNAR_YEAR).rows;
    const utc8 = allRows('utc8', () => 8, HIST_FIRST_LUNAR_YEAR, HIST_LAST_LUNAR_YEAR).rows;
    const hmer = allRows('hmer', historicalMeridianHours, HIST_FIRST_LUNAR_YEAR, HIST_LAST_LUNAR_YEAR);
    const hmerRows = hmer.rows;
    const southSpans = differingSpans(utc7, utc8, '1955-07-01', '1959-12-31');
    const northSouthSpans = differingSpans(utc7, utc8, '1968-01-01', '1975-12-31');
    // Worker A section 3 lists the four North/South windows; the oracle must reproduce them exactly or the build stops.
    const stated = ['1968-01-29..1968-02-27', '1969-02-16..1969-03-17', '1974-12-13..1975-01-11', '1975-04-11..1975-05-10'];
    const computed = northSouthSpans.map((s) => `${isoOfJd(s.from)}..${isoOfJd(s.to)}`);
    if (JSON.stringify(stated) !== JSON.stringify(computed)) throw new Error(`North/South windows differ from VN_HISTORICAL_CALENDAR_V3.md section 3: ${computed.join(', ')}`);
    const hrows = hmerRows, facts = hmer.facts;
    return { southSpans, northSouthSpans, scatter: scatterSpans('1800-01-01', '1913-12-31'), converterWindowsVH1: converterWindows(hrows, facts, '1800-01-01', '1813-01-31'), converterWindowsVH2: converterWindows(hrows, facts, '1813-02-01', '1913-12-31') };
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
/** sha256 of the whole file with the dataSha256 field removed (key order as written): records, segments, windows and rows. */
export const fileSha256 = (file) => { const { dataSha256, ...rest } = file; return sha256(JSON.stringify(rest)); };

export function buildProfileFile(definition, ctx) {
    const [first, last] = definition.lunarYears;
    const { rows: all, counts } = allRows(definition.offsetKey, definition.offset, first, last);
    const rows = sliceRows(all, definition.rowRange.from, definition.rowRange.to, definition.profileId);
    const segments = definition.segments ? sortWindows(definition.segments(ctx)) : null;
    const generation = {
        oracleId: ORACLE_ID, marginSet: MARGIN_SET, offset: definition.generationOffset, firstLunarYear: first, lastLunarYear: last,
        newMoonMarginMinutes: { upTo2025: newMoonMarginMinutes(2000), at2026: Number(newMoonMarginMinutes(2026).toFixed(2)), at2100: Number(newMoonMarginMinutes(2100).toFixed(2)), at2199: Number(newMoonMarginMinutes(2199).toFixed(2)) },
        termMarginMinutes: NEAR_MARGINS.term(2000),
        publishedInstants: { source: 'backend/test/fixtures/publishedNewMoons.mjs (JPL Horizons DE441, PUBLISHED_ASTRONOMY): new moons and principal terms replace the oracle instants where they exist', ...counts },
        rowRange: definition.rowRange,
        rowFormat: ['jdOfDay1', 'lunarYear', 'month', 'isLeap', 'near(bit set: 1 start not asserted, 2 numbering not asserted; the day before a start-flagged month is also withheld)', 'basis(0 oracle-only near event, 1 only published-but-undecided near events)'],
        jdConvention: 'integer Julian Day Number (noon based) of the civil day, Gregorian calendar'
    };
    if (segments) {
        generation.windowsDerivedFrom = 'corrected oracle rows (UTC+7 vs UTC+8 for the South and North/South windows; H-MER near rows and differences from the default converter for the converter segments); fixed windows (1925, 1906, Tay Son) are stated in VN_HISTORICAL_CALENDAR_V3.md';
        generation.meridianSeamChecks = seamChecks();
    }
    const body = {
        schema: TABLE_SCHEMA,
        profileId: definition.profileId, version: definition.version, label: definition.label,
        range: definition.range, timeConvention: definition.timeConvention, provenance: definition.provenance,
        evidenceStatus: definition.evidenceStatus,
        unsupportedHandling: { outsideRange: definition.outsideRange ?? 'BLOCKED', nearBoundary: 'UNRESOLVED', invalidInput: 'INVALID_INPUT' },
        ...(segments ? { segments } : {}),
        generation,
        rowCount: rows.length,
        rows
    };
    const sha = sha256(JSON.stringify(body));
    const out = {};
    for (const [k, v] of Object.entries(body)) { out[k] = v; if (k === 'generation') out.dataSha256 = sha; }
    return out;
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
