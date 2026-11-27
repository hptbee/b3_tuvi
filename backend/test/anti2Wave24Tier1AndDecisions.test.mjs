// Research-only Wave 24 Workstream C (C01-C06): Tier-1 integrity, split-regime verification, decisionCatalog16 audit, and Major-Star residuals.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  MAJOR_AUDIT_MD_PATH,
  PKG_JSON_PATH,
  README_PATH,
  REPO_ROOT,
  TIER1_AUDIT_MD_PATH,
  evaluateAntiPartialCoverageGuard,
  verifyWave24Tier1AndDecisions,
} from '../../docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions/verify.mjs';

const __filename = fileURLToPath(import.meta.url);

describe('Anti 2 Wave 24 (Workstream C, C01-C06) — Tier-1 Integrity, Decisions & Major-Star Residuals', () => {
  it('passes full C01-C06 verification, 33 atomic units / 174 controls, set-based decisionCatalog16, and protected-path checks', () => {
    const selfBuf = fs.readFileSync(__filename);
    assert.equal(selfBuf.includes(0x0d), false);
    assert.equal(selfBuf.at(-1), 0x0a);

    const res = verifyWave24Tier1AndDecisions();
    assert.equal(res.ok, true);
    assert.equal(res.atomicUnits33, 33);
    assert.equal(res.splitRegimeUnits13, 13);
    assert.equal(res.singleRegimeUnits20, 20);
    assert.equal(res.totalControls174, 174);
    assert.equal(res.splitControls85, 85);
    assert.equal(res.singleControls89, 89);
    assert.equal(res.naiveCatalog16Sum, 268);
    assert.equal(res.majorReleasedDistinct, 155);
    assert.equal(res.majorMissingDistinct, 13);
  });

  it('enforces INERT / WITHHELD governance locks and exact markdown SHA pins', () => {
    const pkg = JSON.parse(fs.readFileSync(PKG_JSON_PATH, 'utf8'));
    const readme = fs.readFileSync(README_PATH, 'utf8');
    const tier1Md = fs.readFileSync(TIER1_AUDIT_MD_PATH, 'utf8');
    const majorMd = fs.readFileSync(MAJOR_AUDIT_MD_PATH, 'utf8');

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
    assert.equal(tier1Md.includes(pkg.packageSha256), true);
    assert.equal(majorMd.includes(pkg.packageSha256), true);

    assert.equal(pkg.c03EditorialSubmissionIndex.approvedCount, 0);
    assert.equal(pkg.c03EditorialSubmissionIndex.publishedCount, 0);
    assert.equal(pkg.c03EditorialSubmissionIndex.candidates33.length, 33);
    assert.equal(pkg.c04c05DecisionCatalog16AuditAndMinimalSequence.minimalOwnerDecisionSequence.full334Assured, false);
    assert.equal(pkg.c06MajorStarResidualsAudit.extraUnitOnExistingMenhCell.keptStrictlySeparateFrom155Of168DistinctCells, true);
    assert.equal(pkg.c06MajorStarResidualsAudit.missing13Breakdown.lackingNewPrimaryPassagesIn971And981Count, 8);
    assert.equal(pkg.c06MajorStarResidualsAudit.missing13Breakdown.newlyContextualizedIn971And981Count, 5);
  });

  it('enforces anti-partial-coverage guard on split-regime multi-regime cells', () => {
    const guardRes = evaluateAntiPartialCoverageGuard({
      cell: 'da_la:phuc_duc',
      siblingUnitIds: [
        'P2:da_la:phuc_duc:1',
        'P2:da_la:phuc_duc:2',
        'P2:da_la:phuc_duc:3',
        'P2:da_la:phuc_duc:4',
      ],
      approvedUnitIds: ['P2:da_la:phuc_duc:1'],
      activeDecisionsSet: new Set(['MDC-SUPCTX/1#SUP-SOLO', 'MDC-SUPCTX/1#SUP-ZONE']),
      cellCoherenceGateDecisions: [
        'MDC-SUPBR/1#SUP-BR',
        'MDC-SUPCTX/1#SUP-SOLO',
        'MDC-SUPCTX/1#SUP-ZONE',
        'MDC-SUPSET/1#SUP-JI',
      ],
    });
    assert.equal(guardRes.fullCellCoverageAllowed, false);
    assert.equal(guardRes.partialCellClaimRejected, true);
    assert.equal(guardRes.cellReleaseDelta, 0);
    assert.equal(guardRes.guardStatus, 'PARTIAL_COVERAGE_REJECTED_BY_GUARD');
  });

  it('verify.mjs --check CLI exits 0', () => {
    execFileSync(
      process.execPath,
      [
        'docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions/verify.mjs',
        '--check',
      ],
      { cwd: REPO_ROOT, stdio: 'pipe' },
    );
  });
});
