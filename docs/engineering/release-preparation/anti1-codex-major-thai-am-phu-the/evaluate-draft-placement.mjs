import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { castLocalChart } from '../../../../backend/src/knowledge/semantics/interpretationV3/natalCast.js';
import { evaluateSemanticCondition, factsForChart } from '../../../../backend/src/knowledge/semantics/condition.js';
import { snapshotData } from '../../../../backend/src/knowledge/semantics/plainSnapshot.js';

const candidate = JSON.parse(readFileSync(new URL('./candidate.json', import.meta.url), 'utf8'));

const root = new URL('../../../../', import.meta.url);
const readCommittedSource = (path) => readFileSync(fileURLToPath(new URL(path, root)));
const unresolved = (reason) => ({ status: 'UNRESOLVED', reason });

// Evaluate the draft placement only against exact pinned evidence and a fresh engine cast.
export function evaluateDraftPlacement(birth, readSource = readCommittedSource) {
  for (const source of candidate.sources) {
    let bytes;
    try {
      bytes = readSource(source.path);
    } catch {
      return unresolved('SOURCE_UNAVAILABLE');
    }
    if (!Buffer.isBuffer(bytes)) return unresolved('SOURCE_UNAVAILABLE');
    const line = bytes.toString('utf8').split('\n')[source.line - 1];
    if (!line) return unresolved('SOURCE_UNAVAILABLE');
    if (!line.includes(source.core) || createHash('sha256').update(bytes).digest('hex') !== source.sha256) {
      return unresolved('SOURCE_CONFLICT_OR_DRIFT');
    }
  }

  const input = snapshotData(birth, { nodes: 8, depth: 1, keys: 5, string: 16 });
  if (!input.ok) return unresolved('INVALID_BIRTH_INPUT');
  let chart;
  try {
    chart = castLocalChart(input.value).normalizedChart;
  } catch {
    return unresolved('CAST_UNAVAILABLE');
  }
  if (chart.calendar?.certainty !== 'COMPUTED' || chart.calendar.lunarYearUncertain !== false) {
    return unresolved('CALENDAR_UNCERTAIN');
  }
  const { status } = evaluateSemanticCondition(candidate.condition, factsForChart(chart));
  return status === 'UNRESOLVED' ? unresolved('CHART_FACTS_UNAVAILABLE') : { status, reason: null };
}
