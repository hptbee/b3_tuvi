#!/usr/bin/env node
// Deterministic offline clean-checkout validator for
// docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/.
// Recomputes all 120 Lai Nhan Cung states, 960 Phi Hoa edges (10 real B3 charts x 2 isolated sub-modes),
// Ly Tam / Huong Tam diffs, Ky Chuyen Ky cycles (1/2/5/12 hops), 40-cell x 8-profile Natal Tu Hoa sensitivity
// against live v3-release.v1.json / m3Units.js / formationsV3 / createD3Hook, 9 DV-1/DV-4/Trang Sinh charts,
// 20 Tieu Van / Luu Thai Tue / Dau Quan / 9 Luu Tinh views, and all 14 TC3P-01..14 + d7ConventionAdoption vectors.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { register } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { checkMarkdownFile, runDocLinkCheck } from '../check-doc-links.mjs';

export const DEFAULT_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
export const PACKAGE_ID = 'layer3-tuhoa-phitinh-test-vectors-v2';
export const PACKAGE_DIR = `docs/engineering/classical-source-research/${PACKAGE_ID}`;
export const TUHOA_VECTORS_PATH = `${PACKAGE_DIR}/tuhoa-phitinh-executable-vectors.json`;
export const THREE_PLATE_VECTORS_PATH = `${PACKAGE_DIR}/three-plate-and-temporal-vectors.json`;
export const README_PATH = `${PACKAGE_DIR}/README.md`;
export const SELF_VALIDATOR_PATH = 'scripts/research/validate-layer3-tuhoa-phitinh-vectors.mjs';
export const SELF_TEST_PATH = 'scripts/research/validate-layer3-tuhoa-phitinh-vectors.test.mjs';
export const V3_RELEASE_REL_PATH = 'backend/src/knowledge/v3Release/v3-release.v1.json';
export const TRUNG_CHAU_MATRIX_REL_PATH =
  'docs/engineering/classical-source-research/trung-chau-star-systems-v1/star-systems-and-vcd-matrix.json';

export const EXPECTED_TUHOA_SCHEMA = 'b3.layer3-tuhoa-phitinh-executable-vectors/2';
export const EXPECTED_THREE_PLATE_SCHEMA = 'b3.layer3-three-plate-and-temporal-vectors/2';
export const EXPECTED_PROFILE_SET_SHA256 = 'c7e0aaed7c45a8c13f3e06676a0cd68836efdce52953e88458ba4df9182ea2ea';

export const ALLOWED_EPISTEMIC_CLASSES = Object.freeze([
  'PRIMARY_VERIFIED_WITNESS',
  'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
  'INSPECTED_EXTERNAL_SOFTWARE_RULE',
  'UNRESOLVED_OR_GATED',
]);

export const FORBIDDEN_EVAL_TOKENS = Object.freeze([
  'confidence',
  'netpolarity',
  'pct',
  'percent',
  'percentage',
  'percentages',
  'point',
  'points',
  'prob',
  'probability',
  'rank',
  'ranking',
  'ranks',
  'rate',
  'rates',
  'rating',
  'ratings',
  'ratio',
  'ratios',
  'score',
  'scores',
  'strength',
  'weight',
  'weighting',
  'weights',
]);
const FORBIDDEN_TOKEN_SET = new Set(FORBIDDEN_EVAL_TOKENS);

export const DENIED_TRUE_BOOLEAN_KEYS = Object.freeze([
  'approvedForInterpretation',
  'authenticated',
  'bookVerified',
  'd3NonNatalAuthorized',
  'd7Adopted',
  'expertVerified',
  'formulaCheckedAgainstSource',
  'promotedToCatalog',
  'proseAllowed',
  'runtimeActivated',
  'temporalRuntimeActivated',
  'yearlyFortuneProseEmitted',
]);
const DENIED_TRUE_SET = new Set(DENIED_TRUE_BOOLEAN_KEYS);

const rx = (parts, flags = 'i') => new RegExp(parts.join(''), flags);
export const QUARANTINED_PATTERNS = Object.freeze([
  { id: 'nihai-path', regex: rx(['lib', '\\/', 'ni', 'hai']) },
  { id: 'tianji-path', regex: rx(['docs', '\\/', 'tianji', '-ziwei']) },
  { id: 'classics-data-path', regex: rx(['lib', '\\/', 'classics', '\\/', 'data']) },
  { id: 'cc-by-nc-sa', regex: rx(['cc', '\\s+', 'by-nc', '-sa']) },
  { id: 'heming-file', regex: rx(['heming', '-knowledge']) },
  { id: 'ni-quote', regex: rx(['\\bni', '_quote\\b']) },
  { id: 'ni-haixia', regex: rx(['\\bni', 'Haixia\\b']) },
  { id: 'xinyitang-cjk', regex: rx(['\u5fc3\u4e00', '\u5802'], '') },
  { id: 'modern-hybrid-pub', regex: rx(['shi', 'xingji']) },
  { id: 'qiankun-pub-id', regex: rx(['qiankun', 'youshu']) },
  { id: 'external-web-domain', regex: rx(['oura', 'nic']) },
  { id: 'zst-archive', regex: rx(['\\.jsonl', '\\.zst']) },
  { id: 'file-uri', regex: rx(['file:', '\\/\\/']) },
]);

export const KHAM_THIEN_18_CORE_STAR_IDS = Object.freeze([
  'tu_vi',
  'thien_co',
  'thai_duong',
  'vu_khuc',
  'thien_dong',
  'liem_trinh',
  'thien_phu',
  'thai_am',
  'tham_lang',
  'cu_mon',
  'thien_tuong',
  'thien_luong',
  'that_sat',
  'pha_quan',
  'ta_phu',
  'huu_bat',
  'van_xuong',
  'van_khuc',
]);
const KHAM_THIEN_18_SET = new Set(KHAM_THIEN_18_CORE_STAR_IDS);

const EXPECTED_LAI_NHAN_BRANCH_BY_STEM = Object.freeze([11, 10, 9, 8, 7, 6, 5, 4, 3, 12]);
const EXPECTED_STEM_PREFIXES = Object.freeze(['G', 'Ấ', 'B', 'Đ', 'M', 'K', 'C', 'T', 'N', 'Q']);
const HOA_SLOT_TO_SHORT = Object.freeze({
  hoa_loc: 'LOC',
  hoa_quyen: 'QUYEN',
  hoa_khoa: 'KHOA',
  hoa_ky: 'KY',
});
const HOA_SLOTS_ORDERED = Object.freeze(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
const LOC_TON_BY_STEM = Object.freeze([3, 4, 6, 7, 6, 7, 9, 10, 12, 1]);
const SAT_STAR_IDS = Object.freeze(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const TRANG_SINH_CUC_START = Object.freeze({ 2: 9, 3: 12, 4: 6, 5: 9, 6: 3 });
const TRANG_SINH_LABELS = Object.freeze([
  'Trường Sinh',
  'Mộc Dục',
  'Quan Đới',
  'Lâm Quan',
  'Đế Vượng',
  'Suy',
  'Bệnh',
  'Tử',
  'Mộ',
  'Tuyệt',
  'Thai',
  'Dưỡng',
]);
const NOI_CUC_SET = new Set(['menh', 'tai_bach', 'tat_ach', 'quan_loc', 'dien_trach', 'phuc_duc']);
const TU_CHINH_VI_SET = new Set(['menh', 'dien_trach', 'thien_di', 'tu_tuc']);

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;
const lf = (t) => String(t).replaceAll('\r\n', '\n');
export const fix12 = (x) => ((((x - 1) % 12) + 12) % 12) + 1;
export const opposite17 = (branchId) => fix12(branchId + 6);
const canonical = (v) =>
  v && typeof v === 'object'
    ? Array.isArray(v)
      ? v.map(canonical)
      : Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonical(v[k])]))
    : v;
export const sha256Utf8 = (text) => createHash('sha256').update(text, 'utf8').digest('hex');
export const sha256Canonical = (val) => sha256Utf8(JSON.stringify(canonical(val)));

let runtimeCache = null;
let loaderRegistered = false;
export async function loadLiveB3Runtime(repoRoot = DEFAULT_ROOT) {
  const root = path.resolve(repoRoot);
  if (runtimeCache && runtimeCache.root === root) return runtimeCache.mods;

  const hasLocalAjv =
    fs.existsSync(path.join(root, 'backend', 'node_modules', 'ajv', 'package.json')) ||
    fs.existsSync(path.join(root, 'node_modules', 'ajv', 'package.json'));
  if (!hasLocalAjv && !loaderRegistered) {
    try {
      const candidateDirs = [path.join(root, 'frontend')];
      try {
        const commonGitDir = execFileSync('git', ['rev-parse', '--git-common-dir'], {
          cwd: root,
          encoding: 'utf8',
          stdio: 'pipe',
        }).trim();
        const mainRoot = path.resolve(root, commonGitDir, '..');
        candidateDirs.unshift(path.join(mainRoot, 'backend'), mainRoot);
        candidateDirs.push(path.join(mainRoot, 'frontend'));
      } catch {
        // Ignore if git common dir is unavailable.
      }
      const fallbackDir = candidateDirs.find((d) =>
        fs.existsSync(path.join(d, 'node_modules', 'ajv', 'package.json')),
      );
      if (fallbackDir) {
        const commonBase = pathToFileURL(path.join(fallbackDir, 'package.json')).href;
        const hookSrc = `export async function resolve(specifier, context, nextResolve) {
          try { return await nextResolve(specifier, context); }
          catch (err) {
            if (err && err.code === 'ERR_MODULE_NOT_FOUND' && !specifier.startsWith('.') && !specifier.startsWith('/') && !specifier.startsWith('node:') && !specifier.startsWith('file:')) {
              return nextResolve(specifier, { ...context, parentURL: ${JSON.stringify(commonBase)} });
            }
            throw err;
          }
        }`;
        register(`data:text/javascript;base64,${Buffer.from(hookSrc).toString('base64')}`);
        loaderRegistered = true;
      }
    } catch {
      // Standard ESM resolution fallback when git common dir is absent.
    }
  }

  const imp = (rel) => import(pathToFileURL(path.join(root, rel)).href);
  const [
    constantsMod,
    palaceCatMod,
    palaceRelMod,
    hourMod,
    tuviMod,
    normMod,
    tuHoaProfMod,
    d3Mod,
    d7Mod,
    m3Mod,
    authCombMod,
    simMod,
    classMajMod,
    modMajMod,
    modMinMod,
    tempStructMod,
    tempCtxMod,
    tempEvalMod,
    evalPrevMod,
    formCatMod,
    formFactsMod,
    formSrcMod,
    formEvalMod,
  ] = await Promise.all([
    imp('backend/src/engine/constants.js'),
    imp('backend/src/engine/palaceCatalog.js'),
    imp('backend/src/engine/palaceRelation.js'),
    imp('backend/src/engine/hourBranch.js'),
    imp('backend/src/engine/tuviRules.mjs'),
    imp('backend/src/engine/normalizeChart.js'),
    imp('backend/src/knowledge/tuHoa/tuHoaProfiles.js'),
    imp('backend/src/knowledge/semantics/domainContracts/d3TuHoa.js'),
    imp('backend/src/knowledge/semantics/domainContracts/d7Temporal.js'),
    imp('backend/src/knowledge/semantics/domainContracts/m3Units.js'),
    imp('backend/src/knowledge/v3Release/v3Runtime.js'),
    imp('backend/src/knowledge/semantics/domainContracts/simulation.js'),
    imp('backend/src/time/classicalMajor.js'),
    imp('backend/src/time/modernMajor.js'),
    imp('backend/src/time/modernMinor.js'),
    imp('backend/src/time/temporalStructure.js'),
    imp('backend/src/knowledge/semantics/interpretationV3/temporalContext.js'),
    imp('backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js'),
    imp('backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js'),
    imp('backend/src/knowledge/semantics/formationsV3/catalogV1.js'),
    imp('backend/src/knowledge/semantics/formationsV3/chartFacts.js'),
    imp('backend/src/knowledge/semantics/formationsV3/sources.js'),
    imp('backend/src/knowledge/semantics/formationsV3/evaluate.js'),
  ]);

  const mods = {
    THIEN_CAN: constantsMod.THIEN_CAN,
    DIA_CHI: constantsMod.DIA_CHI,
    CUC_SO_MAP: constantsMod.CUC_SO_MAP,
    PALACE_FUNCTION_ORDER: palaceCatMod.PALACE_FUNCTION_ORDER,
    branchIndexRelations: palaceRelMod.branchIndexRelations,
    hourBranchIndex: hourMod.hourBranchIndex,
    calculateTuVi: tuviMod.calculateTuVi,
    normalizeChart: normMod.normalizeChart,
    TU_HOA_PROFILE_IDS: tuHoaProfMod.TU_HOA_PROFILE_IDS,
    TU_HOA_SLOTS: tuHoaProfMod.TU_HOA_SLOTS,
    tuHoaCarrier: tuHoaProfMod.tuHoaCarrier,
    verifyRuntimeEngineProfile: tuHoaProfMod.verifyRuntimeEngineProfile,
    carriersByProfile: d3Mod.carriersByProfile,
    createD3Hook: d3Mod.createD3Hook,
    hoaGuardReasons: d3Mod.hoaGuardReasons,
    hoaMarkerIds: d3Mod.hoaMarkerIds,
    hoaSlotsUsed: d3Mod.hoaSlotsUsed,
    profileSetIdentity: d3Mod.profileSetIdentity,
    unassignedCellGuard: d3Mod.unassignedCellGuard,
    D7_CONVENTION_DECISIONS: d7Mod.D7_CONVENTION_DECISIONS,
    d7ConventionAdoption: d7Mod.d7ConventionAdoption,
    loadM3Units: m3Mod.loadM3Units,
    loadPublishedDomainAuthority: authCombMod.loadPublishedDomainAuthority,
    createSimulatedAdoption: simMod.createSimulatedAdoption,
    CLASSICAL_MAJOR_PROFILE: classMajMod.CLASSICAL_MAJOR_PROFILE,
    classicalMajorCapability: classMajMod.classicalMajorCapability,
    classicalMajorPeriod: classMajMod.classicalMajorPeriod,
    MODERN_MAJOR_PROFILE: modMajMod.MODERN_MAJOR_PROFILE,
    modernMajorCapability: modMajMod.modernMajorCapability,
    modernMajorPeriod: modMajMod.modernMajorPeriod,
    modernMajorStem: modMajMod.modernMajorStem,
    MODERN_MAJOR_MUTAGEN_PROFILE: modMajMod.MODERN_MAJOR_MUTAGEN_PROFILE,
    MODERN_MINOR_PROFILE: modMinMod.MODERN_MINOR_PROFILE,
    modernMinorBranch: modMinMod.modernMinorBranch,
    modernMinorCapability: modMinMod.modernMinorCapability,
    luuThaiTuePosition: tempStructMod.luuThaiTuePosition,
    prepareTemporalNatal: tempCtxMod.prepareTemporalNatal,
    buildProposedAnnualMa: tempCtxMod.buildProposedAnnualMa,
    TEMPORAL_CONVENTIONS: tempEvalMod.TEMPORAL_CONVENTIONS,
    prepareTemporalEvaluationNatal: tempEvalMod.prepareTemporalEvaluationNatal,
    buildTemporalEvaluation: tempEvalMod.buildTemporalEvaluation,
    datedEventProblems: tempEvalMod.datedEventProblems,
    castLocalChart: evalPrevMod.castLocalChart,
    chartDigest: evalPrevMod.chartDigest,
    LOCAL_PROFILE: evalPrevMod.LOCAL_PROFILE,
    TRUSTED_FORMATION_DEFINITIONS: formCatMod.TRUSTED_FORMATION_DEFINITIONS,
    prepareFormationChart: formFactsMod.prepareFormationChart,
    loadFormationSources: formSrcMod.loadFormationSources,
    evaluateFormationBatch: formEvalMod.evaluateFormationBatch,
  };
  runtimeCache = { root, mods };
  return mods;
}

export function splitIdentifierTokens(key) {
  return String(key)
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .split(/[^a-zA-Z0-9]+/)
    .map((t) => t.toLowerCase())
    .filter(Boolean);
}

export function checkFileCleanliness(text, label, errors) {
  if (typeof text !== 'string') {
    errors.push(`${label} is not a string`);
    return;
  }
  if (text.includes('\r')) {
    errors.push(`${label} must use LF (\\n) line endings, found CR (\\r)`);
  }
  const lines = text.split('\n');
  lines.forEach((line, idx) => {
    if (/[ \t]+$/.test(line)) {
      errors.push(`${label}:${idx + 1} has trailing whitespace`);
    }
  });
  if (!text.endsWith('\n') || text.endsWith('\n\n')) {
    errors.push(`${label} must end with exactly one trailing LF (\\n)`);
  }
}

export function findForbiddenEvaluativeKeys(value, currentPath = '$', out = []) {
  if (Array.isArray(value)) {
    value.forEach((item, index) => findForbiddenEvaluativeKeys(item, `${currentPath}[${index}]`, out));
    return out;
  }
  if (isPlainObject(value)) {
    for (const [key, child] of Object.entries(value)) {
      const childPath = `${currentPath}.${key}`;
      const tokens = splitIdentifierTokens(key);
      if (key.toLowerCase() === 'netpolarity' || tokens.some((tok) => FORBIDDEN_TOKEN_SET.has(tok))) {
        out.push(`Forbidden evaluative key "${key}" at ${childPath}`);
      }
      findForbiddenEvaluativeKeys(child, childPath, out);
    }
  }
  return out;
}

export function findQuarantinedContent(value, currentPath = '$', out = []) {
  if (typeof value === 'string') {
    for (const { id, regex } of QUARANTINED_PATTERNS) {
      if (regex.test(value)) {
        out.push(`Quarantined pattern "${id}" detected at ${currentPath}`);
      }
    }
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => findQuarantinedContent(item, `${currentPath}[${idx}]`, out));
    return out;
  }
  if (isPlainObject(value)) {
    for (const [key, child] of Object.entries(value)) {
      const childPath = `${currentPath}.${key}`;
      for (const { id, regex } of QUARANTINED_PATTERNS) {
        if (regex.test(key)) {
          out.push(`Quarantined key "${key}" ("${id}") detected at ${childPath}`);
        }
      }
      findQuarantinedContent(child, childPath, out);
    }
  }
  return out;
}

export function isSafeRepoRelPath(relPath) {
  if (!isNonEmptyString(relPath)) return false;
  if (relPath.startsWith('/') || relPath.startsWith('\\') || /^[a-zA-Z]:/.test(relPath) || relPath.includes('://')) {
    return false;
  }
  if (relPath.includes('\\')) return false;
  return relPath.split('/').every((seg) => seg !== '' && seg !== '.' && seg !== '..');
}

function validateGovernanceLocksTree(value, currentPath, errors) {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => validateGovernanceLocksTree(item, `${currentPath}[${idx}]`, errors));
    return;
  }
  if (!isPlainObject(value)) return;
  for (const [key, child] of Object.entries(value)) {
    const childPath = `${currentPath}.${key}`;
    if (DENIED_TRUE_SET.has(key) && child === true) {
      errors.push(`${childPath} must remain false, got true`);
    }
    if (key === 'expertVerified' && child !== false) {
      errors.push(`${childPath} must remain false, got ${JSON.stringify(child)}`);
    }
    if (key === 'runtimeActivated' && child !== false) {
      errors.push(`${childPath} must remain false, got ${JSON.stringify(child)}`);
    }
    if (key === 'proseAllowed' && child !== false) {
      errors.push(`${childPath} must remain false, got ${JSON.stringify(child)}`);
    }
    if (key === 'temporalActivation' && child !== 'INERT_RESEARCH_SPEC_ONLY') {
      errors.push(`${childPath} must remain "INERT_RESEARCH_SPEC_ONLY", got ${JSON.stringify(child)}`);
    }
    if (key === 'editorialRelease' && child !== 'WITHHELD') {
      errors.push(`${childPath} must remain "WITHHELD", got ${JSON.stringify(child)}`);
    }
    if (key === 'sourceAuthentication' && child !== 'UNRESOLVED') {
      errors.push(`${childPath} must remain "UNRESOLVED", got ${JSON.stringify(child)}`);
    }
    if (key === 'rights' && child !== 'UNRESOLVED') {
      errors.push(`${childPath} must remain "UNRESOLVED", got ${JSON.stringify(child)}`);
    }
    if (key === 'epistemicClass' && !ALLOWED_EPISTEMIC_CLASSES.includes(child)) {
      errors.push(`${childPath} has invalid epistemicClass ${JSON.stringify(child)}`);
    }
    if (key === 'epistemicClasses') {
      if (!Array.isArray(child) || child.length === 0 || !child.every((c) => ALLOWED_EPISTEMIC_CLASSES.includes(c))) {
        errors.push(`${childPath} must be a non-empty array of allowed epistemic classes`);
      }
    }
    validateGovernanceLocksTree(child, childPath, errors);
  }
}

function validateTopDocument(doc, label, expectedSchema, rt, repoRoot, errors) {
  if (!isPlainObject(doc)) {
    errors.push(`${label} must be a JSON object`);
    return;
  }
  if (doc.schema !== expectedSchema) {
    errors.push(`${label}.schema must be "${expectedSchema}", got ${JSON.stringify(doc.schema)}`);
  }
  if (doc.packageId !== PACKAGE_ID) {
    errors.push(`${label}.packageId must be "${PACKAGE_ID}", got ${JSON.stringify(doc.packageId)}`);
  }
  if (!/^[a-f0-9]{40}$/.test(doc.baselineCommit ?? '')) {
    errors.push(`${label}.baselineCommit must be a 40-char hex commit SHA`);
  }
  const requiredTop = [
    ['sourceAuthentication', 'UNRESOLVED'],
    ['rights', 'UNRESOLVED'],
    ['editorialRelease', 'WITHHELD'],
    ['temporalActivation', 'INERT_RESEARCH_SPEC_ONLY'],
    ['expertVerified', false],
    ['runtimeActivated', false],
    ['proseAllowed', false],
    ['sourceFidelity', 'NOT_REVIEWED'],
    ['traditionalValidation', 'NONE'],
  ];
  for (const [field, expected] of requiredTop) {
    if (doc[field] !== expected) {
      errors.push(`${label}.${field} must be ${JSON.stringify(expected)}, got ${JSON.stringify(doc[field])}`);
    }
  }
  for (const cls of ALLOWED_EPISTEMIC_CLASSES) {
    if (!isNonEmptyString(doc.epistemicTaxonomy?.[cls])) {
      errors.push(`${label}.epistemicTaxonomy missing description for ${cls}`);
    }
  }
  validateGovernanceLocksTree(doc, label, errors);
  errors.push(...findForbiddenEvaluativeKeys(doc, label));
  errors.push(...findQuarantinedContent(doc, label));

  const datedHits = rt.datedEventProblems(doc);
  if (datedHits.length > 0) {
    errors.push(`${label} failed datedEventProblems check at: ${datedHits.join(', ')}`);
  }

  if (!Array.isArray(doc.b3BaselineFilesCited) || doc.b3BaselineFilesCited.length === 0) {
    errors.push(`${label}.b3BaselineFilesCited must be a non-empty array`);
  } else {
    for (const rel of doc.b3BaselineFilesCited) {
      if (!isSafeRepoRelPath(rel)) {
        errors.push(`${label}.b3BaselineFilesCited contains unsafe path: ${rel}`);
      } else if (!fs.existsSync(path.join(repoRoot, rel))) {
        errors.push(`${label}.b3BaselineFilesCited file missing on disk: ${rel}`);
      }
    }
  }
}

export function validateReadmeContent(readmeText, { repoRoot = DEFAULT_ROOT, readmePath = README_PATH } = {}) {
  const errors = [];
  checkFileCleanliness(readmeText, readmePath, errors);
  errors.push(...findQuarantinedContent(readmeText, readmePath));

  for (const marker of [
    'sourceAuthentication`: `"UNRESOLVED"`',
    'rights`: `"UNRESOLVED"`',
    'editorialRelease`: `"WITHHELD"`',
    'temporalActivation`: `"INERT_RESEARCH_SPEC_ONLY"`',
    'expertVerified`: `false`',
    'runtimeActivated`: `false`',
    'proseAllowed`: `false`',
  ]) {
    if (!readmeText.includes(marker)) {
      errors.push(`${readmePath} missing mandatory governance lock marker: ${marker}`);
    }
  }

  const readmeAbs = path.resolve(repoRoot, readmePath);
  const readmeDir = path.dirname(readmeAbs);
  const linkRegex = /!?\[[^\]]*\]\(([^)]+)\)/g;
  let relativeLinksChecked = 0;
  for (const match of readmeText.matchAll(linkRegex)) {
    const rawTarget = match[1].trim();
    if (!rawTarget || /^(https?:|mailto:|#)/i.test(rawTarget)) continue;
    relativeLinksChecked += 1;
    const [targetPart, fragment] = rawTarget.split('#');
    if (path.isAbsolute(targetPart) || /^[a-zA-Z]:/.test(targetPart) || targetPart.includes('\\')) {
      errors.push(`${readmePath} has non-relative or backslash link target: ${rawTarget}`);
      continue;
    }
    const resolved = path.resolve(readmeDir, targetPart);
    const relFromRoot = path.relative(repoRoot, resolved);
    if (relFromRoot.startsWith('..') || path.isAbsolute(relFromRoot)) {
      errors.push(`${readmePath} link escapes repository root: ${rawTarget}`);
      continue;
    }
    if (!fs.existsSync(resolved)) {
      errors.push(`${readmePath} broken relative link: ${rawTarget}`);
      continue;
    }
    if (fragment && /^L(\d+)(?:-L(\d+))?$/.test(fragment)) {
      const m = /^L(\d+)(?:-L(\d+))?$/.exec(fragment);
      const maxLine = Number(m[2] ?? m[1]);
      const lineCount = lf(fs.readFileSync(resolved, 'utf8')).split('\n').length;
      if (maxLine > lineCount) {
        errors.push(`${readmePath} link line anchor out of range (${rawTarget}, file has ${lineCount} lines)`);
      }
    }
  }
  if (relativeLinksChecked === 0) {
    errors.push(`${readmePath} must contain verified relative repository links`);
  }

  // Packet-scoped doc-link check when validating the on-disk file.
  if (fs.existsSync(readmeAbs) && fs.readFileSync(readmeAbs, 'utf8') === readmeText) {
    const scoped = runDocLinkCheck({ repoRoot, scanRoots: [PACKAGE_DIR] });
    for (const b of scoped.allBroken) {
      errors.push(`${b.file}: [${b.kind}] ${b.raw} — ${b.reason}`);
    }
  } else if (fs.existsSync(readmeAbs)) {
    // Also check angle links via checkMarkdownFile semantics in-memory.
    for (const m of readmeText.matchAll(/<(docs\/[^>]+)>/g)) {
      const targetAbs = path.resolve(readmeDir, m[1].split('#')[0]);
      if (!fs.existsSync(targetAbs)) errors.push(`${readmePath} broken angle link: ${m[1]}`);
    }
  }

  return { errors, relativeLinksChecked };
}

// ===============================================================================================================
// Pure Layer-3 Bắc Phái Phi Tinh & Lai Nhân Cung Helpers (INERT research-only; never wired to runtime)
// ===============================================================================================================
export function resolvePalaceStemsAndLaiNhan(birthYearStemIndex, chart, options = {}, rt) {
  if (options.activateTemporal === true || options.d3NonNatalAuthorized === true) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY',
      editorialRelease: 'WITHHELD',
      temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
      expertVerified: false,
      runtimeActivated: false,
      proseAllowed: false,
    };
  }
  if (!Number.isInteger(birthYearStemIndex) || birthYearStemIndex < 0 || birthYearStemIndex > 9) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'INVALID_BIRTH_YEAR_STEM',
      editorialRelease: 'WITHHELD',
      temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
    };
  }
  if (chart?.lunar && chart.lunar.canIndex !== birthYearStemIndex) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'CHART_BIRTH_STEM_MISMATCH',
      editorialRelease: 'WITHHELD',
      temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
    };
  }

  const canDanIndex = (birthYearStemIndex * 2 + 2) % 10;
  const menhBranchId = chart?.menhBranchId ?? chart?.palaces?.find((p) => p.functionId === 'menh')?.branchId ?? 3;
  const naive12BranchHits = [];
  const canonicalDanToHoiHits = [];
  const palaces = [];

  for (let branchId = 1; branchId <= 12; branchId++) {
    const canIndex = (canDanIndex + ((branchId + 9) % 12)) % 10;
    const stemName = rt.THIEN_CAN[canIndex];
    const modStem = rt.modernMajorStem({ birthYearStemIndex, selectedBranchId: branchId });
    if (modStem !== stemName) {
      throw new Error(`modernMajorStem mismatch at birthStem=${birthYearStemIndex}, branch=${branchId}`);
    }
    const forwardIdx = (((branchId - menhBranchId) % 12) + 12) % 12;
    const functionId = chart?.palaces?.find((p) => p.branchId === branchId)?.functionId ?? rt.PALACE_FUNCTION_ORDER[forwardIdx];
    const expectedFullCanChi = `${stemName[0]}.${rt.DIA_CHI[branchId]}`;
    const chartPalace = chart?.palaces?.find((p) => p.branchId === branchId);
    if (chartPalace?.fullCanChi !== undefined && chartPalace.fullCanChi !== expectedFullCanChi) {
      throw new Error(`fullCanChi mismatch at branch=${branchId}: ${chartPalace.fullCanChi} vs ${expectedFullCanChi}`);
    }
    const prefixIdx = EXPECTED_STEM_PREFIXES.indexOf(expectedFullCanChi.split('.')[0]);
    if (prefixIdx !== canIndex) {
      throw new Error(`Prefix decode mismatch at branch=${branchId}`);
    }
    if (canIndex === birthYearStemIndex) {
      naive12BranchHits.push(branchId);
      if (branchId >= 3) canonicalDanToHoiHits.push(branchId);
    }
    palaces.push({
      branchId,
      branchName: rt.DIA_CHI[branchId],
      functionId,
      canIndex,
      stemName,
      fullCanChi: expectedFullCanChi,
    });
  }

  const laiNhanBranchId = canonicalDanToHoiHits[0];
  const laiNhanPalace = palaces.find((p) => p.branchId === laiNhanBranchId);
  const laiNhanFunctionId = laiNhanPalace.functionId;
  const laiNhanClassification =
    laiNhanFunctionId === 'menh'
      ? 'NOI_CUC_TU_LAP_MENH'
      : NOI_CUC_SET.has(laiNhanFunctionId)
        ? 'NOI_CUC_INTERNAL_SPHERE'
        : 'NGOAI_CUC_EXTERNAL_RELATIONAL';

  return {
    ok: true,
    birthYearStemIndex,
    birthYearStemName: rt.THIEN_CAN[birthYearStemIndex],
    canDanIndex,
    canDanName: rt.THIEN_CAN[canDanIndex],
    laiNhanBranchId,
    laiNhanBranchName: rt.DIA_CHI[laiNhanBranchId],
    laiNhanFunctionId,
    laiNhanClassification,
    isTuChinhVi: TU_CHINH_VI_SET.has(laiNhanFunctionId),
    naive12BranchHits,
    canonicalDanToHoiHits,
    palaces,
  };
}

export function computePalacePhiHoaGraph(chart, tuHoaProfileId, options = {}, rt) {
  if (options.activateTemporal === true || options.d3NonNatalAuthorized === true) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY',
      edges: [],
    };
  }
  const schoolMode = options.schoolMode ?? 'BAC_PHAI_KHAM_THIEN';
  if (schoolMode === 'NAM_PHAI' || schoolMode === 'TAM_HOP' || !['BAC_PHAI_KHAM_THIEN', 'BAC_PHAI_PHI_TINH_LAI'].includes(schoolMode)) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP',
      edges: [],
    };
  }
  if (!isNonEmptyString(tuHoaProfileId) || (!rt.TU_HOA_PROFILE_IDS.includes(tuHoaProfileId) && !isPlainObject(options.customProfileRows))) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'MISSING_OR_UNKNOWN_EXPLICIT_TU_HOA_PROFILE',
      edges: [],
    };
  }
  const starScopeMode =
    options.starScopeMode ??
    (schoolMode === 'BAC_PHAI_KHAM_THIEN' ? 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET' : 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX');
  if (
    (schoolMode === 'BAC_PHAI_KHAM_THIEN' && starScopeMode !== 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET') ||
    (schoolMode === 'BAC_PHAI_PHI_TINH_LAI' && starScopeMode !== 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX')
  ) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'ERR_SCHOOL_SUBPROFILE_MIXING_FORBIDDEN',
      edges: [],
    };
  }
  if (schoolMode === 'BAC_PHAI_KHAM_THIEN' && (options.useTuanTriet === true || options.useBrightness === true)) {
    return {
      ok: false,
      status: 'BLOCKED',
      reasonCode: 'KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS',
      edges: [],
    };
  }

  const strictDisputeMode = options.strictDisputeMode === true;
  const omittedStarIds = new Set(options.omitStarIds ?? []);
  const resolvedStems = resolvePalaceStemsAndLaiNhan(chart.lunar.canIndex, chart, {}, rt);

  let retainedStarCount = 0;
  let strippedAuxStarCount = 0;
  let strippedTuanTrietFlags = 0;
  const starLocation = new Map();

  for (const p of chart.palaces) {
    if (schoolMode === 'BAC_PHAI_KHAM_THIEN') {
      if (p.isTuan) strippedTuanTrietFlags += 1;
      if (p.isTriet) strippedTuanTrietFlags += 1;
    }
    for (const s of p.stars) {
      if (!s.starId || s.category === 'tu_hoa') continue;
      if (omittedStarIds.has(s.starId)) continue;
      if (starScopeMode === 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET') {
        if (KHAM_THIEN_18_SET.has(s.starId)) {
          retainedStarCount += 1;
          starLocation.set(s.starId, { palace: p, star: s });
        } else {
          strippedAuxStarCount += 1;
        }
      } else {
        retainedStarCount += 1;
        starLocation.set(s.starId, { palace: p, star: s });
      }
    }
  }

  const edges = [];
  let resolvedEdgeCount = 0;
  let failedClosedEdgeCount = 0;
  let disputedEdgeCount = 0;

  for (const src of resolvedStems.palaces) {
    for (const slot of HOA_SLOTS_ORDERED) {
      const hoaType = HOA_SLOT_TO_SHORT[slot];
      const byProfile = rt.carriersByProfile(src.canIndex, slot);
      const isDisputed = new Set(Object.values(byProfile)).size > 1;
      if (isDisputed) disputedEdgeCount += 1;

      const customCarrier = options.customProfileRows?.[src.stemName]?.[HOA_SLOTS_ORDERED.indexOf(slot)];
      const starId = customCarrier ?? rt.tuHoaCarrier(tuHoaProfileId, src.canIndex, slot);

      if (strictDisputeMode && isDisputed) {
        failedClosedEdgeCount += 1;
        edges.push({
          sourceBranchId: src.branchId,
          sourceFunction: src.functionId,
          sourceCanIndex: src.canIndex,
          sourceStem: src.stemName,
          hoaType,
          hoaSlot: slot,
          starId,
          targetBranchId: null,
          targetFunction: null,
          tuHoaAxis: 'NONE',
          edgeStatus: 'UNRESOLVED_DISPUTED_STEM',
          d3CrossProfileDeterminate: false,
          targetAuxiliaryMetadata: null,
        });
        continue;
      }

      if (starScopeMode === 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET' && !KHAM_THIEN_18_SET.has(starId)) {
        failedClosedEdgeCount += 1;
        edges.push({
          sourceBranchId: src.branchId,
          sourceFunction: src.functionId,
          sourceCanIndex: src.canIndex,
          sourceStem: src.stemName,
          hoaType,
          hoaSlot: slot,
          starId,
          targetBranchId: null,
          targetFunction: null,
          tuHoaAxis: 'NONE',
          edgeStatus: 'UNMAPPED_IN_KHAM_THIEN_CORE',
          d3CrossProfileDeterminate: !isDisputed,
          targetAuxiliaryMetadata: null,
        });
        continue;
      }

      const loc = starLocation.get(starId);
      if (!loc) {
        failedClosedEdgeCount += 1;
        edges.push({
          sourceBranchId: src.branchId,
          sourceFunction: src.functionId,
          sourceCanIndex: src.canIndex,
          sourceStem: src.stemName,
          hoaType,
          hoaSlot: slot,
          starId,
          targetBranchId: null,
          targetFunction: null,
          tuHoaAxis: 'NONE',
          edgeStatus: 'STAR_ABSENT_IN_CHART',
          d3CrossProfileDeterminate: !isDisputed,
          targetAuxiliaryMetadata: null,
        });
        continue;
      }

      resolvedEdgeCount += 1;
      const targetBranchId = loc.palace.branchId;
      const tuHoaAxis =
        targetBranchId === src.branchId
          ? 'LY_TAM'
          : targetBranchId === opposite17(src.branchId)
            ? 'HUONG_TAM'
            : 'NONE';

      edges.push({
        sourceBranchId: src.branchId,
        sourceFunction: src.functionId,
        sourceCanIndex: src.canIndex,
        sourceStem: src.stemName,
        hoaType,
        hoaSlot: slot,
        starId,
        targetBranchId,
        targetFunction: loc.palace.functionId,
        tuHoaAxis,
        edgeStatus: 'RESOLVED',
        d3CrossProfileDeterminate: !isDisputed,
        targetAuxiliaryMetadata:
          starScopeMode === 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX'
            ? {
                brightness: loc.star.brightness ?? null,
                isTuan: Boolean(loc.palace.isTuan),
                isTriet: Boolean(loc.palace.isTriet),
              }
            : null,
      });
    }
  }

  return {
    ok: true,
    schoolMode,
    starScopeMode,
    tuHoaProfileId,
    strictDisputeMode,
    boardFilterStats: {
      retainedStarCount,
      strippedAuxStarCount,
      strippedTuanTrietFlags,
    },
    edgeStats: {
      totalEdges: edges.length,
      resolvedEdgeCount,
      failedClosedEdgeCount,
      disputedEdgeCount,
    },
    edges,
    edgesSha256: sha256Canonical(edges),
  };
}

export function traceKyChuyenKyFromEdges(edges, startBranchId, maxHops = 12) {
  if (!Number.isInteger(maxHops) || maxHops < 1 || maxHops > 12) {
    return { ok: false, startBranchId, terminationReason: 'INVALID_CYCLE_HOP_LIMIT', hopCount: 0, cycleBranches: [] };
  }
  const kyBySource = new Map(edges.filter((e) => e.hoaType === 'KY').map((e) => [e.sourceBranchId, e]));
  const pathBranches = [startBranchId];
  const seenAtIdx = new Map([[startBranchId, 0]]);
  let cur = startBranchId;
  let hopCount = 0;

  while (hopCount < maxHops) {
    const edge = kyBySource.get(cur);
    if (!edge || edge.edgeStatus !== 'RESOLVED' || !Number.isInteger(edge.targetBranchId)) {
      return {
        ok: false,
        startBranchId,
        hopCount,
        path: pathBranches,
        terminationReason: edge?.edgeStatus === 'UNRESOLVED_DISPUTED_STEM' ? 'HALTED_UNRESOLVED_DISPUTED_STEM' : 'HALTED_UNRESOLVED_EDGE',
        cycleBranches: [],
      };
    }
    hopCount += 1;
    const next = edge.targetBranchId;
    if (next === cur) {
      return {
        ok: true,
        startBranchId,
        hopCount,
        path: pathBranches,
        terminationReason: 'SELF_LOOP_LY_TAM_KY',
        cycleBranches: [cur],
      };
    }
    if (seenAtIdx.has(next)) {
      const cycleStartIdx = seenAtIdx.get(next);
      return {
        ok: true,
        startBranchId,
        hopCount,
        path: pathBranches,
        terminationReason: 'CYCLE_DETECTED',
        cycleBranches: pathBranches.slice(cycleStartIdx),
      };
    }
    pathBranches.push(next);
    seenAtIdx.set(next, pathBranches.length - 1);
    cur = next;
  }

  return {
    ok: false,
    startBranchId,
    hopCount,
    path: pathBranches,
    terminationReason: 'MAX_HOP_GUARD_ABORT',
    cycleBranches: [],
  };
}

function canonicalizeCycle(cycle) {
  if (!cycle.length) return '';
  let minIdx = 0;
  for (let i = 1; i < cycle.length; i++) if (cycle[i] < cycle[minIdx]) minIdx = i;
  const rotated = [...cycle.slice(minIdx), ...cycle.slice(0, minIdx)];
  return JSON.stringify(rotated);
}

export function detectPhiHoaDetectors(graph) {
  const resolved = graph.edges.filter((e) => e.edgeStatus === 'RESOLVED');
  const lyTam = resolved.filter((e) => e.tuHoaAxis === 'LY_TAM');
  const huongTam = resolved.filter((e) => e.tuHoaAxis === 'HUONG_TAM');
  const locXuat = lyTam.filter((e) => e.hoaType === 'LOC');

  const lyTamKeySet = new Set(lyTam.map((e) => `${e.sourceBranchId}:${e.hoaType}`));
  const nonSelfIncoming = resolved.filter((e) => e.targetBranchId !== e.sourceBranchId);
  const phiNhapBatXuat = nonSelfIncoming.filter((e) => !lyTamKeySet.has(`${e.targetBranchId}:${e.hoaType}`));
  const phiNhapDischarged = nonSelfIncoming.filter((e) => lyTamKeySet.has(`${e.targetBranchId}:${e.hoaType}`));

  let maxKyChuyenKyHops = 0;
  const cycleMap = new Map();
  const kyTraces = {};
  for (let b = 1; b <= 12; b++) {
    const tr = traceKyChuyenKyFromEdges(graph.edges, b, 12);
    kyTraces[b] = tr;
    if (tr.hopCount > maxKyChuyenKyHops) maxKyChuyenKyHops = tr.hopCount;
    if (tr.cycleBranches.length > 0) {
      const k = canonicalizeCycle(tr.cycleBranches);
      if (!cycleMap.has(k)) cycleMap.set(k, JSON.parse(k));
    }
  }

  const kyBySrc = new Map(graph.edges.filter((e) => e.hoaType === 'KY').map((e) => [e.sourceBranchId, e]));
  const locBySrc = new Map(graph.edges.filter((e) => e.hoaType === 'LOC').map((e) => [e.sourceBranchId, e]));
  const locTuyKyTau = [];
  for (let b = 1; b <= 12; b++) {
    const kyE = kyBySrc.get(b);
    if (!kyE || kyE.edgeStatus !== 'RESOLVED') {
      locTuyKyTau.push({ startBranchId: b, status: kyE?.edgeStatus ?? 'UNRESOLVED' });
      continue;
    }
    const locE = locBySrc.get(kyE.targetBranchId);
    if (!locE || locE.edgeStatus !== 'RESOLVED') {
      locTuyKyTau.push({ startBranchId: b, status: locE?.edgeStatus ?? 'UNRESOLVED' });
      continue;
    }
    const originLoc = locBySrc.get(b);
    locTuyKyTau.push({
      startBranchId: b,
      status: 'RESOLVED',
      kyTargetBranchId: kyE.targetBranchId,
      kyStarId: kyE.starId,
      followLocTargetBranchId: locE.targetBranchId,
      followLocStarId: locE.starId,
      kyDestSelfLocXuat: locE.targetBranchId === kyE.targetBranchId,
      returnsToOrigin: locE.targetBranchId === b,
      hitsOppositeOfOrigin: locE.targetBranchId === opposite17(b),
      convergesWithOriginLoc: Boolean(originLoc?.edgeStatus === 'RESOLVED' && originLoc.targetBranchId === locE.targetBranchId),
    });
  }

  return {
    lyTamCount: lyTam.length,
    huongTamCount: huongTam.length,
    renhuai123OmittedHuongTamCount: huongTam.length,
    lyTamCompact: lyTam.map((e) => ({ branchId: e.sourceBranchId, hoaType: e.hoaType, starId: e.starId })),
    huongTamCompact: huongTam.map((e) => ({
      sourceBranchId: e.sourceBranchId,
      targetBranchId: e.targetBranchId,
      hoaType: e.hoaType,
      starId: e.starId,
    })),
    locXuatCompact: locXuat.map((e) => ({ branchId: e.sourceBranchId, starId: e.starId })),
    phiNhapBatXuatCount: phiNhapBatXuat.length,
    phiNhapDischargedCount: phiNhapDischarged.length,
    maxKyChuyenKyHops,
    distinctKyCycles: [...cycleMap.values()],
    kyTraces,
    locTuyKyTau,
  };
}

// ===============================================================================================================
// Pure Layer-3 Natal Tứ Hóa Sensitivity & Trung Châu 3-Plate / Temporal Helpers
// ===============================================================================================================
function computeCucNumber(canMenh, menhBranchId) {
  let hanhVal = Math.floor(canMenh / 2) + 1 + Math.floor(((menhBranchId - 1) % 6) / 2) + 1;
  if (hanhVal > 5) hanhVal -= 5;
  return { 1: 3, 2: 4, 3: 2, 4: 6, 5: 5 }[hanhVal];
}

function branchPairLabel(branchId) {
  return {
    1: 'Tý/Ngọ',
    7: 'Tý/Ngọ',
    2: 'Sửu/Mùi',
    8: 'Sửu/Mùi',
    3: 'Dần/Thân',
    9: 'Dần/Thân',
    4: 'Mão/Dậu',
    10: 'Mão/Dậu',
    5: 'Thìn/Tuất',
    11: 'Thìn/Tuất',
    6: 'Tỵ/Hợi',
    12: 'Tỵ/Hợi',
  }[branchId];
}

const unitAstCache = new Map();
function scanAllResearchUnitAsts(repoRoot) {
  const key = path.resolve(repoRoot);
  if (unitAstCache.has(key)) return unitAstCache.get(key);
  const unitMap = new Map();
  const walk = (dir) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (ent.name.endsWith('.json')) {
        try {
          const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
          const arr = Array.isArray(parsed?.units) ? parsed.units : Array.isArray(parsed) ? parsed : [];
          for (const u of arr) {
            if (u && typeof u.unitId === 'string' && (u.condition !== undefined || u.exclusion !== undefined)) {
              unitMap.set(u.unitId, u);
            }
          }
        } catch {
          // Non-unit JSON ignored.
        }
      }
    }
  };
  walk(path.join(key, 'docs/knowledge/research'));
  unitAstCache.set(key, unitMap);
  return unitMap;
}

function allowedStemsOnCondition(cond) {
  if (!cond || typeof cond !== 'object') return null;
  if (cond.op === 'birth_stem' && Array.isArray(cond.stems)) return new Set(cond.stems);
  if (cond.op === 'and' && Array.isArray(cond.items)) {
    for (const item of cond.items) {
      const s = allowedStemsOnCondition(item);
      if (s) return s;
    }
  }
  return null;
}

function collectHoaLeaves(tree, rt, out = []) {
  if (!tree || typeof tree !== 'object') return out;
  if (tree.op === 'tu_hoa') out.push({ kind: 'carrier', hoa: tree.hoa, star: tree.star });
  else if (!tree.items && !tree.item) {
    for (const m of rt.hoaMarkerIds(tree)) out.push({ kind: 'marker', hoa: m });
  }
  tree.items?.forEach((x) => collectHoaLeaves(x, rt, out));
  if (tree.item) collectHoaLeaves(tree.item, rt, out);
  return out;
}

function treeHasTuHoaOperand(node) {
  if (!node || typeof node !== 'object') return false;
  if (node.op === 'tu_hoa') return true;
  if (Array.isArray(node.items) && node.items.some(treeHasTuHoaOperand)) return true;
  if (node.item && treeHasTuHoaOperand(node.item)) return true;
  return false;
}

const formationAuditCache = new Map();
function getCachedFormationsV3Audit(repoRoot, rt) {
  const key = path.resolve(repoRoot);
  if (formationAuditCache.has(key)) return formationAuditCache.get(key);

  const formationsTuHoaIds = [];
  const formationsGradeBlockedOnlyIds = [];
  for (const def of rt.TRUSTED_FORMATION_DEFINITIONS) {
    const hasReadingTuHoa = (def.readings ?? []).some(
      (r) => treeHasTuHoaOperand(r.condition) || treeHasTuHoaOperand(r.exclusion),
    );
    if (hasReadingTuHoa) {
      formationsTuHoaIds.push(def.definitionId);
    } else if (
      (def.grades ?? []).some(
        (g) => Array.isArray(g.blockers) && g.blockers.includes('BLOCKED_OPERAND:tu_hoa'),
      )
    ) {
      formationsGradeBlockedOnlyIds.push(def.definitionId);
    }
  }
  formationsTuHoaIds.sort();
  formationsGradeBlockedOnlyIds.sort();

  const formationProbeInputs = [
    { day: 15, month: 6, year: 1984, hour: 10, gender: 1 },
    { day: 10, month: 4, year: 1985, hour: 4, gender: -1 },
    { day: 18, month: 3, year: 1986, hour: 8, gender: 1 },
    { day: 22, month: 9, year: 1987, hour: 12, gender: -1 },
    { day: 8, month: 11, year: 1988, hour: 16, gender: 1 },
    { day: 14, month: 7, year: 1989, hour: 2, gender: -1 },
    { day: 5, month: 10, year: 1990, hour: 20, gender: -1 },
    { day: 20, month: 8, year: 1991, hour: 14, gender: -1 },
    { day: 12, month: 5, year: 1992, hour: 6, gender: 1 },
    { day: 25, month: 12, year: 1993, hour: 22, gender: -1 },
    { day: 4, month: 2, year: 1978, hour: 4, gender: 1 },
    { day: 15, month: 2, year: 1978, hour: 12, gender: -1 },
    { day: 21, month: 2, year: 1977, hour: 4, gender: 1 },
  ];
  const formSources = rt.loadFormationSources(key);
  const liveBatchBlockedSeen = new Set();
  let fd03GradeBlockerVerified = false;
  let positiveTuHoaFormationSeen = false;
  for (const inp of formationProbeInputs) {
    const chart = rt.castLocalChart(inp).normalizedChart;
    const prep = rt.prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
    const batch = rt.evaluateFormationBatch(
      [...formationsTuHoaIds, ...formationsGradeBlockedOnlyIds],
      prep.handle,
      { sources: formSources },
    );
    for (const r of batch.results) {
      if (formationsTuHoaIds.includes(r.definitionId)) {
        if (r.status === 'APPLIES' || r.status === 'APPLIES_UNDER_CONVENTION') {
          positiveTuHoaFormationSeen = true;
        }
        if (
          r.reasonCodes.includes('BLOCKED_OPERAND:tu_hoa') ||
          (r.blockedOperands ?? []).some((b) => b.operand === 'tu_hoa')
        ) {
          liveBatchBlockedSeen.add(r.definitionId);
        }
      }
      if (
        r.definitionId === 'FD-03' &&
        (r.grades ?? []).some(
          (g) => Array.isArray(g.blockers) && g.blockers.includes('BLOCKED_OPERAND:tu_hoa'),
        )
      ) {
        fd03GradeBlockerVerified = true;
      }
    }
  }

  const out = {
    formationsTrustedTotal: rt.TRUSTED_FORMATION_DEFINITIONS.length,
    formationsTuHoaIds,
    formationsGradeBlockedOnlyIds,
    liveBatchBlockedIds: [...liveBatchBlockedSeen].sort(),
    fd03GradeBlockerVerified,
    positiveTuHoaFormationSeen,
  };
  formationAuditCache.set(key, out);
  return out;
}

export function recomputeNatalTuHoaSensitivity(repoRoot, rt, v3ReleaseDataOverride = null) {
  const v3Doc =
    v3ReleaseDataOverride ??
    JSON.parse(fs.readFileSync(path.join(repoRoot, V3_RELEASE_REL_PATH), 'utf8'));
  const unitMap = scanAllResearchUnitAsts(repoRoot);

  const releasedCanhKyUnitIds = [];
  let releasedCount = 0;
  let withheldCount = 0;
  for (const cand of v3Doc.candidates ?? []) {
    if (cand.publication === 'released') {
      releasedCount += 1;
      if (typeof cand.candidateId === 'string' && cand.candidateId.startsWith('v3u-')) {
        const uid = Buffer.from(cand.candidateId.slice(4), 'base64url').toString('utf8');
        const raw = unitMap.get(uid);
        if (raw) {
          const slots = rt.hoaSlotsUsed(raw.condition, raw.exclusion);
          if (slots.includes('hoa_ky')) releasedCanhKyUnitIds.push(uid);
        }
      }
    } else if (cand.publication === 'withheld') {
      withheldCount += 1;
    }
  }
  releasedCanhKyUnitIds.sort();

  const m3 = rt.loadM3Units(repoRoot);
  let d3OrTuHoaUnitCount = 0;
  const solelyBlockedByD3UnitIds = [];
  const disputedCellConfigs = {
    'Canh:hoa_khoa': { stem: 'Canh', slot: 'hoa_khoa', stars: new Set(['thien_dong', 'thai_am', 'thien_phu']) },
    'Canh:hoa_ky': { stem: 'Canh', slot: 'hoa_ky', stars: new Set(['thien_tuong', 'thien_dong', 'thai_am']) },
    'Tân:hoa_quyen': { stem: 'Tân', slot: 'hoa_quyen', stars: new Set(['thai_duong', 'thien_luong']) },
    'Nhâm:hoa_khoa': { stem: 'Nhâm', slot: 'hoa_khoa', stars: new Set(['thien_phu', 'ta_phu']) },
    'Mậu:hoa_khoa': { stem: 'Mậu', slot: 'hoa_khoa', stars: new Set(['huu_bat', 'thai_duong']) },
    'Quý:hoa_khoa': { stem: 'Quý', slot: 'hoa_khoa', stars: new Set(['thai_am', 'thai_duong']) },
  };
  const countsByDisputedCell = Object.fromEntries(Object.keys(disputedCellConfigs).map((k) => [k, 0]));
  const b3SensitiveSet = new Set();
  const mauQuySensitiveSet = new Set();

  for (const u of m3.units.values()) {
    const slots = rt.hoaSlotsUsed(u.condition, u.exclusion);
    const hasD3Blocker = u.blockers.some((b) => b.includes('D-3') || b.includes('D3'));
    if (hasD3Blocker || slots.length > 0) d3OrTuHoaUnitCount += 1;
    if (u.blockers.length > 0 && u.blockers.every((b) => b.includes('D-3') || b.includes('D3'))) {
      solelyBlockedByD3UnitIds.push(u.unitId);
    }

    const stemsAllowed = allowedStemsOnCondition(u.condition);
    // Non-trivial u.alternatives either preserve non-Canh carrier stars or rewrite MARKER_IN_HOST / HOST_CARRIER
    // to { op: 'unresolved' } guarded by TU_HOA_LEXICAL_HUA_X_OPEN (never adding an executable Canh carrier leaf).
    const leaves = [
      ...collectHoaLeaves(u.condition, rt),
      ...collectHoaLeaves(u.exclusion, rt),
      ...u.readingAlternatives.flatMap((a) =>
        a.tree ? [...collectHoaLeaves(a.tree.condition, rt), ...collectHoaLeaves(a.tree.exclusion, rt)] : [],
      ),
    ];

    for (const [cellKey, cfg] of Object.entries(disputedCellConfigs)) {
      if (stemsAllowed && !stemsAllowed.has(cfg.stem)) continue;
      const hit = leaves.some((l) => l.hoa === cfg.slot && (l.kind === 'marker' || cfg.stars.has(l.star)));
      if (hit) {
        countsByDisputedCell[cellKey] += 1;
        if (cellKey === 'Mậu:hoa_khoa' || cellKey === 'Quý:hoa_khoa') mauQuySensitiveSet.add(u.unitId);
        else b3SensitiveSet.add(u.unitId);
      }
    }
  }
  solelyBlockedByD3UnitIds.sort();

  const formAudit = getCachedFormationsV3Audit(repoRoot, rt);

  const schoolTables = JSON.parse(
    fs.readFileSync(path.join(repoRoot, 'backend/src/knowledge/semantics/profiles/tu-hoa-school-tables.v1.json'), 'utf8'),
  );
  const disagreementStemsEmitted = [];
  for (const stem of schoolTables.stems) {
    const rows = schoolTables.tables.map((t) => t.rows[stem]);
    const hasDiff = [0, 1, 2, 3].some((idx) => new Set(rows.map((r) => r?.[idx])).size > 1);
    if (hasDiff) disagreementStemsEmitted.push(stem);
  }
  disagreementStemsEmitted.sort();

  return {
    v3TotalCandidates: (v3Doc.candidates ?? []).length,
    v3ReleasedCount: releasedCount,
    v3WithheldCount: withheldCount,
    releasedCanhKyUnitIds,
    m3TotalUnits: m3.units.size,
    d3OrTuHoaUnitCount,
    solelyBlockedByD3UnitIds,
    b3DisputedSensitiveCount: b3SensitiveSet.size,
    extendedMauQuySensitiveCount: mauQuySensitiveSet.size,
    countsByDisputedCell,
    ...formAudit,
    disagreementStemsEmitted,
  };
}

export function computeInertThreePlateOverlay(chart, evalResult, focusBranchId, sixtySystems, rt) {
  const daiMod = evalResult.layers
    .find((l) => l.layerId === 'DAI_VAN')
    .candidates.find((c) => c.sourceProfileId === 'P7-C-IZTRO');
  const daiBranchId = daiMod.physicalBranch.index + 1;
  const daiStem = rt.modernMajorStem({ birthYearStemIndex: chart.lunar.canIndex, selectedBranchId: daiBranchId });
  const luuStem = evalResult.view.yearStem;

  const lookupSystem = (branchId) => {
    const pal = chart.palaces.find((p) => p.branchId === branchId);
    const opp = chart.palaces.find((p) => p.branchId === opposite17(branchId));
    const majors = pal.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
    const oppMajors = opp.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId).sort();
    if (majors.length === 0) {
      const bp = branchPairLabel(opp.branchId);
      const sys = sixtySystems.find(
        (s) => s.branchPairVn === bp && JSON.stringify([...s.hostStarIds].sort()) === JSON.stringify(oppMajors),
      );
      return {
        isVcd: true,
        hostStarIds: [],
        borrowedStarIds: oppMajors,
        borrowedFromBranchId: opp.branchId,
        borrowedSystemId: sys ? sys.systemId : null,
      };
    }
    const bp = branchPairLabel(branchId);
    const sys = sixtySystems.find(
      (s) => s.branchPairVn === bp && JSON.stringify([...s.hostStarIds].sort()) === JSON.stringify(majors),
    );
    return {
      isVcd: false,
      hostStarIds: majors,
      oppositeStarIds: oppMajors,
      systemId: sys ? sys.systemId : null,
    };
  };

  const makePlate = (plateId, branchId) => {
    const stemName = rt.modernMajorStem({ birthYearStemIndex: chart.lunar.canIndex, selectedBranchId: branchId });
    const stemIdx = rt.THIEN_CAN.indexOf(stemName);
    const cucNum = computeCucNumber(stemIdx, branchId);
    return {
      plateId,
      branchId,
      branchName: rt.DIA_CHI[branchId],
      palaceStemIndex: stemIdx,
      palaceStemName: stemName,
      plateCucNumber: cucNum,
      plateCucName: rt.CUC_SO_MAP[cucNum],
      sixtySystem: lookupSystem(branchId),
    };
  };

  const menhBranchId = chart.palaces.find((p) => p.functionId === 'menh').branchId;
  const thanBranchId = chart.palaces.find((p) => p.isThan === true).branchId;
  const phucBranchId = chart.palaces.find((p) => p.functionId === 'phuc_duc').branchId;

  const starPalace = new Map();
  for (const p of chart.palaces) {
    for (const s of p.stars) if (s.starId) starPalace.set(s.starId, p);
  }
  const natalLocTonBranch = starPalace.get('loc_ton').branchId;
  const annualLocTonBranch = LOC_TON_BY_STEM[rt.THIEN_CAN.indexOf(luuStem)];
  const annualKinhBranch = fix12(annualLocTonBranch + 1);

  const hoaRecords = [];
  for (const [lname, sIdx] of [
    ['NGUYEN_CUC', chart.lunar.canIndex],
    ['DAI_HAN', rt.THIEN_CAN.indexOf(daiStem)],
    ['LUU_NIEN', rt.THIEN_CAN.indexOf(luuStem)],
  ]) {
    for (const slot of HOA_SLOTS_ORDERED) {
      const sid = rt.tuHoaCarrier('RUNTIME_ENGINE', sIdx, slot);
      hoaRecords.push({ layer: lname, mutagenId: slot, sourceStarId: sid, branchId: starPalace.get(sid).branchId });
    }
  }

  const locCountAt = (b) => {
    let c = hoaRecords.filter((r) => r.mutagenId === 'hoa_loc' && r.branchId === b).length;
    if (natalLocTonBranch === b) c += 1;
    if (annualLocTonBranch === b) c += 1;
    return c;
  };
  const kyAt = (b) =>
    hoaRecords.filter((r) => r.mutagenId === 'hoa_ky' && r.branchId === b).map((r) => `${r.layer}:${r.sourceStarId}`);

  const oppFocus = opposite17(focusBranchId);
  const diepLocCount = locCountAt(focusBranchId);
  const xungLocCount = locCountAt(oppFocus);
  const diepKyCount = kyAt(focusBranchId).length;
  const xungKyCount = kyAt(oppFocus).length;
  const giapKyMinusSources = kyAt(fix12(focusBranchId - 1));
  const giapKyPlusSources = kyAt(fix12(focusBranchId + 1));
  const songKyGiap = giapKyMinusSources.length > 0 && giapKyPlusSources.length > 0;

  const rel = rt.branchIndexRelations(focusBranchId);
  const triad = [focusBranchId, ...rel.tamHop].sort((a, b) => a - b);
  const latentSatStarsInTriad = [];
  for (const b of triad) {
    const p = chart.palaces.find((x) => x.branchId === b);
    for (const sid of SAT_STAR_IDS) {
      if (p.stars.some((s) => s.starId === sid)) latentSatStarsInTriad.push({ branchId: b, starId: sid });
    }
  }
  const latentSatTriggered = diepKyCount + xungKyCount >= 2 && latentSatStarsInTriad.length > 0;

  const tuongBranch = starPalace.get('thien_tuong').branchId;
  const minus1 = fix12(tuongBranch - 1);
  const plus1 = fix12(tuongBranch + 1);
  const cuAtMinus = starPalace.get('cu_mon').branchId === minus1 && starPalace.get('thien_luong').branchId === plus1;
  const cuAtPlus = starPalace.get('cu_mon').branchId === plus1 && starPalace.get('thien_luong').branchId === minus1;
  const hasCuLuongFlank = cuAtMinus || cuAtPlus;
  const natalKinh = starPalace.get('kinh_duong').branchId;
  const natalHinh = starPalace.get('thien_hinh').branchId;
  const hinhAt = (b) => natalKinh === b || annualKinhBranch === b || natalHinh === b;
  const hinhAtMinus1 = hinhAt(minus1);
  const hinhAtPlus1 = hinhAt(plus1);
  const kyAtMinus1 = kyAt(minus1);
  const kyAtPlus1 = kyAt(plus1);
  let hinhKyGiapAnState = 'ABSENT';
  if (hasCuLuongFlank) {
    const triggered =
      (kyAtMinus1.length > 0 && hinhAtPlus1) ||
      (kyAtPlus1.length > 0 && hinhAtMinus1) ||
      (kyAtMinus1.length > 0 && kyAtPlus1.length > 0 && (hinhAtMinus1 || hinhAtPlus1));
    if (triggered) hinhKyGiapAnState = 'TRIGGERED';
    else if (kyAtMinus1.length > 0 || kyAtPlus1.length > 0) hinhKyGiapAnState = 'DORMANT';
  }

  const cuBranch = cuAtMinus ? minus1 : plus1;
  const locAtCu = hoaRecords
    .filter((r) => r.mutagenId === 'hoa_loc' && r.branchId === cuBranch)
    .map((r) => `${r.layer}:${r.sourceStarId}`);
  const locTonAtCu = natalLocTonBranch === cuBranch || annualLocTonBranch === cuBranch;
  const kinhInsideTuong = natalKinh === tuongBranch || annualKinhBranch === tuongBranch;
  let taiAmGiapAnState = 'ABSENT';
  if (hasCuLuongFlank) {
    if (locAtCu.length > 0 && kinhInsideTuong) taiAmGiapAnState = 'TRIGGERED_WITH_KINH_INSIDE_SEAL';
    else if (locAtCu.length > 0) taiAmGiapAnState = 'TRIGGERED_CLEAN_HOA_LOC';
    else if (locTonAtCu && kinhInsideTuong) taiAmGiapAnState = 'LOC_TON_AT_CU_MON_PULLS_KINH_INSIDE_TUONG';
  }

  const daiMenhPalace = chart.palaces.find((p) => p.branchId === daiBranchId);
  const daiMenhIsVcd = !daiMenhPalace.stars.some((s) => s.category === 'chinh_tinh');
  const daiTriad = [daiBranchId, ...rt.branchIndexRelations(daiBranchId).tamHop].sort((a, b) => a - b);
  const reborrowedWingBranches = [];
  for (const b of daiTriad) {
    const p = chart.palaces.find((x) => x.branchId === b);
    if (!p.stars.some((s) => s.category === 'chinh_tinh')) reborrowedWingBranches.push(b);
  }

  return {
    threePlates: {
      THIEN_BAN: makePlate('THIEN_BAN', menhBranchId),
      DIA_BAN: makePlate('DIA_BAN', thanBranchId),
      NHAN_BAN: makePlate('NHAN_BAN', phucBranchId),
    },
    daiHanContext: {
      nominalAge: daiMod.nominalAge,
      branchId: daiBranchId,
      branchName: rt.DIA_CHI[daiBranchId],
      decadeStem: daiStem,
      sixtySystem: lookupSystem(daiBranchId),
    },
    structuralFlags: {
      diepLocCount,
      xungLocCount,
      diepKyCount,
      xungKyCount,
      songKyGiap,
      giapKyMinusSources,
      giapKyPlusSources,
      latentSatTriggered,
      latentSatCountInTriad: latentSatStarsInTriad.length,
      hinhKyGiapAnState,
      taiAmGiapAnState,
      daiMenhIsVcd,
      reborrowedWingBranches,
    },
  };
}

const publishedAuthCache = new Map();
function getCachedPublishedAuthority(root, rt) {
  const key = path.resolve(root);
  if (!publishedAuthCache.has(key)) {
    publishedAuthCache.set(key, rt.loadPublishedDomainAuthority({ root: key }));
  }
  return publishedAuthCache.get(key);
}

export const BASELINE_TEMPORAL_CONVENTION_METADATA_OVERRIDES = Object.freeze({
  DAI_VAN_CLASSICAL_QUANSHU: Object.freeze({
    decisionRefs: Object.freeze(['D-7', 'docs/engineering/time/CLASSICAL_DAI_HAN_V1.md']),
    school: 'Toàn Thư (Minh/Thanh), start age classical-implied',
  }),
  LUU_THAI_TUE_QUANSHU_YEAR_BRANCH: Object.freeze({
    decisionRefs: Object.freeze(['D-7', 'E-A9-04', 'P7-T01']),
  }),
  DAI_VAN_TU_HOA_MODERN_IZTRO: Object.freeze({
    decisionRefs: Object.freeze(['D-7', 'docs/tuvi/INTERPRETATION_TEMPORAL_CONTEXT_V1.md']),
  }),
  ANNUAL_TU_HOA: Object.freeze({
    decisionRefs: Object.freeze(['TC-45', 'U-01']),
  }),
});

export function matchesExpectedTemporalEvaluationId(ev, expectedEvaluationId) {
  if (!isPlainObject(ev) || !isNonEmptyString(ev.evaluationId) || !isNonEmptyString(expectedEvaluationId)) {
    return false;
  }
  const { evaluationId, ...liveContent } = ev;
  const liveExpectedId = `temporal-evaluation:${sha256Canonical(liveContent)}`;
  if (evaluationId !== liveExpectedId) {
    return false;
  }
  if (expectedEvaluationId === evaluationId) {
    return true;
  }
  if (!Array.isArray(liveContent.conventions)) {
    return false;
  }
  const baselineConventions = liveContent.conventions.map((c) => {
    const override = BASELINE_TEMPORAL_CONVENTION_METADATA_OVERRIDES[c?.id];
    if (!override) return c;
    return {
      ...c,
      ...override,
    };
  });
  const baselineId = `temporal-evaluation:${sha256Canonical({ ...liveContent, conventions: baselineConventions })}`;
  return expectedEvaluationId === baselineId;
}

// ===============================================================================================================
// Master Validator Entry
// ===============================================================================================================
export async function validateLayer3TuHoaPhiTinhVectors({
  repoRoot = DEFAULT_ROOT,
  tuhoaData = null,
  threePlateData = null,
  readmeText = null,
  v3ReleaseData = null,
} = {}) {
  const errors = [];
  const root = path.resolve(repoRoot);
  const rt = await loadLiveB3Runtime(root);

  // Self-check validator & test script LF cleanliness when present on disk.
  for (const selfRel of [SELF_VALIDATOR_PATH, SELF_TEST_PATH]) {
    const abs = path.join(root, selfRel);
    if (fs.existsSync(abs)) {
      checkFileCleanliness(fs.readFileSync(abs, 'utf8'), selfRel, errors);
    }
  }

  let tuhoaDoc = tuhoaData;
  if (tuhoaDoc === null) {
    const abs = path.join(root, TUHOA_VECTORS_PATH);
    if (!fs.existsSync(abs)) return { valid: false, errors: [`Missing ${TUHOA_VECTORS_PATH}`], summary: null };
    const raw = fs.readFileSync(abs, 'utf8');
    checkFileCleanliness(raw, TUHOA_VECTORS_PATH, errors);
    try {
      tuhoaDoc = JSON.parse(raw);
    } catch (err) {
      return { valid: false, errors: [`Invalid JSON in ${TUHOA_VECTORS_PATH}: ${err.message}`], summary: null };
    }
  }

  let threePlateDoc = threePlateData;
  if (threePlateDoc === null) {
    const abs = path.join(root, THREE_PLATE_VECTORS_PATH);
    if (!fs.existsSync(abs)) return { valid: false, errors: [`Missing ${THREE_PLATE_VECTORS_PATH}`], summary: null };
    const raw = fs.readFileSync(abs, 'utf8');
    checkFileCleanliness(raw, THREE_PLATE_VECTORS_PATH, errors);
    try {
      threePlateDoc = JSON.parse(raw);
    } catch (err) {
      return { valid: false, errors: [`Invalid JSON in ${THREE_PLATE_VECTORS_PATH}: ${err.message}`], summary: null };
    }
  }

  let readme = readmeText;
  if (readme === null) {
    const abs = path.join(root, README_PATH);
    if (!fs.existsSync(abs)) return { valid: false, errors: [`Missing ${README_PATH}`], summary: null };
    readme = fs.readFileSync(abs, 'utf8');
  }

  validateTopDocument(tuhoaDoc, 'tuhoaVectors', EXPECTED_TUHOA_SCHEMA, rt, root, errors);
  validateTopDocument(threePlateDoc, 'threePlateVectors', EXPECTED_THREE_PLATE_SCHEMA, rt, root, errors);
  const readmeCheck = validateReadmeContent(readme, { repoRoot: root, readmePath: README_PATH });
  errors.push(...readmeCheck.errors);

  // -------------------------------------------------------------------------------------------------------------
  // 1. Validate W3-S07 Natal Tứ Hóa 40-cell × 8-profile audit, cross-layer sensitivity, and 8 D-3 vectors
  // -------------------------------------------------------------------------------------------------------------
  const s07 = tuhoaDoc?.natalTuHoaEightProfileAudit;
  const rtParity = rt.verifyRuntimeEngineProfile();
  if (!rtParity.ok || rtParity.mismatches.length > 0) {
    errors.push(`Live verifyRuntimeEngineProfile failed: ${rtParity.mismatches.join('; ')}`);
  }
  const profId = rt.profileSetIdentity();
  if (profId.profileSetSha256 !== EXPECTED_PROFILE_SET_SHA256 || s07?.committedProfileSet?.profileSetSha256 !== profId.profileSetSha256) {
    errors.push(`profileSetSha256 mismatch: expected ${EXPECTED_PROFILE_SET_SHA256}, got ${s07?.committedProfileSet?.profileSetSha256}`);
  }
  if (!Array.isArray(s07?.comparativeProfiles) || s07.comparativeProfiles.length !== 8) {
    errors.push('natalTuHoaEightProfileAudit.comparativeProfiles must list 8 comparative profiles');
  }

  const fortyCells = s07?.fortyCellMatrix;
  let verifiedTuHoaCells = 0;
  if (!Array.isArray(fortyCells) || fortyCells.length !== 40) {
    errors.push('natalTuHoaEightProfileAudit.fortyCellMatrix must contain 40 cells');
  } else {
    let b3DisputedFound = 0;
    for (let stemIdx = 0; stemIdx < 10; stemIdx++) {
      for (const slot of HOA_SLOTS_ORDERED) {
        const cellKey = `${rt.THIEN_CAN[stemIdx]}:${slot}`;
        const cell = fortyCells.find((c) => c.cellKey === cellKey);
        if (!cell) {
          errors.push(`fortyCellMatrix missing cell ${cellKey}`);
          continue;
        }
        const liveByProf = rt.carriersByProfile(stemIdx, slot);
        const liveAgree = new Set(Object.values(liveByProf)).size === 1;
        if (!liveAgree) b3DisputedFound += 1;
        if (
          cell.b3CommittedAgree !== liveAgree ||
          cell.b3Carriers?.mingW1 !== liveByProf['quanshu-ming-w1-ai'] ||
          cell.b3Carriers?.qingWs2 !== liveByProf['quanshu-qing-ws2'] ||
          cell.b3Carriers?.t1TanBien !== liveByProf['t1-tan-bien-8-23'] ||
          cell.b3Carriers?.runtimeEngine !== liveByProf.RUNTIME_ENGINE
        ) {
          errors.push(`fortyCellMatrix live B3 carrier mismatch at ${cellKey}`);
          continue;
        }
        if (cellKey === 'Ất:hoa_khoa' && cell.b3Carriers?.runtimeEngine !== 'tu_vi') {
          errors.push('Ất:hoa_khoa must be unanimous tu_vi');
        }
        for (const tcKey of ['trungChauVdc', 'trungChauLbt']) {
          const tcVal = cell.comparativeCarriers?.[tcKey];
          const okVal =
            tcVal === 'UNRESOLVED_OR_GATED' ||
            (Array.isArray(tcVal) && tcVal.length > 0 && tcVal.every((s) => isNonEmptyString(s)));
          if (!okVal) {
            errors.push(`fortyCellMatrix ${cellKey}.comparativeCarriers.${tcKey} must be a non-empty array or "UNRESOLVED_OR_GATED"`);
          }
        }
        verifiedTuHoaCells += 1;
      }
    }
    if (b3DisputedFound !== 4 || s07?.disputedCellsSummary?.b3CommittedDisputedCount !== 4 || s07?.disputedCellsSummary?.extendedComparativeDisputedCount !== 6) {
      errors.push('disputedCellsSummary must record 4 committed B3 disputes and 6 extended comparative disputes');
    }
  }

  const liveSens = recomputeNatalTuHoaSensitivity(root, rt, v3ReleaseData);
  const sens = s07?.crossLayerSensitivity;
  const v3Art = sens?.v3ReleaseArtifact;
  if (
    !sens ||
    !isPlainObject(v3Art) ||
    !Number.isInteger(v3Art.totalCandidates) ||
    !Number.isInteger(v3Art.releasedCount) ||
    !Number.isInteger(v3Art.withheldCount) ||
    v3Art.releasedCount + v3Art.withheldCount !== v3Art.totalCandidates ||
    liveSens.v3ReleasedCount + liveSens.v3WithheldCount !== liveSens.v3TotalCandidates ||
    liveSens.v3TotalCandidates < v3Art.totalCandidates ||
    liveSens.v3ReleasedCount < v3Art.releasedCount ||
    v3Art.canhHoaKySensitiveReleasedCount !== liveSens.releasedCanhKyUnitIds.length ||
    !isDeepStrictEqual(v3Art.canhHoaKySensitiveReleasedUnitIds, liveSens.releasedCanhKyUnitIds)
  ) {
    errors.push(
      `v3-release.v1.json Canh:hoa_ky sensitivity mismatch: artifact expects ${JSON.stringify(
        sens?.v3ReleaseArtifact?.canhHoaKySensitiveReleasedCount,
      )} (${JSON.stringify(sens?.v3ReleaseArtifact?.canhHoaKySensitiveReleasedUnitIds)}), live computed ${
        liveSens.releasedCanhKyUnitIds.length
      } (${JSON.stringify(liveSens.releasedCanhKyUnitIds)})`,
    );
  }
  if (
    !sens?.m3MenhUnits ||
    sens.m3MenhUnits.totalUnits !== liveSens.m3TotalUnits ||
    sens.m3MenhUnits.d3OrTuHoaUnitCount !== liveSens.d3OrTuHoaUnitCount ||
    !isDeepStrictEqual(sens.m3MenhUnits.solelyBlockedByD3UnitIds, liveSens.solelyBlockedByD3UnitIds) ||
    sens.m3MenhUnits.b3DisputedSensitiveCount !== liveSens.b3DisputedSensitiveCount ||
    sens.m3MenhUnits.extendedMauQuySensitiveCount !== liveSens.extendedMauQuySensitiveCount ||
    !isDeepStrictEqual(sens.m3MenhUnits.countsByDisputedCell, liveSens.countsByDisputedCell)
  ) {
    errors.push('M3 Menh units D-3 sensitivity counts do not match live m3Units.js');
  }
  if (
    sens?.formationsV3Audit?.trustedTotal !== liveSens.formationsTrustedTotal ||
    !Array.isArray(sens?.formationsV3Audit?.tuHoaBlockedDefinitionIds) ||
    sens.formationsV3Audit.tuHoaBlockedDefinitionIds.length === 0 ||
    liveSens.formationsTuHoaIds.length !== 5 ||
    !isDeepStrictEqual(sens?.formationsV3Audit?.tuHoaBlockedDefinitionIds, liveSens.formationsTuHoaIds) ||
    !isDeepStrictEqual(liveSens.liveBatchBlockedIds, liveSens.formationsTuHoaIds) ||
    liveSens.positiveTuHoaFormationSeen !== false ||
    !isDeepStrictEqual(sens?.formationsV3Audit?.gradeBlockedOnlyIds, liveSens.formationsGradeBlockedOnlyIds) ||
    liveSens.fd03GradeBlockerVerified !== true ||
    !isDeepStrictEqual(sens?.temporalEvaluationAudit?.disagreementStemsEmitted, liveSens.disagreementStemsEmitted) ||
    !isDeepStrictEqual(sens?.temporalEvaluationAudit?.silentExtendedDisputeStems, ['Mậu', 'Quý'])
  ) {
    errors.push('formationsV3 (readings/grades/evaluateFormationBatch) or temporalEvaluation tableVariance audit mismatch');
  }

  // Execute all 8 INERT D-3 test vectors live against createD3Hook!
  const d3Vecs = s07?.inertD3TestVectors ?? [];
  if (d3Vecs.length !== 8) {
    errors.push(`Expected 8 inertD3TestVectors, got ${d3Vecs.length}`);
  } else {
    for (const vec of d3Vecs) {
      if (vec.vectorId === 'TV-D3-08-UNASSIGNED-AND-GUARDS') {
        const unass = rt.unassignedCellGuard({ stemIndex: -1, slot: 'hoa_loc' });
        const decRes = rt.createD3Hook('RUNTIME_ENGINE', { layer: 'DECADE' })(
          { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
          'condition',
          '$',
          { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'MATCH' }) },
        );
        const unkRes = rt.createD3Hook('RUNTIME_ENGINE', { layer: 'NATAL' })(
          { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
          'condition',
          '$',
          { natal: { canIndex: null }, evalLeaf: () => ({ status: 'MATCH' }) },
        );
        const guardReasons = rt.hoaGuardReasons(
          { condition: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' }, exclusion: null },
          { huaX: true, generic: true, temporal: true },
        );
        if (
          unass.reason !== vec.expectedGuards?.unassignedReason ||
          decRes.detail?.reasons?.[0] !== vec.expectedGuards?.decadalReason ||
          unkRes.detail?.reasons?.[0] !== vec.expectedGuards?.unknownStemReason ||
          !isDeepStrictEqual(guardReasons, vec.expectedGuards?.lexicalAndHuaXGuardReasons)
        ) {
          errors.push('TV-D3-08-UNASSIGNED-AND-GUARDS live guard execution mismatch');
        }
        continue;
      }
      const presentSet = new Set(vec.input.stars ?? []);
      const statuses = new Set();
      for (const pid of rt.TU_HOA_PROFILE_IDS) {
        const hook = rt.createD3Hook(pid, { layer: vec.input.layer });
        const out = hook(vec.input.leaf, 'condition', '$', {
          natal: { canIndex: vec.input.stemIndex },
          evalLeaf: (n) => ({ status: presentSet.has(n.starId) ? 'MATCH' : 'NO_MATCH' }),
        });
        statuses.add(out.status);
        if (vec.expectedPerProfileStatus?.[pid] !== out.status) {
          errors.push(`${vec.vectorId} profile ${pid} expected ${vec.expectedPerProfileStatus?.[pid]}, got ${out.status}`);
        }
      }
      const merged = statuses.size === 1 ? [...statuses][0] : 'UNRESOLVED';
      if (merged !== vec.expectedMergedResult) {
        errors.push(`${vec.vectorId} expected mergedResult=${vec.expectedMergedResult}, got ${merged}`);
      }
    }
  }

  // -------------------------------------------------------------------------------------------------------------
  // 2. Validate W3-S09 Bắc Phái Lai Nhân Cung (120 states), Palace Taxonomies, 10 Real Charts (960 edges), & NEG-L3-01..08
  // -------------------------------------------------------------------------------------------------------------
  const s09 = tuhoaDoc?.bacPhaiPhiTinhExecutableVectors;
  const palTax = s09?.palaceStructuralTaxonomies?.palaceCatalogMapping ?? [];
  if (palTax.length !== 12) {
    errors.push('palaceStructuralTaxonomies.palaceCatalogMapping must contain 12 palaces');
  } else {
    for (let i = 0; i < 12; i++) {
      const expectedFn = rt.PALACE_FUNCTION_ORDER[i];
      const entry = palTax[i];
      const expectedCw6 = rt.PALACE_FUNCTION_ORDER[(i + 5) % 12];
      const expectedCcw6 = rt.PALACE_FUNCTION_ORDER[(i + 7) % 12];
      if (
        !entry ||
        entry.functionId !== expectedFn ||
        entry.forwardIndex !== i ||
        entry.isTuChinhVi !== TU_CHINH_VI_SET.has(expectedFn) ||
        entry.nhatLucCongTongPartners?.clockwise6thFunctionId !== expectedCw6 ||
        entry.nhatLucCongTongPartners?.counterClockwise6thFunctionId !== expectedCcw6
      ) {
        errors.push(`palaceStructuralTaxonomies mismatch at index ${i} (${expectedFn})`);
      }
    }
  }

  let laiNhanStatesVerified = 0;
  const stemVecs = s09?.laiNhanUniquenessAndCollisionVectors?.tenStemVectors ?? [];
  if (stemVecs.length !== 10) {
    errors.push('laiNhanUniquenessAndCollisionVectors.tenStemVectors must contain 10 stem entries');
  } else {
    for (let can = 0; can < 10; can++) {
      const sv = stemVecs.find((r) => r.stemIndex === can);
      if (!sv) {
        errors.push(`Missing tenStemVectors entry for stemIndex=${can}`);
        continue;
      }
      if (sv.laiNhanBranchId < 3 || sv.laiNhanBranchId > 12) {
        errors.push(`Invalid Lai Nhan branch ${sv.laiNhanBranchId} at stemIndex=${can}: Ty(1) and Suu(2) are forbidden`);
      }
      for (let menhBranch = 1; menhBranch <= 12; menhBranch++) {
        const syntheticPalaces = Array.from({ length: 12 }, (_, idx) => {
          const b = idx + 1;
          const fwd = (((b - menhBranch) % 12) + 12) % 12;
          return { branchId: b, functionId: rt.PALACE_FUNCTION_ORDER[fwd] };
        });
        const res = resolvePalaceStemsAndLaiNhan(can, { menhBranchId: menhBranch, palaces: syntheticPalaces }, {}, rt);
        if (
          !res.ok ||
          res.laiNhanBranchId !== EXPECTED_LAI_NHAN_BRANCH_BY_STEM[can] ||
          res.laiNhanBranchId < 3 ||
          res.laiNhanBranchId > 12 ||
          res.canonicalDanToHoiHits.length !== 1
        ) {
          errors.push(`120-state Lai Nhan uniqueness failed at stem=${can}, menh=${menhBranch}`);
        } else {
          laiNhanStatesVerified += 1;
        }
        if (menhBranch === 3) {
          if (
            sv.laiNhanBranchId !== res.laiNhanBranchId ||
            sv.canDanIndex !== res.canDanIndex ||
            !isDeepStrictEqual(sv.naive12BranchHits, res.naive12BranchHits)
          ) {
            errors.push(`tenStemVectors mismatch at stemIndex=${can}`);
          }
          if (can === 7 && !isDeepStrictEqual(sv.naive12BranchHits, [2, 4])) {
            errors.push(`Tan naive12BranchHits must record collision [2, 4], got ${JSON.stringify(sv.naive12BranchHits)}`);
          }
          if (can === 8 && !isDeepStrictEqual(sv.naive12BranchHits, [1, 3])) {
            errors.push(`Nham naive12BranchHits must record collision [1, 3], got ${JSON.stringify(sv.naive12BranchHits)}`);
          }
        }
      }
    }
  }

  let phiHoaEdgesVerified = 0;
  const realCharts = s09?.phiHoaRealChartVectors ?? [];
  const castById = new Map();
  if (realCharts.length !== 10) {
    errors.push(`Expected 10 phiHoaRealChartVectors, got ${realCharts.length}`);
  } else {
    for (const rc of realCharts) {
      const chart = rt.castLocalChart(rc.birthInput).normalizedChart;
      castById.set(rc.chartId, chart);
      const digest = rt.chartDigest(chart);
      if (digest !== rc.chartDigest) {
        errors.push(`phiHoaRealChartVectors ${rc.chartId} chartDigest mismatch`);
      }
      const ln = resolvePalaceStemsAndLaiNhan(chart.lunar.canIndex, chart, {}, rt);
      if (
        ln.laiNhanBranchId !== rc.laiNhanExpected?.branchId ||
        ln.laiNhanFunctionId !== rc.laiNhanExpected?.functionId ||
        ln.laiNhanClassification !== rc.laiNhanExpected?.classification
      ) {
        errors.push(`phiHoaRealChartVectors ${rc.chartId} Lai Nhan mismatch`);
      }

      const gKham = computePalacePhiHoaGraph(
        chart,
        'RUNTIME_ENGINE',
        { schoolMode: 'BAC_PHAI_KHAM_THIEN', starScopeMode: 'BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET' },
        rt,
      );
      const gFull = computePalacePhiHoaGraph(
        chart,
        'RUNTIME_ENGINE',
        { schoolMode: 'BAC_PHAI_PHI_TINH_LAI', starScopeMode: 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX' },
        rt,
      );
      phiHoaEdgesVerified += gKham.edges.length + gFull.edges.length;

      if (
        gKham.edgesSha256 !== rc.khamThien18Expected?.edgesSha256 ||
        gKham.boardFilterStats.retainedStarCount !== rc.khamThien18Expected?.retainedStarCount ||
        gKham.boardFilterStats.strippedAuxStarCount !== rc.khamThien18Expected?.strippedAuxStarCount ||
        gKham.edgeStats.resolvedEdgeCount !== 48
      ) {
        errors.push(`phiHoaRealChartVectors ${rc.chartId} Kham Thien 18-star graph mismatch`);
      }
      if (
        gFull.edgesSha256 !== rc.phiTinhFullExpected?.edgesSha256 ||
        gFull.boardFilterStats.strippedAuxStarCount !== 0 ||
        gFull.edgeStats.resolvedEdgeCount !== 48
      ) {
        errors.push(`phiHoaRealChartVectors ${rc.chartId} Phi Tinh full graph mismatch`);
      }

      const det = detectPhiHoaDetectors(gKham);
      const liveHighlights = det.locTuyKyTau.filter(
        (x) => x.returnsToOrigin || x.hitsOppositeOfOrigin || x.convergesWithOriginLoc || x.kyDestSelfLocXuat,
      );
      const expDet = rc.detectorsExpected;
      if (
        !expDet ||
        det.lyTamCount !== expDet.lyTamCount ||
        det.huongTamCount !== expDet.huongTamCount ||
        det.renhuai123OmittedHuongTamCount !== expDet.renhuai123OmittedHuongTamCount ||
        det.renhuai123OmittedHuongTamCount < 1 ||
        !isDeepStrictEqual(det.lyTamCompact, expDet.lyTamEdges) ||
        !isDeepStrictEqual(det.huongTamCompact, expDet.huongTamEdges) ||
        !isDeepStrictEqual(det.locXuatCompact, expDet.locXuatEdges) ||
        det.phiNhapBatXuatCount !== expDet.phiNhapBatXuatCount ||
        det.phiNhapDischargedCount !== expDet.phiNhapDischargedCount ||
        det.maxKyChuyenKyHops !== expDet.maxKyChuyenKyHops ||
        !isDeepStrictEqual(det.distinctKyCycles, expDet.kyDistinctCycles) ||
        !isDeepStrictEqual(liveHighlights, expDet.locTuyKyTauHighlights)
      ) {
        errors.push(`phiHoaRealChartVectors ${rc.chartId} detectors (Ly Tam / Huong Tam / Ky Chuyen Ky / Loc Tuy Ky Tau) mismatch`);
      }
    }
  }

  // Sub-mode isolation, dispute halting, and synthetic 12-cycle checks
  const iso = s09?.subModeAndDisputeIsolationVectors;
  const giapChart = castById.get('giap_1984');
  const canhChart = castById.get('canh_1990');
  if (!iso || !giapChart || !canhChart) {
    errors.push('Missing subModeAndDisputeIsolationVectors or reference charts giap_1984 / canh_1990');
  } else {
    const locTonCustom = { Giáp: ['loc_ton', 'pha_quan', 'vu_khuc', 'thai_duong'] };
    const non18 = computePalacePhiHoaGraph(
      giapChart,
      'RUNTIME_ENGINE',
      { schoolMode: 'BAC_PHAI_KHAM_THIEN', customProfileRows: locTonCustom },
      rt,
    );
    const fullPass = computePalacePhiHoaGraph(
      giapChart,
      'RUNTIME_ENGINE',
      { schoolMode: 'BAC_PHAI_PHI_TINH_LAI', customProfileRows: locTonCustom },
      rt,
    );
    const missVu = computePalacePhiHoaGraph(
      giapChart,
      'RUNTIME_ENGINE',
      { schoolMode: 'BAC_PHAI_KHAM_THIEN', omitStarIds: ['vu_khuc'] },
      rt,
    );
    if (
      non18.edgeStats.resolvedEdgeCount !== iso.khamThienNon18CoreFailClosed?.resolvedEdgeCount ||
      non18.edges.filter((e) => e.edgeStatus === 'UNMAPPED_IN_KHAM_THIEN_CORE').length !==
        iso.khamThienNon18CoreFailClosed?.unmappedCount ||
      fullPass.edgeStats.resolvedEdgeCount !== iso.phiTinhTamHopFullMajorAuxPass?.resolvedEdgeCount ||
      missVu.edges.filter((e) => e.edgeStatus === 'STAR_ABSENT_IN_CHART').length !==
        iso.missingStarInChartFailClosed?.absentEdgeCount
    ) {
      errors.push('subModeAndDisputeIsolationVectors star-scope isolation check failed');
    }

    const gMing = computePalacePhiHoaGraph(canhChart, 'quanshu-ming-w1-ai', { schoolMode: 'BAC_PHAI_KHAM_THIEN' }, rt);
    const gT1 = computePalacePhiHoaGraph(canhChart, 't1-tan-bien-8-23', { schoolMode: 'BAC_PHAI_KHAM_THIEN' }, rt);
    const gRt = computePalacePhiHoaGraph(canhChart, 'RUNTIME_ENGINE', { schoolMode: 'BAC_PHAI_KHAM_THIEN' }, rt);
    const gStrict = computePalacePhiHoaGraph(
      canhChart,
      'RUNTIME_ENGINE',
      { schoolMode: 'BAC_PHAI_KHAM_THIEN', strictDisputeMode: true },
      rt,
    );
    const rtCanhKy = gRt.edges.find((e) => e.sourceBranchId === 5 && e.hoaType === 'KY');
    const w1CanhKy = gMing.edges.find((e) => e.sourceBranchId === 5 && e.hoaType === 'KY');
    const rtTanQuyen = gRt.edges.find((e) => e.sourceBranchId === 6 && e.hoaType === 'QUYEN');
    const t1TanQuyen = gT1.edges.find((e) => e.sourceBranchId === 6 && e.hoaType === 'QUYEN');
    const strictKyFrom5 = traceKyChuyenKyFromEdges(gStrict.edges, 5, 12);
    const disp = iso.canh1990StemDisputeVector;
    if (
      !disp ||
      rtCanhKy?.targetFunction !== disp.runtimeCanhKyTargetFunction ||
      w1CanhKy?.targetFunction !== disp.mingW1CanhKyTargetFunction ||
      rtTanQuyen?.targetFunction !== disp.runtimeTanQuyenTargetFunction ||
      t1TanQuyen?.targetFunction !== disp.t1TanQuyenTargetFunction ||
      gStrict.edgeStats.failedClosedEdgeCount !== disp.strictDisputeFailedEdgeCount ||
      strictKyFrom5.terminationReason !== disp.strictKyFromBranch5Termination
    ) {
      errors.push('canh1990StemDisputeVector live recomputation mismatch');
    }

    const syn12Edges = Array.from({ length: 12 }, (_, idx) => ({
      sourceBranchId: idx + 1,
      hoaType: 'KY',
      starId: 'cu_mon',
      targetBranchId: fix12(idx + 2),
      edgeStatus: 'RESOLVED',
    }));
    const syn12Full = traceKyChuyenKyFromEdges(syn12Edges, 1, 12);
    const syn12Abort = traceKyChuyenKyFromEdges(syn12Edges, 1, 5);
    const cycVec = iso.kyChuyenKyCycleTerminationVectors;
    if (
      !cycVec ||
      syn12Full.hopCount !== cycVec.synthetic12CycleHopCount ||
      syn12Full.terminationReason !== cycVec.synthetic12CycleTermination ||
      syn12Abort.hopCount !== cycVec.synthetic12MaxHop5AbortCount ||
      syn12Abort.terminationReason !== cycVec.synthetic12MaxHop5Termination
    ) {
      errors.push('kyChuyenKyCycleTerminationVectors 12-cycle / maxHops=5 check failed');
    }
  }

  // Re-execute all 8 NEG-L3-01..08 fixtures
  const negFixtures = s09?.negativeContractFixtures ?? [];
  const expectedNegIds = ['NEG-L3-01', 'NEG-L3-02', 'NEG-L3-03', 'NEG-L3-04', 'NEG-L3-05', 'NEG-L3-06', 'NEG-L3-07', 'NEG-L3-08'];
  if (!isDeepStrictEqual(negFixtures.map((f) => f.id), expectedNegIds)) {
    errors.push(`negativeContractFixtures must contain exact IDs ${expectedNegIds.join(', ')}`);
  } else if (giapChart) {
    const n1 = ['DECADE', 'DAI_HAN', 'LUU_NIEN', 'PHI_HOA'].every((layer) => {
      const r = rt.createD3Hook('RUNTIME_ENGINE', { layer })(
        { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
        'condition',
        '$',
        { natal: { canIndex: 0 }, evalLeaf: () => ({ status: 'MATCH' }) },
      );
      return r.status === 'UNRESOLVED' && r.detail?.reasons?.includes('TU_HOA_DECADAL_OUT_OF_SCOPE');
    });
    const n2 = rt.d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', null) === 'NOT_ADOPTED';
    const n3 = [-1, 10, 1.5, 'Giáp', null].every(
      (bad) => resolvePalaceStemsAndLaiNhan(bad, null, {}, rt).reasonCode === 'INVALID_BIRTH_YEAR_STEM',
    );
    const n4 =
      computePalacePhiHoaGraph(giapChart, 'RUNTIME_ENGINE', { schoolMode: 'NAM_PHAI' }, rt).reasonCode ===
        'PHI_HOA_FORBIDDEN_IN_NAM_PHAI_OR_TAM_HOP' &&
      computePalacePhiHoaGraph(giapChart, '', { schoolMode: 'BAC_PHAI_KHAM_THIEN' }, rt).reasonCode ===
        'MISSING_OR_UNKNOWN_EXPLICIT_TU_HOA_PROFILE';
    const n6 =
      computePalacePhiHoaGraph(giapChart, 'RUNTIME_ENGINE', { schoolMode: 'BAC_PHAI_KHAM_THIEN', useBrightness: true }, rt)
        .reasonCode === 'KHAM_THIEN_FORBIDS_TAM_HOP_OVERLAYS' &&
      computePalacePhiHoaGraph(
        giapChart,
        'RUNTIME_ENGINE',
        { schoolMode: 'BAC_PHAI_KHAM_THIEN', starScopeMode: 'PHI_TINH_TAM_HOP_FULL_MAJOR_AUX' },
        rt,
      ).reasonCode === 'ERR_SCHOOL_SUBPROFILE_MIXING_FORBIDDEN';
    const n7 = traceKyChuyenKyFromEdges([], 1, 99).terminationReason === 'INVALID_CYCLE_HOP_LIMIT';
    const n8 =
      resolvePalaceStemsAndLaiNhan(0, giapChart, { activateTemporal: true }, rt).reasonCode ===
        'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY' &&
      computePalacePhiHoaGraph(giapChart, 'RUNTIME_ENGINE', { activateTemporal: true }, rt).reasonCode ===
        'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY';
    if (!n1 || !n2 || !n3 || !n4 || !n6 || !n7 || !n8) {
      errors.push('One or more NEG-L3-01..08 live negative contract checks failed to fail closed');
    }
  }

  // -------------------------------------------------------------------------------------------------------------
  // 3. Validate W3-S08 Part A (DV-1 vs DV-4, startAge, Tràng Sinh), Part B (LN-1..4, TV-3, Đẩu Quân, 9 Lưu Tinh),
  //    and Part C (TC3P-01..14 + d7ConventionAdoption)
  // -------------------------------------------------------------------------------------------------------------
  const partA = threePlateDoc?.partA_daiVanAndTrangSinhVectors;
  const partACharts = partA?.chartVectors ?? [];
  if (partACharts.length !== 9) {
    errors.push(`Expected 9 Part-A chartVectors, got ${partACharts.length}`);
  } else {
    for (const cv of partACharts) {
      const cast = rt.castLocalChart(cv.input);
      const chart = cast.normalizedChart;
      if (rt.chartDigest(chart) !== cv.chartDigest) {
        errors.push(`Part A ${cv.vectorId} chartDigest mismatch`);
      }
      const dv1Cap = rt.classicalMajorCapability(chart, {
        majorPeriod: { profile: rt.CLASSICAL_MAJOR_PROFILE, nominalAge: cv.cucNumber },
        gender: cv.input.gender,
      });
      const dv4Cap = rt.modernMajorCapability(chart, {
        majorPeriod: { profile: rt.MODERN_MAJOR_PROFILE, nominalAge: cv.cucNumber },
        gender: cv.input.gender,
      });
      const dv1ExpectedStatus = cv.k0Comparison?.dv1Status;
      if (dv1Cap.status !== dv1ExpectedStatus) {
        errors.push(`Part A ${cv.vectorId} DV-1 status expected ${dv1ExpectedStatus}, got ${dv1Cap.status}`);
      }
      if (
        dv1Cap.status === 'SUPPORTED_WITH_CONVENTION' &&
        (dv1Cap.branch !== cv.k0Comparison?.dv1BranchName ||
          rt.DIA_CHI.indexOf(dv1Cap.branch) !== cv.k0Comparison?.dv1BranchId ||
          dv1Cap.functionId !== cv.k0Comparison?.dv1NatalFunctionId)
      ) {
        errors.push(`Part A ${cv.vectorId} DV-1 k=0 branch/function mismatch`);
      }
      const dv4Stem = rt.modernMajorStem({ birthYearStemIndex: chart.lunar.canIndex, selectedBranchId: cv.menhBranchId });
      if (
        cv.k0Comparison?.startAge !== cv.cucNumber ||
        cv.k0Comparison?.endAge !== cv.cucNumber + 9 ||
        dv4Cap.status !== cv.k0Comparison?.dv4Status ||
        dv4Cap.branch !== cv.k0Comparison?.dv4BranchName ||
        rt.DIA_CHI.indexOf(dv4Cap.branch) !== cv.k0Comparison?.dv4BranchId ||
        dv4Cap.functionId !== cv.k0Comparison?.dv4NatalFunctionId ||
        dv4Stem !== cv.k0Comparison?.dv4DecadeStem
      ) {
        errors.push(`Part A ${cv.vectorId} DV-4 k=0 branch/stem mismatch`);
      }

      const k4Age = cv.cucNumber + 40;
      const dv1K4 = rt.classicalMajorCapability(chart, {
        majorPeriod: { profile: rt.CLASSICAL_MAJOR_PROFILE, nominalAge: k4Age },
        gender: cv.input.gender,
      });
      const dv4K4 = rt.modernMajorCapability(chart, {
        majorPeriod: { profile: rt.MODERN_MAJOR_PROFILE, nominalAge: k4Age },
        gender: cv.input.gender,
      });
      const dv4K4BranchId = rt.DIA_CHI.indexOf(dv4K4.branch);
      const dv4K4Stem = rt.modernMajorStem({ birthYearStemIndex: chart.lunar.canIndex, selectedBranchId: dv4K4BranchId });
      if (
        cv.k4Comparison?.startAge !== k4Age ||
        cv.k4Comparison?.endAge !== k4Age + 9 ||
        dv1K4.status !== cv.k4Comparison?.dv1Status ||
        (dv1K4.branch ?? null) !== cv.k4Comparison?.dv1BranchName ||
        dv4K4.branch !== cv.k4Comparison?.dv4BranchName ||
        dv4K4Stem !== cv.k4Comparison?.dv4DecadeStem
      ) {
        errors.push(`Part A ${cv.vectorId} k4Comparison mismatch`);
      }

      // Recompute Tràng Sinh 12-palace agreement count (tuviRules/Juan6 vs v1_f0078 L c6 Male-CW/Female-CCW)
      const isDuong = [0, 2, 4, 6, 8].includes(chart.lunar.canIndex);
      const engineCw = (cv.input.gender === 1 && isDuong) || (cv.input.gender === -1 && !isDuong);
      const col6Cw = cv.input.gender === 1;
      const startB = TRANG_SINH_CUC_START[cv.cucNumber];
      const engineMap = {};
      const col6Map = {};
      for (let i = 0; i < 12; i++) {
        engineMap[fix12(engineCw ? startB + i : startB - i)] = TRANG_SINH_LABELS[i];
        col6Map[fix12(col6Cw ? startB + i : startB - i)] = TRANG_SINH_LABELS[i];
      }
      let tsMatches = 0;
      for (let b = 1; b <= 12; b++) if (engineMap[b] === col6Map[b]) tsMatches += 1;
      if (tsMatches !== cv.trangSinhMatchCountOutOf12 || (tsMatches < 12) !== cv.trangSinhContradictsCol6) {
        errors.push(`Part A ${cv.vectorId} Trang Sinh match count expected ${cv.trangSinhMatchCountOutOf12}, got ${tsMatches}`);
      }
    }
  }

  const partB = threePlateDoc?.partB_tieuVanLuuThaiTueAndLuuTinhVectors;
  const subjects = partB?.subjectVectors ?? [];
  let partBViewsVerified = 0;
  if (subjects.length !== 4) {
    errors.push(`Expected 4 Part-B subjectVectors, got ${subjects.length}`);
  } else {
    for (const sub of subjects) {
      const chart = rt.castLocalChart(sub.input).normalizedChart;
      const digest = rt.chartDigest(chart);
      if (digest !== sub.chartDigest) {
        errors.push(`Part B ${sub.subjectId} chartDigest mismatch`);
      }
      const evalNatal = rt.prepareTemporalEvaluationNatal({ input: sub.input, chartDigest: digest, profile: rt.LOCAL_PROFILE });
      const tempNatal = rt.prepareTemporalNatal({ input: sub.input, chartDigest: digest, profile: rt.LOCAL_PROFILE });
      const birthHourBranchId = rt.hourBranchIndex(sub.input.hour);
      const menhBranchId = chart.palaces.find((p) => p.functionId === 'menh').branchId;

      for (const vw of sub.views ?? []) {
        const ev = rt.buildTemporalEvaluation(evalNatal.handle, {
          schemaVersion: 'b3.temporal-evaluation-request/1',
          view: { date: vw.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
          conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
        });
        if (!matchesExpectedTemporalEvaluationId(ev, vw.b3EvaluationId) || rt.datedEventProblems(ev).length > 0) {
          errors.push(`Part B ${sub.subjectId} ${vw.viewId} evaluationId or datedEventProblems mismatch`);
        }
        const ln1 = rt.luuThaiTuePosition(chart, { view: { yearBranch: ev.view.yearBranch } });
        const tv3 = rt.modernMinorCapability(chart, {
          minorPeriod: { profile: rt.MODERN_MINOR_PROFILE, nominalAge: ev.view.nominalAge },
          gender: sub.input.gender,
        });
        const viewChi = rt.DIA_CHI.indexOf(ev.view.yearBranch);
        const viewCan = rt.THIEN_CAN.indexOf(ev.view.yearStem);
        const tv3BranchId = rt.DIA_CHI.indexOf(tv3.branch);
        const dqQuanshu = fix12(viewChi - (chart.lunar.lunarMonth - 1) + (birthHourBranchId - 1));
        const dqT1Natal = fix12(chart.lunar.chiIndex - (chart.lunar.lunarMonth - 1) + (birthHourBranchId - 1));
        const dqT1TieuHan = fix12(tv3BranchId - (chart.lunar.lunarMonth - 1) + (birthHourBranchId - 1));
        const maProposal = rt.buildProposedAnnualMa(tempNatal.handle, {
          schemaVersion: 'b3.temporal-context-request/1',
          periodKind: 'annual_star',
          sourceProfileId: 'tan-bien-annual-ma-working-edition-v1',
          calculationProfileId: 'P7-C-T1-ANNUAL',
          view: { date: vw.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
          conventions: { yearBoundary: 'lunar_new_year' },
        });
        const luuLoc = LOC_TON_BY_STEM[viewCan];
        const thienDucStar = ev.annualStars.find((s) => s.annualStarId === 'thien_duc');
        const nguyetDucStar = ev.annualStars.find((s) => s.annualStarId === 'nguyet_duc');
        const expectedLuuIds = {
          luuThaiTue: viewChi,
          luuTangMon: fix12(viewChi + 2),
          luuBachHo: fix12(viewChi + 8),
          luuThienKhoc: fix12(7 - (viewChi - 1)),
          luuThienHu: fix12(7 + (viewChi - 1)),
          luuLocTon: luuLoc,
          luuKinhDuong: fix12(luuLoc + 1),
          luuDaLa: fix12(luuLoc - 1),
          luuThienMa: maProposal.instance.physicalBranch + 1,
          thienDuc: thienDucStar.branchIndex + 1,
          nguyetDuc: nguyetDucStar.branchIndex + 1,
          luuXuongKhuc: null,
        };
        const dqAllAgree = dqQuanshu === dqT1Natal && dqT1Natal === dqT1TieuHan;
        if (
          ev.view.viewingLunarYear !== vw.viewingLunarYear ||
          ev.view.yearStem !== vw.viewingCanName ||
          ev.view.yearBranch !== vw.viewingChiName ||
          ev.view.nominalAge !== vw.nominalAge ||
          viewChi !== vw.ln1BranchId ||
          ln1.branch !== vw.ln1BranchName ||
          ln1.functionId !== vw.ln1NatalFunctionId ||
          (viewChi === menhBranchId) !== vw.p7T01EmphasisFires ||
          tv3BranchId !== vw.tv3BranchId ||
          tv3.branch !== vw.tv3BranchName ||
          tv3.functionId !== vw.tv3NatalFunctionId ||
          dqQuanshu !== vw.dauQuanBranchIds?.quanshuAnnualThaiTue ||
          dqT1Natal !== vw.dauQuanBranchIds?.t1NatalThaiTue ||
          dqT1TieuHan !== vw.dauQuanBranchIds?.t1TieuHanAnchor ||
          dqAllAgree !== vw.dauQuanBranchIds?.allThreeAgree ||
          !isDeepStrictEqual(expectedLuuIds, vw.t1AnnualLuuBranchIds)
        ) {
          errors.push(`Part B ${sub.subjectId} ${vw.viewId} LN-1 / TV-3 / Dau Quan / 9 Luu Tinh mismatch`);
        }
        partBViewsVerified += 1;
      }
    }
  }

  const tcMatrixDoc = JSON.parse(fs.readFileSync(path.join(root, TRUNG_CHAU_MATRIX_REL_PATH), 'utf8'));
  const sixtySystems = tcMatrixDoc.sixtyStarSystemsDerivation.sixtyStarSystems;
  const tcVectors = threePlateDoc?.partC_trungChauThreePlateGoldenVectors?.vectors ?? [];
  let tc3pVerified = 0;
  if (tcVectors.length !== 14) {
    errors.push(`Expected 14 TC3P golden vectors, got ${tcVectors.length}`);
  } else {
    for (const v of tcVectors) {
      const chart = rt.castLocalChart(v.input).normalizedChart;
      const digest = rt.chartDigest(chart);
      if (digest !== v.chartDigest) {
        errors.push(`${v.vectorId} chartDigest mismatch`);
      }
      const natal = rt.prepareTemporalEvaluationNatal({ input: v.input, chartDigest: digest, profile: rt.LOCAL_PROFILE });
      const ev = rt.buildTemporalEvaluation(natal.handle, {
        schemaVersion: 'b3.temporal-evaluation-request/1',
        view: { date: v.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
        conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
      });
      const liveSignalKinds = ev.signals.map((s) => s.kind);
      const liveTableVar = ev.transformations.map((t) => ({
        transformationId: t.transformationId,
        stem: t.tableVariance?.stem ?? null,
        disagreedSlots: (t.tableVariance?.disagreements ?? []).map((d) => d.slot),
      }));
      if (
        !matchesExpectedTemporalEvaluationId(ev, v.expectedB3TemporalEvaluation?.evaluationId) ||
        ev.publicRelease !== 'WITHHELD' ||
        v.expectedB3TemporalEvaluation?.publicRelease !== 'WITHHELD' ||
        v.expectedB3TemporalEvaluation?.resolvedLayersCount !== 0 ||
        ev.layers.some((l) => l.resolution === 'RESOLVED') ||
        !isDeepStrictEqual(liveSignalKinds, v.expectedB3TemporalEvaluation?.signalKinds) ||
        !isDeepStrictEqual(liveTableVar, v.expectedB3TemporalEvaluation?.tableVarianceDisagreements) ||
        rt.datedEventProblems(ev).length > 0
      ) {
        errors.push(`${v.vectorId} live buildTemporalEvaluation, signalKinds, tableVariance, or WITHHELD gate mismatch`);
      }

      const computedOverlay = computeInertThreePlateOverlay(
        chart,
        ev,
        v.inertThreePlateOverlay?.focusBranchId,
        sixtySystems,
        rt,
      );
      if (
        !isDeepStrictEqual(computedOverlay.threePlates, v.inertThreePlateOverlay?.threePlates) ||
        !isDeepStrictEqual(computedOverlay.daiHanContext, v.inertThreePlateOverlay?.daiHanContext) ||
        !isDeepStrictEqual(computedOverlay.structuralFlags, v.inertThreePlateOverlay?.structuralFlags)
      ) {
        errors.push(`${v.vectorId} live Trung Chau 3-plate / structuralFlags recomputation mismatch`);
      }

      if (v.vectorId === 'TC3P-08') {
        const cleanIn = v.categoryAssertions?.cleanControlInput;
        if (!isPlainObject(cleanIn)) {
          errors.push('TC3P-08 missing categoryAssertions.cleanControlInput');
        } else {
          const cleanChart = rt.castLocalChart(cleanIn).normalizedChart;
          const cleanDigest = rt.chartDigest(cleanChart);
          const cleanNatal = rt.prepareTemporalEvaluationNatal({
            input: cleanIn,
            chartDigest: cleanDigest,
            profile: rt.LOCAL_PROFILE,
          });
          const cleanEv = rt.buildTemporalEvaluation(cleanNatal.handle, {
            schemaVersion: 'b3.temporal-evaluation-request/1',
            view: { date: v.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
            conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
          });
          const cleanFocus = cleanChart.palaces.find((p) => p.stars.some((s) => s.starId === 'thien_tuong')).branchId;
          const cleanOverlay = computeInertThreePlateOverlay(cleanChart, cleanEv, cleanFocus, sixtySystems, rt);
          if (
            computedOverlay.structuralFlags.taiAmGiapAnState !== v.categoryAssertions?.trapState ||
            cleanOverlay.structuralFlags.taiAmGiapAnState !== v.categoryAssertions?.cleanControlState
          ) {
            errors.push('TC3P-08 Tai Am Giap An trap vs clean control verification failed');
          }
        }
      }

      if (v.vectorId === 'TC3P-11') {
        const liveAuth = getCachedPublishedAuthority(root, rt);
        const simAuth = rt.createSimulatedAdoption({ decisions: ['MDC-D7/1#D7-LN1'] });
        const forged = { decisions: new Set(['MDC-D7/1#D7-LN1']), lanes: { 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2' } };
        const probes = [null, undefined, {}, forged, simAuth, liveAuth];
        const allClosed = probes.every((cap) => {
          const eff = rt.d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', cap);
          const evCap = rt.buildTemporalEvaluation(
            natal.handle,
            {
              schemaVersion: 'b3.temporal-evaluation-request/1',
              view: { date: v.viewDate, timezone: 'Asia/Ho_Chi_Minh' },
              conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
            },
            { authority: cap },
          );
          const ltt = evCap.layers.find((l) => l.layerId === 'LUU_THAI_TUE');
          return eff === 'NOT_ADOPTED' && ltt.resolution === 'UNRESOLVED' && evCap.publicRelease === 'WITHHELD';
        });
        if (!allClosed || v.categoryAssertions?.capabilitiesTestedCount !== 6 || v.categoryAssertions?.allNotAdopted !== true) {
          errors.push('TC3P-11 d7ConventionAdoption 6-capability fail-closed verification failed');
        }
      }

      if (v.vectorId === 'TC3P-12') {
        if (rt.TEMPORAL_CONVENTIONS.length !== 20 || v.categoryAssertions?.conventionsCheckedCount !== 20) {
          errors.push('TC3P-12 TEMPORAL_CONVENTIONS 20-entry boundary check failed');
        }
      }

      if (v.vectorId === 'TC3P-14') {
        const evTet = rt.buildTemporalEvaluation(natal.handle, {
          schemaVersion: 'b3.temporal-evaluation-request/1',
          view: { date: { day: 17, month: 2, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' },
          conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
        });
        const ev2117 = rt.buildTemporalEvaluation(natal.handle, {
          schemaVersion: 'b3.temporal-evaluation-request/1',
          view: { date: { day: 1, month: 2, year: 2117 }, timezone: 'Asia/Ho_Chi_Minh' },
          conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
        });
        const ltt2117 = rt.luuThaiTuePosition(chart, {
          view: { date: { day: 1, month: 2, year: 2117 }, timezone: 'Asia/Ho_Chi_Minh' },
          conventions: { yearBoundary: 'lunar_new_year' },
        });
        const syntheticTamper = rt.datedEventProblems({ eventDate: '2026-06-01', claim: 'chắc chắn phát tài' });
        if (
          ev.view.yearBranch !== v.categoryAssertions?.preTetYearBranch ||
          evTet.view.yearBranch !== v.categoryAssertions?.tetDayYearBranch ||
          ltt2117.status !== 'UNRESOLVED' ||
          ev2117.layers.find((l) => l.layerId === 'LUU_THAI_TUE')?.resolution !== 'NOT_EVALUABLE' ||
          syntheticTamper.length < 2
        ) {
          errors.push('TC3P-14 Tet boundary / 2117 uncertainty / datedEventProblems guard check failed');
        }
      }

      tc3pVerified += 1;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    summary: {
      packageId: PACKAGE_ID,
      baselineCommit: tuhoaDoc?.baselineCommit ?? null,
      tuHoaCellsVerified: verifiedTuHoaCells,
      v3CanhHoaKySensitiveReleasedUnits: liveSens.releasedCanhKyUnitIds.length,
      m3D3UnitsVerified: liveSens.d3OrTuHoaUnitCount,
      laiNhanStatesVerified,
      phiHoaEdgesVerified,
      negativeFixturesVerified: negFixtures.length,
      partADaiVanChartsVerified: partACharts.length,
      partBTieuVanViewsVerified: partBViewsVerified,
      tc3pGoldenVectorsVerified: tc3pVerified,
      readmeLinksChecked: readmeCheck.relativeLinksChecked,
      sourceAuthentication: tuhoaDoc?.sourceAuthentication ?? null,
      rights: tuhoaDoc?.rights ?? null,
      editorialRelease: tuhoaDoc?.editorialRelease ?? null,
      temporalActivation: tuhoaDoc?.temporalActivation ?? null,
      expertVerified: tuhoaDoc?.expertVerified ?? null,
      runtimeActivated: tuhoaDoc?.runtimeActivated ?? null,
      proseAllowed: tuhoaDoc?.proseAllowed ?? null,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const result = await validateLayer3TuHoaPhiTinhVectors({ repoRoot: DEFAULT_ROOT });
  if (!result.valid) {
    console.error(`${PACKAGE_ID} validation FAILED:`);
    for (const err of result.errors) console.error(`  - ${err}`);
    process.exitCode = 1;
  } else {
    console.log(JSON.stringify(result.summary, null, 2));
  }
}
