// Read-only counts for Wave 3 Track A. Run from the repository root:
//   node docs/knowledge/research/knowledge-wave-3/formation/counts.mjs
// Prints (1) adjudication / triage / spec counts, (2) placement invariants used in the packet,
// (3) majors-only reachability of every formulaV1 variant. Nothing is written.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../../../../..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(here, p), 'utf8'));
const tally = (arr, f) => arr.reduce((acc, x) => { const k = f(x); acc[k] = (acc[k] || 0) + 1; return acc; }, {});

const adj = read('FORMATION_ADJUDICATION.json');
const tri = read('OBSERVATION_TRIAGE.json');
const spec = read('PREDICATE_SPECIFICATIONS.json');
console.log('== Adjudication');
console.log('entries', adj.entries.length);
console.log('predicateSpecPossible', tally(adj.entries, (e) => e.predicateSpecPossible));
console.log('runtimePredicateClass', tally(adj.entries, (e) => e.evidenceClass.runtimePredicate));
console.log('semanticClarity', tally(adj.entries, (e) => e.semanticClarity));
console.log('== Triage');
console.log('observations', tri.entries.length, 'unique ids', new Set(tri.entries.map((e) => e.id)).size);
console.log('byCategory', tally(tri.entries, (e) => e.category));
console.log('byPriority', tally(tri.entries, (e) => e.priority));
console.log('duplicates', tri.entries.filter((e) => e.duplicateOf).length);
console.log('flag UNSATISFIABLE_DEFAULT', tri.entries.filter((e) => (e.flags || []).includes('UNSATISFIABLE_DEFAULT')).map((e) => e.id).join(' '));
console.log('== Specs', spec.specs.length, 'PARTIAL', spec.specs.filter((s) => s.completeness === 'PARTIAL').length);

// ---- placement model (Tý = 0). Tử Vi system z, z-1, z-3, z-4, z-5, z-8; Thiên Phủ = 4 - z and Phủ system +0,1,2,3,4,5,6,10.
const B = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const m = (x) => ((x % 12) + 12) % 12;
const MAJ = { 'Tử Vi': (z) => z, 'Thiên Cơ': (z) => m(z - 1), 'Thái Dương': (z) => m(z - 3), 'Vũ Khúc': (z) => m(z - 4), 'Thiên Đồng': (z) => m(z - 5), 'Liêm Trinh': (z) => m(z - 8),
  'Thiên Phủ': (z) => m(4 - z), 'Thái Âm': (z) => m(5 - z), 'Tham Lang': (z) => m(6 - z), 'Cự Môn': (z) => m(7 - z), 'Thiên Tướng': (z) => m(8 - z), 'Thiên Lương': (z) => m(9 - z), 'Thất Sát': (z) => m(10 - z), 'Phá Quân': (z) => m(14 - z) };
const Z = [...Array(12).keys()];
const STEM = ['Giáp', 'Ất', 'Bính', 'Đinh', 'Mậu', 'Kỷ', 'Canh', 'Tân', 'Nhâm', 'Quý'];
const LOC_TON = [2, 3, 5, 6, 5, 6, 8, 9, 11, 0];
const thienMa = (yb) => ([2, 6, 10].includes(yb) ? 8 : [8, 0, 4].includes(yb) ? 2 : [5, 9, 1].includes(yb) ? 11 : 5);
const same = (a, b) => Z.filter((z) => MAJ[a](z) === MAJ[b](z)).map((z) => B[MAJ[a](z)]);
const adjacent = (a, b) => Z.filter((z) => [1, 11].includes(m(MAJ[a](z) - MAJ[b](z)))).length;
console.log('== Invariants');
console.log('Thái Dương+Thái Âm index sums', [...new Set(Z.map((z) => m(MAJ['Thái Dương'](z) + MAJ['Thái Âm'](z))))]);
for (const [a, b] of [['Tử Vi', 'Thiên Phủ'], ['Cự Môn', 'Thái Dương'], ['Thái Âm', 'Cự Môn'], ['Liêm Trinh', 'Thiên Tướng'], ['Liêm Trinh', 'Thất Sát'], ['Thái Dương', 'Thái Âm'], ['Thiên Cơ', 'Cự Môn'], ['Vũ Khúc', 'Thiên Tướng'], ['Tham Lang', 'Vũ Khúc'], ['Thiên Đồng', 'Thiên Lương'], ['Thái Dương', 'Thiên Lương']]) console.log(`same palace ${a}+${b}:`, same(a, b).join(',') || 'never');
console.log('Liêm adjacent to Thiên Tướng (of 12):', adjacent('Liêm Trinh', 'Thiên Tướng'), '| Vũ adjacent to Tướng:', adjacent('Vũ Khúc', 'Thiên Tướng'), '| Lương adjacent to Tướng:', adjacent('Thiên Lương', 'Thiên Tướng'));
console.log('Kình branches', [...new Set(LOC_TON.map((x) => B[m(x + 1)]))].join(','), '| Đà branches', [...new Set(LOC_TON.map((x) => B[m(x - 1)]))].join(','));
const sy = []; const kinhMa = [];
for (let s = 0; s < 10; s++) for (let yb = 0; yb < 12; yb++) { if (s % 2 !== yb % 2) continue; if (thienMa(yb) === LOC_TON[s]) sy.push(`${STEM[s]} ${B[yb]}`); if (thienMa(yb) === m(LOC_TON[s] + 1)) kinhMa.push(`${STEM[s]} ${B[yb]}`); }
console.log('Lộc Tồn+Thiên Mã same palace:', sy.join('; '));
console.log('Thiên Mã+Kình same palace:', kinhMa.length);
console.log('Kình at Ngọ for stems:', STEM.filter((_, i) => m(LOC_TON[i] + 1) === 6).join(','), '| Đà at Ngọ:', STEM.filter((_, i) => m(LOC_TON[i] - 1) === 6).join(',') || 'none');
const kk = []; for (let h = 0; h < 12; h++) { const kiep = m(11 + h), khong = m(11 - h); for (let p = 0; p < 12; p++) { const f = [m(p - 1), m(p + 1)]; if (kiep !== khong && f.includes(kiep) && f.includes(khong)) kk.push(B[p]); } }
console.log('Không/Kiếp (hour) flank palaces:', [...new Set(kk)].join(','));

// ---- majors-only reachability of formulaV1 variants (over-approximation: non-major operands unconstrained)
const { FORMULAS } = await import(pathToFileURL(path.join(root, 'backend/src/data/formulaV1.mjs')).href);
const ROLE = { menh: 0, quan_loc: 4, tat_ach: 7, phu_the: 10 };
const norm = (s) => s.replace('Tí', 'Tý').replace('Tị', 'Tỵ');
function zone(p, at) { const t = [m(p + 4), m(p + 8)]; switch (at || 'target') { case 'target': return [p]; case 'tam_hop': return [p, ...t]; case 'tam_phuong_tu_chinh': return [p, ...t, m(p + 6)]; case 'opposite': return [m(p + 6)]; case 'menh_or_opposite': return [p, m(p + 6)]; case 'aspect': return [...t, m(p + 6)]; case 'chart': return null; default: return 'SKIP'; } }
function ok(rule, z, mb) { const role = ROLE[rule.target || 'menh']; if (role === undefined) return true; const p = m(mb + role);
  if (rule.branches && !rule.branches.map(norm).includes(B[p])) return false;
  const at = Object.keys(MAJ).filter((s) => MAJ[s](z) === p);
  if (rule.noMajor && at.length) return false;
  if (rule.soleMajor && (at.length !== rule.soleMajor.length || !rule.soleMajor.every((s) => at.includes(s)))) return false;
  for (const s of rule.samePalace || []) if (s in MAJ && MAJ[s](z) !== p) return false;
  for (const c of rule.clauses || []) { const zn = zone(p, c.at); if (zn === 'SKIP') continue; const maj = c.stars.filter((s) => s in MAJ);
    const inZ = (s) => { const q = MAJ[s](z); if (zn && !zn.includes(q)) return false; if (c.branches && !c.branches.map(norm).includes(B[q])) return false; return true; };
    if (c.any) { if (maj.length === c.stars.length && !maj.some(inZ)) return false; } else if (!maj.every(inZ)) return false; }
  if (rule.giap?.mode === 'anchor_flanks') { const a = rule.giap.anchor; if (a in MAJ && MAJ[a](z) !== p) return false; const [g1, g2] = rule.giap.flankGroups; const L = m(p - 1), R = m(p + 1);
    const side = (g, s) => !g.every((x) => x in MAJ) || g.some((x) => MAJ[x](z) === s); if (!((side(g1, L) && side(g2, R)) || (side(g2, L) && side(g1, R)))) return false; }
  return true; }
console.log('== formulaV1 majors-only reachability (cells of 144 per alternative)');
for (const f of FORMULAS) for (const v of f.variants) { const alts = v.rule.anyOf ? v.rule.anyOf.map((a) => ({ ...v.rule, ...a })) : [v.rule];
  const cells = alts.map((a) => { let n = 0; for (const z of Z) for (const mb of Z) if (ok(a, z, mb)) n++; return n; });
  if (cells.every((n) => n === 0)) console.log(`UNSATISFIABLE combo_${String(f.catalogIndex).padStart(2, '0')} ${v.rule.id} profile=${v.profile}${v.profile === f.defaultProfile ? ' (default)' : ''}`);
  else if (f.catalogIndex === 4) console.log(`combo_04 ${v.rule.id}: ${cells.join(',')} (PR #86 reported 36/144)`); }
