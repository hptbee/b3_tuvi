// Production-compatible fail-closed domain contract metadata and release-eligibility guard for OD-DOM-CLUSTERS-94-01.
// Strictly read-only & INERT: pure data + fail-closed evaluator guard; zero fs, zero env, zero clock, zero network,
// and zero imports from trust-root-protected authority modules (callers inject authority accessors when checking live state).
// All 94 cluster cells (96 atomic units) remain non-serving (WITHHELD) until Owner adopts OD-DOM-CLUSTERS-94-01 via AUTHORITY_V2 PR 1 + PR 2.

import { createHash } from 'node:crypto';

const deepFreeze = (val) => {
  if (!val || typeof val !== 'object' || Object.isFrozen(val)) return val;
  Object.freeze(val);
  if (Array.isArray(val)) {
    for (const item of val) deepFreeze(item);
  } else if (!(val instanceof Set) && !(val instanceof Map)) {
    for (const key of Object.keys(val)) deepFreeze(val[key]);
  }
  return val;
};

export const OD_DOM_CLUSTERS_94_DECISION_ID = 'OD-DOM-CLUSTERS-94-01';
export const CLUSTER94_CONTRACT_STATUS = 'STAGED_PENDING_OWNER_ADOPTION';
export const CLUSTER94_PUBLICATION = 'WITHHELD';
export const CLUSTER94_STAGED_AUTHORITY_PATH = 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/AUTHORITY_V2.scope-004.staged.json';
export const CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH = 'docs/planning/adoption/v2/AUTHORITY_V2.scope-004.json';
export const CLUSTER94_PACKED_ARTIFACT_PATH = 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/od-dom-clusters-94-and-gated-184.v1.json';
export const CLUSTER94_PACKED_ARTIFACT_SHA256 = '571c312b9aa94d2873cb537415464d32f40d265795c7e5729eb65bd879f72cd8';
export const CLUSTER94_EXTENDS_GENESIS_SHA256 = 'a5509d0bb6e794a1ee69f8691966c04a4036936c543c29a3e5c79bbe72427b2e';
export const CLUSTER94_TOTAL_CELLS = 94;
export const CLUSTER94_TOTAL_UNITS = 96;

const AUTHORITY_V2_MODE_ID = 'OWNER_ADOPTION_V2';
const AUTHORITY_V2_LANE_ID = 'AUTHORITY_V2';
const AUTHORITY_V1_LANE_ID = 'AUTHORITY_V1';
const OWNER_ELIGIBLE_MODES = new Set([AUTHORITY_V2_MODE_ID, 'OWNER_ADOPTION_V1_V2']);
const VALID_AUTHORITY_LANES = new Set([AUTHORITY_V1_LANE_ID, AUTHORITY_V2_LANE_ID]);
const VALID_FUNCTIONAL_PALACES = new Set([
  'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
  'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
]);
const SHA256_RE = /^[a-f0-9]{64}$/;
const COMMIT40_RE = /^[a-f0-9]{40}$/;
const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{3}))?Z$/;
const BOOTSTRAP_OWNER = 'hptbee';
const GITHUB_LOGIN_RE = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const REVIEWER_ID_RE = /^[a-z0-9][a-z0-9._-]{2,63}$/;
const V3_LIBRARY_ID = 'v3-interpretation-units';
const V3_CONTENT_SCHEMA = 'b3.v3-publication-content/1';
const PROVENANCE_NOTE_VI = 'Diễn giải theo sách cổ Tử Vi; bản chép nguồn chưa được đối chiếu với bản khắc gốc.';
const V3_PUBLIC_FIELDS = Object.freeze([
  'starId',
  'palace',
  'cohostStarIds',
  'polarity',
  'paragraphs',
  'conditionVi',
  'exclusionVi',
  'cautionVi',
  'sourceExplanationVi',
  'relationNoticeVi',
  'attributionVi',
  'sourceDisclosureVi',
]);
const RELEASE_POLICY_V3 = 'b3-release-policy/3';
const AI_RUBRIC_VERSION = 'b3-ai-editorial-rubric/1';
const AI_REVIEW_REPORT_SCHEMA = 'b3.ai-review-report/1';
const AUTHORIZED_REVIEWERS_SCHEMA = 'b3.authorized-reviewers/1';
const AI_ROLE = 'ai_editorial_verification';
const PROFILE_ID_RE = /^[a-z0-9][a-z0-9._-]{2,63}$/;
const MODEL_RE = /^[A-Za-z0-9][\w.:/@+-]{0,119}$/;
const AGENT_RE = /^[a-z0-9][a-z0-9-]{2,63}$/;
const V2_SCOPE_EXTENSION_SCHEMA = 'b3.domain-authority-v2-scope-extension/1';
const OWNER_INSTRUCTION_URL_RE = /^https:\/\/github\.com\/hptbee\/b3_tuvi\/(?:(?:pull|issues)\/[1-9]\d{0,9}#issuecomment-[1-9]\d{0,19}|pull\/[1-9]\d{0,9}#pullrequestreview-[1-9]\d{0,19})$/;
const DIMENSIONS = Object.freeze([
  'source_fidelity',
  'conditional_applicability',
  'polarity_preservation',
  'vietnamese_accuracy',
  'disputes_and_gaps',
  'unsupported_assertions',
  'provenance_and_rights_constraints',
]);
const DIMENSION_VERDICTS = new Set(['PASS', 'FAIL', 'NOT_APPLICABLE']);
const FINDING_SEVERITIES = new Set(['HIGH', 'MEDIUM', 'LOW', 'INFO']);
const BLOCKING_SEVERITIES = new Set(['HIGH', 'MEDIUM']);
const CLEARED_GATE_STATUSES = new Set(['CLEARED', 'ADOPTED', 'VERIFIED']);
const APPROVAL_RECORD_STATUSES = new Set(['ADOPTED', 'CLEARED', 'VERIFIED', 'APPROVED']);
const SOURCE_AUTHENTICATION_VALUES = new Set(['UNRESOLVED', 'AUTHENTICATED']);
const RIGHTS_VALUES = new Set(['UNRESOLVED', 'CLEARED', 'NOT_REQUIRED']);
const STATUS_KEYS = Object.freeze(['status', 'basis', 'recordedBy', 'recordedAt']);
const OWNER_RECORD_KEYS = Object.freeze(['basis', 'addedBy', 'registeredAt']);
const DELEGATION_KEYS = Object.freeze(['basis', 'decisionId', 'registeredBy', 'registeredAt']);
const REGISTERED_BY_KEYS = Object.freeze(['kind', 'agent', 'model']);
const HUMAN_REVIEWER_KEYS = Object.freeze(['reviewerId', 'displayName', 'githubLogin', 'roles', 'kind', 'addedBy', 'addedAt']);
const HUMAN_REVIEWER_OPTIONAL_KEYS = Object.freeze(['authorized', 'futureDated']);
const HUMAN_REVIEWER_ROLES = new Set(['research_evidence', 'vietnamese_editorial', 'rights_clearance', 'product_owner']);
const REPORT_KEYS = Object.freeze(['schema', 'libraryId', 'starId', 'reviewedDigest', 'profileId', 'model', 'rubricVersion', 'reviewedAt', 'decision', 'dimensions', 'summary', 'unresolved']);
const REPORT_OPTIONAL_KEYS = Object.freeze(['provenanceEvidence', 'escalationReason']);
const FORBIDDEN_JSON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const MODEL_PROVIDERS = Object.freeze({
  'claude-opus-5-5': 'anthropic',
  'claude-sonnet-5-5': 'anthropic',
  'claude-fable-5-1': 'anthropic',
  'claude-fable-5-2': 'anthropic',
  'gemini-4-carbon-medium': 'google',
  'gemini-4-carbon-high': 'google',
  'gemini-4-hydrogen-high': 'google',
});
const REVIEWER_MODEL_TIERS = Object.freeze({
  default: new Set(['claude-opus-5-5', 'claude-sonnet-5-5', 'gemini-4-carbon-high', 'gemini-4-hydrogen-high']),
  escalation: new Set(['claude-fable-5-1', 'claude-fable-5-2', 'gemini-4-carbon-medium']),
});
const RECORDED_DELEGATIONS = Object.freeze({
  'OD-P2-02': Object.freeze({
    effectiveFrom: '2026-10-24T00:00:00Z',
    provider: 'anthropic',
    tiers: Object.freeze({
      default: new Set(['claude-opus-5-5', 'claude-sonnet-5-5']),
      escalation: new Set(['claude-fable-5-1']),
    }),
    registeringModels: new Set(['claude-opus-5-5', 'claude-fable-5-1', 'claude-sonnet-5-5']),
  }),
  'OD-REV-FABLE52-01': Object.freeze({
    effectiveFrom: '2026-11-14T02:50:00Z',
    provider: 'anthropic',
    tiers: Object.freeze({
      default: new Set(),
      escalation: new Set(['claude-fable-5-2']),
    }),
    registeringModels: new Set(['claude-opus-5-5']),
  }),
  'OD-REV-CARBON-01': Object.freeze({
    effectiveFrom: '2026-11-17T17:15:00Z',
    provider: 'google',
    tiers: Object.freeze({
      default: new Set(),
      escalation: new Set(['gemini-4-carbon-medium']),
    }),
    registeringModels: new Set(['gemini-pro-orchestrator-argon', 'gemini-4-argon-high', 'claude-opus-5-5']),
  }),
  'OD-REV-DEFAULT-AGY-01': Object.freeze({
    effectiveFrom: '2026-11-17T18:03:00Z',
    provider: 'google',
    tiers: Object.freeze({
      default: new Set(['gemini-4-carbon-high', 'gemini-4-hydrogen-high']),
      escalation: new Set(),
    }),
    registeringModels: new Set(['gemini-pro-orchestrator-argon', 'gemini-4-argon-high']),
  }),
});
const SECONDARY_GATE_DECISION_KEYS = Object.freeze({
  'MDC-D3/1': 'MDC-D3/1#L-10',
  'OD-SUPCTX-S4-01': 'MDC-SUPCTX-S4/1#SUP-XIANGSHENG',
  'OD-SUPBR-EXT-01': 'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01',
  'GATE-P2-HAO-IDENTITY-05': 'MDC-P2-HAO/1#GATE-P2-HAO-IDENTITY-05',
  'OD-P3-COSTARS': 'MDC-COSTAR/1#OD-P3-COSTARS',
  'OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)': 'MDC-COSTAR/1#OD-Q1-COSTAR-01',
  'OD-SUP-VERB-HAO-01': 'MDC-COSTAR/1#OD-SUP-VERB-HAO-01',
  'GEOMETRIC_DIA_KIEP_INVARIANT': 'MDC-COSTAR/1#GEOMETRIC-DIA-KIEP-INVARIANT',
  'OD-SUP-THAN-01': 'MDC-COSTAR/1#OD-SUP-THAN-01',
});

const isPlainObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
  && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const exactKeys = (v, keys) => isPlainObject(v) && Object.keys(v).length === keys.length
  && keys.every((k) => Object.hasOwn(v, k));
const keysWithin = (v, keys) => isPlainObject(v) && Object.keys(v).every((k) => keys.includes(k));
const nonEmptyText = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const sameLower = (a, b) => typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase();
const lf = (v) => (typeof v === 'string' ? v.replace(/\r\n/g, '\n') : v);
const sha256Hex = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

function isIsoTimestamp(value) {
  if (typeof value !== 'string') return false;
  const m = ISO_RE.exec(value);
  if (!m) return false;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  const second = Number(m[6]);
  if (month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) return false;
  const isLeap = (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  const maxDay = month === 2 && isLeap ? 29 : DAYS_IN_MONTH[month - 1];
  if (day < 1 || day > maxDay) return false;
  return Number.isFinite(Date.parse(value));
}

function parseStrictJson(source) {
  if (typeof source !== 'string') throw new TypeError('expected JSON text');
  const value = JSON.parse(source);
  let i = 0;
  const skip = () => { while (i < source.length && ' \t\n\r'.includes(source[i])) i += 1; };
  const readString = () => {
    const start = i;
    i += 1;
    while (i < source.length && source[i] !== '"') i += source[i] === '\\' ? 2 : 1;
    i += 1;
    return JSON.parse(source.slice(start, i));
  };
  const readValue = () => {
    skip();
    const c = source[i];
    if (c === '{') {
      i += 1;
      skip();
      const seen = new Set();
      if (source[i] === '}') { i += 1; return; }
      for (;;) {
        skip();
        const key = readString();
        if (FORBIDDEN_JSON_KEYS.has(key)) throw new SyntaxError('forbidden key in JSON object');
        if (seen.has(key)) throw new SyntaxError('duplicate key in JSON object');
        seen.add(key);
        skip();
        i += 1;
        readValue();
        skip();
        if (source[i] === ',') { i += 1; continue; }
        i += 1;
        return;
      }
    }
    if (c === '[') {
      i += 1;
      skip();
      if (source[i] === ']') { i += 1; return; }
      for (;;) {
        readValue();
        skip();
        if (source[i] === ',') { i += 1; continue; }
        i += 1;
        return;
      }
    }
    if (c === '"') { readString(); return; }
    while (i < source.length && !',]} \t\n\r'.includes(source[i])) i += 1;
  };
  readValue();
  skip();
  if (i !== source.length) throw new SyntaxError('trailing garbage in JSON');
  return value;
}

function resolveHumanReviewers(humanReviewers) {
  if (humanReviewers === null || humanReviewers === undefined) {
    return { ok: true, map: new Map(), humanNames: [BOOTSTRAP_OWNER.toLowerCase()] };
  }
  let entries;
  if (humanReviewers instanceof Map) {
    entries = [...humanReviewers.values()];
  } else if (Array.isArray(humanReviewers)) {
    entries = humanReviewers;
  } else if (isPlainObject(humanReviewers)) {
    if (humanReviewers.schema !== AUTHORIZED_REVIEWERS_SCHEMA || !Array.isArray(humanReviewers.reviewers)) {
      return { ok: false, map: new Map(), humanNames: [BOOTSTRAP_OWNER.toLowerCase()] };
    }
    entries = humanReviewers.reviewers;
  } else {
    return { ok: false, map: new Map(), humanNames: [BOOTSTRAP_OWNER.toLowerCase()] };
  }

  const map = new Map();
  const logins = new Set();
  for (const r of entries) {
    const ok = keysWithin(r, [...HUMAN_REVIEWER_KEYS, ...HUMAN_REVIEWER_OPTIONAL_KEYS])
      && HUMAN_REVIEWER_KEYS.every((k) => Object.hasOwn(r, k))
      && (r.authorized === undefined || typeof r.authorized === 'boolean')
      && (r.futureDated === undefined || typeof r.futureDated === 'boolean')
      && typeof r.reviewerId === 'string' && REVIEWER_ID_RE.test(r.reviewerId)
      && nonEmptyText(r.displayName, 120)
      && typeof r.githubLogin === 'string' && GITHUB_LOGIN_RE.test(r.githubLogin)
      && typeof r.kind === 'string'
      && Array.isArray(r.roles) && r.roles.length > 0 && new Set(r.roles).size === r.roles.length
      && r.roles.every((role) => HUMAN_REVIEWER_ROLES.has(role))
      && typeof r.addedBy === 'string' && GITHUB_LOGIN_RE.test(r.addedBy)
      && isIsoTimestamp(r.addedAt);
    if (!ok) return { ok: false, map: new Map(), humanNames: [BOOTSTRAP_OWNER.toLowerCase()] };
    const login = r.githubLogin.toLowerCase();
    if (map.has(r.reviewerId) || logins.has(login)) {
      return { ok: false, map: new Map(), humanNames: [BOOTSTRAP_OWNER.toLowerCase()] };
    }
    const deniedByMap = (Object.hasOwn(r, 'authorized') && r.authorized === false) || r.futureDated === true;
    map.set(r.reviewerId, { ...r, authorized: false, futureDated: Boolean(r.futureDated), _denied: deniedByMap });
    logins.add(login);
  }
  const owners = () => [...map.values()].filter((r) => r.authorized && r.kind === 'human' && r.roles.includes('product_owner'));
  for (let changed = true; changed;) {
    changed = false;
    for (const r of map.values()) {
      if (r.authorized || r.futureDated || r._denied) continue;
      const byBootstrap = sameLower(r.addedBy, BOOTSTRAP_OWNER);
      const byOwner = owners().some(
        (o) => sameLower(o.githubLogin, r.addedBy) && o.reviewerId !== r.reviewerId
          && Date.parse(o.addedAt) <= Date.parse(r.addedAt),
      );
      if (byBootstrap || byOwner) {
        r.authorized = true;
        changed = true;
      }
    }
  }
  const humanNames = [
    BOOTSTRAP_OWNER.toLowerCase(),
    ...[...map.values()].flatMap((r) => [r.reviewerId.toLowerCase(), r.githubLogin.toLowerCase()]),
  ];
  return { ok: true, map, humanNames };
}

function isOwnerAt(login, at, humans) {
  if (typeof login !== 'string' || !GITHUB_LOGIN_RE.test(login) || !isIsoTimestamp(at)) return false;
  if (sameLower(login, BOOTSTRAP_OWNER)) return true;
  return [...(humans?.values() ?? [])].some(
    (r) => r.authorized && !r.futureDated && r.kind === 'human' && r.roles.includes('product_owner')
      && sameLower(r.githubLogin, login) && Date.parse(r.addedAt) <= Date.parse(at),
  );
}

function canonicalJson(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new TypeError('canonicalJson: non-finite number');
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (isPlainObject(value)) {
    return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
  }
  throw new TypeError(`canonicalJson: unsupported type ${typeof value}`);
}

const unitTokenOf = (unitId) => `v3u-${Buffer.from(unitId, 'utf8').toString('base64url')}`;

export const CLUSTER94_CLUSTERS = deepFreeze({
  CLUSTER_HAO_INTERPRETATION: {
    clusterId: 'CLUSTER_HAO_INTERPRETATION',
    contractId: 'MDC-P2-HAO/1',
    decisionKey: 'OD-P2-HAO-01',
    authorityDecisionKey: 'MDC-P2-HAO/1#OD-P2-HAO-01',
    memoPath: 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/OD-P2-HAO-01.memo.md',
    cellCount: 8,
    unitCount: 8,
  },
  CLUSTER_COSTAR_PAIRING: {
    clusterId: 'CLUSTER_COSTAR_PAIRING',
    contractId: 'MDC-COSTAR/1',
    decisionKey: 'OD-COSTAR-PAIRING-01',
    authorityDecisionKey: 'MDC-COSTAR/1#OD-COSTAR-PAIRING-01',
    memoPath: 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/OD-COSTAR-PAIRING-01.memo.md',
    cellCount: 46,
    unitCount: 48,
  },
  CLUSTER_EXTENDED_BRIGHTNESS: {
    clusterId: 'CLUSTER_EXTENDED_BRIGHTNESS',
    contractId: 'MDC-SUPBR-EXT/1',
    decisionKey: 'OD-SUPBR-EXT-01',
    authorityDecisionKey: 'MDC-SUPBR-EXT/1#OD-SUPBR-EXT-01',
    memoPath: 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/OD-SUPBR-EXT-01.memo.md',
    cellCount: 26,
    unitCount: 26,
  },
  CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS: {
    clusterId: 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS',
    contractId: 'MDC-SPEC-AUX-VAR/1',
    decisionKey: 'OD-SPEC-AUX-VAR-01',
    authorityDecisionKey: 'MDC-SPEC-AUX-VAR/1#OD-SPEC-AUX-VAR-01',
    memoPath: 'docs/planning/adoption/pending/OD-DOM-CLUSTERS-94-01/OD-SPEC-AUX-VAR-01.memo.md',
    cellCount: 14,
    unitCount: 14,
  },
});

export const CLUSTER94_CLUSTER_IDS = Object.freeze(Object.keys(CLUSTER94_CLUSTERS));
export const CLUSTER94_DECISION_KEYS = Object.freeze(
  CLUSTER94_CLUSTER_IDS.map((id) => CLUSTER94_CLUSTERS[id].decisionKey),
);
export const CLUSTER94_AUTHORITY_CONTRACTS = Object.freeze(
  CLUSTER94_CLUSTER_IDS.map((id) => ({
    contractId: CLUSTER94_CLUSTERS[id].contractId,
    decisions: [CLUSTER94_CLUSTERS[id].decisionKey],
  })),
);

/** 7 wholly impossible Hao cells (0/1,728 natal witnesses across all cited clauses). */
export const WHOLLY_IMPOSSIBLE_HAO_CELLS = Object.freeze([
  'dai_hao:no_boc',
  'dai_hao:phu_mau',
  'dai_hao:quan_loc',
  'dai_hao:tat_ach',
  'tieu_hao:no_boc',
  'tieu_hao:phu_mau',
  'tieu_hao:tat_ach',
]);

/**
 * 4 separable Hao cells (11 - 7 = 4): valid sub-clause preserved ONLY with explicit
 * contradiction disclosures for impossible co-host clauses (silent deletion prohibited).
 */
export const SEPARABLE_HAO_CELLS = deepFreeze({
  'dai_hao:tai_bach': {
    cell: 'dai_hao:tai_bach',
    unitId: 'P2:dai_hao:tai_bach:1',
    separableValidClause: 'derived-juan2.txt:642',
    impossibleClausesDisclosed: ['derived-juan2.txt:648', 'derived-juan2.txt:655', 'derived-juan2.txt:656'],
    silentDeletionProhibited: true,
    primaryGate: 'GATE-P2-HAO-IDENTITY-05',
  },
  'dai_hao:tu_tuc': {
    cell: 'dai_hao:tu_tuc',
    unitId: 'P2:dai_hao:tu_tuc:1',
    separableValidClause: 'ws-toan-thu-wave13-excerpts.txt:2',
    impossibleClausesDisclosed: ['derived-juan2.txt:628', 'ws-toan-thu-wave13-excerpts.txt:5'],
    silentDeletionProhibited: true,
    primaryGate: 'GATE-P2-HAO-IDENTITY-05',
  },
  'tieu_hao:tai_bach': {
    cell: 'tieu_hao:tai_bach',
    unitId: 'P2:tieu_hao:tai_bach:1',
    separableValidClause: 'derived-juan2.txt:642',
    impossibleClausesDisclosed: ['derived-juan2.txt:648', 'derived-juan2.txt:655', 'derived-juan2.txt:656'],
    silentDeletionProhibited: true,
    primaryGate: 'GATE-P2-HAO-IDENTITY-05',
  },
  'tieu_hao:tu_tuc': {
    cell: 'tieu_hao:tu_tuc',
    unitId: 'P2:tieu_hao:tu_tuc:1',
    separableValidClause: 'ws-toan-thu-wave13-excerpts.txt:2',
    impossibleClausesDisclosed: ['derived-juan2.txt:628', 'ws-toan-thu-wave13-excerpts.txt:5'],
    silentDeletionProhibited: true,
    primaryGate: 'GATE-P2-HAO-IDENTITY-05',
  },
});

export const MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS = Object.freeze(
  [...WHOLLY_IMPOSSIBLE_HAO_CELLS, ...Object.keys(SEPARABLE_HAO_CELLS)].sort(),
);

const IMPOSSIBLE_HAO_SET = new Set(MATHEMATICALLY_IMPOSSIBLE_HAO_CELLS);

/**
 * Grounded non-cluster gated cells explicitly verified separate from the 192 barred/quarantined set.
 * Both sit in the 90 non-cluster gated partition (BATCH_Q4_J1_FAWEI_W1_8), outside the 94 clusters.
 */
export const NON_CLUSTER_GROUNDED_SEPARATE_CELLS = deepFreeze({
  'thien_thuong:no_boc': {
    cell: 'thien_thuong:no_boc',
    unitId: 'P2:thien_thuong:no_boc:1',
    inCluster94: false,
    notInBarred192: true,
    post1028BlockerCategory: 'TEMPORAL_D7_GATED',
    sourceCitation: 'TOAN_THU_WS2:ws2-1963110.txt#L37',
    requiredGates: ['MDC-D7/1 (GATE-D7-TEMPORAL-SCOPE-07)', 'GATE-RIGHTS-WIKISOURCE-02', 'FIXED_SEAT_CLAMP_AND_SHEN_SUI_JIA'],
  },
  'thien_su:tat_ach': {
    cell: 'thien_su:tat_ach',
    unitId: 'P2:thien_su:tat_ach:1',
    inCluster94: false,
    notInBarred192: true,
    post1028BlockerCategory: 'HUMAN_PLATE_VERIFICATION_GATED',
    sourceCitation: 'NAJ_W1:w1_shisi_A.txt#L149',
    requiredGates: ['GATE-PLATE-NAJ-03', 'GATE-P2-HAO-IDENTITY-05', 'OD-P3-COSTARS', 'COSTAR_HAO_AND_XUNG_BOUNDARY'],
  },
});

// Exact 94 cluster cells (96 units) reconciled 1:1 with od-dom-clusters-94-and-gated-184.v1.json.
const RAW_CLUSTER94_ROWS = [
  ['da_la:huynh_de', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:da_la:huynh_de:1'], ['OD-SUP-QUANTITY-01']],
  ['da_la:phu_the', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:da_la:phu_the:1'], ['OD-P3-COSTARS']],
  ['da_la:tu_tuc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:da_la:tu_tuc:1'], ['MDC-D3/1', 'OD-SUP-QUANTITY-01', 'OD-SUP-VERB-HAO-01']],
  ['dai_hao:dien_trach', 'CLUSTER_HAO_INTERPRETATION', ['P2:dai_hao:dien_trach:1'], ['GATE-P2-HAO-IDENTITY-05', 'OD-P3-COSTARS']],
  ['dai_hao:menh', 'CLUSTER_HAO_INTERPRETATION', ['P2:dai_hao:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-THAN-01']],
  ['dai_hao:phu_the', 'CLUSTER_HAO_INTERPRETATION', ['P2:dai_hao:phu_the:1'], ['GATE-P2-HAO-IDENTITY-05', 'OD-P3-COSTARS']],
  ['dai_hao:phuc_duc', 'CLUSTER_HAO_INTERPRETATION', ['P2:dai_hao:phuc_duc:1'], ['GATE-P2-HAO-IDENTITY-05']],
  ['dao_hoa:dien_trach', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:dao_hoa:dien_trach:1'], ['GATE-EDITION-VARIANT-04']],
  ['dao_hoa:phu_the', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:dao_hoa:phu_the:1'], ['GATE-EDITION-VARIANT-04']],
  ['dao_hoa:tai_bach', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:dao_hoa:tai_bach:1'], ['GATE-EDITION-VARIANT-04']],
  ['dao_hoa:tu_tuc', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:dao_hoa:tu_tuc:1'], ['GATE-EDITION-VARIANT-04']],
  ['dia_khong:dien_trach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:dien_trach:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_khong:huynh_de', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:huynh_de:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_khong:menh', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:menh:1'], ['OD-SUP-QUANTITY-01', 'OD-SUP-THAN-01', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['dia_khong:no_boc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:no_boc:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_khong:phuc_duc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:phuc_duc:1'], ['OD-SUP-J3-COMPOUND-PALACE-01']],
  ['dia_khong:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:quan_loc:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_khong:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:tai_bach:1'], ['OD-SUP-J3-COMPOUND-PALACE-01']],
  ['dia_khong:tat_ach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:tat_ach:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_khong:thien_di', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_khong:thien_di:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:dien_trach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:dien_trach:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:huynh_de', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:huynh_de:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:no_boc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:no_boc:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:phuc_duc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:phuc_duc:1'], ['OD-SUP-J3-COMPOUND-PALACE-01']],
  ['dia_kiep:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:quan_loc:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:tai_bach:1'], ['OD-SUP-J3-COMPOUND-PALACE-01']],
  ['dia_kiep:tat_ach', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:tat_ach:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['dia_kiep:thien_di', 'CLUSTER_COSTAR_PAIRING', ['P2:dia_kiep:thien_di:1'], ['OD-Q1-COSTAR-01 (COSTAR_MAJOR_AND_TAIL_SCOPE)']],
  ['hoa_tinh:huynh_de', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:huynh_de:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['hoa_tinh:menh', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['hoa_tinh:no_boc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:no_boc:1'], ['OD-SUPBR-EXT-01']],
  ['hoa_tinh:phu_the', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:phu_the:1'], ['OD-SUPBR-EXT-01']],
  ['hoa_tinh:tai_bach', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:tai_bach:1'], ['OD-SUPBR-EXT-01']],
  ['hoa_tinh:tat_ach', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:tat_ach:1'], ['OD-P3-COSTARS', 'OD-SUPBR-EXT-01']],
  ['hoa_tinh:tu_tuc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:hoa_tinh:tu_tuc:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['huu_bat:dien_trach', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:dien_trach:1'], ['OD-P3-COSTARS', 'OD-SUP-J3-COMPOUND-PALACE-01']],
  ['huu_bat:menh', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:menh:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['huu_bat:no_boc', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:no_boc:1'], ['OD-SUP-VERB-HAO-01']],
  ['huu_bat:phu_the', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:phu_the:1'], ['GEOMETRIC_DIA_KIEP_INVARIANT', 'OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01']],
  ['huu_bat:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:quan_loc:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['huu_bat:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:huu_bat:tai_bach:1', 'P2:huu_bat:tai_bach:2'], ['OD-SUP-VERB-HAO-01']],
  ['kiep_sat:tu_tuc', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:kiep_sat:tu_tuc:1'], []],
  ['kinh_duong:huynh_de', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:huynh_de:1'], ['OD-SUP-QUANTITY-01']],
  ['kinh_duong:menh', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-THAN-01', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['kinh_duong:phu_mau', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:phu_mau:1'], ['OD-SUP-QUANTITY-01', 'OD-SUP-VERB-HAO-01']],
  ['kinh_duong:phu_the', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:phu_the:1'], ['OD-P3-COSTARS']],
  ['kinh_duong:phuc_duc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:phuc_duc:1'], ['OD-SUP-VERB-HAO-01']],
  ['kinh_duong:tu_tuc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:kinh_duong:tu_tuc:1'], ['MDC-D3/1', 'OD-SUP-QUANTITY-01', 'OD-SUP-VERB-HAO-01']],
  ['linh_tinh:dien_trach', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:dien_trach:1'], ['OD-SUPBR-EXT-01']],
  ['linh_tinh:huynh_de', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:huynh_de:1'], ['OD-SUPBR-EXT-01', 'OD-SUPCTX-S4-01']],
  ['linh_tinh:menh', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['linh_tinh:no_boc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:no_boc:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['linh_tinh:phu_the', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:phu_the:1'], ['OD-SUPBR-EXT-01']],
  ['linh_tinh:quan_loc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:quan_loc:1'], ['OD-SUPBR-EXT-01']],
  ['linh_tinh:tai_bach', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:tai_bach:1'], ['OD-SUPBR-EXT-01']],
  ['linh_tinh:tat_ach', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:tat_ach:1'], ['OD-P3-COSTARS']],
  ['linh_tinh:thien_di', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:thien_di:1'], ['OD-SUP-VERB-HAO-01']],
  ['linh_tinh:tu_tuc', 'CLUSTER_EXTENDED_BRIGHTNESS', ['P2:linh_tinh:tu_tuc:1'], ['OD-SUP-QUANTITY-01', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['loc_ton:huynh_de', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:loc_ton:huynh_de:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPCTX-S4-01']],
  ['loc_ton:menh', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:loc_ton:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['loc_ton:no_boc', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:loc_ton:no_boc:1'], ['OD-SUP-VERB-HAO-01']],
  ['loc_ton:phu_the', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:loc_ton:phu_the:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPCTX-S4-01']],
  ['loc_ton:tai_bach', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:loc_ton:tai_bach:1'], ['OD-SUP-VERB-HAO-01']],
  ['ta_phu:menh', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['ta_phu:no_boc', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:no_boc:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['ta_phu:phu_the', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:phu_the:1'], ['GEOMETRIC_DIA_KIEP_INVARIANT', 'OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01']],
  ['ta_phu:phuc_duc', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:phuc_duc:1'], ['OD-SUP-VERB-HAO-01']],
  ['ta_phu:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:quan_loc:1'], ['OD-SUPBR-EXT-01']],
  ['ta_phu:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:tai_bach:1', 'P2:ta_phu:tai_bach:2'], ['OD-SUP-VERB-HAO-01']],
  ['ta_phu:tu_tuc', 'CLUSTER_COSTAR_PAIRING', ['P2:ta_phu:tu_tuc:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01']],
  ['thien_dieu:phu_the', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:thien_dieu:phu_the:1'], ['GATE-EDITION-VARIANT-04']],
  ['thien_hinh:phu_the', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:thien_hinh:phu_the:1'], ['GATE-EDITION-VARIANT-04']],
  ['thien_hinh:tai_bach', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:thien_hinh:tai_bach:1'], ['GATE-EDITION-VARIANT-04']],
  ['thien_hinh:tu_tuc', 'CLUSTER_SPECIAL_AUXILIARY_AND_VARIANTS', ['P2:thien_hinh:tu_tuc:1'], ['GATE-EDITION-VARIANT-04', 'OD-P3-COSTARS']],
  ['thien_khoi:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:thien_khoi:quan_loc:1'], ['OD-P3-COSTARS']],
  ['thien_viet:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:thien_viet:quan_loc:1'], ['OD-P3-COSTARS']],
  ['tieu_hao:dien_trach', 'CLUSTER_HAO_INTERPRETATION', ['P2:tieu_hao:dien_trach:1'], ['GATE-P2-HAO-IDENTITY-05']],
  ['tieu_hao:menh', 'CLUSTER_HAO_INTERPRETATION', ['P2:tieu_hao:menh:1'], ['OD-P3-COSTARS', 'OD-SUP-THAN-01']],
  ['tieu_hao:phu_the', 'CLUSTER_HAO_INTERPRETATION', ['P2:tieu_hao:phu_the:1'], ['GATE-P2-HAO-IDENTITY-05', 'OD-P3-COSTARS']],
  ['tieu_hao:phuc_duc', 'CLUSTER_HAO_INTERPRETATION', ['P2:tieu_hao:phuc_duc:1'], ['GATE-P2-HAO-IDENTITY-05']],
  ['van_khuc:dien_trach', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:dien_trach:1'], ['OD-SUP-VERB-HAO-01']],
  ['van_khuc:menh', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:menh:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['van_khuc:phu_the', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:phu_the:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPCTX-S4-01']],
  ['van_khuc:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:quan_loc:1'], ['OD-P3-COSTARS']],
  ['van_khuc:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:tai_bach:1'], ['OD-SUP-VERB-HAO-01']],
  ['van_khuc:tat_ach', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:tat_ach:1'], ['OD-SUP-VERB-HAO-01']],
  ['van_khuc:tu_tuc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_khuc:tu_tuc:1'], ['OD-SUP-VERB-HAO-01']],
  ['van_xuong:no_boc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:no_boc:1'], ['OD-SUPBR-EXT-01']],
  ['van_xuong:phu_mau', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:phu_mau:1'], ['OD-SUPBR-EXT-01']],
  ['van_xuong:phu_the', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:phu_the:1'], ['OD-P3-COSTARS', 'OD-SUPBR-EXT-01']],
  ['van_xuong:phuc_duc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:phuc_duc:1'], ['OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['van_xuong:quan_loc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:quan_loc:1'], ['MDC-D3/1', 'OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['van_xuong:tai_bach', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:tai_bach:1'], ['OD-P3-COSTARS', 'OD-SUP-VERB-HAO-01', 'OD-SUPBR-EXT-01']],
  ['van_xuong:tu_tuc', 'CLUSTER_COSTAR_PAIRING', ['P2:van_xuong:tu_tuc:1'], ['OD-SUP-QUANTITY-01', 'OD-SUP-VERB-HAO-01']],
];

export const CLUSTER94_CELL_RECORDS = deepFreeze(
  RAW_CLUSTER94_ROWS.map(([cell, clusterId, unitIds, secondarySubGates]) => {
    const [starId, palaceId] = cell.split(':');
    const cluster = CLUSTER94_CLUSTERS[clusterId];
    return {
      cell,
      starId,
      palaceId,
      clusterId,
      contractId: cluster.contractId,
      decisionKey: cluster.decisionKey,
      authorityDecisionKey: cluster.authorityDecisionKey,
      ownerDecisionKeys: [cluster.authorityDecisionKey],
      unitIds,
      secondarySubGates,
      status: CLUSTER94_CONTRACT_STATUS,
      publication: CLUSTER94_PUBLICATION,
    };
  }),
);

const CELL_BY_KEY = new Map(CLUSTER94_CELL_RECORDS.map((r) => [r.cell, r]));
const CELL_BY_UNIT = new Map();
for (const rec of CLUSTER94_CELL_RECORDS) {
  for (const uid of rec.unitIds) {
    CELL_BY_UNIT.set(uid, rec);
  }
}

export const CLUSTER94_UNIT_IDS = Object.freeze([...CELL_BY_UNIT.keys()]);

/** Read-only lookup for any of the 94 cluster cells (`starId:palaceId`). */
export function getCluster94CellSpec(cell) {
  return typeof cell === 'string' ? (CELL_BY_KEY.get(cell) ?? null) : null;
}

/** Read-only lookup for any of the 96 cluster unit IDs (`P2:...`). */
export function getCluster94UnitSpec(unitId) {
  return typeof unitId === 'string' ? (CELL_BY_UNIT.get(unitId) ?? null) : null;
}

export const isCluster94Cell = (cell) => Boolean(getCluster94CellSpec(cell));
export const isCluster94Unit = (unitId) => Boolean(getCluster94UnitSpec(unitId));

function extractScope004Pin(adoptionPinsV2) {
  if (Array.isArray(adoptionPinsV2)) {
    const matches = adoptionPinsV2.filter(
      (item) => isPlainObject(item) && item.path === CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH,
    );
    if (matches.length !== 1) return null;
    const sha = matches[0].sha256;
    return typeof sha === 'string' && SHA256_RE.test(sha) ? sha : null;
  }
  if (!isPlainObject(adoptionPinsV2)) return null;
  if (Object.hasOwn(adoptionPinsV2, CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH)) {
    const direct = adoptionPinsV2[CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH];
    const sha = isPlainObject(direct) ? direct.sha256 : direct;
    return typeof sha === 'string' && SHA256_RE.test(sha) ? sha : null;
  }
  if (Object.hasOwn(adoptionPinsV2, 'scope004Sha256')) {
    const sha = adoptionPinsV2.scope004Sha256;
    return typeof sha === 'string' && SHA256_RE.test(sha) ? sha : null;
  }
  if (Object.hasOwn(adoptionPinsV2, 'scopeExtensions')) {
    return extractScope004Pin(adoptionPinsV2.scopeExtensions);
  }
  return null;
}

function extractRecordPins(adoptionPinsV2) {
  if (Array.isArray(adoptionPinsV2) && adoptionPinsV2.every((p) => typeof p === 'string')) {
    return adoptionPinsV2.every((p) => SHA256_RE.test(p)) && new Set(adoptionPinsV2).size === adoptionPinsV2.length
      ? adoptionPinsV2
      : null;
  }
  if (isPlainObject(adoptionPinsV2)) {
    const raw = adoptionPinsV2.recordPins ?? adoptionPinsV2.adoptionRecordPins ?? adoptionPinsV2.pins;
    if (raw === undefined) return null;
    if (Array.isArray(raw) && raw.every((p) => typeof p === 'string' && SHA256_RE.test(p)) && new Set(raw).size === raw.length) {
      return raw;
    }
  }
  return null;
}

function getPinnedScope004Entry(scopeExtensions = []) {
  if (!Array.isArray(scopeExtensions)) return null;
  const matches = scopeExtensions.filter(
    (ext) => isPlainObject(ext) && ext.path === CLUSTER94_LIVE_AUTHORITY_SCOPE_PATH,
  );
  if (matches.length !== 1) return null;
  const ext = matches[0];
  if (typeof ext.sha256 !== 'string' || !SHA256_RE.test(ext.sha256)) return null;
  if (Object.hasOwn(ext, 'active') || Object.hasOwn(ext, 'problems')) {
    if (ext.active !== true) return null;
    if (Array.isArray(ext.problems) && ext.problems.length > 0) return null;
  }
  return ext;
}

/**
 * True only when AUTHORITY_V2.scope-004.json is explicitly supplied in pinned scopeExtensions
 * with a valid 64-hex sha256 (and active status if reported), and matches adoptionPinsV2 when supplied.
 */
export function isCluster94ScopePinned(scopeExtensions = [], adoptionPinsV2 = null) {
  const ext = getPinnedScope004Entry(scopeExtensions);
  if (!ext) return false;
  if (adoptionPinsV2 !== null && adoptionPinsV2 !== undefined) {
    const pinnedSha = extractScope004Pin(adoptionPinsV2);
    if (!pinnedSha || pinnedSha !== ext.sha256) return false;
  }
  return true;
}

function verifyScope004Text(text, expectedSha256, cluster) {
  if (typeof text !== 'string' || text.includes('\r') || sha256Hex(text) !== expectedSha256) return false;
  let parsed;
  try { parsed = parseStrictJson(text); } catch { return false; }
  if (!isPlainObject(parsed)) return false;
  if (parsed.schema !== V2_SCOPE_EXTENSION_SCHEMA || parsed.lane !== AUTHORITY_V2_LANE_ID) return false;
  if (parsed.extendsGenesisSha256 !== CLUSTER94_EXTENDS_GENESIS_SHA256) return false;
  if (typeof parsed.purpose !== 'string' || !parsed.purpose.trim() || /[<>]/.test(parsed.purpose)) return false;
  const oi = parsed.ownerInstruction;
  if (!isPlainObject(oi) || typeof oi.decisionId !== 'string' || !oi.decisionId.trim() || /[<>]/.test(oi.decisionId)) return false;
  if (typeof oi.url !== 'string' || !OWNER_INSTRUCTION_URL_RE.test(oi.url)) return false;
  if (typeof oi.verbatim !== 'string' || !oi.verbatim.trim() || /[<>]/.test(oi.verbatim)) return false;
  if (typeof oi.recordedBy !== 'string' || !oi.recordedBy.trim() || /[<>]/.test(oi.recordedBy)) return false;
  if (!Array.isArray(parsed.contracts) || parsed.contracts.length === 0) return false;
  return parsed.contracts.some(
    (c) => isPlainObject(c) && c.contractId === cluster.contractId
      && Array.isArray(c.decisions) && c.decisions.includes(cluster.decisionKey),
  );
}

/**
 * Checks whether a genuine, non-simulated OWNER_ADOPTION capability actively carries
 * both the pinned scope-004 extension (verified against adoptionPinsV2) and the target
 * cluster's AUTHORITY_V2 decision key.
 * Callers must inject verified authority accessors (`inspectAuthority`, `decisionLanes`,
 * `activeDecisions`, `scopeExtensions`, `adoptionPinsV2`); absent or unverified accessors fail closed (`false`).
 */
export function isCluster94AdoptedInAuthority(
  capability,
  clusterIdOrDecisionKey,
  {
    inspectAuthority = null,
    decisionLanes = null,
    activeDecisions = null,
    scopeExtensions = [],
    adoptionPinsV2 = null,
  } = {},
) {
  if (adoptionPinsV2 === null || adoptionPinsV2 === undefined) return false;
  if (!isCluster94ScopePinned(scopeExtensions, adoptionPinsV2)) return false;
  if (
    typeof inspectAuthority !== 'function'
    || typeof decisionLanes !== 'function'
    || typeof activeDecisions !== 'function'
  ) {
    return false;
  }
  const cluster = CLUSTER94_CLUSTERS[clusterIdOrDecisionKey]
    ?? Object.values(CLUSTER94_CLUSTERS).find(
      (c) => c.decisionKey === clusterIdOrDecisionKey || c.authorityDecisionKey === clusterIdOrDecisionKey,
    );
  if (!cluster) return false;

  let report = null;
  let lanes = null;
  let active = null;
  try {
    report = inspectAuthority(capability);
    lanes = decisionLanes(capability);
    active = activeDecisions(capability);
  } catch {
    return false;
  }

  if (!report || typeof report !== 'object' || report.adopted !== true || report.simulated !== false) return false;
  if (!OWNER_ELIGIBLE_MODES.has(report.mode)) return false;
  const pinnedEntry = getPinnedScope004Entry(scopeExtensions);
  if (Object.hasOwn(report, 'scopeExtensions')) {
    const reportEntry = getPinnedScope004Entry(report.scopeExtensions);
    if (!reportEntry || reportEntry.sha256 !== pinnedEntry.sha256 || reportEntry.active !== true) return false;
  }
  if (!lanes || typeof lanes !== 'object' || !Object.hasOwn(lanes, cluster.authorityDecisionKey)) return false;
  if (lanes[cluster.authorityDecisionKey] !== AUTHORITY_V2_LANE_ID) return false;
  return Boolean(active instanceof Set && active.has(cluster.authorityDecisionKey));
}

function withheldResult({
  cell = null,
  unitId = null,
  cluster = null,
  reasons,
  status = CLUSTER94_PUBLICATION,
  separableInfo = null,
}) {
  return deepFreeze({
    allowed: false,
    eligible: false,
    servingAllowed: false,
    ownerAuthorized: false,
    status,
    contractStatus: CLUSTER94_CONTRACT_STATUS,
    decisionPackageId: OD_DOM_CLUSTERS_94_DECISION_ID,
    stagedAuthorityPath: CLUSTER94_STAGED_AUTHORITY_PATH,
    cell,
    unitId,
    clusterId: cluster?.clusterId ?? null,
    contractId: cluster?.contractId ?? null,
    decisionKey: cluster?.decisionKey ?? null,
    authorityDecisionKey: cluster?.authorityDecisionKey ?? null,
    separableHaoInfo: separableInfo,
    reasons: [...new Set(reasons)],
  });
}

function resolveAuthorityState({
  spec,
  cluster,
  capability,
  authorityContext,
  accessors,
  adoptionPinsV2,
  ownerAuthorizedFlag,
}) {
  const reasons = [];
  const scopeExtensions = accessors.scopeExtensions ?? [];
  // Trusted pins must come from caller-injected adoptionPinsV2 arg or authorityAccessors.adoptionPinsV2 (never authorityContext alone).
  const trustedPinSources = [adoptionPinsV2, accessors.adoptionPinsV2]
    .filter((p) => p !== null && p !== undefined);
  const extractedTrustedPins = trustedPinSources.map(extractScope004Pin);
  const effectivePins = trustedPinSources[0] ?? null;
  const effectiveRecordPins = extractRecordPins(effectivePins);

  const scopeExtEntry = getPinnedScope004Entry(scopeExtensions);
  const pinnedScope004Sha = extractedTrustedPins.length > 0
    && extractedTrustedPins.every((sha) => sha && sha === extractedTrustedPins[0])
    ? extractedTrustedPins[0]
    : null;
  if (!scopeExtEntry || !pinnedScope004Sha || pinnedScope004Sha !== scopeExtEntry.sha256) {
    reasons.push('AUTHORITY_V2_SCOPE_004_NOT_PINNED');
  }
  if (extractedTrustedPins.length > 1 && new Set(extractedTrustedPins).size !== 1) {
    reasons.push('AUTHORITY_V2_SCOPE_004_PIN_MISMATCH');
  }
  if (authorityContext?.adoptionPinsV2 !== null && authorityContext?.adoptionPinsV2 !== undefined) {
    const ctxPin = extractScope004Pin(authorityContext.adoptionPinsV2);
    const ctxRecordPins = extractRecordPins(authorityContext.adoptionPinsV2);
    if (!ctxPin || !pinnedScope004Sha || ctxPin !== pinnedScope004Sha) {
      reasons.push('AUTHORITY_V2_SCOPE_004_PIN_MISMATCH');
    }
    if (effectiveRecordPins && ctxRecordPins && (
      ctxRecordPins.length !== effectiveRecordPins.length
      || ctxRecordPins.some((p, idx) => p !== effectiveRecordPins[idx])
    )) {
      reasons.push('AUTHORITY_V2_SCOPE_004_PIN_MISMATCH');
    }
  }

  if (
    typeof accessors.inspectAuthority !== 'function'
    || typeof accessors.decisionLanes !== 'function'
    || typeof accessors.activeDecisions !== 'function'
  ) {
    reasons.push(`OD_DOM_CLUSTERS_94_01_NOT_ADOPTED:${cluster.authorityDecisionKey}`);
    reasons.push('OWNER_AUTHORIZATION_REQUIRED:OD-DOM-CLUSTERS-94-01');
    if (ownerAuthorizedFlag === true || authorityContext?.ownerAuthorized === true) {
      reasons.push('RAW_BOOLEAN_OWNER_AUTHORIZED_WITHOUT_EVIDENCE');
    }
    return { ok: false, reasons, report: null, lanes: null, active: null, recordPins: effectiveRecordPins };
  }

  let report = null;
  let lanes = null;
  let active = null;
  try {
    report = accessors.inspectAuthority(capability);
    lanes = accessors.decisionLanes(capability);
    active = accessors.activeDecisions(capability);
  } catch {
    report = null;
    lanes = null;
    active = null;
  }

  const reportObj = report && typeof report === 'object' && !Array.isArray(report);
  const baseRevision = reportObj
    ? (report.mode === 'OWNER_ADOPTION_V1_V2' ? report.trustedBaseRevisionV2 : report.trustedBaseRevision)
    : null;
  const genesisSha = reportObj
    ? (report.mode === 'OWNER_ADOPTION_V1_V2' ? (report.genesisSha256V2 ?? report.genesisSha256) : report.genesisSha256)
    : null;

  let authorityValid = true;
  if (!reportObj || report.adopted !== true || report.simulated !== false || !OWNER_ELIGIBLE_MODES.has(report.mode)) {
    authorityValid = false;
  }
  if (authorityValid && (typeof baseRevision !== 'string' || !COMMIT40_RE.test(baseRevision))) {
    authorityValid = false;
  }
  if (authorityValid && genesisSha !== CLUSTER94_EXTENDS_GENESIS_SHA256) {
    authorityValid = false;
  }
  if (authorityValid && Object.hasOwn(report, 'problems') && Array.isArray(report.problems) && report.problems.length > 0) {
    authorityValid = false;
  }
  if (authorityValid && Object.hasOwn(report, 'scopeExtensions')) {
    const rExt = getPinnedScope004Entry(report.scopeExtensions);
    if (!rExt || rExt.active !== true || (pinnedScope004Sha && rExt.sha256 !== pinnedScope004Sha)) {
      authorityValid = false;
    }
  }
  if (authorityValid && Object.hasOwn(report, 'contracts')) {
    const cState = report.contracts?.[cluster.contractId];
    if (
      !cState
      || cState.adopted !== true
      || cState.lane !== AUTHORITY_V2_LANE_ID
      || !Array.isArray(cState.decisions)
      || !cState.decisions.includes(cluster.decisionKey)
      || (Array.isArray(cState.problems) && cState.problems.length > 0)
    ) {
      authorityValid = false;
    }
  }
  if (authorityValid && (!lanes || typeof lanes !== 'object' || !(active instanceof Set))) {
    authorityValid = false;
  }
  if (authorityValid) {
    for (const k of spec.ownerDecisionKeys) {
      if (!Object.hasOwn(lanes, k) || lanes[k] !== AUTHORITY_V2_LANE_ID || !active.has(k)) {
        authorityValid = false;
      }
      if (Object.hasOwn(report, 'decisions') && (!Array.isArray(report.decisions) || !report.decisions.includes(k))) {
        authorityValid = false;
      }
    }
  }

  if (!authorityValid) {
    reasons.push(`OD_DOM_CLUSTERS_94_01_NOT_ADOPTED:${cluster.authorityDecisionKey}`);
    reasons.push('OWNER_AUTHORIZATION_REQUIRED:OD-DOM-CLUSTERS-94-01');
  }

  if (ownerAuthorizedFlag === false || authorityContext?.ownerAuthorized === false) {
    reasons.push('OWNER_AUTHORIZATION_EXPLICITLY_DENIED');
  }
  if (authorityContext !== null && authorityContext !== undefined && !isPlainObject(authorityContext)) {
    reasons.push('AUTHORITY_CONTEXT_INVALID');
  }
  if (isPlainObject(authorityContext)) {
    if (authorityContext.simulated === true || authorityContext.adopted === false) {
      reasons.push('AUTHORITY_CONTEXT_SIMULATED_OR_UNADOPTED');
    }
    const ctxRev = authorityContext.trustedBaseRevisionV2 ?? authorityContext.trustedBaseRevision ?? authorityContext.expectedTrustedBaseRevision;
    if (ctxRev !== undefined) {
      if (typeof ctxRev !== 'string' || !COMMIT40_RE.test(ctxRev) || ctxRev !== baseRevision) {
        reasons.push('AUTHORITY_CONTEXT_BASE_MISMATCH');
      }
    }
    const ctxScopeSha = authorityContext.scope004Sha256;
    if (ctxScopeSha !== undefined) {
      if (typeof ctxScopeSha !== 'string' || !SHA256_RE.test(ctxScopeSha) || ctxScopeSha !== pinnedScope004Sha) {
        reasons.push('AUTHORITY_V2_SCOPE_004_PIN_MISMATCH');
      }
    }
    const scopeText = authorityContext.scope004Text ?? authorityContext.scopeExtensionText;
    if (scopeText !== undefined) {
      if (!pinnedScope004Sha || !verifyScope004Text(scopeText, pinnedScope004Sha, cluster)) {
        reasons.push('AUTHORITY_V2_SCOPE_004_TEXT_INVALID');
      }
    }
    const recSha = authorityContext.adoptionRecordSha256;
    if (recSha !== undefined) {
      const recPins = extractRecordPins(effectivePins);
      if (typeof recSha !== 'string' || !SHA256_RE.test(recSha) || !recPins || !recPins.includes(recSha)) {
        reasons.push('ADOPTION_RECORD_NOT_PINNED_IN_V2');
      } else if (authorityContext.adoptionRecordText !== undefined && sha256Hex(lf(authorityContext.adoptionRecordText)) !== recSha) {
        reasons.push('ADOPTION_RECORD_DIGEST_MISMATCH');
      }
    }
    const snap = authorityContext.capabilitySnapshot ?? authorityContext.snapshot;
    if (snap !== undefined) {
      if (
        !isPlainObject(snap)
        || snap.adopted !== true
        || snap.simulated !== false
        || !OWNER_ELIGIBLE_MODES.has(snap.mode)
        || (reportObj && snap.mode !== report.mode)
        || (snap.trustedBaseRevision !== undefined && snap.trustedBaseRevision !== baseRevision)
        || (snap.trustedBaseRevisionV2 !== undefined && snap.trustedBaseRevisionV2 !== baseRevision)
        || (snap.genesisSha256 !== undefined && snap.genesisSha256 !== genesisSha)
        || (Array.isArray(snap.decisions) && spec.ownerDecisionKeys.some((k) => !snap.decisions.includes(k)))
      ) {
        reasons.push('CAPABILITY_SNAPSHOT_MISMATCH');
      }
    }
  }

  if (reasons.length > 0 && (ownerAuthorizedFlag === true || authorityContext?.ownerAuthorized === true)) {
    reasons.push('RAW_BOOLEAN_OWNER_AUTHORIZED_WITHOUT_EVIDENCE');
  }

  return { ok: reasons.length === 0, reasons, report, lanes, active, recordPins: effectiveRecordPins };
}

function verifyStructuredSecondaryRecord(ev, gate, humans) {
  const digest = ev.recordSha256 ?? ev.evidenceSha256;
  if (typeof digest !== 'string' || !SHA256_RE.test(digest)) return false;

  const hasText = Object.hasOwn(ev, 'recordText') && ev.recordText !== undefined;
  const hasObj = Object.hasOwn(ev, 'approvalRecord') && ev.approvalRecord !== undefined;
  if (!hasText && !hasObj) return false;

  let rec = null;
  if (hasText) {
    if (typeof ev.recordText !== 'string' || ev.recordText.includes('\r') || sha256Hex(ev.recordText) !== digest) {
      return false;
    }
    try { rec = parseStrictJson(ev.recordText); } catch { return false; }
    if (!isPlainObject(rec)) return false;
    if (hasObj) {
      if (!isPlainObject(ev.approvalRecord)) return false;
      try {
        if (canonicalJson(rec) !== canonicalJson(ev.approvalRecord)) return false;
      } catch {
        return false;
      }
    }
  } else {
    if (!isPlainObject(ev.approvalRecord)) return false;
    rec = ev.approvalRecord;
    try {
      if (sha256Hex(canonicalJson(rec)) !== digest) return false;
    } catch {
      return false;
    }
  }

  const targetGate = rec.gateId ?? rec.decisionId ?? rec.subGate;
  if (targetGate !== gate) return false;
  if (!APPROVAL_RECORD_STATUSES.has(rec.status)) return false;
  const ts = rec.approvedAt ?? rec.recordedAt ?? rec.adoptedAt;
  const approver = isPlainObject(rec.owner) ? rec.owner.login : (rec.recordedBy ?? rec.approvedBy);
  return isOwnerAt(approver, ts, humans);
}

const isActiveDecisionInLane = (active, lanes, decisionKey) => Boolean(
  active instanceof Set
  && active.has(decisionKey)
  && lanes
  && typeof lanes === 'object'
  && Object.hasOwn(lanes, decisionKey)
  && VALID_AUTHORITY_LANES.has(lanes[decisionKey]),
);

function resolveSecondaryGates({
  spec,
  active,
  lanes,
  authorityContext,
  secondaryGateEvidence,
  secondaryGatesCleared,
  humans,
  recordPins,
}) {
  const reasons = [];
  if (secondaryGatesCleared === false) {
    reasons.push('SECONDARY_GATES_EXPLICITLY_DENIED');
  }

  const hasTopSec = secondaryGateEvidence !== null && secondaryGateEvidence !== undefined;
  const hasCtxSec = authorityContext?.secondaryGateEvidence !== null && authorityContext?.secondaryGateEvidence !== undefined;
  if ((hasTopSec && !isPlainObject(secondaryGateEvidence)) || (hasCtxSec && !isPlainObject(authorityContext?.secondaryGateEvidence))) {
    reasons.push('SECONDARY_GATE_EVIDENCE_MALFORMED');
  }
  const evidenceMap = isPlainObject(secondaryGateEvidence)
    ? secondaryGateEvidence
    : (isPlainObject(authorityContext?.secondaryGateEvidence) ? authorityContext.secondaryGateEvidence : null);

  for (const gate of spec.secondarySubGates) {
    const mappedKey = SECONDARY_GATE_DECISION_KEYS[gate]
      ?? (/^[A-Z0-9-]+\/\d+#.+$/.test(gate) ? gate : null);
    let gateClearedByCapability = false;
    if (mappedKey) {
      if (isActiveDecisionInLane(active, lanes, mappedKey)) {
        gateClearedByCapability = true;
      } else {
        reasons.push(`SECONDARY_SUB_GATE_DECISION_INACTIVE:${mappedKey}`);
        reasons.push(`SECONDARY_SUB_GATE_UNRESOLVED:${gate}`);
      }
    }

    const hasEvidenceEntry = isPlainObject(evidenceMap) && Object.hasOwn(evidenceMap, gate);
    if (hasEvidenceEntry) {
      const ev = evidenceMap[gate];
      if (!isPlainObject(ev) || !CLEARED_GATE_STATUSES.has(ev.status) || ev.gateId !== gate) {
        reasons.push(`SECONDARY_SUB_GATE_UNRESOLVED:${gate}`);
        continue;
      }
      const hasDecisionKey = typeof ev.decisionKey === 'string' && ev.decisionKey.length > 0;
      const hasStructuredFields = Object.hasOwn(ev, 'approvalRecord') || Object.hasOwn(ev, 'recordText');
      if (mappedKey) {
        if (hasDecisionKey && ev.decisionKey !== mappedKey) {
          reasons.push(`SECONDARY_SUB_GATE_UNRESOLVED:${gate}`);
          continue;
        }
        if (hasStructuredFields && !verifyStructuredSecondaryRecord(ev, gate, humans)) {
          reasons.push(`SECONDARY_SUB_GATE_UNRESOLVED:${gate}`);
        }
        continue;
      }

      // Unmapped sub-gate: require either an active gate-bound decision/contract pin OR a verified structured approval record digest.
      let decisionPinValid = false;
      if (hasDecisionKey) {
        const keyMatchesGate = ev.decisionKey === gate
          || ev.decisionKey.endsWith(`#${gate}`)
          || (typeof ev.contractId === 'string' && ev.contractId === gate && ev.decisionKey.startsWith(`${gate}#`));
        const decisionActive = isActiveDecisionInLane(active, lanes, ev.decisionKey);
        const pinSha = ev.recordSha256 ?? ev.pinSha256;
        const pinOk = typeof pinSha === 'string' && SHA256_RE.test(pinSha)
          && Array.isArray(recordPins) && recordPins.includes(pinSha);
        if (!decisionActive) {
          reasons.push(`SECONDARY_SUB_GATE_DECISION_INACTIVE:${ev.decisionKey}`);
        }
        decisionPinValid = keyMatchesGate && decisionActive && pinOk;
      }

      const structuredRecordValid = verifyStructuredSecondaryRecord(ev, gate, humans);
      if ((hasStructuredFields && !structuredRecordValid) || (!decisionPinValid && !structuredRecordValid)) {
        reasons.push(`SECONDARY_SUB_GATE_UNRESOLVED:${gate}`);
      }
    } else if (!gateClearedByCapability) {
      reasons.push(`SECONDARY_SUB_GATE_UNRESOLVED:${gate}`);
    }
  }

  if (reasons.length > 0 && secondaryGatesCleared === true) {
    reasons.push('RAW_BOOLEAN_SECONDARY_GATES_WITHOUT_EVIDENCE');
  }
  return reasons;
}

function getReviewerProfile(reviewerProfiles, profileId) {
  if (!profileId || typeof profileId !== 'string' || !PROFILE_ID_RE.test(profileId)) return null;
  if (reviewerProfiles instanceof Map) return reviewerProfiles.get(profileId) ?? null;
  if (Array.isArray(reviewerProfiles)) {
    const hits = reviewerProfiles.filter((p) => isPlainObject(p) && p.profileId === profileId);
    return hits.length === 1 ? hits[0] : null;
  }
  if (isPlainObject(reviewerProfiles) && Object.hasOwn(reviewerProfiles, profileId)) {
    const p = reviewerProfiles[profileId];
    return isPlainObject(p) ? p : null;
  }
  return null;
}

function verifyReviewerProfile(profile, expectedModel, reviewedAt, humans, humanNames) {
  if (!isPlainObject(profile)) return 'EDITORIAL_PROFILE_UNAUTHORIZED';
  if (typeof profile.profileId !== 'string' || !PROFILE_ID_RE.test(profile.profileId)) {
    return 'EDITORIAL_PROFILE_UNAUTHORIZED';
  }
  if (humanNames.includes(profile.profileId.toLowerCase())) return 'EDITORIAL_PROFILE_UNAUTHORIZED';
  if (profile.kind !== 'ai') return 'EDITORIAL_PROFILE_NOT_AI';
  if (!Array.isArray(profile.roles) || !profile.roles.includes(AI_ROLE)) return 'EDITORIAL_PROFILE_LACKS_ROLE';
  if (profile.rubricVersion !== AI_RUBRIC_VERSION) return 'EDITORIAL_RUBRIC_MISMATCH';
  if (profile.model !== expectedModel) return 'EDITORIAL_MODEL_MISMATCH';
  if (!Object.hasOwn(MODEL_PROVIDERS, profile.model) || MODEL_PROVIDERS[profile.model] !== profile.provider) {
    return 'EDITORIAL_MODEL_POLICY_VIOLATION';
  }
  const tierModels = REVIEWER_MODEL_TIERS[profile.tier];
  if (!tierModels || !tierModels.has(profile.model)) return 'EDITORIAL_MODEL_TIER_VIOLATION';
  if (Object.hasOwn(profile, 'authorized') && profile.authorized !== true) return 'EDITORIAL_PROFILE_NOT_AUTHORIZED';
  if (Object.hasOwn(profile, 'futureDated') && profile.futureDated === true) return 'EDITORIAL_PROFILE_FUTURE_DATED';

  const reg = profile.registration;
  if (!isPlainObject(reg) || !isIsoTimestamp(reg.registeredAt)) return 'EDITORIAL_PROFILE_REGISTRATION_INVALID';
  if (!isIsoTimestamp(reviewedAt) || Date.parse(reviewedAt) < Date.parse(reg.registeredAt)) {
    return 'EDITORIAL_TIMESTAMP_BEFORE_PROFILE';
  }

  if (reg.basis === 'OWNER_RECORD') {
    if (!exactKeys(reg, OWNER_RECORD_KEYS) || !isOwnerAt(reg.addedBy, reg.registeredAt, humans)) {
      return 'EDITORIAL_PROFILE_NOT_AUTHORIZED';
    }
    return null;
  }
  if (reg.basis === 'OWNER_DELEGATION') {
    if (!exactKeys(reg, DELEGATION_KEYS)) return 'EDITORIAL_PROFILE_REGISTRATION_INVALID';
    const delegation = typeof reg.decisionId === 'string' && Object.hasOwn(RECORDED_DELEGATIONS, reg.decisionId)
      ? RECORDED_DELEGATIONS[reg.decisionId]
      : null;
    if (!delegation) return 'EDITORIAL_PROFILE_UNKNOWN_DELEGATION';
    if (Date.parse(reg.registeredAt) < Date.parse(delegation.effectiveFrom)) return 'EDITORIAL_PROFILE_BEFORE_DELEGATION';
    if (profile.provider !== delegation.provider) return 'EDITORIAL_PROFILE_DELEGATION_PROVIDER_MISMATCH';
    const allowedTier = delegation.tiers[profile.tier];
    if (!allowedTier || !allowedTier.has(profile.model)) return 'EDITORIAL_PROFILE_DELEGATION_MODEL_MISMATCH';
    const by = reg.registeredBy;
    if (
      !exactKeys(by, REGISTERED_BY_KEYS)
      || by.kind !== 'ai-agent'
      || typeof by.agent !== 'string'
      || !AGENT_RE.test(by.agent)
      || humanNames.some((name) => `-${by.agent}-`.includes(`-${name}-`))
    ) {
      return 'EDITORIAL_PROFILE_REGISTRATION_INVALID';
    }
    if (!delegation.registeringModels.has(by.model)) return 'EDITORIAL_PROFILE_DELEGATION_AGENT_MISMATCH';
    return null;
  }
  return 'EDITORIAL_PROFILE_REGISTRATION_INVALID';
}

function resolveReleaseEvidence({
  spec,
  resolvedUnitId,
  releaseEvidence,
  editorialApproved,
  humanState,
}) {
  const reasons = [];
  if (editorialApproved === false) {
    reasons.push('EDITORIAL_APPROVAL_EXPLICITLY_DENIED');
  }
  if (!humanState.ok) {
    reasons.push('EDITORIAL_HUMAN_REVIEWERS_INVALID');
  }

  const expectedCandidateId = unitTokenOf(resolvedUnitId);
  if (!isPlainObject(releaseEvidence)) {
    reasons.push('RELEASE_EVIDENCE_REQUIRED');
    reasons.push('EDITORIAL_APPROVAL_REQUIRED:b3-release-policy/3');
    if (editorialApproved === true) {
      reasons.push('RAW_BOOLEAN_EDITORIAL_APPROVED_WITHOUT_EVIDENCE');
    }
    return { ok: false, reasons, candidateId: expectedCandidateId, contentDigest: null };
  }

  const editorialVer = releaseEvidence.editorialVerification
    ?? releaseEvidence.aiEditorialVerification
    ?? releaseEvidence.verification
    ?? null;

  const topPolicy = releaseEvidence.policy;
  const evPolicy = isPlainObject(editorialVer) ? editorialVer.policy : undefined;
  if (
    (topPolicy !== undefined && topPolicy !== RELEASE_POLICY_V3)
    || (evPolicy !== undefined && evPolicy !== RELEASE_POLICY_V3)
    || (topPolicy === undefined && evPolicy === undefined)
  ) {
    reasons.push('RELEASE_POLICY_MISMATCH');
  }

  const ledgerEntry = releaseEvidence.ledgerEntry;
  const candidate = releaseEvidence.candidate;
  let contentDigest = null;
  const sourceRev = isPlainObject(ledgerEntry) && typeof ledgerEntry.sourceRevision === 'string' && SHA256_RE.test(ledgerEntry.sourceRevision)
    ? ledgerEntry.sourceRevision
    : null;
  const editorialVersionHash = isPlainObject(ledgerEntry) && typeof ledgerEntry.editorialVersion === 'string' && SHA256_RE.test(ledgerEntry.editorialVersion)
    ? ledgerEntry.editorialVersion
    : null;

  if (!isPlainObject(candidate)) {
    reasons.push('RELEASE_CANDIDATE_MISSING');
  } else {
    if (candidate.candidateId !== expectedCandidateId) reasons.push('RELEASE_CANDIDATE_ID_MISMATCH');
    if (Object.hasOwn(candidate, 'unitId') && candidate.unitId !== resolvedUnitId) {
      reasons.push('RELEASE_CANDIDATE_UNIT_MISMATCH');
    }
    if (candidate.publication !== 'released') reasons.push('RELEASE_CANDIDATE_NOT_RELEASED');
    if (Object.hasOwn(candidate, 'sourceRevision') && candidate.sourceRevision !== sourceRev) {
      reasons.push('RELEASE_CANDIDATE_DIGEST_MISMATCH');
    }
    if (Object.hasOwn(candidate, 'editorialVersion') && candidate.editorialVersion !== editorialVersionHash) {
      reasons.push('RELEASE_CANDIDATE_DIGEST_MISMATCH');
    }
    if (typeof candidate.contentDigest !== 'string' || !SHA256_RE.test(candidate.contentDigest)) {
      reasons.push('RELEASE_CANDIDATE_DIGEST_INVALID');
    } else {
      contentDigest = candidate.contentDigest;
      const pc = candidate.publicContent;
      if (!isPlainObject(pc)) {
        reasons.push('RELEASE_CANDIDATE_PUBLIC_CONTENT_MISSING');
        reasons.push('RELEASE_CANDIDATE_DIGEST_MISMATCH');
      } else {
        const pcShapeOk = exactKeys(pc, V3_PUBLIC_FIELDS)
          && pc.starId === spec.starId
          && pc.palace === spec.palaceId
          && Array.isArray(pc.cohostStarIds)
          && typeof pc.polarity === 'string'
          && Array.isArray(pc.paragraphs) && pc.paragraphs.length > 0;
        let computed = null;
        if (pcShapeOk && sourceRev && editorialVersionHash) {
          try {
            computed = sha256Hex(canonicalJson({
              schema: V3_CONTENT_SCHEMA,
              libraryId: V3_LIBRARY_ID,
              recordId: `${V3_LIBRARY_ID}.${expectedCandidateId}`,
              unitId: resolvedUnitId,
              sourceRevision: sourceRev,
              editorialVersion: editorialVersionHash,
              publicContent: pc,
              provenanceDisclosureVi: PROVENANCE_NOTE_VI,
            }));
          } catch {
            computed = null;
          }
        }
        if (!pcShapeOk || !sourceRev || !editorialVersionHash || computed !== contentDigest) {
          reasons.push('RELEASE_CANDIDATE_DIGEST_MISMATCH');
        }
        const def = releaseEvidence.definition ?? candidate.definition ?? releaseEvidence.packetRecord?.definition;
        const edDef = releaseEvidence.editorialDefinition ?? candidate.editorialDefinition ?? releaseEvidence.packetRecord?.editorialDefinition;
        if (def !== undefined || edDef !== undefined) {
          let defRev = null;
          let edRev = null;
          try {
            if (isPlainObject(def)) defRev = sha256Hex(canonicalJson(def));
            if (isPlainObject(edDef)) edRev = sha256Hex(canonicalJson(edDef));
          } catch {
            defRev = null;
            edRev = null;
          }
          if (
            !isPlainObject(def) || !isPlainObject(edDef)
            || def.unitId !== resolvedUnitId
            || def.anchors?.hostStarId !== spec.starId
            || def.anchors?.functionPalaceId !== spec.palaceId
            || defRev !== sourceRev
            || edRev !== editorialVersionHash
            || edDef.editorial?.detailVi !== pc.sourceExplanationVi
          ) {
            reasons.push('RELEASE_CANDIDATE_DIGEST_MISMATCH');
          }
        }
      }
    }
  }

  let latestDecision = null;
  if (!isPlainObject(ledgerEntry)) {
    reasons.push('RELEASE_LEDGER_ENTRY_MISSING');
  } else {
    if (ledgerEntry.starId !== expectedCandidateId) reasons.push('RELEASE_LEDGER_IDENTITY_MISMATCH');
    if (Object.hasOwn(ledgerEntry, 'recordId') && ledgerEntry.recordId !== `${V3_LIBRARY_ID}.${expectedCandidateId}`) {
      reasons.push('RELEASE_LEDGER_IDENTITY_MISMATCH');
    }
    if (Object.hasOwn(ledgerEntry, 'unitId') && ledgerEntry.unitId !== resolvedUnitId) {
      reasons.push('RELEASE_LEDGER_IDENTITY_MISMATCH');
    }
    if (
      typeof ledgerEntry.contentDigest !== 'string'
      || !SHA256_RE.test(ledgerEntry.contentDigest)
      || (contentDigest && ledgerEntry.contentDigest !== contentDigest)
    ) {
      reasons.push('RELEASE_LEDGER_DIGEST_MISMATCH');
    }

    if (!sourceRev || !editorialVersionHash) {
      reasons.push('RELEASE_LEDGER_REVISION_INVALID');
    }
    if (Object.hasOwn(releaseEvidence, 'revision') && releaseEvidence.revision !== undefined) {
      const rev = releaseEvidence.revision;
      if (isPlainObject(rev)) {
        if (Object.hasOwn(rev, 'starId') && rev.starId !== expectedCandidateId) reasons.push('RELEASE_REVISION_MISMATCH');
        if (Object.hasOwn(rev, 'contentDigest') && rev.contentDigest !== contentDigest) reasons.push('RELEASE_REVISION_MISMATCH');
        if (Object.hasOwn(rev, 'baseDigest') && !SHA256_RE.test(rev.baseDigest)) reasons.push('RELEASE_REVISION_MISMATCH');
        if (Object.hasOwn(rev, 'revision') && (!Number.isInteger(rev.revision) || rev.revision < 1)) reasons.push('RELEASE_REVISION_MISMATCH');
      } else if (rev !== ledgerEntry.sourceRevision && rev !== ledgerEntry.revision) {
        reasons.push('RELEASE_REVISION_MISMATCH');
      }
    }

    const decisions = ledgerEntry.aiVerification;
    if (!Array.isArray(decisions) || decisions.length === 0) {
      reasons.push('RELEASE_LEDGER_NO_AI_DECISION');
    } else {
      let chainOk = true;
      for (let i = 0; i < decisions.length; i += 1) {
        const d = decisions[i];
        if (
          !isPlainObject(d)
          || !['approved', 'rejected'].includes(d.decision)
          || typeof d.profileId !== 'string' || !PROFILE_ID_RE.test(d.profileId)
          || typeof d.model !== 'string' || !MODEL_RE.test(d.model)
          || d.rubricVersion !== AI_RUBRIC_VERSION
          || !isIsoTimestamp(d.reviewedAt)
          || typeof d.reviewedDigest !== 'string' || !SHA256_RE.test(d.reviewedDigest)
          || typeof d.reportPath !== 'string'
          || typeof d.reportSha256 !== 'string' || !SHA256_RE.test(d.reportSha256)
          || !isPlainObject(d.dimensions)
          || !DIMENSIONS.every((dim) => DIMENSION_VERDICTS.has(d.dimensions[dim]))
        ) {
          chainOk = false;
          break;
        }
        if (i > 0 && Date.parse(d.reviewedAt) <= Date.parse(decisions[i - 1].reviewedAt)) {
          chainOk = false;
          break;
        }
      }
      if (!chainOk) {
        reasons.push('RELEASE_LEDGER_DECISION_MALFORMED');
      } else {
        latestDecision = decisions.at(-1);
        const expectedReportPath = `docs/knowledge/releases/${V3_LIBRARY_ID}/ai-reviews/${expectedCandidateId}-${(contentDigest ?? latestDecision.reviewedDigest).slice(0, 12)}.json`;
        if (latestDecision.decision !== 'approved') {
          reasons.push('EDITORIAL_APPROVAL_REQUIRED:b3-release-policy/3');
        }
        if (!contentDigest || latestDecision.reviewedDigest !== contentDigest) {
          reasons.push('RELEASE_LEDGER_REVIEWED_DIGEST_MISMATCH');
        }
        if (latestDecision.reportPath !== expectedReportPath) {
          reasons.push('EDITORIAL_REPORT_PATH_INVALID');
        }
        if (decisions.slice(0, -1).some((d) => d.reviewedDigest === latestDecision.reviewedDigest || d.reportPath === latestDecision.reportPath)) {
          reasons.push('EDITORIAL_DUPLICATE_REVIEW');
        }
        if (DIMENSIONS.some((dim) => latestDecision.dimensions[dim] === 'FAIL')) {
          reasons.push('EDITORIAL_DIMENSION_FAILED');
        }
      }
    }
  }

  if (!isPlainObject(editorialVer)) {
    reasons.push('EDITORIAL_APPROVAL_REQUIRED:b3-release-policy/3');
  } else {
    const evStatus = editorialVer.status ?? editorialVer.decision;
    if (
      evStatus !== 'approved'
      || (Object.hasOwn(editorialVer, 'status') && editorialVer.status !== 'approved')
      || (Object.hasOwn(editorialVer, 'decision') && editorialVer.decision !== 'approved')
    ) {
      reasons.push('EDITORIAL_APPROVAL_REQUIRED:b3-release-policy/3');
    }
    const evDigest = editorialVer.reviewedDigest ?? editorialVer.contentDigest;
    if (
      typeof evDigest !== 'string'
      || !SHA256_RE.test(evDigest)
      || !contentDigest
      || evDigest !== contentDigest
      || (Object.hasOwn(editorialVer, 'reviewedDigest') && editorialVer.reviewedDigest !== contentDigest)
      || (Object.hasOwn(editorialVer, 'contentDigest') && editorialVer.contentDigest !== contentDigest)
    ) {
      reasons.push('EDITORIAL_DIGEST_MISMATCH');
    }
    const evModel = editorialVer.reviewerModel ?? editorialVer.model;
    if (typeof evModel !== 'string' || !MODEL_RE.test(evModel)) {
      reasons.push('EDITORIAL_MODEL_MISMATCH');
    } else if (latestDecision && evModel !== latestDecision.model) {
      reasons.push('EDITORIAL_MODEL_MISMATCH');
    }
    if (Object.hasOwn(editorialVer, 'profileId')) {
      if (typeof editorialVer.profileId !== 'string' || (latestDecision && editorialVer.profileId !== latestDecision.profileId)) {
        reasons.push('EDITORIAL_PROFILE_MISMATCH');
      }
    }
    if (Object.hasOwn(editorialVer, 'rubricVersion') && editorialVer.rubricVersion !== AI_RUBRIC_VERSION) {
      reasons.push('EDITORIAL_RUBRIC_MISMATCH');
    }
    if (Object.hasOwn(editorialVer, 'reportSha256') && latestDecision && editorialVer.reportSha256 !== latestDecision.reportSha256) {
      reasons.push('EDITORIAL_REPORT_HASH_MISMATCH');
    }
    if (Object.hasOwn(editorialVer, 'reportPath') && latestDecision && editorialVer.reportPath !== latestDecision.reportPath) {
      reasons.push('EDITORIAL_REPORT_PATH_INVALID');
    }
    if (Object.hasOwn(editorialVer, 'reviewedAt')) {
      if (!isIsoTimestamp(editorialVer.reviewedAt) || (latestDecision && editorialVer.reviewedAt !== latestDecision.reviewedAt)) {
        reasons.push('EDITORIAL_TIMESTAMP_MISMATCH');
      }
    }
  }
  if (isPlainObject(ledgerEntry)) {
    for (const [statusField, allowedStatuses] of [
      ['sourceAuthentication', SOURCE_AUTHENTICATION_VALUES],
      ['rights', RIGHTS_VALUES],
    ]) {
      if (Object.hasOwn(ledgerEntry, statusField) && ledgerEntry[statusField] !== undefined) {
        const st = ledgerEntry[statusField];
        if (!keysWithin(st, STATUS_KEYS) || !allowedStatuses.has(st.status)) {
          reasons.push('RELEASE_LEDGER_STATUS_UNAUTHORIZED');
        } else {
          const bareUnresolved = st.status === 'UNRESOLVED' && Object.keys(st).length === 1;
          if (!bareUnresolved) {
            const okStatus = nonEmptyText(st.basis, 2000)
              && isIsoTimestamp(st.recordedAt)
              && typeof st.recordedBy === 'string'
              && !getReviewerProfile(releaseEvidence.reviewerProfiles, st.recordedBy)
              && isOwnerAt(st.recordedBy, st.recordedAt, humanState.map);
            if (!okStatus) reasons.push('RELEASE_LEDGER_STATUS_UNAUTHORIZED');
          }
        }
      }
    }
  }

  const profileId = latestDecision?.profileId ?? (isPlainObject(editorialVer) ? editorialVer.profileId : null);
  const expectedModel = latestDecision?.model ?? (isPlainObject(editorialVer) ? (editorialVer.reviewerModel ?? editorialVer.model) : null);
  const reviewedAt = latestDecision?.reviewedAt ?? (isPlainObject(editorialVer) ? editorialVer.reviewedAt : null);
  const reviewerProfiles = releaseEvidence.reviewerProfiles;
  const profile = getReviewerProfile(reviewerProfiles, profileId);
  if (!profile) {
    reasons.push('EDITORIAL_PROFILE_UNAUTHORIZED');
  } else {
    const profileProb = verifyReviewerProfile(profile, expectedModel, reviewedAt, humanState.map, humanState.humanNames);
    if (profileProb) reasons.push(profileProb);
  }

  const reportText = releaseEvidence.reportText ?? (isPlainObject(editorialVer) ? editorialVer.reportText : undefined);
  if (typeof reportText !== 'string' || reportText.length === 0) {
    reasons.push('EDITORIAL_REPORT_MISSING');
  } else if (reportText.includes('\r') || !latestDecision || sha256Hex(reportText) !== latestDecision.reportSha256) {
    reasons.push('EDITORIAL_REPORT_HASH_MISMATCH');
  } else {
    let rep = null;
    try { rep = parseStrictJson(reportText); } catch { rep = null; }
    const repShapeOk = isPlainObject(rep)
      && keysWithin(rep, [...REPORT_KEYS, ...REPORT_OPTIONAL_KEYS])
      && REPORT_KEYS.every((k) => Object.hasOwn(rep, k))
      && (rep.provenanceEvidence === undefined || (typeof rep.provenanceEvidence === 'string' && rep.provenanceEvidence.length <= 2000))
      && (rep.escalationReason === undefined || (typeof rep.escalationReason === 'string' && rep.escalationReason.length <= 2000))
      && rep.schema === AI_REVIEW_REPORT_SCHEMA
      && rep.libraryId === V3_LIBRARY_ID
      && rep.starId === expectedCandidateId
      && rep.reviewedDigest === contentDigest
      && rep.profileId === latestDecision.profileId
      && rep.model === latestDecision.model
      && rep.rubricVersion === AI_RUBRIC_VERSION
      && rep.reviewedAt === latestDecision.reviewedAt
      && rep.decision === 'approved'
      && nonEmptyText(rep.summary, 4000)
      && exactKeys(rep.unresolved, ['sourceAuthentication', 'rights'])
      && exactKeys(rep.dimensions, DIMENSIONS)
      && DIMENSIONS.every((dim) => exactKeys(rep.dimensions[dim], ['verdict', 'findings'])
        && DIMENSION_VERDICTS.has(rep.dimensions[dim].verdict)
        && Array.isArray(rep.dimensions[dim].findings)
        && rep.dimensions[dim].findings.length <= 50
        && rep.dimensions[dim].findings.every(
          (f) => keysWithin(f, ['severity', 'text', 'locator'])
            && FINDING_SEVERITIES.has(f.severity)
            && nonEmptyText(f.text, 2000)
            && (f.locator === undefined || nonEmptyText(f.locator, 200)),
        ));
    if (!repShapeOk) {
      reasons.push('EDITORIAL_REPORT_MALFORMED');
    } else {
      if ([rep.summary, rep.provenanceEvidence, rep.escalationReason].some((v) => typeof v === 'string' && v.trim().startsWith('<'))) {
        reasons.push('EDITORIAL_REPORT_PLACEHOLDER');
      }
      if (rep.unresolved.sourceAuthentication !== 'UNRESOLVED' || rep.unresolved.rights !== 'UNRESOLVED') {
        reasons.push('EDITORIAL_REPORT_CLAIMS_STATUS');
      }
      const consistent = DIMENSIONS.every(
        (dim) => rep.dimensions[dim].verdict === latestDecision.dimensions[dim]
          && (rep.dimensions[dim].verdict === 'FAIL'
            || !rep.dimensions[dim].findings.some((f) => BLOCKING_SEVERITIES.has(f.severity))),
      );
      if (!consistent) reasons.push('EDITORIAL_REPORT_INCONSISTENT');
      if (!nonEmptyText(rep.provenanceEvidence, 2000)) {
        reasons.push('EDITORIAL_PROVENANCE_EVIDENCE_MISSING');
      }
      if (profile?.tier === 'escalation' && !nonEmptyText(rep.escalationReason, 2000)) {
        reasons.push('EDITORIAL_ESCALATION_REASON_MISSING');
      }
    }
  }

  if (reasons.length > 0 && editorialApproved === true) {
    reasons.push('RAW_BOOLEAN_EDITORIAL_APPROVED_WITHOUT_EVIDENCE');
  }

  return {
    ok: reasons.length === 0,
    reasons,
    candidateId: expectedCandidateId,
    contentDigest,
  };
}

/**
 * Fail-closed runtime release-eligibility guard for OD-DOM-CLUSTERS-94-01 (94 cells / 96 units).
 * Never trusts raw caller booleans (`ownerAuthorized`, `secondaryGatesCleared`, `editorialApproved`).
 * Never returns allowed:true / eligible:true / servingAllowed:true unless:
 *   1. Target is a valid cluster cell/unit (and not one of the 11 impossible Hao clauses),
 *   2. Genuine, non-simulated AUTHORITY_V2 capability + adoptionPinsV2 sha256 pin for scope-004
 *      actively hold all spec.ownerDecisionKeys (and any authorityContext snapshot/base matches),
 *   3. Every secondary domain sub-gate on the cell is proved by active capability decisions and/or
 *      digest/decision-backed secondaryGateEvidence (never a bare boolean), AND
 *   4. Digest-bound b3-release-policy/3 releaseEvidence proves candidate (`publication === 'released'`),
 *      ledgerEntry/revision + contentDigest, and authorized AI editorial approval for resolvedUnitId.
 */
export function evaluateCluster94ReleaseEligibility({
  cell = null,
  unitId = null,
  capability = null,
  authorityContext = null,
  authorityAccessors = null,
  adoptionPinsV2 = null,
  secondaryGateEvidence = null,
  releaseEvidence = null,
  ownerAuthorized = undefined,
  secondaryGatesCleared = undefined,
  editorialApproved = undefined,
} = {}) {
  const hasCellArg = cell !== null && cell !== undefined;
  const hasUnitArg = unitId !== null && unitId !== undefined;
  const byUnit = getCluster94UnitSpec(unitId);
  const byCell = getCluster94CellSpec(cell);

  if (
    (hasCellArg && typeof cell !== 'string')
    || (hasUnitArg && typeof unitId !== 'string')
  ) {
    return withheldResult({
      cell: typeof cell === 'string' ? cell : null,
      unitId: typeof unitId === 'string' ? unitId : null,
      status: 'UNRESOLVED',
      reasons: ['UNKNOWN_CLUSTER94_TARGET'],
    });
  }

  if (
    (byCell && hasUnitArg && !byCell.unitIds.includes(unitId))
    || (byUnit && hasCellArg && byUnit.cell !== cell)
  ) {
    return withheldResult({
      cell,
      unitId,
      status: 'UNRESOLVED',
      reasons: ['CLUSTER94_CELL_UNIT_MISMATCH'],
    });
  }

  const resolvedCell = byUnit?.cell ?? byCell?.cell ?? (hasCellArg ? cell : null);

  if (resolvedCell && IMPOSSIBLE_HAO_SET.has(resolvedCell)) {
    const sep = SEPARABLE_HAO_CELLS[resolvedCell] ?? null;
    const expectedHaoUnit = sep?.unitId ?? `P2:${resolvedCell}:1`;
    if (hasUnitArg && unitId !== expectedHaoUnit) {
      return withheldResult({
        cell: resolvedCell,
        unitId,
        status: 'UNRESOLVED',
        reasons: ['CLUSTER94_CELL_UNIT_MISMATCH'],
      });
    }
    return withheldResult({
      cell: resolvedCell,
      unitId,
      status: 'WITHHELD',
      separableInfo: sep,
      reasons: [
        'GATE-P2-HAO-IDENTITY-05:MATHEMATICALLY_UNREACHABLE_CLAUSE',
        ...(sep ? ['SEPARABLE_VALID_CLAUSE_REQUIRES_CONTRADICTION_DISCLOSURE'] : ['WHOLLY_IMPOSSIBLE_HAO_CLAUSE']),
      ],
    });
  }

  const spec = byUnit ?? byCell;
  if (!spec) {
    return withheldResult({
      cell: resolvedCell,
      unitId,
      status: 'UNRESOLVED',
      reasons: ['UNKNOWN_CLUSTER94_TARGET'],
    });
  }

  const resolvedUnitId = unitId ?? spec.unitIds[0];
  if (!VALID_FUNCTIONAL_PALACES.has(spec.palaceId)) {
    return withheldResult({
      cell: spec.cell,
      unitId: resolvedUnitId,
      status: 'UNRESOLVED',
      reasons: [`INVALID_PALACE:${spec.palaceId}`],
    });
  }

  const cluster = CLUSTER94_CLUSTERS[spec.clusterId];
  const accessors = authorityAccessors && typeof authorityAccessors === 'object' ? authorityAccessors : {};
  const rawHumans = isPlainObject(releaseEvidence)
    ? (releaseEvidence.humanReviewers ?? releaseEvidence.authorizedReviewers ?? authorityContext?.humanReviewers ?? null)
    : (authorityContext?.humanReviewers ?? null);
  const humanState = resolveHumanReviewers(rawHumans);

  const authCheck = resolveAuthorityState({
    spec,
    cluster,
    capability,
    authorityContext,
    accessors,
    adoptionPinsV2,
    ownerAuthorizedFlag: ownerAuthorized,
  });
  const secReasons = resolveSecondaryGates({
    spec,
    active: authCheck.active,
    lanes: authCheck.lanes,
    authorityContext,
    secondaryGateEvidence,
    secondaryGatesCleared,
    humans: humanState.map,
    recordPins: authCheck.recordPins,
  });
  const relCheck = resolveReleaseEvidence({
    spec,
    resolvedUnitId,
    releaseEvidence,
    editorialApproved,
    humanState,
  });

  const reasons = [...authCheck.reasons, ...secReasons, ...relCheck.reasons];
  if (reasons.length > 0) {
    return withheldResult({
      cell: spec.cell,
      unitId: resolvedUnitId,
      cluster,
      reasons,
    });
  }

  return deepFreeze({
    allowed: true,
    eligible: true,
    servingAllowed: true,
    ownerAuthorized: true,
    status: 'ELIGIBLE_UNDER_ADOPTED_SCOPE',
    contractStatus: 'ADOPTED',
    decisionPackageId: OD_DOM_CLUSTERS_94_DECISION_ID,
    stagedAuthorityPath: CLUSTER94_STAGED_AUTHORITY_PATH,
    cell: spec.cell,
    unitId: resolvedUnitId,
    candidateId: relCheck.candidateId,
    contentDigest: relCheck.contentDigest,
    clusterId: cluster.clusterId,
    contractId: cluster.contractId,
    decisionKey: cluster.decisionKey,
    authorityDecisionKey: cluster.authorityDecisionKey,
    separableHaoInfo: null,
    reasons: [],
  });
}
