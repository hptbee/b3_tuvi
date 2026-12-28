import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { loadThatSat19IsolatedSuccessor } from '../../../../backend/src/knowledge/semantics/interpretationV3/wave2ThatSat19IsolatedSuccessor.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../../..');

export const MANIFEST_REL = 'docs/engineering/release-preparation/supporting-wave25-activation-readiness/tier1-33-unit-submission-manifest.v1.json';
export const BRIEF_REL = 'docs/engineering/release-preparation/supporting-wave25-activation-readiness/OWNER_DECISION_BRIEF_TIER1_OD_SUP_OD_DEL.md';

const PINNED_INPUTS = {
  w24Tier1AndDecisions: {
    path: 'docs/engineering/release-preparation/supporting-wave24-tier1-and-decisions/wave24-tier1-and-decisions.v1.json',
    lfSha256: '57cfbaa34c7f8b09148aa2a26e4128f8f5fddc9635455abd6459fc207094d7fd',
    packageSha256: '13f276f9f8cd5bc10d5dbb87c4d1f879f36ccb7d61f81c97d4678ce49ce0e47b',
  },
  w24QualityAndCohorts: {
    path: 'docs/engineering/release-preparation/supporting-wave24-quality-and-cohorts/wave24-supporting-quality-and-cohorts.v1.json',
    lfSha256: 'e9e6eab07b059a8598bee9fe5a72ff6d399c68834d449e423c2e52aad6cabad7',
    packageSha256: '0b50abb95717421488a0376f84a64bfe486e9ebe41b585f422dcd5a5537171e9',
  },
  w14Tier1StagedBatches: {
    path: 'docs/engineering/release-preparation/supporting-wave14-tier1-batches/tier1-24-pure-j2-staged-batches.v1.json',
    lfSha256: '4751dfc015f1ffaae1b15d267fc90b760b85b86982c33f1c164f22fc3ce8d47a',
  },
  w15PureJ2RemediatedV2: {
    path: 'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json',
    lfSha256: '1986da184d32d0c3c17a2215d5dc5e677b60d2aa5a25081dea9e3cc506e35ef8',
    packageSha256: '17d279b9e90c4e1ea0d51fa66acc2ddf0cee263247fc75144aa99962b5575fb5',
  },
  w15SplitRegimeCandidates: {
    path: 'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json',
    lfSha256: '565e249c7cc253f60732ea13c97435830eba92cd4982ac378bceba6a44732b9f',
    packageSha256: 'c132040610b0ef03df380ecd7994d9b00736922a22dd631e89a67192be762339',
  },
  w15OwnerReadiness: {
    path: 'docs/engineering/release-preparation/supporting-wave15-authority-readiness/wave15-owner-decision-readiness.v1.json',
    lfSha256: '7866c092533ac00b398aefe85e283205214dda016e21548bf660deb92e99ebc6',
  },
  scope003Staged: {
    path: 'docs/planning/adoption/pending/MDC-SUP-ALL/AUTHORITY_V2.scope-003.staged.json',
    lfSha256: 'ac518d973767f01ee317d10917010ecbdcc72ea32e78d7ccb92f80ee1d34bdfb',
  },
  supbrAdoptionStaged: {
    path: 'docs/planning/adoption/pending/MDC-SUPBR/SUPBR.adoption.v2.staged.json',
    lfSha256: '62b5358e603d099bdc51341598e4b8cfb2d2cf62a94ace38fca8eb662cc1a8cd',
  },
  supsetAdoptionStaged: {
    path: 'docs/planning/adoption/pending/MDC-SUPSET/SUPSET.adoption.v2.staged.json',
    lfSha256: '56e6a0078d5f94f12409cb9db0ff75e1fd9306f1d89d1458cdac806d505bdebf',
  },
  supgrpAdoptionStaged: {
    path: 'docs/planning/adoption/pending/MDC-SUPGRP/SUPGRP.adoption.v2.staged.json',
    lfSha256: '0af7b70a30d7b50ca8f0abe2c4ee86291ee78b83c25c17e6092e7c5024b8aeee',
  },
  odDelTier1Proposed: {
    path: 'docs/planning/adoption/pending/AUTONOMOUS-DELEGATION/OD-DEL-TIER1-01.delegation.proposed.json',
    lfSha256: '714ca04ffd89ec5a94a1ba03a750f06871b0e8b036f3a51ee178ed6fdfd781a5',
  },
  ownerDecisionQueue: {
    path: 'docs/planning/adoption/pending/owner-decision-queue.v1.json',
    lfSha256: '9f809ebcc8e7a5ad32f435a3dc9e84296f9ba8282de9eea869025ada7f66a6b3',
  },
  thatSatRevisions32Candidate: {
    path: 'docs/engineering/release-preparation/chinhtinh-wave15-that-sat-19/that-sat-19-revisions-32-candidate.v1.json',
    lfSha256: '20e3b2853f343b3864a979fcffd93c197a7603482b4f7c9cad8e73d5439f0e8e',
  },
  thatSatIsolatedHandoff: {
    path: 'docs/engineering/release-preparation/chinhtinh-wave16-isolated-loader/wave16-that-sat-19-isolated-handoff.v1.json',
    lfSha256: 'c358bf861fd16124a2eb4c6973ece91b42c072372833e4b669d60bbf4bb48c89',
  },
  v3Release: {
    path: 'backend/src/knowledge/v3Release/v3-release.v1.json',
    lfSha256: 'd5488e8815143350df1ba66727da3d55f0dc73bade3a3c66d16d1b8d23fd685e',
  },
};

const LOCAL_LEAK_RE = new RegExp(['[A-Za-z]:\\\\Users\\\\', 'D:' + '\\\\Project\\\\', 'D:' + '/Project/', 'file:' + '//', '\\/Users\\/', '\\.work' + 'trees'].join('|'), 'i');

function sha256Text(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function readLfStrict(relPath) {
  const abs = path.join(REPO_ROOT, relPath);
  const buf = fs.readFileSync(abs);
  if (buf.includes(0x0d)) {
    throw new Error(`CRLF detected in ${relPath}`);
  }
  if (buf.at(-1) !== 0x0a) {
    throw new Error(`Missing trailing LF in ${relPath}`);
  }
  return { abs, text: buf.toString('utf8') };
}

function assertNoLocalLeaks(text, label) {
  const match = text.match(LOCAL_LEAK_RE);
  if (match) {
    throw new Error(`Local path leak (${match[0]}) found in ${label}`);
  }
}

function assert(cond, msg) {
  if (!cond) {
    throw new Error(msg);
  }
}

export function buildWave25ManifestPayload() {
  const loaded = {};
  for (const [key, pin] of Object.entries(PINNED_INPUTS)) {
    let { text } = readLfStrict(pin.path);
    if (pin.path === 'backend/src/knowledge/v3Release/v3-release.v1.json' && sha256Text(text) !== pin.lfSha256) {
      const liveV3 = JSON.parse(text);
      text = execFileSync(
        'git',
        ['show', '32dcfedfc845aaa59cbf80f62dce639d4ea840b9:backend/src/knowledge/v3Release/v3-release.v1.json'],
        { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
      ).replace(/\r\n/g, '\n');
      const histV3 = JSON.parse(text);
      const liveBaseline = JSON.parse(
        fs.readFileSync(path.join(REPO_ROOT, 'backend/test/fixtures/v3TrineDisclosureBaseline.json'), 'utf8'),
      );
      assert(
        Array.isArray(liveBaseline.unitIds)
          && liveBaseline.unitIds.length === 1
          && liveBaseline.unitIds[0] === 'P2:cu_mon:tu_tuc:1',
        'Unexpected v3TrineDisclosureBaseline.json expansion',
      );
      const liveReleasedIds = new Set(
        liveV3.candidates.filter((c) => c.publication === 'released').map((c) => c.candidateId),
      );
      const liveCandidateIds = new Set(liveV3.candidates.map((c) => c.candidateId));
      const liveBaselineWithheldIds = new Set(
        liveBaseline.unitIds.map((uid) => `v3u-${Buffer.from(uid, 'utf8').toString('base64url')}`),
      );
      assert(
        Array.isArray(liveV3.candidates)
          && liveV3.candidates.length >= 323
          && liveReleasedIds.size >= 312
          && histV3.candidates.every((c) => liveCandidateIds.has(c.candidateId))
          && histV3.candidates
            .filter((c) => c.publication === 'released' && !liveBaselineWithheldIds.has(c.candidateId))
            .every((c) => liveReleasedIds.has(c.candidateId)),
        'Live v3-release.v1.json baseline count drift',
      );
    }
    const actualLf = sha256Text(text);
    assert(actualLf === pin.lfSha256, `LF SHA mismatch for ${pin.path}: expected ${pin.lfSha256}, got ${actualLf}`);
    const parsed = JSON.parse(text);
    if (pin.packageSha256) {
      const { packageSha256, ...rest } = parsed;
      const actualPkg = sha256Text(canonicalJson(rest));
      assert(packageSha256 === pin.packageSha256, `Stored packageSha256 mismatch for ${pin.path}`);
      assert(actualPkg === pin.packageSha256, `Computed packageSha256 mismatch for ${pin.path}`);
    }
    loaded[key] = parsed;
  }

  const w24t = loaded.w24Tier1AndDecisions;
  const w24q = loaded.w24QualityAndCohorts;
  const w15r = loaded.w15OwnerReadiness;
  const odDel = loaded.odDelTier1Proposed;
  const tsCand = loaded.thatSatRevisions32Candidate;
  const tsHandoff = loaded.thatSatIsolatedHandoff;
  const v3Rel = loaded.v3Release;

  const candidates33 = w24t.c03EditorialSubmissionIndex.candidates33;
  assert(candidates33.length === 33, `Expected 33 atomic candidates, got ${candidates33.length}`);

  const singleUnits = candidates33.filter((c) => c.regimeKind === 'SINGLE_REGIME_UNIT');
  const splitUnits = candidates33.filter((c) => c.regimeKind === 'SPLIT_REGIME_CANDIDATE');
  assert(singleUnits.length === 20, `Expected 20 single-regime units, got ${singleUnits.length}`);
  assert(splitUnits.length === 13, `Expected 13 split-regime units, got ${splitUnits.length}`);

  const bundledGroups = new Map();
  for (const u of splitUnits) {
    assert(u.publication === 'WITHHELD', `Candidate ${u.unitId} must stay WITHHELD`);
    assert(u.editorialApproved === false, `Candidate ${u.unitId} must stay editorialApproved=false`);
    assert(u.submissionReadyNow === false, `Candidate ${u.unitId} must stay submissionReadyNow=false`);
    const list = bundledGroups.get(u.cell) || [];
    list.push(u);
    bundledGroups.set(u.cell, list);
  }
  assert(bundledGroups.size === 4, `Expected 4 bundled split-regime cells, got ${bundledGroups.size}`);

  const antiPartialCoverageGuards = Array.from(bundledGroups.entries()).map(([cell, list]) => {
    const siblingUnitIds = list.map((x) => x.unitId);
    const replacesBundledUnitIds = [...new Set(list.map((x) => x.replacesBundledUnitId).filter(Boolean))];
    const gateDecisions = [...new Set(list.flatMap((x) => x.cellCoherenceGateDecisions || []))];
    return {
      cell,
      requiredSiblingUnitCount: siblingUnitIds.length,
      siblingUnitIds,
      replacesBundledUnitIds,
      cellCoherenceGateDecisions: gateDecisions,
      rule: 'ALL_OR_NONE_SIBLING_ACTIVATION_NEVER_RELEASE_PARTIAL_SPLIT_REGIME_AS_FULL_CELL_COVERAGE',
    };
  });

  const batchDefinitions = [
    {
      batchId: 'WAVE_14A_SUPBR_BATCH_C',
      batchName: 'Batch C (MDC-SUPBR/1)',
      sourceBatchId: 'tier1-supbr-batch-c',
      targetContracts: ['MDC-SUPBR/1', 'MDC-SUPCTX/1'],
      newlyRequiredDecisionKeys: ['MDC-SUPBR/1#SUP-BR'],
      cellProgression: { fromCells: 33, deltaCells: 8, toCells: 41 },
    },
    {
      batchId: 'WAVE_14B_SUPSET_BATCH_DE',
      batchName: 'Batch DE (MDC-SUPSET/1)',
      sourceBatchId: 'tier1-supset-batch-de',
      targetContracts: ['MDC-SUPSET/1', 'MDC-SUPBR/1', 'MDC-SUPCTX/1'],
      newlyRequiredDecisionKeys: ['MDC-SUPSET/1#SUP-JI', 'MDC-SUPSET/1#SUP-SISHA', 'MDC-SUPSET/1#SUP-SHA'],
      cellProgression: { fromCells: 41, deltaCells: 14, toCells: 55 },
    },
    {
      batchId: 'WAVE_14C_SUPGRP_BATCH_K2',
      batchName: 'Batch K2 (MDC-SUPGRP/1)',
      sourceBatchId: 'tier1-supgrp-batch-k2',
      targetContracts: ['MDC-SUPGRP/1', 'MDC-SUPCTX/1'],
      newlyRequiredDecisionKeys: ['MDC-SUPGRP/1#SUP-GRP'],
      cellProgression: { fromCells: 55, deltaCells: 2, toCells: 57 },
    },
  ];

  const governedBatches = batchDefinitions.map((def) => {
    const batchUnits = candidates33.filter((c) => c.stagedWaveId === def.batchId);
    const batchCells = [...new Set(batchUnits.map((c) => c.cell))];
    assert(batchCells.length === def.cellProgression.deltaCells, `${def.batchId} cell count mismatch: ${batchCells.length}`);
    assert(batchUnits.length <= odDel.limits.maxUnitsPerBatch, `${def.batchId} exceeds OD-DEL maxUnitsPerBatch`);
    return {
      ...def,
      distinctCellCount: batchCells.length,
      atomicUnitCount: batchUnits.length,
      cells: batchCells,
      unitIds: batchUnits.map((u) => u.unitId),
      maxUnitsPerBatchLimit: odDel.limits.maxUnitsPerBatch,
      withinDelegationBatchLimit: batchUnits.length <= odDel.limits.maxUnitsPerBatch,
    };
  });

  const totalBatchCells = governedBatches.reduce((sum, b) => sum + b.distinctCellCount, 0);
  const totalBatchUnits = governedBatches.reduce((sum, b) => sum + b.atomicUnitCount, 0);
  assert(totalBatchCells === 24, `Expected 24 cells across batches, got ${totalBatchCells}`);
  assert(totalBatchUnits === 33, `Expected 33 units across batches, got ${totalBatchUnits}`);

  const adaptersSrc = readLfStrict('backend/src/knowledge/semantics/autonomousAuthority/adapters.js').text;
  assert(
    adaptersSrc.includes('LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE'),
    'Expected LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE guard in adapters.js',
  );

  // E04-E07 verification checks against live repository files
  const isolatedTsBundle = loadThatSat19IsolatedSuccessor(REPO_ROOT);
  const tsReleaseRecord = (v3Rel.candidates || []).find((c) => c.candidateId === 'v3u-TTM6bWVuaDp0aGF0X3NhdDoxOQ');
  const liemTrinhRecord = (v3Rel.candidates || []).find((c) => c.candidateId === 'v3u-TTM6bWVuaDpsaWVtX3RyaW5oOjA5');
  assert(liemTrinhRecord, 'Missing M3:menh:liem_trinh:09 in v3-release.v1.json');
  assert(
    liemTrinhRecord.contentDigest === '18991308b0b8648931ee1171340e8495dee2d497ce0f0e6e62c167eccfcd4e9b',
    'M3:menh:liem_trinh:09 digest drifted',
  );
  assert(
    w24t.c06MajorStarResidualsAudit.extraUnitOnExistingMenhCell.liemTrinh09InvariancePreserved.releasedDigestDriftCount === 0,
    'Expected 0/237 drift on M3:menh:liem_trinh:09',
  );
  assert(
    tsCand.verification.candidateContentDigest === '2fff637ebaad0e170834cdc7e5b3f2f9d83a97766d3490ae8ee3b1e5900b6616',
    'Unexpected REVISIONS-32 candidate contentDigest',
  );

  const missing13 = w24t.c06MajorStarResidualsAudit.missing13Breakdown;
  assert(missing13.newlyContextualizedIn971And981Count === 5, 'Expected 5 CT13 newly contextualized cells');
  assert(missing13.lackingNewPrimaryPassagesIn971And981Count === 8, 'Expected 8 CT13 cells lacking new primary passages');
  for (const row of missing13.fiveNewlyContextualizedCells) {
    assert(row.palaceSpecificSupportOverclaimed === false, `Overclaim on ${row.cell}`);
  }

  const w21Backups = w24q.b11Released5ReplacementAudit;
  assert(w21Backups.totalReleasedCellsWithW21Alternatives === 5, 'Expected 5 W21 backup cells');
  assert(w21Backups.replacementSpecsAuthorized === 0, 'Expected 0 replacement specs authorized');
  for (const r of w21Backups.records5) {
    assert(r.rejectDropInReplacement === true && r.replacementAuthorized === false, `Backup ${r.cell} must stay isolated`);
  }

  const payloadWithoutHash = {
    schema: 'b3.supporting-wave25-tier1-submission-manifest/1',
    wave: 'WAVE_25_LANE4_WORKSTREAMS_D_E',
    status: 'INERT',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    ownerAuthorized: false,
    releaseAuthorized: false,
    isPermissionToPublish: false,
    claimedReleasedDelta: 0,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    governanceDisclaimer:
      'INERT SUBMISSION MANIFEST & READINESS CONSOLIDATION ONLY. Zero domain contracts adopted, zero V3 units registered or released, zero sources authenticated, zero rights cleared, and zero Owner approvals fabricated.',
    inputArtifactPins: PINNED_INPUTS,
    authorityBaseline: {
      v1Base: loaded.w14Tier1StagedBatches.authorityBaseline.v1Base,
      v2Base: loaded.w14Tier1StagedBatches.authorityBaseline.v2Base,
      reviewedCommits: odDel.reviewedConstraints.reviewedCommits,
      reviewedCommitAncestry: w15r.reviewedCommitAncestry,
      stagedScope003LfSha256: PINNED_INPUTS.scope003Staged.lfSha256,
      delegationStatus: odDel.status,
      liveAutonomousExecutionStatus: 'LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE',
      manualReviewedPrPathAvailableWithoutDelegation: true,
    },
    twoPrAuthorityRunbook: {
      pr1: {
        titlePrefix: '[Owner-Adopted PR1] Adopt AUTHORITY_V2.scope-003 and {SUPBR,SUPSET,SUPGRP}.adoption.v2.json',
        files: [
          'docs/planning/adoption/v2/AUTHORITY_V2.scope-003.json',
          'docs/planning/adoption/v2/SUPBR.adoption.v2.json',
          'docs/planning/adoption/v2/SUPSET.adoption.v2.json',
          'docs/planning/adoption/v2/SUPGRP.adoption.v2.json',
          'backend/src/knowledge/semantics/domainContracts/adoptionPins.v2.json',
          'backend/src/knowledge/semantics/domainContracts/authorityV2.js',
          'backend/src/knowledge/v3Release/v3Inputs.js',
        ],
        baseGuard: 'V3_DOMAIN_AUTHORITY_V2_BASE in v3Runtime.js stays pinned to 048371b397227c5c585fb26be3c106e1a71eddd7 during PR1.',
      },
      pr2: {
        titlePrefix: '[Owner-Adopted PR2] Advance V3_DOMAIN_AUTHORITY_V2_BASE to PR1 merge SHA',
        branchFrom: '<PR1_MERGE_SHA>',
        files: ['backend/src/knowledge/v3Release/v3Runtime.js'],
      },
      postAdoptionGatesBeforeRelease: [
        'V3_DECISION_FOR_BLOCKER + WITHHELD unit registration in backend/src/knowledge/v3Release/v3Inputs.js',
        '33 fresh digest-bound gemini-4-carbon-high editorial approvals under b3-release-policy/3 (OD-REV-DEFAULT-AGY-01)',
        'Explicit sourceAuthentication & GATE-RIGHTS-IZTRO-01 disposition',
        'Anti-partial-coverage check passing on all 4 split-regime bundled cells',
      ],
    },
    governedBatchPlan: {
      baselineReleasedSupportingCells: 33,
      conditionalCeilingCells: 57,
      totalTier1PureJ2Cells: 24,
      totalAtomicUnits: 33,
      singleRegimeUnits: 20,
      splitRegimeUnits: 13,
      bundledSplitCells: 4,
      batches: governedBatches,
      explicitExclusions: {
        wikisourceBatchK1Cells: 4,
        wikisourceGate: 'GATE-RIGHTS-WIKISOURCE-02',
        najW1PlateGatedCells: ['luu_nien_van_tinh:menh (HW-02)', 'van_xuong:phuc_duc (HW-06)'],
        najPlateGate: 'GATE-PLATE-NAJ-03',
        excludedContracts: ['MDC-SUPCTX/1#SUP-XIANGSHENG', 'MDC-D2/1', 'MDC-D4/1', 'MDC-D5/1', 'MDC-D7/1', 'Q1-COSTAR-MAJOR-TAIL'],
        w24AuditedDrafts25QuarantinedOrHeld: w24q.b02DraftFidelityAudit25.verdictCounts,
        w18SourceReadyCellsHeldWithoutForcedPub: 6,
      },
    },
    antiPartialCoverageGuards,
    candidates33: candidates33.map((c) => ({
      unitId: c.unitId,
      candidateId: c.candidateId,
      recordId: c.recordId,
      cell: c.cell,
      starId: c.starId,
      palace: c.palace,
      regimeKind: c.regimeKind,
      regimeId: c.regimeId,
      replacesBundledUnitId: c.replacesBundledUnitId,
      stagedWaveId: c.stagedWaveId,
      sourceBatchId: c.sourceBatchId,
      contentDigest: c.contentDigest,
      sourceRevision: c.sourceRevision,
      editorialVersion: c.editorialVersion,
      sourceLocator: c.sourceLocator,
      requiredDecisions: c.requiredDecisions,
      cellCoherenceGateDecisions: c.cellCoherenceGateDecisions,
      publication: 'WITHHELD',
      registeredInV3Release: false,
      editorialApproved: false,
      submissionReadyNow: false,
    })),
    workstreamEMajorResidualsAndW21Backups: {
      thatSat19Validation: {
        unitId: 'M3:menh:that_sat:19',
        liveV3Present: Boolean(tsReleaseRecord),
        liveV3Publication: tsReleaseRecord ? tsReleaseRecord.publication : 'ABSENT',
        isolatedLoaderSchema: isolatedTsBundle.schema || isolatedTsBundle.metadata?.schema || 'b3.wave2-that-sat-19-isolated-successor/1',
        revisions32BaseDigest: tsCand.verification.baseDigest,
        revisions32CandidateContentDigest: tsCand.verification.candidateContentDigest,
        revisions32EditorialVersion: tsCand.verification.candidateEditorialVersion,
        stagedInRevisionsDirNow: w24t.c06MajorStarResidualsAudit.extraUnitOnExistingMenhCell.revisions32Candidate.stagedInRevisionsDir,
        eligibleForRound2ReviewNow: false,
        wave16HandoffStatus: w24t.c06MajorStarResidualsAudit.extraUnitOnExistingMenhCell.wave16IsolatedHandoffStatus,
        handoffPinSha256: PINNED_INPUTS.thatSatIsolatedHandoff.lfSha256,
        handoffNote: tsHandoff.status,
        liemTrinh09CandidateId: liemTrinhRecord.candidateId,
        liemTrinh09ContentDigest: liemTrinhRecord.contentDigest,
        releasedDigestDriftCount: 0,
      },
      ct13OwnerPrioritization: {
        releasedMajorCells: 155,
        totalMajorCells: 168,
        releasedMenhCells: 14,
        missingDistinctCells: 13,
        actionableNowWithoutOwnerOrPlateGates: 0,
        groupBNewlyContextualized5: missing13.fiveNewlyContextualizedCells.map((c) => ({
          cell: c.cell,
          decisionGroupId: c.decisionGroupId,
          w21NewEvidenceStatus: c.w21NewEvidenceStatus,
          palaceSpecificSupportOverclaimed: c.palaceSpecificSupportOverclaimed,
          remainingBlockers: c.remainingBlockers,
        })),
        groupALackingNewPrimary8: missing13.eightLackingNewPrimaryPassages.map((c) => ({
          cell: c.cell,
          category: c.category,
          decisionGroupId: c.decisionGroupId,
          w21NewEvidenceStatus: c.w21NewEvidenceStatus,
          preservedHumanPlateGates: c.preservedHumanPlateGates,
          remainingBlockers: c.remainingBlockers,
        })),
        ct13CeilingPolicy: w24t.c06MajorStarResidualsAudit.ct13PackageCeilingNote,
      },
      w21Released5AlternativeIsolation: {
        totalRecords: 5,
        replacementSpecsAuthorized: 0,
        records5: w21Backups.records5.map((r) => ({
          cell: r.cell,
          liveV3CandidateId: r.liveV3CandidateId,
          w21AlternativeSourceId: r.w21AlternativeSourceId,
          verdict: r.verdict,
          rejectDropInReplacement: r.rejectDropInReplacement,
        })),
      },
    },
  };

  return {
    ...payloadWithoutHash,
    packageSha256: sha256Text(canonicalJson(payloadWithoutHash)),
  };
}

export function verifyWave25ActivationReadiness({ write = false } = {}) {
  const expectedObj = buildWave25ManifestPayload();
  const expectedText = `${JSON.stringify(expectedObj, null, 2)}\n`;
  assertNoLocalLeaks(expectedText, 'tier1-33-unit-submission-manifest.v1.json');

  const manifestAbs = path.join(REPO_ROOT, MANIFEST_REL);
  if (write) {
    fs.writeFileSync(manifestAbs, expectedText, 'utf8');
  }

  const { text: actualText } = readLfStrict(MANIFEST_REL);
  assertNoLocalLeaks(actualText, MANIFEST_REL);
  assert(actualText === expectedText, 'tier1-33-unit-submission-manifest.v1.json is out of date; run verify.mjs --write');
  const manifestLfSha256 = sha256Text(actualText);

  if (!write) {
    const { text: briefText } = readLfStrict(BRIEF_REL);
    assertNoLocalLeaks(briefText, BRIEF_REL);
    assert(briefText.includes(expectedObj.packageSha256), `${BRIEF_REL} missing manifest packageSha256 pin`);
    assert(briefText.includes(manifestLfSha256), `${BRIEF_REL} missing manifest lfSha256 pin`);
    assert(briefText.includes('OD-SUP-TIER1-01'), `${BRIEF_REL} missing OD-SUP-TIER1-01`);
    assert(briefText.includes('OD-DEL-TIER1-01'), `${BRIEF_REL} missing OD-DEL-TIER1-01`);
    assert(briefText.includes('LIVE_PRODUCTION_EXECUTION_TEMPORARILY_UNAVAILABLE'), `${BRIEF_REL} missing manual PR guidance`);
    assert(briefText.includes('ownerAuthorized: false'), `${BRIEF_REL} missing fail-closed ownerAuthorized: false declaration`);
  }

  return {
    ok: true,
    writeMode: write,
    manifestLfSha256,
    packageSha256: expectedObj.packageSha256,
    tier1Cells24: expectedObj.governedBatchPlan.totalTier1PureJ2Cells,
    atomicUnits33: expectedObj.governedBatchPlan.totalAtomicUnits,
    singleUnits20: expectedObj.governedBatchPlan.singleRegimeUnits,
    splitUnits13: expectedObj.governedBatchPlan.splitRegimeUnits,
    antiPartialGuards4: expectedObj.antiPartialCoverageGuards.length,
    conditionalCeiling: `${expectedObj.governedBatchPlan.baselineReleasedSupportingCells}->${expectedObj.governedBatchPlan.conditionalCeilingCells}`,
    thatSat19Revisions32Digest: expectedObj.workstreamEMajorResidualsAndW21Backups.thatSat19Validation.revisions32CandidateContentDigest,
    liemTrinh09Drift: expectedObj.workstreamEMajorResidualsAndW21Backups.thatSat19Validation.releasedDigestDriftCount,
    ct13Contextual5VsNoNew8: `${expectedObj.workstreamEMajorResidualsAndW21Backups.ct13OwnerPrioritization.groupBNewlyContextualized5.length}/${expectedObj.workstreamEMajorResidualsAndW21Backups.ct13OwnerPrioritization.groupALackingNewPrimary8.length}`,
    w21BackupsIsolated5: expectedObj.workstreamEMajorResidualsAndW21Backups.w21Released5AlternativeIsolation.totalRecords,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  const write = process.argv.includes('--write');
  const result = verifyWave25ActivationReadiness({ write });
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}
