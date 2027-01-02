#!/usr/bin/env node
// Current-state Knowledge Research integrity checks for CI.
//
// Historical batch validators are checkpoint-bound: each asserts that the live canonical index equals its own
// snapshot and that nothing outside its batch changed relative to a fixed baseline. They pass at their own
// checkpoint commit (see replay-checkpoint.mjs) and fail on any later main by design, so CI does not run them
// against the current tree. This script checks the current tree instead, with the BASE COMMIT as trust root:
//   1. frozen history  — hashes come from the base commit only: every `historicalSnapshots` entry in the base's
//                         evidence.json files plus the base frozen manifest. A change cannot legitimise itself by
//                         adding snapshot or manifest entries. Manifest additions for paths that already existed
//                         at base must equal their base content. Every base file inside `frozenScope` must be frozen.
//   2. policy          — research-ci.config.json is read from the base. Loosening changes in this change (mutable
//                         paths, scope, floors, reused tools, disposition pointer, overrides, claim pins) must be
//                         declared in `policyChanges`; all policy changes are written to the step summary.
//   3. canonical index — rebuilt with the pinned refresh tool; stale index, rollback and floors.
//   4. records, comparisons, dispositions and approved-claim pins.
//   5. new packets     — validators and tests of research packets that did not exist at base are executed.
// Run from the repository root:  node scripts/research/validate-research.mjs
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';
import { validateAuditData } from './audit-integrity.mjs';
import { validateWave2Data } from './wave2-integrity.mjs';
import { BOOTSTRAP_OWNER } from '../../backend/src/knowledge/stars/starReleaseGates.js';

export const CONFIG_PATH = 'scripts/research/research-ci.config.json';
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
const toPosix = (p) => p.replace(/\\/g, '/');
const SHA = /^[a-f0-9]{40}$/, ZERO = /^0{40}$/;

// A file matches a recorded hash if either its raw bytes or its CRLF→LF-normalised text hash to it. Raw covers
// binaries and files committed with CRLF; normalised covers text checked out with core.autocrlf on Windows.
export const bufferHashes = (b) => [sha256(b), sha256(Buffer.from(b.toString('utf8').replace(/\r\n/g, '\n'), 'utf8'))];
export const fileHashes = (p) => bufferHashes(fs.readFileSync(p));
export const fileHash = (p) => fileHashes(p)[0];
const inScope = (file, scope) => scope.some((s) => file === s || file.startsWith(`${s}/`));

// ---------- git access (injectable for tests) ----------
// Resolve every mutable ref to a commit before reading. A per-adapter immutable tree
// index avoids a separate ls-tree per blob; batch requests contain only validated object
// IDs, not paths, and the byte-framed response is checked before any result is returned.
export function makeGit(cwd = process.cwd()) {
  const MAX_BLOB = 16 * 1024 * 1024, MAX_BATCH = 32 * 1024 * 1024;
  const redirectKeys = new Set(['GIT_GRAFT_FILE','GIT_DIR','GIT_COMMON_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_OBJECT_DIRECTORY','GIT_ALTERNATE_OBJECT_DIRECTORIES','GIT_REPLACE_REF_BASE']);
  if (Object.keys(process.env).some(k => redirectKeys.has(k.toUpperCase()) && process.env[k]))
    throw new Error('Git environment redirects repository, index or graft ancestry');
  const common = execFileSync('git', ['--no-replace-objects', 'rev-parse', '--path-format=absolute', '--git-common-dir'], {cwd, encoding:'utf8', stdio:'pipe'}).trim();
  if (!path.isAbsolute(common)) throw new Error('Git common directory unavailable');
  const rejectGrafts = () => {
    const redirectKeys = new Set(['GIT_GRAFT_FILE','GIT_DIR','GIT_COMMON_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_OBJECT_DIRECTORY','GIT_ALTERNATE_OBJECT_DIRECTORIES','GIT_REPLACE_REF_BASE']);
    if (Object.keys(process.env).some(k => redirectKeys.has(k.toUpperCase()) && process.env[k]))
      throw new Error('Git environment redirects repository, index or graft ancestry');
    try { fs.lstatSync(path.join(common, 'info', 'grafts')); }
    catch (e) { if (e.code === 'ENOENT') return; throw e; }
    throw new Error('Git info/grafts rewrites ancestry');
  };
  const git = (args, opts = {}) => {
    rejectGrafts();
    return execFileSync('git', ['--no-replace-objects', '-c', 'core.commitGraph=false', ...args], { cwd, stdio: 'pipe', maxBuffer: MAX_BLOB, ...opts });
  };
  const run = (args) => git(args, { encoding: 'utf8' });
  const snapshots = new Map();
  const utf8 = (buf) => {
    const s = buf.toString('utf8');
    if (!Buffer.from(s, 'utf8').equals(buf)) throw new Error('Non-UTF-8 Git tree path');
    return s;
  };
  function treeAt(ref) {
    rejectGrafts();
    // An explicit commit SHA is immutable; refs, tags and expressions are re-resolved
    // every time. Replacement refs must not redirect the trusted snapshot.
    if (SHA.test(ref) && snapshots.has(ref)) return snapshots.get(ref);
    const commit = run(['rev-parse', '--verify', '--end-of-options', `${ref}^{commit}`]).trim();
    if (!SHA.test(commit)) throw new Error('Invalid Git commit identity');
    if (snapshots.has(commit)) return snapshots.get(commit);
    const raw = git(['ls-tree', '-r', '-t', '-l', '-z', commit]);
    const entries = new Map();
    for (let pos = 0; pos < raw.length;) {
      const end = raw.indexOf(0, pos);
      if (end < 0) throw new Error('Unterminated Git tree entry');
      const tab = raw.indexOf(9, pos);
      if (tab < 0 || tab >= end) throw new Error('Malformed Git tree entry');
      const m = /^([0-7]{6}) (blob|tree|commit) ([a-f0-9]{40}) +(-|[0-9]+)$/.exec(raw.subarray(pos, tab).toString('ascii'));
      if (!m) throw new Error('Malformed Git tree metadata');
      const file = utf8(raw.subarray(tab + 1, end));
      if (entries.has(file)) throw new Error('Duplicate Git tree path');
      const size = m[4] === '-' ? null : Number(m[4]);
      if (m[2] === 'blob' && (!Number.isSafeInteger(size) || size < 0)) throw new Error('Invalid Git blob size');
      entries.set(file, { type: m[2], oid: m[3], size });
      pos = end + 1;
    }
    snapshots.set(commit, entries);
    return entries;
  }
  function batch(sha, paths) {
    const entries = treeAt(sha);
    const result = new Map();
    const byOid = new Map();
    for (const p of new Set(paths)) {
      if (typeof p !== 'string' || !p || p.includes('\0') || p.split('/').some(segment => !segment || segment === '.' || segment === '..')) throw new Error('Invalid Git blob path');
      const entry = entries.get(p);
      if (!entry) { result.set(p, null); continue; }
      if (entry.type !== 'blob') throw new Error(`Not a Git blob: ${p}`);
      if (entry.size > MAX_BLOB) throw new Error(`Git blob exceeds limit: ${p}`);
      if (!byOid.has(entry.oid)) byOid.set(entry.oid, { ...entry, paths: [] });
      byOid.get(entry.oid).paths.push(p);
    }
    let group = [], bytes = 0;
    const flush = () => {
      if (!group.length) return;
      const raw = git(['cat-file', '--batch'], { input: group.map(e => e.oid + '\n').join(''), maxBuffer: MAX_BATCH });
      let offset = 0;
      for (const e of group) {
        const end = raw.indexOf(10, offset);
        if (end < 0 || raw.subarray(offset, end).toString('ascii') !== `${e.oid} blob ${e.size}`) throw new Error('Unexpected Git batch object header');
        const first = end + 1, last = first + e.size;
        if (last >= raw.length || raw[last] !== 10) throw new Error('Truncated Git batch object');
        const body = raw.subarray(first, last);
        if (crypto.createHash('sha1').update(`blob ${e.size}\0`).update(body).digest('hex') !== e.oid) throw new Error('Git batch blob hash mismatch');
        for (const p of e.paths) result.set(p, Buffer.from(body));
        offset = last + 1;
      }
      if (offset !== raw.length) throw new Error('Unexpected trailing Git batch data');
      group = []; bytes = 0;
    };
    for (const entry of byOid.values()) {
      // Include protocol framing in the bound and leave stderr room.
      if (bytes + entry.size + 128 > MAX_BATCH - 1024 || group.length >= 256) flush();
      group.push(entry); bytes += entry.size + 128;
    }
    flush();
    return result;
  }
  const show = (sha, p) => batch(sha, [p]).get(p);
  return {
    mergeBase: (a, b) => run(['merge-base', a, b]).trim(),
    diffNames: (a, b) => run(['diff', '--name-only', '-z', a, ...(b ? [b] : []), '--']).split('\0').filter(Boolean),
    untracked: () => run(['ls-files', '--others', '--exclude-standard', '-z']).split('\0').filter(Boolean),
    lsTree: (sha, prefixes) => utf8(git(['ls-tree', '-r', '-z', '--name-only', sha, '--', ...prefixes])).split('\0').filter(Boolean),
    // Null is only for a path proven absent at a resolved commit. Git errors and
    // present nonblob entries throw. A test adapter overriding show retains control.
    show,
    showMany(sha, paths) { return this.show === show ? batch(sha, paths) : new Map(paths.map(p => [p, this.show(sha, p)])); },
  };
}

export const readGitBlobs = (git, sha, paths) => typeof git.showMany === 'function'
  ? git.showMany(sha, paths)
  : new Map(paths.map(p => [p, git.show(sha, p)]));

// ---------- change range ----------
// Diffs against the merge-base, so files changed only on the base branch of a stale PR are not reported.
export function resolveRange(env, git, readEvent = (p) => JSON.parse(fs.readFileSync(p, 'utf8'))) {
  if (env.RESEARCH_CI_BASE) {
    if (!SHA.test(env.RESEARCH_CI_BASE)) throw new Error('RESEARCH_CI_BASE must be a full SHA');
    return { base: env.RESEARCH_CI_BASE, head: null, paths: [...git.diffNames(env.RESEARCH_CI_BASE), ...git.untracked()] };
  }
  const name = env.GITHUB_EVENT_NAME;
  const event = env.GITHUB_EVENT_PATH ? readEvent(env.GITHUB_EVENT_PATH) : {};
  let a, head;
  if (name === 'pull_request') { a = event.pull_request?.base?.sha; head = event.pull_request?.head?.sha; }
  else if (name === 'push') {
    a = event.before; head = event.after;
    if (ZERO.test(head ?? '')) return { base: null, head: null, paths: [] };
    if (ZERO.test(a ?? '')) {
      const branch = event.repository?.default_branch;
      if (typeof branch !== 'string' || !/^[\w./-]+$/.test(branch)) throw new Error('Missing default branch for new-branch comparison');
      a = `refs/remotes/origin/${branch}`;
    }
  } else if (name === 'workflow_dispatch' || !name) {
    let mb; try { mb = git.mergeBase('HEAD', 'refs/remotes/origin/main'); } catch { mb = null; }
    if (!mb) return { base: null, head: null, paths: [] };
    return { base: mb, head: null, paths: [...git.diffNames(mb), ...git.untracked()] };
  } else throw new Error(`Unsupported event: ${name}`);
  if (!SHA.test(head ?? '') || !(SHA.test(a ?? '') || a?.startsWith('refs/'))) throw new Error('Missing or invalid comparison SHAs');
  const base = git.mergeBase(a, head);
  if (!SHA.test(base)) throw new Error('Could not resolve merge-base');
  return { base, head, paths: git.diffNames(base, head) };
}

// ---------- 1. frozen history, base-anchored ----------
export function trustFromBase({ base, git, researchRoot, manifestPath }) {
  const problems = [];
  const trust = new Map();
  const add = (f, h) => { if (!trust.has(f)) trust.set(f, new Set()); trust.get(f).add(h); };
  const evidencePaths = git.lsTree(base, [researchRoot]).filter((f) => f.endsWith('/evidence.json'));
  const evidence = readGitBlobs(git, base, evidencePaths);
  for (const p of evidencePaths) {
    let e; try { e = JSON.parse(evidence.get(p).toString('utf8')); } catch (err) { problems.push(`Unparseable evidence.json at base: ${p} (${err.message})`); continue; }
    const s = e.historicalSnapshots;
    if (!s || typeof s !== 'object' || Array.isArray(s)) continue;
    for (const [f, v] of Object.entries(s)) { const h = typeof v === 'string' ? v : (v?.sha256 ?? v?.sha256LF); if (typeof h === 'string') add(f, h); }
  }
  const mb = git.show(base, manifestPath);
  const baseManifest = mb ? JSON.parse(mb.toString('utf8')).files : {};
  for (const [f, h] of Object.entries(baseManifest)) add(f, h);
  return { trust, baseManifest, problems };
}

export function trustFromWorkingTree({ researchRoot, manifestPath }) {
  const problems = [];
  const trust = new Map();
  const add = (f, h) => { if (!trust.has(f)) trust.set(f, new Set()); trust.get(f).add(h); };
  for (const d of fs.readdirSync(researchRoot)) {
    const p = `${researchRoot}/${d}/evidence.json`;
    if (!fs.existsSync(p)) continue;
    let e; try { e = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (err) { problems.push(`Unparseable evidence.json: ${p} (${err.message})`); continue; }
    const s = e.historicalSnapshots;
    if (!s || typeof s !== 'object' || Array.isArray(s)) continue;
    for (const [f, v] of Object.entries(s)) { const h = typeof v === 'string' ? v : (v?.sha256 ?? v?.sha256LF); if (typeof h === 'string') add(f, h); }
  }
  for (const [f, h] of Object.entries(fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')).files : {})) add(f, h);
  return { trust, baseManifest: null, problems };
}

// Manifest changes relative to base: existing entries may not be rewritten or removed; an added entry for a path
// that existed at base must equal that path's base content (so additions can only freeze, never legitimise).
export function checkManifestChanges({ baseManifest, headManifest, base, git }) {
  const problems = [], accepted = new Map();
  for (const [f, h] of Object.entries(baseManifest)) {
    if (!(f in headManifest)) problems.push(`Frozen manifest entry removed: ${f}`);
    else if (headManifest[f] !== h) problems.push(`Frozen manifest entry rewritten: ${f}`);
  }
  const additions = Object.keys(headManifest).filter(f => !(f in baseManifest));
  const baseBlobs = readGitBlobs(git, base, additions);
  for (const f of additions) {
    const h = headManifest[f];
    const atBase = baseBlobs.get(f);
    if (atBase && !bufferHashes(atBase).includes(h)) problems.push(`Manifest addition does not match base content: ${f}`);
    else accepted.set(f, h);
  }
  return { problems, accepted };
}

export function checkFrozen(entries, mutablePaths, scope, hashesOf = fileHashes, exists = fs.existsSync) {
  const problems = [];
  for (const [file, hashes] of entries) {
    if (mutablePaths.includes(file) || !inScope(file, scope)) continue;
    if (!exists(file)) { problems.push(`Frozen research file deleted: ${file}`); continue; }
    if (!hashesOf(file).some((h) => hashes.has(h))) problems.push(`Frozen research file modified: ${file}`);
  }
  return problems;
}

// A newly blessed hash does not validate an extension to an old research scope.
// Preserve historical packets, including their filenames, instead of replaying checkpoint validators.
export function checkHistoricalExtensions({base, git, researchRoot, changedPaths, overrides={}, hashesOf=fileHashes}) {
  if (!base) return []; // explicitly non-authoritative local mode only
  const prefix = `${toPosix(researchRoot)}/`;
  const old = new Set(git.lsTree(base, [researchRoot]).map(toPosix));
  const groups = new Set([...old].filter(p=>p.startsWith(prefix)).map(p=>p.slice(prefix.length).split('/')[0]));
  const problems=[];
  for(const file of new Set(changedPaths.map(toPosix))) {
    if (!file.startsWith(prefix) || old.has(file)) continue;
    const relative=file.slice(prefix.length);
    if (relative.includes('/') && !groups.has(relative.split('/')[0])) continue;
    const exception=overrides[file];
    if (file.endsWith('.md') && exception?.reason?.length>10 && authorizationBasic(exception?.authorizedBy) &&
        hashesOf(file).includes(exception.sha256)) continue;
    problems.push(`Historical research scope cannot be extended in place: ${file}. Use a separate versioned addendum with its own validator/tests; documentation corrections require an exact reviewed override.`);
  }
  return problems;
}

export function checkScopeCoverage(baseFiles, trust, mutablePaths) {
  return baseFiles.filter((f) => !trust.has(f) && !mutablePaths.includes(f)).map((f) => `Research file in frozen scope has no frozen hash: ${f}`);
}

// ---------- 2. policy ----------
export const LOOSENING = {
  researchRoot: (b,h) => b !== h,
  sourceRegistry: (b,h) => b !== h,
  frozenManifest: (b,h) => b !== h,
  mutablePaths: (b, h) => h.some((x) => !b.includes(x)),
  frozenScope: (b, h) => b.some((x) => !h.includes(x)),
  metricFloors: (b, h) => Object.entries(b).some(([k, v]) => !(h[k] >= v)),
  statusContractFromBatch: (b, h) => h > b,
  reuse: (b, h) => !isDeepStrictEqual(b, h),
  latestDispositions: (b, h) => !isDeepStrictEqual(b, h),
  frozenOverrides: (b, h) => Object.entries(h).some(([k, v]) => !isDeepStrictEqual(b[k], v)),
  claimPins: (b, h) => !isDeepStrictEqual(b, h),
};

// Returns the effective policy: a head value is used when unchanged, tightening, or declared in policyChanges.
export function resolvePolicy(baseCfg, headCfg, { owners } = {}) {
  if (!baseCfg) return { policy: headCfg, problems: [], changes: [{ key: '*', kind: 'bootstrap', note: 'Policy introduced in this change' }] };
  const problems = [], changes = [], policy = { ...headCfg };
  const known = new Set([...Object.keys(LOOSENING), 'purpose', 'policyChanges']);
  for (const key of new Set([...Object.keys(baseCfg), ...Object.keys(headCfg)])) {
    if (!known.has(key)) {
      problems.push(`Unknown research CI policy setting: ${key}`);
      if (key in baseCfg) policy[key] = baseCfg[key]; else delete policy[key];
    }
  }
  // Only a declaration NEW in this change can authorise a loosening in this change. A declaration already on the
  // base described an earlier, already-reviewed change; reusing it would let any later change loosen the same key
  // without a declaration of its own. "Already on the base" is judged on the NORMALISED text, so a copy that differs
  // only by whitespace, case or invisible characters is not new. policyChanges is add-only (L2): every base entry must
  // survive byte-for-byte, so a change cannot erase or rewrite the audit trail of an earlier authorization.
  const baseDeclarations = Array.isArray(baseCfg.policyChanges) ? baseCfg.policyChanges : [];
  const headDeclarations = Array.isArray(headCfg.policyChanges) ? headCfg.policyChanges : [];
  for (const b of baseDeclarations) {
    if (!headDeclarations.some((c) => isDeepStrictEqual(b, c))) problems.push(`Policy change declaration removed or rewritten (policyChanges is add-only): ${String(b?.key)}`);
  }
  // Strictly append-only: the base array must be an exact element-wise prefix of the head array, so existing entries cannot be
  // reordered and a new entry cannot be inserted before or between them. Membership alone (above) is not enough.
  if (baseDeclarations.some((b, i) => i >= headDeclarations.length || !isDeepStrictEqual(b, headDeclarations[i]))
    && baseDeclarations.every((b) => headDeclarations.some((c) => isDeepStrictEqual(b, c)))) {
    problems.push('Policy change declaration history reordered or not append-only (policyChanges must keep the base entries as a prefix)');
  }
  const fresh = headDeclarations.filter((c) => !baseDeclarations.some((b) => sameDeclaration(b, c)));
  const declared = new Map(fresh.map((c) => [c.key, c]));
  for (const [key, loosens] of Object.entries(LOOSENING)) {
    const b = baseCfg[key] ?? (key === 'frozenOverrides' ? {} : undefined), h = headCfg[key] ?? (key === 'frozenOverrides' ? {} : undefined);
    if (isDeepStrictEqual(b, h)) continue;
    const loose = h === undefined || b === undefined || loosens(b, h);
    const d = declared.get(key);
    const ok = !loose || (d && d.reason?.length > 10 && authorizationStated(d.authorizedBy, { owners }));
    changes.push({ key, kind: loose ? 'loosening' : 'tightening', declared: Boolean(d), accepted: ok });
    if (!ok) { problems.push(`Undeclared loosening of research CI policy: ${key}`); policy[key] = b; }
  }
  return { policy, problems, changes };
}

// ---------- authorization statements (M1) ----------
// A declaration is free text, not authenticated approval; the real control is owner review of this file. These checks
// only refuse text that cannot be an authorization. Every check runs on NORMALISED text: Unicode NFKC, invisible and
// format characters (\p{Cf}, fillers) removed, whitespace collapsed. Marker detection additionally lower-cases, strips
// diacritics and folds confusable Cyrillic and Greek letters to Latin, so spacing, hyphenation, zero-width characters
// and look-alike letters cannot disguise a placeholder.
const INVISIBLE = /[\p{Cf}ᅟᅠㅤﾠ⠀᠎]/gu;
export const normalizeText = (v) => String(v).normalize('NFKC').replace(INVISIBLE, '').replace(/\s+/gu, ' ').trim();
const CONFUSABLES = {
  а: 'a', в: 'b', е: 'e', к: 'k', м: 'm', н: 'h', о: 'o', р: 'p', с: 'c', т: 't', у: 'y', х: 'x', і: 'i', ї: 'i', ј: 'j', ѕ: 's', ԁ: 'd', ѵ: 'v', ԛ: 'q', ԝ: 'w', һ: 'h', ӏ: 'l',
  α: 'a', β: 'b', γ: 'y', δ: 'd', ε: 'e', η: 'n', ι: 'i', κ: 'k', μ: 'u', ν: 'v', ο: 'o', ρ: 'p', σ: 'o', ς: 's', τ: 't', υ: 'u', χ: 'x', ω: 'w', ϲ: 'c', ϳ: 'j',
  ı: 'i', ł: 'l', ø: 'o', đ: 'd',
};
// Digit and letter look-alikes are folded to ONE canonical letter per class (0 to o, 1/l/| to i, 3 to e, 5/$ to s), applied to the text and to the
// marker words alike, so SIMULATI0N, PENDlNG and PEND1NG are caught and the marker list is spelled in plain letters.
const LEET = { 0: 'o', 1: 'i', l: 'i', '|': 'i', 3: 'e', 5: 's', $: 's' };
const canon = (t) => [...t].map((c) => LEET[c] ?? c).join('');
const markerForm = (v) => canon([...normalizeText(v).toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')].map((c) => CONFUSABLES[c] ?? c).join(''));
const SQUASHED_MARKERS = new RegExp(['pending', 'placeholder', 'simulation', 'notadopted', 'ownerhere', 'fixme', 'awaiting', 'draft'].map(canon).join('|'));
const TEXT_MARKERS = [
  /(?:^|[^a-z0-9])(?:tbd|todo|to[-_]do)(?:[^a-z0-9]|$)/,
  /(?:^|[^a-z0-9])t[^a-z0-9]?b[^a-z0-9]?d(?:[^a-z0-9]|$)/, // t b d, t-b-d
  /(?:^|[^a-z0-9])t[^a-z0-9]o[^a-z0-9]d[^a-z0-9]o(?:[^a-z0-9]|$)/, // t o d o, t-o-d-o
  /\{\{[\s\S]*?\}\}/, /<[^<>]*>/, /\$\{[^}]*\}/, /\[[^\]]*owner[^\]]*\]/,
  /^[^a-z0-9]*n\/?a[^a-z0-9]*$/,
  /(?:^|[^a-z0-9])(?:xxx|tba(?:[^a-z0-9]|$))/, // xxx, tba
];
// True when the text carries any placeholder, template or simulation marker (after normalisation and folding).
export const hasPlaceholderMarker = (v) => {
  const m = markerForm(v);
  return SQUASHED_MARKERS.test(m.replace(/[^a-z0-9]/g, '')) || TEXT_MARKERS.some((re) => re.test(m));
};
// Kept for callers that import it: matches the prepared-but-unadopted marker and bare templates.
export const PENDING_AUTHORIZATION = /PENDING_OWNER_AUTHORI[SZ]ATION|^\s*<[^>]*>\s*$/i;

// An owner reference must point into THIS repository: a pull request or issue URL, optionally with an issue-comment fragment
// (an issuecomment URL is such a URL). Other repositories, other hosts, http and a bare "#N" are not references.
const THIS_REPOSITORY = `https://github.com/${BOOTSTRAP_OWNER}/b3_tuvi`;
const GITHUB_REFERENCE = new RegExp(`${THIS_REPOSITORY.replace(/[.]/g, '\\.')}/(?:pull|issues)/\\d+(?:#issuecomment-\\d+)?(?![\\w/#-])`, 'giu');
const REVIEWERS_FILE = 'docs/knowledge/releases/authorized-reviewers.json';
// Owner logins: the bootstrap owner and the authorized human product owners of a reviewers list TEXT. The list must come from
// the BASE commit (baseOwnerLogins): a login added by the change under review never counts for that change.
export function authorizedOwnerLogins(read = () => { throw new Error('no reviewer list supplied'); }) {
  const logins = [BOOTSTRAP_OWNER];
  try {
    for (const r of JSON.parse(read()).reviewers ?? []) {
      if (r?.kind === 'human' && Array.isArray(r.roles) && r.roles.includes('product_owner') && typeof r.githubLogin === 'string') logins.push(r.githubLogin);
    }
  } catch { /* an unreadable list adds no owners: only the bootstrap owner remains */ }
  return [...new Set(logins.map((l) => l.toLowerCase()))];
}
// Owner logins read from the trusted base commit. Without a base: CI fails closed (throws); local non-authoritative mode
// yields only the bootstrap owner. A list that is absent at the base adds nobody.
export function baseOwnerLogins(git, base, { ci = false } = {}) {
  if (!base) {
    if (ci) throw new Error('Trusted base unavailable; the owner login list cannot be read. CI fails closed.');
    return [BOOTSTRAP_OWNER.toLowerCase()];
  }
  const buf = git.show(base, REVIEWERS_FILE);
  return authorizedOwnerLogins(() => (buf ? buf.toString('utf8') : '{}'));
}
// Basic statement: a non-empty, non-placeholder string. This is the check older, already-reviewed declarations meet.
export const authorizationBasic = (v) => typeof v === 'string' && normalizeText(v).length > 2 && !hasPlaceholderMarker(v);
// Owner-referenced statement (required for every NEW declaration): the basic check, plus a GitHub login of the bootstrap
// owner or an authorized product owner, plus a URL of a pull request, issue or comment of this repository.
export function authorizationStated(v, { owners = [BOOTSTRAP_OWNER.toLowerCase()] } = {}) {
  if (!authorizationBasic(v)) return false;
  const text = normalizeText(v);
  const withoutUrls = text.replace(GITHUB_REFERENCE, ' ');
  const hasReference = withoutUrls !== text;
  const lower = withoutUrls.toLowerCase();
  const hasOwner = owners.some((o) => new RegExp(`(?:^|[^a-z0-9-])${o.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:$|[^a-z0-9-])`, 'u').test(lower));
  return hasReference && hasOwner;
}
// Two declarations are the same when their normalised, case-folded fields are equal.
const declarationKey = (c) => JSON.stringify(Object.entries(c ?? {}).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, typeof v === 'string' ? normalizeText(v).toLowerCase() : v]));
export const sameDeclaration = (a, b) => declarationKey(a) === declarationKey(b);

// Overrides need a hash, a reason and an authorization. `baseOverrides` (the trusted base config's frozenOverrides) lets an
// unchanged, already-reviewed entry keep meeting the basic check; any new or changed entry needs the owner reference.
// `baseOverrides === null` (no trusted base: explicit local non-authoritative mode only) applies the basic check to all.
export function checkOverrides(overrides, baseOverrides = {}, { owners } = {}) {
  const problems = [];
  for (const [file, o] of Object.entries(overrides ?? {})) {
    if (!/^[a-f0-9]{64}$/.test(o?.sha256 ?? '')) problems.push(`Frozen override for ${file} lacks a sha256`);
    const unchanged = baseOverrides === null || (baseOverrides?.[file] && sameDeclaration(baseOverrides[file], o));
    const stated = unchanged ? authorizationBasic(o?.authorizedBy) : authorizationStated(o?.authorizedBy, { owners });
    if (!(o?.reason?.length > 10) || !stated) problems.push(`Frozen override for ${file} lacks a reason or authorization`);
  }
  return problems;
}
// Only the overrides that pass checkOverrides may widen what a frozen pin accepts; the rest are returned as rejected.
export function splitOverrides(overrides, baseOverrides = {}, opts = {}) {
  const accepted = {}, rejected = [];
  for (const [file, o] of Object.entries(overrides ?? {})) {
    if (checkOverrides({ [file]: o }, baseOverrides, opts).length === 0) accepted[file] = o; else rejected.push(file);
  }
  return { accepted, rejected };
}
export function applyOverrides(entries, overrides) {
  for (const [file, o] of Object.entries(overrides ?? {})) if (entries.has(file) && o?.sha256) entries.get(file).add(o.sha256);
}

// ---------- 3. canonical index ----------
export function checkRefreshPin(current, policy) {
  return current.refreshToolRef === policy.reuse.refreshIndex ? [] : [`Canonical index refreshToolRef ${current.refreshToolRef} differs from the pinned tool ${policy.reuse.refreshIndex}`];
}
export function checkIndex(current, rebuilt, existingRecordFiles, floors) {
  const problems = [];
  if (!isDeepStrictEqual(current, rebuilt)) problems.push('Canonical index is stale: it differs from a deterministic rebuild of its record files');
  for (const f of existingRecordFiles) if (!current.recordFiles.includes(f)) problems.push(`Non-empty record file missing from canonical index: ${f}`);
  for (const [k, min] of Object.entries(floors)) if (!(current.metrics?.[k] >= min)) problems.push(`Canonical metric ${k}=${current.metrics?.[k]} below floor ${min}`);
  return problems;
}

// ---------- 4. records, comparisons, claims ----------
export function checkRecords(loaded, sources, { exists = fs.existsSync, spanCheck, statusCheck, statusFromBatch, readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8')) }) {
  const problems = [];
  const seen = new Map();
  const sourceIds = new Set(sources.sources.map((s) => s.sourceId));
  const editionIds = new Set(sources.editions.map((e) => e.editionId));
  for (const { file, record } of loaded) {
    if (seen.has(record.recordId)) problems.push(`Duplicate record ID ${record.recordId} (${seen.get(record.recordId)} and ${file})`);
    seen.set(record.recordId, file);
    for (const k of ['dossierRef', 'evidenceRef', 'recordFile']) {
      const v = record[k];
      if (typeof v === 'string' && !exists(v.split('#')[0])) problems.push(`Missing ${k} for ${record.recordId}: ${v}`);
    }
    for (const s of record.sourceReferences ?? []) {
      if (s.sourceId && !sourceIds.has(s.sourceId)) problems.push(`Unknown sourceId ${s.sourceId} in ${record.recordId}`);
      if (s.editionId && !editionIds.has(s.editionId)) problems.push(`Unknown editionId ${s.editionId} in ${record.recordId}`);
    }
    if (spanCheck) { try { spanCheck(record); } catch (e) { problems.push(`Broken source locator in ${record.recordId}: ${e.message}`); } }
  }
  if (statusCheck) {
    const byFile = new Map();
    for (const { file, record } of loaded) { if (!byFile.has(file)) byFile.set(file, []); byFile.get(file).push(record); }
    for (const [file, records] of byFile) {
      const batch = Number(file.match(/knowledge-first-batch-(\d+)\//)?.[1] ?? Infinity);
      if (batch < statusFromBatch) continue;
      const cfile = file.replace('knowledge-records.json', 'comparisons.json');
      const comparisons = exists(cfile) ? readJson(cfile).comparisons : [];
      try { statusCheck(records, comparisons); } catch (e) { problems.push(`Status contract violated in ${file}: ${e.message}`); }
    }
  }
  return problems;
}

export function checkComparisonEndpoints(records, comparisons) {
  const problems = [];
  const ids = new Set(records.map((r) => r.recordId));
  const cids = new Set(comparisons.map((c) => c.comparisonId));
  for (const c of comparisons) for (const id of c.recordIds ?? []) if (!ids.has(id)) problems.push(`Comparison ${c.comparisonId} points to unknown record ${id}`);
  for (const r of records) for (const id of r.comparisonIds ?? []) if (!cids.has(id)) problems.push(`Record ${r.recordId} points to unknown comparison ${id}`);
  return problems;
}

export function checkClaims(claimsDoc, pins, hashesOf = fileHashes) {
  const problems = [];
  const matches = (file, h) => hashesOf(file).includes(h);
  if (!matches(pins.registry.file, pins.registry.sha256LF)) problems.push('Approved claim registry modified without updating its pin');
  if (claimsDoc.claims.length !== pins.claims.length) problems.push(`Claim count ${claimsDoc.claims.length} differs from pinned ${pins.claims.length}`);
  pins.claims.forEach((p, i) => {
    const c = claimsDoc.claims[i];
    if (!c || c.claimId !== p.claimId) { problems.push(`Claim identity changed at position ${i}`); return; }
    for (const [k, v] of Object.entries(p.invariants)) if (c[k] !== v) problems.push(`Claim ${c.claimId}: ${k} changed`);
    if (!matches(p.decision.file, p.decision.sha256LF)) problems.push(`Claim decision modified: ${p.decision.file}`);
    if (p.span && !matches(p.span.file, p.span.sha256LF)) problems.push(`Claim source span modified: ${p.span.file}`);
  });
  return problems;
}

// ---------- 5. new packets ----------
export function packetsToValidate(changedPaths, researchRoot = 'docs/knowledge/research') {
  const dirs = new Set();
  for (const p of changedPaths) {
    const m = toPosix(p).match(new RegExp(`^${researchRoot}/([^/]+)/`));
    if (m) dirs.add(`${researchRoot}/${m[1]}`);
  }
  return [...dirs].sort();
}

// A push that merges main imports checkpoint-bound packets already present on main. They are
// historical only when the entire packet still matches that reachable main snapshot byte-for-byte.
// Modified or extra files keep the packet eligible for execution; frozen checks always run above.
export function partitionPacketChecks(packets, git, read = (p) => fs.readFileSync(p), list = (d) => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`]);
  return fs.existsSync(d) ? walk(d) : [];
}) {
  let main;
  try { main = git.mergeBase('HEAD', 'refs/remotes/origin/main'); } catch { /* no reachable main snapshot */ }
  const historical = [], current = [];
  for (const dir of packets) {
    const files = main ? git.lsTree(main, [dir]) : [];
    const actual = list(dir);
    const sameInventory = files.length > 0 && files.length === actual.length && files.every(p => actual.includes(p));
    const blobs = sameInventory ? readGitBlobs(git, main, files) : null;
    const exact = sameInventory && files.every(p => read(p).equals(blobs.get(p)));
    (exact ? historical : current).push(dir);
  }
  return { historical, current, main: main ?? null };
}

export function discoverNewPackets(changedPaths, base, git, researchRoot = 'docs/knowledge/research') {
  const found = new Set();
  for (const file of changedPaths.map(toPosix)) {
    if (!file.startsWith(`${researchRoot}/`)) continue;
    const parts = file.slice(researchRoot.length + 1).split('/');
    let dir = researchRoot;
    for (const part of parts.slice(0, -1)) {
      dir += `/${part}`;
      if (!base || git.lsTree(base, [dir]).length === 0) { found.add(dir); break; }
    }
  }
  return [...found].sort();
}

export function packetCommands(dir, list = (d) => fs.readdirSync(d)) {
  if (!fs.existsSync(dir)) return [];
  const files = list(dir).sort();
  const containsData = (d) => fs.readdirSync(d, {withFileTypes:true}).some((e) =>
    e.isDirectory() ? containsData(`${d}/${e.name}`) : /\.(json|mjs)$/.test(e.name));
  const isPacket = /knowledge-first-batch-/.test(dir) || containsData(dir);
  if (!isPacket) return [];
  if (!files.includes('README.md') || !fs.readFileSync(`${dir}/README.md`, 'utf8').trim()) throw new Error(`Research packet lacks README scope: ${dir}`);
  if (!files.some((f) => /^validate[\w-]*\.mjs$/.test(f) && !f.endsWith('.test.mjs'))) throw new Error(`Research packet lacks validator: ${dir}`);
  if (!files.some((f) => f.endsWith('.test.mjs'))) throw new Error(`Research packet lacks tests: ${dir}`);
  return [
    ...files.filter((f) => /^validate[\w-]*\.mjs$/.test(f) && !f.endsWith('.test.mjs')).map((f) => ['node', [`${dir}/${f}`]]),
    ...files.filter((f) => f.endsWith('.test.mjs')).map((f) => ['node', ['--test', `${dir}/${f}`]]),
  ];
}

export function runPacketCommands(commands, exec = (c, a) => execFileSync(c, a, { stdio: 'pipe', encoding: 'utf8' })) {
  const problems = [], ran = [];
  for (const [cmd, args] of commands) {
    try { exec(cmd, args); ran.push(args.join(' ')); }
    catch (e) { problems.push(`Packet check failed: ${args.join(' ')}\n${`${e.stdout ?? ''}${e.stderr ?? ''}`.slice(0, 2000)}`); }
  }
  return { problems, ran };
}

/**
 * A reuse module (refresh index, span check, status/disposition validators) is executed in-process, so its top-level code could
 * override process.exit or console.error. With a trusted base it is imported only when its working-tree bytes equal the base blob
 * (raw or LF-normalised). Returns a problem string, or null when safe (or when there is no base: local non-authoritative run).
 */
export function reuseModuleProblem({ base, git, path: modulePath, read = (p) => fs.readFileSync(p) }) {
  if (!base) return null;
  const refuse = `Refusing to execute research reuse module that differs from the trusted base: ${modulePath}`;
  let atBase;
  let head;
  try { atBase = git.show(base, modulePath); head = read(modulePath); } catch { return refuse; }
  if (!atBase || !head) return refuse;
  const allowed = new Set(bufferHashes(Buffer.from(atBase)));
  return bufferHashes(Buffer.from(head)).some((h) => allowed.has(h)) ? null : refuse;
}

const LOADER_CONSTRUCTS = [
  ['require(', /\brequire\s*\(/], ['createRequire', /\bcreateRequire\b/], ['import.meta.resolve', /\bimport\s*\.\s*meta\s*\.\s*resolve\b/],
  ['module.register', /\bmodule\s*\.\s*register\b/], ['eval(', /\beval\s*\(/], ['new Function', /\bnew\s+Function\b/],
];

/**
 * Node ESM resolves a module's relative imports against its REALPATH, while the closure walk resolves them logically. A symlink or
 * junction anywhere in the path therefore lets byte-identical entry bytes import different siblings. Every segment from the
 * root down to the file must be a real entry (lstat, not a link) and realpath must equal the lexical path. Fails closed.
 */
export function linkPathProblem(root, file) {
  const refuse = (why) => `Refusing to execute research reuse module: symbolic link or junction in path: ${file}${why ? ` (${why})` : ''}`;
  try {
    const abs = path.resolve(root, file);
    let cur = path.resolve(root);
    for (const seg of path.relative(cur, abs).split(path.sep)) {
      cur = path.join(cur, seg);
      if (fs.lstatSync(cur).isSymbolicLink()) return refuse();
    }
    const real = fs.realpathSync.native(abs);
    const norm = (s) => (process.platform === 'win32' ? s.toLowerCase() : s);
    return norm(real) === norm(abs) ? null : refuse('realpath differs');
  } catch (e) { return refuse(e.code ?? 'unreadable'); }
}

/**
 * The base-equality check above covers one file, but a reuse module imports other working-tree files, which run in-process too.
 * This statically walks the relative-import closure of each entry and requires every file in it to equal its base blob.
 * Bare package imports, non-literal dynamic imports and paths leaving the repository are refused (conservative: no silent allow).
 */
export function reuseClosureProblems({ base, git, entries, root = process.cwd(), read = (p) => fs.readFileSync(path.resolve(root, p)), linkProblem = (f) => linkPathProblem(root, f) }) {
  if (!base) return [];
  const problems = [];
  const seen = new Set();
  const queue = entries.map((e) => path.posix.normalize(e.replace(/\\/g, '/')));
  const refuse = (m) => `Refusing to execute research reuse module: ${m}`;
  while (queue.length) {
    const file = queue.shift();
    if (seen.has(file)) continue;
    seen.add(file);
    const lp = linkProblem(file);
    if (lp) { problems.push(lp); continue; }
    const p = reuseModuleProblem({ base, git, path: file, read });
    if (p) { problems.push(p); continue; }
    if (!/\.(?:mjs|js|cjs)$/.test(file)) continue;
    const src = Buffer.from(read(file)).toString('utf8');
    const unsupported = LOADER_CONSTRUCTS.filter(([, re]) => re.test(src)).map(([name]) => name);
    if (unsupported.length) { for (const c of unsupported) problems.push(refuse(`unsupported loader construct ${c} in ${file}`)); continue; }
    const specs = [];
    for (const m of src.matchAll(/\b(?:import|export)\s*(?:[^'";]*?\s*from\s*)?(['"])([^'"\r\n]+)\1/g)) specs.push(m[2]);
    for (const m of src.matchAll(/\bimport\s*\(\s*/g)) {
      const lit = /^(['"])([^'"\r\n]*)\1\s*,?\s*\)/.exec(src.slice(m.index + m[0].length));
      if (lit) specs.push(lit[2]); else problems.push(refuse(`non-literal dynamic import in ${file}`));
    }
    for (const spec of specs) {
      if (spec.startsWith('node:')) continue;
      if (!spec.startsWith('./') && !spec.startsWith('../')) { problems.push(refuse(`bare import not allowed in research reuse closure: ${spec} in ${file}`)); continue; }
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(file), spec.split(/[?#]/)[0]));
      if (target === '..' || target.startsWith('../')) { problems.push(refuse(`import resolves outside the repository: ${spec} in ${file}`)); continue; }
      queue.push(target);
    }
  }
  return problems;
}

// ---------- orchestration ----------
export async function validateResearch({ env = process.env, git = makeGit(), runPackets = true, log = console.log } = {}) {
  const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
  const problems = [];
  const headCfg = readJson(CONFIG_PATH);
  problems.push(...validateAuditData({ root: process.cwd() }).problems);
  problems.push(...validateWave2Data({ root: process.cwd() }).problems);
  const range = resolveRange(env, git);
  const base = range.base;
  const ci = env.CI === 'true' || env.GITHUB_ACTIONS === 'true' || Boolean(env.GITHUB_EVENT_NAME);
  if (!base && (ci || env.RESEARCH_CI_LOCAL_UNTRUSTED !== '1')) throw new Error('Trusted base unavailable; CI fails closed. Local non-authoritative mode requires RESEARCH_CI_LOCAL_UNTRUSTED=1.');

  // Policy and history from the base commit (working tree only when no base is available, e.g. a local run
  // without origin/main; the summary says so).
  let baseCfg = null;
  if (base) {
    const b = git.show(base, CONFIG_PATH);
    if (!b) throw new Error('Trusted base config is missing; bootstrap requires a separately reviewed baseline.');
    baseCfg = JSON.parse(b.toString('utf8'));
    const manifest = git.show(base, baseCfg.frozenManifest);
    if (!manifest) throw new Error('Trusted base manifest is missing');
    const parsed = JSON.parse(manifest.toString('utf8'));
    if (!parsed.files || typeof parsed.files !== 'object' || Array.isArray(parsed.files)) throw new Error('Trusted base manifest is malformed');
  }
  const owners = baseOwnerLogins(git, base, { ci });
  const { policy, problems: policyProblems, changes } = resolvePolicy(baseCfg, headCfg, { owners });
  problems.push(...policyProblems);
  const research = policy.researchRoot;
  problems.push(...checkHistoricalExtensions({base,git,researchRoot:research,changedPaths:range.paths,overrides:policy.frozenOverrides}));
  const headManifest = readJson(policy.frozenManifest).files;
  let trustInfo;
  if (base) {
    trustInfo = trustFromBase({ base, git, researchRoot: research, manifestPath: policy.frozenManifest });
    const m = checkManifestChanges({ baseManifest: trustInfo.baseManifest, headManifest, base, git });
    problems.push(...m.problems);
    for (const [f, h] of m.accepted) { if (!trustInfo.trust.has(f)) trustInfo.trust.set(f, new Set()); trustInfo.trust.get(f).add(h); }
    const baseScopeFiles = git.lsTree(base, policy.frozenScope).filter((f) => f !== policy.frozenManifest);
    problems.push(...checkScopeCoverage(baseScopeFiles, trustInfo.trust, policy.mutablePaths));
  } else {
    trustInfo = trustFromWorkingTree({ researchRoot: research, manifestPath: policy.frozenManifest });
  }
  problems.push(...trustInfo.problems);
  problems.push(...checkOverrides(policy.frozenOverrides, baseCfg ? (baseCfg.frozenOverrides ?? {}) : null, { owners }));
  applyOverrides(trustInfo.trust, policy.frozenOverrides);
  problems.push(...checkFrozen(trustInfo.trust, policy.mutablePaths, policy.frozenScope));

  // Canonical index, with the refresh tool pinned by policy.
  const indexPath = `${research}/KNOWLEDGE_RECORD_INDEX.json`;
  const current = readJson(indexPath);
  problems.push(...checkRefreshPin(current, policy));
  const closureProblems = reuseClosureProblems({ base, git, entries: [policy.reuse.refreshIndex, policy.reuse.spanCheck, policy.reuse.statusAndDispositions] });
  if (closureProblems.length) throw new Error(closureProblems.join('; '));
  // Import via the realpath, re-checking the entry's links immediately before each import.
  const importReuse = (rel) => {
    const lp = base ? linkPathProblem(process.cwd(), rel) : null;
    if (lp) throw new Error(lp);
    return import(pathToFileURL(fs.realpathSync.native(path.resolve(rel))).href);
  };
  const { buildIndex } = await importReuse(policy.reuse.refreshIndex);
  const loaded = current.recordFiles.flatMap((file) => readJson(file).records.map((record) => ({ file, record })));
  const nonEmpty = fs.readdirSync(research).map((d) => `${research}/${d}/knowledge-records.json`)
    .filter((f) => fs.existsSync(f) && (readJson(f).records ?? []).length > 0);
  problems.push(...checkIndex(current, buildIndex(loaded, current), nonEmpty, policy.metricFloors));

  const { checkEmbeddedSpans } = await importReuse(policy.reuse.spanCheck);
  const { validateStatuses, validateDispositions } = await importReuse(policy.reuse.statusAndDispositions);
  const sources = readJson(policy.sourceRegistry);
  problems.push(...checkRecords(loaded, sources, { spanCheck: checkEmbeddedSpans, statusCheck: validateStatuses, statusFromBatch: policy.statusContractFromBatch }));
  const comparisons = current.recordFiles.flatMap((f) => { const p = f.replace('knowledge-records.json', 'comparisons.json'); return fs.existsSync(p) ? readJson(p).comparisons : []; });
  problems.push(...checkComparisonEndpoints(loaded.map((x) => x.record), comparisons));

  const disp = policy.latestDispositions;
  try {
    const cur = readJson(disp.file);
    validateDispositions(cur, readJson(disp.prior), disp.sequence);
    if (cur.dispositions.some((d) => d[`batch${disp.sequence}Observation`]?.resolutionClaim !== false)) problems.push('A disposition carries a resolution claim');
  } catch (e) { problems.push(`Disposition continuity: ${e.message}`); }

  problems.push(...checkClaims(readJson(policy.claimPins.registry.file), policy.claimPins));

  // Validators of research packets that are new relative to base (existing packets are frozen by hash).
  const newPackets = discoverNewPackets(range.paths, base, git, research);
  const selection = partitionPacketChecks(newPackets, git);
  let ran = [];
  if (runPackets) {
    const commands = [];
    for (const dir of selection.current) {
      try { commands.push(...packetCommands(dir)); } catch (e) { problems.push(e.message); }
    }
    const r = runPacketCommands(commands);
    problems.push(...r.problems); ran = r.ran;
  }

  const summary = { trustMode: base ? 'base-anchored' : 'LOCAL_NON_AUTHORITATIVE', base: base ?? 'none (working-tree trust only)', frozenFiles: trustInfo.trust.size, records: loaded.length, comparisons: comparisons.length, changedPaths: range.paths.length, newPacketsValidated: selection.current, historicalPacketsFromMain: selection.historical, historicalMainSnapshot: selection.main, packetChecks: ran.length, policyChanges: changes, problems: problems.length };
  log(JSON.stringify(summary));
  if (env.GITHUB_STEP_SUMMARY) {
    const lines = ['### Knowledge Research integrity', `Base: \`${summary.base}\` · frozen files: ${summary.frozenFiles} · records: ${summary.records} · problems: ${summary.problems}`];
    if (changes.length) lines.push('**Research CI policy changes requiring review:**', ...changes.map((c) => `- \`${c.key}\`: ${c.kind}${c.declared ? ' (declared)' : ''}${c.accepted === false ? ' — REJECTED' : ''}`));
    fs.appendFileSync(env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
  }
  return { problems, summary };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let outcome;
  try { outcome = await validateResearch(); } catch (e) { console.error(`FAIL ${e.message}`); process.exit(1); }
  const { problems, summary } = outcome;
  if (problems.length) { for (const p of problems) console.error(`FAIL ${p}`); process.exit(1); }
  console.log(summary.trustMode === 'base-anchored' ? 'Research integrity checks PASSED' : 'Local research checks PASSED (NON-AUTHORITATIVE working-tree trust)');
}
