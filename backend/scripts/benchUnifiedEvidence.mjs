// One-off, read-only benchmark of the private unified evidence module. Not a test, not wired into any suite, writes nothing to disk.
//   node --expose-gc scripts/benchUnifiedEvidence.mjs [--charts=1,10,100] [--cohort] [--workers=N] [--batch=25] [--validate-every=25]
// Per chart phases are timed separately: prepareUnifiedChart, evaluateUnifiedEvidence, projectUnifiedEvidence (+ validate on a sample).
// DTOs are hashed and dropped; at most one batch of DTOs is alive. Prints one JSON document.
import os from 'node:os';
import {fileURLToPath} from 'node:url';
import {performance, PerformanceObserver} from 'node:perf_hooks';
import {createHash} from 'node:crypto';
import {Worker, isMainThread, parentPort, workerData} from 'node:worker_threads';
import {loadUnifiedEvidenceSource, prepareUnifiedChart, evaluateUnifiedEvidence, projectUnifiedEvidence, validateUnifiedEvidence, UNIFIED_LIMITS} from '../private/unifiedEvidence/index.js';
import {castLocalChart, LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {cohortInputs} from '../test/fixtures/independentContracts.mjs';

const self = fileURLToPath(import.meta.url);
const gc = typeof globalThis.gc === 'function' ? () => globalThis.gc() : null;
const mb = bytes => Math.round(bytes / 1048576 * 10) / 10;
const peakRssMb = () => mb(process.resourceUsage().maxRSS * 1024);
const heapMb = () => { gc?.(); return mb(process.memoryUsage().heapUsed); };
const ms = v => Math.round(v * 100) / 100;
const sha = text => createHash('sha256').update(text).digest('hex');
const stats = list => {
    if (!list.length) return null;
    const sorted = [...list].sort((a, b) => a - b), at = q => sorted[Math.min(sorted.length - 1, Math.ceil(sorted.length * q) - 1)], sum = list.reduce((a, b) => a + b, 0);
    return {n: list.length, meanMs: ms(sum / list.length), p50Ms: ms(at(0.5)), p95Ms: ms(at(0.95)), maxMs: ms(sorted.at(-1)), totalMs: ms(sum)};
};
const tick = () => new Promise(r => setImmediate(r));
const time = fn => { const s = performance.now(), value = fn(); return {value, ms: performance.now() - s}; };

// Same construction as test/helpers/m6Fixtures.mjs committed().
const canonical = x => x && typeof x === 'object' ? Array.isArray(x) ? x.map(canonical) : Object.fromEntries(Object.keys(x).sort().map(k => [k, canonical(x[k])])) : x;
const digestOf = x => sha(JSON.stringify(canonical(x)));
const committed = input => {
    const {calendar: _calendar, ...chartCore} = castLocalChart(input).normalizedChart;
    return {input, profile: LOCAL_PROFILE, chartDigest: digestOf({...chartCore, input: {...chartCore.input, name: ''}})};
};

// One pass over inputs in bounded batches. The running digest covers every DTO; the DTO itself is dropped at the end of its batch.
function runPass(source, inputs, {batch, validateEvery, indexes = null}) {
    const t = {prepare: [], evaluate: [], project: [], validate: [], total: []}, bytes = [], shas = [], running = createHash('sha256');
    let heapPeak = process.memoryUsage().heapUsed, maxBatchAlive = 0, count = 0;
    for (let start = 0; start < inputs.length; start += batch) {
        let alive = [];
        for (const [j, input] of inputs.slice(start, start + batch).entries()) {
            const i = start + j, request = committed(input);
            const p = time(() => prepareUnifiedChart(request)); if (!p.value.valid) throw Error(`prepare failed: ${p.value.reasonCodes}`);
            const e = time(() => evaluateUnifiedEvidence(source, p.value.handle));
            const d = time(() => projectUnifiedEvidence(e.value));
            const json = JSON.stringify(d.value);
            const digest = sha(json); shas.push(digest); running.update(digest);
            bytes.push(Buffer.byteLength(json));
            t.prepare.push(p.ms); t.evaluate.push(e.ms); t.project.push(d.ms);
            let total = p.ms + e.ms + d.ms;
            if (validateEvery && (indexes ? indexes[i] : i) % validateEvery === 0) {
                const v = time(() => validateUnifiedEvidence(d.value, e.value)); if (!v.value.valid) throw Error('validate returned invalid');
                t.validate.push(v.ms);
            }
            t.total.push(total);
            alive.push(d.value); count++;
            if (count % 5 === 0) heapPeak = Math.max(heapPeak, process.memoryUsage().heapUsed);
        }
        maxBatchAlive = Math.max(maxBatchAlive, alive.length);
        alive = null;
    }
    return {t, bytes, shas, digest: running.digest('hex'), heapPeak: mb(heapPeak), maxBatchAlive};
}

const gcStats = {count: 0, totalMs: 0, maxMs: 0};
const onGc = list => { for (const e of list.getEntries()) { gcStats.count++; gcStats.totalMs += e.duration; gcStats.maxMs = Math.max(gcStats.maxMs, e.duration); } };
const gcObserver = new PerformanceObserver(onGc); gcObserver.observe({entryTypes: ['gc']});
const drainGc = () => { const r = gcObserver.takeRecords(); if (r.length) onGc({getEntries: () => r}); };

if (!isMainThread) {
    // Worker: own source load, disjoint slice. Sends raw per-chart timings back.
    try {
        const load = time(() => loadUnifiedEvidenceSource());
        const compute = time(() => runPass(load.value, workerData.inputs, {batch: workerData.batch, validateEvery: workerData.validateEvery, indexes: workerData.indexes}));
        const r = compute.value;
        await tick(); drainGc();
        parentPort.postMessage({ok: true, loadMs: load.ms, computeMs: compute.ms, t: r.t, bytes: r.bytes, shas: r.shas, digest: r.digest, heapPeak: r.heapPeak, gcCount: gcStats.count, gcMs: gcStats.totalMs});
    } catch (error) { parentPort.postMessage({ok: false, error: String(error?.stack ?? error).slice(0, 600)}); }
} else {
    const args = new Map(process.argv.slice(2).map(a => { const [k, v] = a.replace(/^--/, '').split('='); return [k, v ?? true]; }));
    const sizes = String(args.get('charts') ?? '1,10,100').split(',').map(Number).filter(n => Number.isInteger(n) && n > 0);
    const batch = Number(args.get('batch') ?? 25), workers = Number(args.get('workers') ?? 0), validateEvery = Number(args.get('validate-every') ?? 25);
    const cohort = cohortInputs();
    const plan = [...new Set([...sizes, ...(args.get('cohort') ? [cohort.length] : [])])];
    const cpus = os.cpus();
    const report = {schema: 'b3.unified-evidence-benchmark/1', node: process.version, platform: `${process.platform}-${process.arch}`, gcExposed: !!gc,
        hardware: {cpuModel: cpus[0]?.model, logicalCores: cpus.length, totalRamMb: mb(os.totalmem()), freeRamMbAtStart: mb(os.freemem())},
        flags: {sizes: plan, batch, workers, validateEvery, cohortSize: cohort.length}, ceilingBytes: UNIFIED_LIMITS.bytes, measured: {}, notRun: []};
    const pick = n => Array.from({length: n}, (_, i) => cohort[(i * Math.max(1, Math.floor(cohort.length / n))) % cohort.length]);

    if (plan.length && !workers) {
        const heap0 = heapMb(), load = time(() => loadUnifiedEvidenceSource()), heapAfterLoad = heapMb();
        report.measured.coldLoad = {ms: ms(load.ms), heapBeforeMb: heap0, heapAfterMb: heapAfterLoad, heapDeltaMb: ms(heapAfterLoad - heap0), peakRssMb: peakRssMb()};
        const source = load.value, runs = [];
        for (const n of plan) {
            const inputs = pick(n), heapBefore = heapMb(); await tick(); drainGc(); const gc0 = {...gcStats};
            const first = runPass(source, inputs, {batch, validateEvery});
            await tick(); drainGc(); const gcFirst = {count: gcStats.count - gc0.count, totalMs: gcStats.totalMs - gc0.totalMs, maxMs: gcStats.maxMs};
            const heapAfter = heapMb();
            const second = runPass(source, inputs, {batch, validateEvery});
            const sum = l => l.reduce((a, b) => a + b, 0), mean = Math.round(sum(first.bytes) / n), max = Math.max(...first.bytes);
            runs.push({charts: n, prepare: stats(first.t.prepare), evaluate: stats(first.t.evaluate), project: stats(first.t.project), validateSample: stats(first.t.validate), total: stats(first.t.total),
                coldFirstChartTotalMs: ms(first.t.total[0]), secondPassTotal: stats(second.t.total),
                dtoBytes: {mean, max, ceiling: UNIFIED_LIMITS.bytes, headroomPctAtMax: ms((1 - max / UNIFIED_LIMITS.bytes) * 100)},
                batch: {size: batch, maxDtosAlive: first.maxBatchAlive},
                digest: first.digest, repeatDigest: second.digest, repeatable: first.digest === second.digest,
                gcDuringFirstPass: {count: gcFirst.count, totalMs: ms(gcFirst.totalMs), note: 'natural GCs only (forced gc() calls excluded by taking records before the post-pass gc)'},
                heapBeforeMb: heapBefore, heapPeakSampledMb: first.heapPeak, heapAfterGcMb: heapAfter, heapGrowthAfterGcMb: ms(heapAfter - heapBefore), peakRssMb: peakRssMb()});
        }
        report.measured.perSize = runs;
    }

    if (plan.length && workers) {
        // Single-thread reference (own load, reported separately) for the determinism comparison of the merged worker output.
        const refLoad = time(() => loadUnifiedEvidenceSource()), refSource = refLoad.value, out = [];
        for (const n of plan) {
            const inputs = pick(n), slices = Array.from({length: workers}, () => []), indexes = Array.from({length: workers}, () => []);
            inputs.forEach((x, i) => { slices[i % workers].push(x); indexes[i % workers].push(i); });
            const wall0 = performance.now();
            const results = await Promise.all(slices.map((slice, w) => new Promise(resolve => {
                if (!slice.length) return resolve({ok: true, empty: true, loadMs: 0, computeMs: 0, shas: [], t: {prepare: [], evaluate: [], project: [], validate: [], total: []}, bytes: []});
                try {
                    const worker = new Worker(self, {workerData: {inputs: slice, batch, validateEvery, indexes: indexes[w]}});
                    worker.once('message', resolve);
                    worker.once('error', e => resolve({ok: false, error: String(e?.message ?? e).slice(0, 400)}));
                    worker.once('exit', code => { if (code) resolve({ok: false, error: `worker exit ${code}`}); });
                } catch (e) { resolve({ok: false, error: String(e?.message ?? e).slice(0, 400)}); }
            })));
            const wallMs = performance.now() - wall0, failed = results.filter(r => !r.ok);
            if (failed.length) { out.push({charts: n, workers, status: 'NOT_RUN', reason: failed.map(f => f.error)}); report.notRun.push(`workers=${workers} charts=${n}: ${failed[0].error}`); continue; }
            const merge = k => results.flatMap(r => r.t[k]), bytes = results.flatMap(r => r.bytes);
            const max = Math.max(...bytes);
            // Merge per-chart digests back into INPUT order, then compare with a single-thread pass over the same inputs.
            const merged = createHash('sha256'), byIndex = new Array(n);
            results.forEach((r, w) => r.shas.forEach((d, k) => { byIndex[indexes[w][k]] = d; }));
            if (byIndex.some(d => d === undefined)) throw Error('worker digests do not cover every input');
            byIndex.forEach(d => merged.update(d));
            const reference = runPass(refSource, inputs, {batch, validateEvery: 0}), mergedDigest = merged.digest('hex');
            // Throughput uses post-load compute wall only (slowest worker); load and total wall are reported separately.
            const computeWallMs = Math.max(...results.map(r => r.computeMs));
            out.push({charts: n, workers, computeWallMs: ms(computeWallMs), chartsPerSecCompute: ms(n / (computeWallMs / 1000)),
                totalWallIncludingLoadMs: ms(wallMs), chartsPerSecIncludingLoad: ms(n / (wallMs / 1000)),
                perWorkerLoadMs: results.map(r => ms(r.loadMs)), perWorkerComputeMs: results.map(r => ms(r.computeMs)), perWorkerCharts: slices.map(s => s.length),
                singleThreadReferenceLoadMs: ms(refLoad.ms), mergedDigest, singleThreadDigest: reference.digest, workerDeterminism: mergedDigest === reference.digest,
                prepare: stats(merge('prepare')), evaluate: stats(merge('evaluate')), project: stats(merge('project')), validateSample: stats(merge('validate')), total: stats(merge('total')),
                dtoBytes: {mean: Math.round(bytes.reduce((a, b) => a + b, 0) / bytes.length), max, ceiling: UNIFIED_LIMITS.bytes, headroomPctAtMax: ms((1 - max / UNIFIED_LIMITS.bytes) * 100)},
                perWorkerGc: results.map(r => ({count: r.gcCount, ms: ms(r.gcMs ?? 0)})), perWorkerHeapPeakMb: results.map(r => r.heapPeak),
                processPeakRssMb: peakRssMb()});
        }
        report.measured.workers = out;
    }
    await new Promise(r => setImmediate(r)); drainGc();
    report.measured.gcMainThread = {count: gcStats.count, totalMs: ms(gcStats.totalMs), maxPauseMs: ms(gcStats.maxMs)};
    report.measured.finalPeakRssMb = peakRssMb();
    if (!gc) report.notRun.push('retained heap after GC (run with --expose-gc)');
    console.log(JSON.stringify(report, null, 2));
}
