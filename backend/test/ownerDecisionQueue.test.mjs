/**
 * backend/test/ownerDecisionQueue.test.mjs
 *
 * Test suite for the consolidated Owner Decision Queue:
 *   - Verifies deterministic checks, link hygiene, path hygiene, and LF endings.
 *   - Verifies 7 input artifact pins and package digest binding.
 *   - Verifies queue item targets, fail-closed governance, and P0 immediate ROI.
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

describe('Wave 17 Workstream A/B/D — Consolidated Owner Decision Queue', () => {
  it('passes deterministic LF, path-hygiene, link, 7-pin, and queue target checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false, 'Test file must not have CR');
    assert.equal(rawSelf.at(-1), 0x0a, 'Test file must end with LF');
    assert.notEqual(rawSelf.at(-2), 0x0a, 'Test file must not have double trailing LF');

    const res = verifyOwnerDecisionQueue();
    assert.equal(res.ok, true);
    assert.equal(res.pinsChecked, 7);
    assert.equal(res.queueItemsChecked, 4);
    assert.equal(res.governanceFailClosed, true);
  });

  it('pins exact packageSha256 and governance locks in companion docs', () => {
    const queueJson = JSON.parse(fs.readFileSync(QUEUE_JSON_PATH, 'utf8'));
    const docText = fs.readFileSync(QUEUE_MD_PATH, 'utf8');

    assert.equal(docText.includes(queueJson.packageSha256), true);
    assert.equal(docText.includes('isPermissionToPublish: false'), true);
    assert.equal(docText.includes('OD-DEL-TIER1-01'), true);
    assert.equal(docText.includes('M3:menh:that_sat:19'), true);
    assert.equal(docText.includes('OD-DOM-CLUSTERS-ALL-01'), true);
    assert.equal(docText.includes('OD-CT13-FINAL-12'), true);
  });

  it('verifies the two P0 immediate queue items have actionable approval snippets', () => {
    const queueJson = JSON.parse(fs.readFileSync(QUEUE_JSON_PATH, 'utf8'));
    const p0Items = queueJson.queue.filter((q) => q.priority === 'P0_IMMEDIATE');
    assert.equal(p0Items.length, 2);

    const tier1 = p0Items.find((q) => q.decisionKey === 'OD-DEL-TIER1-01');
    assert.ok(tier1);
    assert.equal(tier1.status, 'AWAITING_OWNER_DECISION');
    assert.ok(tier1.approvalCommentSnippet.includes('OD-DEL-TIER1-01'));

    const thatSat19 = p0Items.find((q) => q.decisionKey === 'M3:menh:that_sat:19');
    assert.ok(thatSat19);
    assert.equal(thatSat19.status, 'AWAITING_OWNER_DECISION');
    assert.ok(thatSat19.approvalCommentSnippet.includes('M3:menh:that_sat:19'));
  });
});
