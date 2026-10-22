// Calendar profiles: an internal, opt-in registry of versioned lunisolar conversions (Calendar V3).
// Contract: docs/engineering/calendar/CALENDAR_PROFILES_V3.md.
//
// - No astronomy at runtime. A table profile is a lookup in a committed month-start table
//   (backend/src/calendar/profiles/*.json, generated offline by backend/scripts/buildCalendarProfiles.mjs).
// - The 'legacy-hnd-tables-v1' profile delegates to the unchanged default converter.
// - Not imported by the engine, pipeline, routes, app, server, timeContext or temporalStructure (isolation test).
// - Dates outside a profile's range, or near a month boundary the oracle does not assert, never yield a value.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { isUsableLunarDate } from '../engine/chartInput.js';
import { solarToLunar } from '../engine/lunar.js';
import { classifyViewDate } from '../time/calendarEvidence.js';

export const PROFILE_STATUS = Object.freeze({
    SUPPORTED: 'SUPPORTED',
    SUPPORTED_WITH_CONVENTION: 'SUPPORTED_WITH_CONVENTION',
    UNRESOLVED: 'UNRESOLVED',
    BLOCKED: 'BLOCKED',
    INVALID_INPUT: 'INVALID_INPUT'
});
// PUBLISHED_SECONDARY (a paper, article or news report) is the sixth kind, added with the segmented profiles because
// VN_HISTORICAL_CALENDAR_V3.md grades most Vietnamese evidence at that level.
export const PROVENANCE_KINDS = Object.freeze(['PUBLISHED_REFERENCE', 'PUBLISHED_SECONDARY', 'PUBLISHED_ASTRONOMY', 'COMPUTED_ASTRONOMY', 'ENGINE_CONVENTION', 'AI_RECALL']);
export const LEGACY_PROFILE_ID = 'legacy-hnd-tables-v1';
export const TABLE_SCHEMA = 'calendar-profile-table/v1';

const CAN_NAMES = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'];
const CHI_NAMES = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi'];
const NEAR_NONE = 0, NEAR_START = 1, NEAR_NUMBERING = 2;

function deepFreeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.freeze(value);
        for (const key of Object.keys(value)) deepFreeze(value[key]);
    }
    return value;
}

// ---- civil date -> integer Julian Day Number (Gregorian; every profile range starts after 1582) ------------------
const isLeapGregorian = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInMonth = (y, m) => [31, isLeapGregorian(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
export function civilToJdn(year, month, day) {
    const a = Math.floor((14 - month) / 12), y = year + 4800 - a, m = month + 12 * a - 3;
    return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}
const isoOf = (y, m, d) => `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const jdOfIso = (iso) => { const [y, m, d] = iso.split('-').map(Number); return civilToJdn(y, m, d); };
function isoNextDay(iso) {
    let [y, m, d] = iso.split('-').map(Number);
    if (++d > daysInMonth(y, m)) { d = 1; if (++m > 12) { m = 1; y++; } }
    return isoOf(y, m, d);
}

function validateDate(input) {
    if (input === null || typeof input !== 'object' || Array.isArray(input)) return 'INPUT_NOT_AN_OBJECT';
    const { day, month, year } = input;
    for (const [name, v] of [['day', day], ['month', month], ['year', year]]) {
        if (typeof v !== 'number' || !Number.isInteger(v)) return `${name.toUpperCase()}_NOT_AN_INTEGER`;
    }
    if (year < 1583 || year > 9999) return 'YEAR_OUT_OF_GREGORIAN_RANGE';
    if (month < 1 || month > 12) return 'MONTH_OUT_OF_RANGE';
    if (day < 1 || day > daysInMonth(year, month)) return 'DAY_OUT_OF_RANGE';
    return null;
}

function lunarShape(lunarYear, lunarMonth, lunarDay, isLeapMonth) {
    return {
        lunarYear, lunarMonth, lunarDay, isLeapMonth,
        canName: CAN_NAMES[lunarYear % 10], chiName: CHI_NAMES[lunarYear % 12],
        canIndex: (((lunarYear - 4) % 10) + 10) % 10, chiIndex: ((((lunarYear - 4) % 12) + 12) % 12) + 1
    };
}
const publicLunar = (l) => ({ lunarYear: l.lunarYear, lunarMonth: l.lunarMonth, lunarDay: l.lunarDay, isLeapMonth: l.isLeapMonth, canName: l.canName, chiName: l.chiName });

// ---- registry ---------------------------------------------------------------------------------------------------
const LEGACY_RECORD = deepFreeze({
    profileId: LEGACY_PROFILE_ID, version: 1,
    label: 'Default converter (Ho Ngoc Duc packed tables TK13-TK22), unchanged',
    kind: 'DELEGATE',
    range: { from: '1800-01-01', to: '2199-12-31' },
    timeConvention: { code: 'ENGINE_CONVENTION', description: 'Whatever the default converter does (H-MER: Beijing local time before 1929, UTC+8 1929-1967, UTC+7 from 1968; hypothesis, AI_RECALL change years).' },
    provenance: [{ kind: 'ENGINE_CONVENTION', ref: 'backend/src/engine/lunar.js solarToLunar' }],
    evidenceStatus: [
        { from: '1800-01-01', to: '1899-12-31', status: 'UNRESOLVED', note: 'Outside the independent oracle core range (calendarEvidence VIEW_DATE_OUTSIDE_CORE_ORACLE_RANGE).' },
        { from: '1900-01-01', to: '2199-12-31', status: 'SUPPORTED_WITH_CONVENTION', note: 'Per calendarEvidence.classifyViewDate; window dates are UNRESOLVED.' }
    ],
    unsupportedHandling: { outsideRange: 'BLOCKED', nearBoundary: 'status mirrors calendarEvidence; UNRESOLVED and BLOCKED dates carry lunar null (the engine value is not reported)', invalidInput: 'INVALID_INPUT' },
    dataSha256: null
});

function validateTableFile(file, name) {
    const fail = (why) => { throw new Error(`calendar profile ${name}: ${why}`); };
    if (!file || file.schema !== TABLE_SCHEMA) fail('bad schema');
    if (typeof file.profileId !== 'string' || `${file.profileId}.json` !== name) fail('profileId does not match the file name');
    if (file.profileId === LEGACY_PROFILE_ID) fail('reserved profile id');
    if (!Number.isInteger(file.version) || !file.label || !file.range?.from || !file.range?.to) fail('missing record fields');
    if (!Array.isArray(file.provenance) || !file.provenance.length || !file.provenance.every((p) => PROVENANCE_KINDS.includes(p.kind) && typeof p.ref === 'string')) fail('bad provenance');
    if (!Array.isArray(file.evidenceStatus) || !file.evidenceStatus.length) fail('missing evidenceStatus');
    if (!Array.isArray(file.rows) || file.rows.length < 2 || file.rowCount !== file.rows.length) fail('bad rows');
    if (createHash('sha256').update(JSON.stringify(file.rows)).digest('hex') !== file.dataSha256) fail('dataSha256 mismatch');
    let previous = -Infinity;
    for (const row of file.rows) {
        if (!Array.isArray(row) || row.length !== 5 || !row.every(Number.isInteger) || row[0] <= previous) fail('rows not sorted integer tuples');
        previous = row[0];
    }
    if (!file.segments) {
        if (file.rows[0][0] > jdOfIso(file.range.from) || file.rows.at(-1)[0] <= jdOfIso(file.range.to)) fail('rows do not cover the range');
        return;
    }
    // Segmented profile: contiguous segments covering the range, each with one source; rows must cover the TABLE segments.
    if (!Array.isArray(file.segments) || !file.segments.length) fail('bad segments');
    let expectFrom = file.range.from, tableFrom = null, tableTo = null;
    for (const s of file.segments) {
        if (s.from !== expectFrom || s.to < s.from) fail(`segment ${s.segmentId} is not contiguous`);
        expectFrom = isoNextDay(s.to);
        if (!['TABLE', 'CONVERTER', 'NONE'].includes(s.source)) fail(`segment ${s.segmentId} source`);
        if (!Object.hasOwn(PROFILE_STATUS, s.status) || s.status === 'INVALID_INPUT') fail(`segment ${s.segmentId} status`);
        if (!s.evidence?.level || !s.evidence?.doc || !Array.isArray(s.provenance) || !s.provenance.every((p) => PROVENANCE_KINDS.includes(p.kind) && typeof p.ref === 'string')) fail(`segment ${s.segmentId} evidence`);
        if (!Array.isArray(s.windows) || !s.windows.every((w) => w.from >= s.from && w.to <= s.to && w.from <= w.to && w.status === 'UNRESOLVED' && typeof w.reason === 'string')) fail(`segment ${s.segmentId} windows`);
        if (s.source === 'TABLE') { tableFrom ??= s.from; tableTo = s.to; }
    }
    if (isoNextDay(file.range.to) !== expectFrom) fail('segments do not end at the range end');
    const out = file.unsupportedHandling?.outsideRange;
    if (!(typeof out === 'string' || (out && typeof out === 'object'))) fail('outsideRange handling');
    if (tableFrom && (file.rows[0][0] > jdOfIso(tableFrom) || file.rows.at(-1)[0] <= jdOfIso(tableTo))) fail('rows do not cover the TABLE segments');
}

function loadRegistry() {
    const records = new Map([[LEGACY_PROFILE_ID, LEGACY_RECORD]]);
    const tables = new Map();
    const dir = new URL('./profiles/', import.meta.url);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
        const file = JSON.parse(readFileSync(new URL(name, dir), 'utf8'));
        validateTableFile(file, name);
        const { rows, ...record } = file;
        records.set(file.profileId, deepFreeze({ ...record, kind: 'TABLE' }));
        tables.set(file.profileId, deepFreeze(rows));
    }
    return { records, tables };
}
const REGISTRY = loadRegistry();

/** Ids of every registered profile (legacy first, then table profiles by id). */
export const listProfileIds = () => [...REGISTRY.records.keys()];
/** Frozen profile record (no rows), or null. */
export const getProfile = (profileId) => REGISTRY.records.get(profileId) ?? null;
/** Frozen month-start rows [jdOfDay1, lunarYear, month, isLeap, near] of a table profile, or null. For reports and tests. */
export const getProfileRows = (profileId) => REGISTRY.tables.get(profileId) ?? null;

const lastRowAtOrBefore = (rows, jd) => {
    let lo = 0, hi = rows.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (rows[mid][0] <= jd) lo = mid + 1; else hi = mid; }
    return lo - 1;
};

/**
 * Table lookup without the near-boundary guard. Returns { lunar, near, rowIndex, daysFromMonthStart } or null when the
 * date is outside the table's rows. Diagnostic use only (impact report); never a conversion result.
 */
export function lookupRaw(profileId, jd) {
    const rows = REGISTRY.tables.get(profileId);
    if (!rows) return null;
    const i = lastRowAtOrBefore(rows, jd);
    if (i < 0 || i + 1 >= rows.length) return null;
    const [start, year, month, leap, near] = rows[i];
    const nearNext = rows[i + 1][4];
    // near 1 (START): the new moon is within the oracle margin of local midnight, so this month's day 1 is not asserted.
    let nearKind = NEAR_NONE;
    if (near === NEAR_NUMBERING) nearKind = NEAR_NUMBERING;
    else if (near === NEAR_START) nearKind = NEAR_START; // day 1 is uncertain, so every lunar day number of this month is too
    else if (nearNext === NEAR_START && jd === rows[i + 1][0] - 1) nearKind = NEAR_START;
    return { lunar: lunarShape(year, month, jd - start + 1, leap === 1), near: nearKind, rowIndex: i };
}

const result = (status, reason, profileId, lunar) => deepFreeze({ status, reason, profileId, lunar });

/** Where a date falls outside `record.range`: the handling is a status string, or { before, after }. */
function outsideStatus(record, iso) {
    const h = record.unsupportedHandling?.outsideRange;
    const side = iso < record.range.from ? 'before' : 'after';
    const status = typeof h === 'string' ? h : h?.[side];
    return status === 'UNRESOLVED' ? PROFILE_STATUS.UNRESOLVED : PROFILE_STATUS.BLOCKED;
}

/**
 * Internal resolution shared by the public conversion and the impact report.
 * Returns { status, reason, lunarFull | null, segmentId | null }. `lunarFull` is converter-shaped (canIndex / chiIndex)
 * and is non-null only when the status carries a value (SUPPORTED, SUPPORTED_WITH_CONVENTION).
 * Reasons: DATE_OUTSIDE_PROFILE_RANGE, the segment's window reasons, MONTH_START_NEAR_LOCAL_MIDNIGHT,
 * MONTH_NUMBERING_DEPENDS_ON_NEAR_EVENT, or the segment's own reason (e.g. PLAUSIBLE_UNLOCATED).
 */
export function resolveDate(profileId, date) {
    const record = typeof profileId === 'string' ? REGISTRY.records.get(profileId) : undefined;
    if (!record) return { status: PROFILE_STATUS.INVALID_INPUT, reason: 'UNKNOWN_PROFILE', lunarFull: null, segmentId: null, valid: false };
    const bad = validateDate(date);
    if (bad) return { status: PROFILE_STATUS.INVALID_INPUT, reason: bad, lunarFull: null, segmentId: null, valid: false };
    const iso = isoOf(date.year, date.month, date.day);
    const withheld = (status, reason, segmentId = null) => ({ status, reason, lunarFull: null, segmentId, valid: true });
    if (iso < record.range.from || iso > record.range.to) return withheld(outsideStatus(record, iso), 'DATE_OUTSIDE_PROFILE_RANGE');

    if (record.kind === 'DELEGATE') {
        const evidence = classifyViewDate(date);
        const status = PROFILE_STATUS[evidence.evidence];
        if (status === PROFILE_STATUS.UNRESOLVED || status === PROFILE_STATUS.BLOCKED) return withheld(status, evidence.reason);
        const l = solarToLunar(date.day, date.month, date.year);
        if (!isUsableLunarDate(l)) return withheld(PROFILE_STATUS.BLOCKED, 'CONVERTER_OUTPUT_MALFORMED');
        return { status, reason: evidence.reason ?? 'ENGINE_CONVENTION', lunarFull: l, segmentId: null, valid: true };
    }

    const jd = civilToJdn(date.year, date.month, date.day);
    let segment = null;
    if (record.segments) {
        segment = record.segments.find((s) => iso >= s.from && iso <= s.to);
        if (!segment) return withheld(PROFILE_STATUS.BLOCKED, 'NO_SEGMENT');
        const window = segment.windows.find((w) => iso >= w.from && iso <= w.to);
        if (window) return withheld(PROFILE_STATUS.UNRESOLVED, window.reason, segment.segmentId);
        if (segment.source === 'NONE') return withheld(PROFILE_STATUS[segment.status], segment.reason ?? 'SEGMENT_HAS_NO_DATA', segment.segmentId);
        if (segment.source === 'CONVERTER') {
            const l = solarToLunar(date.day, date.month, date.year);
            if (!isUsableLunarDate(l)) return withheld(PROFILE_STATUS.BLOCKED, 'CONVERTER_OUTPUT_MALFORMED', segment.segmentId);
            return { status: PROFILE_STATUS[segment.status], reason: segment.reason ?? null, lunarFull: l, segmentId: segment.segmentId, valid: true };
        }
    }
    const hit = lookupRaw(profileId, jd);
    const sid = segment?.segmentId ?? null;
    if (!hit) return withheld(PROFILE_STATUS.BLOCKED, 'DATE_OUTSIDE_PROFILE_TABLE', sid);
    if (hit.near === NEAR_START) return withheld(PROFILE_STATUS.UNRESOLVED, 'MONTH_START_NEAR_LOCAL_MIDNIGHT', sid);
    if (hit.near === NEAR_NUMBERING) return withheld(PROFILE_STATUS.UNRESOLVED, 'MONTH_NUMBERING_DEPENDS_ON_NEAR_EVENT', sid);
    return { status: segment ? PROFILE_STATUS[segment.status] : PROFILE_STATUS.SUPPORTED_WITH_CONVENTION, reason: segment?.reason ?? null, lunarFull: hit.lunar, segmentId: sid, valid: true };
}

/**
 * The table's own value for a date regardless of the near guard, windows and segment source, or null when the profile
 * has no table row for it. Diagnostic only (impact report: "would the withheld date have differed?").
 */
export function tableAlternative(profileId, date) {
    return lookupRaw(profileId, civilToJdn(date.year, date.month, date.day))?.lunar ?? null;
}

/**
 * Convert a civil (Gregorian) date under a named profile.
 * Never throws for bad input and never returns a value outside the profile's range, inside an UNRESOLVED window, or on an
 * unasserted boundary.
 * @param {string} profileId
 * @param {{day: number, month: number, year: number}} date
 */
export function convertWithProfile(profileId, date) {
    const r = resolveDate(profileId, date);
    return result(r.status, r.reason, typeof profileId === 'string' ? profileId : null, r.lunarFull ? publicLunar(r.lunarFull) : null);
}

/** Converter-shaped lunar object (with canIndex / chiIndex) for the chart engine; null unless the date is asserted. */
export function lunarInfoWithProfile(profileId, date) {
    return resolveDate(profileId, date).lunarFull;
}
