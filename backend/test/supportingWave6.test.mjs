import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

test('Wave 6 research packet adds 2 new W1/J3-backed cells without duplicating Wave 5', () => {
  const cellsDoc = readJson('docs/knowledge/research/phutinh-sources-wave6/cells.generated.json');
  assert.equal(cellsDoc.schema, 'b3.phutinh-wave6-cells/1');
  assert.equal(cellsDoc.count, 2);
  assert.deepEqual(
    cellsDoc.cells.map(c => c.cell),
    ['luc_si:menh', 'quan_phu_f9:menh']
  );
  for (const c of cellsDoc.cells) {
    assert.equal(c.wave6Status, 'BLOCKED_WITH_EVIDENCE');
    assert.ok(c.najCallNumber.includes('子060-0001'));
    assert.ok(c.quoteSha256 && c.quoteSha256.length === 64);
    assert.ok(c.lineSha256 && c.lineSha256.length === 64);
  }
});

test('Wave 6 operational census reflects 225 SOURCE_RESEARCHED and preserves 11/948 RELEASED', () => {
  const census = readJson('docs/engineering/supporting-campaign/contextual-wave-6/census-wave6.generated.json');
  assert.equal(census.schema, 'b3.supporting-wave6-census/1');
  assert.equal(census.totalCells, 948);
  assert.equal(census.wave6AddedResearched, 2);
  assert.equal(census.counts.SOURCE_RESEARCHED, 225);
  assert.equal(census.noSourceCells, 723);
  assert.equal(census.remainingTo500Target, 275);
  assert.equal(census.counts.SOURCE_READY, 99);
  assert.equal(census.counts.BLOCKED_WITH_EVIDENCE, 111);
  assert.equal(census.registeredCells, 15);
  assert.equal(census.counts.RELEASED, 11);
});
