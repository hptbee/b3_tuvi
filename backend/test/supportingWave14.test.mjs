import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8').replaceAll('\r\n', '\n');

test('Supporting Wave 14 census confirms 473/948 researched, 475/475 exhausted NO_SOURCE, -2 P0 retractions, and live post-#728 15/16 supporting V3 totals', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'docs/knowledge/research/phutinh-sources-wave14/validate.mjs')], { stdio: 'pipe' });
  execFileSync(process.execPath, [path.join(ROOT, 'docs/engineering/supporting-campaign/contextual-wave-14/census.mjs'), '--check'], { stdio: 'pipe' });

  const c14 = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-14/census-wave14.generated.json'));
  assert.equal(c14.totalCells, 948);
  assert.equal(c14.counts.SOURCE_RESEARCHED, 473);
  assert.equal(c14.wave14AddedResearched, 0);
  assert.equal(c14.noSourceCells, 475);
  assert.equal(c14.counts.EXHAUSTED_IN_CURRENT_CORPUS, 475);
  assert.equal(c14.p0RetractedCount, 2);
  assert.deepEqual(c14.p0RetractedCells, ['hoa_cai:no_boc', 'hong_loan:no_boc']);

  assert.equal(c14.registeredCells, 15);
  assert.equal(c14.releasedUnits, 15);
  assert.equal(c14.counts.RELEASED, 14);
  assert.equal(c14.withheldUnits, 1);
  assert.equal(c14.counts.REGISTERED_WITHHELD, 1);
  assert.equal(c14.s3InvalidatedRfNon31NoSourceTuples, 20);
  assert.ok([87, 99].includes(c14.preparedCohortsTotal));
  assert.ok([82, 94].includes(c14.preparedCellsTotal));

  const blockerAudit = JSON.parse(read('docs/engineering/supporting-campaign/contextual-wave-14/wave14-blocker-and-exhaustion-audit.json'));
  assert.equal(blockerAudit.agentIGatekeeperVerdict.task1SourceResearchAudit, 'PASS');
  assert.equal(blockerAudit.corpusExhaustionSummary.totalNoSourceCells, 475);
});
