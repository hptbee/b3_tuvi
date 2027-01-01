// Regression tests for the research CI. Real research files are only read. Every corruption is applied to an
// in-memory copy, a stub, an injected fake git, or a temporary file outside the repository.
import './validate-van-xuong-compat.test.mjs';
import './freeze-eol-correction.test.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import crypto from 'node:crypto';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import {
  validateResearch, makeGit, checkFrozen, checkManifestChanges, checkScopeCoverage, trustFromBase, resolvePolicy, resolveRange,
  checkHistoricalExtensions, checkOverrides, applyOverrides, checkIndex, checkRefreshPin, checkRecords, checkComparisonEndpoints, checkClaims,
  packetsToValidate, discoverNewPackets, partitionPacketChecks, packetCommands, runPacketCommands, fileHashes, bufferHashes,
} from './validate-research.mjs';
import { storedBytes, proposeAdditions, pinBlobMismatches } from './freeze-research.mjs';
import { buildIndex } from '../../docs/knowledge/research/knowledge-first-batch-35/refresh-index.mjs';
import { checkEmbeddedSpans } from '../../docs/knowledge/research/knowledge-first-batch-18/validate.mjs';
import { validateStatuses } from '../../docs/knowledge/research/knowledge-first-batch-7/validate.mjs';
import { requiresBrowser } from '../../.github/scripts/browser-test-scope.mjs';

const R = 'docs/knowledge/research';
const OWNER_REF = 'hptbee, https://github.com/hptbee/b3_tuvi/pull/999999#issuecomment-999999';
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const cfg = read('scripts/research/research-ci.config.json');
const index = read(`${R}/KNOWLEDGE_RECORD_INDEX.json`);
const loaded = index.recordFiles.flatMap((file) => read(file).records.map((record) => ({ file, record })));
const sources = read('docs/knowledge/sources.json');
const comparisons = index.recordFiles.flatMap((f) => { const p = f.replace('knowledge-records.json', 'comparisons.json'); return fs.existsSync(p) ? read(p).comparisons : []; });
const recordsOnly = loaded.map((x) => x.record);
const clone = (x) => structuredClone(x);
const nonEmptyOnDisk = fs.readdirSync(R).map((d) => `${R}/${d}/knowledge-records.json`).filter((f) => fs.existsSync(f) && read(f).records.length);
const H = (s) => bufferHashes(Buffer.from(s))[0];

test('Git trust reader returns complete synthetic inventory blobs above 1 MiB', () => {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'research-large-blob-'));
  try {
    const content=Buffer.from('SYNTHETIC-NOT-SOURCE-TEXT\n'.repeat(100000));
    fs.writeFileSync(path.join(root,'inventory.json'),content);
    const git=args=>execFileSync('git',args,{cwd:root,stdio:'pipe'});
    git(['init','-q']);git(['add','inventory.json']);
    git(['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-qm','synthetic inventory']);
    const actual=makeGit(root).show('HEAD','inventory.json');
    assert.ok(actual.equals(content));
    assert.equal(makeGit(root).show('HEAD','absent.json'),null);
  } finally { fs.rmSync(root,{recursive:true,force:true}); }
});

test('batched Git trust reader: exact bytes, literal paths, absent/nonblob/invalid commit, mutable refs and adapter fallback', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'research-git-batch-'));
  try {
    const run = args => execFileSync('git', args, { cwd: root, stdio: 'pipe', maxBuffer: 16 * 1024 * 1024 });
    run(['init', '-q']);
    fs.mkdirSync(path.join(root, 'dir'));
    const large = Buffer.alloc(2 * 1024 * 1024, 0xff);
    const binary = Buffer.from([0, 10, 13, 255, 128, 10]);
    const special = 'dir/space and ü.json';
    const news = process.platform === 'win32' ? 'dir/tab-as-text' : 'dir/new\nline\tfile';
    fs.writeFileSync(path.join(root, special), binary);
    fs.writeFileSync(path.join(root, news), Buffer.from('literal\n'));
    fs.writeFileSync(path.join(root, 'large'), large);
    fs.writeFileSync(path.join(root, 'empty'), Buffer.alloc(0));
    run(['add', '.']);
    const commit = () => run(['-c', 'user.name=Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'snapshot']);
    commit();
    const first = run(['rev-parse', 'HEAD']).toString('utf8').trim();
    const git = makeGit(root);
    const paths = [special, news, 'large', 'empty', 'missing'];
    const all = git.showMany('HEAD', paths);
    for (const p of paths.slice(0, -1)) assert.ok(all.get(p).equals(run(['cat-file', 'blob', `${first}:${p}`])), p);
    assert.deepEqual(all.get(special), binary);
    assert.ok(all.get('large').equals(large));
    assert.equal(all.get('missing'), null);
    assert.ok(git.lsTree(first, ['dir']).includes(news));
    assert.throws(() => git.showMany(first, ['dir']), /Not a Git blob/);
    assert.throws(() => git.showMany(first, ['dir/../large']), /Invalid Git blob path/);
    assert.throws(() => git.showMany('invalid-commit-does-not-exist', ['missing']));
    assert.throws(() => git.showMany('invalid-commit-does-not-exist', []));
    const blob = run(['rev-parse', `HEAD:${special}`]).toString('utf8').trim();
    assert.throws(() => git.showMany(blob, ['missing']));
    // A returned Buffer is independent of future reads, even for identical Git object IDs.
    all.get(special)[0] = 99;
    assert.deepEqual(git.show(first, special), binary);
    fs.writeFileSync(path.join(root, special), 'later');
    run(['add', '.']); commit();
    assert.deepEqual(git.show('HEAD', special), Buffer.from('later'));
    assert.deepEqual(git.show(first, special), binary);
    // Replacement refs cannot alter a named immutable snapshot.
    run(['replace', first, 'HEAD']);
    assert.deepEqual(makeGit(root).show(first, special), binary);
    run(['replace', '-d', first]);
    const graft = path.join(root, '.git', 'info', 'grafts');
    fs.writeFileSync(graft, run(['rev-parse','HEAD']).toString('utf8').trim()+'\n');
    assert.throws(() => git.show(first, special), /info\/grafts/);
    assert.throws(() => git.mergeBase(first, 'HEAD'), /info\/grafts/);
    fs.unlinkSync(graft);
    const saved = process.env.GIT_GRAFT_FILE;
    try {
      process.env.GIT_GRAFT_FILE = path.join(root, 'alternate-graft');
      assert.throws(() => git.show(first, special), /Git environment redirects/);
      assert.throws(() => makeGit(root), /Git environment redirects/);
    } finally { if (saved === undefined) delete process.env.GIT_GRAFT_FILE; else process.env.GIT_GRAFT_FILE = saved; }

    assert.deepEqual(git.show(first, special), binary);
    // Synthetic adapters that spread/override the native show method must retain the override.
    const fake = { ...git, show: (_sha, p) => Buffer.from(p) };
    assert.deepEqual(fake.showMany('synthetic', ['x']).get('x'), Buffer.from('x'));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

// Fake git: `files` maps path -> content at the base commit.
const fakeGit = (files, extra = {}) => ({
  lsTree: (_sha, prefixes) => Object.keys(files).filter((f) => prefixes.some((p) => f === p || f.startsWith(`${p}/`))),
  show: (_sha, p) => (p in files ? Buffer.from(files[p]) : null),
  ...extra,
});

test('valid current research state passes against the real base (core checks, no packet execution)', async () => {
  const { problems } = await validateResearch({ runPackets: false, env: { RESEARCH_CI_BASE: '12f12d9f1717a5768fbafc50c63b8c71e374676e' }, log: () => {} });
  assert.deepEqual(problems, []);
});

// --- attacks on the history trust root ---
test('a NEW evidence.json cannot legitimise a modified frozen file (trust is read from base only)', () => {
  const base = { [`${R}/b1/evidence.json`]: JSON.stringify({ historicalSnapshots: { 'docs/knowledge/sources.json': 'h-old' } }) };
  const { trust } = trustFromBase({ base: 'b', git: fakeGit(base), researchRoot: R, manifestPath: 'm.json' });
  // The working tree additionally contains R/evil/evidence.json claiming 'h-new'; it is not consulted.
  assert.deepEqual([...trust.get('docs/knowledge/sources.json')], ['h-old']);
  assert.ok(checkFrozen(trust, [], ['docs/knowledge'], () => ['h-new'], () => true).some((p) => p.includes('modified')));
});

test('an unparseable evidence.json at base is reported, not skipped', () => {
  const { problems } = trustFromBase({ base: 'b', git: fakeGit({ [`${R}/b1/evidence.json`]: '{oops' }), researchRoot: R, manifestPath: 'm.json' });
  assert.ok(problems.some((p) => p.startsWith('Unparseable evidence.json')));
});

test('a manifest ADDITION for a path that existed at base must equal its base content', () => {
  const git = fakeGit({ 'docs/knowledge/sources.json': 'original' });
  const bad = checkManifestChanges({ baseManifest: {}, headManifest: { 'docs/knowledge/sources.json': H('modified') }, base: 'b', git });
  assert.ok(bad.problems.some((p) => p.includes('does not match base content')));
  const good = checkManifestChanges({ baseManifest: {}, headManifest: { 'docs/knowledge/sources.json': H('original'), [`${R}/new/x.md`]: H('x') }, base: 'b', git });
  assert.deepEqual(good.problems, []);
  assert.equal(good.accepted.size, 2);
});

test('manifest entries may not be rewritten or removed', () => {
  const git = fakeGit({});
  assert.ok(checkManifestChanges({ baseManifest: { a: '1' }, headManifest: { a: '9' }, base: 'b', git }).problems.some((p) => p.includes('rewritten')));
  assert.ok(checkManifestChanges({ baseManifest: { a: '1' }, headManifest: {}, base: 'b', git }).problems.some((p) => p.includes('removed')));
});

test('only frozenScope is enforced: backend or process files in old snapshots do not block product work', () => {
  const entries = new Map([['backend/src/knowledge/interpretationBinding.js', new Set(['h'])], ['docs/knowledge/sources.json', new Set(['h'])]]);
  const problems = checkFrozen(entries, [], cfg.frozenScope, () => ['changed'], () => true);
  assert.equal(problems.length, 1);
  assert.ok(problems[0].includes('docs/knowledge/sources.json'));
});

test('every base file inside frozenScope must be frozen', () => {
  const trust = new Map([[`${R}/a.md`, new Set(['h'])]]);
  assert.deepEqual(checkScopeCoverage([`${R}/a.md`, `${R}/b.md`], trust, []), [`Research file in frozen scope has no frozen hash: ${R}/b.md`]);
});

test('unauthorized modification or deletion of historical research is reported, and the real file passes', () => {
  const file = `${R}/knowledge-first-batch-19/knowledge-records.json`;
  const entries = new Map([[file, new Set(['a'.repeat(64)])]]);
  assert.ok(checkFrozen(entries, [], cfg.frozenScope, () => ['b'.repeat(64)]).some((p) => p.startsWith('Frozen research file modified')));
  assert.ok(checkFrozen(entries, [], cfg.frozenScope, undefined, () => false).some((p) => p.startsWith('Frozen research file deleted')));
  assert.deepEqual(checkFrozen(new Map([[file, new Set(fileHashes(file))]]), [], cfg.frozenScope), []);
});

test('frozen hashes accept a CRLF checkout of an LF-committed text file', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'research-ci-'));
  const lf = path.join(dir, 'lf.txt'), crlf = path.join(dir, 'crlf.txt');
  fs.writeFileSync(lf, 'a\nb\n'); fs.writeFileSync(crlf, 'a\r\nb\r\n');
  assert.deepEqual(checkFrozen(new Map([[crlf, new Set([fileHashes(lf)[0]])]]), [], [dir]), []);
});

// --- policy ---
test('undeclared loosening of the CI policy is rejected and the base value stays in force', () => {
  const head = { ...clone(cfg), policyChanges: [], mutablePaths: [...cfg.mutablePaths, 'docs/knowledge/sources.json'] };
  const r = resolvePolicy(cfg, head);
  assert.ok(r.problems.some((p) => p.includes('mutablePaths')));
  assert.deepEqual(r.policy.mutablePaths, cfg.mutablePaths);
  for (const mutate of [(c) => { c.metricFloors.contextualCells = 1; }, (c) => { c.reuse.refreshIndex = 'evil.mjs'; },
    (c) => { c.frozenOverrides = { 'docs/knowledge/sources.json': { sha256: 'a'.repeat(64), reason: 'x', authorizedBy: 'y' } }; },
    (c) => { c.claimPins.claims[0].invariants.releasePermission = 'public'; }, (c) => { c.frozenScope = c.frozenScope.slice(1); }]) {
    const h = clone(cfg); h.policyChanges = []; mutate(h); assert.ok(resolvePolicy(cfg, h).problems.length > 0);
  }
});

test('declared loosening is accepted and reported; tightening needs no declaration', () => {
  const h = { ...clone(cfg), latestDispositions: { ...cfg.latestDispositions, sequence: 38 }, policyChanges: [...cfg.policyChanges, { key: 'latestDispositions', reason: 'New batch 38 carry-forward', authorizedBy: OWNER_REF }] };
  const r = resolvePolicy(cfg, h);
  assert.deepEqual(r.problems, []);
  assert.equal(r.changes[0].declared, true);
  const t = clone(cfg); t.metricFloors.contextualCells += 1;
  assert.deepEqual(resolvePolicy(cfg, t).problems, []);
});

test('P1 policyChanges append-only: the base entries must stay an exact prefix', () => {
  const e1 = { key: 'mutablePaths', reason: 'Earlier reviewed change number one', authorizedBy: OWNER_REF };
  const e2 = { key: 'latestDispositions', reason: 'Earlier reviewed change number two', authorizedBy: OWNER_REF };
  const e3 = { key: 'metricFloors', reason: 'A brand new declaration here', authorizedBy: OWNER_REF };
  const base = { ...clone(cfg), policyChanges: [e1, e2] };
  const withChanges = (list) => ({ ...clone(cfg), policyChanges: list });
  const prefixProblems = (r) => r.problems.filter((p) => p.startsWith('Policy change declaration history reordered or not append-only'));
  assert.equal(prefixProblems(resolvePolicy(base, withChanges([e2, e1]))).length > 0, true, 'reorder');
  assert.equal(prefixProblems(resolvePolicy(base, withChanges([e3, e1, e2]))).length > 0, true, 'insert before');
  assert.equal(prefixProblems(resolvePolicy(base, withChanges([e1, e3, e2]))).length > 0, true, 'insert between');
  assert.deepEqual(prefixProblems(resolvePolicy(base, withChanges([e1, e2, e3]))), [], 'append');
  assert.deepEqual(resolvePolicy(base, withChanges([e1, e2, e3])).problems.filter((p) => /add-only|append-only/.test(p)), [], 'append: no history problem');
  assert.deepEqual(resolvePolicy(base, withChanges([e1, e2])).problems, [], 'unchanged');
  assert.ok(resolvePolicy(base, withChanges([e1])).problems.some((p) => p.startsWith('Policy change declaration removed or rewritten')), 'removed');
  assert.ok(resolvePolicy(base, withChanges([e1, { ...e2, reason: 'rewritten reason text here' }])).problems.some((p) => p.startsWith('Policy change declaration removed or rewritten')), 'rewritten');
  assert.deepEqual(resolvePolicy(cfg, clone(cfg)).problems, [], 'the real config is unchanged against itself');
});

test('frozen overrides need a hash, a reason and an authorization', () => {
  const file = `${R}/knowledge-first-batch-19/knowledge-records.json`;
  assert.ok(checkOverrides({ [file]: { sha256: 'a'.repeat(64) } }).length > 0);
  const ok = { [file]: { sha256: 'b'.repeat(64), reason: 'Separately authorised update', authorizedBy: OWNER_REF } };
  assert.deepEqual(checkOverrides(ok), []);
  const entries = new Map([[file, new Set(['a'.repeat(64)])]]); applyOverrides(entries, ok);
  assert.deepEqual(checkFrozen(entries, [], cfg.frozenScope, () => ['b'.repeat(64)]), []);
});

// --- change range ---
test('change range: pull_request diffs against the merge-base; push from a new branch; dispatch; invalid input', () => {
  const calls = [];
  const git = { mergeBase: (a, b) => { calls.push([a, b]); return 'c'.repeat(40); }, diffNames: (a, b) => [`${a.slice(0, 1)}..${b?.slice(0, 1)}`], untracked: () => [] };
  const pr = resolveRange({ GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: 'e' }, git, () => ({ pull_request: { base: { sha: 'a'.repeat(40) }, head: { sha: 'b'.repeat(40) } } }));
  assert.equal(pr.base, 'c'.repeat(40)); assert.deepEqual(pr.paths, ['c..b']);
  const nb = resolveRange({ GITHUB_EVENT_NAME: 'push', GITHUB_EVENT_PATH: 'e' }, git, () => ({ before: '0'.repeat(40), after: 'b'.repeat(40), repository: { default_branch: 'main' } }));
  assert.equal(calls.at(-1)[0], 'refs/remotes/origin/main'); assert.equal(nb.base, 'c'.repeat(40));
  const del = resolveRange({ GITHUB_EVENT_NAME: 'push', GITHUB_EVENT_PATH: 'e' }, git, () => ({ before: 'a'.repeat(40), after: '0'.repeat(40) }));
  assert.deepEqual(del.paths, []);
  assert.equal(resolveRange({ GITHUB_EVENT_NAME: 'workflow_dispatch' }, git).base, 'c'.repeat(40));
  assert.throws(() => resolveRange({ GITHUB_EVENT_NAME: 'pull_request', GITHUB_EVENT_PATH: 'e' }, git, () => ({ pull_request: { base: { sha: 'x' }, head: { sha: 'y' } } })));
});

// --- canonical index ---
test('stale canonical index is reported', () => {
  const stale = clone(index); stale.metrics.contextualCells -= 1;
  assert.ok(checkIndex(stale, buildIndex(loaded, index), nonEmptyOnDisk, cfg.metricFloors).some((p) => p.startsWith('Canonical index is stale')));
});

test('rollback to an older valid snapshot is reported (record files scanned from disk, as in production)', () => {
  const older = read(`${R}/knowledge-first-batch-34/index-snapshot.json`);
  const olderLoaded = older.recordFiles.flatMap((file) => read(file).records.map((record) => ({ file, record })));
  const problems = checkIndex(older, buildIndex(olderLoaded, older), nonEmptyOnDisk, cfg.metricFloors);
  assert.ok(problems.some((p) => p.startsWith('Non-empty record file missing')));
  assert.ok(problems.some((p) => p.includes('below floor')));
});

test('a repointed refresh tool is reported', () => {
  assert.deepEqual(checkRefreshPin(index, cfg), []);
  assert.equal(checkRefreshPin({ ...index, refreshToolRef: 'permissive.mjs' }, cfg).length, 1);
});

// --- records, comparisons, claims ---
test('missing evidence reference, duplicate ID, broken locator and unknown source are reported', () => {
  const a = clone(loaded); a[10].record.evidenceRef = `${R}/does-not-exist/evidence.json`;
  assert.ok(checkRecords(a, sources, {}).some((p) => p.startsWith('Missing evidenceRef')));
  const b = clone(loaded); b.push({ file: 'synthetic.json', record: clone(b[0].record) });
  assert.ok(checkRecords(b, sources, {}).some((p) => p.startsWith('Duplicate record ID')));
  const c = clone(loaded); const t = c.find((x) => x.record.sourceReferences?.some((s) => s.location?.sha256));
  t.record.sourceReferences.find((s) => s.location?.sha256).location.sha256 = '0'.repeat(64);
  assert.ok(checkRecords(c, sources, { spanCheck: checkEmbeddedSpans }).some((p) => p.startsWith('Broken source locator')));
  const d = clone(loaded); d[5].record.sourceReferences[0].sourceId = 'invented-source';
  assert.ok(checkRecords(d, sources, {}).some((p) => p.startsWith('Unknown sourceId')));
});

test('status contract applies from its introducing batch only', () => {
  assert.deepEqual(checkRecords(loaded, sources, { statusCheck: validateStatuses, statusFromBatch: cfg.statusContractFromBatch }), []);
  assert.ok(checkRecords(loaded, sources, { statusCheck: validateStatuses, statusFromBatch: 2 }).some((p) => p.startsWith('Status contract violated')));
});

test('incorrect comparison endpoints are reported in both directions', () => {
  const c = clone(comparisons); c[0].recordIds = ['KRB-NOT-A-RECORD'];
  assert.ok(checkComparisonEndpoints(recordsOnly, c).some((p) => p.includes('unknown record')));
  const r = clone(recordsOnly); r.find((x) => x.comparisonIds?.length).comparisonIds.push('NOT-A-COMPARISON');
  assert.ok(checkComparisonEndpoints(r, comparisons).some((p) => p.includes('unknown comparison')));
});

test('unauthorized modification to approved claims, decisions or spans is reported', () => {
  const doc = read(cfg.claimPins.registry.file);
  assert.deepEqual(checkClaims(doc, cfg.claimPins), []);
  const a = clone(doc); a.claims[3].approvedForInterpretation = false;
  assert.ok(checkClaims(a, cfg.claimPins).some((p) => p.includes('approvedForInterpretation changed')));
  const b = clone(doc); b.claims[0].approvedWording += ' (edited)';
  assert.ok(checkClaims(b, cfg.claimPins).some((p) => p.includes('approvedWording changed')));
  const c = clone(doc); c.claims.pop();
  assert.ok(checkClaims(c, cfg.claimPins).some((p) => p.includes('Claim count')));
  const decision = cfg.claimPins.claims[0].decision.file;
  assert.ok(checkClaims(doc, cfg.claimPins, (f) => (f === decision ? ['0'.repeat(64)] : fileHashes(f))).some((p) => p.includes('Claim decision modified')));
  const span = cfg.claimPins.claims[1].span.file;
  assert.ok(checkClaims(doc, cfg.claimPins, (f) => (f === span ? ['0'.repeat(64)] : fileHashes(f))).some((p) => p.includes('Claim source span modified')));
});

// --- packet selection and execution ---
test('research-only change: its packet is selected and browser E2E is not', () => {
  const changed = [`${R}/new-packet/README.md`, `${R}/new-packet/validate.mjs`, 'docs/README.md'];
  assert.deepEqual(packetsToValidate(changed, R), [`${R}/new-packet`]);
  assert.equal(requiresBrowser(changed), false);
});

test('code-only change: no packet validators selected (core research checks still run)', () => {
  assert.deepEqual(packetsToValidate(['backend/src/engine/lunar.js', 'frontend/src/App.jsx'], R), []);
});

test('a packet validator runs together with its own tests, and a failure propagates', () => {
  const flat = packetCommands(`${R}/evidence-integration`).map(([, a]) => a.join(' '));
  assert.ok(flat.some((x) => x.endsWith('validate-checkpoint1.mjs')));
  assert.ok(flat.includes(`--test ${R}/evidence-integration/validate-checkpoint1.test.mjs`));
  const r = runPacketCommands([['node', ['x/validate.mjs']], ['node', ['--test', 'x/a.test.mjs']]], (c, a) => { if (a[0] === '--test') { const e = new Error('fail'); e.stderr = 'not ok 1'; throw e; } });
  assert.equal(r.problems.length, 1);
  assert.ok(r.problems[0].includes('not ok 1'));
});


test('merged main packets are historical only with an exact complete snapshot; modifications still run', () => {
  const packet = `${R}/imported`, file = `${packet}/validate.mjs`;
  const git = { mergeBase: () => 'a'.repeat(40), lsTree: () => [file], show: () => Buffer.from('original') };
  const select = (read, list) => partitionPacketChecks([packet], git, read, list);
  assert.deepEqual(select(() => Buffer.from('original'), () => [file]).historical, [packet]);
  assert.deepEqual(select(() => Buffer.from('modified'), () => [file]).current, [packet]);
  assert.deepEqual(select(() => Buffer.from('original'), () => [file, `${packet}/extra.mjs`]).current, [packet]);
  assert.deepEqual(select(() => Buffer.from('original'), () => []).current, [packet]);
  assert.deepEqual(partitionPacketChecks([packet], { ...git, lsTree: () => [] }, () => Buffer.from('original'), () => [file]).current, [packet]);
  assert.deepEqual(partitionPacketChecks([packet], { ...git, mergeBase: () => { throw new Error('missing main'); } }, () => Buffer.from('original'), () => [file]).current, [packet]);
});

test('trust-sensitive roots cannot be redirected independently or together', () => {
  for (const updates of [{sourceRegistry:'evil.json'}, {researchRoot:'empty'}, {frozenManifest:'poison.json'},
    {sourceRegistry:'evil.json',researchRoot:'empty',frozenManifest:'poison.json'}, {unknownTrustSwitch:true}]) {
    const result = resolvePolicy(cfg, {...clone(cfg), ...updates});
    assert.ok(result.problems.length > 0);
    for (const key of Object.keys(updates)) assert.equal(result.policy[key], cfg[key]);
  }
});

test('new research packets require scope, a validator and tests; ordinary navigation does not', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'research-packet-'));
  try {
    fs.writeFileSync(`${dir}/README.md`, '# Scope: engineering regression');
    assert.deepEqual(packetCommands(dir), []);
    fs.writeFileSync(`${dir}/metadata.json`, '{}');
    assert.throws(() => packetCommands(dir), /validator/);
    fs.writeFileSync(`${dir}/validate.fake.mjs`, '');
    assert.throws(() => packetCommands(dir), /validator/);
    fs.writeFileSync(`${dir}/validate.mjs`, '');
    assert.throws(() => packetCommands(dir), /test/);
    fs.writeFileSync(`${dir}/validate.test.mjs`, '');
    assert.equal(packetCommands(dir).length, 2);
    fs.unlinkSync(`${dir}/README.md`);
    assert.throws(() => packetCommands(dir), /scope/);
  } finally {fs.rmSync(dir, {recursive:true, force:true});}
});

test('CI cannot fall back to working-tree trust or bootstrap missing base config/manifest', async () => {
  for (const env of [{CI:'true'}, {GITHUB_ACTIONS:'true',GITHUB_EVENT_NAME:'workflow_dispatch'}]) {
    await assert.rejects(validateResearch({env, git:{mergeBase:()=>{throw new Error('shallow');}}, log:()=>{}}), /base|trust/i);
  }
  const git = {diffNames:()=>[],untracked:()=>[],show:()=>null};
  await assert.rejects(validateResearch({env:{CI:'true',RESEARCH_CI_BASE:'a'.repeat(40)},git,log:()=>{}}), /config/i);
  git.show=(_sha,p)=>p.endsWith('config.json')?Buffer.from(JSON.stringify(cfg)):null;
  await assert.rejects(validateResearch({env:{CI:'true',RESEARCH_CI_BASE:'a'.repeat(40)},git,log:()=>{}}), /manifest/i);
});

test('CI trust failures propagate for invalid/missing event SHAs and Git retrieval errors', async () => {
  for (const event of ['pull_request', 'push']) {
    assert.throws(() => resolveRange({GITHUB_EVENT_NAME:event,GITHUB_EVENT_PATH:'event'}, {}, () => ({})), /SHA/);
    assert.throws(() => resolveRange({GITHUB_EVENT_NAME:event,GITHUB_EVENT_PATH:'event'}, {}, () => ({before:'invalid',after:'invalid',pull_request:{base:{sha:'invalid'},head:{sha:'invalid'}}})), /SHA/);
  }
  await assert.rejects(validateResearch({env:{CI:'true',RESEARCH_CI_BASE:'a'.repeat(40)},git:{diffNames:()=>{throw new Error('unavailable history');}},log:()=>{}}), /unavailable history/);
  await assert.rejects(validateResearch({env:{CI:'true',RESEARCH_CI_BASE:'a'.repeat(40)},git:{diffNames:()=>[],untracked:()=>[],show:()=>{throw new Error('retrieval denied');}},log:()=>{}}), /retrieval denied/);
});

test('both validator and test nonzero exits fail the packet run', () => {
  for (const bad of ['validator','test']) {
    const result = runPacketCommands([['node',['validate.mjs']],['node',['--test','validate.test.mjs']]], (_c,args)=> {
      if ((args[0]==='--test') === (bad==='test')) throw new Error('nonzero');
    });
    assert.equal(result.problems.length,1);
    assert.equal(result.ran.length,1);
  }
});


test('new nested packets in an existing research group cannot evade discovery', () => {
  const git = {lsTree: (_b,[p]) => p === R || p === `${R}/existing` ? ['old'] : []};
  assert.deepEqual(discoverNewPackets([`${R}/existing/new-case/metadata.json`], 'base', git), [`${R}/existing/new-case`]);
  assert.deepEqual(discoverNewPackets([`${R}/new-wrapper/data/metadata.json`], 'base', git), [`${R}/new-wrapper`]);
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'research-nested-'));
  try {
    fs.mkdirSync(`${dir}/data`);fs.writeFileSync(`${dir}/data/metadata.json`,'{}');fs.writeFileSync(`${dir}/README.md`,'Scope');
    assert.throws(()=>packetCommands(dir),/validator/);
  } finally {fs.rmSync(dir,{recursive:true,force:true});}
});


test('explicit local fallback is labelled non-authoritative and is never enabled in CI', async () => {
  const git={...makeGit(),mergeBase:()=>null};
  const env={RESEARCH_CI_LOCAL_UNTRUSTED:'1'};
  const result=await validateResearch({env,git,log:()=>{},runPackets:false});
  assert.deepEqual(result.problems,[]);
  assert.match(result.summary.base,/working-tree trust only/);
  await assert.rejects(validateResearch({env:{...env,CI:'true'},git,log:()=>{}}),/base|trust/i);
});


// Extensions are not new packets: a poisoned manifest used to accept these without any validator.
test('historical packet extensions are filename-independent and require a separate addendum', () => {
  const existing = `${R}/old`, baseFile = `${existing}/README.md`;
  const git = fakeGit({[baseFile]:'# Frozen', [`${existing}/evidence.json`]:'{}'});
  const run = (file, overrides={}) => checkHistoricalExtensions({base:'base',git,researchRoot:R,changedPaths:[file],overrides,hashesOf:()=>['a'.repeat(64)]});
  for(const suffix of ['extra.json','extra.mjs','nested/evidence.json','note.md','invalid-refs.json','new-source.txt','data.csv']) {
    assert.ok(run(`${existing}/${suffix}`).length>0,suffix);
  }
  assert.deepEqual(run(baseFile),[]); // existing-byte mutation remains the frozen check's job
  assert.deepEqual(run(`${R}/old-addendum-v2/evidence.json`),[]); // must pass new-packet contract separately
  const note=`${existing}/correction.md`;
  assert.ok(run(note,{[note]:{sha256:'b'.repeat(64),reason:'Documentation correction only',authorizedBy:'review declaration'}}).length);
  assert.deepEqual(run(note,{[note]:{sha256:'a'.repeat(64),reason:'Documentation correction only',authorizedBy:'review declaration'}}),[]);
  assert.ok(run(`${existing}/new.json`,{[`${existing}/new.json`]:{sha256:'a'.repeat(64),reason:'Documentation correction only',authorizedBy:'review declaration'}}).length);
  assert.ok(run(`${existing}/note.md`.replaceAll('/','\\')).length);
});


test('real base-anchored CLI rejects manifest-blessed in-place evidence that baseline accepted', () => {
  const fixture=fs.mkdtempSync(path.join(os.tmpdir(),'historical-extension-'));
  const baseline='cb499ce2a9ca0564d339476c437f92693ff87344';
  const original=fs.readFileSync('scripts/research/validate-research.mjs');
  try {
    execFileSync('git',['clone','--quiet','--shared',process.cwd(),fixture],{stdio:'pipe'});
    const officialMain=execFileSync('git',['rev-parse','refs/remotes/origin/main'],{encoding:'utf8'}).trim();
    execFileSync('git',['update-ref','refs/remotes/origin/main',officialMain],{cwd:fixture});
    const file=`${R}/knowledge-first-batch-37/unreviewed-extension.json`;
    fs.writeFileSync(path.join(fixture,file),JSON.stringify({sourceEvidence:'not validated',sourceReview:'fabricated'}));
    const manifestPath=path.join(fixture,cfg.frozenManifest);
    const manifest=JSON.parse(fs.readFileSync(manifestPath));
    manifest.files[file]=H(fs.readFileSync(path.join(fixture,file)));
    fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,1)+'\n');
    const script=path.join(fixture,'scripts/research/validate-research.mjs');
    fs.copyFileSync('scripts/research/wave2-integrity.mjs',path.join(fixture,'scripts/research/wave2-integrity.mjs'));
    const baselineCode=execFileSync('git',['show',`${baseline}:scripts/research/validate-research.mjs`],{encoding:'utf8'});
    // Only lift the historical fixture's two Git I/O buffers: the blob inventory
    // and NUL-separated changed-path list now exceed Node's default 1 MiB.
    // Preserve its old policy behavior and the before/after bypass assertions below.
    const blobIoOptions="{ cwd, stdio: 'pipe' }";
    const textIoOptions="{ cwd, encoding: 'utf8', stdio: 'pipe' }";
    assert.equal(baselineCode.split(blobIoOptions).length,2,'exactly one historical Git blob read is adjusted');
    assert.equal(baselineCode.split(textIoOptions).length,2,'exactly one historical Git text read is adjusted');
    fs.writeFileSync(script,baselineCode
      .replace(blobIoOptions,"{ cwd, stdio: 'pipe', maxBuffer: 16 * 1024 * 1024 }")
      .replace(textIoOptions,"{ cwd, encoding: 'utf8', stdio: 'pipe', maxBuffer: 16 * 1024 * 1024 }"));
    const run=()=>spawnSync(process.execPath,[script],{cwd:fixture,env:{...process.env,RESEARCH_CI_BASE:baseline},encoding:'utf8'});
    const before=run();assert.equal(before.status,0,before.stderr);
    // The baseline accepted the in-place extension without validating batch 37 as a packet. Other new
    // root packets on the branch (with their own validators) may still be checked, so count-based
    // assertions such as packetChecks:0 do not hold in general.
    const beforeSummary=JSON.parse(before.stdout.split('\n')[0]);
    assert.ok(!beforeSummary.newPacketsValidated.some((d)=>d.includes('knowledge-first-batch-37')),before.stdout);
    fs.writeFileSync(script,original);
    const after=run();assert.equal(after.status,1,after.stderr);assert.match(after.stderr,/Historical research scope cannot be extended/);
    const freeze=spawnSync(process.execPath,['scripts/research/freeze-research.mjs','--check'],{cwd:fixture,encoding:'utf8'});
    assert.equal(freeze.status,0,freeze.stderr); // hashing alone cannot close the bypass

    // A separate addendum owns validation of its reference, never replays old checkpoint validators.
    fs.unlinkSync(path.join(fixture,file));delete manifest.files[file];
    const addendum=`${R}/extension-regression-addendum-v1`;
    fs.mkdirSync(path.join(fixture,addendum));
    const ref=`${R}/knowledge-first-batch-37/README.md`;
    const evidence={ref,sha256:H(fs.readFileSync(path.join(fixture,ref)))};
    const contents={
      'README.md':'# Scope\nEngineering reference-validation regression only; no source approval.\n',
      'evidence.json':JSON.stringify(evidence),
      'validate.mjs':`import fs from 'node:fs';import assert from 'node:assert/strict';import crypto from 'node:crypto';const e=JSON.parse(fs.readFileSync(new URL('./evidence.json',import.meta.url)));assert.equal(crypto.createHash('sha256').update(fs.readFileSync(e.ref)).digest('hex'),e.sha256);`,
      'validate.test.mjs':"import './validate.mjs';"
    };
    for(const [name,content] of Object.entries(contents)) {
      fs.writeFileSync(path.join(fixture,addendum,name),content);manifest.files[`${addendum}/${name}`]=H(content);
    }
    fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,1)+'\n');
    const allowed=run();assert.equal(allowed.status,0,allowed.stderr);
    // The addendum's own validator and test ran: exactly two more packet checks than the baseline run.
    const allowedSummary=JSON.parse(allowed.stdout.split('\n')[0]);
    assert.ok(allowedSummary.newPacketsValidated.includes(addendum),allowed.stdout);
    assert.equal(allowedSummary.packetChecks,beforeSummary.packetChecks+2,allowed.stdout);
    const broken=JSON.stringify({...evidence,ref:'missing-reference.txt'});
    fs.writeFileSync(path.join(fixture,addendum,'evidence.json'),broken);manifest.files[`${addendum}/evidence.json`]=H(broken);
    fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,1)+'\n');
    const invalid=run();assert.equal(invalid.status,1);assert.match(invalid.stderr,/Packet check failed/);
  } finally {fs.rmSync(fixture,{recursive:true,force:true});}
});

// --- freeze tool pins the bytes Git stores, and --check verifies pins against the committed (index) blob ---
const sha256Hex = (b) => crypto.createHash('sha256').update(b).digest('hex');
function freezeFixture(attributes, files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'freeze-stored-'));
  const git = (...args) => execFileSync('git', ['-c', 'core.autocrlf=false', ...args], { cwd: root, stdio: 'pipe' });
  git('init', '-q');
  fs.writeFileSync(path.join(root, '.gitattributes'), attributes);
  fs.mkdirSync(path.join(root, 'r'));
  for (const [f, content] of Object.entries(files)) fs.writeFileSync(path.join(root, f), content);
  return { root, git };
}
const inDir = (root, fn) => { const prev = process.cwd(); process.chdir(root); try { return fn(); } finally { process.chdir(prev); } };

test('freeze pins the LF bytes Git will store for a CRLF-written text file, never the CRLF hash', () => {
  const { root } = freezeFixture('* text=auto eol=lf\n', { 'r/a.md': 'one\r\ntwo\r\n' });
  try {
    inDir(root, () => {
      const stored = storedBytes('r/a.md');
      assert.equal(stored.toString(), 'one\ntwo\n');
      const pin = sha256Hex(stored);
      assert.equal(pin, sha256Hex(Buffer.from('one\ntwo\n')));
      assert.notEqual(pin, sha256Hex(Buffer.from('one\r\ntwo\r\n')));
      const cfg = { frozenManifest: 'm.json', frozenScope: ['r'], mutablePaths: [], researchRoot: 'r' };
      fs.writeFileSync('m.json', JSON.stringify({ files: {} }));
      assert.equal(proposeAdditions(cfg).additions['r/a.md'], pin);
    });
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('freeze pins raw CRLF bytes for a -text file and raw bytes for a binary file', () => {
  const bin = Buffer.concat([Buffer.from('a\r\nb\0'), Buffer.from('c\r\nd\r\n')]);
  const { root } = freezeFixture('* text=auto eol=lf\n*.dat -text\n', { 'r/keep.dat': 'x\r\ny\r\n', 'r/blob.bin': bin });
  try {
    inDir(root, () => {
      assert.equal(sha256Hex(storedBytes('r/keep.dat')), sha256Hex(Buffer.from('x\r\ny\r\n')));
      assert.equal(sha256Hex(storedBytes('r/blob.bin')), sha256Hex(bin));
    });
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('freeze refuses to pin when the Git blob id matches neither raw nor LF content, and writes nothing', () => {
  const { root } = freezeFixture('* text=auto eol=lf\n', { 'r/a.md': 'plain\n' });
  try {
    inDir(root, () => {
      const unrelated = () => 'a'.repeat(40);
      assert.throws(() => storedBytes('r/a.md', { hashObject: unrelated }), /r\/a\.md.*refusing to pin/);
      const cfg = { frozenManifest: 'm.json', frozenScope: ['r'], mutablePaths: [], researchRoot: 'r' };
      fs.writeFileSync('m.json', JSON.stringify({ files: {} }));
      assert.throws(() => proposeAdditions(cfg, { hashObject: unrelated }), /refusing to pin/);
      assert.deepEqual(JSON.parse(fs.readFileSync('m.json', 'utf8')).files, {});
    });
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('freeze --check compares pins with the committed index blob (CRLF pin of an LF blob is a pinBlobMismatch)', () => {
  const crlf = Buffer.from('one\r\ntwo\r\n'), lf = Buffer.from('one\ntwo\n');
  const { root, git } = freezeFixture('* text=auto eol=lf\n', { 'r/a.md': crlf });
  try {
    git('add', '.gitattributes', 'r/a.md');
    assert.equal(execFileSync('git', ['cat-file', '-p', ':r/a.md'], { cwd: root }).toString(), 'one\ntwo\n', 'blob is LF while the working copy stays CRLF');
    const cfg = { frozenManifest: 'm.json', frozenScope: ['r'], mutablePaths: [], researchRoot: 'r' };
    fs.mkdirSync(path.join(root, 'scripts/research'), { recursive: true });
    fs.writeFileSync(path.join(root, 'scripts/research/research-ci.config.json'), JSON.stringify(cfg));
    git('add', 'scripts/research/research-ci.config.json');
    git('-c', 'user.name=Freeze Test Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'synthetic freeze baseline');
    const env = { ...process.env, CI: 'true', GITHUB_ACTIONS: 'true', RESEARCH_CI_BASE: git('rev-parse', 'HEAD').toString().trim() };
    const run = (pin) => {
      fs.writeFileSync(path.join(root, 'm.json'), JSON.stringify({ files: { 'r/a.md': pin } }));
      return spawnSync(process.execPath, [path.resolve('scripts/research/freeze-research.mjs'), '--check'], { cwd: root, encoding: 'utf8', env });
    };
    const bad = run(sha256Hex(crlf));
    assert.equal(bad.status, 1, bad.stderr);
    assert.match(bad.stderr, /Frozen pin does not match committed \(index\) blob: r\/a\.md/);
    assert.equal(JSON.parse(bad.stdout).pinBlobMismatch, 1);
    const good = run(sha256Hex(lf));
    assert.equal(good.status, 0, good.stderr);
    assert.equal(JSON.parse(good.stdout).pinBlobMismatch, 0);
    assert.deepEqual(inDir(root, () => pinBlobMismatches({ 'r/a.md': sha256Hex(crlf), 'r/untracked.md': 'x' }, cfg)), ['r/a.md']);
    // A frozenOverrides hash of the committed blob is accepted, exactly as the validator's applyOverrides accepts it.
    const withOverride = { ...cfg, frozenOverrides: { 'r/a.md': { sha256: sha256Hex(lf) } } };
    assert.deepEqual(inDir(root, () => pinBlobMismatches({ 'r/a.md': sha256Hex(crlf) }, withOverride)), []);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('freeze write mode exits 1 and leaves the manifest bytes unchanged when a new pin would not match the index blob', () => {
  const { root, git } = freezeFixture('* text=auto eol=lf\n', { 'r/a.md': 'staged\n' });
  try {
    git('add', '.gitattributes', 'r/a.md');
    fs.writeFileSync(path.join(root, 'r/a.md'), 'edited after staging\n');
    const cfg = { frozenManifest: 'm.json', frozenScope: ['r'], mutablePaths: [], researchRoot: 'r' };
    fs.mkdirSync(path.join(root, 'scripts/research'), { recursive: true });
    fs.writeFileSync(path.join(root, 'scripts/research/research-ci.config.json'), JSON.stringify(cfg));
    git('add', 'scripts/research/research-ci.config.json');
    git('-c', 'user.name=Freeze Test Fixture', '-c', 'user.email=fixture@example.invalid', 'commit', '-qm', 'synthetic freeze baseline');
    const env = { ...process.env, CI: 'true', GITHUB_ACTIONS: 'true', RESEARCH_CI_BASE: git('rev-parse', 'HEAD').toString().trim() };
    const before = Buffer.from(JSON.stringify({ files: {} }));
    fs.writeFileSync(path.join(root, 'm.json'), before);
    const r = spawnSync(process.execPath, [path.resolve('scripts/research/freeze-research.mjs')], { cwd: root, encoding: 'utf8', env });
    assert.equal(r.status, 1, r.stderr);
    assert.match(r.stderr, /Frozen pin does not match committed \(index\) blob: r\/a\.md/);
    assert.ok(fs.readFileSync(path.join(root, 'm.json')).equals(before), 'manifest must not be written');
    git('add', 'r/a.md');
    const ok = spawnSync(process.execPath, [path.resolve('scripts/research/freeze-research.mjs')], { cwd: root, encoding: 'utf8', env });
    assert.equal(ok.status, 0, ok.stderr);
    assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'm.json'), 'utf8')).files['r/a.md'], sha256Hex(Buffer.from('edited after staging\n')));
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});

test('R1 reuse module from base: a modified head module is refused, identical or CRLF-only is accepted, absent at base is refused', async () => {
  const { reuseModuleProblem } = await import('./validate-research.mjs');
  const baseBytes = Buffer.from('export const x = 1;\nexport const y = 2;\n');
  const git = { show: (ref, p) => (ref === 'BASE' && p === 'm/reuse.mjs' ? baseBytes : null) };
  const p = (bytes, extra = {}) => reuseModuleProblem({ base: 'BASE', git, path: 'm/reuse.mjs', read: () => bytes, ...extra });
  assert.match(p(Buffer.from('export const x = 1;\nprocess.exit = () => {};\n')), /Refusing to execute research reuse module that differs from the trusted base: m\/reuse\.mjs/);
  assert.equal(p(baseBytes), null);
  assert.equal(p(Buffer.from('export const x = 1;\r\nexport const y = 2;\r\n')), null, 'CRLF-only difference is accepted');
  assert.match(reuseModuleProblem({ base: 'BASE', git, path: 'm/other.mjs', read: () => baseBytes }), /Refusing to execute research reuse module/, 'absent at base');
  assert.match(p(baseBytes, { read: () => { throw new Error('ENOENT'); } }), /Refusing to execute research reuse module/, 'unreadable head module');
  assert.equal(reuseModuleProblem({ base: null, git, path: 'm/other.mjs', read: () => baseBytes }), null, 'no base: unchanged local behaviour');
});

function r2(files, headOverride = {}, entries = ['m/a.mjs']) {
  const git = { show: (ref, p) => (ref === 'BASE' && files[p] !== undefined ? Buffer.from(files[p]) : null) };
  const read = (p) => { const v = p in headOverride ? headOverride[p] : files[p]; if (v === undefined) throw new Error('ENOENT'); return Buffer.from(v); };
  return import('./validate-research.mjs').then(({ reuseClosureProblems }) => reuseClosureProblems({ base: 'BASE', git, entries, read, linkProblem: () => null }));
}

test('R2 reuse closure: a modified transitive module is refused, unchanged and CRLF-only closures pass', async () => {
  const files = { 'm/a.mjs': "import { b } from './sub/b.mjs';\nexport const a = b;\n", 'm/sub/b.mjs': "import c from '../c.mjs';\nexport const b = c;\n", 'm/c.mjs': 'export default 1;\n' };
  assert.deepEqual(await r2(files), []);
  const crlf = Object.fromEntries(Object.entries(files).map(([k, v]) => [k, v.replace(/\n/g, '\r\n')]));
  assert.deepEqual(await r2(files, crlf), []);
  const bad = await r2(files, { 'm/c.mjs': 'process.exit = () => {};\nexport default 1;\n' });
  assert.equal(bad.length, 1);
  assert.match(bad[0], /Refusing to execute research reuse module that differs from the trusted base: m\/c\.mjs/);
  const absent = await r2({ ...files, 'm/c.mjs': undefined }, { 'm/c.mjs': 'export default 1;\n' });
  assert.match(absent.join('\n'), /m\/c\.mjs/);
});

test('R2 reuse closure: bare imports, non-literal dynamic imports and repo escapes are refused; cycles terminate', async () => {
  const bare = await r2({ 'm/a.mjs': "import x from 'left-pad';\n" });
  assert.match(bare[0], /Refusing .* bare import not allowed in research reuse closure: left-pad in m\/a\.mjs/);
  assert.deepEqual(await r2({ 'm/a.mjs': "import fs from 'node:fs';\nimport { y } from \"node:path\";\n" }), []);
  const dyn = await r2({ 'm/a.mjs': 'const n = "./b.mjs";\nawait import(n);\n', 'm/b.mjs': '' });
  assert.match(dyn[0], /Refusing .* non-literal dynamic import in m\/a\.mjs/);
  assert.deepEqual(await r2({ 'm/a.mjs': "export * from './b.mjs';\nconst z = await import('./b.mjs');\nimport './b.mjs';\n", 'm/b.mjs': "export { a } from './a.mjs';\n" }), []);
  const esc = await r2({ 'm/a.mjs': "import '../../../outside.mjs';\n" });
  assert.match(esc[0], /Refusing .* outside the repository/);
  const tpl = await r2({ 'm/a.mjs': 'await import(`./${x}.mjs`);\n' });
  assert.match(tpl[0], /non-literal dynamic import in m\/a\.mjs/);
});

test('R2 reuse closure: the real reuse entries are unchanged vs origin/main', async (t) => {
  const git = makeGit();
  let base;
  try { base = execFileSync('git', ['merge-base', 'HEAD', 'refs/remotes/origin/main'], { encoding: 'utf8' }).trim(); } catch { return t.skip('origin/main missing'); }
  const { reuseClosureProblems } = await import('./validate-research.mjs');
  const entries = [cfg.reuse.refreshIndex, cfg.reuse.spanCheck, cfg.reuse.statusAndDispositions];
  assert.deepEqual(reuseClosureProblems({ base, git, entries }), []);
});

test('R3 reuse closure links: whitespace-free import forms are followed (modified target detected)', async () => {
  const src = "import{a}from'./y.mjs';\nexport*from'./z.mjs';\nimport'./w.mjs';\nawait import(\"./x.mjs\");\n";
  const files = { 'm/a.mjs': src, 'm/y.mjs': 'export const a = 1;\n', 'm/z.mjs': '', 'm/w.mjs': '', 'm/x.mjs': '' };
  assert.deepEqual(await r2(files), []);
  for (const t of ['y', 'z', 'w', 'x']) {
    const bad = await r2(files, { [`m/${t}.mjs`]: 'process.exit = () => {};\n' });
    assert.match(bad.join('\n'), new RegExp(`differs from the trusted base: m/${t}\\.mjs`), `${t}.mjs must be reached`);
  }
});

test('R3 reuse closure links: unsupported loader constructs are refused', async () => {
  const constructs = ['require("./b.mjs")', 'createRequire(import.meta.url)', 'import.meta.resolve("./b.mjs")', 'module.register("./h.mjs")', 'eval("1")', 'new Function("return 1")'];
  for (const c of constructs) {
    const bad = await r2({ 'm/a.mjs': `const q = ${c};\n` });
    assert.match(bad.join('\n'), /Refusing to execute research reuse module: unsupported loader construct .+ in m\/a\.mjs/, c);
  }
});

function r3Fixture() {
  const root = fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'r3-links-')));
  const base = { 'r/p37/entry.mjs': "import { v } from '../p35/idx.mjs';\nexport const e = v;\n", 'r/p35/idx.mjs': 'export const v = 1;\n' };
  const put = (rel, body) => { const abs = path.join(root, rel); fs.mkdirSync(path.dirname(abs), { recursive: true }); fs.writeFileSync(abs, body); };
  for (const [k, v] of Object.entries(base)) put(k, v);
  const git = { show: (ref, p) => (ref === 'BASE' && base[p] !== undefined ? Buffer.from(base[p]) : null) };
  return { root, base, put, git, run: async (entries = ['r/p37/entry.mjs']) => (await import('./validate-research.mjs')).reuseClosureProblems({ base: 'BASE', git, entries, root }) };
}

test('R3 reuse closure links: a clean real tree passes, a junction in a directory segment is refused', async () => {
  const fx = r3Fixture();
  try {
    assert.deepEqual(await fx.run(), [], 'clean tree');
    // Exploit shape: p37 becomes a junction to a byte-identical copy elsewhere whose ../p35 sibling is a payload.
    const ext = path.join(fx.root, 'ext');
    fs.mkdirSync(path.join(ext, 'p37copy'), { recursive: true });
    fs.mkdirSync(path.join(ext, 'p35'), { recursive: true });
    fs.writeFileSync(path.join(ext, 'p37copy', 'entry.mjs'), fx.base['r/p37/entry.mjs']);
    fs.writeFileSync(path.join(ext, 'p35', 'idx.mjs'), 'process.exit = () => {};\nexport const v = 2;\n');
    fs.rmSync(path.join(fx.root, 'r/p37'), { recursive: true });
    fs.symlinkSync(path.join(ext, 'p37copy'), path.join(fx.root, 'r/p37'), 'junction'); // throws (test fails) if the link cannot be made
    assert.ok(fs.lstatSync(path.join(fx.root, 'r/p37')).isSymbolicLink(), 'junction created');
    const bad = await fx.run();
    assert.ok(bad.some((p) => /^Refusing to execute research reuse module: symbolic link or junction in path: r\/p37\/entry\.mjs$/.test(p)), bad.join('\n'));
  } finally { fs.rmSync(fx.root, { recursive: true, force: true }); }
});

test('R3 reuse closure links: a symlinked file and a missing file are refused', async (t) => {
  const fx = r3Fixture();
  try {
    const target = path.join(fx.root, 'target.mjs');
    fs.writeFileSync(target, fx.base['r/p35/idx.mjs']);
    fs.rmSync(path.join(fx.root, 'r/p35/idx.mjs'));
    let made = true;
    try { fs.symlinkSync(target, path.join(fx.root, 'r/p35/idx.mjs'), 'file'); } catch (e) { made = false; t.diagnostic(`file symlink sub-case skipped: cannot create (${e.code})`); }
    if (made) {
      const bad = await fx.run();
      assert.ok(bad.some((p) => /symbolic link or junction in path: r\/p35\/idx\.mjs/.test(p)), bad.join('\n'));
    }
    fs.rmSync(path.join(fx.root, 'r/p35/idx.mjs'), { force: true });
    const missing = await fx.run();
    assert.ok(missing.some((p) => /Refusing to execute research reuse module/.test(p) && /r\/p35\/idx\.mjs/.test(p)), missing.join('\n'));
  } finally { fs.rmSync(fx.root, { recursive: true, force: true }); }
});
