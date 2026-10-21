// Missing-palace candidate self-check. Read-only: reads committed files only, writes nothing,
// changes no claim, binding, decision or release state.
// Usage (from the repository root): node docs/knowledge/research/missing-palace-candidates-v1/counts.mjs [--print]
//
// Part A (strict): every candidate locator and section range is re-hashed from the committed Juan2 file.
// Part B (drift-guarded): backend engine/interpretation/knowledge files and the claim registry are hashed
// (CRLF folded to LF). While the composite equals the recorded one, fixed-cohort reachability is recomputed
// with the same machinery as backend/scripts/interpretationApplicability.mjs (imported, not modified) and
// must match CANDIDATES.json exactly. On drift a warning is printed and the recount is skipped (exit 0).
// --print emits the recomputed values instead of comparing them.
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

// Part A: locators.
const src = doc.sourceFile;
const raw = readFileSync(join(ROOT, src.path));
const srcLines = raw.toString('utf8').split('\n');
check(sha(raw) === src.fileSha256, `source file digest ${src.path}`);
const computedLocators = {};
for (const c of doc.candidates) {
    const text = srcLines[c.line - 1];
    check(typeof text === 'string', `${c.candidateId}: missing line ${c.line}`);
    const got = { lfLineSha256: sha(Buffer.from(`${text}\n`, 'utf8')), lineChars: [...text].length };
    computedLocators[c.candidateId] = got;
    if (!PRINT) {
        check(got.lfLineSha256 === c.lfLineSha256, `${c.candidateId}: LF digest L${c.line}`);
        check(got.lineChars === c.lineChars, `${c.candidateId}: length L${c.line}`);
    }
}
for (const r of doc.sectionRanges) {
    const d = sha(Buffer.from(`${srcLines.slice(r.from - 1, r.to).join('\n')}\n`, 'utf8'));
    if (!PRINT) check(d === r.lfRangeSha256, `range ${r.palace} ${r.from}-${r.to}`);
    r.computed = d;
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
const { fixedCoverageInputs, interpretationApplicabilityReport } = await imp('backend/scripts/interpretationApplicability.mjs');

const ADVERSE6 = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const inputs = fixedCoverageInputs();
const baseline = interpretationApplicabilityReport();
const before = baseline.chartMatches.map((r) => r.eligibleClaimIds.length > 0);
const measured = doc.candidates.filter((c) => c.measure);
const seenStar = new Set();
const out = { cohortInputSha256: sha(JSON.stringify(inputs)), charts: inputs.length,
    currentEligibleCharts: before.filter(Boolean).length, currentClaims: baseline.summary.approvedExecutableClaims,
    currentPalaces: baseline.summary.palacesWithApprovedClaims, candidates: {}, unionGainByClass: {}, unionGainByPalaceAndClass: {} };
for (const c of measured) out.candidates[c.candidateId] = { positive: 0, negative: 0, gainVsCurrent: 0,
    adverse6CohostInHost: 0, preambleSensitive: 0 };
const unionSets = {};
const addUnion = (key, i) => { (unionSets[key] ||= new Set()).add(i); };
inputs.forEach((input, i) => {
    const l = solarToLunar(input.day, input.month, input.year);
    const chart = normalizeChart({ input: {}, lunarInfo: l, tuviInfo: calculateTuVi(l.canIndex, l.chiIndex,
        l.lunarDay, l.lunarMonth, hourBranchIndex(input.hour), input.gender, l.isLeapMonth) });
    if (!chart.ok) throw new Error('fixed chart unavailable');
    chart.palaces.forEach((p) => p.stars.forEach((s) => seenStar.add(s.starId)));
    const all = chart.palaces.flatMap((p) => p.stars);
    const sunOrMoonH = all.some((s) => ['thai_duong', 'thai_am'].includes(s.starId) && s.brightness === 'H');
    const menh = chart.palaces.find((p) => p.functionId === 'menh');
    const menhLive = menh.stars.some((s) => ADVERSE6.has(s.starId) || s.starId === 'hoa_ky'
        || (s.category === 'chinh_tinh' && s.brightness === 'H'));
    for (const c of measured) {
        const row = out.candidates[c.candidateId];
        const host = chart.palaces.find((p) => p.functionId === c.palace);
        const ids = new Set(host.stars.map((s) => s.starId));
        if (!c.measure.anyOfStarIds.some((id) => ids.has(id))) { row.negative++; continue; }
        row.positive++;
        if (!before[i]) {
            row.gainVsCurrent++;
            addUnion(c.classification, i);
            addUnion(`${c.palace}:${c.classification}`, i);
            addUnion('ANY', i);
        }
        if (host.stars.some((s) => ADVERSE6.has(s.starId) && !c.measure.anyOfStarIds.includes(s.starId))) row.adverse6CohostInHost++;
        const pre = doc.preambles[c.palace].liveProperty;
        if ((pre === 'sun_or_moon_H_anywhere' && sunOrMoonH) || (pre === 'menh_major_H_or_adverse' && menhLive)
            || pre === 'applies_to_every_positive') row.preambleSensitive++;
    }
});
for (const [k, v] of Object.entries(unionSets)) {
    if (k.includes(':')) out.unionGainByPalaceAndClass[k] = v.size; else out.unionGainByClass[k] = v.size;
}
for (const cls of doc.classes) out.unionGainByClass[cls] ??= 0;
for (const c of measured) for (const id of c.measure.anyOfStarIds) check(seenStar.has(id), `${c.candidateId}: starId ${id} never seen in cohort`);

if (PRINT) {
    console.log(JSON.stringify({ compositeLfSha256: composite, fileCount: guarded.length, locators: computedLocators,
        ranges: doc.sectionRanges.map((r) => ({ palace: r.palace, lfRangeSha256: r.computed })), ...out }, null, 1));
    process.exit(failures.length ? 1 : 0);
}
check(out.cohortInputSha256 === doc.cohort.inputSha256, 'cohort input digest');
check(out.currentEligibleCharts === doc.cohort.currentEligibleCharts, 'current eligible charts');
check(out.currentClaims === doc.cohort.currentClaims && out.currentPalaces === doc.cohort.currentPalaces, 'current claims/palaces');
check(JSON.stringify(out.unionGainByClass, Object.keys(out.unionGainByClass).sort())
    === JSON.stringify(doc.cohort.unionGainByClass, Object.keys(doc.cohort.unionGainByClass).sort()), 'union gain by class');
for (const c of measured) {
    const g = out.candidates[c.candidateId];
    for (const key of Object.keys(g)) check(g[key] === c.reachability[key], `${c.candidateId}: ${key} ${g[key]} != ${c.reachability[key]}`);
}
report(true);
process.exit(failures.length ? 1 : 0);

function report(engine) {
    console.log(JSON.stringify({ candidatesChecked: doc.candidates.length, rangesChecked: doc.sectionRanges.length,
        guardedFiles: guarded.length, compositeLfSha256: composite, engineRecount: engine, failures }, null, 1));
}
