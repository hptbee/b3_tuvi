// A9 read-only runtime-impact measurement. Calls existing engine functions only; edits nothing.
// Drift guard: strict only while the recorded LF sha256 of each backend input matches; otherwise warn and exit 0.
// Output is deterministic JSON on stdout; DECISIONS.json records the numbers it printed.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../../..');
const PINS = {
    'backend/src/engine/lunar.js': 'b0eebeaed01abdf0e3808c36c17195bffa9794372af14a186b9a934c94a0d4dc',
    'backend/src/engine/tuviRules.mjs': '99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1',
    'backend/src/engine/schoolProfile.js': 'a828a2a63abd5ffb9b17fb84b07e5a339510205a4be41eab44fa763f76be6890',
    'backend/src/engine/hourBranch.js': 'c9e4c30c2939c64bdab3a98d378200f2be8ecbf801bb33446a74fc262827d625'
};
const sha = (p) => createHash('sha256').update(readFileSync(path.join(root, p), 'utf8').replace(/\r\n/g, '\n')).digest('hex');
const drift = Object.entries(PINS).filter(([p, h]) => sha(p) !== h).map(([p]) => p);
if (drift.length) {
    console.warn('WARN a9 counts.mjs: backend inputs changed since the recorded hashes (' + drift.join(', ') + '); measurement skipped, exit 0.');
    process.exit(0);
}
const { solarToLunar } = await import(pathToFileURL(path.join(root, 'backend/src/engine/lunar.js')).href);
const { calculateTuVi } = await import(pathToFileURL(path.join(root, 'backend/src/engine/tuviRules.mjs')).href);
const { hourBranchIndex } = await import(pathToFileURL(path.join(root, 'backend/src/engine/hourBranch.js')).href);

const Y0 = 1900, Y1 = 2100;
const DAY = 86400000;
const ymd = (ms) => { const d = new Date(ms); return [d.getUTCDate(), d.getUTCMonth() + 1, d.getUTCFullYear()]; };
const canIdx = (ly) => (((ly - 4) % 10) + 10) % 10;
const chiIdx = (ly) => (((ly - 4) % 12) + 12) % 12 + 1;
// The leap flag is echoed in the result; compare chart content only (placements, labels, anSaoMonth), not the echoed flag.
const chart = (can, chi, day, month, branch, gender, leap) => JSON.stringify({ ...calculateTuVi(can, chi, day, month, branch, gender, leap), isLeapMonth: null });

// Approximate the 立春 instant (apparent solar longitude 315 deg) and return its UTC+7 civil date as epoch ms at 00:00 UTC.
// Low precision (minutes); used only to size day windows, never as a calendar rule.
function lichunMs(year) {
    const jdOf = (ms) => ms / DAY + 2440587.5;
    const lon = (jd) => {
        const T = (jd - 2451545) / 36525;
        const L0 = 280.46646 + 36000.76983 * T;
        const M = (357.52911 + 35999.05029 * T) * Math.PI / 180;
        const C = (1.914602 - 0.004817 * T) * Math.sin(M) + 0.019993 * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
        const om = (125.04 - 1934.136 * T) * Math.PI / 180;
        return (((L0 + C - 0.00569 - 0.00478 * Math.sin(om)) % 360) + 360) % 360;
    };
    let lo = Date.UTC(year, 0, 30), hi = Date.UTC(year, 1, 8);
    for (let i = 0; i < 60; i++) {
        const mid = (lo + hi) / 2;
        if (lon(jdOf(mid)) >= 315) hi = mid; else lo = mid;
    }
    const [d, m, y] = ymd(hi + 7 * 3600000);
    return Date.UTC(y, m - 1, d);
}

const out = { range: [Y0, Y1], hoursPerDay: 12, genders: 2 };

// ---- TP-03 / HW3-C-10: Tet (engine) vs 立春 year for the birth-year stem/branch ----
let windowDays = 0, changed = 0, tested = 0, maxWin = 0, years = 0, tetAfter = 0, tetBefore = 0, same = 0;
for (let y = Y0; y <= Y1; y++) {
    const lc = lichunMs(y);
    let tet = null;
    for (let ms = Date.UTC(y, 0, 15); ms <= Date.UTC(y, 1, 25); ms += DAY) {
        const [d, m, yy] = ymd(ms); const l = solarToLunar(d, m, yy);
        if (l.lunarMonth === 1 && l.lunarDay === 1 && !l.isLeapMonth) { tet = ms; break; }
    }
    const lo = Math.min(tet, lc), hi = Math.max(tet, lc);
    years++; if (tet > lc) tetAfter++; else if (tet < lc) tetBefore++; else same++;
    maxWin = Math.max(maxWin, Math.round((hi - lo) / DAY));
    for (let ms = lo; ms < hi; ms += DAY) {
        const [d, m, yy] = ymd(ms); const l = solarToLunar(d, m, yy);
        windowDays++;
        const lichunYear = ms >= lc ? y : y - 1;
        for (let b = 1; b <= 12; b++) for (const g of [1, -1]) {
            tested++;
            if (chart(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, b, g, l.isLeapMonth)
                !== chart(canIdx(lichunYear), chiIdx(lichunYear), l.lunarDay, l.lunarMonth, b, g, l.isLeapMonth)) changed++;
        }
    }
}
const totalDays = Math.round((Date.UTC(Y1, 11, 31) - Date.UTC(Y0, 0, 1)) / DAY) + 1;
out.yearBoundary = { daysWhereEngineYearDiffersFromLichunYear: windowDays, totalDays, shareOfDays: +(windowDays / totalDays).toFixed(4),
    maxWindowDaysInAYear: maxWin, meanWindowDaysPerYear: +(windowDays / years).toFixed(2),
    yearsTetAfterLichun: tetAfter, yearsTetBeforeLichun: tetBefore, yearsSameDay: same,
    chartsTested: tested, chartsWithDifferentOutput: changed,
    lichunApproximation: 'low-precision solar longitude 315 deg, UTC+7 civil date; not a calendar source' };

// ---- TP-04 / HW3-C-05: leap-month day-15 rule vs alternatives (natal an-sao month) ----
let leapDays = 0, lt15 = 0, ge15 = 0, eq15 = 0, leapTested = 0, asNormal = 0, alwaysNext = 0, after15 = 0;
const leapMonths = new Set();
for (let ms = Date.UTC(Y0, 0, 1); ms <= Date.UTC(Y1, 11, 31); ms += DAY) {
    const [d, m, yy] = ymd(ms); const l = solarToLunar(d, m, yy);
    if (!l.isLeapMonth) continue;
    leapDays++; leapMonths.add(l.lunarYear + '-' + l.lunarMonth);
    if (l.lunarDay < 15) lt15++; else ge15++;
    if (l.lunarDay === 15) eq15++;
    const next = l.lunarMonth === 12 ? 1 : l.lunarMonth + 1;
    const strict = l.lunarDay > 15 ? next : l.lunarMonth;
    for (let b = 1; b <= 12; b++) for (const g of [1, -1]) {
        leapTested++;
        const cur = chart(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, b, g, true);
        if (cur !== chart(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, b, g, false)) asNormal++;
        if (cur !== chart(l.canIndex, l.chiIndex, l.lunarDay, next, b, g, false)) alwaysNext++;
        if (cur !== chart(l.canIndex, l.chiIndex, l.lunarDay, strict, b, g, false)) after15++;
    }
}
out.leapMonth = { leapMonthsInRange: leapMonths.size, leapDays, daysBeforeDay15: lt15, daysFromDay15: ge15, daysOnDay15: eq15,
    chartsTested: leapTested, differsIfLeapCountedAsNormalMonth: asNormal, differsIfAlwaysNextMonth: alwaysNext, differsIfSplitAfterDay15Only: after15 };

// ---- TP-05: 23:00-23:59 handling ----
let combos = 0, rollNext = 0, hoiPrev = 0;
const branch23 = hourBranchIndex(23);
for (let ms = Date.UTC(Y0, 0, 1); ms <= Date.UTC(Y1, 11, 30); ms += DAY) {
    const [d, m, yy] = ymd(ms); const l = solarToLunar(d, m, yy);
    const [d2, m2, y2] = ymd(ms + DAY); const n = solarToLunar(d2, m2, y2);
    for (const g of [1, -1]) {
        combos++;
        const cur = chart(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, branch23, g, l.isLeapMonth);
        if (cur !== chart(n.canIndex, n.chiIndex, n.lunarDay, n.lunarMonth, branch23, g, n.isLeapMonth)) rollNext++;
        if (cur !== chart(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, 12, g, l.isLeapMonth)) hoiPrev++;
    }
}
out.tyHour = { engineMapping: { hour23Branch: branch23, hour0Branch: hourBranchIndex(0), date: 'solar date as entered' },
    dateGenderCombosAtHour23: combos, differsIfHour23RollsToNextDay: rollNext, differsIfHour23IsHoiSameDate: hoiPrev };

// ---- Age: civil-year difference vs lunar-year difference, view date 1 July of the next civil year ----
let ageDiff = 0, ageN = 0;
for (let y = Y0; y < Y1; y++) {
    const vl = solarToLunar(1, 7, y + 1);
    for (let ms = Date.UTC(y, 0, 1); ms <= Date.UTC(y, 11, 31); ms += DAY) {
        const [d, m, yy] = ymd(ms); const l = solarToLunar(d, m, yy);
        ageN++;
        if (2 !== (vl.lunarYear - l.lunarYear + 1)) ageDiff++;
    }
}
out.ageDifference = { birthDatesCompared: ageN, viewDateRule: '1 July of the next civil year',
    civilYearCountDiffersFromLunarYearCount: ageDiff, share: +(ageDiff / ageN).toFixed(4) };

console.log(JSON.stringify(out, null, 2));
