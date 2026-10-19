// Read-only self-check for the NC-01 dossier (R8). Writes nothing. Exit 0 = pass.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const research = join(here, '..', '..');
const read = (p) => readFileSync(p, 'utf8').replace(/\r/g, '');
const sha = (t) => createHash('sha256').update(t, 'utf8').digest('hex');
const problems = [];
const check = (ok, msg) => { if (!ok) problems.push(msg); };

const dossier = JSON.parse(read(join(here, 'DOSSIER.json')));
const readiness = JSON.parse(read(join(research, 'citation-readiness-v1/source-review-readiness/READINESS.json')));
const nc01 = readiness.candidates.find((c) => c.id === 'NC-01');
check(nc01, 'NC-01 missing from READINESS.json');

// 1. Recorded gate statuses and readiness acts equal READINESS.json, unchanged.
const ids = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10'];
check(JSON.stringify(Object.keys(dossier.gates)) === JSON.stringify(ids), 'gate ids are not c1..c10');
for (const g of ids) {
  check(dossier.gates[g]?.recorded === nc01.gates[g].recorded, `${g}: recorded ${dossier.gates[g]?.recorded} != READINESS ${nc01.gates[g].recorded}`);
  check(JSON.stringify(dossier.gates[g]?.readinessWork) === JSON.stringify(nc01.gates[g].work), `${g}: readinessWork differs from READINESS`);
  check(dossier.gates[g]?.recorded !== 'MET', `${g}: marked MET`);
}
check(JSON.stringify(dossier.recordedStatus.vector) === JSON.stringify(nc01.recordedGates.finalScores), 'recordedStatus.vector differs from READINESS finalScores');
check(JSON.stringify(dossier.recordedStatus.tally) === JSON.stringify(nc01.recordedGates.finalTally), 'tally differs');
check(JSON.stringify(dossier.unmetGates) === JSON.stringify(nc01.unmetGates), 'unmetGates differs');
check(dossier.recordedStatus.eligible === false && dossier.recordedStatus.releaseAuthorized === 'NO', 'eligibility/release flags');
check(!ids.some((g) => dossier.gates[g].recorded === 'N_A'), 'a gate was pre-marked N_A');

// 2. Every scenario property is an AI proposal, never a c9 case.
check(dossier.scenarioProperties.length > 0, 'no scenario properties');
for (const p of dossier.scenarioProperties) check(p.label === 'AI_PROPOSAL_NOT_C9', `${p.id}: label`);
check(dossier.existingResearcherProposals.count === nc01.examples.count, 'researcher proposal count differs');

// 3. States use only the contract vocabulary.
const vocab = ['RESEARCH_PREPARED', 'OWNER_DECISION_PENDING', 'HUMAN_REVIEW_PENDING', 'PANEL_DECISION_PENDING',
  'INDEPENDENT_CASE_DESIGN_PENDING', 'RIGHTS_PENDING', 'ENGINEERING_PENDING'];
check(vocab.includes(dossier.states.dossier), 'dossier state');
for (const s of dossier.states.open) check(vocab.includes(s), `state ${s}`);
for (const g of ids) for (const s of dossier.gates[g].dossierStates) check(vocab.includes(s.split(' ')[0]), `${g}: state ${s}`);
const forbidden = ['SOURCE_VERIFIED', 'HUMAN_VERIFIED', 'EXPERT_APPROVED', 'RELEASE_AUTHORIZED'];
const withoutNever = JSON.stringify({ ...dossier, states: { ...dossier.states, neverClaimed: [] }, caution: '' });
for (const f of forbidden) check(!withoutNever.includes(`"${f}"`), `forbidden state value ${f}`);

// 4. Governing-line hashes recomputed from the committed v3 excerpt and index.
const ex = read(join(research, 'source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt')).split('\n');
const lines = (a, b) => ex.slice(a - 1, b).join('\n');
const ev = dossier.evidence.find((e) => e.id === 'EV-Q1');
check(sha(lines(82, 84)) === ev.governingLinesSha256, 'governingLinesSha256 mismatch');
for (const l of ev.governingLines) if (l.lineSha256) check(sha(lines(l.excerptFileLine, l.excerptFileLine)) === l.lineSha256, `line ${l.ws2Line} hash`);
check(ex[76].includes('lines=173-179') && ex[76].includes('rev=1963110'), 'range header not at excerpt L77');
const index = JSON.parse(read(join(research, 'source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json')));
const range = index.sourceReviewRanges.find((r) => r.id === 'SR-WS2-173-179');
check(range && range.citedLinesSha256 === ev.rangeCitedLinesSha256, 'range hash differs from EXCERPT_INDEX');
check(sha(lines(78, 84)) === ev.rangeCitedLinesSha256, 'range hash not reproduced from the excerpt');

// 5. No long CJK run (no source passage) in this directory's text files.
for (const f of ['DOSSIER.json', 'DOSSIER.md', 'README.md']) {
  let t = '';
  try { t = read(join(here, f)); } catch { problems.push(`${f} missing`); continue; }
  const runs = t.match(/[㐀-鿿豈-﫿]+/g) || [];
  const long = runs.filter((r) => [...r].length >= 6);
  check(long.length === 0, `${f}: CJK run >= 6: ${long.join(', ')}`);
  check(!t.includes('\r') && t.endsWith('\n'), `${f}: not LF with trailing newline`);
}

console.log(JSON.stringify({ gates: ids.map((g) => `${g}=${dossier.gates[g].recorded}`).join(' '),
  scenarioProperties: dossier.scenarioProperties.length, problems }, null, 1));
process.exit(problems.length ? 1 : 0);
