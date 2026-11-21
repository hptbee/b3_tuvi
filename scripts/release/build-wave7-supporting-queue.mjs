#!/usr/bin/env node
// Wave 7 Phase A Supporting-Star Release Queue builder and verifier (Anti 1).
// Deterministic, read-only over canonical artifacts; computes live v3-release digests and cross-joins
// Batches A-N (105 cohorts / 100 cells), SA-13 source/rights audit, SA-14 wave optimization,
// SA-09 Batch O (12 cells / 2 Q1b specs), and SA-10 census reconciliation (473/948 unchanged).
// Never mutates v3-release.v1.json, adoption pins, or frozen research, and never marks candidates RELEASED.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unitIdOf } from '../../backend/src/knowledge/v3Release/v3Content.js';
import {
  DEFAULT_REPO_ROOT,
  preflightSupportingBatches,
} from './preflight-supporting-batches.mjs';
import {
  CANONICAL_14_BATCH_MANIFEST_PATHS,
  computeSupportingReleaseOptimization,
} from './optimize-supporting-release-waves.mjs';

export const WAVE7_QUEUE_SCHEMA = 'b3.wave7-supporting-release-queue/1';
export const OUTPUT_JSON_REL =
  'docs/engineering/release-preparation/supporting-wave7-release-queue/wave7-release-queue.generated.json';
export const OUTPUT_README_REL =
  'docs/engineering/release-preparation/supporting-wave7-release-queue/README.md';

const V3_RELEASE_REL = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const SUPPORTING_STAR_RELEASE_REL = 'backend/src/knowledge/stars/supporting-star-release.v1.json';
const SA13_QUEUE_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa13-source-rights-audit/source-rights-decision-queue.v1.json';
const SA09_BATCH_O_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json';
const SA10_LEADS_REL =
  'docs/engineering/release-preparation/supporting-wave6-expansion/sa10-classical-source-expansion/classical-source-expansion-leads.v1.json';

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function readLfJson(repoRoot, relPath) {
  const fullPath = path.join(repoRoot, relPath);
  const raw = lf(fs.readFileSync(fullPath, 'utf8'));
  return { raw, sha256: sha256Lf(raw), data: JSON.parse(raw) };
}

function phaseABucketFor(sa14Cohort) {
  switch (sa14Cohort.assignedWaveId) {
    case 'WAVE_6_1':
      return 'WAVE_7_1_SUPCTX_CLEAN_J2';
    case 'WAVE_6_2':
      return 'WAVE_7_2_SUPBR_CLEAN_J2';
    case 'WAVE_6_3':
      return 'WAVE_7_3_SUPSET_CLEAN_J2';
    case 'WAVE_6_4':
      return 'WAVE_7_4_SUPGRP_CLEAN_J1_J2';
    case 'WAVE_6_5':
      return 'WAVE_7_5_NON_J2_LOCATOR_GATED';
    case 'WAVE_6_6':
      return sa14Cohort.isOrBranchPartialMatch
        ? 'WAVE_7_6_OR_BRANCH_PARTIAL_MATCH'
        : 'WAVE_7_7_EXT_BLOCKED_FAIL_CLOSED';
    default:
      throw new Error(`Unexpected assignedWaveId "${sa14Cohort.assignedWaveId}" for ${sa14Cohort.unitId}`);
  }
}

function summarizeControls(candidate) {
  const byControl = candidate.offlineWitnessConsistency?.byControl ?? {};
  const entries = Object.entries(byControl);
  const totalControls = entries.length;
  const positiveMatchControls = entries.filter(([, status]) => status === 'MATCH').length;
  const negativeOrExcludedControls = entries.filter(
    ([, status]) => status === 'NO_MATCH' || status === 'EXCLUDED',
  ).length;
  return {
    totalControls,
    positiveMatchControls,
    negativeOrExcludedControls,
    liveAuthorityStatus: candidate.liveAuthorityEvaluation?.status ?? 'UNRESOLVED',
    offlineWitnessConsistent: Boolean(candidate.offlineWitnessConsistency?.consistent),
    byControlOffline: byControl,
  };
}

function extractSourceLocator(rawCandidate, preflightCandidate) {
  const sp = rawCandidate?.sourceProvenance ?? {};
  const summary = preflightCandidate?.sourceProvenanceSummary ?? {};
  const sourceId = sp.sourceId ?? summary.sourceId ?? sp.sourceFamily ?? null;
  const filePath = sp.path ?? sp.sourceFile ?? summary.filePath ?? null;
  const line = sp.line ?? sp.lineNumber ?? summary.line ?? null;
  const endLine = sp.endLine ?? summary.line ?? line;
  const lfSpanSha256 = sp.lfSpanSha256 ?? sp.clauseSha256 ?? sp.lineSha256 ?? summary.lineOrClauseSha256 ?? null;
  const fileLfSha256 = sp.fileLfSha256 ?? sp.sourceFileSha256 ?? summary.fileSha256 ?? null;
  const locatorKey = summary.locatorKey ?? sp.primaryLocator ?? (sourceId && line != null ? `${sourceId}:${line}` : null);
  return {
    sourceId,
    path: filePath,
    line,
    endLine,
    lfSpanSha256,
    fileLfSha256,
    locatorKey,
  };
}

function buildBucketEntry(bucketId, title, cohorts, releaseWaveMeta) {
  const cells = [...new Set(cohorts.map((c) => c.cellKey))].sort(cmpStr);
  const newCells = [
    ...new Set(cohorts.filter((c) => !c.cellAlreadyReleasedInV3).map((c) => c.cellKey)),
  ].sort(cmpStr);
  const requiredContracts = [
    ...new Set(cohorts.flatMap((c) => c.requiredContractKeys.requiredContracts)),
  ].sort(cmpStr);
  const batches = [...new Set(cohorts.map((c) => c.batchId))].sort(cmpStr);
  const policyEligibleCount = cohorts.filter((c) => c.policyEligibleUnderB3ReleasePolicy3).length;
  const locatorOrPlateGatedCount = cohorts.filter((c) => c.locatorOrPlateGated).length;
  return {
    bucketId,
    title,
    sourceSa14WaveId: releaseWaveMeta?.waveId ?? 'WAVE_6_6',
    subsetMask: releaseWaveMeta?.subsetMask ?? null,
    cohortCount: cohorts.length,
    distinctCellCount: cells.length,
    netNewDistinctCellCount: newCells.length,
    policyEligibleCount,
    locatorOrPlateGatedCount,
    requiredContracts,
    batches,
    startingReleasedSupportingCells: releaseWaveMeta?.startingReleasedSupportingCells ?? null,
    endingReleasedSupportingCells: releaseWaveMeta?.endingReleasedSupportingCells ?? null,
  };
}

export function buildWave7SupportingQueue({ repoRoot = DEFAULT_REPO_ROOT } = {}) {
  const v3 = readLfJson(repoRoot, V3_RELEASE_REL);
  const supStars = readLfJson(repoRoot, SUPPORTING_STAR_RELEASE_REL);
  const sa13 = readLfJson(repoRoot, SA13_QUEUE_REL);
  const sa09 = readLfJson(repoRoot, SA09_BATCH_O_REL);
  const sa10 = readLfJson(repoRoot, SA10_LEADS_REL);

  const supportingStarSet = new Set((supStars.data.stars ?? []).map((s) => s.starId));

  // Canonical supporting records already registered in live v3-release.v1.json
  const registeredV3SupportingUnits = [];
  const v3ByCell = new Map();
  const releasedCellSet = new Set();
  const withheldCellSet = new Set();

  for (const cand of v3.data.candidates ?? []) {
    const uid = unitIdOf(cand.candidateId);
    const parts = uid.split(':');
    const starId = cand.publicContent?.starId ?? (parts[0] === 'M3' ? parts[2] : parts[1]);
    const palace = cand.publicContent?.palace ?? (parts[0] === 'M3' ? parts[1] : parts[2]);
    if (!supportingStarSet.has(starId)) continue;
    const cellKey = `${starId}:${palace}`;
    if (!v3ByCell.has(cellKey)) v3ByCell.set(cellKey, []);
    v3ByCell.get(cellKey).push({ unitId: uid, publication: cand.publication });
    if (cand.publication === 'released') releasedCellSet.add(cellKey);
    else withheldCellSet.add(cellKey);

    registeredV3SupportingUnits.push({
      unitId: uid,
      candidateId: cand.candidateId,
      starId,
      palace,
      cellKey,
      publication: cand.publication,
      contentDigest: cand.contentDigest,
      statusNote:
        uid === 'P2:loc_ton:dien_trach:1'
          ? 'HOLD_DO_NOT_SUBMIT — WITHHELD (AI_NO_DECISION); superseded by mutually exclusive Batch M candidates :2/:3/:4'
          : 'CANONICALLY_RELEASED_AND_RUNTIME_AUTHORIZED',
    });
  }
  registeredV3SupportingUnits.sort((a, b) => cmpStr(a.unitId, b.unitId));

  const v3ReleasedCount = (v3.data.candidates ?? []).filter((c) => c.publication === 'released').length;
  const v3TotalCount = (v3.data.candidates ?? []).length;

  // Read raw batch manifests for exact manifest hashes & provenance details
  const batchMetaByPath = new Map();
  const rawCandidateByUnitId = new Map();
  for (const relPath of CANONICAL_14_BATCH_MANIFEST_PATHS) {
    const loaded = readLfJson(repoRoot, relPath);
    batchMetaByPath.set(relPath, {
      batchId: loaded.data.batchId,
      tier: loaded.data.tier,
      manifestPath: relPath,
      manifestLfSha256: loaded.sha256,
    });
    for (const c of loaded.data.candidates ?? []) {
      rawCandidateByUnitId.set(c.unitId, { batchMeta: batchMetaByPath.get(relPath), candidate: c });
    }
  }

  // Run live preflight and SA-14 dependency optimizer directly against current main
  const preflight = preflightSupportingBatches({
    repoRoot,
    inputs: [...CANONICAL_14_BATCH_MANIFEST_PATHS],
  });
  const sa14Live = computeSupportingReleaseOptimization({ repoRoot });

  const preflightByUnitId = new Map(preflight.candidates.map((c) => [c.unitId, c]));
  const sa14ByUnitId = new Map(sa14Live.cohorts.map((c) => [c.unitId, c]));

  const sa13PolicyEligibleSet = new Set();
  const sa13LocatorGatedSet = new Set();
  const sa13BatchById = new Map();
  for (const b of sa13.data.batches ?? []) {
    sa13BatchById.set(b.batchId, b);
    for (const uid of b.policyEligibleUnitIds ?? []) sa13PolicyEligibleSet.add(uid);
    for (const uid of b.locatorOrPlateGatedUnitIds ?? []) sa13LocatorGatedSet.add(uid);
  }

  const preparedCandidates = [];
  for (const sa14Item of sa14Live.cohorts) {
    const uid = sa14Item.unitId;
    const pre = preflightByUnitId.get(uid);
    const rawWrap = rawCandidateByUnitId.get(uid);
    if (!pre || !rawWrap) {
      throw new Error(`Missing preflight or batch manifest entry for ${uid}`);
    }
    const cellKey = pre.cell;
    const v3Siblings = (v3ByCell.get(cellKey) ?? []).slice().sort((a, b) => cmpStr(a.unitId, b.unitId));
    const policyEligible = sa13PolicyEligibleSet.has(uid);
    const locatorOrPlateGated = sa13LocatorGatedSet.has(uid);
    if (policyEligible === locatorOrPlateGated) {
      throw new Error(`SA-13 policy partition mismatch for ${uid}`);
    }

    const witnessSummary = summarizeControls(pre);
    const phaseABucket = phaseABucketFor(sa14Item);

    preparedCandidates.push({
      unitId: uid,
      candidateToken: pre.candidateToken,
      batchId: rawWrap.batchMeta.batchId,
      batchTier: rawWrap.batchMeta.tier,
      batchManifestPath: rawWrap.batchMeta.manifestPath,
      batchManifestLfSha256: rawWrap.batchMeta.manifestLfSha256,
      starId: pre.starId,
      palace: pre.palace,
      cellKey,
      cellAlreadyReleasedInV3: releasedCellSet.has(cellKey),
      registeredWithheldInV3: withheldCellSet.has(cellKey),
      v3SiblingOverlap: v3Siblings,
      overlapDisposition: sa14Item.overlapDisposition,
      contentDigest: null,
      candidateDigestSha256: pre.candidateDigestSha256,
      editorialDigestSha256: pre.editorialDigestSha256,
      p2UnitDigestSha256: pre.p2UnitDigestSha256,
      sa14DigestSha256: sa14Item.candidateDigestSha256,
      sourceLocator: extractSourceLocator(rawWrap.candidate, pre),
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      policyEligibleUnderB3ReleasePolicy3: policyEligible,
      locatorOrPlateGated,
      requiresNewSourceOrLocatorGate: locatorOrPlateGated,
      requiredContractKeys: {
        requiredContracts: sa14Item.requiredContracts,
        requiredDecisions: pre.effectiveRequiredDecisions,
      },
      remainingSemanticBlockers: {
        hasUnresolvedLeaf: pre.hasUnresolvedLeaf,
        isOrBranchPartialMatch: sa14Item.isOrBranchPartialMatch,
        isAllHostFailClosedExtBlocked: sa14Item.isAllHostFailClosedExtBlocked,
        extraBlockedOperands: pre.extraBlockedOperands,
        extraRegistrationBlockers: pre.extraRegistrationBlockers,
        blockers: pre.blockers,
      },
      witnesses: {
        ...witnessSummary,
        positiveMatchUnderAll4Contracts: sa14Item.hasPositiveMatchUnderAll4,
        negativeOrExcludedUnderAll4Contracts: sa14Item.hasNegativeOrExcludedUnderAll4,
      },
      registration: false,
      review: 'REVIEW_NOT_PERFORMED_AWAITING_AUTHORITY_AND_ANTI1_REGISTRATION',
      publication: 'WITHHELD',
      interpretationAllowed: false,
      netNewCellPotential: sa14Item.netNewCellContributionPotential,
      assignedWaveId: sa14Item.assignedWaveId,
      phaseABucket,
    });
  }

  preparedCandidates.sort((a, b) => cmpStr(a.batchId, b.batchId) || cmpStr(a.unitId, b.unitId));

  const waveMetaById = new Map(sa14Live.releaseWaves.map((w) => [w.waveId, w]));
  const bucketSpecs = [
    ['WAVE_7_1_SUPCTX_CLEAN_J2', 'Wave 7.1 — MDC-SUPCTX/1 Clean J2 Fast Lane (Batch A + Batch B + loc_ton:dien_trach:2..3)', waveMetaById.get('WAVE_6_1')],
    ['WAVE_7_2_SUPBR_CLEAN_J2', 'Wave 7.2 — + MDC-SUPBR/1 Clean J2 Brightness Wave (Batch C)', waveMetaById.get('WAVE_6_2')],
    ['WAVE_7_3_SUPSET_CLEAN_J2', 'Wave 7.3 — + MDC-SUPSET/1 Clean J2 Operand-Set Wave (Batch D + Batch E J2 + loc_ton:dien_trach:4)', waveMetaById.get('WAVE_6_3')],
    ['WAVE_7_4_SUPGRP_CLEAN_J1_J2', 'Wave 7.4 — + MDC-SUPGRP/1 Clean J1/J2 Co-Host Wave (Batch K)', waveMetaById.get('WAVE_6_4')],
    ['WAVE_7_5_NON_J2_LOCATOR_GATED', 'Wave 7.5 — Non-J2 Locator/Plate-Gated Clean Cohorts (thien_ma:phu_the:1..2 & van_khuc:phuc_duc:1)', waveMetaById.get('WAVE_6_5')],
    ['WAVE_7_6_OR_BRANCH_PARTIAL_MATCH', 'Wave 7.6 — Extended-Blocker Partial or-Branch Cohorts (5 cohorts / 5 cells)', waveMetaById.get('WAVE_6_6')],
    ['WAVE_7_7_EXT_BLOCKED_FAIL_CLOSED', 'Wave 7.7 — Extended-Blocker All-Host Fail-Closed Cohorts (48 cohorts / 46 cells)', waveMetaById.get('WAVE_6_6')],
  ];
  const releaseWaveBuckets = bucketSpecs.map(([id, title, meta]) =>
    buildBucketEntry(
      id,
      title,
      preparedCandidates.filter((c) => c.phaseABucket === id),
      meta,
    ),
  );

  const q1bUnitIds = (sa09.data.group1AuthoredToanThuQaQ1bCandidates ?? []).map((c) => c.unitId).sort(cmpStr);
  const liveUnlocked = preflight.summary.authorityUnlockedCount > 0;

  const queueJson = {
    schema: WAVE7_QUEUE_SCHEMA,
    governance: {
      status: liveUnlocked ? 'PHASE_B_SUPCTX_UNLOCKED_UNREGISTERED' : 'PHASE_A_PRE_ADOPTION_INERT',
      liveAuthorityActive: liveUnlocked,
      promotionAuthorized: false,
      registeredInV3Release: false,
      interpretationAllowed: false,
      publication: 'WITHHELD',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      designatedIntegrationWriter: 'Anti 1',
      policyReferences: ['b3-release-policy/3', 'OD-INTERP-01', 'OD-INTERP-02', 'OD-UX-01'],
    },
    v3ReleaseBaseline: {
      v3ReleasePath: V3_RELEASE_REL,
      v3ReleaseLfSha256: v3.sha256,
      totalV3Units: v3TotalCount,
      releasedV3Units: v3ReleasedCount,
      withheldV3Units: v3TotalCount - v3ReleasedCount,
      supportingUnitsTotal: registeredV3SupportingUnits.length,
      supportingUnitsReleased: registeredV3SupportingUnits.filter((u) => u.publication === 'released').length,
      supportingUnitsWithheld: registeredV3SupportingUnits.filter((u) => u.publication !== 'released').length,
      supportingReleasedCells: releasedCellSet.size,
      supportingTotalInventoryCells: 948,
      releasedSupportingCells: [...releasedCellSet].sort(cmpStr),
      withheldSupportingCells: [...withheldCellSet].sort(cmpStr),
    },
    preflightDiagnostics: {
      inputFileCount: preflight.summary.inputFileCount,
      candidateCount: preflight.summary.candidateCount,
      distinctCellCount: preflight.summary.distinctCellCount,
      distinctSourceCount: preflight.summary.distinctSourceCount,
      cleanEvaluatableCount: preflight.summary.cleanEvaluatableCount,
      partialUnresolvedCount: preflight.summary.partialUnresolvedCount,
      authorityUnlockedCount: preflight.summary.authorityUnlockedCount,
      validationErrorCount: preflight.summary.validationErrorCount,
      conflictCount: preflight.summary.conflictCount,
      promotionAuthorized: preflight.promotionAuthorized,
      promotionStatus: preflight.promotionStatus,
      requiredDecisions: preflight.summary.requiredDecisions,
      missingDecisions: preflight.summary.missingDecisions,
      conflicts: preflight.conflicts,
    },
    sourceAndRightsPolicySummary: {
      policy: 'b3-release-policy/3',
      editorialPolicy: 'OD-INTERP-01',
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      provenanceDisclosure: 'PROVENANCE_NOTE_VI',
      sourceRightsAuditArtifact: SA13_QUEUE_REL,
      sourceRightsAuditLfSha256: sa13.sha256,
      totalPreparedCohorts: sa13.data.summary.totalPreparedCandidates,
      totalPreparedDistinctCells: sa13.data.summary.totalDistinctCellsAll14Batches,
      policyEligibleCohortsTotal: sa13.data.summary.policyEligibleCohortsTotal,
      policyEligibleDistinctCellsTotal:
        sa13.data.preparedCohortsEligibilityPartition.policyEligibleCohorts.distinctCellsAll14Batches,
      policyEligibleJ2CohortsTotal: sa13.data.summary.policyEligibleJ2CohortsTotal,
      policyEligibleWikisourceJ1CohortsTotal: sa13.data.summary.policyEligibleWikisourceJ1CohortsTotal,
      locatorOrPlateGatedCohortsTotal: sa13LocatorGatedSet.size,
      locatorOrPlateGatedUnitIds: [...sa13LocatorGatedSet].sort(cmpStr),
    },
    releaseWaveBuckets,
    wave6ProjectionReference: {
      sourceOptimizerSchema: sa14Live.schema,
      releasedCellsProgression: sa14Live.summary.waveProgressionReleasedCells,
      positiveMatchCohortsUnderAll4Contracts: sa14Live.summary.positiveMatchCohortsUnderAll4Contracts,
      positiveMatchDistinctCellsUnderAll4Contracts: sa14Live.summary.positiveMatchDistinctCellsUnderAll4Contracts,
    },
    preparedCandidates,
    registeredV3SupportingUnits,
    batchORemaining12SourceReady: {
      artifactPath: SA09_BATCH_O_REL,
      artifactLfSha256: sa09.sha256,
      totalCells: (sa09.data.cellsIndex ?? []).length,
      q1bToanThuSpecCount: (sa09.data.group1AuthoredToanThuQaQ1bCandidates ?? []).length,
      q1bUnitIds,
      temporalD7Count: sa09.data.group2TemporalNatalSplitDauQuanQuanLoc ? 1 : 0,
      tanBienFailClosedCount: (sa09.data.group3TanBienOdSupThan01MetadataDispositions ?? []).length,
      cellsIndex: sa09.data.cellsIndex ?? [],
    },
    sa10ClassicalExpansionReconciliation: {
      artifactPath: SA10_LEADS_REL,
      artifactLfSha256: sa10.sha256,
      censusSourceResearched: sa10.data.censusBaseline.sourceResearchedCells,
      censusNoSource: sa10.data.censusBaseline.noSourceCells,
      sa10LeadCount: sa10.data.censusBaseline.leadCountsSummary.totalLeads,
      setAPromotionLeadCount: sa10.data.censusBaseline.leadCountsSummary.setAPromotionLeadsCount,
      setBEnrichmentLeadCount: sa10.data.censusBaseline.leadCountsSummary.setBEnrichmentLeadsCount,
      toanThuJ1LeadCount: sa10.data.censusBaseline.leadCountsSummary.toanThuJ1LeadsCount,
      expertVerified: false,
      acceptedIntoCensus: false,
      note: 'SA-10 preserves 473/948 SOURCE_RESEARCHED and 475 NO_SOURCE unchanged; 12 SET_A_W1_PROMOTION leads remain unverified leads pending primary folio & editorial gates.',
    },
    postAdoptionFastLaneChecklist: [
      '1. Genuine Owner GitHub comment adopts desired contract(s) (recommended narrowest entry: MDC-SUPCTX/1 ["S1","S2","S3"]).',
      '2. Materialize docs/planning/adoption/v2/AUTHORITY_V2.scope-002.json and *.adoption.v2.json pins, update authorityV2.js, v3Inputs.js, adoptionPins.v2.json, and advance V3_DOMAIN_AUTHORITY_V2_BASE in a reviewed PR.',
      '3. Run node scripts/release/preflight-supporting-batches.mjs over the unlocked wave subset (selecting at most ONE mutually exclusive P2:loc_ton:dien_trach:2/:3/:4 successor and keeping P2:loc_ton:dien_trach:1 WITHHELD) until preflightValid=true and promotionAuthorized=true.',
      '4. Register eligible cohorts into v3Inputs.js and build/audit v3-release.v1.json; verify each unit starts WITHHELD pending fresh digest-bound AI review.',
      '5. Dispatch registered units to authorized default-tier Gemini editorial reviewers (gemini-4-carbon-high / gemini-4-hydrogen-high under OD-REV-DEFAULT-AGY-01 and b3-release-policy/3) and verify runtime serving + chart-to-API tests.',
    ],
  };

  const readmeLines = [
    `# Wave 7 Supporting-Star Release Queue (\`${queueJson.governance.status}\`)`,
    '',
    `> **Status:** \`${queueJson.governance.status}\` — Generated from live \`v3-release.v1.json\`, all 14 Batches A–N manifests, \`SA-13\` source/rights audit, \`SA-14\` dependency optimizer, \`SA-09\` Batch O, and \`SA-10\` census leads.`,
    `> **Governance Invariant:** \`promotionAuthorized: false\` (full 14-batch pool), \`liveAuthorityActive: ${queueJson.governance.liveAuthorityActive}\` (\`authorityUnlockedCount: ${queueJson.preflightDiagnostics.authorityUnlockedCount}\`), \`registeredInV3Release: false\`, \`publication: WITHHELD\`. Zero candidate units are registered or released until genuine Owner adoption ([Owner Wave 7 Request](../../../planning/adoption/pending/OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md)), reviewed pins, preflight with zero conflicts, and fresh independent Gemini editorial review (\`b3-release-policy/3\`).`,
    '',
    '## 1. Live Baseline & Queue Accounting',
    '',
    '| Metric | Live Count / Value | Source / Invariant |',
    '| --- | --- | --- |',
    `| Canonical V3 release artifact | \`${queueJson.v3ReleaseBaseline.releasedV3Units}/${queueJson.v3ReleaseBaseline.totalV3Units} RELEASED\`, \`${queueJson.v3ReleaseBaseline.withheldV3Units} WITHHELD\` | [\`v3-release.v1.json\`](../../../../backend/src/knowledge/v3Release/v3-release.v1.json) (LF SHA-256 \`${queueJson.v3ReleaseBaseline.v3ReleaseLfSha256}\`) |`,
    `| Supporting V3 contextual baseline | \`${queueJson.v3ReleaseBaseline.supportingUnitsReleased}/${queueJson.v3ReleaseBaseline.supportingUnitsTotal} RELEASED\` across \`${queueJson.v3ReleaseBaseline.supportingReleasedCells}/948\` cells | \`1\` \`REGISTERED_WITHHELD\` (\`P2:loc_ton:dien_trach:1\`, \`HOLD_DO_NOT_SUBMIT\`) |`,
    `| Prepared Batches A–N pool | \`${queueJson.preflightDiagnostics.candidateCount}\` cohorts across \`${queueJson.preflightDiagnostics.distinctCellCount}\` distinct cells (\`${queueJson.preflightDiagnostics.validationErrorCount}\` validation errors) | \`52\` clean, \`53\` partial/ext-gated, \`${queueJson.preflightDiagnostics.conflictCount}\` explicit preflight overlaps |`,
    `| Source & rights eligibility (\`SA-13\` / \`b3-release-policy/3\`) | \`${queueJson.sourceAndRightsPolicySummary.policyEligibleCohortsTotal}\` policy-eligible (\`${queueJson.sourceAndRightsPolicySummary.policyEligibleJ2CohortsTotal}\` J2 + \`${queueJson.sourceAndRightsPolicySummary.policyEligibleWikisourceJ1CohortsTotal}\` Wikisource J1) / \`${queueJson.sourceAndRightsPolicySummary.locatorOrPlateGatedCohortsTotal}\` locator-gated | \`sourceAuthentication: UNRESOLVED\`, \`rights: UNRESOLVED\` (disclosed via \`PROVENANCE_NOTE_VI\`) |`,
    `| Batch O remaining \`SOURCE_READY\` (\`SA-09\`) | \`${queueJson.batchORemaining12SourceReady.totalCells}\` unprepared cells (\`${queueJson.batchORemaining12SourceReady.q1bToanThuSpecCount}\` \`Q1b\` INERT specs, \`${queueJson.batchORemaining12SourceReady.temporalD7Count}\` D-7, \`${queueJson.batchORemaining12SourceReady.tanBienFailClosedCount}\` Tân Biên fail-closed) | [\`batch-o-remaining-12-source-ready.v1.json\`](../supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json) |`,
    `| Empirical census ceiling (\`SA-10\`) | \`${queueJson.sa10ClassicalExpansionReconciliation.censusSourceResearched}/948 SOURCE_RESEARCHED\`, \`${queueJson.sa10ClassicalExpansionReconciliation.censusNoSource} NO_SOURCE\` unchanged | \`${queueJson.sa10ClassicalExpansionReconciliation.setAPromotionLeadCount}\` pending \`SET_A_W1_PROMOTION\` leads (\`expertVerified: false\`) |`,
    '',
    '## 2. Phase A Mutually Exclusive Queue Buckets (`105` Prepared Cohorts)',
    '',
    '| Phase A Bucket | Cohorts | Cells (Net-New Over V3) | Policy-Eligible / Gated | Required Contracts | Projected Cells (`SA-14` Wave) |',
    '| --- | ---: | ---: | :---: | --- | --- |',
    ...releaseWaveBuckets.map(
      (b) =>
        `| \`${b.bucketId}\` | ${b.cohortCount} | ${b.distinctCellCount} (${b.netNewDistinctCellCount}) | ${b.policyEligibleCount} / ${b.locatorOrPlateGatedCount} | ${b.requiredContracts.map((c) => `\`${c}\``).join(', ')} | ${
          b.endingReleasedSupportingCells ? `${b.startingReleasedSupportingCells} -> ${b.endingReleasedSupportingCells}/948` : 'Fail-closed / Ext'
        } |`,
    ),
    '',
    '## 3. Preflight Cross-Batch Overlaps (`8` Explicit Conflicts, `0` Schema Errors)',
    '',
    'Running `preflight-supporting-batches.mjs` across all 14 batches yields `0` validation errors and `8` intentional overlap/exclusion diagnostics that Post-Adoption Fast Lane selection must respect:',
    '',
    ...preflight.conflicts.map((c) => `- **\`${c.code}\`** on \`${c.cell}\` (${c.unitIds.map((u) => `\`${u}\``).join(', ')}): ${c.detail}`),
    '',
    '## 4. Machine-Readable Artifact & Verifier',
    '',
    '- Generated Queue Artifact: [`wave7-release-queue.generated.json`](./wave7-release-queue.generated.json)',
    '- Generator & Drift Check CLI: [`scripts/release/build-wave7-supporting-queue.mjs`](../../../../scripts/release/build-wave7-supporting-queue.mjs) (`--write` / `--check`)',
    '- Owner Decision Action Package: [`OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md`](../../../planning/adoption/pending/OWNER_WAVE7_SUPCTX_DECISION_REQUEST.md)',
    '',
  ];

  return {
    queueJson,
    jsonText: `${JSON.stringify(queueJson, null, 2)}\n`,
    readmeText: `${readmeLines.join('\n')}\n`.replace(/\n\n$/, '\n'),
  };
}

export function runBuildWave7QueueCli(
  argv = process.argv.slice(2),
  { repoRoot = DEFAULT_REPO_ROOT, stdout = process.stdout, stderr = process.stderr } = {},
) {
  let mode = 'check';
  for (const arg of argv) {
    if (arg === '--write') mode = 'write';
    else if (arg === '--check') mode = 'check';
    else {
      stderr.write(`CLI_USAGE_ERROR: unknown argument "${arg}". Usage: node scripts/release/build-wave7-supporting-queue.mjs [--write|--check]\n`);
      return 1;
    }
  }

  const { jsonText, readmeText, queueJson } = buildWave7SupportingQueue({ repoRoot });
  const jsonOutPath = path.join(repoRoot, OUTPUT_JSON_REL);
  const readmeOutPath = path.join(repoRoot, OUTPUT_README_REL);

  if (mode === 'write') {
    fs.mkdirSync(path.dirname(jsonOutPath), { recursive: true });
    fs.writeFileSync(jsonOutPath, jsonText, 'utf8');
    fs.writeFileSync(readmeOutPath, readmeText, 'utf8');
    stdout.write(
      `Wrote ${OUTPUT_JSON_REL} (${queueJson.preparedCandidates.length} candidates, v3=${queueJson.v3ReleaseBaseline.releasedV3Units}/${queueJson.v3ReleaseBaseline.totalV3Units}) and ${OUTPUT_README_REL}\n`,
    );
    return 0;
  }

  for (const [relPath, fullPath, expected] of [
    [OUTPUT_JSON_REL, jsonOutPath, jsonText],
    [OUTPUT_README_REL, readmeOutPath, readmeText],
  ]) {
    if (!fs.existsSync(fullPath)) {
      stderr.write(`DRIFT: missing generated file ${relPath}\n`);
      return 1;
    }
    const actual = fs.readFileSync(fullPath, 'utf8');
    if (actual.includes('\r\n') || actual !== expected) {
      stderr.write(`DRIFT: ${relPath} is out of date or contains CRLF line endings; run with --write\n`);
      return 1;
    }
  }

  stdout.write(
    `wave7 supporting release queue up to date (${queueJson.preparedCandidates.length} candidates, v3LfSha256=${queueJson.v3ReleaseBaseline.v3ReleaseLfSha256})\n`,
  );
  return 0;
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return fs.realpathSync.native(fileURLToPath(import.meta.url)) === fs.realpathSync.native(process.argv[1]);
  } catch {
    return false;
  }
}

if (isMainModule()) {
  process.exitCode = runBuildWave7QueueCli(process.argv.slice(2));
}
