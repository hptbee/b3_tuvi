// One-off, read-only benchmark of the cross-registry (Wave 1 + Wave 2) evaluation. Not a test, not wired into any suite, writes nothing.
//   node --expose-gc scripts/benchCrossWave.mjs [--charts=1,10,100] [--cohort] [--witnesses] [--no-registry-evidence]
// Reports what it actually measured: registry initialisation, per-chart latency, heap/RSS watermarks, compact and full evidence sizes and,
// with --witnesses, the cross-registry == per-registry check over every distinct ENGINE_CAST witness cast. No caching is added; the only
// retained state is the per-chart handle (WeakMap-owned) and the pinned registries.
import {fileURLToPath} from 'node:url';
import {performance, PerformanceObserver} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import {loadP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {buildP2PalaceEvidence} from '../src/knowledge/semantics/interpretationV3/p2Integration.js';
import {prepareV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart, LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {evaluateP2CrossWave, verifyCrossWavePartitionIndependence} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {cohortInputs} from '../test/fixtures/independentContracts.mjs';

const args = new Map(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
const sizes = String(args.get('charts') ?? '1,10,100').split(',').map(Number).filter(n => Number.isInteger(n) && n > 0);
const root = fileURLToPath(new URL('../../', import.meta.url));
const gc = typeof globalThis.gc === 'function' ? () => globalThis.gc() : null;
const mb = bytes => Math.round(bytes / 1048576 * 10) / 10;
const peakRssMb = () => mb(process.resourceUsage().maxRSS * 1024);
const heapMb = () => { gc?.(); return mb(process.memoryUsage().heapUsed); };
const ms = value => Math.round(value * 100) / 100;
const stats = list => {
    const sorted = [...list].sort((a, b) => a - b), at = q => sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * q) - 1)];
    return {n: list.length, meanMs: ms(list.reduce((a, b) => a + b, 0) / list.length), p50Ms: ms(at(0.5)), p95Ms: ms(at(0.95)), maxMs: ms(sorted.at(-1)), totalMs: ms(list.reduce((a, b) => a + b, 0))};
};
const time = fn => { const start = performance.now(), value = fn(); return {value, ms: performance.now() - start}; };
const prepare = input => prepareV3Chart(castLocalChart(input).normalizedChart, {...LOCAL_PROFILE, hourBranch: hourBranchIndex(input.hour)});

const gcStats = {count: 0, totalMs: 0, maxMs: 0, byKind: {}};
const gcObserver = new PerformanceObserver(list => { for (const e of list.getEntries()) { gcStats.count++; gcStats.totalMs += e.duration; gcStats.maxMs = Math.max(gcStats.maxMs, e.duration); const k = e.detail?.kind ?? e.kind; gcStats.byKind[k] = (gcStats.byKind[k] ?? 0) + 1; } });
gcObserver.observe({entryTypes: ['gc']});
const sha = text => createHash('sha256').update(text).digest('hex');
const report = {schema: 'b3.cross-wave-benchmark/1', node: process.version, platform: `${process.platform}-${process.arch}`, gcExposed: !!gc, measured: {}, notMeasured: []};
const heap0 = heapMb();
const init1 = time(() => loadP2Wave1(root)), heapAfter1 = heapMb();
const init2 = time(() => loadP2Wave2(root, init1.value)), heapAfter2 = heapMb();
const wave1 = init1.value, wave2 = init2.value;
report.measured.registryInit = {
    wave1: {ms: ms(init1.ms), handles: wave1.handles.length, heapDeltaMb: ms(heapAfter1 - heap0)},
    wave2: {ms: ms(init2.ms), handles: wave2.handles.length, heapDeltaMb: ms(heapAfter2 - heapAfter1)},
    combinedMs: ms(init1.ms + init2.ms), heapAfterInitMb: heapAfter2, peakRssAfterInitMb: peakRssMb(),
    note: 'cold in-process initialisation: pinned-file hashing, JSON parse, compile and prepare of every unit; run once per process, never per chart'};
const registries = [wave1.registry, wave2.registry];
const cohort = cohortInputs(), runs = [];
const plan = [...sizes, ...(args.get('cohort') ? [cohort.length] : [])];
const tick = () => new Promise(resolve => setImmediate(resolve));
// One pass over a fixed input list. The evidence of each chart is hashed and dropped immediately: only a running digest and counters survive.
const runPass = (inputs) => {
    const prepareMs = [], evalMs = [], bytes = [], batches = new Set(), results = {}, running = createHash('sha256');
    let peerEvaluations = 0, liveEdges = 0, componentsMax = 0, heapPeak = mb(process.memoryUsage().heapUsed);
    for (const [i, input] of inputs.entries()) {
        const p = time(() => prepare(input)); if (!p.value.valid) throw Error('chart preparation failed');
        const e = time(() => evaluateP2CrossWave(registries, p.value.handle));
        if (!e.value.valid) throw Error(`cross-wave evaluation failed: ${JSON.stringify(e.value.errors)}`);
        const json = JSON.stringify(e.value);
        // calculationRevision is a per-preparation UUID (it binds evidence to one prepared chart); it is the only field that differs between two
        // preparations of the same input, so it is excluded from the repeatability digest. Everything else must be byte-identical.
        running.update(sha(JSON.stringify({...e.value, calculationRevision: null})));
        prepareMs.push(p.ms); evalMs.push(e.ms); bytes.push(Buffer.byteLength(json)); batches.add(e.value.batches);
        componentsMax = Math.max(componentsMax, e.value.plan.stats.largestComponent);
        for (const u of Object.values(e.value.units)) {
            results[u.result] = (results[u.result] ?? 0) + 1; peerEvaluations += u.peers.length;
            liveEdges += u.peers.filter(x => x.live).length;
        }
        if (i % 25 === 24) heapPeak = Math.max(heapPeak, mb(process.memoryUsage().heapUsed));
    }
    return {prepareMs, evalMs, bytes, batches, results, digest: running.digest('hex'), peerEvaluations, liveEdges, componentsMax, heapPeak};
};
for (const n of [...new Set(plan)]) {
    const inputs = Array.from({length: n}, (_, i) => cohort[(i * Math.max(1, Math.floor(cohort.length / n))) % cohort.length]);
    const heapBefore = heapMb(), gcBefore = {count: gcStats.count, totalMs: gcStats.totalMs};
    const first = runPass(inputs);
    const heapAfter = heapMb();
    const second = runPass(inputs); // deterministic repeatability: same inputs, same process, hashes must be identical
    await tick();
    const sum = list => list.reduce((a, b) => a + b, 0);
    runs.push({charts: n, prepare: stats(first.prepareMs), crossWaveEvaluate: stats(first.evalMs), crossWaveEvaluateSecondPass: stats(second.evalMs),
        coldFirstChartMs: ms(first.evalMs[0]),
        compactEvidenceBytes: {mean: Math.round(sum(first.bytes) / n), max: Math.max(...first.bytes), totalNotRetained: sum(first.bytes)},
        batchesPerChart: [...first.batches], largestComponent: first.componentsMax, peerEvaluations: first.peerEvaluations, peerEvaluationsPerChart: Math.round(first.peerEvaluations / n * 10) / 10,
        liveCrossWaveRelationsEvaluated: first.liveEdges, resultCounts: first.results,
        cohortDigest: first.digest, repeatDigest: second.digest, repeatable: first.digest === second.digest && JSON.stringify(first.results) === JSON.stringify(second.results),
        gcDuringRun: {count: gcStats.count - gcBefore.count, totalMs: ms(gcStats.totalMs - gcBefore.totalMs)},
        heapBeforeMb: heapBefore, heapPeakSampledMb: first.heapPeak, heapAfterGcMb: heapAfter, heapGrowthAfterGcMb: ms(heapAfter - heapBefore), peakRssMb: peakRssMb()});
}
report.measured.perChart = runs;
if (!args.get('no-registry-evidence')) {
    // Existing per-registry evidence envelope (the pre-existing path): size and latency for one chart; limits are 8 MiB (Wave 1) and 16 MiB (Wave 2).
    const chart = prepare(cohort[0]).handle, sized = {};
    for (const [name, wave] of [['wave1', wave1], ['wave2', wave2]]) {
        const t = time(() => buildP2PalaceEvidence(wave.registry, chart));
        sized[name] = {ms: ms(t.ms), bytes: Buffer.byteLength(JSON.stringify(t.value)), units: Object.keys(t.value.units).length};
    }
    report.measured.fullRegistryEvidenceOneChart = sized;
}
if (args.get('witnesses')) {
    const casts = new Map();
    for (const w of [wave1, wave2]) for (const c of w.sources.contexts) for (const u of c.packet.units) for (const x of u.witnesses) casts.set(JSON.stringify(x.cast), x.cast);
    const sorted = [...casts.keys()].sort().map(k => casts.get(k)), differences = [], times = [];
    for (const cast of sorted) {
        const chart = prepare(cast).handle, t = time(() => verifyCrossWavePartitionIndependence(registries, chart));
        times.push(t.ms);
        if (!t.value.valid || !t.value.equal) differences.push({cast, valid: t.value.valid, differences: t.value.differences.slice(0, 3)});
    }
    report.measured.witnessPartitionIndependence = {distinctCasts: sorted.length, equalOnAll: differences.length === 0, differences, verifyPerCast: stats(times),
        note: 'every distinct ENGINE_CAST cast of the 386 Wave 1 + 1,051 Wave 2 witnesses; each cast evaluated per registry and cross-registry over 610 units'};
}
report.measured.cache = {implemented: false, note: 'no result cache exists (nothing is unbounded); each call re-plans the relation components and re-evaluates. Effectiveness is therefore observable only as the cold first-chart versus warm median in perChart[].coldFirstChartMs vs crossWaveEvaluate.p50Ms (JIT warm-up), not as hit rate'};
await tick();
report.measured.gc = {count: gcStats.count, totalMs: ms(gcStats.totalMs), maxPauseMs: ms(gcStats.maxMs), byKind: gcStats.byKind, observer: 'PerformanceObserver(gc)'};
report.measured.finalPeakRssMb = peakRssMb();
if (!gc) report.notMeasured.push('retained heap after GC (run with --expose-gc); heap figures are raw heapUsed');
report.notMeasured.push('wall-clock under production load, HTTP/serialisation cost (no route exists), multi-process concurrency, Windows-vs-Linux differences');
console.log(JSON.stringify(report, null, 2));
