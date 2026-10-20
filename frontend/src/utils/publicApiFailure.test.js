import { publicApiFailure } from './publicApiFailure';
it('distinguishes the exact withheld contract from other forbidden responses', () => {
  expect(publicApiFailure({ status: 403 }, { code: 'INTERPRETATION_WITHHELD' }).kind).toBe('withheld');
  expect(publicApiFailure({ status: 403 }, { error: 'PRIVATE' }).kind).toBe('error');
  expect(publicApiFailure({ status: 500 }, { error: 'PRIVATE' }).message).not.toContain('PRIVATE');
});
it.each(['-1', 'Infinity', '99999', 'PRIVATE', '0', null])('does not render an unsafe retry header %s', value => {
  const result = publicApiFailure({ status: 429, headers: { get: () => value } });
  expect(result.message).toBe('Too many requests. Please wait before trying again.');
});
