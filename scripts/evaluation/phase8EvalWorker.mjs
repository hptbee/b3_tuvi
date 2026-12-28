// Worker thread for deterministic Phase 8A chart-level evaluation.
import { parentPort, workerData } from 'node:worker_threads';
import { normalizedChartCastOf } from '../../backend/src/routes/contextualRoutes.js';
import { defaultV3Release } from '../../backend/src/knowledge/v3Release/v3Runtime.js';

const MAJOR_STAR_ORDER = [
  'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
  'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'
];
const MAJOR_STAR_INDEX = new Map(MAJOR_STAR_ORDER.map((id, idx) => [id, idx]));

// Outcome codes (1 byte per placement):
// 0 = clean_released_explicit
// 1 = clean_released_derived_rule
// 2 = clean_released_derived_fallback
// 3 = clean_released_formation_only
// 4 = released_with_undetermined_peers
// 5 = no_applicable
// 6 = not_evaluable
// 7 = none_released
// 8 = error
function classifyOutcome(identified) {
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

const { sliceEntries, fallbackEligibleCellKeys } = workerData;
const fallbackCellSet = new Set(fallbackEligibleCellKeys);

defaultV3Release.warm();

const outcomeBytes = new Uint8Array(sliceEntries.length * 14);
const palaceBySlot = new Array(sliceEntries.length * 14);
const undeterminedUnitCounts = Object.create(null);
const traceStatusCounts = Object.create(null);
const servedUnitHitCounts = Object.create(null);

const supportingFallbackStats = {
  attempts: 0,
  explicitClean: 0,
  derivedFallbackClean: 0,
  derivedRuleClean: 0,
  formationOnlyClean: 0,
  releasedUndetermined: 0,
  noApplicable: 0,
  notEvaluable: 0,
  noneReleased: 0,
  error: 0
};

for (let i = 0; i < sliceEntries.length; i += 1) {
  const entry = sliceEntries[i];
  const cast = normalizedChartCastOf({ name: '', ...entry.input });
  if (!cast?.chart?.ok) {
    for (let s = 0; s < 14; s += 1) {
      outcomeBytes[i * 14 + s] = 8;
      palaceBySlot[i * 14 + s] = '';
    }
    continue;
  }
  const prepared = defaultV3Release.prepareCast(cast);

  for (const palace of cast.chart.palaces) {
    for (const star of palace.stars) {
      if (star.category === 'chinh_tinh') {
        const sIdx = MAJOR_STAR_INDEX.get(star.starId);
        if (sIdx === undefined) continue;
        const slot = i * 14 + sIdx;
        palaceBySlot[slot] = palace.functionId;
        let identified = null;
        try {
          identified = defaultV3Release.interpretCastIdentified(
            cast,
            'COMPUTED',
            { starId: star.starId, palaceId: palace.functionId },
            prepared
          );
        } catch {
          identified = null;
        }
        const code = classifyOutcome(identified);
        outcomeBytes[slot] = code;
        const ts = identified?.traceStatus ?? 'EXCEPTION';
        traceStatusCounts[ts] = (traceStatusCounts[ts] ?? 0) + 1;
        if (identified?.served) {
          for (const item of identified.served) {
            servedUnitHitCounts[item.unitId] = (servedUnitHitCounts[item.unitId] ?? 0) + 1;
          }
        }
        if (identified?.undetermined) {
          for (const ud of identified.undetermined) {
            undeterminedUnitCounts[ud.unitId] = (undeterminedUnitCounts[ud.unitId] ?? 0) + 1;
          }
        }
      } else {
        const cellKey = `${star.starId}|${palace.functionId}`;
        if (!fallbackCellSet.has(cellKey)) continue;
        supportingFallbackStats.attempts += 1;
        let identified = null;
        try {
          identified = defaultV3Release.interpretCastIdentified(
            cast,
            'COMPUTED',
            { starId: star.starId, palaceId: palace.functionId },
            prepared
          );
        } catch {
          identified = null;
        }
        const code = classifyOutcome(identified);
        if (code === 0) supportingFallbackStats.explicitClean += 1;
        else if (code === 2) supportingFallbackStats.derivedFallbackClean += 1;
        else if (code === 1) supportingFallbackStats.derivedRuleClean += 1;
        else if (code === 3) supportingFallbackStats.formationOnlyClean += 1;
        else if (code === 4) supportingFallbackStats.releasedUndetermined += 1;
        else if (code === 5) supportingFallbackStats.noApplicable += 1;
        else if (code === 6) supportingFallbackStats.notEvaluable += 1;
        else if (code === 7) supportingFallbackStats.noneReleased += 1;
        else supportingFallbackStats.error += 1;
      }
    }
  }
}

parentPort.postMessage({
  outcomeBytes,
  palaceBySlot,
  undeterminedUnitCounts,
  traceStatusCounts,
  servedUnitHitCounts,
  supportingFallbackStats
});
