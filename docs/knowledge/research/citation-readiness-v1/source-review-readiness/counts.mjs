#!/usr/bin/env node
// Read-only re-derivation for source-review-readiness/READINESS.json (Agent C3).
// Writes nothing. Exit 0 when every check passes, 1 otherwise.
// Usage (repo root): node docs/knowledge/research/citation-readiness-v1/source-review-readiness/counts.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RES = path.resolve(HERE, '..', '..');
const rd = (p) => fs.readFileSync(path.join(RES, p), 'utf8').replace(/\r\n/g, '\n');
const J = (p) => JSON.parse(rd(p));
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const problems = [];
const ok = (cond, msg) => { if (!cond) problems.push(msg); };

const R = JSON.parse(fs.readFileSync(path.join(HERE, 'READINESS.json'), 'utf8'));
const MD = fs.readFileSync(path.join(HERE, 'READINESS.md'), 'utf8');
const OUT0 = JSON.stringify(R) + MD + fs.readFileSync(path.join(HERE, 'README.md'), 'utf8');

// 1. input hashes
for (const [k, v] of Object.entries(R.inputs)) ok(sha(rd(v.path)) === v.sha256LF, `input hash changed: ${k}`);

const cand = J('knowledge-wave-3/temporal/SOURCE_REVIEW_CANDIDATES.json');
const doss = J('knowledge-wave-3-1/source-review/SOURCE_REVIEW_DOSSIERS.json');
const v3 = J('source-reproducibility-v3/source-review-update/CANDIDATE_REASSESSMENT.json');
const idx = J('source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json');
const exProp = J('knowledge-wave-3-1/source-review/EXAMPLE_PROPOSALS.json');

// 2. recorded gates equal the frozen values (Wave 3 finalScores, v3 currentScores, Wave 3.1 wave31Score)
const frozen = [...cand.candidates, ...cand.newCandidates];
ok(frozen.length === 19 && R.candidates.length === 19, 'expected 19 candidates');
const byId = Object.fromEntries(R.candidates.map((c) => [c.id, c]));
for (const f of frozen) {
  const c = byId[f.id];
  if (!c) { problems.push('missing ' + f.id); continue; }
  ok(JSON.stringify(c.recordedGates.finalScores) === JSON.stringify(f.finalScores), `${f.id}: finalScores differ`);
  ok(JSON.stringify(c.recordedGates.finalTally) === JSON.stringify(f.finalTally), `${f.id}: tally differs`);
  ok(c.recordedGates.eligible === false && f.eligible === false, `${f.id}: eligibility`);
  f.finalScores.forEach((s, i) => ok(c.gates['c' + (i + 1)].recorded === s, `${f.id}: c${i + 1} gate differs`));
  const v = v3.candidates.find((x) => x.id === f.id);
  ok(v && JSON.stringify(Object.values(v.currentScores)) === JSON.stringify(f.finalScores), `${f.id}: v3 currentScores differ`);
  const d = doss.dossiers.find((x) => x.candidateRef === f.id);
  if (d) ok(JSON.stringify(d.criteria.map((x) => x.wave31Score)) === JSON.stringify(f.finalScores), `${f.id}: wave31 differs`);
  // every unmet gate names an act and a role; N_A/MET gates carry none
  for (const [k, g] of Object.entries(c.gates)) {
    const unmet = g.recorded === 'PARTLY' || g.recorded === 'NOT_MET';
    ok(g.unmet === unmet, `${f.id} ${k}: unmet flag`);
    if (unmet) ok(g.work && g.work.who && g.work.act && g.states.length > 0, `${f.id} ${k}: unmet gate lacks work/who/states`);
    else ok(g.work === null && g.states.length === 0, `${f.id} ${k}: N_A gate carries work`);
    for (const s of g.states) ok(R.statusVocabulary.includes(s) && s !== 'RELEASE_AUTHORIZED' && s !== 'ENGINEERING_READY', `${f.id} ${k}: bad state ${s}`);
  }
  ok(c.eligible === false && c.releaseAuthorized === 'NO' && c.engineeringReady === false, `${f.id}: eligibility/release flags`);
  ok(c.examples.count === 0 || /NOT_A_CRITERION_9_DESIGN/.test(c.examples.criterion9Status), `${f.id}: example status`);
}

// 3. committed governing Qing lines re-derived from EXCERPT_INDEX ranges
function committed(spec) {
  const m = spec.match(/^(WS[123]):(\d+)(?:-(\d+))?$/);
  if (!m) return null;
  const ranges = idx.revisions[m[1]].ranges || [];
  for (let n = +m[2]; n <= +(m[3] || m[2]); n++) {
    if (!ranges.some((r) => { const [a, b] = r.lines.split('-').map(Number); return n >= a && n <= b; })) return false;
  }
  return true;
}
let listed = 0, comm = 0;
for (const v of v3.candidates) for (const g of v.agentEExcerpts.governingQingLines) {
  listed++; const c = committed(g.line); if (c) comm++;
  ok(c === g.committed, `${v.id} ${g.line}: committed flag disagrees with index`);
  const mine = byId[v.id].governingQingLinesV3.find((x) => x.line === g.line);
  ok(mine && mine.rederivedCommitted === c, `${v.id} ${g.line}: READINESS flag`);
}
ok(listed === 25 && comm === 10, `governing Qing lines ${comm}/${listed}, expected 10/25`);
for (const c of R.candidates) for (const p of c.governingPassages) if (p.pin) {
  const want = committed(p.pin.line) ? 'REPO_EXCERPT_PINNED' : 'PINNED_REVISION_REFETCHABLE_NOT_IN_REPO';
  ok(p.availability === want, `${c.id} ${p.pin.line}: availability ${p.availability}`);
}

// 4. example proposal counts for Wave 3.1 packs
for (const d of doss.dossiers) {
  const n = exProp.examples.filter((e) => e.packId === d.packId).length;
  ok(byId[d.candidateRef].examples.count === n, `${d.candidateRef}: example count ${n}`);
}

// 5. stored counts
const C = R.counts;
const calc = {
  candidates: 19,
  eligible: R.candidates.filter((c) => c.eligible).length,
  anyCriterionMet: R.candidates.filter((c) => c.recordedGates.finalScores.includes('MET')).length,
  c7NotMet: R.candidates.filter((c) => c.gates.c7.recorded === 'NOT_MET').length,
  c9NotMet: R.candidates.filter((c) => c.gates.c9.recorded === 'NOT_MET').length,
  c8Partly: R.candidates.filter((c) => c.gates.c8.recorded === 'PARTLY').length,
  unmetGates: R.candidates.reduce((n, c) => n + Object.values(c.gates).filter((g) => g.unmet).length, 0),
  naGates: R.candidates.reduce((n, c) => n + Object.values(c.gates).filter((g) => g.recorded === 'N_A').length, 0),
  governingQingLinesListedV3: listed,
  governingQingLinesCommittedRederived: comm,
  governingQingLinesV3Disagreements: 0,
  candidatesWithExampleProposals: R.candidates.filter((c) => c.examples.count > 0).length,
  exampleProposals: R.candidates.reduce((n, c) => n + c.examples.count, 0),
  criterion9Designs: 0,
  releaseAuthorized: 0,
  engineeringReady: 0,
};
for (const [k, v] of Object.entries(calc)) ok(C[k] === v, `count ${k}: stored ${C[k]} vs ${v}`);
ok(calc.eligible === 0 && calc.anyCriterionMet === 0 && calc.unmetGates + calc.naGates === 190, 'gate totals');

// 6. groups reference real ids; next batch is a subset of the closest group
const ids = new Set(R.candidates.map((c) => c.id));
for (const [g, v] of Object.entries(R.groups)) for (const id of v.ids) ok(ids.has(id), `group ${g}: unknown ${id}`);
for (const c of R.candidates) {
  ok(/EV-NAJ-SECONDARY-USE/.test(c.gates.c8.work.act) && /EV-WS1-RENDER/.test(c.gates.c8.work.act) && c.gates.c8.states.includes('EVIDENCE_AVAILABLE') && c.gates.c8.recorded === 'PARTLY', `${c.id}: c8 must cite C2 evidence and stay PARTLY`);
}
ok(!/never inspected/.test(OUT0), 'stale rights wording');
ok(typeof R.groups.proposedNextBatch.selectionRule === 'string' && R.groups.proposedNextBatch.disclosures.length > 0, 'next batch needs rule and disclosures');
ok(R.groups.blockedByUsagePermissions.ids.length === 19, 'permissions group must cover all 19 (c8 PARTLY)');
ok(R.groups.proposedNextBatch.ids.every((id) => R.groups.closestToReviewable.ids.includes(id)), 'next batch not in closest group');
ok(R.groups.proposedNextBatch.ids.every((id) => byId[id].governingQingLinesV3.every((g) => g.rederivedCommitted)), 'next batch has an uncommitted governing line');
const unc = R.candidates.filter((c) => c.governingPassages.some((p) => p.availability === 'PINNED_REVISION_REFETCHABLE_NOT_IN_REPO')).map((c) => c.id);
ok(JSON.stringify(unc) === JSON.stringify(R.groups.blockedByUsagePermissions.uncommittedQingGoverningLines), 'uncommitted list');

// 7. no protected or source passage text: no 6-char CJK run of our outputs occurs in a source text
const OUT = JSON.stringify(R) + MD + fs.readFileSync(path.join(HERE, 'README.md'), 'utf8');
const CJK = /[㐀-鿿豈-﫿]+/g;
const grams = new Set();
for (const run of OUT.match(CJK) || []) for (let i = 0; i + 6 <= run.length; i++) grams.add(run.slice(i, i + 6));
const sources = [
  'source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt',
  'source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt',
  'juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
  'juan2-palace/foundational-single-star-packet/derived-juan2.txt',
  ...fs.readdirSync(path.join(RES, 'knowledge-wave-2/w1-transcriptions')).map((f) => 'knowledge-wave-2/w1-transcriptions/' + f),
];
const packTexts = cand.packs.flatMap((p) => (p.governingText || []).map((g) => g.text)).join('\n');
const strip = (s) => (s.match(CJK) || []).join('');
for (const src of [...sources.map((s) => strip(rd(s))), strip(packTexts)]) for (const g of grams) ok(!src.includes(g), `source text run in outputs: ${g.length} chars`);
ok(!/[㐀-鿿]{12,}/.test(OUT), 'CJK run of 12+ characters in outputs');
ok(!/"(SOURCE_VERIFIED|RELEASE_AUTHORIZED)"\s*:\s*(true|"YES")/.test(OUT), 'forbidden positive status');

const report = { counts: calc, cjk6grams: grams.size, problems };
console.log(JSON.stringify(report, null, 2));
process.exit(problems.length ? 1 : 0);
