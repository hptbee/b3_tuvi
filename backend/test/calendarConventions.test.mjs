// Pins CURRENT engine calendar conventions (E-08). These are engine conventions, not verified classical rules.
// Doc: docs/tuvi/ENGINE_CALENDAR_CONVENTIONS.md
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { solarToLunar } from '../src/engine/lunar.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculateTuVi, resolveAnSaoMonth } from '../src/engine/tuviRules.mjs';
import { DEFAULT_SCHOOL, resolveSchool } from '../src/engine/schoolProfile.js';
import { validateChartInput } from '../src/engine/chartInput.js';
import { createFortuneTimeContext } from '../src/time/timeContext.js';
import { modernMajorPeriod, validateMajorPeriod, MODERN_MAJOR_PROFILE } from '../src/time/modernMajor.js';
import { modernMinorBranch } from '../src/time/modernMinor.js';
import { chartForDate, contextOptions } from './fixtures/timeContextChart.mjs';

// Same wiring as POST /generate (routes/chartRoutes.js): lunar date from the entered solar date, branch from clock hour.
const chartAt = (day, month, year, hour, gender = 1, school = DEFAULT_SCHOOL) => {
    const l = solarToLunar(day, month, year);
    return { l, t: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(hour), gender, l.isLeapMonth, school) };
};
const json = (v) => JSON.stringify(v);

test('1. leap month: day < 15 keeps the month number, day >= 15 uses the next month (12 wraps to 1)', () => {
    // 2023 has a leap month 2 (solar 22 Mar - 19 Apr 2023); 4 Apr = leap 2/14, 5 Apr = leap 2/15, 6 Apr = leap 2/16.
    const d14 = solarToLunar(4, 4, 2023), d15 = solarToLunar(5, 4, 2023), d16 = solarToLunar(6, 4, 2023);
    for (const [l, day] of [[d14, 14], [d15, 15], [d16, 16]]) {
        assert.equal(l.isLeapMonth, true); assert.equal(l.lunarMonth, 2); assert.equal(l.lunarDay, day);
    }
    assert.equal(chartAt(4, 4, 2023, 5).t.anSaoMonth, 2);
    assert.equal(chartAt(5, 4, 2023, 5).t.anSaoMonth, 3);
    assert.equal(chartAt(6, 4, 2023, 5).t.anSaoMonth, 3);
    assert.equal(resolveAnSaoMonth(2, 14, true), 2); assert.equal(resolveAnSaoMonth(2, 15, true), 3);
    assert.equal(resolveAnSaoMonth(12, 14, true), 12); assert.equal(resolveAnSaoMonth(12, 15, true), 1);
    // Ordinary months are never shifted, whatever the day.
    for (const day of [1, 14, 15, 16, 30]) assert.equal(resolveAnSaoMonth(7, day, false), 7);
    // Leap status comes from the calendar table, not user input; the ordinary month 2 is not leap.
    assert.equal(solarToLunar(21, 3, 2023).isLeapMonth, false);
    assert.equal(solarToLunar(22, 3, 2023).isLeapMonth, true);
    // The chart echoes the flag; isLeapMonth defaults to false in calculateTuVi.
    assert.equal(chartAt(5, 4, 2023, 5).t.isLeapMonth, true);
    assert.equal(calculateTuVi(0, 1, 15, 2, 1, 1).isLeapMonth, false);
});

test('2. Ty hour: clock hours 23 and 0 are both branch 1; the solar date is kept as entered', () => {
    // 22:59 -> Hoi (12); 23:00, 23:59, 00:00, 00:59 -> Ty (1); 01:00 -> Suu (2). Engine input is the integer clock hour only.
    assert.deepEqual([22, 23, 0, 1, 2, 21].map(hourBranchIndex), [12, 1, 1, 2, 2, 12]);
    assert.deepEqual([10, 11, 12].map(hourBranchIndex), [6, 7, 7]);
    // Same entered date, hour 23 vs 0: identical chart (no day change at 23:00).
    assert.equal(json(chartAt(5, 4, 2023, 23).t), json(chartAt(5, 4, 2023, 0).t));
    // The lunar date used for hour 23 is that of the entered solar date, not the following day.
    assert.equal(json(chartAt(5, 4, 2023, 23).l), json(solarToLunar(5, 4, 2023)));
    assert.notEqual(json(chartAt(5, 4, 2023, 23).l), json(solarToLunar(6, 4, 2023)));
    // Hour 22 (Hoi) differs from hour 23 (Ty).
    assert.notEqual(chartAt(5, 4, 2023, 22).t.menh, chartAt(5, 4, 2023, 23).t.menh);
    // Input form: integer 0-23 only; 24, -1 and non-integers are rejected before the engine.
    const ok = (hour) => validateChartInput({ day: 5, month: 4, year: 2023, hour, gender: 1 }).ok;
    assert.deepEqual([0, 23].map(ok), [true, true]);
    assert.deepEqual([-1, 24, 23.5, '23:30'].map(ok), [false, false, false, false]);
});

test('3. year boundary: the lunar year (and Can Chi) changes at Tet, not at 1 Jan or Lap Xuan', () => {
    const before = solarToLunar(21, 1, 2023), tet = solarToLunar(22, 1, 2023);
    assert.deepEqual([before.lunarYear, before.lunarMonth, before.lunarDay, before.canName, before.chiName], [2022, 12, 30, 'Nhâm', 'Dần']);
    assert.deepEqual([tet.lunarYear, tet.lunarMonth, tet.lunarDay, tet.canName, tet.chiName], [2023, 1, 1, 'Quý', 'Mão']);
    assert.equal(solarToLunar(1, 1, 2023).lunarYear, 2022); // 1 Jan is still the previous lunar year
    assert.equal(solarToLunar(4, 2, 2023).lunarYear, 2023); // around Lap Xuan (4 Feb) nothing changes
    assert.deepEqual([before.canIndex, before.chiIndex, tet.canIndex, tet.chiIndex], [8, 3, 9, 4]);
    // The year stem/branch feeds the chart, so the two days one calendar day apart give different charts.
    assert.notEqual(json(chartAt(21, 1, 2023, 5).t.boxes), json(chartAt(22, 1, 2023, 5).t.boxes));
});

test('4. nominal age: the engine derives none; a caller-supplied integer is used as is (ranges are pinned)', () => {
    const chart = chartForDate();
    const ctx = (age) => { const o = contextOptions(); o.view.nominalAge = age; return createFortuneTimeContext(chart, o); };
    for (const age of [1, 125]) { const c = ctx(age); assert.equal(c.status, 'SUPPORTED'); assert.equal(c.view.nominalAge, age); assert.equal(c.derived.age, null); }
    for (const age of [0, 126, 1.5]) { const c = ctx(age); assert.equal(c.status, 'INVALID_INPUT'); assert.ok(c.reasons.includes('INVALID_NOMINAL_AGE')); }
    // No supplied age: stays null even when a full view date is given.
    const o = contextOptions(); o.view.date = { day: 1, month: 7, year: 2024 };
    const noAge = createFortuneTimeContext(chart, o);
    assert.equal(noAge.view.nominalAge, null); assert.equal(noAge.derived.age, null);
    assert.equal(noAge.provenance.ageOrigin, 'not_supplied');
    // Major (Dai han): age 1-125; first decade starts at the Cuc number (here 4).
    assert.equal(validateMajorPeriod({ profile: MODERN_MAJOR_PROFILE, nominalAge: 125 }), true);
    assert.equal(validateMajorPeriod({ profile: MODERN_MAJOR_PROFILE, nominalAge: 126 }), false);
    assert.equal(validateMajorPeriod({ profile: MODERN_MAJOR_PROFILE, nominalAge: 0 }), false);
    const major = (nominalAge) => modernMajorPeriod({ menhBranchId: 1, cucNumber: 4, birthYearBranch: 'Dần', gender: 1, nominalAge });
    assert.deepEqual(major(3), { reason: 'before_first_period' });
    assert.deepEqual([major(4).decadeStartAge, major(13).decadeStartAge, major(14).decadeStartAge], [4, 4, 14]);
    // Minor (Tieu han): age 1-120.
    const minor = (nominalAge) => modernMinorBranch({ birthYearBranch: 'Dần', gender: 1, nominalAge });
    assert.deepEqual([0, 1, 120, 121].map(minor), [null, 'Thìn', 'Mão', null]);
});

test('5. lunar conversion range and timezone: 31 Jan 1200 .. 31 Dec 2199, civil date arithmetic with no timezone', () => {
    const empty = (l) => [l.lunarDay, l.lunarMonth, l.lunarYear, l.isLeapMonth];
    assert.deepEqual(empty(solarToLunar(31, 12, 1199)), [0, 0, 0, false]);
    assert.deepEqual(empty(solarToLunar(1, 1, 1200)), [0, 0, 0, false]); // year 1200 is accepted, but its first 30 days have no lunar date
    assert.deepEqual(empty(solarToLunar(30, 1, 1200)), [0, 0, 0, false]);
    const first = solarToLunar(31, 1, 1200); assert.deepEqual([first.lunarYear, first.lunarMonth, first.lunarDay], [1200, 1, 14]);
    const last = solarToLunar(31, 12, 2199); assert.deepEqual([last.lunarYear, last.lunarMonth, last.lunarDay], [2199, 11, 14]);
    assert.deepEqual(empty(solarToLunar(1, 1, 2200)), [0, 0, 0, false]);
    // The converter's own range is unchanged above. The route's input gate (Calendar V4) rejects birth years outside 1960..2199
    // (the converter would answer 1200..1959) and impossible dates.
    const v = (year) => validateChartInput({ day: 15, month: 6, year, hour: 5, gender: 1 });
    assert.equal(v(1199).ok, false); assert.equal(v(2200).ok, false);
    assert.equal(v(1200).ok, false); assert.equal(v(1959).ok, false);
    assert.equal(v(1960).ok, true); assert.equal(v(2199).ok, true);
    assert.equal(validateChartInput({ day: 30, month: 2, year: 2000, hour: 5, gender: 1 }).ok, false);
    // solarToLunar takes (day, month, year) only: no timezone parameter; the time context only requires the Vietnam label.
    assert.equal(solarToLunar.length, 3);
    const o = contextOptions(); o.view.timezone = 'UTC';
    const c = createFortuneTimeContext(chartForDate(), o);
    assert.equal(c.status, 'UNSUPPORTED_CONVENTION'); assert.ok(c.reasons.includes('UNSUPPORTED_TIMEZONE'));
    assert.equal(createFortuneTimeContext(chartForDate(), contextOptions()).status, 'SUPPORTED'); // Asia/Ho_Chi_Minh
});

test('6. DEFAULT_SCHOOL: exactly 3 of 10 option keys change calculateTuVi output; 7 are descriptive only', () => {
    const optionKeys = Object.keys(DEFAULT_SCHOOL).filter((k) => !['id', 'label'].includes(k)).sort();
    assert.equal(optionKeys.length, 10);
    assert.deepEqual(resolveSchool(), DEFAULT_SCHOOL);
    const sample = [];
    for (let can = 0; can < 10; can += 1) for (let chi = 1; chi <= 12; chi += 1) {
        if ((chi - 1) % 2 !== can % 2) continue;
        for (const [day, month, hour, gender, leap] of [[1, 1, 1, 0, false], [16, 7, 7, 1, true], [14, 2, 12, 1, true], [15, 12, 3, 0, true]]) sample.push([can, chi, day, month, hour, gender, leap]);
    }
    const run = (school) => sample.map((a) => json(calculateTuVi(...a, school)));
    const base = run(DEFAULT_SCHOOL);
    const alternative = { chuMenhBy: 'menhChi', vanTinhNham: 'dau', leapMonth: 'ordinary', tyHour: 'nextDay', chuThanNgo: 'Hỏa Tinh', ducBy: 'month', phaToaiBy: 'other', duongPhuBy: 'other', thienThuongSwap: true, luuHaTable: 'b3-legacy-initial' };
    assert.deepEqual(Object.keys(alternative).sort(), optionKeys);
    const wired = optionKeys.filter((k) => run({ ...DEFAULT_SCHOOL, [k]: alternative[k] }).some((r, i) => r !== base[i]));
    assert.deepEqual(wired, ['chuMenhBy', 'luuHaTable', 'vanTinhNham']);
    for (const k of ['leapMonth', 'tyHour']) assert.deepEqual(run({ ...DEFAULT_SCHOOL, [k]: alternative[k] }), base);
    assert.equal(DEFAULT_SCHOOL.leapMonth, 'day15'); assert.equal(DEFAULT_SCHOOL.tyHour, 'keepSolarDate');
});
