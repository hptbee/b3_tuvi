#!/usr/bin/env node
// SYNTHETIC-ONLY M1 trust-tip regression. Creates a disposable Git repository in /tmp.
// No real owner decision, review, report, attestation, or product file is written.
// Explicit standalone conformance probe (not a registered passing backend test).
// Run: node scripts/verification/target-tip-contract.mjs <clean-review-root> <exact-sha>
// Vulnerable target exits nonzero; no synthetic activation is an authorization.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const productRoot = path.resolve(process.argv[2] ?? '');
const expected = process.argv[3];
assert.ok(process.argv.length === 4 && path.isAbsolute(process.argv[2]) && /^[a-f0-9]{40}$/.test(expected ?? ''), 'Explicit absolute review root and exact SHA required');
const targetGit = args => execFileSync('git', args, {cwd:productRoot,encoding:'utf8'}).trim();
assert.equal(targetGit(['rev-parse','HEAD']),expected,'review target SHA');
assert.equal(targetGit(['status','--porcelain']),'','review target must be clean');
const cli = path.join(productRoot, 'scripts/release/validate-attestation-enforce.mjs');
assert(fs.statSync(cli).isFile(), `enforcer missing: ${cli}`);

const ADOPTION_PATH = 'docs/knowledge/releases/policy-adoptions/OD-M1-ATTEST-01.adoption.json';
const GOVERNANCE_PATH = 'docs/tuvi/RELEASE_GOVERNANCE_V2.md';
const governance = '# SYNTHETIC TEST FIXTURE ONLY\n\n## Revision 3.1: host attestation\n';
const hash = (text) => crypto.createHash('sha256').update(text).digest('hex');
const adoption = (adoptedAt) => `${JSON.stringify({
  schema: 'b3.policy-adoption/1',
  decisionId: 'OD-M1-ATTEST-01',
  policy: 'b3-release-policy/3',
  revision: '3.1',
  adoptedBy: { kind: 'owner', login: 'hptbee' },
  adoptedAt,
  ownerStatement: { kind: 'github-pull-request', url: 'https://github.com/hptbee/b3_tuvi/pull/999999' },
  governance: { path: GOVERNANCE_PATH, sha256: hash(governance) },
  gates: { G1: 'ADOPTED', G6: 'AUTHORIZED' },
  enforcement: { scope: 'appended-decisions', transcriptVerification: 'owner-local-cli' },
}, null, 2)}\n`;

const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'finalqa-m1-tip-'));
const git = (...args) => execFileSync('git', [
  '-c', 'user.name=Synthetic Test', '-c', 'user.email=synthetic@example.invalid', ...args,
], { cwd: scratch, encoding: 'utf8', stdio: 'pipe' }).trim();
const put = (rel, value) => {
  const full = path.join(scratch, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, value);
};

try {
  git('init', '-q', '-b', 'main');
  put(GOVERNANCE_PATH, governance);
  put(ADOPTION_PATH, adoption('2026-01-01T00:00:00Z'));
  git('add', '.');
  git('commit', '-qm', 'SYNTHETIC fixture: first adoption record');
  const eventBase = git('rev-parse', 'HEAD');

  git('checkout', '-qb', 'feature');
  put('feature.txt', 'SYNTHETIC feature commit\n');
  git('add', '.');
  git('commit', '-qm', 'SYNTHETIC fixture: feature head');
  const eventHead = git('rev-parse', 'HEAD');

  git('checkout', '-q', 'main');
  put(ADOPTION_PATH, adoption('2026-01-02T00:00:00Z'));
  git('add', '.');
  git('commit', '-qm', 'SYNTHETIC fixture: changed live-main adoption record');
  const liveMain = git('rev-parse', 'HEAD');
  git('update-ref', 'refs/remotes/origin/main', liveMain);

  git('checkout', '-q', 'feature');
  const eventPath = path.join(scratch, 'synthetic-event.json');
  fs.writeFileSync(eventPath, JSON.stringify({ pull_request: {
    base: { sha: eventBase }, head: { sha: eventHead },
  } }));
  const baseRecord = git('show', `${eventBase}:${ADOPTION_PATH}`);
  const liveRecord = git('show', `${liveMain}:${ADOPTION_PATH}`);
  assert.notEqual(baseRecord, liveRecord, 'the two adoption records must differ');
  const env = { ...process.env, CI: 'true', GITHUB_EVENT_NAME: 'pull_request',
    GITHUB_EVENT_PATH: eventPath, GITHUB_BASE_REF: 'main' };
  delete env.RESEARCH_CI_BASE;
  const result = spawnSync(process.execPath, [cli], { cwd: scratch, env, encoding: 'utf8' });
  const output = {
    fixture: 'SYNTHETIC-ONLY disposable Git repository',
    eventBase, eventHead, liveMain,
    baseAdoptionSha256: hash(baseRecord), liveAdoptionSha256: hash(liveRecord),
    recordsDiffer: baseRecord !== liveRecord,
    exitCode: result.status,
    stdout: result.stdout.trim(), stderr: result.stderr.trim(),
  };
  console.log(JSON.stringify(output, null, 2));
  if (result.error) throw result.error;
  assert.equal(result.status, 1, 'conflicting non-null target-tip adoption records must fail closed');
  assert.match(result.stdout, /FAIL (?:[A-Z_]*ADOPTION_BRANCH_PREDATES|[A-Z_]*ADOPTION_BASE_NOT_ON_DEFAULT_BRANCH) /, 'an unrelated CLI failure is not a passing trust-tip check');
  assert.match(result.stdout, /attestation enforcement INVALID .* FAILED/);
  assert.doesNotMatch(result.stdout, /attestation enforcement ACTIVE .* PASSED/);
} finally {
  fs.rmSync(scratch, { recursive: true, force: true });
}
