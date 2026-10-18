#!/usr/bin/env node
// Optional, manual: replay a historical checkpoint-bound packet validator at its own checkpoint commit.
// Historical batch validators assert the canonical index and scope as of their checkpoint, so they are not run
// against the current tree. This tool checks out the checkpoint commit in a temporary LF worktree and runs the
// packet's validate.mjs there. CI does not run it on every change: the checkpoint commit is immutable, and
// current-state protection of the same files is provided by validate-research.mjs (frozen hashes).
// Usage (repository root): node scripts/research/replay-checkpoint.mjs docs/knowledge/research/knowledge-first-batch-36 [commit]
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const git = (args, opts = {}) => execFileSync('git', args, { encoding: 'utf8', ...opts }).trim();

export function checkpointCommit(packetDir, explicit) {
  if (explicit) return explicit;
  const c = git(['log', '-1', '--format=%H', '--', packetDir]);
  if (!/^[a-f0-9]{40}$/.test(c)) throw new Error(`No commit found for ${packetDir}`);
  return c;
}

export function replay(packetDir, commit) {
  const sha = checkpointCommit(packetDir, commit);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'research-replay-'));
  try {
    // -c core.autocrlf=false keeps LF bytes so raw-byte historical hashes match on Windows too.
    git(['-c', 'core.autocrlf=false', 'worktree', 'add', '--detach', dir, sha]);
    const out = execFileSync(process.execPath, [`${packetDir}/validate.mjs`], { cwd: dir, encoding: 'utf8' });
    return { packetDir, commit: sha, ok: true, output: out.trim().slice(0, 500) };
  } finally {
    try { git(['worktree', 'remove', '--force', dir]); } catch { /* best effort */ }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [packetDir, commit] = process.argv.slice(2);
  if (!packetDir) { console.error('Usage: replay-checkpoint.mjs <packetDir> [commit]'); process.exit(2); }
  console.log(JSON.stringify(replay(packetDir.replace(/\/$/, ''), commit)));
}
