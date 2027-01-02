// Persistent worker thread for Phase 13 deterministic sharded evaluation.
// Calls `defaultV3Release.warm()` ONCE per worker lifetime, then services multiple
// shard/cohort tasks over `parentPort` messages without re-warming.
//
// Computes per chart:
//   1. Canonical Phase 8-10 major outcome codes (0..8) + palace index bytes (0..11),
//   2. Full all-authorized-stars evaluation (major + supporting + formation peers +
//      VCD Menh flanking anchor stars) producing canonical Tier 1/2/3/4 per-palace
//      bitmasks, `thanHostPalace`, formation hits, supporting explicit/derived stats,
//   3. Root-cause blocker histograms for empty charts and `not_evaluable` placements.
import { parentPort } from 'node:worker_threads';
import { PALACE_FUNCTION_ORDER } from '../../backend/src/engine/palaceCatalog.js';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { defaultV3Release } from '../../backend/src/knowledge/v3Release/v3Runtime.js';
import {
  MAJOR_STAR_ORDER,
  MAJOR_STAR_SET,
  PALACE_INDEX_MAP,
  PALACE_TIERS,
  classifyInterpretationRegime,
  classifyChartMeaningfulCoverage,
  createMeaningfulCoverageAggregator,
  addChartToMeaningfulCoverageAggregator,
  recordServedUnitInAggregator
} from './phase13MeaningfulCoverage.mjs';

const MAJOR_STAR_INDEX = new Map(MAJOR_STAR_ORDER.map((id, idx) => [id, idx]));

// Canonical Phase 8-10 major outcome codes (1 byte per placement):
// 0 = clean_released_explicit
// 1 = clean_released_derived_rule
// 2 = clean_released_derived_fallback
// 3 = clean_released_formation_only
// 4 = released_with_undetermined_peers
// 5 = no_applicable
// 6 = not_evaluable
// 7 = none_released
// 8 = error
function classifyMajorOutcomeCode(identified) {
  if (!identified || identified.traceStatus === 'EVALUATION_FAILED') return 8;
  const resp = identified.response;
  const avail = resp?.availability;
  if (avail === 'released') {
    const items = Array.isArray(resp.interpretations) ? resp.interpretations : [];
    if (items.length === 0) return 8;
    if (resp.undetermined === true) return 4;
    const regimes = items.map((it) => it.regime ?? 'explicit_rule');
    if (regimes.some((r) => r === 'explicit_rule')) return 0;
    if (regimes.some((r) => r === 'derived_rule')) return 1;
    if (regimes.some((r) => r === 'derived_fallback')) return 2;
    return 3;
  }
  if (avail === 'no_applicable') return 5;
  if (avail === 'not_evaluable') return 6;
  if (avail === 'none_released') return 7;
  return 8;
}

// Warm ONCE per persistent worker!
const warmSucceeded = defaultV3Release.warm();

// Pre-index authorized selection universe once per worker (matches v3ChartReadings.js exactly)
const authorizedByPalace = new Map();
for (const sel of defaultV3Release.authorizedSelections()) {
  if (!sel?.palaceId || !sel?.starId) continue;
  let set = authorizedByPalace.get(sel.palaceId);
  if (!set) { set = new Set(); authorizedByPalace.set(sel.palaceId, set); }
  set.add(sel.starId);
}
const formationPeersByPalace = new Map();
for (const sel of defaultV3Release.authorizedFormationSelections()) {
  if (!sel?.palaceId || !sel?.starId) continue;
  let set = formationPeersByPalace.get(sel.palaceId);
  if (!set) { set = new Set(); formationPeersByPalace.set(sel.palaceId, set); }
  set.add(sel.starId);
}
const vcdFlankingMenhStars = [...defaultV3Release.authorizedVcdFlankingMenhStars()];

function inc(map, key, delta = 1) {
  map[key] = (map[key] ?? 0) + delta;
}

function evaluateShardTask(task) {
  const {
    taskId,
    entries,
    includeBitmasks = false,
    includePerChartRows = false
  } = task;
  const n = entries.length;

  const outcomeBytes = new Uint8Array(n * 14);
  const palaceIndexBytes = new Uint8Array(n * 14);
  palaceIndexBytes.fill(255);

  const tier1Bitmasks = includeBitmasks ? new Uint16Array(n) : null;
  const tier1ABitmasks = includeBitmasks ? new Uint16Array(n) : null;

  const meaningfulAgg = createMeaningfulCoverageAggregator();

  const traceStatusCounts = Object.create(null);
  const notEvaluableByCell = Object.create(null);
  const notEvaluableByUnitId = Object.create(null);
  const unresolvedPeerByCell = Object.create(null);
  const unresolvedPeerByUnitId = Object.create(null);

  const emptyMajorChartBlockingCells = Object.create(null);
  const emptyMajorChartBlockingUnits = Object.create(null);
  const emptyMajorChartLayouts = Object.create(null);
  const emptyTier1ChartBlockingCells = Object.create(null);
  const emptyTier1ChartBlockingUnits = Object.create(null);
  const emptyTier1ChartLayouts = Object.create(null);

  const formationStats = {
    chartsWithCleanFormation: 0,
    cleanFormationHits: 0,
    taintedFormationHits: 0,
    byUnitId: Object.create(null)
  };

  const supportingStats = {
    selectionsEvaluated: 0,
    cleanExplicitHits: 0,
    taintedExplicitHits: 0,
    cleanDerivedRuleHits: 0,
    cleanDerivedFallbackHits: 0,
    taintedDerivedHits: 0,
    notEvaluableSelections: 0,
    noApplicableSelections: 0,
    errorSelections: 0
  };

  const perChartRows = includePerChartRows ? new Array(n) : null;

  for (let i = 0; i < n; i += 1) {
    const entry = entries[i];
    const cast = normalizedChartCastOf({ name: '', ...entry.input });
    if (!cast?.chart?.ok) {
      for (let s = 0; s < 14; s += 1) outcomeBytes[i * 14 + s] = 8;
      continue;
    }

    const chart = cast.chart;
    const prepared = defaultV3Release.prepareCast(cast);
    const thanPalaceObj = chart.palaces.find((p) => p.id === chart.thanPalaceId);
    const thanCuFunctionId = thanPalaceObj?.functionId ?? null;

    const menhPalaceObj = chart.palaces.find((p) => p.functionId === 'menh');
    const tuviLoc = chart.byStarId?.tu_vi?.[0];
    const layoutKey = menhPalaceObj && tuviLoc
      ? `${Number(menhPalaceObj.id) - 1}:${Number(tuviLoc.palaceId) - 1}`
      : 'unknown';

    const palaceSelectionRecords = Object.create(null);
    for (const p of PALACE_FUNCTION_ORDER) palaceSelectionRecords[p] = [];

    let chartMajorCleanCount = 0;
    let chartCleanFormationCount = 0;
    const chartNotEvaluableMajorCells = [];
    const chartNotEvaluableMajorUnits = new Set();
    const chartServedFormationUnits = [];
    let chartSupExplicitClean = 0;
    let chartSupDerivedClean = 0;

    for (const palace of chart.palaces) {
      const palaceId = palace.functionId;
      const pIdx = PALACE_INDEX_MAP[palaceId];
      if (pIdx === undefined) continue;

      const authStars = authorizedByPalace.get(palaceId);
      const authFormationStars = formationPeersByPalace.get(palaceId);
      const seenStarsInPalace = new Set();
      let hasChinhTinh = false;

      // 1. Evaluate every occupied star (all chinh_tinh + authorized supporting/formation stars)
      for (const star of palace.stars) {
        const starId = star.starId;
        if (seenStarsInPalace.has(starId)) continue;
        const isMajor = star.category === 'chinh_tinh';
        if (isMajor) hasChinhTinh = true;

        const isAuthorizedNonMajor = !isMajor && Boolean(
          (authStars && authStars.has(starId))
          || (authFormationStars && authFormationStars.has(starId))
        );
        if (!isMajor && !isAuthorizedNonMajor) continue;
        seenStarsInPalace.add(starId);

        let identified = null;
        try {
          identified = defaultV3Release.interpretCastIdentified(
            cast,
            'COMPUTED',
            { starId, palaceId },
            prepared
          );
        } catch {
          identified = null;
        }

        const resp = identified?.response;
        const avail = resp?.availability ?? 'error';
        const undet = Boolean(resp?.undetermined);
        const interps = Array.isArray(resp?.interpretations) ? resp.interpretations : [];
        const served = Array.isArray(identified?.served) ? identified.served : [];
        const undetList = Array.isArray(identified?.undetermined) ? identified.undetermined : [];

        palaceSelectionRecords[palaceId].push({
          starId,
          starCategory: isMajor ? 'chinh_tinh' : 'supporting',
          availability: avail,
          undetermined: undet,
          interpretations: interps
        });

        // Track served units + formation + supporting item counters
        if (avail === 'released' && interps.length > 0) {
          for (let k = 0; k < interps.length; k += 1) {
            const it = interps[k];
            const uid = served[k]?.unitId ?? null;
            const regCls = classifyInterpretationRegime(it, starId, isMajor ? 'chinh_tinh' : 'supporting');
            if (!undet) {
              recordServedUnitInAggregator(meaningfulAgg, uid, regCls);
              if (regCls === 'formation_peer') {
                formationStats.cleanFormationHits += 1;
                chartCleanFormationCount += 1;
                if (uid) {
                  inc(formationStats.byUnitId, uid);
                  chartServedFormationUnits.push(uid);
                }
              } else if (regCls === 'supporting_explicit') {
                supportingStats.cleanExplicitHits += 1;
                chartSupExplicitClean += 1;
              } else if (regCls === 'supporting_derived') {
                supportingStats.cleanDerivedRuleHits += 1;
                chartSupDerivedClean += 1;
              } else if (regCls === 'supporting_derived_fallback') {
                supportingStats.cleanDerivedFallbackHits += 1;
                chartSupDerivedClean += 1;
              }
            } else {
              if (regCls === 'formation_peer') formationStats.taintedFormationHits += 1;
              else if (regCls === 'supporting_explicit') supportingStats.taintedExplicitHits += 1;
              else if (regCls === 'supporting_derived' || regCls === 'supporting_derived_fallback') {
                supportingStats.taintedDerivedHits += 1;
              }
            }
          }
        }

        if (isMajor) {
          const sIdx = MAJOR_STAR_INDEX.get(starId);
          if (sIdx !== undefined) {
            const slot = i * 14 + sIdx;
            const code = classifyMajorOutcomeCode(identified);
            outcomeBytes[slot] = code;
            palaceIndexBytes[slot] = pIdx;
            inc(traceStatusCounts, identified?.traceStatus ?? 'EXCEPTION');

            if (code >= 0 && code <= 3) {
              chartMajorCleanCount += 1;
            } else if (code === 6) {
              const cellKey = `${starId}|${palaceId}`;
              inc(notEvaluableByCell, cellKey);
              chartNotEvaluableMajorCells.push(cellKey);
              for (const u of undetList) {
                inc(notEvaluableByUnitId, u.unitId);
                chartNotEvaluableMajorUnits.add(u.unitId);
              }
            } else if (code === 4) {
              const cellKey = `${starId}|${palaceId}`;
              inc(unresolvedPeerByCell, cellKey);
              for (const u of undetList) inc(unresolvedPeerByUnitId, u.unitId);
            }
          }
        } else {
          supportingStats.selectionsEvaluated += 1;
          if (avail === 'not_evaluable') supportingStats.notEvaluableSelections += 1;
          else if (avail === 'no_applicable' || avail === 'none_released') supportingStats.noApplicableSelections += 1;
          else if (avail !== 'released') supportingStats.errorSelections += 1;
        }
      }

      // 2. VCD Menh flanking anchor stars (matching v3ChartReadings.js T2A-01 strictly!)
      if (palaceId === 'menh' && !hasChinhTinh && authFormationStars) {
        for (const anchorStarId of vcdFlankingMenhStars) {
          if (seenStarsInPalace.has(anchorStarId) || !authFormationStars.has(anchorStarId)) continue;
          seenStarsInPalace.add(anchorStarId);
          let identified = null;
          try {
            identified = defaultV3Release.interpretCastIdentified(
              cast,
              'COMPUTED',
              { starId: anchorStarId, palaceId: 'menh' },
              prepared
            );
          } catch {
            identified = null;
          }
          const resp = identified?.response;
          if (!resp) continue;
          if (resp.availability === 'released') {
            const rawInterps = Array.isArray(resp.interpretations) ? resp.interpretations : [];
            const served = Array.isArray(identified?.served) ? identified.served : [];
            const peerItems = [];
            for (let k = 0; k < rawInterps.length; k += 1) {
              if (rawInterps[k]?.regime === 'formation_peer') {
                peerItems.push(rawInterps[k]);
                const uid = served[k]?.unitId ?? null;
                if (!resp.undetermined) {
                  recordServedUnitInAggregator(meaningfulAgg, uid, 'formation_peer');
                  formationStats.cleanFormationHits += 1;
                  chartCleanFormationCount += 1;
                  if (uid) {
                    inc(formationStats.byUnitId, uid);
                    chartServedFormationUnits.push(uid);
                  }
                } else {
                  formationStats.taintedFormationHits += 1;
                }
              }
            }
            if (peerItems.length > 0) {
              palaceSelectionRecords.menh.push({
                starId: anchorStarId,
                starCategory: MAJOR_STAR_SET.has(anchorStarId) ? 'chinh_tinh' : 'supporting',
                availability: 'released',
                undetermined: Boolean(resp.undetermined),
                interpretations: peerItems
              });
            }
          } else if (resp.availability === 'not_evaluable') {
            palaceSelectionRecords.menh.push({
              starId: anchorStarId,
              starCategory: 'supporting',
              availability: 'not_evaluable',
              undetermined: false,
              interpretations: []
            });
          }
        }
      }
    }

    if (chartCleanFormationCount > 0) {
      formationStats.chartsWithCleanFormation += 1;
    }

    const chartCov = classifyChartMeaningfulCoverage(palaceSelectionRecords, { thanCuFunctionId });
    addChartToMeaningfulCoverageAggregator(meaningfulAgg, chartCov);

    if (includeBitmasks) {
      tier1Bitmasks[i] = chartCov.bitmasks.tier1;
      tier1ABitmasks[i] = chartCov.bitmasks.tier1A;
    }

    // Root-cause blocker histograms for empty major charts and empty Tier-1 meaningful charts
    if (chartMajorCleanCount === 0) {
      inc(emptyMajorChartLayouts, layoutKey);
      for (const ck of chartNotEvaluableMajorCells) inc(emptyMajorChartBlockingCells, ck);
      for (const uid of chartNotEvaluableMajorUnits) inc(emptyMajorChartBlockingUnits, uid);
    }
    if (chartCov.tier1PalaceCount === 0) {
      inc(emptyTier1ChartLayouts, layoutKey);
      for (const ck of chartNotEvaluableMajorCells) inc(emptyTier1ChartBlockingCells, ck);
      for (const uid of chartNotEvaluableMajorUnits) inc(emptyTier1ChartBlockingUnits, uid);
    }

    if (includePerChartRows) {
      perChartRows[i] = {
        index: i,
        layoutKey,
        thanCuFunctionId,
        thanCoLocatedWithMenh: chartCov.thanHostPalace.coLocatedWithMenh,
        thanTier: chartCov.thanHostPalace.tier,
        majorCleanCount: chartMajorCleanCount,
        tier1PalaceCount: chartCov.tier1PalaceCount,
        tier1APalaceCount: chartCov.tier1APalaceCount,
        tier1BPalaceCount: chartCov.tier1BPalaceCount,
        tier1CPalaceCount: chartCov.tier1CPalaceCount,
        tier2PalaceCount: chartCov.tier2PalaceCount,
        tier3PalaceCount: chartCov.tier3PalaceCount,
        tier4PalaceCount: chartCov.tier4PalaceCount,
        tier1Bitmask: chartCov.bitmasks.tier1,
        tier1ABitmask: chartCov.bitmasks.tier1A,
        allFourPriorityTier1: chartCov.allFourPriorityTier1,
        allFourPriorityTier1A: chartCov.allFourPriorityTier1A,
        cleanSubstantiveItemCount: chartCov.itemCounts.cleanSubstantiveItemCount,
        cleanFormationCount: chartCleanFormationCount,
        servedFormationUnits: [...new Set(chartServedFormationUnits)].sort(),
        supExplicitClean: chartSupExplicitClean,
        supDerivedClean: chartSupDerivedClean,
        notEvaluableMajorCells: chartNotEvaluableMajorCells,
        notEvaluableMajorUnits: [...chartNotEvaluableMajorUnits].sort(),
        palaceTiers: Object.fromEntries(
          PALACE_FUNCTION_ORDER.map((p) => [p, chartCov.byPalace[p].tier])
        )
      };
    }
  }

  return {
    taskId,
    count: n,
    outcomeBytes,
    palaceIndexBytes,
    tier1Bitmasks,
    tier1ABitmasks,
    meaningfulAgg,
    traceStatusCounts,
    notEvaluableByCell,
    notEvaluableByUnitId,
    unresolvedPeerByCell,
    unresolvedPeerByUnitId,
    emptyMajorChartBlockingCells,
    emptyMajorChartBlockingUnits,
    emptyMajorChartLayouts,
    emptyTier1ChartBlockingCells,
    emptyTier1ChartBlockingUnits,
    emptyTier1ChartLayouts,
    formationStats,
    supportingStats,
    perChartRows
  };
}

parentPort.on('message', (msg) => {
  if (msg?.type === 'shutdown') {
    process.exit(0);
  }
  if (msg?.type === 'eval_shard') {
    try {
      const result = evaluateShardTask(msg);
      parentPort.postMessage({ type: 'shard_result', ok: true, result });
    } catch (err) {
      parentPort.postMessage({
        type: 'shard_result',
        ok: false,
        taskId: msg.taskId,
        error: err?.stack ?? String(err)
      });
    }
  }
});

parentPort.postMessage({
  type: 'ready',
  releasedCount: defaultV3Release.releasedCount(),
  activeDecisions: defaultV3Release.activeDecisionIds()?.length ?? 0,
  warmSucceeded,
  readinessStatus: defaultV3Release.readinessStatus(),
  bootDiagnostics: defaultV3Release.bootDiagnostics()
});
