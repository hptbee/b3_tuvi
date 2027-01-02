// Phase 5B P0: Performance and Regression Protection against PR #1099 & Integrated Code
// Verifies cold vs warm execution, repeated multi-chart/school-profile cache isolation,
// immutable & mutated-input controls, bounded heap growth, concurrent Promise.all determinism,
// and preservation of authority, source-integrity, and editorial publication gates.
import test from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { execFileSync } from 'node:child_process';

import { readV3Inputs, readV3Text, V3_PATHS } from '../scripts/buildV3Release.mjs';
import { REPO_ROOT } from '../scripts/buildStarRelease.mjs';
import { defaultV3Release, createV3Interpreter, createV3ReleaseRuntime, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { releasedChartReadings } from '../src/knowledge/v3Release/v3ChartReadings.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { evaluateChartFormationLifecycles } from '../src/knowledge/semantics/formationsV3/index.js';
import { evaluateSharedTinhHe60Deep } from '../src/knowledge/semantics/starSystems60/sharedTinhHeRuntime.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateP2CrossWaveCells } from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import { loadPublishedP2Palaces } from '../src/knowledge/semantics/interpretationV3/p2Palaces.js';
import { prepareV3Chart } from '../src/knowledge/semantics/interpretationV3/applicability.js';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { calculationIdentityFromProducer } from '../src/engine/calculationIdentity.js';

const CHARTS = Object.freeze([
    Object.freeze({ day: 15, month: 1, year: 1990, hour: 10, gender: 1, name: '' }),
    Object.freeze({ day: 12, month: 4, year: 1979, hour: 6, gender: -1, name: '' }),
    Object.freeze({ day: 1, month: 5, year: 1986, hour: 6, gender: 1, name: '' }),
    Object.freeze({ day: 21, month: 5, year: 1980, hour: 4, gender: -1, name: '' }),
]);

function assertDeepFrozen(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    assert.equal(Object.isFrozen(value), true, 'expected returned DTO to be deeply frozen');
    for (const v of Object.values(value)) assertDeepFrozen(v, seen);
}

function stablePalaceDigestSummary(readings) {
    return {
        availability: readings.availability,
        palaces: readings.palaces.map((p) => ({
            palaceId: p.palaceId,
            units: p.readings.flatMap((r) => (r.interpretations ?? []).map((u) => `${r.starId}:${u.candidateId}:${u.contentDigest}`)),
        })),
        formations: readings.formations,
        synthesis: readings.synthesis,
    };
}

test('cold vs warm execution and repeated multi-chart evaluation stay fast and deterministic', () => {
    const freshRuntime = createV3ReleaseRuntime(readV3Inputs(), readV3Text(REPO_ROOT, V3_PATHS.artifact));
    const tCold0 = performance.now();
    const coldChart0 = releasedChartReadings(CHARTS[0], freshRuntime);
    const coldMs = performance.now() - tCold0;

    const tWarmBoot0 = performance.now();
    const warmedOk = freshRuntime.warm();
    const warmBootMs = performance.now() - tWarmBoot0;
    assert.equal(warmedOk, true);

    const tWarm0 = performance.now();
    const warmChart0 = releasedChartReadings(CHARTS[0], freshRuntime);
    const warmMs = performance.now() - tWarm0;

    assert.equal(coldChart0.availability, 'released');
    assert.deepEqual(warmChart0, coldChart0);
    assert.ok(warmMs < 1000, `warm releasedChartReadings exceeded budget: ${Math.round(warmMs)}ms`);

    // Default warmed runtime repeated evaluations across multiple charts
    defaultV3Release.warm();
    const tRepeated0 = performance.now();
    const baselines = CHARTS.map((input) => releasedChartReadings({ ...input }, defaultV3Release));
    for (let i = 0; i < 16; i += 1) {
        const idx = i % CHARTS.length;
        const r = releasedChartReadings({ ...CHARTS[idx] }, defaultV3Release);
        assert.deepEqual(r, baselines[idx], `mismatch at iteration ${i} chart ${idx}`);
    }
    const repeatedMs = performance.now() - tRepeated0;
    assert.ok(repeatedMs < 5000, `20 repeated multi-chart evaluations exceeded budget: ${Math.round(repeatedMs)}ms`);
    console.error(JSON.stringify({ phase5bPerf: { coldMs: Math.round(coldMs), warmBootMs: Math.round(warmBootMs), warmMs: Math.round(warmMs), repeated20ChartsMs: Math.round(repeatedMs) } }));
});

test('multi-chart, multi-school-profile, and lifecycle cache isolation prevents cross-chart contamination', () => {
    const summaryA = stablePalaceDigestSummary(releasedChartReadings({ ...CHARTS[0] }, defaultV3Release));
    const summaryB = stablePalaceDigestSummary(releasedChartReadings({ ...CHARTS[1] }, defaultV3Release));
    assert.notDeepEqual(summaryA.palaces, summaryB.palaces);

    // Alternating charts + schoolProfileId on lifecycle & 60 Tinh He must produce zero cross-pollution
    const castA = normalizedChartCastOf({ ...CHARTS[0] }).chart;
    const castB = normalizedChartCastOf({ ...CHARTS[1] }).chart;

    const lifeA_quanshu = evaluateChartFormationLifecycles(castA, { schoolProfileId: 'W1_QUANSHU' });
    const lifeB_trungchau = evaluateChartFormationLifecycles(castB, { schoolProfileId: 'TRUNG_CHAU' });
    const lifeA_quanshu_2 = evaluateChartFormationLifecycles(castA, { schoolProfileId: 'W1_QUANSHU' });
    const lifeB_trungchau_2 = evaluateChartFormationLifecycles(castB, { schoolProfileId: 'TRUNG_CHAU' });

    assert.deepEqual(lifeA_quanshu_2, lifeA_quanshu);
    assert.deepEqual(lifeB_trungchau_2, lifeB_trungchau);

    const AUTHORITY = loadPublishedDomainAuthority(REPO_ROOT);
    const deepA1 = evaluateSharedTinhHe60Deep(CHARTS[0], { authority: AUTHORITY });
    const deepB1 = evaluateSharedTinhHe60Deep(CHARTS[1], { authority: AUTHORITY });
    const deepA2 = evaluateSharedTinhHe60Deep(CHARTS[0], { authority: AUTHORITY });
    assert.deepEqual(deepA2, deepA1);
    assert.equal(deepA1.ok, true);
    assert.notDeepEqual(deepA1, deepB1);
});

test('immutability and mutated caller inputs never poison cached or repeated evaluations', () => {
    const baseline0 = releasedChartReadings({ ...CHARTS[0] }, defaultV3Release);
    assertDeepFrozen(baseline0);

    // Mutate caller input after call, and run a different chart in between
    const mutableInput = { ...CHARTS[0] };
    const firstOut = releasedChartReadings(mutableInput, defaultV3Release);
    assert.deepEqual(firstOut, baseline0);
    mutableInput.year = 2002;
    mutableInput.month = 11;
    mutableInput.hour = 2;
    mutableInput.gender = -1;

    const mutatedOut = releasedChartReadings(mutableInput, defaultV3Release);
    assert.notDeepEqual(stablePalaceDigestSummary(mutatedOut), stablePalaceDigestSummary(baseline0));

    // Re-evaluating original unmutated CHARTS[0] must remain identical to baseline0
    const repeat0 = releasedChartReadings({ ...CHARTS[0] }, defaultV3Release);
    assert.deepEqual(repeat0, baseline0);

    // Hostile getter/Proxy input fails closed cleanly without throwing uncaught error or invoking trap cleanly
    let trapCalls = 0;
    const proxyInput = new Proxy({ ...CHARTS[0] }, {
        get(target, prop, receiver) {
            if (prop === 'year') trapCalls += 1;
            return Reflect.get(target, prop, receiver);
        },
    });
    const proxyRes = releasedChartReadings(proxyInput, defaultV3Release);
    assert.ok(proxyRes.availability === 'released' || proxyRes.availability === 'not_evaluable');
    assert.ok(trapCalls >= 1);
    assert.deepEqual(releasedChartReadings({ ...CHARTS[0] }, defaultV3Release), baseline0);
});

test('authority, source-integrity, and editorial gates remain fail-closed even when live runtime is warm', () => {
    defaultV3Release.warm();
    const warmup = releasedChartReadings({ ...CHARTS[0] }, defaultV3Release);
    assert.equal(warmup.availability, 'released');

    // Empty interpreter remains none_released
    const emptyInterp = createV3Interpreter([]);
    assert.equal(releasedChartReadings({ ...CHARTS[0] }, emptyInterp).availability, 'none_released');

    // Simulated adoption capability remains refused at cross-wave executor boundary even after warm runtime
    const loaded = loadPublishedP2Palaces(REPO_ROOT, { unitSuccessors: true });
    const cast = normalizedChartCastOf({ ...CHARTS[0] });
    const prepared = prepareV3Chart(cast.chart, {
        engineVersion: 'b3-normalized-natal-v1',
        schoolId: DEFAULT_SCHOOL.id,
        calendarConvention: 'b3-vietnamese-utc7/v1',
        brightnessProfile: null,
        tuHoaTable: 'RUNTIME_ENGINE',
        chuMenhBy: DEFAULT_SCHOOL.chuMenhBy,
        hourBranch: hourBranchIndex(CHARTS[0].hour),
        ...calculationIdentityFromProducer(cast.calculationIdentity),
    });
    const simOut = evaluateP2CrossWaveCells(
        [loaded.registry],
        prepared.handle,
        [{ starId: 'thai_am', palaceId: 'huynh_de' }],
        { calendarCertainty: 'COMPUTED', capability: createSimulatedAdoption() },
    );
    assert.equal(simOut.valid, false);
    assert.equal(simOut.state, 'not_evaluable');
});

test('heap memory growth stays bounded and concurrent Promise.all requests match sequential baselines', async () => {
    const seqBaselines = CHARTS.map((c) => releasedChartReadings({ ...c }, defaultV3Release));

    assert.equal(typeof global.gc, 'function', 'retained heap gate requires node --expose-gc');
    global.gc();
    const heapBefore = process.memoryUsage().heapUsed;

    for (let i = 0; i < 40; i += 1) {
        const idx = i % CHARTS.length;
        const r = releasedChartReadings({ ...CHARTS[idx] }, defaultV3Release);
        assert.deepEqual(r, seqBaselines[idx]);
    }
    for (let i = 0; i < 16; i += 1) {
        const c = normalizedChartCastOf({ ...CHARTS[i % CHARTS.length] }).chart;
        const life = evaluateChartFormationLifecycles(c);
        assert.equal(life.ok, true);
    }

    global.gc();
    const heapAfter = process.memoryUsage().heapUsed;
    const heapDeltaMiB = (heapAfter - heapBefore) / (1024 * 1024);
    assert.ok(heapDeltaMiB < 64, `expected bounded heap delta < 64 MiB, got ${heapDeltaMiB.toFixed(2)} MiB`);

    // Concurrent Promise.all determinism across alternating charts
    const concurrentJobs = Array.from({ length: 12 }, (_, i) => Promise.resolve().then(() => {
        const idx = i % CHARTS.length;
        return { idx, readings: releasedChartReadings({ ...CHARTS[idx] }, defaultV3Release) };
    }));
    const concurrentResults = await Promise.all(concurrentJobs);
    for (const item of concurrentResults) {
        assert.deepEqual(item.readings, seqBaselines[item.idx]);
    }
    console.error(JSON.stringify({ phase5bMemoryAndConcurrency: { heapDeltaMiB: Number(heapDeltaMiB.toFixed(2)), concurrentJobs: concurrentResults.length } }));
});

test('defaultV3Release lazy synchronous facade skips eager module-eval work and preserves exact method parity', async () => {
    const tImport0 = performance.now();
    const lazyMod = await import(new URL('../src/knowledge/v3Release/v3Runtime.js?coldLazy=1', import.meta.url));
    const coldImportMs = performance.now() - tImport0;

    assert.ok(coldImportMs < 50, `isolated cold import of v3Runtime.js exceeded 50ms budget: ${coldImportMs.toFixed(2)}ms`);
    assert.equal(Object.isFrozen(lazyMod.defaultV3Release), true, 'defaultV3Release facade must be frozen');
    assert.throws(() => { lazyMod.defaultV3Release.releasedCount = () => 0; }, TypeError, 'overwriting method on frozen facade must throw TypeError');
    assert.throws(() => { lazyMod.defaultV3Release.extraMethod = () => null; }, TypeError, 'adding property on frozen facade must throw TypeError');

    const reference = createV3Interpreter([]);
    const facadeKeys = Object.keys(lazyMod.defaultV3Release);
    const refKeys = Object.keys(reference);
    assert.deepEqual(facadeKeys, refKeys, 'defaultV3Release facade keys must match createV3Interpreter([]) identically');
    for (const key of refKeys) {
        assert.equal(typeof lazyMod.defaultV3Release[key], 'function', `expected ${key} to be a function`);
    }

    const tFirstCall0 = performance.now();
    const count = lazyMod.defaultV3Release.releasedCount();
    const firstCallMs = performance.now() - tFirstCall0;
    assert.equal(count instanceof Promise, false, 'releasedCount() must be synchronous, not a Promise');
    assert.equal(typeof count, 'number');
    assert.equal(count, 1593);
    assert.equal(lazyMod.defaultV3Release.readinessStatus(), 'ready');

    // Fresh subprocess proof: cold ESM import completes without running createV3ReleaseRuntime, then sync call returns 1593.
    const runtimeUrl = new URL('../src/knowledge/v3Release/v3Runtime.js', import.meta.url).href;
    const probe = JSON.parse(execFileSync(process.execPath, [
        '--input-type=module',
        '-e',
        `import { performance } from 'node:perf_hooks';
         const t0 = performance.now();
         const m = await import(${JSON.stringify(runtimeUrl)});
         const importMs = performance.now() - t0;
         const t1 = performance.now();
         const count = m.defaultV3Release.releasedCount();
         const firstCallMs = performance.now() - t1;
         console.log(JSON.stringify({ importMs, firstCallMs, isFrozen: Object.isFrozen(m.defaultV3Release), isPromise: count instanceof Promise, count, readiness: m.defaultV3Release.readinessStatus() }));`,
    ], { encoding: 'utf8' }));
    assert.equal(probe.isFrozen, true);
    assert.equal(probe.isPromise, false);
    assert.equal(probe.count, 1593);
    assert.equal(probe.readiness, 'ready');
    assert.ok(probe.importMs < 5000, `fresh subprocess import of v3Runtime.js exceeded 5000ms: ${Math.round(probe.importMs)}ms`);
    assert.ok(probe.firstCallMs > probe.importMs, `expected lazy initialization cost on first call (${Math.round(probe.firstCallMs)}ms) rather than import (${Math.round(probe.importMs)}ms)`);

    console.error(JSON.stringify({
        phase5bLazyDefaultV3Release: {
            inProcessColdImportMs: Number(coldImportMs.toFixed(2)),
            inProcessFirstCallMs: Math.round(firstCallMs),
            subprocessImportMs: Math.round(probe.importMs),
            subprocessFirstCallMs: Math.round(probe.firstCallMs),
        },
    }));
});
