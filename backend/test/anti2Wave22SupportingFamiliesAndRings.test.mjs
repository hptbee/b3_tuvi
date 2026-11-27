import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave22SupportingFamiliesAndRings,
} from '../../docs/engineering/release-preparation/supporting-wave22-families-and-rings/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 22 Cohort M4A — Supporting Families & Three Rings', () => {
  it('passes LF hygiene, packageSha256, 79-star coverage, 25 AST trees, live witnesses, and 2880-case ring sweep', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);

    const res = verifyWave22SupportingFamiliesAndRings();
    assert.equal(res.ok, true);
    assert.equal(res.supportingStarsCovered, 79);
    assert.equal(res.trangSinhStagesDocumented, 12);
    assert.equal(res.astsValidated, 25);
    assert.equal(res.sweepCasesVerified, 2880);
    assert.equal(res.corrected948Accounting.historicalStructuredPipelineWave21, 335);
    assert.equal(res.corrected948Accounting.activeStructuredPipelinePostWave21, 334);
    assert.equal(res.corrected948Accounting.remainingNoSource, 400);
    assert.equal(res.corrected948Accounting.sourceLocatorOnly, 34);
    assert.equal(res.corrected948Accounting.mathematicallyUnreachable, 22);
  });

  it('enforces INERT / WITHHELD governance locks and zero overlap / zero release delta', () => {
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
    assert.equal(pkg.supportingMatrixCoverageAudit.overlapWithWave20Or21OrLedger241PipelineExpansionCount, 0);
    assert.equal(pkg.supportingMatrixCoverageAudit.overlapWithBarredOrQuarantinedOrUnreachableCount, 0);
    assert.equal(readme.includes(pkg.packageSha256), true);
  });

  it('verify.mjs --check CLI exits 0', () => {
    execFileSync(
      process.execPath,
      ['docs/engineering/release-preparation/supporting-wave22-families-and-rings/verify.mjs', '--check'],
      { cwd: REPO_ROOT, stdio: 'pipe' },
    );
  });
});
