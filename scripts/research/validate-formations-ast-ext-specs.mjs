// Inert AST v3-ext reference evaluator & offline validator for formations-ast-ext-and-executable-specs-v1.
// Read-only research tooling: never mutates backend/**, runtime gates, or editorial publication status.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { register } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');

export const PACKET_REL_DIR = 'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1';
export const README_FILENAME = 'README.md';
export const SPECS_FILENAME = 'ast-v3-ext-executable-specs.json';
export const WITNESSES_FILENAME = 'boundary-negative-witnesses-and-histograms.json';

export const SCHEMA_ID_V3_EXT = 'b3.formations-ast/3-ext';
export const SPEC_ARTIFACT_SCHEMA = 'b3.formations-ast-ext-executable-specs/1';
export const WITNESS_ARTIFACT_SCHEMA = 'b3.formations-ast-ext-witnesses-histograms/1';
export const BASELINE_COMMIT = 'a5fada80d1b47e08e5a7457b9a7d6be8e33381b8';
export const SEXAGENARY_TOTAL_STATES = 518400;

export const EXT_EXTENSION_IDS = Object.freeze([
  'EXT-01-than_anchor',
  'EXT-02-sole_major',
  'EXT-03-co_host_any_palace',
  'EXT-04-birth_stem',
  'EXT-05-birth_time',
  'EXT-06-gender',
  'EXT-07-relative_offset_branch',
  'EXT-08-tu_hoa_on_star',
  'EXT-09-palace_co_residence',
  'EXT-10-temporal_limit'
]);

export const EXPECTED_55_DISPOSITIONS = Object.freeze({
  SAFE_PURE_GEOMETRY_NOW: 7,
  SAFE_GATED_ON_EXISTING_CONTRACT: 9,
  DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE: 24,
  TEMPORAL_GATED_ON_D7: 8,
  UNSUPPORTED_OR_DEPRECATE: 4,
  ASTRONOMICALLY_UNREACHABLE: 3
});

export const EXPECTED_55_BUCKETS = Object.freeze({
  P1A_UNENCODED_26: 26,
  P1B_W1_MISSING_29: 29
});

export const FORBIDDEN_EVALUATIVE_TOKENS = Object.freeze([
  'confidence', 'pct', 'percent', 'percentage', 'percentages',
  'point', 'points', 'prob', 'probability',
  'rank', 'ranking', 'ranks', 'rate', 'rates', 'rating', 'ratings',
  'ratio', 'ratios', 'score', 'scores', 'strength', 'weight', 'weighting', 'weights'
]);

export const DENIED_TRUE_BOOLEAN_KEYS = Object.freeze([
  'expertVerified',
  'authenticated',
  'bookVerified',
  'approvedForInterpretation',
  'formulaCheckedAgainstSource',
  'promotedToCatalog',
  'runtimeActivated',
  'temporalRuntimeActivated',
  'yearlyFortuneProseEmitted',
  'd3NonNatalAuthorized',
  'd7Adopted',
  'proseAllowed'
]);

export const REQUIRED_GOVERNANCE_CONSTANTS = Object.freeze({
  sourceAuthentication: 'UNRESOLVED',
  rights: 'UNRESOLVED',
  editorialRelease: 'WITHHELD',
  promotedToCatalog: false,
  expertVerified: false,
  sourceFidelity: 'NOT_REVIEWED',
  traditionalValidation: 'NONE'
});

export const ALLOWED_EPISTEMIC_TAGS = new Set([
  'PRIMARY_VERIFIED_WITNESS',
  'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
  'UNRESOLVED_OR_GATED'
]);

export function buildQuarantinedPatterns() {
  return [
    { id: 'nihai_dir', regex: new RegExp(['lib', 'nihai'].join('/'), 'i') },
    { id: 'tianji_dir', regex: new RegExp(['docs', 'tianji-ziwei'].join('/'), 'i') },
    { id: 'classics_data_dir', regex: new RegExp(['lib', 'classics', 'data'].join('/'), 'i') },
    { id: 'ni_q', regex: new RegExp(['ni', 'quote'].join('_'), 'i') },
    { id: 'ni_h', regex: new RegExp(['\\bni', 'Haixia\\b'].join(''), 'i') },
    { id: 'shixing', regex: new RegExp(['shixing', 'ji'].join(''), 'i') },
    { id: 'qiankun', regex: new RegExp(['qiankun', 'youshu'].join(''), 'i') },
    { id: 'xinyitang', regex: new RegExp(['\u5fc3\u4e00', '\u5802'].join('')) },
    { id: 'heming', regex: new RegExp(['heming', 'knowledge'].join('-'), 'i') },
    { id: 'jsonl_zst', regex: new RegExp(['\\.jsonl', 'zst'].join('\\.'), 'i') },
    { id: 'file_uri', regex: new RegExp(['file:', '//'].join(''), 'i') }
  ];
}

export function buildNamPhaiOverridePatterns() {
  return [
    new RegExp(['\\boverride', 'nam', 'phai\\b'].join('_'), 'i'),
    new RegExp(['(?<!never)override', 'Nam', 'Phai'].join(''), 'i'),
    new RegExp(['\\breplace', 'vn', 'tam', 'hop\\b'].join('_'), 'i'),
    new RegExp(['\\badopted', 'in', 'default', 'profile\\b'].join('_'), 'i'),
    new RegExp(['\\boverride', 'vn', 'tam', 'hop\\b'].join('_'), 'i')
  ];
}

const VALID_GRADES = new Set(['M', 'V', 'Đ', 'B', 'H']);
const HUA_IDS = new Set(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
const TEMPORAL_SCOPES = new Set(['da_han', 'tieu_han', 'luu_nien', 'er_xian']);
const MARKER_SCOPE_UNSPECIFIED = 'UNSPECIFIED';
const V1_OPS = new Set([
  'branch', 'stars_in_zone', 'no_major', 'flank_split', 'flank_any',
  'cluster', 'star_on_branch', 'brightness', 'marker', 'tu_hoa', 'undefined_set', 'unresolved'
]);
const EXT_OPS = new Set([
  'sole_major', 'co_host_any_palace', 'birth_stem', 'birth_time', 'gender',
  'relative_offset_branch', 'tu_hoa_on_star', 'palace_co_residence', 'one_per_palace', 'temporal_limit'
]);
export const LEAF_OPS_V3_EXT = Object.freeze([...V1_OPS, ...EXT_OPS]);

const ALLOWED_LEAF_KEYS_EXT = Object.freeze({
  branch: ['op', 'target', 'branches'],
  stars_in_zone: ['op', 'target', 'starIds', 'at', 'quantifier'],
  no_major: ['op', 'target'],
  flank_split: ['op', 'target', 'starIds'],
  flank_any: ['op', 'target', 'starIds'],
  cluster: ['op', 'target', 'starIds', 'at', 'min', 'setRef'],
  star_on_branch: ['op', 'starIds', 'branches'],
  brightness: ['op', 'target', 'starId', 'grade'],
  marker: ['op', 'markers', 'scope', 'target'],
  tu_hoa: ['op', 'starIds', 'target', 'at', 'quantifier'],
  undefined_set: ['op', 'label', 'evidenceRef'],
  unresolved: ['op', 'reasonCode', 'evidenceRef'],
  sole_major: ['op', 'target', 'starId'],
  co_host_any_palace: ['op', 'starIds', 'quantifier', 'branches'],
  birth_stem: ['op', 'stems', 'mode'],
  birth_time: ['op', 'bucket', 'branches', 'boundaryPolicy'],
  gender: ['op', 'allow'],
  relative_offset_branch: ['op', 'target', 'starIds', 'offset', 'quantifier'],
  tu_hoa_on_star: ['op', 'huaId', 'sourceStarId', 'target', 'at', 'brightnessGrades'],
  palace_co_residence: ['op', 'palaceA', 'palaceB'],
  one_per_palace: ['op', 'palaces', 'starIds'],
  temporal_limit: ['op', 'scope', 'target', 'starIds', 'at', 'branches', 'condition', 'ageMin', 'sequence', 'starCondition']
});

const uniq = (xs) => [...new Set(xs)];
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

let ajvHookRegistered = false;
const runtimeCache = new Map();

export async function loadLiveRuntime(repoRoot = REPO_ROOT) {
  const absRoot = path.resolve(repoRoot);
  if (runtimeCache.has(absRoot)) return runtimeCache.get(absRoot);

  const localAjv = path.join(absRoot, 'backend', 'node_modules', 'ajv', 'package.json');
  if (!fs.existsSync(localAjv) && !ajvHookRegistered) {
    try {
      const commonGitDir = execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: absRoot, encoding: 'utf8', stdio: 'pipe' }).trim();
      const mainRoot = path.resolve(absRoot, commonGitDir, '..');
      const candidates = [
        path.join(absRoot, 'node_modules', 'ajv', 'package.json'),
        path.join(absRoot, 'frontend', 'node_modules', 'ajv', 'package.json'),
        path.join(mainRoot, 'backend', 'node_modules', 'ajv', 'package.json'),
        path.join(mainRoot, 'node_modules', 'ajv', 'package.json'),
        path.join(mainRoot, 'frontend', 'node_modules', 'ajv', 'package.json')
      ];
      const hitAjv = candidates.find((c) => fs.existsSync(c));
      if (hitAjv) {
        const basePkg = path.join(path.dirname(path.dirname(path.dirname(hitAjv))), 'package.json');
        const commonBase = pathToFileURL(basePkg).href;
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
        ajvHookRegistered = true;
      }
    } catch {
      // Fall through if git common dir is unavailable.
    }
  }

  const imp = (rel) => import(pathToFileURL(path.join(absRoot, rel)).href);
  const [
    calMod, tuviMod, normMod, hourMod, constMod, palaceMod, starCatMod, starNamesMod,
    chartQueryMod, ruleMod, defMod, cat1Mod, cat2Mod, factsMod, leavesMod, statusMod,
    evalMod, appMod, tuHoaMod, synthMod, docLinksMod
  ] = await Promise.all([
    imp('backend/src/calendar/b3Calendar.js'),
    imp('backend/src/engine/tuviRules.mjs'),
    imp('backend/src/engine/normalizeChart.js'),
    imp('backend/src/engine/hourBranch.js'),
    imp('backend/src/engine/constants.js'),
    imp('backend/src/engine/palaceCatalog.js'),
    imp('backend/src/engine/starCatalog.js'),
    imp('backend/src/engine/starNames.js'),
    imp('backend/src/engine/chartQuery.js'),
    imp('backend/src/engine/ruleEngine.js'),
    imp('backend/src/knowledge/semantics/formationsV3/definitions.js'),
    imp('backend/src/knowledge/semantics/formationsV3/catalogV1.js'),
    imp('backend/src/knowledge/semantics/formationsV3/catalogV2.js'),
    imp('backend/src/knowledge/semantics/formationsV3/chartFacts.js'),
    imp('backend/src/knowledge/semantics/formationsV3/leaves.js'),
    imp('backend/src/knowledge/semantics/formationsV3/status.js'),
    imp('backend/src/knowledge/semantics/formationsV3/evaluate.js'),
    imp('backend/src/knowledge/semantics/interpretationV3/applicability.js'),
    imp('backend/src/knowledge/tuHoa/tuHoaProfiles.js'),
    imp('backend/src/interpretation/releasedSynthesisSections.js'),
    imp('scripts/check-doc-links.mjs')
  ]);

  const starStatus = JSON.parse(fs.readFileSync(path.join(absRoot, 'backend', 'src', 'data', 'starStatus.json'), 'utf8'));
  const tuHoaMap = JSON.parse(fs.readFileSync(path.join(absRoot, 'backend', 'src', 'data', 'tuHoaMap.json'), 'utf8'));
  const definitionsRawText = fs.readFileSync(path.join(absRoot, 'backend', 'src', 'knowledge', 'semantics', 'formationsV3', 'definitions.js'), 'utf8');

  const rt = {
    repoRoot: absRoot,
    convertB3: calMod.convertB3,
    calculateTuVi: tuviMod.calculateTuVi,
    normalizeChart: normMod.normalizeChart,
    hourBranchIndex: hourMod.hourBranchIndex,
    THIEN_CAN: constMod.THIEN_CAN,
    DIA_CHI: constMod.DIA_CHI,
    CUC_SO_MAP: constMod.CUC_SO_MAP,
    FUNCTION_ID_BY_CHART_LABEL: palaceMod.FUNCTION_ID_BY_CHART_LABEL,
    PALACE_FUNCTION_ORDER: palaceMod.PALACE_FUNCTION_ORDER,
    getStarById: starCatMod.getStarById,
    listCatalogStars: starCatMod.listCatalogStars,
    normalizeChi: starNamesMod.normalizeChi,
    wrapIndex: starNamesMod.wrapIndex,
    getPalaceByFunction: chartQueryMod.getPalaceByFunction,
    evaluateRule: ruleMod.evaluateRule,
    zoneIds: ruleMod.zoneIds,
    validateFormationDefinition: defMod.validateFormationDefinition,
    FORMATION_CONVENTIONS_V1: defMod.FORMATION_CONVENTIONS_V1,
    conventionIdsOf: defMod.conventionIdsOf,
    TRUSTED_FORMATION_DEFINITIONS: cat1Mod.TRUSTED_FORMATION_DEFINITIONS,
    TRUSTED_FORMATION_CONVENTIONS: cat1Mod.TRUSTED_FORMATION_CONVENTIONS,
    TRUSTED_FORMATION_RELATIONS: cat1Mod.TRUSTED_FORMATION_RELATIONS,
    FORMATION_DEFINITIONS_CATALOG_V2: cat2Mod.FORMATION_DEFINITIONS_CATALOG_V2,
    prepareFormationChart: factsMod.prepareFormationChart,
    formationChartRecord: factsMod.formationChartRecord,
    ZONES: leavesMod.ZONES,
    LEAF_OPS: leavesMod.LEAF_OPS,
    TREE_LIMITS: leavesMod.TREE_LIMITS,
    scopedMarkerFacts: leavesMod.scopedMarkerFacts,
    evaluateFormationTreeV1: leavesMod.evaluateFormationTree,
    M: statusMod.M,
    N: statusMod.N,
    U: statusMod.U,
    isPositive: statusMod.isPositive,
    kleeneAnd: statusMod.kleeneAnd,
    kleeneOr: statusMod.kleeneOr,
    kleeneNot: statusMod.kleeneNot,
    mergeConventionOutcomes: statusMod.mergeConventionOutcomes,
    mergeReadings: statusMod.mergeReadings,
    capBySource: statusMod.capBySource,
    evaluateFormation: evalMod.evaluateFormation,
    classifyApplicability: appMod.classifyApplicability,
    TU_HOA_PROFILE_IDS: tuHoaMod.TU_HOA_PROFILE_IDS,
    tuHoaCarrier: tuHoaMod.tuHoaCarrier,
    buildFormationLinkage: synthMod.buildFormationLinkage,
    defaultFormationEvaluator: synthMod.defaultFormationEvaluator,
    runDocLinkCheck: docLinksMod.runDocLinkCheck,
    starStatus,
    tuHoaMap,
    definitionsRawText
  };
  runtimeCache.set(absRoot, rt);
  return rt;
}

// ---------- Hygiene & Governance Guards ----------

export function splitIdentifierTokens(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

export function assertZeroEvaluativeKeys(obj, label) {
  const forbidden = new Set(FORBIDDEN_EVALUATIVE_TOKENS);
  const hits = [];
  function walk(val, p) {
    if (!val || typeof val !== 'object') return;
    if (Array.isArray(val)) {
      val.forEach((item, idx) => walk(item, `${p}[${idx}]`));
      return;
    }
    for (const [k, v] of Object.entries(val)) {
      const toks = splitIdentifierTokens(k);
      const matched = toks.filter((t) => forbidden.has(t));
      if (matched.length > 0) {
        hits.push(`${p}.${k} (token=${matched.join(',')})`);
      }
      walk(v, `${p}.${k}`);
    }
  }
  walk(obj, label);
  if (hits.length > 0) {
    throw new Error(`Forbidden evaluative identifier key(s) detected in ${label}: ${hits.slice(0, 10).join('; ')}`);
  }
}

export function assertZeroQuarantinedLiterals(text, label) {
  const qPatterns = buildQuarantinedPatterns();
  for (const { id, regex } of qPatterns) {
    if (regex.test(text)) {
      throw new Error(`Forbidden quarantined pattern "${id}" matched in ${label}`);
    }
  }
  const npPatterns = buildNamPhaiOverridePatterns();
  for (const re of npPatterns) {
    if (re.test(text)) {
      throw new Error(`Forbidden Nam Phai override pattern (${re.source}) matched in ${label}`);
    }
  }
}

export function assertGovernanceLocks(obj, label) {
  const deniedSet = new Set(DENIED_TRUE_BOOLEAN_KEYS);
  const violations = [];
  for (const [k, expected] of Object.entries(REQUIRED_GOVERNANCE_CONSTANTS)) {
    if (obj?.[k] !== expected) {
      violations.push(`${label}.${k} expected ${JSON.stringify(expected)}, got ${JSON.stringify(obj?.[k])}`);
    }
  }
  function walk(val, p) {
    if (!val || typeof val !== 'object') return;
    if (Array.isArray(val)) {
      val.forEach((item, idx) => walk(item, `${p}[${idx}]`));
      return;
    }
    for (const [k, v] of Object.entries(val)) {
      if (deniedSet.has(k) && v === true) {
        violations.push(`${p}.${k}=true is forbidden`);
      }
      if (k === 'sourceAuthentication' && v !== 'UNRESOLVED') violations.push(`${p}.${k}=${JSON.stringify(v)} must be "UNRESOLVED"`);
      if (k === 'rights' && v !== 'UNRESOLVED') violations.push(`${p}.${k}=${JSON.stringify(v)} must be "UNRESOLVED"`);
      if (k === 'editorialRelease' && v !== 'WITHHELD') violations.push(`${p}.${k}=${JSON.stringify(v)} must be "WITHHELD"`);
      if (k === 'releasePermission' && v !== 'withheld') violations.push(`${p}.${k}=${JSON.stringify(v)} must be "withheld"`);
      if (k === 'interpretationAllowed' && v !== false) violations.push(`${p}.${k}=${JSON.stringify(v)} must be false`);
      if (k === 'temporalActivation' && v !== 'INERT_RESEARCH_SPEC_ONLY') violations.push(`${p}.${k}=${JSON.stringify(v)} must be "INERT_RESEARCH_SPEC_ONLY"`);
      if (k === 'schoolProfileIsolation' && v !== 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI') {
        violations.push(`${p}.${k}=${JSON.stringify(v)} violates Layer-2 isolation`);
      }
      walk(v, `${p}.${k}`);
    }
  }
  walk(obj, label);
  if (violations.length > 0) {
    throw new Error(`Governance lock violation(s) in ${label}: ${violations.slice(0, 10).join('; ')}`);
  }
}

export function assertCleanUtf8Lf(filePath) {
  const raw = fs.readFileSync(filePath);
  const text = raw.toString('utf8');
  if (text.includes('\r')) throw new Error(`CRLF detected in ${filePath}`);
  if (!text.endsWith('\n')) throw new Error(`Missing trailing LF in ${filePath}`);
  if (text.endsWith('\n\n')) throw new Error(`Double trailing LF detected in ${filePath}`);
  const lines = text.slice(0, -1).split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    if (/[ \t]+$/.test(lines[i])) {
      throw new Error(`Trailing whitespace at ${filePath}:${i + 1}`);
    }
  }
  return text;
}

export async function checkReadmeHygieneAndLinks({ repoRoot, readmeRelDir = PACKET_REL_DIR, readmeText, rt }) {
  const runtime = rt ?? (await loadLiveRuntime(repoRoot));
  const linkRes = runtime.runDocLinkCheck({ repoRoot, scanRoots: [readmeRelDir] });
  if (!Array.isArray(linkRes.files) || linkRes.files.length === 0 || (linkRes.allBroken && linkRes.allBroken.length > 0)) {
    throw new Error(`README link check failed in ${readmeRelDir}: ${JSON.stringify(linkRes.allBroken ?? linkRes)}`);
  }
  const uriRe = new RegExp(['file:', '//'].join(''), 'i');
  if (uriRe.test(readmeText)) {
    throw new Error(`Forbidden URI scheme found in ${readmeRelDir}/README.md`);
  }
  assertZeroQuarantinedLiterals(readmeText, `${readmeRelDir}/README.md`);
  return linkRes;
}

// ---------- Inert AST v3-ext Reference Evaluator ----------

export function contractsFromMode(mode, extra = {}) {
  switch (mode) {
    case 'TEST_FLAG_D1_ACTIVE':
      return { d1BrightnessActive: true, d3TuHoaActive: false, sp01MarkerActive: false, d7TemporalAdopted: false, ...extra };
    case 'TEST_FLAG_D3_ACTIVE':
      return { d1BrightnessActive: false, d3TuHoaActive: true, sp01MarkerActive: false, d7TemporalAdopted: false, ...extra };
    case 'TEST_FLAG_D1_D3_ACTIVE':
      return { d1BrightnessActive: true, d3TuHoaActive: true, sp01MarkerActive: false, d7TemporalAdopted: false, ...extra };
    case 'TEST_FLAG_SP01_ACTIVE':
      return { d1BrightnessActive: false, d3TuHoaActive: false, sp01MarkerActive: true, d7TemporalAdopted: false, ...extra };
    case 'TEST_FLAG_D7_ACTIVE':
      return { d1BrightnessActive: false, d3TuHoaActive: false, sp01MarkerActive: false, d7TemporalAdopted: true, ...extra };
    case 'FORGED_NON_BOOLEAN_D7_FLAG':
      // Intentionally passes non-boolean / forged flags to verify strict === true rejection.
      return { d7TemporalAdopted: 'true', simulated: true, approved: true, d7Adopted: true, ...extra };
    case 'INACTIVE_DEFAULT':
    case 'INACTIVE_DEFAULT_EXT_GEOMETRY':
    case undefined:
    default:
      return { d1BrightnessActive: false, d3TuHoaActive: false, sp01MarkerActive: false, d7TemporalAdopted: false, ...extra };
  }
}

export function createV3ExtEvaluator(rt) {
  const TARGET_IDS_EXT = new Set([...Object.values(rt.FUNCTION_ID_BY_CHART_LABEL), 'than']);
  const VALID_CHI = new Set(rt.DIA_CHI.slice(1).map((c) => rt.normalizeChi(c)));
  const ALL_CATALOG_STARS = rt.listCatalogStars();
  const MAIN_STAR_IDS = ALL_CATALOG_STARS.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
  const STAR_BY_ID = new Map(ALL_CATALOG_STARS.map((s) => [s.starId, s]));
  const CAN_NAMES = rt.THIEN_CAN;

  function resolveTargetPalace(chart, target) {
    if (!TARGET_IDS_EXT.has(target)) return null;
    if (target === 'than') {
      const thans = (chart.palaces ?? []).filter((p) => p.isThan === true);
      if (thans.length !== 1) return null;
      return thans[0];
    }
    return rt.getPalaceByFunction(chart, target) ?? null;
  }

  function validateTree(node, convIds, pathStr = '$', depth = 0, state = { nodes: 0 }) {
    const errors = [];
    if (!node || typeof node !== 'object' || Array.isArray(node)) {
      errors.push({ path: pathStr, code: 'DEFINITION_INVALID', reason: 'node must be object' });
      return errors;
    }
    state.nodes += 1;
    if (depth > rt.TREE_LIMITS.depth) errors.push({ path: pathStr, code: 'TREE_DEPTH_EXCEEDED', reason: `depth>${rt.TREE_LIMITS.depth}` });
    if (state.nodes > rt.TREE_LIMITS.nodes) errors.push({ path: pathStr, code: 'TREE_NODES_EXCEEDED', reason: `nodes>${rt.TREE_LIMITS.nodes}` });

    if (node.op === 'and' || node.op === 'or') {
      if (!Array.isArray(node.items) || node.items.length === 0) {
        errors.push({ path: `${pathStr}.items`, code: 'DEFINITION_INVALID', reason: `${node.op} requires non-empty items` });
      } else {
        node.items.forEach((child, i) => errors.push(...validateTree(child, convIds, `${pathStr}.items[${i}]`, depth + 1, state)));
      }
      return errors;
    }
    if (node.op === 'not') {
      if (!node.item) errors.push({ path: `${pathStr}.item`, code: 'DEFINITION_INVALID', reason: 'not requires item' });
      else errors.push(...validateTree(node.item, convIds, `${pathStr}.item`, depth + 1, state));
      return errors;
    }

    const allowedKeys = ALLOWED_LEAF_KEYS_EXT[node.op];
    if (!allowedKeys) {
      errors.push({ path: pathStr, code: 'UNKNOWN_LEAF_OP', reason: `unsupported op ${String(node.op)}` });
      return errors;
    }
    for (const k of Object.keys(node)) {
      if (!allowedKeys.includes(k)) {
        errors.push({ path: `${pathStr}.${k}`, code: 'INVALID_LEAF_KEY', reason: `unexpected key ${k} on ${node.op}` });
      }
    }
    if ('target' in node && node.target !== undefined && node.target !== null) {
      if (!TARGET_IDS_EXT.has(node.target)) {
        errors.push({ path: `${pathStr}.target`, code: 'TARGET_INVALID', reason: `unknown target ${node.target}` });
      }
    }
    if ('at' in node && node.at !== undefined && node.at !== null) {
      if (typeof node.at === 'string') {
        if (!rt.ZONES.includes(node.at)) {
          errors.push({ path: `${pathStr}.at`, code: 'INVALID_ZONE', reason: `unknown zone ${node.at}` });
        }
      } else if (typeof node.at === 'object' && isNonEmptyString(node.at.convention)) {
        if (convIds && !convIds.has(node.at.convention)) {
          errors.push({ path: `${pathStr}.at`, code: 'UNKNOWN_CONVENTION', reason: `unknown convention ${node.at.convention}` });
        }
      } else {
        errors.push({ path: `${pathStr}.at`, code: 'INVALID_ZONE', reason: 'invalid at specifier' });
      }
    }
    if ('starId' in node && node.starId !== undefined && node.starId !== null && !STAR_BY_ID.has(node.starId)) {
      errors.push({ path: `${pathStr}.starId`, code: 'UNKNOWN_STAR', reason: `unknown starId ${node.starId}` });
    }
    if ('sourceStarId' in node && node.sourceStarId !== undefined && node.sourceStarId !== null && !STAR_BY_ID.has(node.sourceStarId)) {
      errors.push({ path: `${pathStr}.sourceStarId`, code: 'UNKNOWN_STAR', reason: `unknown sourceStarId ${node.sourceStarId}` });
    }
    if ('starIds' in node && node.starIds !== undefined) {
      if (!Array.isArray(node.starIds) || node.starIds.length === 0) {
        errors.push({ path: `${pathStr}.starIds`, code: 'INVALID_STAR_LIST', reason: 'starIds must be non-empty array' });
      } else {
        for (const sid of node.starIds) {
          if (!STAR_BY_ID.has(sid)) {
            errors.push({ path: `${pathStr}.starIds`, code: 'UNKNOWN_STAR', reason: `unknown starId ${sid}` });
          }
        }
      }
    }
    if ('branches' in node && node.branches !== undefined) {
      if (!Array.isArray(node.branches) || node.branches.length === 0) {
        errors.push({ path: `${pathStr}.branches`, code: 'INVALID_BRANCHES', reason: 'branches must be non-empty' });
      } else {
        for (const b of node.branches) {
          if (!VALID_CHI.has(rt.normalizeChi(b))) {
            errors.push({ path: `${pathStr}.branches`, code: 'UNKNOWN_BRANCH', reason: `unknown branch ${b}` });
          }
        }
      }
    }
    if (node.op === 'sole_major') {
      const cat = STAR_BY_ID.get(node.starId);
      if (!cat || cat.category !== 'chinh_tinh') {
        errors.push({ path: `${pathStr}.starId`, code: 'INVALID_MAJOR_STAR', reason: 'sole_major requires major starId' });
      }
    }
    if (node.op === 'birth_stem') {
      if (!Array.isArray(node.stems) || node.stems.length === 0 || !node.stems.every((s) => CAN_NAMES.includes(s))) {
        errors.push({ path: `${pathStr}.stems`, code: 'INVALID_STEMS', reason: 'stems must be non-empty THIEN_CAN subset' });
      }
      if (!['include', 'exclude'].includes(node.mode)) {
        errors.push({ path: `${pathStr}.mode`, code: 'INVALID_MODE', reason: 'mode must be include or exclude' });
      }
    }
    if (node.op === 'birth_time') {
      if (!node.bucket && !node.branches) {
        errors.push({ path: pathStr, code: 'INVALID_BIRTH_TIME', reason: 'birth_time requires bucket or branches' });
      }
      if (node.bucket && !['DAY', 'NIGHT'].includes(node.bucket)) {
        errors.push({ path: `${pathStr}.bucket`, code: 'INVALID_BUCKET', reason: 'bucket must be DAY or NIGHT' });
      }
      if (node.boundaryPolicy && !['MAO_THAN_CIVIL', 'DN_AGREE_STRICT'].includes(node.boundaryPolicy)) {
        errors.push({ path: `${pathStr}.boundaryPolicy`, code: 'INVALID_POLICY', reason: 'invalid boundaryPolicy' });
      }
    }
    if (node.op === 'gender' && !['male', 'female'].includes(node.allow)) {
      errors.push({ path: `${pathStr}.allow`, code: 'INVALID_GENDER', reason: 'allow must be male or female' });
    }
    if (node.op === 'relative_offset_branch') {
      if (!Number.isInteger(node.offset) || node.offset < -11 || node.offset > 11) {
        errors.push({ path: `${pathStr}.offset`, code: 'INVALID_OFFSET', reason: 'offset must be integer in -11..11' });
      }
    }
    if (node.op === 'tu_hoa_on_star') {
      if (!HUA_IDS.has(node.huaId)) errors.push({ path: `${pathStr}.huaId`, code: 'INVALID_HUA_ID', reason: 'invalid huaId' });
      if (node.brightnessGrades !== undefined) {
        if (!Array.isArray(node.brightnessGrades) || node.brightnessGrades.length === 0 || !node.brightnessGrades.every((g) => VALID_GRADES.has(g))) {
          errors.push({ path: `${pathStr}.brightnessGrades`, code: 'INVALID_GRADES', reason: 'invalid brightnessGrades' });
        }
      }
    }
    if (node.op === 'palace_co_residence') {
      if (!TARGET_IDS_EXT.has(node.palaceA) || !TARGET_IDS_EXT.has(node.palaceB)) {
        errors.push({ path: pathStr, code: 'TARGET_INVALID', reason: 'palaceA and palaceB must be in TARGET_IDS_EXT' });
      }
    }
    if (node.op === 'one_per_palace') {
      if (!Array.isArray(node.palaces) || node.palaces.length < 2 || !node.palaces.every((p) => TARGET_IDS_EXT.has(p))) {
        errors.push({ path: `${pathStr}.palaces`, code: 'INVALID_PALACES', reason: 'one_per_palace requires >=2 valid targets' });
      }
    }
    if (node.op === 'temporal_limit') {
      const scopes = String(node.scope || '').split('|').filter(Boolean);
      if (scopes.length === 0 || !scopes.every((s) => TEMPORAL_SCOPES.has(s))) {
        errors.push({ path: `${pathStr}.scope`, code: 'INVALID_TEMPORAL_SCOPE', reason: `invalid scope ${node.scope}` });
      }
      if (node.starCondition) {
        errors.push(...validateTree(node.starCondition, convIds, `${pathStr}.starCondition`, depth + 1, state));
      }
    }
    return errors;
  }

  const FORBIDDEN_DEF_KEYS = new Set(['meaning', 'text', 'polarity', 'valence', 'score', 'fortune', 'good', 'bad', 'prose', 'summary', 'advice']);
  function scanForbiddenDefKeys(value, pathStr, errors, allowText = false) {
    if (Array.isArray(value)) {
      value.forEach((item, i) => scanForbiddenDefKeys(item, `${pathStr}[${i}]`, errors, allowText));
      return;
    }
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      if (FORBIDDEN_DEF_KEYS.has(key) && !(key === 'text' && allowText)) {
        errors.push({ path: `${pathStr}.${key}`, code: 'DEFINITION_INVALID', reason: 'interpretive key' });
      }
      scanForbiddenDefKeys(child, `${pathStr}.${key}`, errors, key === 'unencodedClauses');
    }
  }

  function validateFormationDefinitionV3Ext(def, { conventions = rt.TRUSTED_FORMATION_CONVENTIONS } = {}) {
    const errors = [];
    if (!def || typeof def !== 'object') {
      return { valid: false, errors: [{ path: '$', code: 'DEFINITION_INVALID', reason: 'definition must be object' }] };
    }
    scanForbiddenDefKeys(def, '$', errors);
    const convIds = new Set((conventions ?? []).map((c) => c.id));
    if (!isNonEmptyString(def.definitionId)) errors.push({ path: '$.definitionId', code: 'DEFINITION_INVALID', reason: 'missing definitionId' });
    if (!isNonEmptyString(def.formationId)) errors.push({ path: '$.formationId', code: 'DEFINITION_INVALID', reason: 'missing formationId' });
    if (
      !Array.isArray(def.anchors) ||
      def.anchors.length === 0 ||
      new Set(def.anchors).size !== def.anchors.length ||
      !def.anchors.every((a) => TARGET_IDS_EXT.has(a))
    ) {
      errors.push({ path: '$.anchors', code: 'ANCHORS_INVALID', reason: 'anchors must be a non-empty unique list in TARGET_IDS_EXT' });
    }
    if (!Array.isArray(def.readings) || def.readings.length === 0) {
      errors.push({ path: '$.readings', code: 'DEFINITION_INVALID', reason: 'readings must be non-empty array' });
    } else {
      def.readings.forEach((r, i) => {
        if (!isNonEmptyString(r.readingId)) errors.push({ path: `$.readings[${i}].readingId`, code: 'DEFINITION_INVALID', reason: 'missing readingId' });
        errors.push(...validateTree(r.condition, convIds, `$.readings[${i}].condition`, 0, { nodes: 0 }));
        if (r.exclusion) errors.push(...validateTree(r.exclusion, convIds, `$.readings[${i}].exclusion`, 0, { nodes: 0 }));
      });
    }
    for (let i = 0; i < (def.qualifiers ?? []).length; i += 1) {
      errors.push(...validateTree(def.qualifiers[i].tree, convIds, `$.qualifiers[${i}].tree`, 0, { nodes: 0 }));
    }
    return { valid: errors.length === 0, errors };
  }

  const placedAt = (chart, starId) => (chart.byStarId[starId] ?? []).map((h) => Number(h.palaceId));
  const leafRes = (status, target, extra = {}) => ({
    status,
    target: target ?? null,
    matched: [],
    missing: [],
    blocked: [],
    trace: [],
    ...extra
  });

  function resolveZone(at, assignment) {
    if (typeof at === 'string') return at;
    if (at && typeof at === 'object' && typeof at.convention === 'string') return assignment?.[at.convention] ?? null;
    return null;
  }

  function evalStarsQuantifiedInBranches(branches, starIds, quantifier, chartData, target, pathStr) {
    const { chart, known } = chartData;
    const rows = starIds.map((starId) => {
      const hits = placedAt(chart, starId).filter((b) => branches.includes(b));
      return { starId, hit: hits.length > 0, hitBranch: hits[0] ?? null, isKnown: known(starId) };
    });
    const matched = rows
      .filter((r) => r.hit)
      .map((r) => ({ leafPath: pathStr, starId: r.starId, palaceId: String(r.hitBranch), branchId: r.hitBranch }));
    const unknownRows = rows.filter((r) => !r.hit && !r.isKnown);
    const missing = unknownRows.map((r) => ({ leafPath: pathStr, operand: r.starId, reasonCode: 'STAR_PLACEMENT_MISSING' }));
    let status;
    if (quantifier === 'any') {
      status = rows.some((r) => r.hit) ? rt.M : unknownRows.length ? rt.U : rt.N;
    } else {
      status = rows.some((r) => !r.hit && r.isKnown) ? rt.N : unknownRows.length ? rt.U : rt.M;
    }
    return leafRes(status, target, {
      matched,
      missing: status === rt.U ? missing : [],
      reasonCode: status === rt.U ? 'STAR_PLACEMENT_MISSING' : undefined
    });
  }

  function evalBrightness(node, chartData, contracts, pathStr) {
    if (contracts?.d1BrightnessActive !== true) {
      return leafRes(rt.U, node.target, {
        blocked: [{ leafPath: pathStr, operand: node.starId, reasonCode: 'BLOCKED_OPERAND:brightness' }],
        reasonCode: 'BLOCKED_OPERAND:brightness'
      });
    }
    const palace = resolveTargetPalace(chartData.chart, node.target);
    if (!palace) {
      return leafRes(rt.U, node.target, {
        missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
        reasonCode: 'FUNCTION_PALACE_UNKNOWN'
      });
    }
    const grades = String(node.grade || '').split('|').map((s) => s.trim()).filter(Boolean);
    if (grades.length === 0 || !grades.every((g) => VALID_GRADES.has(g))) {
      return leafRes(rt.U, node.target, {
        blocked: [{ leafPath: pathStr, operand: String(node.grade || 'brightness'), reasonCode: 'BRIGHTNESS_GRADE_UNSPECIFIED' }],
        reasonCode: 'BRIGHTNESS_GRADE_UNSPECIFIED'
      });
    }
    const starCat = STAR_BY_ID.get(node.starId);
    const table = starCat ? rt.starStatus[starCat.displayName] : null;
    if (!table) {
      return leafRes(rt.U, node.target, {
        blocked: [{ leafPath: pathStr, operand: node.starId, reasonCode: 'BRIGHTNESS_TABLE_MISSING' }],
        reasonCode: 'BRIGHTNESS_TABLE_MISSING'
      });
    }
    const bId = Number(palace.branchId);
    const inPalace = placedAt(chartData.chart, node.starId).includes(bId);
    if (!inPalace) {
      if (!chartData.known(node.starId)) {
        return leafRes(rt.U, node.target, {
          missing: [{ leafPath: pathStr, operand: node.starId, reasonCode: 'STAR_PLACEMENT_MISSING' }],
          reasonCode: 'STAR_PLACEMENT_MISSING'
        });
      }
      return leafRes(rt.N, node.target);
    }
    const actual = table[String(bId)];
    if (!VALID_GRADES.has(actual)) {
      return leafRes(rt.U, node.target, {
        blocked: [{ leafPath: pathStr, operand: node.starId, reasonCode: 'BRIGHTNESS_TABLE_MISSING' }],
        reasonCode: 'BRIGHTNESS_TABLE_MISSING'
      });
    }
    return grades.includes(actual)
      ? leafRes(rt.M, node.target, { matched: [{ leafPath: pathStr, starId: node.starId, grade: actual, palaceId: palace.id, branchId: bId }] })
      : leafRes(rt.N, node.target);
  }

  function evalSingleHuaAcrossProfiles(huaId, sourceStarId, branches, brightnessGrades, chartData, target, pathStr) {
    const canIdx = chartData.chart?.lunar?.canIndex;
    if (!Number.isInteger(canIdx) || canIdx < 0 || canIdx >= CAN_NAMES.length || chartData.provenance?.lunarYearUncertain === true) {
      return leafRes(rt.U, target, {
        missing: [{ leafPath: pathStr, operand: huaId, reasonCode: 'BIRTH_STEM_MISSING' }],
        reasonCode: 'BIRTH_STEM_MISSING'
      });
    }
    const outcomes = [];
    for (const pid of rt.TU_HOA_PROFILE_IDS) {
      const carrierId = rt.tuHoaCarrier(pid, canIdx, huaId);
      if (!carrierId) {
        outcomes.push({ status: rt.U, reasonCode: 'TU_HOA_CARRIER_MISSING' });
        continue;
      }
      if (sourceStarId !== null && sourceStarId !== undefined && carrierId !== sourceStarId) {
        outcomes.push({ status: rt.N, pid, carrierId });
        continue;
      }
      const hits = placedAt(chartData.chart, carrierId).filter((b) => branches.includes(b));
      if (hits.length === 0) {
        outcomes.push({ status: chartData.known(carrierId) ? rt.N : rt.U, pid, carrierId });
        continue;
      }
      if (brightnessGrades && brightnessGrades.length > 0) {
        const starCat = STAR_BY_ID.get(carrierId);
        const table = starCat ? rt.starStatus[starCat.displayName] : null;
        if (!table) {
          outcomes.push({ status: rt.U, pid, carrierId, reasonCode: 'BRIGHTNESS_TABLE_MISSING' });
          continue;
        }
        const okBranch = hits.find((b) => brightnessGrades.includes(table[String(b)]));
        outcomes.push(okBranch
          ? { status: rt.M, pid, carrierId, branchId: okBranch, grade: table[String(okBranch)] }
          : { status: rt.N, pid, carrierId });
      } else {
        outcomes.push({ status: rt.M, pid, carrierId, branchId: hits[0] });
      }
    }
    const statuses = uniq(outcomes.map((o) => o.status));
    if (statuses.length === 1 && statuses[0] === rt.M) {
      return leafRes(rt.M, target, {
        matched: outcomes.map((o) => ({ leafPath: pathStr, huaId, carrierId: o.carrierId, branchId: o.branchId, palaceId: String(o.branchId), profile: o.pid })).slice(0, 1)
      });
    }
    if (statuses.length === 1 && statuses[0] === rt.N) {
      return leafRes(rt.N, target);
    }
    if (statuses.includes(rt.M) && (statuses.includes(rt.N) || statuses.includes(rt.U))) {
      return leafRes(rt.U, target, {
        blocked: [{ leafPath: pathStr, operand: huaId, reasonCode: 'TU_HOA_PROFILE_DISPUTED' }],
        reasonCode: 'TU_HOA_PROFILE_DISPUTED'
      });
    }
    return leafRes(rt.U, target, {
      missing: [{ leafPath: pathStr, operand: huaId, reasonCode: outcomes.find((o) => o.reasonCode)?.reasonCode ?? 'STAR_PLACEMENT_MISSING' }],
      reasonCode: outcomes.find((o) => o.reasonCode)?.reasonCode ?? 'STAR_PLACEMENT_MISSING'
    });
  }

  function evalTuHoa(node, chartData, assignment, contracts, pathStr) {
    if (contracts?.d3TuHoaActive !== true) {
      return leafRes(rt.U, node.target, {
        blocked: [{ leafPath: pathStr, operand: (node.starIds ?? []).join('+') || 'tu_hoa', reasonCode: 'BLOCKED_OPERAND:tu_hoa' }],
        reasonCode: 'BLOCKED_OPERAND:tu_hoa'
      });
    }
    const palace = resolveTargetPalace(chartData.chart, node.target);
    if (!palace) {
      return leafRes(rt.U, node.target, {
        missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
        reasonCode: 'FUNCTION_PALACE_UNKNOWN'
      });
    }
    const zone = resolveZone(node.at ?? 'target', assignment);
    if (!rt.ZONES.includes(zone)) {
      return leafRes(rt.U, node.target, {
        blocked: [{ leafPath: pathStr, operand: node.at?.convention ?? String(node.at), reasonCode: 'CONVENTION_UNASSIGNED' }],
        reasonCode: 'CONVENTION_UNASSIGNED'
      });
    }
    const branches = rt.zoneIds(palace, zone);
    const sub = node.starIds.map((huaId) => evalSingleHuaAcrossProfiles(huaId, null, branches, null, chartData, node.target, pathStr));
    const status = node.quantifier === 'any' ? rt.kleeneOr(sub.map((s) => s.status)) : rt.kleeneAnd(sub.map((s) => s.status));
    return leafRes(status, node.target, {
      matched: status === rt.M ? sub.flatMap((s) => s.matched) : [],
      missing: status === rt.U ? sub.flatMap((s) => s.missing) : [],
      blocked: status === rt.U ? sub.flatMap((s) => s.blocked) : [],
      reasonCode: status === rt.U ? (sub.find((s) => s.reasonCode)?.reasonCode ?? 'STAR_PLACEMENT_MISSING') : undefined
    });
  }

  function evalTuHoaOnStar(node, chartData, assignment, contracts, pathStr) {
    if (contracts?.d3TuHoaActive !== true) {
      return leafRes(rt.U, node.target, {
        blocked: [{ leafPath: pathStr, operand: node.huaId || 'tu_hoa_on_star', reasonCode: 'BLOCKED_OPERAND:tu_hoa_on_star' }],
        reasonCode: 'BLOCKED_OPERAND:tu_hoa_on_star'
      });
    }
    if (Array.isArray(node.brightnessGrades) && node.brightnessGrades.length > 0 && contracts?.d1BrightnessActive !== true) {
      return leafRes(rt.U, node.target, {
        blocked: [{ leafPath: pathStr, operand: node.sourceStarId ?? node.huaId, reasonCode: 'BLOCKED_OPERAND:brightness' }],
        reasonCode: 'BLOCKED_OPERAND:brightness'
      });
    }
    const palace = resolveTargetPalace(chartData.chart, node.target);
    if (!palace) {
      return leafRes(rt.U, node.target, {
        missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }],
        reasonCode: 'FUNCTION_PALACE_UNKNOWN'
      });
    }
    const zone = resolveZone(node.at ?? 'target', assignment);
    if (!rt.ZONES.includes(zone)) {
      return leafRes(rt.U, node.target, {
        blocked: [{ leafPath: pathStr, operand: node.at?.convention ?? String(node.at), reasonCode: 'CONVENTION_UNASSIGNED' }],
        reasonCode: 'CONVENTION_UNASSIGNED'
      });
    }
    const branches = rt.zoneIds(palace, zone);
    return evalSingleHuaAcrossProfiles(node.huaId, node.sourceStarId ?? null, branches, node.brightnessGrades ?? null, chartData, node.target, pathStr);
  }

  function evalLeaf(node, chartData, assignment, contracts, pathStr) {
    const { chart, known } = chartData;
    switch (node.op) {
      case 'branch': {
        const palace = resolveTargetPalace(chart, node.target);
        if (!palace) return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
        const hit = node.branches.map(rt.normalizeChi).includes(rt.normalizeChi(palace.branchName));
        return leafRes(hit ? rt.M : rt.N, node.target, hit ? { matched: [{ leafPath: pathStr, palaceId: palace.id, branchId: palace.branchId }] } : {});
      }
      case 'stars_in_zone': {
        const palace = resolveTargetPalace(chart, node.target);
        if (!palace) return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
        const zone = resolveZone(node.at, assignment);
        if (!rt.ZONES.includes(zone)) return leafRes(rt.U, node.target, { blocked: [{ leafPath: pathStr, operand: node.at?.convention ?? String(node.at), reasonCode: 'CONVENTION_UNASSIGNED' }], reasonCode: 'CONVENTION_UNASSIGNED' });
        const branches = rt.zoneIds(palace, zone);
        return evalStarsQuantifiedInBranches(branches, node.starIds, node.quantifier ?? 'all', chartData, node.target, pathStr);
      }
      case 'no_major': {
        const palace = resolveTargetPalace(chart, node.target);
        if (!palace) return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
        if ((palace.stars ?? []).some((s) => s.list === 'major' || s.category === 'chinh_tinh')) return leafRes(rt.N, node.target);
        if (MAIN_STAR_IDS.every(known)) return leafRes(rt.M, node.target, { matched: [{ leafPath: pathStr, palaceId: palace.id, branchId: palace.branchId }] });
        return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: 'chinh_tinh', reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' }], reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' });
      }
      case 'flank_split': {
        const palace = resolveTargetPalace(chart, node.target);
        if (!palace) return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
        const bPrev = rt.wrapIndex(Number(palace.branchId) - 1);
        const bNext = rt.wrapIndex(Number(palace.branchId) + 1);
        const [a, b] = node.starIds;
        const aPrev = placedAt(chart, a).includes(bPrev);
        const aNext = placedAt(chart, a).includes(bNext);
        const bPrevHit = placedAt(chart, b).includes(bPrev);
        const bNextHit = placedAt(chart, b).includes(bNext);
        if ((aPrev && bNextHit) || (aNext && bPrevHit)) {
          return leafRes(rt.M, node.target, { matched: node.starIds.map((sid) => ({ leafPath: pathStr, starId: sid, palaceId: String(placedAt(chart, sid)[0]) })) });
        }
        const unk = node.starIds.filter((id) => !known(id));
        if (unk.length === 0) return leafRes(rt.N, node.target);
        return leafRes(rt.U, node.target, { missing: unk.map((id) => ({ leafPath: pathStr, operand: id, reasonCode: 'STAR_PLACEMENT_MISSING' })), reasonCode: 'STAR_PLACEMENT_MISSING' });
      }
      case 'flank_any': {
        const palace = resolveTargetPalace(chart, node.target);
        if (!palace) return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
        const sides = [rt.wrapIndex(Number(palace.branchId) - 1), rt.wrapIndex(Number(palace.branchId) + 1)];
        const unk = node.starIds.filter((id) => !known(id));
        const rows = sides.map((bId) => {
          const hits = node.starIds.filter((id) => placedAt(chart, id).includes(bId));
          return { bId, hits, status: hits.length ? rt.M : unk.length ? rt.U : rt.N };
        });
        const status = rt.kleeneAnd(rows.map((r) => r.status));
        return leafRes(status, node.target, status === rt.U
          ? { missing: unk.map((id) => ({ leafPath: pathStr, operand: id, reasonCode: 'STAR_PLACEMENT_MISSING' })), reasonCode: 'STAR_PLACEMENT_MISSING' }
          : { matched: status === rt.M ? rows.flatMap((r) => r.hits.map((starId) => ({ leafPath: pathStr, starId, palaceId: String(r.bId) }))) : [] });
      }
      case 'cluster': {
        const palace = resolveTargetPalace(chart, node.target);
        if (!palace) return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
        const zone = resolveZone(node.at, assignment);
        if (!rt.ZONES.includes(zone)) return leafRes(rt.U, node.target, { blocked: [{ leafPath: pathStr, operand: node.at?.convention ?? String(node.at), reasonCode: 'CONVENTION_UNASSIGNED' }], reasonCode: 'CONVENTION_UNASSIGNED' });
        const branches = rt.zoneIds(palace, zone);
        const hits = node.starIds.filter((id) => placedAt(chart, id).some((b) => branches.includes(b)));
        const unk = node.starIds.filter((id) => !hits.includes(id) && !known(id));
        const status = hits.length >= node.min ? rt.M : hits.length + unk.length < node.min ? rt.N : rt.U;
        return leafRes(status, node.target, {
          matched: hits.map((starId) => ({ leafPath: pathStr, starId, palaceId: String(placedAt(chart, starId)[0]) })),
          missing: status === rt.U ? unk.map((id) => ({ leafPath: pathStr, operand: id, reasonCode: 'STAR_PLACEMENT_MISSING' })) : [],
          reasonCode: status === rt.U ? 'STAR_PLACEMENT_MISSING' : undefined
        });
      }
      case 'star_on_branch': {
        const wanted = node.branches.map(rt.normalizeChi);
        const rows = node.starIds.map((starId) => {
          const hits = (chart.byStarId[starId] ?? []).map((h) => chart.palaces.find((p) => p.id === String(h.palaceId))).filter(Boolean);
          const hit = hits.find((p) => wanted.includes(rt.normalizeChi(p.branchName)));
          return { starId, hit, status: hit ? rt.M : known(starId) ? rt.N : rt.U };
        });
        const status = rt.kleeneAnd(rows.map((r) => r.status));
        return leafRes(status, null, {
          matched: rows.filter((r) => r.hit).map((r) => ({ leafPath: pathStr, starId: r.starId, palaceId: r.hit.id, branchId: r.hit.branchId })),
          missing: status === rt.U ? rows.filter((r) => r.status === rt.U).map((r) => ({ leafPath: pathStr, operand: r.starId, reasonCode: 'STAR_PLACEMENT_MISSING' })) : [],
          reasonCode: status === rt.U ? 'STAR_PLACEMENT_MISSING' : undefined
        });
      }
      case 'marker': {
        if (contracts?.sp01MarkerActive === true && node.scope && node.scope !== MARKER_SCOPE_UNSPECIFIED && node.target) {
          const palace = resolveTargetPalace(chart, node.target);
          if (!palace) return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
          const sc = rt.scopedMarkerFacts(node, chartData, pathStr);
          return { ...sc, trace: [] };
        }
        return leafRes(rt.U, node.target, {
          blocked: [{ leafPath: pathStr, operand: (node.markers ?? []).join('+') || 'marker', reasonCode: 'BLOCKED_OPERAND:marker' }],
          reasonCode: 'BLOCKED_OPERAND:marker'
        });
      }
      case 'brightness':
        return evalBrightness(node, chartData, contracts, pathStr);
      case 'tu_hoa':
        return evalTuHoa(node, chartData, assignment, contracts, pathStr);
      case 'tu_hoa_on_star':
        return evalTuHoaOnStar(node, chartData, assignment, contracts, pathStr);
      case 'undefined_set':
        return leafRes(rt.U, node.target, {
          blocked: [{ leafPath: pathStr, operand: node.label, reasonCode: 'UNDEFINED_SOURCE_SET' }],
          reasonCode: 'UNDEFINED_SOURCE_SET'
        });
      case 'unresolved':
        return leafRes(rt.U, node.target, {
          blocked: [{ leafPath: pathStr, operand: 'unresolved', reasonCode: node.reasonCode }],
          reasonCode: node.reasonCode
        });
      case 'sole_major': {
        const palace = resolveTargetPalace(chart, node.target);
        if (!palace) return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
        const majors = (palace.stars ?? []).filter((s) => s.list === 'major' || s.category === 'chinh_tinh');
        if (majors.some((s) => s.starId !== node.starId)) return leafRes(rt.N, node.target);
        if (majors.length === 1 && majors[0].starId === node.starId) {
          if (MAIN_STAR_IDS.every(known)) {
            return leafRes(rt.M, node.target, { matched: [{ leafPath: pathStr, starId: node.starId, palaceId: palace.id, branchId: palace.branchId }] });
          }
          return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: 'chinh_tinh', reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' }], reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE' });
        }
        if (known(node.starId)) return leafRes(rt.N, node.target);
        return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: node.starId, reasonCode: 'STAR_PLACEMENT_MISSING' }], reasonCode: 'STAR_PLACEMENT_MISSING' });
      }
      case 'co_host_any_palace': {
        const branchFilter = Array.isArray(node.branches) ? node.branches.map(rt.normalizeChi) : null;
        const candidates = (chart.palaces ?? []).filter((p) => !branchFilter || branchFilter.includes(rt.normalizeChi(p.branchName)));
        if (candidates.length === 0) return leafRes(rt.N, null);
        const perPalace = candidates.map((p) => {
          const bId = Number(p.branchId);
          return evalStarsQuantifiedInBranches([bId], node.starIds, node.quantifier ?? 'all', chartData, null, `${pathStr}@${p.id}`);
        });
        const status = rt.kleeneOr(perPalace.map((r) => r.status));
        return leafRes(status, null, {
          matched: status === rt.M ? perPalace.filter((r) => r.status === rt.M).flatMap((r) => r.matched) : [],
          missing: status === rt.U ? perPalace.filter((r) => r.status === rt.U).flatMap((r) => r.missing).slice(0, node.starIds.length) : [],
          reasonCode: status === rt.U ? 'STAR_PLACEMENT_MISSING' : undefined
        });
      }
      case 'birth_stem': {
        if (chartData.provenance?.lunarYearUncertain === true) {
          return leafRes(rt.U, null, { missing: [{ leafPath: pathStr, operand: 'birth_stem', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' }], reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' });
        }
        const canIdx = chart?.lunar?.canIndex;
        if (!Number.isInteger(canIdx) || canIdx < 0 || canIdx >= CAN_NAMES.length) {
          return leafRes(rt.U, null, { missing: [{ leafPath: pathStr, operand: 'birth_stem', reasonCode: 'BIRTH_STEM_MISSING' }], reasonCode: 'BIRTH_STEM_MISSING' });
        }
        const canonicalStem = CAN_NAMES[canIdx];
        if (isNonEmptyString(chart?.lunar?.canName) && chart.lunar.canName.normalize('NFC') !== canonicalStem.normalize('NFC')) {
          return leafRes(rt.U, null, { blocked: [{ leafPath: pathStr, operand: 'birth_stem', reasonCode: 'BIRTH_STEM_FACT_CONFLICT' }], reasonCode: 'BIRTH_STEM_FACT_CONFLICT' });
        }
        const inSet = node.stems.includes(canonicalStem);
        const pass = node.mode === 'exclude' ? !inSet : inSet;
        return leafRes(pass ? rt.M : rt.N, null, pass ? { matched: [{ leafPath: pathStr, stem: canonicalStem }] } : {});
      }
      case 'birth_time': {
        const hour = chart?.input?.hour;
        if (!Number.isInteger(hour) || hour < 0 || hour > 23) {
          return leafRes(rt.U, null, { missing: [{ leafPath: pathStr, operand: 'birth_time', reasonCode: 'HOUR_UNKNOWN' }], reasonCode: 'HOUR_UNKNOWN' });
        }
        const hb = rt.hourBranchIndex(hour);
        const hbName = rt.DIA_CHI[hb];
        if (Array.isArray(node.branches)) {
          const hit = node.branches.map(rt.normalizeChi).includes(rt.normalizeChi(hbName));
          return leafRes(hit ? rt.M : rt.N, null, hit ? { matched: [{ leafPath: pathStr, hourBranch: hbName }] } : {});
        }
        const policy = node.boundaryPolicy ?? 'MAO_THAN_CIVIL';
        if (policy === 'DN_AGREE_STRICT') {
          if (hb !== 1 && hb !== 7) {
            return leafRes(rt.U, null, { blocked: [{ leafPath: pathStr, operand: hbName, reasonCode: 'DN_BOUNDARY_OPEN' }], reasonCode: 'DN_BOUNDARY_OPEN' });
          }
          const actual = hb === 7 ? 'DAY' : 'NIGHT';
          const hit = actual === node.bucket;
          return leafRes(hit ? rt.M : rt.N, null, hit ? { matched: [{ leafPath: pathStr, bucket: actual, hourBranch: hbName }] } : {});
        }
        const actual = hb >= 4 && hb <= 9 ? 'DAY' : 'NIGHT';
        const hit = actual === node.bucket;
        return leafRes(hit ? rt.M : rt.N, null, hit ? { matched: [{ leafPath: pathStr, bucket: actual, hourBranch: hbName }] } : {});
      }
      case 'gender': {
        const g = chart?.input?.gender;
        if (g !== 1 && g !== -1) {
          return leafRes(rt.U, null, { missing: [{ leafPath: pathStr, operand: 'gender', reasonCode: 'GENDER_INPUT_MISSING' }], reasonCode: 'GENDER_INPUT_MISSING' });
        }
        const expected = node.allow === 'male' ? 1 : -1;
        const hit = g === expected;
        return leafRes(hit ? rt.M : rt.N, null, hit ? { matched: [{ leafPath: pathStr, gender: g }] } : {});
      }
      case 'relative_offset_branch': {
        const palace = resolveTargetPalace(chart, node.target);
        if (!palace) return leafRes(rt.U, node.target, { missing: [{ leafPath: pathStr, operand: node.target, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
        const targetBranch = rt.wrapIndex(Number(palace.branchId) + node.offset);
        const q = node.quantifier ?? (node.starIds.length > 1 ? 'any' : 'all');
        return evalStarsQuantifiedInBranches([targetBranch], node.starIds, q, chartData, node.target, pathStr);
      }
      case 'palace_co_residence': {
        const pA = resolveTargetPalace(chart, node.palaceA);
        const pB = resolveTargetPalace(chart, node.palaceB);
        if (!pA || !pB) {
          const missingOp = !pA ? node.palaceA : node.palaceB;
          return leafRes(rt.U, missingOp, { missing: [{ leafPath: pathStr, operand: missingOp, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
        }
        const same = Number(pA.branchId) === Number(pB.branchId);
        return leafRes(same ? rt.M : rt.N, node.palaceA, same ? { matched: [{ leafPath: pathStr, palaceA: node.palaceA, palaceB: node.palaceB, branchId: Number(pA.branchId) }] } : {});
      }
      case 'one_per_palace': {
        if (!Array.isArray(node.starIds) || node.starIds.length < node.palaces.length) {
          return leafRes(rt.U, node.palaces[0] ?? null, {
            blocked: [{ leafPath: pathStr, operand: 'one_per_palace', reasonCode: 'UNDEFINED_SOURCE_SET' }],
            reasonCode: 'UNDEFINED_SOURCE_SET'
          });
        }
        const palaces = node.palaces.map((t) => ({ t, p: resolveTargetPalace(chart, t) }));
        if (palaces.some((x) => !x.p)) {
          const miss = palaces.find((x) => !x.p).t;
          return leafRes(rt.U, miss, { missing: [{ leafPath: pathStr, operand: miss, reasonCode: 'FUNCTION_PALACE_UNKNOWN' }], reasonCode: 'FUNCTION_PALACE_UNKNOWN' });
        }
        const perPalaceHits = palaces.map((x) => node.starIds.filter((sid) => placedAt(chart, sid).includes(Number(x.p.branchId))));
        const unk = node.starIds.filter((sid) => !known(sid));
        if (perPalaceHits.some((h) => h.length === 0)) {
          if (unk.length === 0) return leafRes(rt.N, node.palaces[0]);
          return leafRes(rt.U, node.palaces[0], { missing: unk.map((id) => ({ leafPath: pathStr, operand: id, reasonCode: 'STAR_PLACEMENT_MISSING' })), reasonCode: 'STAR_PLACEMENT_MISSING' });
        }
        // Check whether a distinct star assignment across palaces exists (backtracking for <=12 palaces).
        const used = new Set();
        const canAssign = (idx) => {
          if (idx === perPalaceHits.length) return true;
          for (const sid of perPalaceHits[idx]) {
            if (!used.has(sid)) {
              used.add(sid);
              if (canAssign(idx + 1)) return true;
              used.delete(sid);
            }
          }
          return false;
        };
        if (canAssign(0)) return leafRes(rt.M, node.palaces[0], { matched: [{ leafPath: pathStr, palaces: node.palaces }] });
        if (unk.length === 0) return leafRes(rt.N, node.palaces[0]);
        return leafRes(rt.U, node.palaces[0], { missing: unk.map((id) => ({ leafPath: pathStr, operand: id, reasonCode: 'STAR_PLACEMENT_MISSING' })), reasonCode: 'STAR_PLACEMENT_MISSING' });
      }
      case 'temporal_limit': {
        // Strict D-7 fail-closed gate: strictly requires boolean contracts?.d7TemporalAdopted === true.
        if (contracts?.d7TemporalAdopted !== true) {
          return leafRes(rt.U, node.target ?? null, {
            blocked: [{ leafPath: pathStr, operand: 'temporal_limit', reasonCode: 'BLOCKED_OPERAND:temporal_limit' }],
            reasonCode: 'BLOCKED_OPERAND:temporal_limit'
          });
        }
        const tCtx = contracts?.temporalContext;
        const allowedScopes = String(node.scope || '').split('|').filter(Boolean);
        if (!tCtx || typeof tCtx !== 'object' || !allowedScopes.includes(tCtx.scope) || !Number.isInteger(tCtx.branchId) || tCtx.branchId < 1 || tCtx.branchId > 12) {
          return leafRes(rt.U, node.target ?? null, {
            blocked: [{ leafPath: pathStr, operand: 'temporal_limit', reasonCode: 'TEMPORAL_CONTEXT_MISSING' }],
            reasonCode: 'TEMPORAL_CONTEXT_MISSING'
          });
        }
        if (Array.isArray(node.branches) && node.branches.length > 0) {
          const limitChi = rt.normalizeChi(rt.DIA_CHI[tCtx.branchId]);
          const wanted = node.branches.map(rt.normalizeChi);
          if (!wanted.includes(limitChi)) return leafRes(rt.N, node.target ?? null);
          if (!Array.isArray(node.starIds) && !node.starCondition) {
            return leafRes(rt.M, node.target ?? null, { matched: [{ leafPath: pathStr, scope: tCtx.scope, branchId: tCtx.branchId }] });
          }
        }
        if (node.starCondition) {
          return evaluateFormationTreeV3Ext(node.starCondition, chartData, assignment, contracts, `${pathStr}.starCondition`);
        }
        if (Array.isArray(node.starIds) && node.starIds.length > 0) {
          const limitPalace = chart.palaces.find((p) => Number(p.branchId) === tCtx.branchId);
          if (!limitPalace) {
            return leafRes(rt.U, null, { blocked: [{ leafPath: pathStr, operand: 'temporal_limit', reasonCode: 'TEMPORAL_CONTEXT_MISSING' }], reasonCode: 'TEMPORAL_CONTEXT_MISSING' });
          }
          const zone = resolveZone(node.at ?? 'target', assignment);
          if (!rt.ZONES.includes(zone)) {
            return leafRes(rt.U, null, { blocked: [{ leafPath: pathStr, operand: String(node.at), reasonCode: 'CONVENTION_UNASSIGNED' }], reasonCode: 'CONVENTION_UNASSIGNED' });
          }
          const branches = rt.zoneIds(limitPalace, zone);
          return evalStarsQuantifiedInBranches(branches, node.starIds, 'all', chartData, null, pathStr);
        }
        return leafRes(rt.U, node.target ?? null, {
          blocked: [{ leafPath: pathStr, operand: 'temporal_limit', reasonCode: 'TEMPORAL_PREDICATE_UNSPECIFIED' }],
          reasonCode: 'TEMPORAL_PREDICATE_UNSPECIFIED'
        });
      }
      default:
        return leafRes(rt.U, node.target ?? null, {
          blocked: [{ leafPath: pathStr, operand: String(node.op), reasonCode: 'INVALID_LEAF' }],
          reasonCode: 'INVALID_LEAF'
        });
    }
  }

  function evaluateFormationTreeV3Ext(node, chartData, assignment = {}, contracts = {}, pathStr = '$', depth = 0, state = { nodes: 0 }) {
    state.nodes += 1;
    if (depth > rt.TREE_LIMITS.depth || state.nodes > rt.TREE_LIMITS.nodes) {
      return {
        status: rt.U,
        matched: [],
        missing: [],
        blocked: [{ leafPath: pathStr, operand: 'tree_limits', reasonCode: 'TREE_LIMIT_EXCEEDED' }],
        trace: [],
        anchors: { matched: [], anyUnresolved: [] }
      };
    }
    if (!node || typeof node !== 'object') {
      return {
        status: rt.U,
        matched: [],
        missing: [],
        blocked: [{ leafPath: pathStr, operand: 'node', reasonCode: 'INVALID_LEAF' }],
        trace: [],
        anchors: { matched: [], anyUnresolved: [] }
      };
    }
    if (node.op === 'not') {
      const inner = evaluateFormationTreeV3Ext(node.item, chartData, assignment, contracts, `${pathStr}.item`, depth + 1, state);
      const status = rt.kleeneNot(inner.status);
      return {
        status,
        matched: [],
        missing: status === rt.U ? inner.missing : [],
        blocked: status === rt.U ? inner.blocked : [],
        trace: [{ path: pathStr, op: 'not', status, children: [inner.trace] }],
        anchors: { matched: [], anyUnresolved: inner.anchors.anyUnresolved }
      };
    }
    if (node.op === 'and' || node.op === 'or') {
      const children = node.items.map((item, idx) =>
        evaluateFormationTreeV3Ext(item, chartData, assignment, contracts, `${pathStr}.items[${idx}]`, depth + 1, state)
      );
      const statuses = children.map((c) => c.status);
      const status = node.op === 'and' ? rt.kleeneAnd(statuses) : rt.kleeneOr(statuses);
      const allMatched = children.filter((c) => c.status === rt.M).flatMap((c) => c.matched);
      const matched = node.op === 'and'
        ? (status === rt.M ? allMatched : [])
        : (status === rt.M ? allMatched : []);
      const missing = status === rt.U ? children.filter((c) => c.status === rt.U).flatMap((c) => c.missing) : [];
      const blocked = status === rt.U ? children.filter((c) => c.status === rt.U).flatMap((c) => c.blocked) : [];
      const matchedAnchors = node.op === 'and'
        ? (status === rt.M ? uniq(children.flatMap((c) => c.anchors.matched)) : [])
        : (status === rt.M ? uniq(children.filter((c) => c.status === rt.M).flatMap((c) => c.anchors.matched)) : []);
      const anyUnresolved = uniq(children.flatMap((c) => c.anchors.anyUnresolved));
      return {
        status,
        matched,
        missing,
        blocked,
        trace: [{ path: pathStr, op: node.op, status, children: children.map((c) => c.trace) }],
        anchors: { matched: matchedAnchors, anyUnresolved }
      };
    }

    const r = evalLeaf(node, chartData, assignment, contracts, pathStr);
    const matchedAnchors = r.status === rt.M && r.target ? [r.target] : [];
    const anyUnresolved = r.status === rt.U ? [r.target ?? '*'] : [];
    return {
      status: r.status,
      matched: r.matched,
      missing: r.missing,
      blocked: r.blocked,
      trace: [{ path: pathStr, op: node.op, status: r.status, target: r.target ?? null }],
      anchors: { matched: matchedAnchors, anyUnresolved }
    };
  }

  function evaluateFormationV3Ext(def, chartHandle, { conventions = rt.TRUSTED_FORMATION_CONVENTIONS, contracts = {} } = {}) {
    const val = validateFormationDefinitionV3Ext(def, { conventions });
    if (!val.valid) {
      return {
        definitionId: def?.definitionId ?? null,
        formationId: def?.formationId ?? null,
        status: 'NOT_EVALUABLE',
        readingOutcome: 'NOT_EVALUABLE',
        reasonCodes: ['DEFINITION_INVALID'],
        validationErrors: val.errors,
        cachState: 'KHONG_XAC_DINH',
        matchedAnchors: [],
        blockedOperands: [],
        missingOperands: [],
        interpretationAllowed: false
      };
    }
    const rec = rt.formationChartRecord(chartHandle);
    if (!rec.valid) {
      return {
        definitionId: def.definitionId,
        formationId: def.formationId,
        status: 'NOT_EVALUABLE',
        readingOutcome: 'NOT_EVALUABLE',
        reasonCodes: ['CHART_INVALID'],
        cachState: 'KHONG_XAC_DINH',
        matchedAnchors: [],
        blockedOperands: [],
        missingOperands: [],
        interpretationAllowed: false
      };
    }
    const convMap = new Map((conventions ?? []).map((c) => [c.id, c]));
    const chartData = { chart: rec.chart, known: rec.known, markersKnown: rec.markersKnown === true, provenance: rec.provenance };

    const collectConvIds = (n) => {
      if (!n || typeof n !== 'object') return [];
      if (Array.isArray(n)) return n.flatMap(collectConvIds);
      const here = n.at && typeof n.at === 'object' && n.at.convention ? [n.at.convention] : [];
      return [...here, ...Object.values(n).flatMap(collectConvIds)];
    };

    const readingResults = def.readings.map((reading) => {
      const cIds = uniq([...collectConvIds(reading.condition), ...collectConvIds(reading.exclusion)]);
      let assignments = [{}];
      for (const cid of cIds) {
        const alts = convMap.get(cid)?.alternatives ?? [];
        assignments = assignments.flatMap((row) => alts.map((alt) => ({ ...row, [cid]: alt })));
      }
      const rows = assignments.map((assignment) => {
        const cond = evaluateFormationTreeV3Ext(reading.condition, chartData, assignment, contracts, '$');
        const excl = reading.exclusion ? evaluateFormationTreeV3Ext(reading.exclusion, chartData, assignment, contracts, '$') : null;
        const outcome = rt.classifyApplicability(cond.status, excl ? excl.status : null, false);
        const keepExcl = excl && cond.status !== rt.N;
        const blocked = [...cond.blocked, ...(keepExcl ? excl.blocked : [])];
        const missing = [...cond.missing, ...(keepExcl ? excl.missing : [])];
        return { assignment, cond, excl, outcome, blocked, missing };
      });
      const merged = rt.mergeConventionOutcomes(rows.map((r) => ({ assignment: r.assignment, outcome: r.outcome })), convMap);
      const blocked = uniq(rows.flatMap((r) => r.blocked.map((b) => b.reasonCode)));
      const missing = uniq(rows.flatMap((r) => r.missing.map((m) => `${m.operand}:${m.reasonCode}`)));
      const missingCodes = uniq(rows.flatMap((r) => r.missing.map((m) => m.reasonCode)).filter(Boolean));
      const matchedAnchors = uniq(rows.filter((r) => r.cond.status === rt.M).flatMap((r) => r.cond.anchors.matched));
      const readingOutcome = merged.status === 'APPLIES_UNDER_CONVENTION' ? 'APPLIES' : merged.status;
      return { readingId: reading.readingId, readingOutcome, mergedStatus: merged.status, condStatus: rows[0]?.cond.status, exclStatus: rows[0]?.excl?.status ?? null, blocked, missing, missingCodes, matchedAnchors, reasonCodes: merged.reasonCodes };
    });

    const mergedAll = rt.mergeReadings(readingResults.map((r) => r.mergedStatus), def.readingRelation ?? null);
    const blockedOperands = uniq(readingResults.flatMap((r) => r.blocked));
    const missingOperands = uniq(readingResults.flatMap((r) => r.missing));
    const missingCodes = uniq(readingResults.flatMap((r) => r.missingCodes));
    const readingOutcome = mergedAll.status;
    // Top status respects evidence/D-2 gating (APPLIES caps to UNRESOLVED unless explicit trusted D-2 + source evidence).
    const cap = rt.capBySource(readingOutcome, contracts?.trustedSourceEvidence ? 'COMPLETE' : 'MISSING', def.usage ?? 'unsourced_peer');
    const conflictOpen = Boolean(def.conflictHold) && def.conflictHold.decided !== true;
    const isPosOutcome = rt.isPositive(readingOutcome);
    const status = conflictOpen ? 'UNRESOLVED' : (contracts?.trustedD2Adopted === true ? cap.status : (isPosOutcome ? 'UNRESOLVED' : readingOutcome));
    const anchorsFilter = Array.isArray(def.anchors) && def.anchors.length > 0 ? def.anchors : null;
    const matchedAnchors = uniq(readingResults.flatMap((r) => r.matchedAnchors)).filter((a) => !anchorsFilter || anchorsFilter.includes(a));
    const reasonCodes = uniq([
      ...mergedAll.reasonCodes,
      ...readingResults.flatMap((r) => r.reasonCodes),
      ...(readingOutcome === 'DOES_NOT_APPLY' ? ['CONDITION_NOT_MET'] : []),
      ...(readingOutcome === 'EXCLUDED' ? ['BREAKING_CONDITION_MET'] : []),
      ...(readingOutcome === 'UNRESOLVED' ? [...missingCodes, ...blockedOperands] : []),
      ...(status === 'UNRESOLVED' && isPosOutcome && contracts?.trustedD2Adopted !== true ? ['D2_STRUCTURAL_NOT_ADOPTED'] : [])
    ]);
    const cachState = isPosOutcome
      ? 'THANH_CACH_STRUCTURAL'
      : readingOutcome === 'EXCLUDED'
        ? 'PHA_CACH'
        : readingOutcome === 'DOES_NOT_APPLY'
          ? 'KHONG_THANH_CACH'
          : 'CHUA_XAC_DINH';

    return {
      definitionId: def.definitionId,
      formationId: def.formationId,
      status,
      readingOutcome,
      reasonCodes,
      cachState,
      matchedAnchors,
      blockedOperands,
      missingOperands,
      readingStatuses: readingResults.map((r) => ({ readingId: r.readingId, outcome: r.readingOutcome, condStatus: r.condStatus, exclStatus: r.exclStatus })),
      interpretationAllowed: false
    };
  }

  return {
    SCHEMA_ID_V3_EXT,
    TARGET_IDS_EXT,
    LEAF_OPS_V3_EXT,
    ALLOWED_LEAF_KEYS_EXT,
    validateFormationDefinitionV3Ext,
    evaluateFormationTreeV3Ext,
    evaluateFormationV3Ext
  };
}

// ---------- Live Chart Casting & Parity ----------

export function castChartFromBirthInput(rt, input) {
  const b3 = rt.convertB3({ year: input.year, month: input.month, day: input.day });
  if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
    throw new Error(`Calendar conversion failed for ${JSON.stringify(input)}: ${JSON.stringify(b3)}`);
  }
  const hb = rt.hourBranchIndex(input.hour);
  const tv = rt.calculateTuVi(b3.lunar.canIndex, b3.lunar.chiIndex, b3.lunar.lunarDay, b3.lunar.lunarMonth, hb, input.gender, b3.lunar.isLeapMonth);
  const chart = rt.normalizeChart({ tuviInfo: tv, lunarInfo: b3.lunar, input });
  if (!chart.ok) {
    throw new Error(`normalizeChart failed for ${JSON.stringify(input)}`);
  }
  const prep = rt.prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
  if (!prep.valid) {
    throw new Error(`prepareFormationChart failed for ${JSON.stringify(input)}: ${JSON.stringify(prep.errors)}`);
  }
  const menhP = chart.palaces.find((p) => p.isMenh);
  const thanP = chart.palaces.find((p) => p.isThan);
  return {
    chart,
    handle: prep.handle,
    meta: {
      canIndex: b3.lunar.canIndex,
      chiIndex: b3.lunar.chiIndex,
      canName: b3.lunar.canName,
      chiName: b3.lunar.chiName,
      hourBranch: hb,
      menhBranchId: Number(menhP.branchId),
      menhBranchName: menhP.branchName,
      thanBranchId: Number(thanP.branchId),
      thanBranchName: thanP.branchName,
      cucName: typeof tv.cucInfo === 'string' ? tv.cucInfo : (tv.cucInfo?.name ?? null)
    }
  };
}

function toV1SyntheticEvalDef(def) {
  const clone = { ...def };
  clone.usage = 'synthetic_test_fixture';
  clone.formationId = String(def.formationId).startsWith('synthetic_') ? def.formationId : `synthetic_${def.formationId}`;
  clone.name = String(def.name).startsWith('synthetic_') ? def.name : `synthetic_${def.name}`;
  delete clone.source;
  delete clone.sourceCapture;
  delete clone.decisionConditions;
  return clone;
}

function makeCompleteSourcePool(def) {
  return new Map([[def.definitionId, { state: 'COMPLETE', digestVerified: true, literalFound: true }]]);
}

export function verifyAll85HistogramsLive(rt, histograms) {
  const CHI_DOC = ['Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi'];
  const CUC_NAME_TO_ID = { 'Thủy nhị cục': 2, 'Mộc tam cục': 3, 'Kim tứ cục': 4, 'Thổ ngũ cục': 5, 'Hỏa lục cục': 6 };
  const fix12 = (x) => ((x - 1) % 12 + 12) % 12 + 1;
  const stripBr = (s) => { const idx = s.indexOf(' ('); return idx >= 0 ? s.slice(0, idx) : s; };
  const boxStars = (box) => [...box.majorStars, ...box.goodStars, ...box.badStars].map(stripBr);

  const ALL_MAJORS = [
    'Tử Vi', 'Thiên Cơ', 'Thái Dương', 'Vũ Khúc', 'Thiên Đồng', 'Liêm Trinh',
    'Thiên Phủ', 'Thái Âm', 'Tham Lang', 'Cự Môn', 'Thiên Tướng', 'Thiên Lương', 'Thất Sát', 'Phá Quân'
  ];

  // Build factored orbit tables directly from live rt.calculateTuVi calls.
  const byMonthHb = Array.from({ length: 13 }, () => Array(13));
  for (let m = 1; m <= 12; m += 1) {
    for (let hb = 1; hb <= 12; hb += 1) {
      const tv = rt.calculateTuVi(0, 1, 1, m, hb, 1, false);
      const find = (n) => { for (let b = 1; b <= 12; b += 1) if (boxStars(tv.boxes[b]).includes(n)) return b; return 0; };
      byMonthHb[m][hb] = {
        menh: tv.menh, than: tv.than,
        taPhu: find('Tả Phù'), huuBat: find('Hữu Bật'), thienHinh: find('Thiên Hình'),
        vanXuong: find('Văn Xương'), vanKhuc: find('Văn Khúc'), diaKhong: find('Địa Không'), diaKiep: find('Địa Kiếp')
      };
    }
  }

  const cucByCanMenh = Array.from({ length: 10 }, () => Array(13).fill(0));
  const sampleMH = Array(13).fill(null);
  for (let m = 1; m <= 12; m += 1) {
    for (let hb = 1; hb <= 12; hb += 1) if (!sampleMH[byMonthHb[m][hb].menh]) sampleMH[byMonthHb[m][hb].menh] = [m, hb];
  }
  for (let can = 0; can < 10; can += 1) {
    const chi = can % 2 === 0 ? 1 : 2;
    for (let menh = 1; menh <= 12; menh += 1) {
      const [m, hb] = sampleMH[menh];
      cucByCanMenh[can][menh] = CUC_NAME_TO_ID[rt.calculateTuVi(can, chi, 1, m, hb, 1, false).cucInfo];
    }
  }

  const sampleCanMenhForCuc = {};
  for (let can = 0; can < 10; can += 1) {
    for (let menh = 1; menh <= 12; menh += 1) {
      const c = cucByCanMenh[can][menh];
      if (!sampleCanMenhForCuc[c]) sampleCanMenhForCuc[c] = [can, ...sampleMH[menh]];
    }
  }
  const majorByCucDay = { 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const cucId of [2, 3, 4, 5, 6]) {
    const [can, m, hb] = sampleCanMenhForCuc[cucId];
    const chi = can % 2 === 0 ? 1 : 2;
    for (let day = 1; day <= 30; day += 1) {
      const tv = rt.calculateTuVi(can, chi, day, m, hb, 1, false);
      const pos = {};
      const majorCount = Array(13).fill(0);
      for (let b = 1; b <= 12; b += 1) {
        const mList = tv.boxes[b].majorStars.map(stripBr);
        majorCount[b] = mList.length;
        for (const st of mList) pos[st] = b;
      }
      majorByCucDay[cucId][day] = { pos, majorCount };
    }
  }

  const stemInfo = [];
  for (let can = 0; can < 10; can += 1) {
    const chi = can % 2 === 0 ? 1 : 2;
    const tvM = rt.calculateTuVi(can, chi, 1, 1, 1, 1, false);
    const tvF = rt.calculateTuVi(can, chi, 1, 1, 1, -1, false);
    const find = (tv, n) => { for (let b = 1; b <= 12; b += 1) if (boxStars(tv.boxes[b]).includes(n)) return b; return 0; };
    let trietMask = 0;
    for (let b = 1; b <= 12; b += 1) if (tvM.boxes[b].isTriet) trietMask |= 1 << b;
    stemInfo[can] = {
      locTon: find(tvM, 'Lộc Tồn'), kinhDuong: find(tvM, 'Kình Dương'), daLa: find(tvM, 'Đà La'),
      thienKhoi: find(tvM, 'Thiên Khôi'), thienViet: find(tvM, 'Thiên Việt'), quocAn: find(tvM, 'Quốc Ấn'),
      trietMask,
      daiHao: { 1: find(tvM, 'Đại Hao'), '-1': find(tvF, 'Đại Hao') },
      tieuHao: { 1: find(tvM, 'Tiểu Hao'), '-1': find(tvF, 'Tiểu Hao') }
    };
  }

  const branchInfo = Array(13);
  for (let chi = 1; chi <= 12; chi += 1) {
    const tv = rt.calculateTuVi((chi - 1) % 2, chi, 1, 1, 1, 1, false);
    const find = (n) => { for (let b = 1; b <= 12; b += 1) if (boxStars(tv.boxes[b]).includes(n)) return b; return 0; };
    branchInfo[chi] = { thienMa: find('Thiên Mã') };
  }

  const sexagenaryPairs = [];
  const tuanMaskByCanChi = Array.from({ length: 10 }, () => Array(13).fill(0));
  const hoaLinh = Array.from({ length: 2 }, () => Array.from({ length: 13 }, () => Array.from({ length: 13 }, () => ({}))));
  for (let can = 0; can < 10; can += 1) {
    for (let chi = 1; chi <= 12; chi += 1) {
      if (can % 2 !== (chi - 1) % 2) continue;
      sexagenaryPairs.push([can, chi]);
      const tv = rt.calculateTuVi(can, chi, 1, 1, 1, 1, false);
      let mask = 0;
      for (let b = 1; b <= 12; b += 1) if (tv.boxes[b].isTuan) mask |= 1 << b;
      tuanMaskByCanChi[can][chi] = mask;
      if (can < 2) {
        for (let hb = 1; hb <= 12; hb += 1) {
          for (const g of [1, -1]) {
            const tvHL = rt.calculateTuVi(can, chi, 1, 1, hb, g, false);
            const find = (n) => { for (let b = 1; b <= 12; b += 1) if (boxStars(tvHL.boxes[b]).includes(n)) return b; return 0; };
            hoaLinh[can][chi][hb][g] = { hoaTinh: find('Hỏa Tinh'), linhTinh: find('Linh Tinh') };
          }
        }
      }
    }
  }

  // Spot-check 50 deterministic Sexagenary states (including Mậu and Nhâm) directly against full rt.calculateTuVi outputs.
  for (let i = 0; i < 50; i += 1) {
    const [can, chi] = sexagenaryPairs[(i * 7 + 4) % 60];
    const day = ((i * 11) % 30) + 1;
    const month = ((i * 5) % 12) + 1;
    const hb = ((i * 3) % 12) + 1;
    const g = i % 2 === 0 ? 1 : -1;
    const tv = rt.calculateTuVi(can, chi, day, month, hb, g, false);
    const mh = byMonthHb[month][hb];
    const cucId = cucByCanMenh[can][mh.menh];
    const maj = majorByCucDay[cucId][day].pos;
    const st = stemInfo[can];
    const th = rt.tuHoaMap[can];
    const hl = hoaLinh[can % 2][chi][hb][g];
    const posOf = (n) => maj[n] ?? (n === 'Tả Phù' ? mh.taPhu : n === 'Hữu Bật' ? mh.huuBat : n === 'Văn Xương' ? mh.vanXuong : n === 'Văn Khúc' ? mh.vanKhuc : n === 'Địa Không' ? mh.diaKhong : n === 'Địa Kiếp' ? mh.diaKiep : n === 'Thiên Hình' ? mh.thienHinh : n === 'Lộc Tồn' ? st.locTon : n === 'Kình Dương' ? st.kinhDuong : n === 'Đà La' ? st.daLa : n === 'Thiên Khôi' ? st.thienKhoi : n === 'Thiên Việt' ? st.thienViet : n === 'Quốc Ấn' ? st.quocAn : n === 'Đại Hao' ? st.daiHao[g] : n === 'Tiểu Hao' ? st.tieuHao[g] : n === 'Thiên Mã' ? branchInfo[chi].thienMa : n === 'Hỏa Tinh' ? hl.hoaTinh : n === 'Linh Tinh' ? hl.linhTinh : posOf(th[['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'].indexOf(n)]));
    if (tv.menh !== mh.menh || tv.than !== mh.than || CUC_NAME_TO_ID[tv.cucInfo] !== cucId) {
      throw new Error(`Factored calculateTuVi parity failed on state #${i}`);
    }
    for (const sName of [...ALL_MAJORS, 'Tả Phù', 'Hữu Bật', 'Văn Xương', 'Văn Khúc', 'Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ']) {
      if (!boxStars(tv.boxes[posOf(sName)]).includes(sName)) {
        throw new Error(`Factored calculateTuVi star mismatch on ${sName}`);
      }
    }
  }

  const trineMask = Array(13).fill(0);
  const tptcMask = Array(13).fill(0);
  const aspectMask = Array(13).fill(0);
  const oppOf = Array(13).fill(0);
  const prevOf = Array(13).fill(0);
  const nextOf = Array(13).fill(0);
  const nhiHopOf = [0, 2, 1, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3];
  for (let b = 1; b <= 12; b += 1) {
    const o = fix12(b + 6), t1 = fix12(b + 4), t2 = fix12(b + 8);
    oppOf[b] = o; prevOf[b] = fix12(b - 1); nextOf[b] = fix12(b + 1);
    trineMask[b] = (1 << b) | (1 << t1) | (1 << t2);
    tptcMask[b] = trineMask[b] | (1 << o);
    aspectMask[b] = (1 << o) | (1 << t1) | (1 << t2);
  }

  const M_MASK = {}, MVD_MASK = {}, H_MASK = {};
  for (const [k, tbl] of Object.entries(rt.starStatus)) {
    let m = 0, mvd = 0, h = 0;
    for (let b = 1; b <= 12; b += 1) {
      const g = tbl[String(b)];
      if (g === 'M') m |= 1 << b;
      if (g === 'M' || g === 'V' || g === 'Đ') mvd |= 1 << b;
      if (g === 'H') h |= 1 << b;
    }
    M_MASK[k] = m; MVD_MASK[k] = mvd; H_MASK[k] = h;
  }
  const NONHUA_17 = Object.keys(rt.starStatus).filter((k) => !k.startsWith('Hóa ') && k !== 'Lộc Tồn');
  const BENEFIC_12 = ['Thái Dương', 'Thái Âm', 'Thiên Cơ', 'Thiên Đồng', 'Thiên Lương', 'Thiên Phủ', 'Tử Vi', 'Vũ Khúc', 'Thiên Tướng', 'Văn Xương', 'Văn Khúc', 'Thiên Mã'];

  const acc = Object.fromEntries(histograms.map((h) => [h.histogramKey, { total: 0, menh: Array(13).fill(0), cuc: { 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 } }]));
  const hit = (k, menh, cucId, n = 1) => { const r = acc[k]; if (r) { r.total += n; r.menh[menh] += n; r.cuc[cucId] += n; } };
  const flank = (center, a, b) => (a === prevOf[center] && b === nextOf[center]) || (a === nextOf[center] && b === prevOf[center]);
  const inMask = (mask, b) => (mask & (1 << b)) !== 0;
  const B = { TY: 1, SUU: 2, DAN: 3, MAO: 4, THIN: 5, TY2: 6, NGO: 7, MUI: 8, THAN: 9, DAU: 10, TUAT: 11, HOI: 12 };
  const TUMO_MASK = (1 << B.THIN) | (1 << B.TUAT) | (1 << B.SUU) | (1 << B.MUI);
  const DAN_THAN = (1 << B.DAN) | (1 << B.THAN);
  const DAN_THAN_TY_NGO = DAN_THAN | (1 << B.TY) | (1 << B.NGO);
  const SUU_MUI = (1 << B.SUU) | (1 << B.MUI);
  const MAO_DAU = (1 << B.MAO) | (1 << B.DAU);
  const TY_HOI = (1 << B.TY2) | (1 << B.HOI);

  for (const [can, chi] of sexagenaryPairs) {
    const st = stemInfo[can], th = rt.tuHoaMap[can], par = can % 2;
    const loc = st.locTon, kinh = st.kinhDuong, da = st.daLa, khoi = st.thienKhoi, viet = st.thienViet, quocAn = st.quocAn;
    const triet = st.trietMask, tuan = tuanMaskByCanChi[can][chi], ma = branchInfo[chi].thienMa;

    for (let m = 1; m <= 12; m += 1) {
      for (let hb = 1; hb <= 12; hb += 1) {
        const mh = byMonthHb[m][hb];
        const menh = mh.menh, than = mh.than, cucId = cucByCanMenh[can][menh];
        const tai = fix12(menh + 8), quan = fix12(menh + 4), di = oppOf[menh];
        const mTrine = trineMask[menh], mTptc = tptcMask[menh], mAsp = aspectMask[menh], taiTptc = tptcMask[tai];
        const taPhu = mh.taPhu, huuBat = mh.huuBat, hinh = mh.thienHinh, xuong = mh.vanXuong, khuc = mh.vanKhuc, khong = mh.diaKhong, kiep = mh.diaKiep;
        const isDay = hb >= 4 && hb <= 9;
        const mtMask = (1 << menh) | (1 << than);

        for (let day = 1; day <= 30; day += 1) {
          const { pos, majorCount } = majorByCucDay[cucId][day];
          const getP = (n) => pos[n] ?? (n === 'Tả Phù' ? taPhu : n === 'Hữu Bật' ? huuBat : n === 'Văn Xương' ? xuong : n === 'Văn Khúc' ? khuc : n === 'Địa Không' ? khong : n === 'Địa Kiếp' ? kiep : n === 'Thiên Hình' ? hinh : n === 'Lộc Tồn' ? loc : n === 'Thiên Mã' ? ma : 0);
          const tuVi = pos['Tử Vi'], co = pos['Thiên Cơ'], sun = pos['Thái Dương'], vu = pos['Vũ Khúc'], dong = pos['Thiên Đồng'], liem = pos['Liêm Trinh'],
            phu = pos['Thiên Phủ'], moon = pos['Thái Âm'], tham = pos['Tham Lang'], cu = pos['Cự Môn'], tuong = pos['Thiên Tướng'], luong = pos['Thiên Lương'],
            sat = pos['Thất Sát'], pha = pos['Phá Quân'];
          const hLoc = getP(th[0]), hQuyen = getP(th[1]), hKhoa = getP(th[2]), hKy = getP(th[3]);

          if (menh === B.SUU && sun === B.TY && moon === B.HOI) hit('V05_impossible_suu_ty_hoi', menh, cucId, 2);
          if (menh === B.SUU && sun === B.TY2 && moon === B.DAU) hit('V05_w1_ps03_suu_ty_dau', menh, cucId, 2);
          if ((menh === B.MUI || quan === B.MUI) && sun === B.MAO && moon === B.HOI) hit('V05_mui_mao_hoi_combo06_overlap', menh, cucId, 2);
          if (cu === menh && sun === menh) hit('V07_menh_cu_nhat', menh, cucId, 2);
          if ((cu === menh && sun === menh) || (cu === quan && sun === quan)) hit('V07_menh_quan_cu_nhat', menh, cucId, 2);
          if (menh === B.DAN && cu === menh && sun === menh) hit('V07_menh_dan_only', menh, cucId, 2);
          if ((inMask(DAN_THAN, menh) && sat === menh && tuVi === di && phu === di) || (inMask(DAN_THAN, quan) && sat === quan && tuVi === oppOf[quan] && phu === oppOf[quan])) hit('V11_tan_bien_dan_than_menh_quan', menh, cucId, 2);
          if ((inMask(DAN_THAN_TY_NGO, menh) && sat === menh) || (inMask(DAN_THAN_TY_NGO, than) && sat === than)) hit('V11_w1_dan_than_ty_ngo_menh_than', menh, cucId, 2);
          if (inMask(SUU_MUI, menh) && tham === menh && vu === menh) hit('V12A_suu_mui_menh', menh, cucId, 2);
          if (menh === B.SUU && tham === menh && vu === menh) hit('V12B_suu_only_bug', menh, cucId, 2);
          if (inMask(TUMO_MASK, menh) && ((tham === menh && (vu === menh || vu === di)) || (vu === menh && (tham === menh || tham === di)))) hit('V12_w1_tumo_thuzo', menh, cucId, 2);
          if ((menh === B.THIN || menh === B.TUAT) && vu === menh && tham === di) hit('V12_108s_thin_tuat_opp', menh, cucId, 2);
          if (ma === menh && inMask(tuan | triet, menh)) hit('V26_t1_tuan_triet', menh, cucId, 2);
          if (ma === menh && (khong === menh || kiep === menh || khong === di || kiep === di)) hit('V26_108s_khong_kiep', menh, cucId, 2);
          if (inMask(DAN_THAN, menh) && inMask((1 << tai) | (1 << quan), tuVi) && inMask((1 << tai) | (1 << quan), phu)) hit('V34_w1_ps26_dan_than_trine', menh, cucId, 2);
          if (((tuVi === menh || phu === menh) && inMask(mAsp, tuVi === menh ? phu : tuVi)) || ((tuVi === quan || phu === quan) && inMask(aspectMask[quan], tuVi === quan ? phu : tuVi))) hit('V34_t1_menh_quan_aspect', menh, cucId, 2);
          if (menh === B.SUU && sun === B.TY && moon === B.HOI) hit('V38A_suu_ty_hoi_only_impossible', menh, cucId, 2);
          if ((inMask(SUU_MUI, menh) && sun === di && moon === di) || (inMask(SUU_MUI, quan) && sun === oppOf[quan] && moon === oppOf[quan])) hit('V38B_menh_quan_opp', menh, cucId, 2);
          if (inMask(SUU_MUI, menh) && sun === di && moon === di) hit('V38B_menh_only_opp', menh, cucId, 2);
          if (inMask(SUU_MUI, menh) && sun === menh && moon === menh) hit('V38_108s_same_suu_mui', menh, cucId, 2);
          if (flank(tuong, kinh, liem)) hit('V48A_tuong_flank_impossible', menh, cucId, 2);
          if (flank(quocAn, kinh, liem)) hit('V48B_quoc_an_flank_impossible', menh, cucId, 2);
          if ((hinh === menh && liem === menh) || (hinh === than && liem === than)) hit('V48_w1_ps35_hinh_liem_menh_than', menh, cucId, 2);
          if (hinh === menh && liem === menh) hit('V48_w1_ps35_hinh_liem_menh_only', menh, cucId, 2);
          if ((menh === B.TY || menh === B.NGO) && liem === menh && tuong === menh && kinh === menh) hit('V48_tc_108s_liem_tuong_kinh_ty_ngo', menh, cucId, 2);
          if (menh === B.NGO && sun === menh) hit('V55_menh_ngo_sun', menh, cucId, 2);
          if (inMask(mTptc, tuVi) && inMask(mTptc, phu) && inMask(mTptc, vu) && inMask(mTptc, tuong)) hit('C02_108s_menh_tptc', menh, cucId, 2);
          if (inMask(taiTptc, tuVi) && inMask(taiTptc, phu) && inMask(taiTptc, vu) && inMask(taiTptc, hQuyen) && inMask(taiTptc, hLoc)) hit('C02_w1_tai_quyen_loc', menh, cucId, 2);
          if (inMask(mTrine, sat) && inMask(mTrine, pha) && inMask(mTrine, tham)) {
            hit('C04_triad_menh_th', menh, cucId, 2);
            if (inMask(M_MASK['Thất Sát'], sat) && inMask(M_MASK['Phá Quân'], pha) && inMask(M_MASK['Tham Lang'], tham)) hit('C04_all_miao_impossible', menh, cucId, 2);
            if (inMask(MVD_MASK['Thất Sát'], sat) && inMask(MVD_MASK['Phá Quân'], pha) && inMask(MVD_MASK['Tham Lang'], tham)) hit('C04_all_mvd', menh, cucId, 2);
          }
          if (menh === B.MAO && sun === menh) { hit('C10_menh_mao', menh, cucId, 2); if (isDay) hit('C10_menh_mao_day', menh, cucId, 2); }
          if ((menh === B.MAO && sun === menh) || (quan === B.MAO && sun === quan)) hit('C10_menh_quan_mao', menh, cucId, 2);
          const set3 = new Set([hLoc, hQuyen, hKhoa]);
          if (set3.size === 3 && set3.has(menh) && set3.has(tai) && set3.has(quan) && !inMask(mTptc, kinh) && !inMask(mTptc, hKy)) hit('C16_ps13_strict_1_1_1_clean', menh, cucId, 2);
          if (inMask(mTptc, hLoc) && inMask(mTptc, hQuyen) && inMask(mTptc, hKhoa)) hit('C16_tptc_3hoa_all', menh, cucId, 2);
          if ((inMask(mTptc, hLoc) || inMask(mTptc, loc)) && inMask(mTptc, hQuyen) && inMask(mTptc, hKhoa)) hit('C16_ws3_loc_ton_sub', menh, cucId, 2);
          if (loc === menh && hLoc === menh) { hit('C17_ps14_both_menh', menh, cucId, 2); if (khong !== menh && kiep !== menh && hKy !== di) hit('C17_ps14_clean_no_kk_ky', menh, cucId, 2); }
          if (loc !== menh && hLoc !== menh && ((loc === tai && hLoc === quan) || (loc === quan && hLoc === tai))) hit('C17_ps15a_108s_split_tai_quan', menh, cucId, 2);
          if ((loc === menh && hLoc === di) || (hLoc === menh && loc === di)) hit('C17_ps15b_menh_opp', menh, cucId, 2);
          if (tuong === menh && flank(menh, kinh, da)) hit('C22_kinh_da_flank_tuong', menh, cucId, 2);
          if (tuong === menh && (flank(menh, hinh, hKy) || flank(menh, kinh, hKy))) {
            hit('C22_hinh_or_kinh_with_any_ky_flank_tuong', menh, cucId, 2);
            if (th[3] === 'Cự Môn') hit('C22_tc_tuong_flank_hinh_or_kinh_with_cu_ky', menh, cucId, 2);
          }
          if (majorCount[menh] === 0 && khong === menh) hit('C23_ps18_vcd_khong', menh, cucId, 2);
          if (khong === menh && kiep === menh) hit('C23_108s_khong_kiep_menh', menh, cucId, 2);
          if ((inMask((1 << B.HOI) | (1 << B.TY) | (1 << B.SUU), menh) && sun === menh && cu === menh) || (inMask((1 << B.TY2) | (1 << B.NGO) | (1 << B.MUI), menh) && moon === menh && cu === menh)) hit('C30_b3_default_impossible', menh, cucId, 2);
          if (inMask((1 << B.DAU) | (1 << B.TUAT) | (1 << B.HOI) | (1 << B.TY) | (1 << B.SUU), sun) && inMask((1 << B.MAO) | (1 << B.THIN) | (1 << B.TY2) | (1 << B.NGO) | (1 << B.MUI), moon) && inMask(mTptc, cu)) hit('C30_ps24_fan_bei_cu_tptc', menh, cucId, 2);
          if ((khoi === menh && viet === di) || (viet === menh && khoi === di)) hit('C35_ps27_opp_menh', menh, cucId, 2);
          if (inMask(mTptc, khoi) && inMask(mTptc, viet)) hit('C35_108s_tptc_menh', menh, cucId, 2);
          if (inMask(mTptc, xuong) && inMask(mTptc, khuc)) { hit('C37_ps44_xuong_khuc_tptc', menh, cucId, 2); if (inMask(mTptc, hKhoa)) hit('C37_ws3_with_khoa_tptc', menh, cucId, 2); }
          if (khuc === menh && cu === menh) hit('C46_menh_khuc_cu', menh, cucId, 2);
          if (khuc === cu) hit('C46_any_palace_khuc_cu', menh, cucId, 2);
          if (inMask(TY_HOI, menh) && majorCount[menh] === 1 && co === menh && moon === di) hit('C47_co_ty_hoi_sole', menh, cucId, 2);
          if ((menh === B.TY2 || menh === B.DAU) && co === menh) hit('C47_w1_co_ty_dau', menh, cucId, 2);
          if (inMask(SUU_MUI, menh) && liem === menh && sat === menh) hit('C50_ps45_liem_sat_menh', menh, cucId, 2);
          if (inMask(mTrine, loc) && hKy === di) hit('C53_w1_loc_ky_opp_menh_or_th', menh, cucId, 2);
          if (inMask(TY_HOI, menh) && ((dong === menh && luong === di) || (luong === menh && dong === di))) hit('C62_ps43_dong_luong_ty_hoi', menh, cucId, 2);
          if (inMask(TY_HOI, menh) && dong === menh && luong === di) hit('C62_only_dong_menh_ty_hoi', menh, cucId, 2);
          if (flank(menh, khoi, viet)) hit('P21_khoi_viet_flank_menh', menh, cucId, 2);
          if (ma === menh && tuong === menh && (loc === menh || loc === nextOf[menh] || hLoc === menh || hLoc === nextOf[menh])) hit('DG08_ma_tuong_loc_next_or_same', menh, cucId, 2);
          if (ma === menh && tuong === menh && (loc === prevOf[menh] || hLoc === prevOf[menh])) hit('DG08_ma_tuong_loc_prev', menh, cucId, 2);
          if ((loc === menh && hLoc === nhiHopOf[menh]) || (hLoc === menh && loc === nhiHopOf[menh])) hit('DG25_nhi_hop_loc_hoa', menh, cucId, 2);
          if (loc === menh && hLoc === menh) hit('DG25_same_palace_loc_hoa', menh, cucId, 2);
          if ((loc === menh && hLoc === di) || (hLoc === menh && loc === di)) hit('DG25_ext_opp_loc_hoa', menh, cucId, 2);
          if ((vu === menh && flank(menh, sun, moon)) || (vu === tai && flank(tai, sun, moon))) hit('DF02_w1_vukhu_flank', menh, cucId, 2);
          if (tai === B.MUI && phu === B.MUI && sun === B.NGO && moon === B.THAN) hit('DF02_w1_phu_mui_tai', menh, cucId, 2);

          for (const g of [1, -1]) {
            const { hoaTinh: hoa, linhTinh: linh } = hoaLinh[par][chi][hb][g];
            const dai = st.daiHao[g], tieu = st.tieuHao[g];
            if (tham === menh && hoa === menh) {
              hit('C13_same_menh', menh, cucId, 1);
              if (kinh !== menh && da !== menh && khong !== menh && kiep !== menh) hit('C13_same_menh_clean', menh, cucId, 1);
            }
            if (inMask(mTrine, tham) && inMask(mTrine, hoa) && !inMask(mTptc, kinh) && !inMask(mTptc, da) && !inMask(mTptc, linh) && !inMask(mTptc, khong) && !inMask(mTptc, kiep)) hit('C13_tam_hop_no_sat', menh, cucId, 1);
            if (tham === menh && linh === menh) {
              hit('C14_same_menh', menh, cucId, 1);
              if (kinh !== menh && da !== menh && khong !== menh && kiep !== menh) hit('C14_same_menh_clean', menh, cucId, 1);
              if (vu === menh) hit('C14_vukhu_cohost', menh, cucId, 1);
            }
            const t21 = menh === B.THIN || menh === B.TUAT;
            if (t21 && linh === menh && xuong === menh && da === menh && vu === menh) hit('C21_w1_same_thin_tuat', menh, cucId, 1);
            if (t21 && inMask(mTptc, linh) && inMask(mTptc, xuong) && inMask(mTptc, da) && inMask(mTptc, vu)) hit('C21_w1_tptc_thin_tuat', menh, cucId, 1);
            if (t21 && vu === menh && majorCount[menh] === 1 && tham === di && inMask(mTptc, linh) && inMask(mTptc, xuong) && inMask(mTptc, da)) hit('C21_108s_sole_vu_tham_opp', menh, cucId, 1);
            if (liem === di && (dai === di || tieu === di)) hit('C50_w1_thien_di_liem_hao', menh, cucId, 1);
            if (inMask(MAO_DAU, menh) && dai === menh && tieu === menh) hit('C56_b3_same_impossible', menh, cucId, 1);
            if (inMask(MAO_DAU, menh) && inMask(MAO_DAU, dai) && inMask(MAO_DAU, tieu)) hit('C56_t1_song_hao_mao_dau', menh, cucId, 1);
            if ((menh === B.DAN || menh === B.MAO) && (xuong === menh || khuc === menh) && (dai === menh || tieu === menh || dai === di || tieu === di)) hit('C56_w1_wenhao_dan_mao', menh, cucId, 1);
            if (flank(menh, hoa, linh)) hit('P27_hoa_linh_flank_menh', menh, cucId, 1);
            if (inMask(mtMask, kinh) && inMask(mtMask, da) && inMask(mtMask, hoa) && inMask(mtMask, linh)) hit('DP07_literal_4sat_impossible', menh, cucId, 1);
            const satInMt = (inMask(mtMask, kinh) ? 1 : 0) + (inMask(mtMask, da) ? 1 : 0) + (inMask(mtMask, hoa) ? 1 : 0) + (inMask(mtMask, linh) ? 1 : 0);
            if (satInMt >= 2) {
              if (NONHUA_17.some((sk) => { const b = getP(sk); return inMask(mtMask, b) && inMask(H_MASK[sk], b); })) hit('DP07_relaxed_ge2_nonhua17_ham', menh, cucId, 1);
              if (BENEFIC_12.some((sk) => { const b = getP(sk); return inMask(mtMask, b) && inMask(H_MASK[sk], b); })) hit('DP07_relaxed_ge2_benefic12_ham', menh, cucId, 1);
            }
          }
        }
      }
    }
  }

  for (const h of histograms) {
    const live = acc[h.histogramKey];
    if (!live) throw new Error(`Missing live histogram evaluator for ${h.histogramKey}`);
    if (live.total !== h.matchCount) {
      throw new Error(`Non-tautological Sexagenary histogram mismatch on ${h.histogramKey}: live=${live.total} vs artifact=${h.matchCount}`);
    }
    for (let i = 0; i < 12; i += 1) {
      const bName = CHI_DOC[i];
      if (live.menh[i + 1] !== h.menhBranches?.[bName]) {
        throw new Error(`Sexagenary branch mismatch on ${h.histogramKey}.${bName}: live=${live.menh[i + 1]} vs artifact=${h.menhBranches?.[bName]}`);
      }
    }
    for (const cid of [2, 3, 4, 5, 6]) {
      const cName = rt.CUC_SO_MAP[cid];
      if (live.cuc[cid] !== h.cucCounts?.[cName]) {
        throw new Error(`Sexagenary cuc mismatch on ${h.histogramKey}.${cName}: live=${live.cuc[cid]} vs artifact=${h.cucCounts?.[cName]}`);
      }
    }
  }
}

// ---------- Full Packet & Live Runtime Validation ----------

export async function validateFormationsAstExtSpecs({
  repoRoot = REPO_ROOT,
  specsPath,
  witnessesPath,
  readmePath,
  allowCustomReadmeOutsidePacket = false
} = {}) {
  const absRoot = path.resolve(repoRoot);
  const resolvedSpecsPath = specsPath ?? path.join(absRoot, PACKET_REL_DIR, SPECS_FILENAME);
  const resolvedWitnessesPath = witnessesPath ?? path.join(absRoot, PACKET_REL_DIR, WITNESSES_FILENAME);
  const resolvedReadmePath = readmePath ?? path.join(absRoot, PACKET_REL_DIR, README_FILENAME);

  const specsRaw = assertCleanUtf8Lf(resolvedSpecsPath);
  const witnessesRaw = assertCleanUtf8Lf(resolvedWitnessesPath);
  const readmeRaw = assertCleanUtf8Lf(resolvedReadmePath);

  assertZeroQuarantinedLiterals(specsRaw, SPECS_FILENAME);
  assertZeroQuarantinedLiterals(witnessesRaw, WITNESSES_FILENAME);
  assertZeroQuarantinedLiterals(readmeRaw, README_FILENAME);

  const specs = JSON.parse(specsRaw);
  const witnesses = JSON.parse(witnessesRaw);

  if (specs.schema !== SPEC_ARTIFACT_SCHEMA) throw new Error(`Unexpected specs.schema: ${specs.schema}`);
  if (witnesses.schema !== WITNESS_ARTIFACT_SCHEMA) throw new Error(`Unexpected witnesses.schema: ${witnesses.schema}`);
  if (specs.astExtSchemaId !== SCHEMA_ID_V3_EXT) throw new Error(`Unexpected astExtSchemaId: ${specs.astExtSchemaId}`);

  assertGovernanceLocks(specs, SPECS_FILENAME);
  assertGovernanceLocks(witnesses, WITNESSES_FILENAME);
  assertZeroEvaluativeKeys(specs, SPECS_FILENAME);
  assertZeroEvaluativeKeys(witnesses, WITNESSES_FILENAME);

  const rt = await loadLiveRuntime(absRoot);
  if (!allowCustomReadmeOutsidePacket) {
    await checkReadmeHygieneAndLinks({ repoRoot: absRoot, readmeRelDir: PACKET_REL_DIR, readmeText: readmeRaw, rt });
  } else {
    const tmpRel = path.relative(absRoot, path.dirname(resolvedReadmePath)).replace(/\\/g, '/');
    await checkReadmeHygieneAndLinks({ repoRoot: absRoot, readmeRelDir: tmpRel, readmeText: readmeRaw, rt });
  }

  const v3Ext = createV3ExtEvaluator(rt);
  const { createMinimalPerturbationEvaluatorV3Ext, evaluateFormationV3ExtSpecProbe } = await import(
    pathToFileURL(path.join(absRoot, 'backend/private/formationsV3Ext/evaluateExt.js')).href
  );
  const { createInertSpecProbeToken } = await import(
    pathToFileURL(path.join(absRoot, 'backend/private/formationsV3Ext/schemaAndAuthority.js')).href
  );
  const mpExtEvaluator = createMinimalPerturbationEvaluatorV3Ext();

  // 1. Confirm definitions.js:12 FUNCTION_IDS & #728 releasedSynthesisSections emits 0 palaceLinks for anchors: ['than'].
  const hasIncludeThanLine = rt.definitionsRawText.includes(
    "FUNCTION_IDS = new Set([...Object.values(FUNCTION_ID_BY_CHART_LABEL), 'than'])"
  );
  const hasOmitThanLine = rt.definitionsRawText.includes(
    'FUNCTION_IDS = new Set(Object.values(FUNCTION_ID_BY_CHART_LABEL))'
  );
  if (!hasIncludeThanLine && !hasOmitThanLine) {
    throw new Error('Expected definitions.js FUNCTION_IDS line to define FUNCTION_IDS from FUNCTION_ID_BY_CHART_LABEL');
  }

  const validThanProbeDef = {
    definitionId: 'PROBE-THAN-ANCHOR',
    formationId: 'synthetic_probe_than',
    name: 'synthetic_Probe Thân',
    usage: 'synthetic_test_fixture',
    anchors: ['than'],
    readings: [
      {
        readingId: 'R1',
        origin: 'SYNTHETIC',
        evidenceRef: 'probe',
        condition: { op: 'branch', target: 'than', branches: ['Tý'] },
        exclusion: null
      }
    ],
    decisionConditions: {},
    qualifiers: [],
    grades: [],
    limitations: [],
    unencodedClauses: [],
    formulaRef: null,
    readingRelation: null
  };
  const thanDefCheck = rt.validateFormationDefinition(validThanProbeDef, {
    conventions: rt.TRUSTED_FORMATION_CONVENTIONS
  });
  const thanExtCheck = v3Ext.validateFormationDefinitionV3Ext(validThanProbeDef, {
    conventions: rt.TRUSTED_FORMATION_CONVENTIONS
  });
  if (hasIncludeThanLine) {
    if (!thanDefCheck.valid || !thanExtCheck.valid) {
      throw new Error(
        `Expected post-#741 definitions.js FUNCTION_IDS and v3-ext validator to accept valid synthetic_test_fixture target/anchor "than": v1=${JSON.stringify(thanDefCheck.errors)} ext=${JSON.stringify(thanExtCheck.errors)}`
      );
    }
  } else if (thanDefCheck.valid) {
    throw new Error('Expected pre-#741 definitions.js FUNCTION_IDS to reject target "than"');
  }

  // Malformed, duplicate, unknown, or mismatched Thân definitions are still strictly rejected.
  const dupThanAnchorExt = v3Ext.validateFormationDefinitionV3Ext(
    { ...validThanProbeDef, anchors: ['than', 'than'] },
    { conventions: rt.TRUSTED_FORMATION_CONVENTIONS }
  );
  if (dupThanAnchorExt.valid || !dupThanAnchorExt.errors.some((e) => e.code === 'ANCHORS_INVALID')) {
    throw new Error('Expected duplicate "than" anchor (anchors:["than","than"]) to be rejected with ANCHORS_INVALID');
  }

  const unknownThanAnchorV1 = rt.validateFormationDefinition(
    { ...validThanProbeDef, anchors: ['than_invalid'] },
    { conventions: rt.TRUSTED_FORMATION_CONVENTIONS }
  );
  const unknownThanAnchorExt = v3Ext.validateFormationDefinitionV3Ext(
    { ...validThanProbeDef, anchors: ['than_invalid'] },
    { conventions: rt.TRUSTED_FORMATION_CONVENTIONS }
  );
  if (
    unknownThanAnchorV1.valid ||
    unknownThanAnchorExt.valid ||
    !unknownThanAnchorExt.errors.some((e) => e.code === 'ANCHORS_INVALID')
  ) {
    throw new Error('Expected unknown anchor "than_invalid" to be rejected with ANCHORS_INVALID');
  }

  const unknownThanTargetDef = {
    ...validThanProbeDef,
    readings: [
      {
        ...validThanProbeDef.readings[0],
        condition: { op: 'branch', target: 'than_invalid', branches: ['Tý'] }
      }
    ]
  };
  const unknownThanTargetV1 = rt.validateFormationDefinition(unknownThanTargetDef, {
    conventions: rt.TRUSTED_FORMATION_CONVENTIONS
  });
  const unknownThanTargetExt = v3Ext.validateFormationDefinitionV3Ext(unknownThanTargetDef, {
    conventions: rt.TRUSTED_FORMATION_CONVENTIONS
  });
  if (
    unknownThanTargetV1.valid ||
    unknownThanTargetExt.valid ||
    !unknownThanTargetExt.errors.some((e) => e.code === 'TARGET_INVALID')
  ) {
    throw new Error('Expected unknown target "than_invalid" to be rejected with TARGET_INVALID');
  }

  const emptyThanAnchorsV1 = rt.validateFormationDefinition(
    { ...validThanProbeDef, anchors: [] },
    { conventions: rt.TRUSTED_FORMATION_CONVENTIONS }
  );
  const emptyThanAnchorsExt = v3Ext.validateFormationDefinitionV3Ext(
    { ...validThanProbeDef, anchors: [] },
    { conventions: rt.TRUSTED_FORMATION_CONVENTIONS }
  );
  if (
    emptyThanAnchorsV1.valid ||
    emptyThanAnchorsExt.valid ||
    !emptyThanAnchorsExt.errors.some((e) => e.code === 'ANCHORS_INVALID')
  ) {
    throw new Error('Expected empty anchors (anchors:[]) to be rejected with ANCHORS_INVALID');
  }

  const forbiddenThanProseV1 = rt.validateFormationDefinition(
    { ...validThanProbeDef, meaning: 'test' },
    { conventions: rt.TRUSTED_FORMATION_CONVENTIONS }
  );
  const forbiddenThanProseExt = v3Ext.validateFormationDefinitionV3Ext(
    { ...validThanProbeDef, meaning: 'test' },
    { conventions: rt.TRUSTED_FORMATION_CONVENTIONS }
  );
  if (forbiddenThanProseV1.valid || forbiddenThanProseExt.valid) {
    throw new Error('Expected forbidden prose/scoring key (meaning:"test") on a "than" definition to be rejected');
  }

  const cwIndex = new Map((witnesses.chartRegistry ?? []).map((c) => [c.chartWitnessId, c]));
  const cwCastCache = new Map();
  const getChartCast = (cwIdOrInput) => {
    if (typeof cwIdOrInput === 'string') {
      if (!cwCastCache.has(cwIdOrInput)) {
        const entry = cwIndex.get(cwIdOrInput);
        if (!entry) throw new Error(`Unknown chartWitnessId in packet registry: ${cwIdOrInput}`);
        cwCastCache.set(cwIdOrInput, castChartFromBirthInput(rt, entry.birthInput));
      }
      return cwCastCache.get(cwIdOrInput);
    }
    return castChartFromBirthInput(rt, cwIdOrInput);
  };

  const cw01Cast = getChartCast('CW-01');
  const customLinkage = rt.buildFormationLinkage(cw01Cast.chart, () => ({
    status: 'EVALUATED',
    results: [{
      definitionId: 'FD-SYNTH-THAN-ONLY',
      formationId: 'synth_than_only',
      usage: 'synthetic_test_fixture',
      status: 'APPLIES',
      anchors: ['than'],
      matchedAnchors: ['than'],
      interpretationAllowed: false
    }]
  }));
  const thanPalaceLinkCount = Object.values(customLinkage.palaceLinks ?? {}).flat().length;
  if (customLinkage.status !== 'EVALUATED' || customLinkage.items.length !== 1 || thanPalaceLinkCount !== 0) {
    throw new Error(`Expected #728 releasedSynthesisSections.js palaceLinks to emit 0 entries for anchors:['than'], got ${thanPalaceLinkCount}`);
  }
  const defaultEvalFn = await rt.defaultFormationEvaluator();
  const defaultLinkage = rt.buildFormationLinkage(cw01Cast.chart, defaultEvalFn);
  if (
    !defaultLinkage ||
    defaultLinkage.scope !== 'REGISTERED_V1_DEFINITIONS_NATAL' ||
    defaultLinkage.d2Authority?.proseEligibility !== 'WITHHELD' ||
    defaultLinkage.interpretationAllowed !== false
  ) {
    throw new Error('Expected default #728 buildFormationLinkage to stay WITHHELD with interpretationAllowed:false');
  }

  // Verify all >= 84 chartRegistry entries via live engine cast.
  const registry = witnesses.chartRegistry ?? [];
  if (registry.length < 84) {
    throw new Error(`Expected >= 84 chartRegistry entries, got ${registry.length}`);
  }
  for (const cw of registry) {
    const c = getChartCast(cw.chartWitnessId);
    if (cw.expectedCanYear && c.meta.canName !== cw.expectedCanYear) {
      throw new Error(`Chart registry ${cw.chartWitnessId} canYear expected ${cw.expectedCanYear}, got ${c.meta.canName}`);
    }
    if (cw.expectedMenhBranch && rt.normalizeChi(c.meta.menhBranchName) !== rt.normalizeChi(cw.expectedMenhBranch)) {
      throw new Error(`Chart registry ${cw.chartWitnessId} menhBranch expected ${cw.expectedMenhBranch}, got ${c.meta.menhBranchName}`);
    }
    if (cw.expectedThanBranch && rt.normalizeChi(c.meta.thanBranchName) !== rt.normalizeChi(cw.expectedThanBranch)) {
      throw new Error(`Chart registry ${cw.chartWitnessId} thanBranch expected ${cw.expectedThanBranch}, got ${c.meta.thanBranchName}`);
    }
    if (cw.expectedCuc && c.meta.cucName !== cw.expectedCuc) {
      throw new Error(`Chart registry ${cw.chartWitnessId} cuc expected ${cw.expectedCuc}, got ${c.meta.cucName}`);
    }
  }

  // 2. Check 10 EXT-01..EXT-10 specs, EXT-10 allowedKeys parity, 0 ID collisions, and exact 55-candidate parity vs formation-predicate-specs.json.
  const extList = specs.extensions ?? [];
  if (extList.length !== 10) throw new Error(`Expected 10 extensions, got ${extList.length}`);
  for (let i = 0; i < EXT_EXTENSION_IDS.length; i += 1) {
    if (extList[i]?.extensionId !== EXT_EXTENSION_IDS[i]) {
      throw new Error(`Extension index ${i} expected ${EXT_EXTENSION_IDS[i]}, got ${extList[i]?.extensionId}`);
    }
  }
  const ext10SchemaKeys = new Set(extList[9]?.schema?.allowedKeys ?? []);
  const ext10EvalKeys = new Set(ALLOWED_LEAF_KEYS_EXT.temporal_limit);
  if (ext10SchemaKeys.size !== ext10EvalKeys.size || [...ext10EvalKeys].some((k) => !ext10SchemaKeys.has(k))) {
    throw new Error(`EXT-10 schema.allowedKeys mismatch vs ALLOWED_LEAF_KEYS_EXT.temporal_limit`);
  }

  const upstreamSpecsPath = path.join(absRoot, 'docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-predicate-specs.json');
  const upstreamSpecs = JSON.parse(fs.readFileSync(upstreamSpecsPath, 'utf8'));
  const upstreamByFid = new Map([
    ...(upstreamSpecs.priority1Unencoded26 ?? []).map((x) => [x.combinationId ?? x.upstreamRuleId, { bucket: 'P1A_UNENCODED_26', disp: x.disposition, spec: x.researchSpecId }]),
    ...(upstreamSpecs.priority1W1Missing29 ?? []).map((x) => [x.combinationId ?? x.upstreamRuleId, { bucket: 'P1B_W1_MISSING_29', disp: x.disposition, spec: x.researchSpecId }])
  ]);
  if (upstreamByFid.size !== 55) {
    throw new Error(`Expected 55 upstream candidates in formation-predicate-specs.json, got ${upstreamByFid.size}`);
  }

  const existingDefIds = new Set(rt.TRUSTED_FORMATION_DEFINITIONS.map((d) => d.definitionId));
  const existingFormIds = new Set(rt.TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));
  const accounting = specs.complete55CandidateAccounting;
  if (!accounting || accounting.totalCandidatesAccounted !== 55 || accounting.p1aCount !== 26 || accounting.p1bCount !== 29) {
    throw new Error('Invalid complete55CandidateAccounting counts');
  }
  const seen55Ids = new Set();
  let p1aSeen = 0;
  let p1bSeen = 0;
  for (const [disp, expectedCount] of Object.entries(EXPECTED_55_DISPOSITIONS)) {
    const items = accounting.candidatesByDisposition?.[disp];
    if (!Array.isArray(items) || items.length !== expectedCount) {
      throw new Error(`Disposition ${disp} expected ${expectedCount} candidates, got ${items?.length}`);
    }
    for (const item of items) {
      if (seen55Ids.has(item.formationId)) throw new Error(`Duplicate candidate formationId in 55-accounting: ${item.formationId}`);
      seen55Ids.add(item.formationId);
      if (existingFormIds.has(item.formationId) || existingDefIds.has(item.formationId)) {
        throw new Error(`Candidate formationId collides with committed catalogV1/V2: ${item.formationId}`);
      }
      const up = upstreamByFid.get(item.formationId);
      if (!up || up.bucket !== item.bucket || up.disp !== disp || up.spec !== item.researchSpecId) {
        throw new Error(`55-candidate parity mismatch vs formation-predicate-specs.json on ${item.formationId}`);
      }
      if (item.bucket === 'P1A_UNENCODED_26') p1aSeen += 1;
      else if (item.bucket === 'P1B_W1_MISSING_29') p1bSeen += 1;
      else throw new Error(`Invalid candidate bucket ${item.bucket} on ${item.formationId}`);
    }
  }
  if (seen55Ids.size !== 55 || p1aSeen !== 26 || p1bSeen !== 29) {
    throw new Error(`Unexpected 55-accounting totals: size=${seen55Ids.size}, P1A=${p1aSeen}, P1B=${p1bSeen}`);
  }

  // Verify epistemicTag coverage across specs & witnesses.
  for (const group of [specs.pureGeometrySpecs7, specs.safeGatedSpecs9, specs.supportingExtensionSpecs7, specs.disputedDualProfileSpecs24, specs.temporalGatedSpecs8, specs.deprecationAndUnreachableProofs7]) {
    if (!Array.isArray(group)) throw new Error('Missing candidate section in ast-v3-ext-executable-specs.json');
    for (const entry of group) {
      if (!ALLOWED_EPISTEMIC_TAGS.has(entry.epistemicTag)) {
        throw new Error(`Missing or invalid epistemicTag on ${entry.formationId ?? entry.candidateId}: ${entry.epistemicTag}`);
      }
    }
  }

  // 3. Recompute all 7 SAFE_PURE_GEOMETRY_NOW rules live in BOTH unmodified formationsV3 and v3-ext.
  if (specs.pureGeometrySpecs7.length !== 7) throw new Error(`Expected 7 pureGeometrySpecs7, got ${specs.pureGeometrySpecs7.length}`);
  const pure7Verified = [];
  for (const spec of specs.pureGeometrySpecs7) {
    const def = {
      definitionId: spec.definitionId,
      formationId: spec.formationId,
      name: spec.name,
      usage: 'unsourced_peer',
      researchRef: `${PACKET_REL_DIR}/${SPECS_FILENAME}#${spec.formationId}`,
      formulaRef: null,
      readings: [{ readingId: 'R1', origin: 'SOURCE_STATED', evidenceRef: spec.researchSpecId, condition: spec.astTree, exclusion: null }],
      limitations: [],
      readingRelation: null,
      qualifiers: [],
      grades: [],
      anchors: spec.anchors,
      unencodedClauses: []
    };
    const v1Def = toV1SyntheticEvalDef(def);
    if (existingDefIds.has(def.definitionId)) throw new Error(`Colliding definitionId: ${def.definitionId}`);
    const valV1 = rt.validateFormationDefinition(v1Def, { conventions: rt.TRUSTED_FORMATION_CONVENTIONS });
    if (!valV1.valid) throw new Error(`Pure geometry rule ${spec.formationId} failed unmodified V1 validation: ${JSON.stringify(valV1.errors)}`);
    const valExt = v3Ext.validateFormationDefinitionV3Ext(def);
    if (!valExt.valid) throw new Error(`Pure geometry rule ${spec.formationId} failed v3-ext validation: ${JSON.stringify(valExt.errors)}`);

    const chk = spec.unmodifiedFormationsV3Check;
    const posCast = getChartCast(chk.positiveWitnessCwId);
    const negCast = getChartCast(chk.negativeWitnessCwId);
    const evNoSrc = rt.evaluateFormation(v1Def.definitionId, posCast.handle, { definitions: [v1Def], sources: [] });
    const evWithSrc = rt.evaluateFormation(v1Def.definitionId, posCast.handle, { definitions: [v1Def], sources: makeCompleteSourcePool(v1Def) });
    const evNeg = rt.evaluateFormation(v1Def.definitionId, negCast.handle, { definitions: [v1Def], sources: makeCompleteSourcePool(v1Def) });

    if (evNoSrc.status !== 'UNRESOLVED' || evNoSrc.readings?.[0]?.outcome !== 'APPLIES') {
      throw new Error(`Pure7 ${spec.formationId} positive without source expected UNRESOLVED/APPLIES, got ${evNoSrc.status}/${evNoSrc.readings?.[0]?.outcome}`);
    }
    if (evWithSrc.status !== 'APPLIES') {
      throw new Error(`Pure7 ${spec.formationId} positive with COMPLETE source expected APPLIES, got ${evWithSrc.status}`);
    }
    if (evNeg.status !== 'DOES_NOT_APPLY') {
      throw new Error(`Pure7 ${spec.formationId} negative expected DOES_NOT_APPLY, got ${evNeg.status}`);
    }
    const extPos = v3Ext.evaluateFormationV3Ext(def, posCast.handle, { contracts: contractsFromMode('INACTIVE_DEFAULT') });
    const extNeg = v3Ext.evaluateFormationV3Ext(def, negCast.handle, { contracts: contractsFromMode('INACTIVE_DEFAULT') });
    if (extPos.readingOutcome !== 'APPLIES' || extPos.status !== 'UNRESOLVED' || extNeg.status !== 'DOES_NOT_APPLY') {
      throw new Error(`Pure7 ${spec.formationId} v3-ext parity mismatch`);
    }
    pure7Verified.push(spec.formationId);
  }

  // 4. Verify all 9 SAFE_GATED specs + 7 supporting extension vectors on v3-ext.
  if (specs.safeGatedSpecs9.length !== 9) throw new Error(`Expected 9 safeGatedSpecs9, got ${specs.safeGatedSpecs9.length}`);
  if (specs.supportingExtensionSpecs7.length !== 7) throw new Error(`Expected 7 supportingExtensionSpecs7, got ${specs.supportingExtensionSpecs7.length}`);
  let gatedVectorsChecked = 0;
  for (const spec of [...specs.safeGatedSpecs9, ...specs.supportingExtensionSpecs7]) {
    const def = {
      definitionId: spec.definitionId,
      formationId: spec.formationId,
      name: spec.name,
      usage: 'unsourced_peer',
      formulaRef: null,
      readings: [{ readingId: 'R1', origin: 'SOURCE_STATED', evidenceRef: spec.researchSpecId, condition: spec.astV3ExtCondition, exclusion: spec.astV3ExtExclusion ?? null }],
      limitations: [],
      readingRelation: null,
      qualifiers: [],
      grades: [],
      anchors: spec.anchors,
      unencodedClauses: []
    };
    if (existingDefIds.has(def.definitionId)) throw new Error(`Colliding definitionId: ${def.definitionId}`);
    const valExt = v3Ext.validateFormationDefinitionV3Ext(def);
    if (!valExt.valid) throw new Error(`v3-ext validation failed on ${def.definitionId}: ${JSON.stringify(valExt.errors)}`);

    for (const vec of spec.verifiedTestVectors) {
      const cast = getChartCast(vec.chartWitnessId ?? vec.solarInput);
      const contracts = contractsFromMode(vec.contractsMode, vec.temporalContext ? { temporalContext: vec.temporalContext } : {});
      const out = v3Ext.evaluateFormationV3Ext(def, cast.handle, { contracts });
      if (out.readingOutcome !== vec.readingOutcome) {
        throw new Error(`Vector mismatch ${spec.formationId} [${vec.label}]: expected readingOutcome=${vec.readingOutcome}, got ${out.readingOutcome}`);
      }
      const expectedTop = vec.topStatus ?? vec.topStatusWithoutD2;
      if (expectedTop && out.status !== expectedTop) {
        throw new Error(`Vector mismatch ${spec.formationId} [${vec.label}]: expected topStatus=${expectedTop}, got ${out.status}`);
      }
      if (Array.isArray(vec.blockedOperands)) {
        for (const b of vec.blockedOperands) {
          if (!out.blockedOperands.includes(b)) {
            throw new Error(`Vector mismatch ${spec.formationId} [${vec.label}]: missing blockedOperand ${b} in ${JSON.stringify(out.blockedOperands)}`);
          }
        }
      }
      if (Array.isArray(vec.matchedAnchors)) {
        for (const a of vec.matchedAnchors) {
          if (!out.matchedAnchors.includes(a)) {
            throw new Error(`Vector mismatch ${spec.formationId} [${vec.label}]: missing matchedAnchor ${a}`);
          }
        }
      }
      gatedVectorsChecked += 1;
    }
  }

  // 5. Verify all 24 Disputed Dual-Profile specs + 9 catalogV2 Conflict replacements + 8 Temporal dingza specs + 7 Deprecated/Unreachable proofs.
  if (specs.disputedDualProfileSpecs24.length !== 24) throw new Error(`Expected 24 disputedDualProfileSpecs24`);
  let disputedProbesVerified = 0;
  for (const d of specs.disputedDualProfileSpecs24) {
    if (!seen55Ids.has(d.formationId)) throw new Error(`Disputed formationId ${d.formationId} missing from 55-accounting`);
    for (const [pname, prof] of Object.entries(d.schoolProfiles ?? {})) {
      if (!prof?.present || !prof.astV3Ext) continue;
      const pDef = {
        definitionId: `PROF-${d.formationId}-${pname}`.toUpperCase(),
        formationId: d.formationId,
        name: d.nameVi,
        usage: 'unsourced_peer',
        readings: [{ readingId: 'R1', origin: 'RESEARCH_ENUMERATED', evidenceRef: prof.evidenceRef ?? pname, condition: prof.astV3Ext, exclusion: prof.exclusionAstV3Ext ?? null }],
        qualifiers: [],
        anchors: ['menh']
      };
      const pv = v3Ext.validateFormationDefinitionV3Ext(pDef);
      if (!pv.valid) throw new Error(`Profile AST invalid ${d.formationId}/${pname}: ${JSON.stringify(pv.errors)}`);
      // Also run inert check on CW-01 to confirm fail-closed determinism.
      const resDefault = v3Ext.evaluateFormationV3Ext(pDef, cw01Cast.handle, { contracts: contractsFromMode('INACTIVE_DEFAULT') });
      if (resDefault.status === 'NOT_EVALUABLE' || resDefault.interpretationAllowed !== false) {
        throw new Error(`Profile AST execution error on ${d.formationId}/${pname}`);
      }
      if (d.formationId === 'combo_16' && pname === 'W1_QUANSHU') {
        const cw31Cast = getChartCast('CW-31');
        const resD3 = v3Ext.evaluateFormationV3Ext(pDef, cw31Cast.handle, { contracts: contractsFromMode('TEST_FLAG_D3_ACTIVE') });
        if (resD3.blockedOperands.includes('UNDEFINED_SOURCE_SET') || resD3.readingOutcome !== 'APPLIES') {
          throw new Error(`Expected combo_16 W1_QUANSHU one_per_palace to evaluate cleanly with starIds on CW-31, got ${JSON.stringify(resD3)}`);
        }
      }
    }
    const probe = d.v3ExecutableProbe;
    const draftDef = probe?.v3DraftDefinition;
    if (!draftDef || existingDefIds.has(draftDef.definitionId)) {
      throw new Error(`Missing or colliding disputed probe definition for ${d.formationId}`);
    }
    const valV1 = rt.validateFormationDefinition(draftDef, { conventions: rt.TRUSTED_FORMATION_CONVENTIONS });
    if (!valV1.valid) throw new Error(`Disputed probe ${draftDef.definitionId} failed V1 validation`);
    const v1ProbeDef = toV1SyntheticEvalDef(draftDef);
    for (const evalKey of ['positiveChartEval', 'negativeChartEval', 'trineOnlyWideningProbeEval', 'alternateCcwChartEval', 'mau1988ProbeEval']) {
      if (!probe[evalKey]) continue;
      const pe = probe[evalKey];
      const cast = getChartCast(pe.cwId ?? pe.birthInput);
      const actual = rt.evaluateFormation(v1ProbeDef.definitionId, cast.handle, {
        definitions: [v1ProbeDef],
        sources: makeCompleteSourcePool(v1ProbeDef)
      });
      const tuHoaBlocked = actual.blockedOperands.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa');
      if (tuHoaBlocked) {
        if (actual.status !== 'UNRESOLVED') {
          throw new Error(`Disputed probe ${d.formationId}.${evalKey} with BLOCKED_OPERAND:tu_hoa must fail closed UNRESOLVED, got ${actual.status}`);
        }
      } else if (actual.status !== pe.status) {
        throw new Error(`Disputed probe ${d.formationId}.${evalKey} status mismatch: expected ${pe.status}, got ${actual.status}`);
      }
      if (!tuHoaBlocked && Array.isArray(pe.matchedAnchors)) {
        const expectedA = [...pe.matchedAnchors].sort().join(',');
        const actualA = [...actual.matchedAnchors].sort().join(',');
        if (expectedA !== actualA) throw new Error(`Disputed probe ${d.formationId}.${evalKey} anchors mismatch: ${actualA} vs ${expectedA}`);
      }
      disputedProbesVerified += 1;
    }
  }

  if (specs.catalogV2ConflictReplacements9.length !== 9) throw new Error('Expected 9 catalogV2ConflictReplacements9');
  let cleanReplDefsVerified = 0;
  for (const grp of specs.catalogV2ConflictReplacements9) {
    if (!Array.isArray(grp.cleanReplacementDefinitions) || grp.cleanReplacementDefinitions.length === 0) {
      throw new Error(`Empty cleanReplacementDefinitions in ${grp.conflictGroup}`);
    }
    for (const def of grp.cleanReplacementDefinitions) {
      if (existingDefIds.has(def.definitionId)) throw new Error(`Replacement definitionId collision: ${def.definitionId}`);
      const valV1 = rt.validateFormationDefinition(def, { conventions: rt.TRUSTED_FORMATION_CONVENTIONS });
      if (!valV1.valid) throw new Error(`Replacement def ${def.definitionId} invalid: ${JSON.stringify(valV1.errors)}`);
      const v1ReplDef = toV1SyntheticEvalDef(def);
      const res = rt.evaluateFormation(v1ReplDef.definitionId, cw01Cast.handle, {
        definitions: [v1ReplDef],
        sources: []
      });
      if (def.conflictHold && res.status !== 'UNRESOLVED') {
        throw new Error(`Held replacement ${def.definitionId} did not remain UNRESOLVED`);
      }
      cleanReplDefsVerified += 1;
    }
  }

  if (specs.temporalGatedSpecs8.length !== 8) throw new Error('Expected 8 temporalGatedSpecs8');
  for (const t of specs.temporalGatedSpecs8) {
    const tDef = {
      definitionId: t.v3FailClosedWrapper?.definitionId ?? `TEMP-${t.formationId}`,
      formationId: t.formationId,
      name: t.nameVi,
      usage: 'unsourced_peer',
      readings: [{ readingId: 'R1', origin: 'SOURCE_STATED', evidenceRef: t.researchSpecId, condition: t.astV3Ext, exclusion: null }],
      qualifiers: [],
      anchors: ['menh']
    };
    if (existingDefIds.has(tDef.definitionId)) throw new Error(`Temporal defId collision: ${tDef.definitionId}`);
    const valExt = v3Ext.validateFormationDefinitionV3Ext(tDef);
    if (!valExt.valid) throw new Error(`Temporal AST invalid ${t.formationId}: ${JSON.stringify(valExt.errors)}`);
    // Assert fail-closed UNRESOLVED under default, forged non-boolean, AND missing temporalContext.
    for (const mode of ['INACTIVE_DEFAULT', 'FORGED_NON_BOOLEAN_D7_FLAG', 'TEST_FLAG_D7_ACTIVE']) {
      const res = v3Ext.evaluateFormationV3Ext(tDef, cw01Cast.handle, { contracts: contractsFromMode(mode) });
      if (res.status !== 'UNRESOLVED' || res.readingOutcome !== 'UNRESOLVED' || res.interpretationAllowed !== false) {
        throw new Error(`Temporal ${t.formationId} bypassed D-7 fail-closed gate under mode=${mode}: status=${res.status}`);
      }
    }
    // Also verify unmodified V1 rejects temporal_limit cleanly as DEFINITION_INVALID.
    const v1Rej = rt.validateFormationDefinition(toV1SyntheticEvalDef({
      ...tDef,
      formulaRef: null,
      limitations: [],
      grades: [],
      unencodedClauses: [],
      readingRelation: null
    }), { conventions: rt.TRUSTED_FORMATION_CONVENTIONS });
    if (v1Rej.valid) throw new Error(`Expected unmodified V1 to reject temporal_limit on ${t.formationId}`);
  }

  if (specs.deprecationAndUnreachableProofs7.length !== 7) throw new Error('Expected 7 deprecationAndUnreachableProofs7');

  // 6. Live re-cast & evaluate ALL minimal-perturbation (posChart, negChart) pairs + negative boundary fixtures.
  const mpSection = witnesses.minimalPerturbationWitnesses;
  if (!mpSection || mpSection.pairs.length !== 44) {
    throw new Error(`Expected 44 minimalPerturbationWitnesses pairs, got ${mpSection?.pairs?.length}`);
  }
  const mpDefsByKey = new Map((mpSection.mpSyntheticDefinitions ?? []).map((d) => [d.definitionKey, d.definition ?? d]));
  const mpValidated = [];
  for (const pair of mpSection.pairs) {
    const def = mpDefsByKey.get(pair.definitionKey);
    if (!def) throw new Error(`Missing MP synthetic definition for ${pair.definitionKey}`);
    const v1Def = toV1SyntheticEvalDef(def);
    const valV1 = rt.validateFormationDefinition(v1Def, { conventions: rt.TRUSTED_FORMATION_CONVENTIONS });
    if (!valV1.valid) throw new Error(`MP definition ${pair.definitionKey} failed V1 validation: ${JSON.stringify(valV1.errors)}`);

    const posCast = castChartFromBirthInput(rt, pair.posChart);
    const negCast = castChartFromBirthInput(rt, pair.negChart);

    // Confirm cached cast metadata if declared on the pair matches live cast across all 5 fields.
    for (const [side, liveMeta, cachedMeta] of [
      ['posChart', posCast.meta, pair.posCastMeta],
      ['negChart', negCast.meta, pair.negCastMeta]
    ]) {
      if (!cachedMeta) continue;
      if (
        liveMeta.canName !== cachedMeta.canYear ||
        rt.normalizeChi(liveMeta.chiName) !== rt.normalizeChi(cachedMeta.chiYear) ||
        rt.normalizeChi(liveMeta.menhBranchName) !== rt.normalizeChi(cachedMeta.menhBranch) ||
        rt.normalizeChi(liveMeta.thanBranchName) !== rt.normalizeChi(cachedMeta.thanBranch) ||
        liveMeta.cucName !== cachedMeta.cucInfo
      ) {
        throw new Error(`MP ${pair.pairId} ${side} live cast metadata mismatch: live=${JSON.stringify(liveMeta)} vs cached=${JSON.stringify(cachedMeta)}`);
      }
    }

    const posNoSrcV1 = rt.evaluateFormation(v1Def.definitionId, posCast.handle, { definitions: [v1Def], sources: [] });
    const posWithSrcV1 = rt.evaluateFormation(v1Def.definitionId, posCast.handle, { definitions: [v1Def], sources: makeCompleteSourcePool(v1Def) });
    const negWithSrcV1 = rt.evaluateFormation(v1Def.definitionId, negCast.handle, { definitions: [v1Def], sources: makeCompleteSourcePool(v1Def) });

    const v1BlockedByTuHoa = posWithSrcV1.blockedOperands.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa');
    if (v1BlockedByTuHoa && posWithSrcV1.status !== 'UNRESOLVED') {
      throw new Error(`MP ${pair.pairId} V1 BLOCKED_OPERAND:tu_hoa must fail closed UNRESOLVED, got ${posWithSrcV1.status}`);
    }
    const posNoSrc = v1BlockedByTuHoa ? mpExtEvaluator(def, posCast, 'WITHOUT_SOURCE') : posNoSrcV1;
    const posWithSrc = v1BlockedByTuHoa ? mpExtEvaluator(def, posCast, 'WITH_COMPLETE_SOURCE') : posWithSrcV1;
    const negWithSrc = v1BlockedByTuHoa ? mpExtEvaluator(def, negCast, 'WITH_COMPLETE_SOURCE') : negWithSrcV1;

    if (posNoSrc.status !== pair.statusWithoutSource) {
      throw new Error(`MP ${pair.pairId} posNoSrc expected ${pair.statusWithoutSource}, got ${posNoSrc.status}`);
    }
    if (posWithSrc.status !== pair.statusWithCompleteSource || posWithSrc.status !== 'APPLIES') {
      throw new Error(`MP ${pair.pairId} posWithSrc expected ${pair.statusWithCompleteSource}/APPLIES, got ${posWithSrc.status}`);
    }
    if (negWithSrc.status !== pair.negativeStatusWithCompleteSource) {
      throw new Error(`MP ${pair.pairId} negWithSrc expected ${pair.negativeStatusWithCompleteSource}, got ${negWithSrc.status}`);
    }
    const expectedNeg = pair.perturbationType === 'PHA_CACH_BREAKER_EXCL' ? 'EXCLUDED' : 'DOES_NOT_APPLY';
    if (negWithSrc.status !== expectedNeg) {
      throw new Error(`MP ${pair.pairId} perturbationType ${pair.perturbationType} expected ${expectedNeg}, got ${negWithSrc.status}`);
    }
    mpValidated.push(pair.pairId);
  }

  // Verify boundary negative fixtures covering EXT-01..EXT-10 & #728 palaceLinks gap.
  const bFixtures = witnesses.boundaryNegativeFixtures ?? [];
  if (bFixtures.length < 10) throw new Error(`Expected >=10 boundaryNegativeFixtures, got ${bFixtures.length}`);
  for (const bf of bFixtures) {
    if (!ALLOWED_EPISTEMIC_TAGS.has(bf.epistemicTag)) {
      throw new Error(`Invalid epistemicTag on boundary fixture ${bf.fixtureId}`);
    }
    if (bf.kind === 'V3_EXT_NEGATIVE') {
      const def = bf.definition;
      if (existingDefIds.has(def.definitionId)) throw new Error(`Colliding fixture defId ${def.definitionId}`);
      let handle;
      if (bf.syntheticPartialSpec) {
        const baseCast = getChartCast(bf.syntheticPartialSpec.fromChartWitnessId);
        let chartCopy = structuredClone(baseCast.chart);
        if (Array.isArray(bf.syntheticPartialSpec.keepStarIds)) {
          const keep = new Set(bf.syntheticPartialSpec.keepStarIds);
          chartCopy.byStarId = Object.fromEntries(
            Object.entries(chartCopy.byStarId).filter(([sid]) => keep.has(sid))
          );
          chartCopy.palaces = chartCopy.palaces.map((p) => ({
            ...p,
            stars: (p.stars ?? []).filter((s) => keep.has(s.starId))
          }));
        }
        if ('genderOverride' in bf.syntheticPartialSpec) {
          chartCopy = { ...chartCopy, input: { ...chartCopy.input, gender: bf.syntheticPartialSpec.genderOverride } };
        }
        const prep = rt.prepareFormationChart({
          chart: chartCopy,
          provenance: bf.syntheticPartialSpec.provenance
        });
        if (!prep.valid) {
          throw new Error(`Boundary fixture ${bf.fixtureId} syntheticPartialSpec invalid: ${JSON.stringify(prep.errors)}`);
        }
        handle = prep.handle;
      } else if (bf.syntheticPartialChart) {
        const prep = rt.prepareFormationChart({
          chart: bf.syntheticPartialChart.chart,
          provenance: bf.syntheticPartialChart.provenance
        });
        if (!prep.valid) {
          throw new Error(`Boundary fixture ${bf.fixtureId} syntheticPartialChart invalid: ${JSON.stringify(prep.errors)}`);
        }
        handle = prep.handle;
      } else {
        handle = getChartCast(bf.chartWitnessId ?? bf.birthInput).handle;
      }
      const contracts = contractsFromMode(bf.contractsMode, bf.contractsOverride ?? {});
      const out = v3Ext.evaluateFormationV3Ext(def, handle, { contracts });
      if (out.status !== bf.expectedStatus || out.readingOutcome !== bf.expectedReadingOutcome) {
        throw new Error(`Boundary fixture ${bf.fixtureId} expected (${bf.expectedStatus}/${bf.expectedReadingOutcome}), got (${out.status}/${out.readingOutcome})`);
      }
      if (bf.expectedReasonCode && !out.reasonCodes.includes(bf.expectedReasonCode)) {
        throw new Error(`Boundary fixture ${bf.fixtureId} missing reasonCode ${bf.expectedReasonCode} in ${JSON.stringify(out.reasonCodes)}`);
      }
      if (out.interpretationAllowed !== false) {
        throw new Error(`Boundary fixture ${bf.fixtureId} leaked interpretationAllowed=true`);
      }
    } else if (bf.kind === 'VALIDATION_REJECTION') {
      const v = bf.engine === 'V1'
        ? rt.validateFormationDefinition(bf.definition, { conventions: rt.TRUSTED_FORMATION_CONVENTIONS })
        : v3Ext.validateFormationDefinitionV3Ext(bf.definition);
      if (v.valid !== false) throw new Error(`Boundary fixture ${bf.fixtureId} expected validation rejection`);
    } else if (bf.kind === 'PR728_THAN_PALACE_LINKS_GAP') {
      const cast = getChartCast(bf.chartWitnessId ?? 'CW-01');
      const link = rt.buildFormationLinkage(cast.chart, () => ({ status: 'EVALUATED', results: [bf.syntheticItem] }));
      const linksCount = Object.values(link.palaceLinks ?? {}).flat().length;
      if (link.status !== 'EVALUATED' || link.items.length !== 1 || linksCount !== bf.expectedPalaceLinksCount) {
        throw new Error(`Boundary fixture ${bf.fixtureId} expected palaceLinksCount=${bf.expectedPalaceLinksCount}, got ${linksCount}`);
      }
    } else {
      throw new Error(`Unknown boundary fixture kind ${bf.kind}`);
    }
  }

  // 7. Verify all 85 Sexagenary 518,400-state histograms non-tautologically via live calculateTuVi + cross-check specs exactMatchCount.
  const histograms = witnesses.sexagenaryHistograms ?? [];
  if (histograms.length !== 85) throw new Error(`Expected 85 sexagenaryHistograms, got ${histograms.length}`);
  const seenHistKeys = new Set();
  for (const h of histograms) {
    if (!h.histogramKey || seenHistKeys.has(h.histogramKey)) {
      throw new Error(`Missing or duplicate histogramKey: ${h.histogramKey}`);
    }
    seenHistKeys.add(h.histogramKey);
    if (h.totalStates !== SEXAGENARY_TOTAL_STATES) {
      throw new Error(`Histogram ${h.histogramKey} totalStates=${h.totalStates} !== ${SEXAGENARY_TOTAL_STATES}`);
    }
    if (!Number.isInteger(h.matchCount) || h.matchCount < 0 || h.matchCount > SEXAGENARY_TOTAL_STATES) {
      throw new Error(`Histogram ${h.histogramKey} invalid matchCount=${h.matchCount}`);
    }
    const branchSum = Object.values(h.menhBranches ?? {}).reduce((acc, n) => acc + n, 0);
    if (branchSum !== h.matchCount) {
      throw new Error(`Histogram ${h.histogramKey} branchSum=${branchSum} !== matchCount=${h.matchCount}`);
    }
    const cucSum = Object.values(h.cucCounts ?? {}).reduce((acc, n) => acc + n, 0);
    if (cucSum !== h.matchCount) {
      throw new Error(`Histogram ${h.histogramKey} cucSum=${cucSum} !== matchCount=${h.matchCount}`);
    }
  }
  verifyAll85HistogramsLive(rt, histograms);

  // Cross-check exactMatchCount / histogramMatchCounts in ast-v3-ext-executable-specs.json against verified histograms.
  const histMap = new Map(histograms.map((h) => [h.histogramKey, h.matchCount]));
  for (const d of specs.disputedDualProfileSpecs24) {
    for (const [pname, prof] of Object.entries(d.schoolProfiles ?? {})) {
      if (prof?.present && prof.histogramKey) {
        const expected = histMap.get(prof.histogramKey);
        if (expected === undefined || prof.exactMatchCount !== expected) {
          throw new Error(`Specs exactMatchCount drift on ${d.formationId}.${pname} (${prof.histogramKey}): spec=${prof.exactMatchCount} vs verified=${expected}`);
        }
      }
    }
  }
  for (const grp of specs.catalogV2ConflictReplacements9) {
    for (const [hk, cnt] of Object.entries(grp.histogramMatchCounts ?? {})) {
      const expected = histMap.get(hk);
      if (expected === undefined || cnt !== expected) {
        throw new Error(`Repl9 histogramMatchCounts drift on ${grp.conflictGroup}.${hk}: spec=${cnt} vs verified=${expected}`);
      }
    }
  }

  // Spot-check Mậu 1988 live charts (Hữu Bật = Hóa Khoa) directly through calculateTuVi + formationsV3!
  const cw85 = getChartCast('CW-85');
  const cw86 = getChartCast('CW-86');
  if (cw85.meta.canName !== 'Mậu' || cw86.meta.canName !== 'Mậu') {
    throw new Error('Expected CW-85 and CW-86 to cast as Mậu birth stem');
  }
  const d3SpotToken = createInertSpecProbeToken({ d3TuHoaActive: true, trustedSourceEvidence: true });
  const c37SpecDef = toV1SyntheticEvalDef(specs.disputedDualProfileSpecs24.find((d) => d.formationId === 'combo_37').v3ExecutableProbe.v3DraftDefinition);
  const c37Cw85V1 = rt.evaluateFormation(c37SpecDef.definitionId, cw85.handle, { definitions: [c37SpecDef], sources: makeCompleteSourcePool(c37SpecDef) });
  if (c37Cw85V1.status !== 'UNRESOLVED' || !c37Cw85V1.blockedOperands.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa')) {
    throw new Error(`Expected V1 CW-85 C37 without D-3 gate to fail closed UNRESOLVED (BLOCKED_OPERAND:tu_hoa), got ${c37Cw85V1.status}`);
  }
  const c37Cw85Res = evaluateFormationV3ExtSpecProbe(c37SpecDef, cw85, {
    sources: makeCompleteSourcePool(c37SpecDef),
    probeToken: d3SpotToken
  });
  if (c37Cw85Res.status !== 'APPLIES') {
    throw new Error(`Expected CW-85 (Mậu Hữu Bật = Hóa Khoa) to evaluate APPLIES on C37 under 5-profile D-3 unanimity, got ${c37Cw85Res.status}`);
  }
  const c16Ws3SpotDef = toV1SyntheticEvalDef({
    definitionId: 'SPOT-C16-WS3-MAU-1988',
    formationId: 'combo_16',
    name: 'C16 WS3 Loc Ton Sub',
    usage: 'unsourced_peer',
    researchRef: `${PACKET_REL_DIR}/${SPECS_FILENAME}#combo_16`,
    formulaRef: null,
    readings: [{
      readingId: 'R_WS3_SUB',
      origin: 'SYNTHETIC',
      evidenceRef: 'WS3:607 Mậu Hữu Bật = Hóa Khoa + Lộc Tồn + Quyền',
      condition: {
        op: 'and',
        items: [
          { op: 'stars_in_zone', target: 'menh', starIds: ['hoa_khoa', 'hoa_quyen'], at: 'tam_phuong_tu_chinh', quantifier: 'all' },
          { op: 'stars_in_zone', target: 'menh', starIds: ['hoa_loc', 'loc_ton'], at: 'tam_phuong_tu_chinh', quantifier: 'any' }
        ]
      },
      exclusion: null
    }],
    limitations: [],
    readingRelation: null,
    qualifiers: [],
    grades: [],
    anchors: ['menh'],
    unencodedClauses: []
  });
  const c16Cw86V1 = rt.evaluateFormation(c16Ws3SpotDef.definitionId, cw86.handle, { definitions: [c16Ws3SpotDef], sources: makeCompleteSourcePool(c16Ws3SpotDef) });
  if (c16Cw86V1.status !== 'UNRESOLVED' || !c16Cw86V1.blockedOperands.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa')) {
    throw new Error(`Expected V1 CW-86 C16 without D-3 gate to fail closed UNRESOLVED (BLOCKED_OPERAND:tu_hoa), got ${c16Cw86V1.status}`);
  }
  const c16Cw86Res = evaluateFormationV3ExtSpecProbe(c16Ws3SpotDef, cw86, {
    sources: makeCompleteSourcePool(c16Ws3SpotDef),
    probeToken: d3SpotToken
  });
  if (c16Cw86Res.status !== 'APPLIES') {
    throw new Error(`Expected CW-86 (Mậu Hữu Bật = Hóa Khoa + Lộc Tồn) to evaluate APPLIES on C16 WS3:607 under 5-profile D-3 unanimity, got ${c16Cw86Res.status}`);
  }

  return {
    ok: true,
    schema: SPEC_ARTIFACT_SCHEMA,
    astExtSchemaId: SCHEMA_ID_V3_EXT,
    extensionsCount: extList.length,
    chartRegistryVerifiedCount: registry.length,
    totalCandidatesAccounted: seen55Ids.size,
    p1aCount: p1aSeen,
    p1bCount: p1bSeen,
    pureGeometryVerifiedCount: pure7Verified.length,
    gatedVectorsVerifiedCount: gatedVectorsChecked,
    disputedProbesVerifiedCount: disputedProbesVerified,
    cleanReplacementDefsVerifiedCount: cleanReplDefsVerified,
    temporalFailClosedVerifiedCount: specs.temporalGatedSpecs8.length,
    deprecatedAndUnreachableCount: specs.deprecationAndUnreachableProofs7.length,
    minimalPerturbationPairsVerifiedCount: mpValidated.length,
    boundaryNegativeFixturesVerifiedCount: bFixtures.length,
    histogramsVerifiedCount: histograms.length,
    definitionsJsOmitsThan: hasOmitThanLine,
    definitionsJsSupportsThan: hasIncludeThanLine,
    pr728PalaceLinksForThanAnchorsCount: thanPalaceLinkCount
  };
}

export async function assertValidFormationsAstExtSpecs(opts) {
  return validateFormationsAstExtSpecs(opts);
}

const invokedPath = process.argv[1] ? path.resolve(process.argv[1]) : null;
if (invokedPath && path.resolve(__filename) === invokedPath) {
  try {
    const summary = await validateFormationsAstExtSpecs();
    console.log(JSON.stringify(summary, null, 2));
  } catch (err) {
    console.error(err?.stack ?? String(err));
    process.exitCode = 1;
  }
}
