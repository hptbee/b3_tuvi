import {
  STATE_TEXT, TIME_TEXT, rateLimitText, UNKNOWN_VALUE_TEXT, MATCH_STATUS_TEXT, FORMATION_CONDITION_TEXT,
  BREAKING_CONDITION_TEXT, enumText, palacePickText, sourceProfileText
} from './vocabulary.js';

it('keeps the five data states distinct', () => {
  const states = [STATE_TEXT.structural, STATE_TEXT.interpretationWithheld, STATE_TEXT.unsupported, STATE_TEXT.missing, STATE_TEXT.temporaryError];
  expect(new Set(states).size).toBe(5);
  expect(rateLimitText(4)).toContain('4 giây');
  expect(rateLimitText(0)).not.toMatch(/\d/);
});

it('maps known enum values and never returns an unknown raw value', () => {
  expect(enumText(MATCH_STATUS_TEXT, 'matched')).toBe('Có khớp cấu trúc');
  expect(enumText(FORMATION_CONDITION_TEXT, 'unknown')).toBe('Chưa xác định');
  expect(enumText(BREAKING_CONDITION_TEXT, 'not_implemented')).toBe('Chưa kiểm tra (chưa có công thức được duyệt)');
  for (const value of ['forged', 'constructor', 'toString', '__proto__', {}, 3]) {
    expect(enumText(BREAKING_CONDITION_TEXT, value)).toBe(UNKNOWN_VALUE_TEXT);
  }
  for (const value of [undefined, null, '']) expect(enumText(MATCH_STATUS_TEXT, value)).toBe(STATE_TEXT.missing);
});

it('starts a palace pick name with the palace label', () => {
  expect(palacePickText('Mệnh')).toBe('Mệnh: lời luận chưa được phát hành');
});

it('labels modern time controls without offering released interpretation', () => {
  expect(TIME_TEXT.modernConvention).toContain('quy ước phần mềm hiện đại');
  expect(TIME_TEXT.modernConvention).toContain('lời luận vận hạn chưa được phát hành');
  expect(new Set([TIME_TEXT.focusMinor, TIME_TEXT.focusMajor, TIME_TEXT.clearMinor, TIME_TEXT.clearMajor]).size).toBe(4);
});

it('names known source profiles and never echoes unrecognised identifiers', () => {
  expect(sourceProfileText('tan-bien')).toBe('Tử Vi Đẩu Số Tân Biên');
  expect(sourceProfileText('modern-108s')).toBe('Hồ sơ hiện đại 108 sao');
  for (const profile of ['PRIVATE', '__proto__', 'constructor', {}, null]) {
    expect(sourceProfileText(profile)).toBe('Hồ sơ chưa có tên hiển thị');
  }
});
