#!/usr/bin/env node
// Read-only recount for supporting-scratch (Agent E, HWSR-09). Writes nothing.
// Usage (repo root): node docs/knowledge/research/source-reproducibility-v2/supporting-scratch/counts.mjs
// Optional: B3_SCRATCH=<session scratch root> to re-hash the scratch sources and re-find excerpts on their cited lines.
// Exit code 1 if a recomputed value disagrees with a stored one.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../../..');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const tl = (arr, f) => arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {});
const doc = JSON.parse(fs.readFileSync(path.join(here, 'SUPPORTING_SCRATCH_ROWS.json'), 'utf8'));
const rows = doc.rows;
const problems = [];
const same = (label, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) problems.push(`${label}: recomputed ${JSON.stringify(a)} vs stored ${JSON.stringify(b)}`); };

// 1. counts from the rows
const crw = rows.filter((r) => ['T1', 'V1', 'H1'].includes(r.scratchSource) && r.kind === 'QUOTE');
const c = {
  rows: rows.length,
  byKind: tl(rows, (r) => r.kind),
  byState: tl(rows, (r) => r.repoReproducibility.state),
  byWitnessAndState: rows.reduce((a, r) => { (a[r.scratchSource] ??= {})[r.repoReproducibility.state] = (a[r.scratchSource][r.repoReproducibility.state] || 0) + 1; return a; }, {}),
  byFile: tl(rows, (r) => r.file.split('/').pop()),
  scratchCheck: tl(rows, (r) => r.scratch.check),
  cellCheck: tl(rows.filter((r) => r.scratch.cellCheck), (r) => r.scratch.cellCheck.result),
  crossEditionRepoWitness: tl(rows.filter((r) => r.repoReproducibility.crossEditionRepoWitness), (r) => r.repoReproducibility.crossEditionRepoWitness.comparison),
  copyrightedQuotesInFrozenPacket: { total: crw.length, over15Chars: crw.filter((r) => r.quoteChars > 15).length },
  knownConflictTags: tl(rows.flatMap((r) => r.knownConflicts.map((k) => k.split(/[:( ]/)[0])), (x) => x),
};
for (const k of Object.keys(c)) same(`counts.${k}`, c[k], doc.counts[k]);
if (new Set(rows.map((r) => r.rowId)).size !== rows.length) problems.push('duplicate rowId');
const STATES = ['EXACT', 'SCRIPT_VARIANT', 'HUMAN_REVIEW_REQUIRED', 'MATERIAL_TEXT_DIFFERENCE', 'MISSING_SOURCE'];
for (const r of rows) if (r.referenceAxis !== 'REPO_COPY') problems.push(`${r.rowId}: referenceAxis`);
for (const r of rows) if (!STATES.includes(r.repoReproducibility.state)) problems.push(`${r.rowId}: state ${r.repoReproducibility.state}`);

// 2. completeness and anchoring against the frozen packet (re-walk its JSON)
const PK = path.join(repo, 'docs/knowledge/research/knowledge-wave-3/supporting');
const ABBR = { 'SUPPORTING_STAR_SEMANTICS.json': 'SEM', 'BRIGHTNESS_PROVENANCE.json': 'BRI', 'TU_HOA_VARIANT_MATRIX.json': 'TUH', 'PROFILE_COMPATIBILITY.json': 'PRF', 'coverage-model.example.json': 'COV' };
const SCR = new Set(['WS1', 'WS2', 'WS3', 'T1', 'V1', 'H1', 'WQC', 'T1_TEXT', 'WS1_TEXT']);
const expected = [];
const walk = (f, o, p) => {
  if (Array.isArray(o)) return o.forEach((x, i) => walk(f, x, `${p}[${i}]`));
  if (!o || typeof o !== 'object') return;
  if ('compared' in o && 'agree' in o) return;
  const w = o.witness || o.key;
  if (w && 'locator' in o && SCR.has(w)) expected.push({ id: `${ABBR[f]}:${p}`, o });
  const ts = p.match(/tableSets\.(\w+)\.(sun|moon)$/); if (ts && SCR.has(ts[1])) expected.push({ id: `${ABBR[f]}:${p}`, o: { cells: { negative: o.negative, nonPositive: o.nonPositive, graded: o.graded } } });
  if (/majorTable\.t1\.[^.]+$/.test(p) && o.sourceLines) expected.push({ id: `${ABBR[f]}:${p}`, o });
  for (const k of Object.keys(o)) if (!['locator', 'excerpt', 'cells'].includes(k)) walk(f, o[k], `${p}.${k}`);
};
for (const f of Object.keys(ABBR)) walk(f, JSON.parse(fs.readFileSync(path.join(PK, f), 'utf8')), '$');
const byId = new Map(rows.map((r) => [r.rowId, r]));
let anchored = 0;
for (const e of expected) {
  const r = byId.get(e.id);
  if (!r) { problems.push(`packet source object without a row: ${e.id}`); continue; }
  if (e.o.excerpt != null && sha(Buffer.from(e.o.excerpt.normalize('NFC'), 'utf8')) !== r.quoteSha256) problems.push(`${e.id}: quote sha256 differs from the packet`);
  if (e.o.excerpt == null && e.o.cells && sha(Buffer.from(JSON.stringify(e.o.cells), 'utf8')) !== r.cellsSha256) problems.push(`${e.id}: cells sha256 differs from the packet`);
  anchored++;
}
const structuralRows = rows.filter((r) => ['QUOTE', 'CELL_SET', 'LOCATOR_ONLY'].includes(r.kind)).length;
if (structuralRows !== expected.length) problems.push(`structural rows ${structuralRows} vs packet source objects ${expected.length}`);

// 3. repo copies: hashes and the recorded EXACT / SCRIPT_VARIANT matches
const pairs = doc.pairClasses;
const PUN = /[\s　​，。、；：！？「」『』（）()《》〈〉〔〕,.;:!?\-—…·︰'"<>\/=\[\]{}|#*~`_+]/g;
const core = (s) => s.normalize('NFC').replace(/<\/?poem>/g, '').replace(/'''/g, '').replace(PUN, '');
for (const x of [...doc.repoCopies, ...doc.crossEditionRepoWitnesses]) if (sha(fs.readFileSync(path.join(repo, x.path))) !== x.sha256) problems.push(`repo copy hash changed: ${x.path}`);
let rederived = 0;
for (const r of rows) {
  const rp = r.repoReproducibility;
  const q = r.quote ?? expected.find((e) => e.id === r.rowId)?.o.excerpt ?? null;
  if (!['EXACT', 'SCRIPT_VARIANT'].includes(rp.state) || !rp.path || q == null || core(q).length < 6) continue;
  const map = {}; for (const d of rp.differences) { const [a, b] = d.pair.split('>'); map[a] = b; if (pairs[d.pair] !== 'SCRIPT') problems.push(`${r.rowId}: pair ${d.pair} not SCRIPT`); }
  const conv = [...core(q)].map((ch) => map[ch] ?? ch).join('');
  const span = fs.readFileSync(path.join(repo, rp.path), 'utf8').split(/\r?\n/).slice(rp.lines[0] - 1, rp.lines[1]).join('');
  if (!core(span).includes(conv)) problems.push(`${r.rowId}: recorded repo match not re-found at ${rp.path}:${rp.lines.join('-')}`);
  else rederived++;
}

// 4. no T1/V1/H1 text of more than 15 characters in this directory
const own = fs.readdirSync(here).map((f) => fs.readFileSync(path.join(here, f), 'utf8')).join('\n');
let leaks = 0;
for (const e of expected) {
  if (!['T1', 'V1', 'H1', 'T1_TEXT'].includes(e.o.witness || e.o.key)) continue;
  const q = e.o.excerpt; if (!q) continue;
  for (let i = 0; i + 16 <= q.length; i++) if (own.includes(q.slice(i, i + 16))) { leaks++; problems.push(`${e.id}: copyrighted text of 16+ characters found in supporting-scratch/`); break; }
}

// 5. optional scratch re-check
const scratchRoot = process.env.B3_SCRATCH || null;
let scratchChecked = 0;
if (scratchRoot) {
  const cache = {};
  for (const [k, s] of Object.entries(doc.sources)) {
    const p = path.join(scratchRoot, s.scratchPath.replace('<session scratch>/', ''));
    if (!fs.existsSync(p)) continue;
    const b = fs.readFileSync(p); if (sha(b) !== s.sha256) problems.push(`scratch ${k}: sha256 changed`);
    cache[k] = b.toString('utf8').split(/\r?\n/);
  }
  for (const r of rows) {
    const L = cache[r.scratchSource]; if (!L || r.scratch.check !== 'AT_CITED_LINES') continue;
    const e = expected.find((x) => x.id === r.rowId); if (!e?.o.excerpt) continue;
    const q = core(e.o.excerpt);
    if (!r.cited.ranges.some(([a, b]) => core(L.slice(a - 1, b).join('')).includes(q))) problems.push(`${r.rowId}: excerpt not on cited scratch lines`);
    else scratchChecked++;
  }
}

console.log(JSON.stringify({
  ...c,
  packetSourceObjects: expected.length,
  anchoredToPacket: anchored,
  repoMatchesReDerived: rederived,
  copyrightLeaks: leaks,
  scratchRowsRechecked: scratchRoot ? scratchChecked : 'skipped (set B3_SCRATCH)',
  sourceVerified: 0,
  problems,
}, null, 2));
process.exitCode = problems.length ? 1 : 0;
