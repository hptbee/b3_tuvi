// Tests for the read-only EOL correction readiness script (OD-RESEARCH-FREEZE-EOL-01). Simulated rows are never a PASS.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { bufferHashes } from './validate-research.mjs';
import { loadBaseConfig } from './eol-correction-state.mjs';
import { manifestHistoryMatches, readinessVerdict, buildCandidate, isInsideRepo, checkScope, judge, simulations, CONFIG_REL, PATCH_REL, MARKER, SYNTHETIC_REF, SIMULATION_VERDICT } from './eol-correction-readiness.mjs';

const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const SCRIPT = path.resolve('scripts/research/eol-correction-readiness.mjs');
const LINE = 'EOL correction readiness: READY_FOR_OWNER (simulation only; not applied; authorizedBy absent)';
const status = () => execFileSync('git', ['status', '--porcelain'], { encoding: 'utf8' });
const APPLIED_LINE = 'EOL correction readiness: ALREADY_APPLIED (live config state APPLIED; well-formedness only, not proof of owner action: verify the applying commit\'s OA-1 signature)';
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
    { ...current, files: { ...current.files, 'old.md': 'b'.repeat(64) } },
    { ...current, files: { 'new.md': hash } },
    { ...current, files: { ...current.files, 'new.md': 'b'.repeat(64) } },
    { ...current, files: { ...current.files, 'not-on-base.md': hash } },
    { ...current, purpose: 'changed' },
  ]) assert.equal(manifestHistoryMatches(base, bad, read), false);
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
