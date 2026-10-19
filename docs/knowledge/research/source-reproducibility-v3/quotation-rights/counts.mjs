#!/usr/bin/env node
// Read-only recount for quotation-rights (Agent C, source-reproducibility-v3, P1). Writes nothing.
// Usage (repo root): node docs/knowledge/research/source-reproducibility-v3/quotation-rights/counts.mjs
// Optional: B3_SCRATCH=<session scratch root> re-runs the full detection against the T1/V1/H1 text layers
// (which stay outside the repository) and requires the stored inventory to equal the fresh result.
// Exit code 1 on any disagreement. Not legal advice; no source text is printed.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const here = path.dirname(fileURLToPath(import.meta.url));
export const REPO = path.resolve(here, '../../../../..');
export const ROOT = 'docs/knowledge/research';
const SELF = 'docs/knowledge/research/source-reproducibility-v3';
export const K = 12; export const RUN_MIN = 20; export const STRUCT_MIN_NFC = 16;
export const SRC = {
  T1: { scratch: 'sv2/t1/tb_pypdf_regenerated.txt', sourceId: 'thai-thu-lang-tan-bien', sha256: '7f1b3195cd2f96227dc881aa2f01046cf1f8ea3311cb4d7cec2ee35a39c1b024' },
  V1: { scratch: 'vn/vtl/vtl.u.txt', sourceId: 'vu-tai-luc-toan-thu', sha256: 'afb95d13d6b87a8f01878c00f188eb62c544ba71d0d45e369dc12d3855512d52' },
  H1: { scratch: 'vn/hs.nfc.txt', sourceId: 'nguyen-phat-loc-ham-so', sha256: '52c2ebd1532669aae9c0c32436afa932ff6c50d960241f34c070497f2b0ca0ff' },
};
const PRI = ['T1', 'V1', 'H1'];

// ---------------------------------------------------------------- helpers
export const sha = (s) => crypto.createHash('sha256').update(Buffer.isBuffer(s) ? s : Buffer.from(s, 'utf8')).digest('hex');
const isCore = (ch) => /[\p{L}\p{N}]/u.test(ch);
export function coreMap(s) {
  const c = []; const idx = []; let i = 0;
  for (const ch of s) { if (isCore(ch)) for (const l of ch.toLowerCase()) { c.push(l); idx.push(i); } i += ch.length; }
  return { c, idx };
}
const coreOf = (s) => coreMap(s).c.join('');
const keyPath = (p, k) => (typeof k === 'number' ? `${p}[${k}]` : /^[A-Za-z_$][\w$]*$/.test(k) ? `${p}.${k}` : [...k].length <= 15 ? `${p}[${JSON.stringify(k)}]` : `${p}[#k:${sha(k.normalize('NFC')).slice(0, 12)}]`);
// Minimal JSON walker that records the 1-based line of every string value and key.
export function jsonStrings(raw) {
  let i = 0; let line = 1; const out = [];
  const ws = () => { while (i < raw.length && /\s/.test(raw[i])) { if (raw[i] === '\n') line++; i++; } };
  const str = () => { const l = line; let j = i + 1; let esc = false; for (; j < raw.length; j++) { const ch = raw[j]; if (ch === '\n') line++; if (esc) { esc = false; continue; } if (ch === '\\') { esc = true; continue; } if (ch === '"') break; } const v = JSON.parse(raw.slice(i, j + 1)); i = j + 1; return { v, l }; };
  const val = (p) => {
    ws(); const ch = raw[i];
    if (ch === '{') { i++; ws(); if (raw[i] === '}') { i++; return; } let kn = 0; for (;;) { ws(); const k = str(); out.push({ path: `${p}{key#${kn++}}`, line: k.l, value: k.v, isKey: true }); ws(); i++; val(keyPath(p, k.v)); ws(); if (raw[i] === ',') { i++; continue; } i++; return; } }
    if (ch === '[') { i++; ws(); if (raw[i] === ']') { i++; return; } let n = 0; for (;;) { val(`${p}[${n++}]`); ws(); if (raw[i] === ',') { i++; continue; } i++; return; } }
    if (ch === '"') { const s = str(); out.push({ path: p, line: s.l, value: s.v }); return; }
    while (i < raw.length && !/[,\]}\s]/.test(raw[i])) i++;
  };
  val('$'); return out;
}
export function getByPath(o, p) {
  const re = /\.([A-Za-z_$][\w$]*)|\[(\d+)\]|\[("(?:[^"\\]|\\.)*")\]|\[#k:([0-9a-f]{12})\]|\{key#(\d+)\}/g; let m; const chain = [o]; let x = o;
  while ((m = re.exec(p))) {
    if (m[5] !== undefined) { x = Object.keys(x ?? {})[+m[5]]; chain.push(x); continue; }
    const k = m[1] ?? (m[2] !== undefined ? +m[2] : m[3] !== undefined ? JSON.parse(m[3]) : Object.keys(x ?? {}).find((q) => sha(q.normalize('NFC')).slice(0, 12) === m[4]));
    x = x?.[k]; chain.push(x);
  }
  return { x, chain };
}
export function listFiles(repo = REPO) {
  const files = [];
  const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) { const p = path.join(d, e.name); const rel = path.relative(repo, p).replace(/\\/g, '/'); if (e.isDirectory()) { if (rel === SELF) continue; walk(p); } else if (/\.(json|jsonl|md|txt|mjs|js|ts|py|html)$/.test(e.name)) files.push(rel); } };
  walk(path.join(repo, ROOT)); return files;
}
const packetOf = (rel) => { const parts = rel.slice(ROOT.length + 1).split('/'); if (parts.length === 1) return '(research root)'; if (parts.length >= 3) return parts.slice(0, 2).join('/'); return parts[0]; };
const lfSha = (buf) => sha(Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'), 'utf8'));
function unitsOf(rel, raw) {
  let parsed = null; let units = null;
  if (/\.json$/.test(rel)) { try { parsed = JSON.parse(raw); units = jsonStrings(raw).map((u) => ({ ...u, kind: 'json' })); } catch { parsed = null; } }
  if (!units) { const L = raw.split(/\r?\n/); units = L.map((v, n) => ({ path: `L${n + 1}`, line: n + 1, value: v, kind: 'line', prev: L[n - 1] ?? '', next: L[n + 1] ?? '' })); }
  return { parsed, units };
}

// ---------------------------------------------------------------- classification rules
const SRC_RX = {
  T1: /\bT1\b|T1_|Tân Biên|Tan Bien|tanbien|tan-bien|Thái Thứ Lang|thai-thu-lang|\btb_pypdf|vn\/tb\//i,
  V1: /\bV1\b(?![-_ ]?(?:formula|projection|state|isolation))|V1_|Vũ Tài Lục|vu-tai-luc|\bvtl\b|Vu Tai Luc/i,
  H1: /\bH1\b|H1_|Hàm Số|Ham So|ham-so|Nguyễn Phát Lộc|nguyen-phat-loc|xemtuong|hs\.nfc/i,
};
const STRUCT_KEYS = ['witness', 'witnesses', 'sourceId', 'source', 'foundIn', 'key', 'family', 'sourceRef', 'scratchSource', 'editionId'];
const NOT_TEXT_KEY = /sha|hash|withheld|chars|len|count|status|state|policy|note|Id$|Ids$|path|file|locator|line|reason|check|class/i;
const QUOTE_KEY = /excerpt|quot|incipit|verbatim|snippet|exactText|sourceText|^text$|passage|Span$/i;
const LABEL_KEY = /^(name|names|title|combinationName|catalogName|canonical|vi|viName|label|historicalFormulaAsStored|recognitionNarrativeAsStored|formulaText|runtimeFormulaSummary|titleAsRegistered|liveSourceRefAsStored|sourceReferenceAsStored|mapsTo|target|anchor|alias|aliases)$/;
const WORDING_KEY = /meaningVi|Wording|servedText|legacyText|modifiers|conditions|basis|summary|gloss|evidenceVi|observationVi|reading|description|definition|rule/i;
const COMPARE_RX = /COMPAR|COLLATION|VARIANT|DISCREPAN|MATRIX|conflict|comparisons|collation/i;
const LOC_RX = /\b(?:L|line\s?)\d{2,5}\b|\bpp?\.\s?\d{1,3}\b|\btrang\s\d|\bpage\b|:\d{2,5}\b|locator|\bcited\b/i;
const TITLE_CORES = ['Tử Vi Đẩu Số Tân Biên', 'Tử Vi Đẩu Số Toàn Thư', 'Tử Vi Hàm Số', 'Vân Đằng Thái Thứ Lang', 'Thái Thứ Lang', 'Vũ Tài Lục', 'Nguyễn Phát Lộc', 'Tử Vi Đẩu Số'].map((t) => coreOf(t.normalize('NFC')));
const quotedIn = (line, a, b) => {
  for (const [o, c] of [['"', '"'], ['“', '”'], ['«', '»'], ['‘', '’'], ['`', '`']]) { const L = line.lastIndexOf(o, a); if (L < 0) continue; const R = line.indexOf(c, b); if (R >= 0 && (o !== c || (line.slice(0, L).split(o).length - 1) % 2 === 0)) return true; }
  return /^\s*>/.test(line);
};
const words = (s) => s.split(/[\s/]+/).filter((w) => /\p{L}/u.test(w)).length;
const textKindOf = (full, a, b) => {
  const midStart = a > 0 && /\p{L}/u.test(full[a - 1] ?? ''); const midEnd = b < full.length && /\p{L}/u.test(full[b] ?? '');
  let toks = full.slice(a, b).split(/[^\p{L}\p{N}]+/u).filter((w) => /\p{L}/u.test(w));
  if (midStart) toks = toks.slice(1); if (midEnd) toks = toks.slice(0, -1);
  const cap = toks.filter((w) => /^\p{Lu}/u.test(w)).length;
  return !toks.length || cap / toks.length >= 0.75 ? 'TERM_OR_NAME_SEQUENCE' : 'PROSE_OR_VERSE';
};
// Structural attribution of a JSON string unit (no source text needed).
function structuralOf(parsed, u, s) {
  const { chain } = getByPath(parsed, u.path);
  const m = u.path.match(/(?:\.([A-Za-z_$][\w$]*)|\["((?:[^"\\]|\\.)*)"\]|\[#k:[0-9a-f]{12}\])(?:\[\d+\])*$/); const lastKey = m ? (m[1] ?? m[2] ?? '#hashedKey') : null;
  const objs = chain.slice(0, -1).filter((x) => x && typeof x === 'object' && !Array.isArray(x)).reverse();
  let structSrc = null;
  for (const o of objs.slice(0, 2)) for (const sk of STRUCT_KEYS) { const v = o[sk]; const vs = Array.isArray(v) ? v.join(' ') : typeof v === 'string' ? v : ''; for (const k of PRI) if (!structSrc && (vs === k || SRC_RX[k].test(vs) || vs === SRC[k].sourceId)) structSrc = k; }
  const quoteKey = !!(lastKey && QUOTE_KEY.test(lastKey));
  const structural0 = quoteKey && !NOT_TEXT_KEY.test(lastKey) && !!structSrc && [...s.trim()].length >= STRUCT_MIN_NFC && !/^[0-9a-f]{40,64}$/i.test(s.trim()) && /[^\u0000-\u007f]/.test(s) && /\p{L}{2,}\s+\p{L}/u.test(s);
  const paraphrase = /^\s*\(paraphrase\)/i.test(s);
  return { objs, lastKey, structSrc, quoteKey, structural0, paraphrase, structural: structural0 && !paraphrase };
}

// ---------------------------------------------------------------- full detection (needs the scratch text layers)
export function loadSources(scratchRoot) {
  const SD = {};
  for (const [k, s] of Object.entries(SRC)) {
    const buf = fs.readFileSync(path.join(scratchRoot, s.scratch));
    const lines = buf.toString('utf8').split(/\r?\n/);
    const c = []; const lineOf = []; const pageOf = []; let page = null; let wordsN = 0; let nfc = 0;
    lines.forEach((ln, i) => {
      const m = ln.match(/^=====PAGE (\d+)=====$/); if (m) { page = +m[1]; return; }
      const n = ln.normalize('NFC'); nfc += [...n].length; wordsN += words(n);
      for (const ch of coreMap(n).c) { c.push(ch); lineOf.push(i + 1); pageOf.push(page); }
    });
    const first = new Map();
    for (let i = 0; i + K <= c.length; i++) { const g = c.slice(i, i + K).join(''); if (!first.has(g)) first.set(g, i); }
    SD[k] = { sha256: sha(buf), bytes: buf.length, lines: lines.length, coreChars: c.length, nfcCodePointsExclPageMarkers: nfc, words: wordsN, first, coreStr: c.join(''), lineOf, pageOf, hasPages: k !== 'H1' && pageOf.some((p) => p != null) };
  }
  return SD;
}
export function detect(SD, repo = REPO) {
  const files = listFiles(repo);
  const runsIn = (s) => {
    const { c, idx } = coreMap(s); const out = [];
    for (const k of PRI) {
      let i = 0;
      while (i + K <= c.length) {
        if (!SD[k].first.has(c.slice(i, i + K).join(''))) { i++; continue; }
        let j = i; while (j + K <= c.length && SD[k].first.has(c.slice(j, j + K).join(''))) j++;
        const last = j - 1 + K - 1; const a = idx[i]; const b = idx[last] + (s.codePointAt(idx[last]) > 0xffff ? 2 : 1);
        out.push({ src: k, a, b, coreLen: last + 1 - i, grams: Array.from({ length: j - i }, (_, t) => c.slice(i + t, i + t + K).join('')) });
        i = j + K - 1;
      }
    }
    return out;
  };
  const occ = []; const below = {}; const titles = {}; const ascii = {}; const excludedStructural = []; const fileSha = {};
  const bump = (m, key) => { m[key] = (m[key] || 0) + 1; };
  function makeOcc({ rel, buf, u, s, st, ctxText, fileMentions, a, b, src, runs, detection }) {
    const structural = detection === 'STRUCTURED_SOURCE_FIELD';
    const { lastKey, structSrc, quoteKey } = st;
    const srcRuns = runs.filter((r) => r.src === src);
    const text = s.slice(a, b); const coreText = coreOf(text); const coreLen = coreText.length;
    const qctx = quoteKey ? 'QUOTE_FIELD' : u.kind === 'line' && quotedIn(s, a, b) ? 'QUOTED_IN_LINE' : 'NONE';
    const matchedCore = srcRuns.reduce((t, r) => t + r.coreLen, 0);
    // Exact search of the whole occurrence core in the source core: contiguous iff found; locator = first exact match.
    // Otherwise the locator falls back to the first source occurrence of the first matched window.
    const SC = SD[src].coreStr; let exactPos = SC.indexOf(coreText); let exactMatches = 0;
    for (let q = exactPos; q !== -1; q = SC.indexOf(coreText, q + 1)) exactMatches++;
    let srcPos = exactPos !== -1 ? exactPos : null; const basis = exactPos !== -1 ? 'FIRST_EXACT_MATCH_OF_WHOLE_CORE' : 'FIRST_OCCURRENCE_OF_FIRST_MATCHED_WINDOW';
    if (srcPos == null) for (const r of srcRuns) { const p = SD[src].first.get(r.grams[0]); if (p != null) { srcPos = p; break; } }
    const contiguous = exactPos !== -1;
    const cov = []; for (const r of srcRuns) for (const g of r.grams) { const p = SD[src].first.get(g); if (p != null) cov.push(p); }
    const others = PRI.filter((k) => k !== src).map((k) => { const m = runs.filter((r) => r.src === k).reduce((t, r) => t + r.coreLen, 0); return m ? { source: k, matchedCoreChars: m } : null; }).filter(Boolean);
    const attribution = structSrc === src ? 'STRUCTURED_FIELD' : SRC_RX[src].test(ctxText) ? 'NAMED_IN_CONTEXT' : PRI.some((k) => k !== src && SRC_RX[k].test(ctxText)) ? 'OTHER_SOURCE_NAMED_IN_CONTEXT' : fileMentions[src] ? 'SOURCE_NAMED_ELSEWHERE_IN_FILE' : 'NONE';
    const ext = rel.split('.').pop();
    let purpose;
    if (/^(mjs|js|ts|py)$/.test(ext)) purpose = 'CODE_OR_TEST_LITERAL';
    else if (ext === 'txt' || ext === 'html') purpose = 'TEXT_FILE_CONTENT';
    else if (qctx === 'QUOTE_FIELD') purpose = COMPARE_RX.test(rel) ? 'COMPARISON' : 'LOCATOR_EVIDENCE';
    else if (u.kind === 'json' && lastKey && LABEL_KEY.test(lastKey)) purpose = 'IDENTITY_LABEL';
    else if (u.kind === 'json' && lastKey && WORDING_KEY.test(lastKey)) purpose = 'PROJECT_WORDING';
    else if (qctx === 'QUOTED_IN_LINE') purpose = COMPARE_RX.test(rel) ? 'COMPARISON' : 'ANALYSIS';
    else purpose = 'ANALYSIS';
    const locatorPresent = LOC_RX.test(ctxText);
    const kind = textKindOf(s, a, b);
    const multi = others.some((o) => o.matchedCoreChars >= 0.9 * Math.max(1, matchedCore));
    let necessity;
    if (kind === 'TERM_OR_NAME_SEQUENCE') necessity = 'TERMS_ONLY_NOT_A_PASSAGE';
    else if (purpose === 'LOCATOR_EVIDENCE') necessity = locatorPresent ? 'LOCATOR_PLUS_HASH_WOULD_SERVE' : 'LOCATOR_MISSING_TEXT_IS_THE_ONLY_ANCHOR';
    else if (purpose === 'COMPARISON') necessity = 'WORDING_COMPARED_SHORTEN_TO_COMPARED_SEGMENT_OR_HASH_PLUS_DIFF';
    else if (purpose === 'PROJECT_WORDING' || purpose === 'IDENTITY_LABEL') necessity = 'NOT_A_QUOTATION_PARAPHRASE_OR_LOCATOR_POSSIBLE';
    else if (purpose === 'CODE_OR_TEST_LITERAL') necessity = 'CODE_LITERAL_REVIEW_INDIVIDUALLY';
    else necessity = 'SHORTEN_OR_LOCATOR_PLUS_HASH';
    const parent = st.objs[0];
    occ.push({
      file: rel, packet: packetOf(rel), loc: u.kind === 'json' ? u.path : `L${u.line}`, line: u.line, isJsonKey: !!u.isKey,
      range: [a, b], source: src, detection,
      fieldKey: lastKey && lastKey !== '#hashedKey' && [...lastKey].length <= 40 ? lastKey : lastKey ? '#hashedKey' : null,
      nfcCodePoints: [...text].length, coreChars: coreLen, words: words(text), sha256: sha(text), coreSha256: sha(coreText),
      matchedCoreCharsInSource: detection === 'TEXT_RUN' ? coreLen : matchedCore,
      shareOfSourceCore: +(Math.min(coreLen, matchedCore || coreLen) / SD[src].coreChars).toFixed(7),
      sourceLocator: srcPos != null ? { scratchLine: SD[src].lineOf[srcPos], pdfPage: SD[src].hasPages ? SD[src].pageOf[srcPos] : null, contiguousInSource: contiguous, exactMatchesInSource: exactMatches, basis } : null,
      alsoMatches: others, textKind: multi ? 'SHARED_WITH_OTHER_SOURCE' : kind,
      quoteContext: qctx, purpose, attribution, locatorPresent, necessity,
      packetEvidenceLayer: parent && typeof parent.evidenceLayer === 'string' ? parent.evidenceLayer : null,
      _cov: cov, _core: coreText,
    });
    fileSha[rel] ??= lfSha(buf);
  }
  for (const rel of files) {
    const buf = fs.readFileSync(path.join(repo, rel)); const raw = buf.toString('utf8');
    const { parsed, units } = unitsOf(rel, raw);
    const fileMentions = Object.fromEntries(PRI.map((k) => [k, SRC_RX[k].test(raw)]));
    for (const u of units) {
      const s = u.value.normalize('NFC');
      const rs = runsIn(s);
      let st = { objs: [], lastKey: null, structSrc: null, quoteKey: false, structural0: false, paraphrase: false, structural: false };
      let ctxText;
      if (u.kind === 'json' && !u.isKey) { st = structuralOf(parsed, u, s); ctxText = st.objs.slice(0, 2).map((o) => { const t = JSON.stringify(o); return t.length > 6000 ? t.slice(0, 6000) : t; }).join(' '); }
      else if (u.kind === 'line') ctxText = `${u.prev}\n${u.value}\n${u.next}`;
      else ctxText = u.value;
      const { lastKey, structSrc, quoteKey, structural } = st;
      if (st.structural0 && st.paraphrase) excludedStructural.push({ file: rel, loc: u.path, line: u.line, reason: 'field value starts with "(paraphrase)": project paraphrase, not source text', matchedRuns: rs.length });
      if (!rs.length && !structural) continue;
      rs.sort((x, y) => x.a - y.a || y.coreLen - x.coreLen);
      let clusters = [];
      for (const r of rs) { const cl = clusters.find((c) => r.a < c.b && r.b > c.a); if (cl) { cl.runs.push(r); cl.a = Math.min(cl.a, r.a); cl.b = Math.max(cl.b, r.b); } else clusters.push({ a: r.a, b: r.b, runs: [r] }); }
      if (structural) clusters = [{ a: s.length - s.trimStart().length, b: s.trimEnd().length, runs: rs }];
      for (const cl of clusters) {
        const best = [...cl.runs].sort((x, y) => y.coreLen - x.coreLen || PRI.indexOf(x.src) - PRI.indexOf(y.src))[0];
        const src = structural ? structSrc : best.src;
        const a = structural ? cl.a : best.a; const b = structural ? cl.b : best.b;
        const text = s.slice(a, b); const coreText = coreOf(text); const coreLen = coreText.length;
        const qctx = quoteKey ? 'QUOTE_FIELD' : u.kind === 'line' && quotedIn(s, a, b) ? 'QUOTED_IN_LINE' : 'NONE';
        const key = `${rel}|${src}`;
        if (!structural && !/[^\u0000-\u007f]/.test(text)) { bump(ascii, key); continue; }
        const titleHits = TITLE_CORES.filter((tc) => coreText.includes(tc));
        if (!structural && titleHits.length && coreLen - Math.max(...titleHits.map((t) => t.length)) < K) { bump(titles, key); continue; }
        if (!structural && !(coreLen >= RUN_MIN || (coreLen >= K && qctx !== 'NONE'))) { bump(below, key); continue; }
        makeOcc({ rel, buf, u, s, st, ctxText, fileMentions, a, b, src, runs: cl.runs, detection: structural ? 'STRUCTURED_SOURCE_FIELD' : 'TEXT_RUN' });
      }
    }
  }
  // Relay pass: every further whole occurrence of an itemised text of >= RUN_MIN core characters is itemised too,
  // even where the run there is broken (an exact copy of a structured field) or a longer run of another source wins.
  const big = new Map();
  for (const o of occ) if (o.coreChars >= RUN_MIN && !o.isJsonKey && !big.has(o._core)) big.set(o._core, o.source);
  const anchors = new Map(); for (const t of big.keys()) { const a = t.slice(0, RUN_MIN); if (!anchors.has(a)) anchors.set(a, []); anchors.get(a).push(t); }
  const have = new Map(); for (const o of occ) { const k = `${o.file}|${o.loc}`; if (!have.has(k)) have.set(k, []); have.get(k).push(o.range); }
  for (const rel of files) {
    const buf = fs.readFileSync(path.join(repo, rel)); const raw = buf.toString('utf8');
    const { parsed, units } = unitsOf(rel, raw);
    const fileMentions = Object.fromEntries(PRI.map((k) => [k, SRC_RX[k].test(raw)]));
    for (const u of units) {
      if (u.isKey) continue;
      const s = u.value.normalize('NFC'); const { c, idx } = coreMap(s); if (c.length < RUN_MIN) continue;
      const str = c.join(''); const loc = u.kind === 'json' ? u.path : `L${u.line}`; const k = `${rel}|${loc}`;
      for (let i = 0; i + RUN_MIN <= c.length; i++) {
        const list = anchors.get(c.slice(i, i + RUN_MIN).join('')); if (!list) continue;
        for (const t of list) {
          if (!str.startsWith(t, i)) continue;
          const a = idx[i]; const last = idx[i + t.length - 1]; const b = last + (s.codePointAt(last) > 0xffff ? 2 : 1);
          if ((have.get(k) || []).some(([x, y]) => x <= a && y >= b)) continue;
          let st = { objs: [], lastKey: null, structSrc: null, quoteKey: false };
          let ctxText;
          if (u.kind === 'json') { st = structuralOf(parsed, u, s); ctxText = st.objs.slice(0, 2).map((o) => { const j = JSON.stringify(o); return j.length > 6000 ? j.slice(0, 6000) : j; }).join(' '); }
          else ctxText = `${u.prev}\n${u.value}\n${u.next}`;
          const runs = runsIn(s).filter((r) => r.a < b && r.b > a);
          makeOcc({ rel, buf, u, s, st, ctxText, fileMentions, a, b, src: big.get(t), runs, detection: 'RELAY_OF_ITEMISED_TEXT' });
          if (!have.has(k)) have.set(k, []); have.get(k).push([a, b]);
        }
      }
    }
  }
  occ.sort((x, y) => (x.file < y.file ? -1 : x.file > y.file ? 1 : x.line - y.line || (x.loc < y.loc ? -1 : x.loc > y.loc ? 1 : x.range[0] - y.range[0])));
  for (const o of occ) o.id = 'QR-' + sha(`${o.file}|${o.loc}|${o.range[0]}|${o.range[1]}|${o.source}`).slice(0, 12);
  if (new Set(occ.map((o) => o.id)).size !== occ.length) throw new Error('occurrence id collision');
  for (const o of occ) o.dependents = dependentsOf(o, repo);
  const byCore = new Map(); for (const o of occ) { if (!byCore.has(o.coreSha256)) byCore.set(o.coreSha256, []); byCore.get(o.coreSha256).push(o); }
  for (const o of occ) { const same = byCore.get(o.coreSha256).filter((x) => x !== o); o.duplicates = { sameTextElsewhere: same.length, inOtherFiles: new Set(same.filter((x) => x.file !== o.file).map((x) => x.file)).size, otherIds: same.slice(0, 8).map((x) => x.id) }; }
  const covCount = (k, list) => { const m = new Uint8Array(SD[k].coreChars); for (const o of list) if (o.source === k) for (const p of o._cov) for (let t = 0; t < K; t++) m[p + t] = 1; return m.reduce((x, y) => x + y, 0); };
  const agg = aggregate;
  const bySource = {};
  for (const k of PRI) {
    const l = occ.filter((o) => o.source === k); const a = agg(l); const c = covCount(k, l);
    Object.assign(a, { distinctSourceCoreCharsReproduced: c, shareOfSourceCoreReproduced: +(c / SD[k].coreChars).toFixed(6), cumulativeCoreCharsAsShareOfSource: +(a.coreChars / SD[k].coreChars).toFixed(6),
      distinctSourceCoreCharsReproducedByTextKind: Object.fromEntries(['PROSE_OR_VERSE', 'SHARED_WITH_OTHER_SOURCE', 'TERM_OR_NAME_SEQUENCE'].map((tk) => [tk, covCount(k, l.filter((o) => o.textKind === tk))])),
      distinctSourceCoreCharsReproducedByPurpose: Object.fromEntries([...new Set(l.map((o) => o.purpose))].sort().map((pp) => [pp, covCount(k, l.filter((o) => o.purpose === pp))])) });
    bySource[k] = a;
  }
  const groups = (f) => { const m = {}; for (const o of occ) (m[f(o)] ??= []).push(o); return m; };
  const byPacket = Object.fromEntries(Object.entries(groups((o) => o.packet)).sort(([x], [y]) => (x < y ? -1 : 1)).map(([k, l]) => { const a = agg(l); a.distinctSourceCoreCharsReproduced = Object.fromEntries(PRI.map((s) => [s, covCount(s, l)]).filter(([, n]) => n)); return [k, a]; }));
  const byFile = Object.fromEntries(Object.entries(groups((o) => o.file)).sort(([x], [y]) => (x < y ? -1 : 1)).map(([k, l]) => { const a = fileAggregate(l); a.distinctSourceCoreCharsReproduced = Object.fromEntries(PRI.map((s) => [s, covCount(s, l)]).filter(([, n]) => n)); a.fileSha256Lf = fileSha[k]; return [k, a]; }));
  for (const o of occ) { delete o._cov; delete o._core; }
  const sortObj = (m) => Object.fromEntries(Object.entries(m).sort(([x], [y]) => (x < y ? -1 : 1)));
  return {
    sources: Object.fromEntries(PRI.map((k) => [k, { sourceId: SRC[k].sourceId, scratchTextLayer: `<session scratch>/${SRC[k].scratch}`, sha256: SD[k].sha256, bytes: SD[k].bytes, lines: SD[k].lines, coreChars: SD[k].coreChars, nfcCodePointsExclPageMarkers: SD[k].nfcCodePointsExclPageMarkers, words: SD[k].words }])),
    filesScanned: files.length,
    totals: totalsOf(occ, byFile, byPacket),
    belowThreshold: sortObj(below), bibliographicTitleRunsExcluded: sortObj(titles), asciiOnlyRunsExcluded: sortObj(ascii), structuralFieldsExcluded: excludedStructural,
    bySource, byPacket, byFile, occurrences: occ,
  };
}

// Rows of source-reproducibility-v1/v2 whose quote hash is this occurrence (they keep only the hash; the text lives here).
const DEP_CACHE = {};
function depRows(repo) {
  if (DEP_CACHE[repo]) return DEP_CACHE[repo];
  const J = (f) => JSON.parse(fs.readFileSync(path.join(repo, f), 'utf8'));
  const v1 = J('docs/knowledge/research/source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json').rows.filter((r) => PRI.includes(r.witness)).map((r) => ({ ref: `source-reproducibility-v1/SCRATCH_ROW_INVENTORY.json#${r.rowId}`, file: r.matrixRef.file, sha256: r.quoteSha256 }));
  const v2 = J('docs/knowledge/research/source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json').rows.filter((r) => PRI.includes(r.scratchSource) && r.kind === 'QUOTE').map((r) => ({ ref: `source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json#${r.rowId}`, file: r.file, path: r.jsonPath, sha256: r.quoteSha256 }));
  return (DEP_CACHE[repo] = [...v1, ...v2]);
}
function dependentsOf(o, repo) {
  return depRows(repo).filter((r) => r.file === o.file && r.sha256 === o.sha256 && (!r.path || o.loc === `${r.path}.excerpt`)).map((r) => r.ref).sort();
}

// v2 reconciliation (OD-01): recomputable from the rows and the committed v2 rows; v2's 48 is distinct by NFC sha256.
export function reconcileV2(occ, repo = REPO) {
  const w3 = occ.filter((o) => o.file.startsWith('docs/knowledge/research/knowledge-wave-3/supporting/') && o.file.endsWith('.json') && o.fieldKey === 'excerpt' && ['T1', 'V1'].includes(o.source));
  const v2 = JSON.parse(fs.readFileSync(path.join(repo, 'docs/knowledge/research/source-reproducibility-v2/supporting-scratch/SUPPORTING_SCRATCH_ROWS.json'), 'utf8')).rows.filter((r) => PRI.includes(r.scratchSource) && r.kind === 'QUOTE');
  const mine = new Set(occ.map((o) => o.sha256));
  return {
    v2Claim: 'supporting-scratch/README.md:239 and HUMAN_VERIFICATION_QUEUE.md OD-01: 55 T1/V1 excerpt occurrences in the frozen knowledge-wave-3/supporting JSON, 48 distinct (by NFC sha256), all over 15 NFC code points',
    v2QuoteRows: v2.length, v2QuoteRowsWhoseQuoteSha256IsAnInventoryOccurrence: v2.filter((r) => mine.has(r.quoteSha256)).length,
    thisInventory: { excerptOccurrencesT1V1: w3.length, structured: w3.filter((o) => o.detection === 'STRUCTURED_SOURCE_FIELD').length, textRunOnly: w3.filter((o) => o.detection !== 'STRUCTURED_SOURCE_FIELD').map((o) => o.id), distinctBySha256: new Set(w3.map((o) => o.sha256)).size, distinctByCoreSha256: new Set(w3.map((o) => o.coreSha256)).size, over15NfcCodePoints: w3.filter((o) => o.nfcCodePoints > 15).length },
  };
}

// ---------------------------------------------------------------- aggregates (recomputable without scratch, except source coverage)
const FIELDS = [['byPurpose', 'purpose'], ['byTextKind', 'textKind'], ['byAttribution', 'attribution'], ['byNecessity', 'necessity'], ['byDetection', 'detection']];
export function aggregate(list) {
  const r = { occurrences: list.length, distinctTexts: new Set(list.map((o) => o.coreSha256)).size, distinctTextsExactNfc: new Set(list.map((o) => o.sha256)).size, nfcCodePoints: 0, coreChars: 0, words: 0, over15NfcCodePoints: 0 };
  for (const [f] of FIELDS) r[f] = {};
  for (const o of list) { r.nfcCodePoints += o.nfcCodePoints; r.coreChars += o.coreChars; r.words += o.words; if (o.nfcCodePoints > 15) r.over15NfcCodePoints++; for (const [f, k] of FIELDS) r[f][o[k]] = (r[f][o[k]] || 0) + 1; }
  for (const [f] of FIELDS) r[f] = Object.fromEntries(Object.entries(r[f]).sort());
  r.bySource = Object.fromEntries(PRI.map((s) => [s, list.filter((o) => o.source === s).length]).filter(([, n]) => n));
  r.largest = [...list].sort((a, b) => b.coreChars - a.coreChars || (a.id < b.id ? -1 : 1)).slice(0, 10).map((o) => ({ id: o.id, file: o.file, source: o.source, nfcCodePoints: o.nfcCodePoints, coreChars: o.coreChars, words: o.words }));
  return r;
}
function fileAggregate(l) { const a = aggregate(l); return { occurrences: a.occurrences, distinctTexts: a.distinctTexts, nfcCodePoints: a.nfcCodePoints, coreChars: a.coreChars, words: a.words, bySource: a.bySource, byPurpose: a.byPurpose, largestId: a.largest[0].id, largestCoreChars: a.largest[0].coreChars }; }
function totalsOf(occ, byFile, byPacket) { return { occurrences: occ.length, distinctTexts: new Set(occ.map((o) => o.coreSha256)).size, distinctTextsExactNfc: new Set(occ.map((o) => o.sha256)).size, distinctTextsExactNfcBySource: Object.fromEntries(PRI.map((k) => [k, new Set(occ.filter((o) => o.source === k).map((o) => o.sha256)).size])), nfcCodePoints: occ.reduce((t, o) => t + o.nfcCodePoints, 0), coreChars: occ.reduce((t, o) => t + o.coreChars, 0), words: occ.reduce((t, o) => t + o.words, 0), bySource: Object.fromEntries(PRI.map((k) => [k, occ.filter((o) => o.source === k).length])), files: Object.keys(byFile).length, packets: Object.keys(byPacket).length }; }
const stripCov = (a) => { const { distinctSourceCoreCharsReproduced, shareOfSourceCoreReproduced, cumulativeCoreCharsAsShareOfSource, distinctSourceCoreCharsReproducedByTextKind, distinctSourceCoreCharsReproducedByPurpose, fileSha256Lf, ...rest } = a; return rest; };

// ---------------------------------------------------------------- verification
export function verify(doc, { repo = REPO, scratchRoot = null } = {}) {
  const problems = []; const P = (m) => problems.push(m);
  const occ = doc.occurrences;
  // 1. ids, uniqueness, recomputed aggregates
  if (new Set(occ.map((o) => o.id)).size !== occ.length) P('duplicate occurrence id');
  for (const o of occ) if (o.id !== 'QR-' + sha(`${o.file}|${o.loc}|${o.range[0]}|${o.range[1]}|${o.source}`).slice(0, 12)) P(`${o.id}: id does not match its file/loc/range/source`);
  const groups = (f) => { const m = {}; for (const o of occ) (m[f(o)] ??= []).push(o); return m; };
  const byFileR = Object.fromEntries(Object.entries(groups((o) => o.file)).map(([k, l]) => [k, fileAggregate(l)]));
  const byPacketR = Object.fromEntries(Object.entries(groups((o) => o.packet)).map(([k, l]) => [k, aggregate(l)]));
  if (!isDeepStrictEqual(totalsOf(occ, byFileR, byPacketR), doc.totals)) P('totals differ from a recount of the occurrences');
  for (const k of PRI) if (!isDeepStrictEqual(aggregate(occ.filter((o) => o.source === k)), stripCov(doc.bySource[k]))) P(`bySource.${k} differs from a recount`);
  if (!isDeepStrictEqual(Object.keys(byPacketR).sort(), Object.keys(doc.byPacket).sort())) P('byPacket keys differ'); else for (const k of Object.keys(byPacketR)) if (!isDeepStrictEqual(byPacketR[k], stripCov(doc.byPacket[k]))) P(`byPacket.${k} differs from a recount`);
  if (!isDeepStrictEqual(Object.keys(byFileR).sort(), Object.keys(doc.byFile).sort())) P('byFile keys differ'); else for (const k of Object.keys(byFileR)) if (!isDeepStrictEqual(byFileR[k], stripCov(doc.byFile[k]))) P(`byFile.${k} differs from a recount`);
  for (const o of occ) { const same = occ.filter((x) => x !== o && x.coreSha256 === o.coreSha256); if (o.duplicates.sameTextElsewhere !== same.length) P(`${o.id}: duplicate count differs`); }
  if (!isDeepStrictEqual(reconcileV2(occ, repo), doc.reconciliationWithV2)) P('reconciliationWithV2 differs from a recount');
  for (const o of occ) if (!isDeepStrictEqual(o.dependents, dependentsOf(o, repo))) P(`${o.id}: dependents differ from the v1/v2 rows`);
  { const n = occ.reduce((t, o) => t + o.dependents.length, 0); if (n !== depRows(repo).length) P(`v1/v2 quote rows ${depRows(repo).length} vs rows matched to occurrences ${n}`); }
  // 2. every occurrence re-located in the repo and re-hashed
  const cache = {}; const fileUnits = (rel) => (cache[rel] ??= (() => { const buf = fs.readFileSync(path.join(repo, rel)); const raw = buf.toString('utf8'); return { buf, raw, ...unitsOf(rel, raw) }; })());
  let rehashed = 0;
  for (const [rel, f] of Object.entries(doc.byFile)) { if (!fs.existsSync(path.join(repo, rel))) { P(`missing file ${rel}`); continue; } if (lfSha(fileUnits(rel).buf) !== f.fileSha256Lf) P(`file changed since the inventory: ${rel}`); }
  const unitIndex = {};
  for (const o of occ) {
    if (!fs.existsSync(path.join(repo, o.file))) continue;
    const fu = fileUnits(o.file);
    const idx = (unitIndex[o.file] ??= new Map(fu.units.map((u) => [u.kind === 'json' ? u.path : `L${u.line}`, u])));
    const u = idx.get(o.loc);
    if (!u) { P(`${o.id}: location ${o.loc} not found in ${o.file}`); continue; }
    if (u.line !== o.line) P(`${o.id}: line ${u.line} vs stored ${o.line}`);
    const t = u.value.normalize('NFC').slice(o.range[0], o.range[1]);
    if (sha(t) !== o.sha256 || [...t].length !== o.nfcCodePoints || sha(coreOf(t)) !== o.coreSha256 || coreOf(t).length !== o.coreChars || words(t) !== o.words) P(`${o.id}: text at ${o.file} ${o.loc} no longer matches its hash/lengths`);
    else rehashed++;
  }
  // 3. structural completeness: every quotation-like JSON field that names T1/V1/H1 is itemised or excluded with a reason
  const structIds = new Set(occ.filter((o) => o.detection === 'STRUCTURED_SOURCE_FIELD').map((o) => `${o.file}|${o.loc}`));
  const excl = new Set(doc.structuralFieldsExcluded.map((e) => `${e.file}|${e.loc}`));
  let structuralSeen = 0;
  const files = listFiles(repo);
  for (const rel of files) {
    if (!rel.endsWith('.json')) continue;
    const fu = fileUnits(rel); if (!fu.parsed) continue;
    for (const u of fu.units) {
      if (u.isKey) continue; const s = u.value.normalize('NFC');
      if (!/[^\u0000-\u007f]/.test(s)) continue;
      const st = structuralOf(fu.parsed, u, s);
      if (!st.structural0) continue; structuralSeen++;
      const id = `${rel}|${u.path}`;
      if (st.structural && !structIds.has(id)) P(`structured T1/V1/H1 field not in the inventory: ${id}`);
      if (st.paraphrase && !excl.has(id)) P(`excluded paraphrase field not recorded: ${id}`);
    }
  }
  if (structuralSeen !== structIds.size + excl.size) P(`structured fields ${structuralSeen} vs inventoried ${structIds.size} + excluded ${excl.size}`);
  // 4. relay completeness: every repo occurrence of an inventoried text of >= RUN_MIN core characters is itemised
  const big = new Map(); for (const o of occ) if (o.coreChars >= RUN_MIN && !o.isJsonKey) { const u = unitIndex[o.file]?.get(o.loc); if (u) big.set(o.coreSha256, coreOf(u.value.normalize('NFC').slice(o.range[0], o.range[1]))); }
  const anchors = new Map(); for (const [h, c] of big) { const a = c.slice(0, 20); if (!anchors.has(a)) anchors.set(a, []); anchors.get(a).push(c); }
  const covered = {}; for (const o of occ) (covered[`${o.file}|${o.loc}`] ??= []).push(o.range);
  let relayHits = 0;
  for (const rel of files) {
    const fu = fileUnits(rel);
    for (const u of fu.units) {
      if (u.isKey) continue;
      const s = u.value.normalize('NFC'); const { c, idx } = coreMap(s); if (c.length < RUN_MIN) continue;
      const str = c.join('');
      for (let i = 0; i + 20 <= c.length; i++) {
        const list = anchors.get(c.slice(i, i + 20).join('')); if (!list) continue;
        for (const t of list) {
          if (!str.startsWith(t, i)) continue;
          const a = idx[i]; const b = idx[i + t.length - 1] + 1; relayHits++;
          const rs = covered[`${rel}|${u.kind === 'json' ? u.path : `L${u.line}`}`] || [];
          if (!rs.some(([x, y]) => x <= a && y >= b)) P(`inventoried text (core ${t.length}) also at ${rel} ${u.kind === 'json' ? u.path : `L${u.line}`} [${a},${b}] but not itemised there`);
        }
      }
    }
  }
  // 5. no inventoried text in this directory (16+ NFC code points, or 20+ core characters)
  // Source titles and author names are bibliographic attribution, not quotation: blanked before the check.
  const TITLES = ['Tử Vi Đẩu Số Tân Biên', 'Tử Vi Đẩu Số Toàn Thư', 'Tử Vi Hàm Số', 'Vân Đằng Thái Thứ Lang', 'Thái Thứ Lang', 'Vũ Tài Lục', 'Nguyễn Phát Lộc'];
  let own = fs.readdirSync(here).filter((f) => fs.statSync(path.join(here, f)).isFile()).map((f) => fs.readFileSync(path.join(here, f), 'utf8')).join('\n').normalize('NFC');
  for (const t of TITLES) own = own.split(t).join('§');
  const ownCore = coreOf(own);
  let leaks = 0;
  for (const o of occ) {
    const u = unitIndex[o.file]?.get(o.loc); if (!u) continue;
    const t = u.value.normalize('NFC').slice(o.range[0], o.range[1]); const tc = coreOf(t);
    let leak = false;
    for (let i = 0; i + 16 <= t.length && !leak; i++) if (own.includes(t.slice(i, i + 16))) leak = true;
    for (let i = 0; i + 20 <= tc.length && !leak; i += 4) if (ownCore.includes(tc.slice(i, i + 20))) leak = true;
    if (leak) { leaks++; P(`${o.id}: inventoried source text found in quotation-rights/`); }
  }
  // 6. optional full re-detection against the scratch text layers
  let fresh = 'skipped (set B3_SCRATCH)';
  if (scratchRoot) {
    for (const [k, s] of Object.entries(SRC)) { const p = path.join(scratchRoot, s.scratch); if (!fs.existsSync(p)) P(`scratch ${k} missing: ${p}`); else if (sha(fs.readFileSync(p)) !== s.sha256) P(`scratch ${k} sha256 changed`); }
    if (!problems.some((m) => m.startsWith('scratch '))) {
      const d = detect(loadSources(scratchRoot), repo);
      const noNote = (m) => Object.fromEntries(Object.entries(m || {}).map(([k, v]) => { const { note, ...rest } = v; return [k, rest]; }));
      if (!isDeepStrictEqual(noNote(d.sources), noNote(doc.sources))) P('fresh detection differs in sources');
      for (const key of ['filesScanned', 'totals', 'belowThreshold', 'bibliographicTitleRunsExcluded', 'asciiOnlyRunsExcluded', 'structuralFieldsExcluded', 'bySource', 'byPacket', 'byFile']) if (!isDeepStrictEqual(d[key], doc[key])) P(`fresh detection differs in ${key}`);
      const a = new Map(d.occurrences.map((o) => [o.id, o])); const b = new Map(occ.map((o) => [o.id, o]));
      for (const id of a.keys()) if (!b.has(id)) P(`fresh detection finds an occurrence missing from the inventory: ${id} (${a.get(id).file} ${a.get(id).loc})`);
      for (const id of b.keys()) if (!a.has(id)) P(`inventory occurrence not re-detected: ${id}`); else if (!isDeepStrictEqual(a.get(id), b.get(id))) P(`${id}: fresh fields differ`);
      fresh = `${d.occurrences.length} occurrences re-detected`;
    }
  }
  return { occurrences: occ.length, rehashed, structuredFieldsSeen: structuralSeen, relayHitsChecked: relayHits, leaks, freshDetection: fresh, problems };
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const doc = JSON.parse(fs.readFileSync(path.join(here, 'QUOTATION_INVENTORY.json'), 'utf8'));
  const r = verify(doc, { scratchRoot: process.env.B3_SCRATCH || null });
  console.log(JSON.stringify({ ...r, totals: doc.totals, sourceVerified: 0, problems: r.problems.slice(0, 50), problemCount: r.problems.length }, null, 2));
  process.exitCode = r.problems.length ? 1 : 0;
}
