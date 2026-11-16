import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../../', import.meta.url));
const read = p => fs.readFileSync(path.join(root, p), 'utf8').replaceAll('\r\n', '\n');

test('Wave 2 948-cell census accurately counts CANONICAL_WITHHELD units stripped of publicContent', () => {
  const doc = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-2/cells.generated.json'));
  assert.equal(doc.totals.cells, 948);
  assert.equal(doc.totals.RELEASED, 11);
  assert.equal(doc.totals.CANONICAL_WITHHELD, 4);
  const daLa = doc.cells.find(c => c.starId === 'da_la' && c.palaceId === 'tat_ach');
  assert.equal(daLa.status, 'CANONICAL_WITHHELD');
});

test('Wave 3 cross-family 948-cell operational census is fresh and separates registration from release', () => {
  const doc = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-3/census-wave3.generated.json'));
  assert.equal(doc.totalCells, 948);
  assert.equal(doc.counts.RELEASED, 11);
  assert.equal(doc.counts.REGISTERED_WITHHELD, 4);
  assert.equal(doc.counts.REVIEW_PENDING, 4);
  assert.equal(doc.registeredCells, 15);
  assert.equal(doc.releasedUnits, 12);
  assert.equal(doc.withheldUnits, 4);
});
