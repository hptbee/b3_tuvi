#!/usr/bin/env node
// Offline generator of the B3 default calendar override table (Calendar V4, convention b3-vietnamese-utc7/v1).
// Output: backend/src/calendar/profiles/b3-vietnamese-utc7-v1.overrides.json (read at runtime by src/calendar/b3Calendar.js).
//
// It reuses the V3 machinery and writes no second calendar engine: the UTC+7 month-start calendar is the independent oracle
// (Meeus) with the published JPL DE441 instants substituted (classifiedEvents of buildCalendarProfiles.mjs) and the oracle margins
// (new moon 1 min up to 2025, 10 min after; principal term 30 min). For each civil date 1960-01-01..2199-12-31:
//   uncertain  the lunar date changes when an UNDECIDED near event (inside its margin and not decided by a published instant) is
//              moved across local midnight. The legacy value is kept and flagged. Reason NEW_MOON_NEAR_LOCAL_MIDNIGHT takes
//              precedence over PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT when both move the date.
//   override   not uncertain and the UTC+7 lunar date differs from solarToLunar: store the UTC+7 value.
//   otherwise  legacy (not stored).
//
// Usage
//   node scripts/buildB3Calendar.mjs           write the table
//   node scripts/buildB3Calendar.mjs --check   exit 1 if the committed table differs from a fresh build
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { solarToLunar } from '../src/engine/lunar.js';
import { isUsableLunarDate } from '../src/engine/chartInput.js';
import { B3_CALENDAR_CONVENTION, B3_SUPPORTED_RANGE } from '../src/calendar/b3Range.js';
import { MARGIN_SET, classifiedEvents, marginOfEvent, minutesFromLocalMidnight } from './buildCalendarProfiles.mjs';
import { assembleWith, jdnOf, lunarIn } from '../test/fixtures/b3Utc7References.mjs';
import { ORACLE_ID, buildCalendar, computeEvents, dayNumber, dayNumberToDate, isoOf, newMoonMarginMinutes } from '../test/fixtures/independentLunisolar.mjs';

export const OVERRIDES_FILE = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'calendar', 'profiles', 'b3-vietnamese-utc7-v1.overrides.json');
export const OVERRIDES_SCHEMA = 'b3-calendar-overrides/v1';
export const REASONS = Object.freeze({ newMoon: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT', term: 'PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT' });
// Lunar years 1958..2201 give month starts for 1959-12 .. 2200-01 around the supported range.
const FIRST_LUNAR_YEAR = 1958, LAST_LUNAR_YEAR = 2201;
const YEAR_DAYS = 365.25, WINDOW_DAYS = 400;
const OFFSET = () => 7;

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const jdOfIso = (iso) => { const [y, m, d] = iso.split('-').map(Number); return dayNumber(y, m, d); };
const yearOfUt = (ut) => Math.floor(2000 + (ut - 2451545) / 365.25);

const monthList = (cal) => cal.years.flatMap((y) => y.months.map((m) => [m.start, y.lunarYear, m.month, m.leap ? 1 : 0])).sort((a, b) => a[0] - b[0]);
const tupleAt = (months, jd) => {
    let lo = 0, hi = months.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (months[mid][0] <= jd) lo = mid + 1; else hi = mid; }
    const m = months[lo - 1];
    return m && lo < months.length ? [m[1], m[2], m[3], jd - m[0] + 1] : null;
};
const key = (t) => t.join('|');

/** Civil day numbers whose lunar date changes when one undecided near event moves across local midnight, by event kind. */
function uncertainDays(events, info, nominalMonths, lo, hi, yearDays) {
    const out = new Map(); // jd -> reason
    const nearEvents = [...events.newMoons, ...events.terms].filter((ev) => ['ORACLE_NEAR', 'UNDECIDED'].includes(info.get(ev).state));
    for (const ev of nearEvents) {
        const centre = Math.floor(ev.ut + 0.5);
        if (centre < lo - WINDOW_DAYS || centre > hi + WINDOW_DAYS) continue;
        const dist = minutesFromLocalMidnight(ev.ut, OFFSET);
        const local = ev.ut + 0.5 + 7 / 24, frac = local - Math.floor(local);
        const moved = { ...ev, ut: ev.ut + (frac < 0.5 ? -1 : 1) * (2 * dist + 0.2) / 1440 };
        const within = (e) => Math.abs(e.ut - ev.ut) < 6 * YEAR_DAYS;
        const nominal = { newMoons: events.newMoons.filter(within), terms: events.terms.filter(within) };
        const variant = { newMoons: nominal.newMoons.map((e) => (e === ev ? moved : e)), terms: nominal.terms.map((e) => (e === ev ? moved : e)) };
        const y = yearOfUt(ev.ut);
        const a = monthList(buildCalendar(y - 2, y + 2, { offset: OFFSET, events: nominal, margins: MARGIN_SET }));
        const b = monthList(buildCalendar(y - 2, y + 2, { offset: OFFSET, events: variant, margins: MARGIN_SET }));
        const reason = ev.kind === 'new_moon' ? REASONS.newMoon : REASONS.term;
        for (let jd = centre - WINDOW_DAYS; jd <= centre + WINDOW_DAYS; jd++) {
            if (jd < lo || jd > hi) continue;
            const ta = tupleAt(a, jd), tb = tupleAt(b, jd);
            if (ta === null || tb === null || key(ta) === key(tb)) continue;
            if (out.get(jd) !== REASONS.newMoon) out.set(jd, reason);
            if (ta[0] !== tb[0]) yearDays.add(jd); // the lunar YEAR itself changes when this event crosses midnight
        }
    }
    return out;
}

/** The generated body of the table (everything except dataSha256). Pure: the same inputs give the same text. */
export function buildBody() {
    const lo = jdOfIso(B3_SUPPORTED_RANGE.from), hi = jdOfIso(B3_SUPPORTED_RANGE.to);
    const raw = computeEvents(FIRST_LUNAR_YEAR, LAST_LUNAR_YEAR);
    const { events, info } = classifiedEvents(raw, OFFSET);
    const nominalCal = buildCalendar(FIRST_LUNAR_YEAR, LAST_LUNAR_YEAR, { offset: OFFSET, events, margins: MARGIN_SET });
    const nominalMonths = monthList(nominalCal);
    const yearDays = new Set();
    const uncertain = uncertainDays(events, info, nominalMonths, lo, hi, yearDays);

    const overrides = [], uncertainSpans = [];
    const de441Months = assembleWith();
    const tupleDe441 = (jdn) => { const x = lunarIn(de441Months, jdn); return [x.year, x.month, x.leap ? 1 : 0, x.day]; };
    const counts = { days: hi - lo + 1, overrideDays: 0, overrideDaysDecided: 0, overrideDaysNominal: 0, uncertainDays: 0, uncertainDaysDifferingFromUtc7Nominal: 0,
        uncertainDaysNominalDiffersFromLegacy: 0, uncertainNewMoonDays: 0, uncertainTermDays: 0 };
    for (let jd = lo; jd <= hi; jd++) {
        const d = dayNumberToDate(jd), iso = isoOf(jd);
        const legacy = solarToLunar(d.day, d.month, d.year);
        if (!isUsableLunarDate(legacy)) throw new Error(`legacy converter output unusable at ${iso}`);
        const nominal = tupleAt(nominalMonths, jd);
        if (nominal === null) throw new Error(`no UTC+7 month for ${iso}`);
        const legacyKey = key([legacy.lunarYear, legacy.lunarMonth, legacy.isLeapMonth ? 1 : 0, legacy.lunarDay]);
        const reason = uncertain.get(jd);
        // Value: decided days take the oracle-plus-published-instants UTC+7 date. Undecided days take the best astronomical estimate,
        // the nominal date of the full JPL DE441 event fixture (every new moon and term, test/fixtures/de441Utc7Events.mjs).
        const l = reason ? lunarIn(de441Months, jdnOf(iso)) : null;
        const value = reason ? [l.year, l.month, l.leap ? 1 : 0, l.day] : nominal;
        if (!reason && key(nominal) !== key(tupleDe441(jdnOf(iso)))) throw new Error(`oracle and DE441 nominal dates disagree on decided day ${iso}`);
        const differs = key(value) !== legacyKey;
        const basis = reason ? 'NOMINAL_UNDER_UNCERTAINTY' : 'DECIDED';
        if (reason) {
            counts.uncertainDays++;
            if (reason === REASONS.newMoon) counts.uncertainNewMoonDays++; else counts.uncertainTermDays++;
            if (key(nominal) !== legacyKey) counts.uncertainDaysDifferingFromUtc7Nominal++;
            if (differs) counts.uncertainDaysNominalDiffersFromLegacy++;
            const p = uncertainSpans.at(-1);
            if (p && p.reason === reason && jdOfIso(p.to) === jd - 1) p.to = iso; else uncertainSpans.push({ from: iso, to: iso, reason });
        }
        if (differs) {
            if (reason) counts.overrideDaysNominal++; else counts.overrideDaysDecided++;
            counts.overrideDays++;
            // One span stays inside one UTC+7 lunar month and one basis; lunarStart is [lunarYear, month, isLeap, day] of `from`.
            const p = overrides.at(-1);
            const continues = p && p.basis === basis && jdOfIso(p.to) === jd - 1 && p.lunarStart[0] === value[0] && p.lunarStart[1] === value[1] && p.lunarStart[2] === value[2]
                && p.lunarStart[3] + (jdOfIso(p.to) - jdOfIso(p.from)) + 1 === value[3];
            if (continues) p.to = iso; else overrides.push({ from: iso, to: iso, basis, lunarStart: value });
        }
    }
    return {
        schema: OVERRIDES_SCHEMA,
        convention: B3_CALENDAR_CONVENTION,
        range: B3_SUPPORTED_RANGE,
        rule: 'Legacy solarToLunar, except: civil dates in `overrides` take the UTC+7 lunar date. basis DECIDED: decided by the oracle plus published DE441 instants. basis NOMINAL_UNDER_UNCERTAINTY: the date lies in an `uncertain` span and takes the best astronomical estimate, the nominal date of the full JPL DE441 event fixture. Civil dates in `uncertain` are flagged BOUNDARY_UNCERTAIN whatever their value; where no override covers them the value is legacy because the nominal date equals it.',
        generation: {
            oracleId: ORACLE_ID, marginSet: MARGIN_SET, offsetHours: 7, firstLunarYear: FIRST_LUNAR_YEAR, lastLunarYear: LAST_LUNAR_YEAR,
            newMoonMarginMinutes: { upTo2025: newMoonMarginMinutes(2000), after2025: newMoonMarginMinutes(2100) },
            termMarginMinutes: marginOfEvent({ kind: 'zhongqi', ut: 2451545 }),
            uncertainRule: 'civil dates whose lunar date changes when one undecided near event (ORACLE_NEAR or UNDECIDED) is moved across UTC+7 midnight',
            reasonPrecedence: [REASONS.newMoon, REASONS.term],
            publishedInstants: 'backend/test/fixtures/publishedNewMoons.mjs (JPL Horizons DE441) substituted by classifiedEvents of buildCalendarProfiles.mjs',
            overrideLunarStartFormat: '[lunarYear, lunarMonth, isLeap(0|1), lunarDay] of `from`; the day advances by one per civil day',
            counts
        },
        overrides,
        uncertain: uncertainSpans,
        // Civil dates (all inside an uncertain span) whose lunar YEAR differs if the undecided event crosses midnight.
        lunarYearUncertain: [...yearDays].sort((x, y) => x - y).map((jd) => isoOf(jd))
    };
}

export const bodySha256 = (body) => sha256(JSON.stringify(body));

/** One span per line keeps diffs reviewable. */
export function serialize(body) {
    const line = (x) => `    ${JSON.stringify(x)}`;
    const { overrides, uncertain, lunarYearUncertain, ...head } = body;
    const sha = bodySha256(body);
    const headText = JSON.stringify({ ...head, dataSha256: sha }, null, 2);
    return `${headText.slice(0, -2)},\n  "overrides": [\n${overrides.map(line).join(',\n')}\n  ],\n  "uncertain": [\n${uncertain.map(line).join(',\n')}\n  ],\n  "lunarYearUncertain": [\n${lunarYearUncertain.map(line).join(',\n')}\n  ]\n}\n`;
}

export function build({ check = false } = {}) {
    const text = serialize(buildBody());
    JSON.parse(text);
    if (check) {
        const have = existsSync(OVERRIDES_FILE) ? readFileSync(OVERRIDES_FILE, 'utf8').replace(/\r\n/g, '\n') : null;
        return have === text ? [] : ['b3-vietnamese-utc7-v1.overrides.json differs from a fresh build'];
    }
    writeFileSync(OVERRIDES_FILE, text);
    return [];
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
    const check = process.argv.includes('--check');
    const problems = build({ check });
    if (problems.length) { console.error(problems.join('\n')); process.exitCode = 1; }
    else console.log(check ? 'B3 calendar override table is up to date' : 'B3 calendar override table written');
}
