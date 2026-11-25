/**
 * backend/test/ownerDecisionQueue.test.mjs
 *
 * Test suite for the reconciled Consolidated Owner Decision Queue (Wave 18 Workstream C):
 *   - Verifies deterministic checks, link hygiene, path hygiene, and LF endings.
 *   - Verifies 9 input artifact pins and package digest binding.
 *   - Verifies exact unique-cell accounting (131 unique cells, 0 double-counting).
 *   - Verifies live V3 counts (14/14 Mệnh already complete, 16/79 distinct supporting stars).
 *   - Verifies zero unsupported Zero-Risk claims and canonical OD-SUP-TIER1-01 + OD-DEL-TIER1-01 alignment.
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  QUEUE_JSON_PATH,
  QUEUE_MD_PATH,
  verifyOwnerDecisionQueue,
} from '../../docs/planning/adoption/pending/verify-owner-decision-queue.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Wave 18 Workstream C — Reconciled Consolidated Owner Decision Queue', () => {
  it('passes deterministic LF, path-hygiene, link, 9-pin, zero-double-count, and queue target checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false, 'Test file must not have CR');
    assert.equal(rawSelf.at(-1), 0x0a, 'Test file must end with LF');
    assert.notEqual(rawSelf.at(-2), 0x0a, 'Test file must not have double trailing LF');

    const res = verifyOwnerDecisionQueue();
    assert.equal(res.ok, true);
    assert.equal(res.pinsChecked, 9);
    assert.equal(res.queueItemsChecked, 4);
    assert.equal(res.uniqueCellsCovered, 131);
    assert.equal(res.governanceFailClosed, true);
  });

  it('pins exact packageSha256, live V3 counts, and governance locks in companion docs', () => {
    const queueJson = JSON.parse(fs.readFileSync(QUEUE_JSON_PATH, 'utf8'));
    const docText = fs.readFileSync(QUEUE_MD_PATH, 'utf8');

    assert.equal(docText.includes(queueJson.packageSha256), true);
    assert.equal(docText.includes('isPermissionToPublish: false'), true);
    assert.equal(docText.includes('OD-SUP-TIER1-01'), true);
    assert.equal(docText.includes('OD-DEL-TIER1-01'), true);
    assert.equal(docText.includes('M3:menh:that_sat:19'), true);
    assert.equal(docText.includes('OD-DOM-CLUSTERS-94-01'), true);
    assert.equal(docText.includes('OD-CT13-01..06'), true);
    assert.equal(docText.includes('14 / 14'), true);
    assert.equal(docText.includes('16 / 79'), true);
    assert.equal(/Zero-Risk/i.test(docText), false);
  });

  it('verifies exact unique-cell accounting without double-counting and canonical P0 approval snippets', () => {
    const queueJson = JSON.parse(fs.readFileSync(QUEUE_JSON_PATH, 'utf8'));
    assert.equal(queueJson.liveBaselineVerifiedFromV3Release.majorStarMenhReleasedCells, 14);
    assert.equal(queueJson.liveBaselineVerifiedFromV3Release.majorStarNonMenhReleasedCells, 141);
    assert.equal(queueJson.liveBaselineVerifiedFromV3Release.supportingStarReleasedDistinctStars, 16);

    assert.equal(queueJson.summary.totalUniqueCellsCovered, 131);
    assert.equal(queueJson.summary.doubleCountedCells, 0);

    const q1 = queueJson.queue.find((q) => q.queueId === 'QUEUE_1_TIER1_DELEGATION');
    const q2 = queueJson.queue.find((q) => q.queueId === 'QUEUE_2_THAT_SAT_19');
    const q3 = queueJson.queue.find((q) => q.queueId === 'QUEUE_3_DOMAIN_CLUSTERS');
    const q4 = queueJson.queue.find((q) => q.queueId === 'QUEUE_4_FINAL_13_CHINHTINH');

    assert.equal(q1.uniqueCellCount, 24);
    assert.equal(q2.uniqueCellCount, 0);
    assert.equal(q2.additionalUnitCount, 1);
    assert.equal(q3.uniqueCellCount, 94);
    assert.equal(q4.uniqueCellCount, 13);

    assert.ok(q1.approvalCommentSnippet.includes('OD-SUP-TIER1-01 APPROVED'));
    assert.ok(q1.approvalCommentSnippet.includes('OD-DEL-TIER1-01 APPROVED'));
    assert.ok(q1.approvalCommentSnippet.includes('714ca04f'));
    assert.ok(q2.approvalCommentSnippet.includes('M3:menh:that_sat:19'));
  });
});
