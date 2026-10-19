// Read-only self-check for repin-human-review (R4). Writes nothing.
// Default: recomputes the selection (REPIN_ADJUDICATION entries with
// review.humanAdjudicationStillNecessary === true), cross-checks every case id and carried field,
// checks states, that no outcome is selected, and that no cited passage of 4+ characters appears here.
// With B3_SCRATCH=<scratch root holding sv2/D/net/rev*.wikitext>: also re-hashes the stored wikitexts
// and re-checks each case's matched line, the competing 卷三 lines, the 64-line count and the 兇/凶 layer fact.
// Usage: node counts.mjs   |   B3_SCRATCH=<scratch> node counts.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, '..', '..', '..', '..', '..');
const J = (p) => JSON.parse(readFileSync(join(repo, p), 'utf8'));
const ADJ = 'docs/knowledge/research/citation-readiness-v1/repin-adjudication/REPIN_ADJUDICATION.json';
const MAP = 'docs/knowledge/research/source-reproducibility-v3/repin-850734/REPIN_MAP.json';
const adj = J(ADJ);
const map = J(MAP);
const pkt = JSON.parse(readFileSync(join(here, 'REPIN_REVIEW_CASES.json'), 'utf8'));
const errors = [];
const err = (m) => errors.push(m);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const M = Object.fromEntries(map.entries.map((e) => [e.occurrenceId, e]));

// 1. selection
const sel = adj.entries.filter((e) => e.review && e.review.humanAdjudicationStillNecessary === true);
const selAlt = adj.entries.filter((e) => e.flaggedInRepinMap && e.status.includes('HUMAN_REVIEW_NEEDED'));
if (!same(sel.map((e) => e.occurrenceId), selAlt.map((e) => e.occurrenceId))) err('selection rules disagree');
if (sel.length !== adj.counts.flaggedHumanAdjudicationStillNecessary) err(`selection ${sel.length} != stored count ${adj.counts.flaggedHumanAdjudicationStillNecessary}`);
const ids = sel.map((e) => e.occurrenceId);
const cids = pkt.cases.map((c) => c.id);
if (!same(ids, cids)) err(`case ids ${JSON.stringify(cids)} != selection ${JSON.stringify(ids)}`);
if (pkt.counts.cases !== sel.length) err('counts.cases mismatch');
if (!/0-based/.test(pkt.spanIndexConvention || '')) err('spanIndexConvention missing');
if (!(pkt.ownerDecision.consistencyWith || []).some((x) => x.id === 'RP-04')) err('OD-1 block lacks RP-04 consistency note');

// 2. carried fields
const A = Object.fromEntries(adj.entries.map((e) => [e.occurrenceId, e]));
const ALLOWED = ['RESEARCH_PREPARED', 'OWNER_DECISION_PENDING', 'HUMAN_REVIEW_PENDING', 'PANEL_DECISION_PENDING', 'INDEPENDENT_CASE_DESIGN_PENDING', 'RIGHTS_PENDING', 'ENGINEERING_PENDING'];
for (const c of pkt.cases) {
  const e = A[c.id];
  if (!e) { err(`${c.id}: not in REPIN_ADJUDICATION`); continue; }
  const o = c.originalCitation;
  if (o.stableKey !== e.stableKey || o.line !== e.line || o.column !== e.column || o.file !== e.file) err(`${c.id}: citation position differs`);
  if (o.citedOldid !== 850734) err(`${c.id}: cited oldid`);
  const pl = e.proposedLocator ? e.proposedLocator.map((p) => ({ juan: p.juan, page: p.page, revision: p.revision, line: p.line })) : null;
  if (!same(pl, c.proposedLocator)) err(`${c.id}: proposedLocator differs`);
  if (c.textualMatch.recordedTriageLabel !== e.triageLabel) err(`${c.id}: triage label differs`);
  if (c.textualMatch.recordedLocatorFinding !== e.locatorFinding) err(`${c.id}: locatorFinding differs`);
  if (c.textualMatch.recordedConfidence !== e.review.textualMatchConfidence) err(`${c.id}: confidence differs`);
  if (c.textualMatch.uniquelyDetermined !== e.review.uniquelyDetermined) err(`${c.id}: uniquelyDetermined differs`);
  if (c.claimSupported !== e.review.claimSupported) err(`${c.id}: claimSupported differs`);
  if (c.spans.length !== e.spans.length) err(`${c.id}: span count differs`);
  c.spans.forEach((s, i) => { if (s.textSha256 !== e.spans[i].textSha256 || s.textSha256 !== M[c.id].spans[i].textSha256) err(`${c.id}[${i}]: span sha differs`); });
  for (const p of c.textualMatch.resolutionProofIds) if (!adj.resolutionProofs.some((x) => x.id === p.id && x.appliesTo.includes(c.id))) err(`${c.id}: proof ${p.id} does not apply`);
  if (!same(c.states, ['HUMAN_REVIEW_PENDING', 'OWNER_DECISION_PENDING'])) err(`${c.id}: states`);
  if (!c.states.every((s) => ALLOWED.includes(s))) err(`${c.id}: state outside vocabulary`);
  if (!c.decisionOwner || c.decisionOwner.reviewerQuestion !== 'DOMAIN_REVIEWER' || !/OD-1/.test(c.decisionOwner.od1)) err(`${c.id}: decisionOwner`);
  if (c.selectedOutcome !== null) err(`${c.id}: an outcome is selected`);
  if (c.releaseAuthorized !== 'NO') err(`${c.id}: releaseAuthorized`);
  if (!c.links.ownerDecisions.some((d) => d.id === 'OD-1')) err(`${c.id}: OD-1 not linked`);
  const q = c.reviewerQuestion;
  if (!q.question || q.answerOptions.length < 2) err(`${c.id}: reviewer question incomplete`);
  const optIds = q.answerOptions.map((x) => x.id);
  if (!same(optIds, c.consequences.map((x) => x.option))) err(`${c.id}: consequences do not cover each option`);
  if (c.consequences.some((x) => x.appliedNow !== false)) err(`${c.id}: consequence marked applied`);
  for (const sa of c.links.semanticAdjudication) {
    const where = sa.where.split(':')[0];
    const [a] = sa.where.split(':').pop().split('-').map(Number);
    const line = readFileSync(join(repo, where), 'utf8').replace(/\r\n/g, '\n').split('\n')[a - 1];
    if (line !== `## ${sa.id}`) err(`${c.id}: ${sa.id} link does not start at its heading`);
  }
}

// 3. no forbidden claims, no passage text (spans and matched texts of 4+ chars) in this directory
const files = readdirSync(here).filter((f) => /\.(md|json|mjs)$/.test(f));
const all = files.map((f) => readFileSync(join(here, f), 'utf8')).join('\n');
const texts = new Set();
for (const e of map.entries) for (const s of e.spans) { texts.add(s.text); if (s.match) texts.add(s.match.matchedText); }
for (const t of texts) if ([...t].length >= 4 && all.includes(t)) err(`passage text (sha256 ${createHash('sha256').update(t).digest('hex').slice(0, 12)}) appears in this directory`);
for (const f of files) {
  const raw = readFileSync(join(here, f), 'utf8');
  if (raw.includes('\r')) err(`${f}: CRLF`);
  if (!raw.endsWith('\n')) err(`${f}: no trailing newline`);
}
for (const bad of ['"SOURCE_VERIFIED"', '"HUMAN_VERIFIED"', '"EXPERT_APPROVED"', '"RELEASE_AUTHORIZED"']) if (readFileSync(join(here, 'REPIN_REVIEW_CASES.json'), 'utf8').includes(bad)) err(`forbidden state ${bad}`);

// 4. optional re-check against the stored wikitext
let scratchChecks = 'skipped (B3_SCRATCH unset)';
const scratch = process.env.B3_SCRATCH;
if (scratch) {
  scratchChecks = 0;
  const sha = (alg, b) => createHash(alg).update(b).digest('hex');
  const revs = {};
  for (const r of map.contentRevisions) {
    const b = readFileSync(join(scratch, r.scratchPath));
    if (sha('sha256', b) !== r.wikitextSha256 || sha('sha1', b) !== r.mediawikiSha1) err(`rev ${r.revid}: hash mismatch`);
    revs[r.revid] = b.toString('utf8').split('\n');
  }
  const PAIRS = Object.fromEntries(map.method.scriptPairTable.split(/\s+/).filter(Boolean).map((p) => p.split('/')));
  const fold = (s) => [...s].filter((ch) => !'，。、；：！？ \t　'.includes(ch)).map((ch) => PAIRS[ch] || ch).join('');
  const linesWith = (t, f) => Object.entries(revs).flatMap(([rid, L]) => L.map((l, i) => ({ rid: +rid, ln: i + 1, l })).filter((x) => (f ? fold(x.l).includes(fold(t)) : x.l.includes(t))));
  for (const c of pkt.cases) {
    const m = M[c.id];
    m.spans.forEach((s, i) => {
      if (!s.match) return;
      const hits = linesWith(s.match.matchedText, false);
      const want = c.proposedLocator[i];
      if (hits.length !== 1 || hits[0].rid !== want.revision || hits[0].ln !== want.line) err(`${c.id}[${i}]: matched text not uniquely on proposed line`);
      scratchChecks++;
    });
    for (const comp of c.competingLocators) {
      const mm = /卷三 2268626 L(\d+)/.exec(comp.locator);
      if (comp.kind !== 'COMPETING_IN_RENDER' || !mm) continue;
      const hits = linesWith(m.spans[0].text, true).map((x) => `${x.rid}:${x.ln}`);
      if (!hits.includes(`2268626:${mm[1]}`) || hits.length !== 2) err(`${c.id}: competing line ${mm[1]} not reproduced`);
      scratchChecks++;
    }
  }
  const w = M['R850734-052'].spans[0].text;
  const byRev = Object.fromEntries(Object.entries(revs).map(([rid, L]) => [rid, L.filter((l) => l.includes(w)).length]));
  if (!same([byRev[7913704], byRev[1963110], byRev[2268626]], [27, 29, 8])) err(`R850734-052: line counts ${JSON.stringify(byRev)}`);
  scratchChecks++;
  const s54 = M['R850734-054'].spans[0];
  if (revs[7913704].join('\n').includes(s54.text)) err('R850734-054: cited 兇-form found in stored wikitext');
  if (!revs[7913704][44].includes(s54.match.matchedText)) err('R850734-054: stored L45 lacks the 凶-form');
  scratchChecks++;
}

console.log(JSON.stringify({ selection: ids.length, cases: pkt.cases.length, scratchChecks, errors }, null, 1));
process.exit(errors.length ? 1 : 0);
