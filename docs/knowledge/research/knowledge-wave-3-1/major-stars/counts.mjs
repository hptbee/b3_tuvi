#!/usr/bin/env node
// Read-only counts for the Agent A (major-star) packet of Wave 3.1.
// Usage (repo root): node docs/knowledge/research/knowledge-wave-3-1/major-stars/counts.mjs
// Writes nothing. packetComparedCells are packet-local and are never added to the canonical 41.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const matrix = read('MAJOR_STAR_COMPARISON_MATRIX.json');
const specs = read('CONDITIONAL_INTERPRETATION_SPECS.json');
const index = JSON.parse(fs.readFileSync(path.join(here, '../../KNOWLEDGE_RECORD_INDEX.json'), 'utf8'));

const RESULTS = ['AGREE', 'CONDITIONAL', 'CONFLICT', 'GENERIC_ONLY', 'NO_SOURCE'];
const LABELS = ['RESEARCH_COMPLETE', 'SOURCE_VERIFIED', 'HUMAN_REVIEW_REQUIRED', 'ENGINEERING_READY', 'RUNTIME_CHANGE_AUTHORIZED', 'PUBLIC_RELEASE_ALLOWED'];
const problems = [];

const underCompared = new Set(index.cells
  .filter((c) => !c.researchStatesObserved.some((s) => s === 'COMPARED' || s === 'CONFLICTING') && c.researchStatesObserved.length > 0)
  .map((c) => c.cellId));
const cells = matrix.cells;
for (const c of cells) if (!underCompared.has(c.cellId)) problems.push(`${c.cellId} is not an under-compared cell`);
if (new Set(cells.map((c) => c.cellId)).size !== cells.length) problems.push('duplicate cellId');

const byResult = Object.fromEntries(RESULTS.map((r) => [r, cells.filter((c) => c.comparisonResult === r).length]));
const yes = (v) => v === true || v === 'YES';
const labelCounts = Object.fromEntries(LABELS.map((l) => [l, cells.filter((c) => yes(c.statusLabels[l])).length]));
for (const c of cells) {
  if (c.statusLabels.RUNTIME_CHANGE_AUTHORIZED !== 'NO') problems.push(`${c.cellId}: runtime authorization must be NO`);
  if (c.statusLabels.PUBLIC_RELEASE_ALLOWED !== 'NO') problems.push(`${c.cellId}: public release must be NO`);
  if (c.statusLabels.SOURCE_VERIFIED !== false) problems.push(`${c.cellId}: SOURCE_VERIFIED must stay false`);
}
const specLabelCounts = Object.fromEntries(LABELS.map((l) => [l, specs.specs.filter((s) => yes(s.status[l])).length]));
const evidence = cells.flatMap((c) => c.comparisonEvidence);
const byLayer = {};
for (const e of evidence) byLayer[e.evidenceLayer] = (byLayer[e.evidenceLayer] || 0) + 1;
const legacy = {};
for (const c of cells) legacy[c.legacyComparison.result] = (legacy[c.legacyComparison.result] || 0) + 1;
const hr = [...new Set(cells.flatMap((c) => c.humanReviewRefs))].sort();

const out = {
  underComparedCellsInIndex: underCompared.size,
  cellsInvestigated: cells.length,
  packetComparedCells: { total: cells.length - byResult.NO_SOURCE, byResult },
  statusLabelCounts: { cells: labelCounts, specs: specLabelCounts },
  brightnessDependentCells: cells.filter((c) => c.brightnessDependent).length,
  specs: specs.specs.length,
  evidenceRowsByLayer: byLayer,
  aiOnlyW1Rows: evidence.filter((e) => e.aiOnly).length,
  legacyComparison: legacy,
  humanReviewItemsReferenced: hr,
  canonicalComparedCellsIncludingDisputed: index.metrics.comparedCellsIncludingDisputed,
  problems,
};
console.log(JSON.stringify(out, null, 2));
process.exitCode = problems.length ? 1 : 0;
