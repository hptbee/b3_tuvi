// Read-only decoder of the packed year tables TK13..TK22 in backend/src/engine/lunar.js.
// Audit: docs/engineering/calendar/CONVERTER_AUDIT_V3.md.
//
// The tables are read from the converter's source text (no copy is kept here), so any edit to them shows up
// as a --verify failure or a changed decode. Nothing in backend/src is imported except solarToLunar, and only
// by --verify, which compares the decoder with the converter day by day.
//
// Bit layout of one year code (value of the hex literal, lunar year Y):
//   bits 17..  Tet offset: days from 1 January of civil year Y to lunar 1/1 (Tet)
//   bit  16    length of the leap month (0 = 29, 1 = 30)
//   bits 4..15 lengths of regular months 1..12, month 1 in bit 15 down to month 12 in bit 4 (0 = 29, 1 = 30)
//   bits 0..3  leap month number (0 = no leap month); the leap month follows the regular month of that number
// "1 January of civil year Y" is the converter's own day count: Julian calendar before JDN 2299161
// (1582-10-15), Gregorian from it (lunar.js jdn()).
//
// Usage (from the repository root or backend/):
//   node backend/scripts/calendarTableDecode.mjs --year 1925
//   node backend/scripts/calendarTableDecode.mjs --range 1920 1930 [--json]
//   node backend/scripts/calendarTableDecode.mjs --verify [A B]   day-by-day check against solarToLunar
//                                                                  (default: the whole range 1200-2199);
//                                                                  exits 1 on any mismatch
//   node backend/scripts/calendarTableDecode.mjs --audit TOPIC     audit analyses of the audit document; TOPIC is
//                                                                  damaged | meridian | oracle-margins | leap-rule |
//                                                                  jinshuo | hypotheses | 1925 (imports the oracle fixture)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
export const LUNAR_JS = join(HERE, '..', 'src', 'engine', 'lunar.js');
export const FIRST_YEAR = 1200;
export const LAST_YEAR = 2199;
export const GREGORIAN_START_JDN = 2299161; // 1582-10-15 Gregorian = 1582-10-05 Julian

// ---- day counts (written from the standard Julian/Gregorian day-number formulas) -----------------------
export function gregorianJdn(y, m, d) {
    const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}
export function julianJdn(y, m, d) {
    const a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - 32083;
}
/** The converter's civil day count: a date is read as Gregorian unless that lands before 1582-10-15, then as Julian. */
export function converterJdn(y, m, d) {
    const g = gregorianJdn(y, m, d);
    return g < GREGORIAN_START_JDN ? julianJdn(y, m, d) : g;
}
export function jdnToGregorian(jdn) {
    const a = jdn + 32044, b = Math.floor((4 * a + 3) / 146097), c = a - Math.floor(146097 * b / 4);
    const d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return { year: 100 * b + d - 4800 + Math.floor(m / 10), month: m + 3 - 12 * Math.floor(m / 10), day: e - Math.floor((153 * m + 2) / 5) + 1 };
}
export function jdnToJulian(jdn) {
    const c = jdn + 32082, d = Math.floor((4 * c + 3) / 1461), e = c - Math.floor(1461 * d / 4), m = Math.floor((5 * e + 2) / 153);
    return { year: d - 4800 + Math.floor(m / 10), month: m + 3 - 12 * Math.floor(m / 10), day: e - Math.floor((153 * m + 2) / 5) + 1 };
}
/** Civil date in the converter's convention (Julian before 1582-10-15, Gregorian from it). */
export const jdnToConverterCivil = jdn => (jdn < GREGORIAN_START_JDN ? jdnToJulian(jdn) : jdnToGregorian(jdn));
const iso = ({ year, month, day }) => `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
export const gregorianIso = jdn => iso(jdnToGregorian(jdn));
export const converterIso = jdn => iso(jdnToConverterCivil(jdn));

export const FIRST_JDN = converterJdn(1200, 1, 31);
export const LAST_JDN = converterJdn(2199, 12, 31);

// ---- table extraction (read-only parse of the converter source) ---------------------------------------
let cachedCodes = null;
/** Every year code: { year, table, index, literal, value, hexDigits }, years 1200..2199. */
export function loadCodes(source = null) {
    if (!source && cachedCodes) return cachedCodes;
    const text = source ?? readFileSync(LUNAR_JS, 'utf8');
    const codes = [];
    for (let t = 13; t <= 22; t++) {
        const m = text.match(new RegExp(`const TK${t}\\s*=\\s*\\[([^\\]]*)\\]`));
        if (!m) throw new Error(`TK${t} not found in ${LUNAR_JS}`);
        const literals = m[1].split(',').map(s => s.trim()).filter(Boolean);
        if (literals.length !== 100) throw new Error(`TK${t} has ${literals.length} entries, expected 100`);
        literals.forEach((literal, index) => {
            if (!/^0x[0-9a-f]+$/i.test(literal)) throw new Error(`TK${t}[${index}] is not a hex literal: ${literal}`);
            codes.push({ year: (t - 1) * 100 + index, table: `TK${t}`, index, literal, value: Number(literal), hexDigits: literal.length - 2 });
        });
    }
    if (!source) cachedCodes = codes;
    return codes;
}
export const codeOf = year => loadCodes()[year - FIRST_YEAR];

// ---- decoding -------------------------------------------------------------------------------------------
/** Field split of one code value, without any calendar. */
export function splitCode(value) {
    const monthBits = (value >> 4) & 0xfff;
    const monthLengths = [];
    for (let i = 0; i < 12; i++) monthLengths.push((monthBits >> (11 - i)) & 1 ? 30 : 29); // month 1 = bit 11 of the field
    return { tetOffset: value >> 17, leapLength: (value >> 16) & 1 ? 30 : 29, monthBits, monthLengths, leapMonth: value & 0xf };
}

/**
 * One lunar year as the converter sees it. `months` are in calendar order, the leap month after its namesake.
 * A leap nibble of 13..15 (only in damaged five-digit codes) makes the converter walk months 13.. with an
 * undefined length; the decoder mirrors that: those months and everything after them start at NaN
 * (`invalidLeapNibble: true`).
 */
export function decodeYear(year, value = codeOf(year).value) {
    const f = splitCode(value);
    const jan1 = converterJdn(year, 1, 1);
    const tet = jan1 + f.tetOffset;
    const months = [];
    let start = tet;
    const last = Math.max(12, f.leapMonth);
    for (let m = 1; m <= last; m++) {
        const length = m <= 12 ? f.monthLengths[m - 1] : NaN;
        months.push({ month: m, leap: false, start, length });
        start += length;
        if (m === f.leapMonth) { months.push({ month: m, leap: true, start, length: f.leapLength }); start += f.leapLength; }
    }
    return { year, value, ...f, invalidLeapNibble: f.leapMonth > 12, jan1, tet, months, end: start, length: start - tet };
}

/** Days from the end of year Y's months to the next year's Tet (0 = continuous; null for 2199). */
export function continuityGap(year) {
    if (year >= LAST_YEAR) return null;
    return decodeYear(year + 1).tet - decodeYear(year).end;
}

/**
 * Lunar date of a converter day number, by the converter's lookup rule (lunar.js getLunarDate/findLunarDate):
 * take the lunar year equal to the civil year of the day, or the previous one when the day is before that
 * year's Tet; then the last month start on or before the day. Out of range gives zeros.
 */
export function lunarDateOfJdn(jdn) {
    if (jdn < FIRST_JDN || jdn > LAST_JDN) return { lunarDay: 0, lunarMonth: 0, lunarYear: 0, isLeapMonth: false };
    let y = decodeYear(jdnToConverterCivil(jdn).year);
    if (jdn < y.tet) y = decodeYear(y.year - 1);
    let i = y.months.length - 1;
    while (jdn < y.months[i].start) i--;
    const m = y.months[i];
    return { lunarDay: jdn - m.start + 1, lunarMonth: m.month, lunarYear: y.year, isLeapMonth: m.leap };
}

/** Day-by-day comparison with solarToLunar over lunar/civil years a..b (clipped to the converter range). */
export async function verifyRange(a = FIRST_YEAR, b = LAST_YEAR) {
    const { solarToLunar } = await import(pathToFileURL(LUNAR_JS).href);
    const from = Math.max(FIRST_JDN, converterJdn(a, 1, 1)), to = Math.min(LAST_JDN, converterJdn(b, 12, 31));
    const mismatches = [];
    let days = 0;
    for (let jdn = from; jdn <= to; jdn++) {
        const c = jdnToConverterCivil(jdn);
        const got = solarToLunar(c.day, c.month, c.year);
        const want = lunarDateOfJdn(jdn);
        days++;
        if (!['lunarDay', 'lunarMonth', 'lunarYear', 'isLeapMonth'].every(k => Object.is(got[k], want[k]))) {
            mismatches.push({ civil: iso(c), want, got: { lunarDay: got.lunarDay, lunarMonth: got.lunarMonth, lunarYear: got.lunarYear, isLeapMonth: got.isLeapMonth } });
        }
    }
    return { from: converterIso(from), to: converterIso(to), days, mismatches };
}

/** Row used by the CLI and the audit document. */
export function yearRow(year) {
    const c = codeOf(year), d = decodeYear(year);
    return {
        year, table: c.table, index: c.index, literal: c.literal, hexDigits: c.hexDigits,
        tetOffset: d.tetOffset, tetJdn: d.tet, tetCivil: converterIso(d.tet), tetGregorian: gregorianIso(d.tet),
        leapMonth: d.leapMonth || null, leapLength: d.leapMonth ? d.leapLength : null,
        monthLengths: d.monthLengths, yearLength: d.length, gapToNextTet: continuityGap(year),
        monthStarts: d.months.map(m => ({ month: m.month, leap: m.leap, startJdn: m.start, startGregorian: gregorianIso(m.start), length: m.length }))
    };
}

function formatRow(r) {
    const months = r.monthLengths.map(n => (n === 30 ? 'L' : 's')).join('');
    const leap = r.leapMonth ? `${r.leapMonth}(${r.leapLength})` : '-';
    const gap = r.gapToNextTet === null ? '' : (r.gapToNextTet === 0 ? 'ok' : `GAP ${r.gapToNextTet > 0 ? '+' : ''}${r.gapToNextTet}`);
    return [r.year, `${r.table}[${r.index}]`, r.literal.padEnd(8), String(r.tetOffset).padStart(2), r.tetCivil,
        r.tetGregorian, String(r.tetJdn), months, leap.padEnd(6), String(r.yearLength), gap].join('  ');
}

// ---- damaged five-digit codes (TK13..TK18) --------------------------------------------------------------
/** Codes written with five hex digits (one character short). */
export const damagedCodes = () => loadCodes().filter(c => c.hexDigits !== 6);
const DAMAGED = () => new Set(damagedCodes().map(c => c.year));
/** Repair hypothesis R1: the lost character is the last hex digit (the leap nibble); 0 is used as placeholder. */
export const repairedValue = year => (DAMAGED().has(year) ? codeOf(year).value * 16 : codeOf(year).value);
/** For each damaged code: continuity under R1 with nibble 0 ('continuous'), or a gap equal to its encoded leap length ('needs-leap'). */
export function damagedRepairVerdicts() {
    return damagedCodes().map(c => {
        const y = c.year, d = decodeYear(y, repairedValue(y));
        const prevGap = d.tet - decodeYear(y - 1, repairedValue(y - 1)).end;
        const nextGap = decodeYear(y + 1, repairedValue(y + 1)).tet - d.end;
        const verdict = prevGap === 0 && nextGap === 0 ? 'continuous' : prevGap === 0 && nextGap === d.leapLength ? 'needs-leap' : 'broken';
        return { year: y, literal: c.literal, repaired: `0x${repairedValue(y).toString(16)}`, tetGregorian: gregorianIso(d.tet), prevGap, nextGap, leapLength: d.leapLength, verdict };
    });
}

// ---- audit analyses (--audit TOPIC) ---------------------------------------------------------------------
// Astronomy for the audit comes from the independent oracle fixture (Meeus ch. 49 new moons, ch. 25 Sun,
// Espenak & Meeus 2006 Delta T); it is imported only here, never by the decoder or --verify. Before 1795 the
// fixture's Delta T is extended with the Espenak & Meeus (2006) polynomials for 1000-1795.
const ORACLE_PATH = join(HERE, '..', 'test', 'fixtures', 'independentLunisolar.mjs');
let O = null;
const deltaT = y => {
    if (y >= 1795 && y <= 2205) return O.deltaTSeconds(y);
    if (y >= 1700) { const t = y - 1700; return 8.83 + 0.1603 * t - 0.0059285 * t ** 2 + 0.00013336 * t ** 3 - t ** 4 / 1174000; }
    if (y >= 1600) { const t = y - 1600; return 120 - 0.9808 * t - 0.01532 * t ** 2 + t ** 3 / 7129; }
    const u = (y - 1000) / 100;
    return 1574.2 - 556.01 * u + 71.23472 * u ** 2 + 0.319781 * u ** 3 - 0.8503463 * u ** 4 - 0.005050998 * u ** 5 + 0.0083572073 * u ** 6;
};
const decYear = jd => 2000 + (jd - 2451545.0) / 365.25;
const toUt = jde => jde - deltaT(decYear(jde)) / 86400;
const jdOfGregorian = (y, m, d) => gregorianJdn(y, m, d) - 0.5;
function newMoons(jdFrom, jdTo) {
    const out = [];
    for (let k = Math.floor((decYear(jdFrom) - 2000) * 12.3685) - 2; ; k++) {
        const ut = toUt(O.trueNewMoonJde(k));
        if (ut < jdFrom) continue;
        if (ut > jdTo) break;
        out.push(ut);
    }
    return out;
}
function solveLongitude(deg, guess, lon) {
    let jde = guess;
    for (let i = 0; i < 60; i++) { const diff = ((deg - lon(jde) + 540) % 360) - 180; jde += diff * 365.2422 / 360; if (Math.abs(diff) < 1e-8) break; }
    return toUt(jde);
}
const meanSunLongitude = jde => { const T = (jde - 2451545) / 36525; return ((280.46646 + 36000.76983 * T + 0.0003032 * T * T) % 360 + 360) % 360; };
/** Principal terms (multiples of 30 deg): 'true' = apparent Sun (dingqi); 'mean' = mean Sun (pingqi), shifted by shiftHours. */
function principalTerms(y0, y1, model = 'true', shiftHours = 0) {
    const out = [];
    for (let y = y0; y <= y1; y++) for (let i = 0; i < 12; i++) {
        const deg = i * 30, guess = jdOfGregorian(y, 3, 20) + deg * 365.2422 / 360;
        out.push({ deg, ut: model === 'true' ? solveLongitude(deg, guess, O.solarApparentLongitude) : solveLongitude(deg, guess, meanSunLongitude) + shiftHours / 24 });
    }
    return out.sort((a, b) => a.ut - b.ut);
}
const localDay = (ut, hours) => Math.floor(ut + 0.5 + hours / 24);
const lastAtOrBefore = (arr, v) => { let lo = 0, hi = arr.length; while (lo < hi) { const m = (lo + hi) >> 1; if (arr[m] <= v) lo = m + 1; else hi = m; } return lo - 1; };
/** Number months from month-start days and principal-term days (the oracle's rule: month 11 holds the solstice,
 *  the first month without a principal term in a 13-month sui is leap). Returns Map lunarYear -> leap month. */
function leapMonthsFrom(starts, terms) {
    const sol = terms.filter(t => t.deg === 270).map(t => t.day), zq = terms.map(t => t.day).sort((a, b) => a - b);
    const has = (from, to) => { const i = lastAtOrBefore(zq, from - 1) + 1; return i < zq.length && zq[i] < to; };
    const leaps = new Map();
    for (let i = 0; i + 1 < sol.length; i++) {
        const a = lastAtOrBefore(starts, sol[i]), b = lastAtOrBefore(starts, sol[i + 1]);
        if (a < 0 || b + 1 >= starts.length || b - a !== 13) continue;
        let num = 11;
        const sYear = jdnToGregorian(sol[i]).year;
        for (let j = a + 1; j < b; j++) {
            if (!has(starts[j], starts[j + 1])) { leaps.set(num === 12 || num === 11 ? sYear : sYear + 1, num); break; }
            num = num === 12 ? 1 : num + 1;
        }
    }
    return leaps;
}
const tableMonths = (y0, y1, valueOf = repairedValue) => {
    const out = [];
    for (let y = Math.max(FIRST_YEAR, y0); y <= Math.min(LAST_YEAR, y1); y++) for (const m of decodeYear(y, valueOf(y)).months) if (Number.isFinite(m.start)) out.push({ ...m, lunarYear: y });
    return out;
};
/** Each table month start with its new moon (UT JD) and the UTC offsets [lo, hi) hours under which that new moon's local day is the start. */
function monthIntervals(y0, y1, valueOf = repairedValue) {
    const tm = tableMonths(y0, y1, valueOf);
    const nms = newMoons(tm[0].start - 40, tm.at(-1).start + 40);
    let i = 0;
    return tm.map(t => {
        const target = t.start - 7.75 / 24;
        while (i + 1 < nms.length && Math.abs(nms[i + 1] - target) < Math.abs(nms[i] - target)) i++;
        return { ...t, ut: nms[i], lo: 24 * (t.start - 0.5 - nms[i]), hi: 24 * (t.start + 0.5 - nms[i]) };
    });
}
const fitsAt = (m, h) => h >= m.lo && h < m.hi;
const hm = h => { const t = Math.round(Math.abs(h) * 60); return `${h < 0 ? '-' : ''}${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const utIso = ut => { const dn = Math.floor(ut + 0.5); const t = Math.round((ut + 0.5 - dn) * 1440); return `${gregorianIso(dn + (t === 1440 ? 1 : 0))}T${hm((t % 1440) / 60).padStart(5, '0')}Z`; };
function scan(ms, fromMin, toMin) {
    let best = Infinity, at = [];
    for (let min = fromMin; min <= toMin; min++) { const n = ms.filter(m => !fitsAt(m, min / 60)).length; if (n < best) { best = n; at = [min]; } else if (n === best) at.push(min); }
    return { best, from: at[0] / 60, to: at.at(-1) / 60, misses: h => ms.filter(m => !fitsAt(m, h)) };
}
const PERIODS = [[1200, 1280], [1281, 1367], [1368, 1644], [1645, 1741], [1742, 1812], [1800, 1812], [1813, 1899], [1900, 1928], [1929, 1967], [1968, 2199]];

const AUDITS = {
    damaged() {
        const v = damagedRepairVerdicts();
        console.log(`five-digit codes: ${v.length}; tables ${[...new Set(damagedCodes().map(c => c.table))].join(', ')}; indices ${[...new Set(damagedCodes().map(c => c.index))].join(', ')}`);
        for (const r of v) console.log(`  ${r.year} ${r.literal.padEnd(8)} -> ${r.repaired}  Tet ${r.tetGregorian} (Gregorian)  gaps prev ${r.prevGap} next ${r.nextGap}  ${r.verdict}${r.verdict === 'needs-leap' ? ` (leap length bit ${r.leapLength})` : ''}`);
        const counts = v.reduce((h, r) => ((h[r.verdict] = (h[r.verdict] || 0) + 1), h), {});
        console.log('R1 verdicts', JSON.stringify(counts));
        console.log('leap nibble > 12 (as stored):', loadCodes().filter(c => (c.value & 0xf) > 12).map(c => `${c.year}:${c.literal}`).join(' '));
        const gaps = []; for (let y = FIRST_YEAR; y < LAST_YEAR; y++) { const g = continuityGap(y); if (g !== 0) gaps.push(`${y}:${g}`); }
        console.log(`year junctions with a gap (as stored): ${gaps.length}: ${gaps.join(' ')}`);
        const rgaps = []; for (let y = FIRST_YEAR; y < LAST_YEAR; y++) { const g = decodeYear(y + 1, repairedValue(y + 1)).tet - decodeYear(y, repairedValue(y)).end; if (g !== 0 && !(DAMAGED().has(y) && g === decodeYear(y, repairedValue(y)).leapLength)) rgaps.push(`${y}:${g}`); }
        console.log(`junctions with a gap after R1 (excluding needs-leap): ${rgaps.join(' ') || 'none'}`);
        let nan = 0, over30 = 0; const nanYears = new Set(), overYears = new Set();
        for (let j = FIRST_JDN; j <= LAST_JDN; j++) { const r = lunarDateOfJdn(j); if (Number.isNaN(r.lunarDay)) { nan++; nanYears.add(r.lunarYear); } else if (r.lunarDay > 30) { over30++; overYears.add(r.lunarYear); } }
        console.log(`converter days with lunarDay NaN: ${nan} (lunar years ${[...nanYears].join(' ')}); days with lunarDay > 30: ${over30} (lunar years ${[...overYears].sort((a, b) => a - b).join(' ')})`);
    },
    meridian() {
        const all = monthIntervals(1200, 2199);
        console.log('Best fixed UTC offset per period (table month starts vs true new moons; misses = month starts not reproduced)');
        for (const [a, b] of PERIODS) {
            const ms = all.filter(m => m.lunarYear >= a && m.lunarYear <= b);
            const s = scan(ms, 0, 24 * 60);
            console.log(`  ${a}-${b}: n=${ms.length} best ${s.best} at UTC+${hm(s.from)}..+${hm(s.to)} | +7 ${s.misses(7).length} | Beijing LMT ${s.misses(O.BEIJING_LMT_HOURS).length} | +8 ${s.misses(8).length}`);
        }
        {
            const ms = all.filter(m => m.lunarYear >= 1281 && m.lunarYear <= 1581);
            const days = new Set(newMoons(ms[0].start - 60, ms.at(-1).start + 60).map(u => localDay(u, O.BEIJING_LMT_HOURS)));
            const julian = ms.filter(m => days.has(m.start)).length;
            const gregorian = ms.filter(m => days.has(m.start + gregorianJdn(m.lunarYear, 1, 1) - julianJdn(m.lunarYear, 1, 1))).length;
            console.log(`Offset base 1281-1581: month starts on a Beijing new-moon day with offsets from Julian 1 Jan ${julian}/${ms.length}, from Gregorian 1 Jan ${gregorian}/${ms.length}`);
        }
        console.log('Transition near Beijing LMT midnight: new moons binned by minutes from midnight; before/after = the table puts the month start on the earlier/later day');
        for (const [a, b] of [[1742, 1812], [1813, 1899], [1900, 1928], [1929, 1967], [1968, 2199]]) {
            const bins = {};
            for (const m of all.filter(m => m.lunarYear >= a && m.lunarYear <= b)) {
                const x = m.ut + 0.5 + O.BEIJING_LMT_HOURS / 24, day = Math.floor(x), min = (x - day) * 1440, rel = min >= 720 ? min - 1440 : min;
                if (Math.abs(rel) >= 60) continue;
                const after = rel < 0 ? m.start === day + 1 : m.start === day;
                (bins[Math.floor(rel / 10) * 10] ??= { before: 0, after: 0 })[after ? 'after' : 'before']++;
            }
            console.log(`  ${a}-${b}: ${Object.entries(bins).sort((p, q) => p[0] - q[0]).map(([k, v]) => `${k}..${+k + 10} ${v.before}/${v.after}`).join(' | ')}`);
        }
        const C = [['+7', 7], ['BJ', O.BEIJING_LMT_HOURS], ['+8', 8]];
        console.log('Lunar years by the set of conventions that reproduce every month start of the year');
        const sets = new Map();
        for (const m of all.filter(m => m.lunarYear >= 1800)) {
            const s = sets.get(m.lunarYear) ?? new Set(C.map(([n]) => n));
            for (const [n, h] of C) if (!fitsAt(m, h)) s.delete(n);
            sets.set(m.lunarYear, s);
        }
        for (const [a, b] of [[1800, 1812], [1813, 1899], [1900, 1928], [1929, 1967], [1968, 2199]]) {
            const count = {}, single = [];
            for (let y = a; y <= b; y++) { const k = [...sets.get(y)].join(',') || 'none'; count[k] = (count[k] || 0) + 1; if (sets.get(y).size <= 1) single.push(`${y}:${k}`); }
            console.log(`  ${a}-${b}: ${JSON.stringify(count)}${single.length <= 20 ? `  single/none: ${single.join(' ')}` : `  single/none: ${single.length} years`}`);
        }
        for (const [a, b] of [[1813, 1899], [1890, 1980]]) {
            console.log(`Discriminating month starts ${a}-${b} (not all three conventions fit; minutes = distance of the new moon from each local midnight)`);
            for (const m of all.filter(m => m.lunarYear >= a && m.lunarYear <= b)) {
                const f = C.filter(([, h]) => fitsAt(m, h)).map(([n]) => n);
                if (f.length === 3) continue;
                const dist = C.map(([n, h]) => { const x = m.ut + 0.5 + h / 24; const fr = x - Math.floor(x); return `${n} ${Math.round(Math.min(fr, 1 - fr) * 1440)}`; }).join(', ');
                console.log(`  ${m.lunarYear} ${m.leap ? 'L' : ''}${m.month} start ${gregorianIso(m.start)} new moon ${utIso(m.ut)} fits ${f.join(',') || 'none'} (${dist})`);
            }
        }
    },
    'oracle-margins'() {
        // The oracle's own buildCalendar (10 min new-moon and 30 min term margins) at fixed conventions.
        const events = O.computeEvents(1800, 2199);
        const periods = [[1800, 1812], [1813, 1899], [1900, 1928], [1929, 1967], [1968, 2199]];
        for (const [name, offset] of [['+7', 7], ['Beijing LMT', O.BEIJING_LMT_HOURS], ['+8', 8], ['H-MER', O.historicalMeridianHours]]) {
            const cal = O.buildCalendar(1800, 2199, { offset, events });
            const by = new Map(cal.years.map(y => [y.lunarYear, y]));
            const parts = periods.map(([a, b]) => {
                let n = 0, miss = 0; const list = [];
                for (let y = a; y <= b; y++) {
                    const o = by.get(y), om = new Map(o.months.map(m => [m.start, m]));
                    for (const m of decodeYear(y).months) {
                        const near = o.months.find(x => Math.abs(x.start - m.start) <= 2 && x.month === m.month && x.leap === m.leap) ?? o.months.find(x => Math.abs(x.start - m.start) <= 2);
                        if (near?.nearStart || o.nearBoundary.leap || o.nearBoundary.tet) continue;
                        n++; const s = om.get(m.start);
                        if (!s || s.month !== m.month || s.leap !== m.leap) { miss++; list.push(gregorianIso(m.start)); }
                    }
                }
                return `${a}-${b} ${miss}/${n}${list.length && list.length <= 8 ? ` [${list.join(' ')}]` : ''}`;
            });
            console.log(`${name.padEnd(11)} ${parts.join(' | ')}`);
        }
    },
    'leap-rule'() {
        console.log('Leap months implied by the TABLE month starts under a principal-term model, vs the table (years with a leap in either; damaged needs-leap years skipped)');
        const unknown = new Set(damagedRepairVerdicts().filter(r => r.verdict === 'needs-leap').map(r => r.year));
        const run = (a, b, model, h, shift = 0) => {
            const starts = [...new Set(tableMonths(a - 1, b + 1).map(t => t.start))].sort((x, y) => x - y);
            const terms = principalTerms(a - 2, b + 1, model, shift).map(t => ({ deg: t.deg, day: localDay(t.ut, h) }));
            const leaps = leapMonthsFrom(starts, terms);
            let n = 0, ok = 0; const bad = [];
            for (let y = a; y <= b; y++) { if (unknown.has(y)) continue; const t = decodeYear(y, repairedValue(y)).leapMonth || null, m = leaps.get(y) ?? null; if (t || m) { n++; if (t === m) ok++; else bad.push(`${y}:${t ?? '-'}/${m ?? '-'}`); } }
            return { ok, n, bad };
        };
        for (const [a, b] of [[1200, 1280], [1281, 1367], [1368, 1644], [1645, 1812], [1800, 1812], [1813, 1899], [1900, 1967], [1968, 2199]]) {
            const h = a >= 1968 ? 7 : a >= 1929 ? 8 : O.BEIJING_LMT_HOURS;
            const d = run(a, b, 'true', h), p0 = run(a, b, 'mean', h, 0), p3 = run(a, b, 'mean', h, 3);
            console.log(`  ${a}-${b} (terms at UTC+${hm(h)}): true terms ${d.ok}/${d.n} | mean terms ${p0.ok}/${p0.n} | mean terms +3 h ${p3.ok}/${p3.n}${p3.bad.length && p3.bad.length <= 12 ? `  [mean+3h misfits table/model: ${p3.bad.join(' ')}]` : ''}`);
        }
        console.log('Per year 1795-1825 (table / true terms / mean terms +3 h):');
        const d = run(1795, 1825, 'true', O.BEIJING_LMT_HOURS), p = run(1795, 1825, 'mean', O.BEIJING_LMT_HOURS, 3);
        const fmtBad = r => new Map(r.bad.map(s => s.split(':')).map(([y, v]) => [Number(y), v.split('/')[1]]));
        const db = fmtBad(d), pb = fmtBad(p);
        for (let y = 1795; y <= 1825; y++) { const t = decodeYear(y).leapMonth || '-'; const dv = db.get(y) ?? t, pv = pb.get(y) ?? t; if (t === '-' && dv === '-' && pv === '-') continue; console.log(`  ${y}: table ${t}  true ${dv}  mean ${pv}`); }
    },
    jinshuo() {
        console.log('New moons at 17:00-24:00 Beijing LMT: does the table start the month on that day or the next?');
        for (const [a, b] of [[1200, 1280], [1281, 1367], [1368, 1644]]) {
            const bins = {};
            for (const m of monthIntervals(a, b)) {
                const x = m.ut + 0.5 + O.BEIJING_LMT_HOURS / 24, day = Math.floor(x), hr = Math.floor((x - day) * 24);
                if (hr < 17) continue;
                const k = m.start === day ? 'same' : m.start === day + 1 ? 'next' : 'other';
                (bins[hr] ??= { same: 0, next: 0, other: 0 })[k]++;
            }
            console.log(`  ${a}-${b}: ${Object.entries(bins).map(([h, v]) => `${h}h same ${v.same} next ${v.next}${v.other ? ` other ${v.other}` : ''}`).join(' | ')}`);
        }
        console.log('  months 1278-1283 with a new moon after 17:00 Beijing LMT:');
        for (const m of monthIntervals(1278, 1283)) {
            const x = m.ut + 0.5 + O.BEIJING_LMT_HOURS / 24, day = Math.floor(x), hr = (x - day) * 24;
            if (hr >= 17) console.log(`    ${m.lunarYear} ${m.leap ? 'L' : ''}${m.month} new moon ${hm(hr)} Beijing -> table ${m.start === day ? 'same day' : 'next day'} (${gregorianIso(m.start)})`);
        }
    },
    hypotheses() {
        // Alternative day conventions for the 1813-1899 month starts (and 1929-1967 for the Vietnamese meridians).
        const eotMin = ut => { // equation of time, Meeus ch. 28 (Smart), apparent = mean + E
            const T = (ut - 2451545.0) / 36525, r = Math.PI / 180, L0 = (280.46646 + 36000.76983 * T) * r, M = (357.52911 + 35999.05029 * T) * r;
            const e = 0.016708634 - 0.000042037 * T, y = Math.tan((23.4392911 - 0.0130042 * T) * r / 2) ** 2;
            return (y * Math.sin(2 * L0) - 2 * e * Math.sin(M) + 4 * e * y * Math.sin(M) * Math.cos(2 * L0) - 0.5 * y * y * Math.sin(4 * L0) - 1.25 * e * e * Math.sin(2 * M)) / r * 4;
        };
        for (const [a, b] of [[1813, 1899], [1929, 1967]]) {
            const ms = monthIntervals(a, b);
            const apparent = ms.map(m => { const e = eotMin(m.ut) / 60; return { ...m, lo: m.lo - e, hi: m.hi - e }; });
            const s = scan(apparent, 6 * 60, 10 * 60);
            console.log(`${a}-${b}: n=${ms.length} | mean time: Hanoi 105°51' ${ms.filter(m => !fitsAt(m, (105 + 51 / 60) / 15)).length}, Hue 107°35' ${ms.filter(m => !fitsAt(m, (107 + 35 / 60) / 15)).length}, Beijing ${ms.filter(m => !fitsAt(m, O.BEIJING_LMT_HOURS)).length} | apparent time: Beijing ${s.misses(O.BEIJING_LMT_HOURS).length}, best ${s.best} at +${hm(s.from)}..+${hm(s.to)}`);
            if (a === 1813) {
                const meanNm = k => toUt(2451550.09766 + 29.530588861 * k + 0.00015437 * (k / 1236.85) ** 2);
                const k0 = Math.floor((decYear(ms[0].start) - 2000) * 12.3685) - 3, list = [];
                for (let k = k0; ; k++) { const u = meanNm(k); list.push(u); if (u > ms.at(-1).start + 2) break; }
                const onMean = ms.filter(m => { const u = list.reduce((p, q) => (Math.abs(q - m.start) < Math.abs(p - m.start) ? q : p)); return localDay(u, O.BEIJING_LMT_HOURS) === m.start; }).length;
                const onTrue = ms.filter(m => localDay(m.ut, O.BEIJING_LMT_HOURS) === m.start).length;
                let same = 0, next = 0;
                for (const m of ms) { const x = m.ut + 0.5 + O.BEIJING_LMT_HOURS / 24, day = Math.floor(x), h = (x - day) * 24; if (h >= 23 && h < 23 + 50 / 60) { if (m.start === day) same++; else next++; } }
                console.log(`  month starts on the Beijing new-moon day: true new moons ${onTrue}/${ms.length}, mean new moons ${onMean}/${ms.length}; new moons 23:00-23:50 Beijing: same day ${same}, next day ${next} (a 23:00 day start predicts all next day)`);
            }
        }
    },
    1925() {
        const encode = (y, months, nextTet) => {
            let bits = 0, leap = 0, leapLen = 29;
            months.forEach((m, i) => { const len = (i + 1 < months.length ? months[i + 1].start : nextTet) - m.start; if (m.leap) { leap = m.month; leapLen = len; } else bits |= (len === 30 ? 1 : 0) << (12 - m.month); });
            return ((months[0].start - converterJdn(y, 1, 1)) << 17) | ((leapLen === 30 ? 1 : 0) << 16) | (bits << 4) | leap;
        };
        const hex = v => `0x${v.toString(16)}`;
        for (const [name, offset] of [['UTC+7', 7], ['Beijing LMT', O.BEIJING_LMT_HOURS], ['UTC+8', 8]]) {
            const by = new Map(O.buildCalendar(1923, 1926, { offset }).years.map(y => [y.lunarYear, y]));
            console.log(`${name.padEnd(12)} ` + [1924, 1925].map(y => { const v = encode(y, by.get(y).months, by.get(y + 1).tet), t = codeOf(y).value; return `${y}: computed ${hex(v)} table ${hex(t)} xor ${hex(v ^ t)}`; }).join(' | '));
        }
        const nm = newMoons(converterJdn(1925, 1, 20), converterJdn(1925, 1, 28))[0];
        console.log(`new moon ${utIso(nm)}; the table's Tet day 1925-01-25 needs a UTC offset >= ${hm(24 * (converterJdn(1925, 1, 25) - 0.5 - nm))}`);
    }
};
export async function runAudit(topic) {
    if (!AUDITS[topic]) throw new Error(`unknown audit topic ${topic}; one of ${Object.keys(AUDITS).join(', ')}`);
    O ??= await import(pathToFileURL(ORACLE_PATH).href);
    AUDITS[topic]();
}

// ---- CLI ------------------------------------------------------------------------------------------------
async function main(argv) {
    const json = argv.includes('--json');
    const args = argv.filter(a => a !== '--json');
    const num = i => { const n = Number(args[i]); if (!Number.isInteger(n)) throw new Error(`expected a year, got ${args[i]}`); return n; };
    const clip = n => { if (n < FIRST_YEAR || n > LAST_YEAR) throw new Error(`year ${n} outside ${FIRST_YEAR}-${LAST_YEAR}`); return n; };
    if (args[0] === '--verify') {
        const a = args[1] ? clip(num(1)) : FIRST_YEAR, b = args[2] ? clip(num(2)) : LAST_YEAR;
        const r = await verifyRange(a, b);
        if (json) console.log(JSON.stringify(r, null, 1));
        else {
            console.log(`decoder vs solarToLunar, ${r.from} .. ${r.to} (converter civil days): ${r.days} days, ${r.mismatches.length} mismatches`);
            for (const m of r.mismatches.slice(0, 20)) console.log(JSON.stringify(m));
        }
        return r.mismatches.length === 0 ? 0 : 1;
    }
    if (args[0] === '--audit') { await runAudit(args[1]); return 0; }
    let years;
    if (args[0] === '--year') years = [clip(num(1))];
    else if (args[0] === '--range') { const a = clip(num(1)), b = clip(num(2)); years = []; for (let y = a; y <= b; y++) years.push(y); }
    else {
        console.error('usage: calendarTableDecode.mjs --year Y | --range A B [--json] | --verify [A B] | --audit damaged|meridian|oracle-margins|leap-rule|jinshuo|hypotheses|1925');
        return 2;
    }
    const rows = years.map(yearRow);
    if (json) { console.log(JSON.stringify(years.length === 1 ? rows[0] : rows, null, 1)); return 0; }
    console.log('year  entry     literal   off  Tet(civil)  Tet(Greg.)  TetJDN   months 1-12 (s=29 L=30)  leap    len  next');
    for (const r of rows) console.log(formatRow(r));
    if (years.length === 1) {
        const r = rows[0];
        console.log(`\nfields: offset ${r.tetOffset}, leap-length bit ${r.leapLength === 30 ? 1 : 0}, month bits ${r.monthLengths.map(n => (n === 30 ? 1 : 0)).join('')}, leap nibble ${r.leapMonth ?? 0}`);
        for (const m of r.monthStarts) console.log(`  ${m.leap ? 'leap ' : ''}month ${m.month}: ${m.startGregorian} (JDN ${m.startJdn}, Gregorian), ${m.length} days`);
    }
    return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    main(process.argv.slice(2)).then(code => { process.exitCode = code; }, err => { console.error(err.message); process.exitCode = 2; });
}
