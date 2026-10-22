// B3 default calendar convention (Calendar V4, owner decisions OD-CAL-01/02/04): the modern Vietnamese lunisolar calendar on UTC+7
// for 1960-01-01..2199-12-31. This is a B3 product convention, not a claim about the calendar used historically in every region.
//
// Rule: the unchanged legacy converter (lunar.js), plus a committed override table generated offline by
// backend/scripts/buildB3Calendar.mjs (docs/engineering/calendar/B3_CALENDAR_CONVENTION_V1.md):
//   - a date in `overrides` takes the UTC+7 lunar date: basis DECIDED (independent oracle plus published DE441 instants) or
//     NOMINAL_UNDER_UNCERTAINTY (an undecided day takes the best astronomical estimate, the nominal date of the full DE441 events);
//   - a date in `uncertain` is flagged BOUNDARY_UNCERTAIN with a reason code, whatever its value (legacy where the nominal date
//     equals it, the override otherwise);
//   - every other date is the legacy value, flagged COMPUTED.
// No astronomy at runtime; the table is read once, verified against its hash, deep-frozen, and never written. Every result is a new
// deep-frozen object. A date outside the range, a non-existent date, or a malformed legacy result never yields a lunar value.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { isUsableLunarDate } from '../engine/chartInput.js';
import { solarToLunar } from '../engine/lunar.js';
import { B3_CALENDAR_CONVENTION, B3_SUPPORTED_RANGE } from './b3Range.js';

export { B3_CALENDAR_CONVENTION, B3_SUPPORTED_RANGE };
export const B3_CERTAINTY = Object.freeze({ COMPUTED: 'COMPUTED', BOUNDARY_UNCERTAIN: 'BOUNDARY_UNCERTAIN' });
export const B3_UNCERTAIN_REASONS = Object.freeze(['NEW_MOON_NEAR_LOCAL_MIDNIGHT', 'PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT']);
export const B3_OVERRIDES_SCHEMA = 'b3-calendar-overrides/v1';

const CAN_NAMES = ['Canh', 'Tân', 'Nhâm', 'Quý', 'Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ'];
const CHI_NAMES = ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi'];

function deepFreeze(value) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.freeze(value);
        for (const k of Object.keys(value)) deepFreeze(value[k]);
    }
    return value;
}

const keyOfIso = (iso) => Number(iso.slice(0, 4)) * 10000 + Number(iso.slice(5, 7)) * 100 + Number(iso.slice(8, 10));
const RANGE_KEYS = Object.freeze({ from: keyOfIso(B3_SUPPORTED_RANGE.from), to: keyOfIso(B3_SUPPORTED_RANGE.to) });
const isoOf =(y, m, d) => `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const dayCount = (iso) => { const [y, m, d] = iso.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 86400000); };
const isLeap = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const daysInMonth = (y, m) => [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];

/** Throws when a parsed table is malformed. Exported for tests. */
export function validateOverridesFile(file) {
    const fail = (why) => { throw new Error(`b3 calendar override table: ${why}`); };
    if (!file || file.schema !== B3_OVERRIDES_SCHEMA) fail('bad schema');
    if (file.convention !== B3_CALENDAR_CONVENTION) fail('convention mismatch');
    if (file.range?.from !== B3_SUPPORTED_RANGE.from || file.range?.to !== B3_SUPPORTED_RANGE.to) fail('range mismatch');
    const { dataSha256, ...hashed } = file;
    if (createHash('sha256').update(JSON.stringify(hashed)).digest('hex') !== dataSha256) fail('dataSha256 mismatch');
    const spans = (list, name, check) => {
        if (!Array.isArray(list)) fail(`${name} is not a list`);
        let previous = null;
        for (const s of list) {
            if (typeof s?.from !== 'string' || typeof s.to !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.from) || !/^\d{4}-\d{2}-\d{2}$/.test(s.to)) fail(`${name} span dates`);
            if (s.from > s.to || s.from < B3_SUPPORTED_RANGE.from || s.to > B3_SUPPORTED_RANGE.to) fail(`${name} span ${s.from} out of order or range`);
            if (previous !== null && s.from <= previous) fail(`${name} spans overlap or are unsorted at ${s.from}`);
            check(s);
            previous = s.to;
        }
    };
    spans(file.overrides, 'overrides', (s) => {
        const t = s.lunarStart;
        if (!Array.isArray(t) || t.length !== 4 || !t.every(Number.isInteger) || t[1] < 1 || t[1] > 12 || (t[2] !== 0 && t[2] !== 1) || t[3] < 1 || t[3] + dayCount(s.to) - dayCount(s.from) > 30 || t[0] < 1) fail(`override ${s.from} lunarStart`);
    });
    spans(file.uncertain, 'uncertain', (s) => { if (!B3_UNCERTAIN_REASONS.includes(s.reason)) fail(`uncertain ${s.from} reason`); });
    // Lunar-year-uncertain dates: sorted, unique, each inside an uncertain span.
    if (!Array.isArray(file.lunarYearUncertain)) fail('lunarYearUncertain is not a list');
    file.lunarYearUncertain.forEach((d, i) => {
        if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d) || (i > 0 && d <= file.lunarYearUncertain[i - 1])) fail(`lunarYearUncertain ${d} malformed or unsorted`);
        if (!file.uncertain.some((s) => s.from <= d && d <= s.to)) fail(`lunarYearUncertain ${d} is outside every uncertain span`);
    });
    // A DECIDED override never touches an uncertain day; a NOMINAL_UNDER_UNCERTAINTY override lies wholly inside one uncertain span.
    const u = file.uncertain;
    for (const o of file.overrides) {
        if (o.basis === 'DECIDED') { if (u.some((s) => s.from <= o.to && o.from <= s.to)) fail(`decided override ${o.from} overlaps an uncertain span`); }
        else if (o.basis === 'NOMINAL_UNDER_UNCERTAINTY') { if (!u.some((s) => s.from <= o.from && o.to <= s.to)) fail(`nominal override ${o.from} is not inside one uncertain span`); }
        else fail(`override ${o.from} basis`);
    }
    return file;
}

const TABLE = (() => {
    const file = validateOverridesFile(JSON.parse(readFileSync(new URL('./profiles/b3-vietnamese-utc7-v1.overrides.json', import.meta.url), 'utf8')));
    return deepFreeze({ overrides: file.overrides, uncertain: file.uncertain, yearUncertain: file.lunarYearUncertain, sha256: file.dataSha256 });
})();
const YEAR_UNCERTAIN = new Set(TABLE.yearUncertain);

/** True when the lunar YEAR of this civil date (not only its day or month) is boundary-uncertain under the B3 convention. */
export function isB3LunarYearUncertain(date) {
    const c = convertB3(date);
    return c.ok && YEAR_UNCERTAIN.has(isoOf(date.year, date.month, date.day));
}
/** Frozen sorted ISO dates whose lunar year is boundary-uncertain. For reports and tests. */
export const b3LunarYearUncertainDates = () => TABLE.yearUncertain;

/** sha256 of the committed override table (the table's own dataSha256). For reports and tests. */
export const B3_OVERRIDES_SHA256 = TABLE.sha256;
/** Frozen copies of the override and uncertain spans. For reports and tests (the public API never exposes them). */
export const b3OverrideSpans = () => TABLE.overrides;
export const b3UncertainSpans = () => TABLE.uncertain;

const spanAt = (spans, iso) => {
    let lo = 0, hi = spans.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (spans[mid].from <= iso) lo = mid + 1; else hi = mid; }
    const s = spans[lo - 1];
    return s && iso <= s.to ? s : null;
};

function lunarShape(lunarYear, lunarMonth, lunarDay, isLeapMonth) {
    return {
        lunarDay, lunarMonth, lunarYear, isLeapMonth,
        canName: CAN_NAMES[lunarYear % 10], chiName: CHI_NAMES[lunarYear % 12],
        canIndex: (((lunarYear - 4) % 10) + 10) % 10, chiIndex: ((((lunarYear - 4) % 12) + 12) % 12) + 1
    };
}

/**
 * Convert a civil (Gregorian) birth date under the B3 default calendar convention.
 * @param {{day: number, month: number, year: number}} date integers
 * @returns {{ok: true, lunar: object, calendar: {convention: string, certainty: string, reason: string|null}}
 *   | {ok: false, code: 'DATE_OUT_OF_SUPPORTED_RANGE' | 'INVALID_DATE' | 'CONVERTER_OUTPUT_MALFORMED'}}
 */
export function convertB3(date) {
    if (date === null || typeof date !== 'object' || Array.isArray(date)) return Object.freeze({ ok: false, code: 'INVALID_DATE' });
    const { day, month, year } = date;
    // Rule (shared with validateChartInput): every field a safe integer, the month 1..12 and the day inside the month under the
    // proleptic Gregorian leap rule is a real date; a real date outside the range is DATE_OUT_OF_SUPPORTED_RANGE (year 0, -5, 20000
    // included); anything else (non-integers, non-safe integers such as 1e308, impossible days) is INVALID_DATE.
    if (![day, month, year].every(Number.isSafeInteger) || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) {
        return Object.freeze({ ok: false, code: 'INVALID_DATE' });
    }
    const key = year * 10000 + month * 100 + day;
    if (key < RANGE_KEYS.from || key > RANGE_KEYS.to) return Object.freeze({ ok: false, code: 'DATE_OUT_OF_SUPPORTED_RANGE' });
    const iso = isoOf(year, month, day);
    const legacy = solarToLunar(day, month, year);
    if (!isUsableLunarDate(legacy)) return Object.freeze({ ok: false, code: 'CONVERTER_OUTPUT_MALFORMED' });

    // The value: an override (decided, or the best astronomical estimate on an undecided day) else legacy.
    // The certainty: BOUNDARY_UNCERTAIN on an uncertain span whatever the value, else COMPUTED.
    const override = spanAt(TABLE.overrides, iso);
    const lunar = override
        ? lunarShape(override.lunarStart[0], override.lunarStart[1], override.lunarStart[3] + dayCount(iso) - dayCount(override.from), override.lunarStart[2] === 1)
        : { ...legacy };
    const uncertain = spanAt(TABLE.uncertain, iso);
    const calendar = uncertain
        ? { convention: B3_CALENDAR_CONVENTION, certainty: B3_CERTAINTY.BOUNDARY_UNCERTAIN, reason: uncertain.reason }
        : { convention: B3_CALENDAR_CONVENTION, certainty: B3_CERTAINTY.COMPUTED, reason: null };
    return deepFreeze({ ok: true, lunar, calendar });
}

/** The public `calendar` block of a successful conversion: only convention, certainty and reason. */
export const publicCalendarBlock = (conversion) => ({
    convention: conversion.calendar.convention, certainty: conversion.calendar.certainty, reason: conversion.calendar.reason
});
