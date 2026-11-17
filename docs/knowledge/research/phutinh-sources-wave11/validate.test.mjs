import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));

test('Wave 11 cells.generated.json validates 47 ASCII-only Tan Bien cells', () => {
  for (const name of ['sources.authored.json', 'cells.generated.json', 'build.mjs', 'validate.mjs', 'verify-from-pdf.py', 'README.md']) {
    const raw = fs.readFileSync(path.join(DIR, name), 'utf8');
    assert.equal(/^[\x00-\x7f]+$/.test(raw), true, `${name} must be strictly ASCII per OD-SRC-TB-01`);
  }
  const doc = JSON.parse(fs.readFileSync(path.join(DIR, 'cells.generated.json'), 'utf8'));
  assert.equal(doc.count, 47);
  assert.equal(doc.cells.every((c) => c.wave11Status === 'BLOCKED_WITH_EVIDENCE' && c.recordSha256.length === 64), true);

  const pyCheck = spawnSync('python', [path.join(DIR, 'verify-from-pdf.py'), '--metadata-check'], { encoding: 'utf8' });
  if (!pyCheck.error) {
    assert.equal(pyCheck.status, 0, pyCheck.stderr || pyCheck.stdout);
    const parsed = JSON.parse(pyCheck.stdout);
    assert.equal(parsed.status, 'METADATA_OK');
    assert.equal(parsed.totalRecords, 47);
  }
});
