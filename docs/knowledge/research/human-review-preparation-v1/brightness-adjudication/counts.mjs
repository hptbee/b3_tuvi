// Read-only self-check for brightness-adjudication/ (R3).
// Re-derives every count in BRIGHTNESS_DECISION.json from the repository inputs.
// Writes nothing. Exits 1 on any mismatch. Paths are resolved from import.meta.url.
//
// Runtime drift guard. Checks that read backend/ files run strictly only while that
// file's LF-content sha256 equals the value observed when this packet was written
// (BACKEND_OBSERVED below). If a backend file differs or is missing, its checks are
// skipped with a warning and do not affect the exit code. Checks over research files
// are always strict.
// Test hook: R3_BACKEND_ROOT=<dir> reads backend files from <dir>/backend/... instead of
// the repository (used only to simulate drift; nothing is written).
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(HERE, '../../../../..');
const R = (p) => resolve(REPO, p);
const read = (p) => readFileSync(R(p), 'utf8').replace(/\r\n/g, '\n');
const readJson = (p) => JSON.parse(read(p));

// sha256 of LF content (all CR removed), observed at packet time.
const BACKEND_OBSERVED = {
    'backend/src/data/starStatus.json': '2e354de35dd18d3157ba197b0f2339bcc094247987ad3a0bef043f1276b8be3f',
    'backend/src/data/formulaV1.mjs': '615fe1b579a113eac74b084eccb8e78088fd3acd2a818c59ebf6965b23d8af90',
    'backend/src/data/meanings/legacy-stars.v1.json': '2cdcd9f61d4bcfa9b3ac53bd817fa37f7e5a50796f181409a38c3f2798a651be'
};
const BACKEND_ROOT = process.env.R3_BACKEND_ROOT ? resolve(process.env.R3_BACKEND_ROOT) : REPO;
const backendState = {};
const backendText = {};
for (const [p, want] of Object.entries(BACKEND_OBSERVED)) {
    const abs = resolve(BACKEND_ROOT, p);
    if (!existsSync(abs)) {
        backendState[p] = false;
        console.warn(`counts.mjs: WARNING runtime file missing: ${p} (observed ${want}, current MISSING); its checks are skipped`);
        continue;
    }
    const lf = readFileSync(abs, 'utf8').replace(/\r/g, '');
    const got = createHash('sha256').update(lf, 'utf8').digest('hex');
    backendState[p] = got === want;
    if (got === want) backendText[p] = lf;
    else console.warn(`counts.mjs: WARNING runtime file drifted: ${p} (observed ${want}, current ${got}); its checks are skipped`);
}
const RT_OK = backendState['backend/src/data/starStatus.json'];
const FV_OK = backendState['backend/src/data/formulaV1.mjs'];
const LG_OK = backendState['backend/src/data/meanings/legacy-stars.v1.json'];

const failures = [];
let checks = 0;
function eq(label, actual, expected) {
    checks += 1;
    const a = JSON.stringify(actual);
    const e = JSON.stringify(expected);
    if (a !== e) failures.push(`${label}: expected ${e}, got ${a}`);
}
function ok(label, cond) {
    checks += 1;
    if (!cond) failures.push(label);
}

const RES = 'docs/knowledge/research';
const DEC = 'docs/knowledge/research/human-review-preparation-v1/brightness-adjudication/BRIGHTNESS_DECISION.json';
const dec = readJson(DEC);

// ---------- 1. W2 / IZ3 閑 occurrences ----------
const W2 = read(`${RES}/juan2-palace/foundational-single-star-packet/derived-juan2.txt`).split('\n');
const IZ3 = read(`${RES}/juan3-palace/tai-ziwei-fubi-candidate/derived-juan3.txt`).split('\n');
const lines閑 = [];
W2.forEach((l, i) => { if (l.includes('閑')) lines閑.push(i + 1); });
const occ = dec.textualFindings.meaningOf閑.occurrencesInW2;
eq('W2 lines with 閑', lines閑.length, occ.linesWith閑);
const listLines = lines閑.filter((n) => n >= 56 && n <= 60);
eq('W2 list block lines', listLines.length, occ.listBlockLines.count);
const verse = lines閑.filter((n) => (n < 56 || n > 60) && W2[n - 1].includes('閑宮'));
eq('W2 verse 閑宮 lines', verse.map((n) => `W2:${n}`), occ.verse閑宮Lines.lines);
const forms = { '落閑宮': 0, '入閑宮': 0, '在閑宮': 0 };
for (const n of verse) for (const f of Object.keys(forms)) if (W2[n - 1].includes(f)) forms[f] += 1;
eq('W2 verse 閑宮 forms', forms, occ.verse閑宮Lines.forms);
const qingxian = lines閑.filter((n) => (n < 56 || n > 60) && W2[n - 1].includes('清閑'));
eq('W2 清閑 lines', qingxian.map((n) => `W2:${n}`), occ.compound清閑Lines.lines);
eq('W2 閑 lines partition', listLines.length + verse.length + qingxian.length, lines閑.length);
const mingSeat = verse.filter((n) => { const l = W2[n - 1]; const i = l.indexOf('閑'); return l.slice(Math.max(0, i - 3), i).includes('命'); });
eq('W2 verse lines with 命 seat', mingSeat, [211, 228, 359, 491]);
eq('W2 verse lines also containing 陷', verse.filter((n) => W2[n - 1].includes('陷')), [229, 552]);
// list entries: 8 stars, 15 cells
const listText = W2.slice(56, 60).join('');
const listCells = [...listText.matchAll(/([一-鿿]{2})在([子丑寅卯辰巳午未申酉戌亥]+)為閑宮/g)].flatMap((m) => [...m[2]].map((b) => `${m[1]}${b}`));
eq('W2 list cells', listCells.length, 15);
eq('W2 list cells match matrix', listCells, dec.listCellMatrix.rows.map((r) => `${r.star}${r.branch}`));
// 七殺 / 武曲 grade rows carry no 陷
for (const [a, b] of [[184, 189], [350, 355]]) {
    eq(`W2:${a}-${b} has no 陷`, W2.slice(a - 1, b).some((l) => l.includes('陷')), false);
}
const iz3閑 = [];
IZ3.forEach((l, i) => { if (/閑宮|閒宮/.test(l)) iz3閑.push(i + 1); });
eq('IZ3 閑宮 lines', iz3閑, [158]);

// ---------- 2. WQC chart from the committed v3 Qing excerpt ----------
const ws2 = read(`${RES}/source-reproducibility-v3/qing-excerpts/excerpts/ws2-1963110.txt`).split('\n');
const headerIdx = ws2.findIndex((l) => l.includes('不得地') && l.includes('落陷'));
eq('WQC header excerpt line', headerIdx + 1, 112);
const header = ws2[headerIdx].split('|').slice(2, 9).map((s) => s.trim());
eq('WQC grade columns', header.length, 7);
ok('WQC header has no 閑 column', header.every((h) => !/[閑閒闲]/.test(h)));
eq('WQC last column', header[6], '落陷');
const wqc = {}; // branch -> [7 column strings]
let block = [];
const flush = () => {
    if (!block.length) return;
    const branch = block.map((f) => f[1].trim()).find((x) => x);
    if (branch) wqc[branch] = Array.from({ length: 7 }, (_, c) => block.map((f) => (f[c + 2] || '').trim()).join(''));
    block = [];
};
for (let i = headerIdx + 1; i < ws2.length; i += 1) {
    const l = ws2[i];
    if (l.startsWith('@@')) break;
    if (/^\s*-{3}/.test(l)) { flush(); continue; }
    if (l.startsWith('|')) block.push(l.split('|'));
}
flush();
eq('WQC branch blocks', Object.keys(wqc).length, 12);
const CH = { '紫微': '紫', '貪狼': '贪', '天相': '相', '七殺': '杀', '天梁': '梁', '天機': '机', '破軍': '破', '武曲': '武', '廉貞': '廉' };
const GRADE = ['廟', '旺', '得地', '利益', '平和', '不得地', '落陷'];
const wqcGrade = (star, b) => { const cols = wqc[b]; const k = cols.findIndex((c) => c.includes(CH[star])); return k < 0 ? null : GRADE[k]; };
eq('WQC list cells', dec.listCellMatrix.rows.map((r) => wqcGrade(r.star, r.branch)), dec.listCellMatrix.rows.map((r) => r.WQC));
for (const s of ['七殺', '武曲', '紫微']) {
    eq(`WQC ${s} 落陷 branches`, [...'子丑寅卯辰巳午未申酉戌亥'].filter((b) => wqcGrade(s, b) === '落陷').join(''), dec.sa05Matrix.rows[s].WQC);
}
eq('WQC 廉貞 落陷 branches', [...'子丑寅卯辰巳午未申酉戌亥'].filter((b) => wqcGrade('廉貞', b) === '落陷').join(''), dec.sa05Matrix.rows['廉貞'].WQC);
eq('WQC 廉貞/七殺 at 丑未', [wqcGrade('廉貞', '丑'), wqcGrade('廉貞', '未'), wqcGrade('七殺', '丑'), wqcGrade('七殺', '未')],
    [...dec.seatMatrix_combo20_50.rows['廉貞'].WQC, ...dec.seatMatrix_combo20_50.rows['七殺'].WQC]);

// ---------- 3. Wave-2 matrix cells and runtime table ----------
const bsm = readJson(`${RES}/knowledge-wave-2/BRIGHTNESS_SOURCE_MATRIX.json`);
const rt = RT_OK ? JSON.parse(backendText['backend/src/data/starStatus.json']) : null;
const BR = '子丑寅卯辰巳午未申酉戌亥';
const VN = { '紫微': 'Tử Vi', '貪狼': 'Tham Lang', '天相': 'Thiên Tướng', '七殺': 'Thất Sát', '天梁': 'Thiên Lương', '天機': 'Thiên Cơ', '破軍': 'Phá Quân', '武曲': 'Vũ Khúc', '廉貞': 'Liêm Trinh' };
const VCODE = { 'miếu': 'M', 'vượng': 'V', 'đắc': 'Đ', 'bình hòa': 'B', 'bình thường': 'BT', 'lợi': 'L', 'hãm': 'H' };
function cell(star, w, b) {
    if (w === 'RT') return rt[VN[star]][String(BR.indexOf(b) + 1)] || null;
    const v = bsm.stars[star].matrices[w]?.cells?.[b] || '';
    if (!v) return null;
    if (['T1', 'V1', 'H1'].includes(w)) return VCODE[v] ?? v;
    if (w === 'W2') { const p = v.split(';').filter((x) => x && x !== '閑'); return p.length ? p.join(';') : null; }
    return v;
}
const isNeg = (w, v) => !!v && (['T1', 'V1', 'RT'].includes(w) ? v === 'H' : v.includes('陷'));
const WIT = dec.listCellMatrix.columns;
eq('matrix columns', WIT, ['W2', 'WQC', 'WS3', 'W1C', 'W1V', 'T1', 'V1', 'RT']);
// The RT column needs the pinned starStatus.json; every other column uses research files only and stays strict.
const WIT_LIVE = RT_OK ? WIT : WIT.filter((w) => w !== 'RT');
for (const r of dec.listCellMatrix.rows) for (const w of WIT_LIVE) eq(`cell ${r.star}${r.branch} ${w}`, cell(r.star, w, r.branch), r[w]);
for (const w of WIT) {
    const dist = {};
    for (const r of dec.listCellMatrix.rows) { const k = r[w] || '(none)'; dist[k] = (dist[k] || 0) + 1; }
    eq(`distribution ${w}`, Object.fromEntries(Object.entries(dist).sort()), Object.fromEntries(Object.entries(dec.listCellMatrix.distribution[w]).sort()));
    eq(`negative count ${w}`, dec.listCellMatrix.rows.filter((r) => isNeg(w, r[w])).length, dec.listCellMatrix.negativeGradeCount.counts[w]);
}
for (const s of Object.keys(dec.sa05Matrix.rows)) for (const w of WIT_LIVE) {
    eq(`sa05 ${s} ${w}`, [...BR].filter((b) => isNeg(w, cell(s, w, b))).join(''), dec.sa05Matrix.rows[s][w]);
}
for (const s of ['廉貞', '七殺']) for (const w of WIT_LIVE) eq(`seat ${s} ${w}`, [cell(s, w, '丑'), cell(s, w, '未')], dec.seatMatrix_combo20_50.rows[s][w]);
const rtItem = dec.affectedExistingRules.items.find((x) => x.kind === 'runtime brightness cells');
if (RT_OK) {
    eq('starStatus rows', Object.keys(rt).length, 22);
    const major = ['Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh', 'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân'];
    const codes = new Set(major.flatMap((s) => Object.values(rt[s])));
    eq('runtime major-star codes', [...codes].sort(), ['B', 'H', 'M', 'V', 'Đ']);
    eq('runtime cells with 閑 code', [...codes].filter((c) => /閑/.test(c)).length, rtItem.counts.cellsWith閑Code);
    eq('B-d runtime cells', [...BR].filter((b) => cell('七殺', 'RT', b) === 'H').length + [...BR].filter((b) => cell('武曲', 'RT', b) === 'H').length, rtItem.counts.sa05_Bd_cells);
}
eq('B-b runtime cells', ['七殺辰', '七殺亥', '武曲申'].length, rtItem.counts.sa05_Bb_cells);
eq('A3 紫微 list cells', dec.listCellMatrix.rows.filter((r) => r.star === '紫微').length, rtItem.counts.tv24_A3_cells);

// ---------- 4. Linked specs ----------
const aq = readJson(`${RES}/citation-readiness-v1/semantic-adjudication/ADJUDICATION_QUESTIONS.json`);
const bySa = (sa) => aq.conditionalSpecInventory.filter((x) => x.questionIds.includes(sa)).map((x) => x.specId);
for (const sa of ['SA-04', 'SA-05', 'SA-06']) eq(`CIS for ${sa}`, bySa(sa), dec.linkedIds.conditionalSpecs[sa]);
const union = [...new Set(['SA-04', 'SA-05', 'SA-06'].flatMap(bySa))];
const cisItem = dec.affectedExistingRules.items[0];
eq('CIS union', union.length, cisItem.counts.union);
eq('CIS counts', [bySa('SA-04').length, bySa('SA-05').length, bySa('SA-06').length], [cisItem.counts['linkedToSA-04'], cisItem.counts['linkedToSA-05'], cisItem.counts['linkedToSA-06']]);
eq('CIS byPart partition', [...cisItem.byPart.A_or_B, ...cisItem.byPart.C_only].sort(), union.sort());
eq('PS for SA-05', aq.predicateSpecLinks.filter((x) => x.questionIds.includes('SA-05')).map((x) => x.specId), dec.linkedIds.predicateSpecs['SA-05']);
for (const sa of ['SA-04', 'SA-05', 'SA-06']) ok(`${sa} exists in ADJUDICATION_QUESTIONS`, aq.questions.some((q) => q.questionId === sa));

// ---------- 5. Runtime rules ----------
if (FV_OK) {
    const fv = backendText['backend/src/data/formulaV1.mjs'];
    eq('formulaV1 brightness: BRIGHT occurrences', (fv.match(/brightness: BRIGHT/g) || []).length, 2);
    eq('formulaV1 hostAspect calls', (fv.match(/hostAspect\('/g) || []).length, 8);
    const rowOf = (idx) => { const i = fv.indexOf(`catalogIndex: ${idx},`); return fv.slice(i, fv.indexOf('row({', i)); };
    ok('combo_20 is DISABLED', rowOf(20).includes("engineeringState: 'DISABLED'"));
    ok('combo_50 is INTERNAL_ONLY', rowOf(50).includes("engineeringState: 'INTERNAL_ONLY'"));
    for (const n of [34, 54, 59]) ok(`combo_${n} ACTIVE tan-bien`, rowOf(n).includes("engineeringState: 'ACTIVE'") && rowOf(n).includes("defaultProfile: 'tan-bien'"));
    ok('no formula row mentions 閑', !fv.includes('閑'));
}
if (LG_OK) {
    const legacy = backendText['backend/src/data/meanings/legacy-stars.v1.json'];
    eq('legacy rule records', (legacy.match(/"condition"/g) || []).length, 4);
}

// ---------- 6. Packet hygiene ----------
const STATES = ['RESEARCH_PREPARED', 'OWNER_DECISION_PENDING', 'HUMAN_REVIEW_PENDING', 'PANEL_DECISION_PENDING', 'INDEPENDENT_CASE_DESIGN_PENDING', 'RIGHTS_PENDING', 'ENGINEERING_PENDING'];
ok('packet states in vocabulary', dec.states.packet.every((s) => STATES.includes(s)));
ok('part states in vocabulary', ['A', 'B', 'C', 'prerequisite_HWF-05'].every((k) => STATES.includes(dec.states.parts[k].state)));
eq('reviewer question not prefilled', dec.reviewerQuestion.prefilled, null);
const walk = (o, f) => { if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) { f(k, v); walk(v, f); } };
let truthySelect = 0;
walk(dec, (k, v) => { if (/^(selected|chosen|recommended|default)$/i.test(k) && v) truthySelect += 1; });
eq('no selected/chosen/recommended/default true', truthySelect, 0);
const own = ['BRIGHTNESS_DECISION.json', 'BRIGHTNESS_DECISION.md', 'README.md'].map((f) => [f, readFileSync(resolve(HERE, f), 'utf8')]);
const forbidden = ['SOURCE' + '_VERIFIED', 'HUMAN' + '_VERIFIED', 'EXPERT' + '_APPROVED', 'RELEASE' + '_AUTHORIZED'];
for (const [f, t] of own) {
    ok(`${f} LF only`, !t.includes('\r'));
    ok(`${f} trailing newline`, t.endsWith('\n'));
    for (const w of forbidden) ok(`${f} does not use ${w}`, !t.includes(w));
}
// Qing text guard: no run of 5+ Han characters from W2, IZ3 or the committed Qing excerpts, except source titles.
const TITLES = new Set(['一十四等訣', '十二宮廟旺', '紫微斗數全書', '骨髓賦註解']);
const qing = [W2.join('\n'), IZ3.join('\n'), ws2.join('\n'), read(`${RES}/source-reproducibility-v3/qing-excerpts/excerpts/ws1-7913704.txt`)].join('\n');
for (const [f, t] of own) {
    for (const run of t.match(/[㐀-鿿]{5,}/g) || []) {
        if (TITLES.has(run)) continue;
        for (let i = 0; i + 5 <= run.length; i += 1) ok(`${f}: Han run '${run}' not copied from Qing text`, !qing.includes(run.slice(i, i + 5)));
    }
}

if (failures.length) {
    console.error(`counts.mjs: ${failures.length} of ${checks} checks failed`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
}
const drifted = Object.keys(backendState).filter((p) => !backendState[p]);
console.log(`counts.mjs: ${checks} checks passed` + (drifted.length ? `; runtime-derived checks skipped for ${drifted.length} drifted or missing backend file(s): ${drifted.join(', ')}` : '; all 3 backend files match the observed hashes'));
