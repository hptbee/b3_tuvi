import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import * as schemaAuth from '../private/formationsV3Ext/schemaAndAuthority.js';
import {
  SCHEMA_ID_V3_EXT,
  TREE_LIMITS_V3_EXT,
  EXT_EXTENSION_IDS,
  V1_LEAF_OPS,
  EXT_LEAF_OPS,
  LEAF_OPS_V3_EXT,
  TARGET_IDS_EXT,
  SCHOOL_PROFILES_V3_EXT,
  ALLOWED_LEAF_KEYS_EXT,
  GOVERNANCE_LOCKS_V3_EXT,
  FORBIDDEN_EVALUATIVE_TOKENS,
  guardSafePlainData,
  validateSchoolProfileId,
  conventionIdsOfV3Ext,
  validateTreeV3Ext,
  validateDefinitionV3Ext,
  createInertSpecProbeToken,
  isInertSpecProbeToken,
  resolveV3ExtAuthorityGates,
} from '../private/formationsV3Ext/schemaAndAuthority.js';

import { FUNCTION_ID_BY_CHART_LABEL } from '../src/engine/palaceCatalog.js';
import { TRUSTED_FORMATION_DEFINITIONS, TRUSTED_FORMATION_CONVENTIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { validateFormationDefinition } from '../src/knowledge/semantics/formationsV3/definitions.js';
import { resolveDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/authority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const MODULE_PATH = path.join(REPO_ROOT, 'backend/private/formationsV3Ext/schemaAndAuthority.js');
const SPECS_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/ast-v3-ext-executable-specs.json',
);
const WITNESSES_PATH = path.join(
  REPO_ROOT,
  'docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/boundary-negative-witnesses-and-histograms.json',
);

function assertDeepFrozen(value, seen = new Set(), label = '$') {
  if (value === null || (typeof value !== 'object' && typeof value !== 'function')) return;
  if (seen.has(value)) return;
  seen.add(value);
  assert.equal(Object.isFrozen(value), true, `Expected ${label} to be Object.isFrozen`);
  if (typeof value === 'object') {
    for (const key of Object.getOwnPropertyNames(value)) {
      const desc = Object.getOwnPropertyDescriptor(value, key);
      if (desc && Object.hasOwn(desc, 'value')) {
        assertDeepFrozen(desc.value, seen, `${label}.${key}`);
      }
    }
  }
}

const FORBIDDEN_OUTPUT_KEY_SET = new Set([
  ...FORBIDDEN_EVALUATIVE_TOKENS,
  'netpolarity',
  'net_polarity',
  'fortune',
  'meaning',
  'prose',
  'advice',
]);

function assertZeroEvaluativeKeys(value, seen = new Set(), label = '$') {
  if (value === null || typeof value !== 'object') return;
  if (seen.has(value)) return;
  seen.add(value);
  if (Array.isArray(value)) {
    value.forEach((item, idx) => assertZeroEvaluativeKeys(item, seen, `${label}[${idx}]`));
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    const tokens = key
      .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(Boolean);
    for (const tok of tokens) {
      assert.equal(
        FORBIDDEN_OUTPUT_KEY_SET.has(tok),
        false,
        `Forbidden evaluative key token "${tok}" emitted at ${label}.${key}`,
      );
    }
    assertZeroEvaluativeKeys(child, seen, `${label}.${key}`);
  }
}

// ---- 1. Static Purity, Immutability & Governance Invariants -------------------------------------------------------

test('schemaAndAuthority.js obeys pure-module, LF, quarantine, and deep-freeze invariants', () => {
  const raw = readFileSync(MODULE_PATH, 'utf8');
  assert.equal(raw.includes('\r'), false, 'CRLF forbidden');
  assert.equal(raw.endsWith('\n'), true, 'Single trailing LF required');
  const lines = raw.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    assert.equal(/[ \t]+$/.test(lines[i]), false, `Trailing whitespace at line ${i + 1}`);
  }

  const forbiddenPatterns = [
    /\bnode:fs\b/,
    /from\s+['"]fs['"]/,
    /\bexpress\b/,
    /\bfetch\s*\(/,
    /\bnode:http\b/,
    /\bnode:https\b/,
    /\bnode:net\b/,
    /\bchild_process\b/,
    /\bprocess\.env\b/,
    /\bconsole\./,
    /\blocalStorage\b/,
    /\bsessionStorage\b/,
    /\brequire\s*\(/,
    /\bimport\s*\(/,
    /\bcreateRequire\b/,
    /\beval\s*\(/,
    /\bnew\s+Function\b/,
    /lib\/nihai/i,
    /docs\/tianji-ziwei/i,
    /lib\/classics\/data/i,
    /ni_quote/i,
    /9789888317127/,
  ];
  for (const pat of forbiddenPatterns) {
    assert.equal(pat.test(raw), false, `Forbidden pattern ${pat} found in schemaAndAuthority.js`);
  }

  for (const [exportName, exportVal] of Object.entries(schemaAuth)) {
    if (typeof exportVal === 'object' && exportVal !== null) {
      assertDeepFrozen(exportVal, new Set(), exportName);
      assertZeroEvaluativeKeys(exportVal, new Set(), exportName);
    }
  }
});

test('exported schema constants match Wave 3 AST v3-ext specification', () => {
  assert.equal(SCHEMA_ID_V3_EXT, 'b3.formations-ast/3-ext');
  assert.deepEqual(TREE_LIMITS_V3_EXT, { depth: 8, nodes: 64 });
  assert.equal(EXT_EXTENSION_IDS.length, 10);

  const expectedTargets = [...new Set([...Object.values(FUNCTION_ID_BY_CHART_LABEL), 'than'])];
  assert.equal(TARGET_IDS_EXT.length, 13);
  assert.deepEqual(TARGET_IDS_EXT, expectedTargets);
  assert.equal(TARGET_IDS_EXT.includes('than'), true);

  assert.deepEqual(SCHOOL_PROFILES_V3_EXT, [
    'vn-tam-hop-default',
    'W1_QUANSHU',
    'T1_TAN_BIEN',
    'TRUNG_CHAU',
    'TRUNG_CHAU_LUC',
    'TRUNG_CHAU_VUONG',
  ]);
  assert.equal(SCHOOL_PROFILES_V3_EXT.includes('MODERN_HEURISTIC_DO_NOT_ADOPT'), false);

  for (const op of [
    'sole_major',
    'co_host_any_palace',
    'birth_stem',
    'birth_time',
    'gender',
    'relative_offset_branch',
    'tu_hoa_on_star',
    'palace_co_residence',
    'temporal_limit',
  ]) {
    assert.equal(EXT_LEAF_OPS.includes(op), true, `Missing ${op} in EXT_LEAF_OPS`);
    assert.equal(LEAF_OPS_V3_EXT.includes(op), true, `Missing ${op} in LEAF_OPS_V3_EXT`);
    assert.equal(Array.isArray(ALLOWED_LEAF_KEYS_EXT[op]), true, `Missing ${op} in ALLOWED_LEAF_KEYS_EXT`);
  }
  assert.equal(V1_LEAF_OPS.length, 12);
  assert.deepEqual(GOVERNANCE_LOCKS_V3_EXT, {
    schemaVersion: 'b3.formations-ast/3-ext',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    promotedToCatalog: false,
  });
});

// ---- 2. guardSafePlainData Defensive Sanitizer Tests --------------------------------------------------------------

test('guardSafePlainData clones valid plain structures deeply, freezes output, and isolates caller mutations', () => {
  const nullProto = Object.create(null);
  nullProto.branch = 'Tý';
  const sharedLeaf = { op: 'no_major', target: 'menh' };
  const input = {
    a: 1,
    b: true,
    c: null,
    d: 'Thái Dương',
    nested: nullProto,
    arr: [sharedLeaf, sharedLeaf],
  };

  const res = guardSafePlainData(input);
  assert.equal(res.ok, true);
  assert.equal(res.valid, true);
  assert.equal(res.reasonCode, null);
  assertDeepFrozen(res);
  assertZeroEvaluativeKeys(res);

  input.a = 999;
  sharedLeaf.target = 'quan_loc';
  assert.equal(res.value.a, 1);
  assert.equal(res.value.arr[0].target, 'menh');
  assert.equal(res.value.arr[1].target, 'menh');
});

test('guardSafePlainData rejects Proxies, getter traps, __proto__/constructor, cycles, sparse arrays, and bounds without invoking getters', () => {
  let trapCount = 0;
  const proxyTarget = { op: 'no_major', target: 'menh' };
  const hostileProxy = new Proxy(proxyTarget, {
    get() {
      trapCount += 1;
      throw new Error('Proxy get trap must never execute');
    },
    ownKeys() {
      trapCount += 1;
      throw new Error('Proxy ownKeys trap must never execute');
    },
    getOwnPropertyDescriptor() {
      trapCount += 1;
      throw new Error('Proxy descriptor trap must never execute');
    },
    getPrototypeOf() {
      trapCount += 1;
      throw new Error('Proxy getPrototypeOf trap must never execute');
    },
  });
  const proxyRes = guardSafePlainData({ child: hostileProxy });
  assert.equal(proxyRes.ok, false);
  assert.equal(proxyRes.reasonCode, 'PROXY_DETECTED');
  assert.equal(proxyRes.path, '$.child');
  assert.equal(trapCount, 0);
  assertDeepFrozen(proxyRes);

  // Proxy over Array
  const arrayProxy = new Proxy([1, 2], {
    get() {
      trapCount += 1;
      throw new Error('Array proxy trap must never execute');
    },
  });
  const arrProxyRes = guardSafePlainData(arrayProxy);
  assert.equal(arrProxyRes.ok, false);
  assert.equal(arrProxyRes.reasonCode, 'PROXY_DETECTED');
  assert.equal(trapCount, 0);

  // Getter trap on plain object
  let getterInvoked = false;
  const getterObj = { op: 'branch', target: 'menh' };
  Object.defineProperty(getterObj, 'branches', {
    enumerable: true,
    get() {
      getterInvoked = true;
      return ['Tý'];
    },
  });
  const getterRes = guardSafePlainData(getterObj);
  assert.equal(getterRes.ok, false);
  assert.equal(getterRes.reasonCode, 'ACCESSOR_TRAP_DETECTED');
  assert.equal(getterRes.path, '$.branches');
  assert.equal(getterInvoked, false);

  // Getter trap on array element
  const getterArr = ['a'];
  Object.defineProperty(getterArr, 0, {
    enumerable: true,
    get() {
      getterInvoked = true;
      return 'b';
    },
  });
  const getterArrRes = guardSafePlainData(getterArr);
  assert.equal(getterArrRes.ok, false);
  assert.equal(getterArrRes.reasonCode, 'ACCESSOR_TRAP_DETECTED');
  assert.equal(getterInvoked, false);

  // Getter trap on options object itself
  const badOptObj = {};
  Object.defineProperty(badOptObj, 'maxDepth', {
    enumerable: true,
    get() {
      getterInvoked = true;
      return 20;
    },
  });
  const badOptRes = guardSafePlainData({ ok: 1 }, badOptObj);
  assert.equal(badOptRes.ok, false);
  assert.equal(badOptRes.reasonCode, 'ACCESSOR_TRAP_DETECTED');
  assert.equal(getterInvoked, false);

  // Prototype pollution own keys (__proto__, constructor, prototype)
  const protoPolluted = {};
  Object.defineProperty(protoPolluted, '__proto__', {
    value: { polluted: true },
    enumerable: true,
    configurable: true,
  });
  const protoRes = guardSafePlainData(protoPolluted);
  assert.equal(protoRes.ok, false);
  assert.equal(protoRes.reasonCode, 'FORBIDDEN_PROTOTYPE_KEY');
  assert.equal(protoRes.path, '$.__proto__');

  const ctorRes = guardSafePlainData({ constructor: 'spoof' });
  assert.equal(ctorRes.ok, false);
  assert.equal(ctorRes.reasonCode, 'FORBIDDEN_PROTOTYPE_KEY');

  // Circular reference
  const cyc = { a: { b: null } };
  cyc.a.b = cyc;
  const cycRes = guardSafePlainData(cyc);
  assert.equal(cycRes.ok, false);
  assert.equal(cycRes.reasonCode, 'CIRCULAR_REFERENCE');
  assert.equal(cycRes.path, '$.a.b');

  // Non-plain prototypes
  for (const nonPlain of [new Date(0), new Map(), new Set(), /abc/, Object.create({ x: 1 })]) {
    const r = guardSafePlainData({ v: nonPlain });
    assert.equal(r.ok, false);
    assert.equal(r.reasonCode, 'NON_PLAIN_PROTOTYPE');
  }

  // Symbol own key
  const symObj = { a: 1, [Symbol('secret')]: 2 };
  assert.equal(guardSafePlainData(symObj).reasonCode, 'SYMBOL_KEY_DETECTED');

  // Sparse arrays & arrays with extra properties
  // eslint-disable-next-line no-sparse-arrays
  const sparse = [1, , 3];
  assert.equal(guardSafePlainData(sparse).reasonCode, 'SPARSE_ARRAY');
  const hugeSparse = new Array(100000);
  assert.equal(guardSafePlainData(hugeSparse).reasonCode, 'MAX_NODES_EXCEEDED');
  const extraPropArr = [1, 2];
  extraPropArr.extra = 'bad';
  assert.equal(guardSafePlainData(extraPropArr).reasonCode, 'SPARSE_ARRAY');

  // Unsupported scalars
  for (const badScalar of [undefined, Number.NaN, Number.POSITIVE_INFINITY, 10n, () => {}]) {
    assert.equal(guardSafePlainData(badScalar).reasonCode, 'UNSUPPORTED_SCALAR_TYPE');
  }

  // Depth & node limits
  assert.equal(guardSafePlainData({ a: { b: { c: 1 } } }, { maxDepth: 2 }).reasonCode, 'MAX_DEPTH_EXCEEDED');
  assert.equal(guardSafePlainData({ a: [1, 2, 3, 4] }, { maxNodes: 4 }).reasonCode, 'MAX_NODES_EXCEEDED');
});

// ---- 3. School Profile ID Validation Tests ------------------------------------------------------------------------

test('validateSchoolProfileId enforces explicit registered profiles and blocks MODERN_HEURISTIC_DO_NOT_ADOPT', () => {
  for (const pid of SCHOOL_PROFILES_V3_EXT) {
    const res = validateSchoolProfileId(pid);
    assert.deepEqual(res, { valid: true, profileId: pid, reasonCode: null });
    assertDeepFrozen(res);
  }

  const modern = validateSchoolProfileId('MODERN_HEURISTIC_DO_NOT_ADOPT');
  assert.deepEqual(modern, {
    valid: false,
    profileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT',
    reasonCode: 'SCHOOL_PROFILE_DO_NOT_ADOPT',
  });
  assertDeepFrozen(modern);

  for (const missing of [null, undefined, '', '   ']) {
    const res = validateSchoolProfileId(missing);
    assert.equal(res.valid, false);
    assert.equal(res.profileId, null);
    assert.equal(res.reasonCode, 'SCHOOL_PROFILE_MISSING');
  }

  for (const unk of ['BAC_PHAI', ' vn-tam-hop-default', 'w1_quanshu']) {
    const res = validateSchoolProfileId(unk);
    assert.equal(res.valid, false);
    assert.equal(res.profileId, unk);
    assert.equal(res.reasonCode, 'SCHOOL_PROFILE_UNKNOWN');
  }

  for (const nonStr of [42, true, {}, ['W1_QUANSHU']]) {
    const res = validateSchoolProfileId(nonStr);
    assert.equal(res.valid, false);
    assert.equal(res.profileId, null);
    assert.equal(res.reasonCode, 'SCHOOL_PROFILE_INVALID');
  }
});

// ---- 4. conventionIdsOfV3Ext & validateTreeV3Ext Unit + Boundary Tests --------------------------------------------

test('conventionIdsOfV3Ext extracts sorted convention IDs including nested temporal_limit.starCondition safely', () => {
  const tree = {
    op: 'and',
    items: [
      {
        op: 'stars_in_zone',
        target: 'menh',
        starIds: ['tu_vi'],
        at: { convention: 'CONV-HOI-HOP-ZONE' },
        quantifier: 'all',
      },
      {
        op: 'temporal_limit',
        scope: 'da_han',
        starCondition: {
          op: 'not',
          item: {
            op: 'tu_hoa_on_star',
            huaId: 'hoa_loc',
            sourceStarId: null,
            target: 'than',
            at: { convention: 'CONV-CHIEU-ZONE' },
          },
        },
      },
      {
        op: 'stars_in_zone',
        target: 'than',
        starIds: ['thien_phu'],
        at: { convention: 'CONV-HOI-HOP-ZONE' },
        quantifier: 'all',
      },
    ],
  };

  const ids = conventionIdsOfV3Ext(tree);
  assert.deepEqual(ids, ['CONV-CHIEU-ZONE', 'CONV-HOI-HOP-ZONE']);
  assertDeepFrozen(ids);

  let fired = false;
  const trapped = {};
  Object.defineProperty(trapped, 'at', {
    enumerable: true,
    get() {
      fired = true;
      return { convention: 'CONV-EVIL' };
    },
  });
  assert.deepEqual(conventionIdsOfV3Ext(trapped), []);
  assert.equal(fired, false);
});

test('validateTreeV3Ext validates all EXT-01..EXT-10 shapes and rejects malformed operands', () => {
  // EXT-01: 'than' target on V1 op
  const thanBranch = validateTreeV3Ext({ op: 'branch', target: 'than', branches: ['Tý', 'Ngọ'] });
  assert.equal(thanBranch.valid, true);
  assert.equal(thanBranch.v1Compatible, true);
  assert.deepEqual(thanBranch.extOpsUsed, []);
  assertDeepFrozen(thanBranch);
  assertZeroEvaluativeKeys(thanBranch);

  // EXT-02: sole_major requires chinh_tinh
  assert.equal(validateTreeV3Ext({ op: 'sole_major', target: 'menh', starId: 'thai_duong' }).valid, true);
  const badSoleSupporting = validateTreeV3Ext({ op: 'sole_major', target: 'menh', starId: 'ta_phu' });
  assert.equal(badSoleSupporting.valid, false);
  assert.equal(badSoleSupporting.errors[0].code, 'INVALID_MAJOR_STAR');
  const badSoleUnknown = validateTreeV3Ext({ op: 'sole_major', target: 'menh', starId: 'nonexistent' });
  assert.equal(badSoleUnknown.valid, false);
  assert.equal(badSoleUnknown.errors[0].code, 'UNKNOWN_STAR');

  // EXT-03: co_host_any_palace requires >= 2 distinct catalog starIds
  const okCohost = validateTreeV3Ext({
    op: 'co_host_any_palace',
    starIds: ['van_khuc', 'cu_mon'],
    quantifier: 'all',
    branches: ['Tỵ', 'Hợi'],
  });
  assert.equal(okCohost.valid, true);
  assert.deepEqual(okCohost.extOpsUsed, ['co_host_any_palace']);
  assert.equal(okCohost.v1Compatible, false);

  assert.equal(validateTreeV3Ext({ op: 'co_host_any_palace', starIds: ['tu_vi'] }).valid, false);
  assert.equal(validateTreeV3Ext({ op: 'co_host_any_palace', starIds: ['tu_vi', 'tu_vi'] }).valid, false);
  assert.equal(
    validateTreeV3Ext({ op: 'co_host_any_palace', starIds: ['tu_vi', 'thien_phu'], quantifier: 'any' }).valid,
    false,
  );

  // EXT-04: birth_stem
  assert.equal(validateTreeV3Ext({ op: 'birth_stem', stems: ['Bính', 'Mậu'], mode: 'exclude' }).valid, true);
  assert.equal(validateTreeV3Ext({ op: 'birth_stem', stems: ['Giáp', 'Giáp'], mode: 'include' }).valid, false);
  assert.equal(validateTreeV3Ext({ op: 'birth_stem', stems: ['Invalid'], mode: 'include' }).valid, false);
  assert.equal(validateTreeV3Ext({ op: 'birth_stem', stems: ['Giáp'], mode: 'only' }).valid, false);

  // EXT-05: birth_time
  assert.equal(validateTreeV3Ext({ op: 'birth_time', bucket: 'DAY', boundaryPolicy: 'DN_AGREE_STRICT' }).valid, true);
  assert.equal(validateTreeV3Ext({ op: 'birth_time', branches: ['Tý', 'Ngọ'] }).valid, true);
  assert.equal(validateTreeV3Ext({ op: 'birth_time' }).valid, false);
  assert.equal(validateTreeV3Ext({ op: 'birth_time', bucket: 'DUSK' }).valid, false);
  assert.equal(validateTreeV3Ext({ op: 'birth_time', bucket: 'DAY', boundaryPolicy: 'CUSTOM' }).valid, false);

  // EXT-06: gender
  assert.equal(validateTreeV3Ext({ op: 'gender', allow: 'male' }).valid, true);
  assert.equal(validateTreeV3Ext({ op: 'gender', allow: 'female' }).valid, true);
  assert.equal(validateTreeV3Ext({ op: 'gender', allow: 'both' }).valid, false);

  // EXT-07: relative_offset_branch
  assert.equal(
    validateTreeV3Ext({ op: 'relative_offset_branch', target: 'than', starIds: ['loc_ton'], offset: -11 }).valid,
    true,
  );
  assert.equal(
    validateTreeV3Ext({ op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton'], offset: 12 }).valid,
    false,
  );

  // EXT-08: tu_hoa_on_star
  assert.equal(
    validateTreeV3Ext({
      op: 'tu_hoa_on_star',
      huaId: 'hoa_quyen',
      sourceStarId: null,
      target: 'menh',
      brightnessGrades: ['M', 'V'],
    }).valid,
    true,
  );
  assert.equal(
    validateTreeV3Ext({
      op: 'tu_hoa_on_star',
      huaId: 'tu_vi',
      sourceStarId: 'tu_vi',
      target: 'menh',
    }).valid,
    false,
  );
  assert.equal(
    validateTreeV3Ext({
      op: 'tu_hoa_on_star',
      huaId: 'hoa_loc',
      sourceStarId: 'tu_vi',
      target: 'menh',
      brightnessGrades: ['sáng sủa'],
    }).valid,
    false,
  );

  // EXT-09: palace_co_residence
  assert.equal(
    validateTreeV3Ext({ op: 'palace_co_residence', palaceA: 'than', palaceB: 'dien_trach' }).valid,
    true,
  );
  assert.equal(
    validateTreeV3Ext({ op: 'palace_co_residence', palaceA: 'than', palaceB: 'unknown_palace' }).valid,
    false,
  );

  // EXT-10: temporal_limit
  const okTemporal = validateTreeV3Ext({
    op: 'temporal_limit',
    scope: 'da_han|luu_nien',
    ageMin: 40,
    sequence: 'consecutive',
    condition: 'early_life_unfulfilled',
    starCondition: { op: 'sole_major', target: 'than', starId: 'tu_vi' },
  });
  assert.equal(okTemporal.valid, true);
  assert.deepEqual(okTemporal.extOpsUsed, ['sole_major', 'temporal_limit']);

  assert.equal(validateTreeV3Ext({ op: 'temporal_limit', scope: 'nam_han' }).valid, false);
  assert.equal(validateTreeV3Ext({ op: 'temporal_limit', scope: 'da_han|' }).valid, false);
  assert.equal(validateTreeV3Ext({ op: 'temporal_limit', scope: 'da_han', ageMin: -1 }).valid, false);
  assert.equal(validateTreeV3Ext({ op: 'temporal_limit', scope: 'da_han', sequence: 'random' }).valid, false);
});

test('validateTreeV3Ext enforces TREE_LIMITS_V3_EXT (depth <= 8, nodes <= 64)', () => {
  // Build chain of exact depth 8 (7 `not` wrappers around 1 leaf)
  let treeDepth8 = { op: 'no_major', target: 'menh' };
  for (let i = 0; i < 7; i += 1) {
    treeDepth8 = { op: 'not', item: treeDepth8 };
  }
  const res8 = validateTreeV3Ext(treeDepth8);
  assert.equal(res8.valid, true);
  assert.equal(res8.maxDepth, 8);
  assert.equal(res8.nodeCount, 8);

  // Depth 9 -> TREE_DEPTH_EXCEEDED
  const treeDepth9 = { op: 'not', item: treeDepth8 };
  const res9 = validateTreeV3Ext(treeDepth9);
  assert.equal(res9.valid, false);
  assert.equal(res9.errors.some((e) => e.code === 'TREE_DEPTH_EXCEEDED'), true);

  // Extreme depth 140 -> TREE_DEPTH_EXCEEDED cleanly without stack overflow
  let deep140 = { op: 'no_major', target: 'menh' };
  for (let i = 0; i < 140; i += 1) {
    deep140 = { op: 'not', item: deep140 };
  }
  const res140 = validateTreeV3Ext(deep140);
  assert.equal(res140.valid, false);
  assert.equal(res140.errors.some((e) => e.code === 'TREE_DEPTH_EXCEEDED'), true);

  // Exact 64 nodes: root `and` (1) + 9 child `and`s (9) + 54 leaves (9*6 = 54) => 1 + 9 + 54 = 64 nodes, maxDepth 3
  const leaf = { op: 'no_major', target: 'menh' };
  const group6 = { op: 'and', items: [leaf, leaf, leaf, leaf, leaf, leaf] };
  const tree64 = {
    op: 'and',
    items: Array.from({ length: 9 }, () => group6),
  };
  const res64 = validateTreeV3Ext(tree64);
  assert.equal(res64.valid, true);
  assert.equal(res64.nodeCount, 64);

  // 65 nodes -> TREE_NODES_EXCEEDED
  const tree65 = {
    op: 'and',
    items: [...tree64.items, leaf],
  };
  const res65 = validateTreeV3Ext(tree65);
  assert.equal(res65.valid, false);
  assert.equal(res65.errors.some((e) => e.code === 'TREE_NODES_EXCEEDED'), true);
});

// ---- 5. Full Wave 3 Spec Corpus & Trusted Catalog Validation ------------------------------------------------------

test('every committed definition in TRUSTED_FORMATION_DEFINITIONS and Wave 3 ast-v3-ext-executable-specs.json validates as expected', () => {
  // 1. All committed V1 + catalogV1 + catalogV2 definitions
  assert.ok(TRUSTED_FORMATION_DEFINITIONS.length > 15);
  for (const def of TRUSTED_FORMATION_DEFINITIONS) {
    const v1Res = validateFormationDefinition(def, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    assert.equal(v1Res.valid, true, `V1 catalog def ${def.definitionId} failed V1 validator`);

    const extRes = validateDefinitionV3Ext(def);
    assert.equal(
      extRes.valid,
      true,
      `V1 catalog def ${def.definitionId} failed validateDefinitionV3Ext: ${JSON.stringify(extRes.errors)}`,
    );
    assert.equal(extRes.v1Compatible, true);
    assert.equal(extRes.schoolProfileDefaultedFromV1, true);
    assert.equal(extRes.schoolProfileId, 'vn-tam-hop-default');
    assertDeepFrozen(extRes);
    assertZeroEvaluativeKeys(extRes);
  }

  const specs = JSON.parse(readFileSync(SPECS_PATH, 'utf8'));
  const witnesses = JSON.parse(readFileSync(WITNESSES_PATH, 'utf8'));

  // 2. All 7 pureGeometrySpecs7
  assert.equal(specs.pureGeometrySpecs7.length, 7);
  for (const s of specs.pureGeometrySpecs7) {
    const tRes = validateTreeV3Ext(s.astTree);
    assert.equal(tRes.valid, true, `pureGeometry ${s.formationId}: ${JSON.stringify(tRes.errors)}`);
    assert.equal(tRes.v1Compatible, true);
    assert.deepEqual(tRes.extOpsUsed, []);

    const dRes = validateDefinitionV3Ext({
      schemaVersion: SCHEMA_ID_V3_EXT,
      schoolProfileId: 'W1_QUANSHU',
      definitionId: s.definitionId,
      formationId: s.formationId,
      name: s.name,
      usage: 'unsourced_peer',
      anchors: s.anchors,
      readings: [{ readingId: 'R1', origin: 'SOURCE_STATED', evidenceRef: s.researchSpecId, condition: s.astTree, exclusion: null }],
    });
    assert.equal(dRes.valid, true, `pureGeometry def ${s.definitionId}: ${JSON.stringify(dRes.errors)}`);
    assert.equal(dRes.schoolProfileId, 'W1_QUANSHU');
  }

  // 3. All 9 safeGatedSpecs9 + 7 supportingExtensionSpecs7
  assert.equal(specs.safeGatedSpecs9.length, 9);
  assert.equal(specs.supportingExtensionSpecs7.length, 7);
  for (const s of [...specs.safeGatedSpecs9, ...specs.supportingExtensionSpecs7]) {
    const condRes = validateTreeV3Ext(s.astV3ExtCondition);
    assert.equal(condRes.valid, true, `gated/ext cond ${s.definitionId}: ${JSON.stringify(condRes.errors)}`);
    if (s.astV3ExtExclusion) {
      const exclRes = validateTreeV3Ext(s.astV3ExtExclusion);
      assert.equal(exclRes.valid, true, `gated/ext excl ${s.definitionId}: ${JSON.stringify(exclRes.errors)}`);
    }

    const baseDef = {
      schemaVersion: SCHEMA_ID_V3_EXT,
      definitionId: s.definitionId,
      formationId: s.formationId,
      name: s.name,
      usage: 'unsourced_peer',
      anchors: s.anchors,
      readings: [
        {
          readingId: 'R1',
          origin: 'SOURCE_STATED',
          evidenceRef: s.researchSpecId,
          condition: s.astV3ExtCondition,
          exclusion: s.astV3ExtExclusion ?? null,
        },
      ],
    };

    // Without schoolProfileId -> must reject with SCHOOL_PROFILE_MISSING
    const missingProf = validateDefinitionV3Ext(baseDef);
    assert.equal(missingProf.valid, false);
    assert.equal(missingProf.errors.some((e) => e.code === 'SCHOOL_PROFILE_MISSING'), true);

    // With explicit valid schoolProfileId -> must pass
    const withProf = validateDefinitionV3Ext({ ...baseDef, schoolProfileId: 'W1_QUANSHU' });
    assert.equal(withProf.valid, true, `gated/ext def ${s.definitionId}: ${JSON.stringify(withProf.errors)}`);
  }

  // 4. All 24 disputedDualProfileSpecs24 (schoolProfiles + v3DraftDefinition)
  assert.equal(specs.disputedDualProfileSpecs24.length, 24);
  let modernProfilesRejectedCount = 0;
  let validSchoolProfilesCheckedCount = 0;
  for (const d of specs.disputedDualProfileSpecs24) {
    const draftRes = validateDefinitionV3Ext(d.v3ExecutableProbe.v3DraftDefinition);
    assert.equal(
      draftRes.valid,
      true,
      `disputed v3DraftDefinition ${d.formationId}: ${JSON.stringify(draftRes.errors)}`,
    );
    assert.equal(draftRes.v1Compatible, true);

    for (const [pname, prof] of Object.entries(d.schoolProfiles ?? {})) {
      if (!prof?.present || !prof.astV3Ext) continue;
      const tRes = validateTreeV3Ext(prof.astV3Ext);
      assert.equal(tRes.valid, true, `profile AST ${d.formationId}/${pname}: ${JSON.stringify(tRes.errors)}`);
      if (prof.exclusionAstV3Ext) {
        const exRes = validateTreeV3Ext(prof.exclusionAstV3Ext);
        assert.equal(exRes.valid, true, `profile excl ${d.formationId}/${pname}: ${JSON.stringify(exRes.errors)}`);
      }

      const profDef = {
        schemaVersion: SCHEMA_ID_V3_EXT,
        schoolProfileId: pname,
        definitionId: `PROF-${d.formationId}-${pname}`.toUpperCase(),
        formationId: d.formationId,
        name: d.nameVi,
        usage: 'unsourced_peer',
        anchors: ['menh'],
        readings: [
          {
            readingId: 'R1',
            origin: 'RESEARCH_ENUMERATED',
            evidenceRef: prof.evidenceRef ?? pname,
            condition: prof.astV3Ext,
            exclusion: prof.exclusionAstV3Ext ?? null,
          },
        ],
      };

      const dRes = validateDefinitionV3Ext(profDef);
      if (pname === 'MODERN_HEURISTIC_DO_NOT_ADOPT') {
        assert.equal(dRes.valid, false);
        assert.equal(dRes.executableAllowed, false);
        assert.equal(dRes.errors.some((e) => e.code === 'SCHOOL_PROFILE_DO_NOT_ADOPT'), true);

        // Audit-metadata-only mode accepts metadata envelope while keeping executableAllowed: false
        const auditRes = validateDefinitionV3Ext(
          { ...profDef, auditMetadataOnly: true },
          { nonExecutableAuditMetadata: true },
        );
        assert.equal(auditRes.valid, true);
        assert.equal(auditRes.executableAllowed, false);
        modernProfilesRejectedCount += 1;
      } else {
        assert.equal(dRes.valid, true, `profile def ${d.formationId}/${pname}: ${JSON.stringify(dRes.errors)}`);
        assert.equal(dRes.executableAllowed, true);
        validSchoolProfilesCheckedCount += 1;
      }
    }
  }
  assert.ok(modernProfilesRejectedCount > 0);
  assert.ok(validSchoolProfilesCheckedCount > 20);

  // 5. All 9 catalogV2ConflictReplacements9
  assert.equal(specs.catalogV2ConflictReplacements9.length, 9);
  for (const grp of specs.catalogV2ConflictReplacements9) {
    for (const repl of grp.cleanReplacementDefinitions) {
      const rRes = validateDefinitionV3Ext(repl);
      assert.equal(rRes.valid, true, `replacement ${repl.definitionId}: ${JSON.stringify(rRes.errors)}`);
      assert.equal(rRes.v1Compatible, true);
    }
  }

  // 6. All 8 temporalGatedSpecs8
  assert.equal(specs.temporalGatedSpecs8.length, 8);
  for (const t of specs.temporalGatedSpecs8) {
    const tRes = validateTreeV3Ext(t.astV3Ext);
    assert.equal(tRes.valid, true, `temporal ${t.formationId}: ${JSON.stringify(tRes.errors)}`);
    assert.deepEqual(tRes.extOpsUsed, ['temporal_limit']);
    assert.equal(tRes.v1Compatible, false);
  }

  // 7. Witness packet minimalPerturbation definitions & boundaryNegativeFixtures
  for (const entry of witnesses.minimalPerturbationWitnesses.mpSyntheticDefinitions) {
    const def = entry.definition ?? entry;
    const mRes = validateDefinitionV3Ext(def);
    assert.equal(mRes.valid, true, `MP synthetic ${entry.definitionKey}: ${JSON.stringify(mRes.errors)}`);
  }
  for (const bf of witnesses.boundaryNegativeFixtures) {
    if (bf.kind === 'V3_EXT_NEGATIVE') {
      const bfRes = validateDefinitionV3Ext(bf.definition, { allowUnprofiledSpecFixture: true });
      assert.equal(bfRes.valid, true, `boundary fixture ${bf.fixtureId}: ${JSON.stringify(bfRes.errors)}`);
    }
  }
});

// ---- 6. Forbidden Evaluative Keys & Governance Lock Rejection Tests -----------------------------------------------

test('validateDefinitionV3Ext rejects forbidden evaluative keys, interpretive prose keys, and governance overrides', () => {
  const cleanDef = {
    schemaVersion: SCHEMA_ID_V3_EXT,
    schoolProfileId: 'W1_QUANSHU',
    definitionId: 'TEST-CLEAN-01',
    formationId: 'test_clean_01',
    name: 'Test Clean',
    usage: 'unsourced_peer',
    anchors: ['menh'],
    readings: [
      {
        readingId: 'R1',
        origin: 'SYNTHETIC',
        evidenceRef: 'test',
        condition: { op: 'sole_major', target: 'menh', starId: 'tu_vi' },
        exclusion: null,
      },
    ],
  };
  assert.equal(validateDefinitionV3Ext(cleanDef).valid, true);

  for (const badKey of [
    'score',
    'formationScore',
    'weight',
    'star_weights',
    'rank',
    'rankingOrder',
    'confidence',
    'hitRate',
    'matchPercentage',
    'probability',
    'netPolarity',
    'fortune',
    'meaning',
    'prose',
    'advice',
    'text',
  ]) {
    const res = validateDefinitionV3Ext({ ...cleanDef, [badKey]: 'forbidden' });
    assert.equal(res.valid, false, `Expected ${badKey} to be rejected`);
    assert.equal(res.errors.some((e) => e.code === 'FORBIDDEN_EVALUATIVE_KEY'), true, `Missing FORBIDDEN_EVALUATIVE_KEY for ${badKey}`);
  }

  for (const override of [
    { publication: 'RELEASED' },
    { editorialRelease: 'RELEASED' },
    { interpretationAllowed: true },
    { promotedToCatalog: true },
    { expertVerified: true },
    { d7Adopted: true },
  ]) {
    const res = validateDefinitionV3Ext({ ...cleanDef, ...override });
    assert.equal(res.valid, false);
    assert.equal(res.errors.some((e) => e.code === 'GOVERNANCE_LOCK_VIOLATION'), true);
  }
});

// ---- 7. Fail-Closed Authority Gates & Anti-Spoof Tests ------------------------------------------------------------

test('resolveV3ExtAuthorityGates fails closed by default and rejects caller-supplied boolean & forged capability spoofs', () => {
  for (const emptyInput of [undefined, null, {}]) {
    const g = resolveV3ExtAuthorityGates(emptyInput);
    assert.equal(g.d1BrightnessActive, false);
    assert.equal(g.d2StructAdopted, false);
    assert.equal(g.d2DigestAdopted, false);
    assert.equal(g.d2UnitAdopted, false);
    assert.equal(g.d3TuHoaActive, false);
    assert.equal(g.sp01MarkerActive, false);
    assert.equal(g.d7TemporalAdopted, false);
    assert.equal(g.d7Ln1Adopted, false);
    assert.equal(g.authorityGranted, false);
    assert.equal(g.spoofAttemptRejected, false);
    assert.deepEqual(g.rejectedFlags, []);
    assert.equal(g.publication, 'WITHHELD');
    assert.equal(g.interpretationAllowed, false);
    assertDeepFrozen(g);
    assertZeroEvaluativeKeys(g);
  }

  // Attack 1: Plain boolean flags passed directly
  const boolSpoof = resolveV3ExtAuthorityGates({
    d1BrightnessActive: true,
    d3TuHoaActive: true,
    sp01MarkerActive: true,
    d7TemporalAdopted: true,
    approved: true,
    simulated: true,
  });
  assert.equal(boolSpoof.d1BrightnessActive, false);
  assert.equal(boolSpoof.d3TuHoaActive, false);
  assert.equal(boolSpoof.sp01MarkerActive, false);
  assert.equal(boolSpoof.d7TemporalAdopted, false);
  assert.equal(boolSpoof.authorityGranted, false);
  assert.equal(boolSpoof.spoofAttemptRejected, true);
  for (const flag of ['approved', 'd1BrightnessActive', 'd3TuHoaActive', 'd7TemporalAdopted', 'simulated', 'sp01MarkerActive']) {
    assert.equal(boolSpoof.rejectedFlags.includes(flag), true, `Expected ${flag} in rejectedFlags`);
  }

  // Attack 2: Forged capability object passed directly OR under `capability` / `authority`
  for (const forgedInput of [
    { lanes: { 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2', 'MDC-D2/1#D2-STRUCT': 'AUTHORITY_V2' } },
    { capability: { kind: 'b3-domain-contract-authority', lanes: { 'MDC-D7/1#D7-LN1': 'AUTHORITY_V2' }, adopted: true } },
    { authority: { kind: 'b3-domain-contract-authority', decisions: ['MDC-D2/1#D2-STRUCT'], mode: 'OWNER_ADOPTION_V1_V2' } },
    { contracts: { d7TemporalAdopted: true, d3TuHoaActive: true } },
  ]) {
    const res = resolveV3ExtAuthorityGates(forgedInput);
    assert.equal(res.d1BrightnessActive, false);
    assert.equal(res.d2StructAdopted, false);
    assert.equal(res.d3TuHoaActive, false);
    assert.equal(res.sp01MarkerActive, false);
    assert.equal(res.d7TemporalAdopted, false);
    assert.equal(res.d7Ln1Adopted, false);
    assert.equal(res.authorityGranted, false);
    assert.equal(res.spoofAttemptRejected, true);
    assert.ok(res.rejectedFlags.length > 0);
    assertDeepFrozen(res);
  }

  // Attack 3: Simulated capability from domainContracts/simulation.js must NEVER lift any formation gate
  const simCap = createSimulatedAdoption({ profileApproval: true });
  const simRes = resolveV3ExtAuthorityGates({ capability: simCap });
  assert.equal(simRes.d1BrightnessActive, false);
  assert.equal(simRes.d2StructAdopted, false);
  assert.equal(simRes.d3TuHoaActive, false);
  assert.equal(simRes.sp01MarkerActive, false);
  assert.equal(simRes.d7TemporalAdopted, false);
  assert.equal(simRes.authorityGranted, false);
  assert.equal(simRes.spoofAttemptRejected, true);
  assert.equal(simRes.rejectedFlags.includes('simulatedCapability'), true);

  // Attack 4: Proxy / getter-trapped options object
  let getterTriggered = false;
  const trappedOpts = {};
  Object.defineProperty(trappedOpts, 'capability', {
    enumerable: true,
    get() {
      getterTriggered = true;
      return null;
    },
  });
  const trappedRes = resolveV3ExtAuthorityGates(trappedOpts);
  assert.equal(getterTriggered, false);
  assert.equal(trappedRes.spoofAttemptRejected, true);
  assert.equal(trappedRes.d7TemporalAdopted, false);
});

test('resolveV3ExtAuthorityGates accepts genuine main B3 capabilities and keeps unadopted formation gates closed', async () => {
  const { capability: closedOwnerCap } = resolveDomainContractAuthority();
  const closedRes = resolveV3ExtAuthorityGates({ capability: closedOwnerCap });
  assert.equal(closedRes.spoofAttemptRejected, false);
  assert.equal(closedRes.d1BrightnessActive, false);
  assert.equal(closedRes.d2StructAdopted, false);
  assert.equal(closedRes.d3TuHoaActive, false);
  assert.equal(closedRes.sp01MarkerActive, false);
  assert.equal(closedRes.d7TemporalAdopted, false);
  assert.equal(closedRes.d7Ln1Adopted, false);
  assert.equal(closedRes.authorityGranted, false);
  assert.equal(closedRes.publication, 'WITHHELD');
  assert.equal(closedRes.interpretationAllowed, false);

  const livePublishedCap = await loadPublishedDomainAuthority(REPO_ROOT);
  const liveOpen = livePublishedCap !== null;
  const liveRes = resolveV3ExtAuthorityGates({ capability: livePublishedCap });
  assert.equal(liveRes.spoofAttemptRejected, false);
  assert.equal(liveRes.d1BrightnessActive, false);
  assert.equal(liveRes.d2StructAdopted, liveOpen);
  assert.equal(liveRes.d2DigestAdopted, liveOpen);
  assert.equal(liveRes.d2UnitAdopted, liveOpen);
  assert.equal(liveRes.d3TuHoaActive, liveOpen);
  assert.equal(liveRes.sp01MarkerActive, false);
  assert.equal(liveRes.d7TemporalAdopted, false);
  assert.equal(liveRes.d7Ln1Adopted, liveOpen);
  assert.equal(liveRes.authorityGranted, liveOpen);
  assert.equal(liveRes.publication, 'WITHHELD');
  assert.equal(liveRes.interpretationAllowed, false);
});

test('createInertSpecProbeToken uses unforgeable WeakSet identity and is ignored unless allowInertSpecProbe === true', () => {
  const realToken = createInertSpecProbeToken('TEST_FLAG_D7_ACTIVE');
  assert.equal(isInertSpecProbeToken(realToken), true);
  assert.equal(realToken.isInertSpecProbe, true);
  assert.equal(realToken.authorityGranted, false);
  assert.equal(realToken.publication, 'WITHHELD');
  assert.equal(realToken.interpretationAllowed, false);
  assertDeepFrozen(realToken);
  assertZeroEvaluativeKeys(realToken);

  // Forged copies (shallow spread, Object.create, JSON roundtrip, Proxy) are NOT in WeakSet
  const spreadClone = Object.freeze({ ...realToken });
  const protoClone = Object.freeze(Object.create(realToken));
  const jsonClone = Object.freeze(JSON.parse(JSON.stringify(realToken)));
  const proxyWrap = new Proxy(realToken, {});

  for (const fake of [spreadClone, protoClone, jsonClone, proxyWrap]) {
    assert.equal(isInertSpecProbeToken(fake), false);
    const res = resolveV3ExtAuthorityGates({ probeToken: fake, allowInertSpecProbe: true });
    assert.equal(res.spoofAttemptRejected, true);
    assert.equal(res.isInertSpecProbe, false);
    assert.equal(res.d7TemporalAdopted, false);
    assert.equal(res.authorityGranted, false);
  }

  // Genuine probe token passed WITHOUT allowInertSpecProbe === true MUST be ignored!
  const ignored1 = resolveV3ExtAuthorityGates({ probeToken: realToken });
  assert.equal(ignored1.d7TemporalAdopted, false);
  assert.equal(ignored1.isInertSpecProbe, false);
  assert.equal(ignored1.probeTokenIgnored, true);
  assert.equal(ignored1.spoofAttemptRejected, true);

  // Explicit internalOptions `{ allowInertSpecProbe: false }` overrides untrusted caller `{ allowInertSpecProbe: true }`
  const ignored2 = resolveV3ExtAuthorityGates(
    { probeToken: realToken, allowInertSpecProbe: true },
    { allowInertSpecProbe: false },
  );
  assert.equal(ignored2.d7TemporalAdopted, false);
  assert.equal(ignored2.isInertSpecProbe, false);
  assert.equal(ignored2.probeTokenIgnored, true);

  // Genuine probe token passed to internal spec-probe entry point (`allowInertSpecProbe: true`)
  const activeProbe = resolveV3ExtAuthorityGates(
    {
      probeToken: realToken,
      temporalContext: { scope: 'da_han', branchId: 3 },
    },
    { allowInertSpecProbe: true },
  );
  assert.equal(activeProbe.d7TemporalAdopted, true);
  assert.equal(activeProbe.d1BrightnessActive, false);
  assert.equal(activeProbe.d3TuHoaActive, false);
  assert.equal(activeProbe.sp01MarkerActive, false);
  assert.equal(activeProbe.isInertSpecProbe, true);
  assert.equal(activeProbe.authorityGranted, false);
  assert.equal(activeProbe.authorityMode, 'INERT_SPEC_PROBE');
  assert.equal(activeProbe.publication, 'WITHHELD');
  assert.equal(activeProbe.editorialRelease, 'WITHHELD');
  assert.equal(activeProbe.interpretationAllowed, false);
  assert.equal(activeProbe.promotedToCatalog, false);
  assert.deepEqual(activeProbe.temporalContext, { scope: 'da_han', branchId: 3 });
  assertDeepFrozen(activeProbe);
  assertZeroEvaluativeKeys(activeProbe);

  // Verify D1+D3 and SP01 probe modes
  const d1d3Token = createInertSpecProbeToken('TEST_FLAG_D1_D3_ACTIVE');
  const d1d3Gates = resolveV3ExtAuthorityGates({ probeToken: d1d3Token, allowInertSpecProbe: true });
  assert.equal(d1d3Gates.d1BrightnessActive, true);
  assert.equal(d1d3Gates.d3TuHoaActive, true);
  assert.equal(d1d3Gates.d7TemporalAdopted, false);
  assert.equal(d1d3Gates.authorityGranted, false);
  assert.equal(d1d3Gates.interpretationAllowed, false);

  assert.throws(() => createInertSpecProbeToken(''), TypeError);
  assert.throws(() => createInertSpecProbeToken('NON_EXISTENT_MODE'), RangeError);
});
