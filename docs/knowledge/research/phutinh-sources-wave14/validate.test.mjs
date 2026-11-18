import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));

test('Wave 14 source exhaustion manifest is strictly ASCII, non-overlapping, preserves -2 P0 retractions, and passes build/metadata checks', () => {
  const raw = fs.readFileSync(path.join(DIR, 'sources.authored.json'), 'utf8');
  assert.match(raw, /^[\x09\x0a\x0d\x20-\x7e]+$/, 'OD-SRC-TB-01: sources.authored.json must remain strictly printable ASCII');

  const manifest = JSON.parse(raw);
  assert.equal(manifest.records.length, 0);
  assert.equal(manifest.summary.totalResearchedPostWave14, 473);
  assert.equal(manifest.summary.exhaustedNoSourceCells, 475);
  assert.equal(manifest.exhaustedNoSourceCells.length, 475);

  const cells = manifest.exhaustedNoSourceCells.map((c) => c.cell);
  assert.equal(new Set(cells).size, 475);
  assert.ok(cells.includes('hoa_cai:no_boc'));
  assert.ok(cells.includes('hong_loan:no_boc'));

  execFileSync(process.execPath, [path.join(DIR, 'build.mjs'), '--check'], { stdio: 'pipe' });
  const pyCmd = process.platform === 'win32' ? 'python' : 'python3';
  const metaOut = execFileSync(pyCmd, [path.join(DIR, 'verify-from-pdf.py'), '--metadata-check'], { encoding: 'utf8' });
  const meta = JSON.parse(metaOut);
  assert.equal(meta.status, 'METADATA_OK');
  assert.equal(meta.netNewRecords, 0);
  assert.equal(meta.exhaustedNoSourceCells, 475);
  assert.equal(meta.s1NearMissesCount, 27);
  assert.equal(meta.s2TrapDisproofsCount, 12);
});
