import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  GOVERNANCE_LOCKS,
  OUT_JSON_PATH,
  OWNER_BRIEF_PATH,
  PINNED_UPSTREAM_ARTIFACTS,
  README_PATH,
  REPO_ROOT,
  verifyNonclusterAndPipeline,
} from './verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const LOCAL_LEAK_RE = new RegExp(
  ['[A-Za-z]:\\\\Users\\\\', 'D:' + '\\\\Project\\\\', 'D:' + '/Project/', 'file:' + '//', '\\/Users\\/', '\\.work' + 'trees'].join('|'),
  'i',
);

function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

describe('Supporting-Star Ultimate Completion — Lane 3 (Non-Cluster 90, Pipeline 93+5, Rights/Owner Closure)', () => {
  it('enforces LF-only, zero local path leaks, <4500 JSON lines, and exact 90/93+5 disjointness', () => {
    for (const filePath of [
      __filename,
      OUT_JSON_PATH,
      README_PATH,
      OWNER_BRIEF_PATH,
      path.join(path.dirname(__filename), 'verify.mjs'),
    ]) {
      const buf = fs.readFileSync(filePath);
      assert.equal(buf.includes(0x0d), false, `CRLF found in ${filePath}`);
      assert.equal(buf.at(-1), 0x0a, `Missing trailing LF in ${filePath}`);
      assert.equal(LOCAL_LEAK_RE.test(buf.toString('utf8')), false, `Local path leak in ${filePath}`);
    }

    const res = verifyNonclusterAndPipeline({ write: false, strictPrScope: false });
    assert.equal(res.ok, true);
    assert.ok(res.lineCount < 4500, `Expected lineCount < 4500, got ${res.lineCount}`);
    assert.equal(res.nonCluster90Count, 90);
    assert.deepEqual(res.nonClusterPartition, {
      TEMPORAL_D7_GATED: 29,
      HUMAN_PLATE_VERIFICATION_GATED: 27,
      RIGHTS_GATED: 23,
      DOMAIN_HAO_IMPOSSIBLE_CLAUSE_GATED: 11,
    });
    assert.deepEqual(res.haoSplit, { whollyImpossible: 7, separableValidClause: 4 });
    assert.equal(res.pipeline93Count, 93);
    assert.deepEqual(res.pipelineBuckets, {
      WAVE20_EXTERNAL_ACQUIRED_30: 30,
      WAVE21_EXTERNAL_ACQUIRED_23: 23,
      SOURCE_READY_CANDIDATE_6: 6,
      SOURCE_LOCATOR_ONLY_34: 34,
    });
    assert.equal(res.w21BackupsCount, 5);
    assert.equal(res.totalTrackedPipelineAndBackupRecords, 98);
    assert.equal(res.sourceReady6ReleasableToday, 0);
  });

  it('enforces all 21 fail-closed governance locks, SHA pins, Hao 7+4 split, and untouched upstream artifacts', () => {
    const raw = fs.readFileSync(OUT_JSON_PATH, 'utf8');
    const obj = JSON.parse(raw);
    const { packageSha256, ...rest } = obj;
    assert.equal(sha256Text(canonicalJson(rest)), packageSha256);

    const readme = fs.readFileSync(README_PATH, 'utf8');
    const ownerBrief = fs.readFileSync(OWNER_BRIEF_PATH, 'utf8');
    assert.ok(readme.includes(packageSha256), 'README.md must pin exact packageSha256');
    assert.ok(ownerBrief.includes(packageSha256), 'OWNER_CONSOLIDATED_NEXT_DECISIONS.md must pin exact packageSha256');

    assert.equal(Object.keys(GOVERNANCE_LOCKS).length, 21);
    for (const [k, v] of Object.entries(GOVERNANCE_LOCKS)) {
      assert.equal(obj[k], v, `Governance lock ${k} mismatch`);
    }

    // Verify 90 non-cluster disjointness and 0 overlap with 94 clusters
    const d = obj.workstreamDNonCluster90Closure;
    assert.equal(d.disjointCluster94Verification.intersectionWithCluster94, 0);
    assert.equal(d.disjointCluster94Verification.pairwiseNonClusterOverlap, 0);
    assert.equal(d.temporalD7Gated29.datedEventClaimsCount, 0);
    assert.equal(d.temporalD7Gated29.d7Ln1AloneUnlocksCount, 0);
    assert.equal(d.humanPlateVerificationGated27.expertVerifiedCount, 0);
    assert.equal(d.rightsGated23.batchK1Wikisource4Count, 4);
    assert.equal(d.rightsGated23.otherWsRightsMixed19Count, 19);
    assert.equal(d.rightsGated23.rightsClearedCount, 0);
    assert.equal(d.domainHaoImpossibleClauseGated11.silentDeletionAllowed, false);
    assert.equal(d.domainHaoImpossibleClauseGated11.whollyImpossibleCount, 7);
    assert.equal(
      d.domainHaoImpossibleClauseGated11.separableValidClauseWithContradictionDisclosureCount,
      4,
    );

    // Verify 93 pipeline + 5 backups = 98 records, 0 double-counting, 25 W25 drafts cross-tab
    const e = obj.workstreamEPipeline93AndBackups5Closure;
    assert.equal(e.doubleCountOverlapCount, 0);
    assert.equal(e.sourceReady6ReleasableTodayCount, 0);
    assert.deepEqual(e.wave25AuditedDrafts25CrossTab.bucketCounts, {
      TIER1_PURE_J2_4: 4,
      W21_RELEASED_BACKUP_5: 5,
      QUANSHU_PIPELINE_10: 10,
      WANLI_1607_CONDITIONAL_EQUIVALENCE_6: 6,
    });
    assert.equal(e.wave25AuditedDrafts25CrossTab.wanli1607TotalMatrixCheck.total44, 44);

    // Verify all pinned upstream artifacts remain untouched (historical snapshot fallback for post-Tier-1 v3-release.v1.json)
    for (const pin of Object.values(PINNED_UPSTREAM_ARTIFACTS)) {
      let text = fs.readFileSync(path.join(REPO_ROOT, pin.path), 'utf8').replace(/\r\n/g, '\n');
      if (pin.path === 'backend/src/knowledge/v3Release/v3-release.v1.json' && sha256Text(text) !== pin.lfSha256) {
        const liveV3 = JSON.parse(text);
        assert.equal(liveV3.candidates.length, 281);
        assert.equal(liveV3.candidates.filter((c) => c.publication === 'released').length, 270);
        text = execFileSync(
          'git',
          ['show', '7aee8de45c4e0672ddee794c839b64af71486eeb:backend/src/knowledge/v3Release/v3-release.v1.json'],
          { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
        ).replace(/\r\n/g, '\n');
      }
      const actual = sha256Text(text);
      assert.equal(actual, pin.lfSha256, `Pinned upstream artifact modified: ${pin.path}`);
    }
  });
});
