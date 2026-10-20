// R5 read-only checks. Recomputes hashes from committed data only; writes nothing.
// Run from anywhere: node docs/knowledge/research/targeted-closure-v1/r5-repin/counts.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const research = path.resolve(here, '..', '..');
const repo = path.resolve(research, '..', '..', '..');
const R = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const lf = (s) => s.replace(/\r\n/g, '\n');
const sha = (s) => crypto.createHash('sha256').update(s, 'utf8').digest('hex');
let fail = 0;
const ok = (c, msg) => { if (!c) { fail++; console.error('FAIL ' + msg); } };

const add = R(path.join(here, 'PROPOSED_REPIN_ADDENDUM.json'));
const map = R(path.join(research, 'source-reproducibility-v3/repin-850734/REPIN_MAP.json'));
const rv = R(path.join(research, 'human-review-preparation-v1/repin-human-review/REPIN_REVIEW_CASES.json'));
const rep = R(path.join(research, 'vietnamese-editorial-adjudication-v1/a6-citations/REPRODUCTION.json'));

const wanted = ['002', '004', '009', '013', '014', '020', '025', '029', '030', '035', '052', '054'].map((x) => 'R850734-' + x);
ok(add.cases.length === 12, 'case count');
ok(wanted.every((id) => add.cases.some((c) => c.id === id)), 'all 12 ids present');
ok(add.cases.every((c) => c.applied === false && c.originalCitation.frozenBytesChanged === false), 'nothing applied');
ok(add.cases.every((c) => ['SAFE_TO_RECORD_AS_RESEARCH_PROPOSAL', 'REQUIRES_POLICY_DECISION'].includes(c.status)), 'status vocabulary');

const n = { fileLF: 0, citationString: 0, spanText: 0, locatorVsMap: 0, digests: 0 };
for (const c of add.cases) {
  // 1. frozen citing file sha256 over LF (recomputed from the committed file)
  const file = c.originalCitation.frozenRecord.replace(/:\d+$/, '');
  const line = Number(c.originalCitation.frozenRecord.match(/:(\d+)$/)[1]);
  const txt = lf(fs.readFileSync(path.join(repo, file), 'utf8'));
  ok(sha(txt) === c.originalCitation.citingFileSha256LF, c.id + ' citing file sha');
  n.fileLF++;
  // 2. citation string hash, and that the string sits on the cited line at the recorded column
  const rc = rv.cases.find((x) => x.id === c.id);
  // bare references: A6 hashes the bare oldid digits; URL citations: the whole URL string
  const cs = rc.originalCitation.isBareReference ? '850734' : rc.originalCitation.citationString;
  ok(sha(cs) === c.originalCitation.citationStringSha256, c.id + ' citation string sha');
  const L = txt.split('\n')[line - 1] || '';
  ok(L.includes(cs), c.id + ' citation string on cited line');
  n.citationString++;
  // 3. span text hashes from the committed REPIN_MAP
  const me = map.entries.find((e) => e.occurrenceId === c.id);
  for (const s of c.spans) {
    const ms = me.spans[s.spanIndex];
    ok(sha(ms.text) === s.spanSha256, c.id + ' span ' + s.spanIndex + ' sha');
    ok([...ms.text].length === s.length, c.id + ' span ' + s.spanIndex + ' length');
    n.spanText++;
    if (c.locatorKind !== 'CHAPTER_LEVEL') {
      const nl = me.newLocator[s.spanIndex];
      ok(nl.line === s.proposedLocator.line && nl.revision === s.proposedLocator.revision, c.id + ' locator vs REPIN_MAP');
      n.locatorVsMap++;
    }
  }
  // 4. A6 reproduction agrees with the addendum
  const rc2 = rep.cases.find((x) => x.id === c.id);
  ok(rc2.citing.fileSha256LF === c.originalCitation.citingFileSha256LF, c.id + ' A6 file sha');
}

// 5. Sprint 9C digests: 035 digest must equal the recorded line hash of the L40 locator; 054 digest must differ from stored L45.
const dec = (f) => R(path.join(research, 'sprint-9c/decisions', f)).sourceDigest ?? JSON.stringify(R(path.join(research, 'sprint-9c/decisions', f))).match(/"sourceDigest":"([0-9a-f]{64})"/)[1];
const d35 = dec('thuy-trung-que-ngac.json');
const c35 = add.cases.find((c) => c.id === 'R850734-035');
ok(d35 === c35.spans[0].spanSha256 && d35 === c35.spans[0].proposedLocator.lineSha256, '035 digest = span = L40 line hash');
const d54 = dec('de-ngo-hung-do.json');
const c54 = add.cases.find((c) => c.id === 'R850734-054');
ok(d54 === c54.layers.sprint9cSourceDigest && d54 !== c54.layers.storedPin.lineSha256, '054 digest differs from stored L45 line hash');
n.digests = 2;

// 6. no Han run longer than 4 characters except the title
const raw = fs.readFileSync(path.join(here, 'PROPOSED_REPIN_ADDENDUM.json'), 'utf8').split('紫微斗數全書').join('');
ok(!/[㐀-鿿豈-﫿]{5,}/.test(raw), 'no Han run > 4');
ok(raw.endsWith('\n') && !raw.includes('\r'), 'LF + trailing newline');

const safe = add.cases.filter((c) => c.status.startsWith('SAFE')).length;
ok(add.counts.SAFE_TO_RECORD_AS_RESEARCH_PROPOSAL === safe && add.counts.REQUIRES_POLICY_DECISION === 12 - safe, 'status counts');
console.log(JSON.stringify({ cases: 12, safe, requiresPolicyDecision: 12 - safe, recomputed: n, failures: fail }));
process.exit(fail ? 1 : 0);
