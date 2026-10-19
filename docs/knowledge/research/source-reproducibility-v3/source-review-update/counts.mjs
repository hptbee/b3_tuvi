#!/usr/bin/env node
// Read-only recount for source-review-update (Agent F, v3). Writes nothing.
// Usage (repo root): node docs/knowledge/research/source-reproducibility-v3/source-review-update/counts.mjs
// Optional: B3_SCRATCH=<session scratch root> re-hashes the local T1/V1/H1 text layers and re-finds each quote on its cited lines.
// Exit code 1 if a recomputed value disagrees with a stored one.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../../..');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const tl = (arr, f) => arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {});
const read = (p) => JSON.parse(fs.readFileSync(path.join(repo, p), 'utf8'));
const problems = [];
const same = (label, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) problems.push(`${label}: recomputed ${JSON.stringify(a)} vs stored ${JSON.stringify(b)}`); };

// ---- Task 1: candidate reassessment ----
const CA = JSON.parse(fs.readFileSync(path.join(here, 'CANDIDATE_REASSESSMENT.json'), 'utf8'));
for (const [k, v] of Object.entries(CA.inputs)) {
  const lf = sha(Buffer.from(fs.readFileSync(path.join(repo, v.path), 'utf8').replace(/\r\n/g, '\n'), 'utf8'));
  if (lf !== v.sha256LF) problems.push(`input ${k} changed: ${v.path}`);
}
const frozen = read(CA.inputs.candidates.path);
const dos = read(CA.inputs.dossiers.path);
const fAll = [...frozen.candidates, ...frozen.newCandidates];
same('candidate ids', CA.candidates.map((c) => c.id), fAll.map((c) => c.id));
for (const c of CA.candidates) {
  const f = fAll.find((x) => x.id === c.id);
  same(`${c.id} currentScores = frozen finalScores`, Object.values(c.currentScores), f.finalScores);
  const d = dos.dossiers.find((x) => x.candidateRef === c.id);
  if (d) same(`${c.id} = dossier wave31Score`, Object.values(c.currentScores), d.criteria.map((x) => x.wave31Score));
  const allMet = Object.values(c.currentScores).every((s) => s === 'MET' || s === 'N_A');
  if (c.eligible !== allMet) problems.push(`${c.id}: eligible ${c.eligible} but all-MET is ${allMet}`);
  if (c.proposedChanges.length) problems.push(`${c.id}: has proposed changes; re-check every criterion`);
  for (const p of c.practicalBlockers) if (!CA.roles[p.who]) problems.push(`${c.id}: unknown role ${p.who}`);
  for (const n of [7, 9]) if (Object.values(c.currentScores)[n - 1] !== 'MET' && !c.practicalBlockers.some((p) => p.criterion === n)) problems.push(`${c.id}: c${n} open without a practical blocker`);
}
// re-derive Agent E coverage from the current excerpt index
const eix = read(CA.inputs.agentEIndex.path);
const ranges = {};
for (const [w, v] of Object.entries(eix.revisions || {})) ranges[w] = (v.ranges || []).map((r) => String(r.lines).split("-").map(Number)).map(([x, y]) => [x, y ?? x]);
for (const x of eix.sourceReviewRanges || []) (ranges[x.revision.witness] ??= []).push(x.lines);
for (const c of CA.candidates) for (const l of c.agentEExcerpts.governingQingLines) {
  const m = l.line.match(/^(WS[123]):(\d+)(?:-(\d+))?$/); const a = +m[2], z = +(m[3] ?? m[2]);
  let hit = true;
  for (let n = a; n <= z; n++) if (!(ranges[m[1]] || []).some(([x, y]) => x <= n && n <= y)) hit = false;
  if (hit !== l.committed) problems.push(`${c.id} ${l.line}: committed ${l.committed} but index says ${hit}`);
}
const ca = {
  candidates: CA.candidates.length,
  eligible: CA.candidates.filter((c) => c.eligible).length,
  scoreChangesProposed: CA.candidates.reduce((n, c) => n + c.proposedChanges.length, 0),
  c7NotMet: CA.candidates.filter((c) => c.currentScores['7 profile compatibility'] === 'NOT_MET').length,
  c9NotMet: CA.candidates.filter((c) => c.currentScores['9 independent designs'] === 'NOT_MET').length,
  anyCriterionMet: CA.candidates.filter((c) => Object.values(c.currentScores).includes('MET')).length,
  agentEExcerptsTouch: CA.candidates.filter((c) => c.agentEExcerpts.criteriaTouched.length).length,
  governingQingLinesCommitted: CA.candidates.flatMap((c) => c.agentEExcerpts.governingQingLines).filter((l) => l.committed).length,
  governingQingLinesListed: CA.candidates.flatMap((c) => c.agentEExcerpts.governingQingLines).length,
  sourceVerified: 0,
};
same('CANDIDATE_REASSESSMENT.counts', ca, CA.counts);

// ---- Task 2: copyrighted row registry ----
const RG = JSON.parse(fs.readFileSync(path.join(here, 'COPYRIGHTED_ROW_REGISTRY.json'), 'utf8'));
const inv = read(RG.inputs.inventory.path);
const invSel = inv.rows.filter((r) => /^(T1|V1|H1)/.test(r.witness) && r.state === 'MISSING_SOURCE');
const recount = tl(invSel, (r) => (r.witness === 'T1_TEXT' ? 'T1' : r.witness));
same('inventory recount by source', recount, RG.counts.bySource);
same('registry rowIds = inventory rowIds', RG.rows.map((r) => r.rowId).sort(), invSel.map((r) => r.rowId).sort());
for (const r of RG.rows) {
  const i = invSel.find((x) => x.rowId === r.rowId);
  if (i && (i.quoteSha256 ?? null) !== r.quoteSha256) problems.push(`${r.rowId}: quoteSha256 differs from v2 inventory`);
  if (r.classification.repoAxis !== 'MISSING_SOURCE') problems.push(`${r.rowId}: repoAxis`);
  if ('quote' in r || 'excerpt' in r) problems.push(`${r.rowId}: carries a text field`);
}
const rc = {
  rows: RG.rows.length,
  bySource: tl(RG.rows, (r) => r.source.scratchSource),
  byWitness: tl(RG.rows, (r) => r.source.witness),
  byKind: tl(RG.rows, (r) => `${r.source.scratchSource}|${r.kind}`),
  quoteRows: RG.rows.filter((r) => r.quoteSha256).length,
  quoteAtCitedLine: tl(RG.rows, (r) => `${r.source.scratchSource}|${r.textLayerCheck.quoteAtCitedLine}`),
  citedLinesShaMatchesV2: tl(RG.rows, (r) => String(r.textLayerCheck.citedLinesShaMatchesV2)),
  localCopyAxis: tl(RG.rows, (r) => `${r.source.scratchSource}|${r.classification.localCopyAxis}`),
  repoAxis: tl(RG.rows, (r) => r.classification.repoAxis),
  sourceVerified: 0,
};
same('COPYRIGHTED_ROW_REGISTRY.counts', rc, RG.counts);

// re-walk the frozen packet for excerpts (memory only) to check hashes and leaks
const PK = path.join(repo, 'docs/knowledge/research/knowledge-wave-3/supporting');
const ABBR = { 'SUPPORTING_STAR_SEMANTICS.json': 'SEM', 'BRIGHTNESS_PROVENANCE.json': 'BRI', 'TU_HOA_VARIANT_MATRIX.json': 'TUH', 'PROFILE_COMPATIBILITY.json': 'PRF', 'coverage-model.example.json': 'COV' };
const SCR = new Set(['WS1', 'WS2', 'WS3', 'T1', 'V1', 'H1', 'WQC', 'T1_TEXT', 'WS1_TEXT']);
const ex = new Map();
const walk = (o, p, f) => {
  if (Array.isArray(o)) return o.forEach((x, i) => walk(x, `${p}[${i}]`, f));
  if (!o || typeof o !== 'object') return;
  if ('compared' in o && 'agree' in o) return;
  const w = o.witness || o.key;
  if (w && 'locator' in o && SCR.has(w)) ex.set(`${ABBR[f]}:${p}`, o);
  for (const k of Object.keys(o)) if (!['locator', 'excerpt', 'cells'].includes(k)) walk(o[k], `${p}.${k}`, f);
};
for (const f of Object.keys(ABBR)) walk(JSON.parse(fs.readFileSync(path.join(PK, f), 'utf8')), '$', f);
let hashed = 0;
for (const r of RG.rows) {
  const q = ex.get(r.rowId)?.excerpt;
  if (q == null) { if (r.quoteSha256) problems.push(`${r.rowId}: hash without a packet excerpt`); continue; }
  if (sha(Buffer.from(q.normalize('NFC'), 'utf8')) !== r.quoteSha256) problems.push(`${r.rowId}: quote hash differs from packet`); else hashed++;
}
const own = fs.readdirSync(here).filter((f) => fs.statSync(path.join(here, f)).isFile()).map((f) => fs.readFileSync(path.join(here, f), 'utf8')).join('\n').normalize('NFC');
let leaks = 0;
for (const [id, o] of ex) {
  if (!['T1', 'V1', 'H1', 'T1_TEXT'].includes(o.witness || o.key) || !o.excerpt) continue;
  const q = o.excerpt.normalize('NFC');
  for (let i = 0; i + 16 <= q.length; i++) if (own.includes(q.slice(i, i + 16))) { leaks++; problems.push(`${id}: T1/V1/H1 text of 16+ characters found in this directory`); break; }
}

// optional scratch re-check
const root = process.env.B3_SCRATCH || null;
let rechecked = 0;
if (root) {
  const PUN = /[\s　​，。、；：！？「」『』（）()《》〈〉〔〕,.;:!?\-—…·︰'"<>\/=\[\]{}|#*~`_+]/g;
  const core = (s) => s.normalize('NFC').replace(/<\/?poem>/g, '').replace(/'''/g, '').replace(PUN, '');
  const L = {};
  for (const [k, v] of Object.entries(RG.localCopies)) {
    const p = path.join(root, v.scratchPath.replace('<session scratch>/', ''));
    if (!fs.existsSync(p)) { problems.push(`scratch ${k} missing`); continue; }
    const b = fs.readFileSync(p); if (sha(b) !== v.sha256) problems.push(`scratch ${k} sha256 changed`);
    L[k] = b.toString('utf8').split(/\r?\n/);
  }
  for (const r of RG.rows) {
    const lines = L[r.source.scratchSource]; if (!lines || !r.locator.ranges.length) continue;
    const h = sha(Buffer.from(r.locator.ranges.flatMap(([a, b]) => lines.slice(a - 1, b)).join('\n'), 'utf8'));
    if (h !== r.textLayerCheck.citedLinesSha256) problems.push(`${r.rowId}: cited-lines hash changed`);
    const q = ex.get(r.rowId)?.excerpt;
    if (q != null) {
      const found = r.locator.ranges.some(([a, b]) => core(lines.slice(a - 1, b).join('')).includes(core(q)));
      if (found !== r.textLayerCheck.quoteAtCitedLine) problems.push(`${r.rowId}: quoteAtCitedLine differs`);
    }
    rechecked++;
  }
}

console.log(JSON.stringify({
  candidateReassessment: ca,
  copyrightedRowRegistry: rc,
  inventoryRecount: recount,
  quoteHashesReDerivedFromPacket: hashed,
  copyrightLeaks: leaks,
  scratchRowsRechecked: root ? rechecked : 'skipped (set B3_SCRATCH)',
  problems,
}, null, 2));
process.exitCode = problems.length ? 1 : 0;
