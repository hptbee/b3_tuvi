import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readdirSync, readFileSync } from 'node:fs';
import { runPool, jobCount, serialTests, unitTests, integrationTests, registeredTestNodeArgs } from '../scripts/runTests.mjs';

// TEST_JOBS parsing: serial by default, bounded when explicit, rejects nonsense (never silently serial/unbounded).
assert.equal(jobCount(undefined), 1);
assert.equal(jobCount('1'), 1);
assert.equal(jobCount('3'), 3);
assert.ok(jobCount('auto') >= 1 && jobCount('auto') <= 4);
for (const bad of ['0', '-1', '2.5', 'many', '99']) assert.throws(() => jobCount(bad), /Invalid TEST_JOBS/, bad);

// Wall-clock assertions must be in serialTests (they run alone under TEST_JOBS>1), and serialTests must be registered tests.
const registered = new Set([...unitTests, ...integrationTests]);
for (const file of serialTests) assert.ok(registered.has(file), `${file} is not a registered test`);
const wave25HistoricalTest = 'test/anti3Wave25IntegrationCacheAndReadiness.test.mjs';
assert.equal([...unitTests,...integrationTests].filter(file=>file===wave25HistoricalTest).length,1);
assert.equal(integrationTests.filter(file=>file===wave25HistoricalTest).length,1);
assert.equal(serialTests.filter(file=>file===wave25HistoricalTest).length,1);
const retainedHeapTest = 'test/phase5bPerformanceAndCacheIsolation.test.mjs';
assert.ok(registered.has(retainedHeapTest));
assert.ok(serialTests.includes(retainedHeapTest));
for (const file of registered) {
    assert.deepEqual(registeredTestNodeArgs(file), file === retainedHeapTest ? ['--expose-gc', file] : [file]);
}
// Exact registered path only; incidental names and final check commands do not opt in.
for (const file of [`./${retainedHeapTest}`, `somewhere/${retainedHeapTest}`, retainedHeapTest + '.bak']) {
    assert.deepEqual(registeredTestNodeArgs(file), [file]);
}
const timing = /(?:Date\.now\(\)|performance\.now\(\))\s*-\s*\w+\s*<|\w+Ms\s*<\s*\d|\(budget \d+ ?ms\)|took \$\{[^}]+\} ms \(budget|hrtime\.bigint\(\)[\s\S]*\(budget/;
const here = new URL('.', import.meta.url);
for (const name of readdirSync(here).filter(n => n.endsWith('.test.mjs') && n !== 'runTestsPool.test.mjs')) {
    const timed = timing.test(readFileSync(new URL(name, here), 'utf8'));
    if (timed) assert.ok(serialTests.includes(`test/${name}`), `${name} asserts a wall-clock budget: add it to serialTests in scripts/runTests.mjs`);
}

// Child startup warnings are legitimate buffered stderr. Verify complete output blocks by
// exact header and payload lines rather than requiring payload adjacent to the header.
function assertOutputBlocks(text, expected, { allowMissing = false } = {}) {
    const blocks = new Map();
    let current;
    for (const line of text.split(/\r?\n/)) {
        if (line.startsWith('--- ')) {
            assert.ok(expected.has(line), `unexpected output header: ${line}`);
            assert.ok(!blocks.has(line), `duplicate output header: ${line}`);
            current = [];
            blocks.set(line, current);
        } else if (current) {
            current.push(line);
        } else {
            assert.equal(line, '', 'unattributed output before first header');
        }
    }
    for (const [header, payload] of expected) {
        const lines = blocks.get(header);
        assert.ok(allowMissing || lines, `missing output header: ${header}`);
        for (const marker of payload) {
            if (lines) assert.equal(lines.filter(line => line === marker).length, 1, `missing or duplicated payload ${marker} under ${header}`);
            for (const [other, otherLines] of blocks) {
                if (other !== header) assert.ok(!otherLines.includes(marker), `misattributed payload ${marker} under ${other}`);
            }
        }
    }
    return blocks;
}

const dir = mkdtempSync(join(tmpdir(), 'b3-pool-'));
const sink = () => { const chunks = []; return { write: chunk => chunks.push(String(chunk)), text: () => chunks.join('') }; };
try {
    const ok = n => { const f = join(dir, `ok${n}.mjs`); writeFileSync(f, `console.error('diagnostic${n}'); console.log('ok${n}');`); return f; };
    const bad = join(dir, 'bad.mjs'); writeFileSync(bad, `console.error('boom'); process.exit(3);`);
    const slow = join(dir, 'slow.mjs'); writeFileSync(slow, `setTimeout(() => console.log('slow-finished'), 20000);`);

    // All pass: no failure reported, every file's output is present and attributed.
    let out = sink();
    const files = [ok(1), ok(2), ok(3), ok(4), ok(5)];
    const expected = new Map(files.map((file, i) => [`--- ${file}`, [`diagnostic${i + 1}`, `ok${i + 1}`]]));
    assert.equal(await runPool(files, 3, out), null);
    assertOutputBlocks(out.text(), expected);

    // The multiline matcher itself must reject missing, duplicate, wrong and
    // cross-file attribution, even when warnings precede a valid payload.
    const sample = `--- ${files[0]}\nwarning line 1\nwarning line 2\ndiagnostic1\nok1\n--- ${files[1]}\ndiagnostic2\nok2\n`;
    const pair = new Map([...expected].slice(0, 2));
    assertOutputBlocks(sample, pair);
    for (const invalid of [
        sample.replace('ok1\n', ''),
        sample.replace('ok1\n', 'ok1\nok1\n'),
        sample.replace('ok1\n', '').concat('ok1\n'),
        sample.replace(`--- ${files[1]}`, `--- ${files[0]}`),
        sample.replace(`--- ${files[1]}`, `--- ${files[1]} FAILED`),
        sample.replace(`--- ${files[1]}`, '--- unknown.mjs'),
        'ok1\n' + sample,
        sample.slice(0, sample.indexOf(`--- ${files[1]}`)),
    ]) assert.throws(() => assertOutputBlocks(invalid, pair), assert.AssertionError);
    const firstBlock = sample.slice(0, sample.indexOf(`--- ${files[1]}`));
    assertOutputBlocks(firstBlock, pair, { allowMissing: true });
    assert.throws(() => assertOutputBlocks(firstBlock + 'ok2\n', pair, { allowMissing: true }), assert.AssertionError);

    // A failing file is reported with its own exit code and output, and a non-zero result is returned.
    out = sink();
    const failed = await runPool([ok(1), bad, ok(2)], 2, out);
    assert.equal(failed.code, 3);
    assert.match(failed.file, /bad\.mjs$/);
    const failedExpected = new Map([...expected].slice(0, 2).concat([[`--- ${bad} FAILED`, ['boom']]]));
    const failedBlocks = assertOutputBlocks(out.text(), failedExpected, { allowMissing: true });
    assert.ok(failedBlocks.has(`--- ${bad} FAILED`), 'failing file output was not reported');

    // Fail-fast: a long-running sibling is killed, not waited for.
    out = sink();
    const started = Date.now();
    const failFast = await runPool([slow, bad], 2, out);
    assert.equal(failFast.code, 3);
    assert.ok(Date.now() - started < 10000, 'sibling was not killed');
    assert.doesNotMatch(out.text(), /slow-finished/);

    // A file that cannot start fails closed.
    out = sink();
    const missing = await runPool([join(dir, 'does-not-exist.mjs')], 2, out);
    assert.ok(missing && missing.code !== 0);
} finally { rmSync(dir, { recursive: true, force: true }); }
console.log('runTests pool: job parsing, ordered attribution, failure exit code, fail-fast kill and fail-closed start passed');
