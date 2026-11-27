// Bounded, aggregate-only benchmark of the private four-layer pipeline.
// Run once per checkout in a fresh process with node --expose-gc.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { arch, cpus, platform, release } from 'node:os';
import { performance } from 'node:perf_hooks';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const options = Object.fromEntries(process.argv.slice(2).map((arg) => {
    assert.match(arg, /^--(root|label|warmup|rounds)=.+$/, 'Use --root=PATH --label=REV --warmup=N --rounds=N');
    const i = arg.indexOf('=');
    return [arg.slice(2, i), arg.slice(i + 1)];
}));
assert.ok(global.gc, 'Run with node --expose-gc');
const root = resolve(options.root ?? fileURLToPath(new URL('../..', import.meta.url)));
const warmup = Number(options.warmup ?? 1);
const rounds = Number(options.rounds ?? 3);
assert.ok(Number.isInteger(warmup) && warmup >= 0 && warmup <= 10);
assert.ok(Number.isInteger(rounds) && rounds >= 1 && rounds <= 30);
const load = (path) => import(pathToFileURL(resolve(root, path)).href);
const [whole, temporal, auditor] = await Promise.all([
    load('backend/private/integrationHub/wholeChartPipeline.js'),
    load('backend/private/integrationHub/temporalPilot.js'),
    load('backend/private/integrationHub/m6m7ConsistencyAuditor.js'),
]);
// Fixed inputs from the pre-961 Wave 12 cohort ensure both revisions see identical data.
const cases = [
    [{ year: 1982, month: 8, day: 15, hour: 16, gender: 1 }, { year: 2026, month: 6, day: 15 }],
    [{ year: 1992, month: 11, day: 3, hour: 0, gender: -1 }, { year: 2026, month: 6, day: 15 }],
    [{ year: 1982, month: 11, day: 15, hour: 0, gender: 1 }, { year: 2026, month: 6, day: 15 }],
    [{ year: 1996, month: 11, day: 15, hour: 0, gender: 1 }, { year: 2026, month: 6, day: 15 }],
    [{ year: 1984, month: 6, day: 10, hour: 14, gender: 1 }, { year: 2026, month: 6, day: 15 }],
    [{ year: 1990, month: 6, day: 25, hour: 12, gender: -1 }, { year: 2026, month: 6, day: 15 }],
    [{ year: 1988, month: 6, day: 7, hour: 6, gender: 1 }, { year: 2026, month: 2, day: 16 }],
];
const jobs = {
    evaluateWholeChartPipeline: ([input, viewDate]) => whole.evaluateWholeChartPipeline(input, { queryYear: viewDate.year, age: 35 }),
    evaluateTemporalPilotOnChart: ([input, viewDate]) => temporal.evaluateTemporalPilotOnChart(input, { viewDate }),
    auditM6M7ConsistencyOnChart: ([input, viewDate]) => auditor.auditM6M7ConsistencyOnChart(input, { viewDate }),
};
const hash = (result) => createHash('sha256').update(JSON.stringify(result)).digest('hex');
const round = (n) => Math.round(n * 1000) / 1000;
const mem = () => { global.gc(); return process.memoryUsage().heapUsed; };
const report = {
    schema: 'b3.private-pipeline-benchmark/1',
    revision: options.label ?? (() => { try { return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(); } catch { return 'unknown'; } })(),
    environment: { node: process.version, platform: platform(), osRelease: release(), arch: arch(), cpu: cpus()[0]?.model },
    methodology: { cases: cases.length, warmupRounds: warmup, measuredRounds: rounds,
        cold: 'First invocation per function after module imports; OS and shared module caches are not reset',
        warm: 'Round-robin seven-chart cohort, first-invocation and warmup excluded',
        memory: 'Forced-GC heap checkpoints by cohort; sampled heap is not proof of leak absence',
        digest: 'SHA-256 of complete JSON.stringify output; hashes are generated outside timing' },
    workloads: {},
};
for (const [name, job] of Object.entries(jobs)) {
    const start = performance.now();
    const first = job(cases[0]);
    const coldMs = performance.now() - start;
    assert.equal(first.ok, true, `${name} first evaluation was not successful`);
    const digests = [hash(first)];
    const run = (c, index) => {
        const t = performance.now();
        const result = job(c);
        const elapsed = performance.now() - t;
        assert.equal(result.ok, true, `${name} case ${index + 1} was not successful`);
        const digest = hash(result);
        if (digests[index]) assert.equal(digest, digests[index], `${name} case ${index + 1} changed`);
        else digests[index] = digest;
        return elapsed;
    };
    for (let i = 0; i < warmup; i++) cases.forEach(run);
    const heapBytes = [mem()];
    const samples = [];
    for (let i = 0; i < rounds; i++) {
        cases.forEach((c, index) => samples.push(run(c, index)));
        heapBytes.push(mem());
    }
    const sorted = [...samples].sort((a, b) => a - b);
    const midpoint = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 ? sorted[midpoint] : (sorted[midpoint - 1] + sorted[midpoint]) / 2;
    report.workloads[name] = { firstInvocationMs: round(coldMs), count: samples.length,
        medianMs: round(median), p95Ms: round(sorted[Math.ceil(sorted.length * 0.95) - 1]),
        throughputPerSecond: round(1000 * samples.length / samples.reduce((a, b) => a + b, 0)),
        postGcHeapBytes: heapBytes, outputSha256ByCase: digests };
}
console.log(JSON.stringify(report, null, 2));
