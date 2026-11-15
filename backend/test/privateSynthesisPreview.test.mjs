// Private preview integration of the M6 released synthesis (docs/engineering/M6_M7_PRIVATE_PREVIEW_INTEGRATION.md).
// Engineering controls only: fake worker objects stand in for worker threads, so no V3 release runtime (~1 GB / ~24 s)
// is loaded. The cast-divergence control injects a runtime cast; it asserts no interpretation and no release state.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { fileURLToPath } from 'node:url';
import { startLocalPreview, superviseSynthesisWorker } from '../src/knowledge/semantics/interpretationV3/preview/transport.js';
import { createReleasedSynthesisPreview, RELEASED_SYNTHESIS_PREVIEW_VERSION } from '../src/knowledge/semantics/interpretationV3/preview/releasedSynthesis.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';

const root = fileURLToPath(new URL('../../', import.meta.url));

/** Worker-like fake: EventEmitter plus postMessage/terminate. terminate() emits 'exit' like a real worker. */
function fakeWorker({ onPost } = {}) {
    const w = new EventEmitter();
    w.posted = []; w.terminated = 0;
    w.postMessage = (m) => { w.posted.push(m); onPost?.(w, m); };
    w.terminate = async () => { w.terminated += 1; if (w.terminated === 1) w.emit('exit', 1); return 1; };
    return w;
}

test('supervisor: ready worker becomes ready; close terminates it', async () => {
    const spawned = [];
    const sup = superviseSynthesisWorker({ spawn: () => { const w = fakeWorker(); spawned.push(w); return w; }, startupTimeoutMs: 1000 });
    assert.equal(sup.state.status, 'warming');
    spawned[0].emit('message', { ready: true, executorWarm: true });
    assert.equal(sup.state.status, 'ready');
    await sup.close();
    assert.equal(sup.state.status, 'failed');
    assert.equal(spawned[0].terminated, 1);
    assert.equal(spawned.length, 1, 'close never respawns');
});

test('supervisor: bounded single restart, then UNAVAILABLE (failed) for good', async () => {
    const spawned = [];
    const sup = superviseSynthesisWorker({ spawn: () => { const w = fakeWorker(); spawned.push(w); return w; }, startupTimeoutMs: 1000, maxRestarts: 1 });
    spawned[0].emit('message', { ready: false }); // startup failure
    assert.equal(spawned.length, 2, 'one replacement');
    assert.equal(spawned[0].terminated >= 1, true, 'lost worker terminated');
    assert.equal(sup.state.status, 'warming');
    assert.equal(sup.state.restarts, 1);
    spawned[1].emit('exit', 1); // replacement lost too
    assert.equal(sup.state.status, 'failed');
    assert.equal(spawned.length, 2, 'cap reached: no further spawn');
    sup.lost(); // e.g. a request timeout after the cap
    assert.equal(sup.state.status, 'failed');
    assert.equal(spawned.length, 2);
    await sup.close();
});

test('supervisor: startup timeout and request-timeout loss both count against the cap', async () => {
    const spawned = [];
    let markReplaced;
    const replaced = new Promise((resolve) => { markReplaced = resolve; });
    const sup = superviseSynthesisWorker({
        spawn: () => {
            const w = fakeWorker();
            spawned.push(w);
            if (spawned.length === 2) markReplaced();
            return w;
        },
        startupTimeoutMs: 50,
        maxRestarts: 1,
    });
    await replaced; // first startup times out → replaced before second startup can time out
    assert.equal(spawned.length, 2);
    spawned[1].emit('message', { ready: true });
    assert.equal(sup.state.status, 'ready');
    sup.lost(); // request timeout
    assert.equal(sup.state.status, 'failed');
    assert.equal(spawned[1].terminated >= 1, true);
    assert.equal(spawned.length, 2);
    await sup.close();
});

test('supervisor: events of a replaced worker are ignored', async () => {
    const spawned = [];
    const sup = superviseSynthesisWorker({ spawn: () => { const w = fakeWorker(); spawned.push(w); return w; }, startupTimeoutMs: 1000, maxRestarts: 1 });
    const [old] = spawned;
    old.emit('error', Error('boom')); // lost → replacement spawned
    assert.equal(spawned.length, 2);
    old.emit('message', { ready: true }); // stale ready must not mark ready
    assert.equal(sup.state.status, 'warming');
    spawned[1].emit('message', { ready: true });
    assert.equal(sup.state.status, 'ready');
    old.emit('exit', 1); old.emit('error', Error('late')); // stale exit/error must not consume the restart budget or fail
    assert.equal(sup.state.status, 'ready');
    assert.equal(sup.state.worker, spawned[1]);
    await sup.close();
});

test('startLocalPreview: shared-worker startup failure leaves no synthesis worker and terminates the shared worker', async () => {
    const shared = fakeWorker();
    let supervised = 0;
    const pending = startLocalPreview(root, { synthesis: true, createWorker: () => { setImmediate(() => shared.emit('message', { ready: false })); return shared; },
        superviseSynthesis: () => { supervised += 1; return { state: { status: 'ready', worker: fakeWorker() }, lost() {}, close: async () => {} }; } });
    await assert.rejects(pending, /PREVIEW_STARTUP_FAILED/);
    assert.equal(supervised, 0, 'synthesis supervisor never started on a startup failure path');
    assert.ok(shared.terminated >= 1, 'shared worker terminated');
});

async function withPreview(options, run) {
    const shared = fakeWorker({ onPost: (w) => setImmediate(() => w.emit('message', { ok: true, value: { shared: true } })) });
    const service = await startLocalPreview(root, { ...options, createWorker: () => { setImmediate(() => shared.emit('message', { ready: true })); return shared; } });
    try { await run(service, shared); } finally { await service.close(); }
}
const post = (service, body) => fetch(service.url, { method: 'POST', headers: { authorization: `Bearer ${service.token}`, 'content-type': 'application/json' }, body: JSON.stringify(body) });
const synthesisBody = { selection: { kind: 'released-synthesis', chartId: 'c1' }, input: {}, profile: {}, chartDigest: '0'.repeat(64) };

test('startLocalPreview: synthesis is opt-in; without it a synthesis request is UNAVAILABLE and nothing reaches the shared worker', async () => {
    let supervised = 0;
    await withPreview({ superviseSynthesis: () => { supervised += 1; throw Error('must not start'); } }, async (service, shared) => {
        const response = await post(service, synthesisBody);
        assert.equal(response.status, 503);
        assert.deepEqual(await response.json(), { error: 'RELEASED_SYNTHESIS_UNAVAILABLE' });
        assert.equal(shared.posted.length, 0);
    });
    assert.equal(supervised, 0);
});

test('startLocalPreview: warming and failed synthesis states give honest codes; ready routes to the synthesis worker only', async () => {
    const synthWorker = fakeWorker({ onPost: (w) => setImmediate(() => w.emit('message', { ok: true, value: { synthesis: true } })) });
    const sup = { state: { status: 'warming', worker: null }, lost() { sup.state.status = 'failed'; }, close: async () => {} };
    await withPreview({ synthesis: true, superviseSynthesis: () => sup }, async (service, shared) => {
        let response = await post(service, synthesisBody);
        assert.equal(response.status, 503); assert.deepEqual(await response.json(), { error: 'RELEASED_SYNTHESIS_WARMING' });
        sup.state = { status: 'ready', worker: synthWorker };
        response = await post(service, synthesisBody);
        assert.equal(response.status, 200); assert.deepEqual(await response.json(), { synthesis: true });
        assert.equal(synthWorker.posted.length, 1); assert.equal(shared.posted.length, 0);
        sup.state = { status: 'failed', worker: null };
        response = await post(service, synthesisBody);
        assert.equal(response.status, 503); assert.deepEqual(await response.json(), { error: 'RELEASED_SYNTHESIS_UNAVAILABLE' });
    });
});

// --- Request binding and cast-divergence refusal (preview/releasedSynthesis.js) ---------------------------------
const INPUT = { day: 15, month: 6, year: 1990, hour: 10, gender: 1 };
const digest = chartDigest(castLocalChart(INPUT).normalizedChart);
const request = (over = {}) => ({ selection: { kind: 'released-synthesis', chartId: 'c1' }, input: INPUT, profile: LOCAL_PROFILE, chartDigest: digest, ...over });
const fakeBuild = () => { const calls = []; const fn = async (input) => { calls.push(input); return { schema: 'b3.private-released-synthesis/1', ok: false, code: 'RUNTIME_UNAVAILABLE', audience: 'PRIVATE_INTERNAL', publication: 'WITHHELD', palaces: [], wholeChart: null }; }; fn.calls = calls; return fn; };

test('envelope echoes the committed digest as natal.revision and passes parsed input only', async () => {
    const build = fakeBuild();
    const dto = await createReleasedSynthesisPreview(request(), build);
    assert.equal(dto.schemaVersion, RELEASED_SYNTHESIS_PREVIEW_VERSION);
    assert.deepEqual(dto.natal, { chartId: `natal:${digest}`, revision: digest });
    assert.deepEqual(build.calls, [INPUT]);
    assert.equal(JSON.stringify(dto).includes('"day"'), false, 'no birth input in the envelope');
});

test('cast divergence between the preview cast and the runtime cast fails closed before synthesis', async () => {
    for (const runtimeCast of [
        (input) => { const cast = normalizedChartCastOf(input); return { ...cast, chart: { ...cast.chart, schoolId: 'other-school' } }; },
        (input) => { const cast = normalizedChartCastOf(input); return { ...cast, chart: { ...cast.chart, palaces: cast.chart.palaces.slice(1) } }; },
        () => null,
        () => ({ chart: { ok: false } }),
    ]) {
        const build = fakeBuild();
        await assert.rejects(createReleasedSynthesisPreview(request(), build, runtimeCast), /RELEASED_SYNTHESIS_CAST_DIVERGENCE/);
        assert.equal(build.calls.length, 0);
    }
});

test('stale digest, foreign profile and extra keys are refused', async () => {
    const build = fakeBuild();
    await assert.rejects(createReleasedSynthesisPreview(request({ chartDigest: 'f'.repeat(64) }), build), /CHART_MISMATCH/);
    await assert.rejects(createReleasedSynthesisPreview(request({ profile: { ...LOCAL_PROFILE, tuHoaTable: 'OTHER' } }), build), /PROFILE_MISMATCH/);
    await assert.rejects(createReleasedSynthesisPreview({ ...request(), extra: 1 }, build), /INVALID_RELEASED_SYNTHESIS_REQUEST/);
    await assert.rejects(createReleasedSynthesisPreview(request({ selection: { kind: 'released-synthesis', chartId: 'c1', units: [] } }), build), /SELECTION/);
    assert.equal(build.calls.length, 0);
});
