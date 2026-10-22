#!/usr/bin/env node
// Offline generator of the calendar-profile month-start tables (backend/src/calendar/profiles/*.json).
// Scripts may import the test oracle; the runtime module backend/src/calendar/calendarProfiles.js may not.
//
// Usage
//   node scripts/buildCalendarProfiles.mjs           write every table
//   node scripts/buildCalendarProfiles.mjs --check   exit 1 if a committed table differs from a fresh build
//
// Adding a profile is a data addition: append a definition to PROFILE_DEFINITIONS and rebuild.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
    BEIJING_LMT_HOURS, HISTORICAL_MERIDIAN_SEGMENTS, NEW_MOON_MARGIN_MIN, ORACLE_ID, TERM_MARGIN_MIN,
    buildCalendar, dayNumber, historicalMeridianHours
} from '../test/fixtures/independentLunisolar.mjs';

export const PROFILES_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'calendar', 'profiles');
export const TABLE_SCHEMA = 'calendar-profile-table/v1';
const FIRST_LUNAR_YEAR = 1898, LAST_LUNAR_YEAR = 2102;

const ORACLE_REF = 'backend/test/fixtures/independentLunisolar.mjs (Meeus ch. 49 new moons, ch. 25 solar longitude, Espenak & Meeus 2006 Delta T)';
const AI_RECALL_NOTE = 'Change years 1929 (China UTC+8) and 1968 (North Vietnam UTC+7) are AI_RECALL: consistent with the converter data, not located in a repository source.';

export const PROFILE_DEFINITIONS = Object.freeze([
    {
        profileId: 'astro-utc7-v1', version: 1,
        label: 'Astronomical rule at pure UTC+7 (comparison profile)',
        range: { from: '1900-01-01', to: '2100-12-31' },
        timeConvention: { code: 'UTC_PLUS_7', description: 'Month starts on the civil day (UTC+7) that contains the true new moon, for the whole range.' },
        offset: () => 7,
        generationOffset: { kind: 'fixed', hours: 7 },
        provenance: [{ kind: 'COMPUTED_ASTRONOMY', ref: ORACLE_REF }],
        evidenceStatus: [{ from: '1900-01-01', to: '2100-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'Computed astronomy at one fixed offset; no published calendar table is compared. After 2025 Delta T is extrapolated.' }]
    },
    {
        profileId: 'astro-utc8-v1', version: 1,
        label: 'Astronomical rule at pure UTC+8 (Chinese convention after 1929, comparison profile)',
        range: { from: '1900-01-01', to: '2100-12-31' },
        timeConvention: { code: 'UTC_PLUS_8', description: 'Month starts on the civil day (UTC+8) that contains the true new moon, for the whole range.' },
        offset: () => 8,
        generationOffset: { kind: 'fixed', hours: 8 },
        provenance: [{ kind: 'COMPUTED_ASTRONOMY', ref: ORACLE_REF }],
        evidenceStatus: [{ from: '1900-01-01', to: '2100-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'Computed astronomy at one fixed offset; no published calendar table is compared. After 2025 Delta T is extrapolated.' }]
    },
    {
        profileId: 'astro-hmer-v1', version: 1,
        label: 'Astronomical rule under hypothesis H-MER (Beijing LMT to 1928, UTC+8 1929-1967, UTC+7 from 1968)',
        range: { from: '1900-01-01', to: '2100-12-31' },
        timeConvention: { code: 'H_MER', description: `Hypothesis H-MER of the oracle: ${HISTORICAL_MERIDIAN_SEGMENTS.map(s => `${s.from}..${s.to} ${s.label}`).join('; ')}. ${AI_RECALL_NOTE}` },
        offset: historicalMeridianHours,
        generationOffset: { kind: 'model', model: 'historicalMeridianHours', segments: HISTORICAL_MERIDIAN_SEGMENTS.map(s => ({ from: s.from, to: s.to, hours: s.hours, label: s.label })) },
        provenance: [
            { kind: 'COMPUTED_ASTRONOMY', ref: ORACLE_REF },
            { kind: 'AI_RECALL', ref: AI_RECALL_NOTE }
        ],
        evidenceStatus: [
            { from: '1900-01-01', to: '1928-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: `Beijing local mean time (${BEIJING_LMT_HOURS.toFixed(4)} h east); hypothesis, AI_RECALL change year.` },
            { from: '1929-01-01', to: '1967-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'UTC+8; hypothesis, AI_RECALL change years.' },
            { from: '1968-01-01', to: '2100-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'UTC+7 (North Vietnam convention); the South kept UTC+8 until 1975 and is not modelled.' }
        ]
    }
]);

const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const jdOfIso = (iso) => { const [y, m, d] = iso.split('-').map(Number); return dayNumber(y, m, d); };

/**
 * Rows [jdOfDay1, lunarYear, month, isLeap(0|1), near] from the oracle.
 * near: 0 asserted; 1 START (the new moon is within the oracle's margin of local midnight, so the day-1 date is not
 * asserted, nor is the day before it); 2 NUMBERING (month number / year of this month depends on a near event).
 */
export function buildRows(definition) {
    const cal = buildCalendar(FIRST_LUNAR_YEAR, LAST_LUNAR_YEAR, { offset: definition.offset });
    const rows = new Map();
    for (const year of cal.years) {
        const leapCandidates = [year.leapMonth, ...year.alternatives.leapMonth].filter((m) => m !== null);
        const leapFrom = year.nearBoundary.leap && leapCandidates.length ? Math.min(...leapCandidates) : null;
        year.months.forEach((m, i) => {
            let near = m.nearStart ? 1 : 0;
            if (leapFrom !== null && m.month >= leapFrom) near = 2;
            if (year.nearBoundary.tet && (m.month === 1 || (year.months[i + 1]?.month === 1 && !year.months[i + 1].leap))) near = 2;
            rows.set(m.start, [m.start, year.lunarYear, m.month, m.leap ? 1 : 0, near]);
        });
    }
    const sorted = [...rows.values()].sort((a, b) => a[0] - b[0]);
    const lo = jdOfIso(definition.range.from), hi = jdOfIso(definition.range.to);
    const first = sorted.findLastIndex((r) => r[0] <= lo);
    const last = sorted.findIndex((r) => r[0] > hi);
    if (first < 0 || last < 0) throw new Error(`${definition.profileId}: oracle rows do not cover ${definition.range.from}..${definition.range.to}`);
    const picked = sorted.slice(first, last + 1); // the final row is the end sentinel of the last real month
    for (let i = 1; i < picked.length; i++) {
        const gap = picked[i][0] - picked[i - 1][0];
        if (gap < 29 || gap > 30) throw new Error(`${definition.profileId}: month length ${gap} at jd ${picked[i - 1][0]}`);
    }
    return { rows: picked, nearEvents: cal.nearEventCount };
}

export function buildProfileFile(definition) {
    const { rows, nearEvents } = buildRows(definition);
    const rowsSha256 = sha256(JSON.stringify(rows));
    return {
        schema: TABLE_SCHEMA,
        profileId: definition.profileId, version: definition.version, label: definition.label,
        range: definition.range, timeConvention: definition.timeConvention, provenance: definition.provenance,
        evidenceStatus: definition.evidenceStatus,
        unsupportedHandling: { outsideRange: 'BLOCKED', nearBoundary: 'UNRESOLVED', invalidInput: 'INVALID_INPUT' },
        generation: {
            oracleId: ORACLE_ID, offset: definition.generationOffset, firstLunarYear: FIRST_LUNAR_YEAR, lastLunarYear: LAST_LUNAR_YEAR,
            newMoonMarginMin: NEW_MOON_MARGIN_MIN, termMarginMin: TERM_MARGIN_MIN, nearEventCount: nearEvents,
            rowFormat: ['jdOfDay1', 'lunarYear', 'month', 'isLeap', 'near(0 asserted|1 start not asserted|2 numbering not asserted)'],
            jdConvention: 'integer Julian Day Number (noon based) of the civil day, Gregorian calendar'
        },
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
    for (const def of PROFILE_DEFINITIONS) {
        const text = serialize(buildProfileFile(def));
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
