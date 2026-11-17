import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');

test('Supporting Wave 12 census adds +46 verified cells (464/948), preserves -2 P0 retractions, and aligns with blocker audit', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'docs/knowledge/research/phutinh-sources-wave12/validate.mjs')], { stdio: 'pipe' });
  execFileSync(process.execPath, [path.join(ROOT, 'docs/engineering/supporting-campaign/contextual-wave-12/census.mjs'), '--check'], { stdio: 'pipe' });

  const w12SrcRaw = read('docs/knowledge/research/phutinh-sources-wave12/sources.authored.json');
  assert.match(w12SrcRaw, /^[\x00-\x7f]+$/, 'OD-SRC-TB-01: Wave 12 source manifest must stay strictly ASCII');

  const c12 = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-12/census-wave12.generated.json'));
  assert.equal(c12.totalCells, 948);
  assert.equal(c12.p0RetractedCount, 2);
  assert.deepEqual(c12.p0RetractedCells, ['hoa_cai:no_boc', 'hong_loan:no_boc']);
  assert.equal(c12.wave12AddedResearched, 46);
  assert.equal(c12.counts.SOURCE_RESEARCHED, 464);
  assert.equal(c12.noSourceCells, 484);
  assert.equal(c12.remainingTo500Target, 36);
  assert.equal(c12.counts.SOURCE_READY, 99);
  assert.equal(c12.counts.BLOCKED_WITH_EVIDENCE, 350);
  assert.equal(c12.registeredCells, 15);
  assert.equal(c12.releasedUnits, 12);
  assert.equal(c12.withheldUnits, 4);

  const cellMap = new Map(c12.cells.map((c) => [c.cell, c]));
  for (const rCell of ['hoa_cai:no_boc', 'hong_loan:no_boc']) {
    const row = cellMap.get(rCell);
    assert.equal(row.flags.SOURCE_RESEARCHED, false, `${rCell} must stay retracted`);
    assert.equal(row.flags.BLOCKED_WITH_EVIDENCE, false, `${rCell} must stay retracted`);
    assert.equal(row.p0Retracted, true);
    assert.equal(row.p0AuditStatus, 'REQUIRES_HUMAN_ADJUDICATION');
  }
  assert.equal(cellMap.get('bach_ho:phu_mau')?.flags.SOURCE_RESEARCHED, true);
  assert.equal(cellMap.get('co_than:menh')?.flags.SOURCE_RESEARCHED, true);
  assert.equal(cellMap.get('thien_khong:phuc_duc')?.flags.SOURCE_RESEARCHED, true);

  const auditSummary = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-12/blocker-and-semantic-audit.json'));
  assert.equal(auditSummary.wave12CensusSummary.sourceResearched, c12.counts.SOURCE_RESEARCHED);
  assert.equal(auditSummary.wave12CensusSummary.noSourceCells, c12.noSourceCells);
  assert.equal(auditSummary.wave12CensusSummary.blockedWithEvidence, c12.counts.BLOCKED_WITH_EVIDENCE);
  assert.equal(auditSummary.wave12CensusSummary.sourceReadyUnregistered, c12.counts.SOURCE_READY);
});
