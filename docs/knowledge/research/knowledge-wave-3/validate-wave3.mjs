// Read-only integrity checks for the knowledge-wave-3 research packet. Writes nothing.
// Run from the repository root: node docs/knowledge/research/knowledge-wave-3/validate-wave3.mjs
// These checks cover structure, identities, counts and invariants. They do not approve source semantics.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export const DIR = 'docs/knowledge/research/knowledge-wave-3';
const W2 = 'docs/knowledge/research/knowledge-wave-2';
export const EVIDENCE_CLASSES = new Set(['EXACT_NAMED', 'SAME_CONFIGURATION_OTHER_NAME', 'PARTIAL_CONDITION', 'SOURCE_VARIANT', 'RELATED_DIFFERENT_SEMANTICS', 'MODERN_CONVENTION_ONLY', 'VIETNAMESE_AUTHORED_ONLY', 'NOT_FOUND', 'UNRESOLVED']);
export const GAP_LABELS = new Set(['RESOLVED', 'MATERIAL_EVIDENCE_GAIN', 'NARROWED', 'HUMAN_VERIFICATION_REQUIRED', 'ACCESS_BLOCKED', 'CODEX_HANDOFF', 'STILL_OPEN']);
export const REQUIRED = ['README.md', 'formation/README.md', 'supporting/README.md', 'temporal/README.md',
  'formation/FORMATION_ADJUDICATION.json', 'formation/OBSERVATION_TRIAGE.json', 'formation/PREDICATE_SPECIFICATIONS.json',
  'supporting/SUPPORTING_STAR_SEMANTICS.json', 'supporting/coverage-model.example.json',
  'temporal/TEMPORAL_MATRIX.json', 'temporal/SOURCE_REVIEW_CANDIDATES.json',
  'integration/CROSS_DOMAIN_CONFLICT_REGISTER.json', 'integration/GAP_PROGRESS.json', 'integration/FINAL_ASSESSMENT.md'];

const tally = (arr, f) => arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {});
const sameCounts = (a, b) => JSON.stringify(Object.entries(a || {}).sort()) === JSON.stringify(Object.entries(b || {}).sort());

export function listFiles(dir) {
  const out = [];
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f); else out.push(f); } })(dir);
  return out;
}

export function checkFiles(dir, files) {
  const p = [];
  for (const r of REQUIRED) if (!fs.existsSync(path.join(dir, r))) p.push(`missing required file: ${r}`);
  for (const f of files) {
    const buf = fs.readFileSync(f);
    if (buf.includes(13)) p.push(`CR line ending: ${f}`);
    const s = buf.toString('utf8');
    if (f.endsWith('.json')) { try { JSON.parse(s); } catch (e) { p.push(`invalid JSON: ${f}`); } }
    if (!f.endsWith('.mjs') && /"expertVerified"\s*:\s*true/.test(s)) p.push(`expertVerified true: ${f}`);
  }
  return p;
}

export function checkFormation(adj, triage, specs, wave2Ids) {
  const p = [];
  const ids = adj.entries.map((e) => e.combinationId);
  if (ids.length !== 63 || new Set(ids).size !== 63) p.push(`adjudication: expected 63 unique combinationIds, got ${ids.length}/${new Set(ids).size}`);
  if (wave2Ids && JSON.stringify([...ids].sort()) !== JSON.stringify([...wave2Ids].sort())) p.push('adjudication: combinationIds differ from wave-2 FORMATION_EVIDENCE_DELTA');
  for (const e of adj.entries) if (!EVIDENCE_CLASSES.has(e.evidenceClass?.title)) p.push(`adjudication: ${e.combinationId} has invalid evidence class ${e.evidenceClass?.title}`);
  const tids = triage.entries.map((o) => o.id);
  if (tids.length !== 167 || new Set(tids).size !== 167) p.push(`triage: expected 167 unique ids, got ${tids.length}/${new Set(tids).size}`);
  if (!sameCounts(tally(triage.entries, (o) => o.category), triage.counts.byCategory)) p.push('triage: stated byCategory counts differ from entries');
  if (!sameCounts(tally(triage.entries, (o) => o.priority), triage.counts.byPriority)) p.push('triage: stated byPriority counts differ from entries');
  const tset = new Set(tids);
  for (const e of adj.entries) for (const o of e.observationIds || []) if (!tset.has(o)) p.push(`adjudication: ${e.combinationId} references unknown observation ${o}`);
  const idset = new Set(ids);
  for (const s of specs.specs) {
    if (s.status !== 'PROPOSAL' || s.notRuntimeAuthorization !== true) p.push(`spec ${s.specId}: must be PROPOSAL with notRuntimeAuthorization true`);
    if (!idset.has(String(s.formation).match(/^combo_\d+/)?.[0])) p.push(`spec ${s.specId}: unknown formation ${s.formation}`);
  }
  return p;
}

export function checkSupporting(example) {
  return example.EXAMPLE_ONLY === true ? [] : ['coverage-model.example.json must carry EXAMPLE_ONLY: true'];
}

export function checkTemporal(matrix, wave2Text) {
  const p = [];
  for (const kind of ['calculation', 'interpretation']) {
    const rows = matrix.rows.filter((r) => r.kind === kind);
    if (!sameCounts(tally(rows, (r) => r.profile), matrix.counts[kind])) p.push(`temporal: ${kind} counts by profile differ from rows`);
  }
  if (wave2Text != null) for (const r of matrix.rows) if (r.wave2Row && !new RegExp(`^\\| ${r.wave2Row} `, 'm').test(wave2Text)) p.push(`temporal: ${r.id} references unknown wave-2 row ${r.wave2Row}`);
  return p;
}

export function checkSourceReview(sr) {
  const p = [];
  for (const c of [...sr.candidates, ...(sr.newCandidates || [])]) {
    const t = tally(c.finalScores, (x) => x);
    const want = { MET: t.MET || 0, PARTLY: t.PARTLY || 0, NOT_MET: t.NOT_MET || 0, N_A: t.N_A || 0 };
    if (c.finalScores.length !== 10) p.push(`source review ${c.id}: expected 10 criterion scores`);
    if (!sameCounts(want, c.finalTally)) p.push(`source review ${c.id}: finalTally differs from finalScores`);
    const allowed = c.finalScores.every((x) => x === 'MET' || x === 'N_A');
    if (c.eligible && !allowed) p.push(`source review ${c.id}: eligible although a criterion is not MET`);
  }
  for (const pk of sr.packs) for (const ex of pk.proposedExamples || pk.examples || []) if (/golden/i.test(String(ex.status || '')) || ex.golden === true) p.push(`pack ${pk.packId}: example ${ex.id} marked golden`);
  return p;
}

export function checkIntegration(register, gaps, wave2GapIds) {
  const p = [];
  const rid = register.items.map((x) => x.id);
  if (new Set(rid).size !== rid.length) p.push('register: duplicate item ids');
  if (register.counts.items !== rid.length) p.push('register: stated item count differs');
  if (!sameCounts(tally(register.items, (x) => x.state), register.counts.byState)) p.push('register: byState counts differ from items');
  const g = gaps.gaps;
  if (g.length !== 94 || new Set(g.map((x) => x.gapId)).size !== 94) p.push('gap progress: expected 94 unique gaps');
  if (wave2GapIds && JSON.stringify(g.map((x) => x.gapId)) !== JSON.stringify(wave2GapIds)) p.push('gap progress: gap ids or order differ from wave 2');
  for (const x of g) if (!GAP_LABELS.has(x.wave3Contribution)) p.push(`gap progress: ${x.gapId} invalid label ${x.wave3Contribution}`);
  if (!sameCounts(tally(g, (x) => x.wave3Contribution), gaps.counts.byWave3Contribution)) p.push('gap progress: byWave3Contribution counts differ');
  return p;
}

export function checkIndexInvariant(metrics) {
  const want = { persistedRecords: 187, contextualCells: 167, locatedOnlyCells: 1, indexedCells: 168 };
  return Object.entries(want).filter(([k, v]) => metrics[k] !== v).map(([k, v]) => `index metric ${k} is ${metrics[k]}, expected ${v} (wave 3 adds no records)`);
}

export function validateWave3(dir = DIR) {
  const J = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const problems = checkFiles(dir, listFiles(dir));
  if (problems.some((x) => x.startsWith('missing') || x.startsWith('invalid JSON'))) return problems;
  const w2 = (f) => (fs.existsSync(`${W2}/${f}`) ? fs.readFileSync(`${W2}/${f}`, 'utf8') : null);
  const delta = w2('FORMATION_EVIDENCE_DELTA.json'), gapDelta = w2('GAP_CLOSURE_DELTA.json');
  problems.push(...checkFormation(J('formation/FORMATION_ADJUDICATION.json'), J('formation/OBSERVATION_TRIAGE.json'), J('formation/PREDICATE_SPECIFICATIONS.json'), delta && JSON.parse(delta).entries.map((e) => e.combinationId)));
  problems.push(...checkSupporting(J('supporting/coverage-model.example.json')));
  problems.push(...checkTemporal(J('temporal/TEMPORAL_MATRIX.json'), w2('TEMPORAL_INTERPRETATION_RESEARCH.md')));
  problems.push(...checkSourceReview(J('temporal/SOURCE_REVIEW_CANDIDATES.json')));
  problems.push(...checkIntegration(J('integration/CROSS_DOMAIN_CONFLICT_REGISTER.json'), J('integration/GAP_PROGRESS.json'), gapDelta && JSON.parse(gapDelta).gaps.map((x) => x.gapId)));
  const idx = 'docs/knowledge/research/KNOWLEDGE_RECORD_INDEX.json';
  if (fs.existsSync(idx)) problems.push(...checkIndexInvariant(JSON.parse(fs.readFileSync(idx, 'utf8')).metrics));
  return problems;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = validateWave3();
  if (problems.length) { for (const x of problems) console.error(`FAIL ${x}`); process.exit(1); }
  console.log('knowledge-wave-3 packet checks PASSED');
}
