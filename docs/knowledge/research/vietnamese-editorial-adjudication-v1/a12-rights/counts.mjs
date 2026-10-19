#!/usr/bin/env node
// Read-only check (A12). Recomputes the counts cited in RIGHTS_INTEGRATION.md from REMEDIATION_MATRIX.json. Writes nothing.
// Usage (repo root): node docs/knowledge/research/vietnamese-editorial-adjudication-v1/a12-rights/counts.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(here, '../../../../..');
const RS = 'docs/knowledge/research';
const INPUTS = [
  `${RS}/citation-readiness-v1/quotation-classification/REMEDIATION_MATRIX.json`,
  `${RS}/human-review-preparation-v1/rights-policy/RIGHTS_POLICY_OPTIONS.json`,
  `${RS}/human-review-preparation-v1/rights-policy/RIGHTS_POLICY.md`,
  `${RS}/citation-readiness-v1/rights-readiness/RIGHTS_MATRIX.json`,
  `${RS}/citation-readiness-v1/rights-readiness/RIGHTS.md`,
  `${RS}/vietnamese-editorial-adjudication-v1/CONTRACT.md`,
  `${RS}/vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json`,
  'docs/knowledge/sources.json',
];
const lf = (p) => fs.readFileSync(path.join(REPO, p), 'utf8').replace(/\r\n/g, '\n');
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
const problems = [];
const canon = (o) => JSON.stringify(o, (k, v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v));
const expect = (name, got, want) => { if (canon(got) !== canon(want)) problems.push(`${name}: got ${canon(got)} want ${canon(want)}`); };

const M = JSON.parse(lf(INPUTS[0]));
const R = M.rows;
const tally = (f) => R.reduce((a, r) => { const k = f(r); a[k] = (a[k] || 0) + 1; return a; }, {});
const bySource = tally((r) => r.source);
expect('occurrences', R.length, 1982);
expect('bySource', bySource, { T1: 988, V1: 849, H1: 145 });
expect('attributionNotInPlace', R.filter((r) => r.blockers.includes('ATTRIBUTION_NOT_IN_PLACE')).length, 642);
expect('P1', R.filter((r) => r.priority === 1).length, 80);
expect('over150', R.filter((r) => r.nfcCodePoints > 150).length, 8);
expect('rowsAtMost4CodePoints', R.filter((r) => r.nfcCodePoints <= 4).length, 0);
const bs = tally((r) => r.strategy);
expect('engineeringBlocked', bs.ENGINEERING_BLOCKED, 140);
expect('locatorHashCandidates', bs.LOCATOR_AND_HASH_CANDIDATE, 339);
expect('missingOffsets', R.filter((r) => r.sourceOffsets === 'MISSING').length >= 1910, true);
expect('textKind', tally((r) => r.textKind), { PROSE_OR_VERSE: 1034, TERM_OR_NAME_SEQUENCE: 501, SHARED_WITH_OTHER_SOURCE: 447 });
const A = JSON.parse(lf(INPUTS[6]));
expect('A12Rows', A.rows.filter((r) => r.assignedTo === 'A12').map((r) => r.id).sort(), ['R-3', 'R-4', 'R-5', 'RP-01', 'RP-02', 'RP-03', 'RP-04', 'RP-05', 'RP-06', 'RP-07', 'RP-08', 'RP-09', 'RP-10', 'RP-11', 'RP-12', 'RP-13', 'RP-14'].sort());
const D = JSON.parse(fs.readFileSync(path.join(here, 'DECISIONS.json'), 'utf8'));
expect('dispositionIds', D.dispositions.map((d) => d.id).sort(), A.rows.filter((r) => r.assignedTo === 'A12').map((r) => r.id).sort());
for (const d of D.dispositions) if (d.humanGateUnchanged !== true) problems.push(`${d.id}: humanGateUnchanged`);

console.log(JSON.stringify({ bySource, byStrategy: bs, inputs: INPUTS.map((p) => ({ path: p, sha256Lf: sha(lf(p)) })) }, null, 1));
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('A12 counts OK');
