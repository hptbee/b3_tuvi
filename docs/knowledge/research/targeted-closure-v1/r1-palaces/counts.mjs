// R1 missing-palace recount. Read-only: writes nothing, changes no claim, binding or release state.
// Usage (from the repository root): node docs/knowledge/research/targeted-closure-v1/r1-palaces/counts.mjs
//
// Part A (strict): every source locator in CANDIDATES.json is re-hashed from the committed files.
// Part B (drift-guarded): the backend engine/interpretation/knowledge files and the claim registry
// are hashed (CRLF folded to LF). While that composite digest equals the recorded one, the fixed-cohort
// reachability numbers are recomputed and must match exactly. If the digest differs, a warning is
// printed and the script exits 0 without running the engine.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..', '..', '..', '..');
const sha = (data) => createHash('sha256').update(data).digest('hex');
const lf = (buf) => Buffer.from(buf.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
const doc = JSON.parse(readFileSync(join(HERE, 'CANDIDATES.json'), 'utf8'));
const failures = [];
const check = (ok, message) => { if (!ok) failures.push(message); };

// Part A: source locators.
const files = new Map();
const lines = (file) => {
    if (!files.has(file)) {
        const raw = readFileSync(join(ROOT, file));
        files.set(file, { fileSha: sha(raw), lines: raw.toString('utf8').split('\n') });
    }
    return files.get(file);
};
let locators = 0;
for (const c of doc.candidates) {
    for (const loc of [c.locator, ...(c.contextLocators || []), ...(c.counterexamples || []).map(x => x.locator).filter(Boolean)]) {
        const f = lines(loc.file);
        check(f.fileSha === loc.fileSha256, `${c.candidateId}: file digest ${loc.file}`);
        const text = f.lines[loc.line - 1];
        check(typeof text === 'string', `${c.candidateId}: missing line ${loc.file}:${loc.line}`);
        check(sha(Buffer.from(text, 'utf8')) === loc.lineSha256NoLf, `${c.candidateId}: no-LF digest ${loc.file}:${loc.line}`);
        check(sha(Buffer.from(`${text}\n`, 'utf8')) === loc.lfLineSha256, `${c.candidateId}: LF digest ${loc.file}:${loc.line}`);
        check([...text].length === loc.lineChars, `${c.candidateId}: length ${loc.file}:${loc.line}`);
        locators++;
    }
}
for (const r of doc.sectionRanges) {
    const f = lines(r.file);
    check(sha(Buffer.from(`${f.lines.slice(r.from - 1, r.to).join('\n')}\n`, 'utf8')) === r.lfRangeSha256, `range ${r.file}:${r.from}-${r.to}`);
}

// Part B: drift guard over backend reads.
const guard = doc.backendDriftGuard;
const walk = (dir) => readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
});
const guarded = guard.roots.flatMap((p) => statSync(join(ROOT, p)).isDirectory() ? walk(join(ROOT, p)) : [join(ROOT, p)])
    .map((p) => relative(ROOT, p).split('\\').join('/')).sort();
const composite = sha(guarded.map((p) => `${p}\0${sha(lf(readFileSync(join(ROOT, p))))}\n`).join(''));
if (composite !== guard.compositeLfSha256) {
    console.warn(`WARN backend drift: composite ${composite} != recorded ${guard.compositeLfSha256}; reachability recount skipped.`);
    report(false);
    process.exit(failures.length ? 1 : 0);
}

const imp = (p) => import(pathToFileURL(join(ROOT, p)).href);
const { solarToLunar } = await imp('backend/src/engine/lunar.js');
const { hourBranchIndex } = await imp('backend/src/engine/hourBranch.js');
const { calculateTuVi } = await imp('backend/src/engine/tuviRules.mjs');
const { normalizeChart } = await imp('backend/src/engine/normalizeChart.js');
const { fixedCoverageInputs, interpretationApplicabilityReport } = await imp('backend/scripts/interpretationApplicability.mjs');

const CHI = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
const TOMB = new Set(['Thìn', 'Tuất', 'Sửu', 'Mùi']);
const ADVERSE6 = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const inputs = fixedCoverageInputs();
const baseline = interpretationApplicabilityReport();
const before = baseline.chartMatches.map((r) => r.eligibleClaimIds.length > 0);
const got = { cohortInputSha256: sha(JSON.stringify(inputs)), currentEligibleCharts: before.filter(Boolean).length,
    currentClaims: baseline.summary.approvedExecutableClaims, currentPalaces: baseline.summary.palacesWithApprovedClaims,
    palaceWithoutMajorStar: { phu_mau: 0, tu_tuc: 0, tat_ach: 0 }, boundaryHourCharts: 0, candidates: {} };
const measured = doc.candidates.filter((c) => c.measure);
for (const c of measured) got.candidates[c.candidateId] = { positive: 0, negative: 0, gainVsCurrent: 0, adverse6InHost: 0,
    hostBranches: new Set(), genders: new Set(), tombYearPositives: 0, preambleSensitive: 0 };
let unionAny = 0;
const q1s = { kinhPositives: 0, kinhWithLocTonInMenh: 0, kinhWithDaInHuynhDe: 0, kinhAtMaoDau: 0, kinhGiapCanhYear: 0, daAtMaoDau: 0 };
inputs.forEach((input, i) => {
    const l = solarToLunar(input.day, input.month, input.year);
    const chart = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
    if (!chart.ok) throw new Error('fixed chart unavailable');
    const yearChi = CHI[l.chiIndex - 1];
    const all = chart.palaces.flatMap((p) => p.stars);
    const sunOrMoonH = all.some((s) => ['thai_duong', 'thai_am'].includes(s.starId) && s.brightness === 'H');
    const menh = chart.palaces.find((p) => p.functionId === 'menh');
    const menhAdverse = menh.stars.some((s) => ADVERSE6.has(s.starId) || s.starId === 'hoa_ky'
        || (s.category === 'chinh_tinh' && s.brightness === 'H'));
    if (input.hour === 6 || input.hour === 18) got.boundaryHourCharts++;
    for (const fn of Object.keys(got.palaceWithoutMajorStar)) {
        const p = chart.palaces.find((x) => x.functionId === fn);
        if (!p.stars.some((s) => s.category === 'chinh_tinh')) got.palaceWithoutMajorStar[fn]++;
    }
    const P = (fn) => chart.palaces.find((p) => p.functionId === fn);
    const at = (fn, id) => P(fn).stars.some((s) => s.starId === id);
    const maoDau = ['Mão', 'Dậu'].includes(P('phu_mau').branchName);
    if (at('phu_mau', 'da_la') && maoDau) q1s.daAtMaoDau++;
    if (at('phu_mau', 'kinh_duong')) {
        q1s.kinhPositives++;
        if (at('menh', 'loc_ton')) q1s.kinhWithLocTonInMenh++;
        if (at('huynh_de', 'da_la')) q1s.kinhWithDaInHuynhDe++;
        if (maoDau) q1s.kinhAtMaoDau++;
        if (l.canIndex === 0 || l.canIndex === 6) q1s.kinhGiapCanhYear++;
    }
    let any = false;
    for (const c of measured) {
        const row = got.candidates[c.candidateId];
        const host = chart.palaces.find((p) => p.functionId === c.measure.palace);
        const ids = new Set(host.stars.map((s) => s.starId));
        if (!c.measure.anyOfStarIds.some((id) => ids.has(id))) { row.negative++; continue; }
        row.positive++;
        if (c.recommendation === 'PROPOSE_ONLY_AFTER_POLICY_CHANGE') any = true;
        if (!before[i]) row.gainVsCurrent++;
        row.hostBranches.add(host.branchName); row.genders.add(input.gender);
        if (host.stars.some((s) => ADVERSE6.has(s.starId) && !c.measure.anyOfStarIds.includes(s.starId))) row.adverse6InHost++;
        if (TOMB.has(yearChi)) row.tombYearPositives++;
        const pre = c.measure.preambleProperty;
        if ((pre === 'sun_or_moon_H_anywhere' && sunOrMoonH) || (pre === 'menh_major_H_or_adverse' && menhAdverse)
            || pre === 'applies_to_every_positive') row.preambleSensitive++;
    }
    if (any && !before[i]) unionAny++;
});
check(got.cohortInputSha256 === doc.cohort.inputSha256, 'cohort input digest');
check(got.currentEligibleCharts === doc.cohort.currentEligibleCharts, 'current eligible charts');
check(got.currentClaims === doc.cohort.currentClaims && got.currentPalaces === doc.cohort.currentPalaces, 'current claims/palaces');
check(got.boundaryHourCharts === doc.cohort.boundaryHourCharts, 'boundary-hour charts');
check(JSON.stringify(got.palaceWithoutMajorStar) === JSON.stringify(doc.cohort.palaceWithoutMajorStar), 'palaces without major star');
check(unionAny === doc.cohort.hypotheticalGainIfOnlyProposableApproved, 'hypothetical gain');
check(JSON.stringify(q1s) === JSON.stringify(doc.q1StructuralChecks), `R1-PM-Q1 structural checks ${JSON.stringify(q1s)}`);
for (const c of measured) {
    const g = got.candidates[c.candidateId], r = c.reachability;
    for (const key of ['positive', 'negative', 'gainVsCurrent', 'adverse6InHost', 'tombYearPositives', 'preambleSensitive'])
        check(g[key] === r[key], `${c.candidateId}: ${key} ${g[key]} != ${r[key]}`);
    check(g.hostBranches.size === r.reachableHostBranches && g.genders.size === r.genders, `${c.candidateId}: branches/genders`);
}
report(true);
process.exit(failures.length ? 1 : 0);

function report(engine) {
    console.log(JSON.stringify({ locatorsChecked: locators, rangesChecked: doc.sectionRanges.length,
        guardedFiles: guarded.length, compositeLfSha256: composite, engineRecount: engine, failures }, null, 1));
}
