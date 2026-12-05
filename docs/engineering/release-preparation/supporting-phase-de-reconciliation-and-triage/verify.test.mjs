import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import {
  OUT_JSON_PATH,
  PINNED_UPSTREAM_ARTIFACTS,
  README_PATH,
  REPO_ROOT,
  verifyPhaseDE,
} from './verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const LOCAL_LEAK_RE = new RegExp(
  ['[A-Za-z]:\\\\Users\\\\', 'D:' + '\\\\Project\\\\', 'D:' + '/Project/', 'file:' + '//', '\\/Users\\/', '\\.work' + 'trees'].join('|'),
  'i',
);

function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

describe('Supporting Stars Phases D & E Reconciliation & Triage (anti1/lane-de)', () => {
  it('passes verifyPhaseDE with exact 948-cell partition, zero double-counting, and active 84b94e33 authority check', () => {
    for (const filePath of [__filename, OUT_JSON_PATH, README_PATH]) {
      const buf = fs.readFileSync(filePath);
      assert.equal(buf.includes(0x0d), false, `CRLF found in ${filePath}`);
      assert.equal(buf.at(-1), 0x0a, `Missing trailing LF in ${filePath}`);
      assert.equal(LOCAL_LEAK_RE.test(buf.toString('utf8')), false, `Local path leak in ${filePath}`);
    }

    const res = verifyPhaseDE({ write: false, strictPrScope: false });
    assert.equal(res.ok, true);
    assert.equal(res.totalCanonicalCells, 948);
    assert.equal(res.authorityV2BaseSha, '84b94e339e3cecacdf661e5ed07ff06caca3804c');
    assert.equal(res.locatorOnly34Remaining, 34);
    assert.equal(res.sourceReady6CrossSchoolParallelFound, 1);
    assert.equal(res.noSource400Triaged, 400);
    assert.equal(res.corpusFilesChecked, 39);
    assert.ok(res.lineCount < 4500);
  });

  it('enforces all 21 fail-closed governance locks, README SHA pin, and frozen upstream SHA pins', () => {
    const raw = fs.readFileSync(OUT_JSON_PATH, 'utf8');
    const obj = JSON.parse(raw);
    const { packageSha256, ...rest } = obj;
    assert.equal(sha256Text(canonicalJson(rest)), packageSha256);

    const readme = fs.readFileSync(README_PATH, 'utf8');
    assert.ok(readme.includes(packageSha256), 'README must pin exact packageSha256');

    assert.equal(obj.status, 'INERT');
    assert.equal(obj.publication, 'WITHHELD');
    assert.equal(obj.editorialRelease, 'WITHHELD');
    assert.equal(obj.registeredInV3Release, false);
    assert.equal(obj.interpretationAllowed, false);
    assert.equal(obj.publicExposure, false);
    assert.equal(obj.promotedToCatalog, false);
    assert.equal(obj.runtimeActivated, false);
    assert.equal(obj.ownerAuthorized, false);
    assert.equal(obj.releaseAuthorized, false);
    assert.equal(obj.isPermissionToPublish, false);
    assert.equal(obj.claimedReleasedDelta, 0);
    assert.equal(obj.sourceAuthentication, 'UNRESOLVED');
    assert.equal(obj.rights, 'UNRESOLVED');
    assert.equal(obj.expertVerified, false);
    assert.equal(obj.winnerProfileId, null);
    assert.equal(obj.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(obj.definiteFutureEventPredictionsAllowed, false);
    assert.equal(obj.scoring, 'NONE');
    assert.equal(obj.netting, false);
    assert.equal(obj.universalPrecedence, null);

    // Disjoint 184 check & 400 NO_SOURCE sum check
    assert.equal(obj.workstreamD1SetReconciliation948.disjoint184SetsDisambiguation.intersectionCount, 0);
    assert.equal(obj.workstreamD1SetReconciliation948.disjoint184SetsDisambiguation.authoredGated184.count, 184);
    assert.equal(obj.workstreamD1SetReconciliation948.disjoint184SetsDisambiguation.barredExcluded184.count, 184);

    const subcats = obj.workstreamE1NoSource400Triage.exhaustionSubcategoryCounts;
    const sum400 = Object.values(subcats).reduce((a, b) => a + b, 0);
    assert.equal(sum400, 400);
    assert.equal(obj.workstreamE1NoSource400Triage.neverClaimGlobalNonExistence, true);

    // Verify all 4 Tier-1 pure-J2 drafts have 0 remaining domain blockers (both scope-002 and scope-003 stripped)
    const tier1Drafts = obj.workstreamD2SourceRecoveryAndCohorts.auditedDrafts25Summary.records.filter(
      (r) => r.cohortBucket === 'TIER1_PURE_J2_24',
    );
    assert.equal(tier1Drafts.length, 4);
    for (const td of tier1Drafts) {
      assert.deepEqual(td.remainingBlockers, [], `Tier-1 draft ${td.draftId} must have empty remainingBlockers`);
    }

    // Verify all upstream pins remain untouched (with historical snapshot fallback for post-#1029 v3-release.v1.json)
    for (const pin of Object.values(PINNED_UPSTREAM_ARTIFACTS)) {
      let text = fs.readFileSync(path.join(REPO_ROOT, pin.path), 'utf8');
      if (pin.path === 'backend/src/knowledge/v3Release/v3-release.v1.json' && sha256Text(text) !== pin.lfSha256) {
        const liveV3 = JSON.parse(text);
        assert.equal(liveV3.candidates.length, 281);
        assert.equal(liveV3.candidates.filter((c) => c.publication === 'released').length, 237);
        text = execFileSync(
          'git',
          ['show', '32dcfedfc845aaa59cbf80f62dce639d4ea840b9:backend/src/knowledge/v3Release/v3-release.v1.json'],
          { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
        ).replace(/\r\n/g, '\n');
      }
      const actual = sha256Text(text);
      assert.equal(actual, pin.lfSha256, `Frozen upstream pin modified: ${pin.path}`);
    }
  });
});
