#!/usr/bin/env node
// A3 read-only self-check. Writes nothing.
// Research-side checks are strict (exit 1 on any mismatch).
// Checks that read backend/ or frontend/ are drift-guarded: they run strictly only while the file's
// LF sha256 equals the value recorded below; otherwise they are skipped with a warning (exit code unaffected).
// A3_BACKEND_ROOT=<dir> reads backend/frontend files from <dir>/... (drift simulation only).
// B3_T1_TEXT=<file> optionally points at the scratch T1 text layer for the T1 locator and leak checks.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../../../..');
const codeRoot = process.env.A3_BACKEND_ROOT ? path.resolve(process.env.A3_BACKEND_ROOT) : repo;
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');
const lf = (p) => fs.readFileSync(p, 'utf8').replace(/\r/g, '');
const R = (p) => lf(path.join(repo, p));
const lines = (p) => R(p).split('\n');

let checks = 0;
const problems = [];
const warnings = [];
const ok = (cond, msg) => { checks++; if (!cond) problems.push(msg); };
const eq = (a, b, msg) => ok(JSON.stringify(a) === JSON.stringify(b), `${msg}: got ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`);

const H = 'docs/knowledge/research/';
const P = {
  W2: H + 'juan2-palace/foundational-single-star-packet/derived-juan2.txt',
  IZ3: H + 'juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt',
  WQCX: H + 'source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt',
  IDX: H + 'source-reproducibility-v3/qing-excerpts/EXCERPT_INDEX.json',
  G: H + 'knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt',
  K: H + 'knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt',
  I: H + 'knowledge-wave-2/w1-transcriptions/w1_juan5a_I.txt',
  D: H + 'knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt',
  E: H + 'knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt',
  CIS: H + 'knowledge-wave-3-1/major-stars/CONDITIONAL_INTERPRETATION_SPECS.json',
  R3: H + 'human-review-preparation-v1/brightness-adjudication/BRIGHTNESS_DECISION.json',
  BA: H + 'vietnamese-editorial-adjudication-v1/BACKLOG_ASSIGNMENT.json',
};
const D = JSON.parse(fs.readFileSync(path.join(here, 'DECISIONS.json'), 'utf8'));
const O = JSON.parse(fs.readFileSync(path.join(here, 'OPERAND_SUPPORT.json'), 'utf8'));
const ESC = JSON.parse(fs.readFileSync(path.join(here, 'ESCALATIONS.json'), 'utf8'));
const M = D.measured;

// ---------- 1. own-file hygiene
const OWN = ['DECISIONS.json', 'OPERAND_SUPPORT.json', 'ESCALATIONS.json', 'README.md', 'BRIGHTNESS_RESOLUTION.md', 'counts.mjs'];
const ownText = {};
for (const f of OWN) {
  const p = path.join(here, f);
  ok(fs.existsSync(p), `${f} missing`);
  if (!fs.existsSync(p)) continue;
  const raw = fs.readFileSync(p);
  const t = raw.toString('utf8');
  ownText[f] = t;
  ok(!raw.includes(13), `${f} has CR`);
  ok(t.endsWith('\n'), `${f} lacks trailing newline`);
  ok(!t.includes('\uFFFD'), `${f} has invalid UTF-8`);
}
ok(fs.readdirSync(here).every((f) => !/^validate.*\.mjs$|\.test\.mjs$/.test(f)), 'forbidden validator/test file name');
ok(Array.isArray(ESC), 'ESCALATIONS.json is not an array');

// ---------- 2. W2 locators
const W2 = lines(P.W2);
const STAR = '紫微|天機|太陽|武曲|天同|廉貞|天府|太陰|貪狼|巨門|天相|天梁|七殺|破軍';
const LIST = [];
for (const m of W2.slice(56, 60).join('').matchAll(new RegExp(`(${STAR})在([子丑寅卯辰巳午未申酉戌亥]+)為閑宮`, 'g'))) for (const b of m[2]) LIST.push(m[1] + b);
eq(LIST, ['紫微子', '紫微辰', '紫微亥', '貪狼寅', '貪狼辰', '天相辰', '天相戌', '七殺辰', '七殺亥', '天梁巳', '天梁酉', '天機巳', '破軍巳', '破軍申', '武曲申'], 'W2:57-60 list cells');
eq(LIST.length, M.xianListCells, 'list cell count');
const xg = W2.map((l, i) => (l.includes('閑宮') ? i + 1 : 0)).filter(Boolean);
const qx = W2.map((l, i) => (l.includes('清閑') ? i + 1 : 0)).filter(Boolean);
eq(xg.length, M.w2XianGongLines, 'W2 閑宮 lines');
eq(xg.filter((n) => n > 60).length, M.w2XianGongVerseLines, 'W2 verse 閑宮 lines');
eq(qx.length, M.w2QingXianLines, 'W2 清閑 lines');
eq(xg.filter((n) => n > 60 && W2[n - 1].includes('陷')), [229, 552], 'W2 verse 閑宮 lines with 陷');
eq(M.w2XianGongVerseLinesWithXian, 2, 'measured verse+陷 count');
ok(W2.slice(183, 189).every((l) => !l.includes('陷')), 'W2:184-189 contain 陷');
ok(W2.slice(349, 355).every((l) => !l.includes('陷')), 'W2:350-355 contain 陷');
for (const n of [183, 349, 803]) ok(W2[n - 1].includes('入廟') && W2[n - 1].includes('陷地'), `W2:${n} lacks the 入廟/陷地 pair`);
ok(W2[740].includes('武曲') && !W2[741].includes('武曲') && W2[741].includes('陷宮'), 'W2:741-742 continuation shape');
ok(W2[454].includes('陷地') && W2[454].includes('卯') && W2[454].includes('酉'), 'W2:455 擎羊 陷地 卯酉');
ok(lines(P.IZ3)[157].includes('閑宮') && lines(P.IZ3)[157].includes('卯酉'), 'IZ3:158 閑宮 卯酉');

// ---------- 3. WQC
const X = lines(P.WQCX);
const idx = JSON.parse(R(P.IDX));
const rng = idx.revisions.WS2.ranges.find((r) => r.lines === '517-565');
eq(sha(X.slice(111, 160).join('\n')), rng.sha256, 'WQC range sha256 vs EXCERPT_INDEX');
const STARS = [['紫微', 'Tử Vi', '紫'], ['天機', 'Thiên Cơ', '机'], ['太陽', 'Thái Dương', '日'], ['武曲', 'Vũ Khúc', '武'], ['天同', 'Thiên Đồng', '同'], ['廉貞', 'Liêm Trinh', '廉'], ['天府', 'Thiên Phủ', '府'],
  ['太陰', 'Thái Âm', '月'], ['貪狼', 'Tham Lang', '贪'], ['巨門', 'Cự Môn', '巨'], ['天相', 'Thiên Tướng', '相'], ['天梁', 'Thiên Lương', '梁'], ['七殺', 'Thất Sát', '杀'], ['破軍', 'Phá Quân', '破']];
const BR = [...'子丑寅卯辰巳午未申酉戌亥'];
const grid = X.slice(111, 160);
const header = grid[0].split('|').slice(2, -1).map((s) => s.trim());
eq(header.length, M.wqcGradeColumns, 'WQC grade columns');
const WQC = {};
let parseErr = 0;
for (let i = 2; i + 2 < grid.length; i += 4) {
  const rows = grid.slice(i, i + 3).map((l) => l.split('|'));
  const b = rows.map((r) => r[1].trim()).join('');
  const cols = header.map((g, k) => rows.map((r) => (r[k + 2] || '').trim()).join(''));
  for (const [zh, , sc] of STARS) {
    const hit = cols.map((c, k) => (c.includes(sc) ? k : -1)).filter((k) => k >= 0);
    if (hit.length !== 1) parseErr++;
    (WQC[zh] ??= {})[b] = header[hit[0]];
  }
}
eq(parseErr, 0, 'WQC parse: each star in exactly one column per branch');
eq(Object.keys(WQC['紫微']).join(''), BR.join(''), 'WQC branch order');
const wqcLX = STARS.flatMap(([zh]) => BR.filter((b) => WQC[zh][b] === '落陷').map((b) => zh + b));
eq(wqcLX.length, M.wqcLuoXianCells, 'WQC 落陷 cells');
const inList = (c) => LIST.includes(c);
eq(wqcLX.filter(inList), M.xianListAndWqcLuoXian, 'list ∩ WQC 落陷');
const dist = (f) => { const o = {}; for (const c of LIST) { const k = f(c.slice(0, 2), c[2]); o[k] = (o[k] || 0) + 1; } return o; };
const norm = (o) => JSON.stringify(Object.keys(o).sort().map((k) => [k, o[k]]));
eq(norm(dist((s, b) => WQC[s][b])), norm(M.xianListByWqc), 'list by WQC grade');
ok(BR.every((b) => WQC['紫微'][b] !== '落陷'), 'WQC has a 紫微 落陷 cell');
ok(BR.every((b) => WQC['七殺'][b] !== '落陷') && BR.every((b) => WQC['武曲'][b] !== '落陷'), 'WQC has a 七殺/武曲 落陷 cell');
eq(['丑', '未'].map((b) => [WQC['廉貞'][b], WQC['七殺'][b]]), [['利益', '庙'], ['利益', '庙']], 'WQC 廉貞/七殺 at 丑未');

// ---------- 4. Ming AI transcription locators (presence only)
const L = (k, n) => lines(P[k])[n - 1];
ok(L('G', 103).includes('閑宮') && L('G', 103).includes('陷地'), 'G:103');
ok((L('G', 104).match(/巳亥/g) || []).length >= 2, 'G:104 巳亥 twice');
ok(L('K', 30).includes('閑宮'), 'K:30');
ok(L('D', 17).includes('無陷') && L('D', 182).includes('無失陷') && L('E', 97).includes('（無）（陷）'), 'D:17, D:182, E:97 (separate brackets)');
ok(L('E', 100).includes('陷地') && L('E', 100).includes('化忌'), 'E:100');
ok(L('I', 175).includes('閑宮') && L('I', 175).includes('卯酉'), 'I:175');
ok(L('D', 71).includes('(陷)申巳亥') && L('E', 116).includes('（陷）寅申'), 'D:71 天梁, E:116 破軍 陷 sets');

// ---------- 5. locator hashes
const KEY = { W2: 'W2', IZ3: 'IZ3', WQCX: 'WQCX', G: 'G', K: 'K', I: 'I', D: 'D', E: 'E' };
const t1Path = process.env.B3_T1_TEXT || 'C:/Users/NCPC/AppData/Local/Temp/claude/D--Project-b3-tuvi/291a8a8d-767b-4a38-b536-843048b9d2f3/scratchpad/sv2/t1/tb_pypdf_regenerated.txt';
const t1 = fs.existsSync(t1Path) ? lf(t1Path) : null;
for (const [k, v] of Object.entries(D.locatorReverification)) {
  if (k === 'convention') continue;
  const [src, r] = k.split(':');
  const [a, b] = r.split('-').map(Number);
  const text = src === 'T1' ? t1 : R(P[KEY[src]]);
  if (text == null) { warnings.push(`T1 text layer not found; ${k} not re-hashed`); continue; }
  eq(sha(text.split('\n').slice(a - 1, b || a).join('\n')), v, `locator hash ${k}`);
}
if (t1) {
  const T = t1.split('\n');
  for (const [v, g] of [[2309, 2310], [2474, 2475], [3076, 3078]]) ok(T[v - 1].toLowerCase().includes('nhàn cung') && /hãm địa/.test(T[g - 1].toLowerCase()), `T1 L${v}/L${g} nhàn cung -> hãm địa`);
  eq(T.filter((l) => l.toLowerCase().includes('nhàn cung')).length, M.t1NhanCungOccurrences, 'T1 nhàn cung occurrences');
}

// ---------- 6. DECISIONS shape
const FIELDS = ['id', 'topic', 'question', 'questionKind', 'selected', 'alternatives', 'evidence', 'sourceFamily', 'edition', 'whyFitsVietnameseUsage', 'strongestCounterargument', 'confidence', 'uncertainty', 'runtimeImpact', 'chartOutputImpact', 'compatibilityStrategy', 'implementationPermittedNow', 'states'];
const STATES = ['AI_RECOMMENDED_FOR_VN_PROFILE', 'AI_SELECTED_PROVISIONAL', 'MULTIPLE_VALID_PROFILES', 'TEXTUALLY_SUPPORTED', 'INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT', 'ENGINEERING_SAFE_TO_PREPARE', 'REQUIRES_POLICY_CHANGE', 'REQUIRES_RIGHTS_CLEARANCE'];
const CLASSES = ['VN_EDITORIAL_CHOICE', 'SOURCE_SPECIFIC_CHOICE', 'VALID_ALTERNATIVE', 'UNRESOLVED_EVIDENCE', 'RIGHTS_OR_POLICY_BLOCKER', 'LOW_PRIORITY_NO_PRODUCT_IMPACT'];
for (const r of D.records) {
  ok(FIELDS.every((f) => Object.hasOwn(r, f)), `${r.id}: missing contract field`);
  ok(['HISTORICAL_READING', 'VN_PRODUCT_CONVENTION', 'METHODOLOGY'].includes(r.questionKind), `${r.id}: questionKind`);
  ok(['NONE', 'INTERNAL_OPT_IN_ONLY', 'SEPARATE_PR_REQUIRED'].includes(r.implementationPermittedNow), `${r.id}: implementationPermittedNow`);
  ok(r.states.length > 0 && r.states.every((s) => STATES.includes(s)), `${r.id}: states`);
  ok(['HIGH', 'MEDIUM', 'LOW'].includes(r.confidence?.level) && !/%|\b0?\.\d+\b/.test(r.confidence.prose), `${r.id}: confidence`);
  ok(r.selected !== null || r.states.some((s) => ['INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT'].includes(s)), `${r.id}: null selection without INSUFFICIENT_EVIDENCE/UNRESOLVED_CONFLICT`);
  if (r.selected !== null && r.states.some((s) => ['INSUFFICIENT_EVIDENCE', 'UNRESOLVED_CONFLICT'].includes(s))) {
    ok(r.statesScope && r.states.every((s) => ['HISTORICAL_READING', 'VN_PRODUCT_CONVENTION'].includes(r.statesScope[s])) && Object.keys(r.statesScope).length === r.states.length, `${r.id}: statesScope required (V4-10)`);
  }
}
const BA = JSON.parse(R(P.BA));
const mine = BA.rows.filter((r) => r.assignedTo === 'A3').map((r) => r.id).sort();
eq(D.dispositions.map((d) => d.rowId).sort(), mine, 'dispositions cover exactly the A3 rows');
for (const d of D.dispositions) {
  ok(CLASSES.includes(d.disposition), `${d.rowId}: class`);
  ok(d.humanGateUnchanged === true, `${d.rowId}: humanGateUnchanged`);
  ok(d.states.length > 0 && d.states.every((s) => STATES.includes(s)), `${d.rowId}: states`);
  ok(typeof d.rationale === 'string' && d.rationale.length > 40, `${d.rowId}: rationale`);
  ok(D.records.some((r) => r.id === d.record), `${d.rowId}: record link`);
}

// ---------- 7. OPERAND_SUPPORT
const SUP = ['SUPPORTED_VN_GRADE', 'SOURCE_SPECIFIC', 'UNSUPPORTED', 'NOT_BRIGHTNESS_KEYED'];
const r3 = JSON.parse(R(P.R3));
const union = [...new Set(Object.values(r3.linkedIds.conditionalSpecs).flat())].sort();
const cis = JSON.parse(R(P.CIS)).specs;
eq([...new Set(O.clauses.map((c) => c.spec))].sort(), union, 'OPERAND_SUPPORT specs = R3 CIS union');
for (const id of union) eq(O.clauses.filter((c) => c.spec === id && c.clause !== 'G3-link').map((c) => c.clause), cis.find((s) => s.specId === id).clauses.map((_, i) => i), `${id}: clause coverage`);
for (const c of O.clauses) {
  ok(SUP.includes(c.support), `${c.spec} c${c.clause}: support`);
  ok((c.support === 'NOT_BRIGHTNESS_KEYED') === (c.operand === null), `${c.spec} c${c.clause}: operand presence`);
  if (c.operand) ok(O.operands.some((o) => o.id === c.operand && o.support === c.support), `${c.spec} c${c.clause}: operand ${c.operand} class mismatch`);
  if (c.clause !== 'G3-link') eq(c.profile, cis.find((s) => s.specId === c.spec).clauses[c.clause].profile, `${c.spec} c${c.clause}: profile`);
  if (c.support === 'SUPPORTED_VN_GRADE' && c.clause !== 'G3-link') ok(c.profile === 'T1', `${c.spec} c${c.clause}: VN grade on non-T1 clause`);
}
const by = {};
for (const c of O.clauses.filter((x) => x.clause !== 'G3-link')) by[c.support] = (by[c.support] || 0) + 1;
eq(norm(by), norm(O.counts.bySupport), 'bySupport counts');
eq([...new Set(O.clauses.filter((c) => c.support === 'UNSUPPORTED').map((c) => c.spec))].sort(), O.counts.unsupportedSpecs, 'unsupportedSpecs');
const BAD = ['SOURCE_VERIFIED', 'HUMAN_VERIFIED', 'EXPERT_APPROVED', 'RELEASE_AUTHORIZED'];
ok([...D.records.flatMap((r) => r.states), ...D.dispositions.flatMap((d) => d.states)].every((s) => !BAD.includes(s)), 'forbidden state used');

// ---------- 8. no protected or untargeted text
const CJK = /[\u3400-\u9fff]+/g;
const w2win = new Set();
for (const l of W2) for (const run of l.match(CJK) || []) for (let i = 0; i + 8 <= run.length; i++) w2win.add(run.slice(i, i + 8));
for (const [f, t] of Object.entries(ownText)) for (const run of t.match(CJK) || []) for (let i = 0; i + 8 <= run.length; i++) ok(!w2win.has(run.slice(i, i + 8)), `${f}: 8-character run of W2 text`);
if (t1) {
  const n = (s) => s.normalize('NFC').toLowerCase().replace(/\s+/g, ' ');
  const tw = new Set();
  const T = n(t1);
  for (let i = 0; i + 16 <= T.length; i++) { const w = T.slice(i, i + 16); if (/[a-zà-ỹđ]{3}.*[a-zà-ỹđ]{3}/.test(w)) tw.add(w); }
  let leaks = 0;
  for (const [f, t] of Object.entries(ownText)) { const s = n(t); for (let i = 0; i + 16 <= s.length; i++) if (tw.has(s.slice(i, i + 16))) { leaks++; problems.push(`${f}: 16-character run of T1 text at ${i}: ${s.slice(i, i + 16)}`); break; } }
  checks++;
} else warnings.push('T1 text layer not found; T1 leak check skipped');

// ---------- 9. drift-guarded runtime checks
const OBSERVED = {
  'backend/src/data/starStatus.json': '2e354de35dd18d3157ba197b0f2339bcc094247987ad3a0bef043f1276b8be3f',
  'backend/src/data/formulaV1.mjs': '615fe1b579a113eac74b084eccb8e78088fd3acd2a818c59ebf6965b23d8af90',
  'backend/src/data/meanings/legacy-stars.v1.json': '2cdcd9f61d4bcfa9b3ac53bd817fa37f7e5a50796f181409a38c3f2798a651be',
  'backend/src/engine/tuviRules.mjs': '99db0ae45384beb905aa6ecae6c4d1f653ad13d1c31edecbe6227a027e7d1ec1',
  'backend/src/data/rulesV2.json': 'd0fba077e3c00e1f7e114184a3de022985b0e460c31deab1ae351690905a4858',
  'backend/src/engine/combinationMatch.js': 'd524b699254af55ed72bc68c8b7f827bc4d4f8d8ea8a27252fc86f285208b758',
  'backend/src/knowledge/conditional/contract.js': '734aa075e8b2d1f8732ecddcd4b57f91a3c86fe7878d3ab47415dd5025ce1552',
  'backend/src/knowledge/conditional/evaluate.js': '6484c808f3968c16306698e35f82d241f18e6696d4f02aaf2e2756b5d6de9c01',
  'backend/src/data/combinations.json': 'b4851dbd49ad7f51512277fa0580e2d3ccd58c32c92604a79d3489278477a96f',
  'backend/src/engine/starNames.js': 'e2e57372c9df9e4c5bce9c6082260421901bb8d9cbb09341d08e1a37b9586417',
  'backend/src/engine/starCatalog.js': '5fc308599204b76e6a801a8ecbef1967b297f14514fde8d67c03be4f17188317',
  'backend/src/engine/ruleEngine.js': '231aa3318d7a99061fc9b465af110a38ef4286c892cbfc29fbc9f6b8dc032dba',
  'frontend/src/components/TuViChart.jsx': '0b1594ceaae8d364d748a953e4d2a05e16c26445caa1202d4f53556b4fe23036',
};
const code = {};
let skipped = 0;
for (const [p, h] of Object.entries(OBSERVED)) {
  const fp = path.join(codeRoot, p);
  if (!fs.existsSync(fp)) { warnings.push(`${p}: MISSING; dependent checks skipped`); skipped++; continue; }
  const t = lf(fp);
  if (sha(t) !== h) { warnings.push(`${p}: drift (recorded ${h}, now ${sha(t)}); dependent checks skipped`); skipped++; continue; }
  code[p] = t;
}
const C = (p) => code[p] ?? null;
const CL = (p, n) => C(p).split('\n')[n - 1];

if (C('backend/src/data/starStatus.json')) {
  const RT = JSON.parse(C('backend/src/data/starStatus.json'));
  const vn = Object.fromEntries(STARS.map(([zh, v]) => [zh, v]));
  const rt = (s, b) => RT[vn[s]][String(BR.indexOf(b) + 1)];
  const all = STARS.flatMap(([zh]) => BR.map((b) => [zh, b]));
  const pol = (g) => (['庙', '旺', '得地', 'M', 'V', 'Đ'].includes(g) ? '+' : ['落陷', 'H'].includes(g) ? '-' : '0');
  eq(all.filter(([s, b]) => rt(s, b) === 'H').length, M.rtHCells, 'RT H cells');
  eq(all.filter(([s, b]) => rt(s, b) === 'H' && WQC[s][b] === '落陷').length, M.luoXianAndH, '落陷 ∩ H');
  eq(all.filter(([s, b]) => rt(s, b) !== 'H' && WQC[s][b] === '落陷').map(([s, b]) => s + b), M.luoXianNotHCells, '落陷 not H');
  eq(M.luoXianNotH, M.luoXianNotHCells.length, 'luoXianNotH');
  const hn = {};
  for (const [s, b] of all) if (rt(s, b) === 'H' && WQC[s][b] !== '落陷') hn[WQC[s][b]] = (hn[WQC[s][b]] || 0) + 1;
  eq(norm(hn), norm(M.hNotLuoXianByWqcGrade), 'H not 落陷 by WQC grade');
  eq(Object.values(hn).reduce((a, b) => a + b, 0), M.hNotLuoXian, 'H not 落陷');
  const pn = all.filter(([s, b]) => pol(WQC[s][b]) === '+' && pol(rt(s, b)) === '-').length;
  const np = all.filter(([s, b]) => pol(WQC[s][b]) === '-' && pol(rt(s, b)) === '+').length;
  eq([pn, np, pn + np], [M.hardPolarityWqcPositiveRtH, M.hardPolarityWqcLuoXianRtPositive, M.hardPolarityCells], 'hard polarity cells');
  eq(norm(dist((s, b) => rt(s, b))), norm(M.xianListByRt), 'list by RT');
  eq(LIST.filter((c) => rt(c.slice(0, 2), c[2]) === 'H'), M.xianListAndRtH, 'list ∩ RT H');
  eq(BR.filter((b) => rt('紫微', b) === 'H').length, M.rtZiweiHCells, 'RT 紫微 H cells');
  eq(['丑', '未'].map((b) => [rt('廉貞', b), rt('七殺', b)]), [['Đ', 'Đ'], ['Đ', 'Đ']], 'RT 廉貞/七殺 at 丑未 (G3 seats)');
  const BRIGHT = ['M', 'V', 'Đ'];
  const W2RT = { '庙': 'M', '旺': 'V', '得地': 'Đ', '利益': 'B', '平和': 'B', '不得地': 'B', '落陷': 'H' };
  const scen = [(s, b) => rt(s, b), (s, b) => (LIST.includes(s + b) ? 'H' : rt(s, b)), (s, b) => rt(s, b), (s, b) => W2RT[WQC[s][b]]];
  const hosts = { combo_33: STARS.map(([z]) => z), combo_34: ['紫微', '天府'], combo_54: ['天府', '天相'], combo_59: ['紫微'] };
  const keys = Object.keys(M.flips);
  keys.forEach((k, i) => {
    const got = {};
    for (const [id, hs] of Object.entries(hosts)) got[id] = hs.flatMap((s) => BR.filter((b) => BRIGHT.includes(rt(s, b)) !== BRIGHT.includes(scen[i](s, b)))).length;
    got['H-keyed 太陽/太陰'] = ['太陽', '太陰'].flatMap((s) => BR.filter((b) => (rt(s, b) === 'H') !== (scen[i](s, b) === 'H'))).length;
    eq(got, M.flips[k], `flips ${k}`);
  });
  eq(Object.fromEntries(['combo_34', 'combo_54', 'combo_59'].map((id) => [id, hosts[id].flatMap((s) => BR.filter((b) => BRIGHT.includes(rt(s, b)) && LIST.includes(s + b)).map((b) => s + b))])), M.flipCellsS1, 'S1 flip cells');
}
const F = 'backend/src/data/formulaV1.mjs';
if (C(F)) {
  ok(CL(F, 8).includes("const BRIGHT = ['M', 'V', 'Đ'];"), 'formulaV1:8 BRIGHT');
  ok(CL(F, 755).includes('brightHost: true') && CL(F, 756).includes('brightHost: true'), 'formulaV1:755-756 brightHost');
  eq((C(F).match(/brightHost: true/g) || []).length, 2, 'brightHost occurrences');
  eq((C(F).match(/brightness: BRIGHT/g) || []).length, 2, 'brightness: BRIGHT occurrences (:21, :1219)');
  for (const [n, ci, st] of [[481, 20, 'DISABLED'], [744, 33, 'ACTIVE'], [761, 34, 'ACTIVE'], [1073, 50, 'INTERNAL_ONLY'], [1128, 54, 'ACTIVE'], [1205, 59, 'ACTIVE']]) {
    ok(CL(F, n).includes(`catalogIndex: ${ci},`) && C(F).split('\n').slice(n, n + 4).join('\n').includes(`engineeringState: '${st}'`), `formulaV1:${n} combo_${ci} ${st}`);
  }
  for (const n of [767, 1134, 1211]) ok(CL(F, n).includes("defaultProfile: 'tan-bien'"), `formulaV1:${n} tan-bien`);
}
const RV = 'backend/src/data/rulesV2.json';
if (C(RV) && C(F)) {
  const rules = JSON.parse(C(RV)).filter((r) => JSON.stringify(r).includes('"brightness"'));
  eq(rules.map((r) => r.id), ['nhat_nguyet_tang_huy', 'nhat_nguyet_tinh_minh', 'hoa_tham', 'linh_tham'], 'rulesV2 brightness rules');
  ok(rules.every((r) => C(F).includes(`combination: '${r.combination}'`)), 'each rulesV2 brightness combination has a formulaV1 row');
}
const CM = 'backend/src/engine/combinationMatch.js';
if (C(CM)) {
  ok(CL(CM, 241).includes('if (formula) {') && CL(CM, 248).includes('RULES_V2.get'), 'combinationMatch formula precedence');
  ok(CL(CM, 298).includes('export function matchLegacyCombinations') && CL(CM, 117).includes('function hamOnPlacement'), 'combinationMatch legacy path');
}
const CT = 'backend/src/knowledge/conditional/contract.js';
if (C(CT)) {
  ok(CL(CT, 65).includes("'xian_gong'") && CL(CT, 65).includes("'brightness'"), 'contract.js:65 unresolved operands');
  ok(C(CT).includes("!['star_present', 'star_absent', 'same_palace', 'opposite', 'branch'].includes(e.op)"), 'contract.js executable ops exclude brightness');
}
if (C('backend/src/knowledge/conditional/evaluate.js')) ok(CL('backend/src/knowledge/conditional/evaluate.js', 21).includes('PROFILE_MISMATCH'), 'evaluate.js:21');
const LG = 'backend/src/data/meanings/legacy-stars.v1.json';
if (C(LG)) eq([38, 42, 75, 79].map((n) => (CL(LG, n).match(/"condition": "([^"]+)"/) || [])[1]), ['Đắc Địa', 'Hãm Địa', 'Đắc Địa', 'Hãm Địa'], 'legacy rule conditions');
if (C('backend/src/engine/tuviRules.mjs')) ok(CL('backend/src/engine/tuviRules.mjs', 28).includes('Toàn Thư'), 'tuviRules.mjs:28 label');
if (C('backend/src/engine/starNames.js')) ok(CL('backend/src/engine/starNames.js', 37).includes('([MVĐBH])'), 'starNames.js:37 regex');
if (C('backend/src/engine/starCatalog.js')) ok(CL('backend/src/engine/starCatalog.js', 43).includes("H: 'Hãm'"), 'starCatalog.js:43 label');
if (C('backend/src/engine/ruleEngine.js')) ok(CL('backend/src/engine/ruleEngine.js', 294).includes('rule.brightHost') && CL('backend/src/engine/ruleEngine.js', 64).includes('clause.brightness'), 'ruleEngine brightness lines');
if (C('backend/src/data/combinations.json')) ok(CL('backend/src/data/combinations.json', 1116).includes('"require_ham"'), 'combinations.json:1116 require_ham');
if (C('frontend/src/components/TuViChart.jsx')) ok(CL('frontend/src/components/TuViChart.jsx', 101).includes('H — Hãm'), 'TuViChart.jsx:101 legend');

for (const w of warnings) console.warn(`warning: ${w}`);
if (problems.length) { console.error(problems.join('\n')); console.error(`counts.mjs: ${problems.length} of ${checks} checks failed`); process.exit(1); }
console.log(`counts.mjs: ${checks} checks passed${skipped ? `; runtime-derived checks skipped for ${skipped} drifted or missing file(s)` : '; all recorded backend/frontend hashes match'}`);
