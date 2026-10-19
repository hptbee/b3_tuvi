// Read-only integrity checks for the source-reproducibility-v1 research addendum. Writes nothing.
// Run from the repository root: node docs/knowledge/research/source-reproducibility-v1/validate-source-reproducibility.mjs
// Structure, licensing and invariant checks only; these checks do not verify any source.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

export const DIR = 'docs/knowledge/research/source-reproducibility-v1';
export const STATES = new Set(['REPRODUCIBLE_IN_REPO_EXACT', 'REPRODUCIBLE_IN_REPO_VARIANT', 'SCRATCH_ONLY_HASHED', 'SOURCE_REVISION_PINNED', 'UNRECOVERABLE', 'LOCATOR_ERROR']);
export const REQUIRED = ['README.md', 'CONTRACT.md', 'SCRATCH_ROW_INVENTORY.json', 'SOURCE_REFERENCE_REGISTRY.json', 'SOURCE_CORRECTIONS.json', 'SOURCE_REVIEW_BLOCKERS.json', 'R10_REEXAMINATION.json', 'HUMAN_VERIFICATION_REQUESTS.json', 'counts.mjs'];
export const SCRATCH_ROW_COUNT = 111; // knowledge-wave-3-1/major-stars/README.md:16

export function checkFiles(dir) {
  const p = [];
  for (const r of REQUIRED) if (!fs.existsSync(path.join(dir, r))) p.push(`missing required file: ${r}`);
  for (const f of fs.readdirSync(dir)) {
    const buf = fs.readFileSync(path.join(dir, f)), s = buf.toString('utf8');
    if (buf.includes(13)) p.push(`CR line ending: ${f}`);
    if (f.endsWith('.json')) { try { JSON.parse(s); } catch { p.push(`invalid JSON: ${f}`); } }
    if (!f.endsWith('.mjs') && /SOURCE_VERIFIED"\s*:\s*(true|"YES")|:\s*"SOURCE_VERIFIED"|"expertVerified"\s*:\s*true|"humanVerified"\s*:\s*true/.test(s)) p.push(`verification claimed in ${f}`);
  }
  return p;
}

export function checkInventory(inv, registry, matrix) {
  const p = [];
  const ids = inv.rows.map((r) => r.rowId);
  if (ids.length !== SCRATCH_ROW_COUNT || new Set(ids).size !== SCRATCH_ROW_COUNT) p.push(`inventory: expected ${SCRATCH_ROW_COUNT} unique rows, got ${ids.length}/${new Set(ids).size}`);
  const cells = new Map((matrix?.cells || []).map((c) => [c.cellId, c]));
  if (matrix) for (const r of inv.rows) {
    const m = /^comparisonEvidence\[(\d+)\]$/.exec(r.matrixRef?.field || '');
    if (!m || !cells.get(r.matrixRef.cellId)?.comparisonEvidence?.[Number(m[1])]) p.push(`inventory: ${r.rowId} does not resolve to an evidence entry of the Wave 3.1 matrix`);
  }
  const sources = new Set(registry.sources.map((s) => s.id || s.sourceId));
  for (const r of inv.rows) {
    if (!STATES.has(r.state)) p.push(`inventory: ${r.rowId} invalid state ${r.state}`);
    if (!sources.has(r.sourceRegistryId)) p.push(`inventory: ${r.rowId} references unknown source ${r.sourceRegistryId}`);
    if (!/^[0-9a-f]{64}$/.test(String(r.quoteSha256))) p.push(`inventory: ${r.rowId} lacks a sha256 quote hash`);
    // T1 is copyrighted: its quotes stay withheld; only the hash is kept.
    if (r.witness === 'T1' && r.quote !== null) p.push(`inventory: ${r.rowId} carries T1 quote text`);
    if (r.state.startsWith('REPRODUCIBLE_IN_REPO') && !r.repoReproduction) p.push(`inventory: ${r.rowId} claims repo reproduction without a reference`);
  }
  return p;
}

export function checkOutcomes(r10, blockers, requests) {
  const p = [];
  if (r10.outcome !== 'OPEN') p.push(`R10: outcome must stay OPEN unless the evidence resolves it (got ${r10.outcome})`);
  if (!/^BLOCKED/.test(String(blockers.overall))) p.push('Source Review: overall state must stay BLOCKED');
  for (const c of blockers.candidates || []) if (c.eligible === true || /ELIGIBLE/.test(String(c.status || '')) && !/NOT/.test(String(c.status))) p.push(`Source Review: ${c.candidateRef || c.packId} marked eligible`);
  const hw = requests.requests.map((x) => x.id || x.requestId);
  if (new Set(hw).size !== hw.length) p.push('human verification: duplicate request ids');
  return p;
}

export function checkIndexInvariant(metrics) {
  const want = { persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, comparedCellsIncludingDisputed: 41 };
  return Object.entries(want).filter(([k, v]) => metrics[k] !== v).map(([k, v]) => `index metric ${k} is ${metrics[k]}, expected ${v} (this addendum adds no canonical records)`);
}

export function validateSourceReproducibility(dir = DIR) {
  const J = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const problems = checkFiles(dir);
  if (problems.some((x) => x.startsWith('missing') || x.startsWith('invalid JSON'))) return problems;
  problems.push(...checkInventory(J('SCRATCH_ROW_INVENTORY.json'), J('SOURCE_REFERENCE_REGISTRY.json'), JSON.parse(fs.readFileSync('docs/knowledge/research/knowledge-wave-3-1/major-stars/MAJOR_STAR_COMPARISON_MATRIX.json', 'utf8'))));
  problems.push(...checkOutcomes(J('R10_REEXAMINATION.json'), J('SOURCE_REVIEW_BLOCKERS.json'), J('HUMAN_VERIFICATION_REQUESTS.json')));
  const idx = 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json';
  if (!fs.existsSync(idx)) problems.push(`canonical index not found: ${idx}`);
  else problems.push(...checkIndexInvariant(JSON.parse(fs.readFileSync(idx, 'utf8')).metrics));
  const run = spawnSync(process.execPath, [path.join(dir, 'counts.mjs')], { encoding: 'utf8' });
  if (run.status !== 0) problems.push(`counts.mjs failed: ${(run.stderr || run.stdout).slice(0, 300)}`);
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = validateSourceReproducibility();
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  console.log('source-reproducibility-v1 checks PASSED');
}
