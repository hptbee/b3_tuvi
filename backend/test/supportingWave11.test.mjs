import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');

test('Supporting Wave 11 census applies -2 P0 audit retractions and +47 verified Tan Bien cells cleanly', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'docs/engineering/supporting-campaign/contextual-wave-11/census.mjs'), '--check'], { stdio: 'pipe' });

  const c11 = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-11/census-wave11.generated.json'));
  assert.equal(c11.totalCells, 948);
  assert.equal(c11.p0RetractedCount, 2);
  assert.deepEqual(c11.p0RetractedCells, ['hoa_cai:no_boc', 'hong_loan:no_boc']);
  assert.equal(c11.wave11AddedResearched, 47);
  assert.equal(c11.counts.SOURCE_RESEARCHED, 418);
  assert.equal(c11.noSourceCells, 530);
  assert.equal(c11.remainingTo500Target, 82);
  assert.equal(c11.counts.BLOCKED_WITH_EVIDENCE, 304);

  const cellMap = new Map(c11.cells.map((c) => [c.cell, c]));
  for (const rCell of ['hoa_cai:no_boc', 'hong_loan:no_boc']) {
    const row = cellMap.get(rCell);
    assert.equal(row.flags.SOURCE_RESEARCHED, false, `${rCell} must be retracted`);
    assert.equal(row.flags.BLOCKED_WITH_EVIDENCE, false, `${rCell} must be retracted`);
    assert.equal(row.p0Retracted, true);
    assert.equal(row.p0AuditStatus, 'REQUIRES_HUMAN_ADJUDICATION');
  }
});
