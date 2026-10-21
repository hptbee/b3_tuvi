#!/usr/bin/env node
// Read-only reproducer for docs/engineering/BRIGHTNESS_ADJUDICATION.md. Writes nothing, no network.
// Inputs: committed files only (wave-2 brightness matrix, runtime starStatus.json, sources.json,
// the iztro Juan2 derived text, the committed WS2 excerpt, claim span files, the draft schema).
// Usage: node docs/engineering/brightness-adjudication-repro.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const lf = (p) => fs.readFileSync(path.join(repo, p), 'utf8').replace(/\r/g, '');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
let failures = 0;
const check = (ok, msg) => { if (!ok) { failures++; console.log('CHECK FAILED:', msg); } };

const MATRIX = 'docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json';
const RTFILE = 'backend/src/data/starStatus.json';
const SOURCES = 'docs/knowledge/sources.json';
const JP = 'docs/knowledge/research/juan2-palace/';
const W2FILES = ['foundational-family-packet', 'foundational-single-star-packet', 'phuc-co-cu-packet', 'quan-co-cu-mao-packet', 'tai-tuvi-pha-packet'].map((d) => `${JP}${d}/derived-juan2.txt`);
const WS2 = 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt';
const XIDX = 'docs/knowledge/research/source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json';
const SCHEMA = 'docs/engineering/brightness-profile.schema.json';

const M = JSON.parse(lf(MATRIX));
const RT = JSON.parse(lf(RTFILE));
const BR = M.branches;
const BRS = BR.join('');
const MAJORS = Object.keys(M.stars).slice(0, 14);
const VN = Object.fromEntries(MAJORS.map((z) => [z, M.stars[z].vn]));

console.log('== inputs (LF sha256)');
for (const p of [MATRIX, RTFILE, SOURCES, W2FILES[0], WS2, XIDX, SCHEMA]) console.log(sha(lf(p)).slice(0, 16), p);
const w2Hashes = new Set(W2FILES.map((p) => sha(lf(p))));
console.log('derived-juan2 copies:', W2FILES.length, 'distinct hashes:', w2Hashes.size);
check(w2Hashes.size === 1, 'the five derived-juan2 copies differ');

// ---------- normalisation (BRIGHTNESS_SOURCE_MATRIX rule; same as brightness-profiles-repro.mjs)
const VCODE = { 'miếu': 'M', 'vượng': 'V', 'đắc': 'Đ', 'bình hòa': 'B', 'hãm': 'H', 'bình thường': 'BT', 'lợi': 'L' };
const FOLD = { '入廟': '廟', '庙': '廟', '旺地': '旺', '旺宮': '旺', '陷地': '陷', '陷宮': '陷', '和平': '平和' };
const VIET = new Set(['T1', 'V1', 'H1', 'RT']);
function parse(raw, key) {
  if (raw == null || raw === '') return { state: 'blank', set: [], raw: [] };
  const parts = String(raw).split(/[\/;]/).map((s) => s.trim()).filter(Boolean);
  const hasXian = parts.includes('閑');
  const g = parts.filter((s) => s !== '閑');
  if (!g.length) return { state: 'listOnly', set: [], raw: [], hasXian };
  if (g.some((s) => s.includes('無標'))) return { state: 'unmarked', set: [], raw: g, hasXian };
  if (g.some((s) => s.includes('?'))) return { state: 'uncertain', set: [], raw: g, hasXian };
  const rawL = g.map((s) => s.replace(/\(.*?\)|（.*?）/g, '').trim());
  const set = [...new Set(rawL.map((s) => (VIET.has(key) ? (VCODE[s] ?? s) : (FOLD[s] ?? s))))].sort();
  return { state: set.length > 1 ? 'multi' : 'single', set, raw: rawL, hasXian };
}
const POL = { '廟': '+', '旺': '+', '得地': '+', '地': '+', '利': '+?', '利益': '+?', '平': '0', '平和': '0', '不得地': '0?', '陷': '-', '落陷': '-',
  M: '+', V: '+', 'Đ': '+', L: '+?', B: '0', BT: '0', H: '-' };
const pol = (set) => { const p = [...new Set(set.map((g) => POL[g] ?? '?'))]; return p.length === 1 ? p[0] : 'mixed'; };
const cellOf = (w, z, b) => parse(w === 'RT' ? RT[VN[z]]?.[String(BR.indexOf(b) + 1)] : M.stars[z].matrices[w]?.cells?.[b], w);

// ---------- 1. RT / T1
console.log('\n== 1. RT and T1 (Tan Bien)');
let rtT1 = 0, rtMatrix = 0;
for (const z of MAJORS) for (const b of BR) {
  if (JSON.stringify(cellOf('RT', z, b).set) !== JSON.stringify(cellOf('T1', z, b).set)) rtT1++;
  if ((M.stars[z].matrices.RT?.cells?.[b] ?? null) !== (RT[VN[z]]?.[String(BR.indexOf(b) + 1)] ?? null)) rtMatrix++;
}
const t1Single = MAJORS.flatMap((z) => BR.map((b) => cellOf('T1', z, b))).filter((x) => x.state === 'single').length;
console.log('RT vs T1 differing cells:', rtT1, '| RT matrix column vs live starStatus.json:', rtMatrix, '| T1 single-grade cells:', t1Single, '/ 168');
check(rtT1 === 0 && rtMatrix === 0 && t1Single === 168, 'RT/T1 equality');
const rtKeys = Object.keys(RT);
console.log('starStatus.json star keys:', rtKeys.length, '(14 majors present:', MAJORS.every((z) => rtKeys.includes(VN[z])) + ')');
const S = JSON.parse(lf(SOURCES));
const ed = (id) => S.editions.find((e) => e.editionId === id);
const tb = ed('tan-bien-retypeset-277-cover-1956');
console.log('Tan Bien edition:', tb.editionId, 'authenticationBasis', tb.authenticationBasis, tb.authenticatedAt, 'scope', tb.authenticationScope, 'sha', tb.contentSha256.slice(0, 12));
const iz = ed('iztro-juan2-2f00e2ab0c80');
console.log('W2 edition:', iz.editionId, 'authenticated', iz.authenticated, 'contentSha256', iz.contentSha256.slice(0, 12));
const wsReg = S.editions.filter((e) => JSON.stringify(e).includes('1963110') || /wikisource/i.test(JSON.stringify(e)));
console.log('sources.json editions naming Wikisource or rev 1963110:', wsReg.length, '| editions total:', S.editions.length);
check(wsReg.length === 0, 'WQC unexpectedly registered');
const brightKeys = S.editions.filter((e) => /bright|starStatus/i.test(JSON.stringify(e))).length;
console.log('sources.json editions mentioning brightness or starStatus:', brightKeys);

// ---------- 2. W2: classification and gaps
console.log('\n== 2. W2 (iztro Juan2) cell classes');
const w2 = {};
const w2c = { singleRawNoFold: 0, singleFolded: 0, multi: 0, gap: 0, withXian: 0 };
const gaps = [];
for (const z of MAJORS) for (const b of BR) {
  const x = cellOf('W2', z, b); w2[z + b] = x;
  if (x.hasXian) w2c.withXian++;
  if (x.state === 'single') { if (x.raw.some((r) => FOLD[r])) w2c.singleFolded++; else w2c.singleRawNoFold++; }
  else if (x.state === 'multi') w2c.multi++;
  else { w2c.gap++; gaps.push(`${z}${b}:${x.state}`); }
}
console.log(JSON.stringify(w2c));
console.log('W2 gaps (' + gaps.length + '):', gaps.join(' '));
check(gaps.length === 9, 'W2 gap count');

const W2L = lf(W2FILES[0]).split('\n');
const sectionOf = []; let cur = null;
// A section starts at a line that is exactly a major-star name and ends at the next short heading line
// (any line of at most 4 characters without punctuation, e.g. the next star's name).
W2L.forEach((l, i) => { const t = l.trim().replace(/​/g, '').trim(); if (MAJORS.includes(t)) cur = t; else if (t && t.length <= 4 && !/[，。、]/.test(t)) cur = null; sectionOf[i] = cur; });
const GRADE = '入廟|旺地|得地|利益|和平|陷地|旺宮|陷宮|旺|陷|廟|利';
const pairRe = new RegExp(`([${BRS}]+)宮?(${GRADE})`, 'g');
const coRe = new RegExp(`與(${MAJORS.join('|')})同度`);
// Co-host position lines: grade printed before the co-star's name, compared with the co-star's own line.
let agree = 0, differ = 0; const differList = [], gapHits = [];
const coSeat = {}; // head|co -> branches, from the head star's own position line
W2L.forEach((l, i) => {
  const head = sectionOf[i]; if (!head || i < 120) return;
  const m = l.match(coRe); if (!m) return;
  const co = m[1];
  const before = l.slice(0, m.index);
  const seats = [...before.matchAll(new RegExp(`[${BRS}]`, 'g'))].map((x) => x[0]);
  coSeat[head + '|' + co] = { seats, line: i + 1 };
  for (const p of before.matchAll(pairRe)) for (const b of p[1]) {
    const g = FOLD[p[2]] ?? p[2];
    const own = w2[co + b];
    if (own.state !== 'single' && own.state !== 'multi') { gapHits.push(`L${i + 1} ${head}->${co}${b} (${g}; co-star cell ${own.state})`); continue; }
    if (own.set.includes(g)) agree++; else { differ++; differList.push(`L${i + 1} ${head}${b}=${g} vs ${co}${b}=${own.set.join('/')}`); }
  }
});
console.log('Co-host position lines: grade equals co-star\'s own grade', agree, '| differs', differ);
console.log('  differing:', differList.join('; '));
console.log('  lines that print a grade at a co-star gap cell:', gapHits.join('; ') || 'none');
const gradeWord = new RegExp(`(${GRADE}|閑)`);
for (const g of gaps) {
  const z = g.slice(0, 2), b = g.slice(2, 3);
  // (a) the star's own section (position lines and verses): any branch-grade pair covering this branch
  const ownPairs = [];
  W2L.forEach((l, i) => { if (sectionOf[i] !== z) return; for (const p of l.matchAll(pairRe)) if (p[1].includes(b)) ownPairs.push(`L${i + 1}:${p[1]}${p[2]}`); });
  // (b) anywhere in W2: lines naming the star and the branch together with a grade word
  const any = W2L.map((l, i) => [l, i]).filter(([l]) => l.includes(z) && l.includes(b) && gradeWord.test(l)).map(([, i]) => 'L' + (i + 1));
  console.log(`  gap ${z}${b}: own-section branch-grade pairs ${ownPairs.join(',') || 'none'} | lines naming star+branch+grade word ${any.join(',') || 'none'}`);
}
const xianLine = W2L.findIndex((l) => l.startsWith('紫微在子')) + 1;
console.log('閑 list lines:', xianLine, '-', xianLine + 3, 'sha256', sha(W2L.slice(xianLine - 1, xianLine + 3).join('\n')).slice(0, 16));

// ---------- 3. WQC: re-derive the chart from the committed excerpt
console.log('\n== 3. WQC re-derived from the committed WS2 excerpt');
const X = lf(WS2).split('\n');
const hdr = X.findIndex((l) => l.startsWith('@@ rev=1963110 lines=517-565'));
const block = X.slice(hdr + 1, hdr + 1 + 49);
console.log('excerpt file lines', hdr + 2, '-', hdr + 50, 'range sha256', sha(block.join('\n')).slice(0, 16));
const idx = JSON.parse(lf(XIDX));
const rng = idx.revisions.WS2.ranges.find((r) => r.lines === '517-565');
check(sha(block.join('\n')) === rng.sha256, 'WQC range sha256 vs EXCERPT_INDEX');
console.log('EXCERPT_INDEX WS2:', 'revid', idx.revisions.WS2.revid, 'mediawikiSha1', idx.revisions.WS2.mediawikiSha1.slice(0, 12), 'fetchedSha256', idx.revisions.WS2.fetchedSha256.slice(0, 12), 'range sha256 match', sha(block.join('\n')) === rng.sha256);
const cols = block[0].split('|').slice(2, 9).map((s) => s.trim());
console.log('grade columns:', cols.join(' '));
const rows = {}; let acc = null, br = null;
for (const l of block.slice(2)) {
  if (l.trim().startsWith('-')) { if (acc) rows[br] = acc; acc = null; br = null; continue; }
  const c = l.split('|');
  if (!acc) acc = cols.map(() => '');
  if (c[1].trim()) br = c[1].trim();
  c.slice(2, 9).forEach((s, k) => { acc[k] += s.trim(); });
}
if (acc) rows[br] = acc;
const TOK = { '紫': '紫微', '机': '天機', '日': '太陽', '武': '武曲', '同': '天同', '廉': '廉貞', '府': '天府', '月': '太陰', '贪': '貪狼', '巨': '巨門', '相': '天相', '梁': '天梁', '杀': '七殺', '破': '破軍' };
const MINOR = ['禄', '羊', '陀', '火', '铃', '昌', '曲'];
const SIMP = ['紫微', '天机', '太阳', '武曲', '天同', '廉贞', '天府', '太阴', '贪狼', '巨门', '天相', '天梁', '七杀', '破军'];
const tokClass = Object.keys(TOK).map((t) => `${t}:${SIMP.filter((n) => n.includes(t)).length}`);
console.log('major token -> number of major names containing it:', tokClass.join(' '));
console.log('minor tokens contained in a major name:', MINOR.filter((t) => SIMP.some((n) => n.includes(t))).join(' ') || 'none');
const wqc = {}; let rowOk = 0;
for (const b of BR) {
  const seen = {};
  rows[b].forEach((s, k) => { for (const ch of s) { if (TOK[ch]) { seen[ch] = (seen[ch] || 0) + 1; wqc[TOK[ch] + b] = FOLD[cols[k]] ?? cols[k]; } else check(MINOR.includes(ch), 'unknown token ' + ch); } });
  if (Object.keys(TOK).every((t) => seen[t] === 1)) rowOk++;
}
console.log('branch rows in which each of the 14 major tokens occurs exactly once:', rowOk, '/ 12');
let mDiff = 0;
for (const z of MAJORS) for (const b of BR) if (JSON.stringify([wqc[z + b]]) !== JSON.stringify(cellOf('WQC', z, b).set)) mDiff++;
console.log('re-derived WQC vs matrix WQC column differing cells:', mDiff, '| cells:', Object.keys(wqc).length);
check(mDiff === 0 && rowOk === 12, 'WQC re-derivation');
// 日/月 assignment: as read vs swapped, against star-named witnesses
for (const w of ['W2', 'WS3', 'W1V', 'T1']) {
  const res = {};
  for (const [label, sun, moon] of [['as-read', '太陽', '太陰'], ['swapped', '太陰', '太陽']]) {
    let n = 0, same = 0, hard = 0;
    for (const [tok, star] of [[sun, '太陽'], [moon, '太陰']]) for (const b of BR) {
      const y = cellOf(w, star, b); if (y.state !== 'single' && y.state !== 'multi') continue;
      const xg = wqc[tok + b]; n++;
      if (!VIET.has(w) && y.set.includes(xg)) same++;
      const px = POL[xg], py = pol(y.set);
      if ((px === '+' && py === '-') || (px === '-' && py === '+')) hard++;
    }
    res[label] = `compared ${n} sameLabel ${VIET.has(w) ? '-' : same} hard ${hard}`;
  }
  console.log(`日/月 vs ${w}:`, JSON.stringify(res));
}

// ---------- 4. #14 and parallel "co-star + 同 + grade" constructions in W2
console.log('\n== 4. "<co-star>同 + grade" constructions in W2 palace sections');
const QUAL = { '入廟': ['廟'], '廟旺': ['廟', '旺'], '陷宮': ['陷'], '陷': ['陷'] };
const INST = [
  { line: 588, head: '天相', co: '廉貞', q: '入廟', note: 'claim #14 span' },
  { line: 748, head: '巨門', co: '太陽', q: '入廟', note: 'claims #4/#7 span; 入廟 after a comma', sep: '，' },
  { line: 647, head: '巨門', co: '太陽', q: '入廟', note: 'entry starts L646' },
  { line: 771, head: '天同', co: '太陰', q: '入廟', seatsFallback: ['子', '午'], note: 'seats not printed with 同度 in W2; 子午 from the fixed major-star pairing' },
  { line: 668, head: '武曲', co: '貪狼', q: '廟旺' },
  { line: 636, head: '天機', co: '太陰', q: '陷宮' },
];
for (const it of INST) {
  const l = W2L[it.line - 1];
  const pat = it.co + '同' + (it.sep ? '' : it.q);
  const present = it.sep ? (l.includes(it.co + '同') && l.slice(l.indexOf(it.co + '同')).includes(it.sep + it.q)) : l.includes(pat);
  check(present, `pattern at L${it.line}`);
  const seat = coSeat[it.head + '|' + it.co] ?? coSeat[it.co + '|' + it.head];
  const seats = seat?.seats ?? it.seatsFallback ?? [];
  const fires = (star) => seats.filter((b) => w2[star + b].set.some((g) => QUAL[it.q].includes(g)));
  const h = fires(it.head), c = fires(it.co);
  const verdict = !seats.length ? 'seats not found' : h.length && !c.length ? 'only head reading can fire'
    : c.length && !h.length ? 'only co-star reading can fire'
      : !h.length && !c.length ? 'neither fires' : 'both fire (undecidable)';
  console.log(`L${it.line} head ${it.head} co ${it.co} q ${it.q} | seats ${seats.join('')} (from ${seat ? 'L' + seat.line : 'fallback'}) | head fires ${h.join('') || '-'} | co fires ${c.join('') || '-'} | ${verdict}${it.note ? ' | ' + it.note : ''} | line sha ${sha(l).slice(0, 16)}`);
}
for (const w of ['W2', 'WQC', 'W1C', 'WS3', 'T1']) {
  const g = (z, b) => (w === 'WQC' ? [wqc[z + b]] : cellOf(w, z, b).set).join('/') || cellOf(w, z, b).state;
  console.log(`#14 seats in ${w}: 廉貞 子 ${g('廉貞', '子')} 午 ${g('廉貞', '午')} | 天相 子 ${g('天相', '子')} 午 ${g('天相', '午')}`);
}

// ---------- 5. other brightness qualifiers in claim spans
console.log('\n== 5. qualifier cells for #4/#7 (巨門) and #6 (破軍) in W2');
const cellsWith = (z, gs) => BR.filter((b) => w2[z + b].set.some((g) => gs.includes(g))).join('');
console.log('巨門 W2: 卯', w2['巨門卯'].set.join('/'), '酉', w2['巨門酉'].set.join('/'), '| 陷-class cells', cellsWith('巨門', ['陷']) || 'none', '| gaps', BR.filter((b) => !w2['巨門' + b].set.length).join('') || 'none');
console.log('破軍 W2: 丑', w2['破軍丑'].set.join('/'), '未', w2['破軍未'].set.join('/'), '| 陷-class cells', cellsWith('破軍', ['陷']), '| gaps', BR.filter((b) => !w2['破軍' + b].set.length).join(''));
console.log('破軍 WQC 陷-class cells:', BR.filter((b) => POL[wqc['破軍' + b]] === '-').join(''), '| 巨門 WQC 陷-class cells:', BR.filter((b) => POL[wqc['巨門' + b]] === '-').join(''));

// ---------- 6. schema self-check
console.log('\n== 6. draft schema');
const schema = JSON.parse(lf(SCHEMA));
const req = schema.required ?? [];
console.log('schema $id', schema.$id, '| required', req.length, '| cellClass enum', (schema.$defs?.cellClass?.enum ?? []).join(' '));
check(['DOCUMENTED_SOURCE_DATA', 'INFERRED', 'CURRENT_ENGINE_CONVENTION', 'HUMAN_APPROVED_CONVENTION', 'UNRESOLVED_ALTERNATIVE'].every((c) => (schema.$defs?.cellClass?.enum ?? []).includes(c)), 'schema cell classes');

console.log('\n' + (failures ? `FAILURES: ${failures}` : 'all checks passed'));
process.exitCode = failures ? 1 : 0;
