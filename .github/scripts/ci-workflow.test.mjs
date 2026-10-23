import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { REQUIRED_JOBS } from './ci-gate.mjs';

// Structural guards for ci.yml without a YAML dependency: the file is regular enough to read by top-level keys.
const text = readFileSync(new URL('../workflows/ci.yml', import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const jobsBlock = text.slice(text.indexOf('\njobs:\n'));
const jobNames = [...jobsBlock.matchAll(/^  ([a-z][a-z0-9-]*):\n/gm)].map(m => m[1]);
const jobBody = name => {
    const start = jobsBlock.indexOf(`\n  ${name}:\n`);
    const next = jobNames.map(n => jobsBlock.indexOf(`\n  ${n}:\n`, start + 1)).filter(i => i > start).sort((a, b) => a - b)[0];
    return jobsBlock.slice(start, next ?? undefined);
};

const NOT_DRAFT = "github.event_name != 'pull_request' || github.event.pull_request.draft == false";

test('only PRs targeting main run, and never while draft', () => {
    const on = text.slice(text.indexOf('\non:\n'), text.indexOf('\npermissions:'));
    assert.match(on, /pull_request:\n    branches: \[main\]\n    types: \[opened, synchronize, reopened, ready_for_review\]/);
    // Every root job (no needs on another job) and the gate carry the draft guard; the rest inherit it through needs: scope.
    for (const name of ['scope', 'research']) assert.ok(jobBody(name).includes(`if: ${NOT_DRAFT}`), name);
    assert.ok(jobBody('ci-gate').includes(`if: always() && (${NOT_DRAFT})`));
    for (const name of ['docs', 'backend', 'frontend', 'images', 'e2e']) assert.match(jobBody(name), /needs: scope/, name);
});

test('triggers: PRs, main pushes and manual dispatch only (no duplicate branch push)', () => {
    const on = text.slice(text.indexOf('\non:\n'), text.indexOf('\npermissions:'));
    assert.match(on, /push:\n    branches: \[main\]/);
    assert.match(on, /\n  pull_request:\n/);
    assert.match(on, /\n  workflow_dispatch:\n/);
    assert.doesNotMatch(on, /pull_request_target/);
});

test('permissions stay read-only and no secrets are referenced', () => {
    assert.match(text, /\npermissions:\n  contents: read\n/);
    assert.doesNotMatch(text, /secrets\./);
    assert.doesNotMatch(text, /pull_request_target/);
});

test('concurrency cancels superseded PR runs only, grouped per PR', () => {
    const block = text.slice(text.indexOf('\nconcurrency:\n'), text.indexOf('\njobs:'));
    assert.match(block, /cancel-in-progress: \$\{\{ github\.event_name == 'pull_request' \}\}/);
    assert.match(block, /format\('pr-\{0\}', github\.event\.pull_request\.number\)/);
    assert.match(block, /github\.sha/);      // push/main runs are keyed by commit, never cancelled
    assert.match(block, /github\.run_id/);   // every manual dispatch is its own group
});

test('ci-gate always runs and needs every other job', () => {
    const gate = jobBody('ci-gate');
    assert.match(gate, /if: always\(\)/);
    const needs = gate.match(/needs: \[([^\]]+)\]/)[1].split(',').map(s => s.trim());
    assert.deepEqual(needs.sort(), jobNames.filter(n => n !== 'ci-gate').sort());
    assert.deepEqual(Object.keys(REQUIRED_JOBS).sort(), needs.sort(), 'gate script and workflow list the same jobs');
});

test('unconditional jobs only carry the draft guard, never a path-based if: research, docs, scope', () => {
    assert.doesNotMatch(jobBody('docs'), /\n    if:/);
    for (const name of ['scope', 'research']) assert.doesNotMatch(jobBody(name).replace(`if: ${NOT_DRAFT}`, ''), /\n    if:/, name);
});

test('conditional jobs are gated on scope outputs that the gate also knows', () => {
    for (const name of ['backend', 'frontend', 'images', 'e2e']) {
        assert.match(jobBody(name), new RegExp(`if: needs\.scope\.outputs\.${name} == 'true'`), name);
        assert.match(jobBody(name), /needs: scope/, name);
        assert.equal(REQUIRED_JOBS[name], name);
    }
});

test('scope job runs the routing tests before selecting and passes through its outputs', () => {
    const scope = jobBody('scope');
    assert.match(scope, /ci-scope\.test\.mjs/);
    assert.match(scope, /ci-gate\.test\.mjs/);
    assert.match(scope, /ci-workflow\.test\.mjs/);
    for (const out of ['docs_os', 'backend', 'backend_os', 'frontend', 'images']) assert.match(scope, new RegExp(`\n      ${out}: `), out);
});

test('research keeps full history and its mandatory steps; browser E2E keeps its existing routing', () => {
    const research = jobBody('research');
    assert.match(research, /fetch-depth: 0/);
    assert.match(research, /validate-research\.mjs/);
    assert.match(research, /freeze-research\.mjs --check/);
    const scope = jobBody('scope');
    assert.match(scope, /browser-test-scope\.test\.mjs/);
    assert.match(scope, /id: browser_scope\n        run: node \.github\/scripts\/browser-test-scope\.mjs/);
    assert.match(scope, /e2e: \$\{\{ steps\.browser_scope\.outputs\.run_browser \}\}/);
});

test('image security and log-privacy gates are intact', () => {
    const images = jobBody('images');
    for (const needle of ['Image contracts', 'runs as root', 'Container logs contain no sentinel birth inputs', 'SMOKE_REQUIRE_LOGS']) {
        assert.ok(images.includes(needle), needle);
    }
});

test('browser E2E runs in the Playwright image pinned to the lockfile version, with no per-run browser install', () => {
    const lock = JSON.parse(readFileSync(new URL('../../frontend/package-lock.json', import.meta.url), 'utf8'));
    const version = lock.packages['node_modules/@playwright/test'].version;
    assert.match(version, /^\d+\.\d+\.\d+$/);
    const e2e = jobBody('e2e');
    assert.ok(e2e.includes(`image: mcr.microsoft.com/playwright:v${version}-`), `image tag must match locked @playwright/test ${version}`);
    assert.ok(e2e.includes(`"Version ${version}"`), 'runtime version guard must match the lock');
    assert.doesNotMatch(e2e, /playwright install/);
    assert.match(e2e, /npm run test:e2e/);
    assert.match(e2e, /image: mcr\.microsoft\.com\/playwright:v[\d.]+-noble/);
});

test('backend test step parallelises with an explicit, bounded job count', () => {
    const backend = jobBody('backend');
    assert.match(backend, /npm run test:ci\n        env:\n          TEST_JOBS: auto/);
    assert.match(backend, /buildCalendarProfiles\.mjs --check/);
    assert.match(backend, /calendarImpactReport\.mjs --check/);
    assert.match(backend, /buildStarRelease\.mjs --check/);
});

test('research job runs the base-anchored star ledger check; the image contract excludes star governance', () => {
    const research = jobBody('research');
    assert.match(research, /node --test scripts\/release\/check-star-ledger\.test\.mjs/);
    assert.match(research, /node scripts\/release\/check-star-ledger\.mjs/);
    assert.match(research, /fetch-depth: 0/, 'the merge-base must be reachable');
    const images = jobBody('images');
    assert.match(images, /test -f \/app\/backend\/src\/knowledge\/stars\/star-release\.v2\.json/);
    assert.match(images, /\/app\/docs\/knowledge\/releases/);
    assert.match(images, /\/app\/docs\/knowledge\/research\/star-library-v2/);
});
