import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));

test('phutinh-wave9-10-audit validates 126 ASCII-only Tan Bien records and exact retraction findings', () => {
  for (const name of ['audit-matrix.json', 'README.md', 'verify-from-pdf.py', 'validate.mjs']) {
    const raw = fs.readFileSync(path.join(DIR, name), 'utf8');
    assert.equal(/^[\x00-\x7f]+$/.test(raw), true, `${name} must be strictly ASCII per OD-SRC-TB-01`);
  }

  execFileSync(process.execPath, [path.join(DIR, 'validate.mjs')], { stdio: 'pipe' });

  const audit = JSON.parse(fs.readFileSync(path.join(DIR, 'audit-matrix.json'), 'utf8'));
  assert.equal(audit.summary.totalRecords, 126);
  assert.deepEqual(audit.summary.countsByCategory, {
    VERIFIED_INDIVIDUAL: 10,
    VERIFIED_GROUP: 76,
    VERIFIED_CONDITIONAL: 38,
    REQUIRES_HUMAN_ADJUDICATION: 2,
    INSUFFICIENT_EVIDENCE: 0,
    MISATTRIBUTED: 0,
  });
  assert.deepEqual(audit.summary.retractionsRequired, ['hoa_cai:no_boc', 'hong_loan:no_boc']);

  const pyCheck = spawnSync('python', [path.join(DIR, 'verify-from-pdf.py'), '--metadata-check'], { encoding: 'utf8' });
  if (!pyCheck.error) {
    assert.equal(pyCheck.status, 0, pyCheck.stderr || pyCheck.stdout);
    const parsed = JSON.parse(pyCheck.stdout);
    assert.equal(parsed.status, 'METADATA_OK');
    assert.equal(parsed.totalRecords, 126);
  }
});
