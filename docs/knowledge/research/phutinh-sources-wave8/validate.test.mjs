import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));

test('Wave 8 cells.generated.json validates 15 newly researched J2 co-star cells', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(DIR, 'cells.generated.json'), 'utf8'));
  assert.equal(doc.count, 15);
  assert.equal(doc.cells.every(c => c.wave8Status === 'BLOCKED_WITH_EVIDENCE' && c.quoteSha256.length === 64), true);
});
