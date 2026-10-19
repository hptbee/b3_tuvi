// Builds the Lead integration matrices deterministically from the six worker outputs. Read-only inputs.
// Run: node docs/knowledge/research/citation-readiness-v1/build-matrices.mjs [--check]
// The six states are kept separate; RELEASE_AUTHORIZED is never inferred and is always NO in this packet.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const DIR = 'docs/knowledge/research/citation-readiness-v1';
export const STATES = ['EVIDENCE_AVAILABLE', 'HUMAN_REVIEW_NEEDED', 'OWNER_DECISION_NEEDED', 'RIGHTS_UNCERTAIN', 'ENGINEERING_READY', 'RELEASE_AUTHORIZED'];
const J = (dir, f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
const tally = (arr, f) => Object.fromEntries(Object.entries(arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {})).sort());
const asList = (s) => (Array.isArray(s) ? s : typeof s === 'string' ? [s] : s && typeof s === 'object' ? [s.status, ...Object.entries(s).filter(([k, v]) => k !== 'status' && v === 'YES').map(([k]) => k)].filter(Boolean) : []);
// Six booleans per item; RELEASE_AUTHORIZED is false unless a worker recorded it, and the builder rejects that.
const flags = (list) => Object.fromEntries(STATES.map((k) => [k, list.includes(k)]));

export function buildCitationMatrix(dir = DIR) {
  const repin = J(dir, 'repin-adjudication/REPIN_ADJUDICATION.json').entries;
  const quotes = J(dir, 'quotation-classification/REMEDIATION_MATRIX.json').rows;
  const citations = repin.map((e) => ({ unit: 'OCCURRENCE_850734', id: e.occurrenceId, file: e.file, line: e.line, recordKind: e.recordKind,
    // The one manifest key (frozen-research-manifest.json) names a v2 file; it is an occurrence, not a citation.
    isCitation: !/(^|\/)frozen-research-manifest\.json$/.test(e.file),
    flaggedInRepinMap: e.flaggedInRepinMap, triageLabel: e.triageLabel, states: flags(asList(e.status)) }));
  const quotations = quotes.map((q) => ({ unit: 'QUOTATION_OCCURRENCE', id: q.id, file: q.file, source: q.source, strategy: q.strategy, priority: q.priority, states: flags(asList(q.states)) }));
  const rows = [...citations, ...quotations];
  const bad = rows.filter((r) => r.states.RELEASE_AUTHORIZED);
  if (bad.length) throw new Error(`RELEASE_AUTHORIZED found on ${bad.length} rows`);
  return {
    packet: 'citation-readiness-v1', file: 'CITATION_READINESS_MATRIX.json', builtBy: 'build-matrices.mjs',
    rule: 'One row per oldid=850734 occurrence (B1) and per T1/V1/H1 quotation occurrence (C1). The six states are separate booleans; RELEASE_AUTHORIZED is never inferred and is false for every row.',
    units: { OCCURRENCE_850734: 'a string occurrence of oldid=850734 in the repo (137 = 136 citations + 1 manifest key)', QUOTATION_OCCURRENCE: 'one occurrence in the v3 quotation inventory (1,982; 1,111 distinct by core hash, 1,229 by exact NFC)' },
    rows,
    counts: {
      occurrences850734: citations.length, citations850734: citations.filter((c) => c.isCitation).length, flagged850734: citations.filter((c) => c.flaggedInRepinMap).length,
      byTriageLabel: tally(citations, (c) => c.triageLabel), flaggedByTriageLabel: tally(citations.filter((c) => c.flaggedInRepinMap), (c) => c.triageLabel),
      quotationOccurrences: quotations.length, quotationsBySource: tally(quotations, (q) => q.source), quotationsByStrategy: tally(quotations, (q) => q.strategy), quotationsByPriority: tally(quotations, (q) => q.priority),
      stateTotals: Object.fromEntries(STATES.map((k) => [k, rows.filter((r) => r.states[k]).length])),
    },
  };
}

export function buildSourceReviewMatrix(dir = DIR) {
  const c = J(dir, 'source-review-readiness/READINESS.json');
  const rows = c.candidates.map((x) => ({
    id: x.id, packId: x.packId ?? null, title: x.title, eligible: x.eligible === true, releaseAuthorized: x.releaseAuthorized,
    gates: Object.fromEntries(Object.entries(x.gates).map(([g, v]) => [g, { recorded: v.recorded, unmet: v.unmet, states: flags(asList(v.states)), who: v.work?.who ?? null }])),
    unmetGates: x.unmetGates,
  }));
  if (rows.some((r) => r.eligible || r.releaseAuthorized !== 'NO')) throw new Error('a candidate is marked eligible or release-authorized');
  const all = rows.flatMap((r) => Object.values(r.gates));
  return {
    packet: 'citation-readiness-v1', file: 'SOURCE_REVIEW_READINESS_MATRIX.json', builtBy: 'build-matrices.mjs', source: 'source-review-readiness/READINESS.json',
    rule: 'Gate states copied from the frozen records via C3; no score or gate changed. Eligibility 0/19 unless an actual recorded human process changes it.',
    rows, groups: c.groups,
    counts: { candidates: rows.length, eligible: rows.filter((r) => r.eligible).length, gates: all.length, byRecorded: tally(all, (g) => g.recorded), unmet: all.filter((g) => g.unmet).length,
      c7NotMet: rows.filter((r) => r.gates.c7?.recorded === 'NOT_MET').length, c9NotMet: rows.filter((r) => r.gates.c9?.recorded === 'NOT_MET').length },
  };
}

export const serialize = (m) => JSON.stringify(m, null, 1) + '\n';
export const OUTPUTS = [['CITATION_READINESS_MATRIX.json', buildCitationMatrix], ['SOURCE_REVIEW_READINESS_MATRIX.json', buildSourceReviewMatrix]];

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.chdir(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')); // DIR is repo-relative
  if (process.argv.includes('--check')) {
    const bad = OUTPUTS.filter(([f, b]) => !fs.existsSync(path.join(DIR, f)) || fs.readFileSync(path.join(DIR, f), 'utf8') !== serialize(b()));
    console.log(bad.length ? `differs from a fresh build: ${bad.map(([f]) => f).join(', ')}` : 'matrices reproduce');
    process.exit(bad.length ? 1 : 0);
  }
  for (const [f, b] of OUTPUTS) fs.writeFileSync(path.join(DIR, f), serialize(b()));
  console.log(JSON.stringify({ citation: buildCitationMatrix().counts, sourceReview: buildSourceReviewMatrix().counts }, null, 1));
}
