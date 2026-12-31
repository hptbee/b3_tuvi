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
import { resolvePolicy, checkOverrides, checkHistoricalExtensions, authorizationStated, authorizedOwnerLogins, baseOwnerLogins, hasPlaceholderMarker, sameDeclaration, splitOverrides, bufferHashes } from './validate-research.mjs';
import { PIN_FINDINGS, classifyPinMismatch, pinBlobFindings, pinBlobMismatches } from './freeze-research.mjs';
import { eolCorrectionState, eolCorrectionHistoryState, loadCorrectionHistory, loadBaseConfig } from './eol-correction-state.mjs';

const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const CONFIG = 'scripts/research/research-ci.config.json';
const PATCH = 'docs/planning/OD_RESEARCH_FREEZE_EOL_CORRECTION.pending-config-patch.json';
const FREEZE = path.resolve('scripts/research/freeze-research.mjs');
// The real CLI treats CI/GITHUB_ACTIONS as CI (fail closed without a base); fixtures run as a local, non-CI invocation.
const noCi = () => Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(?:CI|GITHUB_.*|RESEARCH_.*)$/.test(k)));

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
    const r = spawnSync(process.execPath, [FREEZE, '--check'], { cwd: root, encoding: 'utf8', env: noCi() });
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stderr, /Frozen pin does not match committed \(index\) blob: r\/a\.md \[EOL_REGISTRATION_CRLF_OF_LF_BLOB\]/);
    assert.match(r.stderr, /Frozen pin does not match committed \(index\) blob: r\/b\.md \[CONTENT_MISMATCH\]/);
    assert.deepEqual(JSON.parse(r.stdout), { wouldAdd: 0, changedExisting: 2, pinBlobMismatch: 2, eolEquivalentPin: 1, overridesUnauthorised: 0 });
    const prev = process.cwd();
    process.chdir(root);
    try {
      assert.deepEqual(pinBlobFindings(pins, cfg), [{ file: 'r/a.md', finding: PIN_FINDINGS.EOL }, { file: 'r/b.md', finding: PIN_FINDINGS.CONTENT }]);
      assert.deepEqual(pinBlobMismatches(pins, cfg), ['r/a.md', 'r/b.md']);
    } finally { process.chdir(prev); }
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('a policyChanges declaration already on the base cannot authorise a new loosening', () => {
  const base = { frozenOverrides: { 'r/old.md': { sha256: 'a'.repeat(64), reason: 'earlier reviewed change', authorizedBy: 'earlier statement (legacy)' } },
    policyChanges: [{ key: 'frozenOverrides', reason: 'earlier reviewed change', authorizedBy: 'earlier statement (legacy)' }] };
  const added = { ...structuredClone(base), frozenOverrides: { ...base.frozenOverrides, 'r/new.md': { sha256: 'b'.repeat(64), reason: 'new unreviewed change', authorizedBy: 'anyone' } } };
  const stale = resolvePolicy(base, added);
  assert.deepEqual(stale.problems, ['Undeclared loosening of research CI policy: frozenOverrides']);
  assert.deepEqual(stale.policy.frozenOverrides, base.frozenOverrides, 'the base value stays in force');
  const fresh = structuredClone(added);
  fresh.policyChanges.push({ key: 'frozenOverrides', reason: 'new reviewed change', authorizedBy: 'hptbee https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-999999' });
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
  assert.equal(authorizationStated('hptbee https://github.com/hptbee/b3_tuvi/pull/999999'), true);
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
    assert.equal(manifest.files[file], o.supersedesPin, `${file}: manifest history unchanged`);
    assert.equal(classifyPinMismatch(o.supersedesPin, blob), PIN_FINDINGS.EOL, `${file}: the existing pin is the CRLF form of the committed text`);
    // Until adopted, no override exists; once adopted it must be exactly this hash.
    if (cfg.frozenOverrides?.[file]) {
      assert.equal(cfg.frozenOverrides[file].sha256, o.sha256, file);
      assert.ok(authorizationStated(cfg.frozenOverrides[file].authorizedBy), file);
    }
  }
});

// ---------- M1 / L1 / L2 hardening (docs: independent security review of PR #313) ----------
const OWNER = 'hptbee https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-999999';
const ZWSP = '​';
const EVASIONS = {
  'empty': '', 'spaces': '   ', 'tabs': '\t\t\t', 'newlines': '\n \n', 'non-string number': 7, 'array': ['x'], 'undefined': undefined, 'null': null,
  'pending (spaced)': 'PENDING OWNER AUTHORIZATION', 'pending (hyphen)': 'PENDING-OWNER-AUTHORIZATION', 'pending (letter-spaced)': 'p e n d i n g',
  'pending (letter-hyphen)': 'p-e-n-d-i-n-g', 'pending (cyrillic o)': 'PENDING_OWNER_AUTHORIZATIОN', 'pending (cyrillic e, i)': 'PЕNDіNG',
  'pending (greek)': 'ΡΕNDING', 'pending (zero-width)': `PENDING${ZWSP}_OWNER_AUTHORIZATION`, 'pending (ZWJ in word)': 'PEN‍DING',
  'pending (soft hyphen)': 'PEN­DING', 'pending (word joiner / BOM)': 'PEND⁠ING﻿', 'pending (fullwidth)': 'ＰENDING_OWNER_AUTHORIZATION',
  'pending (accent)': 'Pénding', 'pending (lowercase)': 'pending', 'tbd': 'TBD', 'tbd (spaced)': 't b d', 'todo': 'TODO', 'todo (hyphen)': 'to-do',
  'todo (letter-spaced)': 't o d o', 'n/a': 'n/a', 'template braces': '{{OWNER}}', 'template braces wrapped': `${OWNER} {{x}}`, 'template angle': '<OWNER> ref',
  'template angle embedded': `${OWNER} <owner>`, 'template bracket': '[OWNER]', 'template shell': '${OWNER}', 'simulation': 'SIMULATION-ONLY-NOT-ADOPTED',
  'not-adopted': 'not adopted', 'not_adopted': 'NOT_ADOPTED', 'placeholder': 'placeholder', 'owner_here': 'OWNER_HERE', 'owner here': 'owner here',
  'marker appended to a valid reference': `${OWNER} (pending)`,
  'no owner login': 'https://github.com/hptbee/b3_tuvi/pull/999999',
  'login only inside the URL': 'see https://github.com/hptbee/b3_tuvi/pull/999999',
  'other login': 'someone-else https://github.com/hptbee/b3_tuvi/pull/999999',
  'lookalike login (cyrillic r)': 'hрtbee https://github.com/hptbee/b3_tuvi/pull/999999',
  'login prefix of another login': 'hptbeeX https://github.com/hptbee/b3_tuvi/pull/999999',
  // N1: references must point into THIS repository; a bare #N is not a reference; more markers; digit and letter look-alikes.
  'other repository': 'hptbee https://github.com/evil/x/pull/999999', 'other repo of the owner': 'hptbee https://github.com/hptbee/other/pull/999999',
  'other owner same repo name': 'hptbee https://github.com/evil/b3_tuvi/pull/999999', 'bare #N': 'hptbee #1', 'PR #N': 'hptbee approved in PR #999999',
  'bad fragment': 'hptbee https://github.com/hptbee/b3_tuvi/pull/999999#discussion-1', 'trailing path': 'hptbee https://github.com/hptbee/b3_tuvi/pull/999999/files',
  'tba': 'TBA', 'fixme': 'FIXME', 'xxx': 'XXX', 'awaiting': 'awaiting owner', 'draft': 'draft', 'awaiting inside a reference': `${OWNER} awaiting`,
  'simulation (zero)': 'SIMULATI0N', 'simulation (ell)': 'SlMULATION', 'simulation (one)': 'S1MULATION', 'pending (ell)': 'PENDlNG', 'pending (one)': 'PEND1NG',
  'pending (pipe)': 'PEND|NG', 'pending (five)': '5IMULATION', 'placeholder (zero)': 'PLACEH0LDER', 'placeholder (one)': 'P1ACEHOLDER', 'not-adopted (zero)': 'N0T-ADOPTED',
  'fixme (dollar)': 'FIXME $$$',
  'no reference': 'hptbee approved this in chat', 'free text from an agent': 'User request: fix conflict with main',
  'non-GitHub URL': 'hptbee https://example.com/b3_tuvi/pull/999999', 'http URL': 'hptbee http://github.com/hptbee/b3_tuvi/pull/999999',
};
const OVERRIDE_REASON = 'a long enough reason';

test('M1: every listed evasion and placeholder fails authorizationStated, checkOverrides and a policyChanges declaration', () => {
  const owners = ['hptbee'];
  for (const [name, v] of Object.entries(EVASIONS)) {
    assert.equal(authorizationStated(v, { owners }), false, name);
    assert.ok(checkOverrides({ 'r/a.md': { sha256: 'a'.repeat(64), reason: OVERRIDE_REASON, authorizedBy: v } }).length > 0, `override: ${name}`);
    const head = { frozenOverrides: { 'r/a.md': { sha256: 'a'.repeat(64), reason: 'r', authorizedBy: OWNER } }, policyChanges: [{ key: 'frozenOverrides', reason: OVERRIDE_REASON, authorizedBy: v }] };
    assert.ok(resolvePolicy({ frozenOverrides: {} }, head).problems.length > 0, `declaration: ${name}`);
  }
});

test('M1: a well-formed owner reference passes, including variants that only add whitespace or invisible characters', () => {
  const owners = ['hptbee'];
  for (const v of [OWNER, 'Reviewed by HPTBEE: https://github.com/hptbee/b3_tuvi/issues/999999', `  hptbee${ZWSP} https://github.com/hptbee/b3_tuvi/pull/999999 `,
    'owner hptbee, https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-999998']) assert.equal(authorizationStated(v, { owners }), true, v);
  assert.equal(authorizationStated('prod-owner https://github.com/hptbee/b3_tuvi/pull/999999', { owners: ['hptbee', 'prod-owner'] }), true, 'an authorized product owner login');
  assert.equal(authorizationStated('prod-owner https://github.com/hptbee/b3_tuvi/pull/999999', { owners }), false, 'an unlisted login');
  assert.deepEqual(authorizedOwnerLogins(() => JSON.stringify({ reviewers: [
    { githubLogin: 'Prod-Owner', kind: 'human', roles: ['product_owner'] }, { githubLogin: 'editor', kind: 'human', roles: ['vietnamese_editorial'] },
    { githubLogin: 'bot', kind: 'ai', roles: ['product_owner'] }] })), ['hptbee', 'prod-owner'], 'only human product owners join the bootstrap owner');
  assert.deepEqual(authorizedOwnerLogins(() => { throw new Error('unreadable'); }), ['hptbee'], 'an unreadable list adds nobody');
  assert.equal(hasPlaceholderMarker('Reviewed the spending plan'), true, 'fail closed: the marker is found even inside a longer word');
  assert.equal(hasPlaceholderMarker('Owner approved the reconciliation'), false);
});

test('M1: a base declaration copied with whitespace, case or invisible-character changes is not new', () => {
  const entry = { key: 'frozenOverrides', reason: 'earlier reviewed change', authorizedBy: OWNER };
  const base = { frozenOverrides: {}, policyChanges: [entry] };
  const loosen = { 'r/new.md': { sha256: 'b'.repeat(64), reason: 'new unreviewed change', authorizedBy: OWNER } };
  for (const copy of [{ ...entry, reason: `${entry.reason} ` }, { ...entry, reason: entry.reason.toUpperCase() }, { ...entry, reason: `${entry.reason}${ZWSP}` }, { ...entry, reason: entry.reason.replace(' ', '  ') }]) {
    const head = { frozenOverrides: loosen, policyChanges: [entry, copy] };
    assert.ok(resolvePolicy(base, head).problems.includes('Undeclared loosening of research CI policy: frozenOverrides'), JSON.stringify(copy.reason));
  }
  const genuinelyNew = { frozenOverrides: loosen, policyChanges: [entry, { key: 'frozenOverrides', reason: 'a different reviewed change', authorizedBy: OWNER }] };
  assert.deepEqual(resolvePolicy(base, genuinelyNew).problems, []);
  assert.equal(sameDeclaration(entry, { ...entry, reason: ` ${entry.reason.toUpperCase()} ` }), true);
  assert.equal(sameDeclaration(entry, { ...entry, key: 'metricFloors' }), false);
});

test('L2: policyChanges is add-only: deleting or rewriting a past declaration is a problem', () => {
  const a = { key: 'frozenOverrides', reason: 'earlier reviewed change', authorizedBy: OWNER };
  const b = { key: 'claimPins', reason: 'another reviewed change', authorizedBy: OWNER };
  const base = { policyChanges: [a, b] };
  assert.deepEqual(resolvePolicy(base, { policyChanges: [a, b] }).problems, []);
  assert.deepEqual(resolvePolicy(base, { policyChanges: [a, b, { ...a, reason: 'a new reviewed change' }] }).problems, [], 'adding is allowed');
  for (const policyChanges of [[], [a], [{ ...a, reason: `${a.reason} ` }, b], [{ ...a, authorizedBy: 'edited' }, b], undefined]) {
    const problems = resolvePolicy(base, { policyChanges }).problems;
    assert.ok(problems.some((p) => p.startsWith('Policy change declaration removed or rewritten')), JSON.stringify(policyChanges));
  }
  const real = read(CONFIG);
  assert.deepEqual(resolvePolicy(real, structuredClone(real)).problems, [], 'the real config is add-only against itself');
});

test('M1: unchanged base overrides keep the basic check, new or changed ones need the owner reference; no base means basic only', () => {
  const legacy = { sha256: 'a'.repeat(64), reason: 'earlier reviewed change', authorizedBy: 'User request: fix conflict with main' };
  const base = { 'r/a.md': legacy };
  assert.deepEqual(checkOverrides({ 'r/a.md': legacy }, base), []);
  assert.deepEqual(checkOverrides({ 'r/a.md': { ...legacy, authorizedBy: `${legacy.authorizedBy} ` } }, base), [], 'unchanged after normalisation');
  assert.ok(checkOverrides({ 'r/a.md': { ...legacy, sha256: 'b'.repeat(64) } }, base).length > 0, 'a changed hash is a new declaration');
  assert.ok(checkOverrides({ 'r/b.md': legacy }, base).length > 0, 'a new path is a new declaration');
  assert.ok(checkOverrides({ 'r/a.md': { ...legacy, authorizedBy: 'PENDING' } }, base).length > 0, 'a placeholder never passes, even for a base entry');
  assert.deepEqual(checkOverrides({ 'r/b.md': legacy }, null), [], 'local non-authoritative mode');
  assert.deepEqual(checkOverrides({ 'r/b.md': { ...legacy, authorizedBy: OWNER } }, base), []);
});

test('L1: freeze honours only authorised overrides, and --check fails on an unauthorised one', () => {
  const good = { sha256: 'a'.repeat(64), reason: 'a long enough reason', authorizedBy: OWNER };
  const bad = { sha256: 'b'.repeat(64), reason: 'a long enough reason', authorizedBy: 'PENDING_OWNER_AUTHORIZATION' };
  const split = splitOverrides({ 'r/good.md': good, 'r/bad.md': bad, 'r/none.md': { sha256: 'c'.repeat(64) } }, {});
  assert.deepEqual(Object.keys(split.accepted), ['r/good.md']);
  assert.deepEqual(split.rejected.sort(), ['r/bad.md', 'r/none.md']);

  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'freeze-override-'));
  try {
    const git = (...a) => execFileSync('git', ['-c', 'core.autocrlf=false', ...a], { cwd: root, stdio: 'pipe' });
    git('init', '-q');
    fs.writeFileSync(path.join(root, '.gitattributes'), '* text=auto eol=lf\n');
    fs.mkdirSync(path.join(root, 'r'));
    fs.writeFileSync(path.join(root, 'r/a.md'), 'changed\n');
    git('add', '.gitattributes', 'r');
    const blobSha = sha(Buffer.from('changed\n'));
    const run = (override) => {
      const cfg = { frozenManifest: 'm.json', frozenScope: ['r'], mutablePaths: [], researchRoot: 'r', frozenOverrides: { 'r/a.md': override } };
      fs.mkdirSync(path.join(root, 'scripts/research'), { recursive: true });
      fs.writeFileSync(path.join(root, 'scripts/research/research-ci.config.json'), JSON.stringify(cfg));
      fs.writeFileSync(path.join(root, 'm.json'), JSON.stringify({ files: { 'r/a.md': sha(Buffer.from('original\n')) } }));
      return spawnSync(process.execPath, [FREEZE, '--check'], { cwd: root, encoding: 'utf8', env: noCi() });
    };
    const ok = run({ sha256: blobSha, reason: 'a long enough reason', authorizedBy: OWNER });
    assert.equal(ok.status, 0, ok.stderr);
    assert.equal(JSON.parse(ok.stdout).overridesUnauthorised, 0);
    for (const authorizedBy of ['PENDING_OWNER_AUTHORIZATION', 'p e n d i n g', '   ', 'SIMULATION-ONLY-NOT-ADOPTED']) {
      const r = run({ sha256: blobSha, reason: 'a long enough reason', authorizedBy });
      assert.equal(r.status, 1, authorizedBy);
      assert.match(r.stderr, /Frozen override ignored, authorization missing or invalid: r\/a\.md/);
      assert.match(r.stderr, /Existing frozen entry changed \(not rewritten\): r\/a\.md/, 'the override no longer widens the pin');
      assert.equal(JSON.parse(r.stdout).overridesUnauthorised, 1);
    }
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('L4: the pending EOL correction keeps the superseded pin and stays unauthorised; the live config is UNAPPLIED or correctly APPLIED', () => {
  const patch = read(PATCH);
  for (const [file, o] of Object.entries(patch.frozenOverrides)) {
    assert.match(o.supersedesPin, /^[a-f0-9]{64}$/, file);
    assert.ok(!('manifestPin' in o), 'the field is named supersedesPin');
    assert.equal(read(read(CONFIG).frozenManifest).files[file], o.supersedesPin, `${file}: supersedesPin is the pin in force`);
  }
  assert.equal(patch.status, 'PENDING_OWNER_AUTHORIZATION');
  assert.ok(!JSON.stringify(patch).includes('"authorizedBy"'));
  // D3: the tripwire is a state classifier, not "never applied": a correct owner application is APPLIED and passes;
  // only an INCONSISTENT config (partial, wrong hash, placeholder, extra override, rewritten pin) fails. Today: UNAPPLIED.
  const cfg = read(CONFIG);
  const { state, problems } = eolCorrectionHistoryState({ patch, config: cfg, ...loadCorrectionHistory({ patch, configPath: CONFIG }), manifest: read(cfg.frozenManifest), owners: ['hptbee'] });
  assert.notEqual(state, 'INCONSISTENT', problems.join('; '));
  if (!Object.keys(patch.frozenOverrides).some((f) => cfg.frozenOverrides?.[f])) assert.equal(state, 'UNAPPLIED', 'the live config does not carry the correction today');
});

// ---------- D3: the unapplied tripwire must not fail a correct owner application ----------
// SYNTHETIC test fixture only: issue 999999 is not an owner adoption and is never written to a committed config.
const SYNTHETIC_OWNER_REF = 'hptbee https://github.com/hptbee/b3_tuvi/issues/999999';
const oldL4Holds = (cfg, patch) => Object.keys(patch.frozenOverrides).every((file) => cfg.frozenOverrides?.[file] === undefined);
function appliedFixture(authorizedBy = SYNTHETIC_OWNER_REF) {
  // The base is the pre-correction config from Git (HEAD, or the parent of the commit that introduced the
  // correction), never the live working file: after a correct owner application the live file already holds it.
  const patch = read(PATCH), baseConfig = loadBaseConfig({ patch, configPath: CONFIG }), manifest = read(baseConfig.frozenManifest);
  const config = structuredClone(baseConfig);
  for (const [file, o] of Object.entries(patch.frozenOverrides)) config.frozenOverrides[file] = { sha256: o.sha256, reason: patch.reason, authorizedBy, supersedesPin: o.supersedesPin, gitBlob: o.gitBlob };
  config.policyChanges.push({ key: 'frozenOverrides', reason: patch.reason, authorizedBy });
  return { patch, baseConfig, config, manifest, owners: ['hptbee'] };
}
const stateOf = (fx) => eolCorrectionState(fx);

test('L4b: a correct owner application is APPLIED, not a tripwire failure', () => {
  const fx = appliedFixture();
  assert.equal(oldL4Holds(fx.config, fx.patch), false, 'the old "patch files absent" L4 predicate would reject a correct application');
  assert.deepEqual(stateOf(fx), { state: 'APPLIED', problems: [] });
  assert.equal(stateOf({ ...fx, config: fx.baseConfig }).state, 'UNAPPLIED');
  assert.equal(stateOf({ ...fx, baseConfig: undefined }).state, 'INCONSISTENT', 'APPLIED needs a base to compare');
  assert.match(stateOf({ ...fx, baseConfig: undefined }).problems.join(), /no base config to compare/);
});

test('L4 history: independent later authorization preserves exact adoption but never rewrites it', () => {
  const fx = appliedFixture(), appliedConfig = structuredClone(fx.config);
  const laterPath = 'docs/knowledge/research/other/independent.md';
  const later = { sha256: 'd'.repeat(64), reason: 'Separately authorized later frozen correction', authorizedBy: SYNTHETIC_OWNER_REF };
  fx.config.frozenOverrides[laterPath] = later;
  fx.config.policyChanges.push({ key: 'frozenOverrides', reason: later.reason, authorizedBy: later.authorizedBy });
  assert.equal(eolCorrectionState(fx).state, 'INCONSISTENT', 'the initial-adoption classifier remains strict');
  assert.deepEqual(eolCorrectionHistoryState({ ...fx, appliedConfig }), { state: 'APPLIED', problems: [] });
  for (const mutate of [
    c => { c.frozenOverrides[laterPath].authorizedBy = 'PENDING_OWNER_AUTHORIZATION'; },
    c => { c.policyChanges.pop(); },
    c => { delete c.frozenOverrides[Object.keys(fx.patch.frozenOverrides)[0]]; },
    c => { c.policyChanges[0].reason += ' changed'; },
    c => { c.policyChanges.push({ ...appliedConfig.policyChanges.at(-1) }); },
    c => { c.policyChanges = {}; },
    c => { c.frozenOverrides = null; },
  ]) {
    const config = structuredClone(fx.config); mutate(config);
    assert.equal(eolCorrectionHistoryState({ ...fx, config, appliedConfig }).state, 'INCONSISTENT');
  }
  assert.equal(eolCorrectionHistoryState({ ...fx, appliedConfig: fx.baseConfig }).state, 'INCONSISTENT');
  const badManifest = structuredClone(fx.manifest);
  const f = Object.keys(fx.patch.frozenOverrides)[0]; badManifest.files[f] = fx.patch.frozenOverrides[f].sha256;
  assert.equal(eolCorrectionHistoryState({ ...fx, appliedConfig, manifest: badManifest }).state, 'INCONSISTENT');
});

test('L4 history: Git-backed complete removal cannot masquerade as never applied', () => {
  const fx = appliedFixture(), repo = fs.mkdtempSync(path.join(os.tmpdir(), 'eol-history-removal-'));
  try {
    const git = (...args) => execFileSync('git', args, { cwd: repo, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    git('init', '-q', '-b', 'main');
    const configPath = 'config.json';
    const commit = config => {
      fs.writeFileSync(path.join(repo, configPath), JSON.stringify(config, null, 2) + '\n');
      git('add', configPath);
      git('-c', 'user.name=Synthetic Fixture', '-c', 'user.email=fixture@example.invalid', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'SYNTHETIC');
    };
    const lookup = () => loadCorrectionHistory({ patch: fx.patch, configPath, cwd: repo });
    commit(fx.baseConfig);
    assert.equal(eolCorrectionHistoryState({ ...fx, config: fx.baseConfig, ...lookup() }).state, 'UNAPPLIED');
    commit(fx.config);
    const adoptionCommit = git('rev-parse', 'HEAD');
    assert.equal(eolCorrectionHistoryState({ ...fx, ...lookup() }).state, 'APPLIED');
    commit(fx.baseConfig); // remove the entire accepted application in a later commit
    const history = lookup();
    assert.equal(history.lookupStatus, 'ERROR', 'history detects removal of the actual application');
    assert.equal(eolCorrectionHistoryState({ ...fx, config: fx.baseConfig, ...history }).state, 'INCONSISTENT');
    const unreadable = loadCorrectionHistory({ patch: fx.patch, configPath: 'missing-config.json', cwd: repo });
    assert.equal(unreadable.lookupStatus, 'ERROR');
    assert.equal(eolCorrectionHistoryState({ ...fx, config: fx.baseConfig, ...unreadable }).state, 'INCONSISTENT');
    commit(fx.config); // restoration must not erase a previously observed deletion
    const restoredCommit = git('rev-parse', 'HEAD');
    const graft = path.join(repo, '.git', 'info', 'grafts');
    fs.writeFileSync(graft, restoredCommit + ' ' + adoptionCommit + '\n');
    assert.equal(lookup().lookupStatus, 'ERROR', 'legacy graft cannot hide the removed adoption');
    fs.unlinkSync(graft);
    const alternate = path.join(repo, 'synthetic-alternate-graft');
    fs.writeFileSync(alternate, restoredCommit + ' ' + adoptionCommit + '\n');
    const saved = process.env.GIT_GRAFT_FILE;
    try { process.env.GIT_GRAFT_FILE = alternate; assert.equal(lookup().lookupStatus, 'ERROR', 'alternate graft env cannot hide removal'); }
    finally { if (saved === undefined) delete process.env.GIT_GRAFT_FILE; else process.env.GIT_GRAFT_FILE = saved; }

    assert.equal(lookup().lookupStatus, 'ERROR');
    const shallow = fs.mkdtempSync(path.join(os.tmpdir(), 'eol-history-shallow-'));
    try {
      execFileSync('git', ['clone', '--quiet', '--depth', '1', `file://${repo}`, shallow], { stdio: 'pipe' });
      const unavailable = loadCorrectionHistory({ patch: fx.patch, configPath, cwd: shallow });
      assert.equal(unavailable.lookupStatus, 'ERROR');
      assert.equal(eolCorrectionHistoryState({ ...fx, ...unavailable }).state, 'INCONSISTENT');
    } finally { fs.rmSync(shallow, { recursive: true, force: true }); }
  } finally { fs.rmSync(repo, { recursive: true, force: true }); }
});

test('L4c: every inconsistent application is reported with a specific problem', () => {
  const files = Object.keys(read(PATCH).frozenOverrides);
  const cases = {
    'partial application (one override)': [(fx) => { delete fx.config.frozenOverrides[files[2]]; }, /partial application/],
    'declaration without overrides': [(fx) => { for (const f of files) delete fx.config.frozenOverrides[f]; }, /without the three frozenOverrides/],
    'wrong sha256': [(fx) => { fx.config.frozenOverrides[files[0]].sha256 = 'a'.repeat(64); }, /sha256 differs/],
    'wrong supersedesPin': [(fx) => { fx.config.frozenOverrides[files[0]].supersedesPin = 'b'.repeat(64); }, /supersedesPin differs/],
    'wrong gitBlob': [(fx) => { fx.config.frozenOverrides[files[1]].gitBlob = 'c'.repeat(40); }, /gitBlob differs/],
    'changed reason': [(fx) => { fx.config.frozenOverrides[files[1]].reason += ' extra'; }, /reason differs/],
    'placeholder authorizedBy': [(fx) => { for (const o of [...Object.values(fx.config.frozenOverrides).slice(2), fx.config.policyChanges.at(-1)]) o.authorizedBy = 'PENDING_OWNER_AUTHORIZATION'; }, /not a valid owner authorization/],
    'marker authorizedBy': [(fx) => { for (const o of [...Object.values(fx.config.frozenOverrides).slice(2), fx.config.policyChanges.at(-1)]) o.authorizedBy = 'OWNER_WRITES_THIS_VALUE'; }, /not a valid owner authorization/],
    'authorizedBy differs between places': [(fx) => { fx.config.policyChanges.at(-1).authorizedBy = 'hptbee https://github.com/hptbee/b3_tuvi/issues/999998'; }, /not the same value in all four places/],
    'extra override for another file': [(fx) => { fx.config.frozenOverrides['docs/knowledge/research/other/x.md'] = { sha256: 'd'.repeat(64), reason: fx.patch.reason, authorizedBy: SYNTHETIC_OWNER_REF }; }, /extra frozenOverrides key added/],
    'rewritten manifest pin': [(fx) => { fx.manifest.files[files[0]] = fx.patch.frozenOverrides[files[0]].sha256; }, /manifest pin no longer equals supersedesPin/],
    'policyChanges inserted before existing entries': [(fx) => { fx.config.policyChanges.unshift(fx.config.policyChanges.pop()); }, /not preserved as a prefix/],
    'second declaration appended': [(fx) => { fx.config.policyChanges.push({ ...fx.config.policyChanges.at(-1) }); }, /exactly one appended/],
    'missing declaration': [(fx) => { fx.config.policyChanges.pop(); }, /no frozenOverrides policyChanges declaration/],
    'base override rewritten': [(fx) => { Object.values(fx.config.frozenOverrides)[0].reason += '!'; }, /base frozenOverrides entry changed/],
    'other policy key changed': [(fx) => { fx.config.purpose = `${fx.config.purpose} changed`; }, /other than frozenOverrides and policyChanges/],
  };
  for (const [name, [mutate, expected]] of Object.entries(cases)) {
    const fx = appliedFixture();
    mutate(fx);
    const r = stateOf(fx);
    assert.equal(r.state, 'INCONSISTENT', name);
    assert.match(r.problems.join('\n'), expected, name);
  }
});

test('N1: only references into this repository count (issuecomment URLs included), with plain synthetic numbers', () => {
  const owners = ['hptbee'];
  for (const v of ['hptbee https://github.com/hptbee/b3_tuvi/pull/999999', 'hptbee https://github.com/hptbee/b3_tuvi/issues/999999#issuecomment-999999',
    'hptbee https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-999999, as discussed']) assert.equal(authorizationStated(v, { owners }), true, v);
  assert.equal(authorizationStated('hptbee #999999', { owners }), false);
});

test('N2: owner logins come from the BASE reviewer list; a login added by the change never counts', () => {
  const list = (...logins) => Buffer.from(JSON.stringify({ reviewers: logins.map((githubLogin) => ({ githubLogin, kind: 'human', roles: ['product_owner'] })) }));
  const gitAt = (files) => ({ show: (sha, p) => files[`${sha}:${p}`] ?? null });
  const path0 = 'docs/knowledge/releases/authorized-reviewers.json';
  assert.deepEqual(baseOwnerLogins(gitAt({ [`b:${path0}`]: list('prod-owner') }), 'b'), ['hptbee', 'prod-owner']);
  assert.deepEqual(baseOwnerLogins(gitAt({}), 'b'), ['hptbee'], 'absent at the base: nobody added');
  assert.deepEqual(baseOwnerLogins(gitAt({ [`b:${path0}`]: Buffer.from('not json') }), 'b'), ['hptbee']);
  assert.deepEqual(baseOwnerLogins(null, null), ['hptbee'], 'local non-authoritative mode');
  assert.throws(() => baseOwnerLogins(null, null, { ci: true }), /CI fails closed/, 'no base in CI fails closed');
  // The head adds "mallory" to its own list; the base list does not have her, so her reference is refused for the same change.
  const ref = 'mallory https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-999999';
  const headOwners = baseOwnerLogins(gitAt({ [`b:${path0}`]: list() }), 'b');
  assert.equal(authorizationStated(ref, { owners: headOwners }), false);
  assert.equal(authorizationStated(ref, { owners: baseOwnerLogins(gitAt({ [`b:${path0}`]: list('mallory') }), 'b') }), true, 'a login already on the base counts');
  const head = { frozenOverrides: { 'r/a.md': { sha256: 'a'.repeat(64), reason: 'r', authorizedBy: ref } }, policyChanges: [{ key: 'frozenOverrides', reason: OVERRIDE_REASON, authorizedBy: ref }] };
  assert.ok(resolvePolicy({ frozenOverrides: {} }, head, { owners: headOwners }).problems.length > 0);
  assert.deepEqual(resolvePolicy({ frozenOverrides: {} }, head, { owners: ['hptbee', 'mallory'] }).problems, []);
  assert.ok(checkOverrides({ 'r/a.md': { sha256: 'a'.repeat(64), reason: OVERRIDE_REASON, authorizedBy: ref } }, {}, { owners: headOwners }).length > 0);
});

test('N3: freeze --check fails closed in CI when no trusted base can be resolved, and is lenient only locally', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'freeze-ci-'));
  try {
    const git = (...a) => execFileSync('git', ['-c', 'core.autocrlf=false', ...a], { cwd: root, stdio: 'pipe' });
    git('init', '-q');
    fs.mkdirSync(path.join(root, 'r'));
    fs.writeFileSync(path.join(root, 'r/a.md'), 'one\n');
    git('add', 'r');
    const cfg = { frozenManifest: 'm.json', frozenScope: ['r'], mutablePaths: [], researchRoot: 'r' };
    fs.mkdirSync(path.join(root, 'scripts/research'), { recursive: true });
    fs.writeFileSync(path.join(root, 'scripts/research/research-ci.config.json'), JSON.stringify(cfg));
    fs.writeFileSync(path.join(root, 'm.json'), JSON.stringify({ files: { 'r/a.md': sha(Buffer.from('one\n')) } }));
    const run = (extra) => spawnSync(process.execPath, [FREEZE, '--check'], { cwd: root, encoding: 'utf8', env: { ...noCi(), ...extra } });
    assert.equal(run({}).status, 0, 'local run without a base is allowed');
    for (const extra of [{ CI: 'true' }, { GITHUB_ACTIONS: 'true' }, { CI: '1' }]) {
      const r = run(extra);
      assert.equal(r.status, 1, JSON.stringify(extra));
      assert.match(r.stderr, /Trusted base unavailable; CI fails closed/);
    }
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
