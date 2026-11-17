import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

test('Wave 8 research packet adds 15 new J2 co-star cells without duplicating Wave 7', () => {
  const cellsDoc = readJson('docs/knowledge/research/phutinh-sources-wave8/cells.generated.json');
  assert.equal(cellsDoc.schema, 'b3.phutinh-wave8-cells/1');
  assert.equal(cellsDoc.count, 15);
  for (const c of cellsDoc.cells) {
    assert.equal(c.wave8Status, 'BLOCKED_WITH_EVIDENCE');
    assert.equal(c.attribution, 'GROUP');
    assert.ok(c.quoteSha256 && c.quoteSha256.length === 64);
    assert.ok(c.lineSha256 && c.lineSha256.length === 64);
  }
});

test('Wave 8 operational census reflects 247 SOURCE_RESEARCHED and preserves 11/948 RELEASED', () => {
  const census = readJson('docs/engineering/supporting-campaign/contextual-wave-8/census-wave8.generated.json');
  assert.equal(census.schema, 'b3.supporting-wave8-census/1');
  assert.equal(census.totalCells, 948);
  assert.equal(census.wave8AddedResearched, 15);
  assert.equal(census.counts.SOURCE_RESEARCHED, 247);
  assert.equal(census.noSourceCells, 701);
  assert.equal(census.remainingTo350Target, 103);
  assert.equal(census.counts.SOURCE_READY, 99);
  assert.equal(census.counts.BLOCKED_WITH_EVIDENCE, 133);
  assert.equal(census.registeredCells, 15);
  assert.equal(census.counts.RELEASED, 11);
});
