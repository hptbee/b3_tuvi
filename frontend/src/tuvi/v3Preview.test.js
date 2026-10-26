import { describe, expect, it } from 'vitest';
import { adaptV3Preview, V3_PREVIEW_LIMITS as limits } from './v3Preview';

const selection = { chartId: 'synthetic-committed-chart', starId: 'thien_phu', palaceId: 'menh' };
function unit(overrides = {}) {
  return { id: 'synthetic-unit', status: 'APPLIES', text: 'Synthetic favourable statement; synthetic unfavourable clause remains complete.',
    polarity: 'mixed', conditions: ['Synthetic complete condition'], exclusions: ['Synthetic exclusion'],
    conventions: [], cautions: ['Synthetic caution'], sources: [], reasons: [], relatedUnitIds: [], ...overrides };
}
function envelope(units = [unit()], overrides = {}) {
  return { schemaVersion: 'v3-preview/1', selection: { ...selection }, state: 'ready', units, ...overrides };
}
const adapt = response => adaptV3Preview(response, selection);

describe('provisional V3 preview adapter (synthetic UI fixtures only)', () => {
  it('preserves every complete clause without evaluating it or substituting general knowledge', () => {
    const input = envelope();
    const result = adapt(input);
    expect(result.state).toBe('ready');
    expect(result.units).toEqual(input.units);
    result.units[0].conditions.push('local mutation');
    expect(input.units[0].conditions).toHaveLength(1);
  });
  it.each(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'NOT_EVALUABLE', 'DOES_NOT_APPLY', 'EXCLUDED'])('accepts %s without promoting applicability', status => {
    const result = adapt(envelope([unit({ status, conventions: ['Synthetic convention'], reasons: ['Synthetic missing operand / failed condition'] })]));
    expect(result.units[0].status).toBe(status);
    expect(result.state).toBe(status === 'UNRESOLVED' ? 'unresolved' : status === 'NOT_EVALUABLE' ? 'not_evaluable' : 'ready');
  });
  it('retains both contested peers and their full conditions', () => {
    const a = unit({ id: 'a', status: 'CONTESTED', relationLabel: 'Synthetic competing source dispute', relatedUnitIds: ['b'] });
    const b = unit({ id: 'b', status: 'CONTESTED', text: 'Synthetic competing reading', relationLabel: 'Synthetic competing source dispute', relatedUnitIds: ['a'] });
    expect(adapt(envelope([a, b])).units).toEqual([a, b]);
  });
  it.each(['UNRESOLVED', 'NOT_EVALUABLE'])('preserves a contested unit beside its %s live/missing peer without promoting that peer', status => {
    const a = unit({ id: 'a', status: 'CONTESTED', relationLabel: 'Explicit live peer', relatedUnitIds: ['b'] });
    const b = unit({ id: 'b', status, relationLabel: 'Explicit reciprocal peer', relatedUnitIds: ['a'],
      reasons: [status === 'NOT_EVALUABLE' ? 'MISSING_ENCODING_OR_BATCH_MEMBER' : 'SCHOOL_BINDING_UNRESOLVED'] });
    expect(adapt(envelope([a, b])).units).toEqual([a, b]);
    expect(adapt(envelope([a, { ...b, relatedUnitIds: [] }])).state).toBe('invalid_response');
    expect(adapt(envelope([a, { ...b, status: 'EXCLUDED' }])).state).toBe('invalid_response');
    if (status === 'NOT_EVALUABLE') expect(adapt(envelope([a, { ...b, reasons: ['REQUIRED_INPUT_MISSING'] }])).state).toBe('invalid_response');
  });
  it.each([undefined, '', null, 3])('rejects missing or malformed relationship labels %j', relationLabel => {
    const a = unit({ id: 'a', relatedUnitIds: ['b'], relationLabel });
    expect(adapt(envelope([a, unit({ id: 'b' })])).state).toBe('invalid_response');
  });
  it.each(['chartId', 'starId', 'palaceId'])('rejects stale or mismatched %s', field => {
    const input = envelope(); input.selection[field] = 'other';
    expect(adapt(input)).toEqual({ state: 'invalid_response', units: [] });
  });
  it.each([null, {}, { chartId: '', starId: 'x', palaceId: 'y' }])('rejects invalid requested selection %j', selected => {
    expect(adaptV3Preview(envelope(), selected).state).toBe('invalid_response');
  });
  it.each([
    { status: 'FUTURE_STATUS' }, { polarity: 'excellent' }, { conditions: null }, { conditions: [''] },
    { exclusions: ['valid', 3] }, { cautions: 'not an array' }, { text: '' }, { sources: [{}] },
    { sources: [{ id: 's', label: 'Synthetic', citation: '' }] }, { relatedUnitIds: ['absent'] },
    { relatedUnitIds: ['synthetic-unit'] }, { status: 'CONTESTED' }, { status: 'UNRESOLVED' },
    { status: 'NOT_EVALUABLE' }, { status: 'EXCLUDED' }, { status: 'DOES_NOT_APPLY' }, { status: 'APPLIES_UNDER_CONVENTION' }
  ])('fails closed for malformed unit %j', overrides => {
    expect(adapt(envelope([unit(overrides)]))).toEqual({ state: 'invalid_response', units: [] });
  });
  it('rejects duplicate units and invalid contested relationships', () => {
    expect(adapt(envelope([unit(), unit()])).state).toBe('invalid_response');
    expect(adapt(envelope([unit({ id: 'a', status: 'CONTESTED', relationLabel: 'Synthetic competing source dispute', relatedUnitIds: ['b'] }), unit({ id: 'b' })])).state).toBe('invalid_response');
  });
  it('keeps absent evidence absent; retains supplied plain-text locators and node evidence', () => {
    expect(adapt(envelope()).units[0].sources).toEqual([]);
    const source = { id: 's', label: 'Synthetic source', citation: 'Synthetic citation', locator: 'node/condition/0', evidence: ['Synthetic node evidence'] };
    expect(adapt(envelope([unit({ sources: [source] })])).units[0].sources).toEqual([source]);
  });
  it.each(['unavailable', 'evaluation_failure', 'withheld'])('keeps %s distinct and drops no hidden prose', state => {
    expect(adapt(envelope([], { state })).state).toBe(state);
    expect(adapt(envelope([unit()], { state })).state).toBe('invalid_response');
  });
  it('distinguishes empty ready responses and rejects unsupported envelope versions/states', () => {
    expect(adapt(envelope([])).state).toBe('empty');
    expect(adapt(envelope([], { state: 'loading' })).state).toBe('invalid_response');
    expect(adapt(envelope([], { schemaVersion: 'v3-preview/2' })).state).toBe('invalid_response');
  });
  it('does not carry unknown research fields into its renderable model', () => {
    const result = adapt(envelope([unit({ privatePacket: 'do not forward' })]));
    expect(result.units[0]).not.toHaveProperty('privatePacket');
  });
});


describe('preview render budgets', () => {
  it.each([
    ['text', limits.text, n => 'x'.repeat(n)],
    ['id', limits.id, n => 'x'.repeat(n)],
    ['conditions', limits.items, n => Array(n).fill('clause')],
    ['conditions', limits.clause, n => ['x'.repeat(n)]],
    ['sources', limits.sources, n => Array.from({ length: n }, (_, i) => ({ id: `s-${i}`, label: 'Source', citation: 'Synthetic' }))]
  ])('accepts %s boundary and rejects overflow without truncation', (field, max, make) => {
    expect(adapt(envelope([unit({ [field]: make(max) })])).state).toBe('ready');
    expect(adapt(envelope([unit({ [field]: make(max + 1) })]))).toEqual({ state: 'invalid_response', units: [] });
  });
  it('bounds unit count', () => {
    const units = Array.from({ length: limits.units }, (_, i) => unit({ id: `u-${i}` }));
    expect(adapt(envelope(units)).units).toHaveLength(limits.units);
    expect(adapt(envelope([...units, unit()])).state).toBe('invalid_response');
  });
  it('rejects aggregate size even when every unit is individually valid', () => {
    const units = Array.from({ length: 40 }, (_, i) => unit({ id: `u-${i}`, text: 'x'.repeat(limits.text) }));
    expect(adapt(envelope([units[0]])).state).toBe('ready');
    expect(adapt(envelope(units))).toEqual({ state: 'invalid_response', units: [] });
  });
  it('counts UTF-8 bytes and ignored fields toward the total budget', () => {
    expect(adapt(envelope([], { ignored: Array(100).fill('漢'.repeat(1000)) })).state).toBe('invalid_response');
    expect(adapt(envelope([], { ignored: 'x'.repeat(limits.responseBytes + 1) })).state).toBe('invalid_response');
  });
  it('bounds cyclic data and excessive node counts without throwing', () => {
    const cyclic = {}; cyclic.self = cyclic;
    expect(adapt(envelope([], { ignored: cyclic })).state).toBe('invalid_response');
    expect(adapt(envelope([], { ignored: Array(limits.nodes + 1).fill(null) })).state).toBe('invalid_response');
  });
});
