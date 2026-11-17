import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const readJson = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

test('Wave 7 research packet adds 7 new W1-backed cells without duplicating Wave 6', () => {
  const cellsDoc = readJson('docs/knowledge/research/phutinh-sources-wave7/cells.generated.json');
  assert.equal(cellsDoc.schema, 'b3.phutinh-wave7-cells/1');
  assert.equal(cellsDoc.count, 7);
  assert.deepEqual(
    cellsDoc.cells.map(c => c.cell),
    [
      'thien_su:tat_ach',
      'dia_khong:phu_mau',
      'dia_khong:phu_the',
      'dia_khong:tu_tuc',
      'dia_kiep:phu_mau',
      'dia_kiep:phu_the',
      'dia_kiep:tu_tuc',
    ]
  );
  for (const c of cellsDoc.cells) {
    assert.equal(c.wave7Status, 'BLOCKED_WITH_EVIDENCE');
    assert.ok(c.najCallNumber.includes('子060-0001'));
    assert.ok(c.quoteSha256 && c.quoteSha256.length === 64);
    assert.ok(c.lineSha256 && c.lineSha256.length === 64);
  }
});

test('Wave 7 operational census reflects 232 SOURCE_RESEARCHED and preserves 11/948 RELEASED', () => {
  const census = readJson('docs/engineering/supporting-campaign/contextual-wave-7/census-wave7.generated.json');
  assert.equal(census.schema, 'b3.supporting-wave7-census/1');
  assert.equal(census.totalCells, 948);
  assert.equal(census.wave7AddedResearched, 7);
  assert.equal(census.counts.SOURCE_RESEARCHED, 232);
  assert.equal(census.noSourceCells, 716);
  assert.equal(census.remainingTo500Target, 268);
  assert.equal(census.counts.SOURCE_READY, 99);
  assert.equal(census.counts.BLOCKED_WITH_EVIDENCE, 118);
  assert.equal(census.registeredCells, 15);
  assert.equal(census.counts.RELEASED, 11);
});
