import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));

test('Wave 7 cells.generated.json validates 7 newly researched W1 cells', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(DIR, 'cells.generated.json'), 'utf8'));
  assert.equal(doc.count, 7);
  assert.equal(doc.cells.every(c => c.wave7Status === 'BLOCKED_WITH_EVIDENCE' && c.quoteSha256.length === 64), true);
});
