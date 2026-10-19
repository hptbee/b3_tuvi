#!/usr/bin/env node
// Read-only recount for source-reproducibility-v1. Writes nothing.
// Usage (repo root): node docs/knowledge/research/source-reproducibility-v1/counts.mjs
// Optional: B3_SCRATCH=<session scratch root> to re-check scratch hashes and cited lines.
// Exit code 1 if any recomputed value disagrees with a stored one.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../..');
const readJ = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const PUN = /[\s　​，。、；：！？「」『』（）()《》〈〉,.;:!?\-—…·︰]/g;
const core = (s) => s.normalize('NFC').replace(PUN, '');
const problems = [];
const tally = (arr, f) => arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {});

const inv = readJ('SCRATCH_ROW_INVENTORY.json');
const reg = readJ('SOURCE_REFERENCE_REGISTRY.json');
const pairs = readJ('CHARACTER_PAIR_CLASSES.json').pairs;
const ec = readJ('EDITION_LOCATOR_COMPARISONS.json');
const sc = readJ('SOURCE_CORRECTIONS.json');
const sr = readJ('SOURCE_REVIEW_BLOCKERS.json');
const r10 = readJ('R10_REEXAMINATION.json');
const hw = readJ('HUMAN_VERIFICATION_REQUESTS.json');
const matrix = JSON.parse(fs.readFileSync(path.join(repo, inv.sourceMatrix), 'utf8'));
const dossiers = JSON.parse(fs.readFileSync(path.join(repo, 'docs/knowledge/research/knowledge-wave-3-1/source-review/SOURCE_REVIEW_DOSSIERS.json'), 'utf8'));
for (const d of dossiers.dossiers) if (!sr.candidates.some((c) => c.packId === d.packId)) problems.push(`SOURCE_REVIEW_BLOCKERS.json lacks ${d.packId}`);
if (sr.candidates.length !== dossiers.dossiers.length) problems.push('SOURCE_REVIEW_BLOCKERS.json candidate count differs from the dossiers');

// ---- BEFORE: rows of the frozen matrix that cite the session scratch area
const allQuoteRows = matrix.cells.length * 2 + matrix.cells.reduce((a, c) => a + c.comparisonEvidence.length, 0);
const before = [];
for (const c of matrix.cells) {
  if (/session scratch/.test(c.governingContext.path)) before.push(`${c.cellId}#gov`);
  c.comparisonEvidence.forEach((e, i) => { if (/session scratch/.test(e.path)) before.push(`${c.cellId}#ev${i}`); });
  if (/session scratch/.test(c.legacyComparison.path || '')) before.push(`${c.cellId}#legacy`);
}
const invIds = inv.rows.map((r) => r.rowId);
if (before.length !== inv.rows.length) problems.push(`before=${before.length} but inventory has ${inv.rows.length} rows`);
for (const id of before) if (!invIds.includes(id)) problems.push(`scratch row ${id} missing from inventory`);
if (new Set(invIds).size !== invIds.length) problems.push('duplicate rowId');

// ---- per-row re-derivation from repository files
const STATES = ['REPRODUCIBLE_IN_REPO_EXACT', 'REPRODUCIBLE_IN_REPO_VARIANT', 'SCRATCH_ONLY_HASHED', 'SOURCE_REVISION_PINNED', 'UNRECOVERABLE', 'LOCATOR_ERROR'];
const fileCache = {};
const repoLines = (p) => (fileCache[p] ??= fs.readFileSync(path.join(repo, p), 'utf8').split('\n'));
const scratchRoot = process.env.B3_SCRATCH || null;
let scratchChecked = 0;
const pageCheck = { agree: [], noPageInNote: [], wrong: [] };
const RECOVERY = ['IN_REPO_COPY', 'REACQUIRE_PDF_FROM_URL_NOT_REOBSERVED', 'REFETCH_WIKISOURCE_REVISION_NOT_REOBSERVED'];
for (const r of inv.rows) {
  const [cellId, ev] = r.rowId.split('#');
  const e = matrix.cells.find((c) => c.cellId === cellId)?.comparisonEvidence[+ev.slice(2)];
  if (!e) { problems.push(`${r.rowId}: not found in matrix`); continue; }
  if (!STATES.includes(r.state)) problems.push(`${r.rowId}: unknown state ${r.state}`);
  if (sha(Buffer.from(e.exactQuote.normalize('NFC'), 'utf8')) !== r.quoteSha256) problems.push(`${r.rowId}: matrix quote changed (sha mismatch)`);
  if (e.line !== r.citedLine || e.witness !== r.witness) problems.push(`${r.rowId}: locator drift`);
  if (r.witness === 'T1' && r.quote !== null) problems.push(`${r.rowId}: T1 quote must be withheld`);
  const rr = r.repoReproduction;
  if (rr.status === 'EXACT' || rr.status === 'VARIANT') {
    const span = repoLines(rr.path).slice(rr.lines[0] - 1, rr.lines[1]).join('');
    const map = {}; for (const d of rr.differences) { const [a, b] = d.pair.split('>'); map[a] = b; if (pairs[d.pair] !== d.class) problems.push(`${r.rowId}: pair ${d.pair} class drift`); }
    const conv = [...core(e.exactQuote)].map((ch) => map[ch] ?? ch).join('');
    if (!core(span).includes(conv)) problems.push(`${r.rowId}: in-repo match not re-derived at ${rr.path}:${rr.lines.join('-')}`);
    // the recorded span must be minimal: dropping its first or last line must break the match
    if (rr.lines[1] > rr.lines[0]) {
      const ls = repoLines(rr.path);
      const a = ls.slice(rr.lines[0], rr.lines[1]).join(''); const b = ls.slice(rr.lines[0] - 1, rr.lines[1] - 1).join('');
      if (core(a).includes(conv) || core(b).includes(conv)) problems.push(`${r.rowId}: recorded line span ${rr.lines.join('-')} is wider than the match`);
    }
    if (rr.lines[1] - rr.lines[0] > 1) problems.push(`${r.rowId}: line span wider than two lines`);
    if (rr.status === 'EXACT' && rr.lines[0] !== rr.lines[1]) problems.push(`${r.rowId}: EXACT row must cite one line`);
    if (rr.status === 'EXACT' && rr.differences.length) problems.push(`${r.rowId}: EXACT with differences`);
    const want = rr.status === 'EXACT' ? 'REPRODUCIBLE_IN_REPO_EXACT' : 'REPRODUCIBLE_IN_REPO_VARIANT';
    if (r.state !== want) problems.push(`${r.rowId}: state ${r.state} != ${want}`);
    if (rr.status === 'VARIANT') {
      const vc = rr.differences.some((d) => d.class === 'TEXTUAL') ? 'TEXTUAL' : 'SCRIPT_ONLY';
      if (r.variantClass !== vc) problems.push(`${r.rowId}: variantClass ${r.variantClass} != ${vc}`);
    }
  } else if (r.state !== 'SCRATCH_ONLY_HASHED') problems.push(`${r.rowId}: no repo match but state ${r.state}`);
  if (r.witness === 'T1') {
    if (r.recoveryPath !== 'REACQUIRE_PDF_FROM_URL_NOT_REOBSERVED') problems.push(`${r.rowId}: T1 recoveryPath must be REACQUIRE_PDF_FROM_URL_NOT_REOBSERVED`);
    if (rr.status !== 'NONE') problems.push(`${r.rowId}: T1 row cannot have an in-repo copy`);
    // re-parse the page cited in the matrix note instead of trusting the stored flag
    const np = [...(e.note || '').matchAll(/T1 p\.(\d+)/g)].map((m) => +m[1]);
    const agrees = np.length === 0 ? null : np.every((x) => x === r.t1Page.pdfPage);
    if (agrees !== r.t1Page.noteAgrees) problems.push(`${r.rowId}: noteAgrees ${r.t1Page.noteAgrees} but matrix note gives ${agrees}`);
    pageCheck[agrees === null ? 'noPageInNote' : agrees ? 'agree' : 'wrong'].push(r.rowId);
  }
  if (r.recoveryPath === 'IN_REPO_COPY' && !['REPRODUCIBLE_IN_REPO_EXACT', 'REPRODUCIBLE_IN_REPO_VARIANT'].includes(r.state)) problems.push(`${r.rowId}: IN_REPO_COPY without an in-repo state`);
  if (!RECOVERY.includes(r.recoveryPath)) problems.push(`${r.rowId}: unknown recoveryPath ${r.recoveryPath}`);
  if (scratchRoot) {
    const rel = r.scratch.path.replace('<session scratch>/', '');
    const p = path.join(scratchRoot, rel);
    if (fs.existsSync(p)) {
      const b = fs.readFileSync(p); scratchChecked++;
      if (sha(b) !== r.scratch.fileSha256) problems.push(`${r.rowId}: scratch sha mismatch`);
      const ls = b.toString('utf8').split('\n');
      if (!(ls[e.line - 1] || '').includes(e.exactQuote)) problems.push(`${r.rowId}: quote not on cited scratch line`);
      if (r.witness === 'T1') {
        let pg = null; for (let k = e.line - 1; k >= 0; k--) { const m = /^=====PAGE (\d+)=====/.exec(ls[k]); if (m) { pg = +m[1]; break; } }
        if (pg !== r.t1Page.pdfPage) problems.push(`${r.rowId}: page ${pg} != stored ${r.t1Page.pdfPage}`);
      }
    }
  }
}

// ---- registry: recompute every in-repo hash it states
const repoHashes = [];
for (const s of reg.sources) {
  const copies = [s.repoCopy, ...(s.repoCopies || [])].filter((x) => x && x.sha256 && x.path && !x.path.endsWith('/'));
  for (const c of copies) { const got = sha(fs.readFileSync(path.join(repo, c.path))); repoHashes.push(c.path); if (got !== c.sha256) problems.push(`registry ${s.id}: ${c.path} sha mismatch`); }
}
for (const r of inv.rows) {
  const s = reg.sources.find((x) => x.id === r.sourceRegistryId);
  if (!s || s.scratchCopy?.sha256 !== r.scratch.fileSha256) problems.push(`${r.rowId}: scratch sha differs from registry ${r.sourceRegistryId}`);
}
// the wave-2 record of WS1/WS3 hashes
const fed = JSON.parse(fs.readFileSync(path.join(repo, 'docs/knowledge/research/knowledge-wave-2/FORMATION_EVIDENCE_DELTA.json'), 'utf8')).witnesses;
for (const [lab, id] of [['WS1', 'SRC-WS1'], ['WS3', 'SRC-WS3']]) {
  const s = reg.sources.find((x) => x.id === id);
  if (fed[lab].sha256 !== s.scratchCopy.sha256 || fed[lab].revision !== s.revision.oldid) problems.push(`${id}: disagrees with wave-2 witness record`);
}

// ---- invariants over every JSON file of the packet
const jsonFiles = fs.readdirSync(here).filter((f) => f.endsWith('.json'));
for (const f of fs.readdirSync(here)) {
  const t = fs.readFileSync(path.join(here, f), 'utf8');
  if (t.includes('\r')) problems.push(`${f}: CR found (must be LF)`);
}
for (const f of jsonFiles) {
  const t = fs.readFileSync(path.join(here, f), 'utf8');
  if (/"SOURCE_VERIFIED"\s*:\s*true/.test(t) || /"humanVerified"\s*:\s*true/.test(t) || /"expertVerified"\s*:\s*true/.test(t)) problems.push(`${f}: verification flag set`);
  if (/:\s*"SOURCE_VERIFIED"/.test(t)) problems.push(`${f}: SOURCE_VERIFIED used as a value`);
}
const sc07 = sc.corrections.find((c) => c.id === 'SC-07');
if (!sc07 || sc07.status !== 'CANDIDATE_NOT_CONFIRMED') problems.push('SC-07 must stay CANDIDATE_NOT_CONFIRMED until HWSR-02 is answered');
if (r10.outcome !== 'OPEN') problems.push('R10 must stay OPEN unless evidence settles it');
const idsOk = (arr, re) => arr.every((x) => re.test(x.id));
if (!idsOk(hw.requests, /^HWSR-\d{2}$/)) problems.push('HWSR id format');

// ---- AFTER
const byState = Object.fromEntries(STATES.map((s) => [s, inv.rows.filter((r) => r.state === s).length]));
const byWitness = {};
for (const r of inv.rows) { byWitness[r.witness] ??= {}; byWitness[r.witness][r.state] = (byWitness[r.witness][r.state] || 0) + 1; }
const repro = byState.REPRODUCIBLE_IN_REPO_EXACT + byState.REPRODUCIBLE_IN_REPO_VARIANT;
const out = {
  quoteRowsInMatrix: allQuoteRows,
  before: { scratchOnlyRows: before.length, reproducibleFromRepo: 0, byWitness: tally(inv.rows, (r) => r.witness) },
  after: {
    byState,
    byWitness,
    reproducibleFromRepo: repro,
    stillScratchOnly: byState.SCRATCH_ONLY_HASHED,
    variantClass: tally(inv.rows.filter((r) => r.variantClass), (r) => r.variantClass),
    inRepoMatchBySource: tally(inv.rows.filter((r) => r.repoReproduction.sourceRegistryId), (r) => r.repoReproduction.sourceRegistryId),
    recoveryPath: tally(inv.rows, (r) => r.recoveryPath),
    ifScratchIsLost: {
      reproducibleFromRepo: repro,
      reacquirePdfFromUrlNotReobserved: inv.rows.filter((r) => r.recoveryPath === 'REACQUIRE_PDF_FROM_URL_NOT_REOBSERVED').length,
      refetchWikisourceRevisionNotReobserved: inv.rows.filter((r) => r.recoveryPath === 'REFETCH_WIKISOURCE_REVISION_NOT_REOBSERVED').length,
      dependOnUnreobservedExternalSource: inv.rows.filter((r) => r.recoveryPath !== 'IN_REPO_COPY').length,
      caveat: 'No scratch-only row is recoverable from the repository alone. T1 needs the copyrighted PDF re-downloaded from a third-party URL not re-checked here; WS1 needs a Wikisource oldid whose bytes were never re-observed.',
    },
    primaryLocatorErrors: byState.LOCATOR_ERROR,
    t1NotePages: { agree: pageCheck.agree.length, noPageInNote: pageCheck.noPageInNote, wrong: pageCheck.wrong },
  },
  registrySources: reg.sources.length,
  repoHashesRecomputed: repoHashes.length,
  scratchRowsRechecked: scratchRoot ? scratchChecked : 'skipped (set B3_SCRATCH to re-check scratch files)',
  editionLocatorComparisons: ec.comparisons.length,
  corrections: { total: sc.corrections.length, byImpact: tally(sc.corrections, (c) => c.impact), unconfirmed: sc.corrections.filter((c) => c.status === 'CANDIDATE_NOT_CONFIRMED').map((c) => c.id) },
  sourceReview: { reassessed: dossiers.dossiers.length, blocked: dossiers.dossiers.filter((d) => d.status === 'BLOCKED').length, eligible: dossiers.tallies.eligible, withScratchOnlyGoverningText: sr.candidates.filter((c) => /scratch only/.test(c.governingTextReproducibility.qing)).map((c) => c.packId) },
  r10: r10.outcome,
  humanVerificationRequests: hw.requests.length,
  sourceVerified: 0,
  problems,
};
console.log(JSON.stringify(out, null, 2));
process.exitCode = problems.length ? 1 : 0;
