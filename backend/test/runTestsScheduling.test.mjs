import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { orderByDuration, loadDurations, runPool, DURATIONS_PATH, unitTests, integrationTests } from '../scripts/runTests.mjs';
import { createExecutionEvidence, validateExecutionEvidence } from '../scripts/testExecutionEvidence.mjs';

const registry = [...unitTests, ...integrationTests];
const sorted = (list) => [...list].sort();

test('ordering is a permutation: no file added, dropped or duplicated, duplicates keep their occurrences', () => {
    const list = ['a', 'b', 'c', 'd', 'a'];
    const ordered = orderByDuration(list, { a: 5, b: 50, c: 1 });
    assert.deepEqual(sorted(ordered), sorted(list));
    const real = orderByDuration(registry, loadDurations());
    assert.equal(real.length, registry.length);
    assert.deepEqual(sorted(real), sorted(registry));
});

test('longest measured file first; ties and unmeasured files keep registry order; unmeasured run before measured', () => {
    assert.deepEqual(orderByDuration(['a', 'b', 'c', 'd', 'e'], { a: 5, c: 50, d: 5 }), ['b', 'e', 'c', 'a', 'd']);
    assert.deepEqual(orderByDuration(['x', 'y', 'z'], {}), ['x', 'y', 'z']);
});

test('deterministic: the same inputs always give the same order and the input is not mutated', () => {
    const list = ['a', 'b', 'c'];
    const copy = [...list];
    const first = orderByDuration(list, { c: 9, a: 9 });
    assert.deepEqual(orderByDuration(list, { c: 9, a: 9 }), first);
    assert.deepEqual(list, copy);
});

test('missing, malformed, wrong-schema or hostile manifests degrade to registry order, never throw', () => {
    const dir = mkdtempSync(join(tmpdir(), 'b3-dur-'));
    try {
        const write = (name, text) => { const file = join(dir, name); writeFileSync(file, text); return file; };
        assert.deepEqual(loadDurations(join(dir, 'absent.json')), {});
        assert.deepEqual(loadDurations(write('bad.json', '{not json')), {});
        assert.deepEqual(loadDurations(write('schema.json', JSON.stringify({ schema: 'other', files: { a: 1 } }))), {});
        assert.deepEqual(loadDurations(write('files.json', JSON.stringify({ schema: 'b3.test-durations/1', files: null }))), {});
        assert.deepEqual(loadDurations(write('values.json', JSON.stringify({ schema: 'b3.test-durations/1', files: { a: 'x', b: -1, c: 3, d: null } }))), { c: 3 });
        // Windows checkout: CRLF line endings parse identically.
        const lf = JSON.stringify({ schema: 'b3.test-durations/1', files: { a: 7 } }, null, 2);
        assert.deepEqual(loadDurations(write('crlf.json', lf.replaceAll('\n', '\r\n'))), { a: 7 });
    } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('the committed manifest only names registered test files', () => {
    const known = new Set(registry);
    const durations = loadDurations(DURATIONS_PATH);
    assert.ok(Object.keys(durations).length > 0, 'manifest is empty or unreadable');
    for (const file of Object.keys(durations)) assert.ok(known.has(file), `${file} is in testDurations.json but not registered`);
});

test('a reordered concurrent run still produces complete, registry-valid execution evidence and timings', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'b3-sched-'));
    try {
        const files = ['p.mjs', 'q.mjs', 'r.mjs'].map((name) => { const file = join(dir, name); writeFileSync(file, `console.log('${name}');`); return file; });
        const evidence = createExecutionEvidence({ registry: files, mode: 'concurrent', reportPath: join(dir, 'evidence.json') });
        const timings = new Map();
        const order = orderByDuration(files, { [files[0]]: 1, [files[2]]: 100 });
        assert.deepEqual(order, [files[1], files[2], files[0]]);
        const sink = { write() {} };
        assert.equal(await runPool(order, 2, sink, evidence, timings), null);
        const report = evidence.finishRun({ exitCode: 0 });
        assert.equal(validateExecutionEvidence(report, files, 'concurrent').valid, true);
        assert.deepEqual(sorted([...timings.keys()]), sorted(files));
        assert.ok([...timings.values()].every((ms) => Number.isFinite(ms) && ms >= 0));
    } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a reordered run with a crashing file is still reported as failed and its evidence is invalid', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'b3-sched-'));
    try {
        const good = join(dir, 'good.mjs'); writeFileSync(good, "console.log('good');");
        const bad = join(dir, 'bad.mjs'); writeFileSync(bad, 'process.exit(5);');
        const evidence = createExecutionEvidence({ registry: [good, bad], mode: 'concurrent', reportPath: join(dir, 'evidence.json') });
        const failed = await runPool(orderByDuration([good, bad], { [bad]: 10 }), 1, { write() {} }, evidence, new Map());
        assert.equal(failed.code, 5);
        const report = evidence.finishRun({ exitCode: failed.code });
        assert.equal(validateExecutionEvidence(report, [good, bad], 'concurrent').valid, false);
    } finally { rmSync(dir, { recursive: true, force: true }); }
});
