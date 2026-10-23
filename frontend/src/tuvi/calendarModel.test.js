import { expect, it } from 'vitest';
import { mapCalendar } from './calendarModel';
const valid = { convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null };
it('displays the product convention without asserting historical verification', () => {
  expect(mapCalendar(valid)).toMatchObject({ status: 'computed', label: 'Lịch Việt Nam UTC+7 · quy ước ứng dụng' });
  expect(mapCalendar(valid).explanation).toContain('không khẳng định lịch sử dụng tại mọi địa phương');
});
it.each(['NEW_MOON_NEAR_LOCAL_MIDNIGHT', 'PRINCIPAL_TERM_NEAR_LOCAL_MIDNIGHT'])('maps the valid uncertainty reason %s', reason => {
  expect(mapCalendar({ ...valid, certainty: 'BOUNDARY_UNCERTAIN', reason })).toMatchObject({ status: 'uncertain', shortExplanation: 'Gần ranh giới lịch; kết quả âm lịch có độ bất định.' });
});
it.each([undefined, null, [], '', 1, true, {},
  { ...valid, convention: 'legacy-utc8' }, { ...valid, certainty: 'VERIFIED' },
  { ...valid, reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT' },
  { ...valid, certainty: 'BOUNDARY_UNCERTAIN', reason: null },
  { ...valid, certainty: 'BOUNDARY_UNCERTAIN', reason: 'PRIVATE_POISON' },
  { convention: valid.convention, certainty: 'COMPUTED' }, Object.create(valid),
  { ...valid, get certainty() { throw Error('getter must not run'); } }
])('fails closed for a synthetic malformed block %#', value => {
  expect(mapCalendar(value).status).toBe('unverified');
  expect(JSON.stringify(mapCalendar(value))).not.toMatch(/UTC\+7|PRIVATE_POISON|legacy-utc8|VERIFIED/);
});
it('whitelists only application-owned display strings and ignores extra private fields', () => {
  const result = mapCalendar({ ...valid, profile: 'PRIVATE_POISON', source: { locator: 'SECRET_LOCATOR' }, prose: 'UNRELEASED_TEXT' });
  expect(Object.keys(result).sort()).toEqual(['explanation', 'label', 'shortExplanation', 'status']);
  expect(JSON.stringify(result)).not.toMatch(/PRIVATE_POISON|SECRET_LOCATOR|UNRELEASED_TEXT/);
  expect(valid).toEqual({ convention: 'b3-vietnamese-utc7/v1', certainty: 'COMPUTED', reason: null });
});
