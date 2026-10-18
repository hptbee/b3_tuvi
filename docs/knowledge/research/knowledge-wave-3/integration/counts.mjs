// Prints every integrated figure used in FINAL_ASSESSMENT.md. Read-only; not a validator.
// Run from the repository root:  node docs/knowledge/research/knowledge-wave-3/integration/counts.mjs
import fs from 'node:fs';
const P = 'docs/knowledge/research/knowledge-wave-3';
const J = (f) => JSON.parse(fs.readFileSync(`${P}/${f}`, 'utf8'));
const tally = (arr, f) => arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {});
const hw = (f) => new Set((fs.readFileSync(`${P}/${f}`, 'utf8').match(/^\| HW3-[ABC]-\d+/gm) || [])).size;
const out = {};

const adj = J('formation/FORMATION_ADJUDICATION.json'); const E = adj.entries || adj;
const tri = J('formation/OBSERVATION_TRIAGE.json'); const T = tri.observations || tri.entries || tri;
const spec = J('formation/PREDICATE_SPECIFICATIONS.json'); const S = spec.specs || spec.specifications || spec;
out.A = {
  formations: E.length,
  predicateSpecPossible: tally(E, (e) => e.predicateSpecPossible),
  semanticClarity: tally(E, (e) => e.semanticClarity),
  titleEvidenceClass: tally(E, (e) => e.evidenceClass.title),
  runtimePredicateClass: tally(E, (e) => e.evidenceClass.runtimePredicate),
  observations: T.length, triageByCategory: tally(T, (o) => o.category), triageByPriority: tally(T, (o) => o.priority),
  specs: S.length, humanReviewRequests: hw('formation/HUMAN_REVIEW_REQUESTS.md'),
};

out.B = { counts: 'run supporting/counts.mjs (re-derives and exits non-zero on mismatch)', humanReviewRequests: hw('supporting/HUMAN_REVIEW_REQUESTS.md') };

const tm = J('temporal/TEMPORAL_MATRIX.json');
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);
// recount from rows; compare with the stored totals
const rowsOf = (k) => tm.rows.filter((x) => x.kind === k);
const calcByProfile = tally(rowsOf('calculation'), (x) => x.profile), interpByProfile = tally(rowsOf('interpretation'), (x) => x.profile);
const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
out.C = { calculationRows: rowsOf('calculation').length, interpretationRows: rowsOf('interpretation').length, calculationByProfile: calcByProfile, interpretationByProfile: interpByProfile,
  storedTotalsMatchRows: same(calcByProfile, tm.counts.calculation) && same(interpByProfile, tm.counts.interpretation) && sum(tm.counts.calculation) === rowsOf('calculation').length,
  unsupportedClaims: (tm.unsupported || []).length, humanReviewRequests: hw('temporal/HUMAN_REVIEW_REQUESTS.md') };

const sr = J('temporal/SOURCE_REVIEW_CANDIDATES.json');
const cands = [...(sr.candidates || []), ...(sr.newCandidates || [])];
const examples = sr.packs.flatMap((p) => p.proposedExamples || p.examples || []);
out.D = { overallState: sr.overallState, candidates: cands.length, shortlist: sr.shortlist, statusCounts: tally(cands, (c) => c.status || 'unstated'),
  finalTallies: Object.fromEntries(cands.map((c) => [c.id, Object.values(c.finalTally).join('/')])),
  packs: sr.packs.length, packStatus: tally(sr.packs, (p) => p.status), proposedExamples: examples.length, examplesByType: tally(examples, (e) => e.type) };

const ho = fs.readFileSync(`${P}/integration/CODEX_HANDOFF.md`, 'utf8');
const hoIds = ho.match(/^\| W3-[A-Z]\d+ /gm) || [];
out.F = { handoffItems: hoIds.length, bySection: tally(hoIds, (s) => s.match(/W3-([A-Z])/)[1]), runtimeAuthItems: (ho.match(/^\| W3-[A-Z]\d+ \|[^\n]*\| RUNTIME/gm) || []).length };

const g = J('integration/GAP_PROGRESS.json');
out.E = g.counts;
const r = J('integration/CROSS_DOMAIN_CONFLICT_REGISTER.json');
out.register = r.counts;
console.log(JSON.stringify(out, null, 1));
