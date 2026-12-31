// Tests for the read-only EOL correction readiness script (OD-RESEARCH-FREEZE-EOL-01). Simulated rows are never a PASS.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { bufferHashes } from './validate-research.mjs';
import { loadBaseConfig } from './eol-correction-state.mjs';
import { inspectJsonSnapshots, runChecks, manifestHistoryMatches, readinessVerdict, buildCandidate, isInsideRepo, checkScope, judge, simulations, CONFIG_REL, PATCH_REL, MARKER, SYNTHETIC_REF, SIMULATION_VERDICT } from './eol-correction-readiness.mjs';

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const SCRIPT = path.resolve('scripts/research/eol-correction-readiness.mjs');
const LINE = 'EOL correction readiness: READY_FOR_OWNER (simulation only; not applied; authorizedBy absent)';
const status = () => execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' });
const APPLIED_LINE = 'EOL correction readiness: ALREADY_APPLIED (live config state APPLIED; well-formedness only, not proof of owner action: verify the applying commit and owner decision)';
// The pre-correction base (read from history once main has applied it), so these tests do not depend on the live state.
const ctx = () => {
  const patch = read(PATCH_REL);
  const live = loadBaseConfig({ patch, configPath: CONFIG_REL });
  assert.ok(live, 'pre-correction base config is available');
  const manifest = read(live.frozenManifest);
  return { live, patch, manifest, hashesOf: (f) => bufferHashes(fs.readFileSync(f)) };
};

test('buildCandidate adds exactly the three overrides and one appended declaration, leaving the base untouched', () => {
  const { live, patch } = ctx();
  const before = JSON.stringify(live);
  const c = buildCandidate(live, patch, MARKER);
  assert.equal(JSON.stringify(live), before, 'the live config object is not mutated');
  assert.equal(Object.keys(c.frozenOverrides).length, Object.keys(live.frozenOverrides).length + 3);
  assert.equal(c.policyChanges.length, live.policyChanges.length + 1);
  assert.deepEqual(c.policyChanges.slice(0, live.policyChanges.length), live.policyChanges);
  assert.equal(c.policyChanges.at(-1).authorizedBy, MARKER);
  assert.ok(checkScope(patch, live, c).ok);
  const wide = structuredClone(c);
  wide.frozenOverrides['docs/knowledge/other.md'] = { sha256: 'a'.repeat(64) };
  assert.equal(checkScope(patch, live, wide).ok, false, 'a 4th override breaks the scope');
});

test('isInsideRepo is true for the root and anything below it, false for siblings and parents', () => {
  const root = path.resolve('some-root');
  assert.equal(isInsideRepo(root, root), true);
  assert.equal(isInsideRepo(root, path.join(root, 'a', 'b.json')), true);
  assert.equal(isInsideRepo(root, path.resolve('some-root-sibling', 'x.json')), false);
  assert.equal(isInsideRepo(root, path.dirname(root)), false);
});

test('the marker is rejected; a synthetic owner reference is accepted but labelled simulation-only', () => {
  const { live, patch, manifest, hashesOf } = ctx();
  assert.equal(judge({ live, candidate: buildCandidate(live, patch, MARKER), patch, manifest, hashesOf }).rejected, true);
  const ok = judge({ live, candidate: buildCandidate(live, patch, SYNTHETIC_REF), patch, manifest, hashesOf });
  assert.equal(ok.rejected, false);
  assert.equal(ok.state, 'APPLIED');
  const rows = simulations({ live, patch, manifest, hashesOf });
  const pos = rows.filter((r) => r.label === 'SIMULATION_POSITIVE');
  assert.equal(pos.length, 1);
  assert.equal(pos[0].verdict, SIMULATION_VERDICT);
  for (const r of rows) assert.ok(r.ok, `${r.name}: ${JSON.stringify(r.problems)}`);
  assert.deepEqual(rows.map((r) => r.name), ['marker authorizedBy', 'synthetic owner reference', 'placeholder authorizedBy', 'reused base declaration', '4th override for another frozen file', 'wrong sha256', 'policyChanges entry inserted before existing ones']);
});

test('manifest readiness accepts only unchanged old pins and exact accepted-base additions', () => {
  const blob = Buffer.from('accepted\n');
  const hash = bufferHashes(blob)[0];
  const base = { purpose: 'test', files: { 'old.md': 'a'.repeat(64) } };
  const current = { ...base, files: { ...base.files, 'new.md': hash } };
  const read = f => f === 'new.md' ? blob : null;
  assert.equal(manifestHistoryMatches(base, current, read), true);
  for (const bad of [
    { ...current, files: [] }, { ...current, files: null },
    { ...current, files: { ...current.files, 'old.md': 'b'.repeat(64) } },
    { ...current, files: { 'new.md': hash } },
    { ...current, files: { ...current.files, 'new.md': 'b'.repeat(64) } },
    { ...current, files: { ...current.files, 'not-on-base.md': hash } },
    { ...current, purpose: 'changed' },
  ]) assert.equal(manifestHistoryMatches(base, bad, read), false);
});

test('readiness separates committed HEAD from staged and unstaged manifest bytes', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'readiness-snapshot-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const raw = (...args) => execFileSync('git', args, { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
  const file = 'manifest.json', full = path.join(root, file);
  raw('init', '-q'); raw('config', 'user.email', 'fixture@example.invalid'); raw('config', 'user.name', 'Fixture');
  raw('config', 'core.autocrlf', 'false');
  const original = '{"files":{"old":"pin"}}\n';
  fs.writeFileSync(full, original); raw('add', file); raw('commit', '-qm', 'fixture');
  const head = raw('rev-parse', 'HEAD').toString().trim();
  const inspect = () => inspectJsonSnapshots({ git: { raw }, root, head, rel: file });
  assert.deepEqual(inspect(), { committed: JSON.parse(original), headStatus: 'READ', indexStatus: 'MATCH', workingTreeStatus: 'MATCH' });
  raw('update-index','--chmod=+x',file);
  assert.equal(inspect().indexStatus,'DIFFERENT','index mode is part of the snapshot');
  raw('update-index','--chmod=-x',file);
  if (process.platform !== 'win32') {
    fs.writeFileSync(path.join(root,'same.json'),original);
    fs.unlinkSync(full); fs.symlinkSync('same.json',full);
    assert.equal(inspect().workingTreeStatus,'DIFFERENT','identical linked bytes cannot hide a Git type change');
    fs.unlinkSync(full); fs.writeFileSync(full,original);
  }
  fs.writeFileSync(full, original.replace(/\n/g, '\r\n'));
  assert.equal(inspect().workingTreeStatus, 'DIFFERENT', 'CRLF mutation is dirty when checkout conversion is disabled');
  raw('config', 'core.autocrlf', 'true');
  assert.equal(inspect().workingTreeStatus, 'MATCH', 'ordinary CRLF checkout is consistent');
  raw('config', 'core.autocrlf', 'false');
  fs.writeFileSync(full, '{"files":{}}\n');
  assert.deepEqual(inspect(), { committed: JSON.parse(original), headStatus: 'READ', indexStatus: 'MATCH', workingTreeStatus: 'DIFFERENT' });
  raw('add', file);
  // A reverted working file must not hide an altered index.
  fs.writeFileSync(full, original);
  assert.deepEqual(inspect(), { committed: JSON.parse(original), headStatus: 'READ', indexStatus: 'DIFFERENT', workingTreeStatus: 'MATCH' });
  fs.writeFileSync(full, '{broken');
  assert.equal(inspect().workingTreeStatus, 'DIFFERENT');
  assert.equal(inspect().headStatus, 'READ');
  fs.unlinkSync(full); assert.equal(inspect().workingTreeStatus, 'NOT_RUN');
  assert.equal(inspectJsonSnapshots({ git: { raw }, root, head, rel: 'missing.json' }).headStatus, 'NOT_RUN');
  assert.equal(runChecks(root).verdict, 'NOT_READY', 'missing committed readiness config cannot pass');
});

test('readiness reports committed manifest history separately and fails closed for local changes and missing base', t => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'readiness-history-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const git = (...args) => execFileSync('git', args, { cwd: root, stdio: 'pipe' });
  const write = (rel, bytes) => {
    const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, bytes);
  };
  const { live, patch, manifest } = ctx();
  git('init', '-q'); git('config','user.email','fixture@example.invalid'); git('config','user.name','Fixture');
  git('config','core.autocrlf','false');
  const fixtureManifest = { ...manifest, files: {} };
  const readBlob = f => execFileSync('git', ['show', `HEAD:${f}`], { stdio: 'pipe' });
  const patchFiles = Object.keys(patch.frozenOverrides);
  const other = Object.keys(manifest.files).find(f => !patchFiles.includes(f) && !Object.hasOwn(live.frozenOverrides ?? {}, f));
  for (const f of [...new Set([...patchFiles, other, ...Object.keys(live.frozenOverrides ?? {}).filter(f => Object.hasOwn(manifest.files, f))])]) {
    fixtureManifest.files[f] = manifest.files[f];
    write(f, readBlob(f));
  }
  write(CONFIG_REL, JSON.stringify(live)); write(PATCH_REL, JSON.stringify(patch));
  const manifestPath = live.frozenManifest, clean = JSON.stringify(fixtureManifest);
  write(manifestPath, clean);
  const baseAddition = 'accepted-base-file.txt', addition = Buffer.from('accepted\n');
  write(baseAddition, addition);
  git('add','.'); git('commit','-qm','accepted base');
  const base = git('rev-parse','HEAD').toString().trim();
  git('update-ref','refs/remotes/origin/main',base);
  const row = (out, check) => out.results.find(r => r.check === check);
  const graft = path.join(root,'.git','info','grafts');
  fs.writeFileSync(graft,base+'\n');
  assert.equal(row(runChecks(root),'a').status,'NOT_RUN');
  fs.unlinkSync(graft);
  const good = runChecks(root);
  assert.equal(row(good,'a').manifestHeadVsOriginMain,'PRESERVED');
  assert.equal(row(good,'a').status,'PASS');
  write(manifestPath, JSON.stringify({...fixtureManifest, files:{...fixtureManifest.files, [patchFiles[0]]:'a'.repeat(64)}}));
  const dirty = runChecks(root);
  assert.equal(row(dirty,'a').status,'PASS','HEAD comparison must ignore dirty file');
  assert.equal(dirty.verdict,'NOT_READY');
  assert.equal(dirty.results.find(r=>r.file===manifestPath).workingTreeStatus,'DIFFERENT');
  git('add',manifestPath); write(manifestPath,clean);
  const staged = runChecks(root);
  assert.equal(row(staged,'a').status,'PASS');
  assert.equal(staged.results.find(r=>r.file===manifestPath).indexStatus,'DIFFERENT');
  assert.equal(staged.verdict,'NOT_READY');
  // Commit the legitimate append-only pin for a path present at accepted base.
  write(manifestPath, JSON.stringify({...fixtureManifest, files:{...fixtureManifest.files,[baseAddition]:bufferHashes(addition)[0]}}));
  git('add',manifestPath); git('commit','-qm','authorized base-content append fixture');
  const appended = runChecks(root);
  assert.equal(row(appended,'a').status,'PASS');
  write(manifestPath, JSON.stringify({...fixtureManifest, files:{...fixtureManifest.files,'not-on-base.txt':'a'.repeat(64)}}));
  git('add',manifestPath); git('commit','-qm','invalid manifest append fixture');
  assert.equal(row(runChecks(root),'a').status,'FAIL');
  git('update-ref','-d','refs/remotes/origin/main');
  const missing = runChecks(root);
  assert.equal(row(missing,'a').status,'NOT_RUN');
  assert.equal(missing.verdict,'NOT_READY');
});

test('the CLI is read-only, reports READY_FOR_OWNER with exit 0, and every simulation row says it is not a PASS', () => {
  const before = status();
  const r = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const lines = r.stdout.trim().split('\n');
  const rows = lines.slice(0, -1).map((l) => JSON.parse(l));
  const state = rows.find((x) => x.liveConfigState).liveConfigState;
  assert.ok(state === 'UNAPPLIED' || state === 'APPLIED', `unexpected live state ${state}`);
  assert.equal(lines.at(-1), state === 'UNAPPLIED' ? LINE : APPLIED_LINE);
  for (const c of ['a', 'b', 'c', 'g']) assert.equal(rows.find((x) => x.check === c).status, 'PASS', c);
  assert.equal(rows.filter((x) => x.label?.startsWith('SIMULATION')).length, 7);
  assert.ok(rows.filter((x) => x.label?.startsWith('SIMULATION')).every((x) => /not a PASS/.test(x.note)));
  assert.equal(status(), before, 'git status --porcelain is unchanged');
});

test('--emit-candidate refuses an in-repository path (exit 2) and writes only the marker candidate outside it', () => {
  const before = status();
  const inRepo = spawnSync(process.execPath, [SCRIPT, '--emit-candidate', path.resolve('candidate-should-not-exist.json')], { encoding: 'utf8' });
  assert.equal(inRepo.status, 2);
  assert.ok(!fs.existsSync(path.resolve('candidate-should-not-exist.json')));
  const rel = spawnSync(process.execPath, [SCRIPT, '--emit-candidate', 'scripts/research/candidate-should-not-exist.json'], { encoding: 'utf8' });
  assert.equal(rel.status, 2);
  assert.ok(!fs.existsSync('scripts/research/candidate-should-not-exist.json'));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eol-candidate-'));
  try {
    const target = path.join(dir, 'candidate.json');
    const ok = spawnSync(process.execPath, [SCRIPT, '--emit-candidate', target], { encoding: 'utf8' });
    const state = ok.stdout.split('\n').filter((l) => l.startsWith('{')).map((l) => JSON.parse(l)).find((x) => x.liveConfigState)?.liveConfigState;
    if (state === 'UNAPPLIED') {
      assert.equal(ok.status, 0, ok.stdout + ok.stderr);
      const c = read(target);
      assert.equal(c.policyChanges.at(-1).authorizedBy, MARKER);
      assert.ok(Object.values(c.frozenOverrides).slice(-3).every((o) => o.authorizedBy === MARKER));
    } else {
      assert.equal(state, 'APPLIED', ok.stdout + ok.stderr);
      assert.equal(ok.status, 2, ok.stdout + ok.stderr);
      assert.match(ok.stderr, /already applied/i);
      assert.ok(!fs.existsSync(target), 'no candidate written when already applied');
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
  assert.equal(status(), before);
});

test('LOW isInsideRepo resolves symlinked/junctioned roots and parent directories', () => {
  const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'eol-inside-')));
  try {
    const realRoot = path.join(tmp, 'real-root'); fs.mkdirSync(path.join(realRoot, 'sub'), { recursive: true });
    const outside = path.join(tmp, 'outside'); fs.mkdirSync(outside);
    const linkRoot = path.join(tmp, 'link-root'); fs.symlinkSync(realRoot, linkRoot, 'junction');
    const linkIn = path.join(outside, 'into-repo'); fs.symlinkSync(path.join(realRoot, 'sub'), linkIn, 'junction');
    assert.equal(isInsideRepo(linkRoot, path.join(realRoot, 'sub', 'c.json')), true, 'root given through a link');
    assert.equal(isInsideRepo(realRoot, path.join(linkIn, 'c.json')), true, 'target parent is a link into the repo');
    assert.equal(isInsideRepo(realRoot, path.join(outside, 'c.json')), false);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('LOW the CLI main-guard runs when argv[1] reaches the script through a link', () => {
  const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'eol-guard-')));
  try {
    const link = path.join(tmp, 'research-link'); fs.symlinkSync(path.dirname(SCRIPT), link, 'junction');
    const r = spawnSync(process.execPath, [path.join(link, path.basename(SCRIPT))], { encoding: 'utf8' });
    assert.ok(r.stdout.includes(LINE) || r.stdout.includes(APPLIED_LINE), `guard did not run main: ${r.stdout}${r.stderr}`);
    assert.equal(r.status, 0);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('LOW --emit-candidate refuses a target that already exists as a link (exit 2)', () => {
  const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'eol-emit-link-')));
  try {
    const dest = path.join(tmp, 'dest'); fs.mkdirSync(dest);
    const target = path.join(tmp, 'candidate.json'); fs.symlinkSync(dest, target, 'junction');
    const r = spawnSync(process.execPath, [SCRIPT, '--emit-candidate', target], { encoding: 'utf8' });
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.match(r.stderr, /symlink|link/i);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test('readinessVerdict maps checks and live state to exactly three verdicts', () => {
  const ok = { realOk: true, simOk: true };
  assert.equal(readinessVerdict({ ...ok, alreadyApplied: false, liveState: 'UNAPPLIED' }), 'READY_FOR_OWNER');
  assert.equal(readinessVerdict({ ...ok, alreadyApplied: true, liveState: 'APPLIED' }), 'ALREADY_APPLIED');
  assert.equal(readinessVerdict({ ...ok, alreadyApplied: true, liveState: 'INCONSISTENT' }), 'NOT_READY');
  assert.equal(readinessVerdict({ ...ok, alreadyApplied: false, liveState: 'INCONSISTENT' }), 'NOT_READY');
  assert.equal(readinessVerdict({ ...ok, alreadyApplied: true, liveState: 'UNAPPLIED' }), 'NOT_READY');
  assert.equal(readinessVerdict({ realOk: false, simOk: true, alreadyApplied: true, liveState: 'APPLIED' }), 'NOT_READY');
  assert.equal(readinessVerdict({ realOk: true, simOk: false, alreadyApplied: false, liveState: 'UNAPPLIED' }), 'NOT_READY');
});
