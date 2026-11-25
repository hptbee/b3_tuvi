import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave19Canonical948Census,
} from '../../docs/engineering/release-preparation/supporting-wave19-canonical-948-census/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Wave 19 Workstreams D1 & D2 — Canonical 948-Cell Reconciliation & Wave 3 Passage Audit', () => {
  it('passes deterministic LF, path-hygiene, packageSha256, 948/948 disjoint partition, D2 audit, and fail-closed governance checks', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);

    const res = verifyWave19Canonical948Census();
    assert.equal(res.ok, true);
    assert.equal(res.totalClassifiedCells, 948);
    assert.deepEqual(res.categoryCounts, {
      RELEASED: 33,
      AUTHORED_CANDIDATE_EVIDENCE_COMPLETE: 24,
      AUTHORED_CANDIDATE_BLOCKED_OR_GATED: 184,
      SOURCE_READY_CANDIDATE: 6,
      SOURCE_LOCATOR_ONLY_INSUFFICIENT_EVIDENCE: 43,
      BARRED_TAN_BIEN_OD_SRC_TB_01: 171,
      BARRED_KV_POINT2_OD_SUP_KV_01: 12,
      QUARANTINED: 8,
      MATHEMATICALLY_UNREACHABLE: 2,
      NO_SOURCE: 465,
    });
    assert.equal(res.d2AuditedCount, 43);
    assert.equal(res.d2UpgradedCount, 0);
    assert.equal(res.d2RemainingLocatorOnlyCount, 43);
    assert.equal(res.d2ClassicalFilesPinned, 26);
    assert.equal(res.d2DisprovedNearMissesVerified, 8);
  });

  it('reconciles 473 vs 290 vs 646 exactly and enforces INERT / WITHHELD governance locks', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');

    assert.equal(pkg.publication, 'WITHHELD');
    assert.equal(pkg.registeredInV3Release, false);
    assert.equal(pkg.interpretationAllowed, false);
    assert.equal(pkg.ownerAuthorized, false);
    assert.equal(pkg.releaseAuthorized, false);
    assert.equal(pkg.isPermissionToPublish, false);
    assert.equal(pkg.claimedReleasedDelta, 0);
    assert.equal(pkg.sourceAuthentication, 'UNRESOLVED');
    assert.equal(pkg.rights, 'UNRESOLVED');

    assert.equal(pkg.reconciliation.structuredPipeline290Breakdown.total, 290);
    assert.equal(pkg.reconciliation.censusWave14Reconciliation.reconciledSourceResearched, 473);
    assert.equal(pkg.reconciliation.censusWave14Reconciliation.reconciledNoSource475, 475);
    assert.equal(pkg.reconciliation.censusWave14Reconciliation.postWave14AddedToLedger241Count, 10);
    assert.deepEqual(pkg.reconciliation.censusWave14Reconciliation.p0RetractedExhaustedCells, [
      'hoa_cai:no_boc',
      'hong_loan:no_boc',
    ]);
    assert.equal(pkg.reconciliation.wave18Reconciliation.reconciledWave18Remaining646, 646);
    assert.equal(readme.includes(pkg.packageSha256), true);
  });

  it('verify.mjs --check CLI exits 0', () => {
    execFileSync(
      process.execPath,
      ['docs/engineering/release-preparation/supporting-wave19-canonical-948-census/verify.mjs', '--check'],
      { cwd: REPO_ROOT, stdio: 'pipe' },
    );
  });
});
