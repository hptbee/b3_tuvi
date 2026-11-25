import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave20ExternalAcquisition,
} from '../../docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Wave 20 Workstreams C & D — External Classical Source Acquisition & Supporting-Star Expansion', () => {
  it('passes deterministic LF, path-hygiene, packageSha256, live ENGINE_CAST witnesses, zero-overlap, and fail-closed governance checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);

    const res = verifyWave20ExternalAcquisition();
    assert.equal(res.ok, true);
    assert.equal(res.acquiredTotalRecords, 30);
    assert.equal(res.newEntriesFromNoSource, 26);
    assert.equal(res.upgradesFromLocatorOnly, 4);
    assert.equal(res.postWave20StructuredPipelineCount, 316);
    assert.equal(res.uniqueClassicalSourcesCount, 4);
  });

  it('enforces INERT / WITHHELD governance locks and pins exact packageSha256 in README', () => {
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
    assert.equal(pkg.accounting.overlapWithLedger241Count, 0);
    assert.equal(pkg.accounting.overlapWithBarredOrQuarantinedCount, 0);
    assert.equal(readme.includes(pkg.packageSha256), true);
  });

  it('verify.mjs --check CLI exits 0', () => {
    execFileSync(
      process.execPath,
      [
        'docs/engineering/release-preparation/supporting-wave20-external-classical-acquisition/verify.mjs',
        '--check',
      ],
      { cwd: REPO_ROOT, stdio: 'pipe' },
    );
  });
});
