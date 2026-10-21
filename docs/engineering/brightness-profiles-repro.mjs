#!/usr/bin/env node
// Read-only reproducer for docs/engineering/BRIGHTNESS_PROFILES.md. Writes nothing.
// Inputs: committed data only (wave-2 brightness matrix JSON, runtime starStatus.json,
// interpretation claims, the fixed 1,152-chart applicability cohort, and committed transcription files).
// Usage: node docs/engineering/brightness-profiles-repro.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const lf = (p) => fs.readFileSync(path.join(repo, p), 'utf8').replace(/\r/g, '');
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const MATRIX = 'docs/knowledge/research/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json';
const RTFILE = 'backend/src/data/starStatus.json';
const M = JSON.parse(lf(MATRIX));
const RT = JSON.parse(lf(RTFILE));
const BR = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const MAJORS = ['紫微', '天機', '太陽', '武曲', '天同', '廉貞', '天府', '太陰', '貪狼', '巨門', '天相', '天梁', '七殺', '破軍'];
const VN = Object.fromEntries(MAJORS.map((z) => [z, M.stars[z].vn]));

console.log('== inputs (LF sha256)');
for (const p of [MATRIX, RTFILE]) console.log(sha(lf(p)), p);

// ---------- normalisation (same rule as BRIGHTNESS_SOURCE_MATRIX.md "Comparison rule")
const VCODE = { 'miếu': 'M', 'vượng': 'V', 'đắc': 'Đ', 'bình hòa': 'B', 'hãm': 'H', 'bình thường': 'BT', 'lợi': 'L' };
const COLLAPSE = { '入廟': '廟', '庙': '廟', '旺地': '旺', '旺宮': '旺', '陷地': '陷', '陷宮': '陷', '和平': '平和' };
const VIET = new Set(['T1', 'V1', 'H1', 'RT']);
function components(raw, key) {
  if (raw == null || raw === '') return { state: 'blank', set: [] };
  const parts = String(raw).split(/[\/;]/).map((s) => s.trim()).filter(Boolean).filter((s) => s !== '閑');
  if (!parts.length) return { state: 'listOnly', set: [] };
  if (parts.some((s) => s.includes('無標'))) return { state: 'unmarked', set: [] };
  if (parts.some((s) => s.includes('?'))) return { state: 'uncertain', set: [] };
  const set = [...new Set(parts.map((s) => s.replace(/\(.*?\)|（.*?）/g, '').trim()).map((s) => (VIET.has(key) ? (VCODE[s] ?? s) : (COLLAPSE[s] ?? s))))].sort();
  return { state: set.length > 1 ? 'multi' : 'single', set };
}
const POL = { '廟': '+', '旺': '+', '得地': '+', '地': '+', '得垣': '+', '利': '+?', '利益': '+?', '平': '0', '平和': '0', '不得地': '0?', '陷': '-', '落陷': '-', '失陷': '-',
  M: '+', V: '+', 'Đ': '+', L: '+?', B: '0', BT: '0', H: '-' };
const pol = (set) => { const p = [...new Set(set.map((g) => POL[g] ?? '?'))]; return p.length === 1 ? p[0] : 'mixed'; };

const WIT = ['W1V', 'W1C', 'WQC', 'WS3', 'W2', 'T1', 'V1', 'H1', 'RT'];
const cell = {};
for (const w of WIT) {
  cell[w] = {};
  for (const z of MAJORS) for (const b of BR) {
    let raw;
    if (w === 'RT') raw = RT[VN[z]]?.[String(BR.indexOf(b) + 1)];
    else raw = M.stars[z].matrices[w]?.cells?.[b];
    cell[w][z + b] = components(raw, w);
  }
}
// RT in the matrix must equal the live runtime file
let rtDrift = 0;
for (const z of MAJORS) for (const b of BR) if ((M.stars[z].matrices.RT?.cells?.[b] ?? null) !== (RT[VN[z]]?.[String(BR.indexOf(b) + 1)] ?? null)) rtDrift++;
console.log('RT matrix vs live starStatus.json differing cells:', rtDrift);

console.log('\n== completeness over 168 cells (14 majors x 12 branches)');
console.log('witness single multi uncertain unmarked listOnly blank | vocabulary');
for (const w of WIT) {
  const c = { single: 0, multi: 0, uncertain: 0, unmarked: 0, listOnly: 0, blank: 0 };
  const vocab = new Set();
  for (const k in cell[w]) { c[cell[w][k].state]++; cell[w][k].set.forEach((g) => vocab.add(g)); }
  console.log(w, c.single, c.multi, c.uncertain, c.unmarked, c.listOnly, c.blank, '|', [...vocab].sort().join(' '));
}

for (const w of ['W1C', 'W2']) {
  const gaps = Object.entries(cell[w]).filter(([, x]) => x.state !== 'single').map(([k, x]) => `${k}:${x.state}`);
  console.log(`${w} non-single cells (${gaps.length}):`, gaps.join(' '));
}

console.log('\n== pairwise (cells where both sides are single or multi)');
console.log('pair compared exactSame labelDiff polaritySame hard(+/-) other');
const usable = (x) => x.state === 'single' || x.state === 'multi';
const pairs = [];
for (let i = 0; i < WIT.length; i++) for (let j = i + 1; j < WIT.length; j++) {
  const a = WIT[i], b = WIT[j];
  let n = 0, same = 0, ps = 0, hard = 0;
  const hardCells = [];
  for (const k in cell[a]) {
    const x = cell[a][k], y = cell[b][k];
    if (!usable(x) || !usable(y)) continue;
    n++;
    if (JSON.stringify(x.set) === JSON.stringify(y.set)) same++;
    const px = pol(x.set), py = pol(y.set);
    if (px === py && px !== 'mixed') ps++;
    else if ((px === '+' && py === '-') || (px === '-' && py === '+')) { hard++; hardCells.push(k); }
  }
  const cross = VIET.has(a) !== VIET.has(b);
  pairs.push({ a, b, n, same: cross ? '-' : same, diff: cross ? '-' : n - same, ps, hard, other: n - ps - hard, hardCells });
  console.log(`${a}-${b}`, n, cross ? '-' : same, cross ? '-' : n - same, ps, hard, n - ps - hard, hard ? hardCells.join(' ') : '');
}

// WQC vs W2 label differences, by kind
{
  const kinds = {};
  for (const k in cell.WQC) {
    const x = cell.WQC[k], y = cell.W2[k];
    if (!usable(x) || !usable(y) || JSON.stringify(x.set) === JSON.stringify(y.set)) continue;
    const pair = `${x.set.join('/')}>${y.set.join('/')}`;
    (kinds[pair] ??= []).push(k);
  }
  console.log('\n== WQC vs W2 label differences by label pair (WQC>W2)');
  for (const [p, ks] of Object.entries(kinds).sort((a, b) => b[1].length - a[1].length)) console.log(p, ks.length, ks.join(' '));
}

// ---------- claim qualifiers on the 1,152 cohort
console.log('\n== claim qualifiers on the fixed cohort');
const { interpretationApplicabilityReport } = await import(pathToFileURL(path.join(repo, 'backend/scripts/interpretationApplicability.mjs')).href);
const { solarToLunar } = await import(pathToFileURL(path.join(repo, 'backend/src/engine/lunar.js')).href);
const { hourBranchIndex } = await import(pathToFileURL(path.join(repo, 'backend/src/engine/hourBranch.js')).href);
const { calculateTuVi } = await import(pathToFileURL(path.join(repo, 'backend/src/engine/tuviRules.mjs')).href);
const { normalizeChart } = await import(pathToFileURL(path.join(repo, 'backend/src/engine/normalizeChart.js')).href);
const report = interpretationApplicabilityReport();
console.log('cohort', report.cohortId, report.inputSha256.slice(0, 12), 'charts', report.summary.charts, 'hits', report.summary.claimHits);
const CLAIMS = {
  '#4': { id: 'interp-quanshu-quan-loc-co-cu-dau-host', palace: 'quan_loc', star: '巨門' },
  '#7': { id: 'interp-quanshu-quan-co-cu-mao-host', palace: 'quan_loc', star: '巨門' },
  '#6': { id: 'interp-quanshu-tai-tuvi-pha-quan-host', palace: 'tai_bach', star: '破軍' },
  '#14': { id: 'interp-quanshu-phu-the-thien-tuong-host', palace: 'phu_the', star: '廉貞' },
  '#14-alt': { id: 'interp-quanshu-phu-the-thien-tuong-host', palace: 'phu_the', star: '廉貞', grade: '天相' },
};
const vnToStarIdGuess = (v) => v.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().replace(/\s+/g, '_');
for (const [label, c] of Object.entries(CLAIMS)) {
  const rows = report.chartMatches.filter((r) => r.eligibleClaimIds.includes(c.id));
  const byBranch = {};
  let withStar = 0;
  for (const { input } of rows) {
    const l = solarToLunar(input.day, input.month, input.year);
    const chart = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex, l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
    const host = chart.palaces.find((p) => p.functionId === c.palace);
    const has = host.stars.some((s) => s.starId === vnToStarIdGuess(VN[c.star]));
    if (!has) continue;
    withStar++;
    const b = BR[host.branchId - 1];
    byBranch[b] = (byBranch[b] || 0) + 1;
  }
  console.log(`${label} hits ${rows.length}; hits with ${VN[c.star]} in host ${withStar}; by branch ${JSON.stringify(byBranch)}`);
  const out = [];
  for (const w of WIT) {
    let pass = 0, fail = 0, unknown = 0, xian = 0;
    for (const [b, n] of Object.entries(byBranch)) {
      const x = cell[w][(c.grade ?? c.star) + b];
      if (!usable(x)) { unknown += n; continue; }
      const temple = VIET.has(w) ? x.set.includes('M') : x.set.includes('廟');
      if (temple) pass += n; else fail += n;
      if (pol(x.set) === '-') xian += n;
    }
    out.push(`${w}:temple ${pass}/notTemple ${fail}/unknown ${unknown}/xianClass ${xian}`);
  }
  console.log(`  grades of ${VN[c.grade ?? c.star]} per profile ->`, out.join(' | '));
}

// ---------- missing palaces: bounded search locators (hash only)
console.log('\n== missing-palace bounded search: locator hashes (LF line sha256, char length)');
const W1 = 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/';
const LOCS = [
  [W1 + 'w1_tongyuan_H.txt', [78, 91, 92]], [W1 + 'w1_tongyuan_D.txt', [152]], [W1 + 'w1_tongyuan_E.txt', [89]],
  [W1 + 'w1_gusui_G.txt', [225]], [W1 + 'w1_juan5a_I.txt', [13, 14, 61, 80, 81]], [W1 + 'w1_shisi_A.txt', [117, 128, 129, 142, 149]],
  [W1 + 'w1_shisi_B.txt', [113, 124, 125, 138, 145]], [W1 + 'w1_juan3_K.txt', [136]],
  ['docs/knowledge/research/sprint-9c/passages/nhat-nguyet-tat-ach.txt', [1]],
  ['docs/knowledge/research/sprint-9c/passages/khong-kiep-giap-menh.txt', [1]],
];
for (const [f, ns] of LOCS) {
  const L = lf(f).split('\n');
  console.log(f, 'file', sha(lf(f)).slice(0, 16));
  for (const n of ns) console.log(`  L${n}`, sha(L[n - 1]).slice(0, 16), [...L[n - 1]].length);
}
