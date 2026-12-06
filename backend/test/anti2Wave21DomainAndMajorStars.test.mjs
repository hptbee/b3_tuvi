import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';

import {
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave21DomainAndMajorStars,
} from '../../docs/engineering/release-preparation/domain-evidence-wave21-clusters-and-ct13/verify.mjs';

describe('Anti 2 Wave 21 — 94 Non-Tier-1 Domain Clusters & 13 Unreleased Major-Star Cells + M3:menh:that_sat:19', () => {
  it('verifies deterministic packageSha256, input pins, 94+14 coverage, live ENGINE_CAST witnesses, and LF/link hygiene', () => {
    const res = verifyWave21DomainAndMajorStars();
    assert.equal(res.ok, true);
    assert.equal(res.workstreamDCells, 94);
    assert.deepEqual(res.clusterCounts, {
      CLUSTER_HAO_INTERPRETATION: 8,
      CLUSTER_COSTAR_PAIRING: 46,
      CLUSTER_EXTENDED_BRIGHTNESS: 26,
      CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: 14,
    });
    assert.equal(res.workstreamEMajorRecords, 14);
    assert.equal(res.historicalV3ReleasedUnits, 237);
    assert.equal(res.historicalV3WithheldUnits, 11);
  });

  it('enforces INERT / WITHHELD governance locks and 5-point Anti 1 handoffs in README', () => {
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

    assert.equal(readme.includes(pkg.packageSha256), true);
    assert.equal(readme.includes('Handoff A — Workstream D'), true);
    assert.equal(readme.includes('Handoff B — Workstream E'), true);
  });

  it('verify.mjs --check CLI exits 0', () => {
    const out = execFileSync(
      process.execPath,
      ['docs/engineering/release-preparation/domain-evidence-wave21-clusters-and-ct13/verify.mjs', '--check'],
      { cwd: REPO_ROOT, encoding: 'utf8' },
    );
    const parsed = JSON.parse(out);
    assert.equal(parsed.ok, true);
  });
});
