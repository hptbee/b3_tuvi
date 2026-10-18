// Read-only recount for the Agent B (supporting) packet. Writes nothing.
// Usage (from repo root): node docs/knowledge/research/knowledge-wave-3/supporting/counts.mjs
//
// What is re-derived here, and what is only re-read:
// - RE-DERIVED from repo files: runtime-vs-T1 equality (against backend/src/data/starStatus.json);
//   the conflict split of the 8 supporting rows (polarity rule below, runtime from starStatus.json);
//   the Tứ Hóa differing cells (runtime column from backend/src/data/tuHoaMap.json); the placement
//   geometry (from the runtime placement formulas and khoiMap/vietMap); the 反背 joint-configuration counts.
// - RE-READ (stored in the packet JSON, not recomputable here): witness cells transcribed from source
//   files that live outside the repository (T1/V1/H1 text layers, Qing Wikisource copies) and the W1
//   transcription readings. Their excerpts were script-checked when the packet was built.
// The script exits non-zero if a re-derived value disagrees with the stored value.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../../../..');
const J = f => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8'));
const RJ = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const BR = '子丑寅卯辰巳午未申酉戌亥'.split('');
const fix = x => { let r = x % 12; if (r <= 0) r += 12; return r; };
const mismatches = [];
const check = (label, derived, stored) => { if (JSON.stringify(derived) !== JSON.stringify(stored)) mismatches.push(`${label}: derived ${JSON.stringify(derived)} vs stored ${JSON.stringify(stored)}`); };

// ---- semantics ----
const sem = J('SUPPORTING_STAR_SEMANTICS.json');
const starRecs = sem.stars.filter(s => s.kind !== 'operand-class');
const rels = sem.stars.flatMap(s => s.relations);
const tally = (arr, f) => arr.reduce((a, x) => (a[f(x)] = (a[f(x)] || 0) + 1, a), {});
const placements = sem.stars.flatMap(s => s.placement);
const excerptFields = (JSON.stringify(sem).match(/"excerpt":/g) || []).length;

// ---- brightness ----
const bri = J('BRIGHTNESS_PROVENANCE.json');
const status = RJ('backend/src/data/starStatus.json');
let eq = 0, tot = 0;
for (const [s, v] of Object.entries(bri.majorTable.t1)) BR.forEach((b, i) => { tot++; if (status[s]?.[i + 1] === v.cells[b]) eq++; });
const P = s => { s = s.replace(/\(.*?\)|\?/g, '').trim();
  if (/^(廟|入廟|旺|旺地|旺宮|得地|地|得垣|miếu|vượng|đắc|M|V|Đ|tốt tươi|tốt|忌星得地)$/.test(s)) return '+';
  if (/^(陷|落陷|失陷|陷地|陷宮|hãm|H|忌星凶)$/.test(s)) return '-';
  if (/^(無用|bất tắc)$/.test(s)) return '-text';
  if (/^(平和|和平|平|B|bình hòa|bình thường|不得地|利益|利|lợi)$/.test(s)) return '0';
  return '?'; };
const CORE = ['W1V', 'W1C', 'WQC', 'WS3', 'W2', 'WS1', 'T1', 'T1_TEXT'];
const split = { hardVsQuanshuOrT1: 0, textClaimOnly: 0, v1OrH1Only: 0 };
for (const r of bri.supportingRows) {
  const rt = Object.fromEntries(BR.map((b, i) => [b, status[r.runtimeKey][i + 1]]).filter(([, v]) => v));
  check(`runtime row ${r.runtimeKey}`, rt, r.runtime);
  const hc = new Set(), tc = new Set(), any = new Set();
  for (const w of r.witnesses) for (const b of BR) {
    if (!rt[b] || !w.cells[b]) continue;
    let o = w.polarityOverride?.[b]; if (!o) { const ps = [...new Set(w.cells[b].split(/[\/;]/).map(P))]; o = ps.length === 1 ? ps[0] : 'mix'; }
    if (['?', 'mix', '0'].includes(o)) continue;
    const a = P(rt[b]), oo = o.replace('text', '');
    if ((a === '+' && oo === '-') || (a === '-' && oo === '+')) { any.add(b); if (o.endsWith('text')) tc.add(b); else if (CORE.includes(w.key)) hc.add(b); }
  }
  const d = { hardVsQuanshuOrT1: BR.filter(b => hc.has(b)).join(''), textClaimOnly: BR.filter(b => tc.has(b) && !hc.has(b)).join(''), v1OrH1Only: BR.filter(b => any.has(b) && !hc.has(b) && !tc.has(b)).join('') };
  check(`conflict split ${r.runtimeKey}`, d, r.conflictSplit);
  for (const k of Object.keys(split)) split[k] += d[k].length;
}
check('conflict split totals', split, bri.conflictSplitTotals);
const impossible = bri.supportingRows.reduce((a, r) => a + (r.runtimeCellsAtImpossibleBranches || '').length, 0);

// ---- Tứ Hóa ----
const th = J('TU_HOA_VARIANT_MATRIX.json');
const tuHoaMap = RJ('backend/src/data/tuHoaMap.json');
const PROFS = ['MING_W1_AI', 'QING_WS2', 'T1_TANBIEN', 'IZTRO_DOC', 'IZTRO_CODE'];
const diff = [];
th.rows.forEach((r, i) => ['祿', '權', '科', '忌'].forEach((slot, j) => { const vals = [...PROFS.map(p => r.profiles[p].stars[j]), tuHoaMap[String(i)][j]]; if (new Set(vals).size > 1) diff.push(r.stem + slot); }));
check('Tứ Hóa differing cells', diff, th.differingCells.map(c => c.stem + c.slot));

// ---- geometry (runtime formulas; khoiMap/vietMap from the repo) ----
const khoi = RJ('backend/src/data/khoiMap.json'), viet = RJ('backend/src/data/vietMap.json');
const B1 = n => BR[n - 1];
const geo = {};
geo.taHuuSamePalace = []; geo.taHuuFlank = [];
for (let m = 1; m <= 12; m++) { const a = fix(5 + m - 1), b = fix(11 - m + 1); if (a === b) geo.taHuuSamePalace.push(`month${m}:${B1(a)}`); if (fix(a - b) === 2 || fix(b - a) === 2) geo.taHuuFlank.push(`month${m}:${B1(fix(Math.min(a, b) + 1))}`); }
const S = '甲乙丙丁戊己庚辛壬癸';
const flank = (k, v) => { const out = []; for (let s = 0; s < 10; s++) { const a = k[s], b = v[s]; if (fix(a - b) === 2) out.push(S[s] + B1(fix(b + 1))); if (fix(b - a) === 2) out.push(S[s] + B1(fix(a + 1))); } return out; };
geo.khoiVietFlank_runtime = flank(khoi, viet);
geo.khoiVietFlank_WS2asPrinted = flank(khoi, { ...viet, 2: 11, 3: 11 }); // 丙丁 鉞 at 戌 as printed (pair 亥/戌)
geo.kiepKhongSamePalaceHours = []; for (let h = 1; h <= 12; h++) if (fix(12 + h - 1) === fix(12 - h + 1)) geo.kiepKhongSamePalaceHours.push(`h${h}:${B1(fix(12 + h - 1))}`);
const pairs = []; for (let z = 1; z <= 12; z++) pairs.push([B1(fix(z - 3)), B1(fix(fix(18 - z) + 1))]);
const fb = bri.luminaryFanbei;
for (const l of fb.lists) {
  const both = pairs.filter(([s, m]) => l.sun.includes(s) && l.moon.includes(m)).map(p => '日' + p[0] + '月' + p[1]);
  check(`反背 ${l.id} both-fallen`, both, l.derived.bothFallenConfigurations);
}
check('日月 pairs', pairs.map(p => '日' + p[0] + '月' + p[1]), fb.pairsList);

// ---- profiles, reviews, coverage ----
const prof = J('PROFILE_COMPATIBILITY.json');
const hw = fs.readFileSync(path.join(HERE, 'HUMAN_REVIEW_REQUESTS.md'), 'utf8');
const hwIds = [...new Set(hw.match(/HW3-B-\d\d/g) || [])];
const cov = J('coverage-model.example.json');

console.log(JSON.stringify({
  starIdentityRecords: starRecs.length,
  operandClassRecords: sem.stars.length - starRecs.length,
  fullDepthRecords: starRecs.filter(s => s.depth === 'full').length,
  relationDefinitions: rels.length,
  sourceBackedRelationDefinitions: rels.filter(r => r.sourceBacked).length,
  relationsByBasis: tally(rels, r => r.basis),
  relationsBySemanticClarity: tally(rels, r => r.semanticClarity),
  relationsByWitnessBasis: tally(rels, r => r.witnessBasis),
  placementStatements: placements.length,
  placementByWitnessScope: tally(placements, p => p.witnessScope.replace(/ \(.*$/, '')),
  excerptFieldsInSemantics: excerptFields,
  brightness14MajorsRuntimeEqualsT1: `${eq}/${tot}`,
  supportingConflictSplit: split,
  supportingRuntimeCellsAtImpossibleBranches: impossible,
  tuHoaCellsDifferingByProfile: diff.length, tuHoaDifferingCells: diff,
  geometry: geo,
  profileKnobs: prof.knobs.length, profileKnobStatus: tally(prof.knobs, k => k.status),
  hw3bRequests: hwIds.length,
  coverageExampleRows: cov.rows.length, coverageExampleFlag: cov.EXAMPLE_ONLY === true,
  storedVsDerivedMismatches: mismatches,
}, null, 2));
if (mismatches.length) process.exit(1);
