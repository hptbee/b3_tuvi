// Domain-expansion-v1 self-check. Read-only: reads committed files only, writes nothing,
// changes no claim, binding, decision or release state.
// Usage (from the repository root): node docs/knowledge/research/domain-expansion-v1/counts.mjs [--print]
//
// Part A (strict): every source file digest and every locator (LF line sha256 and character length) is re-hashed.
// Part B (drift-guarded): backend engine/interpretation/knowledge files, the applicability script, the claim registry,
// the interpretation decisions and sources.json are hashed (CRLF folded to LF). While the composite equals the
// recorded one, the fixed 1,152-chart cohort is rebuilt with the production engine (imported, not modified) and every
// condition is evaluated twice: by this file's own evaluator (branch arithmetic over starIds) and by the production
// backend/src/engine/conditionEval.js. The two must agree on every chart, and every recount must equal CANDIDATES.json.
// On drift a warning is printed and the recount is skipped (exit 0). --print emits the recomputed values.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..', '..');
const PRINT = process.argv.includes('--print');
const sha = (data) => createHash('sha256').update(data).digest('hex');
const lf = (buf) => Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
const doc = JSON.parse(readFileSync(join(HERE, 'CANDIDATES.json'), 'utf8'));
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

// Part A: source files and locators.
const lines = {};
for (const [key, f] of Object.entries(doc.sourceFiles)) {
    const raw = readFileSync(join(ROOT, f.path));
    check(sha(raw) === f.fileSha256, `source file digest ${key} ${f.path}`);
    lines[key] = raw.toString('utf8').split('\n');
}
let locatorsChecked = 0;
for (const c of doc.candidates) for (const l of c.locators) {
    const text = lines[l.file]?.[l.line - 1];
    check(typeof text === 'string', `${c.candidateId}: missing ${l.file}:${l.line}`);
    if (typeof text !== 'string') continue;
    locatorsChecked++;
    check(sha(Buffer.from(`${text}\n`, 'utf8')) === l.lfLineSha256, `${c.candidateId}: LF digest ${l.file}:${l.line}`);
    check([...text].length === l.lineChars, `${c.candidateId}: length ${l.file}:${l.line}`);
}

// Part B: drift guard.
const guard = doc.backendDriftGuard;
const walk = (dir) => readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
});
const guarded = guard.roots.flatMap((p) => statSync(join(ROOT, p)).isDirectory() ? walk(join(ROOT, p)) : [join(ROOT, p)])
    .map((p) => relative(ROOT, p).split('\\').join('/')).sort();
const composite = sha(guarded.map((p) => `${p}\0${sha(lf(readFileSync(join(ROOT, p))))}\n`).join(''));
if (!PRINT && composite !== guard.compositeLfSha256) {
    console.warn(`WARN backend drift: composite ${composite} != recorded ${guard.compositeLfSha256}; reachability recount skipped.`);
    report(false);
    process.exit(failures.length ? 1 : 0);
}

const imp = (p) => import(pathToFileURL(join(ROOT, p)).href);
const { solarToLunar } = await imp('backend/src/engine/lunar.js');
const { hourBranchIndex } = await imp('backend/src/engine/hourBranch.js');
const { calculateTuVi } = await imp('backend/src/engine/tuviRules.mjs');
const { normalizeChart } = await imp('backend/src/engine/normalizeChart.js');
const { evaluateCondition } = await imp('backend/src/engine/conditionEval.js');
const { fixedCoverageInputs, interpretationApplicabilityReport } = await imp('backend/scripts/interpretationApplicability.mjs');

// Own evaluator: names and branches are mapped here, zones by branch arithmetic (Tý = 1 ... Hợi = 12).
const STAR = { 'Tử Vi': 'tu_vi', 'Thiên Cơ': 'thien_co', 'Thái Dương': 'thai_duong', 'Vũ Khúc': 'vu_khuc', 'Thiên Đồng': 'thien_dong',
    'Liêm Trinh': 'liem_trinh', 'Thiên Phủ': 'thien_phu', 'Thái Âm': 'thai_am', 'Tham Lang': 'tham_lang', 'Cự Môn': 'cu_mon',
    'Thiên Tướng': 'thien_tuong', 'Thiên Lương': 'thien_luong', 'Thất Sát': 'that_sat', 'Phá Quân': 'pha_quan', 'Thiên Mã': 'thien_ma',
    'Hóa Lộc': 'hoa_loc', 'Hóa Quyền': 'hoa_quyen', 'Hóa Khoa': 'hoa_khoa', 'Hóa Kỵ': 'hoa_ky', 'Đại Hao': 'dai_hao', 'Tiểu Hao': 'tieu_hao',
    'Thiên Không': 'thien_khong', 'Địa Không': 'dia_khong', 'Địa Kiếp': 'dia_kiep', 'Lộc Tồn': 'loc_ton', 'Tả Phù': 'ta_phu',
    'Hữu Bật': 'huu_bat', 'Văn Xương': 'van_xuong', 'Văn Khúc': 'van_khuc', 'Thiên Khôi': 'thien_khoi', 'Thiên Việt': 'thien_viet',
    'Kình Dương': 'kinh_duong', 'Đà La': 'da_la', 'Hỏa Tinh': 'hoa_tinh', 'Linh Tinh': 'linh_tinh' };
const BRANCH = { 'Tý': 1, 'Sửu': 2, 'Dần': 3, 'Mão': 4, 'Thìn': 5, 'Tỵ': 6, 'Ngọ': 7, 'Mùi': 8, 'Thân': 9, 'Dậu': 10, 'Tuất': 11, 'Hợi': 12 };
const step = (b, k) => ((b - 1 + k + 120) % 12) + 1;
const id = (name) => { if (!STAR[name]) throw new Error(`unmapped star ${name}`); return STAR[name]; };
function own(e, ch) {
    if (e.op === 'and') return e.items.every((x) => own(x, ch));
    if (e.op === 'or') return e.items.some((x) => own(x, ch));
    if (e.op === 'not') return !own(e.item, ch);
    const b = ch.fn[e.target];
    if (e.op === 'branch') return e.branches.map((n) => BRANCH[n]).includes(b);
    const at = (branch, star) => ch.at[branch].has(id(star));
    if (e.op === 'star_present') return at(b, e.star);
    if (e.op === 'same_palace') return e.stars.every((s) => at(b, s));
    if (e.op === 'tam_phuong_tu_chinh') return e.stars.every((s) => [b, step(b, 4), step(b, -4), step(b, 6)].some((x) => at(x, s)));
    if (e.op === 'flank_split') {
        const [p, q] = [step(b, -1), step(b, 1)];
        return (at(p, e.stars[0]) && at(q, e.stars[1])) || (at(p, e.stars[1]) && at(q, e.stars[0]));
    }
    throw new Error(`operator ${e.op} not handled`);
}
let disagreements = 0;
function ev(tree, chart, ch) {
    const mine = own(tree, ch);
    const status = evaluateCondition(tree, chart).status;
    if (!['satisfied', 'not_satisfied'].includes(status) || (status === 'satisfied') !== mine) disagreements++;
    return mine;
}

const inputs = fixedCoverageInputs();
const base = interpretationApplicabilityReport();
const before = base.chartMatches.map((r) => r.eligibleClaimIds.length > 0);
const hit = (i, claimId) => base.chartMatches[i].eligibleClaimIds.includes(claimId);
const charts = inputs.map((input) => {
    const l = solarToLunar(input.day, input.month, input.year);
    const chart = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
    if (!chart.ok) throw new Error('fixed chart unavailable');
    const ch = { fn: {}, at: {} };
    for (const p of chart.palaces) { ch.fn[p.functionId] = p.branchId; ch.at[p.branchId] = new Set(p.stars.map((s) => s.starId)); }
    return { chart, ch };
});

const out = { cohortInputSha256: sha(JSON.stringify(inputs)), charts: inputs.length, currentEligibleCharts: before.filter(Boolean).length,
    currentClaims: base.summary.approvedExecutableClaims, currentPalaces: base.summary.palacesWithApprovedClaims, candidates: {} };
const unions = {};
const add = (k, i) => (unions[k] ||= new Set()).add(i);
for (const c of doc.candidates) {
    let r;
    if (c.conditionTree) {
        r = { positive: 0, negative: 0, rawGainVsCurrent: 0, exclusionHits: 0, gainVsCurrent: 0 };
        if (c.sameDirectionTail) r.sameDirectionTailHits = 0;
        if (c.variants) r.variants = Object.fromEntries(c.variants.map((v) => [v.id, { positive: 0, gainVsCurrent: 0 }]));
        if (c.structuralCheck) r.structuralCheck = { id: c.structuralCheck.id, positivesSatisfying: 0 };
        if (c.overlapClaims) r.overlapClaims = Object.fromEntries(c.overlapClaims.map((x) => [x, 0]));
        charts.forEach(({ chart, ch }, i) => {
            for (const v of c.variants || []) if (ev(v.conditionTree, chart, ch)) { r.variants[v.id].positive++; if (!before[i]) r.variants[v.id].gainVsCurrent++; }
            if (!ev(c.conditionTree, chart, ch)) { r.negative++; return; }
            r.positive++;
            const excl = c.exclusionTree ? ev(c.exclusionTree, chart, ch) : false;
            if (excl) r.exclusionHits++;
            if (c.sameDirectionTail && ev(c.sameDirectionTail, chart, ch)) r.sameDirectionTailHits++;
            if (c.structuralCheck && ev(c.structuralCheck.conditionTree, chart, ch)) r.structuralCheck.positivesSatisfying++;
            for (const x of c.overlapClaims || []) if (hit(i, x)) r.overlapClaims[x]++;
            if (!before[i]) {
                r.rawGainVsCurrent++;
                if (!excl) { r.gainVsCurrent++; add(c.classification, i); add(`${c.palace}:${c.classification}`, i); add('ANY', i); }
            }
        });
    }
    if (c.withinClaim) {
        const w = { claimId: c.withinClaim, claimHits: 0, modifierHitsWithinClaim: Object.fromEntries(c.modifiers.map((m) => [m.id, 0])) };
        charts.forEach(({ chart, ch }, i) => {
            if (!hit(i, c.withinClaim)) return;
            w.claimHits++;
            for (const m of c.modifiers) if (ev(m.conditionTree, chart, ch)) w.modifierHitsWithinClaim[m.id]++;
        });
        r = { ...(r || {}), withinClaim: w, gainVsCurrent: 0 };
    }
    if (c.perClaim) {
        const rows = c.perClaim.map((p) => ({ claimId: p.claimId, claimHits: 0, conditionHits: 0 }));
        charts.forEach(({ chart, ch }, i) => c.perClaim.forEach((p, k) => {
            if (!hit(i, p.claimId)) return;
            rows[k].claimHits++;
            if (ev(p.conditionTree, chart, ch)) rows[k].conditionHits++;
        }));
        r = { perClaim: rows, gainVsCurrent: 0 };
    }
    if (r) out.candidates[c.candidateId] = r;
}
out.unionGainByClass = Object.fromEntries([...doc.classes, 'ANY'].map((k) => [k, unions[k]?.size ?? 0]));
out.unionGainByPalaceAndClass = Object.fromEntries(Object.entries(unions).filter(([k]) => k.includes(':')).map(([k, v]) => [k, v.size]).sort());
check(disagreements === 0, `own evaluator and conditionEval disagree on ${disagreements} evaluations`);

if (PRINT) {
    console.log(JSON.stringify({ compositeLfSha256: composite, fileCount: guarded.length, disagreements, ...out }, null, 1));
    process.exit(failures.length ? 1 : 0);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
check(out.cohortInputSha256 === doc.cohort.inputSha256, 'cohort input digest');
check(out.currentEligibleCharts === doc.cohort.currentEligibleCharts, 'current eligible charts');
check(out.currentClaims === doc.cohort.currentClaims && out.currentPalaces === doc.cohort.currentPalaces, 'current claims/palaces');
check(same(out.unionGainByClass, doc.cohort.unionGainByClass), 'union gain by class');
check(same(out.unionGainByPalaceAndClass, doc.cohort.unionGainByPalaceAndClass), 'union gain by palace and class');
for (const c of doc.candidates) {
    const got = out.candidates[c.candidateId];
    check(same(got, c.reachability), `${c.candidateId}: reachability ${JSON.stringify(got)} != ${JSON.stringify(c.reachability)}`);
}
report(true);
process.exit(failures.length ? 1 : 0);

function report(engine) {
    console.log(JSON.stringify({ candidatesChecked: doc.candidates.length, locatorsChecked, guardedFiles: guarded.length,
        compositeLfSha256: composite, engineRecount: engine, evaluatorDisagreements: engine ? disagreements : null, failures }, null, 1));
}
