// Phase 13A Canonical, Non-Gamed Per-Palace & Chart-Level Meaningful Coverage Classifier.
// Pure, read-only evaluation classifier strictly over the 12 canonical function palaces
// (`PALACE_FUNCTION_ORDER`, NEVER 13; `Thân` reported separately via `thanHostPalace`,
// `governsIsNeverOccupies: true`).
//
// Anti-gaming invariants:
//   - TIER_1_EXPLICIT_SUBSTANTIVE requires >= 1 strictly clean (`availability === 'released'
//     && undetermined === false`) item from `major_explicit` (TIER_1A), `supporting_explicit`
//     (TIER_1B), or `formation_peer` (TIER_1C).
//   - Strictly EXCLUDES all `derived_rule` (both Major `MDC-LEVELC-MAJOR/1` and Supporting
//     `LEVEL_C`) and `derived_fallback` (`MDC-LEVELC/2`) from Tier 1 and Tier 2!
//   - `Thân` is an overlay on one of the 12 canonical function palaces and NEVER counts as a
//     13th palace in any histogram or covered-palace bucket.
import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';

export const PHASE13_MEANINGFUL_COVERAGE_SCHEMA = 'b3.phase13-meaningful-coverage/1';
export const CANONICAL_FUNCTION_PALACES = PALACE_FUNCTION_ORDER;
export const PALACE_INDEX_MAP = Object.freeze(
  Object.fromEntries(PALACE_FUNCTION_ORDER.map((id, idx) => [id, idx]))
);
export const PRIORITY_4_PALACES = Object.freeze(['menh', 'tai_bach', 'quan_loc', 'phu_the']);
export const MAJOR_STAR_ORDER = Object.freeze([
  'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
  'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'
]);
export const MAJOR_STAR_SET = Object.freeze(new Set(MAJOR_STAR_ORDER));

export const PALACE_TIERS = Object.freeze({
  TIER_1_EXPLICIT_SUBSTANTIVE: 'TIER_1_EXPLICIT_SUBSTANTIVE',
  TIER_2_PEER_TAINTED_EXPLICIT: 'TIER_2_PEER_TAINTED_EXPLICIT',
  TIER_3_DERIVED_ONLY: 'TIER_3_DERIVED_ONLY',
  TIER_4_UNCOVERED_GAP: 'TIER_4_UNCOVERED_GAP'
});

export const TIER_1_SUBTIERS = Object.freeze({
  TIER_1A: 'TIER_1A',
  TIER_1B: 'TIER_1B',
  TIER_1C: 'TIER_1C'
});

export const COVERED_PALACE_BUCKETS = Object.freeze(['0', '1-3', '4-6', '7-9', '10-11', '12']);
export const DEPTH_ITEM_BUCKETS = Object.freeze(['0', '1-2', '3-5', '6-9', '10-14', '15+']);
export const UNIT_FREQUENCY_BUCKETS = Object.freeze(['1-9', '10-99', '100-999', '1000-4999', '5000+']);

function pct(num, den) {
  return den ? Number(((num / den) * 100).toFixed(2)) : 0;
}

export function bucketForPalaceCount(count) {
  if (!Number.isInteger(count) || count < 0 || count > 12) {
    throw new RangeError(`Palace count must be an integer in 0..12 (got ${String(count)})`);
  }
  if (count === 0) return '0';
  if (count <= 3) return '1-3';
  if (count <= 6) return '4-6';
  if (count <= 9) return '7-9';
  if (count <= 11) return '10-11';
  return '12';
}

export function bucketForDepthItemCount(count) {
  if (count <= 0) return '0';
  if (count <= 2) return '1-2';
  if (count <= 5) return '3-5';
  if (count <= 9) return '6-9';
  if (count <= 14) return '10-14';
  return '15+';
}

export function bucketForUnitFrequency(count) {
  if (count <= 9) return '1-9';
  if (count <= 99) return '10-99';
  if (count <= 999) return '100-999';
  if (count <= 4999) return '1000-4999';
  return '5000+';
}

/**
 * Classifies one released interpretation item into its exact non-gamed regime bucket.
 * Strictly separates `major_explicit`, `supporting_explicit`, and `formation_peer` from
 * `major_derived` (`MDC-LEVELC-MAJOR/1`), `supporting_derived` (`LEVEL_C`), and
 * `supporting_derived_fallback` (`MDC-LEVELC/2`).
 */
export function classifyInterpretationRegime(item, starId, starCategory = null) {
  const regime = item?.regime ?? 'explicit_rule';
  if (regime === 'formation_peer') return 'formation_peer';
  const isMajor = starCategory !== null ? starCategory === 'chinh_tinh' : MAJOR_STAR_SET.has(starId);
  if (regime === 'derived_rule') {
    return isMajor ? 'major_derived' : 'supporting_derived';
  }
  if (regime === 'derived_fallback') {
    return isMajor ? 'major_derived' : 'supporting_derived_fallback';
  }
  if (regime === 'explicit_rule') {
    return isMajor ? 'major_explicit' : 'supporting_explicit';
  }
  // Fail closed: unknown regime never counts as Tier 1 explicit substantive.
  return 'unknown_regime';
}

/**
 * Pure per-palace meaningful coverage classifier.
 * Accepts an array of selection evaluation records for ONE canonical function palace:
 *   { starId, starCategory?, availability, undetermined, interpretations: [...] }
 */
export function classifyPalaceMeaningfulCoverage(selectionRecords = []) {
  let cleanMajorExplicit = 0;
  let cleanSupportingExplicit = 0;
  let cleanFormationPeer = 0;
  let cleanMajorDerived = 0;
  let cleanSupportingDerived = 0;
  let cleanSupportingDerivedFallback = 0;

  let taintedMajorExplicit = 0;
  let taintedSupportingExplicit = 0;
  let taintedFormationPeer = 0;
  let taintedMajorDerived = 0;
  let taintedSupportingDerived = 0;
  let taintedSupportingDerivedFallback = 0;

  let notEvaluableSelections = 0;
  let noApplicableSelections = 0;
  let errorSelections = 0;

  for (const rec of selectionRecords) {
    if (!rec || typeof rec !== 'object') {
      errorSelections += 1;
      continue;
    }
    const avail = rec.availability;
    if (avail === 'not_evaluable') {
      notEvaluableSelections += 1;
      continue;
    }
    if (avail === 'no_applicable' || avail === 'none_released') {
      noApplicableSelections += 1;
      continue;
    }
    if (avail !== 'released') {
      errorSelections += 1;
      continue;
    }

    const items = Array.isArray(rec.interpretations) ? rec.interpretations : [];
    if (items.length === 0) {
      errorSelections += 1;
      continue;
    }
    const isClean = rec.undetermined === false;
    const starId = rec.starId ?? rec.selection?.starId ?? '';
    const starCategory = rec.starCategory ?? null;

    for (const item of items) {
      const cls = classifyInterpretationRegime(item, starId, starCategory);
      if (isClean) {
        if (cls === 'major_explicit') cleanMajorExplicit += 1;
        else if (cls === 'supporting_explicit') cleanSupportingExplicit += 1;
        else if (cls === 'formation_peer') cleanFormationPeer += 1;
        else if (cls === 'major_derived') cleanMajorDerived += 1;
        else if (cls === 'supporting_derived') cleanSupportingDerived += 1;
        else if (cls === 'supporting_derived_fallback') cleanSupportingDerivedFallback += 1;
      } else {
        if (cls === 'major_explicit') taintedMajorExplicit += 1;
        else if (cls === 'supporting_explicit') taintedSupportingExplicit += 1;
        else if (cls === 'formation_peer') taintedFormationPeer += 1;
        else if (cls === 'major_derived') taintedMajorDerived += 1;
        else if (cls === 'supporting_derived') taintedSupportingDerived += 1;
        else if (cls === 'supporting_derived_fallback') taintedSupportingDerivedFallback += 1;
      }
    }
  }

  const hasTier1A = cleanMajorExplicit > 0;
  const hasTier1B = cleanSupportingExplicit > 0;
  const hasTier1C = cleanFormationPeer > 0;
  const isTier1 = hasTier1A || hasTier1B || hasTier1C;

  const taintedSubstantiveTotal = taintedMajorExplicit + taintedSupportingExplicit + taintedFormationPeer;
  const derivedTotal =
    cleanMajorDerived + cleanSupportingDerived + cleanSupportingDerivedFallback
    + taintedMajorDerived + taintedSupportingDerived + taintedSupportingDerivedFallback;

  let tier;
  if (isTier1) {
    tier = PALACE_TIERS.TIER_1_EXPLICIT_SUBSTANTIVE;
  } else if (taintedSubstantiveTotal > 0) {
    tier = PALACE_TIERS.TIER_2_PEER_TAINTED_EXPLICIT;
  } else if (derivedTotal > 0) {
    tier = PALACE_TIERS.TIER_3_DERIVED_ONLY;
  } else {
    tier = PALACE_TIERS.TIER_4_UNCOVERED_GAP;
  }

  const tier1Subtiers = [];
  if (hasTier1A) tier1Subtiers.push(TIER_1_SUBTIERS.TIER_1A);
  if (hasTier1B) tier1Subtiers.push(TIER_1_SUBTIERS.TIER_1B);
  if (hasTier1C) tier1Subtiers.push(TIER_1_SUBTIERS.TIER_1C);

  return {
    tier,
    hasTier1: isTier1,
    hasTier1A,
    hasTier1B,
    hasTier1C,
    tier1Subtiers,
    primaryTier1Subtier: tier1Subtiers[0] ?? null,
    counts: {
      cleanMajorExplicit,
      cleanSupportingExplicit,
      cleanFormationPeer,
      cleanSubstantiveTotal: cleanMajorExplicit + cleanSupportingExplicit + cleanFormationPeer,
      cleanMajorDerived,
      cleanSupportingDerived,
      cleanSupportingDerivedFallback,
      taintedMajorExplicit,
      taintedSupportingExplicit,
      taintedFormationPeer,
      taintedSubstantiveTotal,
      taintedDerivedTotal: taintedMajorDerived + taintedSupportingDerived + taintedSupportingDerivedFallback,
      derivedTotal,
      notEvaluableSelections,
      noApplicableSelections,
      errorSelections
    }
  };
}

/**
 * Pure chart-level meaningful coverage classifier strictly over the 12 canonical function palaces.
 * Rejects any attempt to count `Thân` as a 13th palace; instead reports `Thân` separately on
 * `thanHostPalace` with `governsIsNeverOccupies: true`.
 */
export function classifyChartMeaningfulCoverage(palaceSelectionsByFunctionId, { thanCuFunctionId = null } = {}) {
  const byPalace = Object.create(null);
  let tier1PalaceCount = 0;
  let tier1APalaceCount = 0;
  let tier1BPalaceCount = 0;
  let tier1CPalaceCount = 0;
  let tier2PalaceCount = 0;
  let tier3PalaceCount = 0;
  let tier4PalaceCount = 0;

  let tier1Bitmask = 0;
  let tier1ABitmask = 0;
  let tier1BBitmask = 0;
  let tier1CBitmask = 0;
  let tier2Bitmask = 0;
  let tier3Bitmask = 0;

  let cleanSubstantiveItemCount = 0;
  let cleanMajorExplicitItemCount = 0;
  let cleanSupportingExplicitItemCount = 0;
  let cleanFormationPeerItemCount = 0;
  let derivedItemCount = 0;

  for (let idx = 0; idx < PALACE_FUNCTION_ORDER.length; idx += 1) {
    const palaceId = PALACE_FUNCTION_ORDER[idx];
    const bit = 1 << idx;
    const rawList = palaceSelectionsByFunctionId instanceof Map
      ? (palaceSelectionsByFunctionId.get(palaceId) ?? [])
      : (palaceSelectionsByFunctionId?.[palaceId] ?? []);
    const res = classifyPalaceMeaningfulCoverage(rawList);
    byPalace[palaceId] = res;

    if (res.tier === PALACE_TIERS.TIER_1_EXPLICIT_SUBSTANTIVE) {
      tier1PalaceCount += 1;
      tier1Bitmask |= bit;
    } else if (res.tier === PALACE_TIERS.TIER_2_PEER_TAINTED_EXPLICIT) {
      tier2PalaceCount += 1;
      tier2Bitmask |= bit;
    } else if (res.tier === PALACE_TIERS.TIER_3_DERIVED_ONLY) {
      tier3PalaceCount += 1;
      tier3Bitmask |= bit;
    } else {
      tier4PalaceCount += 1;
    }

    if (res.hasTier1A) { tier1APalaceCount += 1; tier1ABitmask |= bit; }
    if (res.hasTier1B) { tier1BPalaceCount += 1; tier1BBitmask |= bit; }
    if (res.hasTier1C) { tier1CPalaceCount += 1; tier1CBitmask |= bit; }

    cleanSubstantiveItemCount += res.counts.cleanSubstantiveTotal;
    cleanMajorExplicitItemCount += res.counts.cleanMajorExplicit;
    cleanSupportingExplicitItemCount += res.counts.cleanSupportingExplicit;
    cleanFormationPeerItemCount += res.counts.cleanFormationPeer;
    derivedItemCount += res.counts.derivedTotal;
  }

  let priority4Tier1Count = 0;
  let priority4Tier1ACount = 0;
  for (const p of PRIORITY_4_PALACES) {
    if (byPalace[p].hasTier1) priority4Tier1Count += 1;
    if (byPalace[p].hasTier1A) priority4Tier1ACount += 1;
  }

  const validThanHost = typeof thanCuFunctionId === 'string' && Object.hasOwn(PALACE_INDEX_MAP, thanCuFunctionId)
    ? thanCuFunctionId
    : null;
  const thanPalaceResult = validThanHost ? byPalace[validThanHost] : null;
  const thanHostPalace = {
    thanCuFunctionId: validThanHost,
    coLocatedWithMenh: validThanHost === 'menh',
    tier: thanPalaceResult?.tier ?? null,
    hasTier1: Boolean(thanPalaceResult?.hasTier1),
    hasTier1A: Boolean(thanPalaceResult?.hasTier1A),
    hasTier1B: Boolean(thanPalaceResult?.hasTier1B),
    hasTier1C: Boolean(thanPalaceResult?.hasTier1C),
    tier1Subtiers: thanPalaceResult?.tier1Subtiers ?? [],
    governsIsNeverOccupies: true
  };

  return {
    canonicalFunctionPalaceCount: 12,
    governsIsNeverOccupies: true,
    tier1PalaceCount,
    tier1APalaceCount,
    tier1BPalaceCount,
    tier1CPalaceCount,
    tier2PalaceCount,
    tier3PalaceCount,
    tier4PalaceCount,
    tier1Or2PalaceCount: tier1PalaceCount + tier2PalaceCount,
    anyReleasedPalaceCount: tier1PalaceCount + tier2PalaceCount + tier3PalaceCount,
    tier1Bucket: bucketForPalaceCount(tier1PalaceCount),
    tier1ABucket: bucketForPalaceCount(tier1APalaceCount),
    bitmasks: {
      tier1: tier1Bitmask,
      tier1A: tier1ABitmask,
      tier1B: tier1BBitmask,
      tier1C: tier1CBitmask,
      tier2: tier2Bitmask,
      tier3: tier3Bitmask
    },
    priority4Tier1Count,
    priority4Tier1ACount,
    allFourPriorityTier1: priority4Tier1Count === 4,
    allFourPriorityTier1A: priority4Tier1ACount === 4,
    thanHostPalace,
    itemCounts: {
      cleanSubstantiveItemCount,
      cleanMajorExplicitItemCount,
      cleanSupportingExplicitItemCount,
      cleanFormationPeerItemCount,
      derivedItemCount
    },
    byPalace
  };
}

/**
 * Classifies a public `releasedChartReadings(input)` envelope for parity auditing.
 * Note: `releasedChartReadings` exposes full `undetermined` flags on `palace.readings` (major +
 * formation_peer), while `palace.supportingSummary` aggregates supporting stars without a per-star
 * `undetermined` flag. This helper projects `palace.readings` strictly and reports supporting
 * counts separately so parity tests can cross-check both exact layers without conflating them.
 */
export function summarizeReleasedChartReadingsEnvelope(envelope, thanCuFunctionId = null) {
  const majorAndFormationByPalace = Object.create(null);
  const supportingEnvelopeByPalace = Object.create(null);

  for (const p of PALACE_FUNCTION_ORDER) {
    majorAndFormationByPalace[p] = [];
    supportingEnvelopeByPalace[p] = {
      releasedCount: 0,
      explicitCount: 0,
      derivedCount: 0,
      notEvaluableCount: 0,
      starCount: 0
    };
  }

  for (const pObj of envelope?.palaces ?? []) {
    if (!pObj || !Object.hasOwn(PALACE_INDEX_MAP, pObj.palaceId)) continue;
    for (const r of pObj.readings ?? []) {
      majorAndFormationByPalace[pObj.palaceId].push({
        starId: r.selection?.starId ?? '',
        availability: r.availability,
        undetermined: Boolean(r.undetermined),
        interpretations: r.interpretations ?? []
      });
    }
    const ss = pObj.supportingSummary ?? {};
    supportingEnvelopeByPalace[pObj.palaceId] = {
      releasedCount: ss.releasedCount ?? 0,
      explicitCount: ss.explicitCount ?? 0,
      derivedCount: ss.derivedCount ?? 0,
      notEvaluableCount: ss.notEvaluableCount ?? 0,
      starCount: Array.isArray(ss.stars) ? ss.stars.length : 0
    };
  }

  const readingsCoverage = classifyChartMeaningfulCoverage(majorAndFormationByPalace, { thanCuFunctionId });
  return {
    schema: envelope?.schema ?? null,
    availability: envelope?.availability ?? null,
    canonicalFunctionPalaceCount: Array.isArray(envelope?.palaces) ? envelope.palaces.length : 0,
    readingsCoverage,
    supportingEnvelopeByPalace
  };
}

function makeZeroHistogram12() {
  const h = {};
  for (let i = 0; i <= 12; i += 1) h[String(i)] = 0;
  return h;
}

function makeZeroHistogram4() {
  return { '0': 0, '1': 0, '2': 0, '3': 0, '4': 0 };
}

function makeZeroBuckets(keys) {
  return Object.fromEntries(keys.map((k) => [k, 0]));
}

export function createMeaningfulCoverageAggregator() {
  const byPalace = {};
  const thanByHostFunctionId = {};
  for (const p of PALACE_FUNCTION_ORDER) {
    byPalace[p] = {
      tier1: 0,
      tier1A: 0,
      tier1B: 0,
      tier1C: 0,
      tier2: 0,
      tier3: 0,
      tier4: 0
    };
    thanByHostFunctionId[p] = { charts: 0, tier1: 0, tier1A: 0, tier2: 0, tier3: 0, tier4: 0 };
  }
  return {
    chartsEvaluated: 0,
    tier1PalaceHistogram: makeZeroHistogram12(),
    tier1APalaceHistogram: makeZeroHistogram12(),
    tier1Or2PalaceHistogram: makeZeroHistogram12(),
    anyReleasedPalaceHistogram: makeZeroHistogram12(),
    coveredPalaceBuckets: makeZeroBuckets(COVERED_PALACE_BUCKETS),
    tier1ACoveredPalaceBuckets: makeZeroBuckets(COVERED_PALACE_BUCKETS),
    allFourPriorityTier1Count: 0,
    allFourPriorityTier1ACount: 0,
    priority4Tier1Histogram: makeZeroHistogram4(),
    priority4Tier1AHistogram: makeZeroHistogram4(),
    thanHost: {
      tier1: 0,
      tier1A: 0,
      tier2: 0,
      tier3: 0,
      tier4: 0,
      coLocatedWithMenh: 0,
      coLocatedWithMenhTier1: 0,
      nonCoLocated: 0,
      nonCoLocatedTier1: 0,
      byHostFunctionId: thanByHostFunctionId
    },
    byPalace,
    depth: {
      cleanSubstantiveItemsBuckets: makeZeroBuckets(DEPTH_ITEM_BUCKETS),
      exactCleanSubstantiveHistogram: Object.create(null),
      sumCleanSubstantive: 0,
      sumCleanMajorExplicit: 0,
      sumCleanSupportingExplicit: 0,
      sumCleanFormationPeer: 0,
      sumDerived: 0,
      maxCleanSubstantive: 0
    },
    servedUnits: {
      majorExplicit: Object.create(null),
      supportingExplicit: Object.create(null),
      formationPeer: Object.create(null),
      majorDerived: Object.create(null),
      supportingDerived: Object.create(null)
    }
  };
}

export function addChartToMeaningfulCoverageAggregator(agg, chartCov) {
  agg.chartsEvaluated += 1;
  agg.tier1PalaceHistogram[String(chartCov.tier1PalaceCount)] += 1;
  agg.tier1APalaceHistogram[String(chartCov.tier1APalaceCount)] += 1;
  agg.tier1Or2PalaceHistogram[String(chartCov.tier1Or2PalaceCount)] += 1;
  agg.anyReleasedPalaceHistogram[String(chartCov.anyReleasedPalaceCount)] += 1;
  agg.coveredPalaceBuckets[chartCov.tier1Bucket] += 1;
  agg.tier1ACoveredPalaceBuckets[chartCov.tier1ABucket] += 1;

  if (chartCov.allFourPriorityTier1) agg.allFourPriorityTier1Count += 1;
  if (chartCov.allFourPriorityTier1A) agg.allFourPriorityTier1ACount += 1;
  agg.priority4Tier1Histogram[String(chartCov.priority4Tier1Count)] += 1;
  agg.priority4Tier1AHistogram[String(chartCov.priority4Tier1ACount)] += 1;

  const th = chartCov.thanHostPalace;
  if (th.thanCuFunctionId) {
    const slot = agg.thanHost.byHostFunctionId[th.thanCuFunctionId];
    slot.charts += 1;
    if (th.tier === PALACE_TIERS.TIER_1_EXPLICIT_SUBSTANTIVE) { agg.thanHost.tier1 += 1; slot.tier1 += 1; }
    else if (th.tier === PALACE_TIERS.TIER_2_PEER_TAINTED_EXPLICIT) { agg.thanHost.tier2 += 1; slot.tier2 += 1; }
    else if (th.tier === PALACE_TIERS.TIER_3_DERIVED_ONLY) { agg.thanHost.tier3 += 1; slot.tier3 += 1; }
    else { agg.thanHost.tier4 += 1; slot.tier4 += 1; }
    if (th.hasTier1A) { agg.thanHost.tier1A += 1; slot.tier1A += 1; }
    if (th.coLocatedWithMenh) {
      agg.thanHost.coLocatedWithMenh += 1;
      if (th.hasTier1) agg.thanHost.coLocatedWithMenhTier1 += 1;
    } else {
      agg.thanHost.nonCoLocated += 1;
      if (th.hasTier1) agg.thanHost.nonCoLocatedTier1 += 1;
    }
  }

  for (const p of PALACE_FUNCTION_ORDER) {
    const pr = chartCov.byPalace[p];
    const bp = agg.byPalace[p];
    if (pr.tier === PALACE_TIERS.TIER_1_EXPLICIT_SUBSTANTIVE) bp.tier1 += 1;
    else if (pr.tier === PALACE_TIERS.TIER_2_PEER_TAINTED_EXPLICIT) bp.tier2 += 1;
    else if (pr.tier === PALACE_TIERS.TIER_3_DERIVED_ONLY) bp.tier3 += 1;
    else bp.tier4 += 1;
    if (pr.hasTier1A) bp.tier1A += 1;
    if (pr.hasTier1B) bp.tier1B += 1;
    if (pr.hasTier1C) bp.tier1C += 1;
  }

  const ic = chartCov.itemCounts;
  const subN = ic.cleanSubstantiveItemCount;
  agg.depth.cleanSubstantiveItemsBuckets[bucketForDepthItemCount(subN)] += 1;
  agg.depth.exactCleanSubstantiveHistogram[String(subN)] = (agg.depth.exactCleanSubstantiveHistogram[String(subN)] ?? 0) + 1;
  agg.depth.sumCleanSubstantive += subN;
  agg.depth.sumCleanMajorExplicit += ic.cleanMajorExplicitItemCount;
  agg.depth.sumCleanSupportingExplicit += ic.cleanSupportingExplicitItemCount;
  agg.depth.sumCleanFormationPeer += ic.cleanFormationPeerItemCount;
  agg.depth.sumDerived += ic.derivedItemCount;
  if (subN > agg.depth.maxCleanSubstantive) agg.depth.maxCleanSubstantive = subN;
}

export function recordServedUnitInAggregator(agg, unitId, regimeBucket) {
  if (!unitId) return;
  if (regimeBucket === 'major_explicit') {
    agg.servedUnits.majorExplicit[unitId] = (agg.servedUnits.majorExplicit[unitId] ?? 0) + 1;
  } else if (regimeBucket === 'supporting_explicit') {
    agg.servedUnits.supportingExplicit[unitId] = (agg.servedUnits.supportingExplicit[unitId] ?? 0) + 1;
  } else if (regimeBucket === 'formation_peer') {
    agg.servedUnits.formationPeer[unitId] = (agg.servedUnits.formationPeer[unitId] ?? 0) + 1;
  } else if (regimeBucket === 'major_derived') {
    agg.servedUnits.majorDerived[unitId] = (agg.servedUnits.majorDerived[unitId] ?? 0) + 1;
  } else if (regimeBucket === 'supporting_derived' || regimeBucket === 'supporting_derived_fallback') {
    agg.servedUnits.supportingDerived[unitId] = (agg.servedUnits.supportingDerived[unitId] ?? 0) + 1;
  }
}

function mergeCountMap(target, src) {
  if (!src) return;
  for (const [k, v] of Object.entries(src)) {
    target[k] = (target[k] ?? 0) + v;
  }
}

export function mergeMeaningfulCoverageAggregates(partials) {
  const out = createMeaningfulCoverageAggregator();
  for (const part of partials) {
    if (!part) continue;
    out.chartsEvaluated += part.chartsEvaluated ?? 0;
    mergeCountMap(out.tier1PalaceHistogram, part.tier1PalaceHistogram);
    mergeCountMap(out.tier1APalaceHistogram, part.tier1APalaceHistogram);
    mergeCountMap(out.tier1Or2PalaceHistogram, part.tier1Or2PalaceHistogram);
    mergeCountMap(out.anyReleasedPalaceHistogram, part.anyReleasedPalaceHistogram);
    mergeCountMap(out.coveredPalaceBuckets, part.coveredPalaceBuckets);
    mergeCountMap(out.tier1ACoveredPalaceBuckets, part.tier1ACoveredPalaceBuckets);
    out.allFourPriorityTier1Count += part.allFourPriorityTier1Count ?? 0;
    out.allFourPriorityTier1ACount += part.allFourPriorityTier1ACount ?? 0;
    mergeCountMap(out.priority4Tier1Histogram, part.priority4Tier1Histogram);
    mergeCountMap(out.priority4Tier1AHistogram, part.priority4Tier1AHistogram);

    const pt = part.thanHost;
    if (pt) {
      out.thanHost.tier1 += pt.tier1 ?? 0;
      out.thanHost.tier1A += pt.tier1A ?? 0;
      out.thanHost.tier2 += pt.tier2 ?? 0;
      out.thanHost.tier3 += pt.tier3 ?? 0;
      out.thanHost.tier4 += pt.tier4 ?? 0;
      out.thanHost.coLocatedWithMenh += pt.coLocatedWithMenh ?? 0;
      out.thanHost.coLocatedWithMenhTier1 += pt.coLocatedWithMenhTier1 ?? 0;
      out.thanHost.nonCoLocated += pt.nonCoLocated ?? 0;
      out.thanHost.nonCoLocatedTier1 += pt.nonCoLocatedTier1 ?? 0;
      for (const p of PALACE_FUNCTION_ORDER) {
        mergeCountMap(out.thanHost.byHostFunctionId[p], pt.byHostFunctionId?.[p]);
      }
    }

    for (const p of PALACE_FUNCTION_ORDER) {
      mergeCountMap(out.byPalace[p], part.byPalace?.[p]);
    }

    const pd = part.depth;
    if (pd) {
      mergeCountMap(out.depth.cleanSubstantiveItemsBuckets, pd.cleanSubstantiveItemsBuckets);
      mergeCountMap(out.depth.exactCleanSubstantiveHistogram, pd.exactCleanSubstantiveHistogram);
      out.depth.sumCleanSubstantive += pd.sumCleanSubstantive ?? 0;
      out.depth.sumCleanMajorExplicit += pd.sumCleanMajorExplicit ?? 0;
      out.depth.sumCleanSupportingExplicit += pd.sumCleanSupportingExplicit ?? 0;
      out.depth.sumCleanFormationPeer += pd.sumCleanFormationPeer ?? 0;
      out.depth.sumDerived += pd.sumDerived ?? 0;
      if ((pd.maxCleanSubstantive ?? 0) > out.depth.maxCleanSubstantive) {
        out.depth.maxCleanSubstantive = pd.maxCleanSubstantive;
      }
    }

    const ps = part.servedUnits;
    if (ps) {
      mergeCountMap(out.servedUnits.majorExplicit, ps.majorExplicit);
      mergeCountMap(out.servedUnits.supportingExplicit, ps.supportingExplicit);
      mergeCountMap(out.servedUnits.formationPeer, ps.formationPeer);
      mergeCountMap(out.servedUnits.majorDerived, ps.majorDerived);
      mergeCountMap(out.servedUnits.supportingDerived, ps.supportingDerived);
    }
  }
  return out;
}

function quantileFromHistogram(hist, total, q) {
  if (!total) return 0;
  const target = Math.ceil(total * q);
  const keys = Object.keys(hist).map(Number).sort((a, b) => a - b);
  let cum = 0;
  for (const k of keys) {
    cum += hist[String(k)] ?? 0;
    if (cum >= target) return k;
  }
  return keys.at(-1) ?? 0;
}

function meanFromHistogram(hist, total) {
  if (!total) return 0;
  let sum = 0;
  for (const [k, v] of Object.entries(hist)) sum += Number(k) * v;
  return Number((sum / total).toFixed(3));
}

function topUnitList(map, limit = 20) {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([unitId, count]) => ({ unitId, count }));
}

export function finalizeMeaningfulCoverageAggregate(agg) {
  const N = agg.chartsEvaluated;

  const coveredPalaceBucketsWithPct = {};
  const tier1ABucketsWithPct = {};
  for (const b of COVERED_PALACE_BUCKETS) {
    coveredPalaceBucketsWithPct[b] = {
      charts: agg.coveredPalaceBuckets[b],
      pct: pct(agg.coveredPalaceBuckets[b], N)
    };
    tier1ABucketsWithPct[b] = {
      charts: agg.tier1ACoveredPalaceBuckets[b],
      pct: pct(agg.tier1ACoveredPalaceBuckets[b], N)
    };
  }

  const byPalaceFinal = {};
  for (const p of PALACE_FUNCTION_ORDER) {
    const bp = agg.byPalace[p];
    byPalaceFinal[p] = {
      tier1: bp.tier1,
      tier1Pct: pct(bp.tier1, N),
      tier1A: bp.tier1A,
      tier1APct: pct(bp.tier1A, N),
      tier1B: bp.tier1B,
      tier1BPct: pct(bp.tier1B, N),
      tier1C: bp.tier1C,
      tier1CPct: pct(bp.tier1C, N),
      tier2: bp.tier2,
      tier2Pct: pct(bp.tier2, N),
      tier3: bp.tier3,
      tier3Pct: pct(bp.tier3, N),
      tier4: bp.tier4,
      tier4Pct: pct(bp.tier4, N)
    };
  }

  const allExplicitUnits = Object.create(null);
  mergeCountMap(allExplicitUnits, agg.servedUnits.majorExplicit);
  mergeCountMap(allExplicitUnits, agg.servedUnits.supportingExplicit);
  mergeCountMap(allExplicitUnits, agg.servedUnits.formationPeer);

  const allDerivedUnits = Object.create(null);
  mergeCountMap(allDerivedUnits, agg.servedUnits.majorDerived);
  mergeCountMap(allDerivedUnits, agg.servedUnits.supportingDerived);

  const allUnits = Object.create(null);
  mergeCountMap(allUnits, allExplicitUnits);
  mergeCountMap(allUnits, allDerivedUnits);

  const sumValues = (m) => Object.values(m).reduce((s, v) => s + v, 0);
  const majorExplicitInstances = sumValues(agg.servedUnits.majorExplicit);
  const supportingExplicitInstances = sumValues(agg.servedUnits.supportingExplicit);
  const formationPeerInstances = sumValues(agg.servedUnits.formationPeer);
  const majorDerivedInstances = sumValues(agg.servedUnits.majorDerived);
  const supportingDerivedInstances = sumValues(agg.servedUnits.supportingDerived);
  const explicitInstances = majorExplicitInstances + supportingExplicitInstances + formationPeerInstances;
  const derivedInstances = majorDerivedInstances + supportingDerivedInstances;
  const totalInstances = explicitInstances + derivedInstances;

  const freqBucketsExplicit = makeZeroBuckets(UNIT_FREQUENCY_BUCKETS);
  for (const c of Object.values(allExplicitUnits)) freqBucketsExplicit[bucketForUnitFrequency(c)] += 1;
  const freqBucketsDerived = makeZeroBuckets(UNIT_FREQUENCY_BUCKETS);
  for (const c of Object.values(allDerivedUnits)) freqBucketsDerived[bucketForUnitFrequency(c)] += 1;

  const sortedAllCounts = Object.values(allUnits).sort((a, b) => b - a);
  const top10SharePct = pct(sortedAllCounts.slice(0, 10).reduce((s, v) => s + v, 0), totalInstances);
  const top20ExplicitCounts = Object.values(allExplicitUnits).sort((a, b) => b - a);
  const top10ExplicitSharePct = pct(top20ExplicitCounts.slice(0, 10).reduce((s, v) => s + v, 0), explicitInstances);

  return {
    schema: PHASE13_MEANINGFUL_COVERAGE_SCHEMA,
    canonicalFunctionPalaceCount: 12,
    governsIsNeverOccupies: true,
    antiGamingPolicy: 'TIER_1_EXPLICIT_SUBSTANTIVE excludes all derived_rule (MDC-LEVELC-MAJOR/1 & LEVEL_C) and derived_fallback (MDC-LEVELC/2); Thân is reported separately via thanHostPalace and never counted as a 13th palace.',
    chartsEvaluated: N,
    tier1MeanPalacesPerChart: meanFromHistogram(agg.tier1PalaceHistogram, N),
    tier1MedianPalacesPerChart: quantileFromHistogram(agg.tier1PalaceHistogram, N, 0.5),
    tier1AMeanPalacesPerChart: meanFromHistogram(agg.tier1APalaceHistogram, N),
    tier1AMedianPalacesPerChart: quantileFromHistogram(agg.tier1APalaceHistogram, N, 0.5),
    tier1PalaceHistogram: agg.tier1PalaceHistogram,
    tier1APalaceHistogram: agg.tier1APalaceHistogram,
    tier1Or2PalaceHistogram: agg.tier1Or2PalaceHistogram,
    anyReleasedPalaceHistogram: agg.anyReleasedPalaceHistogram,
    coveredPalaceBuckets: coveredPalaceBucketsWithPct,
    tier1ACoveredPalaceBuckets: tier1ABucketsWithPct,
    allFourPriorityPalaces: {
      palaces: [...PRIORITY_4_PALACES],
      tier1Count: agg.allFourPriorityTier1Count,
      tier1Pct: pct(agg.allFourPriorityTier1Count, N),
      tier1ACount: agg.allFourPriorityTier1ACount,
      tier1APct: pct(agg.allFourPriorityTier1ACount, N),
      priority4Tier1Histogram: agg.priority4Tier1Histogram,
      priority4Tier1AHistogram: agg.priority4Tier1AHistogram
    },
    thanHostPalace: {
      governsIsNeverOccupies: true,
      tier1Count: agg.thanHost.tier1,
      tier1Pct: pct(agg.thanHost.tier1, N),
      tier1ACount: agg.thanHost.tier1A,
      tier1APct: pct(agg.thanHost.tier1A, N),
      tier2Count: agg.thanHost.tier2,
      tier2Pct: pct(agg.thanHost.tier2, N),
      tier3Count: agg.thanHost.tier3,
      tier3Pct: pct(agg.thanHost.tier3, N),
      tier4Count: agg.thanHost.tier4,
      tier4Pct: pct(agg.thanHost.tier4, N),
      coLocatedWithMenhCount: agg.thanHost.coLocatedWithMenh,
      coLocatedWithMenhTier1Count: agg.thanHost.coLocatedWithMenhTier1,
      coLocatedWithMenhTier1Pct: pct(agg.thanHost.coLocatedWithMenhTier1, agg.thanHost.coLocatedWithMenh),
      nonCoLocatedCount: agg.thanHost.nonCoLocated,
      nonCoLocatedTier1Count: agg.thanHost.nonCoLocatedTier1,
      nonCoLocatedTier1Pct: pct(agg.thanHost.nonCoLocatedTier1, agg.thanHost.nonCoLocated),
      byHostFunctionId: agg.thanHost.byHostFunctionId
    },
    byPalace: byPalaceFinal,
    interpretationDepthDistribution: {
      cleanSubstantiveItemsBuckets: Object.fromEntries(
        DEPTH_ITEM_BUCKETS.map((b) => [b, {
          charts: agg.depth.cleanSubstantiveItemsBuckets[b],
          pct: pct(agg.depth.cleanSubstantiveItemsBuckets[b], N)
        }])
      ),
      meanCleanSubstantivePerChart: N ? Number((agg.depth.sumCleanSubstantive / N).toFixed(3)) : 0,
      meanCleanMajorExplicitPerChart: N ? Number((agg.depth.sumCleanMajorExplicit / N).toFixed(3)) : 0,
      meanCleanSupportingExplicitPerChart: N ? Number((agg.depth.sumCleanSupportingExplicit / N).toFixed(3)) : 0,
      meanCleanFormationPeerPerChart: N ? Number((agg.depth.sumCleanFormationPeer / N).toFixed(3)) : 0,
      meanDerivedPerChart: N ? Number((agg.depth.sumDerived / N).toFixed(3)) : 0,
      p10CleanSubstantivePerChart: quantileFromHistogram(agg.depth.exactCleanSubstantiveHistogram, N, 0.1),
      medianCleanSubstantivePerChart: quantileFromHistogram(agg.depth.exactCleanSubstantiveHistogram, N, 0.5),
      p90CleanSubstantivePerChart: quantileFromHistogram(agg.depth.exactCleanSubstantiveHistogram, N, 0.9),
      maxCleanSubstantivePerChart: agg.depth.maxCleanSubstantive
    },
    repeatedContentDistribution: {
      distinctServedUnitsObserved: Object.keys(allUnits).length,
      distinctExplicitSubstantiveUnits: Object.keys(allExplicitUnits).length,
      distinctDerivedUnits: Object.keys(allDerivedUnits).length,
      totalServedUnitInstances: totalInstances,
      explicitSubstantiveInstances: explicitInstances,
      majorExplicitInstances,
      supportingExplicitInstances,
      formationPeerInstances,
      derivedInstances,
      majorDerivedInstances,
      supportingDerivedInstances,
      derivedShareOfAllServedPct: pct(derivedInstances, totalInstances),
      top10AllUnitsSharePct: top10SharePct,
      top10ExplicitUnitsSharePct: top10ExplicitSharePct,
      unitFrequencyBucketsExplicit: freqBucketsExplicit,
      unitFrequencyBucketsDerived: freqBucketsDerived,
      topRepeatedExplicitUnits: topUnitList(allExplicitUnits, 20),
      topRepeatedDerivedUnits: topUnitList(allDerivedUnits, 20)
    }
  };
}
