#!/usr/bin/env node
/**
 * Reproducible runtime performance, memory, node-count, and output-parity benchmark
 * for B3 Tu Vi (Phase J1-J3).
 *
 * Usage:
 *   node --v8-pool-size=1 backend/scripts/benchRuntimePerf.mjs
 *   node --v8-pool-size=1 backend/scripts/benchRuntimePerf.mjs --json
 *   node --v8-pool-size=1 backend/scripts/benchRuntimePerf.mjs --out /path/to/before.json
 *   node --v8-pool-size=1 backend/scripts/benchRuntimePerf.mjs --compare /path/to/before.json
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';
import v8 from 'node:v8';
import vm from 'node:vm';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../..');

v8.setFlagsFromString('--expose-gc');
const forceGc = vm.runInNewContext('gc');

function roundMs(n) {
    return Math.round(n * 1000) / 1000;
}

function toMiB(bytes) {
    return Math.round((bytes / (1024 * 1024)) * 100) / 100;
}

function memSnap() {
    const m = process.memoryUsage();
    return {
        heapUsedMiB: toMiB(m.heapUsed),
        heapTotalMiB: toMiB(m.heapTotal),
        rssMiB: toMiB(m.rss),
        externalMiB: toMiB(m.external),
    };
}

function summarizeMs(values) {
    const sorted = [...values].sort((a, b) => a - b);
    const totalMs = roundMs(values.reduce((a, b) => a + b, 0));
    const avgMs = roundMs(totalMs / values.length);
    const p50Ms = sorted[Math.floor(sorted.length * 0.5)];
    const p95Ms = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))];
    return {
        count: values.length,
        totalMs,
        avgMs,
        minMs: sorted[0],
        p50Ms,
        p95Ms,
        maxMs: sorted[sorted.length - 1],
    };
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function countTreeAndDagNodes(root) {
    let treeNodes = 0;
    let uniqueObjects = 0;
    let sharedRefHits = 0;
    let maxDepth = 0;
    const seen = new WeakSet();
    const walkTree = (v, depth) => {
        treeNodes += 1;
        if (depth > maxDepth) maxDepth = depth;
        if (v === null || typeof v !== 'object') return;
        if (seen.has(v)) {
            sharedRefHits += 1;
        } else {
            seen.add(v);
            uniqueObjects += 1;
        }
        if (Array.isArray(v)) {
            for (let i = 0; i < v.length; i += 1) walkTree(v[i], depth + 1);
        } else {
            const keys = Object.keys(v);
            for (let i = 0; i < keys.length; i += 1) walkTree(v[keys[i]], depth + 1);
        }
    };
    const seenUnique = new WeakSet();
    let uniqueNodes = 0;
    const walkUnique = (v) => {
        uniqueNodes += 1;
        if (v === null || typeof v !== 'object') return;
        if (seenUnique.has(v)) return;
        seenUnique.add(v);
        if (Array.isArray(v)) {
            for (let i = 0; i < v.length; i += 1) walkUnique(v[i]);
        } else {
            const keys = Object.keys(v);
            for (let i = 0; i < keys.length; i += 1) walkUnique(v[keys[i]]);
        }
    };
    walkTree(root, 0);
    walkUnique(root);
    return { treeNodes, uniqueNodes, uniqueObjects, sharedRefHits, maxDepth };
}

async function runBenchmark({ verbose = false } = {}) {
    const log = (msg) => { if (verbose) process.stderr.write(`[bench] ${msg}\n`); };
    forceGc();
    const memInitial = memSnap();
    let peakHeapUsed = process.memoryUsage().heapUsed;
    let peakRss = process.memoryUsage().rss;
    const trackPeak = () => {
        const m = process.memoryUsage();
        if (m.heapUsed > peakHeapUsed) peakHeapUsed = m.heapUsed;
        if (m.rss > peakRss) peakRss = m.rss;
    };

    // 1. Cold Startup Measurements
    log('1/6 reading v3-release.v1.json...');
    const tArtifact0 = performance.now();
    const artifactPath = path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json');
    const artifactText = fs.readFileSync(artifactPath, 'utf8');
    const artifactParsed = JSON.parse(artifactText);
    const artifactParseMs = roundMs(performance.now() - tArtifact0);
    const artifactBytes = Buffer.byteLength(artifactText, 'utf8');
    const releasedUnitsCount = artifactParsed.candidates.filter((c) => c.publication === 'released').length;
    log(`   artifact parsed in ${artifactParseMs}ms (${releasedUnitsCount} released)`);

    log('1b/6 importing runtime & hub modules...');
    const tImport0 = performance.now();
    log('   -> buildV3Release.mjs');
    const { readV3Inputs } = await import('./buildV3Release.mjs');
    log(`   -> v3Runtime.js (+${roundMs(performance.now() - tImport0)}ms)`);
    const { defaultV3Release, createV3ReleaseRuntime, loadPublishedDomainAuthority } = await import('../src/knowledge/v3Release/v3Runtime.js');
    log(`   -> v3ChartReadings.js (+${roundMs(performance.now() - tImport0)}ms)`);
    const { releasedChartReadings } = await import('../src/knowledge/v3Release/v3ChartReadings.js');
    log(`   -> supportingStarRelease.js (+${roundMs(performance.now() - tImport0)}ms)`);
    const { defaultSupportingStarRelease } = await import('../src/knowledge/stars/supportingStarRelease.js');
    log(`   -> releasedSynthesis.js (+${roundMs(performance.now() - tImport0)}ms)`);
    const { buildReleasedSynthesis, buildReleasedChartSynthesis } = await import('../src/interpretation/releasedSynthesis.js');
    log(`   -> plainSnapshot/m6Evidence/contextualRoutes (+${roundMs(performance.now() - tImport0)}ms)`);
    const { snapshotData } = await import('../src/knowledge/semantics/plainSnapshot.js');
    const { fingerprintM6Software } = await import('../src/knowledge/semantics/m6Evidence/fingerprint.js');
    const { loadM6Evidence } = await import('../src/knowledge/semantics/m6Evidence/index.js');
    const { normalizedChartCastOf } = await import('../src/routes/contextualRoutes.js');
    log(`   -> integrationHub/index.js (+${roundMs(performance.now() - tImport0)}ms)`);
    const integrationHub = await import('../private/integrationHub/index.js');
    log(`   -> m6m7ConsistencyAuditor.js (+${roundMs(performance.now() - tImport0)}ms)`);
    const { DEFAULT_WAVE12_AUDIT_COHORT } = await import('../private/integrationHub/m6m7ConsistencyAuditor.js');
    const coldModuleImportAndDefaultRuntimeMs = roundMs(performance.now() - tImport0);
    log(`   imported modules in ${coldModuleImportAndDefaultRuntimeMs}ms`);
    trackPeak();

    // Measure standalone cold domain authority & v3 runtime build
    const tAuth0 = performance.now();
    const authCold = loadPublishedDomainAuthority(REPO_ROOT);
    const loadDomainAuthorityColdMs = roundMs(performance.now() - tAuth0);

    const tAuthWarm0 = performance.now();
    const authWarm = loadPublishedDomainAuthority(REPO_ROOT);
    const loadDomainAuthorityWarmMs = roundMs(performance.now() - tAuthWarm0);
    log(`   domainAuthority cold=${loadDomainAuthorityColdMs}ms warm=${loadDomainAuthorityWarmMs}ms`);

    const v3Inputs = readV3Inputs(undefined, REPO_ROOT);
    const tRt0 = performance.now();
    const freshRuntime = createV3ReleaseRuntime(v3Inputs, artifactText, { root: REPO_ROOT });
    const createV3ReleaseRuntimeMs = roundMs(performance.now() - tRt0);
    log(`   createV3ReleaseRuntime=${createV3ReleaseRuntimeMs}ms`);

    const tWarm0 = performance.now();
    const warmOk = defaultV3Release.warm();
    const warmV3RuntimeColdMs = roundMs(performance.now() - tWarm0);

    const tWarm2 = performance.now();
    defaultV3Release.warm();
    const warmV3RuntimeRepeatMs = roundMs(performance.now() - tWarm2);
    log(`   warmV3Runtime cold=${warmV3RuntimeColdMs}ms repeat=${warmV3RuntimeRepeatMs}ms`);

    const tFp0 = performance.now();
    const fp = fingerprintM6Software();
    const fingerprintM6SoftwareMs = roundMs(performance.now() - tFp0);

    const tM6Load0 = performance.now();
    loadM6Evidence();
    const loadM6EvidenceMs = roundMs(performance.now() - tM6Load0);
    log(`   fingerprintM6Software=${fingerprintM6SoftwareMs}ms loadM6Evidence=${loadM6EvidenceMs}ms`);

    trackPeak();
    forceGc();
    const memPostStartup = memSnap();

    const cohort = DEFAULT_WAVE12_AUDIT_COHORT;
    const viewDate = Object.freeze({ day: 15, month: 6, year: 2026 });
    const fullOptInFlags = Object.freeze({
        viewDate,
        includeWave24Reconciliation: true,
        includeTemporalWpqContracts: true,
        includeControlledSynthesisAxes: true,
        includeControlledSynthesisDiagnostic: true,
    });

    // Warmup single pass on chart 0
    log('2/6 warming up single chart...');
    releasedChartReadings(cohort[0].input, defaultV3Release);
    integrationHub.evaluateWholeChartPipeline(cohort[0].input, { viewDate });
    integrationHub.evaluateWholeChartPipeline(cohort[0].input, fullOptInFlags);
    const warmupBridge = integrationHub.buildM6EvidenceBridgeSync(cohort[0].input);
    const sampleSynthesis = warmupBridge.releasedEditorialEnvelope.releasedSynthesis;
    log('   warmup done');

    // 2. Single-chart V3 interpretation latency (full 12-palace chart lookup & interpretIdentified sweep)
    const chartReadingsMs = [];
    const chartReadingsDigests = {};
    let sampleChartReadingsBytes = 0;
    for (const entry of cohort) {
        const t0 = performance.now();
        const res = releasedChartReadings(entry.input, defaultV3Release);
        const dt = roundMs(performance.now() - t0);
        chartReadingsMs.push(dt);
        chartReadingsDigests[entry.caseId] = sha256Canonical(res);
        if (sampleChartReadingsBytes === 0) {
            sampleChartReadingsBytes = Buffer.byteLength(JSON.stringify(res), 'utf8');
        }
    }

    // Full-chart interpretIdentified sweep (all authorized star x palace pairs present on chart 0)
    const cast0 = normalizedChartCastOf({ ...cohort[0].input, name: '' });
    const authSet = new Set(defaultV3Release.authorizedSelections().map((s) => `${s.starId}|${s.palaceId}`));
    const selections0 = [];
    for (const p of cast0.chart.palaces) {
        for (const s of p.stars) {
            if (authSet.has(`${s.starId}|${p.functionId}`)) {
                selections0.push({ starId: s.starId, palaceId: p.functionId });
            }
        }
    }
    const interpretIdentifiedSweepMs = [];
    for (let r = 0; r < 5; r += 1) {
        const t0 = performance.now();
        for (const sel of selections0) {
            defaultV3Release.interpretIdentified(cohort[0].input, sel);
        }
        interpretIdentifiedSweepMs.push(roundMs(performance.now() - t0));
    }

    // 3. buildReleasedSynthesis (async & sync) across 7 cohort charts
    log('3/6 running releasedSynthesis async+sync (7 charts)...');
    const synthAsyncMs = [];
    const synthSyncMs = [];
    const synthDigests = {};
    let sampleSynthesisBytes = 0;
    for (const entry of cohort) {
        const t0 = performance.now();
        const synA = await buildReleasedSynthesis(entry.input);
        synthAsyncMs.push(roundMs(performance.now() - t0));
        synthDigests[entry.caseId] = synA.synthesisDigest;
        if (sampleSynthesisBytes === 0) {
            sampleSynthesisBytes = Buffer.byteLength(JSON.stringify(synA), 'utf8');
        }

        const cast = normalizedChartCastOf({ ...entry.input, name: '' });
        const t1 = performance.now();
        const synS = buildReleasedChartSynthesis(cast.chart, {
            v3Runtime: defaultV3Release,
            supportingRuntime: defaultSupportingStarRelease,
        });
        synthSyncMs.push(roundMs(performance.now() - t1));
        if (synS.synthesisDigest !== synA.synthesisDigest) {
            throw new Error(`SYNTH_PARITY_MISMATCH:${entry.caseId}`);
        }
    }
    trackPeak();

    // 4. Whole-chart pipeline (default-off & full opt-in) across 7 charts
    log('4/6 running evaluateWholeChartPipeline default+optIn (7 charts)...');
    const pipelineDefaultMs = [];
    const pipelineOptInMs = [];
    const pipelineDigests = {};
    let samplePipelineDefaultBytes = 0;
    let samplePipelineOptInBytes = 0;
    for (const entry of cohort) {
        const t0 = performance.now();
        const pDef = integrationHub.evaluateWholeChartPipeline({ ...entry.input }, { viewDate: { ...viewDate } });
        pipelineDefaultMs.push(roundMs(performance.now() - t0));

        const t1 = performance.now();
        const pOpt = integrationHub.evaluateWholeChartPipeline({ ...entry.input }, { ...fullOptInFlags, viewDate: { ...viewDate } });
        pipelineOptInMs.push(roundMs(performance.now() - t1));

        pipelineDigests[entry.caseId] = {
            defaultOff: pDef.provenance.resultDigest,
            optIn: pOpt.provenance.resultDigest,
        };
        if (samplePipelineDefaultBytes === 0) {
            samplePipelineDefaultBytes = Buffer.byteLength(JSON.stringify(pDef), 'utf8');
            samplePipelineOptInBytes = Buffer.byteLength(JSON.stringify(pOpt), 'utf8');
        }
    }
    trackPeak();

    // 5. M6 Evidence Bridge latency & snapshotData node count telemetry
    log('5/6 running buildM6EvidenceBridgeSync + prebuilt + verifyIso (7 charts)...');
    const bridgeSyncMs = [];
    const bridgeWithPrebuiltMs = [];
    const verifyIsoMs = [];
    const bridgeDigests = {};
    let sampleBridgeBytes = 0;
    for (const entry of cohort) {
        const t0 = performance.now();
        const br = integrationHub.buildM6EvidenceBridgeSync({ ...entry.input });
        bridgeSyncMs.push(roundMs(performance.now() - t0));
        bridgeDigests[entry.caseId] = br.bridgeDigest;
        if (sampleBridgeBytes === 0) {
            sampleBridgeBytes = Buffer.byteLength(JSON.stringify(br), 'utf8');
        }

        const syn = br.releasedEditorialEnvelope.releasedSynthesis;
        const t1 = performance.now();
        const brPre = integrationHub.buildM6EvidenceBridgeSync({ ...entry.input }, { releasedSynthesis: syn });
        bridgeWithPrebuiltMs.push(roundMs(performance.now() - t1));
        if (brPre.bridgeDigest !== br.bridgeDigest) {
            throw new Error(`BRIDGE_PREBUILT_PARITY_MISMATCH:${entry.caseId}`);
        }

        const t2 = performance.now();
        const iso = integrationHub.verifyM6EnvelopeIsolation(br);
        verifyIsoMs.push(roundMs(performance.now() - t2));
        if (!iso.isolated) {
            throw new Error(`BRIDGE_ISOLATION_FAILED:${entry.caseId}`);
        }
    }
    trackPeak();

    // Snapshot & DAG/Tree node analysis on sample releasedSynthesis
    const synthesisNodeStats = countTreeAndDagNodes(sampleSynthesis);
    const tSnap0 = performance.now();
    const snapTest = snapshotData(sampleSynthesis, {
        nodes: 16000000, depth: 48, keys: 8192, string: 65536, allowUndefined: true,
    });
    const snapshotReleasedSynthesisMs = roundMs(performance.now() - tSnap0);

    // 6. Concurrent request latency (20 concurrent requests)
    log('6/6 running 20x concurrent requests...');
    const concurrentInputs = Array.from({ length: 20 }, (_, i) => ({ ...cohort[i % cohort.length].input }));

    const tConcV3_0 = performance.now();
    const concV3Results = await Promise.all(
        concurrentInputs.map((inp) => Promise.resolve().then(() => releasedChartReadings(inp, defaultV3Release)))
    );
    const concurrent20ChartReadingsTotalMs = roundMs(performance.now() - tConcV3_0);
    const concurrent20ChartReadingsParityOk = concV3Results.every(
        (r, i) => sha256Canonical(r) === chartReadingsDigests[cohort[i % cohort.length].caseId]
    );

    const tConcPipe_0 = performance.now();
    const concPipeResults = await Promise.all(
        concurrentInputs.map((inp) => Promise.resolve().then(
            () => integrationHub.evaluateWholeChartPipeline(inp, { viewDate: { ...viewDate } })
        ))
    );
    const concurrent20PipelineTotalMs = roundMs(performance.now() - tConcPipe_0);
    const concurrent20PipelineParityOk = concPipeResults.every(
        (r, i) => r.provenance.resultDigest === pipelineDigests[cohort[i % cohort.length].caseId].defaultOff
    );
    trackPeak();

    forceGc();
    const memPostWorkload = memSnap();

    const report = {
        schema: 'b3.runtime-perf-benchmark/1',
        environment: {
            nodeVersion: process.version,
            platform: process.platform,
            arch: process.arch,
            cpuModel: os.cpus()?.[0]?.model ?? 'unknown',
            logicalCores: os.cpus()?.length ?? 0,
        },
        artifact: {
            bytes: artifactBytes,
            mib: toMiB(artifactBytes),
            releasedUnitsCount,
            freshRuntimeReleasedCount: freshRuntime.releasedCount(),
            warmOk,
            authorityLoaded: authCold !== null && authWarm !== null,
            fingerprintFileCount: fp.fileCount,
        },
        startupMs: {
            artifactParseMs,
            coldModuleImportAndDefaultRuntimeMs,
            loadDomainAuthorityColdMs,
            loadDomainAuthorityWarmMs,
            createV3ReleaseRuntimeMs,
            warmV3RuntimeColdMs,
            warmV3RuntimeRepeatMs,
            fingerprintM6SoftwareMs,
            loadM6EvidenceMs,
        },
        latenciesMs: {
            releasedChartReadings7Charts: summarizeMs(chartReadingsMs),
            interpretIdentifiedFullChartSweep: {
                selectionsCount: selections0.length,
                ...summarizeMs(interpretIdentifiedSweepMs),
            },
            buildReleasedSynthesisAsync7Charts: summarizeMs(synthAsyncMs),
            buildReleasedChartSynthesisSync7Charts: summarizeMs(synthSyncMs),
            evaluateWholeChartPipelineDefaultOff7Charts: summarizeMs(pipelineDefaultMs),
            evaluateWholeChartPipelineOptIn7Charts: summarizeMs(pipelineOptInMs),
            buildM6EvidenceBridgeSync7Charts: summarizeMs(bridgeSyncMs),
            buildM6EvidenceBridgePrebuiltSynthesis7Charts: summarizeMs(bridgeWithPrebuiltMs),
            verifyM6EnvelopeIsolation7Charts: summarizeMs(verifyIsoMs),
            snapshotReleasedSynthesisSingleCallMs: snapshotReleasedSynthesisMs,
            concurrent20ChartReadingsTotalMs,
            concurrent20PipelineTotalMs,
        },
        snapshotAnalysis: {
            releasedSynthesis: {
                ...synthesisNodeStats,
                snapshotOk: snapTest.ok,
                treeToUniqueRatio: Math.round((synthesisNodeStats.treeNodes / Math.max(1, synthesisNodeStats.uniqueNodes)) * 100) / 100,
            },
        },
        responseSizesBytes: {
            releasedChartReadings: sampleChartReadingsBytes,
            releasedSynthesis: sampleSynthesisBytes,
            wholeChartPipelineDefaultOff: samplePipelineDefaultBytes,
            wholeChartPipelineOptIn: samplePipelineOptInBytes,
            m6EvidenceBridge: sampleBridgeBytes,
        },
        memoryMiB: {
            initial: memInitial,
            postStartupGc: memPostStartup,
            postWorkloadGc: memPostWorkload,
            peakHeapUsedMiB: toMiB(peakHeapUsed),
            peakRssMiB: toMiB(peakRss),
        },
        correctness: {
            concurrent20ChartReadingsParityOk,
            concurrent20PipelineParityOk,
        },
        parityDigests: {
            chartReadingsDigests,
            synthDigests,
            pipelineDigests,
            bridgeDigests,
        },
    };

    return report;
}

function compareReports(before, after) {
    const parityChecks = {
        chartReadings: JSON.stringify(before.parityDigests.chartReadingsDigests) === JSON.stringify(after.parityDigests.chartReadingsDigests),
        releasedSynthesis: JSON.stringify(before.parityDigests.synthDigests) === JSON.stringify(after.parityDigests.synthDigests),
        wholeChartPipeline: JSON.stringify(before.parityDigests.pipelineDigests) === JSON.stringify(after.parityDigests.pipelineDigests),
        m6EvidenceBridge: JSON.stringify(before.parityDigests.bridgeDigests) === JSON.stringify(after.parityDigests.bridgeDigests),
    };
    const delta = (b, a) => {
        const diff = roundMs(a - b);
        const pct = b > 0 ? Math.round(((a - b) / b) * 1000) / 10 : 0;
        return { before: b, after: a, diff, pctChange: pct };
    };
    return {
        parityChecks,
        allParityBitIdentical: Object.values(parityChecks).every(Boolean),
        metrics: {
            createV3ReleaseRuntimeMs: delta(before.startupMs.createV3ReleaseRuntimeMs, after.startupMs.createV3ReleaseRuntimeMs),
            loadDomainAuthorityWarmMs: delta(before.startupMs.loadDomainAuthorityWarmMs, after.startupMs.loadDomainAuthorityWarmMs),
            warmV3RuntimeColdMs: delta(before.startupMs.warmV3RuntimeColdMs, after.startupMs.warmV3RuntimeColdMs),
            releasedChartReadingsAvgMs: delta(before.latenciesMs.releasedChartReadings7Charts.avgMs, after.latenciesMs.releasedChartReadings7Charts.avgMs),
            interpretIdentifiedSweepAvgMs: delta(before.latenciesMs.interpretIdentifiedFullChartSweep.avgMs, after.latenciesMs.interpretIdentifiedFullChartSweep.avgMs),
            buildReleasedSynthesisAsyncAvgMs: delta(before.latenciesMs.buildReleasedSynthesisAsync7Charts.avgMs, after.latenciesMs.buildReleasedSynthesisAsync7Charts.avgMs),
            buildReleasedChartSynthesisSyncAvgMs: delta(before.latenciesMs.buildReleasedChartSynthesisSync7Charts.avgMs, after.latenciesMs.buildReleasedChartSynthesisSync7Charts.avgMs),
            pipelineDefaultOffAvgMs: delta(before.latenciesMs.evaluateWholeChartPipelineDefaultOff7Charts.avgMs, after.latenciesMs.evaluateWholeChartPipelineDefaultOff7Charts.avgMs),
            pipelineOptInAvgMs: delta(before.latenciesMs.evaluateWholeChartPipelineOptIn7Charts.avgMs, after.latenciesMs.evaluateWholeChartPipelineOptIn7Charts.avgMs),
            m6BridgeSyncAvgMs: delta(before.latenciesMs.buildM6EvidenceBridgeSync7Charts.avgMs, after.latenciesMs.buildM6EvidenceBridgeSync7Charts.avgMs),
            m6BridgePrebuiltAvgMs: delta(before.latenciesMs.buildM6EvidenceBridgePrebuiltSynthesis7Charts.avgMs, after.latenciesMs.buildM6EvidenceBridgePrebuiltSynthesis7Charts.avgMs),
            verifyM6EnvelopeIsolationAvgMs: delta(before.latenciesMs.verifyM6EnvelopeIsolation7Charts.avgMs, after.latenciesMs.verifyM6EnvelopeIsolation7Charts.avgMs),
            snapshotReleasedSynthesisSingleCallMs: delta(before.latenciesMs.snapshotReleasedSynthesisSingleCallMs, after.latenciesMs.snapshotReleasedSynthesisSingleCallMs),
            concurrent20ChartReadingsTotalMs: delta(before.latenciesMs.concurrent20ChartReadingsTotalMs, after.latenciesMs.concurrent20ChartReadingsTotalMs),
            concurrent20PipelineTotalMs: delta(before.latenciesMs.concurrent20PipelineTotalMs, after.latenciesMs.concurrent20PipelineTotalMs),
            postStartupHeapUsedMiB: delta(before.memoryMiB.postStartupGc.heapUsedMiB, after.memoryMiB.postStartupGc.heapUsedMiB),
            peakHeapUsedMiB: delta(before.memoryMiB.peakHeapUsedMiB, after.memoryMiB.peakHeapUsedMiB),
            peakRssMiB: delta(before.memoryMiB.peakRssMiB, after.memoryMiB.peakRssMiB),
        },
    };
}

async function main() {
    const args = process.argv.slice(2);
    const jsonMode = args.includes('--json');
    const verbose = args.includes('--verbose');
    const outIdx = args.indexOf('--out');
    const cmpIdx = args.indexOf('--compare');
    const outPath = outIdx >= 0 ? args[outIdx + 1] : null;
    const cmpPath = cmpIdx >= 0 ? args[cmpIdx + 1] : null;

    const report = await runBenchmark({ verbose });
    if (outPath) {
        fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
        fs.writeFileSync(outPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
    }

    if (cmpPath) {
        const before = JSON.parse(fs.readFileSync(cmpPath, 'utf8'));
        const comparison = compareReports(before, report);
        process.stdout.write(`${JSON.stringify({ report, comparison }, null, 2)}\n`);
        if (!comparison.allParityBitIdentical) {
            process.exitCode = 1;
        }
        return;
    }

    if (jsonMode) {
        process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
        return;
    }

    process.stdout.write([
        `=== B3 Tu Vi Runtime Performance Benchmark ===`,
        `Artifact: ${report.artifact.mib} MiB, ${report.artifact.releasedUnitsCount} released units`,
        `Startup: import+defaultRt=${report.startupMs.coldModuleImportAndDefaultRuntimeMs}ms, createV3Rt=${report.startupMs.createV3ReleaseRuntimeMs}ms, warmRt=${report.startupMs.warmV3RuntimeColdMs}ms, authCold=${report.startupMs.loadDomainAuthorityColdMs}ms, authWarm=${report.startupMs.loadDomainAuthorityWarmMs}ms, fp=${report.startupMs.fingerprintM6SoftwareMs}ms, loadM6=${report.startupMs.loadM6EvidenceMs}ms`,
        `V3 Chart Readings (7 charts): avg=${report.latenciesMs.releasedChartReadings7Charts.avgMs}ms (p95=${report.latenciesMs.releasedChartReadings7Charts.p95Ms}ms)`,
        `V3 interpretIdentified sweep (${report.latenciesMs.interpretIdentifiedFullChartSweep.selectionsCount} sels): avg=${report.latenciesMs.interpretIdentifiedFullChartSweep.avgMs}ms`,
        `Released Synthesis async (7 charts): avg=${report.latenciesMs.buildReleasedSynthesisAsync7Charts.avgMs}ms | sync: avg=${report.latenciesMs.buildReleasedChartSynthesisSync7Charts.avgMs}ms`,
        `Whole-Chart Pipeline (7 charts): defaultOff avg=${report.latenciesMs.evaluateWholeChartPipelineDefaultOff7Charts.avgMs}ms | optIn avg=${report.latenciesMs.evaluateWholeChartPipelineOptIn7Charts.avgMs}ms`,
        `M6 Evidence Bridge (7 charts): sync avg=${report.latenciesMs.buildM6EvidenceBridgeSync7Charts.avgMs}ms | prebuiltSyn avg=${report.latenciesMs.buildM6EvidenceBridgePrebuiltSynthesis7Charts.avgMs}ms | verifyIso avg=${report.latenciesMs.verifyM6EnvelopeIsolation7Charts.avgMs}ms`,
        `snapshotData(releasedSynthesis): ${report.latenciesMs.snapshotReleasedSynthesisSingleCallMs}ms | treeNodes=${report.snapshotAnalysis.releasedSynthesis.treeNodes} vs uniqueNodes=${report.snapshotAnalysis.releasedSynthesis.uniqueNodes} (ratio=${report.snapshotAnalysis.releasedSynthesis.treeToUniqueRatio}x, sharedRefHits=${report.snapshotAnalysis.releasedSynthesis.sharedRefHits})`,
        `Concurrent 20x: chartReadings=${report.latenciesMs.concurrent20ChartReadingsTotalMs}ms (parity=${report.correctness.concurrent20ChartReadingsParityOk}) | pipeline=${report.latenciesMs.concurrent20PipelineTotalMs}ms (parity=${report.correctness.concurrent20PipelineParityOk})`,
        `Memory (MiB): initHeap=${report.memoryMiB.initial.heapUsedMiB}, postStartupHeap=${report.memoryMiB.postStartupGc.heapUsedMiB}, postWorkHeap=${report.memoryMiB.postWorkloadGc.heapUsedMiB}, peakHeap=${report.memoryMiB.peakHeapUsedMiB}, peakRss=${report.memoryMiB.peakRssMiB}`,
    ].join('\n') + '\n');
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
