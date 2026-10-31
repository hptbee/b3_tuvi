import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, delimiter } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeTrustedBase } from './oa1-adapter.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const RECORD_PATH = 'docs/planning/adoption/M3-D3.adoption.json';
const AUTH = 'backend/src/knowledge/semantics/domainContracts/authority.js';
const CID = 'MDC-D3/1'; // contract.id as PR #329 passes it (contractId/version); record file name comes from adoptionName 'M3-D3'
const pinSrc = (list, extra = '') => `// authority
${extra}export const TRUSTED_ADOPTION_RECORD_SHA256 = Object.freeze([${list}]);
`;
const scratch = [];
test.after(() => { for (const d of scratch) rmSync(d, { recursive: true, force: true }); });

function mk(prefix) {
    const d = realpathSync(mkdtempSync(join(tmpdir(), prefix)));
    scratch.push(d);
    return d;
}

// ssh-keygen must exist: this suite FAILS (never skips) without it. Put its directory on this process' PATH.
(function ensureSshKeygen() {
    for (const dir of [null, '/usr/bin', 'C:/Program Files/Git/usr/bin', 'C:/Program Files (x86)/Git/usr/bin']) {
        const env = dir ? { ...process.env, PATH: `${dir}${delimiter}${process.env.PATH}` } : process.env;
        if (!spawnSync('ssh-keygen', ['-?'], { env, encoding: 'utf8' }).error) { if (dir) process.env.PATH = env.PATH; return; }
    }
})();

const lf = (s) => s.replace(/\r\n/g, '\n');
const sha256 = (s) => createHash('sha256').update(s).digest('hex');

function makeRig() {
    const found = spawnSync('ssh-keygen', ['-?'], { encoding: 'utf8' });
    assert.ok(!found.error, 'ssh-keygen not found: this suite cannot run without it and must not be skipped');
    const repo = mk('b3-oa1-repo-');
    const home = mk('b3-oa1-home-');
    const keys = mk('b3-oa1-keys-');
    const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', HOME: home, USERPROFILE: home, GIT_CONFIG_GLOBAL: join(home, '.gitconfig'), TEMP: home, TMP: home, TMPDIR: home };
    const run = (cmd, args, cwd = repo, input) => spawnSync(cmd, args, { cwd, env, encoding: 'utf8', input });
    const git = (...args) => {
        const r = run('git', args);
        assert.equal(r.status, 0, `git ${args.join(' ')} failed: ${r.stderr}`);
        return r.stdout.trim();
    };
    const keygen = (name) => {
        const f = `${keys}/${name}`.replace(/\\/g, '/');
        const r = run('ssh-keygen', ['-q', '-t', 'ed25519', '-N', '', '-C', 'b3-TEST-ONLY-NOT-TRUSTED', '-f', f], keys);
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
    const commit = (msg, key = null) => {
        git('add', '-A');
        const args = key ? ['-c', 'gpg.format=ssh', '-c', `user.signingkey=${key.priv}`, 'commit', '-q', '-S', '-m', msg] : ['commit', '-q', '-m', msg];
        const r = run('git', args);
        assert.equal(r.status, 0, `commit failed: ${r.stderr}${r.stdout}`);
        return git('rev-parse', 'HEAD');
    };
    return { repo, keys, k1, k2, signers, git, run, write, commit };
}

/** Standard history: init (unsigned) -> record added -> authority pin added. origin/main = tip. */
function scenario({ recordKey = 'k1', authKey = 'k1', modifyRecord = false, trailingAuthority, signersMode = 'ok' } = {}) {
    const r = makeRig();
    const key = (n) => (n === null ? null : r[n]);
    r.write('README.md', 'init\n');
    r.write(AUTH, pinSrc(''));
    r.commit('init');
    let record = '{"schema":"b3.adoption/1","contract":"M3-D3"}\n';
    r.write(RECORD_PATH, record);
    r.commit('add adoption record', key(recordKey));
    if (modifyRecord) {
        record = '{"schema":"b3.adoption/1","contract":"M3-D3","edited":true}\n';
        r.write(RECORD_PATH, record);
        r.commit('modify adoption record', key(recordKey));
    }
    const sha = sha256(lf(record));
    r.write(AUTH, pinSrc(`'${sha}'`));
    r.commit('pin adoption record', key(authKey));
    if (trailingAuthority) {
        r.write(AUTH, pinSrc(`'${sha}'`, '// note\n'));
        r.commit('touch authority later', key(trailingAuthority.key));
    }
    const revision = r.git('rev-parse', 'HEAD');
    r.git('update-ref', 'refs/remotes/origin/main', revision);
    const allowedSignersPath = signersMode === 'ok' ? r.signers : signersMode === 'inside' ? (() => { const f = join(r.repo, 'allowed_signers'); writeFileSync(f, readFileSync(r.signers)); return f; })() : signersMode === 'missing' ? join(r.keys, 'nope') : undefined;
    const tb = makeTrustedBase({ repoRoot: r.repo, revision, allowedSignersPath });
    const evidence = (over = {}) => ({ schema: 'b3.oa1-evidence/1', contractId: CID, trustedBaseRevision: revision, recordPath: RECORD_PATH, recordSha256: sha, authorityPath: AUTH, ...over });
    return { ...r, revision, sha, tb, evidence, allowedSignersPath };
}

/** Finish a hand-built history: origin/main = HEAD; returns { revision, tb, evidence }. */
function finish(r, record) {
    const revision = r.git('rev-parse', 'HEAD');
    r.git('update-ref', 'refs/remotes/origin/main', revision);
    const sha = sha256(lf(record));
    const tb = makeTrustedBase({ repoRoot: r.repo, revision, allowedSignersPath: r.signers });
    return { revision, sha, tb, evidence: (over = {}) => ({ schema: 'b3.oa1-evidence/1', contractId: CID, trustedBaseRevision: revision, recordPath: RECORD_PATH, recordSha256: sha, authorityPath: AUTH, ...over }) };
}
function baseHistory() {
    const r = makeRig();
    r.write('README.md', 'init\n');
    r.write(AUTH, pinSrc(''));
    r.commit('init');
    const record = '{"schema":"b3.adoption/1","contract":"M3-D3"}\n';
    r.write(RECORD_PATH, record);
    r.commit('add adoption record', r.k1);
    return { r, record, sha: sha256(lf(record)) };
}

test('revoke then UNSIGNED reinstate (same occurrence count) then signed unrelated edit -> verified:false', () => {
    const { r, record, sha } = baseHistory();
    r.write(AUTH, pinSrc(`'${sha}'`)); r.commit('pin', r.k1);
    r.write(AUTH, pinSrc('', `// REVOKED: '${sha}'\n`)); r.commit('revoke', r.k1);
    r.write(AUTH, pinSrc(`'${sha}'`, '// REVOKED: x\n')); r.commit('reinstate unsigned');
    r.write(AUTH, pinSrc(`'${sha}'`, '// REVOKED: x\n// unrelated\n')); r.commit('unrelated', r.k1);
    const f = finish(r, record);
    const v = f.tb.oa1(f.evidence());
    assert.equal(v.verified, false);
    assert.equal(v.reason, 'AUTHORITY_COMMIT_NOT_OWNER_SIGNED');
});

test('unsigned intermediate logic edit after the pin, signed latest -> verified:false', () => {
    const { r, record, sha } = baseHistory();
    r.write(AUTH, pinSrc(`'${sha}'`)); r.commit('pin', r.k1);
    r.write(AUTH, pinSrc(`'${sha}'`, 'const evil = 1;\n')); r.commit('unsigned logic edit');
    r.write(AUTH, pinSrc(`'${sha}'`, 'const evil = 1;\n// ok\n')); r.commit('signed later', r.k1);
    const f = finish(r, record);
    assert.equal(f.tb.oa1(f.evidence()).verified, false);
});

test('unsigned authority.js history BEFORE the pin is allowed; signed from the pin onward -> verified:true', () => {
    const { r, record, sha } = baseHistory();
    r.write(AUTH, pinSrc('', '// unsigned pre-pin edit\n')); r.commit('unsigned pre-pin');
    r.write(AUTH, pinSrc(`'${sha}'`, '// unsigned pre-pin edit\n')); r.commit('pin', r.k1);
    r.write(AUTH, pinSrc(`'${sha}'`, '// unsigned pre-pin edit\n// later\n')); r.commit('later signed', r.k1);
    const f = finish(r, record);
    assert.equal(f.tb.oa1(f.evidence()).verified, true);
});

test('pin only in a comment (not in the active list) at the revision -> verified:false', () => {
    const { r, record, sha } = baseHistory();
    r.write(AUTH, pinSrc('', `// '${sha}'\n`)); r.commit('comment only', r.k1);
    const f = finish(r, record);
    const v = f.tb.oa1(f.evidence());
    assert.equal(v.verified, false);
    assert.equal(v.reason, 'AUTHORITY_PIN_ABSENT');
});

test('recordPath must be the adoption file of the contract (PR #329 adoptionPathFor mapping) -> mismatched pair is false', () => {
    const s = scenario();
    assert.equal(s.tb.oa1(s.evidence()).verified, true);
    assert.equal(s.tb.oa1(s.evidence({ contractId: 'MDC-D8/1' })).reason, 'RECORD_PATH_INVALID');
    assert.equal(s.tb.oa1(s.evidence({ contractId: 'MDC-D3' })).verified, false);
    assert.equal(s.tb.oa1(s.evidence({ contractId: 'M3-D3' })).verified, false);
    assert.equal(s.tb.oa1(s.evidence({ contractId: 'nope/1' })).verified, false);
});

// copy of the `ok` predicate in Lead B's trustedBaseProblems (PR #329, authority.js)
const leadBOk = (v, revision, recordSha256) => v !== null && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 4 && v.schema === 'b3.oa1-verification/1' && v.verified === true
    && v.trustedBaseRevision === revision && v.recordSha256 === recordSha256;

test('happy path: exact 4-key verification object, frozen trusted base', () => {
    const s = scenario();
    assert.ok(Object.isFrozen(s.tb));
    assert.deepEqual(Object.keys(s.tb).sort(), ['isAncestor', 'oa1', 'readText', 'revision']);
    assert.equal(s.tb.revision, s.revision);
    const v = s.tb.oa1(s.evidence());
    assert.deepEqual(v, { schema: 'b3.oa1-verification/1', verified: true, trustedBaseRevision: s.revision, recordSha256: s.sha });
    assert.equal(Object.keys(v).length, 4);
    assert.ok(leadBOk(v, s.revision, s.sha));
});

test('record modified in a second commit -> verified:false', () => {
    const s = scenario({ modifyRecord: true });
    const v = s.tb.oa1(s.evidence());
    assert.equal(v.verified, false);
    assert.equal(v.reason, 'RECORD_HISTORY_NOT_SINGLE_COMMIT');
    assert.ok(!leadBOk(v, s.revision, s.sha));
});

test('unsigned record commit -> verified:false', () => {
    const s = scenario({ recordKey: null });
    const v = s.tb.oa1(s.evidence());
    assert.equal(v.verified, false);
    assert.equal(v.reason, 'RECORD_COMMIT_NOT_OWNER_SIGNED');
});

test('record commit signed by a key that is not in the allowed-signers file -> verified:false', () => {
    const s = scenario({ recordKey: 'k2' });
    const v = s.tb.oa1(s.evidence());
    assert.equal(v.verified, false);
    assert.equal(v.reason, 'RECORD_COMMIT_NOT_OWNER_SIGNED');
});

test('authority pin commit unsigned -> verified:false', () => {
    const s = scenario({ authKey: null });
    const v = s.tb.oa1(s.evidence());
    assert.equal(v.verified, false);
    assert.equal(v.reason, 'AUTHORITY_COMMIT_NOT_OWNER_SIGNED');
});

test('a later unsigned commit touching authority.js (most recent) -> verified:false', () => {
    const s = scenario({ trailingAuthority: { key: null } });
    const v = s.tb.oa1(s.evidence());
    assert.equal(v.verified, false);
    assert.equal(v.reason, 'AUTHORITY_COMMIT_NOT_OWNER_SIGNED');
});

test('a later signed commit touching authority.js is accepted, but an unsigned pin commit beneath it is not', () => {
    const ok = scenario({ trailingAuthority: { key: 'k1' } });
    assert.equal(ok.tb.oa1(ok.evidence()).verified, true);
    const bad = scenario({ authKey: null, trailingAuthority: { key: 'k1' } });
    const v = bad.tb.oa1(bad.evidence());
    assert.equal(v.verified, false);
    assert.equal(v.reason, 'AUTHORITY_COMMIT_NOT_OWNER_SIGNED');
});

test('record not pinned in authority.js at the revision -> verified:false', () => {
    const s = scenario();
    const wrong = '0'.repeat(64);
    const v = s.tb.oa1(s.evidence({ recordSha256: wrong }));
    assert.equal(v.verified, false);
    assert.equal(v.reason, 'RECORD_SHA256_MISMATCH');
});

test('allowed-signers missing / inside the repo / not supplied -> OWNER_IDENTITY_UNVERIFIED', () => {
    for (const mode of ['inside', 'missing', 'none']) {
        const s = scenario({ signersMode: mode });
        const v = s.tb.oa1(s.evidence());
        assert.deepEqual(v, { schema: 'b3.oa1-verification/1', verified: false, reason: 'OWNER_IDENTITY_UNVERIFIED' }, mode);
    }
});

test('malformed evidence -> verified:false (wrong schema, extra key, missing key, mismatched revision, bad contractId, traversal, wrong authorityPath)', () => {
    const s = scenario();
    const cases = {
        'wrong schema': s.evidence({ schema: 'b3.oa1-evidence/2' }),
        'extra key': { ...s.evidence(), extra: 1 },
        'mismatched revision': s.evidence({ trustedBaseRevision: 'a'.repeat(40) }),
        'mismatched recordSha256': s.evidence({ recordSha256: 'f'.repeat(64) }),
        'non-hex recordSha256': s.evidence({ recordSha256: 'F'.repeat(64) }),
        'empty contractId': s.evidence({ contractId: '' }),
        'bad contractId': s.evidence({ contractId: 'a b/../c' }),
        'recordPath traversal': s.evidence({ recordPath: 'docs/planning/adoption/../../../README.md' }),
        'recordPath outside adoption dir': s.evidence({ recordPath: 'README.md' }),
        'recordPath backslash': s.evidence({ recordPath: 'docs\\planning\\adoption\\M3-D3.adoption.json' }),
        'recordPath absolute': s.evidence({ recordPath: '/docs/planning/adoption/M3-D3.adoption.json' }),
        'wrong authorityPath': s.evidence({ authorityPath: 'backend/src/knowledge/semantics/domainContracts/other.js' }),
        'null': null,
        'array': [],
        'string': 'x',
    };
    const missing = s.evidence();
    delete missing.authorityPath;
    cases['missing key'] = missing;
    for (const [name, ev] of Object.entries(cases)) {
        const v = s.tb.oa1(ev);
        assert.equal(v.verified, false, name);
        assert.equal(typeof v.reason, 'string', name);
        assert.deepEqual(Object.keys(v).sort(), ['reason', 'schema', 'verified'], name);
        assert.ok(!leadBOk(v, s.revision, s.sha), name);
    }
    // sanity: unmodified evidence still verifies after all the failures
    assert.equal(s.tb.oa1(s.evidence()).verified, true);
});

test('oa1 never throws, even for hostile evidence', () => {
    const s = scenario();
    const hostile = { get schema() { throw new Error('boom'); } };
    assert.doesNotThrow(() => s.tb.oa1(hostile));
    assert.equal(s.tb.oa1(hostile).verified, false);
    assert.equal(s.tb.oa1(undefined).verified, false);
});

test('readText: symlink and gitlink entries -> null; regular files -> bytes', () => {
    const s = scenario();
    const h = s.run('git', ['hash-object', '-w', '--stdin'], s.repo, 'README.md');
    assert.equal(h.status, 0, h.stderr);
    const linkBlob = h.stdout.trim();
    s.git('update-index', '--add', '--cacheinfo', `120000,${linkBlob},linked.txt`);
    s.git('update-index', '--add', '--cacheinfo', `160000,${'b'.repeat(40)},sub`);
    s.git('-c', 'user.name=T', '-c', 'user.email=t@b3-test.invalid', 'commit', '-q', '-m', 'add symlink and gitlink entries');
    const tip = s.git('rev-parse', 'HEAD');
    s.git('update-ref', 'refs/remotes/origin/main', tip);
    const tb = makeTrustedBase({ repoRoot: s.repo, revision: tip, allowedSignersPath: s.signers });
    assert.equal(tb.readText('linked.txt'), null);
    assert.equal(tb.readText('sub'), null);
    assert.equal(tb.readText('README.md'), 'init\n');
});

test('readText reads the BASE revision, never the working tree', () => {
    const s = scenario();
    s.write('README.md', 'tampered working tree\n');
    s.write('untracked.txt', 'not in base\n');
    assert.equal(s.tb.readText('README.md'), 'init\n');
    assert.equal(s.tb.readText('untracked.txt'), null);
    assert.equal(s.tb.readText('does/not/exist.txt'), null);
});

test('readText rejects absolute, traversal, backslash, empty, dir and odd paths -> null', () => {
    const s = scenario();
    for (const p of ['', '/README.md', 'C:/x', '../README.md', 'docs/../README.md', 'docs\\planning\\adoption', './README.md', 'docs//planning', 'docs', 'docs/', 'README.md\0', 'a/./b', null, undefined, 5, {}]) {
        assert.equal(s.tb.readText(p), null, JSON.stringify(p));
    }
    assert.equal(s.tb.readText(RECORD_PATH).includes('M3-D3'), true);
});

test('isAncestor: true only for 40-hex ancestors of the revision', () => {
    const s = scenario();
    const first = s.git('rev-list', '--max-parents=0', 'HEAD');
    assert.equal(s.tb.isAncestor(first), true);
    assert.equal(s.tb.isAncestor(s.revision), true);
    for (const bad of ['', 'HEAD', first.slice(0, 12), first.toUpperCase(), 'z'.repeat(40), '0'.repeat(40), null, undefined, 7, `${first} `, '--all']) {
        assert.equal(s.tb.isAncestor(bad), false, JSON.stringify(bad));
    }
    // a commit that is NOT an ancestor of the revision
    s.git('checkout', '-q', '-b', 'side', first);
    s.write('side.txt', 's\n');
    const side = s.commit('side');
    s.git('checkout', '-q', 'main');
    assert.equal(s.tb.isAncestor(side), false);
});

test('construction fails closed: non-hex revision, not an ancestor of the trusted ref, replace refs, grafts, bad repo', () => {
    const s = scenario();
    const mkTb = (over = {}) => makeTrustedBase({ repoRoot: s.repo, revision: s.revision, allowedSignersPath: s.signers, ...over });
    assert.throws(() => mkTb({ revision: 'HEAD' }), /OA1_ADAPTER_REVISION/);
    assert.throws(() => mkTb({ revision: s.revision.toUpperCase() }), /OA1_ADAPTER_REVISION/);
    assert.throws(() => mkTb({ revision: 'c'.repeat(40) }), /OA1_ADAPTER_REVISION/);
    assert.throws(() => mkTb({ trustedRef: 'refs/remotes/origin/missing' }), /OA1_ADAPTER_TRUSTED_REF/);
    assert.throws(() => makeTrustedBase({ repoRoot: mk('b3-oa1-notrepo-'), revision: s.revision }), /OA1_ADAPTER_/);
    // revision not an ancestor of the trusted ref
    const first = s.git('rev-list', '--max-parents=0', 'HEAD');
    s.git('update-ref', 'refs/remotes/origin/main', first);
    assert.throws(() => mkTb(), /OA1_ADAPTER_NOT_ANCESTOR_OF_TRUSTED/);
    s.git('update-ref', 'refs/remotes/origin/main', s.revision);
    assert.doesNotThrow(() => mkTb());
    // replace ref
    s.git('replace', first, s.revision);
    assert.throws(() => mkTb(), /OA1_ADAPTER_REPLACE_OR_GRAFT/);
    s.git('replace', '-d', first);
    assert.doesNotThrow(() => mkTb());
    // grafts file
    writeFileSync(join(s.repo, '.git', 'info', 'grafts'), '');
    assert.throws(() => mkTb(), /OA1_ADAPTER_REPLACE_OR_GRAFT/);
    rmSync(join(s.repo, '.git', 'info', 'grafts'));
    assert.doesNotThrow(() => mkTb());
});

test('contract with the PR #329 trustedBaseProblems predicate: success satisfies it, every failure output does not', () => {
    const s = scenario();
    const good = s.tb.oa1(s.evidence());
    assert.ok(leadBOk(good, s.revision, s.sha));
    // other revision / other sha in the expectation -> not ok
    assert.ok(!leadBOk(good, 'e'.repeat(40), s.sha));
    assert.ok(!leadBOk(good, s.revision, '1'.repeat(64)));
    const failures = [
        scenario({ recordKey: null }), scenario({ authKey: null }), scenario({ modifyRecord: true }), scenario({ signersMode: 'inside' }), scenario({ recordKey: 'k2' }),
    ];
    for (const f of failures) {
        const v = f.tb.oa1(f.evidence());
        assert.equal(v.verified, false);
        assert.ok(!leadBOk(v, f.revision, f.sha));
    }
});

test('every git invocation in the trust toolkit disables the commit-graph (a fresh clone is the trust anchor)', () => {
    for (const f of ['verify-owner-range.mjs', 'run-at-base.mjs', 'oa1-adapter.mjs']) {
        const src = readFileSync(join(HERE, f), 'utf8');
        assert.match(src, /core\.commitGraph=false/, f);
        assert.match(src, /fresh clone/i, f);
    }
});

test('oa1-adapter.mjs is dependency-free: only node: builtins and sibling verify-owner-range.mjs', () => {
    const src = readFileSync(join(HERE, 'oa1-adapter.mjs'), 'utf8');
    const specs = [...src.matchAll(/^import[^'"]*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
    assert.ok(specs.length > 0);
    for (const sp of specs) assert.ok(sp.startsWith('node:') || sp === './verify-owner-range.mjs', sp);
});
