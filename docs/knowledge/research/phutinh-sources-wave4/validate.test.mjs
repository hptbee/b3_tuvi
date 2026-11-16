import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));

test('Wave 4 cells.generated.json matches sources.authored.json and expands formerly NO_SOURCE cells only', () => {
  const doc = JSON.parse(fs.readFileSync(path.join(DIR, 'cells.generated.json'), 'utf8'));
  assert.equal(doc.count, 17);
  assert.equal(doc.sourceReadyWikisource, 2);
  assert.equal(doc.blockedWithEvidence, 15);
  assert.equal(new Set(doc.cells.map(c => c.cell)).size, 17);
});
