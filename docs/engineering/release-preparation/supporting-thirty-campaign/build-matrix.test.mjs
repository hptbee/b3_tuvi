import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getStarById } from '../../../../backend/src/engine/starCatalog.js';
import { PALACE_FUNCTION_ORDER } from '../../../../backend/src/engine/palaceCatalog.js';
import { checkMarkdownFile } from '../../../../scripts/check-doc-links.mjs';
import { preflightSupportingBatches } from '../../../../scripts/release/preflight-supporting-batches.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../../../..');
const matrix = JSON.parse(readFileSync(resolve(here, 'matrix.json'), 'utf8'));
const leads = JSON.parse(readFileSync(resolve(here, 'source-leads.json'), 'utf8'));

const BATCH_INPUTS = [
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p1-yang-tuo-j2/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p2-huo-ling-j2/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p3-kong-jie-j3/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p4-dau-quan-j2-temporal/batch.v1.json',
];

test('Campaign files are LF-only, link-valid, and build-matrix.mjs --check exits 0', () => {
  for (const rel of [
    'docs/engineering/release-preparation/supporting-thirty-campaign/README.md',
    'docs/engineering/release-preparation/supporting-thirty-campaign/build-matrix.mjs',
    'docs/engineering/release-preparation/supporting-thirty-campaign/build-matrix.test.mjs',
    'docs/engineering/release-preparation/supporting-thirty-campaign/matrix.json',
    'docs/engineering/release-preparation/supporting-thirty-campaign/source-leads.json',
  ]) {
    const raw = readFileSync(resolve(root, rel), 'utf8');
    assert.equal(raw.includes('\r'), false, `${rel} must be LF-only`);
    assert.equal(raw.endsWith('\n'), true, `${rel} must end with newline`);
    assert.equal(raw.endsWith('\n\n'), false, `${rel} must not end with duplicate blank line`);
  }

  const broken = checkMarkdownFile(resolve(here, 'README.md'), root);
  assert.deepEqual(broken, [], `Broken README links: ${JSON.stringify(broken)}`);

  const stdout = execFileSync(process.execPath, [resolve(here, 'build-matrix.mjs'), '--check'], {
    cwd: root,
    encoding: 'utf8',
  });
  assert.match(stdout, /Verified 30 stars, 360 cells, and 23 new P1-P4 campaign cells \(sum=360\)/);
});

test('30-star matrix enforces exhaustive 360-cell finalDisposition partition, zero double-counting, and baseline parity', () => {
  assert.equal(matrix.schema, 'b3.supporting-thirty-campaign-matrix/1');
  assert.equal(matrix.status, 'COMPLETE_360_CELL_DISPOSITION_INERT');
  assert.equal(matrix.campaignOwnership, 'Antigravity Anti 2 Supporting Knowledge');
  assert.equal(matrix.publication, 'WITHHELD_INERT_PREPARATION_ONLY');
  assert.equal(matrix.stars.length, 30);
  assert.equal(matrix.palaces.length, 12);
  assert.equal(matrix.cells.length, 360);
  for (const star of matrix.stars) assert.ok(getStarById(star), `valid starId: ${star}`);
  for (const palace of matrix.palaces) assert.ok(PALACE_FUNCTION_ORDER.includes(palace), `valid palaceId: ${palace}`);

  assert.deepEqual(matrix.dispositionSummary.byFinalDisposition, {
    ALREADY_PREPARED_COHORT: 100,
    ALREADY_RELEASED_ONLY: 8,
    ALREADY_BATCH_O_Q1B: 2,
    NEW_PREPARED_CAMPAIGN_BATCH_P1_P4: 23,
    RETRACTED_QUARANTINED: 5,
    BLOCKED_NON_INDIVIDUAL_OR_CORRUPT_CLASSICAL: 8,
    BLOCKED_OD_SUP_KV_01_POINT_2: 12,
    BLOCKED_TAN_BIEN_OR_NON_CLASSICAL_SOURCE: 158,
    EXHAUSTED_ZERO_LEGITIMATE_HITS: 44,
  });
  const sum = Object.values(matrix.dispositionSummary.byFinalDisposition).reduce((a, b) => a + b, 0);
  assert.equal(sum, 360);

  const counted = {};
  for (const c of matrix.cells) {
    assert.ok(typeof c.finalDisposition === 'string' && c.finalDisposition.length > 0);
    assert.ok(typeof c.dispositionReason === 'string' && c.dispositionReason.length > 0);
    assert.ok(c.earlierStatuses && typeof c.earlierStatuses === 'object' && !Array.isArray(c.earlierStatuses));
    assert.ok(c.requiredContracts.every((id) => !id.includes('#')), `${c.cell} requiredContracts must stay bare`);
    counted[c.finalDisposition] = (counted[c.finalDisposition] || 0) + 1;
  }
  assert.deepEqual(counted, matrix.dispositionSummary.byFinalDisposition);

  const prepCells = matrix.cells.filter((c) => c.preparedCohortUnits.length > 0);
  const prepUnits = matrix.cells.flatMap((c) => c.preparedCohortUnits);
  const specCells = matrix.cells.filter((c) => c.authoredSpecUnits.length > 0);
  const newCells = matrix.cells.filter((c) => c.newCampaignUnitId !== null);
  assert.equal(prepUnits.length, 105);
  assert.equal(prepCells.length, 100);
  assert.equal(specCells.length, 2);
  assert.equal(newCells.length, 23);

  const dqQuanLoc = matrix.cells.find((c) => c.cell === 'dau_quan:quan_loc');
  assert.equal(dqQuanLoc.finalDisposition, 'NEW_PREPARED_CAMPAIGN_BATCH_P1_P4');
  assert.equal(dqQuanLoc.newCampaignBatchId, 'batch-p4-dau-quan-j2-temporal');
  assert.equal(dqQuanLoc.newCampaignUnitId, 'P2:dau_quan:quan_loc:1');
  assert.equal(dqQuanLoc.newBatchExtraBlockers.includes('OD-SUP-XIONG-EX-01'), true);

  for (const xiongCell of ['dau_quan:tu_tuc', 'dau_quan:tai_bach', 'dau_quan:quan_loc', 'dau_quan:phu_mau']) {
    const row = matrix.cells.find((c) => c.cell === xiongCell);
    assert.equal(row.newBatchExtraBlockers.includes('OD-SUP-XIONG-EX-01'), true, `${xiongCell} must include OD-SUP-XIONG-EX-01`);
  }
  for (const sishaCell of ['kinh_duong:tu_tuc', 'da_la:tu_tuc']) {
    const row = matrix.cells.find((c) => c.cell === sishaCell);
    assert.equal(row.newBatchExtraBlockers.includes('MDC-SUPSET/1#SUP-SHA'), true);
    assert.equal(row.newBatchExtraBlockers.includes('MDC-SUPSET/1#SUP-SISHA'), true);
  }

  const expectedRetracted = [
    'co_than:dien_trach',
    'co_than:phu_mau',
    'co_than:phu_the',
    'co_than:tu_tuc',
    'hong_loan:no_boc',
  ];
  assert.deepEqual(matrix.cells.filter((c) => c.historicalSourceRetracted).map((c) => c.cell).sort(), expectedRetracted);
});

test('Cross-batch preflightSupportingBatches passes on all 4 new P1-P4 batches with 0 errors, 0 conflicts, and INERT status', () => {
  const pf = preflightSupportingBatches({ repoRoot: root, inputs: BATCH_INPUTS });
  assert.equal(pf.preflightValid, true, JSON.stringify({ errors: pf.errors, conflicts: pf.conflicts }));
  assert.equal(pf.validationOk, true);
  assert.equal(pf.hasConflicts, false);
  assert.equal(pf.promotionAuthorized, false);
  assert.equal(pf.publication, 'WITHHELD');
  assert.equal(pf.registeredInV3Release, false);
  assert.equal(pf.interpretationAllowed, false);
  assert.equal(pf.errors.length, 0);
  assert.equal(pf.conflicts.length, 0);
  assert.equal(pf.summary.candidateCount, 23);
  assert.equal(pf.summary.distinctCellCount, 23);
});

test('source-leads.json remains unverified discovery-only', () => {
  assert.equal(leads.schema, 'b3.supporting-thirty-discovery-leads/1');
  assert.equal(leads.status, 'DISCOVERY_ONLY_NOT_SOURCE_READY');
  assert.equal(leads.sourceAuthentication, 'UNRESOLVED');
  assert.equal(leads.rights, 'UNRESOLVED');
  assert.equal(leads.newCandidates, 0);
  assert.equal(leads.publication, 'NONE');
  for (const lead of leads.leads) {
    if (lead.existingLeadPacket) {
      assert.ok(existsSync(resolve(root, lead.existingLeadPacket)), `missing existingLeadPacket: ${lead.existingLeadPacket}`);
    }
  }
});
