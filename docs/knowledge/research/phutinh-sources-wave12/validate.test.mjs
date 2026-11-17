import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));

test('Wave 12 source manifest is strictly ASCII, non-overlapping, preserves P0 retractions, and passes build/metadata checks', () => {
  const raw = fs.readFileSync(path.join(DIR, 'sources.authored.json'), 'utf8');
  assert.match(raw, /^[\x00-\x7f]+$/, 'OD-SRC-TB-01: sources.authored.json must remain strictly ASCII');

  const manifest = JSON.parse(raw);
  assert.equal(manifest.records.length, 46);
  assert.equal(manifest.summary.tanBienRecords, 45);
  assert.equal(manifest.summary.classicalRecords, 1);

  const cells = manifest.records.map((r) => r.cell);
  assert.equal(new Set(cells).size, 46);
  assert.ok(!cells.includes('hoa_cai:no_boc'));
  assert.ok(!cells.includes('hong_loan:no_boc'));
  assert.ok(!cells.includes('quan_phu_1ee7:menh'));

  execFileSync(process.execPath, [path.join(DIR, 'build.mjs'), '--check'], { stdio: 'pipe' });
  const pyCmd = process.platform === 'win32' ? 'python' : 'python3';
  const metaOut = execFileSync(pyCmd, [path.join(DIR, 'verify-from-pdf.py'), '--metadata-check'], { encoding: 'utf8' });
  const meta = JSON.parse(metaOut);
  assert.equal(meta.status, 'METADATA_OK');
  assert.equal(meta.totalRecords, 46);
});
