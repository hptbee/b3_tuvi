#!/usr/bin/env node
// OD-RESEARCH-FREEZE-EOL-01 readiness evidence. READ-ONLY: it never writes inside the repository, never applies the
// correction and never writes a real authorizedBy. Simulated rows are SIMULATION, not PASS.
//   node scripts/research/eol-correction-readiness.mjs [--emit-candidate <path outside the repository>]
// Verdicts: READY_FOR_OWNER (exit 0: real checks a,b,c,g hold, every simulation behaved, live state UNAPPLIED);
//   ALREADY_APPLIED (exit 0: same checks hold and the live state is APPLIED; well-formedness only, not proof of owner action);
//   NOT_READY (exit 1: anything else). With the correction already applied, --emit-candidate writes nothing and exits 2.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { resolvePolicy, checkOverrides, bufferHashes } from './validate-research.mjs';
import { classifyPinMismatch, PIN_FINDINGS } from './freeze-research.mjs';
import { eolCorrectionState, eolCorrectionHistoryState, loadCorrectionHistory, assertNoGrafts } from './eol-correction-state.mjs';

export const CONFIG_REL = 'scripts/research/research-ci.config.json';
export const PATCH_REL = 'docs/planning/OD_RESEARCH_FREEZE_EOL_CORRECTION.pending-config-patch.json';
export const SCOPE_PREFIX = 'docs/knowledge/research/v3-m3-menh-wave2-existing-reconciliation/';
export const MARKER = 'OWNER_WRITES_THIS_VALUE';
// Syntactically valid but synthetic: no such issue is an adoption. Used only in memory, never written.
export const SYNTHETIC_REF = 'hptbee https://github.com/hptbee/b3_tuvi/issues/999999999';
export const SIMULATION_VERDICT = 'SIMULATION_ONLY_NOT_A_PASS';
const OWNERS = ['hptbee'];
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');

// ---------- pure helpers ----------
export function buildCandidate(live, patch, authorizedBy) {
  const candidate = structuredClone(live);
  candidate.frozenOverrides = { ...(candidate.frozenOverrides ?? {}) };
  for (const [file, o] of Object.entries(patch.frozenOverrides)) {
    candidate.frozenOverrides[file] = { sha256: o.sha256, reason: patch.reason, authorizedBy, supersedesPin: o.supersedesPin, gitBlob: o.gitBlob };
  }
  candidate.policyChanges = [...(candidate.policyChanges ?? []), { key: 'frozenOverrides', reason: patch.reason, authorizedBy }];
  return candidate;
}

const realOrSelf = (p) => { try { return fs.realpathSync.native(p); } catch { return p; } };
export function isInsideRepo(root, target) {
  const abs = path.resolve(target);
  const rel = path.relative(realOrSelf(path.resolve(root)), path.join(realOrSelf(path.dirname(abs)), path.basename(abs)));
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

export function checkScope(patch, live, candidate, prefix = SCOPE_PREFIX) {
  const patchFiles = Object.keys(patch.frozenOverrides);
  const added = Object.keys(candidate.frozenOverrides).filter((k) => !(k in (live.frozenOverrides ?? {})));
  const ok = patchFiles.length === 3 && added.length === 3 && added.every((f) => patchFiles.includes(f)) && patchFiles.every((f) => f.startsWith(prefix));
  return { ok, patchFiles: patchFiles.length, added: added.length, prefix };
}

// A candidate is rejected when the validator reports a problem, the state is not APPLIED, or an override hash would
// leave the working copy of its frozen file modified.
export function judge({ live, candidate, patch, manifest, hashesOf }) {
  const policy = resolvePolicy(live, candidate, { owners: OWNERS }).problems;
  const overrides = checkOverrides(candidate.frozenOverrides, live.frozenOverrides ?? {}, { owners: OWNERS });
  const state = eolCorrectionState({ patch, config: candidate, baseConfig: live, manifest, owners: OWNERS });
  const stillModified = Object.entries(candidate.frozenOverrides).filter(([file, o]) => {
    const pin = manifest.files?.[file];
    if (!pin) return false;
    const accepted = new Set([pin, o?.sha256]);
    return !hashesOf(file).some((h) => accepted.has(h));
  }).map(([file]) => file);
  return { policy, overrides, state: state.state, stateProblems: state.problems, stillModified,
    rejected: policy.length > 0 || overrides.length > 0 || state.state !== 'APPLIED' || stillModified.length > 0 };
}

export function simulations({ live, patch, manifest, hashesOf }) {
  const j = (candidate) => judge({ live, candidate, patch, manifest, hashesOf });
  const files = Object.keys(patch.frozenOverrides);
  const rows = [];
  const add = (name, label, expectRejected, candidate) => {
    const r = j(candidate);
    rows.push({ name, label, expected: expectRejected ? 'REJECTED' : 'ACCEPTED', observed: r.rejected ? 'REJECTED' : 'ACCEPTED', ok: r.rejected === expectRejected,
      state: r.state, problems: [...r.policy, ...r.overrides, ...r.stateProblems, ...r.stillModified.map((f) => `still frozen-modified: ${f}`)],
      ...(label === 'SIMULATION_POSITIVE' ? { verdict: SIMULATION_VERDICT } : {}) });
  };
  add('marker authorizedBy', 'SIMULATION_NEGATIVE', true, buildCandidate(live, patch, MARKER));
  add('synthetic owner reference', 'SIMULATION_POSITIVE', false, buildCandidate(live, patch, SYNTHETIC_REF));
  add('placeholder authorizedBy', 'SIMULATION_NEGATIVE', true, buildCandidate(live, patch, 'PENDING_OWNER_AUTHORIZATION'));

  const reused = buildCandidate(live, patch, SYNTHETIC_REF);
  const baseDecl = [...(live.policyChanges ?? [])].reverse().find((c) => c.key === 'frozenOverrides');
  if (baseDecl) reused.policyChanges[reused.policyChanges.length - 1] = structuredClone(baseDecl);
  add('reused base declaration', 'SIMULATION_NEGATIVE', true, reused);

  const fourth = buildCandidate(live, patch, SYNTHETIC_REF);
  const other = Object.keys(manifest.files ?? {}).find((f) => !files.includes(f));
  fourth.frozenOverrides[other] = { sha256: 'e'.repeat(64), reason: patch.reason, authorizedBy: SYNTHETIC_REF };
  add('4th override for another frozen file', 'SIMULATION_NEGATIVE', true, fourth);

  const wrongSha = buildCandidate(live, patch, SYNTHETIC_REF);
  wrongSha.frozenOverrides[files[0]].sha256 = 'a'.repeat(64);
  add('wrong sha256', 'SIMULATION_NEGATIVE', true, wrongSha);

  const inserted = buildCandidate(live, patch, SYNTHETIC_REF);
  inserted.policyChanges.unshift(inserted.policyChanges.pop());
  add('policyChanges entry inserted before existing ones', 'SIMULATION_NEGATIVE', true, inserted);
  return rows;
}

export function readinessVerdict({ realOk, simOk, alreadyApplied, liveState }) {
  if (realOk && simOk && !alreadyApplied && liveState === 'UNAPPLIED') return 'READY_FOR_OWNER';
  if (realOk && simOk && alreadyApplied && liveState === 'APPLIED') return 'ALREADY_APPLIED';
  return 'NOT_READY';
}

// ---------- git (read-only) ----------
const makeGit = (root) => ({
  raw: (...a) => execFileSync('git', ['--no-replace-objects', '-c', 'core.commitGraph=false', ...a], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }),
  text(...a) { return this.raw(...a).toString('utf8').trim(); },
});

// Permit only append-only manifest coverage of already accepted files. Rewriting or
// removing an existing pin, changing manifest metadata, or adding a non-base hash fails.
export function manifestHistoryMatches(base, current, readBaseBlob) {
  const object = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  if (!object(base) || !object(current) || !object(base.files) || !object(current.files) || !isDeepStrictEqual({ ...base, files: {} }, { ...current, files: {} })) return false;
  if (!Object.entries(base.files).every(([f, h]) => current.files[f] === h)) return false;
  for (const [f, h] of Object.entries(current.files)) {
    if (Object.hasOwn(base.files, f)) continue;
    try {
      const blob = readBaseBlob(f);
      if (!Buffer.isBuffer(blob) || !bufferHashes(blob).includes(h)) return false;
    } catch { return false; }
  }
  return true;
}

// Inspect three snapshots independently. JSON contracts tolerate only checkout EOL
// conversion, not textual/semantic changes. A committed comparison never reads the index
// or working tree as its candidate; dirty or unreadable local snapshots block readiness.
export function inspectJsonSnapshots({ git, root, head, rel }) {
  let committed, raw, mode;
  try {
    if (typeof rel !== 'string' || path.isAbsolute(rel) || rel.includes('\\') || rel.includes('\0')
        || rel.split('/').some(part => !part || part === '.' || part === '..')) throw Error();
    const headEntry = git.raw('--literal-pathspecs', 'ls-tree', '-z', head, '--', rel).toString('utf8');
    const match = /^(100644|100755) blob [a-f0-9]{40}\t([^\0]+)\0$/.exec(headEntry);
    if (!match || match[2] !== rel) throw Error();
    mode = match[1];
    raw = git.raw('show', `${head}:${rel}`);
    committed = JSON.parse(raw.toString('utf8'));
  } catch { return { committed: null, headStatus: 'NOT_RUN', indexStatus: 'NOT_RUN', workingTreeStatus: 'NOT_RUN' }; }
  let indexStatus = 'NOT_RUN', workingTreeStatus = 'NOT_RUN';
  try {
    const row = git.raw('--literal-pathspecs', 'ls-files', '--stage', '-z', '--', rel).toString('utf8');
    const index = /^(100644|100755) [a-f0-9]{40} 0\t([^\0]+)\0$/.exec(row);
    indexStatus = index && index[1] === mode && index[2] === rel && raw.equals(git.raw('show', `:${rel}`)) ? 'MATCH' : 'DIFFERENT';
  } catch { /* unmerged/missing index */ }
  try {
    const target = path.join(root, rel);
    if (!fs.lstatSync(target).isFile() || fs.realpathSync(target) !== path.join(fs.realpathSync(root), rel)) {
      return { committed, headStatus: 'READ', indexStatus, workingTreeStatus: 'DIFFERENT' };
    }
    const local = fs.readFileSync(target);
    // The Git blob is authoritative. Permit an ordinary LF->CRLF checkout of
    // JSON, but not partial/mixed EOL edits or changes to any other byte.
    const text = raw.toString('utf8');
    const crlf = !text.includes('\r') && Buffer.from(text, 'utf8').equals(raw)
      ? Buffer.from(text.replace(/\n/g, '\r\n'), 'utf8') : null;
    // A CRLF conversion is acceptable only if Git itself reports the checkout
    // consistent with HEAD; an uncommitted conversion under -text/autocrlf=false is dirty.
    const checkoutMatches = (raw.equals(local) || crlf?.equals(local)) &&
      git.raw('--literal-pathspecs', 'diff', '--name-only', head, '--', rel).length === 0;
    workingTreeStatus = checkoutMatches ? 'MATCH' : 'DIFFERENT';
  } catch { /* missing/unreadable working file */ }
  return { committed, headStatus: 'READ', indexStatus, workingTreeStatus };
}

export function runChecks(root) {
  const git = makeGit(root);
  const results = [];
  const invalid = (reason) => ({
    results: [...results, { check: 'snapshot', status: 'NOT_RUN', reason }],
    simRows: [], liveState: { state: 'INCONSISTENT', problems: [reason] },
    verdict: 'NOT_READY', alreadyApplied: false, candidate: null,
  });
  let head;
  try { head = git.text('rev-parse', '--verify', 'HEAD^{commit}'); }
  catch { return invalid('committed HEAD unavailable'); }
  const snapshot = rel => inspectJsonSnapshots({ git, root, head, rel });
  const configSnapshot = snapshot(CONFIG_REL), patchSnapshot = snapshot(PATCH_REL);
  const live = configSnapshot.committed, patch = patchSnapshot.committed;
  if (!live || typeof live.frozenManifest !== 'string' || !patch?.frozenOverrides
    || typeof patch.frozenOverrides !== 'object' || Array.isArray(patch.frozenOverrides))
    return invalid('committed config or patch missing/malformed');
  const manifestSnapshot = snapshot(live.frozenManifest);
  const manifest = manifestSnapshot.committed;
  if (!manifest?.files || typeof manifest.files !== 'object' || Array.isArray(manifest.files))
    return invalid('committed manifest missing/malformed');
  for (const [rel, row] of [[CONFIG_REL, configSnapshot], [PATCH_REL, patchSnapshot], [live.frozenManifest, manifestSnapshot]]) {
    results.push({ check: 'snapshot', file: rel, headStatus: row.headStatus, indexStatus: row.indexStatus, workingTreeStatus: row.workingTreeStatus,
      status: row.headStatus === 'READ' && row.indexStatus === 'MATCH' && row.workingTreeStatus === 'MATCH' ? 'PASS'
        : [row.headStatus, row.indexStatus, row.workingTreeStatus].includes('NOT_RUN') ? 'NOT_RUN' : 'FAIL' });
  }
  const files = Object.keys(patch.frozenOverrides);
  const ref = 'refs/remotes/origin/main';
  let acceptedBase = null;
  try {
    assertNoGrafts(root, (...args) => git.text(...args));
    if (git.text('rev-parse', '--is-shallow-repository') === 'false' && !git.text('replace', '-l')) {
      const candidateBase = git.text('rev-parse', '--verify', `${ref}^{commit}`);
      git.raw('merge-base', '--is-ancestor', candidateBase, head);
      acceptedBase = candidateBase;
    }
  } catch { /* accepted-base ancestry unavailable or invalid */ }

  // (a) original manifest pins unchanged — committed base vs committed HEAD only.
  const pinsOk = files.every((f) => manifest.files[f] === patch.frozenOverrides[f].supersedesPin);
  let manifestVs = 'NOT_RUN';
  if (acceptedBase) {
    try {
      const baseManifest = JSON.parse(git.raw('show', `${acceptedBase}:${live.frozenManifest}`).toString('utf8'));
      manifestVs = manifestHistoryMatches(baseManifest, manifest, f => git.raw('show', `${acceptedBase}:${f}`)) ? 'PRESERVED' : 'DIFFERENT';
    } catch { manifestVs = 'NOT_RUN'; }
  }
  results.push({ check: 'a', name: 'original manifest pins unchanged', status: pinsOk && manifestVs === 'PRESERVED' ? 'PASS' : manifestVs === 'NOT_RUN' ? 'NOT_RUN' : 'FAIL',
    pinsMatchSupersedes: pinsOk, manifestHeadVsOriginMain: manifestVs, head, acceptedBase });

  // (b) LF blobs match the proposed pins
  const blobRows = files.map((f) => {
    const o = patch.frozenOverrides[f];
    try {
      const blob = git.raw('cat-file', 'blob', `${head}:${f}`);
      const gitBlob = git.text('rev-parse', `${head}:${f}`);
      const finding = classifyPinMismatch(o.supersedesPin, blob);
      return { file: f, sha256Match: sha256(blob) === o.sha256, gitBlobMatch: gitBlob === o.gitBlob, finding, ok: sha256(blob) === o.sha256 && gitBlob === o.gitBlob && finding === PIN_FINDINGS.EOL };
    } catch (e) { return { file: f, ok: false, error: String(e.message).split('\n')[0] }; }
  });
  results.push({ check: 'b', name: 'LF blobs match proposed pins', status: blobRows.every((r) => r.ok) ? 'PASS' : 'FAIL', files: blobRows });

  // (c) scope
  const history = loadCorrectionHistory({ patch, configPath: CONFIG_REL, cwd: root, headRef: head });
  const basis = history.baseConfig;
  const alreadyApplied = files.some((f) => live.frozenOverrides?.[f]);
  const base = alreadyApplied ? basis : live;
  const scope = base ? checkScope(patch, base, buildCandidate(base, patch, MARKER)) : { ok: false, error: 'no base config' };
  results.push({ check: 'c', name: 'overrides scoped to exactly 3 files under the reconciliation packet', status: scope.ok ? 'PASS' : 'FAIL', ...scope });

  // (d)-(f) simulations
  const sims = [];
  if (base) {
    const hashesOf = (f) => bufferHashes(git.raw('show', `${head}:${f}`));
    try { sims.push(...simulations({ live: base, patch, manifest, hashesOf })); } catch { /* missing or invalid committed simulation input */ }
  }
  const simRows = sims.map((s, i) => ({ check: s.label === 'SIMULATION_POSITIVE' ? 'e' : i === 0 ? 'd' : 'f', ...s }));

  // (g) distinguish committed diff and local index/worktree drift.
  if (!acceptedBase) results.push({ check: 'g', name: 'no frozen packet rewritten', status: 'NOT_RUN', reason: `${ref} missing or not a trusted ancestor` });
  else {
    try {
      const changed = git.text('diff', '--name-only', acceptedBase, head, '--', 'docs/knowledge').split('\n').filter(Boolean);
      const staged = git.text('diff', '--cached', '--name-only', head, '--', 'docs/knowledge').split('\n').filter(Boolean);
      const working = git.text('diff', '--name-only', '--', 'docs/knowledge').split('\n').filter(Boolean);
      const untracked = git.text('ls-files', '--others', '--exclude-standard', '--', 'docs/knowledge').split('\n').filter(Boolean);
      results.push({ check: 'g', name: 'no frozen packet rewritten', status: [changed, staged, working, untracked].every(x => x.length === 0) ? 'PASS' : 'FAIL', changed, staged, working, untracked });
    } catch { results.push({ check: 'g', name: 'no frozen packet rewritten', status: 'NOT_RUN' }); }
  }
  const live_state = eolCorrectionHistoryState({ patch, config: live, ...history, manifest, owners: OWNERS });
  const realOk = results.every((r) => r.status === 'PASS');
  const simOk = simRows.length === 7 && simRows.every((r) => r.ok);
  return { results, simRows, liveState: live_state, verdict: readinessVerdict({ realOk, simOk, alreadyApplied, liveState: live_state.state }), alreadyApplied, candidate: base ? buildCandidate(base, patch, MARKER) : null };
}

function main(argv) {
  const root = execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd: path.dirname(fileURLToPath(import.meta.url)), encoding: 'utf8' }).trim();
  const i = argv.indexOf('--emit-candidate');
  let emit = null;
  if (i >= 0) {
    if (!argv[i + 1]) { console.error('--emit-candidate needs a path'); return 2; }
    emit = path.resolve(argv[i + 1]);
    let real = emit;
    try { real = path.join(fs.realpathSync(path.dirname(emit)), path.basename(emit)); } catch { /* parent missing: checked lexically */ }
    let isLink = false;
    try { isLink = fs.lstatSync(emit).isSymbolicLink(); } catch { /* absent: fine */ }
    if (isLink) { console.error(`Refusing to write the candidate through an existing symlink: ${emit}`); return 2; }
    if (isInsideRepo(root, emit) || isInsideRepo(root, real)) { console.error(`Refusing to write the candidate inside the repository: ${emit}`); return 2; }
  }
  const out = runChecks(root);
  for (const r of out.results) console.log(JSON.stringify(r));
  for (const r of out.simRows) console.log(JSON.stringify({ ...r, note: 'SIMULATION in memory; never written; not a PASS' }));
  console.log(JSON.stringify({ liveConfigState: out.liveState.state, problems: out.liveState.problems }));
  if (emit && out.alreadyApplied) {
    console.error('The correction is already applied in the live config; no candidate is emitted and nothing was written.');
    return 2;
  }
  if (emit && out.verdict === 'READY_FOR_OWNER' && out.candidate) {
    fs.writeFileSync(emit, `${JSON.stringify(out.candidate, null, 1)}\n`);
    console.log(JSON.stringify({ candidateWritten: emit, authorizedBy: MARKER, note: 'candidate carries the marker; the owner replaces it in all four places' }));
  }
  const lines = {
    READY_FOR_OWNER: 'EOL correction readiness: READY_FOR_OWNER (simulation only; not applied; authorizedBy absent)',
    ALREADY_APPLIED: 'EOL correction readiness: ALREADY_APPLIED (live config state APPLIED; well-formedness only, not proof of owner action: verify the applying commit and owner decision)',
    NOT_READY: 'EOL correction readiness: NOT_READY',
  };
  console.log(lines[out.verdict]);
  return out.verdict === 'NOT_READY' ? 1 : 0;
}

const sameFile = (a, b) => { try { return fs.realpathSync.native(a) === fs.realpathSync.native(b); } catch { return false; } };
if (process.argv[1] && sameFile(process.argv[1], fileURLToPath(import.meta.url))) process.exitCode = main(process.argv.slice(2));
