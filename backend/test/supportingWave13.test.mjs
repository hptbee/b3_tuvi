import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');

test('Supporting Wave 13 census adds +9 verified cells (473/948), tracks 49 prepared cohorts, preserves -2 P0 retractions, and records PR 722 + all 13 semantic bugfixes', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'docs/knowledge/research/phutinh-sources-wave13/validate.mjs')], { stdio: 'pipe' });
  execFileSync(process.execPath, [path.join(ROOT, 'docs/engineering/supporting-campaign/contextual-wave-13/census.mjs'), '--check'], { stdio: 'pipe' });

  const w13SrcRaw = read('docs/knowledge/research/phutinh-sources-wave13/sources.authored.json');
  assert.match(w13SrcRaw, /^[\x00-\x7f]+$/, 'OD-SRC-TB-01: Wave 13 source manifest must stay strictly ASCII');

  const c13 = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-13/census-wave13.generated.json'));
  assert.equal(c13.totalCells, 948);
  assert.equal(c13.p0RetractedCount, 2);
  assert.deepEqual(c13.p0RetractedCells, ['hoa_cai:no_boc', 'hong_loan:no_boc']);
  assert.equal(c13.wave13AddedResearched, 9);
  assert.equal(c13.counts.SOURCE_RESEARCHED, 473);
  assert.equal(c13.noSourceCells, 475);
  assert.equal(c13.remainingTo500Target, 27);
  assert.equal(c13.counts.SOURCE_READY, 99);
  assert.equal(c13.counts.BLOCKED_WITH_EVIDENCE, 359);
  assert.equal(c13.preparedCohortsTotal, 49);
  assert.equal(c13.preparedCellsTotal, 47);
  assert.equal(c13.registeredCells, 15);
  assert.equal(c13.releasedUnits, 12);
  assert.equal(c13.withheldUnits, 4);

  const cellMap = new Map(c13.cells.map((c) => [c.cell, c]));
  for (const rCell of ['hoa_cai:no_boc', 'hong_loan:no_boc']) {
    const row = cellMap.get(rCell);
    assert.equal(row.flags.SOURCE_RESEARCHED, false, `${rCell} must stay retracted`);
    assert.equal(row.flags.BLOCKED_WITH_EVIDENCE, false, `${rCell} must stay retracted`);
    assert.equal(row.p0Retracted, true);
    assert.equal(row.p0AuditStatus, 'REQUIRES_HUMAN_ADJUDICATION');
  }

  for (const added of [
    'thien_hy:phu_the',
    'bac_si:menh',
    'thanh_long:menh',
    'tu_phu:menh',
    'quan_phu_1ee7:menh',
    'tieu_hao:dien_trach',
    'bach_ho:tai_bach',
    'thien_khoc:tai_bach',
    'thien_hu:tai_bach',
  ]) {
    assert.equal(cellMap.get(added)?.flags.SOURCE_RESEARCHED, true, `${added} should be SOURCE_RESEARCHED`);
    assert.equal(cellMap.get(added)?.flags.BLOCKED_WITH_EVIDENCE, true, `${added} should be BLOCKED_WITH_EVIDENCE`);
  }

  for (const preparedCell of ['loc_ton:thien_di', 'van_khuc:phu_mau']) {
    assert.equal(cellMap.get(preparedCell)?.flags.WAVE13_PREPARED, true);
    assert.equal(cellMap.get(preparedCell)?.flags.SOURCE_READY, true);
  }

  const audit = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-13/pr722-and-semantic-audit-wave13.json'));
  assert.equal(audit.semanticBugfixesResolved.totalFixed, 13);
  assert.equal(audit.semanticBugfixesResolved.supSetBugs.length, 5);
  assert.equal(audit.semanticBugfixesResolved.supCtxBugs.length, 4);
  assert.equal(audit.semanticBugfixesResolved.supBrBugs.length, 4);
  assert.equal(audit.pr722Integration.setA_newResearchedCells.length, 5);
  assert.equal(audit.pr722Integration.setB_blockedCellEnrichmentsAndConflicts.length, 48);
  assert.equal(audit.pr722Integration.setB_readyWithheldReleasedEnrichments.length, 31);
  assert.equal(audit.pr722Integration.guardrails.length, 7);
  assert.equal(audit.tanBienQuarantines.length, 12);
});
