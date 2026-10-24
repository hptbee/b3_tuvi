import { expect, it } from 'vitest';
import { normalizePublicProvenance, UNVERIFIED_SOURCE_NOTE } from './publicProvenance';

it.each([
  { sourceAuthentication: 'authenticated' },
  { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE }
])('preserves only the exact public shape %j', value => {
  const result = normalizePublicProvenance(value);
  expect(result).toEqual(value);
  expect(result).not.toBe(value);
  expect(Object.isFrozen(result)).toBe(true);
});

it.each([undefined, null, false, [], 'authenticated', {},
  { sourceAuthentication: true }, { sourceAuthentication: 'AUTHENTICATED' },
  { sourceAuthentication: 'unverified' }, { sourceAuthentication: 'unverified', noteVi: 1 },
  { sourceAuthentication: 'unverified', noteVi: `${UNVERIFIED_SOURCE_NOTE} ` },
  { sourceAuthentication: 'unverified', noteVi: '<b>source</b>' },
  { sourceAuthentication: 'unverified', noteVi: UNVERIFIED_SOURCE_NOTE, rights: 'PRIVATE' },
  { sourceAuthentication: 'authenticated', noteVi: UNVERIFIED_SOURCE_NOTE },
  { sourceAuthentication: 'authenticated', model: 'PRIVATE' }
])('rejects malformed or private provenance %j', value => {
  expect(normalizePublicProvenance(value)).toBeNull();
});
