import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';

import {
  README_PATH,
  REPO_ROOT,
  WAVE23_JSON_PATH,
  verifyWave23AdvancedAnti3Handoffs,
} from '../../docs/engineering/release-preparation/advanced-wave23-anti3-handoffs/verify.mjs';

describe('Anti 2 Wave 23 (Cohort D — Workstreams D01-D03) — Advanced Interpretation Anti 3 Handoffs', () => {
  it('verifies D01 gap matrix & 42 ASTs, D02 Phi Tinh/Tu Hoa/Temporal contracts, and D03 7-axis synthesis contracts', () => {
    const res = verifyWave23AdvancedAnti3Handoffs();
    assert.equal(res.ok, true);
    assert.equal(res.d01GapEntriesCount, 24);
    assert.equal(res.d01ActionableSpecsCount, 14);
    assert.equal(res.d01AstTreesValidated, 42);
    assert.equal(res.d01WitnessCount, 30);
    assert.equal(res.d02WitnessCount, 17);
    assert.equal(res.d03AxesCount, 7);
    assert.equal(res.d03RulesCount, 18);
    assert.equal(res.d03WitnessCount, 15);
  });

  it('enforces strict INERT/WITHHELD/AI_NO_DECISION/non-scoring locks and 5-point Anti 3 + Anti 1 handoffs in README', () => {
    const doc = JSON.parse(fs.readFileSync(WAVE23_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');

    assert.equal(doc.status, 'INERT');
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.registeredInV3Release, false);
    assert.equal(doc.interpretationAllowed, false);
    assert.equal(doc.ownerAuthorized, false);
    assert.equal(doc.releaseAuthorized, false);
    assert.equal(doc.isPermissionToPublish, false);
    assert.equal(doc.claimedReleasedDelta, 0);
    assert.equal(doc.sourceAuthentication, 'UNRESOLVED');
    assert.equal(doc.rights, 'UNRESOLVED');
    assert.equal(doc.scoring, 'NONE');
    assert.equal(doc.netting, false);
    assert.equal(doc.universalPrecedence, null);
    assert.equal(doc.winnerProfileId, null);
    assert.equal(doc.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(doc.definiteFutureEventPredictionsAllowed, false);

    assert.equal(readme.includes(doc.packageSha256), true);
    for (let i = 1; i <= 5; i += 1) {
      assert.equal(readme.includes(`Handoff Point ${i}`), true);
    }
  });

  it('verify.mjs --check CLI exits 0', () => {
    const out = execFileSync(
      process.execPath,
      ['docs/engineering/release-preparation/advanced-wave23-anti3-handoffs/verify.mjs', '--check'],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    assert.equal(out.includes('PASS Wave 23 Cohort D check:'), true);
  });
});
