// Read-only. Recomputes the counts in REPIN_MAP.json from its entries.
// With B3_SCRATCH set to the session scratch root (the folder holding sv2/D/net/),
// it also re-checks every REPIN_EXACT span, and every REPIN_SCRIPT_VARIANT matched
// substring, against the pinned wikitext. It writes nothing.
// Usage: node counts.mjs            (counts only)
//        B3_SCRATCH=<scratch> node counts.mjs
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const map = JSON.parse(readFileSync(join(here, 'REPIN_MAP.json'), 'utf8'));
const CLASSES = ['REPIN_EXACT', 'REPIN_SCRIPT_VARIANT', 'REPIN_AMBIGUOUS', 'NO_TEXT_TO_REPIN', 'NOT_FOUND'];
const ORDER = ['REPIN_EXACT', 'REPIN_SCRIPT_VARIANT', 'REPIN_AMBIGUOUS', 'NOT_FOUND'];
const sha = (alg, b) => createHash(alg).update(b).digest('hex');
const errors = [];
const E = map.entries;

const tally = (pred) => Object.fromEntries(CLASSES.map((c) => [c, E.filter((e) => pred(e) && e.classification === c).length]));
const kinds = {};
for (const e of E) kinds[e.recordKind] = (kinds[e.recordKind] || 0) + 1;
const recomputed = {
  occurrences: E.length,
  files: new Set(E.map((e) => e.file)).size,
  byClassification: tally(() => true),
  byRecordKind: Object.fromEntries(Object.entries(kinds).sort(([a], [b]) => (a < b ? -1 : 1))),
  canonicalB3S9Occurrences: E.filter((e) => e.isCanonicalRecordB3S9).length,
  canonicalB3S9ByClassification: tally((e) => e.isCanonicalRecordB3S9),
  proseOccurrences: E.filter((e) => e.recordKind === 'PROSE').length,
  humanReviewRequired: E.filter((e) => e.humanReviewRequired).length,
};

// internal consistency
const ids = new Set(E.map((e) => e.occurrenceId));
if (ids.size !== E.length) errors.push('duplicate occurrenceId');
if (new Set(E.map((e) => e.stableKey)).size !== E.length) errors.push('duplicate stableKey');
for (const e of E) {
  const want = e.spans.length === 0 ? 'NO_TEXT_TO_REPIN'
    : e.spans.map((s) => s.classification).reduce((a, b) => (ORDER.indexOf(b) > ORDER.indexOf(a) ? b : a));
  if (want !== e.classification) errors.push(`${e.occurrenceId}: class ${e.classification} != derived ${want}`);
  for (const s of e.spans) {
    if (sha('sha256', Buffer.from(s.text, 'utf8')) !== s.textSha256) errors.push(`${e.occurrenceId}: textSha256 mismatch`);
    if (['REPIN_EXACT', 'REPIN_SCRIPT_VARIANT'].includes(s.classification) && !s.match) errors.push(`${e.occurrenceId}: missing match`);
  }
}
const sumFiles = map.files.reduce((n, f) => n + f.occurrences, 0);
if (sumFiles !== E.length || map.files.length !== recomputed.files) errors.push('files table disagrees with entries');

for (const [k, v] of Object.entries(recomputed)) {
  if (JSON.stringify(v) !== JSON.stringify(map.counts[k])) errors.push(`counts.${k}: stored ${JSON.stringify(map.counts[k])} != recomputed ${JSON.stringify(v)}`);
}

// optional span re-check against the scratch wikitext
let checked = 0;
const scratch = process.env.B3_SCRATCH;
if (scratch) {
  const revs = {};
  for (const r of map.contentRevisions) {
    const buf = readFileSync(join(scratch, r.scratchPath));
    if (sha('sha256', buf) !== r.wikitextSha256) errors.push(`rev ${r.revid}: wikitext sha256 mismatch`);
    if (sha('sha1', buf) !== r.mediawikiSha1) errors.push(`rev ${r.revid}: mediawiki sha1 mismatch`);
    revs[r.revid] = buf.toString('utf8').split('\n');
  }
  for (const e of E) {
    for (const s of e.spans) {
      if (!['REPIN_EXACT', 'REPIN_SCRIPT_VARIANT'].includes(s.classification)) continue;
      const m = s.match;
      const line = revs[m.revision]?.[m.line - 1];
      if (line === undefined) { errors.push(`${e.occurrenceId}: no line ${m.revision}:${m.line}`); continue; }
      if (!line.includes(m.matchedText)) errors.push(`${e.occurrenceId}: matchedText not on ${m.revision}:L${m.line}`);
      if (sha('sha256', Buffer.from(m.matchedText, 'utf8')) !== m.matchedSha256) errors.push(`${e.occurrenceId}: matchedSha256 mismatch`);
      if (s.classification === 'REPIN_EXACT') {
        if (m.matchedText !== s.text) errors.push(`${e.occurrenceId}: EXACT span differs from matchedText`);
        const hits = Object.values(revs).flat().filter((l) => l.includes(s.text)).length;
        if (hits !== 1) errors.push(`${e.occurrenceId}: EXACT span has ${hits} literal line hits`);
      }
      checked++;
    }
  }
}

console.log(JSON.stringify({ recomputed, spanChecks: scratch ? checked : 'skipped (B3_SCRATCH unset)', errors }, null, 1));
process.exit(errors.length ? 1 : 0);
