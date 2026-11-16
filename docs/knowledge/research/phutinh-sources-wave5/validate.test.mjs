import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));

test('Wave 5 cells.generated.json validates 2 newly researched W1 cells', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(DIR, 'cells.generated.json'), 'utf8'));
  assert.equal(doc.count, 2);
  assert.deepEqual(doc.cells.map(c => c.cell), ['quan_phu_f9:thien_di', 'bach_ho:menh']);
});
