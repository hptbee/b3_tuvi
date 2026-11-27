// Research-only Wave 23 activation readiness, editorial drafts, and owner decision consolidation test suite.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave23SupportingActivationReadiness,
} from '../../docs/engineering/release-preparation/supporting-wave23-activation-readiness/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 23 (Cohort B, B01-B06) — Supporting Knowledge Activation Readiness', () => {
  it('passes dynamic 948/334 readiness audit, 0-eligible B02 check, 25 drafts, 75 live witnesses, and protected-path checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);

    const res = verifyWave23SupportingActivationReadiness();
    assert.equal(res.ok, true);
    assert.equal(res.totalCanonicalCells, 948);
    assert.equal(res.activeResearchScopeCells, 334);
    assert.equal(res.unreleasedActiveCells, 301);
    assert.equal(res.eligibleToProgressNow, 0);
    assert.equal(res.editorialDraftsCount, 25);
    assert.equal(res.verifiedWitnessesCount, 75);
    assert.deepEqual(res.primaryBlockerCounts, {
      ALREADY_RELEASED: 33,
      READY_FOR_EDITORIAL_REVIEW: 0,
      DOMAIN_GATED: 129,
      SOURCE_AUTHENTICATION_GATED: 0,
      RIGHTS_GATED: 23,
      HUMAN_PLATE_VERIFICATION_GATED: 27,
      SCHOOL_RECONCILIATION_GATED: 43,
      TEMPORAL_D7_GATED: 38,
      SOURCE_READY_NEEDS_IMPLEMENTATION: 7,
      SOURCE_LOCATOR_ONLY: 34,
    });
  });

  it('enforces INERT / WITHHELD governance locks and README SHA pins', () => {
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
    assert.equal(pkg.expertVerified, false);
    assert.equal(readme.includes(pkg.packageSha256), true);
  });

  it('verify.mjs --check CLI exits 0', () => {
    execFileSync(
      process.execPath,
      [
        'docs/engineering/release-preparation/supporting-wave23-activation-readiness/verify.mjs',
        '--check',
      ],
      { cwd: REPO_ROOT, stdio: 'pipe' },
    );
  });
});
