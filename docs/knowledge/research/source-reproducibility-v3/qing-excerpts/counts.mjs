#!/usr/bin/env node
// Read-only recount for qing-excerpts (source-reproducibility-v3, Agent E). Writes nothing.
// Usage (repo root): node docs/knowledge/research/source-reproducibility-v3/qing-excerpts/counts.mjs
// Optional: B3_SCRATCH=<session scratch root> also re-hashes the fetched revision wikitexts
// (sv2/D/net/rev<id>.wikitext) and compares every committed excerpt line with them.
// Exit code 1 if anything recomputed disagrees with EXCERPT_INDEX.json or the excerpt files.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../../..');
export const V2_ROWS = 'docs/knowledge/research/source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json';
export const V2_REV = 'docs/knowledge/research/source-reproducibility-v2/wikisource-revisions/REVISION_EVIDENCE.json';
export const REVS = {
  WS1: { revid: 7913704, file: 'excerpts/ws1-7913704.txt' },
  WS2: { revid: 1963110, file: 'excerpts/ws2-1963110.txt' },
  WS3: { revid: 2268626, file: 'excerpts/ws3-2268626.txt' },
};
export const QING = Object.keys(REVS);
export const CONTEXT = 0; // owner bound is at most 2; reviewers R1/R2 asked for the minimum ranges
export const SCOPE_STATES = ['MISSING_SOURCE']; // owner decision: only Qing rows with no repo copy
// Extra ranges requested by the Lead for Source Review (not supporting-row citations); same context rule.
export const SOURCE_REVIEW_RANGES = [
  { id: 'SR-WS2-173-179', candidates: ['SR-C-01', 'SR-C-02'], witness: 'WS2', lines: [173, 179], purpose: 'pinned replacement for the unpinned WS2 limits excerpt: SR-C-01 rests on limits L6-7 (= WS2 173–175); SR-C-02 rests on limits L9-10 (= WS2 177–179, v1 correction SC-06); one range covers both. Lead request relayed from Agent F' },
  { id: 'SR-WS1-843', candidates: ['SR-C-08'], witness: 'WS1', lines: [843, 843], purpose: 'governing Qing line for SR-C-08 (combo_41; 定貴局); Lead request' },
];
export const SECTION_LEVEL_LINES = 60; // a locator-only row citing one range longer than this is a section, not a passage
const RANK = { EXACT: 0, SCRIPT_VARIANT: 1, HUMAN_REVIEW_REQUIRED: 2, MATERIAL_TEXT_DIFFERENCE: 3, MISSING_SOURCE: 4 };
const BR = '子丑寅卯辰巳午未申酉戌亥';

export const sha256 = (s) => crypto.createHash('sha256').update(s).digest('hex');
export const sha1 = (s) => crypto.createHash('sha1').update(s).digest('hex');
const tally = (arr, f) => arr.reduce((a, x) => ((a[f(x)] = (a[f(x)] || 0) + 1), a), {});
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(repo, p), 'utf8'));

// v2 normalisation (supporting-scratch/counts.mjs): NFC, drop whitespace, punctuation and wiki markup.
const PUN = /[\s　​，。、；：！？「」『』（）()《》〈〉〔〕,.;:!?\-—…·︰'"<>\/=\[\]{}|#*~`_+]/g;
export const core = (s) => s.normalize('NFC').replace(/<\/?poem>/g, '').replace(/'''/g, '').replace(PUN, '');

// Script canonicaliser from the v2 pairClasses: every SCRIPT pair a>b folds b onto a.
export function canonicaliser(pairClasses, classes = ['SCRIPT']) {
  const m = {};
  for (const [k, v] of Object.entries(pairClasses)) if (classes.includes(v)) { const [a, b] = k.split('>'); m[b] = a; }
  return (s) => [...s].map((ch) => m[ch] ?? ch).join('');
}

// Display width of a character in the fixed-width charts (CJK and full-width forms take two columns).
const width = (ch) => { const c = ch.codePointAt(0); return (c >= 0x1100 && (c <= 0x115f || (c >= 0x2e80 && c <= 0xa4cf) || (c >= 0xac00 && c <= 0xd7a3) || (c >= 0xf900 && c <= 0xfaff) || (c >= 0xfe30 && c <= 0xfe4f) || (c >= 0xff00 && c <= 0xff60) || (c >= 0xffe0 && c <= 0xffe6) || c >= 0x20000)) ? 2 : 1; };
const columns = (seg) => { const out = []; let col = 0; for (const ch of seg) { if (ch !== ' ') out.push([col, ch]); col += width(ch); } return out; };

// WS2 禄权科忌图 (L489–513): cells printed as vertical columns, read right to left, top to bottom;
// the bottom line of each cell carries its branch label. Returns { branch: reading }.
export function verticalCells(lines) {
  const cells = {};
  let block = [];
  const flush = () => {
    if (block.length < 2) { block = []; return; }
    const segs = block.map((l) => l.split('|').slice(1, -1));
    const label = segs[segs.length - 1];
    label.forEach((lab, i) => {
      const b = lab.trim();
      if (b.length !== 1 || !BR.includes(b)) return;
      const byCol = new Map();
      for (const s of segs.slice(0, -1)) for (const [c, ch] of columns(s[i] ?? '')) { if (!byCol.has(c)) byCol.set(c, ''); byCol.set(c, byCol.get(c) + ch); }
      cells[b] = [...byCol.keys()].sort((x, y) => y - x).map((c) => byCol.get(c)).join('');
    });
    block = [];
  };
  for (const l of lines) { if (l.startsWith('|')) block.push(l); else flush(); }
  flush();
  return cells;
}

// WS2 十二宮廟旺 chart (L517–565): header row of grades, then one three-line block per branch.
// Returns { branch: { grade: concatenated cell text } }.
export function brightnessChart(lines) {
  const rowsOf = lines.filter((l) => l.startsWith('|')).map((l) => l.split('|').slice(1, -1).map((x) => x.trim()));
  const header = rowsOf[0].slice(1);
  const out = {};
  for (let i = 1; i + 2 < rowsOf.length + 1; i += 3) {
    const blk = rowsOf.slice(i, i + 3); if (blk.length < 3) break;
    const b = blk.map((r) => r[0]).join('');
    out[b] = Object.fromEntries(header.map((g, k) => [g, blk.map((r) => r[k + 1]).join('')]));
  }
  return { header, out };
}
const GRADE_TRAD = { 庙: '廟' };
export function deriveStar(chart, abbr) {
  const cells = {};
  for (const b of BR) { const row = chart.out[b]; if (!row) continue; for (const [g, t] of Object.entries(row)) if (t.includes(abbr)) cells[b] = g; }
  return cells;
}

// Classify one v2 row against the committed text of its cited lines.
export function classify(row, cited, allLines, canon, canonDisputed) {
  if (row.kind === 'QUOTE') {
    const q = core(row.quote), t = core(cited);
    if (t.includes(q)) return { classification: 'EXACT', basis: 'quote, normalised, is a substring of the cited lines' };
    if (canon(t).includes(canon(q))) return { classification: 'SCRIPT_VARIANT', basis: 'quote matches the cited lines only after folding SCRIPT pairs' };
    if (canonDisputed(t).includes(canonDisputed(q))) return { classification: 'HUMAN_REVIEW_REQUIRED', basis: 'match depends on a DISPUTED_PAIR' };
    if (row.scratch.check === 'AT_CITED_GRID_CELL') {
      const cells = verticalCells(allLines);
      const hit = Object.entries(cells).find(([, r]) => core(r).includes(q));
      if (hit) return { classification: 'EXACT', basis: `quote is the vertical reading of the ${hit[0]} cell of the 禄权科忌图 grid (columns right to left, top to bottom)` };
    }
    return { classification: 'MISSING_SOURCE', basis: 'quote not found on the committed cited lines' };
  }
  if (row.kind === 'PROSE_LOCATOR' || row.kind === 'MD_ONLY_LOCATOR') {
    return sha256(cited) === row.scratch.citedLinesSha256
      ? { classification: 'EXACT', basis: 'locator only: the committed cited lines are byte-identical to the scratch lines v2 hashed (citedLinesSha256); the prose claim itself is not a quotation and its interpretation is not checked' }
      : { classification: 'MISSING_SOURCE', basis: 'cited lines differ from the v2 citedLinesSha256' };
  }
  // CELL_SET
  const m = row.scratch.cellCheck?.method ?? '';
  if (m.startsWith('WQC_TABLE')) {
    const abbr = m.match(/abbreviation (\S)/)[1];
    const chart = brightnessChart(allLines);
    const d = deriveStar(chart, abbr);
    let lit, can;
    if ('graded' in row.cells) {
      const g = [...BR].filter((b) => d[b]);
      const derived = { negative: g.filter((b) => d[b] === '落陷').join(''), nonPositive: g.filter((b) => !['庙', '旺', '得地'].includes(d[b])).join(''), graded: g.join('') };
      lit = can = JSON.stringify(derived) === JSON.stringify(row.cells);
    } else {
      lit = JSON.stringify(d) === JSON.stringify(Object.fromEntries([...BR].filter((b) => row.cells[b]).map((b) => [b, row.cells[b]])));
      const dd = Object.fromEntries(Object.entries(d).map(([b, g]) => [b, GRADE_TRAD[g] ?? g]));
      can = JSON.stringify(dd) === JSON.stringify(Object.fromEntries([...BR].filter((b) => row.cells[b]).map((b) => [b, row.cells[b]])));
    }
    if (lit) return { classification: 'EXACT', basis: `cells re-derived from the committed chart lines (star abbreviation ${abbr}; positive = 庙/旺/得地, negative = 落陷)` };
    if (can) return { classification: 'SCRIPT_VARIANT', basis: `cells re-derived from the committed chart lines (star abbreviation ${abbr}); the row writes the grade 廟 where the chart prints 庙` };
    return { classification: 'MISSING_SOURCE', basis: `cells not re-derived from the committed chart (abbreviation ${abbr})` };
  }
  if (m.startsWith('WS2 禄权科忌图')) {
    const cells = verticalCells(allLines);
    const miss = Object.entries(row.cells).filter(([b, g]) => !(cells[b] && core(cells[b]).includes(core(g))));
    return miss.length === 0
      ? { classification: 'EXACT', basis: 'each branch cell, read vertically from the committed grid lines, contains the row\'s grade text' }
      : { classification: 'MISSING_SOURCE', basis: `grade text not in cells: ${miss.map(([b]) => b).join('')}` };
  }
  // grade terms (and branch chars) present in the cited lines
  const t = core(cited);
  const terms = [...new Set(Object.entries(row.cells).flatMap(([b, g]) => [b, ...String(g).split(';').map((x) => x.replace(/\s*\(text\)$/, ''))]).filter((x) => x && !['negative', 'nonPositive', 'graded'].includes(x)))];
  const graded = 'graded' in row.cells;
  const want = graded ? [...new Set(row.cells.graded)] : terms;
  const lit = want.filter((x) => !t.includes(core(x)));
  const can = want.filter((x) => !canon(t).includes(canon(core(x))));
  if (lit.length === 0) return { classification: 'EXACT', basis: graded ? 'table set of branch lists: every graded branch character occurs on the committed cited lines; the grades are not re-derived' : 'every grade term and branch character occurs literally on the committed cited lines; the branch-to-grade association is not re-derived' };
  if (can.length === 0) return { classification: 'SCRIPT_VARIANT', basis: `grade terms occur on the committed cited lines only after folding SCRIPT pairs (${lit.join(', ')})` };
  return { classification: 'HUMAN_REVIEW_REQUIRED', basis: `not printed on the committed cited lines, even after folding SCRIPT pairs: ${can.join(', ')}. The cell values expand or interpret the line, so a human reading is needed` };
}

// Parse an excerpt file into { ranges: [{a,b,startLine}], lineAt(n) }.
export function parseExcerpt(text, revid, revSha1) {
  const problems = [];
  if (text.includes('\r')) problems.push('CR found');
  if (!text.endsWith('\n')) problems.push('no trailing newline');
  const L = text.slice(0, -1).split('\n');
  const ranges = []; const map = new Map();
  let cur = null;
  L.forEach((l, i) => {
    const h = l.match(/^@@ rev=(\d+) lines=(\d+)-(\d+) sha1=([0-9a-f]{40})$/);
    if (h) {
      if (cur && cur.next !== cur.b + 1) problems.push(`range ${cur.a}-${cur.b} has ${cur.next - cur.a} lines`);
      if (Number(h[1]) !== revid || h[4] !== revSha1) problems.push(`header at file line ${i + 1} names rev ${h[1]} sha1 ${h[4]}`);
      cur = { a: Number(h[2]), b: Number(h[3]), headerLine: i + 1, next: Number(h[2]), lines: [] };
      ranges.push(cur); return;
    }
    if (!cur) { problems.push(`text before the first header at file line ${i + 1}`); return; }
    cur.lines.push({ n: cur.next, fileLine: i + 1, text: l });
    if (map.has(cur.next) && map.get(cur.next).text !== l) problems.push(`L${cur.next} differs between two ranges`);
    if (!map.has(cur.next)) map.set(cur.next, { fileLine: i + 1, text: l });
    cur.next++;
  });
  if (cur && cur.next !== cur.b + 1) problems.push(`range ${cur.a}-${cur.b} has ${cur.next - cur.a} lines`);
  return { ranges: ranges.map(({ a, b, headerLine, lines }) => ({ a, b, headerLine, lines })), map, problems };
}

// The committed range that wholly contains source lines a..b, with its lines.
export function locate(parsed, a, b) {
  const r = parsed.ranges.find((x) => x.a <= a && x.b >= b);
  if (!r) return null;
  const ls = r.lines.slice(a - r.a, b - r.a + 1);
  return { fileLines: [ls[0].fileLine, ls[ls.length - 1].fileLine], texts: ls.map((x) => x.text) };
}

// One range per distinct cited range (padded by CONTEXT); identical or wholly contained ranges are
// dropped; ranges are never merged, so overlapping ranges keep separate headers.
export function neededRanges(entries, nLines) {
  const per = {};
  for (const e of entries) for (const c of e.cited) (per[e.revision.witness] ??= []).push([Math.max(1, c.lines[0] - CONTEXT), Math.min(nLines[e.revision.witness], c.lines[1] + CONTEXT)]);
  for (const k of Object.keys(per)) {
    const s = [...new Map(per[k].map((r) => [r.join('-'), r])).values()];
    per[k] = s.filter((r) => !s.some((o) => o !== r && o[0] <= r[0] && o[1] >= r[1])).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  }
  return per;
}

export const better = (a, b) => (RANK[a] <= RANK[b] ? a : b);

function main() {
  const problems = [];
  const v2 = readJson(V2_ROWS);
  const ev = readJson(V2_REV);
  const idx = JSON.parse(fs.readFileSync(path.join(here, 'EXCERPT_INDEX.json'), 'utf8'));
  const canon = canonicaliser(v2.pairClasses);
  const canonD = canonicaliser(v2.pairClasses, ['SCRIPT', 'DISPUTED_PAIR']);
  const rev = {};
  for (const w of QING) {
    const r = ev.revisions.find((x) => x.revid === REVS[w].revid);
    if (!r || r.mediawikiSha1 !== r.sha1OfFetchedContent) problems.push(`${w}: revision evidence missing or sha1 mismatch`);
    rev[w] = { revid: r.revid, sha1: r.mediawikiSha1, sha256: r.fetchedSha256, lines: r.fetchedLines };
    const fp = path.join(here, REVS[w].file);
    const exists = fs.existsSync(fp);
    if (exists !== (idx.revisions[w].excerptFile != null)) problems.push(`${w}: excerpt file presence differs from the index`);
    const text = exists ? fs.readFileSync(fp, 'utf8') : '\n';
    rev[w].exists = exists;
    rev[w].parsed = exists ? parseExcerpt(text, r.revid, r.mediawikiSha1) : { ranges: [], map: new Map(), problems: [] };
    rev[w].chars = exists ? [...text].length : 0; rev[w].bytes = exists ? Buffer.byteLength(text) : 0;
    rev[w].wikitextChars = rev[w].parsed.ranges.reduce((s, x) => s + x.lines.reduce((t, l) => t + [...l.text].length, 0), 0);
    for (const p of rev[w].parsed.problems) problems.push(`${REVS[w].file}: ${p}`);
    const recorded = idx.revisions[w].ranges ?? [];
    const P0 = rev[w].parsed;
    const got = P0.ranges.map(({ a, b, lines }) => ({ lines: `${a}-${b}`, sha256: sha256(lines.map((l) => l.text).join('\n')) }));
    if (JSON.stringify(got) !== JSON.stringify(recorded)) problems.push(`${w}: committed range contents differ from the sha256 recorded in EXCERPT_INDEX.json`);
    if (idx.revisions[w].mediawikiSha1 !== r.mediawikiSha1 || idx.revisions[w].fetchedSha256 !== r.fetchedSha256) problems.push(`${w}: index revision binding differs from v2 evidence`);
  }
  const v2ById = new Map(v2.rows.map((r) => [r.rowId, r]));
  if (idx.rows.length !== v2.rows.length) problems.push(`index has ${idx.rows.length} rows, v2 has ${v2.rows.length}`);
  if (new Set(idx.rows.map((e) => e.rowId)).size !== idx.rows.length) problems.push('duplicate rowId in index');
  for (const r of v2.rows) if (!idx.rows.some((e) => e.rowId === r.rowId)) problems.push(`v2 row not indexed: ${r.rowId}`);

  let rechecked = 0;
  for (const e of idx.rows) {
    const r = v2ById.get(e.rowId); if (!r) { problems.push(`indexed row not in v2: ${e.rowId}`); continue; }
    if (e.v2State !== r.repoReproducibility.state) problems.push(`${e.rowId}: v2State`);
    if (!e.excerpted) {
      if (QING.includes(r.scratchSource) && SCOPE_STATES.includes(e.v2State) && !e.reason?.startsWith('SECTION_LEVEL_LOCATOR')) problems.push(`${e.rowId}: in-scope Qing row left out without a stated reason`);
      if (QING.includes(r.scratchSource) && !SCOPE_STATES.includes(e.v2State) && !e.reason?.startsWith('OUT_OF_OWNER_SCOPE')) problems.push(`${e.rowId}: out-of-scope Qing row without the scope reason`);
      if (e.afterState !== e.v2State) problems.push(`${e.rowId}: afterState changed without an excerpt`);
      continue;
    }
    const w = r.scratchSource; const P = rev[w].parsed;
    if (!SCOPE_STATES.includes(e.v2State)) problems.push(`${e.rowId}: excerpted although outside the owner scope`);
    if (e.revision.revid !== rev[w].revid || e.revision.sha1 !== rev[w].sha1) problems.push(`${e.rowId}: revision`);
    if (JSON.stringify(e.cited.map((c) => c.lines)) !== JSON.stringify(r.cited.ranges)) problems.push(`${e.rowId}: cited ranges differ from v2`);
    const parts = [];
    for (const c of e.cited) {
      const loc = locate(P, c.lines[0], c.lines[1]);
      if (!loc) { problems.push(`${e.rowId}: L${c.lines.join('-')} not committed in one range`); continue; }
      if (JSON.stringify(loc.fileLines) !== JSON.stringify(c.excerptFileLines)) problems.push(`${e.rowId}: excerpt file line mapping`);
      if (c.excerptFile !== REVS[w].file) problems.push(`${e.rowId}: excerpt file`);
      parts.push(loc.texts.join('\n'));
    }
    const cited = parts.join('\n');
    if (sha256(cited) !== e.citedLinesSha256) problems.push(`${e.rowId}: citedLinesSha256 recomputed differs`);
    if (e.citedLinesSha256 !== r.scratch.citedLinesSha256) problems.push(`${e.rowId}: citedLinesSha256 differs from v2 scratch hash`);
    let all = [];
    const [a0, b0] = [Math.min(...r.cited.ranges.map((x) => x[0])), Math.max(...r.cited.ranges.map((x) => x[1]))];
    for (let n = a0; n <= b0; n++) all.push(P.map.get(n)?.text ?? '');
    const c = classify(r, cited, all, canon, canonD);
    if (c.classification !== e.classification) problems.push(`${e.rowId}: classification ${c.classification} vs index ${e.classification}`);
    if (e.afterState !== e.classification) problems.push(`${e.rowId}: afterState must be the classification against the committed excerpt`);
    if (r.quote != null && sha256(r.quote.normalize('NFC')) !== r.quoteSha256) problems.push(`${e.rowId}: v2 quote hash`);
    rechecked++;
  }

  // the committed ranges are exactly the union of cited ranges padded by CONTEXT lines
  if (JSON.stringify((idx.sourceReviewRanges ?? []).map((x) => [x.id, x.candidates, x.revision.witness, x.lines])) !== JSON.stringify(SOURCE_REVIEW_RANGES.map((x) => [x.id, x.candidates, x.witness, x.lines]))) problems.push('sourceReviewRanges differ from SOURCE_REVIEW_RANGES');
  for (const x of idx.sourceReviewRanges ?? []) {
    const w = x.revision.witness; const loc = locate(rev[w].parsed, x.lines[0], x.lines[1]);
    if (!loc) { problems.push(`${x.id}: not committed in one range`); continue; }
    if (x.revision.revid !== rev[w].revid || x.revision.sha1 !== rev[w].sha1 || x.excerptFile !== REVS[w].file) problems.push(`${x.id}: revision or file`);
    if (JSON.stringify(loc.fileLines) !== JSON.stringify(x.excerptFileLines)) problems.push(`${x.id}: excerpt file line mapping`);
    if (sha256(loc.texts.join('\n')) !== x.citedLinesSha256) problems.push(`${x.id}: citedLinesSha256`);
  }
  const need = neededRanges([...idx.rows.filter((e) => e.excerpted).map((e) => ({ ...e, revision: { witness: v2ById.get(e.rowId).scratchSource } })), ...SOURCE_REVIEW_RANGES.map((x) => ({ cited: [{ lines: x.lines }], revision: { witness: x.witness } }))], Object.fromEntries(QING.map((w) => [w, rev[w].lines])));
  for (const w of QING) {
    const got = rev[w].parsed.ranges.map((x) => [x.a, x.b]);
    if (JSON.stringify(got) !== JSON.stringify(need[w] ?? [])) problems.push(`${w}: committed ranges are not exactly the minimal cited ranges`);
    if (!(need[w] ?? []).length && rev[w].exists) problems.push(`${w}: excerpt file present although no range is needed`);
  }

  // no T1/V1/H1/T1_TEXT excerpt run of 16+ characters anywhere in this directory
  const own = [];
  const walkDir = (d) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); if (f.isDirectory()) walkDir(p); else own.push(fs.readFileSync(p, 'utf8')); } };
  walkDir(here);
  const ownText = own.join('\n');
  const PK = path.join(repo, 'docs/knowledge/research/knowledge-wave-3/supporting');
  let modern = 0, leaks = 0;
  const walk = (o) => { if (Array.isArray(o)) return o.forEach(walk); if (!o || typeof o !== 'object') return; if (['T1', 'V1', 'H1', 'T1_TEXT'].includes(o.witness || o.key) && typeof o.excerpt === 'string') { modern++; for (let i = 0; i + 16 <= o.excerpt.length; i++) if (ownText.includes(o.excerpt.slice(i, i + 16))) { leaks++; problems.push(`modern-edition text of 16+ characters found in qing-excerpts/ (${o.locator})`); break; } } for (const v of Object.values(o)) walk(v); };
  for (const f of fs.readdirSync(PK).filter((f) => f.endsWith('.json'))) walk(JSON.parse(fs.readFileSync(path.join(PK, f), 'utf8')));

  // optional: compare against the fetched revisions in the session scratch
  let scratchLines = 'skipped (set B3_SCRATCH)';
  if (process.env.B3_SCRATCH) {
    scratchLines = 0;
    for (const w of QING) {
      const p = path.join(process.env.B3_SCRATCH, 'sv2/D/net', `rev${rev[w].revid}.wikitext`);
      if (!fs.existsSync(p)) { problems.push(`scratch revision missing: ${p}`); continue; }
      const b = fs.readFileSync(p);
      if (sha256(b) !== rev[w].sha256) problems.push(`${w}: scratch sha256 differs`);
      if (sha1(b) !== rev[w].sha1) problems.push(`${w}: scratch sha1 differs from the MediaWiki sha1`);
      const L = b.toString('utf8').split('\n');
      if (L.length !== rev[w].lines) problems.push(`${w}: scratch line count`);
      for (const rg of rev[w].parsed.ranges) for (const { n, text } of rg.lines) { if (L[n - 1] !== text) problems.push(`${w} L${n}: committed line differs from the revision`); else scratchLines++; }
    }
  }

  const ex = idx.rows.filter((e) => e.excerpted);
  const out = {
    rows: idx.rows.length,
    qingRows: idx.rows.filter((e) => QING.includes(e.scratchSource)).length,
    qingByWitness: tally(idx.rows.filter((e) => QING.includes(e.scratchSource)), (e) => e.witness),
    qingMissingBefore: idx.rows.filter((e) => QING.includes(e.scratchSource) && e.v2State === 'MISSING_SOURCE').length,
    excerpted: ex.length,
    classificationAgainstExcerpt: tally(ex, (e) => e.classification),
    before: tally(idx.rows, (e) => e.v2State),
    after: tally(idx.rows, (e) => e.afterState),
    beforeByWitness: idx.rows.reduce((a, e) => { (a[e.scratchSource] ??= {})[e.v2State] = (a[e.scratchSource][e.v2State] || 0) + 1; return a; }, {}),
    afterByWitness: idx.rows.reduce((a, e) => { (a[e.scratchSource] ??= {})[e.afterState] = (a[e.scratchSource][e.afterState] || 0) + 1; return a; }, {}),
    files: Object.fromEntries(QING.filter((w) => rev[w].exists).map((w) => [REVS[w].file, { ranges: rev[w].parsed.ranges.length, linesCommitted: rev[w].parsed.ranges.reduce((s, x) => s + x.lines.length, 0), distinctSourceLines: rev[w].parsed.map.size, charsWholeFile: rev[w].chars, wikitextCharsNoLF: rev[w].wikitextChars, bytes: rev[w].bytes, rangesOver12Lines: rev[w].parsed.ranges.filter((x) => x.b - x.a + 1 > 12).map((x) => `${x.a}-${x.b}`) }])),
    rowsRechecked: rechecked,
    modernEditionExcerptsChecked: modern,
    modernEditionLeaks: leaks,
    scratchLinesCompared: scratchLines,
  };
  for (const k of ['before', 'after', 'classificationAgainstExcerpt', 'files']) if (JSON.stringify(out[k]) !== JSON.stringify(idx.counts[k])) problems.push(`counts.${k}: recomputed ${JSON.stringify(out[k])} vs stored ${JSON.stringify(idx.counts[k])}`);
  console.log(JSON.stringify(out, null, 1));
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.error('OK');
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();
