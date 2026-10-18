// Mutation tests: each corruption of an in-memory copy must be rejected.
// Real research files are only read, never modified.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { checkIdentity, checkReacquisition, checkVietnamese, checkQuoteAudit, checkStructure, validateCheckpoint1 } from './validate-checkpoint1.mjs';

const dir = 'docs/knowledge/research/evidence-integration';
const load = (f) => JSON.parse(fs.readFileSync(`${dir}/${f}`, 'utf8'));
const clone = (x) => structuredClone(x);

test('current checkpoint data validates', () => {
  assert.equal(validateCheckpoint1().physicalWitnesses, 1);
});

test('rejects a supersession quote that is not in its target file', () => {
  const id = clone(load('source-identity.json'));
  id.supersessions[1].targets[0].quote = 'fabricated text not present';
  assert.throws(() => checkIdentity(id));
});

test('rejects a supersession target that is a directory', () => {
  const id = clone(load('source-identity.json'));
  id.supersessions[4].targets[0].path = 'docs/knowledge/research/vietnamese-source-verification';
  assert.throws(() => checkIdentity(id));
});

test('rejects counting the two routes as independent witnesses', () => {
  const id = clone(load('source-identity.json'));
  id.independenceDecision.countAsIndependentOfEachOther = true;
  assert.throws(() => checkIdentity(id));
});

test('rejects a re-acquired region whose URL, bytes or hash differ', () => {
  const r = load('naj-region-reacquisition.json');
  for (const mutate of [(x) => { x.regions[0].url += 'x'; }, (x) => { x.regions[0].bytes += 1; }, (x) => { x.regions[3].sha256 = '0'.repeat(64); }]) {
    const c = clone(r); mutate(c); assert.throws(() => checkReacquisition(c));
  }
});

test('rejects a T1 hash that differs from the registry contentSha256, and a wrong V2 page', () => {
  const v = load('vietnamese-reacquisition.json'), q = load('vietnamese-quote-audit.json');
  const a = clone(v); a.T1.sha256 = '00'; assert.throws(() => checkVietnamese(a, q));
  const b = clone(v); b.V2.results[2].v1Page = 110; assert.throws(() => checkVietnamese(b, q));
  const c = clone(v); c.H1.thienCoSection.identicalToPR81Fetch = true; assert.throws(() => checkVietnamese(c, q));
});

test('rejects an unexplained quotation mismatch', () => {
  const q = clone(load('vietnamese-quote-audit.json'));
  const found = q.results.find((r) => r.foundIn.length);
  found.foundIn = []; q.found -= 1;
  assert.throws(() => checkQuoteAudit(q));
});

test('rejects a structural result that no longer matches the derivation', () => {
  const s = clone(load('structural-derivation-output.json'));
  s.derivation['Thiên Đồng + Thái Dương'].samePalace = ['Tý'];
  assert.throws(() => checkStructure(s));
});
