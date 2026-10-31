import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, realpathSync, existsSync, linkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, delimiter } from 'node:path';
import { fileURLToPath } from 'node:url';

const VERIFIER = join(dirname(fileURLToPath(import.meta.url)), 'verify-owner-range.mjs');
const scratch = [];
test.after(() => { for (const d of scratch) rmSync(d, { recursive: true, force: true }); });

function mk(prefix) {
    const d = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
    scratch.push(d);
    return d;
}

// ssh-keygen must exist: FAIL (never skip) when it cannot be found.
function locateSshKeygen() {
    const candidates = [null, '/usr/bin', 'C:/Program Files/Git/usr/bin', 'C:/Program Files (x86)/Git/usr/bin'];
    for (const dir of candidates) {
        const env = dir ? { ...process.env, PATH: `${dir}${delimiter}${process.env.PATH}` } : process.env;
        const r = spawnSync('ssh-keygen', ['-?'], { env, encoding: 'utf8' });
        if (!r.error) return { dir, env };
    }
    return null;
}
const SSH = locateSshKeygen();
const TOOL_ENV = SSH ? SSH.env : process.env;

const TRUST_ROOTS = JSON.stringify({
    schema: 'b3.trust-roots/1',
    purpose: 'test',
    roots: [{ path: 'guarded/', kind: 'dir', category: 't', why: 't' }, { path: 'scripts/trust/', kind: 'dir', category: 't', why: 't' }, { path: 'records/', kind: 'dir', category: 't', why: 't' }],
    immutableRecords: ['records/'],
    authorityLoaders: [],
    testExempt: [],
}, null, 2);

function makeRig({ manifest = TRUST_ROOTS } = {}) {
    assert.ok(SSH, 'ssh-keygen not found (PATH, /usr/bin, Git for Windows usr/bin): this suite cannot run without it and must not be skipped');
    const repo = mk('b3-verify-repo-');
    const home = mk('b3-verify-home-');
    const keys = mk('b3-verify-keys-');
    const env = { ...TOOL_ENV, GIT_CONFIG_NOSYSTEM: '1', HOME: home, USERPROFILE: home, GIT_CONFIG_GLOBAL: join(home, '.gitconfig'), TEMP: home, TMP: home, TMPDIR: home };
    const run = (cmd, args, opts = {}) => spawnSync(cmd, args, { cwd: opts.cwd || repo, env: { ...env, ...(opts.env || {}) }, encoding: 'utf8' });
    const git = (...args) => {
        const r = run('git', args);
        assert.equal(r.status, 0, `git ${args.join(' ')} failed: ${r.stderr}`);
        return r.stdout.trim();
    };
    const keygen = (name) => {
        const f = `${keys}/${name}`.replace(/\\/g, '/');
        const r = run('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'b3-TEST-ONLY-NOT-TRUSTED', '-f', f], { cwd: keys });
        assert.equal(r.status, 0, `ssh-keygen failed: ${r.stderr}${r.stdout}`);
        return { priv: f, pub: readFileSync(`${f}.pub`, 'utf8').trim() };
    };
    const k1 = keygen('owner-test');
    const k2 = keygen('other-test');
    const signers = `${keys}/allowed_signers`;
    writeFileSync(signers, `owner@b3-test.invalid namespaces="git" ${k1.pub}\n`);

    git('init', '-q', '-b', 'main');
    for (const [k, v] of [['user.name', 'Owner Test'], ['user.email', 'owner@b3-test.invalid'], ['core.autocrlf', 'false'], ['commit.gpgsign', 'false']]) git('config', k, v);
    const write = (rel, text) => { mkdirSync(join(repo, rel, '..'), { recursive: true }); writeFileSync(join(repo, rel), text); };
    const commit = (msg, { key = null, committer = null } = {}) => {
        git('add', '-A');
        const args = key ? ['-c', 'gpg.format=ssh', '-c', `user.signingkey=${key.priv}`, 'commit', '-q', '-S', '-m', msg] : ['commit', '-q', '-m', msg];
        const r = run('git', args, { env: committer ? { GIT_COMMITTER_NAME: committer[0], GIT_COMMITTER_EMAIL: committer[1] } : {} });
        assert.equal(r.status, 0, `commit failed: ${r.stderr}${r.stdout}`);
        return git('rev-parse', 'HEAD');
    };
    const verify = (args, extra = {}) => {
        const r = run(process.execPath, [VERIFIER, '--json', ...args], extra);
        let json = null;
        try { json = JSON.parse(r.stdout); } catch { /* leave null */ }
        return { status: r.status, json, raw: r.stdout + r.stderr, check: (code) => json && json.checks.find((c) => c.code === code) };
    };
    // base commit: manifest + a record + a guarded file; origin/main points at it
    if (manifest !== null) write('scripts/trust/trust-roots.json', manifest);
    write('records/a.json', '{"v":1}\n');
    write('guarded/x.txt', 'x\n');
    write('plain.txt', 'p\n');
    const base = commit('base');
    git('update-ref', 'refs/remotes/origin/main', base);
    return { repo, keys, k1, k2, signers, git, run, write, commit, verify, base, env };
}

const common = (r, head) => ['--allowed-signers', r.signers, '--base', r.base, '--head', head];

test('no --allowed-signers -> OWNER_IDENTITY_UNVERIFIED, exit 1, never a pass', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const head = r.commit('signed', { key: r.k1 });
    const v = r.verify(['--base', r.base, '--head', head]);
    assert.equal(v.status, 1, v.raw);
    assert.equal(v.json.verdict, 'OWNER_IDENTITY_UNVERIFIED');
    assert.match(v.json.caveat, /^Local verification only: proves signatures by keys in the supplied allowed-signers file, not who holds those keys; pin the file out of band/);
});

test('missing, empty, malformed, symlink-ish allowed-signers files -> OWNER_IDENTITY_UNVERIFIED', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const head = r.commit('signed', { key: r.k1 });
    const cases = {
        missing: `${r.keys}/does-not-exist`,
        empty: (() => { const f = `${r.keys}/empty`; writeFileSync(f, '# only a comment\n\n'); return f; })(),
        garbage: (() => { const f = `${r.keys}/garbage`; writeFileSync(f, 'owner ssh-ed25519 not-base64!!\n'); return f; })(),
        wrongtype: (() => { const f = `${r.keys}/wrongtype`; writeFileSync(f, `owner ssh-rsa ${r.k1.pub.split(' ')[1]}\n`); return f; })(),
        certauth: (() => { const f = `${r.keys}/certauth`; writeFileSync(f, `owner cert-authority ${r.k1.pub}\n`); return f; })(),
    };
    for (const [name, file] of Object.entries(cases)) {
        const v = r.verify(['--allowed-signers', file, '--base', r.base, '--head', head]);
        assert.equal(v.status, 1, name);
        assert.equal(v.json.verdict, 'OWNER_IDENTITY_UNVERIFIED', name);
    }
});

test('allowed-signers file inside the repository is refused', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const head = r.commit('signed', { key: r.k1 });
    const inside = join(r.repo, 'allowed_signers');
    writeFileSync(inside, readFileSync(r.signers));
    const v = r.verify(['--allowed-signers', inside, '--base', r.base, '--head', head]);
    assert.equal(v.status, 1);
    assert.equal(v.json.verdict, 'OWNER_IDENTITY_UNVERIFIED');
    assert.match(v.check('OWNER_IDENTITY').detail, /inside the repository/);
});

test('all commits signed by the allowed key -> VERIFIED_LOCALLY', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    r.commit('c1', { key: r.k1 });
    r.write('guarded/y.txt', 'y\n');
    const head = r.commit('c2 touches a trust root', { key: r.k1 });
    const v = r.verify(common(r, head));
    assert.equal(v.json.verdict, 'VERIFIED_LOCALLY', v.raw);
    assert.equal(v.status, 0);
    assert.ok(v.json.checks.every((c) => c.status === 'PASS'), v.raw);
    assert.match(v.check('TRUST_ROOT_CHANGES').detail, /guarded\/y\.txt/);
    const human = r.run(process.execPath, [VERIFIER, ...common(r, head), '--known-good', r.base]);
    assert.equal(human.status, 0, human.stdout);
    assert.match(human.stdout, /VERDICT VERIFIED_LOCALLY/);
    assert.match(human.stdout, /Local verification only:/);
});

test('one unsigned commit in the range -> FAILED', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    r.commit('c1', { key: r.k1 });
    r.write('plain.txt', 'p3\n');
    const head = r.commit('c2 unsigned');
    const v = r.verify(common(r, head));
    assert.equal(v.status, 1);
    assert.equal(v.json.verdict, 'FAILED');
    assert.equal(v.check('SIGNED_RANGE').status, 'FAIL');
});

test('commit signed by a second key that is not in allowed-signers -> FAILED', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const head = r.commit('signed by someone else', { key: r.k2 });
    const v = r.verify(common(r, head));
    assert.equal(v.status, 1);
    assert.equal(v.json.verdict, 'FAILED');
    assert.equal(v.check('SIGNED_RANGE').status, 'FAIL');
});

test('empty range -> FAILED', () => {
    const r = makeRig();
    const v = r.verify(common(r, r.base));
    assert.equal(v.json.verdict, 'FAILED');
    assert.match(v.check('SIGNED_RANGE').detail, /empty range/);
});

test('GitHub-committed (web-flow) commit inside the range is not owner-signed -> FAILED', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const head = r.commit('signed but committed by web-flow', { key: r.k1, committer: ['GitHub', 'noreply@github.com'] });
    const v = r.verify(common(r, head));
    assert.equal(v.json.verdict, 'FAILED');
    assert.match(v.check('SIGNED_RANGE').detail, /web-flow/);
});

test('base not an ancestor of the trusted ref -> FAILED TRUSTED_BASE', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const head = r.commit('signed', { key: r.k1 });
    r.git('checkout', '-q', '--orphan', 'elsewhere');
    r.git('rm', '-rf', '-q', '.');
    r.write('z.txt', 'z');
    const other = r.commit('unrelated');
    r.git('update-ref', 'refs/remotes/origin/main', other);
    r.git('checkout', '-q', 'main');
    const v = r.verify(common(r, head));
    assert.equal(v.check('TRUSTED_BASE').status, 'FAIL');
    assert.equal(v.json.verdict, 'FAILED');
});

test('known-good not an ancestor of the trusted ref -> MAIN_HISTORY_REWRITTEN', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const head = r.commit('signed', { key: r.k1 });
    r.git('checkout', '-q', '--orphan', 'rewritten');
    r.git('rm', '-rf', '-q', '.');
    r.write('z.txt', 'z');
    const kg = r.commit('previously audited main tip');
    r.git('checkout', '-q', 'main');
    const v = r.verify([...common(r, head), '--known-good', kg]);
    assert.equal(v.check('KNOWN_GOOD').status, 'FAIL');
    assert.match(v.check('KNOWN_GOOD').detail, /MAIN_HISTORY_REWRITTEN/);
});

test('modifying a file under an immutableRecords root -> FAILED ADOPTION_RECORD_MODIFIED; adding one is fine', () => {
    const r = makeRig();
    r.write('records/b.json', '{"v":2}\n');
    const added = r.commit('add record', { key: r.k1 });
    let v = r.verify(common(r, added));
    assert.equal(v.json.verdict, 'VERIFIED_LOCALLY', v.raw);
    r.write('records/a.json', '{"v":999}\n');
    const modified = r.commit('modify record', { key: r.k1 });
    v = r.verify(common(r, modified));
    assert.equal(v.json.verdict, 'FAILED');
    assert.match(v.check('TRUST_ROOT_CHANGES').detail, /ADOPTION_RECORD_MODIFIED/);
});

test('trust-roots.json missing at base -> INCOMPLETE (head cannot supply it)', () => {
    const r = makeRig({ manifest: null });
    r.write('scripts/trust/trust-roots.json', TRUST_ROOTS); // provided only by the head under review
    const head = r.commit('adds manifest', { key: r.k1 });
    const v = r.verify(common(r, head));
    assert.equal(v.status, 1);
    assert.equal(v.json.verdict, 'INCOMPLETE');
    assert.equal(v.check('TRUST_ROOT_CHANGES').status, 'UNVERIFIED');
});

// ---- merge scenarios ----
const WEBFLOW = ['GitHub', 'noreply@github.com'];

function mergeScenario(committer) {
    const r = makeRig();
    r.git('checkout', '-q', '-b', 'feature');
    r.write('plain.txt', 'feature change\n');
    r.write('guarded/f.txt', 'f\n');
    const head = r.commit('feature work', { key: r.k1 });
    r.git('checkout', '-q', 'main');
    r.write('unrelated-main-change.txt', 'm\n');
    r.commit('main moves on (unsigned, outside the range)');
    const env = { GIT_COMMITTER_NAME: committer[0], GIT_COMMITTER_EMAIL: committer[1] };
    const m = r.run('git', ['merge', '--no-ff', '-q', '-m', 'Merge pull request #1', 'feature'], { env });
    assert.equal(m.status, 0, m.stderr + m.stdout);
    const merge = r.git('rev-parse', 'HEAD');
    return { ...r, head, merge, mergeEnv: env };
}

test('structurally correct web-flow merge -> INCOMPLETE (web-flow signature unverified), never VERIFIED', () => {
    const s = mergeScenario(WEBFLOW);
    s.git('update-ref', 'refs/remotes/origin/main', s.merge);
    const v = s.verify([...common(s, s.head), '--merge', s.merge]);
    assert.equal(v.status, 1);
    assert.equal(v.json.verdict, 'INCOMPLETE', v.raw);
    assert.equal(v.check('MERGE_WEBFLOW_SIGNATURE').status, 'UNVERIFIED');
    assert.match(v.check('MERGE_WEBFLOW_SIGNATURE').detail, /gh api repos\/<owner>\/<repo>\/commits\/[0-9a-f]{40} --jq \.commit\.verification/);
    for (const code of ['MERGE_PARENTS', 'MERGE_SECOND_PARENT', 'MERGE_BASE_LINEAGE', 'MERGE_TREE', 'MERGE_COMMITTER', 'PR_CHANGE_ALTERED_IN_MERGE', 'SIGNED_RANGE', 'TRUSTED_BASE']) {
        assert.equal(v.check(code).status, 'PASS', `${code}: ${v.check(code) && v.check(code).detail}`);
    }
});

test('merge with smuggled extra content (amended tree) -> FAILED MERGE_TREE', () => {
    const s = mergeScenario(WEBFLOW);
    s.write('smuggled.txt', 'not produced by merging the parents\n');
    s.git('add', '-A');
    const a = s.run('git', ['commit', '-q', '--amend', '--no-edit'], { env: s.mergeEnv });
    assert.equal(a.status, 0, a.stderr);
    const merge = s.git('rev-parse', 'HEAD');
    s.git('update-ref', 'refs/remotes/origin/main', merge);
    const v = s.verify([...common(s, s.head), '--merge', merge]);
    assert.equal(v.json.verdict, 'FAILED');
    assert.equal(v.check('MERGE_TREE').status, 'FAIL');
});

test('merge committed by a non-web-flow identity -> FAILED MERGE_COMMITTER', () => {
    const s = mergeScenario(['Owner Test', 'owner@b3-test.invalid']);
    s.git('update-ref', 'refs/remotes/origin/main', s.merge);
    const v = s.verify([...common(s, s.head), '--merge', s.merge]);
    assert.equal(v.json.verdict, 'FAILED');
    assert.equal(v.check('MERGE_COMMITTER').status, 'FAIL');
});

test('merge whose second parent is not the signed head -> FAILED', () => {
    const s = mergeScenario(WEBFLOW);
    s.git('update-ref', 'refs/remotes/origin/main', s.merge);
    // pretend the reviewed head was an earlier commit than what was merged
    const v = s.verify(['--allowed-signers', s.signers, '--base', s.base, '--head', s.git('rev-parse', `${s.head}^`), '--merge', s.merge]);
    assert.equal(v.json.verdict, 'FAILED');
    assert.equal(v.check('MERGE_SECOND_PARENT').status, 'FAIL');
});

test('merge that alters the PR change inside conflict-free text is caught (PR_CHANGE_ALTERED_IN_MERGE)', () => {
    // main changes the same file the PR touches after base: tree recomputation still matches, but the PR diff differs
    const r = makeRig();
    r.git('checkout', '-q', '-b', 'feature');
    r.write('plain.txt', 'p\nfeature line\n');
    const head = r.commit('feature', { key: r.k1 });
    r.git('checkout', '-q', 'main');
    r.write('plain.txt', 'main line\np\n');
    r.commit('main edits same file');
    const m = r.run('git', ['merge', '--no-ff', '-q', '-m', 'Merge pull request #2', 'feature'], { env: { GIT_COMMITTER_NAME: 'GitHub', GIT_COMMITTER_EMAIL: 'noreply@github.com' } });
    assert.equal(m.status, 0, m.stderr + m.stdout);
    const merge = r.git('rev-parse', 'HEAD');
    r.git('update-ref', 'refs/remotes/origin/main', merge);
    const v = r.verify([...common(r, head), '--merge', merge]);
    assert.equal(v.json.verdict, 'FAILED');
    assert.equal(v.check('MERGE_TREE').status, 'PASS');
    assert.equal(v.check('PR_CHANGE_ALTERED_IN_MERGE').status, 'FAIL');
    assert.match(v.check('PR_CHANGE_ALTERED_IN_MERGE').detail, /^PR_CHANGE_ALTERED_IN_MERGE/);
});

// ---- security-review findings ----

function rawCommit(r, sha) {
    const x = spawnSync('git', ['cat-file', 'commit', sha], { cwd: r.repo, env: r.env, encoding: 'latin1' });
    assert.equal(x.status, 0, x.stderr);
    return x.stdout;
}
function hashCommit(r, text) {
    const x = spawnSync('git', ['hash-object', '-t', 'commit', '-w', '--stdin'], { cwd: r.repo, env: r.env, input: Buffer.from(text, 'latin1'), encoding: 'utf8' });
    assert.equal(x.status, 0, x.stderr);
    return x.stdout.trim();
}
const stripSig = (raw) => raw.replace(/^gpgsig [^\n]*\n(?: [^\n]*\n)*/m, '');
function foreignSig(raw, kind) {
    const begin = kind === 'pgp' ? '-----BEGIN PGP SIGNATURE-----' : '-----BEGIN SIGNED MESSAGE-----';
    const end = kind === 'pgp' ? '-----END PGP SIGNATURE-----' : '-----END SIGNED MESSAGE-----';
    const sig = `gpgsig ${begin}\n \n AAAAAAAAAAAAAAAAAAAAAAAAAAAA\n ${end}\n`;
    const body = stripSig(raw);
    return body.replace(/^committer [^\n]*\n/m, (m) => m + sig);
}
function fakeGpgProgram(r) {
    const f = join(r.keys, 'fake-gpg.sh').replace(/\\/g, '/');
    writeFileSync(f, '#!/bin/sh\necho "[GNUPG:] GOODSIG 0000000000000000 b3-TEST-ONLY-NOT-TRUSTED"\necho "[GNUPG:] VALIDSIG 0000000000000000000000000000000000000000 2020-01-01 1577836800 0 4 0 1 10 00 0000000000000000000000000000000000000000"\necho "[GNUPG:] TRUST_ULTIMATE 0 pgp"\nexit 0\n', { mode: 0o755 });
    return f;
}

test('OpenPGP-looking gpgsig + repo-local fake gpg.program (GOODSIG/VALIDSIG/TRUST_ULTIMATE) is not accepted', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const good = r.commit('c1', { key: r.k1 });
    const fake = fakeGpgProgram(r);
    for (const k of ['gpg.program', 'gpg.openpgp.program', 'gpg.x509.program']) r.git('config', k, fake);
    const evil = hashCommit(r, foreignSig(rawCommit(r, good), 'pgp'));
    assert.notEqual(evil, good);
    // sanity: with the fake program git itself calls this commit good (that is the attack surface)
    const g = r.run('git', ['log', '-1', '--format=%G?', evil]);
    assert.equal(g.stdout.trim(), 'G', `fake gpg.program must fool git for this test to mean anything: ${g.stdout}${g.stderr}`);
    const v = r.verify(common(r, evil));
    assert.equal(v.json.verdict, 'FAILED', v.raw);
    assert.equal(v.check('SIGNED_RANGE').status, 'FAIL');
});

test('X.509-looking signature + repo-local gpg.x509.program is not accepted', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const good = r.commit('c1', { key: r.k1 });
    const fake = fakeGpgProgram(r);
    r.git('config', 'gpg.x509.program', fake);
    r.git('config', 'gpg.openpgp.program', fake);
    const evil = hashCommit(r, foreignSig(rawCommit(r, good), 'x509'));
    const v = r.verify(common(r, evil));
    assert.equal(v.json.verdict, 'FAILED', v.raw);
    assert.equal(v.check('SIGNED_RANGE').status, 'FAIL');
});

test('repo-local gpg.ssh.allowedSignersFile pointing at an attacker file does not widen trust', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const head = r.commit('signed by the attacker key', { key: r.k2 });
    const attacker = join(r.keys, 'attacker_signers').replace(/\\/g, '/');
    writeFileSync(attacker, `evil@b3-test.invalid namespaces="git" ${r.k2.pub}\n`);
    r.git('config', 'gpg.ssh.allowedSignersFile', attacker);
    r.git('config', 'gpg.format', 'ssh');
    const v = r.verify(common(r, head));
    assert.equal(v.json.verdict, 'FAILED', v.raw);
    assert.equal(v.check('SIGNED_RANGE').status, 'FAIL');
});

test('payload tampered after signing (same signature, different message) -> FAILED', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const good = r.commit('original message', { key: r.k1 });
    const tampered = hashCommit(r, rawCommit(r, good).replace('original message', 'tampered message'));
    const v = r.verify(common(r, tampered));
    assert.equal(v.json.verdict, 'FAILED', v.raw);
});

test('two gpgsig headers -> FAILED; a gpgsig-looking line in the message is not a signature', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const good = r.commit('c1', { key: r.k1 });
    const raw = rawCommit(r, good);
    const doubled = hashCommit(r, raw.replace(/^(gpgsig [^\n]*\n(?: [^\n]*\n)*)/m, '$1$1'));
    assert.equal(r.verify(common(r, doubled)).json.verdict, 'FAILED');
    r.write('plain.txt', 'p3\n');
    const unsignedWithFakeText = r.commit('gpgsig fake\n\n-----BEGIN SSH SIGNATURE-----');
    const v = r.verify(common(r, unsignedWithFakeText));
    assert.equal(v.json.verdict, 'FAILED');
});

test('refs/replace in the repository -> FAILED REPLACE_OR_GRAFT (cannot verify a signed twin instead of the real commit)', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const signedTwin = r.commit('signed twin', { key: r.k1 });
    r.git('reset', '-q', '--hard', r.base);
    r.write('plain.txt', 'p2\n');
    const unsigned = r.commit('unsigned evil');
    r.git('replace', unsigned, signedTwin);
    const v = r.verify(common(r, unsigned));
    assert.equal(v.json.verdict, 'FAILED', v.raw);
    assert.equal(v.check('REPLACE_OR_GRAFT').status, 'FAIL');
    assert.notEqual(v.json.verdict, 'VERIFIED_LOCALLY');
});

test('info/grafts and shallow repositories -> FAILED REPLACE_OR_GRAFT', () => {
    const g = makeRig();
    g.write('plain.txt', 'p2\n');
    const gh = g.commit('signed', { key: g.k1 });
    const common1 = g.git('rev-parse', '--path-format=absolute', '--git-common-dir');
    mkdirSync(join(common1, 'info'), { recursive: true });
    writeFileSync(join(common1, 'info', 'grafts'), '');
    const v = g.verify(common(g, gh));
    assert.equal(v.json.verdict, 'FAILED', v.raw);
    assert.equal(v.check('REPLACE_OR_GRAFT').status, 'FAIL');
    const s = makeRig();
    s.write('plain.txt', 'p2\n');
    const sh = s.commit('signed', { key: s.k1 });
    writeFileSync(join(s.git('rev-parse', '--path-format=absolute', '--git-dir'), 'shallow'), `${s.base}\n`);
    const v2 = s.verify(common(s, sh));
    assert.equal(v2.json.verdict, 'FAILED', v2.raw);
    assert.equal(v2.check('REPLACE_OR_GRAFT').status, 'FAIL');
});

test('allowed-signers that is a hard link (nlink > 1) is refused', () => {
    const r = makeRig();
    r.write('plain.txt', 'p2\n');
    const head = r.commit('signed', { key: r.k1 });
    const linked = join(r.keys, 'linked_signers');
    linkSync(r.signers, linked);
    const v = r.verify(['--allowed-signers', linked, '--base', r.base, '--head', head]);
    assert.equal(v.json.verdict, 'OWNER_IDENTITY_UNVERIFIED', v.raw);
    assert.match(v.check('OWNER_IDENTITY').detail, /hard link/);
});

test('ssh-keygen is available to this suite', () => {
    assert.ok(SSH, 'ssh-keygen not found: install Git for Windows (usr/bin/ssh-keygen) or OpenSSH and put it on PATH');
    assert.ok(existsSync(VERIFIER));
});
