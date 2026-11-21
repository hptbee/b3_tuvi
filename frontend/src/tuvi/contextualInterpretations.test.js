import { expect, it } from 'vitest';
import { normalizeContextualInterpretations, functionPalaceId } from './contextualInterpretations';
import { contextualItem, contextualPayload } from '../test/contextualFixtures';

it.each(['none_released', 'released'])('accepts empty %s without creating a placeholder reading', availability => {
  expect(normalizeContextualInterpretations({ schema: 'b3.public-contextual/1', availability, interpretations: [] }))
    .toEqual({ status: 'available', availability, interpretations: [] });
});
it('preserves complete server order, exact text and both provenance states', () => {
  const first = contextualItem();
  const second = contextualItem({ starId: 'thien_phu', palace: 'tai_bach', polarity: 'unfavourable', cautionVi: null, provenance: { sourceAuthentication: 'authenticated' } });
  const payload = contextualPayload(first, second);
  const result = normalizeContextualInterpretations(payload);
  expect(result.status).toBe('available');
  expect(result.interpretations).toEqual([{ ...first, starName: 'Tử Vi' }, { ...second, starName: 'Thiên Phủ' }]);
  payload.interpretations[0].paragraphs[0] = 'CHANGED';
  expect(result.interpretations[0].paragraphs[0]).toBe('Đoạn diễn giải kiểm thử đầy đủ.');
  expect(Object.isFrozen(result.interpretations[0])).toBe(true);
});
it('allows the documented 200-item boundary and refuses 201', () => {
  expect(normalizeContextualInterpretations(contextualPayload(...Array.from({ length: 200 }, () => contextualItem()))).status).toBe('available');
  expect(normalizeContextualInterpretations(contextualPayload(...Array.from({ length: 201 }, () => contextualItem())))).toEqual({ status: 'invalid_response' });
});
it.each([
  ['unknown star', { starId: 'invented_star' }], ['nonstring star', { starId: ['tu_vi'] }],
  ['unknown palace', { palace: 'than' }], ['physical palace', { palace: 1 }], ['unknown polarity', { polarity: 'cautionary' }],
  ['empty paragraphs', { paragraphs: [] }], ['too many paragraphs', { paragraphs: Array(9).fill('Text') }],
  ['nonstring', { paragraphs: [1] }], ['blank', { paragraphs: ['  '] }], ['oversized', { paragraphs: ['x'.repeat(4097)] }],
  ['total content', { paragraphs: Array(6).fill('x'.repeat(4000)) }], ['HTML', { paragraphs: ['<script>text</script>'] }],
  ['Markdown', { paragraphs: ['**emphasis**'] }], ['entity', { paragraphs: ['&lt;script&gt;'] }],
  ['internal CSI id', { paragraphs: ['Theo CSI-D-056 trong hồ sơ.'] }],
  ['unadopted MDC contract', { paragraphs: ['Chờ MDC-SUPCTX/1 duyệt.'] }],
  ['review path token', { paragraphs: ['Xem ai-reviews để biết thêm.'] }],
  ['docs path leak', { conditionVi: 'Xem docs/secret.md' }],
  ['C0', { paragraphs: ['bad\u0000'] }], ['C1', { paragraphs: ['bad\u0085'] }], ['bidi', { paragraphs: ['bad\u202e'] }],
  ['empty condition', { conditionVi: '' }], ['invalid condition', { conditionVi: null }], ['markup condition', { conditionVi: '<b>condition</b>' }],
  ['empty caution', { cautionVi: ' ' }], ['invalid caution', { cautionVi: false }],
  ['missing provenance', { provenance: undefined }], ['invalid provenance', { provenance: { sourceAuthentication: 'unknown' } }],
  ['changed note', { provenance: { sourceAuthentication: 'unverified', noteVi: 'Changed' } }],
  ['private key', { candidateId: 'PRIVATE' }]
])('rejects the entire response on %s, including a valid sibling', (_, patch) => {
  const payload = contextualPayload(contextualItem(), contextualItem(patch));
  expect(normalizeContextualInterpretations(payload)).toEqual({ status: 'invalid_response' });
});
it.each([null, [], {}, { ...contextualPayload(), schema: 'wrong' }, { ...contextualPayload(), availability: 'pending' },
  { ...contextualPayload(contextualItem()), availability: 'none_released' }, { ...contextualPayload(), trace: 'PRIVATE' },
  { ...contextualPayload(), interpretations: null }])('rejects invalid root %j', payload => {
  expect(normalizeContextualInterpretations(payload)).toEqual({ status: 'invalid_response' });
});
it('maps function identity independently from physical branch position', () => {
  expect(functionPalaceId({ id: 9, functionLabel: 'MỆNH' })).toBe('menh');
  expect(functionPalaceId({ id: 1, functionLabel: 'TÀI BẠCH' })).toBe('tai_bach');
  expect(functionPalaceId({ id: 1, cungName: 'invented' })).toBeNull();
});
