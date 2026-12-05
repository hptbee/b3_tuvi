import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifySupporting948Reachability,
} from './verify.mjs';

const __filename = fileURLToPath(import.meta.url);
const LOCAL_LEAK_RE =
  /(?<![a-zA-Z0-9+.-])[A-Za-z]:[\\/]|[\\/](?:Users|home|root)[\\/]|file:\/\/|\\\\[A-Za-z0-9._-]+[\\/]/;

describe('Phase F3 — Supporting Stars 948-Cell Mathematical Reachability Verification', () => {
  it('passes independent algebraic, 17,280+8,640-cast engine sweep, 55 COMPUTED Gregorian witness, and successor.v2 reconciliation checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);
    assert.notEqual(rawSelf.at(-2), 0x0a);
    assert.equal(LOCAL_LEAK_RE.test(rawSelf.toString('utf8')), false);

    const res = verifySupporting948Reachability({ write: false, fullSweep: false });
    assert.equal(res.ok, true);
    assert.equal(res.canonicalDenominator, 948);
    assert.equal(res.reachableCellsCount, 926);
    assert.equal(res.mathematicallyUnreachableCellsCount, 22);
    assert.equal(res.exactMatchWithSuccessorV2, true);
    assert.equal(res.witnessChartsVerified > 0, true);
  });

  it('enforces INERT / WITHHELD governance locks, README packageSha256 pin, and exact 22 unreachable cell families', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');

    assert.equal(pkg.schema, 'b3.supporting-948-reachability-verification/1');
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

    assert.equal(pkg.summary.reclassifiedFromSuccessorV2Count, 0);
    assert.equal(pkg.summary.newlyDiscoveredUnreachableCount, 0);
    assert.equal(pkg.summary.falselyClaimedUnreachableCount, 0);
    assert.equal(pkg.summary.starsWithAll12PalacesAndAll12Branches, 52);
    assert.equal(pkg.summary.starsWithAll12PalacesAndRestrictedBranches, 25);
    assert.equal(pkg.summary.starsWithRestrictedPalacesAndAll12Branches, 2);

    const ttUnreach = pkg.mathematicallyUnreachableCells22.filter((u) => u.starId === 'thien_thuong');
    const tsUnreach = pkg.mathematicallyUnreachableCells22.filter((u) => u.starId === 'thien_su');
    assert.equal(ttUnreach.length, 11);
    assert.equal(tsUnreach.length, 11);
    assert.equal(ttUnreach.some((u) => u.palaceId === 'no_boc'), false);
    assert.equal(tsUnreach.some((u) => u.palaceId === 'tat_ach'), false);
  });

  it('verify.mjs --check CLI exits 0', () => {
    const out = execFileSync(
      process.execPath,
      ['docs/engineering/release-preparation/supporting-948-reachability-verification/verify.mjs', '--check'],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    const parsed = JSON.parse(out);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.reachableCellsCount, 926);
    assert.equal(parsed.mathematicallyUnreachableCellsCount, 22);
  });
});
