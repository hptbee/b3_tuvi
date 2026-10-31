// OD-RESEARCH-FREEZE-EOL-01 (docs/planning/OD_RESEARCH_FREEZE_EOL_CORRECTION.md): the EOL-registration diagnosis is
// reporting only, the prepared correction stays unauthorised, and stale or placeholder declarations never authorise.
// Real research files are only read; fixtures live in temporary repositories outside the repository.
// Imported by validate-research.test.mjs so the existing research CI step runs it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { resolvePolicy, checkOverrides, checkHistoricalExtensions, authorizationStated, bufferHashes } from './validate-research.mjs';
import { PIN_FINDINGS, classifyPinMismatch, pinBlobFindings, pinBlobMismatches } from './freeze-research.mjs';

const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const CONFIG = 'scripts/research/research-ci.config.json';
const PATCH = 'docs/planning/OD_RESEARCH_FREEZE_EOL_CORRECTION.pending-config-patch.json';
const FREEZE = path.resolve('scripts/research/freeze-research.mjs');

test('EOL diagnosis: only a CRLF pin of a CR-free, exact-UTF-8 LF blob is classified as an EOL registration error', () => {
  const lf = Buffer.from('một\nhai\n', 'utf8');
  const crlfPin = sha(Buffer.from('một\r\nhai\r\n', 'utf8'));
  assert.equal(classifyPinMismatch(crlfPin, lf), PIN_FINDINGS.EOL);
  assert.equal(classifyPinMismatch(sha(Buffer.from('một\r\nba\r\n')), lf), PIN_FINDINGS.CONTENT, 'different text');
  assert.equal(classifyPinMismatch('a'.repeat(64), lf), PIN_FINDINGS.CONTENT, 'unrelated pin');
  const mixed = Buffer.from('a\r\nb\n');
  assert.equal(classifyPinMismatch(sha(Buffer.from('a\r\r\nb\r\n')), mixed), PIN_FINDINGS.CONTENT, 'a blob holding CR is never EOL-equivalent');
  const badUtf8 = Buffer.from([0x61, 0x0a, 0xff, 0x0a]);
  assert.equal(classifyPinMismatch(sha(Buffer.from([0x61, 0x0d, 0x0a, 0xff, 0x0d, 0x0a])), badUtf8), PIN_FINDINGS.CONTENT, 'no lossy UTF-8 round trip');
  assert.equal(classifyPinMismatch(crlfPin, null), PIN_FINDINGS.UNREADABLE);
});

test('EOL diagnosis never makes a pin pass: freeze --check still exits 1 and reports the finding', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'freeze-eol-'));
  try {
    const git = (...a) => execFileSync('git', ['-c', 'core.autocrlf=false', ...a], { cwd: root, stdio: 'pipe' });
    git('init', '-q');
    fs.writeFileSync(path.join(root, '.gitattributes'), '* text=auto eol=lf\n');
    fs.mkdirSync(path.join(root, 'r'));
    fs.writeFileSync(path.join(root, 'r/a.md'), 'one\ntwo\n');
    fs.writeFileSync(path.join(root, 'r/b.md'), 'changed\n');
    git('add', '.gitattributes', 'r');
    const cfg = { frozenManifest: 'm.json', frozenScope: ['r'], mutablePaths: [], researchRoot: 'r' };
    fs.mkdirSync(path.join(root, 'scripts/research'), { recursive: true });
    fs.writeFileSync(path.join(root, 'scripts/research/research-ci.config.json'), JSON.stringify(cfg));
    const pins = { 'r/a.md': sha(Buffer.from('one\r\ntwo\r\n')), 'r/b.md': sha(Buffer.from('original\n')) };
    fs.writeFileSync(path.join(root, 'm.json'), JSON.stringify({ files: pins }));
    const r = spawnSync(process.execPath, [FREEZE, '--check'], { cwd: root, encoding: 'utf8' });
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stderr, /Frozen pin does not match committed \(index\) blob: r\/a\.md \[EOL_REGISTRATION_CRLF_OF_LF_BLOB\]/);
    assert.match(r.stderr, /Frozen pin does not match committed \(index\) blob: r\/b\.md \[CONTENT_MISMATCH\]/);
    assert.deepEqual(JSON.parse(r.stdout), { wouldAdd: 0, changedExisting: 2, pinBlobMismatch: 2, eolEquivalentPin: 1 });
    const prev = process.cwd();
    process.chdir(root);
    try {
      assert.deepEqual(pinBlobFindings(pins, cfg), [{ file: 'r/a.md', finding: PIN_FINDINGS.EOL }, { file: 'r/b.md', finding: PIN_FINDINGS.CONTENT }]);
      assert.deepEqual(pinBlobMismatches(pins, cfg), ['r/a.md', 'r/b.md']);
    } finally { process.chdir(prev); }
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('a policyChanges declaration already on the base cannot authorise a new loosening', () => {
  const base = { frozenOverrides: { 'r/old.md': { sha256: 'a'.repeat(64), reason: 'earlier reviewed change', authorizedBy: 'earlier statement' } },
    policyChanges: [{ key: 'frozenOverrides', reason: 'earlier reviewed change', authorizedBy: 'earlier statement' }] };
  const added = { ...structuredClone(base), frozenOverrides: { ...base.frozenOverrides, 'r/new.md': { sha256: 'b'.repeat(64), reason: 'new unreviewed change', authorizedBy: 'anyone' } } };
  const stale = resolvePolicy(base, added);
  assert.deepEqual(stale.problems, ['Undeclared loosening of research CI policy: frozenOverrides']);
  assert.deepEqual(stale.policy.frozenOverrides, base.frozenOverrides, 'the base value stays in force');
  const fresh = structuredClone(added);
  fresh.policyChanges.push({ key: 'frozenOverrides', reason: 'new reviewed change', authorizedBy: 'new statement' });
  assert.deepEqual(resolvePolicy(base, fresh).problems, []);
  // An unchanged config with old declarations stays valid (nothing to authorise).
  assert.deepEqual(resolvePolicy(base, structuredClone(base)).problems, []);
  // The real config is unaffected when compared with itself.
  const real = read(CONFIG);
  assert.deepEqual(resolvePolicy(real, structuredClone(real)).problems, []);
});

test('pending or template authorization markers never count as authorization', () => {
  for (const v of ['PENDING_OWNER_AUTHORIZATION', 'pending_owner_authorisation', 'x PENDING_OWNER_AUTHORIZATION', '<OWNER>', ' <owner adoption reference> ', '', 'ab', undefined, 7]) {
    assert.equal(authorizationStated(v), false, String(v));
    assert.ok(checkOverrides({ 'r/a.md': { sha256: 'a'.repeat(64), reason: 'a long enough reason', authorizedBy: v } }).length > 0, String(v));
    const base = { frozenOverrides: {} };
    const head = { frozenOverrides: { 'r/a.md': { sha256: 'a'.repeat(64), reason: 'r', authorizedBy: 'owner' } }, policyChanges: [{ key: 'frozenOverrides', reason: 'a long enough reason', authorizedBy: v }] };
    assert.ok(resolvePolicy(base, head).problems.length > 0, String(v));
  }
  assert.equal(authorizationStated('owner statement on PR #1'), true);
  const git = { lsTree: () => ['docs/r/p/a.md'] };
  const overrides = { 'docs/r/p/b.md': { sha256: 'c'.repeat(64), reason: 'a long enough reason', authorizedBy: 'PENDING_OWNER_AUTHORIZATION' } };
  assert.equal(checkHistoricalExtensions({ base: 'x', git, researchRoot: 'docs/r', changedPaths: ['docs/r/p/b.md'], overrides, hashesOf: () => ['c'.repeat(64)] }).length, 1);
});

test('the prepared EOL correction is exact, unauthorised and not applied', () => {
  const patch = read(PATCH);
  const cfg = read(CONFIG);
  const manifest = read(cfg.frozenManifest);
  assert.equal(patch.status, 'PENDING_OWNER_AUTHORIZATION');
  assert.ok(!JSON.stringify(patch).includes('"authorizedBy"'), 'the prepared patch never carries an authorizedBy field');
  assert.equal(Object.keys(patch.frozenOverrides).length, 3);
  for (const [file, o] of Object.entries(patch.frozenOverrides)) {
    const blob = execFileSync('git', ['cat-file', 'blob', `HEAD:${file}`]);
    assert.equal(execFileSync('git', ['rev-parse', `HEAD:${file}`], { encoding: 'utf8' }).trim(), o.gitBlob, file);
    assert.equal(sha(blob), o.sha256, `${file}: proposed override is the sha256 of the committed blob`);
    assert.ok(bufferHashes(fs.readFileSync(file)).includes(o.sha256), `${file}: the working copy matches the proposed override`);
    assert.equal(manifest.files[file], o.manifestPin, `${file}: manifest history unchanged`);
    assert.equal(classifyPinMismatch(o.manifestPin, blob), PIN_FINDINGS.EOL, `${file}: the existing pin is the CRLF form of the committed text`);
    // Until adopted, no override exists; once adopted it must be exactly this hash.
    if (cfg.frozenOverrides?.[file]) {
      assert.equal(cfg.frozenOverrides[file].sha256, o.sha256, file);
      assert.ok(authorizationStated(cfg.frozenOverrides[file].authorizedBy), file);
    }
  }
});
