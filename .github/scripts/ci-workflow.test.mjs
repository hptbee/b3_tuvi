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

test('research installs locked backend schema dependencies before importing release validators', () => {
    const research = jobBody('research');
    assert.match(research, /run: npm ci\n\s+working-directory: backend/);
    assert.ok(research.indexOf('run: npm ci') < research.indexOf('node --test'));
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

test('research ledger checks and image contract keep only the new V3 server governance subset', () => {
    const research = jobBody('research');
    assert.match(research, /node --test scripts\/release\/check-star-ledger\.test\.mjs/);
    assert.match(research, /node scripts\/release\/check-star-ledger\.mjs/);
    assert.match(research, /fetch-depth: 0/, 'the merge-base must be reachable');
    const images = jobBody('images');
    assert.match(images, /test -f \/app\/backend\/src\/knowledge\/stars\/star-release\.v2\.json/);
    for (const file of ['backend/scripts/buildStarRelease.mjs', 'backend/scripts/buildV3Release.mjs',
        'docs/knowledge/releases/ai-reviewers.json', 'docs/knowledge/releases/authorized-reviewers.json',
        'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json',
        'docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json',
        'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',
        'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',
        'docs/knowledge/research/v3-domain-rulings-p1/relations.json',
        'docs/knowledge/research/v3-domain-rulings-p1/conventions.json',
        'docs/knowledge/research/contextual-stars-v2/SPECS.json']) assert.ok(images.includes(`test -f /app/${file}`), file);
    for (const name of ['star-library-v2', 'supporting-stars-v1', 'contextual-stars-v2']) assert.ok(images.includes(`/app/docs/knowledge/releases/${name}`), name);
    assert.match(images, /find \/app\/backend\/scripts -type f/);
    assert.match(images, /\/app\/docs\/knowledge\/research\/star-library-v2/);
});


test('V3 Docker context admits only exact canonical data and two runtime builders', () => {
    const ignore = readFileSync(new URL('../../.dockerignore', import.meta.url), 'utf8');
    const docker = readFileSync(new URL('../../deploy/backend.Dockerfile', import.meta.url), 'utf8');
    const lines = new Set(ignore.split(/\r?\n/u));
    for (const file of ['backend/scripts/buildStarRelease.mjs', 'backend/scripts/buildV3Release.mjs',
        'docs/knowledge/releases/ai-reviewers.json', 'docs/knowledge/releases/authorized-reviewers.json',
        'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json',
        'docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json',
        'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',
        'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',
        'docs/knowledge/research/v3-domain-rulings-p1/relations.json',
        'docs/knowledge/research/v3-domain-rulings-p1/conventions.json',
        'docs/knowledge/research/contextual-stars-v2/SPECS.json']) assert.ok(lines.has(`!${file}`), file);
    assert.ok(!lines.has('backend/scripts') && !lines.has('docs/knowledge/releases'), 'parent directory exclusions must not hide allowed children');
    for (const file of ['backend/test', 'frontend/src/test', '.b3', 'scripts']) assert.ok(lines.has(file), file);
    assert.doesNotMatch(docker, /^COPY docs\/knowledge\/releases \/app\//m, 'do not copy old families or their reviewer reports');
    assert.match(docker, /RUN --mount=type=secret,id=proxy_ca/);
    assert.match(docker, /--strict-ssl=true/);
    assert.doesNotMatch(docker, /^COPY .*proxy_ca/m, 'session CA must never enter an image layer');
});

test('backend checks the canonical V3 release artifact', () => {
    assert.match(jobBody('backend'), /node scripts\/buildV3Release\.mjs --check/);
});

test('domain-backed backend and frontend tests retain the accepted Git base and real ancestry', () => {
    for (const name of ['backend', 'frontend']) assert.match(jobBody(name), /uses: actions\/checkout@v4\n\s+with:\n\s+fetch-depth: 0\n/, name);
    assert.doesNotMatch(text, /V3_DOMAIN_AUTHORITY_BASE:.*github\.(sha|head_ref)/, 'a PR cannot choose itself as the authority base');
});

test('image contract allows only the exact registered runtime domain files under planning', () => {
    const images = jobBody('images');
    const required = ['adoption/DR-B19D19-LAYER.final-disposition.md', 'adoption/M3-D8A.adoption.json', 'M3_DECISION_CONTRACT_D8A.md', 'adoption/M3-D8.adoption.json', 'M3_DECISION_CONTRACT_D8.md'];
    for (const file of required) assert.ok(images.includes(`test -f /app/docs/planning/${file}`), file);
    const expected = images.split('\n').find(line => line.includes('planning_expected='));
    assert.deepEqual(expected.match(/\/app\/docs\/planning\/[A-Za-z0-9_./-]+/g).sort(), required.map(file => `/app/docs/planning/${file}`).sort());
    assert.ok(images.includes('planning_actual=$(find /app/docs/planning -type f -o -type l | sort)'), 'unexpected files and symbolic links are observed');
    assert.ok(images.includes('test "$planning_actual" = "$planning_expected"'), 'extra planning content is rejected by exact identity');
    for (const path of ['/app/backend/test', '/app/scripts', '/app/frontend', '/app/.git', '/app/.b3', '/app/backend/.env']) assert.ok(images.includes(path), path);
    assert.ok(images.includes('app code is writable by the runtime user'));
});
