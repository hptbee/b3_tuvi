// Read-only integrity checks for the knowledge-wave-3-1 research packet. Writes nothing.
// Run from the repository root: node docs/knowledge/research/knowledge-wave-3-1/validate-wave3-1.mjs
// Structure, identity, count and status-label invariants only; these checks do not approve source semantics.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

export const DIR = 'docs/knowledge/research/knowledge-wave-3-1';
export const REQUIRED = ['README.md', 'integration/BASELINE_AND_CONTRACT.md', 'integration/FINAL_ASSESSMENT.md',
  'major-stars/README.md', 'major-stars/MAJOR_STAR_COMPARISON_MATRIX.json', 'major-stars/CONDITIONAL_INTERPRETATION_SPECS.json',
  'source-conflicts/README.md', 'source-conflicts/CONFLICT_DOSSIER.json',
  'source-review/README.md', 'source-review/LEGACY_MEANING_AUDIT.json', 'source-review/SOURCE_REVIEW_DOSSIERS.json', 'source-review/EXAMPLE_PROPOSALS.json'];
export const LABELS = ['RESEARCH_COMPLETE', 'SOURCE_VERIFIED', 'HUMAN_REVIEW_REQUIRED', 'ENGINEERING_READY', 'RUNTIME_CHANGE_AUTHORIZED', 'PUBLIC_RELEASE_ALLOWED'];
export const RESULTS = new Set(['AGREE', 'CONDITIONAL', 'CONFLICT', 'GENERIC_ONLY', 'NO_SOURCE']);
export const CLASSES = new Set(['SOURCE_SUPPORTED', 'SOURCE_SUPPORTED_WITH_CONDITIONS', 'SCHOOL_SPECIFIC', 'LEGACY_UNATTRIBUTED', 'CONTRADICTED', 'INSUFFICIENT_EVIDENCE', 'HUMAN_REVIEW_REQUIRED']);
const tally = (arr, f) => arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {});
const same = (a, b) => JSON.stringify(Object.entries(a || {}).filter(([, v]) => v).sort()) === JSON.stringify(Object.entries(b || {}).filter(([, v]) => v).sort());
const no = (v) => v === false || v === 'NO' || v === 'NONE' || (typeof v === 'string' && /^NO\b/.test(v));

export function listFiles(dir) {
  const out = [];
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else out.push(f); } })(dir);
  return out;
}

export function checkFiles(dir, files) {
  const p = [];
  for (const r of REQUIRED) if (!fs.existsSync(path.join(dir, r))) p.push(`missing required file: ${r}`);
  for (const f of files) {
    const buf = fs.readFileSync(f), s = buf.toString('utf8');
    if (buf.includes(13)) p.push(`CR line ending: ${f}`);
    if (f.endsWith('.json')) { try { JSON.parse(s); } catch { p.push(`invalid JSON: ${f}`); } }
    if (!f.endsWith('.mjs') && /"expertVerified"\s*:\s*true/.test(s)) p.push(`expertVerified true: ${f}`);
    const rel = path.relative(dir, f).replace(/\\/g, '/');
    if (rel.includes('/') && /(^|\/)(validate[\w-]*\.mjs|[\w-]+\.test\.mjs)$/.test(rel)) p.push(`validator-named file inside a track directory: ${rel}`);
  }
  return p;
}

// The six status labels must never grant verification, runtime change or public release.
export function checkStatuses(where, st) {
  const p = [];
  if (!st) return [`${where}: missing status labels`];
  for (const k of LABELS) if (!(k in st)) p.push(`${where}: missing status label ${k}`);
  if (!no(st.SOURCE_VERIFIED)) p.push(`${where}: SOURCE_VERIFIED must be NO`);
  if (!no(st.RUNTIME_CHANGE_AUTHORIZED)) p.push(`${where}: RUNTIME_CHANGE_AUTHORIZED must be NO`);
  if (!no(st.PUBLIC_RELEASE_ALLOWED)) p.push(`${where}: PUBLIC_RELEASE_ALLOWED must be NO`);
  return p;
}

export function checkMajorStars(matrix, specs, underCompared) {
  const p = [];
  const ids = matrix.cells.map((c) => c.cellId);
  if (new Set(ids).size !== ids.length) p.push('major-stars: duplicate cellIds');
  if (matrix.summary.cellsInvestigated !== ids.length) p.push('major-stars: cellsInvestigated differs from cells');
  if (!same(tally(matrix.cells, (c) => c.comparisonResult), matrix.summary.packetComparedCellsByResult)) p.push('major-stars: packetComparedCellsByResult differs from cells');
  for (const c of matrix.cells) {
    if (!RESULTS.has(c.comparisonResult)) p.push(`major-stars: ${c.cellId} invalid comparisonResult ${c.comparisonResult}`);
    if (underCompared && !underCompared.has(c.cellId)) p.push(`major-stars: ${c.cellId} is not an under-compared cell`);
    p.push(...checkStatuses(`major-stars cell ${c.cellId}`, c.statusLabels));
  }
  const cellSet = new Set(ids);
  for (const s of specs.specs) {
    if (s.runtimeAuthorization !== 'NONE') p.push(`spec ${s.specId}: runtimeAuthorization must be NONE`);
    if (!cellSet.has(s.cellId)) p.push(`spec ${s.specId}: unknown cell ${s.cellId}`);
    p.push(...checkStatuses(`spec ${s.specId}`, s.status));
  }
  return p;
}

export function checkConflicts(dossier) {
  const p = [];
  const ids = dossier.topics.map((t) => t.id);
  if (new Set(ids).size !== ids.length) p.push('source-conflicts: duplicate topic ids');
  for (const t of dossier.topics) p.push(...checkStatuses(`conflict ${t.id}`, t.statuses));
  return p;
}

export function checkSourceReview(audit, dossiers, examples) {
  const p = [];
  const current = audit.stars.flatMap((s) => s.statements).filter((x) => x.storeStatus !== 'REMOVED');
  if (audit.stars.length !== 14) p.push(`legacy audit: expected 14 major stars, got ${audit.stars.length}`);
  if (current.length !== audit.totals.statements) p.push('legacy audit: statement total differs from statements');
  const all = audit.stars.flatMap((s) => s.statements);
  if (all.filter((x) => x.storeStatus === 'REMOVED').length !== audit.totals.historicalRemovedStatements) p.push('legacy audit: historicalRemovedStatements differs from REMOVED statements');
  const served = current.filter((x) => x.apiExposure === 'SERVED_BY_API');
  if (!same(tally(served, (x) => x.classification), audit.totals.servedByApiOnly)) p.push('legacy audit: servedByApiOnly differs from SERVED_BY_API statements');
  for (const x of current) if (x.classification === 'SOURCE_SUPPORTED' && (x.missingConditions || []).length) p.push(`legacy audit: ${x.statementId} is SOURCE_SUPPORTED but lists missing conditions`);
  if (!same(tally(current, (x) => x.classification), audit.totals.byClassification)) p.push('legacy audit: byClassification differs from statements');
  for (const x of current) {
    if (!CLASSES.has(x.classification)) p.push(`legacy audit: ${x.statementId} invalid class ${x.classification}`);
    if (x.classification !== 'LEGACY_UNATTRIBUTED' && !(x.locators || []).length) p.push(`legacy audit: ${x.statementId} classified without a locator`);
  }
  for (const d of dossiers.dossiers) {
    const t = d.tally || {};
    if ((t.MET || 0) + (t.PARTLY || 0) + (t.NOT_MET || 0) + (t.N_A || 0) !== 10) p.push(`dossier ${d.packId}: tally does not sum to 10 criteria`);
    if (d.status !== 'BLOCKED' && (t.PARTLY || t.NOT_MET)) p.push(`dossier ${d.packId}: not BLOCKED although criteria are unmet`);
  }
  for (const e of examples.examples) {
    if (e.engineUsed !== false) p.push(`example ${e.exampleId}: engineUsed must be false`);
    if (e.golden !== false) p.push(`example ${e.exampleId}: golden must be false`);
    if (!e.derivationFromSourceRule) p.push(`example ${e.exampleId}: missing derivation from the source rule`);
  }
  return p;
}

// Key figures stated in FINAL_ASSESSMENT.md must match the data.
export function checkFinalFigures(text, figures) {
  return Object.entries(figures).filter(([, v]) => !text.includes(v)).map(([k, v]) => `FINAL_ASSESSMENT: missing or changed figure ${k} (expected text "${v}")`);
}

export function checkIndexInvariant(metrics) {
  const want = { persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, indexedCells: 168, comparedCellsIncludingDisputed: 41 };
  return Object.entries(want).filter(([k, v]) => metrics[k] !== v).map(([k, v]) => `index metric ${k} is ${metrics[k]}, expected ${v} (this packet adds no canonical records)`);
}

export function underComparedCells(index) {
  return new Set(index.cells.filter((c) => !c.researchStatesObserved.some((s) => ['COMPARED', 'CONFLICTING'].includes(s))).map((c) => c.cellId));
}

export function validateWave31(dir = DIR) {
  const J = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const problems = checkFiles(dir, listFiles(dir));
  if (problems.some((x) => x.startsWith('missing') || x.startsWith('invalid JSON'))) return problems;
  const idxPath = 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json';
  if (!fs.existsSync(idxPath)) return [...problems, `canonical index not found: ${idxPath}`];
  const index = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
  problems.push(...checkMajorStars(J('major-stars/MAJOR_STAR_COMPARISON_MATRIX.json'), J('major-stars/CONDITIONAL_INTERPRETATION_SPECS.json'), index && underComparedCells(index)));
  problems.push(...checkConflicts(J('source-conflicts/CONFLICT_DOSSIER.json')));
  problems.push(...checkSourceReview(J('source-review/LEGACY_MEANING_AUDIT.json'), J('source-review/SOURCE_REVIEW_DOSSIERS.json'), J('source-review/EXAMPLE_PROPOSALS.json')));
  problems.push(...checkIndexInvariant(index.metrics));
  const m = J('major-stars/MAJOR_STAR_COMPARISON_MATRIX.json'), a = J('source-review/LEGACY_MEANING_AUDIT.json'), r = m.summary.packetComparedCellsByResult;
  problems.push(...checkFinalFigures(fs.readFileSync(path.join(dir, 'integration/FINAL_ASSESSMENT.md'), 'utf8'), {
    cells: `${m.cells.length} cells: ${r.AGREE || 0} AGREE, ${r.CONDITIONAL || 0} CONDITIONAL, ${r.CONFLICT || 0} CONFLICT`,
    statements: `${a.totals.statements} current statements`, canonical: `${index.metrics.comparedCellsIncludingDisputed}, unchanged`,
  }));
  const builder = path.join(dir, 'source-review/example-builder.mjs');
  if (fs.existsSync(builder)) { const run = spawnSync(process.execPath, [builder, '--check'], { encoding: 'utf8' }); if (run.status !== 0) problems.push(`example-builder --check failed: ${(run.stderr || run.stdout).slice(0, 300)}`); }
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = validateWave31();
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  console.log('knowledge-wave-3-1 packet checks PASSED');
}
