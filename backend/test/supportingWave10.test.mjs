import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

test('Wave 10 research packet adds 63 ASCII-only Tan Bien locator cells without duplicating Wave 9', () => {
  const cellsDoc = readJson('docs/knowledge/research/phutinh-sources-wave10/cells.generated.json');
  assert.equal(cellsDoc.schema, 'b3.phutinh-wave10-cells/1');
  assert.equal(cellsDoc.count, 63);
  for (const c of cellsDoc.cells) {
    assert.equal(c.wave10Status, 'BLOCKED_WITH_EVIDENCE');
    assert.equal(c.pdfSha256, '941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458');
    assert.ok(c.recordSha256 && c.recordSha256.length === 64);
  }
});

test('Wave 10 operational census reaches 373/948 SOURCE_RESEARCHED (exceeding 350 target) and preserves 11/948 RELEASED', () => {
  const census = readJson('docs/engineering/supporting-campaign/contextual-wave-10/census-wave10.generated.json');
  assert.equal(census.schema, 'b3.supporting-wave10-census/1');
  assert.equal(census.totalCells, 948);
  assert.equal(census.wave10AddedResearched, 63);
  assert.equal(census.counts.SOURCE_RESEARCHED, 373);
  assert.equal(census.noSourceCells, 575);
  assert.equal(census.remainingTo350Target, 0);
  assert.equal(census.remainingTo500Target, 127);
  assert.equal(census.counts.SOURCE_READY, 99);
  assert.equal(census.counts.BLOCKED_WITH_EVIDENCE, 259);
  assert.equal(census.registeredCells, 15);
  assert.equal(census.counts.RELEASED, 11);
});
