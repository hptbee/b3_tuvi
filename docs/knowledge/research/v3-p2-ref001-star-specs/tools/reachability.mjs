#!/usr/bin/env node
// Reachability sweep (evidence for research blocker RB-607 and for the Codex handoff). Casts a fixed grid of charts
// through the production path. It then evaluates every authored unit's core result (contract §7.1 without peers) and
// lists the units that never MATCH and are never EXCLUDED.
// Grid: years 1950-2009; months 1, 4, 7, 10; days 3 and 18; even hours; both sexes (9,600 charts).
// Grade and placeholder units are expected in the list: brightness is unapproved (D-1) and placeholders stay
// UNRESOLVED. A pure pair or branch condition in the list is structurally unreachable.
// Prints JSON; writes nothing. About 90 s.
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { castChart, core } from './verify-lib.mjs';

const PACKET = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = resolve(PACKET, '..', '..', '..', '..');
const imp = (p) => import(pathToFileURL(join(ROOT, p)).href);
const { evaluateContextualEntry } = await imp('backend/src/knowledge/semantics/contextualProfile.js');
const { CANDIDATE_CORE } = await imp('backend/src/knowledge/semantics/candidateProfile.js');
const { chartContextOf } = await imp('backend/src/knowledge/semantics/contextualLeaves.js');
const specs = JSON.parse(readFileSync(join(PACKET, 'star-specs.json'), 'utf8'));
const units = specs.units.filter((u) => u.source !== 'SPECS');
const seen = new Map(units.map((u) => [u.unitId, {}]));
let charts = 0;
for (let year = 1950; year < 2010; year++) for (const month of [1, 4, 7, 10]) for (const day of [3, 18]) for (let hour = 0; hour < 24; hour += 2) for (const gender of [1, -1]) {
    let chart; try { chart = castChart({ day, month, year, hour, gender }); } catch { continue; }
    charts++;
    const factsOf = CANDIDATE_CORE.chartFactsReader(chart), ctx = chartContextOf(chart);
    const status = (t) => (t ? evaluateContextualEntry({ entryId: 'reach', condition: t, exclusion: null, enabled: true }, factsOf, ctx).result : null);
    for (const u of units) { const r = core(status, u, u.condition, u.exclusion); const s = seen.get(u.unitId); s[r] = (s[r] || 0) + 1; }
}
const neverDecided = [...seen].filter(([, s]) => !s.MATCH && !s.EXCLUDED).map(([unitId, s]) => ({ unitId, results: s, cause: specs.units.find((u) => u.unitId === unitId).blockers?.join(', ') || 'none recorded' }));
console.log(JSON.stringify({ charts, units: units.length, neverMatchOrExcluded: neverDecided }, null, 1));
