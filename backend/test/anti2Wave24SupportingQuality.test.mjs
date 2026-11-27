// Research-only Wave 24 independent draft/witness audit, 184-cell cohort partition, and ranked queue test suite.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  verifyWave24SupportingQuality,
} from '../../docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 24 (Cohort B, B01-B12) — Independent Quality Audit & Cohort Consolidation', () => {
  it('passes B01-B12 pin integrity, 25-draft audit, 75+8 live witness checks, 184 partition, W18/W20-21/B11 audits, and 301 queue', () => {
    const rawSelf = fs.readFileSync(__filename);
    assert.equal(rawSelf.includes(0x0d), false);
    assert.equal(rawSelf.at(-1), 0x0a);

    const res = verifyWave24SupportingQuality();
    assert.equal(res.ok, true);
    assert.equal(res.verifiedPinsCount, 14);
    assert.equal(res.totalCanonicalCells, 948);
    assert.equal(res.activeResearchScopeCells, 334);
    assert.equal(res.releasedCellsCount, 33);
    assert.equal(res.unreleasedActiveCells, 301);
    assert.equal(res.excludedOutsideActiveCells, 614);
    assert.equal(res.releasedCellsCount + res.unreleasedActiveCells, res.activeResearchScopeCells);
    assert.equal(res.activeResearchScopeCells + res.excludedOutsideActiveCells, res.totalCanonicalCells);
    assert.equal(res.tier1PureJ2CellsCount, 24);
    assert.equal(res.draftsAuditedCount, 25);
    assert.equal(res.witnessesAuditedCount, 75);
    assert.equal(res.adversarialCounterexamplesCount, 8);
    assert.equal(res.gatedCells184Count, 184);
    assert.equal(res.gatedUnits184Count, 187);
    assert.equal(res.wave18SourceReadyCount, 6);
    assert.equal(res.w2021TotalRecords, 58);
    assert.equal(res.wanli1607MatrixCount, 44);
    assert.equal(res.b11ReleasedBackupCount, 5);
    assert.equal(res.rankedQueueUnreleasedCellsCovered, 301);
    assert.deepEqual(res.draftVerdictCounts, {
      DEFECTIVE_NEEDS_REMEDIATION: 15,
      PARTIAL_SCHOOL_ISOLATED_MISSING_COSTAR_AST: 4,
      PROSE_FAITHFUL_SCHOOL_ISOLATED: 2,
      PASS_FIDELITY_PENDING_GOVERNANCE: 2,
      PASS_WITH_CELL_BUNDLE_CAVEAT: 2,
    });
    assert.deepEqual(res.witnessVerdictCounts, {
      NO_GENUINE_BOUNDARY_SINGLE_CLAUSE: 10,
      GENUINE_BOUNDARY_PASS: 9,
      NO_GENUINE_BOUNDARY_STAR_MOVE_OR_TAUTOLOGY: 5,
      DOCTRINAL_POSITIVE_INVALID: 1,
    });
  });

  it('enforces INERT / WITHHELD / AI_NO_DECISION fail-closed governance locks and README SHA pins', () => {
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
    assert.equal(pkg.winnerProfileId, null);
    assert.equal(pkg.decisionOutcome, 'AI_NO_DECISION');
    assert.equal(readme.includes(pkg.packageSha256), true);
  });

  it('verify.mjs --check CLI exits 0', () => {
    execFileSync(
      process.execPath,
      [
        'docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/verify.mjs',
        '--check',
      ],
      { cwd: REPO_ROOT, stdio: 'pipe' },
    );
  });
});
