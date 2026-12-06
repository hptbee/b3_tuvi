import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';

import {
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave22Ct13SynthesisHandoffs,
} from '../../docs/engineering/release-preparation/synthesis-wave22-ct13-contradictions-handoffs/verify.mjs';

describe('Anti 2 Wave 22 (Cohort M4B) — Final-13 Deepening, Synthesis, Contradictions, Math Proofs & 10-Class Handoffs', () => {
  it('verifies deterministic packageSha256, 13 input pins, Workstreams J/R/S/T/V coverage, live witnesses & math invariants', () => {
    const res = verifyWave22Ct13SynthesisHandoffs();
    assert.equal(res.ok, true);
    assert.equal(res.wsJGroupA, 8);
    assert.equal(res.wsJGroupB, 6);
    assert.equal(res.wsRAxes, 7);
    assert.equal(res.wsSDisputeClusters, 7);
    assert.equal(res.wsSCellsCovered, 94);
    assert.equal(res.wsTMathFindings, 10);
    assert.equal(res.wsTCheckedOrbits, 8640);
    assert.equal(res.wsVClassesPopulated, 10);
    assert.equal(res.historicalV3ReleasedUnits, 237);
    assert.equal(res.historicalV3WithheldUnits, 11);
  });

  it('enforces INERT / WITHHELD / non-scoring / non-netting governance locks and README SHA pin', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');

    assert.equal(pkg.status, 'INERT');
    assert.equal(pkg.publication, 'WITHHELD');
    assert.equal(pkg.registeredInV3Release, false);
    assert.equal(pkg.interpretationAllowed, false);
    assert.equal(pkg.ownerAuthorized, false);
    assert.equal(pkg.releaseAuthorized, false);
    assert.equal(pkg.isPermissionToPublish, false);
    assert.equal(pkg.claimedReleasedDelta, 0);
    assert.equal(pkg.sourceAuthentication, 'UNRESOLVED');
    assert.equal(pkg.rights, 'UNRESOLVED');
    assert.equal(pkg.scoring, 'NONE');
    assert.equal(pkg.netting, false);
    assert.equal(pkg.universalPrecedence, null);
    assert.equal(pkg.definiteFutureEventPredictionsAllowed, false);

    assert.equal(readme.includes(pkg.packageSha256), true);
  });

  it('verify.mjs --check CLI exits 0', () => {
    const out = execFileSync(
      process.execPath,
      ['docs/engineering/release-preparation/synthesis-wave22-ct13-contradictions-handoffs/verify.mjs', '--check'],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    const parsed = JSON.parse(out);
    assert.equal(parsed.ok, true);
  });
});
