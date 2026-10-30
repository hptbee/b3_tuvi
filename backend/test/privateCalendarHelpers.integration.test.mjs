import assert from 'node:assert/strict';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import { b3TetDate } from '../src/calendar/b3TetDate.js';
import { alternativeNatalMenh as menh } from '../src/time/alternativeNatalMenh.js';

// Exercise the helpers across canonical calendar boundaries, including a leap-month split and uncertain dates.
const options = { leapMonth: 'DAY15_SPLIT', dayRollover: 'MIDNIGHT' };
for (const [date, expectedLunar, expectedBranch] of [
    [{ year: 2020, month: 6, day: 5 }, [4, 14, true], 1],
    [{ year: 2020, month: 6, day: 6 }, [4, 15, true], 2],
    [{ year: 2020, month: 6, day: 7 }, [4, 16, true], 2]
]) {
    const lunar = convertB3(date).lunar;
    assert.deepEqual([lunar.lunarMonth, lunar.lunarDay, lunar.isLeapMonth], expectedLunar);
    assert.equal(menh({ date, hour: 8, ...options }).branch, expectedBranch);
    assert.equal(menh({ date, hour: 8, ...options, leapMonth: 'OPPOSITE_DAY15_SPLIT' }).branch, expectedBranch === 1 ? 2 : 1);
}
// Independently pinned lunar dates: 2024-02-10 is 1/1, 2024-03-09 is 29/1,
// and 2024-03-10 is 1/2. Tý at 23 advances only the latter across a month.
const ty = { hour: 23, ...options };
assert.equal(menh({ date: { year: 2024, month: 2, day: 10 }, ...ty }).branch, 2);
assert.equal(menh({ date: { year: 2024, month: 2, day: 10 }, ...ty, dayRollover: 'TY_23' }).branch, 2);
assert.equal(menh({ date: { year: 2024, month: 3, day: 9 }, ...ty }).branch, 2);
assert.equal(menh({ date: { year: 2024, month: 3, day: 9 }, ...ty, dayRollover: 'TY_23' }).branch, 3);
assert.equal(menh({ date: { year: 2024, month: 2, day: 10 }, hour: 22, ...options }).branch, 3);
assert.equal(menh({ date: { year: 1960, month: 1, day: 1 }, hour: 0, ...options }).ok, true);
const uncertain = menh({ date: { year: 1967, month: 7, day: 20 }, hour: 12, ...options });
assert.equal(uncertain.calendar.original.certainty, 'BOUNDARY_UNCERTAIN');
assert.equal(uncertain.calendar.effective.certainty, 'BOUNDARY_UNCERTAIN');
for (const year of [1960, 1985, 2024, 2175, 2199]) {
    const result = b3TetDate(year);
    const at = convertB3(result.date);
    assert.deepEqual([at.lunar.lunarYear, at.lunar.lunarMonth, at.lunar.lunarDay, at.lunar.isLeapMonth], [year, 1, 1, false]);
    assert.deepEqual(result.calendar.tet, at.calendar);
}
console.log('private helpers preserve B3 calendar boundary evidence');
