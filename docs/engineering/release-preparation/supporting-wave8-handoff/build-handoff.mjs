#!/usr/bin/env node
// Anti 2 -> Anti 1 Wave 8 supporting release-readiness handoff builder (INERT, read-only).
// Never registers, approves or releases anything; never touches Anti 1-owned artifacts.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { canonicalJson } from '../../../../backend/src/knowledge/stars/starContent.js';
import { unitIdOf } from '../../../../backend/src/knowledge/v3Release/v3Content.js';
import { activeDecisions, inspectAuthority } from '../../../../backend/src/knowledge/semantics/domainContracts/authority.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import {
  V3_DOMAIN_AUTHORITY_BASE,
  loadPublishedDomainAuthority,
} from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';
import { CANONICAL_14_BATCH_MANIFEST_PATHS, NON_J2_LOCATOR_GATED_UNIT_IDS } from '../../../../scripts/release/optimize-supporting-release-waves.mjs';
import {
  createChartCastCache,
  preflightSupportingBatches,
} from '../../../../scripts/release/preflight-supporting-batches.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(HERE, '../../../..');
export const OUT_REL = 'docs/engineering/release-preparation/supporting-wave8-handoff/anti1-wave8-supporting-handoff.v1.json';
const OUT_ABS = path.join(REPO_ROOT, OUT_REL);
export const HANDOFF_SCHEMA = 'b3.anti2-wave8-supporting-handoff/1';
export const PRE_859_V2_BASE = 'd539bf6e1f1c0464b448273265ad5457e93b8864';
export const POST_859_TARGET_V2_BASE = '048371b397227c5c585fb26be3c106e1a71eddd7';
const SUPCTX_S1_S3_KEYS = new Set([DK.SUP_EX1, DK.SUP_SOLO, DK.SUP_ZONE]);
const INERT_AFTER_859_KEYS = Object.freeze([
  DK.SUP_XIANGSHENG,
  DK.SUP_BR,
  DK.SUP_GRP,
  DK.SUP_JI,
  DK.SUP_SISHA,
  DK.SUP_SHA,
  DK.D2_STRUCT,
  DK.D2_DIGEST,
  DK.D2_UNIT,
  DK.D4_A,
  DK.D7_LN1,
].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));

const P_PATHS = [
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p1-yang-tuo-j2/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p2-huo-ling-j2/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p3-kong-jie-j3/batch.v1.json',
  'docs/engineering/release-preparation/supporting-thirty-campaign/batches/batch-p4-dau-quan-j2-temporal/batch.v1.json',
];
const BATCH_O_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa09-remaining-12-source-ready/batch-o-remaining-12-source-ready.v1.json';
const MATRIX_REL = 'docs/engineering/release-preparation/supporting-thirty-campaign/matrix.json';
const SA13_REL = 'docs/engineering/release-preparation/supporting-wave6-expansion/sa13-source-rights-audit/source-rights-decision-queue.v1.json';
const V3_REL = 'backend/src/knowledge/v3Release/v3-release.v1.json';
const W8_BLOCKER_DIR = 'docs/planning/adoption/pending/WAVE8-SUPPORTING-BLOCKERS';

const lf = (t) => String(t).replaceAll('\r\n', '\n');
const sha = (t) => crypto.createHash('sha256').update(lf(t), 'utf8').digest('hex');
const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const readRaw = (rel) => lf(fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8'));
const fileSha = (rel) => sha(readRaw(rel));

function tierOf(c) {
  const ext = c.extraRegistrationBlockers;
  if (ext.some((b) => b.startsWith('MDC-D7/'))) return 'TIER_3_TEMPORAL_D7_GATED';
  if (c.hasUnresolvedLeaf || c.extraBlockedOperands.length > 0 || ext.length > 0) return 'TIER_2_EXTENDED_BLOCKER_GATED';
  if (NON_J2_LOCATOR_GATED_UNIT_IDS.includes(c.unitId)) return 'TIER_1_LOCATOR_OR_PLATE_GATED';
  return 'TIER_1_CLEAN_POST_ADOPTION';
}

function contractsFromTokens(tokens = []) {
  return [...new Set(
    tokens
      .filter((t) => typeof t === 'string' && t.startsWith('MDC-'))
      .map((t) => t.split('#')[0]),
  )].sort(cmp);
}

function collectPredicateLeaves(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (typeof node.op === 'string') {
    if ((node.op === 'and' || node.op === 'or') && Array.isArray(node.items)) {
      for (const child of node.items) collectPredicateLeaves(child, out);
    } else {
      out.push(node);
    }
  }
  return out;
}

/** Semantic MDC-SUPCTX/1 decision subset derived from predicate leaves (separates adverse_only SUP-ZONE from SUP-EX1+SUP-ZONE). */
function semanticSupctxSubsetOf(rawCandidate) {
  const predicate = rawCandidate?.conditionsAndExceptions?.p2Unit?.predicate ?? rawCandidate?.p2Unit?.predicate;
  const keys = new Set();
  for (const leaf of collectPredicateLeaves(predicate)) {
    if (leaf.op === 'supctx_zone_tail') {
      keys.add('SUP-ZONE');
      if (leaf.mode !== 'adverse_only') keys.add('SUP-EX1');
    } else if (leaf.op === 'supctx_solo') {
      keys.add('SUP-SOLO');
    }
  }
  return [...keys].sort(cmp).join('+');
}

function makeInlineBatch(label, rawCandidates) {
  return [{
    label,
    document: {
      schema: 'b3.supporting-wave5-release-batch/1',
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      candidates: rawCandidates,
    },
  }];
}

function summarizeAuthoritySnapshot({ label, baseRevision, capability, batchFiles, chartCache, tier1ConflictFreeIds }) {
  const report = capability ? inspectAuthority(capability) : null;
  const activeSet = capability ? activeDecisions(capability) : new Set();
  const pfCap = capability
    ? preflightSupportingBatches({ repoRoot: REPO_ROOT, inputs: batchFiles, chartCache, authority: capability })
    : null;
  const unlocked = pfCap ? pfCap.candidates.filter((c) => c.authorityUnlocked) : [];
  const cleanUnlocked = unlocked.filter(
    (c) => !c.hasUnresolvedLeaf && c.extraBlockedOperands.length === 0 && c.extraRegistrationBlockers.length === 0,
  );
  const unlockedSet = new Set(unlocked.map((c) => c.unitId));
  return {
    label,
    v2BaseRevision: baseRevision,
    authorityAvailable: capability !== null,
    mode: report?.mode ?? 'CLOSED_UNAVAILABLE',
    trustedBaseRevisionV2: report?.trustedBaseRevisionV2 ?? null,
    activeTotalDecisionCount: activeSet.size,
    activeSupportingKeys: SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => activeSet.has(k)),
    inactiveExpectedKeys: INERT_AFTER_859_KEYS.filter((k) => !activeSet.has(k)),
    unexpectedlyActiveKeys: INERT_AFTER_859_KEYS.filter((k) => activeSet.has(k)),
    allExpectedInertKeysStayBlocked: INERT_AFTER_859_KEYS.every((k) => !activeSet.has(k)),
    unlockedPreparedCohortCount: unlocked.length,
    unlockedCleanPreparedCohortCount: cleanUnlocked.length,
    unlockedTier1ConflictFreeBaseUnitCount: tier1ConflictFreeIds.filter((uid) => unlockedSet.has(uid)).length,
  };
}

function buildWave71Variant({
  variantId,
  selectedLocTonId,
  excludedLocTonIds,
  supctx18Base,
  unitById,
  rawOfUnit,
  v3ReleasedCells,
  chartCache,
  pre859Cap,
  post859Cap,
}) {
  const selectedUnit = unitById.get(selectedLocTonId);
  if (!selectedUnit) throw new Error(`Missing Wave 7.1 unit ${selectedLocTonId}`);
  const variantUnits = [...supctx18Base, selectedUnit].sort((a, b) => cmp(a.unitId, b.unitId));
  const rawCandidates = variantUnits.map((u) => rawOfUnit.get(u.unitId));
  const inlineBatches = makeInlineBatch(`<w8-wave71:${variantId}>`, rawCandidates);

  const runVariantPreflight = (authority) => {
    const res = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      inlineBatches,
      chartCache,
      authority,
    });
    const isExpectedWithheldSupersession = (c) =>
      c.code === 'V3_REGISTERED_WITHHELD_CELL_OVERLAP'
      && c.cell === 'loc_ton:dien_trach'
      && c.unitIds.includes('P2:loc_ton:dien_trach:1')
      && c.unitIds.includes(selectedLocTonId);
    const withheldSupersessions = res.conflicts.filter(isExpectedWithheldSupersession);
    const internalConflicts = res.conflicts.filter((c) => !isExpectedWithheldSupersession(c));
    return {
      validationErrorCount: res.summary.validationErrorCount,
      internalBatchConflictCount: internalConflicts.length,
      declaredV3WithheldSupersessionCount: withheldSupersessions.length,
      declaredV3WithheldSupersessions: withheldSupersessions.map((c) => ({ code: c.code, cell: c.cell, unitIds: [...c.unitIds] })),
      conflictFreeWithinBatch: res.summary.validationErrorCount === 0 && internalConflicts.length === 0,
      authorityUnlockedCount: res.candidates.filter((c) => c.authorityUnlocked).length,
      all19AuthorityUnlocked: res.candidates.every((c) => c.authorityUnlocked),
      rawPreflightConflictCount: res.summary.conflictCount,
      rawPreflightValid: res.preflightValid,
      rawPromotionAuthorized: res.promotionAuthorized,
    };
  };

  const subsetCounts = {};
  const subsetUnitIds = {};
  for (const u of variantUnits) {
    const key = semanticSupctxSubsetOf(rawOfUnit.get(u.unitId));
    subsetCounts[key] = (subsetCounts[key] ?? 0) + 1;
    (subsetUnitIds[key] ??= []).push(u.unitId);
  }
  const sortedSubsetCounts = Object.fromEntries(Object.keys(subsetCounts).sort(cmp).map((k) => [k, subsetCounts[k]]));
  const sortedSubsetUnitIds = Object.fromEntries(Object.keys(subsetUnitIds).sort(cmp).map((k) => [k, subsetUnitIds[k]]));
  const distinctCells = [...new Set(variantUnits.map((u) => u.cell))].sort(cmp);
  const netNewCells = distinctCells.filter((cell) => !v3ReleasedCells.has(cell));

  return {
    variantId,
    selectedLocTonUnitId: selectedLocTonId,
    excludedLocTonUnitIds: [...excludedLocTonIds].sort(cmp),
    supersedesV3WithheldUnitId: 'P2:loc_ton:dien_trach:1',
    unitCount: variantUnits.length,
    distinctCellCount: distinctCells.length,
    netNewCellCount: netNewCells.length,
    declaredEffectiveRequiredDecisions: [...new Set(variantUnits.flatMap((u) => u.effectiveRequiredDecisions))].sort(cmp),
    bySemanticDecisionSubset: sortedSubsetCounts,
    semanticSubsetUnitIds: sortedSubsetUnitIds,
    unitIds: variantUnits.map((u) => u.unitId),
    cells: distinctCells,
    pre859Preflight: { authorityAvailable: true, ...runVariantPreflight(pre859Cap) },
    post859TargetPreflight: { authorityAvailable: true, ...runVariantPreflight(post859Cap) },
  };
}

export function buildHandoff() {
  const now = Date.now();
  const pre859Cap = loadPublishedDomainAuthority(REPO_ROOT, now, V3_DOMAIN_AUTHORITY_BASE, PRE_859_V2_BASE);
  const post859Cap = loadPublishedDomainAuthority(REPO_ROOT, now, V3_DOMAIN_AUTHORITY_BASE, POST_859_TARGET_V2_BASE);
  if (!pre859Cap || !post859Cap) {
    throw new Error('Missing genuine pre-#859 or post-#859 domain authority capability from repository git history');
  }
  const batchFiles = [...CANONICAL_14_BATCH_MANIFEST_PATHS, ...P_PATHS];
  const chartCache = createChartCastCache();
  const pf = preflightSupportingBatches({ repoRoot: REPO_ROOT, inputs: batchFiles, chartCache, authority: pre859Cap });
  const docs = batchFiles.map((rel) => ({ rel, doc: JSON.parse(readRaw(rel)) }));
  const batchOfUnit = new Map();
  const rawOfUnit = new Map();
  for (const { rel, doc } of docs) {
    for (const c of doc.candidates ?? []) {
      const uid = c.unitId ?? c.conditionsAndExceptions?.p2Unit?.unitId;
      batchOfUnit.set(uid, doc.batchId ?? rel);
      rawOfUnit.set(uid, c);
    }
  }
  const conflictsByUnit = new Map();
  for (const cf of pf.conflicts) {
    for (const u of cf.unitIds) {
      if (!conflictsByUnit.has(u)) conflictsByUnit.set(u, []);
      conflictsByUnit.get(u).push(cf.code);
    }
  }
  const pUnitIds = new Set(docs.filter((d) => P_PATHS.includes(d.rel)).flatMap((d) => d.doc.candidates.map((c) => c.unitId)));

  const units = pf.candidates.map((c) => {
    const tier = tierOf(c);
    const ext = [...c.extraRegistrationBlockers].sort(cmp);
    const effectiveRequiredContracts = [...new Set(c.effectiveRequiredDecisions.map((d) => d.split('#')[0]))].sort(cmp);
    const allRequiredContractsIncludingBlockers = [
      ...new Set([...effectiveRequiredContracts, ...contractsFromTokens(ext)]),
    ].sort(cmp);
    const groupId = `${tier}|${c.effectiveRequiredDecisions.join('+') || 'NONE'}|${tier === 'TIER_1_CLEAN_POST_ADOPTION' ? '' : ext.join('+')}`;
    return {
      unitId: c.unitId,
      candidateToken: c.candidateToken,
      cell: c.cell,
      batchId: batchOfUnit.get(c.unitId),
      sourceLayer: 'PREPARED_COHORT',
      tier,
      dependencyGroupId: groupId,
      sourceProvenance: c.sourceProvenanceSummary,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      editorialDigestSha256: c.editorialDigestSha256,
      p2UnitDigestSha256: c.p2UnitDigestSha256,
      candidateDigestSha256: c.candidateDigestSha256,
      effectiveRequiredDecisions: c.effectiveRequiredDecisions,
      effectiveRequiredContracts,
      allRequiredContractsIncludingBlockers,
      extendedBlockers: ext,
      extraBlockedOperands: c.extraBlockedOperands,
      hasUnresolvedLeaf: c.hasUnresolvedLeaf,
      conflictFlags: [...new Set(conflictsByUnit.get(c.unitId) ?? [])].sort(cmp),
      witnessControlCount: Object.keys(c.offlineWitnessConsistency.byControl).length,
      witnessStatusesOffline: c.offlineWitnessConsistency.byControl,
    };
  });

  const batchO = JSON.parse(readRaw(BATCH_O_REL));
  const batchOUnitIds = new Set();
  for (const q of batchO.group1AuthoredToanThuQaQ1bCandidates) {
    batchOUnitIds.add(q.unitId);
    const effectiveRequiredContracts = [...new Set(q.requiredContracts.map((d) => d.split('#')[0]))].sort(cmp);
    const ext = [...q.requiredDecisions].sort(cmp);
    units.push({
      unitId: q.unitId,
      candidateToken: q.candidateToken,
      cell: q.cell,
      batchId: 'batch-o-remaining-12-source-ready',
      sourceLayer: 'BATCH_O_Q1B_SPEC',
      tier: 'TIER_2_EXTENDED_BLOCKER_GATED',
      dependencyGroupId: `TIER_2_EXTENDED_BLOCKER_GATED|${[...q.requiredContracts].sort(cmp).join('+')}|${ext.join('+')}`,
      sourceProvenance: {
        path: q.sourceProvenance.path,
        fileLfSha256: q.sourceProvenance.fileLfSha256,
        clauseLine: q.sourceProvenance.clauseLine,
        clauseLfSha256: q.sourceProvenance.clauseLfSha256,
      },
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      editorialDigestSha256: q.editorialDigestSha256,
      p2UnitDigestSha256: sha(canonicalJson(q.p2Unit)),
      candidateDigestSha256: sha(canonicalJson(q)),
      effectiveRequiredDecisions: [...q.requiredContracts].sort(cmp),
      effectiveRequiredContracts,
      allRequiredContractsIncludingBlockers: [...new Set([...effectiveRequiredContracts, ...contractsFromTokens(ext)])].sort(cmp),
      extendedBlockers: ext,
      extraBlockedOperands: [...q.extraBlockedOperands].sort(cmp),
      hasUnresolvedLeaf: true,
      conflictFlags: [],
      witnessControlCount: Object.keys(q.engineCastControls).length,
      witnessStatusesOffline: Object.fromEntries(Object.entries(q.engineCastControls).map(([k, v]) => [k, v.expectedEvaluatorStatus])),
    });
  }
  units.sort((a, b) => cmp(a.unitId, b.unitId));

  // Deduplication & disjointness proof across Batches A-N (100 cells), Batch O Q1b (2 cells), Batches P1-P4 (23 cells), and retracted cells (5)
  const matrix = JSON.parse(readRaw(MATRIX_REL));
  const retractedCells = matrix.cells.filter((c) => c.historicalSourceRetracted).map((c) => c.cell).sort(cmp);
  const wave5Cells = new Set(units.filter((u) => !pUnitIds.has(u.unitId) && !batchOUnitIds.has(u.unitId)).map((u) => u.cell));
  const batchOCells = new Set(units.filter((u) => batchOUnitIds.has(u.unitId)).map((u) => u.cell));
  const pCells = new Set(units.filter((u) => pUnitIds.has(u.unitId)).map((u) => u.cell));
  const overlap = (a, b) => [...a].filter((x) => b.has(x)).sort(cmp);
  const retractedSet = new Set(retractedCells);

  const v3 = JSON.parse(readRaw(V3_REL));
  const v3Ids = new Set((v3.candidates ?? []).map((c) => c.candidateId));
  const v3ReleasedCells = new Set();
  for (const c of v3.candidates ?? []) {
    if (c.publication !== 'released') continue;
    const uid = unitIdOf(c.candidateId);
    const parts = uid.split(':');
    const starId = c.publicContent?.starId ?? (parts[0] === 'M3' ? parts[2] : parts[1]);
    const palace = c.publicContent?.palace ?? (parts[0] === 'M3' ? parts[1] : parts[2]);
    if (starId && palace) v3ReleasedCells.add(`${starId}:${palace}`);
  }
  const v3Collisions = units.filter((u) => v3Ids.has(u.candidateToken)).map((u) => u.unitId);
  const dupUnitIds = units.length - new Set(units.map((u) => u.unitId)).size;
  const cells = new Set(units.map((u) => u.cell));

  // Tier 1 conflict-free subsets: pinned pre-#859 and post-#859 preflight over filtered inline batches.
  const t1Groups = new Map();
  for (const u of units) {
    if (u.tier.startsWith('TIER_1') && u.sourceLayer === 'PREPARED_COHORT') {
      if (!t1Groups.has(u.dependencyGroupId)) t1Groups.set(u.dependencyGroupId, []);
      t1Groups.get(u.dependencyGroupId).push(u);
    }
  }
  const conflictUnits = new Set(pf.conflicts.flatMap((c) => c.unitIds));
  const summarizeSubsetPreflight = (r) => (r
    ? {
        preflightValid: r.preflightValid,
        validationErrorCount: r.summary.validationErrorCount,
        conflictCount: r.summary.conflictCount,
        promotionAuthorized: r.promotionAuthorized,
      }
    : null);
  const tier1Subsets = [...t1Groups.entries()].sort((a, b) => cmp(a[0], b[0])).map(([gid, us]) => {
    const kept = us.filter((u) => !conflictUnits.has(u.unitId));
    const excluded = us.filter((u) => conflictUnits.has(u.unitId)).map((u) => u.unitId);
    const requiredDecisions = [...(us[0]?.effectiveRequiredDecisions ?? [])];
    const inline = makeInlineBatch(`<w8-subset:${gid}>`, kept.map((u) => rawOfUnit.get(u.unitId)));
    const rPre = kept.length
      ? preflightSupportingBatches({ repoRoot: REPO_ROOT, inlineBatches: inline, chartCache, authority: pre859Cap })
      : null;
    const rPost = kept.length
      ? preflightSupportingBatches({ repoRoot: REPO_ROOT, inlineBatches: inline, chartCache, authority: post859Cap })
      : null;
    return {
      dependencyGroupId: gid,
      requiredDecisions,
      unitCount: us.length,
      conflictFreeUnitCount: kept.length,
      excludedConflictUnitIds: excluded.sort(cmp),
      conflictFreeUnitIds: kept.map((u) => u.unitId),
      pre859Preflight: summarizeSubsetPreflight(rPre),
      post859Preflight: summarizeSubsetPreflight(rPost),
    };
  });

  // Combined pinned preflight over ALL 46 clean-J2/J1 conflict-free Tier 1 units and ALL 49 Tier 1 conflict-free units
  const t1CleanConflictFree = units.filter((u) => u.tier === 'TIER_1_CLEAN_POST_ADOPTION' && !conflictUnits.has(u.unitId));
  const t1AllConflictFree = units.filter((u) => u.tier.startsWith('TIER_1') && u.sourceLayer === 'PREPARED_COHORT' && !conflictUnits.has(u.unitId));
  const runCombinedT1Preflight = (label, subsetUnits, authority = pre859Cap) => {
    const pfSub = preflightSupportingBatches({
      repoRoot: REPO_ROOT,
      inlineBatches: makeInlineBatch(label, subsetUnits.map((u) => rawOfUnit.get(u.unitId))),
      chartCache,
      authority,
    });
    return {
      unitCount: subsetUnits.length,
      distinctCellCount: new Set(subsetUnits.map((u) => u.cell)).size,
      preflightValid: pfSub.preflightValid,
      validationErrorCount: pfSub.summary.validationErrorCount,
      conflictCount: pfSub.summary.conflictCount,
      promotionAuthorized: pfSub.promotionAuthorized,
    };
  };

  // Authority transition readiness (pre-#859 baseline vs post-#859 target) & Wave 7.1 19-cell variants
  const unitById = new Map(units.map((u) => [u.unitId, u]));
  const supctx18Base = units.filter(
    (u) => u.tier === 'TIER_1_CLEAN_POST_ADOPTION'
      && u.sourceLayer === 'PREPARED_COHORT'
      && !conflictUnits.has(u.unitId)
      && u.effectiveRequiredDecisions.every((d) => SUPCTX_S1_S3_KEYS.has(d)),
  );
  const wave71SupctxCleanJ2Variants = {
    description: 'Clean J2 Wave 7.1 MDC-SUPCTX/1 (S1-S3) subsets (19 net-new cells each) resolving the loc_ton:dien_trach mutual exclusion.',
    baseCleanUnitCount: supctx18Base.length,
    baseCleanDistinctCellCount: new Set(supctx18Base.map((u) => u.cell)).size,
    cellConflictResolution: {
      cell: 'loc_ton:dien_trach',
      mutualExclusionGroup: 'LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES',
      supersedesHeldV3UnitId: 'P2:loc_ton:dien_trach:1',
      wave71Alternatives: ['P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:3'],
      deferredTier1TrioAlternative: 'P2:loc_ton:dien_trach:4',
      mutuallyExclusive: true,
      rule: 'Select at most one of P2:loc_ton:dien_trach:2 (Option A, exclusion) or P2:loc_ton:dien_trach:3 (Option B, adverse_only) in Wave 7.1; keep the unselected alternative excluded and keep HELD P2:loc_ton:dien_trach:1 HOLD_DO_NOT_SUBMIT.',
    },
    variantA_exclusion19Cells: buildWave71Variant({
      variantId: 'variantA_exclusion19Cells',
      selectedLocTonId: 'P2:loc_ton:dien_trach:2',
      excludedLocTonIds: ['P2:loc_ton:dien_trach:3', 'P2:loc_ton:dien_trach:4'],
      supctx18Base,
      unitById,
      rawOfUnit,
      v3ReleasedCells,
      chartCache,
      pre859Cap,
      post859Cap,
    }),
    variantB_adverseOnly19Cells: buildWave71Variant({
      variantId: 'variantB_adverseOnly19Cells',
      selectedLocTonId: 'P2:loc_ton:dien_trach:3',
      excludedLocTonIds: ['P2:loc_ton:dien_trach:2', 'P2:loc_ton:dien_trach:4'],
      supctx18Base,
      unitById,
      rawOfUnit,
      v3ReleasedCells,
      chartCache,
      pre859Cap,
      post859Cap,
    }),
  };

  const t1CleanSupctxBaseIds = supctx18Base.map((u) => u.unitId);
  const authorityTransitionReadiness = {
    pre859Baseline: summarizeAuthoritySnapshot({
      label: 'PRE_859_BASELINE',
      baseRevision: PRE_859_V2_BASE,
      capability: pre859Cap,
      batchFiles,
      chartCache,
      tier1ConflictFreeIds: t1CleanSupctxBaseIds,
    }),
    post859Target: summarizeAuthoritySnapshot({
      label: 'POST_859_TARGET',
      baseRevision: POST_859_TARGET_V2_BASE,
      capability: post859Cap,
      batchFiles,
      chartCache,
      tier1ConflictFreeIds: t1CleanSupctxBaseIds,
    }),
    transitionDelta: {
      fromV2Base: PRE_859_V2_BASE,
      toV2Base: POST_859_TARGET_V2_BASE,
      activatedContract: 'MDC-SUPCTX/1',
      activatedStatements: ['S1', 'S2', 'S3'],
      newlyActivatedKeys: [DK.SUP_EX1, DK.SUP_SOLO, DK.SUP_ZONE].sort(cmp),
      deferredStatementsInSameContract: ['S4'],
      remainingInertKeys: [...INERT_AFTER_859_KEYS],
      remainingInertContracts: [
        'MDC-SUPCTX/1#SUP-XIANGSHENG (S4)',
        'MDC-SUPBR/1',
        'MDC-SUPGRP/1',
        'MDC-SUPSET/1',
        'MDC-D2/1',
        'MDC-D4/1',
        'MDC-D7/1',
      ],
      governanceInvariant: 'Advancing V3_DOMAIN_AUTHORITY_V2_BASE unlocks MDC-SUPCTX/1 (S1-S3) evaluation only; zero V3 units are registered or released until separate cohort registration and independent Gemini review.',
    },
  };

  // Source & rights summary across all 130 units
  const sa13 = JSON.parse(readRaw(SA13_REL));
  const unitsBySourceFile = {};
  for (const u of units) {
    const fp = u.sourceProvenance.filePath ?? u.sourceProvenance.path;
    unitsBySourceFile[fp] = (unitsBySourceFile[fp] ?? 0) + 1;
  }

  const tierCounts = {};
  for (const u of units) tierCounts[u.tier] = (tierCounts[u.tier] ?? 0) + 1;
  const groupIndex = {};
  for (const u of units) (groupIndex[u.dependencyGroupId] ??= []).push(u.unitId);

  const p4Only = preflightSupportingBatches({ repoRoot: REPO_ROOT, inputs: P_PATHS, chartCache, authority: pre859Cap });
  const pfPost = preflightSupportingBatches({ repoRoot: REPO_ROOT, inputs: batchFiles, chartCache, authority: post859Cap });
  const payload = {
    schema: HANDOFF_SCHEMA,
    status: 'INERT_HANDOFF_NO_REGISTRATION_NO_REVIEW_NO_RELEASE',
    from: 'Anti 2',
    to: 'Anti 1',
    publication: 'WITHHELD',
    registeredInV3Release: false,
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    inputs: {
      v3Release: { path: V3_REL, lfSha256: fileSha(V3_REL) },
      batchManifests: batchFiles.map((rel) => ({ path: rel, lfSha256: fileSha(rel) })),
      batchO: { path: BATCH_O_REL, lfSha256: fileSha(BATCH_O_REL) },
      matrix: { path: MATRIX_REL, lfSha256: fileSha(MATRIX_REL) },
      sa13SourceRightsQueue: { path: SA13_REL, lfSha256: fileSha(SA13_REL) },
      wave8BlockerSpecs: fs.readdirSync(path.join(REPO_ROOT, W8_BLOCKER_DIR)).filter((f) => f.endsWith('.json')).sort(cmp)
        .map((f) => ({ path: `${W8_BLOCKER_DIR}/${f}`, lfSha256: fileSha(`${W8_BLOCKER_DIR}/${f}`) })),
    },
    counts: {
      totalUnits: units.length,
      distinctCells: cells.size,
      duplicateUnitIds: dupUnitIds,
      wave5Units: pf.candidates.length - pUnitIds.size,
      batchOQ1bUnits: batchO.group1AuthoredToanThuQaQ1bCandidates.length,
      batchP1P4Units: pUnitIds.size,
      v3TokenCollisions: v3Collisions.length,
      totalWitnessControls: units.reduce((a, u) => a + u.witnessControlCount, 0),
      byTier: tierCounts,
    },
    deduplicationProof: {
      duplicateUnitIds: dupUnitIds,
      wave5DistinctCells: wave5Cells.size,
      batchOQ1bDistinctCells: batchOCells.size,
      batchP1P4DistinctCells: pCells.size,
      distinctPreparedCellSumCheck: `${wave5Cells.size} + ${batchOCells.size} + ${pCells.size} = ${cells.size}`,
      wave5ToBatchOQ1bCellOverlaps: overlap(wave5Cells, batchOCells).length,
      wave5ToBatchP1P4CellOverlaps: overlap(wave5Cells, pCells).length,
      batchOQ1bToBatchP1P4CellOverlaps: overlap(batchOCells, pCells).length,
      quarantinedRetractedCellsCount: retractedCells.length,
      quarantinedRetractedCells: retractedCells,
      retractedCellOverlaps: overlap(cells, retractedSet).length,
      conflictsInvolvingBatchP1P4: pf.conflicts.filter((c) => c.unitIds.some((u) => pUnitIds.has(u))).length,
      conflictsInvolvingBatchOQ1b: pf.conflicts.filter((c) => c.unitIds.some((u) => batchOUnitIds.has(u))).length,
      disjointPartitionOk: dupUnitIds === 0
        && overlap(wave5Cells, batchOCells).length === 0
        && overlap(wave5Cells, pCells).length === 0
        && overlap(batchOCells, pCells).length === 0
        && overlap(cells, retractedSet).length === 0
        && (wave5Cells.size + batchOCells.size + pCells.size === cells.size),
      knownWave5CellResolutionRules: {
        'loc_ton:dien_trach': 'Select at most 1 of P2:loc_ton:dien_trach:2, :3, or :4 (group LOC_TON_DIEN_TRACH_J2_783_ALTERNATIVES) and explicitly supersede HELD V3 unit P2:loc_ton:dien_trach:1.',
        'ta_phu:tai_bach': 'Both P2:ta_phu:tai_bach:1 and :2 remain Tier 2 extended-blocker gated and share J2:655 (NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT); resolve or supersede before registration.',
        'huu_bat:tai_bach': 'Both P2:huu_bat:tai_bach:1 and :2 remain Tier 2 extended-blocker gated and share J2:655 (NON_DISJOINT_SAME_CELL_SOURCE_CONFLICT); resolve or supersede before registration.',
        'dia_kiep:menh': 'P2:dia_kiep:menh:1 (Tier 2 J2:499) overlaps already-RELEASED V3 unit P2:dia_kiep:menh:2 (+0 net-new cell).',
      },
    },
    reproducibleProvenanceSummary: {
      policy: 'b3-release-policy/3',
      sa13Status: sa13.status,
      sourceAuthentication: 'UNRESOLVED',
      rights: 'UNRESOLVED',
      publication: 'WITHHELD',
      registeredInV3Release: false,
      interpretationAllowed: false,
      zeroTanBienOrClassDPrepared: Object.keys(unitsBySourceFile).every((fp) => !/tan[_-]?bien|vuong[_-]?dinh[_-]?chi|nguyen[_-]?manh[_-]?bao/i.test(fp)),
      unitsBySourceFile: Object.fromEntries(Object.keys(unitsBySourceFile).sort(cmp).map((k) => [k, unitsBySourceFile[k]])),
    },
    verification: {
      combinedPreflight: {
        files: batchFiles.length,
        candidates: pf.summary.candidateCount,
        validationErrorCount: pf.summary.validationErrorCount,
        conflictCount: pf.summary.conflictCount,
        promotionAuthorized: pf.promotionAuthorized,
      },
      p1p4Preflight: {
        preflightValid: p4Only.preflightValid,
        errors: p4Only.errors.length,
        conflicts: p4Only.conflicts.length,
        promotionAuthorized: p4Only.promotionAuthorized,
      },
      tier1CombinedCleanJ2J1Preflight: runCombinedT1Preflight('<w8-tier1-clean-j2-j1>', t1CleanConflictFree, pre859Cap),
      tier1CombinedAll49Preflight: runCombinedT1Preflight('<w8-tier1-all-49>', t1AllConflictFree, pre859Cap),
      post859Verification: {
        v2BaseRevision: POST_859_TARGET_V2_BASE,
        combinedAuthorityUnlockedCount: pfPost.candidates.filter((c) => c.authorityUnlocked).length,
        combinedPromotionAuthorized: pfPost.promotionAuthorized,
        tier1CombinedCleanJ2J1: runCombinedT1Preflight('<w8-tier1-clean-j2-j1-post859>', t1CleanConflictFree, post859Cap),
        tier1Supctx18Base: runCombinedT1Preflight('<w8-tier1-supctx18-post859>', supctx18Base, post859Cap),
      },
      conflictsInvolvingP1P4: pf.conflicts.filter((c) => c.unitIds.some((u) => pUnitIds.has(u))).length,
      knownWave5Conflicts: pf.conflicts.map((c) => ({ code: c.code, cell: c.cell, unitIds: c.unitIds })),
    },
    tier1ConflictFreeSubsets: tier1Subsets,
    wave71SupctxCleanJ2Variants,
    authorityTransitionReadiness,
    dependencyGroups: Object.fromEntries(Object.keys(groupIndex).sort(cmp).map((k) => [k, groupIndex[k].sort(cmp)])),
    units,
  };
  return { ...payload, packageSha256: sha(canonicalJson(payload)) };
}

function main() {
  const mode = process.argv.includes('--write') ? 'write' : process.argv.includes('--check') ? 'check' : null;
  if (!mode) { console.error('Usage: build-handoff.mjs --write|--check'); process.exit(1); }
  const text = `${JSON.stringify(buildHandoff(), null, 2)}\n`;
  if (mode === 'write') fs.writeFileSync(OUT_ABS, text, 'utf8');
  else {
    const existing = fs.existsSync(OUT_ABS) ? fs.readFileSync(OUT_ABS, 'utf8') : null;
    if (existing === null) { console.error(`MISSING ${OUT_REL}`); process.exit(1); }
    if (existing.includes('\r') || existing !== text) { console.error(`DRIFT_DETECTED ${OUT_REL}`); process.exit(1); }
  }
  const d = JSON.parse(text);
  console.log(`handoff (${mode}): units=${d.counts.totalUnits} cells=${d.counts.distinctCells} sha=${d.packageSha256}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
