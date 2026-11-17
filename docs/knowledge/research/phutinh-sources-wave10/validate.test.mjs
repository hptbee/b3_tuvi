import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));

test('Wave 10 cells.generated.json validates 63 ASCII-only Tan Bien cells', () => {
  const raw = fs.readFileSync(path.join(DIR, 'cells.generated.json'), 'utf8');
  assert.equal(/^[\x00-\x7f]+$/.test(raw), true);
  const doc = JSON.parse(raw);
  assert.equal(doc.count, 63);
  assert.equal(doc.cells.every(c => c.wave10Status === 'BLOCKED_WITH_EVIDENCE' && c.recordSha256.length === 64), true);
});
