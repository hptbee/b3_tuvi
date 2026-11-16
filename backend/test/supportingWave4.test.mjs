import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));

test('Wave 4 co_than cohorts are quarantined after P0 wrong-star attribution audit', () => {
  const doc = JSON.parse(readFileSync(path.join(root, 'docs/engineering/release-preparation/supporting-toan-thu-wave4-prepared/wave4-prepared-cohorts.json'), 'utf8'));
  assert.equal(doc.status, 'QUARANTINED_P0_WRONG_STAR_SUBJECT');
  assert.equal(doc.count, 0);
  assert.equal(doc.quarantinedCount, 2);
  assert.equal(doc.cohorts.length, 0);
  assert.equal(doc.quarantinedCohorts.length, 2);
});

test('Wave 4 948-cell operational census reflects P0 retraction (221 SOURCE_RESEARCHED, 727 NO_SOURCE)', () => {
  const census = JSON.parse(readFileSync(path.join(root, 'docs/engineering/supporting-campaign/contextual-wave-4/census-wave4.generated.json'), 'utf8'));
  assert.equal(census.totalCells, 948);
  assert.equal(census.wave4AddedResearched, 13);
  assert.equal(census.wave4Retracted, 4);
  assert.equal(census.counts.SOURCE_RESEARCHED, 221);
  assert.equal(census.noSourceCells, 727);
  assert.equal(census.counts.SOURCE_READY, 99);
  assert.equal(census.counts.BLOCKED_WITH_EVIDENCE, 107);
  assert.equal(census.counts.WAVE4_PREPARED, 0);
  assert.equal(census.registeredCells, 15);
  assert.equal(census.counts.RELEASED, 11);
});
