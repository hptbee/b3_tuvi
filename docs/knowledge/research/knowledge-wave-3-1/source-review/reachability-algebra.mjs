// Wave 3.1 Track C: placement algebra used to check example reachability.
// Run from the repository root:
//   node docs/knowledge/research/knowledge-wave-3-1/source-review/reachability-algebra.mjs
// Read-only. It imports nothing from backend/ and runs no engine. Every rule is hand-encoded
// from the placement verses retained at docs/knowledge/research/fortune/modern-minor/review-context.txt
// (iztro documentation page; same transmission lineage as W2, not an independent classical text):
//   L2423-2428 定寅首訣, L2430 安命宮訣, L2439-2443 起小限訣, L2458-2461 起紫微星訣 (day-1 anchors only),
//   L2463-2468 安天府星訣 (mirror pairs), L2470-2478 安紫微/天府諸星訣, L2480-2500 定五行局訣 (worked examples L2498-2500),
//   L2502-2504 輔弼昌曲空劫, L2512-2516 祿存羊陀, L2523-2527 火鈴 (both counted forward, per the L2527 example),
//   L2529-2535 四化 (南派 row; the 全書 壬 row is W1-K L10 / WS2 l.82).
// The 紫微 borrow rule (add k so that cuc divides day+k; odd k steps back, even k steps forward) is standard
// practice; the verse at L2458 only fixes the day-1 anchors, which this file asserts.
import { fileURLToPath } from 'node:url';

export const B = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
export const S = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
export const m = (x) => ((x % 12) + 12) % 12;

// 定寅首訣: stem of 寅 from the year stem; palace stem then advances with the branch.
const YIN_STEM = { 0: 2, 5: 2, 1: 4, 6: 4, 2: 6, 7: 6, 3: 8, 8: 8, 4: 0, 9: 0 };
export const palaceStem = (yearStem, branch) => (YIN_STEM[yearStem] + m(branch - 2)) % 10;
// 安命宮訣: 寅起正月 順數至生月 逆數生時.
export const menh = (month, hour) => m(2 + (month - 1) - hour);
// 定五行局訣: stem number + branch number, minus 5 above 5; 1 木 2 金 3 水 4 火 5 土.
const ELEM = { 1: '木', 2: '金', 3: '水', 4: '火', 5: '土' };
const CUC = { '水': 2, '木': 3, '金': 4, '土': 5, '火': 6 };
export function napAm(stem, branch) {
  const sn = Math.floor(stem / 2) + 1;
  const bn = [0, 1, 6, 7].includes(branch) ? 1 : [2, 3, 8, 9].includes(branch) ? 2 : 3;
  let v = sn + bn; if (v > 5) v -= 5;
  return ELEM[v];
}
export const cucOf = (yearStem, menhBranch) => CUC[napAm(palaceStem(yearStem, menhBranch), menhBranch)];
// 紫微 by day and cuc.
export function tuVi(day, cuc) {
  const k = (cuc - (day % cuc)) % cuc; const q = (day + k) / cuc; const base = 2 + q - 1;
  return m(k % 2 ? base - k : base + k);
}
// 安紫微諸星訣 / 安天府諸星訣 / mirror pairs of 安天府星訣.
export function majors(z) {
  const f = m(4 - z);
  return { 紫微: z, 天機: m(z - 1), 太陽: m(z - 3), 武曲: m(z - 4), 天同: m(z - 5), 廉貞: m(z - 8),
    天府: f, 太陰: m(f + 1), 貪狼: m(f + 2), 巨門: m(f + 3), 天相: m(f + 4), 天梁: m(f + 5), 七殺: m(f + 6), 破軍: m(f + 10) };
}
const LU = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
const HUO_LING = { 申子辰: [2, 10], 寅午戌: [1, 3], 巳酉丑: [3, 10], 亥卯未: [9, 10] };
const triad = (yb) => (['申', '子', '辰'].includes(B[yb]) ? '申子辰' : ['寅', '午', '戌'].includes(B[yb]) ? '寅午戌' : ['巳', '酉', '丑'].includes(B[yb]) ? '巳酉丑' : '亥卯未');
// tianKong: 'hour' = 地空/天空 by hour (亥 − hour, L2504; Wave 3 B: the 全書 hour star = runtime Địa Không);
// 'yearBranch' = the separate iztro 安天空訣 (year branch + 1, L2571-2572). Which operand a clause means is HW3-B-02.
export function minors(yearStem, yearBranch, month, hour, { tianKong = 'hour' } = {}) {
  const lu = LU[yearStem]; const [h0, l0] = HUO_LING[triad(yearBranch)];
  return { 祿存: lu, 擎羊: m(lu + 1), 陀羅: m(lu - 1), 左輔: m(4 + month - 1), 右弼: m(10 - (month - 1)),
    文曲: m(4 + hour), 文昌: m(10 - hour), 地劫: m(11 + hour), 天空: tianKong === 'yearBranch' ? m(yearBranch + 1) : m(11 - hour), 火星: m(h0 + hour), 鈴星: m(l0 + hour) };
}
// 四化 rows. QUANSHU = 全書 row as printed in W1-K L8-10 (AI) / WS2; NANPAI = L2529-2533 (iztro 南派).
export const TU_HOA = {
  QUANSHU: { 壬: ['天梁', '紫微', '天府', '武曲'] },
  NANPAI: { 甲: ['廉貞', '破軍', '武曲', '太陽'], 乙: ['天機', '天梁', '紫微', '太陰'], 丙: ['天同', '天機', '文昌', '廉貞'], 丁: ['太陰', '天同', '天機', '巨門'],
    戊: ['貪狼', '太陰', '右弼', '天機'], 己: ['武曲', '貪狼', '天梁', '文曲'], 庚: ['太陽', '武曲', '太陰', '天同'], 辛: ['巨門', '太陽', '文曲', '文昌'],
    壬: ['天梁', '紫微', '左輔', '武曲'], 癸: ['破軍', '巨門', '太陰', '貪狼'] }
};
// 起小限訣: 寅午戌→辰, 申子辰→戌, 巳酉丑→未, 亥卯未→丑; male forward, female backward.
const XIAO_START = { 寅午戌: 4, 申子辰: 10, 巳酉丑: 7, 亥卯未: 1 };
export const xiaoXian = (yearBranch, sex, step) => m(XIAO_START[triad(yearBranch)] + (sex === 'M' ? step : -step));

export function chart({ yearStem, yearBranch, month, day, hour }, opts = {}) {
  if (yearStem % 2 !== yearBranch % 2) throw new Error('invalid sexagenary pair');
  const mb = menh(month, hour); const cuc = cucOf(yearStem, mb); const z = tuVi(day, cuc);
  const pos = { ...majors(z), ...minors(yearStem, yearBranch, month, hour, opts) };
  const at = (p) => Object.keys(pos).filter((s) => pos[s] === p);
  return { year: S[yearStem] + B[yearBranch], month, day, hour: B[hour], menh: B[mb], menhIdx: mb,
    menhPillar: S[palaceStem(yearStem, mb)] + B[mb], napAm: napAm(palaceStem(yearStem, mb), mb), cuc, tuVi: B[z],
    pos: Object.fromEntries(Object.entries(pos).map(([k, v]) => [k, B[v]])), inMenh: at(mb), at };
}

// Enumerator over the lunar input space used by EXAMPLE_PROPOSALS.json: 60 sexagenary years × 12 non-leap months
// × days 1–29 × 12 hours = 250,560 inputs. Day 30 and leap months are excluded (calendar-dependent existence).
export function* inputSpace() {
  for (let s = 0; s < 10; s++) for (let yb = 0; yb < 12; yb++) if (s % 2 === yb % 2)
    for (let month = 1; month <= 12; month++) for (let day = 1; day <= 29; day++) for (let hour = 0; hour < 12; hour++) yield { yearStem: s, yearBranch: yb, month, day, hour };
}
export function enumerate(pred, opts = {}) {
  let n = 0, first = null, firstZi = null;
  for (const i of inputSpace()) { const c = chart(i, opts); if (pred(c, i)) { n++; if (i.hour !== 0 && !first) first = { i, c }; if (i.hour === 0 && !firstZi) firstZi = { i, c }; } }
  return { count: n, first: first || firstZi };
}

// Self-checks, all derived from the verses above (no engine).
export function selfChecks() {
  const out = [];
  const anchors = { 6: '酉', 5: '午', 4: '亥', 3: '辰', 2: '丑' }; // 六五四三二，酉午亥辰丑 (L2458)
  for (const [c, b] of Object.entries(anchors)) out.push([`day-1 紫微 for cuc ${c} = ${b}`, B[tuVi(1, Number(c))] === b]);
  const mirror = [['丑', '卯'], ['未', '酉'], ['午', '戌'], ['子', '辰'], ['巳', '亥'], ['寅', '寅'], ['申', '申']]; // L2463-2468
  for (const [a, b] of mirror) out.push([`天府 mirror ${a}->${b}`, B[majors(B.indexOf(a)).天府] === b]);
  out.push(['nạp âm 丙子 水 (L2498)', napAm(2, 0) === '水'], ['nạp âm 辛未 土', napAm(7, 7) === '土'], ['nạp âm 庚申 木', napAm(6, 8) === '木']);
  const ex = minors(8, 4, 1, 3); out.push(['火鈴 example 壬辰 卯時: 火 巳 鈴 丑 (L2527)', B[ex.火星] === '巳' && B[ex.鈴星] === '丑']);
  const sameCuJu = [...Array(12).keys()].filter((z) => majors(z).巨門 === majors(z).太陽).map((z) => B[majors(z).太陽]);
  out.push(['巨門+太陽 same palace only at 寅/申', JSON.stringify(sameCuJu.sort()) === JSON.stringify(['寅', '申'])]);
  const flank = []; for (let h = 0; h < 12; h++) for (let p = 0; p < 12; p++) { const k = m(11 + h), c = m(11 - h); if (k !== c && [m(p - 1), m(p + 1)].includes(k) && [m(p - 1), m(p + 1)].includes(c)) flank.push(`${B[p]}/${B[h]}`); }
  out.push(['劫空 flank exists only for (Mệnh/hour) 巳/巳 巳/未 亥/丑 亥/亥', JSON.stringify(flank.sort()) === JSON.stringify(['亥/丑', '亥/亥', '巳/巳', '巳/未'])]);
  const kinh = [...new Set(LU.map((x) => B[m(x + 1)]))].sort(); out.push(['擎羊 never at 寅申巳亥', !kinh.some((b) => '寅申巳亥'.includes(b))]);
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const checks = selfChecks();
  for (const [name, ok] of checks) console.log(ok ? 'ok  ' : 'FAIL', name);
  if (checks.some(([, ok]) => !ok)) process.exitCode = 1;
  console.log('Example counts: node docs/knowledge/research/knowledge-wave-3-1/source-review/example-builder.mjs --check');
}
