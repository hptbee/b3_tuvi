// Private calculation only: explicit conventions do not alter a chart or authorize a temporal binding.
import { convertB3 } from '../calendar/b3Calendar.js';

/** Civil date and integer hour, with both convention choices explicitly supplied.
 * leapMonth: DAY15_SPLIT or OPPOSITE_DAY15_SPLIT; dayRollover: MIDNIGHT or TY_23.
 * Returns a zero-based Tý..Hợi branch and the B3 calendar evidence used.
 */
export function alternativeNatalMenh(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input)) return { ok: false, code: 'INVALID_INPUT' };
    const { date, hour, leapMonth, dayRollover } = input;
    if (!Number.isInteger(hour) || hour < 0 || hour > 23 ||
        !['DAY15_SPLIT', 'OPPOSITE_DAY15_SPLIT'].includes(leapMonth) ||
        !['MIDNIGHT', 'TY_23'].includes(dayRollover)) return { ok: false, code: 'INVALID_INPUT' };
    const original = convertB3(date);
    if (!original.ok) return original;
    let effective = original;
    if (dayRollover === 'TY_23' && hour === 23) {
        const next = new Date(Date.UTC(date.year, date.month - 1, date.day + 1));
        effective = convertB3({ year: next.getUTCFullYear(), month: next.getUTCMonth() + 1, day: next.getUTCDate() });
        if (!effective.ok) return effective;
    }
    const lunar = effective.lunar;
    let month = lunar.lunarMonth;
    if (lunar.isLeapMonth) {
        const nextMonth = leapMonth === 'DAY15_SPLIT' ? lunar.lunarDay >= 15 : lunar.lunarDay < 15;
        if (nextMonth) month = month % 12 + 1;
    }
    const hourIndex = hour === 23 ? 0 : Math.floor((hour + 1) / 2);
    return { ok: true, branch: (month + 1 - hourIndex + 12) % 12,
        calendar: { original: original.calendar, effective: effective.calendar } };
}
