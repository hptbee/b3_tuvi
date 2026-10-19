// Read-only self-check for tuhoa-nham-review (R7). Writes nothing. Exit 0 = pass, 1 = problems.
// Usage: node docs/knowledge/research/human-review-preparation-v1/tuhoa-nham-review/counts.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const HERE = dirname(fileURLToPath(import.meta.url));
const RESEARCH = resolve(HERE, '..', '..'); // docs/knowledge/research
const REPO = resolve(RESEARCH, '..', '..', '..');
const problems = [];
const fail = (m) => problems.push(m);
const readLF = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const sha = (p) => createHash('sha256').update(readLF(p), 'utf8').digest('hex');

const dossier = JSON.parse(readFileSync(join(HERE, 'DOSSIER.json'), 'utf8'));
const readiness = JSON.parse(readLF(join(RESEARCH, 'citation-readiness-v1/source-review-readiness/READINESS.json')));
const cand = readiness.candidates.find((c) => c.id === 'tuhoa_nham');
if (!cand) fail('tuhoa_nham missing from READINESS.json');

const GATES = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10'];
const VOCAB = ['RESEARCH_PREPARED', 'OWNER_DECISION_PENDING', 'HUMAN_REVIEW_PENDING', 'PANEL_DECISION_PENDING', 'INDEPENDENT_CASE_DESIGN_PENDING', 'RIGHTS_PENDING', 'ENGINEERING_PENDING'];
const NEVER = ['SOURCE_VERIFIED', 'HUMAN_VERIFIED', 'EXPERT_APPROVED', 'RELEASE_AUTHORIZED'];

// 1. Recorded gates are copied unchanged from READINESS.json.
if (cand) {
  for (const g of GATES) {
    const d = dossier.gates[g]; const r = cand.gates[g];
    if (!d) { fail(`gate ${g} missing`); continue; }
    if (d.recorded !== r.recorded) fail(`${g} recorded ${d.recorded} != READINESS ${r.recorded}`);
    if (d.unmet !== r.unmet) fail(`${g} unmet flag differs`);
    if (!isDeepStrictEqual(d.recordedStates, r.states)) fail(`${g} recordedStates differ`);
    if (!isDeepStrictEqual(d.recordedWork, r.work)) fail(`${g} recordedWork differs`);
    if (d.recorded === 'MET') fail(`${g} is MET`);
    if (d.changedHere !== false) fail(`${g} changedHere must be false`);
    for (const s of d.preparationStates) if (!VOCAB.includes(s)) fail(`${g} state ${s} not in contract vocabulary`);
    if (d.unmet && d.preparationStates.length === 0) fail(`${g} unmet without a pending state`);
    if (!d.unmet && d.preparationStates.length) fail(`${g} N_A gate carries states`);
  }
  if (!isDeepStrictEqual(dossier.recordedGates.finalScores, cand.recordedGates.finalScores)) fail('finalScores differ');
  if (!isDeepStrictEqual(dossier.recordedGates.finalTally, cand.recordedGates.finalTally)) fail('finalTally differs');
  if (!isDeepStrictEqual(dossier.recordedGates.unmetGates, cand.unmetGates)) fail('unmetGates differ');
  if (dossier.gates.c7.recorded !== 'NOT_MET' || dossier.gates.c9.recorded !== 'NOT_MET') fail('c7/c9 must stay NOT_MET');
}

// 2. Eligibility and states.
if (dossier.recordedGates.eligible !== false || dossier.states.eligible !== false) fail('candidate must be ineligible');
if (dossier.states.eligibleCandidatesOverall !== 0) fail('overall eligibility must stay 0');
for (const s of dossier.states.candidate) if (!VOCAB.includes(s)) fail(`candidate state ${s} not in vocabulary`);
for (const n of NEVER) if (dossier.states.candidate.includes(n)) fail(`forbidden state ${n}`);

// 3. Scenario properties are AI proposals, never cases.
if (dossier.scenarioProperties.label !== 'AI_PROPOSAL_NOT_C9') fail('scenarioProperties label');
for (const p of dossier.scenarioProperties.items) {
  if (p.label !== 'AI_PROPOSAL_NOT_C9') fail(`${p.id} not labelled AI_PROPOSAL_NOT_C9`);
  for (const k of ['birthInput', 'solarDate', 'lunarDate', 'expectedChart']) if (k in p) fail(`${p.id} carries ${k}`);
}

for (const p of dossier.scenarioProperties.items.filter((x) => x.kind === 'boundary')) {
  if (p.sourceDefinesThisBoundary !== 'NO') fail(`${p.id} sourceDefinesThisBoundary must be NO`);
}
for (const id of ['SP-BND-2', 'SP-BND-3', 'SP-BND-4']) {
  const p = dossier.scenarioProperties.items.find((x) => x.id === id);
  if (!p || p.partitionKind !== 'CONVENTION_PARTITION') fail(`${id} must be a CONVENTION_PARTITION`);
}
for (const q of dossier.panelQuestions) if (!/^PQ-NHAM-\d\d$/.test(q.id)) fail(`panel question id ${q.id}`);
const preText = JSON.stringify(dossier.c7Requirements.preconditions);
for (const id of ['HW-10.a', 'SA-14', 'TP-OP-01', 'TP-03', 'HW3-C-08']) if (!preText.includes(id)) fail(`c7 precondition ${id} missing`);
for (const id of ['PQ-NHAM-08', 'PQ-NHAM-09']) if (!/^OWNER/.test(dossier.panelQuestions.find((q) => q.id === id)?.routedTo || '')) fail(`${id} must route to OWNER`);

// 4. c7 form is blank: no invented decision.
for (const f of dossier.c7Requirements.fieldsToRecord) {
  if (f.field === 'doesNotAuthorize') continue;
  if (f.value !== null) fail(`c7 field ${f.field} is not blank`);
}

// 5. WS2 76-84 commit flags and hashes re-derived from the v3 excerpt index.
const idx = JSON.parse(readLF(join(RESEARCH, 'source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json')));
const committed = new Map();
for (const r of idx.revisions.WS2.ranges) {
  const [a, b] = r.lines.split('-').map(Number);
  for (let n = a; n <= b; n++) committed.set(n, a === b ? r.sha256 : 'RANGE');
}
for (const l of dossier.sources.witnesses[0].lines) {
  const c = committed.has(l.line);
  if (c !== l.committed) fail(`WS2:${l.line} committed flag ${l.committed} != index ${c}`);
  if (c && committed.get(l.line) !== 'RANGE' && committed.get(l.line) !== l.lineSha256) fail(`WS2:${l.line} sha256 differs from index`);
}
const nowCommitted = dossier.sources.witnesses[0].lines.filter((l) => l.committed).map((l) => l.line).join(',');
if (nowCommitted !== '76,78,80,82,84') fail(`committed WS2 lines ${nowCommitted}`);

// 6. Research input hashes (this packet's own CONTRACT.md is skipped: the Lead may edit it before the freeze).
for (const i of dossier.inputs) {
  if (i.path.includes('human-review-preparation-v1/')) continue;
  const got = sha(join(REPO, i.path));
  if (got !== i.sha256LF) fail(`input hash changed: ${i.path}`);
}

// 7. Directory hygiene: allowed files, LF, trailing newline, no forbidden names.
const ALLOWED = ['DOSSIER.json', 'DOSSIER.md', 'README.md', 'counts.mjs'];
for (const f of readdirSync(HERE)) {
  if (!ALLOWED.includes(f)) fail(`unexpected file ${f}`);
  if (/^validate.*\.mjs$/.test(f) || /\.test\.mjs$/.test(f)) fail(`forbidden file name ${f}`);
  const raw = readFileSync(join(HERE, f), 'utf8');
  if (raw.includes('\r')) fail(`${f} has CR`);
  if (!raw.endsWith('\n')) fail(`${f} lacks trailing newline`);
  for (const n of NEVER) if (new RegExp(`(status|state)["']?\\s*[:=]\\s*["']${n}`).test(raw)) fail(`${f} assigns ${n}`);
}

// 8. No Qing passage copied: no 8-character run of the committed WS2 76-84 excerpt lines appears in this directory.
const ex = readLF(join(RESEARCH, 'source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt')).split('\n');
const qing = [21, 23, 25, 27, 29].map((n) => ex[n - 1].replace(/[\s，。、]/g, ''));
for (const f of ALLOWED) {
  let raw; try { raw = readFileSync(join(HERE, f), 'utf8').replace(/[\s，。、]/g, ''); } catch { continue; }
  if (f === 'counts.mjs') continue;
  for (const q of qing) for (let k = 0; k + 8 <= q.length; k++) if (raw.includes(q.slice(k, k + 8))) { fail(`${f} contains an 8-char Qing run`); break; }
}

const summary = {
  gatesRecorded: GATES.map((g) => dossier.gates[g].recorded).join(' '),
  unmet: dossier.recordedGates.unmetGates.length,
  scenarioProperties: dossier.scenarioProperties.items.length,
  panelQuestions: dossier.panelQuestions.length,
  eligible: dossier.states.eligible,
  problems
};
console.log(JSON.stringify(summary, null, 2));
process.exit(problems.length ? 1 : 0);
