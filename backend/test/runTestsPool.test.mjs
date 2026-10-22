import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readdirSync, readFileSync } from 'node:fs';
import { runPool, jobCount, serialTests, unitTests, integrationTests } from '../scripts/runTests.mjs';

// TEST_JOBS parsing: serial by default, bounded when explicit, rejects nonsense (never silently serial/unbounded).
assert.equal(jobCount(undefined), 1);
assert.equal(jobCount('1'), 1);
assert.equal(jobCount('3'), 3);
assert.ok(jobCount('auto') >= 1 && jobCount('auto') <= 4);
for (const bad of ['0', '-1', '2.5', 'many', '99']) assert.throws(() => jobCount(bad), /Invalid TEST_JOBS/, bad);

// Wall-clock assertions must be in serialTests (they run alone under TEST_JOBS>1), and serialTests must be registered tests.
const registered = new Set([...unitTests, ...integrationTests]);
for (const file of serialTests) assert.ok(registered.has(file), `${file} is not a registered test`);
const timing = /(?:Date\.now\(\)|performance\.now\(\))\s*-\s*\w+\s*<|\w+Ms\s*<\s*\d|\(budget \d+ ?ms\)|took \$\{[^}]+\} ms \(budget|hrtime\.bigint\(\)[\s\S]*\(budget/;
const here = new URL('.', import.meta.url);
for (const name of readdirSync(here).filter(n => n.endsWith('.test.mjs') && n !== 'runTestsPool.test.mjs')) {
    const timed = timing.test(readFileSync(new URL(name, here), 'utf8'));
    if (timed) assert.ok(serialTests.includes(`test/${name}`), `${name} asserts a wall-clock budget: add it to serialTests in scripts/runTests.mjs`);
}

const dir = mkdtempSync(join(tmpdir(), 'b3-pool-'));
const sink = () => { const chunks = []; return { write: chunk => chunks.push(String(chunk)), text: () => chunks.join('') }; };
try {
    const ok = n => { const f = join(dir, `ok${n}.mjs`); writeFileSync(f, `console.log('ok${n}');`); return f; };
    const bad = join(dir, 'bad.mjs'); writeFileSync(bad, `console.error('boom'); process.exit(3);`);
    const slow = join(dir, 'slow.mjs'); writeFileSync(slow, `setTimeout(() => console.log('slow-finished'), 20000);`);

    // All pass: no failure reported, every file's output is present and attributed.
    let out = sink();
    assert.equal(await runPool([ok(1), ok(2), ok(3), ok(4), ok(5)], 3, out), null);
    for (let n = 1; n <= 5; n++) assert.match(out.text(), new RegExp(`--- .*ok${n}\.mjs\n.*ok${n}`));

    // A failing file is reported with its own exit code and output, and a non-zero result is returned.
    out = sink();
    const failed = await runPool([ok(1), bad, ok(2)], 2, out);
    assert.equal(failed.code, 3);
    assert.match(failed.file, /bad\.mjs$/);
    assert.match(out.text(), /bad\.mjs FAILED\n[\s\S]*boom/);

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
