// Layer 2 AST v3-ext schema validator, input sanitizer, school-profile validator, and fail-closed authority gate resolver.
// Pure ESM module: zero filesystem I/O, zero network/HTTP/env/console, zero evaluative scoring, all outputs deep-frozen.
import { types } from 'node:util';
import { THIEN_CAN, DIA_CHI } from '../../src/engine/constants.js';
import { FUNCTION_ID_BY_CHART_LABEL } from '../../src/engine/palaceCatalog.js';
import { listCatalogStars } from '../../src/engine/starCatalog.js';
import { normalizeChi } from '../../src/engine/starNames.js';
import { formulaByName } from '../../src/data/formulaV1.mjs';
import {
  ZONES,
  LEAF_OPS,
  MARKER_SCOPE_UNSPECIFIED,
  MARKER_LEAF_CONTRACT,
  BRIGHTNESS_LEAF_CONTRACT,
} from '../../src/knowledge/semantics/formationsV3/leaves.js';
import { TRUSTED_FORMATION_CONVENTIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import {
  activeDecisions,
  authorityMode,
  decisionLanes,
  inspectAuthority,
  COMBINED_AUTHORITY_MODE,
  DECISION_LANES,
} from '../../src/knowledge/semantics/domainContracts/authority.js';
import { AUTHORITY_MODES, DK } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import { v2ActiveStagedKeys } from '../../src/knowledge/semantics/domainContracts/d245Contracts.js';
import { d7ConventionAdoption } from '../../src/knowledge/semantics/domainContracts/d7Temporal.js';

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object' || seen.has(value)) return value;
  seen.add(value);
  if (!Object.isFrozen(value)) {
    const keys = Object.getOwnPropertyNames(value);
    for (let i = 0; i < keys.length; i += 1) {
      deepFreeze(value[keys[i]], seen);
    }
    Object.freeze(value);
  }
  return value;
}

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sortedUnique = (items) => [...new Set(items)].sort(compareStrings);
const isNonEmptyString = (v) => typeof v === 'string' && v.trim().length > 0;

// ---- Exported Frozen Constants ------------------------------------------------------------------------------------

export const SCHEMA_ID_V3_EXT = 'b3.formations-ast/3-ext';
export const SCHEMA_ID_V1 = 'b3.formations-ast/1';

export const TREE_LIMITS_V3_EXT = Object.freeze({
  depth: 8,
  nodes: 64,
});

const MAX_COMPOSITE_CHILDREN = 16;
const MAX_STAR_IDS_PER_LEAF = 16;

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
  'EXT-10-temporal_limit',
]);

export const V1_LEAF_OPS = Object.freeze([...LEAF_OPS]);

export const EXT_LEAF_OPS = Object.freeze([
  'sole_major',
  'co_host_any_palace',
  'birth_stem',
  'birth_time',
  'gender',
  'relative_offset_branch',
  'tu_hoa_on_star',
  'palace_co_residence',
  'one_per_palace',
  'temporal_limit',
]);

export const LEAF_OPS_V3_EXT = Object.freeze([...V1_LEAF_OPS, ...EXT_LEAF_OPS]);

export const TARGET_IDS_EXT = Object.freeze(
  [...new Set([...Object.values(FUNCTION_ID_BY_CHART_LABEL), 'than'])],
);

export const SCHOOL_PROFILES_V3_EXT = Object.freeze([
  'vn-tam-hop-default',
  'W1_QUANSHU',
  'T1_TAN_BIEN',
  'TRUNG_CHAU',
  'TRUNG_CHAU_LUC',
  'TRUNG_CHAU_VUONG',
]);

export const QUARANTINED_SCHOOL_PROFILE_ID = 'MODERN_HEURISTIC_DO_NOT_ADOPT';
export const DEFAULT_V1_SCHOOL_PROFILE_ID = 'vn-tam-hop-default';

export const ALLOWED_LEAF_KEYS_EXT = deepFreeze({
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
  temporal_limit: [
    'op',
    'scope',
    'target',
    'starIds',
    'at',
    'branches',
    'condition',
    'ageMin',
    'sequence',
    'starCondition',
  ],
});

export const GOVERNANCE_LOCKS_V3_EXT = Object.freeze({
  schemaVersion: SCHEMA_ID_V3_EXT,
  publication: 'WITHHELD',
  editorialRelease: 'WITHHELD',
  interpretationAllowed: false,
  promotedToCatalog: false,
});

export const FORBIDDEN_EVALUATIVE_TOKENS = Object.freeze([
  'confidence',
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

// ---- Internal Sets & Catalogs -------------------------------------------------------------------------------------

const TARGET_ID_SET = new Set(TARGET_IDS_EXT);
const V1_OP_SET = new Set(V1_LEAF_OPS);
const EXT_OP_SET = new Set(EXT_LEAF_OPS);
const SCHOOL_PROFILE_SET = new Set(SCHOOL_PROFILES_V3_EXT);
const VALID_CHI_SET = new Set(DIA_CHI.slice(1).map((c) => normalizeChi(c)));
const VALID_CAN_SET = new Set(THIEN_CAN);
const VALID_GRADES_SET = new Set(['M', 'V', 'Đ', 'B', 'H']);
const HUA_ID_SET = new Set(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
const TEMPORAL_SCOPE_SET = new Set(['da_han', 'tieu_han', 'luu_nien', 'er_xian']);
const ALL_CATALOG_STARS = listCatalogStars();
const STAR_BY_ID = new Map(ALL_CATALOG_STARS.map((s) => [s.starId, s]));

const FORBIDDEN_PROTOTYPE_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const FORBIDDEN_EVALUATIVE_SET = new Set(FORBIDDEN_EVALUATIVE_TOKENS);
const FORBIDDEN_INTERPRETIVE_KEYS = new Set([
  'meaning',
  'text',
  'polarity',
  'netPolarity',
  'net_polarity',
  'valence',
  'fortune',
  'good',
  'bad',
  'prose',
  'summary',
  'advice',
]);
const DENIED_TRUE_GOVERNANCE_KEYS = new Set([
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
  'proseAllowed',
]);

const VALID_USAGES = new Set([
  'source_bound',
  'capture_bound',
  'unsourced_peer',
  'synthetic_test_fixture',
  'inert_spec_candidate',
]);
const VALID_ORIGINS = new Set([
  'SOURCE_STATED',
  'REVIEW_A',
  'REVIEW_B',
  'FORMULA_V1_GEOMETRY',
  'RESEARCH_ENUMERATED',
  'SYNTHETIC',
  'SCHOOL_PROFILE_SPEC',
]);
const VALID_DISPOSITIONS = new Set(['ENCODED', 'QUALIFIER', 'NON_GATING']);
const VALID_READING_RELATIONS = new Set([
  'UNRESOLVED_SOURCE_DISAGREEMENT',
  'GENUINE_CONTRADICTION',
]);

// ---- Defensive Plain-Data Sanitizer -------------------------------------------------------------------------------

function readSafeOptionData(holder, key, fallback) {
  if (holder === undefined) return { ok: true, value: fallback, reasonCode: null };
  const desc = Object.getOwnPropertyDescriptor(holder, key);
  if (!desc) return { ok: true, value: fallback, reasonCode: null };
  if (!Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined) {
    return { ok: false, value: undefined, reasonCode: 'ACCESSOR_TRAP_DETECTED' };
  }
  return { ok: true, value: desc.value === undefined ? fallback : desc.value, reasonCode: null };
}

function validatePlainOptionsEnvelope(options) {
  if (options === undefined) return { ok: true, reasonCode: null };
  if (options === null || typeof options !== 'object') {
    return { ok: false, reasonCode: 'INVALID_GUARD_OPTIONS' };
  }
  if (types.isProxy(options)) {
    return { ok: false, reasonCode: 'PROXY_DETECTED' };
  }
  if (Array.isArray(options)) {
    return { ok: false, reasonCode: 'INVALID_GUARD_OPTIONS' };
  }
  const proto = Object.getPrototypeOf(options);
  if (proto !== Object.prototype && proto !== null) {
    return { ok: false, reasonCode: 'NON_PLAIN_PROTOTYPE' };
  }
  if (Object.getOwnPropertySymbols(options).length > 0) {
    return { ok: false, reasonCode: 'SYMBOL_KEY_DETECTED' };
  }
  const descs = Object.getOwnPropertyDescriptors(options);
  const names = Object.getOwnPropertyNames(descs);
  for (let i = 0; i < names.length; i += 1) {
    const k = names[i];
    if (FORBIDDEN_PROTOTYPE_KEYS.has(k)) {
      return { ok: false, reasonCode: 'FORBIDDEN_PROTOTYPE_KEY' };
    }
    const d = descs[k];
    if (!Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined || !d.enumerable) {
      return { ok: false, reasonCode: 'ACCESSOR_TRAP_DETECTED' };
    }
  }
  return { ok: true, reasonCode: null };
}

const DEFAULT_MAX_STRING_LEN = 1 << 20;

/**
 * Defensive plain-data clone & validator.
 * Checks Proxy slots (`util.types.isProxy`), prototypes, symbol keys, and `Object.getOwnPropertyDescriptors`
 * BEFORE reading any property value so caller getters/Proxy traps can never execute.
 */
export function guardSafePlainData(value, options) {
  const optEnv = validatePlainOptionsEnvelope(options);
  if (!optEnv.ok) {
    return deepFreeze({
      ok: false,
      valid: false,
      value: undefined,
      reasonCode: optEnv.reasonCode,
      path: '$options',
      nodeCount: 0,
      maxDepthSeen: 0,
    });
  }

  const maxDepthRes = readSafeOptionData(options, 'maxDepth', 20);
  const maxNodesRes = readSafeOptionData(options, 'maxNodes', 2048);
  const allowUndefRes = readSafeOptionData(options, 'allowUndefined', false);
  const maxDepth = maxDepthRes.value;
  const maxNodes = maxNodesRes.value;
  const allowUndefined = allowUndefRes.value === true;

  if (
    !Number.isInteger(maxDepth) ||
    maxDepth < 0 ||
    !Number.isInteger(maxNodes) ||
    maxNodes < 1
  ) {
    return deepFreeze({
      ok: false,
      valid: false,
      value: undefined,
      reasonCode: 'INVALID_GUARD_OPTIONS',
      path: '$options',
      nodeCount: 0,
      maxDepthSeen: 0,
    });
  }

  let nodeCount = 0;
  let maxDepthSeen = 0;
  const activeAncestors = new Set();

  function failResult(reasonCode, failedPath) {
    return {
      ok: false,
      valid: false,
      value: undefined,
      reasonCode,
      path: failedPath,
      nodeCount,
      maxDepthSeen,
    };
  }

  function walk(cur, curPath, depth) {
    if (cur !== null && (typeof cur === 'object' || typeof cur === 'function') && types.isProxy(cur)) {
      return failResult('PROXY_DETECTED', curPath);
    }
    if (cur !== null && typeof cur === 'object' && activeAncestors.has(cur)) {
      return failResult('CIRCULAR_REFERENCE', curPath);
    }

    nodeCount += 1;
    if (depth > maxDepthSeen) maxDepthSeen = depth;

    if (nodeCount > maxNodes) {
      return failResult('MAX_NODES_EXCEEDED', curPath);
    }
    if (depth > maxDepth) {
      return failResult('MAX_DEPTH_EXCEEDED', curPath);
    }

    if (cur === null || typeof cur === 'boolean') {
      return { ok: true, value: cur };
    }
    if (typeof cur === 'number') {
      if (!Number.isFinite(cur)) return failResult('UNSUPPORTED_SCALAR_TYPE', curPath);
      return { ok: true, value: cur };
    }
    if (typeof cur === 'string') {
      if (cur.length > DEFAULT_MAX_STRING_LEN) return failResult('MAX_STRING_EXCEEDED', curPath);
      return { ok: true, value: cur };
    }
    if (cur === undefined) {
      if (allowUndefined) return { ok: true, value: undefined };
      return failResult('UNSUPPORTED_SCALAR_TYPE', curPath);
    }
    if (typeof cur !== 'object') {
      return failResult('UNSUPPORTED_SCALAR_TYPE', curPath);
    }

    const isArr = Array.isArray(cur);
    const proto = Object.getPrototypeOf(cur);
    if (isArr ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) {
      return failResult('NON_PLAIN_PROTOTYPE', curPath);
    }
    if (Object.getOwnPropertySymbols(cur).length > 0) {
      return failResult('SYMBOL_KEY_DETECTED', curPath);
    }

    if (isArr && cur.length > maxNodes) {
      return failResult('MAX_NODES_EXCEEDED', curPath);
    }

    const descriptors = Object.getOwnPropertyDescriptors(cur);
    const ownNames = Object.getOwnPropertyNames(descriptors);

    activeAncestors.add(cur);

    if (isArr) {
      const len = cur.length;
      if (ownNames.length !== len + 1) {
        // Distinguish accessor trap on array indices/props from sparse holes before returning SPARSE_ARRAY.
        for (let i = 0; i < ownNames.length; i += 1) {
          const k = ownNames[i];
          if (k === 'length') continue;
          const d = descriptors[k];
          if (!Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined) {
            activeAncestors.delete(cur);
            return failResult('ACCESSOR_TRAP_DETECTED', `${curPath}[${k}]`);
          }
          if (FORBIDDEN_PROTOTYPE_KEYS.has(k)) {
            activeAncestors.delete(cur);
            return failResult('FORBIDDEN_PROTOTYPE_KEY', `${curPath}.${k}`);
          }
        }
        activeAncestors.delete(cur);
        return failResult('SPARSE_ARRAY', curPath);
      }

      const outArr = new Array(len);
      for (let i = 0; i < len; i += 1) {
        const idxKey = String(i);
        if (!Object.hasOwn(descriptors, idxKey)) {
          activeAncestors.delete(cur);
          return failResult('SPARSE_ARRAY', `${curPath}[${i}]`);
        }
        const d = descriptors[idxKey];
        if (!Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined || !d.enumerable) {
          activeAncestors.delete(cur);
          return failResult('ACCESSOR_TRAP_DETECTED', `${curPath}[${i}]`);
        }
        const childRes = walk(d.value, `${curPath}[${i}]`, depth + 1);
        if (!childRes.ok) {
          activeAncestors.delete(cur);
          return childRes;
        }
        outArr[i] = childRes.value;
      }
      activeAncestors.delete(cur);
      Object.freeze(outArr);
      return { ok: true, value: outArr };
    }

    const outObj = {};
    for (let i = 0; i < ownNames.length; i += 1) {
      const key = ownNames[i];
      const d = descriptors[key];
      if (!Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined) {
        activeAncestors.delete(cur);
        return failResult('ACCESSOR_TRAP_DETECTED', `${curPath}.${key}`);
      }
      if (FORBIDDEN_PROTOTYPE_KEYS.has(key)) {
        activeAncestors.delete(cur);
        return failResult('FORBIDDEN_PROTOTYPE_KEY', `${curPath}.${key}`);
      }
      if (!d.enumerable) {
        activeAncestors.delete(cur);
        return failResult('NON_ENUMERABLE_PROPERTY', `${curPath}.${key}`);
      }
      const childRes = walk(d.value, `${curPath}.${key}`, depth + 1);
      if (!childRes.ok) {
        activeAncestors.delete(cur);
        return childRes;
      }
      Object.defineProperty(outObj, key, {
        value: childRes.value,
        enumerable: true,
        writable: true,
        configurable: true,
      });
    }
    activeAncestors.delete(cur);
    Object.freeze(outObj);
    return { ok: true, value: outObj };
  }

  const res = walk(value, '$', 0);
  if (!res.ok) {
    return deepFreeze(res);
  }
  return deepFreeze({
    ok: true,
    valid: true,
    value: res.value,
    reasonCode: null,
    path: null,
    nodeCount,
    maxDepthSeen,
  });
}

// ---- School Profile Validation ------------------------------------------------------------------------------------

/**
 * Validates a Layer-2 school profile identifier for executable AST v3-ext evaluation.
 * Explicitly rejects `'MODERN_HEURISTIC_DO_NOT_ADOPT'`, unknown profiles, and missing/null values.
 */
export function validateSchoolProfileId(profileId) {
  if (profileId === null || profileId === undefined) {
    return deepFreeze({
      valid: false,
      profileId: null,
      reasonCode: 'SCHOOL_PROFILE_MISSING',
    });
  }
  if (typeof profileId !== 'string') {
    return deepFreeze({
      valid: false,
      profileId: null,
      reasonCode: 'SCHOOL_PROFILE_INVALID',
    });
  }
  if (profileId.trim().length === 0) {
    return deepFreeze({
      valid: false,
      profileId: null,
      reasonCode: 'SCHOOL_PROFILE_MISSING',
    });
  }
  if (profileId === QUARANTINED_SCHOOL_PROFILE_ID) {
    return deepFreeze({
      valid: false,
      profileId,
      reasonCode: 'SCHOOL_PROFILE_DO_NOT_ADOPT',
    });
  }
  if (!SCHOOL_PROFILE_SET.has(profileId)) {
    return deepFreeze({
      valid: false,
      profileId,
      reasonCode: 'SCHOOL_PROFILE_UNKNOWN',
    });
  }
  return deepFreeze({
    valid: true,
    profileId,
    reasonCode: null,
  });
}

// ---- Convention Extraction & Resolution ---------------------------------------------------------------------------

function extractConventionIdSetFromSafeTree(node, out) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (let i = 0; i < node.length; i += 1) {
      extractConventionIdSetFromSafeTree(node[i], out);
    }
    return;
  }
  if (
    node.at &&
    typeof node.at === 'object' &&
    !Array.isArray(node.at) &&
    isNonEmptyString(node.at.convention)
  ) {
    out.add(node.at.convention);
  }
  if (Array.isArray(node.items)) {
    for (let i = 0; i < node.items.length; i += 1) {
      extractConventionIdSetFromSafeTree(node.items[i], out);
    }
  }
  if (node.item && typeof node.item === 'object') {
    extractConventionIdSetFromSafeTree(node.item, out);
  }
  if (node.starCondition && typeof node.starCondition === 'object') {
    extractConventionIdSetFromSafeTree(node.starCondition, out);
  }
}

/**
 * Returns a sorted frozen string array of convention IDs referenced anywhere in `tree`.
 */
export function conventionIdsOfV3Ext(tree) {
  const safe = guardSafePlainData(tree, { maxDepth: 32, maxNodes: 2048, allowUndefined: true });
  if (!safe.ok || !safe.value || typeof safe.value !== 'object') {
    return Object.freeze([]);
  }
  const ids = new Set();
  extractConventionIdSetFromSafeTree(safe.value, ids);
  return Object.freeze([...ids].sort(compareStrings));
}

function resolveKnownConventionIds(rawConventions) {
  if (rawConventions === undefined) {
    return {
      ok: true,
      ids: new Set(TRUSTED_FORMATION_CONVENTIONS.map((c) => c.id)),
      reasonCode: null,
    };
  }
  if (rawConventions === null) {
    return { ok: true, ids: new Set(), reasonCode: null };
  }
  if (typeof rawConventions === 'object' && !types.isProxy(rawConventions) && rawConventions instanceof Map) {
    if (Object.getPrototypeOf(rawConventions) !== Map.prototype) {
      return { ok: false, ids: new Set(), reasonCode: 'NON_PLAIN_PROTOTYPE' };
    }
    const ids = new Set();
    for (const k of rawConventions.keys()) {
      if (isNonEmptyString(k)) ids.add(k);
    }
    return { ok: true, ids, reasonCode: null };
  }
  if (typeof rawConventions === 'object' && !types.isProxy(rawConventions) && rawConventions instanceof Set) {
    if (Object.getPrototypeOf(rawConventions) !== Set.prototype) {
      return { ok: false, ids: new Set(), reasonCode: 'NON_PLAIN_PROTOTYPE' };
    }
    const ids = new Set();
    for (const k of rawConventions.values()) {
      if (isNonEmptyString(k)) ids.add(k);
    }
    return { ok: true, ids, reasonCode: null };
  }
  const safe = guardSafePlainData(rawConventions, { maxDepth: 8, maxNodes: 1024, allowUndefined: true });
  if (!safe.ok) {
    return { ok: false, ids: new Set(), reasonCode: safe.reasonCode };
  }
  const ids = new Set();
  if (Array.isArray(safe.value)) {
    for (let i = 0; i < safe.value.length; i += 1) {
      const entry = safe.value[i];
      if (entry && typeof entry === 'object' && isNonEmptyString(entry.id)) {
        ids.add(entry.id);
      } else if (isNonEmptyString(entry)) {
        ids.add(entry);
      }
    }
  } else if (safe.value && typeof safe.value === 'object') {
    const entries = Object.entries(safe.value);
    for (let i = 0; i < entries.length; i += 1) {
      const [k, v] = entries[i];
      if (v && typeof v === 'object' && isNonEmptyString(v.id)) {
        ids.add(v.id);
      } else if (isNonEmptyString(k)) {
        ids.add(k);
      }
    }
  } else {
    return { ok: false, ids: new Set(), reasonCode: 'INVALID_CONVENTIONS_OPTION' };
  }
  return { ok: true, ids, reasonCode: null };
}

// ---- AST v3-ext Tree Validation -----------------------------------------------------------------------------------

function validateZoneOrConvention(atVal, pathStr, knownConventions, errors) {
  if (typeof atVal === 'string') {
    if (!ZONES.includes(atVal)) {
      errors.push({ path: pathStr, code: 'INVALID_ZONE', reason: `unknown zone ${atVal}` });
    }
    return;
  }
  if (atVal && typeof atVal === 'object' && !Array.isArray(atVal)) {
    const keys = Object.keys(atVal);
    if (keys.length === 1 && keys[0] === 'convention' && isNonEmptyString(atVal.convention)) {
      if (!knownConventions.has(atVal.convention)) {
        errors.push({
          path: pathStr,
          code: 'UNKNOWN_CONVENTION',
          reason: `unknown convention ${atVal.convention}`,
        });
      }
      return;
    }
  }
  errors.push({ path: pathStr, code: 'INVALID_ZONE', reason: 'invalid at specifier' });
}

function validateStarList(ids, pathStr, minLen, maxLen, requireDistinct, errors) {
  if (!Array.isArray(ids) || ids.length < minLen || ids.length > maxLen) {
    errors.push({
      path: pathStr,
      code: 'INVALID_STAR_LIST',
      reason: `starIds must be array of length ${minLen}..${maxLen}`,
    });
    return;
  }
  const seen = new Set();
  for (let i = 0; i < ids.length; i += 1) {
    const sid = ids[i];
    if (typeof sid !== 'string' || !STAR_BY_ID.has(sid)) {
      errors.push({
        path: pathStr,
        code: 'UNKNOWN_STAR',
        reason: `unknown starId ${String(sid)}`,
      });
    } else if (requireDistinct && seen.has(sid)) {
      errors.push({
        path: pathStr,
        code: 'DUPLICATE_STAR_ID',
        reason: `duplicate starId ${sid}`,
      });
    }
    seen.add(sid);
  }
}

function validateBranchList(branches, pathStr, errors) {
  if (!Array.isArray(branches) || branches.length === 0) {
    errors.push({
      path: pathStr,
      code: 'INVALID_BRANCHES',
      reason: 'branches must be non-empty array',
    });
    return;
  }
  for (let i = 0; i < branches.length; i += 1) {
    const b = branches[i];
    if (typeof b !== 'string' || !VALID_CHI_SET.has(normalizeChi(b))) {
      errors.push({
        path: pathStr,
        code: 'UNKNOWN_BRANCH',
        reason: `unknown branch ${String(b)}`,
      });
    }
  }
}

function walkValidateSafeTree(node, knownConventions, pathStr, depth, state, errors) {
  if (!node || typeof node !== 'object' || Array.isArray(node)) {
    errors.push({ path: pathStr, code: 'DEFINITION_INVALID', reason: 'AST node must be plain object' });
    return;
  }

  state.nodeCount += 1;
  if (depth > state.maxDepth) state.maxDepth = depth;

  if (depth > TREE_LIMITS_V3_EXT.depth) {
    errors.push({
      path: pathStr,
      code: 'TREE_DEPTH_EXCEEDED',
      reason: `tree depth ${depth} exceeds limit ${TREE_LIMITS_V3_EXT.depth}`,
    });
  }
  if (state.nodeCount > TREE_LIMITS_V3_EXT.nodes) {
    errors.push({
      path: pathStr,
      code: 'TREE_NODES_EXCEEDED',
      reason: `tree node count ${state.nodeCount} exceeds limit ${TREE_LIMITS_V3_EXT.nodes}`,
    });
  }

  const nodeKeys = Object.keys(node);

  if (node.op === 'and' || node.op === 'or') {
    for (let i = 0; i < nodeKeys.length; i += 1) {
      if (nodeKeys[i] !== 'op' && nodeKeys[i] !== 'items') {
        errors.push({
          path: `${pathStr}.${nodeKeys[i]}`,
          code: 'INVALID_LEAF_KEY',
          reason: `unexpected key ${nodeKeys[i]} on ${node.op}`,
        });
      }
    }
    if (!Array.isArray(node.items) || node.items.length < 1 || node.items.length > MAX_COMPOSITE_CHILDREN) {
      errors.push({
        path: `${pathStr}.items`,
        code: 'DEFINITION_INVALID',
        reason: `${node.op} requires 1..${MAX_COMPOSITE_CHILDREN} child items`,
      });
      return;
    }
    for (let i = 0; i < node.items.length; i += 1) {
      walkValidateSafeTree(node.items[i], knownConventions, `${pathStr}.items[${i}]`, depth + 1, state, errors);
    }
    return;
  }

  if (node.op === 'not') {
    for (let i = 0; i < nodeKeys.length; i += 1) {
      if (nodeKeys[i] !== 'op' && nodeKeys[i] !== 'item') {
        errors.push({
          path: `${pathStr}.${nodeKeys[i]}`,
          code: 'INVALID_LEAF_KEY',
          reason: `unexpected key ${nodeKeys[i]} on not`,
        });
      }
    }
    if (!node.item || typeof node.item !== 'object' || Array.isArray(node.item)) {
      errors.push({
        path: `${pathStr}.item`,
        code: 'DEFINITION_INVALID',
        reason: 'not requires child item object',
      });
      return;
    }
    walkValidateSafeTree(node.item, knownConventions, `${pathStr}.item`, depth + 1, state, errors);
    return;
  }

  if (typeof node.op !== 'string' || !Object.hasOwn(ALLOWED_LEAF_KEYS_EXT, node.op)) {
    state.v1ShapeOk = false;
    errors.push({
      path: `${pathStr}.op`,
      code: 'UNKNOWN_LEAF_OP',
      reason: `unsupported leaf op ${String(node.op)}`,
    });
    return;
  }

  if (EXT_OP_SET.has(node.op)) {
    state.extOps.add(node.op);
    state.v1ShapeOk = false;
  } else if (!V1_OP_SET.has(node.op)) {
    state.v1ShapeOk = false;
  }

  const allowedKeys = ALLOWED_LEAF_KEYS_EXT[node.op];
  for (let i = 0; i < nodeKeys.length; i += 1) {
    const k = nodeKeys[i];
    if (!allowedKeys.includes(k)) {
      errors.push({
        path: `${pathStr}.${k}`,
        code: 'INVALID_LEAF_KEY',
        reason: `unexpected key ${k} on ${node.op}`,
      });
    }
  }

  const requireTarget = () => {
    if (typeof node.target !== 'string' || !TARGET_ID_SET.has(node.target)) {
      errors.push({
        path: `${pathStr}.target`,
        code: 'INVALID_TARGET',
        reason: `unknown target ${String(node.target)}`,
      });
    }
  };

  switch (node.op) {
    case 'branch':
      requireTarget();
      validateBranchList(node.branches, `${pathStr}.branches`, errors);
      return;

    case 'stars_in_zone':
      requireTarget();
      validateStarList(node.starIds, `${pathStr}.starIds`, 1, MAX_STAR_IDS_PER_LEAF, false, errors);
      validateZoneOrConvention(node.at, `${pathStr}.at`, knownConventions, errors);
      if (node.quantifier !== 'all' && node.quantifier !== 'any') {
        errors.push({
          path: `${pathStr}.quantifier`,
          code: 'INVALID_QUANTIFIER',
          reason: 'quantifier must be all or any',
        });
      }
      return;

    case 'no_major':
      requireTarget();
      return;

    case 'flank_split':
      requireTarget();
      validateStarList(node.starIds, `${pathStr}.starIds`, 2, 2, true, errors);
      return;

    case 'flank_any':
      requireTarget();
      validateStarList(node.starIds, `${pathStr}.starIds`, 1, MAX_STAR_IDS_PER_LEAF, false, errors);
      return;

    case 'cluster':
      requireTarget();
      validateStarList(node.starIds, `${pathStr}.starIds`, 1, MAX_STAR_IDS_PER_LEAF, false, errors);
      validateZoneOrConvention(node.at, `${pathStr}.at`, knownConventions, errors);
      if (
        !Number.isInteger(node.min) ||
        node.min < 1 ||
        node.min > (Array.isArray(node.starIds) ? node.starIds.length : 0)
      ) {
        errors.push({
          path: `${pathStr}.min`,
          code: 'INVALID_CLUSTER_MIN',
          reason: 'min must be integer in 1..starIds.length',
        });
      }
      if (!isNonEmptyString(node.setRef)) {
        errors.push({
          path: `${pathStr}.setRef`,
          code: 'INVALID_SET_REF',
          reason: 'cluster requires non-empty setRef',
        });
      }
      return;

    case 'star_on_branch':
      validateStarList(node.starIds, `${pathStr}.starIds`, 1, MAX_STAR_IDS_PER_LEAF, false, errors);
      validateBranchList(node.branches, `${pathStr}.branches`, errors);
      return;

    case 'brightness':
      requireTarget();
      if (typeof node.starId !== 'string' || !STAR_BY_ID.has(node.starId)) {
        errors.push({
          path: `${pathStr}.starId`,
          code: 'UNKNOWN_STAR',
          reason: `unknown starId ${String(node.starId)}`,
        });
      }
      if (!isNonEmptyString(node.grade)) {
        errors.push({
          path: `${pathStr}.grade`,
          code: 'INVALID_GRADES',
          reason: 'brightness requires non-empty grade',
        });
      }
      return;

    case 'marker':
      if (
        !Array.isArray(node.markers) ||
        node.markers.length === 0 ||
        node.markers.some((m) => m !== 'tuan' && m !== 'triet')
      ) {
        errors.push({
          path: `${pathStr}.markers`,
          code: 'INVALID_MARKERS',
          reason: 'markers must be non-empty subset of [tuan, triet]',
        });
      }
      if (!isNonEmptyString(node.scope)) {
        errors.push({
          path: `${pathStr}.scope`,
          code: 'INVALID_MARKER_SCOPE',
          reason: 'marker requires scope',
        });
      } else if (node.scope === MARKER_SCOPE_UNSPECIFIED) {
        if (node.target !== undefined) {
          errors.push({
            path: `${pathStr}.target`,
            code: 'INVALID_MARKER_SCOPE',
            reason: 'UNSPECIFIED marker scope must omit target',
          });
        }
      } else {
        if (!ZONES.includes(node.scope)) {
          errors.push({
            path: `${pathStr}.scope`,
            code: 'INVALID_MARKER_SCOPE',
            reason: `unknown marker scope ${node.scope}`,
          });
        }
        requireTarget();
      }
      return;

    case 'tu_hoa':
      validateStarList(node.starIds, `${pathStr}.starIds`, 1, MAX_STAR_IDS_PER_LEAF, false, errors);
      if (node.target !== undefined) requireTarget();
      if (node.at !== undefined) {
        if (typeof node.at !== 'string') state.v1ShapeOk = false;
        validateZoneOrConvention(node.at, `${pathStr}.at`, knownConventions, errors);
      }
      if (node.quantifier !== undefined) {
        state.v1ShapeOk = false;
        if (node.quantifier !== 'all' && node.quantifier !== 'any') {
          errors.push({
            path: `${pathStr}.quantifier`,
            code: 'INVALID_QUANTIFIER',
            reason: 'quantifier must be all or any',
          });
        }
      }
      return;

    case 'undefined_set':
      if (!isNonEmptyString(node.label) || !isNonEmptyString(node.evidenceRef)) {
        errors.push({
          path: pathStr,
          code: 'INVALID_UNDEFINED_SET',
          reason: 'undefined_set requires non-empty label and evidenceRef',
        });
      }
      return;

    case 'unresolved':
      if (!isNonEmptyString(node.reasonCode) || !isNonEmptyString(node.evidenceRef)) {
        errors.push({
          path: pathStr,
          code: 'INVALID_UNRESOLVED_LEAF',
          reason: 'unresolved requires non-empty reasonCode and evidenceRef',
        });
      }
      return;

    // ---- EXT-02..10 Leaf Operators ----

    case 'sole_major': {
      requireTarget();
      if (typeof node.starId !== 'string' || !STAR_BY_ID.has(node.starId)) {
        errors.push({
          path: `${pathStr}.starId`,
          code: 'UNKNOWN_STAR',
          reason: `unknown starId ${String(node.starId)}`,
        });
      } else if (STAR_BY_ID.get(node.starId).category !== 'chinh_tinh') {
        errors.push({
          path: `${pathStr}.starId`,
          code: 'INVALID_MAJOR_STAR',
          reason: `sole_major requires chinh_tinh starId, got ${node.starId}`,
        });
      }
      return;
    }

    case 'co_host_any_palace': {
      validateStarList(node.starIds, `${pathStr}.starIds`, 2, MAX_STAR_IDS_PER_LEAF, true, errors);
      if (node.quantifier !== undefined && node.quantifier !== 'all') {
        errors.push({
          path: `${pathStr}.quantifier`,
          code: 'INVALID_QUANTIFIER',
          reason: 'co_host_any_palace quantifier must be all',
        });
      }
      if (node.branches !== undefined) {
        validateBranchList(node.branches, `${pathStr}.branches`, errors);
      }
      return;
    }

    case 'birth_stem': {
      if (
        !Array.isArray(node.stems) ||
        node.stems.length === 0 ||
        node.stems.some((s) => typeof s !== 'string' || !VALID_CAN_SET.has(s)) ||
        new Set(node.stems).size !== node.stems.length
      ) {
        errors.push({
          path: `${pathStr}.stems`,
          code: 'INVALID_STEMS',
          reason: 'stems must be non-empty distinct subset of THIEN_CAN',
        });
      }
      if (node.mode !== 'include' && node.mode !== 'exclude') {
        errors.push({
          path: `${pathStr}.mode`,
          code: 'INVALID_MODE',
          reason: 'birth_stem mode must be include or exclude',
        });
      }
      return;
    }

    case 'birth_time': {
      if (node.bucket === undefined && node.branches === undefined) {
        errors.push({
          path: pathStr,
          code: 'INVALID_BIRTH_TIME',
          reason: 'birth_time requires bucket or branches',
        });
      }
      if (node.bucket !== undefined && node.bucket !== 'DAY' && node.bucket !== 'NIGHT') {
        errors.push({
          path: `${pathStr}.bucket`,
          code: 'INVALID_BUCKET',
          reason: 'birth_time bucket must be DAY or NIGHT',
        });
      }
      if (node.branches !== undefined) {
        validateBranchList(node.branches, `${pathStr}.branches`, errors);
      }
      if (
        node.boundaryPolicy !== undefined &&
        node.boundaryPolicy !== 'MAO_THAN_CIVIL' &&
        node.boundaryPolicy !== 'DN_AGREE_STRICT'
      ) {
        errors.push({
          path: `${pathStr}.boundaryPolicy`,
          code: 'INVALID_POLICY',
          reason: 'birth_time boundaryPolicy must be MAO_THAN_CIVIL or DN_AGREE_STRICT',
        });
      }
      return;
    }

    case 'gender': {
      if (node.allow !== 'male' && node.allow !== 'female') {
        errors.push({
          path: `${pathStr}.allow`,
          code: 'INVALID_GENDER',
          reason: 'gender allow must be male or female',
        });
      }
      return;
    }

    case 'relative_offset_branch': {
      requireTarget();
      validateStarList(node.starIds, `${pathStr}.starIds`, 1, MAX_STAR_IDS_PER_LEAF, false, errors);
      if (!Number.isInteger(node.offset) || node.offset < -11 || node.offset > 11) {
        errors.push({
          path: `${pathStr}.offset`,
          code: 'INVALID_OFFSET',
          reason: 'relative_offset_branch offset must be integer in -11..11',
        });
      }
      if (
        node.quantifier !== undefined &&
        node.quantifier !== 'all' &&
        node.quantifier !== 'any'
      ) {
        errors.push({
          path: `${pathStr}.quantifier`,
          code: 'INVALID_QUANTIFIER',
          reason: 'relative_offset_branch quantifier must be all or any',
        });
      }
      return;
    }

    case 'tu_hoa_on_star': {
      if (typeof node.huaId !== 'string' || !HUA_ID_SET.has(node.huaId)) {
        errors.push({
          path: `${pathStr}.huaId`,
          code: 'INVALID_HUA_ID',
          reason: `invalid huaId ${String(node.huaId)}`,
        });
      }
      if (node.sourceStarId !== null && node.sourceStarId !== undefined) {
        if (typeof node.sourceStarId !== 'string' || !STAR_BY_ID.has(node.sourceStarId)) {
          errors.push({
            path: `${pathStr}.sourceStarId`,
            code: 'UNKNOWN_STAR',
            reason: `unknown sourceStarId ${String(node.sourceStarId)}`,
          });
        }
      }
      requireTarget();
      if (node.at !== undefined) {
        validateZoneOrConvention(node.at, `${pathStr}.at`, knownConventions, errors);
      }
      if (node.brightnessGrades !== undefined) {
        if (
          !Array.isArray(node.brightnessGrades) ||
          node.brightnessGrades.length === 0 ||
          node.brightnessGrades.some((g) => typeof g !== 'string' || !VALID_GRADES_SET.has(g))
        ) {
          errors.push({
            path: `${pathStr}.brightnessGrades`,
            code: 'INVALID_GRADES',
            reason: 'brightnessGrades must be non-empty subset of [M, V, Đ, B, H]',
          });
        }
      }
      return;
    }

    case 'palace_co_residence': {
      if (typeof node.palaceA !== 'string' || !TARGET_ID_SET.has(node.palaceA)) {
        errors.push({
          path: `${pathStr}.palaceA`,
          code: 'INVALID_TARGET',
          reason: `unknown palaceA target ${String(node.palaceA)}`,
        });
      }
      if (typeof node.palaceB !== 'string' || !TARGET_ID_SET.has(node.palaceB)) {
        errors.push({
          path: `${pathStr}.palaceB`,
          code: 'INVALID_TARGET',
          reason: `unknown palaceB target ${String(node.palaceB)}`,
        });
      }
      return;
    }

    case 'one_per_palace': {
      if (
        !Array.isArray(node.palaces) ||
        node.palaces.length < 2 ||
        node.palaces.some((p) => typeof p !== 'string' || !TARGET_ID_SET.has(p))
      ) {
        errors.push({
          path: `${pathStr}.palaces`,
          code: 'INVALID_PALACES',
          reason: 'one_per_palace requires >=2 valid targets in TARGET_IDS_EXT',
        });
      }
      validateStarList(node.starIds, `${pathStr}.starIds`, 1, MAX_STAR_IDS_PER_LEAF, false, errors);
      return;
    }

    case 'temporal_limit': {
      if (!isNonEmptyString(node.scope)) {
        errors.push({
          path: `${pathStr}.scope`,
          code: 'INVALID_TEMPORAL_SCOPE',
          reason: 'temporal_limit requires non-empty scope',
        });
      } else {
        const parts = node.scope.split('|');
        if (parts.some((p) => !TEMPORAL_SCOPE_SET.has(p))) {
          errors.push({
            path: `${pathStr}.scope`,
            code: 'INVALID_TEMPORAL_SCOPE',
            reason: `invalid temporal_limit scope ${node.scope}`,
          });
        }
      }
      if (node.target !== undefined) requireTarget();
      if (node.starIds !== undefined) {
        validateStarList(node.starIds, `${pathStr}.starIds`, 1, MAX_STAR_IDS_PER_LEAF, false, errors);
      }
      if (node.at !== undefined) {
        validateZoneOrConvention(node.at, `${pathStr}.at`, knownConventions, errors);
      }
      if (node.branches !== undefined) {
        validateBranchList(node.branches, `${pathStr}.branches`, errors);
      }
      if (node.condition !== undefined && !isNonEmptyString(node.condition)) {
        errors.push({
          path: `${pathStr}.condition`,
          code: 'INVALID_TEMPORAL_CONDITION',
          reason: 'temporal_limit condition must be non-empty string when present',
        });
      }
      if (node.ageMin !== undefined && (!Number.isInteger(node.ageMin) || node.ageMin < 0 || node.ageMin > 150)) {
        errors.push({
          path: `${pathStr}.ageMin`,
          code: 'INVALID_AGE_MIN',
          reason: 'temporal_limit ageMin must be integer in 0..150',
        });
      }
      if (
        node.sequence !== undefined &&
        node.sequence !== 'consecutive' &&
        node.sequence !== 'alternating'
      ) {
        errors.push({
          path: `${pathStr}.sequence`,
          code: 'INVALID_SEQUENCE',
          reason: 'temporal_limit sequence must be consecutive or alternating',
        });
      }
      if (node.starCondition !== undefined) {
        walkValidateSafeTree(
          node.starCondition,
          knownConventions,
          `${pathStr}.starCondition`,
          depth + 1,
          state,
          errors,
        );
      }
      return;
    }

    default:
      errors.push({
        path: `${pathStr}.op`,
        code: 'UNKNOWN_LEAF_OP',
        reason: `unsupported leaf op ${String(node.op)}`,
      });
  }
}

/**
 * Validates an AST v3-ext condition/exclusion/qualifier tree.
 * Enforces `TREE_LIMITS_V3_EXT` (`depth <= 8`, `nodes <= 64`) and all V1 + EXT-02..10 operand schemas.
 */
export function validateTreeV3Ext(node, options) {
  const optEnv = validatePlainOptionsEnvelope(options);
  if (!optEnv.ok) {
    return deepFreeze({
      valid: false,
      errors: [{ path: '$options', code: optEnv.reasonCode, reason: 'unsafe options object' }],
      nodeCount: 0,
      maxDepth: 0,
      extOpsUsed: [],
      v1Compatible: false,
    });
  }

  const convOptRes = readSafeOptionData(options, 'conventions', undefined);
  const convResolved = resolveKnownConventionIds(convOptRes.value);
  if (!convResolved.ok) {
    return deepFreeze({
      valid: false,
      errors: [{ path: '$options.conventions', code: convResolved.reasonCode, reason: 'invalid conventions option' }],
      nodeCount: 0,
      maxDepth: 0,
      extOpsUsed: [],
      v1Compatible: false,
    });
  }

  // Sanitize up to generous structural bounds so plain oversized ASTs still report exact TREE_DEPTH_EXCEEDED / TREE_NODES_EXCEEDED.
  const safe = guardSafePlainData(node, { maxDepth: 128, maxNodes: 4096, allowUndefined: true });
  if (!safe.ok) {
    const mappedCode =
      safe.reasonCode === 'MAX_DEPTH_EXCEEDED'
        ? 'TREE_DEPTH_EXCEEDED'
        : safe.reasonCode === 'MAX_NODES_EXCEEDED'
          ? 'TREE_NODES_EXCEEDED'
          : safe.reasonCode;
    return deepFreeze({
      valid: false,
      errors: [{ path: safe.path ?? '$', code: mappedCode, reason: `input rejected by sanitizer (${safe.reasonCode})` }],
      nodeCount: safe.nodeCount,
      maxDepth: safe.maxDepthSeen,
      extOpsUsed: [],
      v1Compatible: false,
    });
  }

  if (!safe.value || typeof safe.value !== 'object' || Array.isArray(safe.value)) {
    return deepFreeze({
      valid: false,
      errors: [{ path: '$', code: 'DEFINITION_INVALID', reason: 'AST root must be plain object' }],
      nodeCount: 0,
      maxDepth: 0,
      extOpsUsed: [],
      v1Compatible: false,
    });
  }

  const errors = [];
  const state = {
    nodeCount: 0,
    maxDepth: 0,
    extOps: new Set(),
    v1ShapeOk: true,
  };

  walkValidateSafeTree(safe.value, convResolved.ids, '$', 1, state, errors);

  const extOpsUsed = sortedUnique([...state.extOps]);
  const valid = errors.length === 0;
  return deepFreeze({
    valid,
    errors,
    nodeCount: state.nodeCount,
    maxDepth: state.maxDepth,
    extOpsUsed,
    v1Compatible: valid && extOpsUsed.length === 0 && state.v1ShapeOk,
  });
}

// ---- Definition Envelope Validation -------------------------------------------------------------------------------

function splitIdentifierTokens(key) {
  return String(key)
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function scanDefinitionForbiddenKeysAndLocks(value, pathStr, errors, allowText = false) {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanDefinitionForbiddenKeysAndLocks(value[i], `${pathStr}[${i}]`, errors, allowText);
    }
    return;
  }
  if (!value || typeof value !== 'object') return;

  const entries = Object.entries(value);
  for (let i = 0; i < entries.length; i += 1) {
    const [key, child] = entries[i];
    const keyPath = `${pathStr}.${key}`;

    if (FORBIDDEN_INTERPRETIVE_KEYS.has(key) && !(key === 'text' && allowText)) {
      errors.push({
        path: keyPath,
        code: 'FORBIDDEN_EVALUATIVE_KEY',
        reason: `forbidden interpretive key ${key}`,
      });
    } else {
      const tokens = splitIdentifierTokens(key);
      const hitTokens = tokens.filter((t) => FORBIDDEN_EVALUATIVE_SET.has(t));
      if (hitTokens.length > 0) {
        errors.push({
          path: keyPath,
          code: 'FORBIDDEN_EVALUATIVE_KEY',
          reason: `forbidden evaluative token (${hitTokens.join(',')}) in key ${key}`,
        });
      }
    }

    if (DENIED_TRUE_GOVERNANCE_KEYS.has(key) && child === true) {
      errors.push({
        path: keyPath,
        code: 'GOVERNANCE_LOCK_VIOLATION',
        reason: `${key}=true is forbidden`,
      });
    }
    if (key === 'publication' && child !== 'WITHHELD') {
      errors.push({
        path: keyPath,
        code: 'GOVERNANCE_LOCK_VIOLATION',
        reason: 'publication must be WITHHELD',
      });
    }
    if (key === 'editorialRelease' && child !== 'WITHHELD') {
      errors.push({
        path: keyPath,
        code: 'GOVERNANCE_LOCK_VIOLATION',
        reason: 'editorialRelease must be WITHHELD',
      });
    }
    if (key === 'interpretationAllowed' && child !== false) {
      errors.push({
        path: keyPath,
        code: 'GOVERNANCE_LOCK_VIOLATION',
        reason: 'interpretationAllowed must be false',
      });
    }

    scanDefinitionForbiddenKeysAndLocks(child, keyPath, errors, key === 'unencodedClauses');
  }
}

const SAFE_DOC_PATH_RE = /^(docs|backend)\/[A-Za-z0-9_./-]+$/;
const HEX64_RE = /^[0-9a-f]{64}$/;
const isSafeRepoDocPath = (p) => isNonEmptyString(p) && SAFE_DOC_PATH_RE.test(p) && !p.split('/').includes('..');

/**
 * Validates full formation definition envelopes (both V1-compatible definitions and `b3.formations-ast/3-ext` definitions).
 * Requires explicit `schoolProfileId` on `b3.formations-ast/3-ext` definitions while defaulting V1-compatible definitions
 * via adapter (`'vn-tam-hop-default'`), and rejects all forbidden evaluative/interpretive keys and governance-lock overrides.
 */
export function validateDefinitionV3Ext(def, options) {
  const optEnv = validatePlainOptionsEnvelope(options);
  if (!optEnv.ok) {
    return deepFreeze({
      valid: false,
      errors: [{ path: '$options', code: optEnv.reasonCode, reason: 'unsafe options object' }],
      schemaVersion: null,
      schoolProfileId: null,
      schoolProfileDefaultedFromV1: false,
      executableAllowed: false,
      extOpsUsed: [],
      v1Compatible: false,
      governanceLocks: GOVERNANCE_LOCKS_V3_EXT,
    });
  }

  const convOptRes = readSafeOptionData(options, 'conventions', undefined);
  const nonExecAuditRes = readSafeOptionData(options, 'nonExecutableAuditMetadata', false);
  const allowUnprofiledSpecRes = readSafeOptionData(options, 'allowUnprofiledSpecFixture', false);
  const nonExecutableAuditMetadata = nonExecAuditRes.value === true;
  const allowUnprofiledSpecFixture = allowUnprofiledSpecRes.value === true;

  const convResolved = resolveKnownConventionIds(convOptRes.value);
  if (!convResolved.ok) {
    return deepFreeze({
      valid: false,
      errors: [{ path: '$options.conventions', code: convResolved.reasonCode, reason: 'invalid conventions option' }],
      schemaVersion: null,
      schoolProfileId: null,
      schoolProfileDefaultedFromV1: false,
      executableAllowed: false,
      extOpsUsed: [],
      v1Compatible: false,
      governanceLocks: GOVERNANCE_LOCKS_V3_EXT,
    });
  }

  const safe = guardSafePlainData(def, { maxDepth: 128, maxNodes: 8192, allowUndefined: true });
  if (!safe.ok) {
    return deepFreeze({
      valid: false,
      errors: [{ path: safe.path ?? '$', code: safe.reasonCode, reason: `definition rejected by sanitizer (${safe.reasonCode})` }],
      schemaVersion: null,
      schoolProfileId: null,
      schoolProfileDefaultedFromV1: false,
      executableAllowed: false,
      extOpsUsed: [],
      v1Compatible: false,
      governanceLocks: GOVERNANCE_LOCKS_V3_EXT,
    });
  }

  const d = safe.value;
  if (!d || typeof d !== 'object' || Array.isArray(d)) {
    return deepFreeze({
      valid: false,
      errors: [{ path: '$', code: 'DEFINITION_INVALID', reason: 'definition must be plain object' }],
      schemaVersion: null,
      schoolProfileId: null,
      schoolProfileDefaultedFromV1: false,
      executableAllowed: false,
      extOpsUsed: [],
      v1Compatible: false,
      governanceLocks: GOVERNANCE_LOCKS_V3_EXT,
    });
  }

  const errors = [];
  scanDefinitionForbiddenKeysAndLocks(d, '$', errors);

  const declaredSchema = d.schemaVersion !== undefined ? d.schemaVersion : d.schema;
  const isExplicitV3Ext = declaredSchema === SCHEMA_ID_V3_EXT;
  if (declaredSchema !== undefined && declaredSchema !== SCHEMA_ID_V3_EXT && declaredSchema !== SCHEMA_ID_V1) {
    errors.push({
      path: d.schemaVersion !== undefined ? '$.schemaVersion' : '$.schema',
      code: 'INVALID_SCHEMA_VERSION',
      reason: `unsupported schema version ${String(declaredSchema)}`,
    });
  }

  if (!isNonEmptyString(d.definitionId)) {
    errors.push({ path: '$.definitionId', code: 'DEFINITION_INVALID', reason: 'missing definitionId' });
  }
  if (!isNonEmptyString(d.formationId)) {
    errors.push({ path: '$.formationId', code: 'DEFINITION_INVALID', reason: 'missing formationId' });
  }
  if (d.name !== undefined && !isNonEmptyString(d.name)) {
    errors.push({ path: '$.name', code: 'DEFINITION_INVALID', reason: 'name must be non-empty string when present' });
  }

  if (d.usage !== undefined && !VALID_USAGES.has(d.usage)) {
    errors.push({ path: '$.usage', code: 'DEFINITION_INVALID', reason: `invalid usage ${String(d.usage)}` });
  }

  if (d.usage === 'source_bound') {
    const s = d.source;
    if (!s || typeof s !== 'object' || Array.isArray(s)) {
      errors.push({ path: '$.source', code: 'DEFINITION_INVALID', reason: 'source_bound requires source object' });
    } else {
      for (const reqKey of ['researchId', 'sourceId', 'editionId', 'locator', 'spanFile']) {
        if (!isNonEmptyString(s[reqKey])) {
          errors.push({ path: `$.source.${reqKey}`, code: 'DEFINITION_INVALID', reason: 'required string' });
        }
      }
      if (isNonEmptyString(s.spanFile) && !isSafeRepoDocPath(s.spanFile)) {
        errors.push({ path: '$.source.spanFile', code: 'DEFINITION_INVALID', reason: 'invalid spanFile path' });
      }
      if (!isSafeRepoDocPath(s.decisionFile)) {
        errors.push({ path: '$.source.decisionFile', code: 'DEFINITION_INVALID', reason: 'invalid decisionFile path' });
      }
      if (!HEX64_RE.test(s.passageDigest ?? '')) {
        errors.push({ path: '$.source.passageDigest', code: 'DEFINITION_INVALID', reason: 'invalid passageDigest' });
      }
      if (!Array.isArray(s.literal) || s.literal.length === 0 || s.literal.some((l) => !isNonEmptyString(l))) {
        errors.push({ path: '$.source.literal', code: 'DEFINITION_INVALID', reason: 'literal must be non-empty string array' });
      }
    }
    const table = d.decisionConditions;
    if (!table || typeof table !== 'object' || Array.isArray(table) || Object.keys(table).length === 0) {
      errors.push({ path: '$.decisionConditions', code: 'DEFINITION_INVALID', reason: 'source_bound requires decisionConditions' });
    } else {
      for (const [ck, row] of Object.entries(table)) {
        if (
          !row ||
          typeof row !== 'object' ||
          !isNonEmptyString(row.ref) ||
          !VALID_DISPOSITIONS.has(row.disposition) ||
          (row.disposition === 'NON_GATING' && !isNonEmptyString(row.justification))
        ) {
          errors.push({ path: `$.decisionConditions.${ck}`, code: 'DEFINITION_INVALID', reason: 'invalid decisionCondition row' });
        } else if (
          row.disposition === 'QUALIFIER' &&
          !(Array.isArray(d.qualifiers) && d.qualifiers.some((q) => q?.qualifierId === row.ref))
        ) {
          errors.push({ path: `$.decisionConditions.${ck}`, code: 'DEFINITION_INVALID', reason: 'QUALIFIER must reference an existing qualifierId' });
        }
      }
    }
  } else if (d.source != null && (d.usage === 'unsourced_peer' || d.usage === 'capture_bound')) {
    errors.push({ path: '$.source', code: 'DEFINITION_INVALID', reason: `${d.usage} must not declare source` });
  }

  if (d.usage === 'capture_bound') {
    const c = d.sourceCapture;
    if (
      !c ||
      typeof c !== 'object' ||
      !isSafeRepoDocPath(c.file) ||
      !isNonEmptyString(c.combinationId) ||
      !Number.isInteger(c.passageIndex) ||
      !isNonEmptyString(c.witness) ||
      !isNonEmptyString(c.locator) ||
      !HEX64_RE.test(c.excerptDigest ?? '')
    ) {
      errors.push({ path: '$.sourceCapture', code: 'DEFINITION_INVALID', reason: 'invalid sourceCapture' });
    }
    if (!isNonEmptyString(d.researchRef)) {
      errors.push({ path: '$.researchRef', code: 'DEFINITION_INVALID', reason: 'capture_bound requires researchRef' });
    }
  } else if (d.sourceCapture !== undefined) {
    errors.push({ path: '$.sourceCapture', code: 'DEFINITION_INVALID', reason: 'only capture_bound may declare sourceCapture' });
  }

  if (d.variantOf !== undefined || d.conflictHold !== undefined || d.attribution !== undefined) {
    if (!isNonEmptyString(d.variantOf)) {
      errors.push({ path: '$.variantOf', code: 'DEFINITION_INVALID', reason: 'variant requires variantOf' });
    }
    if (
      !d.conflictHold ||
      typeof d.conflictHold !== 'object' ||
      !isNonEmptyString(d.conflictHold.conflictId) ||
      d.conflictHold.decided !== false ||
      !isNonEmptyString(d.conflictHold.decisionRef)
    ) {
      errors.push({ path: '$.conflictHold', code: 'DEFINITION_INVALID', reason: 'invalid conflictHold' });
    }
    if (
      !d.attribution ||
      typeof d.attribution !== 'object' ||
      !['REVIEW_A', 'REVIEW_B'].includes(d.attribution.reviewer) ||
      !isNonEmptyString(d.attribution.model) ||
      !isNonEmptyString(d.attribution.reviewRef) ||
      !isNonEmptyString(d.attribution.verdict)
    ) {
      errors.push({ path: '$.attribution', code: 'DEFINITION_INVALID', reason: 'invalid attribution' });
    }
  }

  if (d.usage === 'synthetic_test_fixture') {
    if (!String(d.formationId ?? '').startsWith('synthetic_') || (d.name !== undefined && !String(d.name).startsWith('synthetic_'))) {
      errors.push({ path: '$.formationId', code: 'DEFINITION_INVALID', reason: 'synthetic_test_fixture requires synthetic_ prefix' });
    }
  }

  if (d.formulaRef !== undefined && d.formulaRef !== null) {
    if (
      typeof d.formulaRef !== 'object' ||
      Array.isArray(d.formulaRef) ||
      !isNonEmptyString(d.formulaRef.combination) ||
      !isNonEmptyString(d.formulaRef.profile)
    ) {
      errors.push({ path: '$.formulaRef', code: 'DEFINITION_INVALID', reason: 'invalid formulaRef shape' });
    } else if (d.usage !== 'synthetic_test_fixture' && d.usage !== 'inert_spec_candidate' && !formulaByName(d.formulaRef.combination)) {
      errors.push({ path: '$.formulaRef', code: 'DEFINITION_INVALID', reason: 'unknown formulaRef combination' });
    }
  }

  if (d.anchors !== undefined) {
    if (
      !Array.isArray(d.anchors) ||
      d.anchors.length === 0 ||
      d.anchors.some((a) => typeof a !== 'string' || !TARGET_ID_SET.has(a))
    ) {
      errors.push({ path: '$.anchors', code: 'INVALID_ANCHOR', reason: 'anchors must be non-empty subset of TARGET_IDS_EXT' });
    }
  }

  const knownConvList = [...convResolved.ids];
  const extOpsSet = new Set();
  let allTreesV1Compatible = true;

  if (!Array.isArray(d.readings) || d.readings.length < 1 || d.readings.length > 8) {
    errors.push({ path: '$.readings', code: 'DEFINITION_INVALID', reason: 'readings must be array of 1..8 entries' });
    allTreesV1Compatible = false;
  } else {
    const seenReadingIds = new Set();
    for (let i = 0; i < d.readings.length; i += 1) {
      const r = d.readings[i];
      const rPath = `$.readings[${i}]`;
      if (!r || typeof r !== 'object' || Array.isArray(r)) {
        errors.push({ path: rPath, code: 'DEFINITION_INVALID', reason: 'reading must be object' });
        allTreesV1Compatible = false;
        continue;
      }
      if (!isNonEmptyString(r.readingId) || seenReadingIds.has(r.readingId)) {
        errors.push({ path: `${rPath}.readingId`, code: 'DEFINITION_INVALID', reason: 'unique non-empty readingId required' });
      }
      seenReadingIds.add(r.readingId);
      if (r.origin !== undefined && !VALID_ORIGINS.has(r.origin)) {
        errors.push({ path: `${rPath}.origin`, code: 'DEFINITION_INVALID', reason: `invalid origin ${String(r.origin)}` });
      }
      if (r.evidenceRef !== undefined && !isNonEmptyString(r.evidenceRef)) {
        errors.push({ path: `${rPath}.evidenceRef`, code: 'DEFINITION_INVALID', reason: 'evidenceRef must be non-empty string' });
      }

      const condVal = validateTreeV3Ext(r.condition, { conventions: knownConvList });
      for (let j = 0; j < condVal.extOpsUsed.length; j += 1) extOpsSet.add(condVal.extOpsUsed[j]);
      if (!condVal.v1Compatible) allTreesV1Compatible = false;
      for (let j = 0; j < condVal.errors.length; j += 1) {
        const ce = condVal.errors[j];
        const subPath = ce.path === '$' ? `${rPath}.condition` : `${rPath}.condition${ce.path.slice(1)}`;
        errors.push({ path: subPath, code: ce.code, reason: ce.reason });
      }

      if (r.exclusion !== undefined && r.exclusion !== null) {
        const exclVal = validateTreeV3Ext(r.exclusion, { conventions: knownConvList });
        for (let j = 0; j < exclVal.extOpsUsed.length; j += 1) extOpsSet.add(exclVal.extOpsUsed[j]);
        if (!exclVal.v1Compatible) allTreesV1Compatible = false;
        for (let j = 0; j < exclVal.errors.length; j += 1) {
          const ee = exclVal.errors[j];
          const subPath = ee.path === '$' ? `${rPath}.exclusion` : `${rPath}.exclusion${ee.path.slice(1)}`;
          errors.push({ path: subPath, code: ee.code, reason: ee.reason });
        }
      }
    }

    if (d.readings.length > 1 && d.readingRelation !== undefined && !VALID_READING_RELATIONS.has(d.readingRelation)) {
      errors.push({ path: '$.readingRelation', code: 'DEFINITION_INVALID', reason: 'readings > 1 requires valid readingRelation' });
    }
    if (d.readings.length === 1 && d.readingRelation != null) {
      errors.push({ path: '$.readingRelation', code: 'DEFINITION_INVALID', reason: 'single reading must not set readingRelation' });
    }
    if (d.readingRelation === 'GENUINE_CONTRADICTION' && d.usage !== 'synthetic_test_fixture') {
      errors.push({ path: '$.readingRelation', code: 'DEFINITION_INVALID', reason: 'GENUINE_CONTRADICTION has no owner declaration' });
    }
  }

  if (d.qualifiers !== undefined) {
    if (!Array.isArray(d.qualifiers)) {
      errors.push({ path: '$.qualifiers', code: 'DEFINITION_INVALID', reason: 'qualifiers must be array' });
    } else {
      for (let i = 0; i < d.qualifiers.length; i += 1) {
        const q = d.qualifiers[i];
        const qPath = `$.qualifiers[${i}]`;
        if (
          !q ||
          typeof q !== 'object' ||
          Array.isArray(q) ||
          !isNonEmptyString(q.qualifierId) ||
          q.effect !== 'DIMINISHES' ||
          !isNonEmptyString(q.evidenceRef)
        ) {
          errors.push({ path: qPath, code: 'DEFINITION_INVALID', reason: 'invalid qualifier metadata' });
        }
        const qVal = validateTreeV3Ext(q?.tree, { conventions: knownConvList });
        for (let j = 0; j < qVal.extOpsUsed.length; j += 1) extOpsSet.add(qVal.extOpsUsed[j]);
        if (!qVal.v1Compatible) allTreesV1Compatible = false;
        for (let j = 0; j < qVal.errors.length; j += 1) {
          const qe = qVal.errors[j];
          const subPath = qe.path === '$' ? `${qPath}.tree` : `${qPath}.tree${qe.path.slice(1)}`;
          errors.push({ path: subPath, code: qe.code, reason: qe.reason });
        }
      }
    }
  }

  if (d.grades !== undefined) {
    if (
      !Array.isArray(d.grades) ||
      d.grades.some((g) => !g || typeof g !== 'object' || !isNonEmptyString(g.gradeId) || g.status !== 'NOT_EVALUATED' || !Array.isArray(g.blockers))
    ) {
      errors.push({ path: '$.grades', code: 'DEFINITION_INVALID', reason: 'grades must be NOT_EVALUATED disclosures' });
    }
  }

  if (d.unencodedClauses !== undefined) {
    if (
      !Array.isArray(d.unencodedClauses) ||
      d.unencodedClauses.some((c) => !c || typeof c !== 'object' || !isNonEmptyString(c.text) || !['GRADE', 'OUTCOME'].includes(c.classification) || c.gating !== false)
    ) {
      errors.push({ path: '$.unencodedClauses', code: 'DEFINITION_INVALID', reason: 'unencodedClauses must be non-gating GRADE/OUTCOME disclosures' });
    }
  }

  const extOpsUsed = sortedUnique([...extOpsSet]);
  const requiresV3ExtProfile = isExplicitV3Ext || extOpsUsed.length > 0;

  let resolvedSchoolProfileId = null;
  let schoolProfileDefaultedFromV1 = false;
  let executableAllowed = true;

  if (d.schoolProfileId !== undefined) {
    const profRes = validateSchoolProfileId(d.schoolProfileId);
    if (profRes.valid) {
      resolvedSchoolProfileId = profRes.profileId;
    } else if (
      nonExecutableAuditMetadata &&
      d.auditMetadataOnly === true &&
      d.schoolProfileId === QUARANTINED_SCHOOL_PROFILE_ID
    ) {
      resolvedSchoolProfileId = QUARANTINED_SCHOOL_PROFILE_ID;
      executableAllowed = false;
    } else {
      executableAllowed = false;
      errors.push({
        path: '$.schoolProfileId',
        code: profRes.reasonCode ?? 'SCHOOL_PROFILE_INVALID',
        reason: `invalid schoolProfileId (${profRes.reasonCode})`,
      });
    }
  } else if (!requiresV3ExtProfile && allTreesV1Compatible) {
    // V1-compatible definition adapter: default to canonical Nam Phái V1 profile.
    resolvedSchoolProfileId = DEFAULT_V1_SCHOOL_PROFILE_ID;
    schoolProfileDefaultedFromV1 = true;
  } else if (allowUnprofiledSpecFixture && !isExplicitV3Ext) {
    resolvedSchoolProfileId = DEFAULT_V1_SCHOOL_PROFILE_ID;
    schoolProfileDefaultedFromV1 = true;
  } else {
    executableAllowed = false;
    errors.push({
      path: '$.schoolProfileId',
      code: 'SCHOOL_PROFILE_MISSING',
      reason: 'b3.formations-ast/3-ext definitions require an explicit valid schoolProfileId',
    });
  }

  const valid = errors.length === 0;
  return deepFreeze({
    valid,
    errors,
    schemaVersion: requiresV3ExtProfile ? SCHEMA_ID_V3_EXT : (declaredSchema ?? SCHEMA_ID_V1),
    schoolProfileId: resolvedSchoolProfileId,
    schoolProfileDefaultedFromV1,
    executableAllowed: valid && executableAllowed,
    extOpsUsed,
    v1Compatible: valid && allTreesV1Compatible && !isExplicitV3Ext,
    governanceLocks: GOVERNANCE_LOCKS_V3_EXT,
  });
}

// ---- Unforgeable Inert Spec Probe Tokens & Fail-Closed Authority Gates --------------------------------------------

const INERT_SPEC_PROBE_TOKENS = new WeakSet();
const INERT_SPEC_PROBE_GATES = new WeakMap();

const SPEC_PROBE_MODE_TABLE = Object.freeze({
  INACTIVE_DEFAULT: Object.freeze({
    d1BrightnessActive: false,
    d2StructAdopted: false,
    d3TuHoaActive: false,
    sp01MarkerActive: false,
    d7TemporalAdopted: false,
    trustedSourceEvidence: false,
  }),
  INACTIVE_DEFAULT_EXT_GEOMETRY: Object.freeze({
    d1BrightnessActive: false,
    d2StructAdopted: false,
    d3TuHoaActive: false,
    sp01MarkerActive: false,
    d7TemporalAdopted: false,
    trustedSourceEvidence: false,
  }),
  TEST_FLAG_D1_ACTIVE: Object.freeze({
    d1BrightnessActive: true,
    d2StructAdopted: false,
    d3TuHoaActive: false,
    sp01MarkerActive: false,
    d7TemporalAdopted: false,
    trustedSourceEvidence: false,
  }),
  TEST_FLAG_D3_ACTIVE: Object.freeze({
    d1BrightnessActive: false,
    d2StructAdopted: false,
    d3TuHoaActive: true,
    sp01MarkerActive: false,
    d7TemporalAdopted: false,
    trustedSourceEvidence: false,
  }),
  TEST_FLAG_D1_D3_ACTIVE: Object.freeze({
    d1BrightnessActive: true,
    d2StructAdopted: false,
    d3TuHoaActive: true,
    sp01MarkerActive: false,
    d7TemporalAdopted: false,
    trustedSourceEvidence: false,
  }),
  TEST_FLAG_SP01_ACTIVE: Object.freeze({
    d1BrightnessActive: false,
    d2StructAdopted: false,
    d3TuHoaActive: false,
    sp01MarkerActive: true,
    d7TemporalAdopted: false,
    trustedSourceEvidence: false,
  }),
  TEST_FLAG_D7_ACTIVE: Object.freeze({
    d1BrightnessActive: false,
    d2StructAdopted: false,
    d3TuHoaActive: false,
    sp01MarkerActive: false,
    d7TemporalAdopted: true,
    trustedSourceEvidence: false,
  }),
  TEST_FLAG_D2_ACTIVE: Object.freeze({
    d1BrightnessActive: false,
    d2StructAdopted: true,
    d3TuHoaActive: false,
    sp01MarkerActive: false,
    d7TemporalAdopted: false,
    trustedSourceEvidence: true,
  }),
  TEST_FLAG_ALL_ACTIVE: Object.freeze({
    d1BrightnessActive: true,
    d2StructAdopted: true,
    d3TuHoaActive: true,
    sp01MarkerActive: true,
    d7TemporalAdopted: true,
    trustedSourceEvidence: true,
  }),
  FORGED_NON_BOOLEAN_D7_FLAG: Object.freeze({
    d1BrightnessActive: false,
    d2StructAdopted: false,
    d3TuHoaActive: false,
    sp01MarkerActive: false,
    d7TemporalAdopted: false,
    trustedSourceEvidence: false,
  }),
});

/**
 * Mints an unforgeable module-private `WeakSet`-backed inert spec probe token strictly for offline
 * spec-corpus testing (`evaluateFormationV3ExtSpecProbe` only).
 * Never grants real authority (`authorityGranted: false`, `publication: 'WITHHELD'`, `interpretationAllowed: false`).
 */
export function createInertSpecProbeToken(mode = 'INACTIVE_DEFAULT') {
  let resolvedModeName = 'INACTIVE_DEFAULT';
  let resolvedGates = SPEC_PROBE_MODE_TABLE.INACTIVE_DEFAULT;

  if (mode === undefined) {
    resolvedModeName = 'INACTIVE_DEFAULT';
  } else if (typeof mode === 'string') {
    if (mode.trim().length === 0) {
      throw new TypeError('INVALID_SPEC_PROBE_MODE');
    }
    if (Object.hasOwn(SPEC_PROBE_MODE_TABLE, mode)) {
      resolvedModeName = mode;
      resolvedGates = SPEC_PROBE_MODE_TABLE[mode];
    } else {
      throw new RangeError(`UNKNOWN_SPEC_PROBE_MODE:${mode}`);
    }
  } else {
    const safeModeObj = guardSafePlainData(mode, { maxDepth: 2, maxNodes: 16 });
    if (!safeModeObj.ok || !safeModeObj.value || typeof safeModeObj.value !== 'object' || Array.isArray(safeModeObj.value)) {
      throw new TypeError('INVALID_SPEC_PROBE_MODE');
    }
    const m = safeModeObj.value;
    resolvedModeName = 'CUSTOM_SPEC_PROBE';
    resolvedGates = Object.freeze({
      d1BrightnessActive: m.d1BrightnessActive === true,
      d2StructAdopted: m.d2StructAdopted === true,
      d3TuHoaActive: m.d3TuHoaActive === true,
      sp01MarkerActive: m.sp01MarkerActive === true,
      d7TemporalAdopted: m.d7TemporalAdopted === true,
      trustedSourceEvidence: m.trustedSourceEvidence === true,
    });
  }

  const token = Object.freeze({
    mode: resolvedModeName,
    isInertSpecProbe: true,
    authorityGranted: false,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    promotedToCatalog: false,
  });

  INERT_SPEC_PROBE_TOKENS.add(token);
  INERT_SPEC_PROBE_GATES.set(token, resolvedGates);
  return token;
}

/**
 * Checks whether `candidate` was genuinely minted by `createInertSpecProbeToken` via module-private `WeakSet`.
 */
export function isInertSpecProbeToken(candidate) {
  if (candidate === null || typeof candidate !== 'object' || types.isProxy(candidate)) {
    return false;
  }
  return INERT_SPEC_PROBE_TOKENS.has(candidate);
}

const ALLOWED_AUTHORITY_OPTION_KEYS = new Set([
  'capability',
  'authority',
  'probeToken',
  'allowInertSpecProbe',
  'temporalContext',
]);

// Formation-layer D-7 temporal limit (`da_han`, `tieu_han`, `luu_nien`, `er_xian`) has no adopted contract beyond LN-1 pointer.
const D7_FORMATION_TEMPORAL_LIMIT_ADOPTED = false;

function buildClosedAuthorityGates({
  spoofAttemptRejected = false,
  rejectedFlags = [],
  probeTokenIgnored = false,
  authorityModeStr = 'NONE',
  temporalContext = null,
} = {}) {
  return deepFreeze({
    d1BrightnessActive: false,
    d2StructAdopted: false,
    d2DigestAdopted: false,
    d2UnitAdopted: false,
    d3TuHoaActive: false,
    sp01MarkerActive: false,
    d7TemporalAdopted: false,
    d7Ln1Adopted: false,
    trustedSourceEvidence: false,
    authorityGranted: false,
    authorityMode: authorityModeStr,
    isInertSpecProbe: false,
    probeMode: null,
    probeTokenIgnored,
    spoofAttemptRejected,
    rejectedFlags: sortedUnique(rejectedFlags),
    temporalContext,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    promotedToCatalog: false,
  });
}

function collectNestedSpoofKeys(nestedVal, prefix, rejected) {
  if (nestedVal === null || typeof nestedVal !== 'object') return;
  if (types.isProxy(nestedVal)) {
    rejected.push(`${prefix}:<proxy>`);
    return;
  }
  if (Array.isArray(nestedVal)) {
    rejected.push(prefix);
    return;
  }
  const proto = Object.getPrototypeOf(nestedVal);
  if (proto !== Object.prototype && proto !== null) {
    rejected.push(`${prefix}:<non_plain>`);
    return;
  }
  const descs = Object.getOwnPropertyDescriptors(nestedVal);
  const names = Object.getOwnPropertyNames(descs);
  for (let i = 0; i < names.length; i += 1) {
    rejected.push(names[i]);
  }
}

/**
 * Resolves AST v3-ext contract gates strictly from genuine B3 domain-contract capabilities.
 *
 * Anti-bypass guarantees:
 * - Caller-supplied boolean flags (`d1BrightnessActive: true`, `d7TemporalAdopted: true`, `approved: true`, `simulated: true`, etc.)
 *   NEVER unlock any gate, force all gates to `false`, and record `spoofAttemptRejected: true` with `rejectedFlags`.
 * - Forged capability objects (`{ lanes: { 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2' } }`) or `SIMULATED_ADOPTION_TEST_ONLY`
 *   capabilities NEVER unlock any gate and record `spoofAttemptRejected: true`.
 * - Inert spec probe tokens (`createInertSpecProbeToken`) are ignored unless `allowInertSpecProbe === true`.
 */
export function resolveV3ExtAuthorityGates(options = {}, internalOptions) {
  if (internalOptions !== undefined) {
    const intEnv = validatePlainOptionsEnvelope(internalOptions);
    if (!intEnv.ok) {
      return buildClosedAuthorityGates({
        spoofAttemptRejected: true,
        rejectedFlags: [`$internalOptions:${intEnv.reasonCode}`],
      });
    }
  }

  const intAllowProbe =
    internalOptions !== undefined
      ? readSafeOptionData(internalOptions, 'allowInertSpecProbe', undefined).value
      : undefined;

  if (options === undefined || options === null) {
    return buildClosedAuthorityGates();
  }

  if (typeof options !== 'object') {
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      rejectedFlags: ['<non_object_options>'],
    });
  }

  if (types.isProxy(options)) {
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      rejectedFlags: ['<proxy_options>'],
    });
  }

  // Handle direct genuine capability or direct probeToken passed as first argument.
  if (INERT_SPEC_PROBE_TOKENS.has(options)) {
    if (intAllowProbe === true) {
      const pGates = INERT_SPEC_PROBE_GATES.get(options);
      return deepFreeze({
        d1BrightnessActive: pGates.d1BrightnessActive,
        d2StructAdopted: pGates.d2StructAdopted,
        d2DigestAdopted: false,
        d2UnitAdopted: false,
        d3TuHoaActive: pGates.d3TuHoaActive,
        sp01MarkerActive: pGates.sp01MarkerActive,
        d7TemporalAdopted: pGates.d7TemporalAdopted,
        d7Ln1Adopted: false,
        trustedSourceEvidence: pGates.trustedSourceEvidence,
        authorityGranted: false,
        authorityMode: 'INERT_SPEC_PROBE',
        isInertSpecProbe: true,
        probeMode: options.mode,
        probeTokenIgnored: false,
        spoofAttemptRejected: false,
        rejectedFlags: [],
        temporalContext: null,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        promotedToCatalog: false,
      });
    }
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      probeTokenIgnored: true,
      rejectedFlags: ['probeToken'],
    });
  }

  if (inspectAuthority(options) !== null) {
    return resolveV3ExtAuthorityGates({ capability: options }, internalOptions);
  }

  if (Array.isArray(options)) {
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      rejectedFlags: ['<array_options>'],
    });
  }

  const proto = Object.getPrototypeOf(options);
  if (proto !== Object.prototype && proto !== null) {
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      rejectedFlags: ['<non_plain_options>'],
    });
  }

  if (Object.getOwnPropertySymbols(options).length > 0) {
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      rejectedFlags: ['<symbol_key_options>'],
    });
  }

  const descs = Object.getOwnPropertyDescriptors(options);
  const ownKeys = Object.getOwnPropertyNames(descs);
  const rejectedFlags = [];

  for (let i = 0; i < ownKeys.length; i += 1) {
    const k = ownKeys[i];
    if (FORBIDDEN_PROTOTYPE_KEYS.has(k)) {
      rejectedFlags.push(k);
      continue;
    }
    const d = descs[k];
    if (!Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined || !d.enumerable) {
      rejectedFlags.push(k);
      continue;
    }
    if (!ALLOWED_AUTHORITY_OPTION_KEYS.has(k)) {
      rejectedFlags.push(k);
      if (k === 'contracts' || k === 'gates' || k === 'flags') {
        collectNestedSpoofKeys(d.value, k, rejectedFlags);
      }
    }
  }

  if (rejectedFlags.length > 0) {
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      rejectedFlags,
    });
  }

  const optAllowProbe = descs.allowInertSpecProbe ? descs.allowInertSpecProbe.value : undefined;
  if (optAllowProbe !== undefined && typeof optAllowProbe !== 'boolean') {
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      rejectedFlags: ['allowInertSpecProbe'],
    });
  }
  const effectiveAllowProbe = intAllowProbe !== undefined ? intAllowProbe === true : optAllowProbe === true;

  let sanitizedTemporalContext = null;
  if (descs.temporalContext && descs.temporalContext.value !== undefined && descs.temporalContext.value !== null) {
    const safeTCtx = guardSafePlainData(descs.temporalContext.value, { maxDepth: 6, maxNodes: 64 });
    if (!safeTCtx.ok) {
      return buildClosedAuthorityGates({
        spoofAttemptRejected: true,
        rejectedFlags: [`temporalContext:${safeTCtx.reasonCode}`],
      });
    }
    sanitizedTemporalContext = safeTCtx.value;
  }

  const hasCapKey = Boolean(descs.capability && descs.capability.value !== undefined && descs.capability.value !== null);
  const hasAuthKey = Boolean(descs.authority && descs.authority.value !== undefined && descs.authority.value !== null);
  if (hasCapKey && hasAuthKey && descs.capability.value !== descs.authority.value) {
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      rejectedFlags: ['capability', 'authority'],
    });
  }

  const rawProbeToken = descs.probeToken ? descs.probeToken.value : undefined;
  if (rawProbeToken !== undefined && rawProbeToken !== null) {
    if (!isInertSpecProbeToken(rawProbeToken)) {
      return buildClosedAuthorityGates({
        spoofAttemptRejected: true,
        rejectedFlags: ['probeToken'],
      });
    }
    if (!effectiveAllowProbe) {
      return buildClosedAuthorityGates({
        spoofAttemptRejected: true,
        probeTokenIgnored: true,
        rejectedFlags: ['probeToken'],
        temporalContext: sanitizedTemporalContext,
      });
    }
    const pGates = INERT_SPEC_PROBE_GATES.get(rawProbeToken);
    return deepFreeze({
      d1BrightnessActive: pGates.d1BrightnessActive,
      d2StructAdopted: pGates.d2StructAdopted,
      d2DigestAdopted: false,
      d2UnitAdopted: false,
      d3TuHoaActive: pGates.d3TuHoaActive,
      sp01MarkerActive: pGates.sp01MarkerActive,
      d7TemporalAdopted: pGates.d7TemporalAdopted,
      d7Ln1Adopted: false,
      trustedSourceEvidence: pGates.trustedSourceEvidence,
      authorityGranted: false,
      authorityMode: 'INERT_SPEC_PROBE',
      isInertSpecProbe: true,
      probeMode: rawProbeToken.mode,
      probeTokenIgnored: false,
      spoofAttemptRejected: false,
      rejectedFlags: [],
      temporalContext: sanitizedTemporalContext,
      publication: 'WITHHELD',
      editorialRelease: 'WITHHELD',
      interpretationAllowed: false,
      promotedToCatalog: false,
    });
  }

  const capCandidate = hasCapKey ? descs.capability.value : hasAuthKey ? descs.authority.value : null;
  const capKeyName = hasCapKey ? 'capability' : 'authority';

  if (capCandidate === null) {
    return buildClosedAuthorityGates({ temporalContext: sanitizedTemporalContext });
  }

  if (typeof capCandidate !== 'object' || types.isProxy(capCandidate)) {
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      rejectedFlags: [capKeyName],
    });
  }

  if (INERT_SPEC_PROBE_TOKENS.has(capCandidate)) {
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      probeTokenIgnored: true,
      rejectedFlags: [capKeyName, 'probeToken'],
    });
  }

  const authReport = inspectAuthority(capCandidate);
  if (authReport === null) {
    const forgedSubKeys = [capKeyName, 'forgedCapability'];
    collectNestedSpoofKeys(capCandidate, capKeyName, forgedSubKeys);
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      rejectedFlags: forgedSubKeys,
    });
  }

  const mode = authorityMode(capCandidate);
  const lanes = decisionLanes(capCandidate);
  if (
    mode === AUTHORITY_MODES.SIMULATED ||
    authReport.simulated === true ||
    !lanes ||
    (mode !== AUTHORITY_MODES.NONE && mode !== AUTHORITY_MODES.OWNER && mode !== COMBINED_AUTHORITY_MODE)
  ) {
    return buildClosedAuthorityGates({
      spoofAttemptRejected: true,
      rejectedFlags: [capKeyName, 'simulatedCapability'],
    });
  }

  const decisions = activeDecisions(capCandidate);
  const stagedV2 = v2ActiveStagedKeys(capCandidate);

  const d2StructAdopted = stagedV2.has(DK.D2_STRUCT) && lanes[DK.D2_STRUCT] === DECISION_LANES.V2;
  const d2DigestAdopted = stagedV2.has(DK.D2_DIGEST) && lanes[DK.D2_DIGEST] === DECISION_LANES.V2;
  const d2UnitAdopted = stagedV2.has(DK.D2_UNIT) && lanes[DK.D2_UNIT] === DECISION_LANES.V2;

  const d7Ln1Adopted =
    stagedV2.has(DK.D7_LN1) &&
    lanes[DK.D7_LN1] === DECISION_LANES.V2 &&
    d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', capCandidate) === 'OWNER_ADOPTED';

  // Formation-layer brightness, marker, Tứ Hóa, and D-7 temporal limits stay fail-closed unless D-2 structural
  // authority AND the corresponding formation-scoped domain contract are genuinely adopted.
  const formationBrightnessContractActive = BRIGHTNESS_LEAF_CONTRACT.state === 'ADOPTED_FOR_FORMATIONS';
  const d1BrightnessActive = d2StructAdopted && formationBrightnessContractActive && decisions.has(DK.D1);
  const d3TuHoaActive = d2StructAdopted && decisions.has(DK.L10) && Boolean(lanes[DK.L10]);
  const sp01MarkerActive = d2StructAdopted && MARKER_LEAF_CONTRACT.active === true;
  const d7TemporalAdopted = d2StructAdopted && d7Ln1Adopted && D7_FORMATION_TEMPORAL_LIMIT_ADOPTED;

  const anyFormationGateOpen =
    d1BrightnessActive ||
    d2StructAdopted ||
    d2DigestAdopted ||
    d2UnitAdopted ||
    d3TuHoaActive ||
    sp01MarkerActive ||
    d7TemporalAdopted ||
    d7Ln1Adopted;

  return deepFreeze({
    d1BrightnessActive,
    d2StructAdopted,
    d2DigestAdopted,
    d2UnitAdopted,
    d3TuHoaActive,
    sp01MarkerActive,
    d7TemporalAdopted,
    d7Ln1Adopted,
    trustedSourceEvidence: false,
    authorityGranted: anyFormationGateOpen,
    authorityMode: mode,
    isInertSpecProbe: false,
    probeMode: null,
    probeTokenIgnored: false,
    spoofAttemptRejected: false,
    rejectedFlags: [],
    temporalContext: sanitizedTemporalContext,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    promotedToCatalog: false,
  });
}
