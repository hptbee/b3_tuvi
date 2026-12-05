/**
 * docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/cluster94InertEvaluator.mjs
 *
 * Strictly INERT fail-closed predicate compiler, cluster leaf evaluators, and
 * read-only structural geometry / cross-edition conflict verifiers for:
 *   - OD-DOM-CLUSTERS-94-01 (4 non-Tier-1 clusters, 94 cells / 96 active units)
 *   - Reconciled 184-cell gated cohort (94 cluster + 90 non-cluster = 184 cells / 187 units)
 *
 * GOVERNANCE INVARIANTS (FAIL-CLOSED):
 *   - ZERO automatic authority activation (ownerAuthorized: false, isPermissionToPublish: false).
 *   - Never reads starStatus.json, never activates AUTHORITY_V2 contracts, and never emits MATCH
 *     for any cluster-gated or external-gated cell unless an explicit owner-authorized
 *     context (and non-empty active Set) satisfies every required cluster & external gate.
 *   - Pure & deterministic: no filesystem writes, no network, no clock, deep-frozen outputs.
 */

import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../../../../../backend/src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../../../../backend/src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { SUPGRP_COHOST_REACHABILITY_GEOMETRY, VALID_FUNCTIONAL_PALACES, inspectSupGrpPairGeometry } from '../../../../../backend/src/knowledge/semantics/domainContracts/supGrp.js';

export const OD_DOM_CLUSTERS_94_ID = 'OD-DOM-CLUSTERS-94-01';

export const CLUSTER_IDS_94 = Object.freeze([
  'CLUSTER_HAO_INTERPRETATION',
  'CLUSTER_COSTAR_PAIRING',
  'CLUSTER_EXTENDED_BRIGHTNESS',
  'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS',
]);

export const CLUSTER_DECISION_KEYS = Object.freeze({
  CLUSTER_HAO_INTERPRETATION: 'OD-P2-HAO-01',
  CLUSTER_COSTAR_PAIRING: 'OD-COSTAR-PAIRING-01',
  CLUSTER_EXTENDED_BRIGHTNESS: 'OD-SUPBR-EXT-01',
  CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: 'OD-SPEC-AUX-VAR-01',
});

export const NON_CLUSTER_PRIMARY_GATES = Object.freeze([
  'MDC-D7/1 (GATE-D7-TEMPORAL-SCOPE-07)',
  'GATE-PLATE-NAJ-03',
  'GATE-RIGHTS-WIKISOURCE-02',
  'GATE-P2-HAO-IDENTITY-05 (MATHEMATICALLY_UNREACHABLE_CLAUSE)',
]);

/** Active supporting keys on HEAD after PR #1027/#1028 (scope-002 + scope-003, excluding S4 SUP-XIANGSHENG). */
export const POST_1028_ACTIVE_SUPPORTING_KEYS = Object.freeze(
  SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => k !== DK.SUP_XIANGSHENG),
);

/** 11 mathematically impossible Hao clauses (Bác Sĩ ring cannot co-occupy Lộc Tồn or Kình/Đà). */
export const MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS = Object.freeze([
  'dai_hao:no_boc',
  'dai_hao:phu_mau',
  'dai_hao:quan_loc',
  'dai_hao:tai_bach',
  'dai_hao:tat_ach',
  'dai_hao:tu_tuc',
  'tieu_hao:no_boc',
  'tieu_hao:phu_mau',
  'tieu_hao:tai_bach',
  'tieu_hao:tat_ach',
  'tieu_hao:tu_tuc',
]);

const IMPOSSIBLE_HAO_SET = new Set(MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS);

/**
 * 12-branch Hỏa Tinh / Linh Tinh cross-edition brightness tables (read-only conflict disclosure).
 * Preserves all 3 competing traditions verbatim without selecting any winner.
 * Branch IDs: 1=Tý, 2=Sửu, 3=Dần, 4=Mão, 5=Thìn, 6=Tị, 7=Ngọ, 8=Mùi, 9=Thân, 10=Dậu, 11=Tuất, 12=Hợi.
 */
export const HOA_LINH_CROSS_EDITION_TABLES = deepFreeze({
  hoa_tinh: {
    qingWqcWs3: {
      1: '陷', 2: '得地', 3: '廟', 4: '利益',
      5: '陷', 6: '得地', 7: '廟', 8: '利益',
      9: '陷', 10: '得地', 11: '廟', 12: '利益',
    },
    mingW1V: {
      1: '陷', 2: '地', 3: '廟', 4: 'OMITTED',
      5: '陷', 6: '地', 7: '廟', 8: 'OMITTED',
      9: '陷', 10: '地', 11: '廟', 12: 'OMITTED',
    },
    wave17RuleBright: {
      1: 'đắc', 2: 'hãm', 3: 'miếu', 4: 'hãm',
      5: 'đắc', 6: 'hãm', 7: 'miếu', 8: 'hãm',
      9: 'đắc', 10: 'hãm', 11: 'miếu', 12: 'hãm',
    },
  },
  linh_tinh: {
    qingWqcWs3: {
      1: '陷', 2: '得地', 3: '廟', 4: '利益',
      5: '陷', 6: '得地', 7: '廟', 8: '利益',
      9: '陷', 10: '得地', 11: '廟', 12: '利益',
    },
    mingW1V: {
      1: '陷', 2: '陷', 3: '廟', 4: '廟',
      5: '地', 6: '地', 7: '廟', 8: '地',
      9: '地', 10: '陷', 11: '廟', 12: '陷',
    },
    wave17RuleBright: {
      1: 'đắc', 2: 'hãm', 3: 'miếu', 4: 'hãm',
      5: 'đắc', 6: 'hãm', 7: 'miếu', 8: 'hãm',
      9: 'đắc', 10: 'hãm', 11: 'miếu', 12: 'hãm',
    },
  },
});

export const EXTENDED_BRIGHTNESS_NON_J2_STARS = Object.freeze([
  'hoa_tinh',
  'linh_tinh',
  'ta_phu',
  'huu_bat',
  'van_xuong',
]);

/** 6 R1C female-chart cells with direct Ming W1 (為吉/不佳) vs Qing J3 (為兇/則佳) polarity inversion. */
export const R1C_FEMALE_POLARITY_SPLIT_CELLS = Object.freeze([
  'dao_hoa:dien_trach',
  'dao_hoa:phu_the',
  'dao_hoa:tai_bach',
  'dao_hoa:tu_tuc',
  'thien_hinh:phu_the',
  'thien_hinh:tai_bach',
]);

function deepFreeze(val) {
  if (!val || typeof val !== 'object' || Object.isFrozen(val)) return val;
  Object.freeze(val);
  if (Array.isArray(val)) {
    for (const item of val) deepFreeze(item);
  } else if (!(val instanceof Set) && !(val instanceof Map)) {
    for (const k of Object.keys(val)) deepFreeze(val[k]);
  }
  return val;
}

const branchDist = (a, b) => Math.min((a - b + 12) % 12, (b - a + 12) % 12);

function chartStarLookup(chart) {
  const byFunc = new Map();
  const byStar = new Map();
  if (!chart || !Array.isArray(chart.palaces)) return { byFunc, byStar };
  for (const p of chart.palaces) {
    if (!p || typeof p !== 'object') continue;
    if (typeof p.functionId === 'string') byFunc.set(p.functionId, p);
    for (const s of p.stars || []) {
      if (typeof s?.starId === 'string' && s.starId.trim()) {
        byStar.set(s.starId, { functionId: p.functionId, branchId: p.branchId });
      }
    }
  }
  return { byFunc, byStar };
}

function failUnresolved(clusterId, decisionKey, reasons, extra = {}) {
  return deepFreeze({
    status: 'UNRESOLVED',
    authorized: false,
    clusterId,
    decisionKey,
    reasons: [...new Set(reasons)],
    ...extra,
  });
}

function failNoMatch(clusterId, decisionKey, reasons, extra = {}) {
  return deepFreeze({
    status: 'NO_MATCH',
    authorized: false,
    clusterId,
    decisionKey,
    reasons: [...new Set(reasons)],
    ...extra,
  });
}

function hasExplicitOwnerGateApproval(gateKey, authorityContext) {
  if (!authorityContext || typeof authorityContext !== 'object') return false;
  if (authorityContext.ownerAuthorized !== true) return false;
  if (!(authorityContext.adoptedClusterKeys instanceof Set)) return false;
  return authorityContext.adoptedClusterKeys.has(gateKey);
}

/**
 * Pure read-only cross-edition Hỏa Tinh / Linh Tinh brightness comparison.
 * Always reports conflicts cleanly; never selects a winning table.
 */
export function compareHoaLinhBrightnessTables(starId, branchId) {
  if (starId !== 'hoa_tinh' && starId !== 'linh_tinh') {
    return deepFreeze({ ok: false, status: 'UNSUPPORTED_STAR', starId, branchId });
  }
  if (!Number.isInteger(branchId) || branchId < 1 || branchId > 12) {
    return deepFreeze({ ok: false, status: 'INVALID_BRANCH_ID', starId, branchId });
  }
  const t = HOA_LINH_CROSS_EDITION_TABLES[starId];
  const qing = t.qingWqcWs3[branchId];
  const ming = t.mingW1V[branchId];
  const w17 = t.wave17RuleBright[branchId];

  const qingNorm = qing === '廟' ? 'MIAO' : qing === '得地' ? 'DE' : qing === '利益' ? 'LIYI' : 'XIAN';
  const mingNorm = ming === '廟' ? 'MIAO' : ming === '地' ? 'DE' : ming === '陷' ? 'XIAN' : 'OMITTED';
  const w17Norm = w17 === 'miếu' ? 'MIAO' : w17 === 'đắc' ? 'DE' : 'XIAN';

  const mingVsQingConflict = mingNorm !== 'OMITTED' && mingNorm !== qingNorm;
  const w17VsQingConflict = w17Norm !== qingNorm;

  return deepFreeze({
    ok: true,
    starId,
    branchId,
    status: 'CONTESTED_UNRESOLVED',
    editions: {
      qingWqcWs3: qing,
      mingW1V: ming,
      wave17RuleBright: w17,
    },
    mingVsQingConflict,
    w17VsQingConflict,
    anyConflict: mingVsQingConflict || w17VsQingConflict || mingNorm === 'OMITTED',
  });
}

/**
 * Cluster 1 (OD-P2-HAO-01) fail-closed leaf evaluator.
 * Covers the 8 clean/co-star Hao cluster cells AND the 11 mathematically impossible Hao cells.
 */
export function evalHaoIdentityLeaf({
  starId,
  target,
  chart,
  unresolvedGates = [],
  authorityContext = {},
} = {}) {
  const cell = `${starId}:${target}`;
  if (typeof starId !== 'string' || (starId !== 'dai_hao' && starId !== 'tieu_hao')) {
    return failUnresolved('CLUSTER_HAO_INTERPRETATION', 'OD-P2-HAO-01', [`INVALID_HAO_STAR:${String(starId)}`]);
  }
  if (typeof target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(target)) {
    return failUnresolved('CLUSTER_HAO_INTERPRETATION', 'OD-P2-HAO-01', [`INVALID_TARGET_PALACE:${String(target)}`]);
  }
  if (IMPOSSIBLE_HAO_SET.has(cell)) {
    return failUnresolved('CLUSTER_HAO_INTERPRETATION', 'OD-P2-HAO-01', [
      'GATE-P2-HAO-IDENTITY-05:MATHEMATICALLY_UNREACHABLE_CLAUSE',
    ], { cell, reachableInNatalEngine: false });
  }
  const { byFunc } = chartStarLookup(chart);
  const p = byFunc.get(target);
  if (!p) {
    return failUnresolved('CLUSTER_HAO_INTERPRETATION', 'OD-P2-HAO-01', [`PALACE_NOT_FOUND:${target}`]);
  }
  const hostPresent = (p.stars || []).some((s) => s.starId === starId);
  if (!hostPresent) {
    return failNoMatch('CLUSTER_HAO_INTERPRETATION', 'OD-P2-HAO-01', [`HOST_ABSENT:${starId}@${target}`], { cell });
  }
  const required = ['OD-P2-HAO-01', 'GATE-P2-HAO-IDENTITY-05', ...unresolvedGates];
  const missing = required.filter((k) => !hasExplicitOwnerGateApproval(k, authorityContext));
  if (missing.length > 0) {
    return failUnresolved('CLUSTER_HAO_INTERPRETATION', 'OD-P2-HAO-01', missing.map((k) => `UNADOPTED_DOMAIN_GATE:${k}`), { cell });
  }
  return failUnresolved('CLUSTER_HAO_INTERPRETATION', 'OD-P2-HAO-01', ['INERT_PHASE_C_NO_PUBLICATION'], { cell });
}

/**
 * Cluster 2 (OD-COSTAR-PAIRING-01) fail-closed leaf evaluator.
 * Covers all 46 Co-Star pairing cells (including 12 Q1, 4 J3 compound, and 30 J2/Q2/R1B pairing cells).
 */
export function evalCostarPairingLeaf({
  starId,
  target,
  pairStars = null,
  chart,
  unresolvedGates = [],
  authorityContext = {},
} = {}) {
  const cell = `${starId}:${target}`;
  if (typeof starId !== 'string' || !starId.trim() || typeof target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(target)) {
    return failUnresolved('CLUSTER_COSTAR_PAIRING', 'OD-COSTAR-PAIRING-01', ['INVALID_COSTAR_OPERAND']);
  }
  const { byFunc } = chartStarLookup(chart);
  const p = byFunc.get(target);
  if (!p) {
    return failUnresolved('CLUSTER_COSTAR_PAIRING', 'OD-COSTAR-PAIRING-01', [`PALACE_NOT_FOUND:${target}`]);
  }
  const hostPresent = (p.stars || []).some((s) => s.starId === starId);
  if (!hostPresent) {
    return failNoMatch('CLUSTER_COSTAR_PAIRING', 'OD-COSTAR-PAIRING-01', [`HOST_ABSENT:${starId}@${target}`], { cell });
  }
  let pairGeometry = null;
  if (Array.isArray(pairStars) && pairStars.length === 2) {
    pairGeometry = inspectSupGrpPairGeometry(pairStars, p.branchId);
  }
  const required = ['OD-COSTAR-PAIRING-01', ...unresolvedGates];
  const missing = required.filter((k) => !hasExplicitOwnerGateApproval(k, authorityContext));
  return failUnresolved(
    'CLUSTER_COSTAR_PAIRING',
    'OD-COSTAR-PAIRING-01',
    missing.length ? missing.map((k) => `UNADOPTED_DOMAIN_GATE:${k}`) : ['INERT_PHASE_C_NO_PUBLICATION'],
    { cell, pairGeometry },
  );
}

/**
 * Cluster 3 (OD-SUPBR-EXT-01) fail-closed leaf evaluator.
 * Strictly blocks all 5 non-J2-table stars, loc_ton:menh, kinh_duong:menh, quantity thresholds,
 * and overrides any post-#1028 or-branch fallthrough (e.g. hoa_tinh:no_boc, linh_tinh:dien_trach).
 */
export function evalExtendedBrightnessLeaf({
  starId,
  target,
  chart,
  unresolvedGates = [],
  authorityContext = {},
} = {}) {
  const cell = `${starId}:${target}`;
  if (typeof starId !== 'string' || !starId.trim() || typeof target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(target)) {
    return failUnresolved('CLUSTER_EXTENDED_BRIGHTNESS', 'OD-SUPBR-EXT-01', ['INVALID_EXT_BRIGHTNESS_OPERAND']);
  }
  const { byFunc } = chartStarLookup(chart);
  const p = byFunc.get(target);
  if (!p) {
    return failUnresolved('CLUSTER_EXTENDED_BRIGHTNESS', 'OD-SUPBR-EXT-01', [`PALACE_NOT_FOUND:${target}`]);
  }
  const hostPresent = (p.stars || []).some((s) => s.starId === starId);
  if (!hostPresent) {
    return failNoMatch('CLUSTER_EXTENDED_BRIGHTNESS', 'OD-SUPBR-EXT-01', [`HOST_ABSENT:${starId}@${target}`], { cell });
  }
  const editionConflict = (starId === 'hoa_tinh' || starId === 'linh_tinh')
    ? compareHoaLinhBrightnessTables(starId, p.branchId)
    : null;

  const extraReasons = [];
  if (EXTENDED_BRIGHTNESS_NON_J2_STARS.includes(starId)) {
    extraReasons.push(`BRIGHTNESS_NO_J2_TABLE:${starId.toUpperCase()}`);
  }
  const required = ['OD-SUPBR-EXT-01', ...unresolvedGates];
  for (const k of required) {
    if (!hasExplicitOwnerGateApproval(k, authorityContext)) {
      extraReasons.push(`UNADOPTED_DOMAIN_GATE:${k}`);
    }
  }
  if (!extraReasons.length) extraReasons.push('INERT_PHASE_C_NO_PUBLICATION');
  return failUnresolved('CLUSTER_EXTENDED_BRIGHTNESS', 'OD-SUPBR-EXT-01', extraReasons, { cell, editionConflict });
}

/**
 * Cluster 4 (OD-SPEC-AUX-VAR-01) fail-closed leaf evaluator.
 * Covers R1C female polarity reversals, San-Gong/Zi-Gong ambiguity, non-Tier-1 Loc Ton, and Kiep Sat preamble.
 */
export function evalSpecialAuxVariantLeaf({
  starId,
  target,
  chart,
  unresolvedGates = [],
  authorityContext = {},
} = {}) {
  const cell = `${starId}:${target}`;
  if (typeof starId !== 'string' || !starId.trim() || typeof target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(target)) {
    return failUnresolved('CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', 'OD-SPEC-AUX-VAR-01', ['INVALID_SPEC_AUX_OPERAND']);
  }
  const { byFunc } = chartStarLookup(chart);
  const p = byFunc.get(target);
  if (!p) {
    return failUnresolved('CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', 'OD-SPEC-AUX-VAR-01', [`PALACE_NOT_FOUND:${target}`]);
  }
  const hostPresent = (p.stars || []).some((s) => s.starId === starId);
  if (!hostPresent) {
    return failNoMatch('CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', 'OD-SPEC-AUX-VAR-01', [`HOST_ABSENT:${starId}@${target}`], { cell });
  }
  const required = ['OD-SPEC-AUX-VAR-01', ...unresolvedGates];
  if (R1C_FEMALE_POLARITY_SPLIT_CELLS.includes(cell)) {
    required.push('GATE-EDITION-VARIANT-04');
  }
  const missing = required.filter((k) => !hasExplicitOwnerGateApproval(k, authorityContext));
  return failUnresolved(
    'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS',
    'OD-SPEC-AUX-VAR-01',
    missing.length ? missing.map((k) => `UNADOPTED_DOMAIN_GATE:${k}`) : ['INERT_PHASE_C_NO_PUBLICATION'],
    { cell, femalePolaritySplit: R1C_FEMALE_POLARITY_SPLIT_CELLS.includes(cell) },
  );
}

/**
 * Compiles and evaluates ANY cell from the 184-cell gated cohort (94 cluster + 90 non-cluster)
 * against a real cast chart and an authority Set (`active`, e.g. empty Set or live post-#1028 Set).
 * Combines `supportingPendingEval.evaluateSupportingPendingUnit` (when `p2Unit` is supplied) with
 * mandatory cluster/external fail-closed gates so ZERO gated cells can ever accidentally emit MATCH.
 */
export function compileAndEvaluateCluster94OrGated184Unit({
  cell,
  starId,
  target,
  clusterId = null,
  primaryUnmetGate = null,
  unresolvedGates = [],
  p2Unit = null,
  w21ProposedSpec = null,
  chart,
  active = new Set(),
  authorityContext = {},
} = {}) {
  if (!chart || typeof chart !== 'object' || !Array.isArray(chart.palaces)) {
    return failUnresolved(clusterId || 'NON_CLUSTER_GATED', primaryUnmetGate || 'INVALID_CHART', ['INVALID_CHART_PALACES']);
  }
  if (typeof starId !== 'string' || !starId.trim() || typeof target !== 'string' || !VALID_FUNCTIONAL_PALACES.has(target)) {
    return failUnresolved(clusterId || 'NON_CLUSTER_GATED', primaryUnmetGate || 'INVALID_CELL', ['INVALID_CELL_TARGET']);
  }

  const resolvedCell = cell || `${starId}:${target}`;
  let pendingEvalResult = null;
  if (p2Unit && typeof p2Unit === 'object' && p2Unit.predicate) {
    pendingEvalResult = evaluateSupportingPendingUnit({ p2Unit, chart, active });
    if (pendingEvalResult.status === 'NO_MATCH') {
      return deepFreeze({
        status: 'NO_MATCH',
        authorized: false,
        cell: resolvedCell,
        clusterId,
        reasons: [...pendingEvalResult.reasons],
        pendingEvalStatus: pendingEvalResult.status,
      });
    }
  }

  // Extract gateKeys from w21ProposedSpec AST if present
  const specGateKeys = [];
  if (w21ProposedSpec?.ast?.items) {
    for (const item of w21ProposedSpec.ast.items) {
      if (item.op === 'domain_gate_required' && typeof item.gateKey === 'string') {
        specGateKeys.push(item.gateKey);
      }
    }
  }
  const combinedGates = [...new Set([...unresolvedGates, ...specGateKeys])];

  let clusterEval = null;
  if (clusterId === 'CLUSTER_HAO_INTERPRETATION') {
    clusterEval = evalHaoIdentityLeaf({ starId, target, chart, unresolvedGates: combinedGates, authorityContext });
  } else if (clusterId === 'CLUSTER_COSTAR_PAIRING') {
    clusterEval = evalCostarPairingLeaf({ starId, target, chart, unresolvedGates: combinedGates, authorityContext });
  } else if (clusterId === 'CLUSTER_EXTENDED_BRIGHTNESS') {
    clusterEval = evalExtendedBrightnessLeaf({ starId, target, chart, unresolvedGates: combinedGates, authorityContext });
  } else if (clusterId === 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS') {
    clusterEval = evalSpecialAuxVariantLeaf({ starId, target, chart, unresolvedGates: combinedGates, authorityContext });
  } else {
    const { byFunc } = chartStarLookup(chart);
    const p = byFunc.get(target);
    const hostPresent = p ? (p.stars || []).some((s) => s.starId === starId) : false;
    if (!hostPresent && !IMPOSSIBLE_HAO_SET.has(resolvedCell)) {
      clusterEval = failNoMatch('NON_CLUSTER_GATED', primaryUnmetGate, [`HOST_ABSENT:${starId}@${target}`], { cell: resolvedCell });
    } else {
      const reasons = [
        ...(primaryUnmetGate ? [`GATED_PRIMARY:${primaryUnmetGate}`] : []),
        ...combinedGates.map((g) => `GATED_REQUIRED:${g}`),
        ...(pendingEvalResult?.reasons || []),
      ];
      clusterEval = failUnresolved('NON_CLUSTER_GATED', primaryUnmetGate, reasons.length ? reasons : ['GATED_UNRESOLVED'], {
        cell: resolvedCell,
      });
    }
  }

  if (clusterEval.status === 'NO_MATCH') {
    return deepFreeze({
      ...clusterEval,
      cell: resolvedCell,
      pendingEvalStatus: pendingEvalResult?.status ?? null,
    });
  }

  // Even if pendingEvalResult returned MATCH on an or-branch (e.g. hoa_tinh:no_boc / linh_tinh:dien_trach)
  // or Tier-1 adjacent cohort (Batch K1 / Tier1D), the cluster/external gate MUST force UNRESOLVED.
  const mergedReasons = [...new Set([
    ...clusterEval.reasons,
    ...(pendingEvalResult?.reasons || []),
    ...(pendingEvalResult?.status === 'MATCH' ? ['CLUSTER_OR_EXTERNAL_GATE_OVERRIDES_OR_BRANCH'] : []),
  ])];

  return deepFreeze({
    status: 'UNRESOLVED',
    authorized: false,
    cell: resolvedCell,
    clusterId: clusterId || 'NON_CLUSTER_GATED',
    decisionKey: clusterEval.decisionKey,
    reasons: mergedReasons,
    pendingEvalStatus: pendingEvalResult?.status ?? null,
    editionConflict: clusterEval.editionConflict ?? null,
    pairGeometry: clusterEval.pairGeometry ?? null,
  });
}

/**
 * Verifies Bác Sĩ Hao ring geometry and all 11 mathematically impossible Hao clauses across
 * a full 12 x 12 x 12 natal birth-state sweep (1,728 states).
 */
export function verifyHaoRingGeometryAcrossBirthStates(castFn) {
  if (typeof castFn !== 'function') {
    throw new Error('verifyHaoRingGeometryAcrossBirthStates: castFn must be a function');
  }
  const distDaiTieu = new Set();
  const distHaoLoc = new Set();
  const distHaoKinh = new Set();
  const distHaoDa = new Set();
  const impossibleHits = Object.fromEntries(MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS.map((c) => [c, 0]));
  let statesChecked = 0;

  // 1984..1995 covers all 12 year branches (and 10 stems via month/year combinations); sample hours 0..22 step 2 & months 1..12
  for (let year = 1984; year <= 1995; year++) {
    for (let month = 1; month <= 12; month++) {
      for (let hour = 0; hour < 24; hour += 2) {
        const res = castFn({ name: 'hao-geom', day: 5, month, year, hour, gender: year % 2 === 0 ? 'nam' : 'nu' });
        const chart = res?.chart || res?.normalizedChart;
        statesChecked++;
        const byStar = new Map();
        const byFunc = new Map();
        for (const p of chart.palaces) {
          byFunc.set(p.functionId, p);
          for (const s of p.stars) byStar.set(s.starId, { branchId: p.branchId, functionId: p.functionId });
        }
        const dai = byStar.get('dai_hao');
        const tieu = byStar.get('tieu_hao');
        const loc = byStar.get('loc_ton');
        const kinh = byStar.get('kinh_duong');
        const da = byStar.get('da_la');
        if (dai && tieu) distDaiTieu.add(branchDist(dai.branchId, tieu.branchId));
        if (dai && loc) distHaoLoc.add(branchDist(dai.branchId, loc.branchId));
        if (tieu && loc) distHaoLoc.add(branchDist(tieu.branchId, loc.branchId));
        if (dai && kinh) distHaoKinh.add(branchDist(dai.branchId, kinh.branchId));
        if (tieu && kinh) distHaoKinh.add(branchDist(tieu.branchId, kinh.branchId));
        if (dai && da) distHaoDa.add(branchDist(dai.branchId, da.branchId));
        if (tieu && da) distHaoDa.add(branchDist(tieu.branchId, da.branchId));

        // Verify none of the 11 impossible combinations (Hao + co-loc/co-kinh/co-da as specified) can occur
        for (const impCell of MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS) {
          const [hStar, pal] = impCell.split(':');
          const hLoc = byStar.get(hStar);
          if (hLoc && hLoc.functionId === pal) {
            const palStars = new Set((byFunc.get(pal)?.stars || []).map((s) => s.starId));
            // Check impossible co-occupancy with loc_ton / kinh_duong / da_la in same palace
            if (palStars.has('loc_ton') || palStars.has('kinh_duong') || palStars.has('da_la')) {
              impossibleHits[impCell]++;
            }
          }
        }
      }
    }
  }

  return deepFreeze({
    ok:
      distDaiTieu.size === 1
      && distDaiTieu.has(6)
      && distHaoLoc.size === 1
      && distHaoLoc.has(3)
      && [...distHaoKinh].sort((a, b) => a - b).join(',') === '2,4'
      && [...distHaoDa].sort((a, b) => a - b).join(',') === '2,4'
      && Object.values(impossibleHits).every((v) => v === 0),
    statesChecked,
    distDaiTieu: [...distDaiTieu].sort((a, b) => a - b),
    distHaoLoc: [...distHaoLoc].sort((a, b) => a - b),
    distHaoKinh: [...distHaoKinh].sort((a, b) => a - b),
    distHaoDa: [...distHaoDa].sort((a, b) => a - b),
    impossibleHaoLocKinhDaCooccupancyHits: impossibleHits,
  });
}

/**
 * Verifies Co-Star geometry invariants across real engine casts:
 *   - Khôi-Việt dist ∈ {2, 4, 6}, never co-occupy any palace
 *   - Tả-Hữu & Văn Xương-Văn Khúc co-host strictly at [2 (Sửu), 8 (Mùi)]
 *   - Địa Không-Địa Kiếp co-host strictly at [6 (Tị), 12 (Hợi)]
 */
export function verifyCostarClusterGeometryAcrossCastStates(castFn) {
  if (typeof castFn !== 'function') {
    throw new Error('verifyCostarClusterGeometryAcrossCastStates: castFn must be a function');
  }
  const khoiViet = SUPGRP_COHOST_REACHABILITY_GEOMETRY['thien_khoi:thien_viet'];
  const taHuu = SUPGRP_COHOST_REACHABILITY_GEOMETRY['huu_bat:ta_phu'];
  const xuongKhuc = SUPGRP_COHOST_REACHABILITY_GEOMETRY['van_khuc:van_xuong'];
  const khongKiep = SUPGRP_COHOST_REACHABILITY_GEOMETRY['dia_khong:dia_kiep'];

  const obs = {
    khoiVietDeltas: new Set(),
    khoiVietCohosts: new Set(),
    taHuuCohosts: new Set(),
    xuongKhucCohosts: new Set(),
    khongKiepCohosts: new Set(),
  };

  let statesChecked = 0;
  for (let year = 1984; year <= 1993; year++) {
    for (let month = 1; month <= 12; month++) {
      for (let hour = 0; hour < 24; hour += 2) {
        const res = castFn({ name: 'costar-geom', day: 5, month, year, hour, gender: 'nam' });
        const chart = res?.chart || res?.normalizedChart;
        statesChecked++;
        const loc = new Map();
        for (const p of chart.palaces) {
          for (const s of p.stars) loc.set(s.starId, p.branchId);
        }
        const kv0 = loc.get('thien_khoi');
        const kv1 = loc.get('thien_viet');
        if (kv0 && kv1) {
          obs.khoiVietDeltas.add((kv1 - kv0 + 12) % 12);
          if (kv0 === kv1) obs.khoiVietCohosts.add(kv0);
        }
        if (loc.get('ta_phu') === loc.get('huu_bat')) obs.taHuuCohosts.add(loc.get('ta_phu'));
        if (loc.get('van_xuong') === loc.get('van_khuc')) obs.xuongKhucCohosts.add(loc.get('van_xuong'));
        if (loc.get('dia_khong') === loc.get('dia_kiep')) obs.khongKiepCohosts.add(loc.get('dia_khong'));
      }
    }
  }

  const kvDeltas = [...obs.khoiVietDeltas].sort((a, b) => a - b);
  const taCohosts = [...obs.taHuuCohosts].sort((a, b) => a - b);
  const xkCohosts = [...obs.xuongKhucCohosts].sort((a, b) => a - b);
  const kkCohosts = [...obs.khongKiepCohosts].sort((a, b) => a - b);

  return deepFreeze({
    ok:
      obs.khoiVietCohosts.size === 0
      && JSON.stringify(kvDeltas) === JSON.stringify(khoiViet.reachableBranchDeltas)
      && JSON.stringify(taCohosts) === JSON.stringify(taHuu.reachableCohostBranches)
      && JSON.stringify(xkCohosts) === JSON.stringify(xuongKhuc.reachableCohostBranches)
      && JSON.stringify(kkCohosts) === JSON.stringify(khongKiep.reachableCohostBranches),
    statesChecked,
    khoiVietCohostCount: obs.khoiVietCohosts.size,
    khoiVietDeltas: kvDeltas,
    taHuuCohosts: taCohosts,
    xuongKhucCohosts: xkCohosts,
    khongKiepCohosts: kkCohosts,
  });
}
