import { publicApiFailure, WITHHELD_MESSAGE } from './publicApiFailure';
import { STATE_TEXT, rateLimitText } from '../tuvi/vocabulary.js';

it('distinguishes the exact withheld contract from other forbidden responses', () => {
  const withheld = publicApiFailure({ status: 403 }, { code: 'INTERPRETATION_WITHHELD', error: 'PRIVATE' });
  expect(withheld).toEqual({ kind: 'withheld', message: WITHHELD_MESSAGE });
  expect(withheld.message).toBe(STATE_TEXT.interpretationWithheldLong);
  expect(publicApiFailure({ status: 403 }, { error: 'PRIVATE' }).kind).toBe('error');
  const generic = publicApiFailure({ status: 500 }, { error: 'PRIVATE' });
  expect(generic).toEqual({ kind: 'error', message: 'Chưa tải được thông tin. Vui lòng thử lại.' });
  expect(generic.message).not.toContain('PRIVATE');
});
it.each(['1', '3600'])('shows a bounded retry hint for Retry-After %s', value => {
  const result = publicApiFailure({ status: 429, headers: { get: () => value } }, { error: 'PRIVATE' });
  expect(result).toEqual({ kind: 'error', message: `Bạn gửi yêu cầu quá nhanh. Vui lòng chờ ${value} giây rồi thử lại.` });
});
it.each(['-1', 'Infinity', '99999', '3601', 'PRIVATE', '0', null])('does not render an unsafe retry header %s', value => {
  const result = publicApiFailure({ status: 429, headers: { get: () => value } });
  expect(result.message).toBe(rateLimitText(0));
  expect(result.message).toBe('Bạn gửi yêu cầu quá nhanh. Vui lòng chờ một lát rồi thử lại.');
});
it('never contains English UI wording', () => {
  for (const result of [publicApiFailure({ status: 403 }, { code: 'INTERPRETATION_WITHHELD' }),
    publicApiFailure({ status: 429, headers: { get: () => '5' } }), publicApiFailure({ status: 500 })]) {
    expect(result.message).not.toMatch(/please|request|interpretation|unable/i);
  }
});

it.each([{ error: { code: 'VALIDATION_FAILED', message: 'PRIVATE' }, details: ['<script>PRIVATE</script>'] }, '<html>PRIVATE</html>', null])('owns validation wording for any response body %j', body => {
  expect(publicApiFailure({ status: 400 }, body)).toEqual({ kind: 'error', message: STATE_TEXT.invalidInput });
});

it('keeps network, input, rate limit and temporary failures distinct', () => {
  const messages = [0, 400, 429, 503].map(status => publicApiFailure({ status }).message);
  expect(new Set(messages).size).toBe(4);
  expect(messages.join(' ')).not.toContain('[object Object]');
});

it('maps only the exact Calendar V4 400 code with locally owned wording', () => {
  const body = { code: 'DATE_OUT_OF_SUPPORTED_RANGE', error: 'PRIVATE', details: ['PRIVATE'] };
  expect(publicApiFailure({ status: 400 }, body)).toEqual({
    kind: 'error', message: 'Ngày sinh nằm ngoài phạm vi hỗ trợ. Phạm vi ngày dương lịch: 01/01/1960 – 31/12/2199.'
  });
  expect(publicApiFailure({ status: 400 }, { ok: false, error: 'analysis_failed', prose: null, code: body.code })).toEqual({ kind: 'error', message: 'Ngày sinh nằm ngoài phạm vi hỗ trợ. Phạm vi ngày dương lịch: 01/01/1960 – 31/12/2199.' });
  for (const code of ['date_out_of_supported_range', 'DATE_OUT_OF_SUPPORTED_RANGE ', { code: body.code }, null]) {
    expect(publicApiFailure({ status: 400 }, { ...body, code })).toEqual({ kind: 'error', message: STATE_TEXT.invalidInput });
  }
  for (const status of [0, 200, 403, 404, 429, 500]) {
    const result = publicApiFailure({ status }, body);
    expect(result.message).not.toContain('1960');
    expect(result.message).not.toContain('PRIVATE');
  }
});
