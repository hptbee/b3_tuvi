import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alternativeNatalMenh as menh } from '../src/time/alternativeNatalMenh.js';
import { b3TetDate } from '../src/calendar/b3TetDate.js';
import { assembleWith, isoOf } from './fixtures/b3Utc7References.mjs';

// Independent published-DE441-derived month starts; future Delta T is predicted, not observed.
const referenceMonths = assembleWith();
for (let year = 1960; year <= 2199; year++) {
    const ref = referenceMonths.find(m => m.lunarYear === year && m.month === 1 && !m.leap);
    assert.ok(ref, `missing reference ${year}`);
    const result = b3TetDate(year);
    assert.equal(result.ok, true, String(year));
    const iso = `${year}-${String(result.date.month).padStart(2, '0')}-${String(result.date.day).padStart(2, '0')}`;
    assert.equal(iso, isoOf(ref.start), String(year));
    assert.ok(iso.slice(5) >= '01-21' && iso.slice(5) <= '02-20');
    assert.deepEqual(result, b3TetDate(year));
}
assert.deepEqual(b3TetDate(1985).date, { year: 1985, month: 1, day: 21 });
assert.equal(b3TetDate(2175).calendar.tet.certainty, 'BOUNDARY_UNCERTAIN');
for (const year of [undefined, null, '2024', 2024.5, NaN, Infinity]) assert.equal(b3TetDate(year).code, 'INVALID_YEAR');
for (const year of [1959, 2200, 0]) assert.equal(b3TetDate(year).code, 'YEAR_OUT_OF_SUPPORTED_RANGE');

const scenarios = JSON.parse(readFileSync(new URL('../../docs/knowledge/research/v3-m7-t01-contract-readiness/scenarios.json', import.meta.url)));
for (const [id, leapMonth, dayRollover, convention] of [
    ['S-P06', 'OPPOSITE_DAY15_SPLIT', 'MIDNIGHT', 'NATAL_LEAP_MONTH_CONVENTION'],
    ['S-N07', 'OPPOSITE_DAY15_SPLIT', 'MIDNIGHT', 'NATAL_LEAP_MONTH_CONVENTION'],
    ['S-P07', 'DAY15_SPLIT', 'TY_23', 'NATAL_YEAR_TY_ROLLOVER_CONVENTION'],
    ['S-N08', 'DAY15_SPLIT', 'TY_23', 'NATAL_YEAR_TY_ROLLOVER_CONVENTION']
]) {
    const s = scenarios.scenarios.find(row => row.id === id);
    const { year, month, day, hour } = s.natal;
    const input = { date: { year, month, day }, hour, leapMonth, dayRollover };
    const before = structuredClone(input);
    assert.equal(menh(input).branch, s.independent.alternativeMenh[convention], id);
    assert.deepEqual(input, before);
    assert.deepEqual(menh(input), menh(input));
    assert.equal(menh({ ...input, leapMonth: 'DAY15_SPLIT', dayRollover: 'MIDNIGHT' }).branch, s.independent.menhBranch);
}
// Independent An Mệnh arithmetic: Dần for month 1 at Tý, advance per month and retreat per hour branch.
assert.equal(menh({ date: { year: 2024, month: 2, day: 10 }, hour: 0, leapMonth: 'OPPOSITE_DAY15_SPLIT', dayRollover: 'TY_23' }).branch, 2);
assert.equal(menh({ date: { year: 2024, month: 2, day: 10 }, hour: 2, leapMonth: 'DAY15_SPLIT', dayRollover: 'MIDNIGHT' }).branch, 1);
assert.equal(menh(null).code, 'INVALID_INPUT');
assert.equal(menh().code, 'INVALID_INPUT');
assert.equal(menh({ hour: 0, leapMonth: 'DAY15_SPLIT', dayRollover: 'MIDNIGHT' }).code, 'INVALID_DATE');
assert.equal(menh({ date: { year: 2024, month: 2, day: 10 }, leapMonth: 'DAY15_SPLIT', dayRollover: 'MIDNIGHT' }).code, 'INVALID_INPUT');
for (const bad of [{ hour: 24 }, { hour: '23' }, { leapMonth: 'INVALID' }, { dayRollover: null }]) {
    const input = { date: { year: 2024, month: 2, day: 9 }, hour: 23, leapMonth: 'DAY15_SPLIT', dayRollover: 'MIDNIGHT', ...bad };
    if (Object.keys(bad).length) assert.equal(menh(input).ok, false);
}
assert.equal(menh({ date: { year: 2024, month: 2, day: 30 }, hour: 23, leapMonth: 'DAY15_SPLIT', dayRollover: 'TY_23' }).code, 'INVALID_DATE');
assert.equal(menh({ date: { year: 2199, month: 12, day: 31 }, hour: 23, leapMonth: 'DAY15_SPLIT', dayRollover: 'TY_23' }).code, 'DATE_OUT_OF_SUPPORTED_RANGE');
console.log('private calendar helpers: independent scenarios and DE441 Tết references pass');
