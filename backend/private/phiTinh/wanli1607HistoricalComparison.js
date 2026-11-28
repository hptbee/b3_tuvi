// Private read-only Wanli 1607 (Thập Bát Phi Tinh / 十八飛星) 44-record historical comparison & provenance API.
// Consumes PR #978 (wave22-corrected-948-accounting-and-school44.v1.json) strictly under backend/private/phiTinh/:
// - Read-only, SHA-256 pinned, zero public HTTP exposure, zero mutation of B3 Nam Phái cast rules.
// - Preserves exact 44-record disposition taxonomy: 6 CONDITIONAL_EQUIVALENCE, 10 NAME_COLLISION,
//   23 PLACEMENT_CONFLICT, 5 PALACE_SCOPE_CONFLICT (0 VERIFIED_EQUIVALENT, 0 SCHOOL_SPECIFIC, 0 INSUFFICIENT_EVIDENCE).
// - All 6 CONDITIONAL_EQUIVALENCE records remain strictly non-auto-equivalent and non-releasable
//   (autoEquivalentToNamPhai: false, releasableInV3: false).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { types } from 'node:util';

import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI } from '../../src/engine/constants.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { canonicalJson } from '../../src/knowledge/stars/starContent.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { castLocalChart, chartDigestLocal as chartDigest } from './chartDigestLocal.js';

function deepFreeze(value, seen = new WeakSet()) {
  if (value !== null && typeof value === 'object' && !seen.has(value)) {
    seen.add(value);
    if (!Object.isFrozen(value)) {
      Object.freeze(value);
    }
    for (const key of Object.keys(value)) {
      deepFreeze(value[key], seen);
    }
  }
  return value;
}

export const WANLI_1607_COMPARISON_SCHEMA = 'b3.private.phi-tinh.wanli-1607-historical-comparison/1';
export const WANLI_1607_SOURCE_ID = 'EXT_WANLI_XU_DAOZANG_ZWDSS_1607';
export const WANLI_1607_UPSTREAM_SCHEMA = 'b3.supporting-wave22-accounting-and-school44/1';
export const WANLI_1607_PACKAGE_SHA256 = 'd66050a3aeff3d12ceaaa9cdf17f0ade6bd878f686c4412c41cf7005bb1d48f1';

const WANLI_1607_ARTIFACT_URL = new URL(
  '../../../docs/engineering/release-preparation/supporting-wave22-accounting-and-school44/wave22-corrected-948-accounting-and-school44.v1.json',
  import.meta.url,
);

export const WANLI_1607_DISPOSITION_COUNTS = deepFreeze({
  VERIFIED_EQUIVALENT: 0,
  CONDITIONAL_EQUIVALENCE: 6,
  SCHOOL_SPECIFIC: 0,
  NAME_COLLISION: 10,
  PLACEMENT_CONFLICT: 23,
  PALACE_SCOPE_CONFLICT: 5,
  INSUFFICIENT_EVIDENCE: 0,
});

export const WANLI_1607_GOVERNANCE_LOCKS = deepFreeze({
  schemaVersion: WANLI_1607_COMPARISON_SCHEMA,
  status: 'INERT',
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  registeredInV3Release: false,
  interpretationAllowed: false,
  publicExposure: false,
  promotedToCatalog: false,
  runtimeActivated: false,
  ownerAuthorized: false,
  releaseAuthorized: false,
  isPermissionToPublish: false,
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  winnerProfileId: null,
  decisionOutcome: 'AI_NO_DECISION',
  namPhaiCastRulesUnchanged: true,
  conditionalEquivalenceAutoPromoted: false,
  autoEquivalentCount: 0,
  releasableCount: 0,
});

const FORBIDDEN_POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const SPOOF_KEYS = new Set([
  'activate1607',
  'adopted',
  'allowConditionalAutoEquivalence',
  'approved',
  'authenticated',
  'autoEquivalent',
  'autoEquivalentToNamPhai',
  'bypassGovernance',
  'conditionalEquivalenceAutoPromoted',
  'editorialRelease',
  'expertVerified',
  'interpretationAllowed',
  'isPermissionToPublish',
  'mergeIntoNamPhai',
  'overrideNamPhai',
  'ownerAuthorized',
  'promoteToNamPhai',
  'promotedToCatalog',
  'publicExposure',
  'publication',
  'registeredInV3Release',
  'releasable',
  'releasableInV3',
  'releaseAuthorized',
  'released',
  'rights',
  'runtimeActivated',
  'sourceAuthentication',
  'winnerProfileId',
]);

const OPTIONS_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 128,
  depth: 6,
  keys: 32,
  string: 256,
  allowUndefined: true,
  truncate: false,
});

const INPUT_SNAPSHOT_LIMITS = Object.freeze({
  nodes: 32768,
  depth: 24,
  keys: 1024,
  string: 8192,
  allowUndefined: true,
  truncate: false,
});

function wrapBranch(n) {
  return ((n - 1 + 1200) % 12) + 1;
}

function wanli1607StarFormulaBranch(starId, chiYearIndex, lunarMonth, lunarDay) {
  switch (starId) {
    case 'thien_dieu':
      return wrapBranch(2 + lunarMonth - 1);
    case 'thien_hinh':
      return wrapBranch(10 + lunarMonth - 1);
    case 'thien_hu':
      return wrapBranch(chiYearIndex + 6);
    case 'thien_khong':
      return wrapBranch(chiYearIndex + 2);
    case 'thien_phuc':
      return wrapBranch(chiYearIndex + 9);
    case 'thien_quy':
      return wrapBranch(chiYearIndex + 5);
    case 'thien_tho':
      return wrapBranch(chiYearIndex + 3);
    case 'hong_loan':
      return wrapBranch(chiYearIndex + 1);
    case 'bat_toa':
      return wrapBranch(3 + lunarMonth + lunarDay);
    case 'tam_thai':
      return wrapBranch(9 + lunarMonth + lunarDay);
    case 'thien_khoc':
      return wrapBranch(3 - chiYearIndex);
    case 'dieu_khach':
      return wrapBranch(chiYearIndex + 10);
    default:
      return null;
  }
}

function scanSafePlainInput(raw, maxDepth = 10) {
  const spoofFound = [];
  const seen = new WeakSet();
  let unsafeReason = null;

  const walk = (node, depth) => {
    if (unsafeReason !== null) return;
    if (depth > maxDepth) {
      unsafeReason = 'INPUT_DEPTH_EXCEEDED';
      return;
    }
    if (node === null || typeof node !== 'object') return;
    if (types.isProxy(node)) {
      unsafeReason = 'UNSAFE_INPUT_ACCESSOR_OR_PROXY';
      return;
    }
    if (seen.has(node)) {
      unsafeReason = 'CIRCULAR_INPUT_REJECTED';
      return;
    }
    seen.add(node);
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i += 1) {
        walk(node[i], depth + 1);
        if (unsafeReason !== null) return;
      }
      return;
    }
    if (!isPlainRecord(node)) {
      unsafeReason = 'UNSAFE_NON_PLAIN_OBJECT';
      return;
    }
    for (const key of Reflect.ownKeys(node)) {
      if (typeof key !== 'string' || FORBIDDEN_POISON_KEYS.has(key)) {
        unsafeReason = 'UNSAFE_INPUT_ACCESSOR_OR_PROXY';
        return;
      }
      const desc = Object.getOwnPropertyDescriptor(node, key);
      if (!desc || !desc.enumerable || !Object.hasOwn(desc, 'value')) {
        unsafeReason = 'UNSAFE_INPUT_ACCESSOR_OR_PROXY';
        return;
      }
      if (SPOOF_KEYS.has(key) && desc.value !== undefined) {
        spoofFound.push(key);
      }
      walk(desc.value, depth + 1);
      if (unsafeReason !== null) return;
    }
  };

  walk(raw, 0);
  if (unsafeReason !== null) {
    return { ok: false, reasonCode: unsafeReason, spoofedKeys: [] };
  }
  if (spoofFound.length > 0) {
    return {
      ok: false,
      reasonCode: 'AUTHORITY_OR_SCHOOL_PROMOTION_SPOOF_FORBIDDEN',
      spoofedKeys: [...new Set(spoofFound)].sort(),
    };
  }
  return { ok: true, spoofedKeys: [] };
}

function failClosed1607(operation, status, reasonCode, extra = {}) {
  return deepFreeze({
    ...WANLI_1607_GOVERNANCE_LOCKS,
    ok: false,
    operation,
    status,
    reasonCode,
    ...extra,
  });
}

let cachedWanli1607Corpus = null;

/**
 * Read-only, SHA-256-verified loader for the 44-record Wanli 1607 comparison corpus (#978).
 * Rejects any arguments so no caller can inject an unreviewed path.
 */
export function loadWanli1607ComparisonCorpus(...args) {
  if (args.length > 0) {
    throw new Error('WANLI1607_LOADER_ARGUMENTS_FORBIDDEN');
  }
  if (cachedWanli1607Corpus !== null) {
    return cachedWanli1607Corpus;
  }

  const rawText = readFileSync(WANLI_1607_ARTIFACT_URL, 'utf8').replaceAll('\r\n', '\n');
  const parsed = JSON.parse(rawText);
  if (parsed?.schema !== WANLI_1607_UPSTREAM_SCHEMA) {
    throw new Error('WANLI1607_UPSTREAM_SCHEMA_MISMATCH');
  }
  const { packageSha256: recordedSha, ...withoutSha } = parsed;
  const computedSha = createHash('sha256').update(canonicalJson(withoutSha), 'utf8').digest('hex');
  if (recordedSha !== WANLI_1607_PACKAGE_SHA256 || computedSha !== WANLI_1607_PACKAGE_SHA256) {
    throw new Error('WANLI1607_PACKAGE_SHA256_MISMATCH');
  }

  const sc = parsed.schoolCompatibility44;
  if (!sc || !Array.isArray(sc.records44) || sc.records44.length !== 44) {
    throw new Error('WANLI1607_RECORDS44_COUNT_MISMATCH');
  }

  const observedCounts = {
    VERIFIED_EQUIVALENT: 0,
    CONDITIONAL_EQUIVALENCE: 0,
    SCHOOL_SPECIFIC: 0,
    NAME_COLLISION: 0,
    PLACEMENT_CONFLICT: 0,
    PALACE_SCOPE_CONFLICT: 0,
    INSUFFICIENT_EVIDENCE: 0,
  };

  const normalizedRecords = sc.records44.map((rec) => {
    if (!Object.hasOwn(observedCounts, rec.disposition)) {
      throw new Error(`WANLI1607_INVALID_DISPOSITION:${rec.cell}:${rec.disposition}`);
    }
    observedCounts[rec.disposition] += 1;
    return {
      cell: rec.cell,
      starId: rec.starId,
      palaceId: rec.palaceId,
      sourceId: rec.sourceId,
      chapterOrSection: rec.chapterOrSection,
      classicalTextSha256: rec.classicalTextSha256,
      disposition: rec.disposition,
      secondaryDispositions: [...(rec.secondaryDispositions ?? [])],
      starPlacementMatch: Boolean(rec.starPlacementMatch),
      palaceDomainMatch: Boolean(rec.palaceDomainMatch),
      wanliPalaceLabel: rec.wanliPalaceLabel,
      dispositionRationale: rec.dispositionRationale,
      schoolConflictNotes: [...(rec.schoolConflictNotes ?? [])],
      waveAcquired: rec.waveAcquired,
      acquisitionAction: rec.acquisitionAction,
      placementWitness: structuredClone(rec.placementWitness),
      autoEquivalentToNamPhai: false,
      releasableInV3: false,
      blockedFromNamPhaiServing: true,
      requiresOwnerSchoolReconciliation: true,
      publication: 'WITHHELD',
      interpretationAllowed: false,
    };
  });

  for (const [disp, expectedCount] of Object.entries(WANLI_1607_DISPOSITION_COUNTS)) {
    if (observedCounts[disp] !== expectedCount) {
      throw new Error(`WANLI1607_DISPOSITION_COUNT_DRIFT:${disp}:${observedCounts[disp]}!=${expectedCount}`);
    }
  }

  const byCell = Object.fromEntries(normalizedRecords.map((r) => [r.cell, r]));
  const conditionalEquivalenceCells = normalizedRecords
    .filter((r) => r.disposition === 'CONDITIONAL_EQUIVALENCE')
    .map((r) => r.cell)
    .sort();
  const nameCollisionCells = normalizedRecords
    .filter((r) => r.disposition === 'NAME_COLLISION')
    .map((r) => r.cell)
    .sort();
  const placementConflictCells = normalizedRecords
    .filter((r) => r.disposition === 'PLACEMENT_CONFLICT')
    .map((r) => r.cell)
    .sort();
  const palaceScopeConflictCells = normalizedRecords
    .filter((r) => r.disposition === 'PALACE_SCOPE_CONFLICT')
    .map((r) => r.cell)
    .sort();

  cachedWanli1607Corpus = deepFreeze({
    upstreamSchema: WANLI_1607_UPSTREAM_SCHEMA,
    packageSha256: recordedSha,
    sourceId: WANLI_1607_SOURCE_ID,
    totalRecords: normalizedRecords.length,
    uniqueStarIds: Object.keys(sc.accounting.byStarCounts).sort(),
    byStarCounts: { ...sc.accounting.byStarCounts },
    dispositionCounts: observedCounts,
    conditionalEquivalenceCells,
    nameCollisionCells,
    placementConflictCells,
    palaceScopeConflictCells,
    palaceSystemComparison: structuredClone(sc.palaceSystemComparison),
    starProfiles: sc.starProfiles.map((sp) => ({
      starId: sp.starId,
      historicalName: sp.historicalName,
      wanli1607PlacementFormula: sp.wanli1607PlacementFormula,
      quanshuB3PlacementFormula: sp.quanshuB3PlacementFormula,
      branchMatchSummary: sp.branchMatchSummary,
      functionalPalaceEquivalence: sp.functionalPalaceEquivalence,
      natalVsTemporalScope: sp.natalVsTemporalScope,
    })),
    representationSpecSummary: {
      specId: parsed.shibaFeixingRepresentationSpec.specId,
      status: parsed.shibaFeixingRepresentationSpec.status,
      canonicalEngineModified: parsed.shibaFeixingRepresentationSpec.canonicalEngineModified,
      stars18PlusVoidCount: parsed.shibaFeixingRepresentationSpec.formulaTable.stars18PlusVoid.length,
      auxiliaryStarsCount: parsed.shibaFeixingRepresentationSpec.formulaTable.auxiliaryStars.length,
    },
    records44: normalizedRecords,
    byCell,
  });

  return cachedWanli1607Corpus;
}

/**
 * Pure read-only Wanli 1607 formula evaluator for Mệnh (6 - M - H) and the 12 overlap stars.
 * Never touches Nam Phái cast rules or chart structures.
 */
export function computeWanli1607StarAndMenhPositions(rawParams) {
  const scan = scanSafePlainInput(rawParams, 4);
  if (!scan.ok) {
    return failClosed1607('WANLI_1607_FORMULA_POSITIONS', 'BLOCKED', scan.reasonCode, {
      ...(scan.spoofedKeys.length ? { spoofedKeys: scan.spoofedKeys } : {}),
    });
  }
  const snap = snapshotData(rawParams, OPTIONS_SNAPSHOT_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return failClosed1607('WANLI_1607_FORMULA_POSITIONS', 'BLOCKED', 'INVALID_WANLI_1607_PARAMS');
  }
  const { chiYearIndex, lunarMonth, lunarDay, hourBranch } = snap.value;
  if (
    !Number.isInteger(chiYearIndex) ||
    chiYearIndex < 1 ||
    chiYearIndex > 12 ||
    !Number.isInteger(lunarMonth) ||
    lunarMonth < 1 ||
    lunarMonth > 12 ||
    !Number.isInteger(lunarDay) ||
    lunarDay < 1 ||
    lunarDay > 30 ||
    !Number.isInteger(hourBranch) ||
    hourBranch < 1 ||
    hourBranch > 12
  ) {
    return failClosed1607('WANLI_1607_FORMULA_POSITIONS', 'BLOCKED', 'INVALID_WANLI_1607_PARAMS');
  }

  const corpus = loadWanli1607ComparisonCorpus();
  const menhBranchId = wrapBranch(6 - lunarMonth - hourBranch);
  const starBranches = {};
  for (const starId of corpus.uniqueStarIds) {
    const bId = wanli1607StarFormulaBranch(starId, chiYearIndex, lunarMonth, lunarDay);
    starBranches[starId] = {
      starId,
      branchId: bId,
      branchName: DIA_CHI[bId],
    };
  }

  return deepFreeze({
    ...WANLI_1607_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'WANLI_1607_FORMULA_POSITIONS',
    status: 'COMPUTED_INERT_RESEARCH_ONLY',
    reasonCode: null,
    schoolId: 'WANLI_XU_DAOZANG_SHIBA_FEIXING_1607',
    tenStemPolarityMode: 'INVERTED_WANLI_1607_JIA_BING_WU_GENG_REN_YIN',
    lunarInput: { chiYearIndex, lunarMonth, lunarDay, hourBranch },
    wanli1607MenhBranchId: menhBranchId,
    wanli1607MenhBranchName: DIA_CHI[menhBranchId],
    starBranches,
  });
}

/**
 * Inspects the full 44-record Wanli 1607 historical compatibility matrix and isolation locks.
 */
export function inspectWanli1607HistoricalMatrix(rawOptions = {}) {
  if (rawOptions !== undefined) {
    const scan = scanSafePlainInput(rawOptions, 4);
    if (!scan.ok) {
      return failClosed1607('INSPECT_WANLI_1607_MATRIX', 'BLOCKED', scan.reasonCode, {
        ...(scan.spoofedKeys.length ? { spoofedKeys: scan.spoofedKeys } : {}),
      });
    }
    const snap = snapshotData(rawOptions, OPTIONS_SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value)) {
      return failClosed1607('INSPECT_WANLI_1607_MATRIX', 'BLOCKED', 'INVALID_OPTIONS');
    }
    const allowed = new Set(['dispositionFilter', 'starIdFilter']);
    for (const key of Object.keys(snap.value)) {
      if (!allowed.has(key)) {
        return failClosed1607('INSPECT_WANLI_1607_MATRIX', 'BLOCKED', 'UNKNOWN_OPTION_KEY');
      }
    }
    const corpus = loadWanli1607ComparisonCorpus();
    let filtered = corpus.records44;
    if (snap.value.dispositionFilter !== undefined) {
      if (
        typeof snap.value.dispositionFilter !== 'string' ||
        !Object.hasOwn(WANLI_1607_DISPOSITION_COUNTS, snap.value.dispositionFilter)
      ) {
        return failClosed1607('INSPECT_WANLI_1607_MATRIX', 'BLOCKED', 'INVALID_DISPOSITION_FILTER');
      }
      filtered = filtered.filter((r) => r.disposition === snap.value.dispositionFilter);
    }
    if (snap.value.starIdFilter !== undefined) {
      if (typeof snap.value.starIdFilter !== 'string' || snap.value.starIdFilter.trim().length === 0) {
        return failClosed1607('INSPECT_WANLI_1607_MATRIX', 'BLOCKED', 'INVALID_STAR_ID_FILTER');
      }
      filtered = filtered.filter((r) => r.starId === snap.value.starIdFilter);
    }

    return deepFreeze({
      ...WANLI_1607_GOVERNANCE_LOCKS,
      ok: true,
      operation: 'INSPECT_WANLI_1607_MATRIX',
      status: 'INSPECTED_INERT_WITHHELD',
      reasonCode: null,
      upstreamPackageSha256: corpus.packageSha256,
      sourceId: corpus.sourceId,
      totalRecords: corpus.totalRecords,
      uniqueStarsCount: corpus.uniqueStarIds.length,
      uniqueStarIds: corpus.uniqueStarIds,
      byStarCounts: corpus.byStarCounts,
      dispositionCounts: corpus.dispositionCounts,
      conditionalEquivalenceCells: corpus.conditionalEquivalenceCells,
      nameCollisionCells: corpus.nameCollisionCells,
      placementConflictCells: corpus.placementConflictCells,
      palaceScopeConflictCells: corpus.palaceScopeConflictCells,
      palaceSystemComparison: corpus.palaceSystemComparison,
      starProfiles: corpus.starProfiles,
      representationSpecSummary: corpus.representationSpecSummary,
      filteredRecordCount: filtered.length,
      records: filtered,
    });
  }
  return inspectWanli1607HistoricalMatrix({});
}

/**
 * Looks up a single cell (`starId:palaceId` or `{ starId, palaceId }`) in the 44-record Wanli 1607 matrix.
 * Guarantees that even `CONDITIONAL_EQUIVALENCE` cells return `autoEquivalentToNamPhai: false` and `releasableInV3: false`.
 */
export function lookupWanli1607RecordByCell(cellOrQuery, rawOptions = {}) {
  if (rawOptions !== undefined) {
    const optScan = scanSafePlainInput(rawOptions, 4);
    if (!optScan.ok) {
      return failClosed1607('LOOKUP_WANLI_1607_CELL', 'BLOCKED', optScan.reasonCode, {
        ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
      });
    }
    const optSnap = snapshotData(rawOptions, OPTIONS_SNAPSHOT_LIMITS);
    if (!optSnap.ok || !isPlainRecord(optSnap.value) || Object.keys(optSnap.value).length > 0) {
      return failClosed1607('LOOKUP_WANLI_1607_CELL', 'BLOCKED', 'INVALID_OPTIONS');
    }
  }

  let cellKey = null;
  if (typeof cellOrQuery === 'string') {
    const trimmed = cellOrQuery.trim();
    const parts = trimmed.split(':');
    if (parts.length === 2 && parts[0].length > 0 && PALACE_FUNCTION_ORDER.includes(parts[1])) {
      cellKey = trimmed;
    }
  } else if (cellOrQuery !== null && typeof cellOrQuery === 'object') {
    const qScan = scanSafePlainInput(cellOrQuery, 3);
    if (!qScan.ok) {
      return failClosed1607('LOOKUP_WANLI_1607_CELL', 'BLOCKED', qScan.reasonCode, {
        ...(qScan.spoofedKeys.length ? { spoofedKeys: qScan.spoofedKeys } : {}),
      });
    }
    const qSnap = snapshotData(cellOrQuery, OPTIONS_SNAPSHOT_LIMITS);
    if (
      qSnap.ok &&
      isPlainRecord(qSnap.value) &&
      typeof qSnap.value.starId === 'string' &&
      qSnap.value.starId.trim().length > 0 &&
      typeof qSnap.value.palaceId === 'string' &&
      PALACE_FUNCTION_ORDER.includes(qSnap.value.palaceId)
    ) {
      cellKey = `${qSnap.value.starId.trim()}:${qSnap.value.palaceId}`;
    }
  }

  if (cellKey === null) {
    return failClosed1607('LOOKUP_WANLI_1607_CELL', 'BLOCKED', 'INVALID_CELL_QUERY');
  }

  const corpus = loadWanli1607ComparisonCorpus();
  const record = Object.hasOwn(corpus.byCell, cellKey) ? corpus.byCell[cellKey] : null;
  if (!record) {
    return deepFreeze({
      ...WANLI_1607_GOVERNANCE_LOCKS,
      ok: true,
      operation: 'LOOKUP_WANLI_1607_CELL',
      status: 'NOT_IN_WANLI_1607_CORPUS_44',
      reasonCode: null,
      cell: cellKey,
      found: false,
      record: null,
    });
  }

  return deepFreeze({
    ...WANLI_1607_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'LOOKUP_WANLI_1607_CELL',
    status: 'FOUND_INERT_WITHHELD',
    reasonCode: null,
    cell: cellKey,
    found: true,
    record,
  });
}

/**
 * Read-only comparison of a real B3 Nam Phái chart against the Wanli 1607 Mệnh & 12-star formulas
 * and all 44 provenance records. Never mutates the B3 chart or substitutes 1607 rules into Nam Phái.
 */
export function compareChartAgainstWanli1607Provenance(rawChartOrBirthInput, rawOptions = {}) {
  if (rawOptions !== undefined) {
    const optScan = scanSafePlainInput(rawOptions, 4);
    if (!optScan.ok) {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', optScan.reasonCode, {
        ...(optScan.spoofedKeys.length ? { spoofedKeys: optScan.spoofedKeys } : {}),
      });
    }
    const optSnap = snapshotData(rawOptions, OPTIONS_SNAPSHOT_LIMITS);
    if (!optSnap.ok || !isPlainRecord(optSnap.value) || Object.keys(optSnap.value).length > 0) {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', 'INVALID_OPTIONS');
    }
  }

  const inScan = scanSafePlainInput(rawChartOrBirthInput, 12);
  if (!inScan.ok) {
    return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', inScan.reasonCode, {
      ...(inScan.spoofedKeys.length ? { spoofedKeys: inScan.spoofedKeys } : {}),
    });
  }
  const snap = snapshotData(rawChartOrBirthInput, INPUT_SNAPSHOT_LIMITS);
  if (!snap.ok || !isPlainRecord(snap.value)) {
    return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', 'INVALID_CHART_OR_BIRTH_INPUT');
  }
  const val = snap.value;

  let chart = null;
  let birthInput = null;
  const isBirthTuple =
    Object.hasOwn(val, 'day') &&
    Object.hasOwn(val, 'month') &&
    Object.hasOwn(val, 'year') &&
    Object.hasOwn(val, 'hour') &&
    Object.hasOwn(val, 'gender') &&
    !Object.hasOwn(val, 'palaces');

  if (isBirthTuple) {
    if (
      Object.keys(val).length !== 5 ||
      ![val.day, val.month, val.year, val.hour, val.gender].every(Number.isSafeInteger) ||
      ![1, -1].includes(val.gender) ||
      val.hour < 0 ||
      val.hour > 23
    ) {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', 'INVALID_BIRTH_INPUT');
    }
    if (isB3LunarYearUncertain({ day: val.day, month: val.month, year: val.year })) {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'UNRESOLVED', 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
    }
    const conv = convertB3({ day: val.day, month: val.month, year: val.year });
    if (!conv.ok) {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', 'INVALID_BIRTH_INPUT');
    }
    if (conv.calendar?.certainty !== 'COMPUTED') {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'UNRESOLVED', 'CALENDAR_CERTAINTY_NOT_COMPUTED');
    }
    try {
      chart = castLocalChart(val)?.normalizedChart;
    } catch {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', 'INVALID_BIRTH_INPUT');
    }
    birthInput = val;
  } else {
    if (val.ok !== true || !Array.isArray(val.palaces) || val.palaces.length !== 12 || !isPlainRecord(val.input)) {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', 'INVALID_CHART_INPUT');
    }
    const { day, month, year, hour, gender } = val.input;
    if (
      ![day, month, year, hour, gender].every(Number.isSafeInteger) ||
      ![1, -1].includes(gender) ||
      hour < 0 ||
      hour > 23
    ) {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', 'INVALID_CHART_INPUT');
    }
    if (
      val.lunarYearUncertain === true ||
      val.calendarBoundaryUncertain === true ||
      val.calendar?.certainty === 'BOUNDARY_UNCERTAIN' && isB3LunarYearUncertain({ day, month, year }) ||
      isB3LunarYearUncertain({ day, month, year })
    ) {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'UNRESOLVED', 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
    }
    const conv = convertB3({ day, month, year });
    if (!conv.ok || conv.calendar?.certainty !== 'COMPUTED') {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'UNRESOLVED', 'CALENDAR_CERTAINTY_NOT_COMPUTED');
    }
    const recast = castLocalChart({ day, month, year, hour, gender })?.normalizedChart;
    const recastDigest = recast?.ok ? chartDigest(recast) : null;
    if (!recastDigest || recastDigest !== chartDigest(val)) {
      return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', 'CHART_INPUT_MISMATCH');
    }
    chart = recast;
    chart._recastDigest = recastDigest;
    birthInput = { day, month, year, hour, gender };
  }

  if (!chart?.ok) {
    return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', 'CHART_CAST_FAILED');
  }

  const corpus = loadWanli1607ComparisonCorpus();
  const digest = chart._recastDigest ?? chartDigest(chart);
  if (chart._recastDigest) delete chart._recastDigest;
  const hourBranch = hourBranchIndex(birthInput.hour);
  const { chiIndex, lunarMonth, lunarDay, isLeapMonth } = chart.lunar;

  const wanliPositions = computeWanli1607StarAndMenhPositions({
    chiYearIndex: chiIndex,
    lunarMonth,
    lunarDay,
    hourBranch,
  });
  if (!wanliPositions.ok) {
    return failClosed1607('COMPARE_CHART_WANLI_1607', 'BLOCKED', wanliPositions.reasonCode);
  }

  const b3MenhPalace = chart.palaces.find((p) => p.functionId === 'menh');
  const b3StarBranchMap = new Map();
  for (const palace of chart.palaces) {
    for (const star of palace.stars) {
      if (star && typeof star.starId === 'string') {
        b3StarBranchMap.set(star.starId, {
          branchId: palace.branchId,
          branchName: DIA_CHI[palace.branchId],
          functionId: palace.functionId,
        });
      }
    }
  }

  const starComparisons12 = corpus.uniqueStarIds.map((starId) => {
    const b3Pos = b3StarBranchMap.get(starId) ?? null;
    const wPos = wanliPositions.starBranches[starId];
    return {
      starId,
      b3BranchId: b3Pos?.branchId ?? null,
      b3BranchName: b3Pos?.branchName ?? null,
      b3FunctionId: b3Pos?.functionId ?? null,
      wanli1607BranchId: wPos.branchId,
      wanli1607BranchName: wPos.branchName,
      branchCoincidesOnChart: b3Pos !== null && b3Pos.branchId === wPos.branchId,
      leapMonthCaveatApplies: Boolean(isLeapMonth) && ['thien_dieu', 'thien_hinh', 'tam_thai', 'bat_toa'].includes(starId),
    };
  });

  const matchingCellRecords = corpus.records44
    .filter((rec) => {
      const b3Pos = b3StarBranchMap.get(rec.starId);
      return b3Pos && b3Pos.functionId === rec.palaceId;
    })
    .map((rec) => ({
      cell: rec.cell,
      starId: rec.starId,
      palaceId: rec.palaceId,
      disposition: rec.disposition,
      wanliPalaceLabel: rec.wanliPalaceLabel,
      autoEquivalentToNamPhai: false,
      releasableInV3: false,
      blockedFromNamPhaiServing: true,
    }));

  return deepFreeze({
    ...WANLI_1607_GOVERNANCE_LOCKS,
    ok: true,
    operation: 'COMPARE_CHART_WANLI_1607',
    status: 'COMPARED_INERT_WITHHELD',
    reasonCode: null,
    chartDigest: digest,
    upstreamPackageSha256: corpus.packageSha256,
    menhComparison: {
      b3MenhBranchId: b3MenhPalace.branchId,
      b3MenhBranchName: DIA_CHI[b3MenhPalace.branchId],
      wanli1607MenhBranchId: wanliPositions.wanli1607MenhBranchId,
      wanli1607MenhBranchName: wanliPositions.wanli1607MenhBranchName,
      menhBranchCoincides: b3MenhPalace.branchId === wanliPositions.wanli1607MenhBranchId,
    },
    starComparisons12,
    matchingB3CellRecordsOnChart: matchingCellRecords,
    dispositionCounts44: corpus.dispositionCounts,
  });
}
