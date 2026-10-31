#!/usr/bin/env node
// Adds NEW files in the frozen scope to the supplementary frozen manifest. Never rewrites or removes an entry.
// An existing entry whose file changed is reported and left unchanged, so CI keeps failing until the change is
// reverted or authorised through a frozenOverrides entry in the config.
// New entries pin the bytes Git will STORE (after .gitattributes / autocrlf clean conversion), not the raw
// working-copy bytes, so a CRLF file on Windows cannot be pinned with a hash that the LF blob never matches.
// Run from the repository root:  node scripts/research/freeze-research.mjs [--check]
//   --check  exits 1 when any in-scope file is unfrozen, any frozen entry no longer matches its file, or any
//            pin of an index-tracked file does not match the committed (index) blob.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { CONFIG_PATH, trustFromWorkingTree, fileHashes, bufferHashes, makeGit, splitOverrides, baseOwnerLogins } from './validate-research.mjs';

const walk = (p) => fs.statSync(p).isDirectory() ? fs.readdirSync(p).flatMap((f) => walk(`${p}/${f}`)) : [p];
const sha256 = (b) => crypto.createHash('sha256').update(b).digest('hex');
const blobId = (buf, algo) => crypto.createHash(algo).update(Buffer.concat([Buffer.from(`blob ${buf.length}\0`), buf])).digest('hex');
const GIT_OPTS = (cwd) => ({ cwd, encoding: 'utf8', stdio: 'pipe' });

// The id Git would give this file's stored blob (clean filters applied), without writing any object.
export const gitHashObject = (file, cwd = process.cwd()) =>
  execFileSync('git', ['hash-object', `--path=${file}`, '--', file], GIT_OPTS(cwd)).trim();

// The bytes Git will store for `file`: raw working bytes, or their CRLF->LF form. Anything else is refused.
export function storedBytes(file, { hashObject = gitHashObject } = {}) {
  const raw = fs.readFileSync(file);
  const lf = Buffer.from(raw.toString('utf8').replace(/\r\n/g, '\n'), 'utf8');
  const cleanId = String(hashObject(file)).trim();
  const algo = cleanId.length === 64 ? 'sha256' : 'sha1';
  if (blobId(raw, algo) === cleanId) return raw;
  if (blobId(lf, algo) === cleanId) return lf;
  throw new Error(`cannot determine the bytes git will store for ${file} (git blob ${cleanId} matches neither raw nor LF-normalised content); refusing to pin`);
}

// Map index path -> blob id for tracked (stage 0) files under `scopes`.
function indexBlobIds(scopes, cwd) {
  const out = execFileSync('git', ['ls-files', '-s', '-z', '--', ...scopes], { cwd, maxBuffer: 1 << 30 }).toString('utf8');
  const map = new Map();
  for (const rec of out.split('\0')) {
    const m = /^\d+ ([0-9a-f]+) (\d)\t([\s\S]+)$/.exec(rec);
    if (m && m[2] === '0') map.set(m[3], m[1]);
  }
  return map;
}

// ONE `git cat-file --batch` process; returns Buffers (or null when missing) in the order of `ids`.
function readBlobs(ids, cwd) {
  const r = spawnSync('git', ['cat-file', '--batch'], { cwd, input: ids.join('\n') + '\n', maxBuffer: 1 << 30 });
  if (r.error || r.status !== 0) throw new Error(`git cat-file --batch failed: ${r.error?.message ?? r.stderr}`);
  const buf = r.stdout, blobs = [];
  let pos = 0;
  for (let i = 0; i < ids.length; i++) {
    const nl = buf.indexOf(0x0a, pos);
    if (nl < 0) throw new Error('truncated git cat-file --batch output');
    const header = buf.toString('utf8', pos, nl);
    pos = nl + 1;
    const m = /^\S+ (\S+) (\d+)$/.exec(header);
    if (!m) { blobs.push(null); continue; } // e.g. "<id> missing": no body follows
    const size = Number(m[2]);
    // Always skip the body so framing stays aligned; a non-blob object (gitlink, tree) is never a match.
    blobs.push(m[1] === 'blob' ? buf.subarray(pos, pos + size) : null);
    pos += size + 1;
  }
  return blobs;
}

// Diagnosis of a pin that does not match its committed blob. REPORTING ONLY: it never makes a pin match, never
// changes an exit code and never authorizes anything. A mismatch stays a failure until it is reverted or an
// authorised frozenOverrides entry exists (see docs/planning/OD_RESEARCH_FREEZE_EOL_CORRECTION.md).
//   EOL_REGISTRATION_CRLF_OF_LF_BLOB  the blob holds no CR, decodes as exact UTF-8, and the pin is the sha256 of the
//                                     blob with every LF turned into CRLF: the pinned and committed bytes are the
//                                     same text, differing only in line terminators (a registration error).
//   CONTENT_MISMATCH                  any other mismatch: the committed content differs from what was pinned.
//   BLOB_UNREADABLE                   the index blob could not be read.
export const PIN_FINDINGS = Object.freeze({
  EOL: 'EOL_REGISTRATION_CRLF_OF_LF_BLOB', CONTENT: 'CONTENT_MISMATCH', UNREADABLE: 'BLOB_UNREADABLE',
});
export function classifyPinMismatch(pin, blob) {
  if (!Buffer.isBuffer(blob)) return PIN_FINDINGS.UNREADABLE;
  if (blob.includes(0x0d)) return PIN_FINDINGS.CONTENT;
  const text = blob.toString('utf8');
  if (!Buffer.from(text, 'utf8').equals(blob)) return PIN_FINDINGS.CONTENT;
  return sha256(Buffer.from(text.replace(/\n/g, '\r\n'), 'utf8')) === pin ? PIN_FINDINGS.EOL : PIN_FINDINGS.CONTENT;
}

// A frozenOverrides sha256 is honoured here only when its entry passes the validator's authorization check
// (checkOverrides): the CLI first reduces cfg.frozenOverrides with splitOverrides, so an unauthorised override never
// widens what a pin accepts.
// [{ file, finding }] for index-tracked frozen-scope files whose pin is not a hash of the committed blob.
export function pinBlobFindings(pins, cfg, { cwd = process.cwd() } = {}) {
  const candidates = Object.keys(pins).filter((f) => !cfg.mutablePaths.includes(f) && f !== cfg.frozenManifest);
  if (!candidates.length) return [];
  const tracked = indexBlobIds(cfg.frozenScope, cwd);
  const checked = candidates.filter((f) => tracked.has(f));
  if (!checked.length) return [];
  const blobs = readBlobs(checked.map((f) => tracked.get(f)), cwd);
  return checked.flatMap((f, i) => (!blobs[i] || !bufferHashes(blobs[i]).some((h) => h === pins[f] || h === cfg.frozenOverrides?.[f]?.sha256))
    ? [{ file: f, finding: classifyPinMismatch(pins[f], blobs[i]) }] : []);
}
// Entries (path -> pin) of index-tracked frozen-scope files whose pin is not a hash of the committed blob.
export const pinBlobMismatches = (pins, cfg, opts) => pinBlobFindings(pins, cfg, opts).map((x) => x.file);

export function proposeAdditions(cfg, { hashObject = gitHashObject } = {}) {
  const manifest = JSON.parse(fs.readFileSync(cfg.frozenManifest, 'utf8'));
  // Snapshot hashes from batch evidence.json files only (excluding the manifest itself).
  const { trust } = trustFromWorkingTree({ researchRoot: cfg.researchRoot, manifestPath: '/nonexistent' });
  const additions = {}, changedExisting = [];
  for (const scope of cfg.frozenScope) {
    if (!fs.existsSync(scope)) continue;
    for (const f of walk(scope).map((x) => x.split(path.sep).join('/'))) {
      if (cfg.mutablePaths.includes(f) || f === cfg.frozenManifest || trust.has(f)) continue;
      if (!(f in manifest.files)) additions[f] = sha256(storedBytes(f, { hashObject }));
      else if (!fileHashes(f).some((h) => h === manifest.files[f] || h === cfg.frozenOverrides?.[f]?.sha256)) changedExisting.push(f);
    }
  }
  return { manifest, additions, changedExisting };
}

// The trusted base commit: RESEARCH_CI_BASE when set, else the merge-base with origin/main; null when it cannot be resolved.
export function baseRef(env = process.env, git = makeGit()) {
  try {
    const ref = env.RESEARCH_CI_BASE ? env.RESEARCH_CI_BASE : git.mergeBase('HEAD', 'refs/remotes/origin/main');
    return /^[a-f0-9]{40}$/.test(ref) ? ref : null;
  } catch { return null; }
}
// The trusted base's frozenOverrides: RESEARCH_CI_BASE when set, else the merge-base with origin/main. null when no base
// can be read (local run without origin/main): only then are existing entries held to the basic authorization check.
export function baseFrozenOverrides(env = process.env, git = makeGit()) {
  try {
    const ref = env.RESEARCH_CI_BASE ? env.RESEARCH_CI_BASE : git.mergeBase('HEAD', 'refs/remotes/origin/main');
    if (!/^[a-f0-9]{40}$/.test(ref)) return null;
    const b = git.show(ref, CONFIG_PATH);
    return b ? (JSON.parse(b.toString('utf8')).frozenOverrides ?? {}) : null;
  } catch { return null; }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const rawCfg = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
  // CI (CI or GITHUB_ACTIONS set) must resolve a trusted base; without one every override would only get the basic check.
  const ci = Boolean(process.env.CI) || Boolean(process.env.GITHUB_ACTIONS);
  const baseOverrides = baseFrozenOverrides();
  if (ci && baseOverrides === null) { console.error('Trusted base unavailable; CI fails closed (cannot judge frozen override authorization).'); process.exit(1); }
  let owners;
  try { owners = baseOwnerLogins(makeGit(), baseRef(), { ci }); } catch (e) { console.error(e.message); process.exit(1); }
  const { accepted, rejected } = splitOverrides(rawCfg.frozenOverrides, baseOverrides, { owners });
  const cfg = { ...rawCfg, frozenOverrides: accepted };
  for (const f of rejected) console.error(`Frozen override ignored, authorization missing or invalid: ${f}`);
  const check = process.argv.includes('--check');
  let proposal;
  try { proposal = proposeAdditions(cfg); } catch (e) { console.error(e.message); process.exit(1); }
  const { manifest, additions, changedExisting } = proposal;
  for (const f of changedExisting) console.error(`Existing frozen entry changed (not rewritten): ${f}`);
  const findings = pinBlobFindings(check ? manifest.files : additions, cfg);
  const mismatches = findings.map((x) => x.file);
  for (const { file, finding } of findings) console.error(`Frozen pin does not match committed (index) blob: ${file} [${finding}]`);
  if (check) {
    const eol = findings.filter((x) => x.finding === PIN_FINDINGS.EOL).length;
    // eolEquivalentPin is diagnostic only: those mismatches still fail.
    console.log(JSON.stringify({ wouldAdd: Object.keys(additions).length, changedExisting: changedExisting.length, pinBlobMismatch: mismatches.length, eolEquivalentPin: eol, overridesUnauthorised: rejected.length }));
    process.exit(Object.keys(additions).length || changedExisting.length || mismatches.length || rejected.length ? 1 : 0);
  }
  if (mismatches.length) {
    console.error('Manifest not written. If a new file was edited after staging, `git add` it and re-run.');
    process.exit(1);
  }
  manifest.files = Object.fromEntries(Object.entries({ ...manifest.files, ...additions }).sort(([a], [b]) => a.localeCompare(b)));
  fs.writeFileSync(cfg.frozenManifest, JSON.stringify(manifest, null, 1) + '\n');
  console.log(JSON.stringify({ added: Object.keys(additions).length, total: Object.keys(manifest.files).length, changedExisting: changedExisting.length }));
}
