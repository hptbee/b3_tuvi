// Exhaustive structural derivation of major-star co-location and 三方四正 relations.
// Read-only. Does not call or modify the natal engine's chart calculation.
//
// Rule source (retained in B3): docs/knowledge/research/fortune/modern-minor/review-context.txt line 57
//   安紫微諸星訣: 紫微逆去天機星，隔一太陽武曲辰，連接天同空二宮，廉貞居處方是真
//   安天府諸星訣: 天府順行有太陰，貪狼而後巨門臨，隨來天相天梁繼，七殺空三是破軍
// Offsets below are re-encoded by hand from those verses, independently of the engine's ring tables,
// and then compared against backend/src/data/tuviRing.json and phuRing.json.
// 天府 position: mirror of 紫微 across the 寅–申 axis (紫府 share 寅 and 申), i.e. zi + fu ≡ 2·寅 (mod 12).
//
// Because all fourteen major stars are fixed relative to 紫微, the major-star layout has exactly
// 12 possible configurations (one per 紫微 branch). Enumerating them is exhaustive for this rule profile.
// Run from the repository root: node docs/knowledge/research/evidence-integration/structural-derivation.mjs
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const BRANCHES = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi']; // index 0 = 子
const DAN = 2; // 寅
// 紫微逆去: counter-clockwise (decreasing branch index).
const ZIWEI_GROUP = { 'Tử Vi': 0, 'Thiên Cơ': -1, 'Thái Dương': -3, 'Vũ Khúc': -4, 'Thiên Đồng': -5, 'Liêm Trinh': -8 };
// 天府順行: clockwise (increasing branch index).
const TIANFU_GROUP = { 'Thiên Phủ': 0, 'Thái Âm': 1, 'Tham Lang': 2, 'Cự Môn': 3, 'Thiên Tướng': 4, 'Thiên Lương': 5, 'Thất Sát': 6, 'Phá Quân': 10 };
const mod = (x) => ((x % 12) + 12) % 12;

export function layout(ziweiBranch) {
  const fu = mod(2 * DAN - ziweiBranch);
  const pos = {};
  for (const [s, o] of Object.entries(ZIWEI_GROUP)) pos[s] = mod(ziweiBranch + o);
  for (const [s, o] of Object.entries(TIANFU_GROUP)) pos[s] = mod(fu + o);
  return pos;
}

export function engineRingsAgree() {
  const root = fileURLToPath(new URL('../../../../', import.meta.url));
  const tuvi = JSON.parse(fs.readFileSync(`${root}backend/src/data/tuviRing.json`, 'utf8'));
  const phu = JSON.parse(fs.readFileSync(`${root}backend/src/data/phuRing.json`, 'utf8'));
  // Engine: star tuviRing[i] at tuViPos - i; phuRing[i] at thienPhuPos + i; thienPhuPos = 18 - tuViPos (1-based, 寅 = 3).
  const eng = {};
  tuvi.forEach((s, i) => { if (s) eng[s] = -i; });
  phu.forEach((s, i) => { if (s) eng[s] = i; });
  const mismatches = [];
  for (const [s, o] of Object.entries(ZIWEI_GROUP)) if (eng[s] !== o) mismatches.push(s);
  for (const [s, o] of Object.entries(TIANFU_GROUP)) if (eng[s] !== o) mismatches.push(s);
  // Mirror rule: engine 1-based 18 - p; with p = b + 1 that is 0-based 16 - b ≡ 4 - b = 2·寅 - b.
  const mirrorAgrees = [...Array(12).keys()].every((b) => mod((18 - (b + 1)) - 1) === mod(2 * DAN - b));
  return { offsetsAgree: mismatches.length === 0, mismatches, mirrorAgrees };
}

export const PAIRS = [
  ['Thiên Đồng', 'Thái Dương'], ['Thiên Đồng', 'Thái Âm'], ['Thiên Đồng', 'Thiên Lương'], ['Thiên Đồng', 'Cự Môn'],
  ['Cự Môn', 'Thiên Lương'], ['Cự Môn', 'Thái Âm'], ['Thiên Cơ', 'Thiên Lương'], ['Thiên Cơ', 'Cự Môn'], ['Thiên Cơ', 'Thái Âm'],
  ['Tử Vi', 'Thiên Cơ'], ['Tử Vi', 'Thiên Đồng'], ['Tử Vi', 'Thiên Phủ'], ['Tử Vi', 'Thiên Tướng'], ['Thiên Tướng', 'Liêm Trinh'],
];

export function derive() {
  const result = {};
  for (const [a, b] of PAIRS) {
    const same = new Set(); let meet = false;
    for (let z = 0; z < 12; z++) {
      const p = layout(z);
      if (p[a] === p[b]) same.add(BRANCHES[p[a]]);
      const d = mod(p[b] - p[a]);
      if ([0, 4, 6, 8].includes(d)) meet = true; // same palace, trine +4/+8, opposite +6
    }
    result[`${a} + ${b}`] = { samePalace: same.size ? [...same].sort() : 'NEVER', inSanFangSiZheng: meet, configurationsChecked: 12 };
  }
  return result;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  console.log(JSON.stringify({ engineRings: engineRingsAgree(), derivation: derive() }, null, 1));
}
