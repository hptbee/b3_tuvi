import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { createChartCastCache } from '../../scripts/release/preflight-supporting-batches.mjs';
import {
  QUEUE_241_JSON_PATH,
  QUEUE_241_MD_PATH,
  README_PATH,
  W13_REM_JSON_PATH,
  W13_REM_MD_PATH,
  verifyWave14RemediationAndQueue,
} from '../../docs/engineering/release-preparation/supporting-wave14-remediation-and-queue/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 14 PR 2 — Wave 13 25-Cell Remediation, 49 Enriched Witnesses & 241-Cell Queue', () => {
  it('verifies LF endings, zero broken links, SHA-256 digests, all 49 live ENGINE_CAST witnesses, and 241-cell disjointness', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave14RemediationAndQueue({ chartCache: createChartCastCache() });
    assert.equal(res.enrichedWitnessesVerified, 49);
    assert.equal(res.unreachableProofsCount, 10);
    assert.equal(res.distinctPipelineCells, 241);
  });

  it('pins exact Workstream C & D package digests and priority tier invariants in companion docs', () => {
    const w13Doc = JSON.parse(fs.readFileSync(W13_REM_JSON_PATH, 'utf8'));
    const q241Doc = JSON.parse(fs.readFileSync(QUEUE_241_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const w13Md = fs.readFileSync(W13_REM_MD_PATH, 'utf8');
    const q241Md = fs.readFileSync(QUEUE_241_MD_PATH, 'utf8');

    assert.equal(readme.includes(w13Doc.packageSha256), true);
    assert.equal(readme.includes(q241Doc.packageSha256), true);
    assert.equal(w13Md.includes(w13Doc.packageSha256), true);
    assert.equal(q241Md.includes(q241Doc.packageSha256), true);
    assert.equal(q241Md.includes('OD-SUP-TIER1-01'), true);
    assert.equal(w13Md.includes('W14-WSC-FIND-01'), true);
    assert.equal(w13Md.includes('W14-WSC-FIND-02'), true);
  });
});
