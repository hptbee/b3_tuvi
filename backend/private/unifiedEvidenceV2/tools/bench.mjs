// Read-only benchmark of the private unified evidence V2. Writes nothing; prints ONE JSON object to stdout. Run from backend/:
//   node --expose-gc private/unifiedEvidenceV2/tools/bench.mjs --charts=1,10,100
// Cold init = loadUnifiedEvidenceV2 wall time. Each batch evaluates the first N charts of one deterministic chart list
// (REF001 first, then a fixed arithmetic walk over year / month / day / hour / gender; inputs castLocalChart rejects are skipped).
// Per chart: prepare, evaluate, project and validate are timed separately; RSS and heap are sampled after every chart.
// Lives in tools/ (not backend/scripts) because the V1 isolation test forbids other scripts from importing private/unifiedEvidence*.
import {performance} from 'node:perf_hooks';
import {castLocalChart, LOCAL_PROFILE} from '../../../src/knowledge/semantics/interpretationV3/natalCast.js';
import {canonicalJson, sha256Hex} from '../../../src/knowledge/stars/starContent.js';
import {loadUnifiedEvidenceV2, prepareUnifiedChartV2, evaluateUnifiedEvidenceV2, projectUnifiedEvidenceV2, validateUnifiedEvidenceV2, UNIFIED_V2_LIMITS} from '../index.js';

const arg = process.argv.find(a => a.startsWith('--charts='));
const sizes = (arg ? arg.slice('--charts='.length) : '1,10,100').split(',').map(Number);
if (!sizes.length || sizes.some(n => !Number.isInteger(n) || n < 1 || n > 10000)) throw Error('--charts must be a comma list of integers in 1..10000');
const h = x => sha256Hex(canonicalJson(x));
const MB = 1024 * 1024, round = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d;
const mem = () => {const m = process.memoryUsage(); return {rss: m.rss, heapUsed: m.heapUsed};};
const gc = () => {if (typeof globalThis.gc === 'function') {globalThis.gc(); globalThis.gc(); return true;} return false;};
const pct = (rows, p) => {const s = [...rows].sort((a, b) => a - b); return round(s[Math.min(s.length - 1, Math.max(0, Math.ceil(p * s.length) - 1))]);};
const stat = rows => ({p50: pct(rows, 0.5), p95: pct(rows, 0.95), min: round(Math.min(...rows)), max: round(Math.max(...rows)), mean: round(rows.reduce((a, b) => a + b, 0) / rows.length)});
const committed = input => {
    const {calendar: _calendar, ...chartCore} = castLocalChart(input).normalizedChart;
    return {input, profile: LOCAL_PROFILE, chartDigest: h({...chartCore, input: {...chartCore.input, name: ''}})};
};

function* inputs() {
    yield {year: 1993, month: 3, day: 10, hour: 12, gender: 1};
    for (let i = 1; ; i++) yield {year: 1950 + ((i * 13) % 70), month: 1 + ((i * 5) % 12), day: 1 + ((i * 11) % 28), hour: (i * 7) % 24, gender: i % 2 ? 1 : -1};
}
const chartList = count => {
    const out = [];
    for (const input of inputs()) {
        if (out.length >= count) break;
        try {out.push(committed(input));} catch {/* input rejected by castLocalChart: skipped */}
    }
    return out;
};

const startedHeap = mem();
const t0 = performance.now();
const source = loadUnifiedEvidenceV2();
const coldInitMs = performance.now() - t0;
const afterLoad = mem();
const gcWorks = gc();
const afterLoadGc = mem();

const report = {tool: 'unifiedEvidenceV2/bench', node: process.version, platform: `${process.platform}-${process.arch}`, gcExposed: gcWorks, limits: {...UNIFIED_V2_LIMITS},
    coldInit: {ms: round(coldInitMs), rssMB: round(afterLoad.rss / MB), heapUsedMB: round(afterLoad.heapUsed / MB), heapUsedAfterGcMB: round(afterLoadGc.heapUsed / MB),
        rssAfterGcMB: round(afterLoadGc.rss / MB), heapBeforeLoadMB: round(startedHeap.heapUsed / MB)}, batches: []};
const all = chartList(Math.max(...sizes));

for (const n of sizes) {
    const charts = all.slice(0, n), phases = {prepare: [], evaluate: [], project: [], validate: [], total: []}, bytes = [], digests = [];
    let invalid = 0, peakRss = 0, peakHeap = 0;
    gc();
    const batchStart = performance.now();
    for (const request of charts) {
        const a = performance.now(), prep = prepareUnifiedChartV2(request);
        if (!prep.valid) throw Error(`prepare failed: ${prep.reasonCodes.join()}`);
        const b = performance.now(), evaluation = evaluateUnifiedEvidenceV2(source, prep.handle);
        const c = performance.now(), dto = projectUnifiedEvidenceV2(evaluation);
        const d = performance.now(), ok = validateUnifiedEvidenceV2(dto, evaluation, source, prep.handle).valid;
        const e = performance.now();
        if (!ok) invalid++;
        phases.prepare.push(b - a); phases.evaluate.push(c - b); phases.project.push(d - c); phases.validate.push(e - d); phases.total.push(e - a);
        digests.push(dto.resultDigest);
        bytes.push(Buffer.byteLength(JSON.stringify(dto), 'utf8'));
        const m = mem(); peakRss = Math.max(peakRss, m.rss); peakHeap = Math.max(peakHeap, m.heapUsed);
    }
    const batchMs = performance.now() - batchStart, after = mem(), afterGc = (gc(), mem());
    report.batches.push({charts: n, batchWallMs: round(batchMs), invalid, phasesMs: Object.fromEntries(Object.entries(phases).map(([k, v]) => [k, stat(v)])),
        memoryMB: {peakRss: round(peakRss / MB), peakHeapUsed: round(peakHeap / MB), rssAfter: round(after.rss / MB), heapUsedAfter: round(after.heapUsed / MB), heapUsedAfterGc: round(afterGc.heapUsed / MB)},
        evidenceBytes: {min: Math.min(...bytes), max: Math.max(...bytes), mean: Math.round(bytes.reduce((x, y) => x + y, 0) / bytes.length)},
        distinctResultDigests: new Set(digests).size, determinismDigest: h(digests)});
}
process.stdout.write(`${JSON.stringify(report, null, 1)}\n`);
