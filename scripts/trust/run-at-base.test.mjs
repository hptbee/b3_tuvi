import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync, realpathSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SYNTHETIC_TARGETS = ['scripts/check.mjs', 'scripts/env.mjs', 'scripts/seven.mjs', 'scripts/added-later.mjs', 'scripts/nope.mjs', 'scripts/ok.mjs', 'other/tool.mjs', 'scripts/guarded.mjs', 'scripts/silent.mjs', 'scripts/envdump.mjs'];
const RUNNER = join(dirname(fileURLToPath(import.meta.url)), 'run-at-base.mjs');
const scratch = [];
const cleanup = () => { for (const d of scratch) rmSync(d, { recursive: true, force: true }); };
test.after(cleanup);

function mk(prefix) {
    const d = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
    scratch.push(d);
    return d;
}

function envFor(home, tmp) {
    return { ...process.env, GIT_CONFIG_NOSYSTEM: '1', HOME: home, USERPROFILE: home, GIT_CONFIG_GLOBAL: join(home, '.gitconfig'), TEMP: tmp, TMP: tmp, TMPDIR: tmp };
}

function makeRepo() {
    const dir = mk('b3-runbase-repo-');
    const home = mk('b3-runbase-home-');
    const rtmp = mk('b3-runbase-tmp-');
    const env = envFor(home, rtmp);
    const git = (...args) => {
        const r = spawnSync('git', args, { cwd: dir, env, encoding: 'utf8' });
        assert.equal(r.status, 0, `git ${args.join(' ')} failed: ${r.stderr}`);
        return r.stdout.trim();
    };
    git('init', '-q', '-b', 'main');
    for (const [k, v] of [['user.name', 'T'], ['user.email', 't@example.invalid'], ['core.autocrlf', 'false'], ['commit.gpgsign', 'false']]) git('config', k, v);
    const write = (rel, text) => { mkdirSync(join(dir, rel, '..'), { recursive: true }); writeFileSync(join(dir, rel), text); };
    const commit = (msg) => { git('add', '-A'); git('commit', '-q', '-m', msg); return git('rev-parse', 'HEAD'); };
    // Synthetic targets are only runnable through the exported function's `allowlist` parameter (never via env/CLI).
    const driver = `import { main } from ${JSON.stringify(pathToFileURL(RUNNER).href)};\nprocess.exitCode = main(JSON.parse(process.argv[1]), { allowlist: ${JSON.stringify(SYNTHETIC_TARGETS)} });\n`;
    const run = (args, extraEnv = {}) => spawnSync(process.execPath, ['--input-type=module', '-e', driver, JSON.stringify(args)], { cwd: dir, env: { ...env, ...extraEnv }, encoding: 'utf8' });
    const runCli = (args, extraEnv = {}) => spawnSync(process.execPath, [RUNNER, ...args], { cwd: dir, env: { ...env, ...extraEnv }, encoding: 'utf8' });
    return { dir, rtmp, env, git, write, commit, run, runCli };
}

const GOOD_CHECK = "import fs from 'node:fs';\nconst t = fs.readFileSync('data.txt', 'utf8');\nif (t.includes('bad')) { console.log('base check: BAD DATA'); process.exit(1); }\nconsole.log('base check ok');\n";
const WEAK_CHECK = "console.log('head check: always ok');\nprocess.exit(0);\n";

function scenario() {
    const r = makeRepo();
    r.write('scripts/check.mjs', GOOD_CHECK);
    r.write('data.txt', 'good\n');
    const base = r.commit('base');
    r.git('update-ref', 'refs/remotes/origin/main', base);
    r.write('scripts/check.mjs', WEAK_CHECK);
    r.write('data.txt', 'bad\n');
    r.commit('head weakens its own judge');
    return { ...r, base };
}

test('head cannot weaken its judge: head script passes, run-at-base fails', () => {
    const s = scenario();
    const direct = spawnSync(process.execPath, [join(s.dir, 'scripts/check.mjs')], { cwd: s.dir, env: s.env, encoding: 'utf8' });
    assert.equal(direct.status, 0, 'head script judging itself passes (the attack)');
    const viaBase = s.run(['--base', s.base, '--', 'scripts/check.mjs']);
    assert.equal(viaBase.status, 1, viaBase.stdout + viaBase.stderr);
    const lines = viaBase.stdout.split(/\r?\n/);
    assert.equal(lines[0], `TRUSTED_BASE_RUNNER base=${s.base} target=scripts/check.mjs (code from base; data from working tree)`);
    assert.match(viaBase.stdout, /base check: BAD DATA/);
});

test('base code passes clean head data and receives base env markers', () => {
    const r = makeRepo();
    r.write('scripts/env.mjs', "console.log(process.env.RESEARCH_CI_BASE + '|' + process.env.B3_TRUSTED_BASE_RUNNER + '|' + process.argv.slice(2).join(','));\n");
    const base = r.commit('base');
    r.git('update-ref', 'refs/remotes/origin/main', base);
    r.write('x.txt', 'x');
    r.commit('head');
    const out = r.run(['--base', base, '--', 'scripts/env.mjs', 'a', 'b']);
    assert.equal(out.status, 0, out.stderr);
    assert.match(out.stdout, new RegExp(`${base}\\|${base}\\|a,b`));
});

test('exit code of the base script is passed through', () => {
    const r = makeRepo();
    r.write('scripts/seven.mjs', 'process.exit(7);\n');
    const base = r.commit('base');
    r.git('update-ref', 'refs/remotes/origin/main', base);
    assert.equal(r.run(['--base', base, '--', 'scripts/seven.mjs']).status, 7);
});

test('base not an ancestor of the trusted ref -> FAIL', () => {
    const s = scenario();
    // trusted ref moves to an unrelated root commit
    s.git('checkout', '-q', '--orphan', 'other');
    s.git('rm', '-rf', '-q', '.');
    s.write('unrelated.txt', 'u');
    const other = s.commit('unrelated root');
    s.git('update-ref', 'refs/remotes/origin/main', other);
    s.git('checkout', '-q', 'main');
    const out = s.run(['--base', s.base, '--', 'scripts/check.mjs']);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /^FAIL BASE_RUNNER_BASE_NOT_ANCESTOR_OF_TRUSTED/m);
});

test('base not an ancestor of HEAD -> FAIL', () => {
    const s = scenario();
    s.git('checkout', '-q', '--orphan', 'other');
    s.git('rm', '-rf', '-q', '.');
    s.write('scripts/check.mjs', GOOD_CHECK);
    s.write('data.txt', 'good\n');
    s.commit('unrelated head');
    const out = s.run(['--base', s.base, '--', 'scripts/check.mjs']);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /^FAIL BASE_RUNNER_BASE_NOT_ANCESTOR_OF_HEAD/m);
});

test('target missing at base -> FAIL (even if present at head)', () => {
    const s = scenario();
    s.write('scripts/added-later.mjs', 'process.exit(0);\n');
    s.commit('add later');
    const out = s.run(['--base', s.base, '--', 'scripts/added-later.mjs']);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /^FAIL BASE_RUNNER_TARGET_MISSING_AT_BASE/m);
});

test('target outside the materialised trees -> FAIL', () => {
    const r = makeRepo();
    r.write('other/tool.mjs', 'process.exit(0);\n');
    r.write('scripts/ok.mjs', '');
    const base = r.commit('base');
    r.git('update-ref', 'refs/remotes/origin/main', base);
    const out = r.run(['--base', base, '--', 'other/tool.mjs']);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /^FAIL BASE_RUNNER_TARGET_OUTSIDE_TREES/m);
});

test('non-sha base -> FAIL (branch name, short sha, uppercase, empty)', () => {
    const s = scenario();
    for (const bad of ['main', s.base.slice(0, 12), s.base.toUpperCase(), 'HEAD~1']) {
        const out = s.run(['--base', bad, '--', 'scripts/check.mjs']);
        assert.equal(out.status, 1, bad);
        assert.match(out.stderr, /^FAIL BASE_RUNNER_BASE_NOT_SHA/m, bad);
    }
    const none = s.run(['--', 'scripts/check.mjs']);
    assert.equal(none.status, 1);
    assert.match(none.stderr, /^FAIL BASE_RUNNER_USAGE/m);
});

test('well-formed sha that is not a commit -> FAIL', () => {
    const s = scenario();
    const out = s.run(['--base', '0123456789abcdef0123456789abcdef01234567', '--', 'scripts/check.mjs']);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /^FAIL BASE_RUNNER_BASE_NOT_COMMIT/m);
});

test('path traversal in target -> FAIL', () => {
    const s = scenario();
    const out = s.run(['--base', s.base, '--', 'scripts/../data.txt']);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /^FAIL BASE_RUNNER_TARGET/m);
});

test('symlink entry at base -> FAIL', () => {
    const r = makeRepo();
    r.write('scripts/check.mjs', 'process.exit(0);\n');
    // create the symlink blob without needing OS symlink rights
    const hash = spawnSync('git', ['hash-object', '-w', '--stdin'], { cwd: r.dir, env: r.env, input: '../outside', encoding: 'utf8' }).stdout.trim();
    r.git('add', '-A');
    r.git('update-index', '--add', '--cacheinfo', `120000,${hash},scripts/link`);
    r.git('commit', '-q', '-m', 'base with symlink');
    const base = r.git('rev-parse', 'HEAD');
    assert.match(r.git('ls-tree', base, 'scripts/link'), /^120000 /);
    r.git('update-ref', 'refs/remotes/origin/main', base);
    const out = r.run(['--base', base, '--', 'scripts/check.mjs']);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /^FAIL BASE_RUNNER_SYMLINK/m);
});

test('gitlink entry at base -> FAIL', () => {
    const r = makeRepo();
    r.write('scripts/check.mjs', 'process.exit(0);\n');
    r.git('add', '-A');
    r.git('update-index', '--add', '--cacheinfo', '160000,1111111111111111111111111111111111111111,scripts/sub');
    r.git('commit', '-q', '-m', 'base with gitlink');
    const base = r.git('rev-parse', 'HEAD');
    r.git('update-ref', 'refs/remotes/origin/main', base);
    const out = r.run(['--base', base, '--', 'scripts/check.mjs']);
    assert.equal(out.status, 1);
    assert.match(out.stderr, /^FAIL BASE_RUNNER_GITLINK/m);
});

test('temp directory is removed after success and after failure', () => {
    const s = scenario();
    s.run(['--base', s.base, '--', 'scripts/check.mjs']); // exits 1 (bad data)
    s.write('data.txt', 'ok\n');
    s.run(['--base', s.base, '--', 'scripts/check.mjs']); // exits 0
    s.run(['--base', s.base, '--', 'scripts/nope.mjs']); // fail-closed before materialising
    const left = readdirSync(s.rtmp).filter((n) => n.startsWith('b3-base-runner-'));
    assert.deepEqual(left, []);
});

// ---- security-review findings ----

test('target not on the allowlist is refused (CLI has no allowlist override)', () => {
    const s = scenario();
    for (const t of ['scripts/check.mjs', 'scripts/research/audit-integrity.mjs', 'scripts/research/wave2-integrity.mjs']) {
        const out = s.runCli(['--base', s.base, '--', t]);
        assert.equal(out.status, 1, t);
        assert.match(out.stderr, /^FAIL BASE_RUNNER_TARGET_NOT_ALLOWED/m, t);
    }
    // env cannot widen it either
    const out = s.runCli(['--base', s.base, '--', 'scripts/check.mjs'], { B3_RUNNER_ALLOWLIST: 'scripts/check.mjs', RESEARCH_CI_LOCAL_UNTRUSTED: '1' });
    assert.match(out.stderr, /^FAIL BASE_RUNNER_TARGET_NOT_ALLOWED/m);
});

test('git replace refs are refused (REPLACE_OR_GRAFT)', () => {
    const s = scenario();
    const head = s.git('rev-parse', 'HEAD');
    s.git('replace', s.base, head);
    const out = s.run(['--base', s.base, '--', 'scripts/check.mjs']);
    assert.equal(out.status, 1, out.stdout);
    assert.match(out.stderr, /^FAIL BASE_RUNNER_REPLACE_OR_GRAFT/m);
});

test('info/grafts and shallow repositories are refused (REPLACE_OR_GRAFT)', () => {
    const g = scenario();
    const common = g.git('rev-parse', '--path-format=absolute', '--git-common-dir');
    mkdirSync(join(common, 'info'), { recursive: true });
    writeFileSync(join(common, 'info', 'grafts'), '');
    const out = g.run(['--base', g.base, '--', 'scripts/check.mjs']);
    assert.equal(out.status, 1, out.stdout);
    assert.match(out.stderr, /^FAIL BASE_RUNNER_REPLACE_OR_GRAFT/m);
    const sh = scenario();
    writeFileSync(join(sh.git('rev-parse', '--path-format=absolute', '--git-dir'), 'shallow'), `${sh.base}\n`);
    assert.equal(sh.git('rev-parse', '--is-shallow-repository'), 'true');
    const out2 = sh.run(['--base', sh.base, '--', 'scripts/check.mjs']);
    assert.equal(out2.status, 1, out2.stdout);
    assert.match(out2.stderr, /^FAIL BASE_RUNNER_REPLACE_OR_GRAFT/m);
});

test('TEMP behind a junction/symlink: a main-guarded base target still actually runs', () => {
    const r = makeRepo();
    const GUARDED = "import { pathToFileURL } from 'node:url';\nif (import.meta.url === pathToFileURL(process.argv[1]).href) { console.log('guarded main ran: BAD DATA'); process.exit(1); }\n";
    r.write('scripts/guarded.mjs', GUARDED);
    const base = r.commit('base');
    r.git('update-ref', 'refs/remotes/origin/main', base);
    const real = mk('b3-runbase-realtmp-');
    const holder = mk('b3-runbase-linkholder-');
    const link = join(holder, 'tmplink');
    if (process.platform === 'win32') {
        const m = spawnSync('cmd', ['/c', 'mklink', '/J', link, real], { encoding: 'utf8' });
        assert.equal(m.status, 0, `mklink /J failed (test must not skip): ${m.stdout}${m.stderr}`);
    } else {
        symlinkSync(real, link, 'dir');
    }
    const out = r.run(['--base', base, '--', 'scripts/guarded.mjs'], { TEMP: link, TMP: link, TMPDIR: link });
    assert.equal(out.status, 1, `guard silently skipped? ${out.stdout}${out.stderr}`);
    assert.match(out.stdout, /guarded main ran: BAD DATA/);
    rmSync(link, { recursive: true, force: true });
});

test('target that exits 0 with no output at all -> FAIL BASE_RUNNER_NO_OUTPUT', () => {
    const r = makeRepo();
    r.write('scripts/silent.mjs', 'process.exit(0);\n');
    const base = r.commit('base');
    r.git('update-ref', 'refs/remotes/origin/main', base);
    const out = r.run(['--base', base, '--', 'scripts/silent.mjs']);
    assert.equal(out.status, 1, out.stdout);
    assert.match(out.stderr, /^FAIL BASE_RUNNER_NO_OUTPUT/m);
});

test('child environment is allowlisted: NODE_OPTIONS, NODE_PATH, STAR_RELEASE_ROOT, *_LOCAL_UNTRUSTED, GIT_DIR do not reach the target', () => {
    const r = makeRepo();
    r.write('scripts/envdump.mjs', "const k = ['NODE_OPTIONS','NODE_PATH','STAR_RELEASE_ROOT','RESEARCH_CI_LOCAL_UNTRUSTED','GIT_DIR','GIT_WORK_TREE','GITHUB_TOKEN','SECRET_X'];\nconsole.log(JSON.stringify(Object.fromEntries(k.map((n) => [n, process.env[n] ?? null]))) + ' PATH=' + Boolean(process.env.PATH || process.env.Path) + ' BASE=' + process.env.RESEARCH_CI_BASE);\n");
    const base = r.commit('base');
    r.git('update-ref', 'refs/remotes/origin/main', base);
    const out = r.run(['--base', base, '--', 'scripts/envdump.mjs'], { NODE_OPTIONS: '--max-old-space-size=256', NODE_PATH: 'x', STAR_RELEASE_ROOT: 'x', RESEARCH_CI_LOCAL_UNTRUSTED: '1', GIT_WORK_TREE: 'x', GITHUB_TOKEN: 'x', SECRET_X: 'x' });
    assert.equal(out.status, 0, out.stdout + out.stderr);
    const line = out.stdout.split(/\r?\n/).find((l) => l.startsWith('{'));
    const parsed = JSON.parse(line.slice(0, line.lastIndexOf('}') + 1));
    for (const [k, v] of Object.entries(parsed)) assert.equal(v, null, `${k} leaked`);
    assert.match(line, /PATH=true/);
    assert.match(line, new RegExp(`BASE=${base}`));
});

// Allowlist closure: every relative import reachable (static walk) from a DEFAULT_ALLOWLIST target must resolve to a file
// inside the materialised TREES; otherwise the runner would fail with ERR_MODULE_NOT_FOUND (the check-star-ledger bug).
test('every module reachable from each DEFAULT_ALLOWLIST target lies inside the materialised TREES', async () => {
    const { DEFAULT_ALLOWLIST, TREES } = await import(pathToFileURL(RUNNER).href);
    const { readFileSync, existsSync, statSync } = await import('node:fs');
    const { posix } = await import('node:path');
    const repo = join(dirname(RUNNER), '..', '..');
    const inTrees = (rel) => TREES.some((t) => rel === t || rel.startsWith(`${t}/`));
    const specs = (src) => {
        const found = new Set();
        for (const re of [/\b(?:import|export)\s[^'"`;]*?\sfrom\s*['"]([^'"]+)['"]/g, /\bimport\s*['"]([^'"]+)['"]/g, /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g]) {
            for (const m of src.matchAll(re)) found.add(m[1]);
        }
        return [...found];
    };
    const problems = [];
    for (const target of DEFAULT_ALLOWLIST) {
        const seen = new Set();
        const queue = [target];
        while (queue.length) {
            const file = queue.pop();
            if (seen.has(file)) continue;
            seen.add(file);
            if (!inTrees(file)) { problems.push(`${target} reaches ${file} outside TREES`); continue; }
            const abs = join(repo, ...file.split('/'));
            if (!existsSync(abs) || !statSync(abs).isFile()) { problems.push(`${target}: ${file} missing`); continue; }
            for (const s of specs(readFileSync(abs, 'utf8'))) {
                if (s.startsWith('node:')) continue;
                if (!s.startsWith('.')) { problems.push(`${file} imports bare package ${s}`); continue; }
                queue.push(posix.normalize(posix.join(posix.dirname(file), s)));
            }
        }
        assert.ok(seen.size > 1, `${target}: walk found nothing`);
    }
    assert.deepEqual([...new Set(problems)], []);
});
