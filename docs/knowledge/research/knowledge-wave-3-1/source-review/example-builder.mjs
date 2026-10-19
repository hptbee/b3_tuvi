// Wave 3.1 Track C: regenerates EXAMPLE_PROPOSALS.json from the source-rule specifications below.
// Run from the repository root:
//   node docs/knowledge/research/knowledge-wave-3-1/source-review/example-builder.mjs          (write)
//   node docs/knowledge/research/knowledge-wave-3-1/source-review/example-builder.mjs --check  (compare counts, write nothing)
// Uses only reachability-algebra.mjs; imports nothing from backend/ and runs no engine.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as A from './reachability-algebra.mjs';
const { B, S, m, TU_HOA, xiaoXian, selfChecks, enumerate, inputSpace } = A;
const HERE = path.dirname(fileURLToPath(import.meta.url));
const CHECK = process.argv.includes('--check');

let TOTAL = 0; for (const _ of inputSpace()) TOTAL++;
const SHA = ['擎羊', '陀羅', '火星', '鈴星', '地劫', '天空'];
const hua = (prof, stem) => TU_HOA[prof][S[stem]] || null; // [祿,權,科,忌]
const find = (pred, opts) => { const r = enumerate(pred, opts); return { first: r.first, n: r.count }; };
const desc = (i) => `${S[i.yearStem]}${B[i.yearBranch]} year, lunar month ${i.month}, day ${i.day}, ${B[i.hour]} hour (non-leap month)`;
function trace(c, keys) {
  return `安命: 寅 + (month−1) − hour = ${c.menh}; 命 pillar ${c.menhPillar} (定寅首訣) → 納音 ${c.napAm} → 局 ${c.cuc}; 紫微(day ${c.day}, 局 ${c.cuc}) = ${c.tuVi}; ` +
    keys.map((k) => `${k} ${c.pos[k]}`).join(', ') + `; stars in 命 ${c.menh}: ${c.inMenh.join(' ') || '(none)'}`;
}
const ex = [];
function add(pack, id, type, spec, pred, expected, derivation, sourceRule, keys, notes = {}) {
  const r = find(pred);
  if (notes.altOperand) { const alt = find(pred, { tianKong: 'yearBranch' }); notes = { ...notes, alternativeOperand: { operand: '天空 = year branch + 1 (iztro 安天空訣, review-context.txt:2571-2572)', reachableCount: alt.n, note: 'Which operand IZ3 L532 means is open (HW3-B-02). B (Wave 3.1): the 全書 天空 is the hour star (= runtime Địa Không); the Ming half is pending.' } }; delete notes.altOperand; }
  ex.push({ packId: pack, exampleId: id, type, specification: spec,
    birthInput: r.first ? desc(r.first.i) : null,
    derivedChart: r.first ? trace(r.first.c, keys) : null,
    expected, derivationFromSourceRule: derivation, sourceRule,
    reachability: r.n > 0 ? (notes.operandDependent ? `REACHABLE under the hour (地空) operand: ${r.n} of ${TOTAL}; under the year-branch 天空: ${notes.alternativeOperand.reachableCount} (HW3-B-02)` : `REACHABLE: ${r.n} of ${TOTAL} lunar inputs (60 years × 12 months × days 1–29 × 12 hours) satisfy the specification`) : notes.operandDependent ? `UNREACHABLE under the 地空 (亥 − hour) operand only: 0 of ${TOTAL}; reachable under the year-branch 天空 (HW3-B-02)` : `UNREACHABLE: 0 of ${TOTAL} inputs; structural`,
    reachableCount: r.n, engineUsed: false, golden: false, criterion9Status: 'NOT_A_CRITERION_9_DESIGN (researcher-written; needs an independent designer)', ...notes });
}
const noSha = (c) => !c.inMenh.some((s) => SHA.includes(s));
const noJiOnPair = (i) => { const q = hua('NANPAI', i.yearStem); return !['太陽', '巨門'].includes(q[3]); };

// ---- SR-C-07 combo_07 巨日同宮
const R07 = 'IZ3 derived-juan3.txt L425 (巨日命宮寅位食祿馳名), L428 (巨日命立申宮亦妙); W1-F L107-108 (AI): 寅宮安命值此無劫空四殺上格申宮次之';
add('SR-C-07', 'P1', 'positive', '命 寅 holds 巨門 and 太陽; no 羊陀火鈴劫空 in 命; 化忌 (南派 row) not on 太陽/巨門',
  (c, i) => c.menh === '寅' && c.inMenh.includes('巨門') && c.inMenh.includes('太陽') && noSha(c) && noJiOnPair(i),
  'same-palace formation present (QING L425); MING (AI) grade 上格', 'QING clause names 命宮寅位 with 巨日; no further operand in L425', R07, ['太陽', '巨門', '擎羊', '陀羅', '火星', '鈴星', '地劫', '天空']);
add('SR-C-07', 'P2', 'positive', '命 申 holds 巨門 and 太陽; no 羊陀火鈴劫空 in 命; 化忌 not on the pair',
  (c, i) => c.menh === '申' && c.inMenh.includes('巨門') && c.inMenh.includes('太陽') && noSha(c) && noJiOnPair(i),
  'formation present (QING L428 亦妙); MING (AI) grade 次之', 'L428 命立申宮', R07, ['太陽', '巨門', '擎羊', '陀羅', '火星', '鈴星', '地劫', '天空'],
  { profileNote: 'Under the runtime brightness profile (T1) 太陽 at 申 is hãm (knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.md 太陽 table, T1 L1088–1093); W2 L167 gives 申得地. The formation clause itself names no brightness, but IZ3 L431 多方論日忌陷 shows brightness can bear on 巨日 clauses. Criterion 7 must decide which profile grades this cell.' });
add('SR-C-07', 'N1', 'negative', '命 申; 巨門 and 太陽 together at 寅 (opposite palace)',
  (c) => c.menh === '申' && c.pos.太陽 === '寅' && c.pos.巨門 === '寅',
  'NOT this same-palace formation; the separate opposite-palace clause IZ3 L424/L426 applies', 'L424 巨日寅宮立命申 is a distinct clause from L425/L428', R07, ['太陽', '巨門']);
add('SR-C-07', 'N2', 'negative', '巨門 and 太陽 together at 寅 while 命 is 午 (the pair is in the 三合, not in 命)',
  (c) => c.menh === '午' && c.pos.太陽 === '寅' && c.pos.巨門 === '寅',
  'NOT this formation: every QING/MING clause makes 命 the host (命宮寅位 / 命立申宮 / 寅宮安命)', 'host = 命', R07, ['太陽', '巨門']);
add('SR-C-07', 'B1', 'boundary', 'P1 configuration but 陀羅 also in 命 寅 (and no other of 擎羊 火鈴 劫空)',
  (c, i) => c.menh === '寅' && c.inMenh.includes('巨門') && c.inMenh.includes('太陽') && c.inMenh.includes('陀羅') && !c.inMenh.some((s) => SHA.includes(s) && s !== '陀羅') && noJiOnPair(i),
  'QING silent → UNDETERMINED; MING (AI) 無劫空四殺 excludes 上格', 'exclusion exists only in W1-F L107 (AI-only)', R07, ['太陽', '巨門', '陀羅', '祿存']);
add('SR-C-07', 'B2', 'boundary', 'P1 configuration but 太陽 receives 化忌 (甲 year, 南派 and 全書 rows agree on 甲)',
  (c, i) => c.menh === '寅' && c.inMenh.includes('巨門') && c.inMenh.includes('太陽') && S[i.yearStem] === '甲' && noSha(c),
  'UNDETERMINED: L431 多方論日忌陷 is attached to the 拱照 clause; whether it bounds L425 is not stated', 'L431 note scope', R07, ['太陽', '巨門', '祿存', '擎羊', '陀羅'],
  { confound: 'Structural in every input: a 甲 year puts 祿存 at 寅 (= 命), so 擎羊 卯 and 陀羅 丑 flank the 化忌 in 命. That is 羊陀夾忌 (IZ3 L476 敗局), so B2 cannot isolate the L431 question. B2b is the clean variant.' });
add('SR-C-07', 'B2b', 'boundary', 'P1 configuration but 巨門 receives 化忌 (丁 year); no 羊陀火鈴劫空 in 命',
  (c, i) => c.menh === '寅' && c.inMenh.includes('巨門') && c.inMenh.includes('太陽') && S[i.yearStem] === '丁' && noSha(c),
  'UNDETERMINED: neither QING L425 nor the MING note names 化忌 on 巨門; no flank confound (丁: 祿存 午)', 'silence of L425 / W1-F L107 on 化忌', R07, ['太陽', '巨門', '祿存', '擎羊', '陀羅'],
  { profileNote: '巨門化忌 for 丁 in both the 南派 row (review-context.txt:2530) and the 全書 row (W1-K L9, AI: 丁月同機巨門尋).' });
add('SR-C-07', 'B3', 'boundary', '命 巳 holds 太陽 while 巨門 sits at 亥 (opposite)', (c) => c.menh === '巳' && c.inMenh.includes('太陽') && c.pos.巨門 === '亥',
  'NOT the same-palace formation; a separate favourable clause applies (IZ3 L429 巨在亥宮日在巳食祿馳名; MING (AI) W1-F L107-108 如巳宮有日守命垣亥有巨者上格). The reverse (L430, 命巳 with 巨 and 日 at 亥) is unfavourable', 'scope boundary: same-palace vs 巳/亥 opposition', R07, ['太陽', '巨門']);
add('SR-C-07', 'S1', 'negative', '巨門 and 太陽 in one palace at a branch other than 寅/申', (c) => c.pos.太陽 === c.pos.巨門 && !['寅', '申'].includes(c.pos.太陽),
  'no chart exists (structural negative)', '太陽 = 紫微 − 3 and 巨門 = 天府 + 3 = 7 − 紫微, so equality needs 2·紫微 ≡ 10 (mod 12): 紫微 at 巳 or 亥, pair at 寅 or 申', 'review-context.txt L2470-2478 and mirror L2463-2468', []);
// ---- SR-C-06 combo_57 劫空夾命
const R57 = 'IZ3 derived-juan3.txt L532 劫空夾命為敗局; placement W1-K L60-63 (AI) = review-context.txt L2504 (劫 = 亥 + hour forward, 空 = 亥 − hour)';
const flank = (c) => { const p = c.menhIdx; const n = [B[m(p - 1)], B[m(p + 1)]]; return c.pos.地劫 !== c.pos.天空 && n.includes(c.pos.地劫) && n.includes(c.pos.天空); };
for (const [id, mb, hr] of [['P1', '亥', '丑'], ['P2', '亥', '亥'], ['P3', '巳', '巳'], ['P4', '巳', '未']])
  add('SR-C-06', id, 'positive', `命 ${mb}, ${hr} hour`, (c) => c.menh === mb && c.hour === hr && flank(c),
    'flank present: formation (敗局) under the QING clause, with 空 read as the hour star (地空). Under the year-branch 天空 the same (命, hour) pair flanks only when 天空 falls on the second neighbour', 'L532 夾命 = the two palaces adjacent to 命 hold 劫 and 空', R57, ['地劫', '天空'], { altOperand: true, operandDependent: true });
add('SR-C-06', 'N1', 'negative', '命 亥, 子 hour (劫 and 空 both at 亥, inside 命)', (c) => c.menh === '亥' && c.hour === '子',
  'NOT a flank under the hour (地空) operand: both stars sit in 命 (W1-K L62 如子時生者劫空俱在亥宮). Under the year-branch 天空 the stars separate and the rationale does not apply', 'sitting ≠ flanking', R57, ['地劫', '天空'], { altOperand: true, operandDependent: true });
add('SR-C-06', 'N2', 'negative', '命 巳, 午 hour (both stars at 巳, inside 命)', (c) => c.menh === '巳' && c.hour === '午',
  'NOT a flank under the hour (地空) operand (W1-K L63 午時生者劫空俱在巳). Under the year-branch 天空 the rationale does not apply', 'sitting ≠ flanking', R57, ['地劫', '天空'], { altOperand: true, operandDependent: true });
add('SR-C-06', 'S1', 'negative', 'flank around any 命 other than 巳/亥', (c) => flank(c) && !['巳', '亥'].includes(c.menh),
  'no chart exists UNDER THE 地空 (亥 − hour) OPERAND ONLY (HW3-B-02)', '劫 + 空 ≡ 22 ≡ 10 (mod 12) for every hour when 空 = 亥 − hour, and the flank needs 2·命 ≡ 10: 命 at 巳 or 亥 only', R57, [], { altOperand: true, operandDependent: true });
add('SR-C-06', 'B1', 'boundary', 'the printed example 命 亥, 劫 子, 空 亥', (c) => c.menh === '亥' && c.pos.地劫 === '子' && c.pos.天空 === '亥',
  'UNDETERMINED: not producible under the 地空 operand (劫 子 forces 丑 hour and 空 戌). Under the year-branch 天空 it is producible (戌 years), so the printed example may point to that operand; the argument is circular and settles nothing', 'internal contradiction inside L532 under one operand', R57, [], { altOperand: true, operandDependent: true });
add('SR-C-06', 'B2', 'boundary', 'P1 flank with a 化忌 star (南派 row) in 命 亥', (c, i) => c.menh === '亥' && c.hour === '丑' && flank(c) && c.inMenh.includes(hua('NANPAI', i.yearStem)[3]),
  'formation, aggravated, under the reading 忌 inside the flanked 命. That reading has two precedents: IZ3 L476 羊陀夾忌 (命申 with 忌, 羊酉 陀未 flanking) and Wave 3 NATAL_TEMPORAL_INTERACTION.md:64. IZ3 L547 (夾忌劫空火鈴羊陀兇) lists 夾忌 beside flanking pairs, which leaves a residual alternative', 'L532 tail 夾忌亦兇; precedents L476, L547', R57, ['地劫', '天空'],
  { ambiguityNote: 'Phase 2: the Phase 1 claim that 夾忌 is undefined is withdrawn; the residual alternative from L547 stays with HW31-C-08' });
add('SR-C-06', 'B3', 'boundary', 'P1 flank in a year whose 祿存 falls in the 命 亥 三合 (卯 or 未)', (c, i) => c.menh === '亥' && c.hour === '丑' && flank(c) && ['卯', '未'].includes(c.pos.祿存),
  'QING silent → formation; MING (AI) W1-F L39-40 三方遇權祿 → 不在夾敗論; result UNDETERMINED until the exception and the reading 祿 = 祿存 or 化祿 are accepted', 'exception AI-only', R57, ['地劫', '天空', '祿存']);
// ---- SR-C-08 combo_41 羊刃入廟
const R41 = 'WS1 l.843 羊刃入庙 辰戍丑未守命遇吉是也 (定貴局); 擎羊 = 祿存 + 1 (review-context.txt L2512-2516)';
const JI = ['左輔', '右弼', '文昌', '文曲'];
add('SR-C-08', 'P1', 'positive (conditional)', '擎羊 in 命 辰 with 左輔 in 命', (c) => c.menh === '辰' && c.inMenh.includes('擎羊') && c.inMenh.includes('左輔'),
  'formation ONLY IF 左輔 is in the 吉 roster; otherwise UNDETERMINED', 'l.843 needs 擎羊 守命 at a tomb branch AND 遇吉', R41, ['擎羊', '左輔']);
add('SR-C-08', 'P2', 'positive (conditional)', '擎羊 in 命 未 with 文昌 in 命', (c) => c.menh === '未' && c.inMenh.includes('擎羊') && c.inMenh.includes('文昌'),
  'formation ONLY IF 文昌 is in the 吉 roster and 遇 includes same-palace', 'second roster member, different tomb branch', R41, ['擎羊', '文昌']);
add('SR-C-08', 'N1', 'negative', '擎羊 in 命 午', (c) => c.menh === '午' && c.inMenh.includes('擎羊'),
  'outside this sub-scope (branch not in 辰戌丑未); the catalog entry covers 午 under 馬頭帶劍', 'branch set of l.843', R41, ['擎羊']);
add('SR-C-08', 'N2', 'negative', '擎羊 at 辰 while 命 is 戌 (opposite)', (c) => c.menh === '戌' && c.pos.擎羊 === '辰',
  'NOT this formation: 守命 requires 擎羊 inside 命', '守命', R41, ['擎羊']);
add('SR-C-08', 'B1', 'boundary', '擎羊 in 命 戌, and none of 左輔 右弼 文昌 文曲 in 命 or its 三方四正', (c) => {
  if (c.menh !== '戌' || !c.inMenh.includes('擎羊')) return false; const p = c.menhIdx; const zone = [p, m(p + 4), m(p + 8), m(p + 6)].map((x) => B[x]);
  return !JI.some((s) => zone.includes(c.pos[s])); },
  'UNDETERMINED until the 吉 roster and the 遇 relation are fixed (化祿/權/科 and 魁鉞 not checked here)', '遇吉 undefined', R41, ['擎羊', ...JI]);
add('SR-C-08', 'S1', 'negative', '擎羊 at 寅, 申, 巳 or 亥', (c) => ['寅', '申', '巳', '亥'].includes(c.pos.擎羊), 'no chart exists (structural)', '祿存 sits only at 寅卯巳午申酉亥子, so 祿存 + 1 never lands on 寅申巳亥', R41, []);
// ---- SR-C-03 tuhoa_nham
const R03 = 'W1-K L10 (AI) / WS2 l.82: 壬梁紫府武; 南派 row review-context.txt L2533 壬梁紫左武';
const huaPalace = (c, prof, i) => c.pos[hua(prof, i.yearStem)[2]];
add('SR-C-03', 'P1', 'positive', '壬 year, any chart', (c, i) => S[i.yearStem] === '壬',
  '全書 row: 化科 on 天府 (祿 天梁, 權 紫微, 忌 武曲)', 'row 壬梁紫府武, read 府 = 天府 (inference, B)', R03, ['天府', '天梁', '紫微', '武曲']);
add('SR-C-03', 'N1', 'negative', '壬 year, any chart', (c, i) => S[i.yearStem] === '壬', '左輔 receives no 化科 under the 全書 row', 'row lists 府, not 輔', R03, ['左輔']);
add('SR-C-03', 'B1', 'boundary (discriminating)', '壬 year with 天府 and 左輔 in different palaces', (c, i) => S[i.yearStem] === '壬' && c.pos.天府 !== c.pos.左輔,
  'the palace holding 化科 differs between the 全書 row (天府 palace) and the 南派/runtime row (左輔 palace); this is the only case that can tell the profiles apart', 'two rows, two star operands', R03, ['天府', '左輔']);
add('SR-C-03', 'B2', 'boundary (non-discriminating)', '壬 year with 天府 and 左輔 in the same palace', (c, i) => S[i.yearStem] === '壬' && c.pos.天府 === c.pos.左輔,
  'palace-level 化科 location identical under both rows; only the star label differs', 'co-location', R03, ['天府', '左輔']);
ex.push({ packId: 'SR-C-03', exampleId: 'N2', type: 'negative', specification: '壬 as the flowing-year (流年) stem; birth stem not 壬', birthInput: 'any non-壬 birth year, any 壬 flowing year', derivedChart: null, expected: 'no 化 is applied from the flowing-year stem under this profile', derivationFromSourceRule: 'the heading 〔論生年干挨次而化〕 keys the row to the birth stem only; no witness states a year- or decade-stem 四化 (Wave 3 TC-45..48)', sourceRule: 'W1-K L7 (AI) / WS2 l.76', reachability: 'REACHABLE: abstract (any birth year paired with any 壬 flowing year)', reachableCount: null, engineUsed: false, golden: false, criterion9Status: 'NOT_A_CRITERION_9_DESIGN (researcher-written)' });
// ---- SR-C-02 NC-01 (abstract: needs only year branch and sex)
const R02 = 'fortune/ziwei-quanshu-juan2-limits.txt L9-10 (WS2); W1-K L83-85 (AI)';
for (const [id, type, yb, sex, steps, exp] of [['P1', 'positive', 0, 'M', 2, '戌, 亥'], ['P2', 'positive', 0, 'F', 2, '戌, 酉'], ['P3', 'positive', 6, 'F', 2, '辰, 卯'], ['P4', 'positive', 5, 'M', 1, '未'], ['N1', 'negative', 1, 'M', 2, '未, 申 (forward although 丑 is a 陰 branch)'], ['B1', 'boundary', 11, 'F', 3, '丑, 子, 亥 (wrap across 子)']]) {
  const seq = [...Array(steps).keys()].map((k) => B[xiaoXian(yb, sex, k)]).join(', ');
  ex.push({ packId: 'SR-C-02', exampleId: id, type, specification: `${B[yb]}-year ${sex === 'M' ? 'male' : 'female'}`, birthInput: `any ${B[yb]} year; sex ${sex}`, derivedChart: `小限 sequence from the anchor: ${seq}`,
    expected: exp, derivationFromSourceRule: '寅午戌人起辰宮 / 申子辰人自戌宮 / 巳酉丑人起未宮 / 亥卯未人起丑宮; 不論陰陽 男俱順數 女俱逆數', sourceRule: R02,
    reachability: 'REACHABLE: every year branch and both sexes occur', reachableCount: null, engineUsed: false, golden: false, criterion9Status: 'NOT_A_CRITERION_9_DESIGN (researcher-written)', consistency: seq === exp.split(' (')[0] ? 'derived sequence equals expected' : 'MISMATCH' });
}
ex.push({ packId: 'SR-C-02', exampleId: 'B2', type: 'boundary', specification: 'nominal age attached to the anchor palace', birthInput: 'any', derivedChart: null,
  expected: 'NOT_DETERMINED for the 全書 profile (silent); T1 and iztro use age 1', derivationFromSourceRule: 'no age is stated in L9-10', sourceRule: R02, reachability: 'n/a', reachableCount: null, engineUsed: false, golden: false, criterion9Status: 'NOT_A_CRITERION_9_DESIGN' });

const checks = selfChecks().map(([name, ok]) => ({ name, ok }));
const out = {
  packet: 'knowledge-wave-3-1/source-review', agent: 'C', phase: 2,
  purpose: 'Example proposals for the Source Review shortlist. Each example is derived from the cited source rule; reachability is checked with an independent placement algebra (reachability-algebra.mjs), never with engine output.',
  method: { algebra: 'docs/knowledge/research/knowledge-wave-3-1/source-review/reachability-algebra.mjs', builder: 'docs/knowledge/research/knowledge-wave-3-1/source-review/example-builder.mjs (--check reproduces every count)', inputSpace: `${TOTAL} lunar inputs: 60 sexagenary years × 12 non-leap months × days 1–29 × 12 hours (day 30 and leap months excluded to avoid calendar-dependent existence)`,
    selfChecks: checks, engineUsed: false, goldenCases: 0,
    limits: ['Displayed birth inputs avoid the 子 hour where possible, because the 子-hour day-change variant (docs/knowledge/schools.json calc-ty-hour-next-day) would change the day and so the 紫微 position.', 'Placement verses come from one iztro documentation page (W2 lineage); they are not an independent classical witness.', 'The 紫微 borrow rule is standard practice; only its day-1 anchors are verse-checked.', '火鈴 counting direction follows the page example (both forward); other schools differ, so no example depends on 火鈴 except as an exclusion filter.', 'Leap-month and 子-hour day-change conventions are profile variants (docs/knowledge/schools.json) and are avoided, not resolved.', 'A researcher-written example is never a criterion-9 design.'] },
  examples: ex,
  counts: { examples: ex.length, byType: ex.reduce((a, e) => { const k = e.type.split(' ')[0]; a[k] = (a[k] || 0) + 1; return a; }, {}), reachable: ex.filter((e) => e.reachableCount > 0 || (e.reachableCount === null && e.reachability.startsWith('REACHABLE'))).length, structuralNegatives: ex.filter((e) => e.reachableCount === 0 && !e.operandDependent).length, operandDependentUnreachable: ex.filter((e) => e.reachableCount === 0 && e.operandDependent).length, operandDependentTotal: ex.filter((e) => e.operandDependent).length }
};
const FILE = path.join(HERE, 'EXAMPLE_PROPOSALS.json');
if (CHECK) { const old = JSON.parse(fs.readFileSync(FILE, 'utf8')); const diff = ex.filter((e) => { const o = old.examples.find((x) => x.packId === e.packId && x.exampleId === e.exampleId); return !o || o.reachableCount !== e.reachableCount || (o.alternativeOperand?.reachableCount ?? null) !== (e.alternativeOperand?.reachableCount ?? null); }); console.log(diff.length ? 'MISMATCH ' + diff.map((e) => e.packId + ' ' + e.exampleId).join(', ') : 'counts reproduce (' + ex.length + ' examples)'); process.exitCode = diff.length ? 1 : 0; } else fs.writeFileSync(FILE, JSON.stringify(out, null, 2) + '\n');
if (!CHECK) for (const e of ex) console.log(e.packId, e.exampleId, e.reachableCount, '|', e.birthInput, '|', (e.derivedChart || '').slice(0, 230));
if (!CHECK) console.log(out.counts);
