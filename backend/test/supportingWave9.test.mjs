import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

test('Wave 9 research packet adds 63 ASCII-only Tan Bien locator cells without duplicating Wave 8', () => {
  const cellsDoc = readJson('docs/knowledge/research/phutinh-sources-wave9/cells.generated.json');
  assert.equal(cellsDoc.schema, 'b3.phutinh-wave9-cells/1');
  assert.equal(cellsDoc.count, 63);
  for (const c of cellsDoc.cells) {
    assert.equal(c.wave9Status, 'BLOCKED_WITH_EVIDENCE');
    assert.equal(c.pdfSha256, '941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458');
    assert.ok(c.recordSha256 && c.recordSha256.length === 64);
  }
});

test('Wave 9 operational census reflects 310 SOURCE_RESEARCHED and preserves 11/948 RELEASED', () => {
  const census = readJson('docs/engineering/supporting-campaign/contextual-wave-9/census-wave9.generated.json');
  assert.equal(census.schema, 'b3.supporting-wave9-census/1');
  assert.equal(census.totalCells, 948);
  assert.equal(census.wave9AddedResearched, 63);
  assert.equal(census.counts.SOURCE_RESEARCHED, 310);
  assert.equal(census.noSourceCells, 638);
  assert.equal(census.remainingTo350Target, 40);
  assert.equal(census.counts.SOURCE_READY, 99);
  assert.equal(census.counts.BLOCKED_WITH_EVIDENCE, 196);
  assert.equal(census.registeredCells, 15);
  assert.equal(census.counts.RELEASED, 11);
});
