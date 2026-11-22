import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalJson } from '../src/knowledge/stars/starContent.js';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';
import {
  CANONICAL_14_BATCH_MANIFEST_PATHS,
  NON_J2_LOCATOR_GATED_UNIT_IDS,
  RELEASE_OPTIMIZER_SCHEMA,
  computeSupportingReleaseOptimization,
  runReleaseOptimizerCli,
} from '../../scripts/release/optimize-supporting-release-waves.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ARTIFACT_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa14-release-optimizer/optimized-release-waves.v1.json';
const REPORT_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa14-release-optimizer/RELEASE_WAVE_OPTIMIZATION_REPORT.md';

const EXPECTED_16_SUBSETS = Object.freeze([
  // [mask, unlockedCohorts, unlockedCells, cleanCohorts, cleanCells, policyCleanCohorts, policyCleanNetNewCells, orBranchCohorts, orBranchNetNewCells, allHostFailClosedCohorts]
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [1, 30, 29, 20, 19, 20, 19, 1, 1, 9],
  [2, 5, 5, 4, 4, 4, 4, 0, 0, 1],
  [3, 45, 44, 28, 27, 28, 27, 3, 3, 14],
  [4, 4, 4, 4, 4, 4, 4, 0, 0, 0],
  [5, 40, 39, 26, 25, 26, 25, 1, 1, 13],
  [6, 9, 9, 8, 8, 8, 8, 0, 0, 1],
  [7, 55, 54, 34, 33, 34, 33, 3, 3, 18],
  [8, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [9, 72, 69, 33, 30, 31, 29, 3, 3, 36],
  [10, 5, 5, 4, 4, 4, 4, 0, 0, 1],
  [11, 93, 90, 46, 43, 43, 41, 5, 5, 42],
  [12, 4, 4, 4, 4, 4, 4, 0, 0, 0],
  [13, 84, 79, 39, 36, 37, 35, 3, 3, 42],
  [14, 9, 9, 8, 8, 8, 8, 0, 0, 1],
  [15, 105, 100, 52, 49, 49, 47, 5, 5, 48],
]);

test('computeSupportingReleaseOptimization deterministically evaluates all 14 batches (105 cohorts / 100 cells) and matches committed JSON artifact byte-for-byte', () => {
  const result = computeSupportingReleaseOptimization({ repoRoot: ROOT });

  assert.equal(result.schema, RELEASE_OPTIMIZER_SCHEMA);
  assert.equal(result.status, 'PENDING_CONTRACT_ADOPTION_INERT');
  assert.equal(result.liveAuthorityActive, false);
  assert.equal(result.promotionAuthorized, false);
  assert.equal(result.publication, 'WITHHELD');
  assert.equal(result.registeredInV3Release, false);
  assert.equal(result.interpretationAllowed, false);
  assert.equal(result.sourceAuthentication, 'UNRESOLVED');
  assert.equal(result.rights, 'UNRESOLVED');
  assert.equal(result.designatedIntegrationWriter, 'Anti 1');

  // Verify V3 baseline counts
  assert.equal(result.v3ReleaseBaseline.totalInventoryCells, 948);
  assert.equal(result.v3ReleaseBaseline.supportingStarCount, 79);
  assert.equal(result.v3ReleaseBaseline.releasedSupportingCellCount, 14);
  assert.equal(result.v3ReleaseBaseline.releasedSupportingUnitCount, 15);
  assert.equal(result.v3ReleaseBaseline.withheldSupportingCellCount, 1);
  assert.deepEqual(result.v3ReleaseBaseline.withheldSupportingCells, ['loc_ton:dien_trach']);
  assert.equal(
    result.v3ReleaseBaseline.v3OverlapCellsInPrepared100.alreadyReleasedSiblingCell.cell,
    'dia_kiep:menh',
  );
  assert.equal(
    result.v3ReleaseBaseline.v3OverlapCellsInPrepared100.alreadyReleasedSiblingCell.netNewReleasedCellContribution,
    0,
  );
  assert.equal(
    result.v3ReleaseBaseline.v3OverlapCellsInPrepared100.registeredWithheldSupersededCell.cell,
    'loc_ton:dien_trach',
  );
  assert.equal(
    result.v3ReleaseBaseline.v3OverlapCellsInPrepared100.registeredWithheldSupersededCell.netNewReleasedCellContribution,
    1,
  );

  // Verify summary totals across 14 batches / 105 cohorts / 100 cells
  assert.equal(CANONICAL_14_BATCH_MANIFEST_PATHS.length, 14);
  assert.equal(result.summary.batchCount, 14);
  assert.equal(result.summary.totalPreparedCohorts, 105);
  assert.equal(result.summary.totalDistinctPreparedCells, 100);
  assert.equal(result.summary.netNewPreparedCellsOverV3Released, 99);
  assert.equal(result.summary.singleCohortRequiringAll4ContractsCount, 0);
  assert.equal(result.summary.supsetAloneUnlockedCohortCount, 0);
  assert.equal(result.summary.cleanNoUnresolvedCohorts, 52);
  assert.equal(result.summary.cleanNoUnresolvedDistinctCells, 49);
  assert.equal(result.summary.policyEligibleCleanCohorts, 49);
  assert.equal(result.summary.policyEligibleCleanDistinctCells, 47);
  assert.equal(result.summary.policyEligibleCleanNetNewCells, 47);
  assert.equal(result.summary.nonJ2LocatorGatedCleanCohorts, 3);
  assert.equal(result.summary.nonJ2LocatorGatedCleanDistinctCells, 2);
  assert.equal(result.summary.nonJ2LocatorGatedCleanNetNewCells, 2);
  assert.equal(result.summary.hasUnresolvedLeafCohorts, 53);
  assert.equal(result.summary.hasUnresolvedLeafDistinctCells, 51);
  assert.equal(result.summary.orBranchPartialMatchCohorts, 5);
  assert.equal(result.summary.orBranchPartialMatchDistinctCells, 5);
  assert.equal(result.summary.orBranchPartialMatchNetNewCells, 5);
  assert.equal(result.summary.allHostFailClosedExtBlockedCohorts, 48);
  assert.equal(result.summary.allHostFailClosedExtBlockedDistinctCells, 46);
  assert.equal(result.summary.allHostFailClosedExtBlockedNetNewCells, 45);
  assert.equal(result.summary.positiveMatchCohortsUnderAll4Contracts, 57);
  assert.equal(result.summary.positiveMatchDistinctCellsUnderAll4Contracts, 54);
  assert.equal(result.summary.preflightValidationErrorCount, 0);
  assert.equal(result.summary.allWitnessesVerifiedEngineCast, true);
  assert.equal(result.summary.allEditorialEightFieldsVerified, true);
  assert.deepEqual(result.summary.waveProgressionReleasedCells, [14, 33, 41, 55, 61, 63, 113]);

  const activeSupporting = new Set(result.authority?.activeSupportingDecisions ?? []);

  // Verify every cohort requires 1..3 contracts (0 require all 4)
  for (const c of result.cohorts) {
    assert.ok(c.requiredContractCount >= 1 && c.requiredContractCount <= 3, `${c.unitId} requiredContractCount=${c.requiredContractCount}`);
    assert.equal(c.requiresAll4ContractsSimultaneously, false);
    assert.equal(c.publication, 'WITHHELD');
    assert.equal(c.registeredInV3Release, false);
    assert.equal(c.interpretationAllowed, false);
    assert.equal(c.promotionAuthorized, false);
    const allDecisionsActive = c.effectiveRequiredDecisions.length > 0 && c.effectiveRequiredDecisions.every((d) => activeSupporting.has(d));
    assert.equal(c.liveAuthorityStatus, allDecisionsActive ? 'EVALUATED_UNDER_ACTIVE_AUTHORITY' : 'UNRESOLVED');
    assert.equal(c.offlineWitnessConsistent, true);
    assert.equal(c.editorialEightFieldsVerified, true);
  }

  // Verify committed JSON artifact matches computed output byte-for-byte
  const rawCommitted = fs.readFileSync(path.join(ROOT, ARTIFACT_REL), 'utf8');
  assert.equal(rawCommitted.includes('\r\n'), false, 'optimized-release-waves.v1.json must use LF-only line endings');
  assert.equal(rawCommitted.endsWith('\n'), true, 'optimized-release-waves.v1.json must end with a trailing newline');
  // SA-14 records a historical V3 input, while the optimizer reads the current one.
  // Verify the historical bytes independently; compare every other field to live output.
  const committed = JSON.parse(rawCommitted);
  const historical = execFileSync('git', ['show', '44800b3285c63ea6795ba9c40c4e77f60150b6a2:backend/src/knowledge/v3Release/v3-release.v1.json'], { cwd: ROOT, maxBuffer: 4 * 1024 * 1024 }).toString('utf8').replaceAll('\r\n', '\n');
  assert.equal(crypto.createHash('sha256').update(historical).digest('hex'), committed.v3ReleaseBaseline.v3ReleaseLfSha256);
  const current = fs.readFileSync(path.join(ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8').replaceAll('\r\n', '\n');
  assert.equal(crypto.createHash('sha256').update(current).digest('hex'), result.v3ReleaseBaseline.v3ReleaseLfSha256);
  for (const snapshot of [committed, result]) {
    const { optimizerSha256, ...payload } = snapshot;
    assert.equal(crypto.createHash('sha256').update(canonicalJson(payload)).digest('hex'), optimizerSha256);
  }
  assert.deepEqual({ ...committed, optimizerSha256: result.optimizerSha256, v3ReleaseBaseline: { ...committed.v3ReleaseBaseline, v3ReleaseLfSha256: result.v3ReleaseBaseline.v3ReleaseLfSha256 } }, result);
});

test('All 16 contract subsets (mask 0..15) and Wave 6.1..6.6 progression (14 -> 33 -> 41 -> 55 -> 61 -> 63 -> 113) match exact specification', () => {
  const result = computeSupportingReleaseOptimization({ repoRoot: ROOT });

  assert.equal(result.contractSubsets16.length, 16);
  for (const [
    mask,
    unlockedCohorts,
    unlockedCells,
    cleanCohorts,
    cleanCells,
    policyCleanCohorts,
    policyCleanNetNewCells,
    orBranchCohorts,
    orBranchNetNewCells,
    allHostFailClosedCohorts,
  ] of EXPECTED_16_SUBSETS) {
    const row = result.contractSubsets16[mask];
    assert.equal(row.subsetMask, mask);
    assert.equal(row.gateUnlockedCohorts, unlockedCohorts, `mask ${mask} gateUnlockedCohorts`);
    assert.equal(row.gateUnlockedDistinctCells, unlockedCells, `mask ${mask} gateUnlockedDistinctCells`);
    assert.equal(row.cleanNoUnresolvedCohorts, cleanCohorts, `mask ${mask} cleanNoUnresolvedCohorts`);
    assert.equal(row.cleanNoUnresolvedDistinctCells, cleanCells, `mask ${mask} cleanNoUnresolvedDistinctCells`);
    assert.equal(row.policyEligibleCleanCohorts, policyCleanCohorts, `mask ${mask} policyEligibleCleanCohorts`);
    assert.equal(row.policyEligibleCleanNetNewCells, policyCleanNetNewCells, `mask ${mask} policyEligibleCleanNetNewCells`);
    assert.equal(row.orBranchPartialMatchCohorts, orBranchCohorts, `mask ${mask} orBranchPartialMatchCohorts`);
    assert.equal(row.orBranchPartialMatchNetNewCells, orBranchNetNewCells, `mask ${mask} orBranchPartialMatchNetNewCells`);
    assert.equal(row.allHostFailClosedExtBlockedCohorts, allHostFailClosedCohorts, `mask ${mask} allHostFailClosedExtBlockedCohorts`);
  }

  // Verify the 6-wave plan
  assert.equal(result.releaseWaves.length, 6);
  const [w1, w2, w3, w4, w5, w6] = result.releaseWaves;

  // Wave 6.1: MDC-SUPCTX/1 alone (4 keys) -> 20 clean cohorts, +19 net-new cells (14 -> 33)
  assert.equal(w1.waveId, 'WAVE_6_1');
  assert.equal(w1.cumulativeDecisionKeyCount, 4);
  assert.equal(w1.waveCohortCount, 20);
  assert.equal(w1.startingReleasedSupportingCells, 14);
  assert.equal(w1.netNewReleasedCellsDelta, 19);
  assert.equal(w1.endingReleasedSupportingCells, 33);
  assert.ok(w1.unitIds.includes('P2:loc_ton:dien_trach:2'));
  assert.ok(w1.unitIds.includes('P2:loc_ton:dien_trach:3'));

  // Wave 6.2: + MDC-SUPBR/1 (5 keys) -> +8 clean cohorts in Batch C, +8 net-new cells (33 -> 41)
  assert.equal(w2.waveId, 'WAVE_6_2');
  assert.equal(w2.cumulativeDecisionKeyCount, 5);
  assert.equal(w2.waveCohortCount, 8);
  assert.equal(w2.startingReleasedSupportingCells, 33);
  assert.equal(w2.netNewReleasedCellsDelta, 8);
  assert.equal(w2.endingReleasedSupportingCells, 41);

  // Wave 6.3: + MDC-SUPSET/1 (8 keys, Trio) -> 15 clean pure-J2 cohorts (8 Batch D + 6 Batch E + loc_ton:dien_trach:4), +14 net-new cells (41 -> 55)
  assert.equal(w3.waveId, 'WAVE_6_3');
  assert.equal(w3.cumulativeDecisionKeyCount, 8);
  assert.equal(w3.waveCohortCount, 15);
  assert.equal(w3.startingReleasedSupportingCells, 41);
  assert.equal(w3.netNewReleasedCellsDelta, 14);
  assert.equal(w3.endingReleasedSupportingCells, 55);
  assert.ok(w3.unitIds.includes('P2:loc_ton:dien_trach:4'));
  assert.deepEqual(w3.existingOrCoUnitCells, ['loc_ton:dien_trach']);

  // Wave 6.4: + MDC-SUPGRP/1 (9 keys, MDC-SUP-ALL) -> +6 clean cohorts in Batch K, +6 net-new cells (55 -> 61)
  assert.equal(w4.waveId, 'WAVE_6_4');
  assert.equal(w4.cumulativeDecisionKeyCount, 9);
  assert.equal(w4.waveCohortCount, 6);
  assert.equal(w4.startingReleasedSupportingCells, 55);
  assert.equal(w4.netNewReleasedCellsDelta, 6);
  assert.equal(w4.endingReleasedSupportingCells, 61);

  // Wave 6.5: Non-J2 locator/plate clearance -> +3 clean cohorts, +2 net-new cells (61 -> 63)
  assert.equal(w5.waveId, 'WAVE_6_5');
  assert.deepEqual(w5.unitIds, NON_J2_LOCATOR_GATED_UNIT_IDS);
  assert.equal(w5.waveCohortCount, 3);
  assert.equal(w5.startingReleasedSupportingCells, 61);
  assert.equal(w5.netNewReleasedCellsDelta, 2);
  assert.equal(w5.endingReleasedSupportingCells, 63);

  // Wave 6.6: Extended blockers across Batches F-J, L, M dia_kiep:menh:1, N 6 Menh -> 53 cohorts (5 or-branch + 48 all-host fail-closed), +50 net-new cells (63 -> 113)
  assert.equal(w6.waveId, 'WAVE_6_6');
  assert.equal(w6.waveCohortCount, 53);
  assert.equal(w6.orBranchPartialMatchCohortCount, 5);
  assert.equal(w6.allHostFailClosedExtBlockedCohortCount, 48);
  assert.equal(w6.startingReleasedSupportingCells, 63);
  assert.equal(w6.netNewReleasedCellsDelta, 50);
  assert.equal(w6.endingReleasedSupportingCells, 113);
  assert.deepEqual(w6.existingOrCoUnitCells, ['dia_kiep:menh']);
  assert.equal(w6.cumulativePreparedCohorts, 105);
  assert.equal(w6.cumulativePreparedDistinctCells, 100);
});

test('Live authority fail-closed enforcement rejects forged authority options and CLI flags, and RELEASE_WAVE_OPTIMIZATION_REPORT.md passes checkMarkdownFile', () => {
  assert.throws(
    () => computeSupportingReleaseOptimization({ repoRoot: ROOT, allowMockAuthority: true }),
    /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
  );
  assert.throws(
    () => computeSupportingReleaseOptimization({ repoRoot: ROOT, authority: { mode: 'OWNER_ADOPTION', adopted: true, simulated: false } }),
    /FORGED_OR_INVALID_AUTHORITY_REJECTED/,
  );

  let errOut = '';
  const code = runReleaseOptimizerCli(['--mock-authority'], {
    repoRoot: ROOT,
    stdout: { write() {} },
    stderr: { write(s) { errOut += s; } },
  });
  assert.equal(code, 2);
  assert.match(errOut, /FORGED_OR_INVALID_AUTHORITY_REJECTED/);

  const reportRaw = fs.readFileSync(path.join(ROOT, REPORT_REL), 'utf8');
  assert.equal(reportRaw.includes('\r\n'), false, 'RELEASE_WAVE_OPTIMIZATION_REPORT.md must use LF-only line endings');
  assert.equal(reportRaw.endsWith('\n'), true, 'RELEASE_WAVE_OPTIMIZATION_REPORT.md must end with a trailing newline');
  assert.match(reportRaw, /14 -> 33 -> 41 -> 55 -> 61 -> 63 -> 113/);
  assert.match(reportRaw, /Anti 2 -> Anti 1/);

  const brokenLinks = checkMarkdownFile(path.join(ROOT, REPORT_REL), ROOT);
  assert.deepEqual(brokenLinks, [], `Broken markdown links in ${REPORT_REL}: ${JSON.stringify(brokenLinks)}`);
});
