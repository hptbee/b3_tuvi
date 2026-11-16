import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));

test('Wave 5 948-cell operational census records 223 SOURCE_RESEARCHED, 725 NO_SOURCE, and exact 277-cell gap to 500', () => {
  const census = JSON.parse(readFileSync(path.join(root, 'docs/engineering/supporting-campaign/contextual-wave-5/census-wave5.generated.json'), 'utf8'));
  assert.equal(census.totalCells, 948);
  assert.equal(census.wave5AddedResearched, 2);
  assert.equal(census.counts.SOURCE_RESEARCHED, 223);
  assert.equal(census.noSourceCells, 725);
  assert.equal(census.remainingTo500Target, 277);
  assert.equal(census.counts.SOURCE_READY, 99);
  assert.equal(census.counts.BLOCKED_WITH_EVIDENCE, 109);
  assert.equal(census.registeredCells, 15);
  assert.equal(census.counts.RELEASED, 11);
});
