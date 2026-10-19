// Read-only. Re-checks REPIN_ADJUDICATION.json (B1, citation-readiness-v1). It writes nothing.
// Without B3_SCRATCH: recomputes counts, checks the entry set against REPIN_MAP.json, the label and
// status vocabulary, the review fields of the 37 flagged entries, and that no cited passage text appears
// in this packet. With B3_SCRATCH (the session scratch root holding sv2/D/net/), it also re-hashes the
// wikitexts and the zh-hant render and re-checks every span, boundary, near match, clause parallel,
// section attribution and resolution proof against the stored wikitext.
// Usage: node counts.mjs            |   B3_SCRATCH=<scratch> node counts.mjs
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..', '..', '..', '..');
const adj = JSON.parse(readFileSync(join(here, 'REPIN_ADJUDICATION.json'), 'utf8'));
const map = JSON.parse(readFileSync(join(repo, adj.input.repinMap), 'utf8'));
const sha = (alg, b) => createHash(alg).update(b).digest('hex');
const s256 = (t) => sha('sha256', Buffer.from(t, 'utf8'));
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const A = adj.entries;
const M = Object.fromEntries(map.entries.map((e) => [e.occurrenceId, e]));
const LABELS = ['LOCATOR_REPRODUCIBLE', 'LOCATOR_VARIANT_REPRODUCIBLE', 'MULTIPLE_POSSIBLE_LOCATORS', 'SOURCE_ATTRIBUTION_UNCERTAIN', 'CONTEXT_REVIEW_REQUIRED', 'NO_CITED_TEXT', 'HUMAN_DECISION_REQUIRED'];
const STATUS = ['EVIDENCE_AVAILABLE', 'HUMAN_REVIEW_NEEDED', 'OWNER_DECISION_NEEDED', 'RIGHTS_UNCERTAIN', 'ENGINEERING_READY'];
const tally = (xs, keys) => Object.fromEntries(keys.map((k) => [k, xs.filter((x) => x === k).length]));
const count = (xs) => { const o = {}; for (const x of xs) o[x] = (o[x] || 0) + 1; return o; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameBag = (a, b) => same(Object.entries(a).sort(), Object.entries(b).sort());

// 1. entry set and carried-over fields
if (A.length !== map.entries.length) err(`entries ${A.length} != REPIN_MAP ${map.entries.length}`);
if (new Set(A.map((e) => e.occurrenceId)).size !== A.length) err('duplicate occurrenceId');
for (const e of A) {
  const r = M[e.occurrenceId];
  if (!r) { err(`${e.occurrenceId}: not in REPIN_MAP`); continue; }
  for (const [k, rk] of [['stableKey', 'stableKey'], ['repinMapClass', 'classification'], ['flaggedInRepinMap', 'humanReviewRequired'], ['proposedLocator', 'newLocator'], ['originalLocator', 'oldLocator']]) {
    if (!same(e[k], r[rk])) err(`${e.occurrenceId}: ${k} differs from REPIN_MAP`);
  }
  if (e.spans.length !== r.spans.length) err(`${e.occurrenceId}: span count differs`);
  e.spans.forEach((s, i) => { if (s.textSha256 !== r.spans[i]?.textSha256) err(`${e.occurrenceId}[${i}]: textSha256 differs`); });
  if (!LABELS.includes(e.triageLabel)) err(`${e.occurrenceId}: bad triageLabel`);
  if (e.releaseAuthorized !== 'NO') err(`${e.occurrenceId}: releaseAuthorized must be NO`);
  if (!e.status.every((s) => STATUS.includes(s))) err(`${e.occurrenceId}: status outside vocabulary`);
  if ((r.classification === 'NO_TEXT_TO_REPIN') !== (e.triageLabel === 'NO_CITED_TEXT')) err(`${e.occurrenceId}: NO_CITED_TEXT iff NO_TEXT_TO_REPIN`);
  if (r.humanReviewRequired) {
    const v = e.review;
    if (!v) { err(`${e.occurrenceId}: flagged entry lacks review`); continue; }
    for (const k of ['witnessIdentity', 'recordClaimParaphrase', 'supportingEvidence', 'conflictingEvidence', 'textualMatchConfidence', 'confidenceBasis', 'uniquelyDetermined', 'claimSupported', 'claimSupportedBasis', 'humanAdjudicationStillNecessary', 'humanAdjudicationScope', 'recommendedNextAction']) {
      if (!(k in v)) err(`${e.occurrenceId}: review.${k} missing`);
    }
    if (!['HIGH', 'MEDIUM', 'LOW'].includes(v.textualMatchConfidence)) err(`${e.occurrenceId}: bad confidence`);
    if (v.uniquelyDetermined && !v.resolutionProof) err(`${e.occurrenceId}: uniquelyDetermined without proof`);
    if (v.humanAdjudicationStillNecessary !== e.status.includes('HUMAN_REVIEW_NEEDED')) err(`${e.occurrenceId}: HUMAN_REVIEW_NEEDED status disagrees`);
    if (!/OD-1/.test(v.humanAdjudicationScope || '') || !/NOT approval/.test(v.humanAdjudicationScope || '')) err(`${e.occurrenceId}: humanAdjudicationScope must qualify the flag as beyond OD-1 and not approval`);
    if (!/no human review/i.test(v.reviewer)) err(`${e.occurrenceId}: reviewer must state no human review`);
  } else if (e.review) err(`${e.occurrenceId}: unflagged entry has a review block`);
}

// 2. counts
const fl = A.filter((e) => e.flaggedInRepinMap);
const lab = tally(A.map((e) => e.triageLabel), LABELS);
const labF = tally(fl.map((e) => e.triageLabel), LABELS);
const recomputed = {
  occurrences: A.length, actualCitations: A.length - 1, manifestKeys: 1, flagged: fl.length,
  byRepinMapClass: count(A.map((e) => e.repinMapClass)),
  byTriageLabel: lab, flaggedByTriageLabel: labF,
  unflaggedByTriageLabel: Object.fromEntries(LABELS.map((k) => [k, lab[k] - labF[k]])),
  flaggedByConfidence: count(fl.map((e) => e.review.textualMatchConfidence)),
  flaggedUniquelyDetermined: fl.filter((e) => e.review.uniquelyDetermined).length,
  flaggedHumanAdjudicationStillNecessary: fl.filter((e) => e.review.humanAdjudicationStillNecessary).length,
  flaggedByClaimSupported: count(fl.map((e) => e.review.claimSupported)),
  mechanicalFailures: A.reduce((n, e) => n + Object.values(e.mechanical).filter((v) => !v).length, 0),
  fileHashDrift: A.filter((e) => !e.mechanical.fileSha256LFMatchesRepinMap).map((e) => e.file),
  releaseAuthorized: 'NO',
};
for (const [k, v] of Object.entries(recomputed)) {
  const st = adj.counts[k];
  const ok = (v && typeof v === 'object' && !Array.isArray(v)) ? sameBag(v, st || {}) : same(v, st);
  if (!ok) err(`counts.${k}: stored ${JSON.stringify(st)} != recomputed ${JSON.stringify(v)}`);
}
if (!sameBag(recomputed.byRepinMapClass, Object.fromEntries(Object.entries(map.counts.byClassification).filter(([, n]) => n)))) err('class counts disagree with REPIN_MAP.counts');
if (fl.length !== map.counts.humanReviewRequired) err('flag count disagrees with REPIN_MAP.counts');

// 3. no cited passage text in this packet (spans and matched texts of >= 4 characters)
const pkt = ['REPIN_ADJUDICATION.json', 'ADJUDICATION.md', 'README.md'].map((f) => { try { return readFileSync(join(here, f), 'utf8'); } catch { return ''; } }).join('\n');
const texts = new Set();
for (const e of map.entries) for (const s of e.spans) { texts.add(s.text); if (s.match) texts.add(s.match.matchedText); }
for (const t of texts) if ([...t].length >= 4 && pkt.includes(t)) err(`passage text (sha256 ${s256(t).slice(0, 12)}) appears in packet`);

// 4. file hashes (drift is a warning: the cited files may legitimately change later)
for (const e of A) {
  let b;
  try { b = readFileSync(join(repo, e.file)); } catch { err(`${e.occurrenceId}: cannot read ${e.file}`); continue; }
  const lf = Buffer.from(b.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
  const f = map.files.find((x) => x.file === e.file);
  const nowOk = sha('sha256', lf) === f.sha256LF;
  if (nowOk !== e.mechanical.fileSha256LFMatchesRepinMap) warnings.push(`${e.file}: sha256LF match is now ${nowOk}, recorded ${e.mechanical.fileSha256LFMatchesRepinMap}`);
  const at = (line) => [...line].slice(e.column - 1, e.column + 5).join('') === '850734' || line.slice(e.column - 1, e.column + 5) === '850734';
  const lines = lf.toString('utf8').split('\n');
  // The freeze manifest is re-sorted on every freeze, so its key's line shifts; the column (key path) does not.
  const ok = /(^|\/)frozen-research-manifest\.json$/.test(e.file) ? lines.some(at) : at(lines[e.line - 1] || '');
  if (!ok) err(`${e.occurrenceId}: 850734 not at ${e.stableKey}`);
}

// 5. optional re-check against the stored wikitext
let spanChecks = 0;
let proofChecks = 0;
const scratch = process.env.B3_SCRATCH;
if (scratch) {
  const PAIRS = Object.fromEntries(map.method.scriptPairTable.split(/\s+/).filter(Boolean).map((p) => p.split('/')));
  const PUNCT = new Set([...'，。、；：！？ \t　']);
  const PUN = new Set([...'，。、；：！？']);
  const strip = (s) => [...s].filter((c) => !PUNCT.has(c));
  const fold = (s) => strip(s).map((c) => PAIRS[c] || c).join('');
  const revs = {};
  const JUAN = {};
  for (const r of map.contentRevisions) {
    const buf = readFileSync(join(scratch, r.scratchPath));
    if (sha('sha256', buf) !== r.wikitextSha256) err(`rev ${r.revid}: sha256 mismatch`);
    if (sha('sha1', buf) !== r.mediawikiSha1) err(`rev ${r.revid}: sha1 mismatch`);
    revs[r.revid] = buf.toString('utf8').split('\n');
    JUAN[r.revid] = r.juan;
  }
  const old = readFileSync(join(scratch, 'sv2/D/net/rev850734.wikitext'));
  if (sha('sha256', old) !== map.oldPin.wikitextSha256 || sha('sha1', old) !== map.oldPin.mediawikiSha1) err('rev 850734 hash mismatch');
  const rb = readFileSync(join(scratch, 'sv2/D/net/rendered_850734_zh-hant.html'));
  if (sha('sha256', rb) !== adj.input.renderedZhHant850734.sha256) err('rendered view sha256 mismatch');
  const ent = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  const rt = rb.toString('utf8').replace(/<(script|style)\b[\s\S]*?<\/\1>/g, '').replace(/<[^>]+>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m0, g) => g[0] === '#' ? String.fromCodePoint(g[1] === 'x' || g[1] === 'X' ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10)) : (ent[g] ?? m0));
  const occ = (hay, t) => { let n = 0, i = 0; while ((i = hay.indexOf(t, i)) !== -1) { n++; i += t.length; } return n; };
  // keep REPIN_MAP revision order (卷一, 卷二, 卷三); object keys would sort numerically
  const all = map.contentRevisions.flatMap(({ revid }) => revs[revid].map((l, i) => ({ rid: revid, ln: i + 1, l, f: fold(l), s: strip(l) })));
  const btype = (c) => (c === '^' || c === '$') ? 'LINE_EDGE' : PUN.has(c) ? 'PUNCTUATION' : /\s/.test(c) ? 'SPACE' : 'MID_CLAUSE';
  const lineLabel = (x) => `${JUAN[x.rid]}:L${x.ln}`;
  const sec = adj.sectionHeadings;
  const inSec = (ln, s) => ln > s.headingLine && ln < s.nextLevel3HeadingLine;
  const L1 = revs[sec.revision];
  for (const s of [sec.taiweiFu, sec.nvMenhCotTuy, sec.douShuCotTuy]) {
    if (!/^===[^=]/.test(L1[s.headingLine - 1]) || !/^===[^=]/.test(L1[s.nextLevel3HeadingLine - 1])) err(`heading lines ${s.headingLine}/${s.nextLevel3HeadingLine} are not level-3 headings`);
    for (let i = s.headingLine; i < s.nextLevel3HeadingLine - 1; i++) if (/^===[^=]/.test(L1[i])) err(`level-3 heading inside ${s.headingLine}-${s.nextLevel3HeadingLine}`);
  }
  for (const e of A) {
    const r = M[e.occurrenceId];
    r.spans.forEach((ms, i) => {
      const s = e.spans[i];
      const t = ms.text;
      const lit = all.filter((x) => x.l.includes(t));
      const fh = all.filter((x) => x.f.includes(fold(t)));
      if (lit.length !== s.literalLineHits || fh.length !== s.foldedLineHits) err(`${e.occurrenceId}[${i}]: hits ${lit.length}/${fh.length} != ${s.literalLineHits}/${s.foldedLineHits}`);
      if (occ(rt, t) !== s.renderedZhHantCount) err(`${e.occurrenceId}[${i}]: render count ${occ(rt, t)} != ${s.renderedZhHantCount}`);
      if (s.matched) {
        const wl = revs[s.matched.revision][s.matched.line - 1];
        const mt = ms.match.matchedText;
        const pos = wl.indexOf(mt);
        if (pos < 0) { err(`${e.occurrenceId}[${i}]: matchedText not on line`); return; }
        if (s256(mt) !== s.matched.matchedSha256) err(`${e.occurrenceId}[${i}]: matchedSha256`);
        const uniq = lit.length === 1 ? lit[0] : (lit.length === 0 && fh.length === 1 ? fh[0] : null);
        if (!uniq || uniq.rid !== s.matched.revision || uniq.ln !== s.matched.line) err(`${e.occurrenceId}[${i}]: matched line is not the unique hit`);
        const end = pos + mt.length;
        const bs = PUN.has(mt[0]) ? 'PUNCTUATION' : btype(pos > 0 ? wl[pos - 1] : '^');
        const be = PUN.has(mt[mt.length - 1]) ? 'PUNCTUATION' : btype(end < wl.length ? wl[end] : '$');
        if (bs !== s.boundary.start || be !== s.boundary.end) err(`${e.occurrenceId}[${i}]: boundary`);
        if (s.boundary.fullCounterpartSha256 && s256(mt + wl[end]) !== s.boundary.fullCounterpartSha256) err(`${e.occurrenceId}[${i}]: fullCounterpartSha256`);
        if (s.section) {
          const want = { '太微賦': sec.taiweiFu, '女命骨髓赋': sec.nvMenhCotTuy, '斗数骨髓赋': sec.douShuCotTuy }[s.section];
          if (!want || s.matched.revision !== sec.revision || !inSec(s.matched.line, want)) err(`${e.occurrenceId}[${i}]: section ${s.section} not verified`);
        }
        // table-independent near matches (<=25% differing characters, punctuation stripped)
        const st = strip(t);
        const n = st.length;
        const near = [];
        if (n >= 4) {
          for (const x of all) {
            if (x.rid === s.matched.revision && x.ln === s.matched.line) continue;
            for (let k = 0; k + n <= x.s.length; k++) {
              let d = 0;
              for (let j = 0; j < n && d <= Math.floor(n / 4); j++) if (st[j] !== x.s[k + j]) d++;
              if (d <= Math.floor(n / 4)) { near.push(lineLabel(x)); break; }
            }
          }
        }
        const stored = (s.nearMatchesElsewhere || []).map((x) => `${x.juan}:L${x.line}`);
        if (!same(near, stored)) err(`${e.occurrenceId}[${i}]: near matches ${JSON.stringify(near)} != ${JSON.stringify(stored)}`);
        // clause-level folded parallels
        const cl = new Set();
        for (const c of t.split(/[，。、；：！？\s]+/).filter((c) => [...c].length >= 4)) {
          for (const x of all) if (x.f.includes(fold(c)) && !(x.rid === s.matched.revision && x.ln === s.matched.line)) cl.add(lineLabel(x));
        }
        if (!same([...cl].sort(), s.clauseParallelsElsewhere || [])) err(`${e.occurrenceId}[${i}]: clause parallels ${JSON.stringify([...cl].sort())}`);
      }
      spanChecks++;
    });
  }
  for (const p of adj.resolutionProofs) {
    const toks = p.tokens.map((k) => {
      const ms = M[k.ref.occurrenceId].spans[k.ref.spanIndex];
      const src = k.ref.field === 'text' ? ms.text : ms.match.matchedText;
      const t = src.slice(k.ref.start, k.ref.end);
      if (s256(t) !== k.sha256 || [...t].length !== k.length) err(`${p.id}: token hash/length`);
      return t;
    });
    const got = all.filter((x) => toks.every((t) => (p.mode === 'literal' ? x.l.includes(t) : x.f.includes(fold(t))))).map(lineLabel);
    if (!same(got, p.lines)) err(`${p.id}: lines ${JSON.stringify(got)} != ${JSON.stringify(p.lines)}`);
    proofChecks++;
  }
}

console.log(JSON.stringify({ recomputed, spanChecks: scratch ? spanChecks : 'skipped (B3_SCRATCH unset)', proofChecks: scratch ? proofChecks : 'skipped', warnings, errors }, null, 1));
process.exit(errors.length ? 1 : 0);
