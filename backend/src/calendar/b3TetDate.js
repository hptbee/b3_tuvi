// Private calendar fact, not a solar-term calculation or a temporal convention decision.
import { convertB3 } from './b3Calendar.js';

/** Return the nominal B3 UTC+7 Tết and evidence on both sides of its boundary. */
export function b3TetDate(year) {
    if (!Number.isSafeInteger(year)) return { ok: false, code: 'INVALID_YEAR' };
    if (year < 1960 || year > 2199) return { ok: false, code: 'YEAR_OUT_OF_SUPPORTED_RANGE' };
    const matches = [];
    // The supported Vietnamese Tết window is inclusive, January 21 through February 20.
    for (let offset = 0; offset <= 30; offset++) {
        const d = new Date(Date.UTC(year, 0, 21 + offset));
        const date = { year, month: d.getUTCMonth() + 1, day: d.getUTCDate() };
        const conversion = convertB3(date);
        if (!conversion.ok) return conversion;
        if (conversion.lunar.lunarYear === year && conversion.lunar.lunarMonth === 1 &&
            conversion.lunar.lunarDay === 1 && !conversion.lunar.isLeapMonth) matches.push({ date, conversion });
    }
    if (matches.length !== 1) return { ok: false, code: 'TET_NOT_UNIQUE_IN_WINDOW' };
    const { date, conversion } = matches[0];
    const d = new Date(Date.UTC(year, date.month - 1, date.day - 1));
    const previous = convertB3({ year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() });
    if (!previous.ok) return previous;
    return { ok: true, date, calendar: { tet: conversion.calendar, previousDay: previous.calendar } };
}
