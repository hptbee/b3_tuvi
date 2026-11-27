import { describe, expect, it } from 'vitest';
import { DEFAULT_BIRTH_INPUT, EMPTY_BIRTH_INPUT, readBirthInput, hasBirthQuery, birthQueryIssue, validateBirthInput, birthQuery, BIRTH_RANGE_ERROR } from './birthInput';

const complete = 'day=31&month=1&year=1960&hour=23&gender=-1';

describe('public Gregorian input boundary (synthetic contract fixtures)', () => {
  it.each([
    [1, 1, 1960], [29, 2, 1960], [29, 2, 2000], [31, 12, 2199]
  ])('accepts supported date parts %s/%s/%s', (day, month, year) => {
    expect(validateBirthInput({ ...DEFAULT_BIRTH_INPUT, day, month, year })).toBeNull();
  });
  it.each([
    [31, 12, 1959, 'year'], [1, 1, 1200, 'year'], [29, 2, 2100, 'day'], [31, 4, 2000, 'day'],
    [31, 12, 1199, 'year'], [1, 1, 2200, 'year'], [1, 13, 2000, 'month'], [0, 1, 2000, 'day']
  ])('rejects unsupported/impossible date %s/%s/%s without normalization', (day, month, year, field) => {
    expect(validateBirthInput({ ...DEFAULT_BIRTH_INPUT, day, month, year })?.field).toBe(field);
  });
  it.each([1959, 2200])('owns the range message for year %s', year => {
    expect(validateBirthInput({ ...DEFAULT_BIRTH_INPUT, year })).toEqual({ field: 'year', message: BIRTH_RANGE_ERROR });
  });
  it.each([NaN, Infinity, 1960.5, '1960'])('rejects non-integer year %j without coercion', year => {
    expect(validateBirthInput({ ...DEFAULT_BIRTH_INPUT, year })?.field).toBe('year');
  });
  it.each(['day', 'month', 'year', 'hour', 'gender'])('identifies missing %s before coercion', field => {
    expect(validateBirthInput({ ...DEFAULT_BIRTH_INPUT, [field]: '' })).toMatchObject({ field, message: expect.stringMatching(/Vui lòng/) });
  });
  it.each(['', '1e1', '1.0', '0x10', 'NaN', 'Infinity', 'true', ' '])('rejects explicitly malformed hour %j rather than converting it', raw => {
    const params = new URLSearchParams(complete); params.set('hour', raw);
    expect(birthQueryIssue(params)).toMatchObject({ field: 'hour' });
  });
  it.each(['hour', 'gender'])('requires explicit confirmation when a legacy link omits %s', field => {
    const params = new URLSearchParams(complete); params.delete(field);
    expect(birthQueryIssue(params)).toMatchObject({ field, message: expect.stringMatching(/Liên kết thiếu/) });
    expect(readBirthInput(params)[field]).toBe(DEFAULT_BIRTH_INPUT[field]);
  });
  it.each(['calendar', 'calendarMode', 'dateType', 'isLunar', 'isLeapMonth', 'leapMonth'])('rejects unsupported link option %s instead of ignoring its meaning', field => {
    expect(birthQueryIssue(new URLSearchParams(`${complete}&${field}=true`))).toMatchObject({ field: 'calendar' });
  });
  it('starts fresh forms empty while keeping an optional name and ignoring unrelated query parameters', () => {
    expect(readBirthInput(new URLSearchParams())).toEqual(EMPTY_BIRTH_INPUT);
    expect(readBirthInput(new URLSearchParams('utm_source=test&name=An'))).toEqual({ ...EMPTY_BIRTH_INPUT, name: 'An' });
  });
  it('retains explicitly supplied hour and gender without filling missing dates', () => {
    const params = new URLSearchParams('name=An&hour=0&gender=-1');
    expect(hasBirthQuery(params)).toBe(false);
    expect(readBirthInput(params)).toEqual({ ...EMPTY_BIRTH_INPUT, name: 'An', hour: 0, gender: -1 });
    expect(readBirthInput(new URLSearchParams('hour=1e1&gender= '))).toEqual({ ...EMPTY_BIRTH_INPUT, hour: '1e1', gender: ' ' });
  });
  it('retains calendar-only link defaults for explicit confirmation', () => {
    const params = new URLSearchParams('calendar=lunar');
    expect(readBirthInput(params)).toEqual(DEFAULT_BIRTH_INPUT);
    expect(birthQueryIssue(params)).toMatchObject({ field: 'calendar' });
  });
  it('does not fill an absent date component in a partial link', () => {
    const params = new URLSearchParams('day=1&year=1990&hour=0&gender=1');
    expect(hasBirthQuery(params)).toBe(true);
    expect(readBirthInput(params).month).toBe('');
    expect(birthQueryIssue(params)).toMatchObject({ field: 'month' });
    expect(hasBirthQuery(new URLSearchParams())).toBe(false);
  });
  it('serializes only six numeric contract fields with no calendar or timezone conversion', () => {
    const input = { name: 'An', day: 31, month: 1, year: 1960, hour: 23, gender: -1, calendar: 'lunar', isLeapMonth: true };
    const query = birthQuery(input);
    expect(query.toString()).toBe('name=An&day=31&month=1&year=1960&hour=23&gender=-1');
    expect(readBirthInput(query)).toEqual({ name: 'An', day: 31, month: 1, year: 1960, hour: 23, gender: -1 });
    expect(birthQueryIssue(query)).toBeNull();
    expect(EMPTY_BIRTH_INPUT).toEqual({ name: '', day: '', month: '', year: '', hour: '', gender: '' });
  });
});
