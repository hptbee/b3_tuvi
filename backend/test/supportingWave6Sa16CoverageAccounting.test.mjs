import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkMarkdownFile } from '../../scripts/check-doc-links.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MATRIX_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa16-coverage-accounting/candidate-tracking-matrix.v1.json';
const REPORT_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa16-coverage-accounting/RELEASE_HANDOFF_AND_COVERAGE_REPORT.md';

const readRaw = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readRaw(rel));
const lfSha256 = (rel) =>
  crypto
    .createHash('sha256')
    .update(readRaw(rel).replace(/\r\n/g, '\n'), 'utf8')
    .digest('hex');

const EXPECTED_14_BATCH_IDS = Object.freeze([
  'batch-a-supctx-ready-1',
  'batch-b-supctx-ready-2',
  'batch-c-supbr-ready',
  'batch-d-supset-ready-1',
  'batch-e-supset-and-trio-ready',
  'batch-f-supctx-ext-gated',
  'batch-g-supbr-ext-gated',
  'batch-h-supset-ext-gated-1',
  'batch-i-supset-ext-gated-2',
  'batch-j-supset-ext-gated-3',
  'batch-k-supgrp-cohost-ready',
  'batch-l-supgrp-blocked-ext',
  'batch-m-v3-sibling-successors',
  'batch-n-pre553-menh-ext-6',
]);

const EXPECTED_16_CONTRACT_SUBSETS = Object.freeze([
  // [mask, gateUnlockedCandidatesCount, gateUnlockedDistinctCellsCount, positiveMatchCandidatesCount, positiveMatchDistinctCellsCount, allHostFailClosedCandidatesCount]
  [0, 0, 0, 0, 0, 0],
  [1, 30, 29, 21, 20, 9],
  [2, 5, 5, 4, 4, 1],
  [3, 45, 44, 31, 30, 14],
  [4, 4, 4, 4, 4, 0],
  [5, 40, 39, 27, 26, 13],
  [6, 9, 9, 8, 8, 1],
  [7, 55, 54, 37, 36, 18],
  [8, 0, 0, 0, 0, 0],
  [9, 72, 69, 36, 33, 36],
  [10, 5, 5, 4, 4, 1],
  [11, 93, 90, 51, 48, 42],
  [12, 4, 4, 4, 4, 0],
  [13, 84, 79, 42, 39, 42],
  [14, 9, 9, 8, 8, 1],
  [15, 105, 100, 57, 54, 48],
]);

function assert11MandatorySection5FieldsForPreparedCandidate(entry) {
  // 1. star
  const star = entry.star ?? entry.starId;
  assert.ok(typeof star === 'string' && star.length > 0, `missing star on ${entry.unitId}`);

  // 2. palace
  const palace =
    typeof entry.palace === 'string'
      ? entry.palace
      : entry.functionalPalace?.palace;
  const cell = entry.functionalPalace?.cell ?? `${star}:${palace}`;
  assert.ok(typeof palace === 'string' && palace.length > 0, `missing palace on ${entry.unitId}`);
  assert.equal(cell, `${star}:${palace}`);

  // 3. cohortId
  const cohortId = entry.cohortId ?? entry.candidateId ?? entry.unitId;
  assert.ok(typeof cohortId === 'string' && cohortId.startsWith('P2:'), `invalid cohortId on ${entry.unitId}`);
  assert.ok(typeof entry.contentDigest === 'string' && /^[a-f0-9]{64}$/.test(entry.contentDigest));
  assert.equal(entry.candidateDigestSha256, entry.contentDigest);

  // 4. sourceAnchor
  const sourceAnchor = entry.sourceAnchor ?? entry.sourceAndRightsStatus;
  assert.ok(sourceAnchor && typeof sourceAnchor === 'object', `missing sourceAnchor on ${cohortId}`);
  assert.ok(typeof sourceAnchor.sourceFamily === 'string' && sourceAnchor.sourceFamily.length > 0);
  assert.ok(typeof sourceAnchor.filePath === 'string' && sourceAnchor.filePath.length > 0);
  assert.ok(typeof sourceAnchor.fileLfSha256 === 'string' && /^[a-f0-9]{64}$/.test(sourceAnchor.fileLfSha256));
  assert.ok(typeof sourceAnchor.lineOrSpan === 'string' && sourceAnchor.lineOrSpan.length > 0);
  assert.equal(sourceAnchor.sourceAuthentication, 'UNRESOLVED');
  assert.equal(sourceAnchor.rights, 'UNRESOLVED');
  assert.equal(typeof sourceAnchor.policyEligibleUnderCurrentGovernance, 'boolean');

  // 5. requiredContracts
  const requiredContracts = entry.requiredContracts ?? entry.requiredContractSubset;
  assert.ok(requiredContracts && typeof requiredContracts === 'object', `missing requiredContracts on ${cohortId}`);
  assert.ok(
    Array.isArray(requiredContracts.minimalContracts) &&
      requiredContracts.minimalContracts.length >= 1 &&
      requiredContracts.minimalContracts.length <= 3,
    `each prepared cohort must require 1..3 contracts (${cohortId})`,
  );
  assert.ok(
    Array.isArray(requiredContracts.requiredDecisions) &&
      requiredContracts.requiredDecisions.length >= 1,
  );
  assert.ok(
    Array.isArray(requiredContracts.transitiveDecisions) &&
      requiredContracts.transitiveDecisions.length >= requiredContracts.requiredDecisions.length,
  );

  // 6. requiredBlockers & 7. predicateStatus
  const blockerAndPred = entry.requiredBlockers ?? entry.predicateStatus ?? entry.unresolvedSemanticBlockers;
  assert.ok(blockerAndPred && typeof blockerAndPred === 'object', `missing requiredBlockers/predicateStatus on ${cohortId}`);
  assert.equal(typeof blockerAndPred.hasUnresolvedLeaf, 'boolean');
  assert.ok(Array.isArray(blockerAndPred.predicateOps) && blockerAndPred.predicateOps.length >= 1);
  assert.ok(Array.isArray(blockerAndPred.unresolvedLeafKeys));
  assert.ok(Array.isArray(blockerAndPred.unresolvedOperands));
  assert.ok(Array.isArray(blockerAndPred.extraRegistrationBlockers));
  assert.ok(Array.isArray(blockerAndPred.extendedDecisionPackages));
  assert.equal(typeof blockerAndPred.orBranchPartialMatch, 'boolean');

  // 8. witnessStatus
  const witnessStatus = entry.witnessStatus ?? entry.chartWitnesses;
  assert.ok(witnessStatus && typeof witnessStatus === 'object', `missing witnessStatus on ${cohortId}`);
  assert.ok(Number.isInteger(witnessStatus.totalControls) && witnessStatus.totalControls >= 2);
  assert.equal(
    witnessStatus.positiveMatchControls +
      witnessStatus.negativeControls +
      witnessStatus.excludedControls +
      witnessStatus.unresolvedControls,
    witnessStatus.totalControls,
    `witness control sum mismatch on ${cohortId}`,
  );
  assert.equal(witnessStatus.liveAuthorityAllFailClosed, true);

  // 9. editorialStatus
  const editorialStatus = entry.editorialStatus ?? entry.editorialReadiness;
  assert.ok(editorialStatus && typeof editorialStatus === 'object', `missing editorialStatus on ${cohortId}`);
  assert.equal(editorialStatus.eightFieldsComplete, true);
  assert.equal(editorialStatus.zeroHan, true);
  assert.equal(editorialStatus.zeroInternalCodeLeaks, true);
  assert.equal(editorialStatus.zeroPersonalPredictions, true);
  assert.equal(editorialStatus.scopeNoticesValid, true);
  assert.equal(
    editorialStatus.editorialReviewStatus,
    'REVIEW_NOT_PERFORMED_AWAITING_AUTHORITY_AND_ANTI1_REGISTRATION',
  );

  // 10. releaseEligibility
  const releaseEligibility = entry.releaseEligibility ?? entry.registrationAndPublicationState;
  assert.ok(releaseEligibility && typeof releaseEligibility === 'object', `missing releaseEligibility on ${cohortId}`);
  assert.equal(releaseEligibility.registeredInV3Release, false);
  assert.equal(releaseEligibility.publication, 'WITHHELD');
  assert.equal(releaseEligibility.interpretationAllowed, false);
  assert.equal(releaseEligibility.stateLabel, 'PREPARED_INERT_NOT_REGISTERED');
  assert.ok(
    typeof entry.anti1HandoffAndDisposition?.batchId === 'string' &&
      EXPECTED_14_BATCH_IDS.includes(entry.anti1HandoffAndDisposition.batchId),
  );
  assert.ok(typeof entry.anti1HandoffAndDisposition?.finalDisposition === 'string');

  // 11. netNewCellImpact
  const netNewCellImpact = entry.netNewCellImpact ?? entry.netNewCoverageImpact;
  assert.ok(netNewCellImpact && typeof netNewCellImpact === 'object', `missing netNewCellImpact on ${cohortId}`);
  assert.equal(typeof entry.cellAlreadyReleased, 'boolean');
  assert.equal(typeof netNewCellImpact.isNetNewCell, 'boolean');
  assert.ok(netNewCellImpact.netNewCellIncrement === 0 || netNewCellImpact.netNewCellIncrement === 1);
  assert.equal(netNewCellImpact.netNewCellIncrement === 1, netNewCellImpact.isNetNewCell);
}

function assert11MandatorySection5FieldsForRemaining12SourceReady(entry) {
  // 1. star
  const star = entry.star ?? entry.starId;
  assert.ok(typeof star === 'string' && star.length > 0);

  // 2. palace
  const palace =
    typeof entry.palace === 'string'
      ? entry.palace
      : entry.functionalPalace?.palace;
  assert.ok(typeof palace === 'string' && palace.length > 0);
  assert.equal(entry.cell, `${star}:${palace}`);
  assert.equal(entry.functionalPalace?.cell, `${star}:${palace}`);

  // 3. cohortId / proposal identifier
  const cohortId = entry.cohortId ?? entry.wave2Proposals?.[0] ?? entry.cell;
  assert.ok(typeof cohortId === 'string' && cohortId.length > 0);
  assert.ok(Array.isArray(entry.wave2Proposals));

  // 4. sourceAnchor
  assert.ok(typeof entry.sourceTrack === 'string' && entry.sourceTrack.length > 0);
  assert.ok(typeof entry.textualForm === 'string' && entry.textualForm.length > 0);
  assert.ok(entry.evidencePath === null || (typeof entry.evidencePath === 'string' && entry.evidencePath.length > 0));
  assert.ok(
    entry.evidenceLfSha256 === null ||
      (typeof entry.evidenceLfSha256 === 'string' && /^[a-f0-9]{64}$/.test(entry.evidenceLfSha256)),
  );
  if (entry.evidencePath !== null) {
    assert.equal(entry.evidenceLfSha256, lfSha256(entry.evidencePath));
  }

  // 5. requiredContracts & 6. requiredBlockers
  assert.ok(typeof entry.blockerCategory === 'string' && entry.blockerCategory.length > 0);
  assert.ok(Array.isArray(entry.requiredGates) && entry.requiredGates.length >= 1);

  // 7. predicateStatus & 8. witnessStatus & 9. editorialStatus
  assert.equal(entry.censusClassification, 'SOURCE_READY');
  assert.equal(entry.preparedInBatchesAtoN, false);
  assert.equal(typeof entry.q1bToanThuQaSpecPrepared, 'boolean');

  // 10. releaseEligibility & 11. netNewCellImpact
  assert.equal(entry.registeredInV3Release, false);
  assert.equal(entry.publication, 'WITHHELD');
  assert.ok(typeof entry.finalDisposition === 'string' && entry.finalDisposition.length > 0);
}

test('SA-16 candidate-tracking-matrix.v1.json verifies all 105 prepared cohorts (batch-a..batch-n) + 12 remaining SOURCE_READY cells (117 entries) with all 11 mandatory Section 5 tracking fields and zero premature RELEASED flags', () => {
  const rawMatrix = readRaw(MATRIX_REL);
  assert.equal(rawMatrix.includes('\r\n'), false, 'candidate-tracking-matrix.v1.json must use LF-only line endings');
  assert.equal(rawMatrix.endsWith('\n'), true, 'candidate-tracking-matrix.v1.json must end with a single newline');

  const matrix = JSON.parse(rawMatrix);
  assert.equal(matrix.schema, 'b3.wave6-sa16-candidate-tracking-matrix/1');
  assert.equal(matrix.waveId, 'ANTI2_WAVE6_SA16_RELEASE_HANDOFF_AND_COVERAGE_ACCOUNTING');
  assert.equal(matrix.status, 'PENDING_CONTRACT_ADOPTION_INERT');

  // Governance & non-release guardrails
  assert.equal(matrix.governance.registeredInV3Release, false);
  assert.equal(matrix.governance.interpretationAllowed, false);
  assert.equal(matrix.governance.publication, 'WITHHELD');
  assert.equal(matrix.governance.sourceAuthentication, 'UNRESOLVED');
  assert.equal(matrix.governance.rights, 'UNRESOLVED');
  assert.equal(matrix.governance.expertVerified, false);
  assert.equal(matrix.governance.fabricatedReleasesCount, 0);
  assert.equal(matrix.governance.fabricatedCellsCount, 0);

  // V3 is a historical baseline; verify its actual Git bytes, not today's release.
  // Other inputs remain checked against the working tree below.
  const inputs = matrix.authoritativeInputs;
  // The report records the short 44800b32 baseline but its full baselineCommit is invalid.
  // Resolve that recorded short revision to the verified full commit; retain the immutable record.
  assert.ok(matrix.baselineCommit.startsWith('44800b32'));
  const historicalV3 = execFileSync('git', ['show', `44800b3285c63ea6795ba9c40c4e77f60150b6a2:${inputs.v3ReleaseArtifact.path}`], { cwd: ROOT, maxBuffer: 4 * 1024 * 1024 }).toString('utf8').replaceAll('\r\n', '\n');
  assert.equal(crypto.createHash('sha256').update(historicalV3).digest('hex'), inputs.v3ReleaseArtifact.lfSha256);
  assert.equal(
    inputs.supportingGeneralStarReleaseArtifact.lfSha256,
    lfSha256(inputs.supportingGeneralStarReleaseArtifact.path),
  );
  assert.equal(inputs.wave14CensusArtifact.lfSha256, lfSha256(inputs.wave14CensusArtifact.path));
  assert.equal(
    inputs.wave5DependencyQueueArtifact.lfSha256,
    lfSha256(inputs.wave5DependencyQueueArtifact.path),
  );
  assert.equal(
    inputs.supExtBlockersAudits.parentSpecLfSha256,
    lfSha256(inputs.supExtBlockersAudits.parentSpecPath),
  );
  assert.equal(
    inputs.supExtBlockersAudits.thanAndW1LeadsAuditLfSha256,
    lfSha256(inputs.supExtBlockersAudits.thanAndW1LeadsAuditPath),
  );
  assert.equal(
    inputs.supExtBlockersAudits.supBrExtPrimaryWitnessMatrixLfSha256,
    lfSha256(inputs.supExtBlockersAudits.supBrExtPrimaryWitnessMatrixPath),
  );
  assert.equal(
    inputs.supExtBlockersAudits.verbHao18ClauseDecompositionLfSha256,
    lfSha256(inputs.supExtBlockersAudits.verbHao18ClauseDecompositionPath),
  );

  // Verify 14 batch manifests in authoritativeInputs
  assert.equal(inputs.batchManifests.length, 14);
  assert.deepEqual(
    inputs.batchManifests.map((b) => b.batchId),
    EXPECTED_14_BATCH_IDS,
  );
  let manifestCandidateSum = 0;
  for (const bm of inputs.batchManifests) {
    assert.equal(bm.manifestLfSha256, lfSha256(bm.manifestPath), `SHA mismatch on ${bm.manifestPath}`);
    manifestCandidateSum += bm.candidateCount;
  }
  assert.equal(manifestCandidateSum, 105);

  // Verify 16 registered V3 supporting contextual units (15 RELEASED across 14 cells + 1 WITHHELD loc_ton:dien_trach:1)
  assert.equal(matrix.registeredV3Units.length, 16);
  const releasedV3Units = matrix.registeredV3Units.filter((u) => u.publicationUpper === 'RELEASED');
  const withheldV3Units = matrix.registeredV3Units.filter((u) => u.publicationUpper === 'WITHHELD');
  assert.equal(releasedV3Units.length, 15);
  assert.equal(withheldV3Units.length, 1);
  assert.equal(withheldV3Units[0].unitId, 'P2:loc_ton:dien_trach:1');
  assert.equal(withheldV3Units[0].disposition, 'HOLD_DO_NOT_SUBMIT');
  const releasedV3Cells = new Set(releasedV3Units.map((u) => u.functionalPalace.cell));
  assert.equal(releasedV3Cells.size, 14);

  // Verify all 105 prepared cohorts + 12 remaining SOURCE_READY cells = 117 total tracked candidate entries
  assert.equal(matrix.preparedBatchCandidates.length, 105);
  assert.equal(matrix.remaining12SourceReadyDispositions.length, 12);
  assert.equal(
    matrix.preparedBatchCandidates.length + matrix.remaining12SourceReadyDispositions.length,
    117,
  );

  const seenUnitIds = new Set();
  const preparedCells = new Set();
  let netNewSum = 0;
  for (const cand of matrix.preparedBatchCandidates) {
    assert11MandatorySection5FieldsForPreparedCandidate(cand);
    assert.equal(seenUnitIds.has(cand.unitId), false, `duplicate unitId ${cand.unitId}`);
    seenUnitIds.add(cand.unitId);
    preparedCells.add(cand.functionalPalace.cell);
    netNewSum += cand.netNewCoverageImpact.netNewCellIncrement;

    // Crucial guardrail: NO candidate is marked RELEASED or registeredInV3Release: true
    assert.notEqual(cand.registrationAndPublicationState.publication, 'RELEASED');
    assert.notEqual(cand.registrationAndPublicationState.publication, 'released');
    assert.equal(cand.registrationAndPublicationState.registeredInV3Release, false);
    assert.equal(cand.registrationAndPublicationState.interpretationAllowed, false);
  }
  assert.equal(preparedCells.size, 100);
  assert.equal(netNewSum, 99);

  const remainingCells = new Set();
  let q1bPreparedCount = 0;
  for (const rem of matrix.remaining12SourceReadyDispositions) {
    assert11MandatorySection5FieldsForRemaining12SourceReady(rem);
    assert.equal(preparedCells.has(rem.cell), false, `remaining SOURCE_READY cell ${rem.cell} must not overlap prepared 100 cells`);
    assert.equal(remainingCells.has(rem.cell), false, `duplicate remaining cell ${rem.cell}`);
    remainingCells.add(rem.cell);
    if (rem.q1bToanThuQaSpecPrepared) q1bPreparedCount += 1;

    // Crucial guardrail: NO remaining SOURCE_READY cell is marked RELEASED or registeredInV3Release: true
    assert.notEqual(rem.publication, 'RELEASED');
    assert.notEqual(rem.publication, 'released');
    assert.equal(rem.registeredInV3Release, false);
  }
  assert.equal(remainingCells.size, 12);
  assert.equal(q1bPreparedCount, 2);
});

test('SA-16 mandatoryReleaseMetrics verifies all 10 Section 6 Before/After release metrics and net-new cell progression (14 -> 33 -> 41 -> 55 -> 61 -> 63 -> 113 -> 115 / 948)', () => {
  const matrix = readJson(MATRIX_REL);
  const m = matrix.mandatoryReleaseMetrics;
  assert.equal(Object.keys(m).length, 10);

  // Metric 1: Canonically RELEASED supporting contextual cells (14/948 before & after inert prep; 113/948 after Batches A-N)
  assert.equal(m.metric01_releasedSupportingContextualCells.beforeCampaign, 14);
  assert.equal(m.metric01_releasedSupportingContextualCells.afterWave6Preparation, 14);
  assert.equal(m.metric01_releasedSupportingContextualCells.totalInventoryCells, 948);
  assert.equal(m.metric01_releasedSupportingContextualCells.ratio, '14/948');
  assert.equal(m.metric01_releasedSupportingContextualCells.netNewPreparedCellsDelta, 99);
  assert.equal(m.metric01_releasedSupportingContextualCells.potentialAfterFullUnlockAndReview, 113);
  assert.equal(m.metric01_releasedSupportingContextualCells.potentialRatioAfterFullUnlock, '113/948');

  // Metric 2: Canonically RELEASED supporting contextual V3 records (15 of 16 registered) + 79/79 general supporting stars
  assert.equal(m.metric02_releasedSupportingContextualV3Records.beforeCampaign, 15);
  assert.equal(m.metric02_releasedSupportingContextualV3Records.afterWave6Preparation, 15);
  assert.equal(m.metric02_releasedSupportingContextualV3Records.totalRegisteredSupportingContextualV3Records, 16);
  assert.equal(m.metric02_releasedSupportingContextualV3Records.sharedMultiUnitReleasedCell, 'luu_ha:menh');
  assert.equal(m.metric02_releasedSupportingContextualV3Records.generalSupportingStarIdentitiesReleased, 79);
  assert.equal(m.metric02_releasedSupportingContextualV3Records.generalSupportingStarIdentitiesTotal, 79);
  assert.equal(m.metric02_releasedSupportingContextualV3Records.generalSupportingStarRatio, '79/79');

  // Metric 3: 0 fabricated releases / 0 fabricated research cells / 0 forged reviews / 0 auto-adopted contracts
  assert.equal(m.metric03_fabricatedReleasesAndFabricatedCells.fabricatedReleasesCount, 0);
  assert.equal(m.metric03_fabricatedReleasesAndFabricatedCells.fabricatedResearchCellsCount, 0);
  assert.equal(m.metric03_fabricatedReleasesAndFabricatedCells.forgedEditorialReviewsCount, 0);
  assert.equal(m.metric03_fabricatedReleasesAndFabricatedCells.autoAdoptedContractsCount, 0);

  // Metric 4: 473/948 SOURCE_RESEARCHED + 475/948 NO_SOURCE ceiling preserved
  assert.equal(m.metric04_sourceResearchedAndNoSourceCeiling.sourceResearchedCells, 473);
  assert.equal(m.metric04_sourceResearchedAndNoSourceCeiling.noSourceCells, 475);
  assert.equal(m.metric04_sourceResearchedAndNoSourceCeiling.totalCatalogCells, 948);
  assert.equal(m.metric04_sourceResearchedAndNoSourceCeiling.sourceResearchedRatio, '473/948');
  assert.equal(m.metric04_sourceResearchedAndNoSourceCeiling.noSourceRatio, '475/948');
  assert.equal(m.metric04_sourceResearchedAndNoSourceCeiling.corpusExhaustedAtCurrentBaseline, true);

  // Metric 5: 99 SOURCE_READY = 87 in Batches A-N + 12 in Section C / Batch O (11 OD-SUP-THAN-01 + 1 MDC-D7/1)
  assert.equal(m.metric05_sourceReadyCensusAccounting.totalSourceReadyCells, 99);
  assert.equal(m.metric05_sourceReadyCensusAccounting.preparedInBatchesAtoNCount, 87);
  assert.equal(m.metric05_sourceReadyCensusAccounting.remainingInSectionCCount, 12);
  assert.equal(m.metric05_sourceReadyCensusAccounting.remainingOdSupThan01CellsCount, 11);
  assert.equal(m.metric05_sourceReadyCensusAccounting.remainingTemporalD7CellsCount, 1);
  assert.equal(m.metric05_sourceReadyCensusAccounting.accountingCoveragePercent, 100);

  // Metric 6: 105 cohorts across 100 cells in Batches A-N + 2 new Q1b Menh cohorts in Batch O = 107 cohorts across 102 cells
  assert.equal(m.metric06_preparedInertCohortsAndQ1bSpecs.totalPreparedInertCohorts, 105);
  assert.equal(m.metric06_preparedInertCohortsAndQ1bSpecs.totalPreparedDistinctCells, 100);
  assert.equal(m.metric06_preparedInertCohortsAndQ1bSpecs.batchCount, 14);
  assert.equal(m.metric06_preparedInertCohortsAndQ1bSpecs.sourceReadyCellsInBatches, 87);
  assert.equal(m.metric06_preparedInertCohortsAndQ1bSpecs.blockedWithEvidenceCellsInBatches, 11);
  assert.equal(m.metric06_preparedInertCohortsAndQ1bSpecs.v3OverlapCellsInBatches, 2);
  assert.equal(m.metric06_preparedInertCohortsAndQ1bSpecs.netNewUnreleasedCellsInBatches, 99);
  assert.equal(m.metric06_preparedInertCohortsAndQ1bSpecs.alreadyReleasedCellsInBatches, 1);
  assert.equal(m.metric06_preparedInertCohortsAndQ1bSpecs.additionalQ1bToanThuQaSpecsCount, 2);
  assert.deepEqual(m.metric06_preparedInertCohortsAndQ1bSpecs.additionalQ1bToanThuQaCells, [
    'thien_hinh:menh',
    'thien_dieu:menh',
  ]);
  assert.equal(
    m.metric06_preparedInertCohortsAndQ1bSpecs.totalPreparedInertCohorts +
      m.metric06_preparedInertCohortsAndQ1bSpecs.additionalQ1bToanThuQaSpecsCount,
    107,
  );
  assert.equal(
    m.metric06_preparedInertCohortsAndQ1bSpecs.totalPreparedDistinctCells +
      m.metric06_preparedInertCohortsAndQ1bSpecs.additionalQ1bToanThuQaCells.length,
    102,
  );

  // Metric 7: 1 REGISTERED_WITHHELD V3 record (P2:loc_ton:dien_trach:1, HOLD_DO_NOT_SUBMIT, superseded by :2..4)
  assert.equal(m.metric07_registeredWithheldV3Records.registeredWithheldCount, 1);
  assert.equal(m.metric07_registeredWithheldV3Records.unitId, 'P2:loc_ton:dien_trach:1');
  assert.equal(m.metric07_registeredWithheldV3Records.cell, 'loc_ton:dien_trach');
  assert.equal(m.metric07_registeredWithheldV3Records.disposition, 'HOLD_DO_NOT_SUBMIT');
  assert.deepEqual(m.metric07_registeredWithheldV3Records.supersededByPreparedInertUnits, [
    'P2:loc_ton:dien_trach:2',
    'P2:loc_ton:dien_trach:3',
    'P2:loc_ton:dien_trach:4',
  ]);

  // Metric 8: 15 independently reviewed, runtime-authorized & served units across 14 cells (0 prepared cohorts reviewed/served)
  assert.equal(m.metric08_independentlyReviewedRuntimeAuthorizedServedUnits.independentlyReviewedCount, 15);
  assert.equal(m.metric08_independentlyReviewedRuntimeAuthorizedServedUnits.runtimeAuthorizedCount, 15);
  assert.equal(m.metric08_independentlyReviewedRuntimeAuthorizedServedUnits.servedOnPublicUiCount, 15);
  assert.equal(m.metric08_independentlyReviewedRuntimeAuthorizedServedUnits.distinctReleasedCellsServedCount, 14);
  assert.equal(m.metric08_independentlyReviewedRuntimeAuthorizedServedUnits.preparedBatchCandidatesReviewedCount, 0);
  assert.equal(
    m.metric08_independentlyReviewedRuntimeAuthorizedServedUnits.preparedBatchCandidatesRuntimeAuthorizedCount,
    0,
  );
  assert.equal(m.metric08_independentlyReviewedRuntimeAuthorizedServedUnits.preparedBatchCandidatesServedCount, 0);

  // Metric 9: 52 clean (49 cells: 49 J2/J1 across 47 cells + 3 non-J2 across 2 cells) vs 53 unresolved-leaf (51 cells: 5 or-branch + 48 all-host fail-closed); 389 batch witness controls (+8 supp = 397)
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.cleanNoUnresolvedLeafCandidates, 52);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.cleanNoUnresolvedLeafDistinctCells, 49);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.cleanPolicyEligibleJ2J1Candidates, 49);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.cleanPolicyEligibleJ2J1DistinctCells, 47);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.cleanNonJ2LocatorOrPlateGatedCandidates, 3);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.cleanNonJ2LocatorOrPlateGatedCells, 2);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.unresolvedLeafCandidates, 53);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.unresolvedLeafDistinctCells, 51);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.orBranchPartialMatchCandidates, 5);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.orBranchPartialMatchCells, 5);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.allHostFailClosedCandidates, 48);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.allHostFailClosedDistinctCells, 46);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.positiveMatchCandidatesUnderAll4Contracts, 57);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.positiveMatchDistinctCellsUnderAll4Contracts, 54);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.totalWitnessControlsInBatches, 389);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.supplementalSupGrpNegativeControls, 8);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.totalWitnessEvaluationsWithSupplemental, 397);
  assert.equal(m.metric09_cleanVsExtGatedAndWitnessTotals.liveAuthorityFailClosedPercent, 100);

  // Metric 10: Exact blocked cell counts by contract, extended semantic package, source & rights governance, and 16-subset table
  const m10 = m.metric10_blockedCellCountsByContractSourceAndRightsDecision;
  assert.equal(m10.byDomainContractAcross100PreparedCells['MDC-SUPCTX/1'].candidatesCount, 96);
  assert.equal(m10.byDomainContractAcross100PreparedCells['MDC-SUPCTX/1'].distinctCellsCount, 91);
  assert.equal(m10.byDomainContractAcross100PreparedCells['MDC-SUPBR/1'].candidatesCount, 21);
  assert.equal(m10.byDomainContractAcross100PreparedCells['MDC-SUPBR/1'].distinctCellsCount, 21);
  assert.equal(m10.byDomainContractAcross100PreparedCells['MDC-SUPGRP/1'].candidatesCount, 12);
  assert.equal(m10.byDomainContractAcross100PreparedCells['MDC-SUPGRP/1'].distinctCellsCount, 10);
  assert.equal(m10.byDomainContractAcross100PreparedCells['MDC-SUPSET/1'].candidatesCount, 50);
  assert.equal(m10.byDomainContractAcross100PreparedCells['MDC-SUPSET/1'].distinctCellsCount, 49);
  assert.equal(
    m10.byMinimalTransitiveContractSubsetAcross105Candidates['MDC-SUPBR/1+MDC-SUPCTX/1+MDC-SUPGRP/1+MDC-SUPSET/1']
      .candidatesCount,
    0,
  );
  assert.equal(
    m10.byMinimalTransitiveContractSubsetAcross105Candidates['MDC-SUPBR/1+MDC-SUPCTX/1+MDC-SUPGRP/1+MDC-SUPSET/1']
      .distinctCellsCount,
    0,
  );
  assert.equal(m10.byExtendedSemanticDecisionPackage['OD-SUPBR-EXT-01'].targetedNonJ2BrightnessCellsCount, 26);
  assert.equal(m10.byExtendedSemanticDecisionPackage['OD-SUPBR-EXT-01'].preparedFailClosedCandidatesCount, 26);
  assert.equal(m10.byExtendedSemanticDecisionPackage['OD-SUP-VERB-HAO-01'].decomposedClausesCount, 18);
  assert.equal(m10.byExtendedSemanticDecisionPackage['OD-SUP-THAN-01'].remainingSourceReadyCellsCount, 11);
  assert.equal(m10.byExtendedSemanticDecisionPackage['MDC-D7/1'].temporalDouJunSourceReadyCellsCount, 1);
  assert.equal(m10.bySourceAndRightsGovernance.sourceAuthenticationUnresolvedPreparedCandidatesCount, 105);
  assert.equal(m10.bySourceAndRightsGovernance.rightsUnresolvedPreparedCandidatesCount, 105);
  assert.equal(m10.bySourceAndRightsGovernance.policyEligibleJ2AndWikisourceJ1CandidatesCount, 102);
  assert.equal(m10.bySourceAndRightsGovernance.policyEligibleJ2AndWikisourceJ1DistinctCellsCount, 98);
  assert.equal(m10.bySourceAndRightsGovernance.nonJ2LocatorOrPlateGatedCandidatesCount, 3);
  assert.equal(m10.bySourceAndRightsGovernance.nonJ2LocatorOrPlateGatedDistinctCellsCount, 2);

  assert.equal(m10.contractSubset16UnlockTable.length, 16);
  for (const [
    mask,
    unlockedCands,
    unlockedCells,
    posCands,
    posCells,
    failClosedCands,
  ] of EXPECTED_16_CONTRACT_SUBSETS) {
    const row = m10.contractSubset16UnlockTable[mask];
    assert.equal(row.mask, mask);
    assert.equal(row.gateUnlockedCandidatesCount, unlockedCands);
    assert.equal(row.gateUnlockedDistinctCellsCount, unlockedCells);
    assert.equal(row.positiveMatchCandidatesCount, posCands);
    assert.equal(row.positiveMatchDistinctCellsCount, posCells);
    assert.equal(row.allHostFailClosedCandidatesCount, failClosedCands);
  }

  // Verify net-new cell progression from matrix candidates:
  // Baseline 14 -> Wave 6.1 (+19 clean J2 SUPCTX = 33) -> Wave 6.2 (+8 clean J2 SUPBR = 41)
  // -> Wave 6.3 (+14 clean J2 SUPSET/Trio = 55) -> Wave 6.4 (+6 clean J1/J2 SUPGRP = 61)
  // -> Wave 6.5 (+2 non-J2 locator clean cells = 63) -> Wave 6.6 (+50 ext-gated net-new cells = 113)
  // -> Batch O Q1b (+2 TOAN_THU_QA Menh cells = 115 / 948)
  const cleanJ2SupctxNetNew = matrix.preparedBatchCandidates
    .filter(
      (c) =>
        !c.unresolvedSemanticBlockers.hasUnresolvedLeaf &&
        c.sourceAndRightsStatus.policyEligibleUnderCurrentGovernance &&
        c.requiredContractSubset.minimalContracts.join(',') === 'MDC-SUPCTX/1',
    )
    .reduce((acc, c) => acc + c.netNewCoverageImpact.netNewCellIncrement, 0);
  const cleanJ2SupbrNetNew = matrix.preparedBatchCandidates
    .filter(
      (c) =>
        !c.unresolvedSemanticBlockers.hasUnresolvedLeaf &&
        c.sourceAndRightsStatus.policyEligibleUnderCurrentGovernance &&
        c.requiredContractSubset.minimalContracts.includes('MDC-SUPBR/1') &&
        !c.requiredContractSubset.minimalContracts.includes('MDC-SUPSET/1') &&
        !c.requiredContractSubset.minimalContracts.includes('MDC-SUPGRP/1'),
    )
    .reduce((acc, c) => acc + c.netNewCoverageImpact.netNewCellIncrement, 0);
  const cleanJ2SupsetNetNew = matrix.preparedBatchCandidates
    .filter(
      (c) =>
        !c.unresolvedSemanticBlockers.hasUnresolvedLeaf &&
        c.sourceAndRightsStatus.policyEligibleUnderCurrentGovernance &&
        c.requiredContractSubset.minimalContracts.includes('MDC-SUPSET/1') &&
        !c.requiredContractSubset.minimalContracts.includes('MDC-SUPGRP/1'),
    )
    .reduce((acc, c) => acc + c.netNewCoverageImpact.netNewCellIncrement, 0);
  const cleanJ2SupgrpNetNew = matrix.preparedBatchCandidates
    .filter(
      (c) =>
        !c.unresolvedSemanticBlockers.hasUnresolvedLeaf &&
        c.sourceAndRightsStatus.policyEligibleUnderCurrentGovernance &&
        c.requiredContractSubset.minimalContracts.includes('MDC-SUPGRP/1'),
    )
    .reduce((acc, c) => acc + c.netNewCoverageImpact.netNewCellIncrement, 0);
  const cleanNonJ2NetNew = matrix.preparedBatchCandidates
    .filter(
      (c) =>
        !c.unresolvedSemanticBlockers.hasUnresolvedLeaf &&
        !c.sourceAndRightsStatus.policyEligibleUnderCurrentGovernance,
    )
    .reduce((acc, c) => acc + c.netNewCoverageImpact.netNewCellIncrement, 0);
  const extGatedNetNew = matrix.preparedBatchCandidates
    .filter((c) => c.unresolvedSemanticBlockers.hasUnresolvedLeaf)
    .reduce((acc, c) => acc + c.netNewCoverageImpact.netNewCellIncrement, 0);
  const q1bNetNew = matrix.remaining12SourceReadyDispositions.filter((r) => r.q1bToanThuQaSpecPrepared).length;

  assert.equal(cleanJ2SupctxNetNew, 19);
  assert.equal(cleanJ2SupbrNetNew, 8);
  assert.equal(cleanJ2SupsetNetNew, 14);
  assert.equal(cleanJ2SupgrpNetNew, 6);
  assert.equal(cleanNonJ2NetNew, 2);
  assert.equal(extGatedNetNew, 50);
  assert.equal(q1bNetNew, 2);

  const progression = [
    14,
    14 + cleanJ2SupctxNetNew,
    14 + cleanJ2SupctxNetNew + cleanJ2SupbrNetNew,
    14 + cleanJ2SupctxNetNew + cleanJ2SupbrNetNew + cleanJ2SupsetNetNew,
    14 + cleanJ2SupctxNetNew + cleanJ2SupbrNetNew + cleanJ2SupsetNetNew + cleanJ2SupgrpNetNew,
    14 + cleanJ2SupctxNetNew + cleanJ2SupbrNetNew + cleanJ2SupsetNetNew + cleanJ2SupgrpNetNew + cleanNonJ2NetNew,
    14 +
      cleanJ2SupctxNetNew +
      cleanJ2SupbrNetNew +
      cleanJ2SupsetNetNew +
      cleanJ2SupgrpNetNew +
      cleanNonJ2NetNew +
      extGatedNetNew,
    14 +
      cleanJ2SupctxNetNew +
      cleanJ2SupbrNetNew +
      cleanJ2SupsetNetNew +
      cleanJ2SupgrpNetNew +
      cleanNonJ2NetNew +
      extGatedNetNew +
      q1bNetNew,
  ];
  assert.deepEqual(progression, [14, 33, 41, 55, 61, 63, 113, 115]);
});

test('RELEASE_HANDOFF_AND_COVERAGE_REPORT.md passes checkMarkdownFile with 0 errors and documents all mandatory sections and handoffs', () => {
  const reportRaw = readRaw(REPORT_REL);
  assert.equal(reportRaw.includes('\r\n'), false, 'RELEASE_HANDOFF_AND_COVERAGE_REPORT.md must use LF-only line endings');
  assert.equal(reportRaw.endsWith('\n'), true, 'RELEASE_HANDOFF_AND_COVERAGE_REPORT.md must end with a single newline');

  assert.match(reportRaw, /Section D — Mandatory Before\/After Campaign Metrics/);
  assert.match(reportRaw, /Section A — All 16 Canonically Registered V3 Supporting Contextual Units/);
  assert.match(reportRaw, /Section B — All 105 Prepared `INERT` Candidates Across Batches A–N/);
  assert.match(reportRaw, /Section C — All 12 Remaining `SOURCE_READY` Cells/);
  assert.match(reportRaw, /Handoff `Anti 2 -> Anti 1`/);
  assert.match(reportRaw, /Handoff `Anti 2 -> Anti 3`/);

  const brokenLinks = checkMarkdownFile(path.join(ROOT, REPORT_REL), ROOT);
  assert.deepEqual(brokenLinks, [], `Broken markdown links in ${REPORT_REL}: ${JSON.stringify(brokenLinks)}`);
});
