// OD-RESEARCH-FREEZE-EOL-01: classifies the live research CI config against the prepared EOL correction patch.
// Pure: it only inspects the objects it is given and writes nothing. It never produces or accepts an authorization
// itself; authorizedBy must already pass the validator's authorizationStated, and only the owner writes it.
//   UNAPPLIED    none of the correction is in the config (today's expected state)
//   APPLIED      exactly the owner application of the patch, nothing more
//   INCONSISTENT anything else (partial, wrong hash, placeholder, extra override, rewritten pin, misplaced declaration)
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { execFileSync } from 'node:child_process';
import { authorizationStated, checkOverrides, resolvePolicy } from './validate-research.mjs';

export const EOL_STATES = Object.freeze({ UNAPPLIED: 'UNAPPLIED', APPLIED: 'APPLIED', INCONSISTENT: 'INCONSISTENT' });
const ALLOWED_OVERRIDE_FIELDS = new Set(['sha256', 'reason', 'authorizedBy', 'supersedesPin', 'gitBlob']);
const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

export function eolCorrectionState({ patch, config, baseConfig, manifest, owners } = {}) {
  const problems = [];
  const done = (state) => ({ state, problems });
  if (!isObject(patch?.frozenOverrides) || !isObject(config)) return (problems.push('patch or config is missing'), done(EOL_STATES.INCONSISTENT));
  const files = Object.keys(patch.frozenOverrides);
  const overrides = isObject(config.frozenOverrides) ? config.frozenOverrides : {};
  const policyChanges = Array.isArray(config.policyChanges) ? config.policyChanges : [];
  const present = files.filter((f) => f in overrides);
  const hasBase = isObject(baseConfig);
  const basePolicy = hasBase && Array.isArray(baseConfig.policyChanges) ? baseConfig.policyChanges : [];
  const baseOverrides = hasBase && isObject(baseConfig.frozenOverrides) ? baseConfig.frozenOverrides : {};
  const declaresCorrection = (c) => c?.key === 'frozenOverrides' && c?.reason === patch.reason;

  if (present.length === 0) {
    const extraDeclarations = hasBase ? policyChanges.slice(basePolicy.length) : policyChanges.filter(declaresCorrection);
    if (extraDeclarations.length) problems.push('a policyChanges declaration exists without the three frozenOverrides');
    if (hasBase) {
      if (!isDeepStrictEqual(overrides, baseOverrides)) problems.push('frozenOverrides differ from the base config although no patch file is present');
      if (!basePolicy.every((b, i) => isDeepStrictEqual(policyChanges[i], b))) problems.push('base policyChanges entries are not preserved as a prefix');
    }
    return done(problems.length ? EOL_STATES.INCONSISTENT : EOL_STATES.UNAPPLIED);
  }

  if (!hasBase) return (problems.push('no base config to compare'), done(EOL_STATES.INCONSISTENT));
  if (present.length !== files.length) problems.push(`partial application: ${present.length} of ${files.length} patch files are in frozenOverrides (missing: ${files.filter((f) => !present.includes(f)).join(', ')})`);
  for (const f of files) if (f in baseOverrides) problems.push(`the base config already holds an override for ${f}; the correction cannot be judged against it`);

  const stated = [];
  for (const f of present) {
    const o = overrides[f], p = patch.frozenOverrides[f];
    if (!isObject(o)) { problems.push(`${f}: override is not an object`); continue; }
    if (o.sha256 !== p.sha256) problems.push(`${f}: override sha256 differs from the patch`);
    if (p.supersedesPin !== undefined && o.supersedesPin !== p.supersedesPin) problems.push(`${f}: supersedesPin differs from the patch`);
    if (p.gitBlob !== undefined && o.gitBlob !== p.gitBlob) problems.push(`${f}: gitBlob differs from the patch`);
    if (o.reason !== patch.reason) problems.push(`${f}: reason differs from the patch`);
    if (!authorizationStated(o.authorizedBy, { owners })) problems.push(`${f}: authorizedBy is not a valid owner authorization (placeholder, missing or not an owner reference)`);
    for (const k of Object.keys(o)) if (!ALLOWED_OVERRIDE_FIELDS.has(k)) problems.push(`${f}: unexpected field ${k}`);
    stated.push(o.authorizedBy);
    const pin = manifest?.files?.[f];
    if (pin !== p.supersedesPin) problems.push(`${f}: manifest pin no longer equals supersedesPin (the manifest must stay unchanged)`);
  }

  const extraKeys = Object.keys(overrides).filter((k) => !files.includes(k));
  for (const k of extraKeys) if (!(k in baseOverrides)) problems.push(`extra frozenOverrides key added: ${k}`);
  for (const [k, v] of Object.entries(baseOverrides)) if (!isDeepStrictEqual(overrides[k], v)) problems.push(`base frozenOverrides entry changed or removed: ${k}`);

  const prefixOk = basePolicy.every((b, i) => isDeepStrictEqual(policyChanges[i], b));
  if (!prefixOk) problems.push('base policyChanges entries are not preserved as a prefix (the declaration must be appended at the end)');
  const appended = policyChanges.slice(basePolicy.length);
  if (prefixOk && appended.length !== 1) problems.push(`expected exactly one appended policyChanges entry, found ${appended.length}`);
  const entry = prefixOk ? appended[appended.length - 1] : policyChanges.find(declaresCorrection);
  if (!entry) problems.push('no frozenOverrides policyChanges declaration for the correction');
  else {
    if (entry.key !== 'frozenOverrides') problems.push('policyChanges entry key is not frozenOverrides');
    if (entry.reason !== patch.reason) problems.push('policyChanges entry reason differs from the patch');
    if (!authorizationStated(entry.authorizedBy, { owners })) problems.push('policyChanges entry authorizedBy is not a valid owner authorization');
    stated.push(entry.authorizedBy);
  }
  if (new Set(stated).size > 1) problems.push('authorizedBy is not the same value in all four places');

  if (hasBase) {
    const strip = ({ frozenOverrides, policyChanges: pc, ...rest }) => rest;
    if (!isDeepStrictEqual(strip(config), strip(baseConfig))) problems.push('config keys other than frozenOverrides and policyChanges differ from the base');
  }
  return done(problems.length ? EOL_STATES.INCONSISTENT : EOL_STATES.APPLIED);
}

// A later, separately authorized policy change is not part of the original EOL adoption.
// Verify the exact historical adoption with the strict classifier, then require all its
// overrides and policy declarations to survive unchanged. Later changes must independently
// satisfy the normal research policy and override authorization checks.
export function eolCorrectionHistoryState({ patch, config, baseConfig, appliedConfig, lookupStatus, manifest, owners } = {}) {
  if (lookupStatus === 'ERROR' || !isObject(baseConfig) || (lookupStatus === 'FOUND' && !isObject(appliedConfig)) || (lookupStatus === 'ABSENT' && appliedConfig)) {
    return { state: EOL_STATES.INCONSISTENT, problems: ['historical correction lookup failed or is inconsistent'] };
  }
  if (!appliedConfig) return eolCorrectionState({ patch, config, baseConfig, manifest, owners });
  const historical = eolCorrectionState({ patch, config: appliedConfig, baseConfig, manifest, owners });
  if (historical.state !== EOL_STATES.APPLIED) return { state: EOL_STATES.INCONSISTENT, problems: ['historical adoption was not APPLIED', ...historical.problems] };
  if (!isObject(config) || !isObject(config.frozenOverrides) || !Array.isArray(config.policyChanges)) {
    return { state: EOL_STATES.INCONSISTENT, problems: ['live config or policy history malformed'] };
  }
  const problems = [];
  for (const [file, entry] of Object.entries(appliedConfig.frozenOverrides)) {
    if (!isDeepStrictEqual(config.frozenOverrides?.[file], entry)) problems.push(`historical override changed or removed: ${file}`);
  }
  if (!appliedConfig.policyChanges.every((entry, i) => isDeepStrictEqual(config.policyChanges?.[i], entry))) {
    problems.push('historical policyChanges entries are not an unchanged prefix');
  }
  const declarations = (config.policyChanges ?? []).filter(c => c?.key === 'frozenOverrides' && c?.reason === patch.reason);
  if (declarations.length !== 1) problems.push('historical EOL declaration must remain unique');
  problems.push(...resolvePolicy(appliedConfig, config, { owners }).problems,
    ...checkOverrides(config.frozenOverrides, appliedConfig.frozenOverrides, { owners }));
  return { state: problems.length ? EOL_STATES.INCONSISTENT : EOL_STATES.APPLIED, problems };
}

// A legacy info/grafts file can hide ancestry even when replacement refs are
// rejected. Resolve the common Git directory (including linked worktrees) and
// fail closed on any unreadable/non-absent graft path.
export function assertNoGrafts(cwd, gitText) {
  const redirectKeys = new Set(['GIT_GRAFT_FILE','GIT_DIR','GIT_COMMON_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_OBJECT_DIRECTORY','GIT_ALTERNATE_OBJECT_DIRECTORIES','GIT_REPLACE_REF_BASE']);
  if (Object.keys(process.env).some(k => redirectKeys.has(k.toUpperCase()) && process.env[k]))
    throw new Error('Git environment redirects repository, index or graft ancestry');
  const common = gitText('rev-parse', '--path-format=absolute', '--git-common-dir').trim();
  if (!path.isAbsolute(common)) throw new Error('Git common directory unavailable');
  try { fs.lstatSync(path.join(common, 'info', 'grafts')); }
  catch (e) { if (e.code === 'ENOENT') return; throw e; }
  throw new Error('Git info/grafts rewrites ancestry');
}

// Read-only Git lookup. The parent and the introducing commit are the exact historical
// pair; later config additions cannot retroactively become part of that initial application.
export function loadCorrectionHistory({ patch, configPath, cwd = process.cwd(), headRef = 'HEAD' }) {
  const git = (...a) => execFileSync('git', ['--no-replace-objects', '-c', 'core.commitGraph=false', ...a], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const failure = () => ({ lookupStatus: 'ERROR', baseConfig: null, appliedConfig: null });
  try {
    assertNoGrafts(cwd, git);
    // A shallow or replaced history cannot prove that the correction was never applied.
    if (git('rev-parse', '--is-shallow-repository').trim() !== 'false' || git('replace', '-l').trim()) return failure();
    const head = JSON.parse(git('show', `${headRef}:${configPath}`));
    const files = Object.keys(patch.frozenOverrides);
    const hasPatch = cfg => files.some(f => Object.hasOwn(cfg.frozenOverrides ?? {}, f));
    const revisions = git('log', '--full-history', '--reverse', '--format=%H', headRef, '--', configPath).trim().split('\n').filter(Boolean);
    let introducing = null, baseConfig = null, appliedConfig = null;
    for (const revision of revisions) {
      const snapshot = JSON.parse(git('show', `${revision}:${configPath}`));
      if (!introducing) {
        if (!hasPatch(snapshot)) continue;
        introducing = revision;
        baseConfig = JSON.parse(git('show', `${revision}^:${configPath}`));
        appliedConfig = snapshot;
        continue;
      }
      const ancestry = (() => {
        try { git('merge-base', '--is-ancestor', introducing, revision); return true; }
        catch (e) { if (e.status === 1) return false; throw e; }
      })();
      // A second independent introduction is ambiguous; a change or removal on a
      // descendant remains a failure even if a subsequent commit restores the bytes.
      if (!ancestry) { if (hasPatch(snapshot)) return failure(); continue; }
      if (!Object.entries(appliedConfig.frozenOverrides ?? {}).every(([f, o]) => isDeepStrictEqual(snapshot.frozenOverrides?.[f], o))
          || !Array.isArray(snapshot.policyChanges) || !appliedConfig.policyChanges?.every((entry, i) => isDeepStrictEqual(snapshot.policyChanges[i], entry))) return failure();
    }
    if (!introducing) return hasPatch(head) ? failure() : { lookupStatus: 'ABSENT', baseConfig: head, appliedConfig: null };
    return { lookupStatus: 'FOUND', baseConfig, appliedConfig };
  } catch { return failure(); }
}
export function loadBaseConfig(args) { return loadCorrectionHistory(args).baseConfig; }
