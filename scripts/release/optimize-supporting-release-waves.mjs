#!/usr/bin/env node
// SA-14 — Release Preflight and Dependency Optimizer Engineer (Anti 2 Wave 6).
// Deterministic, read-only, fail-closed 105-cohort / 100-cell release wave dependency optimizer
// and net-new RELEASED palace cell planner.
// Never mutates v3-release.v1.json, never fabricates Owner authority, and never marks candidates RELEASED.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DECISION_INFO,
  SUPPORTING_REACHABLE_DECISION_KEYS,
  closeDecisions,
} from '../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { canonicalJson } from '../../backend/src/knowledge/stars/starContent.js';
import { unitIdOf } from '../../backend/src/knowledge/v3Release/v3Content.js';
import {
  DEFAULT_REPO_ROOT,
  createChartCastCache,
  preflightSupportingBatches,
  resolvePreflightAuthority,
} from './preflight-supporting-batches.mjs';

export const RELEASE_OPTIMIZER_SCHEMA = 'b3.supporting-wave6-release-optimizer/1';

export const FOUR_SUPPORTING_CONTRACTS = Object.freeze([
  'MDC-SUPCTX/1',
  'MDC-SUPBR/1',
  'MDC-SUPGRP/1',
  'MDC-SUPSET/1',
]);

export const CONTRACT_DECISION_KEYS = Object.freeze({
  'MDC-SUPCTX/1': Object.freeze([
    'MDC-SUPCTX/1#SUP-EX1',
    'MDC-SUPCTX/1#SUP-SOLO',
    'MDC-SUPCTX/1#SUP-XIANGSHENG',
    'MDC-SUPCTX/1#SUP-ZONE',
  ]),
  'MDC-SUPBR/1': Object.freeze([
    'MDC-SUPBR/1#SUP-BR',
  ]),
  'MDC-SUPGRP/1': Object.freeze([
    'MDC-SUPGRP/1#SUP-GRP',
  ]),
  'MDC-SUPSET/1': Object.freeze([
    'MDC-SUPSET/1#SUP-JI',
    'MDC-SUPSET/1#SUP-SHA',
    'MDC-SUPSET/1#SUP-SISHA',
  ]),
});

export const CANONICAL_14_BATCH_MANIFEST_PATHS = Object.freeze([
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-d-supset-ready-1/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-f-supctx-ext-gated/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-g-supbr-ext-gated/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-i-supset-ext-gated-2/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-j-supset-ext-gated-3/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json',
  'docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json',
]);

export const NON_J2_LOCATOR_GATED_UNIT_IDS = Object.freeze([
  'P2:thien_ma:phu_the:1',
  'P2:thien_ma:phu_the:2',
  'P2:van_khuc:phuc_duc:1',
]);
const NON_J2_LOCATOR_GATED_SET = new Set(NON_J2_LOCATOR_GATED_UNIT_IDS);

export const MANDATORY_RANKING_CRITERIA = Object.freeze([
  Object.freeze({
    rank: 1,
    id: 'ACTUAL_OWNER_ADOPTED_DECISIONS',
    title: 'Actual Owner-adopted decisions (liveAuthorityActive: false today; never treat simulated adoption as production authority)',
  }),
  Object.freeze({
    rank: 2,
    id: 'SOURCE_AND_RIGHTS_ELIGIBILITY',
    title: 'Source and rights eligibility (J2 + TOAN_THU_WIKISOURCE_J1 clean first; non-J2 locator/plate gates isolated)',
  }),
  Object.freeze({
    rank: 3,
    id: 'VALID_SEMANTIC_PREDICATES',
    title: 'Valid semantic predicates (hasUnresolvedLeaf: false first)',
  }),
  Object.freeze({
    rank: 4,
    id: 'INDEPENDENT_CHART_WITNESSES',
    title: 'Independent chart witnesses (100% positive + negative ENGINE_CAST verified)',
  }),
  Object.freeze({
    rank: 5,
    id: 'EDITORIAL_READINESS',
    title: 'Editorial readiness (8/8 Vietnamese fields verified, 0 Han, 0 code leaks, 0 personalPredictionHits)',
  }),
  Object.freeze({
    rank: 6,
    id: 'MAX_NET_NEW_DISTINCT_PALACE_COVERAGE',
    title: 'Maximum net-new distinct palace coverage (14 -> 33 -> 41 -> 55 -> 61 -> 63 -> 113 / 948 RELEASED cells)',
  }),
]);

const lf = (text) => String(text).replaceAll('\r\n', '\n');
const sha256Lf = (text) => crypto.createHash('sha256').update(lf(text), 'utf8').digest('hex');
const cmpStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const v of Object.values(value)) deepFreeze(v);
    Object.freeze(value);
  }
  return value;
}

export function expandDecisionPrerequisites(keys) {
  const out = new Set(keys);
  let changed = true;
  while (changed) {
    changed = false;
    for (const k of [...out]) {
      for (const req of DECISION_INFO[k]?.requires ?? []) {
        if (!out.has(req)) {
          out.add(req);
          changed = true;
        }
      }
    }
  }
  return [...out].sort(cmpStr);
}

function collectPredicateLeaves(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string') {
    if (node.op === 'and' || node.op === 'or') {
      if (Array.isArray(node.items)) {
        for (const child of node.items) collectPredicateLeaves(child, out);
      }
    } else {
      out.push(node);
    }
  }
  return out;
}

function loadV3SupportingBaseline(repoRoot) {
  const relPath = 'backend/src/knowledge/v3Release/v3-release.v1.json';
  const raw = lf(fs.readFileSync(path.join(repoRoot, relPath), 'utf8'));
  const doc = JSON.parse(raw);

  const supRelPath = 'backend/src/knowledge/stars/supporting-star-release.v1.json';
  const supRel = JSON.parse(lf(fs.readFileSync(path.join(repoRoot, supRelPath), 'utf8')));
  const supportingStarSet = new Set((supRel.stars ?? []).map((s) => s.starId));

  const releasedUnits = [];
  const withheldUnits = [];
  const releasedCellSet = new Set();
  const withheldCellSet = new Set();

  for (const cand of doc.candidates ?? []) {
    const uid = unitIdOf(cand.candidateId);
    const parts = uid.split(':');
    const starId = cand.publicContent?.starId ?? (parts[0] === 'M3' ? parts[2] : parts[1]);
    const palace = cand.publicContent?.palace ?? (parts[0] === 'M3' ? parts[1] : parts[2]);
    if (!supportingStarSet.has(starId)) continue;
    const cell = `${starId}:${palace}`;
    const row = {
      unitId: uid,
      candidateId: cand.candidateId,
      starId,
      palace,
      cell,
      publication: cand.publication,
    };
    if (cand.publication === 'released') {
      releasedUnits.push(row);
      releasedCellSet.add(cell);
    } else {
      withheldUnits.push(row);
      withheldCellSet.add(cell);
    }
  }

  releasedUnits.sort((a, b) => cmpStr(a.unitId, b.unitId));
  withheldUnits.sort((a, b) => cmpStr(a.unitId, b.unitId));

  return {
    v3ReleasePath: relPath,
    v3ReleaseLfSha256: sha256Lf(raw),
    totalInventoryCells: 948,
    supportingStarCount: supportingStarSet.size,
    releasedSupportingUnitCount: releasedUnits.length,
    releasedSupportingCellCount: releasedCellSet.size,
    releasedSupportingCells: [...releasedCellSet].sort(cmpStr),
    releasedSupportingUnits: releasedUnits,
    withheldSupportingUnitCount: withheldUnits.length,
    withheldSupportingCellCount: withheldCellSet.size,
    withheldSupportingCells: [...withheldCellSet].sort(cmpStr),
    withheldSupportingUnits: withheldUnits,
    releasedCellSet,
    withheldCellSet,
  };
}

/**
 * Compute deterministic 105-cohort / 100-cell supporting release wave dependency optimization.
 */
export function computeSupportingReleaseOptimization(options = {}) {
  const repoRoot = options.repoRoot ? path.resolve(options.repoRoot) : DEFAULT_REPO_ROOT;
  const auth = resolvePreflightAuthority(repoRoot, options);
  const v3Baseline = loadV3SupportingBaseline(repoRoot);
  const chartCache = options.chartCache ?? createChartCastCache();

  const preflight = preflightSupportingBatches({
    repoRoot,
    inputs: CANONICAL_14_BATCH_MANIFEST_PATHS,
    chartCache,
    ...(Object.hasOwn(options, 'authority') ? { authority: options.authority } : {}),
  });

  const preflightByUnitId = new Map(preflight.candidates.map((c) => [c.unitId, c]));

  const batchSummaries = [];
  const cohortEntries = [];

  for (const relPath of CANONICAL_14_BATCH_MANIFEST_PATHS) {
    const absPath = path.join(repoRoot, relPath);
    const rawText = lf(fs.readFileSync(absPath, 'utf8'));
    const doc = JSON.parse(rawText);
    const batchId = doc.batchId ?? path.basename(path.dirname(relPath));
    const candidates = Array.isArray(doc.candidates) ? doc.candidates : (doc.cohorts ?? []);

    const batchUnitIds = [];
    const batchCells = new Set();
    let batchCleanCount = 0;
    let batchUnresolvedCount = 0;

    for (const rawCand of candidates) {
      const p2Unit = rawCand?.conditionsAndExceptions?.p2Unit ?? rawCand?.p2Unit;
      const unitId = rawCand.unitId ?? p2Unit.unitId;
      const starId = rawCand.starId ?? p2Unit.starId;
      const palace = rawCand.palace ?? p2Unit.palace;
      const cell = `${starId}:${palace}`;
      const pfCand = preflightByUnitId.get(unitId);

      const declaredRequiredDecisions = [...new Set(p2Unit.requiredDecisions ?? [])].sort(cmpStr);
      const effectiveRequiredDecisions = expandDecisionPrerequisites(declaredRequiredDecisions);
      const closedEffectiveSet = closeDecisions(effectiveRequiredDecisions);
      const closedEffectiveDecisions = [...closedEffectiveSet].sort(cmpStr);
      const declaredContracts = [...new Set(declaredRequiredDecisions.map((d) => d.split('#')[0]))].sort(cmpStr);
      const requiredContracts = [...new Set(closedEffectiveDecisions.map((d) => d.split('#')[0]))].sort(cmpStr);

      const leaves = collectPredicateLeaves(p2Unit.predicate);
      const hasUnresolvedLeaf = leaves.some((l) => l.op === 'unresolved');
      const unresolvedKeys = [
        ...new Set(
          leaves
            .filter((l) => l.op === 'unresolved')
            .map((l) => l.key || l.operand || l.reason || 'UNRESOLVED'),
        ),
      ].sort(cmpStr);

      const offlineByControl = pfCand?.offlineWitnessConsistency?.byControl ?? {};
      const offlineStatuses = Object.values(offlineByControl);
      const hasPositiveMatchUnderAll4 = offlineStatuses.includes('MATCH');
      const hasNegativeOrExcludedUnderAll4 = offlineStatuses.some((s) => s === 'NO_MATCH' || s === 'EXCLUDED');
      const isOrBranchPartialMatch = hasUnresolvedLeaf && hasPositiveMatchUnderAll4;
      const isAllHostFailClosedExtBlocked = hasUnresolvedLeaf && !hasPositiveMatchUnderAll4;

      const isNonJ2LocatorGated = NON_J2_LOCATOR_GATED_SET.has(unitId);
      const isPolicyEligibleClean = !hasUnresolvedLeaf && !isNonJ2LocatorGated;

      const alreadyReleasedInV3 = v3Baseline.releasedCellSet.has(cell);
      const registeredWithheldInV3 = v3Baseline.withheldCellSet.has(cell);
      const overlapDisposition = alreadyReleasedInV3
        ? 'ALREADY_RELEASED_SIBLING_CELL_IN_V3'
        : registeredWithheldInV3
          ? 'SUPERSEDES_REGISTERED_WITHHELD_V3_CELL'
          : 'NET_NEW_UNREGISTERED_CELL';

      const sourceFamily = pfCand?.sourceProvenanceSummary?.sourceId
        ?? rawCand?.sourceProvenance?.sourceFamily
        ?? rawCand?.sourceProvenance?.sourceKind
        ?? rawCand?.sourceProvenance?.source
        ?? 'J2';

      let assignedWaveId = 'WAVE_6_6';
      if (!hasUnresolvedLeaf) {
        if (isNonJ2LocatorGated) {
          assignedWaveId = 'WAVE_6_5';
        } else if (requiredContracts.includes('MDC-SUPGRP/1')) {
          assignedWaveId = 'WAVE_6_4';
        } else if (requiredContracts.includes('MDC-SUPSET/1')) {
          assignedWaveId = 'WAVE_6_3';
        } else if (requiredContracts.includes('MDC-SUPBR/1')) {
          assignedWaveId = 'WAVE_6_2';
        } else {
          assignedWaveId = 'WAVE_6_1';
        }
      }

      batchUnitIds.push(unitId);
      batchCells.add(cell);
      if (hasUnresolvedLeaf) batchUnresolvedCount += 1;
      else batchCleanCount += 1;

      cohortEntries.push({
        unitId,
        candidateToken: pfCand?.candidateToken ?? null,
        batchId,
        batchManifestPath: relPath,
        starId,
        palace,
        cell,
        sourceFamily,
        sourceAuthentication: pfCand?.sourceAuthentication ?? 'UNRESOLVED',
        rights: pfCand?.rights ?? 'UNRESOLVED',
        publication: 'WITHHELD',
        registeredInV3Release: false,
        interpretationAllowed: false,
        promotionAuthorized: false,
        declaredRequiredDecisions,
        effectiveRequiredDecisions: closedEffectiveDecisions,
        declaredContracts,
        requiredContracts,
        requiredContractCount: requiredContracts.length,
        requiresAll4ContractsSimultaneously: requiredContracts.length === 4,
        hasUnresolvedLeaf,
        unresolvedKeys,
        extraBlockedOperands: pfCand?.extraBlockedOperands ?? [],
        extraRegistrationBlockers: pfCand?.extraRegistrationBlockers ?? [],
        isNonJ2LocatorGated,
        isPolicyEligibleClean,
        hasPositiveMatchUnderAll4,
        hasNegativeOrExcludedUnderAll4,
        isOrBranchPartialMatch,
        isAllHostFailClosedExtBlocked,
        witnessControlCount: Object.keys(offlineByControl).length,
        liveAuthorityStatus: pfCand?.liveAuthorityEvaluation?.status ?? 'UNRESOLVED',
        offlineWitnessConsistent: pfCand?.offlineWitnessConsistency?.consistent === true,
        editorialEightFieldsVerified: (pfCand?.validationErrors ?? []).length === 0,
        alreadyReleasedInV3,
        registeredWithheldInV3,
        overlapDisposition,
        netNewCellContributionPotential: alreadyReleasedInV3 ? 0 : 1,
        assignedWaveId,
        candidateDigestSha256: pfCand?.candidateDigestSha256 ?? null,
      });
    }

    batchSummaries.push({
      batchId,
      manifestPath: relPath,
      manifestLfSha256: sha256Lf(rawText),
      tier: doc.tier ?? null,
      cohortCount: batchUnitIds.length,
      distinctCellCount: batchCells.size,
      cleanNoUnresolvedCount: batchCleanCount,
      hasUnresolvedLeafCount: batchUnresolvedCount,
      unitIds: batchUnitIds,
      cells: [...batchCells].sort(cmpStr),
    });
  }

  // Exact minimal contract-subset distribution across the 105 cohorts
  const exactSubsetMap = new Map();
  for (const c of cohortEntries) {
    const key = c.requiredContracts.join('+');
    if (!exactSubsetMap.has(key)) exactSubsetMap.set(key, []);
    exactSubsetMap.get(key).push(c);
  }
  const exactContractSubsetDistribution = [...exactSubsetMap.entries()]
    .sort((a, b) => cmpStr(a[0], b[0]))
    .map(([subsetKey, rows]) => ({
      subsetKey,
      contracts: rows[0].requiredContracts,
      contractCount: rows[0].requiredContracts.length,
      cohortCount: rows.length,
      distinctCellCount: new Set(rows.map((r) => r.cell)).size,
      cleanNoUnresolvedCohorts: rows.filter((r) => !r.hasUnresolvedLeaf).length,
      policyEligibleCleanCohorts: rows.filter((r) => r.isPolicyEligibleClean).length,
      orBranchPartialMatchCohorts: rows.filter((r) => r.isOrBranchPartialMatch).length,
      allHostFailClosedExtBlockedCohorts: rows.filter((r) => r.isAllHostFailClosedExtBlocked).length,
      unitIds: rows.map((r) => r.unitId),
    }));

  // Evaluate all 16 subsets (mask 0..15) of the 4 supporting contracts
  const computeNetNewReleasedCells = (cellsIterable) => {
    const cellSet = new Set(cellsIterable);
    let netNew = 0;
    for (const cell of cellSet) {
      if (!v3Baseline.releasedCellSet.has(cell)) netNew += 1;
    }
    return netNew;
  };

  const contractSubsets16 = [];
  for (let mask = 0; mask < 16; mask += 1) {
    const adoptedContracts = FOUR_SUPPORTING_CONTRACTS.filter((_, idx) => (mask & (1 << idx)) !== 0);
    const rawCandidateKeys = adoptedContracts.flatMap((cid) => CONTRACT_DECISION_KEYS[cid]);
    const effectiveActiveSet = closeDecisions(rawCandidateKeys);
    const effectiveActiveDecisionKeys = [...effectiveActiveSet].sort(cmpStr);

    const unlocked = cohortEntries.filter(
      (c) => c.effectiveRequiredDecisions.length > 0
        && c.effectiveRequiredDecisions.every((k) => effectiveActiveSet.has(k)),
    );
    const clean = unlocked.filter((c) => !c.hasUnresolvedLeaf);
    const policyClean = clean.filter((c) => c.isPolicyEligibleClean);
    const locatorGatedClean = clean.filter((c) => c.isNonJ2LocatorGated);
    const orBranchPartial = unlocked.filter((c) => c.isOrBranchPartialMatch);
    const allHostFailClosed = unlocked.filter((c) => c.isAllHostFailClosedExtBlocked);

    const unlockedCells = [...new Set(unlocked.map((c) => c.cell))].sort(cmpStr);
    const cleanCells = [...new Set(clean.map((c) => c.cell))].sort(cmpStr);
    const policyCleanCells = [...new Set(policyClean.map((c) => c.cell))].sort(cmpStr);
    const orBranchCells = [...new Set(orBranchPartial.map((c) => c.cell))].sort(cmpStr);
    const allHostFailClosedCells = [...new Set(allHostFailClosed.map((c) => c.cell))].sort(cmpStr);

    contractSubsets16.push({
      subsetMask: mask,
      adoptedContracts,
      effectiveActiveDecisionKeys,
      effectiveActiveKeyCount: effectiveActiveDecisionKeys.length,
      gateUnlockedCohorts: unlocked.length,
      gateUnlockedDistinctCells: unlockedCells.length,
      gateUnlockedNetNewCells: computeNetNewReleasedCells(unlockedCells),
      cleanNoUnresolvedCohorts: clean.length,
      cleanNoUnresolvedDistinctCells: cleanCells.length,
      cleanNoUnresolvedNetNewCells: computeNetNewReleasedCells(cleanCells),
      policyEligibleCleanCohorts: policyClean.length,
      policyEligibleCleanDistinctCells: policyCleanCells.length,
      policyEligibleCleanNetNewCells: computeNetNewReleasedCells(policyCleanCells),
      nonJ2LocatorGatedCleanCohorts: locatorGatedClean.length,
      orBranchPartialMatchCohorts: orBranchPartial.length,
      orBranchPartialMatchDistinctCells: orBranchCells.length,
      orBranchPartialMatchNetNewCells: computeNetNewReleasedCells(orBranchCells),
      allHostFailClosedExtBlockedCohorts: allHostFailClosed.length,
      allHostFailClosedExtBlockedDistinctCells: allHostFailClosedCells.length,
      allHostFailClosedExtBlockedNetNewCells: computeNetNewReleasedCells(allHostFailClosedCells),
      positiveMatchCohorts: clean.length + orBranchPartial.length,
      positiveMatchDistinctCells: new Set([...cleanCells, ...orBranchCells]).size,
    });
  }

  // Build the 6-Wave Release Execution Plan (WAVE_6_1 .. WAVE_6_6)
  const waveSpecs = [
    {
      waveId: 'WAVE_6_1',
      waveOrder: 1,
      title: 'Wave 6.1 — MDC-SUPCTX/1 Clean J2 Fast Lane (Batch A + Batch B + loc_ton:dien_trach:2..3)',
      subsetMask: 1,
      cumulativeContracts: ['MDC-SUPCTX/1'],
      newlyAddedContracts: ['MDC-SUPCTX/1'],
      cumulativeDecisionKeys: [...CONTRACT_DECISION_KEYS['MDC-SUPCTX/1']],
      requiredExtendedGates: [],
      requiredLocatorGates: [],
      targetBatches: ['batch-a-supctx-ready-1', 'batch-b-supctx-ready-2', 'batch-m-v3-sibling-successors'],
      rationale: 'Adopting MDC-SUPCTX/1 alone (4 keys) unlocks 20 clean J2 cohorts across 19 net-new cells (18 in Batches A–B plus P2:loc_ton:dien_trach:2..3 superseding withheld :1 for +1 net-new RELEASED cell).',
    },
    {
      waveId: 'WAVE_6_2',
      waveOrder: 2,
      title: 'Wave 6.2 — + MDC-SUPBR/1 Clean J2 Brightness Wave (Batch C)',
      subsetMask: 3,
      cumulativeContracts: ['MDC-SUPCTX/1', 'MDC-SUPBR/1'],
      newlyAddedContracts: ['MDC-SUPBR/1'],
      cumulativeDecisionKeys: [
        ...CONTRACT_DECISION_KEYS['MDC-SUPBR/1'],
        ...CONTRACT_DECISION_KEYS['MDC-SUPCTX/1'],
      ].sort(cmpStr),
      requiredExtendedGates: [],
      requiredLocatorGates: [],
      targetBatches: ['batch-c-supbr-ready'],
      rationale: 'Adding MDC-SUPBR/1 (1 key -> 5 keys total) unlocks all 8 clean J2 cohorts in Batch C (4 SUPBR-only + 4 SUPBR+SUPCTX) for +8 net-new RELEASED cells.',
    },
    {
      waveId: 'WAVE_6_3',
      waveOrder: 3,
      title: 'Wave 6.3 — + MDC-SUPSET/1 Trio Clean J2 Wave (Batch D + 6 pure-J2 Batch E + loc_ton:dien_trach:4)',
      subsetMask: 11,
      cumulativeContracts: ['MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPSET/1'],
      newlyAddedContracts: ['MDC-SUPSET/1'],
      cumulativeDecisionKeys: [
        ...CONTRACT_DECISION_KEYS['MDC-SUPBR/1'],
        ...CONTRACT_DECISION_KEYS['MDC-SUPCTX/1'],
        ...CONTRACT_DECISION_KEYS['MDC-SUPSET/1'],
      ].sort(cmpStr),
      requiredExtendedGates: [],
      requiredLocatorGates: [],
      targetBatches: ['batch-d-supset-ready-1', 'batch-e-supset-and-trio-ready', 'batch-m-v3-sibling-successors'],
      rationale: 'Adding MDC-SUPSET/1 (3 keys -> 8 keys total, Trio SUPCTX+SUPBR+SUPSET) unlocks 15 clean pure-J2 cohorts: 8 in Batch D + 6 pure-J2 in Batch E (+14 net-new RELEASED cells) plus co-unit P2:loc_ton:dien_trach:4 in Batch M2 (cell already counted in Wave 6.1).',
    },
    {
      waveId: 'WAVE_6_4',
      waveOrder: 4,
      title: 'Wave 6.4 — + MDC-SUPGRP/1 Full 4-Contract Co-Host Clean Wave (Batch K J1/J2)',
      subsetMask: 15,
      cumulativeContracts: ['MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPGRP/1', 'MDC-SUPSET/1'],
      newlyAddedContracts: ['MDC-SUPGRP/1'],
      cumulativeDecisionKeys: [...SUPPORTING_REACHABLE_DECISION_KEYS],
      requiredExtendedGates: [],
      requiredLocatorGates: [],
      targetBatches: ['batch-k-supgrp-cohost-ready'],
      rationale: 'Adding MDC-SUPGRP/1 (1 key -> 9 keys total, MDC-SUP-ALL) unlocks the 6 policy-eligible clean co-host cohorts in Batch K (4 Khốc–Hư TOAN_THU_WIKISOURCE_J1 + 2 Xương–Khúc J2 Huynh Đệ) for +6 net-new RELEASED cells.',
    },
    {
      waveId: 'WAVE_6_5',
      waveOrder: 5,
      title: 'Wave 6.5 — Non-J2 Locator & Primary Plate Clearance Wave (thien_ma:phu_the:1..2 & van_khuc:phuc_duc:1)',
      subsetMask: 15,
      cumulativeContracts: ['MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPGRP/1', 'MDC-SUPSET/1'],
      newlyAddedContracts: [],
      cumulativeDecisionKeys: [...SUPPORTING_REACHABLE_DECISION_KEYS],
      requiredExtendedGates: [],
      requiredLocatorGates: [
        'J3_LOCATOR_SUPPORT',
        'SUPCTX_ESSAY_J3_SCOPE_NOTE',
        'SUPCTX_W1_RESTORATION_SCOPE',
        'W1_BRIGHTNESS_TABLE_CROSS_CHECK',
        'W1_PRIMARY_PLATE_NOT_HUMAN_VERIFIED',
        'W1_SCOPE_OUTSIDE_J2_553_847',
        'W1_V2_F0025_PRIMARY_RESTORATION',
      ],
      targetBatches: ['batch-e-supset-and-trio-ready', 'batch-k-supgrp-cohost-ready'],
      rationale: 'Clearing the non-J2 locator/plate registration gates on P2:thien_ma:phu_the:1 (J3), P2:thien_ma:phu_the:2 (NAJ_W1), and P2:van_khuc:phuc_duc:1 (W1_NAJ) adds +3 clean cohorts across +2 net-new RELEASED cells.',
    },
    {
      waveId: 'WAVE_6_6',
      waveOrder: 6,
      title: 'Wave 6.6 — Extended Blocker Rulings Wave (Batches F–J, L, M dia_kiep:menh:1, N 6 Mệnh)',
      subsetMask: 15,
      cumulativeContracts: ['MDC-SUPCTX/1', 'MDC-SUPBR/1', 'MDC-SUPGRP/1', 'MDC-SUPSET/1'],
      newlyAddedContracts: [],
      cumulativeDecisionKeys: [...SUPPORTING_REACHABLE_DECISION_KEYS],
      requiredExtendedGates: [
        'OD-P3-COSTARS',
        'OD-SUP-THAN-01',
        'OD-SUP-VERB-HAO-01',
        'OD-SUPBR-EXT-01',
      ],
      requiredLocatorGates: [],
      targetBatches: [
        'batch-f-supctx-ext-gated',
        'batch-g-supbr-ext-gated',
        'batch-h-supset-ext-gated-1',
        'batch-i-supset-ext-gated-2',
        'batch-j-supset-ext-gated-3',
        'batch-l-supgrp-blocked-ext',
        'batch-m-v3-sibling-successors',
        'batch-n-pre553-menh-ext-6',
      ],
      rationale: 'Adopting extended blocker rulings (OD-SUPBR-EXT-01, OD-SUP-VERB-HAO-01, OD-SUP-THAN-01, OD-P3-COSTARS) across Batches F–J (40), Batch L (6), Batch M dia_kiep:menh:1 (1), and Batch N (6 Mệnh) unlocks 53 unresolved-leaf cohorts (5 or-branch partial-match + 48 all-host fail-closed) across 51 distinct cells (+50 net-new RELEASED cells; dia_kiep:menh:1 adds +0 net-new cells beside already-RELEASED P2:dia_kiep:menh:2).',
    },
  ];

  const cumulativeReleasedCells = new Set(v3Baseline.releasedSupportingCells);
  const cumulativePreparedCells = new Set();
  let cumulativePreparedCohorts = 0;

  const releaseWaves = waveSpecs.map((spec) => {
    const waveCohorts = cohortEntries.filter((c) => c.assignedWaveId === spec.waveId);
    const waveUnitIds = waveCohorts.map((c) => c.unitId);
    const waveDistinctCells = [...new Set(waveCohorts.map((c) => c.cell))].sort(cmpStr);

    const startingReleasedCells = cumulativeReleasedCells.size;
    const netNewCells = [];
    const existingOrCoUnitCells = [];

    for (const cell of waveDistinctCells) {
      cumulativePreparedCells.add(cell);
      if (!cumulativeReleasedCells.has(cell)) {
        cumulativeReleasedCells.add(cell);
        netNewCells.push(cell);
      } else {
        existingOrCoUnitCells.push(cell);
      }
    }

    cumulativePreparedCohorts += waveCohorts.length;
    const endingReleasedCells = cumulativeReleasedCells.size;

    const cleanCohortsInWave = waveCohorts.filter((c) => !c.hasUnresolvedLeaf);
    const orBranchCohortsInWave = waveCohorts.filter((c) => c.isOrBranchPartialMatch);
    const allHostFailClosedCohortsInWave = waveCohorts.filter((c) => c.isAllHostFailClosedExtBlocked);

    return {
      waveId: spec.waveId,
      waveOrder: spec.waveOrder,
      title: spec.title,
      subsetMask: spec.subsetMask,
      liveAuthorityActive: false,
      promotionAuthorized: false,
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      cumulativeContracts: spec.cumulativeContracts,
      newlyAddedContracts: spec.newlyAddedContracts,
      cumulativeDecisionKeys: spec.cumulativeDecisionKeys,
      cumulativeDecisionKeyCount: spec.cumulativeDecisionKeys.length,
      requiredExtendedGates: spec.requiredExtendedGates,
      requiredLocatorGates: spec.requiredLocatorGates,
      targetBatches: spec.targetBatches,
      waveCohortCount: waveCohorts.length,
      waveDistinctCellCount: waveDistinctCells.length,
      cleanNoUnresolvedCohortCount: cleanCohortsInWave.length,
      orBranchPartialMatchCohortCount: orBranchCohortsInWave.length,
      allHostFailClosedExtBlockedCohortCount: allHostFailClosedCohortsInWave.length,
      startingReleasedSupportingCells: startingReleasedCells,
      netNewReleasedCellsDelta: netNewCells.length,
      endingReleasedSupportingCells: endingReleasedCells,
      endingReleasedCoverageRatio: `${endingReleasedCells}/${v3Baseline.totalInventoryCells}`,
      cumulativePreparedCohorts,
      cumulativePreparedDistinctCells: cumulativePreparedCells.size,
      netNewCells,
      existingOrCoUnitCells,
      orBranchPartialMatchUnitIds: orBranchCohortsInWave.map((c) => c.unitId),
      allHostFailClosedExtBlockedUnitIds: allHostFailClosedCohortsInWave.map((c) => c.unitId),
      unitIds: waveUnitIds,
      rationale: spec.rationale,
    };
  });

  const cleanCohortsAll = cohortEntries.filter((c) => !c.hasUnresolvedLeaf);
  const policyCleanCohortsAll = cohortEntries.filter((c) => c.isPolicyEligibleClean);
  const nonJ2LocatorCohortsAll = cohortEntries.filter((c) => c.isNonJ2LocatorGated);
  const unresolvedCohortsAll = cohortEntries.filter((c) => c.hasUnresolvedLeaf);
  const orBranchCohortsAll = cohortEntries.filter((c) => c.isOrBranchPartialMatch);
  const allHostFailClosedCohortsAll = cohortEntries.filter((c) => c.isAllHostFailClosedExtBlocked);

  const payload = {
    schema: RELEASE_OPTIMIZER_SCHEMA,
    status: 'PENDING_CONTRACT_ADOPTION_INERT',
    liveAuthorityActive: false,
    promotionAuthorized: false,
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    designatedIntegrationWriter: 'Anti 1',
    authority: auth.summary,
    v3ReleaseBaseline: {
      v3ReleasePath: v3Baseline.v3ReleasePath,
      v3ReleaseLfSha256: v3Baseline.v3ReleaseLfSha256,
      totalInventoryCells: v3Baseline.totalInventoryCells,
      supportingStarCount: v3Baseline.supportingStarCount,
      releasedSupportingUnitCount: v3Baseline.releasedSupportingUnitCount,
      releasedSupportingCellCount: v3Baseline.releasedSupportingCellCount,
      releasedSupportingCells: v3Baseline.releasedSupportingCells,
      withheldSupportingUnitCount: v3Baseline.withheldSupportingUnitCount,
      withheldSupportingCellCount: v3Baseline.withheldSupportingCellCount,
      withheldSupportingCells: v3Baseline.withheldSupportingCells,
      v3OverlapCellsInPrepared100: {
        alreadyReleasedSiblingCell: {
          cell: 'dia_kiep:menh',
          existingReleasedUnitId: 'P2:dia_kiep:menh:2',
          preparedSiblingUnitId: 'P2:dia_kiep:menh:1',
          netNewReleasedCellContribution: 0,
        },
        registeredWithheldSupersededCell: {
          cell: 'loc_ton:dien_trach',
          existingWithheldUnitId: 'P2:loc_ton:dien_trach:1',
          preparedSuccessorUnitIds: [
            'P2:loc_ton:dien_trach:2',
            'P2:loc_ton:dien_trach:3',
            'P2:loc_ton:dien_trach:4',
          ],
          netNewReleasedCellContribution: 1,
        },
      },
    },
    rankingCriteria: MANDATORY_RANKING_CRITERIA,
    summary: {
      batchCount: batchSummaries.length,
      totalPreparedCohorts: cohortEntries.length,
      totalDistinctPreparedCells: new Set(cohortEntries.map((c) => c.cell)).size,
      netNewPreparedCellsOverV3Released: computeNetNewReleasedCells(cohortEntries.map((c) => c.cell)),
      singleCohortRequiringAll4ContractsCount: cohortEntries.filter((c) => c.requiresAll4ContractsSimultaneously).length,
      supsetAloneUnlockedCohortCount: contractSubsets16[8].gateUnlockedCohorts,
      cleanNoUnresolvedCohorts: cleanCohortsAll.length,
      cleanNoUnresolvedDistinctCells: new Set(cleanCohortsAll.map((c) => c.cell)).size,
      policyEligibleCleanCohorts: policyCleanCohortsAll.length,
      policyEligibleCleanDistinctCells: new Set(policyCleanCohortsAll.map((c) => c.cell)).size,
      policyEligibleCleanNetNewCells: computeNetNewReleasedCells(policyCleanCohortsAll.map((c) => c.cell)),
      nonJ2LocatorGatedCleanCohorts: nonJ2LocatorCohortsAll.length,
      nonJ2LocatorGatedCleanDistinctCells: new Set(nonJ2LocatorCohortsAll.map((c) => c.cell)).size,
      nonJ2LocatorGatedCleanNetNewCells: computeNetNewReleasedCells(nonJ2LocatorCohortsAll.map((c) => c.cell)),
      hasUnresolvedLeafCohorts: unresolvedCohortsAll.length,
      hasUnresolvedLeafDistinctCells: new Set(unresolvedCohortsAll.map((c) => c.cell)).size,
      orBranchPartialMatchCohorts: orBranchCohortsAll.length,
      orBranchPartialMatchDistinctCells: new Set(orBranchCohortsAll.map((c) => c.cell)).size,
      orBranchPartialMatchNetNewCells: computeNetNewReleasedCells(orBranchCohortsAll.map((c) => c.cell)),
      allHostFailClosedExtBlockedCohorts: allHostFailClosedCohortsAll.length,
      allHostFailClosedExtBlockedDistinctCells: new Set(allHostFailClosedCohortsAll.map((c) => c.cell)).size,
      allHostFailClosedExtBlockedNetNewCells: computeNetNewReleasedCells(allHostFailClosedCohortsAll.map((c) => c.cell)),
      positiveMatchCohortsUnderAll4Contracts: cleanCohortsAll.length + orBranchCohortsAll.length,
      positiveMatchDistinctCellsUnderAll4Contracts: new Set([...cleanCohortsAll, ...orBranchCohortsAll].map((c) => c.cell)).size,
      preflightValidationErrorCount: preflight.summary.validationErrorCount,
      allWitnessesVerifiedEngineCast: preflight.summary.validationErrorCount === 0,
      allEditorialEightFieldsVerified: cohortEntries.every((c) => c.editorialEightFieldsVerified),
      waveProgressionReleasedCells: [
        v3Baseline.releasedSupportingCellCount,
        ...releaseWaves.map((w) => w.endingReleasedSupportingCells),
      ],
    },
    exactContractSubsetDistribution,
    contractSubsets16,
    releaseWaves,
    batches: batchSummaries,
    cohorts: cohortEntries,
  };

  const optimizerSha256 = sha256Lf(canonicalJson(payload));
  return deepFreeze({
    ...payload,
    optimizerSha256,
  });
}

export function runReleaseOptimizerCli(
  argv = process.argv.slice(2),
  { repoRoot = DEFAULT_REPO_ROOT, stdout = process.stdout, stderr = process.stderr } = {},
) {
  let json = false;
  let outPath = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--json') {
      json = true;
    } else if (arg === '--out') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        stderr.write('CLI_USAGE_ERROR: --out requires a file path\n');
        return 2;
      }
      outPath = next;
      i += 1;
    } else if (/^--(?:mock|simulate|allow|force|override|release)/i.test(arg)) {
      stderr.write(`FORGED_OR_INVALID_AUTHORITY_REJECTED: forbidden CLI flag "${arg}"\n`);
      return 2;
    } else {
      stderr.write(
        `CLI_USAGE_ERROR: unknown argument "${arg}". Usage: node scripts/release/optimize-supporting-release-waves.mjs [--json] [--out <path>]\n`,
      );
      return 2;
    }
  }

  const result = computeSupportingReleaseOptimization({ repoRoot });
  const serialized = `${JSON.stringify(result, null, 2)}\n`;

  if (outPath) {
    const resolvedOut = path.isAbsolute(outPath) ? outPath : path.resolve(repoRoot, outPath);
    fs.mkdirSync(path.dirname(resolvedOut), { recursive: true });
    fs.writeFileSync(resolvedOut, serialized, 'utf8');
  }

  if (json) {
    stdout.write(serialized);
  } else {
    stdout.write(
      [
        `schema: ${result.schema}`,
        `status: ${result.status} (liveAuthorityActive=${result.liveAuthorityActive}, promotionAuthorized=${result.promotionAuthorized})`,
        `batches: ${result.summary.batchCount} | cohorts: ${result.summary.totalPreparedCohorts} | distinctCells: ${result.summary.totalDistinctPreparedCells}`,
        `cleanNoUnresolved: ${result.summary.cleanNoUnresolvedCohorts}/${result.summary.cleanNoUnresolvedDistinctCells} | policyEligibleClean: ${result.summary.policyEligibleCleanCohorts} (+${result.summary.policyEligibleCleanNetNewCells} net-new cells)`,
        `orBranchPartialMatch: ${result.summary.orBranchPartialMatchCohorts} (+${result.summary.orBranchPartialMatchNetNewCells} net-new cells) | allHostFailClosedExtBlocked: ${result.summary.allHostFailClosedExtBlockedCohorts}`,
        `waveProgressionReleasedCells: ${result.summary.waveProgressionReleasedCells.join(' -> ')} / ${result.v3ReleaseBaseline.totalInventoryCells}`,
      ].join('\n') + '\n',
    );
  }
  return 0;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  process.exitCode = runReleaseOptimizerCli();
}
