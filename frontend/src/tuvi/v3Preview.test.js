import { describe, expect, it } from 'vitest';
import { adaptV3Preview } from './v3Preview';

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
  it.each(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED', 'DOES_NOT_APPLY', 'EXCLUDED'])('accepts %s without promoting applicability', status => {
    const result = adapt(envelope([unit({ status, conventions: ['Synthetic convention'], reasons: ['Synthetic missing operand / failed condition'] })]));
    expect(result.units[0].status).toBe(status);
    expect(result.state).toBe(status === 'UNRESOLVED' ? 'unresolved' : 'ready');
  });
  it('retains both contested peers and their full conditions', () => {
    const a = unit({ id: 'a', status: 'CONTESTED', relationLabel: 'Synthetic competing source dispute', relatedUnitIds: ['b'] });
    const b = unit({ id: 'b', status: 'CONTESTED', text: 'Synthetic competing reading', relationLabel: 'Synthetic competing source dispute', relatedUnitIds: ['a'] });
    expect(adapt(envelope([a, b])).units).toEqual([a, b]);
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
    { status: 'EXCLUDED' }, { status: 'DOES_NOT_APPLY' }, { status: 'APPLIES_UNDER_CONVENTION' }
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
