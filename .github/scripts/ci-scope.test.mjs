import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { classifyPath, selectScope, comparison, run, JOBS } from './ci-scope.mjs';

const scoped = files => selectScope({ mode: 'scoped', files });
const selected = scope => JOBS.filter(job => scope[job]).sort();
const FULL = [...JOBS].sort();

test('frontend-only PR: frontend job only, no Windows, no images, no backend', () => {
    const s = scoped(['frontend/src/components/StructuredAnalysis.jsx', 'frontend/src/components/StructuredAnalysis.test.jsx', 'frontend/e2e/chart.spec.js']);
    assert.deepEqual(selected(s), ['frontend']);
    assert.equal(s.backend_os, '["ubuntu-latest"]');
});

test('frontend contract imported by backend tests also runs backend on both OSes', () => {
    const s = scoped(['frontend/src/components/structuredAnalysisContract.js']);
    assert.ok(s.frontend && s.backend && s.backend_windows && !s.images);
});

test('frontend package/build config also builds the images', () => {
    assert.deepEqual(selected(scoped(['frontend/package.json'])), ['frontend', 'images'].sort());
    assert.deepEqual(selected(scoped(['frontend/vite.config.js'])), ['frontend', 'images'].sort());
});

test('backend test-only PR: backend on both OSes, no frontend, no images', () => {
    const s = scoped(['backend/test/calendar.test.mjs']);
    assert.deepEqual(selected(s), ['backend', 'backend_windows', 'docs_windows'].sort());
    assert.equal(s.backend_os, '["ubuntu-latest","windows-latest"]');
});

test('backend source is a shared contract: frontend tests and images also run', () => {
    for (const file of ['backend/src/engine/tuviRules.mjs', 'backend/src/numerology/calculate.js', 'backend/server.js', 'backend/package-lock.json']) {
        const s = scoped([file]);
        assert.ok(s.backend && s.backend_windows && s.frontend && s.images, file);
    }
});

test('calendar/domain paths are classified separately and carry backend+frontend', () => {
    const { category } = classifyPath('backend/src/calendar/calendarProfiles.js');
    assert.equal(category, 'calendar-domain');
    assert.ok(scoped(['backend/src/calendar/x.js']).frontend);
});

test('research/knowledge: backend on both OSes; research+docs are unconditional, not outputs', () => {
    const s = scoped(['docs/knowledge/research/knowledge-first-batch-40/evidence.json']);
    assert.deepEqual(selected(s), ['backend', 'backend_windows', 'docs_windows'].sort());
    assert.deepEqual(s.categories, ['research-knowledge']);
    assert.ok(!('research' in s), 'research is never an optional output');
});

test('frozen research data and validators cannot bypass: backend selected, runtime subset builds images', () => {
    for (const file of ['scripts/research/frozen-research-manifest.json', 'scripts/research/validate-research.mjs', 'scripts/research/research-ci.config.json']) {
        assert.ok(scoped([file]).backend, file);
    }
    assert.ok(scoped(['docs/knowledge/sources.json']).images);
    assert.ok(scoped(['docs/knowledge/research/fortune/modern-decadal/x.json']).images);
    assert.ok(!scoped(['docs/knowledge/research/knowledge-wave-2/x.json']).images);
});

test('star knowledge V2 packet and release governance feed the runtime artifact: backend on both OSes and images', () => {
    for (const file of ['docs/knowledge/research/star-library-v2/STAR_LIBRARY.json', 'docs/knowledge/research/star-library-v2/inputs/editorial-vi.json',
        'docs/knowledge/releases/authorized-reviewers.json', 'docs/knowledge/releases/star-library-v2/review-ledger.json']) {
        const s = scoped([file]);
        assert.ok(s.backend && s.backend_windows && s.images, file);
        assert.deepEqual(s.categories, ['research-knowledge'], file);
    }
    const artifact = scoped(['backend/src/knowledge/stars/star-release.v2.json']);
    assert.ok(artifact.backend && artifact.backend_windows && artifact.frontend && artifact.images);
    assert.ok(!scoped(['docs/knowledge/research/star-library-v1/README.md']).images, 'frozen V1 is not runtime knowledge');
});

test('V3 canonical image inputs and runtime builders cannot skip image validation', () => {
    for (const file of ['backend/scripts/buildStarRelease.mjs', 'backend/scripts/buildV3Release.mjs',
        'docs/knowledge/research/v3-p6-release-candidate-pilot/candidate.json',
        'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json',
        'docs/knowledge/research/v3-p2-ref001-star-specs/p2-conventions.json',
        'docs/knowledge/research/v3-domain-rulings-p1/relations.json',
        'docs/knowledge/research/v3-domain-rulings-p1/conventions.json',
        'docs/knowledge/research/contextual-stars-v2/SPECS.json']) {
        const s = scoped([file]);
        assert.ok(s.backend && s.backend_windows && s.images, file);
    }
    assert.ok(!scoped(['backend/scripts/calendarImpactReport.mjs']).images, 'unshipped tooling stays backend-only');
    assert.ok(!scoped(['docs/knowledge/research/v3-p6-release-candidate-pilot/README.md']).images, 'research prose is not a runtime input');
});

test('documentation-only PR: no optional job; docs and research still run unconditionally', () => {
    for (const file of ['README.md', 'docs/architecture/overview.md', 'docs/CHANGELOG.md', 'rules/x.md', 'AGENTS.md']) {
        assert.deepEqual(selected(scoped([file])), [], file);
        assert.deepEqual(scoped([file]).categories, ['documentation'], file);
    }
});

test('documentation read by backend tests is backend-coupled, not inert', () => {
    for (const file of ['docs/engineering/quality/TEST_STRATEGY.md', 'docs/archive/sprints/tuvi/sprint-9/SPRINT_9_FINAL_FORMULA_SPEC.md',
        'docs/planning/AUTODEV_MASTER_PLAN_V2.md', 'docs/tuvi/ENGINE_CALENDAR_CONVENTIONS.md']) {
        assert.ok(scoped([file]).backend, file);
        assert.ok(!scoped([file]).frontend, file);
    }
});

test('doc-link tooling selects the Windows docs leg only', () => {
    assert.deepEqual(selected(scoped(['scripts/check-doc-links.mjs'])), ['docs_windows']);
});

test('workflow, scripts and deployment changes require complete validation including images', () => {
    for (const file of ['.github/workflows/ci.yml', '.github/scripts/ci-scope.mjs', 'deploy/smoke.mjs', 'deploy/backend.Dockerfile', '.dockerignore', '.gitattributes']) {
        assert.deepEqual(selected(scoped([file])), FULL, file);
    }
});

test('mixed frontend + backend PR is the union', () => {
    const s = scoped(['frontend/src/app.jsx', 'backend/test/x.test.mjs']);
    assert.deepEqual(selected(s), ['backend', 'backend_windows', 'docs_windows', 'frontend'].sort());
    assert.ok(!s.images);
});

test('unknown and unrecognised paths fail safe to complete validation', () => {
    for (const file of ['package.json', 'new-top-level/thing.txt', 'scripts/b3-paths.sh', 'docs/something.png', 'checkMinor.js', 'package-lock.json']) {
        assert.deepEqual(selected(scoped([file])), FULL, file);
        assert.deepEqual(scoped([file]).categories, ['unknown'], file);
    }
    assert.deepEqual(selected(scoped(['README.md', 'mystery.bin'])), FULL);
});

test('empty or unavailable change list fails safe', () => {
    assert.deepEqual(selected(scoped([])), FULL);
    assert.deepEqual(selected(scoped(null)), FULL);
});

test('Windows-style separators are normalised', () => {
    assert.ok(scoped(['backend\\src\\engine\\x.js']).backend);
});

test('push to main and manual dispatch are complete', () => {
    const push = comparison('push', { before: 'a'.repeat(40), after: 'b'.repeat(40) }, () => { throw Error('no git needed'); });
    assert.deepEqual(selected(selectScope(push)), FULL);
    const dispatch = comparison('workflow_dispatch', { inputs: { browser_e2e: 'false' } }, () => { throw Error('no git needed'); });
    assert.equal(dispatch.mode, 'full');
    assert.deepEqual(selected(selectScope(dispatch)), FULL);
});

test('unsupported event and malformed PR payloads fail safe', () => {
    assert.equal(comparison('schedule', {}, () => '').files, null);
    assert.equal(comparison('pull_request', {}, () => '').files, null);
    assert.equal(comparison('pull_request', { pull_request: { base: { sha: 'x' }, head: { sha: 'y' } } }, () => '').files, null);
    const a = 'a'.repeat(40), b = 'b'.repeat(40);
    assert.equal(comparison('pull_request', { pull_request: { base: { sha: a }, head: { sha: b } } }, () => { throw Error('shallow clone'); }).files, null);
    assert.equal(comparison('pull_request', { pull_request: { base: { sha: a }, head: { sha: b } } }, () => 'not-a-sha').files, null);
});

test('PR comparison uses merge-base and expands renames', () => {
    const a = 'a'.repeat(40), b = 'b'.repeat(40), m = 'c'.repeat(40);
    const calls = [];
    const r = comparison('pull_request', { pull_request: { base: { sha: a }, head: { sha: b } } }, args => {
        calls.push(args);
        return args[0] === 'merge-base' ? `${m}\n` : 'frontend/x.jsx\0docs/y.md\0';
    });
    assert.deepEqual(calls[0], ['merge-base', a, b]);
    assert.deepEqual(calls[1], ['diff', '--name-only', '--no-renames', '-z', m, b, '--']);
    assert.deepEqual(r.files, ['frontend/x.jsx', 'docs/y.md']);
});

test('fork PR payload (head repo differs) is classified the same way', () => {
    const a = 'a'.repeat(40), b = 'b'.repeat(40);
    const event = { pull_request: { base: { sha: a }, head: { sha: b, repo: { fork: true, full_name: 'someone/b3_tuvi' } } } };
    const r = comparison('pull_request', event, args => args[0] === 'merge-base' ? `${a}\n` : 'frontend/src/a.jsx\0');
    assert.deepEqual(selected(selectScope(r)), ['frontend']);
});

test('superseded commit: classification depends only on the head being validated', () => {
    // The older run is cancelled by concurrency; the newer commit adds a backend file and must widen the scope.
    const first = scoped(['frontend/src/a.jsx']);
    const second = scoped(['frontend/src/a.jsx', 'backend/src/engine/x.js']);
    assert.ok(!first.backend);
    assert.ok(second.backend && second.frontend);
});

test('real git history: merge-base diff ignores what the base advanced by; run() writes outputs', () => {
    const temp = mkdtempSync(join(tmpdir(), 'b3-ci-scope-'));
    try {
        const git = args => execFileSync('git', args, { cwd: temp, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] });
        const commit = (file, message) => { writeFileSync(join(temp, file), `${message}
`); git(['add', '--', file]); git(['commit', '-m', message]); return git(['rev-parse', 'HEAD']).trim(); };
        git(['init', '-b', 'main']); git(['config', 'user.email', 't@example.invalid']); git(['config', 'user.name', 'T']);
        commit('README.md', 'base');
        git(['switch', '-c', 'pr']);
        const prHead = commit('NOTES.md', 'pr change');
        git(['switch', 'main']);
        const baseTip = commit('package.json', 'base advances with an unrelated unknown file');
        const event = { pull_request: { base: { sha: baseTip }, head: { sha: prHead } } };
        assert.deepEqual(comparison('pull_request', event, git).files, ['NOTES.md']);
        const eventPath = join(temp, 'event.json'), output = join(temp, 'out'), summary = join(temp, 'sum');
        writeFileSync(eventPath, JSON.stringify(event));
        const prev = process.cwd();
        process.chdir(temp);
        try {
            const s = run({ GITHUB_EVENT_PATH: eventPath, GITHUB_EVENT_NAME: 'pull_request', GITHUB_OUTPUT: output, GITHUB_STEP_SUMMARY: summary });
            assert.equal(s.mode, 'scoped');
        } finally { process.chdir(prev); }
        const out = readFileSync(output, 'utf8');
        assert.match(out, /backend=false/); assert.match(out, /categories=documentation/); assert.match(out, /backend_os=\["ubuntu-latest"\]/);
        assert.match(readFileSync(summary, 'utf8'), /CI scope/);
        // A corrupt event file never skips validation.
        writeFileSync(eventPath, '{not json');
        const failSafe = run({ GITHUB_EVENT_PATH: eventPath, GITHUB_EVENT_NAME: 'pull_request' });
        assert.deepEqual(selected(failSafe), FULL);
    } finally { rmSync(temp, { recursive: true, force: true }); }
});
