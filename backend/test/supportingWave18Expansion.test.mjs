import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  EXPANSION_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave18SupportingExpansion,
} from '../../docs/engineering/release-preparation/supporting-wave18-wave3-expansion/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Wave 18 Workstream E2 — 49-Cell Supporting-Star Expansion (241 -> 290/948)', () => {
  it('passes deterministic LF, path-hygiene, packageSha256, zero-overlap, live ENGINE_CAST witness, and fail-closed governance checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);

    const res = verifyWave18SupportingExpansion();
    assert.equal(res.ok, true);
    assert.equal(res.candidatesVerified, 49);
    assert.equal(res.w3SourceReady, 6);
    assert.equal(res.w3SourceLimited, 43);
    assert.equal(res.witnessesVerified, 98);
    assert.equal(res.newStructuredPipelineCells, 290);
  });

  it('enforces strict INERT / WITHHELD governance locks and pins exact packageSha256 in README.md', () => {
    const pkg = JSON.parse(fs.readFileSync(EXPANSION_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');

    assert.equal(pkg.ownerAuthorized, false);
    assert.equal(pkg.releaseAuthorized, false);
    assert.equal(pkg.isPermissionToPublish, false);
    assert.equal(pkg.interpretationAllowed, false);
    assert.equal(pkg.claimedReleasedDelta, 0);
    assert.equal(pkg.sourceAuthentication, 'UNRESOLVED');
    assert.equal(pkg.rights, 'UNRESOLVED');
    assert.equal(pkg.accounting.priorWave16PipelineCells, 241);
    assert.equal(pkg.accounting.wave18AddedCells, 49);
    assert.equal(pkg.accounting.overlapWithPrior241, 0);
    assert.equal(pkg.accounting.newStructuredPipelineCells, 290);
    assert.deepEqual(pkg.accounting.evidenceClassificationHistogram, {
      NEEDS_DOMAIN_DECISION: 6,
      INSUFFICIENT_EVIDENCE: 43,
    });
    assert.equal(readme.includes(pkg.packageSha256), true);
  });

  it('verify.mjs --check CLI exits 0', () => {
    execFileSync(
      process.execPath,
      ['docs/engineering/release-preparation/supporting-wave18-wave3-expansion/verify.mjs', '--check'],
      { cwd: REPO_ROOT, stdio: 'pipe' },
    );
  });
});
