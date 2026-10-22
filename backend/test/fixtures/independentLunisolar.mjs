// Independent astronomical lunisolar oracle (Vietnamese rules at a fixed UTC offset).
// Written from the astronomy only; it does not import, read or port backend/src/engine/lunar.js.
//
// Astronomy (J. Meeus, Astronomical Algorithms, 2nd ed.):
// - ch. 7: calendar date <-> Julian Day (Gregorian calendar only; the oracle is not used before 1600).
// - ch. 49: true new moon = mean phase (49.1) + the periodic terms for the new moon + the fourteen
//   planetary arguments A1..A14. Meeus reports this reproduces ELP-2000/82 new moons to well under a minute.
// - ch. 25 (low accuracy): apparent solar longitude, accuracy about 0.01 degree (about 15 minutes of time).
// - Delta T = TT - UT: Espenak & Meeus (NASA, 2006) polynomial fits, 1800-2200. Meeus's
//   ch. 49/25 formulas give dynamical time (TT); civil dates use UT = TT - Delta T.
//
// Calendar rule (Vietnamese lunisolar calendar, stated as the oracle's specification):
// 1. A month starts on the local civil day (UTC + offset) that contains the true new moon. The offset is
//    UTC+7 by default, or a meridian model (HISTORICAL_MERIDIAN_SEGMENTS, hypothesis H-MER, measured by the test).
// 2. Month 11 is the month that contains the December solstice (solar longitude 270 degrees).
// 3. If 13 months start between two consecutive month-11 starts (a leap "sui"), the first month after
//    month 11 that contains no principal term (zhongqi: solar longitude a multiple of 30 degrees) is the
//    leap month; it takes the number of the month before it.
// 4. Months 11 and 12 belong to the lunar year that ends at the next month 1; month 1 day 1 is Tet.
// 5. Year branch: (lunarYear - 4) mod 12 over Ti, Suu, ... (sexagenary arithmetic, not a table).
//
// Precision and NEAR_BOUNDARY margins. Version 2 used a flat 10 min (new moons) and 30 min (principal terms),
// justified a priori in docs/engineering/TEMPORAL_SOURCE_VALIDATION_V2.md section 6. Version 3 measures the error
// against an independent published ephemeris (JPL DE441 via Horizons; fixtures/publishedNewMoons.mjs, test
// publishedNewMoons.test.mjs) and derives the margins in docs/engineering/calendar/ORACLE_V3.md section 3:
// - New moons, ch. 49 vs DE441 in dynamical time: max 0.20 min over 367 new moons 1801-2199. Bound used: 0.5 min.
// - Delta T, Espenak & Meeus 2006 vs the Horizons (observed) values 1801-2025: max 4.9 s. Bound used: 8 s
//   (adds 3 sigma of the observed Delta T, at most 3 s after 1800).
// - Delta T after 2025 is a prediction: Huber (2000) standard error (NASA GSFC, calibration year 2005), 3 sigma.
// - newMoonMarginMinutes(year) = max(1, 0.5 + 8 s) = 1 min up to 2025; after 2025 max(10, 0.5 + (8 s + 3 sigma)),
//   which stays at 10 min up to 2199 (3 sigma is 7.1 min in 2199). The flat 10 min is kept where Delta T is predicted.
// - Principal terms, ch. 25 vs DE441: max 10.3 min over 141 terms (bias: the oracle is early by up to 10 min).
//   2 x 10.3 + 3 sigma Delta T (7.1 min in 2199) = 27.7 min, under the 30 min kept (TERM_MARGIN_MIN).
// An event closer than its margin to a local midnight is "near"; a year whose Tet or leap month changes
// when any single near event is moved to the other side of midnight is NEAR_BOUNDARY and is never asserted.

export const ORACLE_ID = 'independent-lunisolar-meeus/2';
/** Version 2 flat new-moon margin; also the floor where Delta T is predicted (after LAST_OBSERVED_DELTA_T_YEAR). */
export const NEW_MOON_MARGIN_MIN = 10;
export const TERM_MARGIN_MIN = 30;
export const LAST_OBSERVED_DELTA_T_YEAR = 2025;
/** Bound on |Meeus ch. 49 - DE441| (dynamical time), minutes. Measured maximum 0.20 (publishedNewMoons.test.mjs). */
export const NEW_MOON_EPHEMERIS_BOUND_MIN = 0.5;
/** Bound on the oracle's Delta T error where Delta T is observed (1800-2025), seconds. Measured maximum 4.9 s. */
export const OBSERVED_DELTA_T_BOUND_S = 8;
export const OBSERVED_NEW_MOON_MARGIN_FLOOR_MIN = 1;
/** Huber (2000) standard error of a predicted Delta T, seconds (NASA GSFC "Uncertainty in Delta T"; N from 2005). */
export function predictedDeltaTSigmaSeconds(year) {
    const n = year - 2005;
    if (n <= 0) return 0;
    return 365.25 * n * Math.sqrt((n * 0.058 / 3) * (1 + n / 2500)) / 1000;
}
/** NEAR_BOUNDARY margin (minutes) for a new moon in the given Gregorian year (version 3). */
export function newMoonMarginMinutes(year) {
    if (year <= LAST_OBSERVED_DELTA_T_YEAR) return Math.max(OBSERVED_NEW_MOON_MARGIN_FLOOR_MIN, NEW_MOON_EPHEMERIS_BOUND_MIN + OBSERVED_DELTA_T_BOUND_S / 60);
    return Math.max(NEW_MOON_MARGIN_MIN, NEW_MOON_EPHEMERIS_BOUND_MIN + (OBSERVED_DELTA_T_BOUND_S + 3 * predictedDeltaTSigmaSeconds(year)) / 60);
}
/** Margin sets: 'v3' (default, measured) and 'v2' (flat 10 / 30 min, kept to re-derive the version 2 lists). */
export const MARGINS = Object.freeze({
    v2: Object.freeze({ newMoon: () => NEW_MOON_MARGIN_MIN, term: () => TERM_MARGIN_MIN }),
    v3: Object.freeze({ newMoon: newMoonMarginMinutes, term: () => TERM_MARGIN_MIN })
});
export const VN_OFFSET_HOURS = 7;
export const BRANCHES = ['Tí', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
export const yearBranch = lunarYear => BRANCHES[(((lunarYear - 4) % 12) + 12) % 12];

const RAD = Math.PI / 180;
const sin = deg => Math.sin(deg * RAD);
const norm360 = deg => ((deg % 360) + 360) % 360;

// ---- ch. 7: Gregorian date <-> Julian Day ---------------------------------------------------------------
export function gregorianToJd(year, month, day) {
    let y = year, m = month;
    if (m <= 2) { y -= 1; m += 12; }
    const a = Math.floor(y / 100), b = 2 - a + Math.floor(a / 4);
    return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
}
/** Julian Day Number (integer, noon-based) of a Gregorian civil date. */
export const dayNumber = (year, month, day) => gregorianToJd(year, month, day) + 0.5;
export function dayNumberToDate(dn) {
    const z = dn, alpha = Math.floor((z - 1867216.25) / 36524.25);
    const a = z + 1 + alpha - Math.floor(alpha / 4);
    const b = a + 1524, c = Math.floor((b - 122.1) / 365.25), d = Math.floor(365.25 * c), e = Math.floor((b - d) / 30.6001);
    const day = b - d - Math.floor(30.6001 * e), month = e < 14 ? e - 1 : e - 13, year = month > 2 ? c - 4716 : c - 4715;
    return { year, month, day };
}
export const isoOf = dn => { const { year, month, day } = dayNumberToDate(dn); return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`; };

// ---- Delta T (seconds), Espenak & Meeus 2006 ------------------------------------------------------------
export function deltaTSeconds(decimalYear) {
    const y = decimalYear;
    if (y < 1795 || y > 2205) throw new RangeError(`Delta T fit not provided for ${y}`); // fits used 5 years past their ends
    if (y < 1860) { const t = y - 1800; return 13.72 - 0.332447 * t + 0.0068612 * t ** 2 + 0.0041116 * t ** 3 - 0.00037436 * t ** 4 + 0.0000121272 * t ** 5 - 0.0000001699 * t ** 6 + 0.000000000875 * t ** 7; }
    if (y < 1900) { const t = y - 1860; return 7.62 + 0.5737 * t - 0.251754 * t ** 2 + 0.01680668 * t ** 3 - 0.0004473624 * t ** 4 + t ** 5 / 233174; }
    if (y < 1920) { const t = y - 1900; return -2.79 + 1.494119 * t - 0.0598939 * t ** 2 + 0.0061966 * t ** 3 - 0.000197 * t ** 4; }
    if (y < 1941) { const t = y - 1920; return 21.20 + 0.84493 * t - 0.076100 * t ** 2 + 0.0020936 * t ** 3; }
    if (y < 1961) { const t = y - 1950; return 29.07 + 0.407 * t - t ** 2 / 233 + t ** 3 / 2547; }
    if (y < 1986) { const t = y - 1975; return 45.45 + 1.067 * t - t ** 2 / 260 - t ** 3 / 718; }
    if (y < 2005) { const t = y - 2000; return 63.86 + 0.3345 * t - 0.060374 * t ** 2 + 0.0017275 * t ** 3 + 0.000651814 * t ** 4 + 0.00002373599 * t ** 5; }
    if (y < 2050) { const t = y - 2000; return 62.92 + 0.32217 * t + 0.005589 * t ** 2; }
    const u = (y - 1820) / 100;
    if (y < 2150) return -20 + 32 * u * u - 0.5628 * (2150 - y);
    return -20 + 32 * u * u;
}
const decimalYearOfJd = jd => 2000 + (jd - 2451545.0) / 365.25;
const ttToUt = jde => jde - deltaTSeconds(decimalYearOfJd(jde)) / 86400;

// ---- ch. 49: true new moon (JDE, dynamical time) for lunation k (k = 0 near 2000-01-06) -----------------
const NEW_MOON_TERMS = [
    // [coefficient, power of E, multiples of M, M', F, Omega]
    [-0.40720, 0, 0, 1, 0, 0], [0.17241, 1, 1, 0, 0, 0], [0.01608, 0, 0, 2, 0, 0], [0.01039, 0, 0, 0, 2, 0],
    [0.00739, 1, -1, 1, 0, 0], [-0.00514, 1, 1, 1, 0, 0], [0.00208, 2, 2, 0, 0, 0], [-0.00111, 0, 0, 1, -2, 0],
    [-0.00057, 0, 0, 1, 2, 0], [0.00056, 1, 1, 2, 0, 0], [-0.00042, 0, 0, 3, 0, 0], [0.00042, 1, 1, 0, 2, 0],
    [0.00038, 1, 1, 0, -2, 0], [-0.00024, 1, -1, 2, 0, 0], [-0.00017, 0, 0, 0, 0, 1], [-0.00007, 0, 2, 1, 0, 0],
    [0.00004, 0, 0, 2, -2, 0], [0.00004, 0, 3, 0, 0, 0], [0.00003, 0, 1, 1, -2, 0], [0.00003, 0, 0, 2, 2, 0],
    [-0.00003, 0, 1, 1, 2, 0], [0.00003, 0, -1, 1, 2, 0], [-0.00002, 0, -1, 1, -2, 0], [-0.00002, 0, 1, 3, 0, 0],
    [0.00002, 0, 0, 4, 0, 0]
];
const PLANETARY = [
    [0.000325, 299.77, 0.107408, -0.009173], [0.000165, 251.88, 0.016321, 0], [0.000164, 251.83, 26.651886, 0],
    [0.000126, 349.42, 36.412478, 0], [0.000110, 84.66, 18.206239, 0], [0.000062, 141.74, 53.303771, 0],
    [0.000060, 207.14, 2.453732, 0], [0.000056, 154.84, 7.306860, 0], [0.000047, 34.52, 27.261239, 0],
    [0.000042, 207.19, 0.121824, 0], [0.000040, 291.34, 1.844379, 0], [0.000037, 161.72, 24.198154, 0],
    [0.000035, 239.56, 25.513099, 0], [0.000023, 331.55, 3.592518, 0]
];
export function trueNewMoonJde(k) {
    const T = k / 1236.85, T2 = T * T, T3 = T2 * T, T4 = T3 * T;
    let jde = 2451550.09766 + 29.530588861 * k + 0.00015437 * T2 - 0.000000150 * T3 + 0.00000000073 * T4;
    const E = 1 - 0.002516 * T - 0.0000074 * T2;
    const M = 2.5534 + 29.10535670 * k - 0.0000014 * T2 - 0.00000011 * T3;
    const Mp = 201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4;
    const F = 160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4;
    const Om = 124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3;
    for (const [c, e, m, mp, f, om] of NEW_MOON_TERMS) jde += c * E ** e * sin(m * M + mp * Mp + f * F + om * Om);
    for (const [c, a0, a1, a2] of PLANETARY) jde += c * sin(a0 + a1 * k + a2 * T2);
    return jde;
}
export const trueNewMoonUt = k => ttToUt(trueNewMoonJde(k));

// ---- ch. 25 (low accuracy): apparent longitude of the Sun (degrees) at JDE --------------------------------
export function solarApparentLongitude(jde) {
    const T = (jde - 2451545.0) / 36525;
    const L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    const M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    const C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * sin(M) + (0.019993 - 0.000101 * T) * sin(2 * M) + 0.000289 * sin(3 * M);
    const omega = 125.04 - 1934.136 * T;
    return norm360(L0 + C - 0.00569 - 0.00478 * sin(omega));
}
/** UT instant (JD) when the apparent solar longitude reaches `degrees`, near the guess JDE. */
export function solarTermUt(degrees, guessJde) {
    let jde = guessJde;
    for (let i = 0; i < 60; i++) {
        let diff = degrees - solarApparentLongitude(jde);
        diff = ((diff + 540) % 360) - 180; // signed, in (-180, 180]
        const step = diff * 365.2422 / 360;
        jde += step;
        if (Math.abs(step) < 1e-7) break;
    }
    return ttToUt(jde);
}

// ---- meridians ----------------------------------------------------------------------------------------
// The calendar rule is evaluated at a civil-day meridian. `offset` is a number of hours or a model:
// a function from the event's UT Julian Day to hours.
export const BEIJING_LMT_HOURS = (116 + 25 / 60) / 15; // 116 deg 25' E, about UTC+7:45:40
/**
 * Hypothesis model H-MER (tested, not assumed): the civil calendar meridian of the published
 * Chinese / pre-1968 Vietnamese calendar. Beijing local mean time before 1929, UTC+8 from 1929 to 1967,
 * Vietnam UTC+7 from 1968. The change years come from the historical record as recalled by the author
 * (AI recall, not a located source); the test measures how well the model explains solarToLunar.
 */
export const HISTORICAL_MERIDIAN_SEGMENTS = Object.freeze([
    Object.freeze({ from: '1800-01-01', to: '1928-12-31', hours: BEIJING_LMT_HOURS, label: 'beijing_lmt' }),
    Object.freeze({ from: '1929-01-01', to: '1967-12-31', hours: 8, label: 'utc_plus_8' }),
    Object.freeze({ from: '1968-01-01', to: '2199-12-31', hours: 7, label: 'utc_plus_7' })
]);
const SEGMENT_STARTS = HISTORICAL_MERIDIAN_SEGMENTS.map(s => { const [y, m, d] = s.from.split('-').map(Number); return gregorianToJd(y, m, d); });
export function historicalMeridianHours(jdUt) {
    let h = HISTORICAL_MERIDIAN_SEGMENTS[0].hours;
    for (let i = 0; i < SEGMENT_STARTS.length; i++) if (jdUt >= SEGMENT_STARTS[i] - 8 / 24) h = HISTORICAL_MERIDIAN_SEGMENTS[i].hours;
    return h;
}
const hoursAt = (offset, jdUt) => (typeof offset === 'function' ? offset(jdUt) : offset);

// ---- events -------------------------------------------------------------------------------------------
const minutesFromMidnight = (jdUt, offset) => {
    const local = jdUt + 0.5 + hoursAt(offset, jdUt) / 24;
    const frac = local - Math.floor(local);
    return Math.min(frac, 1 - frac) * 1440;
};
const localDayNumber = (jdUt, offset) => Math.floor(jdUt + 0.5 + hoursAt(offset, jdUt) / 24);

/** All new moons and principal terms needed for lunar years firstYear..lastYear (plus margins). */
export function computeEvents(firstYear, lastYear) {
    const newMoons = [];
    const startJd = gregorianToJd(firstYear - 2, 10, 1), endJd = gregorianToJd(lastYear + 2, 3, 1);
    let k = Math.floor((decimalYearOfJd(startJd) - 2000) * 12.3685) - 2;
    for (;; k++) {
        const ut = trueNewMoonUt(k);
        if (ut < startJd) continue;
        if (ut > endJd) break;
        newMoons.push({ kind: 'new_moon', k, ut });
    }
    const terms = [];
    for (let y = firstYear - 2; y <= lastYear + 2; y++) {
        for (let i = 0; i < 12; i++) {
            const deg = i * 30; // 0 = March equinox ... 270 = December solstice
            const guess = gregorianToJd(y, 3, 20) + deg * 365.2422 / 360;
            const ut = solarTermUt(deg, guess);
            if (ut >= startJd && ut <= endJd) terms.push({ kind: 'zhongqi', deg, ut });
        }
    }
    terms.sort((a, b) => a.ut - b.ut);
    return { newMoons, terms };
}

/** Lap Xuan (solar longitude 315 degrees) local day for a Gregorian year. */
export function lapXuanDay(year, offset = VN_OFFSET_HOURS) {
    return localDayNumber(solarTermUt(315, gregorianToJd(year, 2, 4)), offset);
}

// ---- calendar assembly from local days (pure integer logic; an override moves one event's day) ---------
const lastIndexAtOrBefore = (sorted, value) => {
    let lo = 0, hi = sorted.length;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (sorted[mid] <= value) lo = mid + 1; else hi = mid; }
    return lo - 1;
};
function assemble(events, offset, override = null) {
    const day = ev => ((override && override.ev === ev) ? override.day : localDayNumber(ev.ut, offset));
    const starts = events.newMoons.map(day);
    const zq = events.terms.map(t => ({ deg: t.deg, day: day(t) }));
    const solstices = zq.filter(t => t.deg === 270);
    const zqDays = zq.map(t => t.day).sort((a, b) => a - b);
    // Is there a principal-term day d with from <= d < to?
    const hasZhongqi = (from, to) => { const i = lastIndexAtOrBefore(zqDays, from - 1) + 1; return i < zqDays.length && zqDays[i] < to; };
    const months = [];
    for (let i = 0; i + 1 < solstices.length; i++) {
        // Month 11 = the month whose start day is the last start on or before the solstice day.
        const a = lastIndexAtOrBefore(starts, solstices[i].day), b = lastIndexAtOrBefore(starts, solstices[i + 1].day);
        if (a < 0 || b + 1 >= starts.length) continue;
        const sYear = dayNumberToDate(solstices[i].day).year; // Gregorian year of this December solstice
        const count = b - a;
        let leapAt = -1;
        if (count === 13) {
            for (let j = a + 1; j < b; j++) if (!hasZhongqi(starts[j], starts[j + 1])) { leapAt = j; break; }
        } else if (count !== 12) throw new Error(`sui ${sYear}: ${count} months`);
        let number = 11, afterTet = false;
        for (let j = a; j < b; j++) {
            const leap = j === leapAt;
            if (j > a && !leap) number = number === 12 ? 1 : number + 1;
            if (number === 1 && !leap) afterTet = true;
            // Months 11 and 12 (and a leap 11/12) before month 1 belong to the solstice's Gregorian year.
            months.push({ start: starts[j], end: starts[j + 1], month: number, leap, lunarYear: afterTet ? sYear + 1 : sYear, ev: events.newMoons[j] });
        }
    }
    const byYear = new Map();
    for (const m of months) {
        if (!byYear.has(m.lunarYear)) byYear.set(m.lunarYear, { tet: null, leapMonth: null, months: [] });
        const y = byYear.get(m.lunarYear);
        y.months.push(m);
        if (m.month === 1 && !m.leap) y.tet = m.start;
        if (m.leap) y.leapMonth = m.month;
    }
    return { months, byYear };
}

/**
 * Build the calendar for lunar years firstYear..lastYear.
 * options.offset: hours east of UTC (number) or a model (function of the event's UT JD), default UTC+7.
 * Each year: { lunarYear, branch, tet (day number), tetIso, leapMonth (number|null), nearBoundary: { tet, leap },
 * alternatives, causes, months: [{ start, month, leap, nearStart }] }. `nearStart` marks a month whose new moon is
 * within NEW_MOON_MARGIN_MIN of local midnight (its start day is not asserted).
 */
export function buildCalendar(firstYear, lastYear, { offset = VN_OFFSET_HOURS, events = computeEvents(firstYear, lastYear), margins = 'v3' } = {}) {
    const nominal = assemble(events, offset);
    const M = MARGINS[margins];
    if (!M) throw new RangeError(`unknown margin set ${margins}`);
    const marginOf = ev => (ev.kind === 'new_moon' ? M.newMoon : M.term)(Math.floor(decimalYearOfJd(ev.ut)));
    const isNear = ev => minutesFromMidnight(ev.ut, offset) < marginOf(ev);
    const near = [...events.newMoons, ...events.terms].filter(isNear);
    const variants = near.map(ev => {
        const local = ev.ut + 0.5 + hoursAt(offset, ev.ut) / 24, d = Math.floor(local);
        return { ev, cal: assemble(events, offset, { ev, day: (local - d) < 0.5 ? d - 1 : d + 1 }) };
    });
    const years = [];
    for (let y = firstYear; y <= lastYear; y++) {
        const n = nominal.byYear.get(y);
        if (!n || n.tet === null) throw new Error(`no Tet for ${y}`);
        const tetAlt = new Set(), leapAlt = new Set(), causes = [];
        for (const { ev, cal } of variants) {
            const v = cal.byYear.get(y);
            const t = v?.tet ?? null, l = v?.leapMonth ?? null;
            if (t !== n.tet) tetAlt.add(t);
            if (l !== n.leapMonth) leapAlt.add(l);
            if (t !== n.tet || l !== n.leapMonth) causes.push({ kind: ev.kind, deg: ev.deg ?? null, utIso: jdToIsoMinute(ev.ut), minutesFromLocalMidnight: Number(minutesFromMidnight(ev.ut, offset).toFixed(1)) });
        }
        years.push({ lunarYear: y, branch: yearBranch(y), tet: n.tet, tetIso: isoOf(n.tet), leapMonth: n.leapMonth,
            nearBoundary: { tet: tetAlt.size > 0, leap: leapAlt.size > 0 },
            alternatives: { tet: [...tetAlt].map(t => (t === null ? null : isoOf(t))), leapMonth: [...leapAlt] }, causes,
            months: n.months.map(m => ({ start: m.start, month: m.month, leap: m.leap, nearStart: isNear(m.ev), newMoonUt: jdToIsoMinute(m.ev.ut) })) });
    }
    return { oracle: ORACLE_ID, margins, offset: typeof offset === 'function' ? 'model' : offset, years, nearEventCount: near.length };
}

export function jdToIsoMinute(jdUt) {
    const dn = Math.floor(jdUt + 0.5), frac = jdUt + 0.5 - dn;
    let minutes = Math.round(frac * 1440), d = dn;
    if (minutes === 1440) { minutes = 0; d += 1; }
    return `${isoOf(d)}T${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}Z`;
}

// ---- pinned outcomes (reviewed; lunisolarOracle.test.mjs recomputes each list and compares exactly) -------
// All comparisons use the H-MER meridian model above. Lunar years 1800-2199 are measured; 1900-2100 is the core.

const PRE_1900_DAY = 'PRE_1900_HISTORICAL_CALENDAR: the converter starts this month one civil day later than the '
    + 'astronomical rule although the oracle new moon is 15:30-16:02 UT, 14-30 min before Beijing local midnight and outside '
    + 'the 10 min margin. Consistent with the converter reproducing a Qing-era published calendar computed with a pre-modern '
    + 'ephemeris or time scale (hypothesis; no historical calendar table is in the repository). Month level only: Tet agrees.';
const PRE_1900_DAY_V3 = 'PRE_1900_HISTORICAL_CALENDAR: the converter starts this month one civil day later than the '
    + 'astronomical rule; the new moon is 3-10 min before Beijing local midnight. Exposed by the version 3 margin (1 min up to '
    + '2025); the JPL DE441 instant (publishedNewMoons.mjs) puts it 3.2-10.0 min before Beijing midnight as well, so the '
    + 'astronomical day is settled and the difference is the converter\'s. Same hypothesis as the 14-30 min rows.';
const PRE_1900_LEAP = 'PRE_1900_HISTORICAL_CALENDAR: the converter places the leap month one month away from the first '
    + 'month without a principal term computed with modern solar longitudes. Same hypothesis as the month-start rows '
    + '(historical Qing-era computation); not resolvable from repository sources. Tet of the year agrees.';
/**
 * Every difference between the oracle (H-MER) and solarToLunar. `nearBoundary: true` marks a NEAR_BOUNDARY year whose
 * converter value is outside the oracle's candidate set. The test fails on any unlisted or missing entry.
 */
export const DIVERGENCES = Object.freeze([
    { kind: 'tet', date: '1925-01-24', oracle: '1925-01-24', converter: '1925-01-25',
        reason: 'CONVERTER_TET_UNEXPLAINED: oracle new moon 1925-01-24 14:45 UT is 21:45 at UTC+7, 22:31 Beijing local time and 22:45 at UTC+8, '
            + '75-135 min before local midnight at every candidate meridian, far outside the margin. The converter puts Tet on 1925-01-25 '
            + '(1925-01-24 = Giap Ti 30/12). No meridian explains it; cause unknown (table data or a historical calendar irregularity). '
            + 'Version 3: the JPL DE441 instant (14:45 UT, observed Delta T) and the AstroPixels table (14:45 GMT) give the same day.' },
    { kind: 'month_start', date: '1925-01-24', oracle: '1', converter: '30/12', reason: 'Same event as the 1925 Tet divergence (month 1 of At Suu); counted once in the Tet totals.' },
    { kind: 'leap', date: '1803', oracle: 2, converter: 1, reason: PRE_1900_LEAP },
    { kind: 'leap', date: '1805', oracle: 7, converter: 8, nearBoundary: true,
        reason: `${PRE_1900_LEAP} Here the oracle itself is NEAR_BOUNDARY (candidates 7 or 6) and the converter value 8 is outside both.` },
    { kind: 'leap', date: '1808', oracle: 5, converter: 6, reason: PRE_1900_LEAP },
    { kind: 'leap', date: '1811', oracle: 3, converter: 2, reason: PRE_1900_LEAP },
    ...[['1801-03-14', '15:30'], ['1803-02-22', 'leap'], ['1803-03-23', 'leap'], ['1804-05-09', '15:58'], ['1810-01-05', '15:42'],
        ['1811-03-24', 'leap'], ['1811-04-23', 'leap'], ['1817-10-10', '16:02'], ['1820-12-05', '16:02'], ['1849-09-16', '16:02'],
        ['1856-11-27', '16:02'], ['1880-11-02', '15:55'],
        // Version 3 (margin 1 min up to 2025): 1808 is no longer NEAR_BOUNDARY, so its month starts are asserted; and six
        // month starts with the new moon 3-10 min before Beijing midnight are no longer skipped.
        ['1808-06-24', 'leap'], ['1808-07-23', 'leap'], ['1813-04-30', 'v3 16:11'], ['1823-05-10', 'v3 16:09'],
        ['1842-11-02', 'v3 16:08'], ['1861-11-02', 'v3 16:04'], ['1869-05-11', 'v3 16:07'], ['1887-03-24', 'v3 16:10']]
        .map(([date, note]) => ({ kind: 'month_start', date, reason: note === 'leap'
            ? `Month numbering follows the leap-month divergence of ${date.slice(0, 4)}. ${PRE_1900_LEAP}`
            : note.startsWith('v3 ') ? `New moon ${note.slice(3)} UT. ${PRE_1900_DAY_V3}` : `New moon ${note} UT. ${PRE_1900_DAY}` }))
].map(Object.freeze));

/**
 * Version 3 NEAR_BOUNDARY list (measured margins: newMoonMarginMinutes, TERM_MARGIN_MIN). Years whose Tet or leap month
 * changes when one event within its margin is moved across local midnight (H-MER). Compared with version 2 below,
 * 1808, 1893, 1896, 1916 and 1954 left the list: their causes are 1.8-9.1 min from midnight, beyond the 1 min margin,
 * and the DE441 instants confirm the oracle's side (ORACLE_V3.md section 4). Every other year is unchanged.
 */
export const NEAR_BOUNDARY_YEARS_V3 = Object.freeze([
    { lunarYear: 1805, tet: '1805-01-31', leapMonth: 7, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [6] },
        causes: ['zhongqi 150 1805-08-23T15:58Z (16.8 min)'], converterTet: '1805-01-31', converterLeap: 8 },
    { lunarYear: 1822, tet: '1822-01-23', leapMonth: 3, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [2] },
        causes: ['new_moon 1822-04-21T16:15Z (0.8 min)'], converterTet: '1822-01-23', converterLeap: 3 },
    { lunarYear: 1889, tet: '1889-01-31', leapMonth: null, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [12] },
        causes: ['zhongqi 330 1890-02-18T16:01Z (13.7 min)'], converterTet: '1889-01-31', converterLeap: null },
    { lunarYear: 1890, tet: '1890-01-21', leapMonth: 2, nearTet: true, nearLeap: true, alternatives: { tet: ['1890-02-19'], leapMonth: [null] },
        causes: ['zhongqi 330 1890-02-18T16:01Z (13.7 min)'], converterTet: '1890-01-21', converterLeap: 2 },
    { lunarYear: 1917, tet: '1917-01-23', leapMonth: 3, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [2] },
        causes: ['zhongqi 30 1917-04-20T16:11Z (3.8 min)'], converterTet: '1917-01-23', converterLeap: 2 },
    { lunarYear: 1922, tet: '1922-01-28', leapMonth: 6, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [5] },
        causes: ['zhongqi 120 1922-07-23T16:12Z (2.2 min)'], converterTet: '1922-01-28', converterLeap: 5 },
    { lunarYear: 2117, tet: '2117-02-02', leapMonth: null, nearTet: true, nearLeap: false, alternatives: { tet: ['2117-02-01'], leapMonth: [] },
        causes: ['new_moon 2117-02-01T17:10Z (9.6 min)'], converterTet: '2117-02-02', converterLeap: null },
    { lunarYear: 2175, tet: '2175-01-22', leapMonth: 3, nearTet: true, nearLeap: false, alternatives: { tet: ['2175-01-23'], leapMonth: [] },
        causes: ['new_moon 2175-01-22T17:00Z (0.4 min)'], converterTet: '2175-01-22', converterLeap: 3 },
    { lunarYear: 2179, tet: '2179-02-07', leapMonth: null, nearTet: true, nearLeap: false, alternatives: { tet: ['2179-02-06'], leapMonth: [] },
        causes: ['new_moon 2179-02-06T17:05Z (4.6 min)'], converterTet: '2179-02-07', converterLeap: null },
    { lunarYear: 2183, tet: '2183-01-24', leapMonth: 4, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [3] },
        causes: ['new_moon 2183-05-21T17:06Z (6.3 min)'], converterTet: '2183-01-24', converterLeap: 4 },
    { lunarYear: 2199, tet: '2199-01-26', leapMonth: 6, nearTet: true, nearLeap: false, alternatives: { tet: ['2199-01-27'], leapMonth: [] },
        causes: ['new_moon 2199-01-26T16:58Z (2.1 min)'], converterTet: '2199-01-26', converterLeap: 6 }
].map(Object.freeze));

/**
 * Version 2 NEAR_BOUNDARY list (flat 10 / 30 min margins, MARGINS.v2). Kept unchanged because the runtime window
 * constant (backend/src/time/calendarEvidence.js WINDOW_DATES) is cross-checked against it by temporalEvidence.test.mjs.
 * Superseded by NEAR_BOUNDARY_YEARS_V3; the migration (dropping the 1916-02-03 and 1954-02-03 windows) is the Lead's.
 */
export const NEAR_BOUNDARY_YEARS = Object.freeze([
    { lunarYear: 1805, tet: '1805-01-31', leapMonth: 7, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [6] },
        causes: ['zhongqi 150 1805-08-23T15:58Z (16.8 min)'], converterTet: '1805-01-31', converterLeap: 8 },
    { lunarYear: 1808, tet: '1808-01-28', leapMonth: 5, nearTet: true, nearLeap: false, alternatives: { tet: ['1808-01-27'], leapMonth: [] },
        causes: ['new_moon 1808-01-27T16:23Z (8.4 min)'], converterTet: '1808-01-28', converterLeap: 6 },
    { lunarYear: 1822, tet: '1822-01-23', leapMonth: 3, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [2] },
        causes: ['new_moon 1822-04-21T16:15Z (0.8 min)'], converterTet: '1822-01-23', converterLeap: 3 },
    { lunarYear: 1889, tet: '1889-01-31', leapMonth: null, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [12] },
        causes: ['zhongqi 330 1890-02-18T16:01Z (13.7 min)'], converterTet: '1889-01-31', converterLeap: null },
    { lunarYear: 1890, tet: '1890-01-21', leapMonth: 2, nearTet: true, nearLeap: true, alternatives: { tet: ['1890-02-19'], leapMonth: [null] },
        causes: ['zhongqi 330 1890-02-18T16:01Z (13.7 min)'], converterTet: '1890-01-21', converterLeap: 2 },
    { lunarYear: 1893, tet: '1893-02-17', leapMonth: null, nearTet: true, nearLeap: false, alternatives: { tet: ['1893-02-16'], leapMonth: [] },
        causes: ['new_moon 1893-02-16T16:17Z (2.4 min)'], converterTet: '1893-02-17', converterLeap: null },
    { lunarYear: 1896, tet: '1896-02-13', leapMonth: null, nearTet: true, nearLeap: false, alternatives: { tet: ['1896-02-14'], leapMonth: [] },
        causes: ['new_moon 1896-02-13T16:13Z (1.8 min)'], converterTet: '1896-02-13', converterLeap: null },
    { lunarYear: 1916, tet: '1916-02-03', leapMonth: null, nearTet: true, nearLeap: false, alternatives: { tet: ['1916-02-04'], leapMonth: [] },
        causes: ['new_moon 1916-02-03T16:05Z (9.1 min)'], converterTet: '1916-02-03', converterLeap: null },
    { lunarYear: 1917, tet: '1917-01-23', leapMonth: 3, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [2] },
        causes: ['zhongqi 30 1917-04-20T16:11Z (3.8 min)'], converterTet: '1917-01-23', converterLeap: 2 },
    { lunarYear: 1922, tet: '1922-01-28', leapMonth: 6, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [5] },
        causes: ['zhongqi 120 1922-07-23T16:12Z (2.2 min)'], converterTet: '1922-01-28', converterLeap: 5 },
    { lunarYear: 1954, tet: '1954-02-03', leapMonth: null, nearTet: true, nearLeap: false, alternatives: { tet: ['1954-02-04'], leapMonth: [] },
        causes: ['new_moon 1954-02-03T15:55Z (4.7 min)'], converterTet: '1954-02-03', converterLeap: null },
    { lunarYear: 2117, tet: '2117-02-02', leapMonth: null, nearTet: true, nearLeap: false, alternatives: { tet: ['2117-02-01'], leapMonth: [] },
        causes: ['new_moon 2117-02-01T17:10Z (9.6 min)'], converterTet: '2117-02-02', converterLeap: null },
    { lunarYear: 2175, tet: '2175-01-22', leapMonth: 3, nearTet: true, nearLeap: false, alternatives: { tet: ['2175-01-23'], leapMonth: [] },
        causes: ['new_moon 2175-01-22T17:00Z (0.4 min)'], converterTet: '2175-01-22', converterLeap: 3 },
    { lunarYear: 2179, tet: '2179-02-07', leapMonth: null, nearTet: true, nearLeap: false, alternatives: { tet: ['2179-02-06'], leapMonth: [] },
        causes: ['new_moon 2179-02-06T17:05Z (4.6 min)'], converterTet: '2179-02-07', converterLeap: null },
    { lunarYear: 2183, tet: '2183-01-24', leapMonth: 4, nearTet: false, nearLeap: true, alternatives: { tet: [], leapMonth: [3] },
        causes: ['new_moon 2183-05-21T17:06Z (6.3 min)'], converterTet: '2183-01-24', converterLeap: 4 },
    { lunarYear: 2199, tet: '2199-01-26', leapMonth: 6, nearTet: true, nearLeap: false, alternatives: { tet: ['2199-01-27'], leapMonth: [] },
        causes: ['new_moon 2199-01-26T16:58Z (2.1 min)'], converterTet: '2199-01-26', converterLeap: 6 }
]);

/**
 * Lunar years whose Tet differs between meridians, so the year identity of the days between the two dates depends on
 * which civil calendar is meant: a pure UTC+7 computation vs the converter (H-MER) before 1968, and the North (UTC+7)
 * vs the South (UTC+8) 1968-1975.
 */
export const MERIDIAN_YEAR_WINDOWS = Object.freeze([
    { kind: 'utc7_vs_historical_meridian', lunarYear: 1808, utc7Tet: '1808-01-27', converterTet: '1808-01-28' },
    { kind: 'utc7_vs_historical_meridian', lunarYear: 1892, utc7Tet: '1892-01-29', converterTet: '1892-01-30' },
    { kind: 'utc7_vs_historical_meridian', lunarYear: 1893, utc7Tet: '1893-02-16', converterTet: '1893-02-17' },
    { kind: 'utc7_vs_historical_meridian', lunarYear: 1903, utc7Tet: '1903-01-28', converterTet: '1903-01-29' },
    { kind: 'utc7_vs_historical_meridian', lunarYear: 1935, utc7Tet: '1935-02-03', converterTet: '1935-02-04' },
    { kind: 'utc7_vs_historical_meridian', lunarYear: 1965, utc7Tet: '1965-02-01', converterTet: '1965-02-02' },
    { kind: 'north_utc7_vs_south_utc8', lunarYear: 1968, utc7Tet: '1968-01-29', utc8Tet: '1968-01-30' },
    { kind: 'north_utc7_vs_south_utc8', lunarYear: 1969, utc7Tet: '1969-02-16', utc8Tet: '1969-02-17' }
].map(Object.freeze));
/** Civil days 1900-01-01..2100-12-31 (73,414) whose converter lunar year differs from the Lap Xuan (UTC+7) year. */
export const LAP_XUAN_DIFFERING_DAYS_1900_2100 = 1486;
