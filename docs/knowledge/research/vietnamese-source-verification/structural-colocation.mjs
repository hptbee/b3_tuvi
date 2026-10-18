// Read-only reproduction of the structural checks cited in this packet.
// Uses B3's own placement engine (backend/src/engine/tuviRules.mjs); changes nothing.
// Run from the repository root: node docs/knowledge/research/vietnamese-source-verification/structural-colocation.mjs
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';

// Same-palace pairs.
const PAIRS = [
  ['Thiên Đồng', 'Thái Dương'], ['Thiên Đồng', 'Thái Âm'], ['Thiên Đồng', 'Thiên Lương'], ['Thiên Đồng', 'Cự Môn'],
  ['Cự Môn', 'Thiên Lương'], ['Thiên Cơ', 'Thiên Lương'], ['Cự Môn', 'Thái Âm'], ['Thiên Cơ', 'Thái Âm'],
  ['Tử Vi', 'Thiên Cơ'], ['Tử Vi', 'Thiên Phủ'], ['Tử Vi', 'Thiên Đồng'], ['Tử Vi', 'Thiên Tướng'],
  ['Thiên Cơ', 'Cự Môn'], ['Thiên Tướng', 'Liêm Trinh'],
];
// Meeting pairs: is B ever in A's 三方四正 (same palace, opposite, two trines)?
const MEET = [['Thiên Đồng', 'Thái Dương'], ['Tử Vi', 'Thiên Cơ'], ['Thiên Đồng', 'Thái Âm']];

const has = (box, name) => (box.majorStars || []).join(',').includes(name);
const seen = Object.fromEntries(PAIRS.map(([a, b]) => [`${a} + ${b}`, new Set()]));
const meet = Object.fromEntries(MEET.map(([a, b]) => [`${b} in 三方四正 of ${a}`, false]));
let charts = 0;
// Deterministic subsample: all year stems/branches, lunar days 1–30, months 1–12, hours 1–12, keeping 1 in 7.
for (let can = 0; can < 10; can++) for (let chi = 0; chi < 12; chi++)
  for (let d = 1; d <= 30; d++) for (let mo = 1; mo <= 12; mo++) for (let h = 1; h <= 12; h++) {
    if ((d + mo + h + can) % 7) continue;
    let tv; try { tv = calculateTuVi(can, chi, d, mo, h, 1); } catch { continue; }
    charts++;
    for (let i = 1; i <= 12; i++) {
      const box = tv.boxes[i];
      for (const [a, b] of PAIRS) if (has(box, a) && has(box, b)) seen[`${a} + ${b}`].add(box.chiName);
      for (const [a, b] of MEET) if (has(box, a)) for (const off of [0, 4, 6, 8]) {
        if (has(tv.boxes[((i - 1 + off) % 12) + 1], b)) meet[`${b} in 三方四正 of ${a}`] = true;
      }
    }
  }
console.log(JSON.stringify({
  charts,
  meetingEver: meet,
  coLocationBranches: Object.fromEntries(Object.entries(seen).map(([k, v]) => [k, v.size ? [...v].sort() : 'NEVER'])),
}, null, 1));
