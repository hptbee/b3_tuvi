// Pure boundary, defensive snapshot, canonical hash, deep-freeze and output-hygiene helpers
// for the private cross-school comparative engine. Imports only shared B3 pure helpers.
// Lives outside backend/src on purpose: nothing under backend/src or frontend/src may import it.
import { snapshotData, isPlainRecord, ownData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { canonicalJson, sha256Hex } from '../../src/knowledge/stars/starContent.js';

export { isPlainRecord, ownData };

export const COMPARATIVE_SCHEMA_VERSION = 'b3.cross-school-comparative-engine/1';

export const COMPARATIVE_LIMITS = Object.freeze({
    nodes: 65536,
    depth: 24,
    keys: 2048,
    string: 32768,
    bytes: 2 * 1024 * 1024
});

export function deepFreeze(value) {
    if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.values(value).forEach(deepFreeze);
        Object.freeze(value);
    }
    return value;
}

export const GOVERNANCE_LOCKS = deepFreeze({
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    promotedToCatalog: false,
    expertVerified: false,
    schoolProfileIsolation: 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI',
    defaultProfileOverrideAllowed: false,
    crossSchoolSynthesisAllowed: false,
    winnerSelection: 'NONE'
});

export const FORBIDDEN_OUTPUT_TOKENS = Object.freeze([
    'advice',
    'bad',
    'confidence',
    'fortune',
    'good',
    'meaning',
    'net',
    'pct',
    'percent',
    'percentage',
    'percentages',
    'point',
    'points',
    'polarity',
    'prob',
    'probability',
    'prose',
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
    'summary',
    'text',
    'valence',
    'weight',
    'weighting',
    'weights'
]);

const FORBIDDEN_TOKEN_SET = new Set(FORBIDDEN_OUTPUT_TOKENS);

export const DENIED_SPOOF_FLAGS = Object.freeze([
    'adopted',
    'allowOverrideNamPhai',
    'approved',
    'approvedForInterpretation',
    'authenticated',
    'authority',
    'bookVerified',
    'bypassGovernance',
    'capability',
    'd1Adopted',
    'd1BrightnessActive',
    'd2Adopted',
    'd2FormationActive',
    'd3Adopted',
    'd3NonNatalAuthorized',
    'd3TuHoaActive',
    'd4Adopted',
    'd4SynthesisActive',
    'd5Adopted',
    'd6Adopted',
    'd7Adopted',
    'd7TemporalAdopted',
    'editorialApproved',
    'expertVerified',
    'interpretationAllowed',
    'overrideDefaultProfile',
    'overrideNamPhai',
    'promotedToCatalog',
    'proseAllowed',
    'publication',
    'publicationAllowed',
    'rightsCleared',
    'runtimeActivated',
    'simulated',
    'sp01MarkerActive',
    'temporalRuntimeActivated'
]);

const SPOOF_FLAG_SET = new Set(DENIED_SPOOF_FLAGS);

export const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export const sortedUnique = (rows) => [...new Set(rows)].sort(compareStrings);

export const hashCanonical = (value) => sha256Hex(canonicalJson(value));

export const lfSha256 = (rawUtf8) => sha256Hex(String(rawUtf8).replaceAll('\r\n', '\n'));

export function withinBytes(value, limits = COMPARATIVE_LIMITS, code = 'COMPARATIVE_OUTPUT_LIMIT') {
    let bytes = 0;
    const add = (n) => {
        bytes += n;
        if (bytes > limits.bytes) throw new Error(code);
    };
    const scalar = (x) => {
        if (typeof x === 'string' && x.length > limits.string) throw new Error(code);
        add(Buffer.byteLength(JSON.stringify(x), 'utf8'));
    };
    const walk = (x, depth) => {
        if (x === null || typeof x !== 'object') {
            scalar(x);
            return;
        }
        if (depth > limits.depth) throw new Error(code);
        add(2);
        const array = Array.isArray(x);
        const keys = Object.keys(x);
        if (keys.length > limits.keys) throw new Error(code);
        for (let i = 0; i < keys.length; i += 1) {
            if (i) add(1);
            if (!array) {
                scalar(keys[i]);
                add(1);
            }
            walk(x[keys[i]], depth + 1);
        }
    };
    walk(value, 0);
    return bytes;
}

/**
 * Bounded descriptor-safe snapshot of untrusted caller input.
 * Never invokes caller getters, Proxy traps, toJSON, or prototype-pollution keys.
 */
export function safeSnapshot(raw, limits = COMPARATIVE_LIMITS) {
    if (raw === undefined) {
        return Object.freeze({ ok: true, value: undefined, reasonCode: null });
    }
    const copy = snapshotData(raw, { ...limits, allowUndefined: true, truncate: false });
    if (!copy.ok) {
        return Object.freeze({ ok: false, value: null, reasonCode: 'INVALID_CALLER_INPUT' });
    }
    try {
        withinBytes(copy.value, limits, 'COMPARATIVE_INPUT_LIMIT');
    } catch {
        return Object.freeze({ ok: false, value: null, reasonCode: 'COMPARATIVE_INPUT_LIMIT' });
    }
    return Object.freeze({ ok: true, value: copy.value, reasonCode: null });
}

/**
 * Walks an already-snapshotted plain input/options tree and collects any caller-supplied
 * authority/contract boolean or override keys. Caller flags never activate any gate.
 */
export function collectSpoofedAuthorityFlags(plainValue) {
    const found = new Set();
    const walk = (v, depth) => {
        if (v === null || typeof v !== 'object' || depth > 8) return;
        if (Array.isArray(v)) {
            for (let i = 0; i < v.length; i += 1) walk(v[i], depth + 1);
            return;
        }
        for (const key of Object.keys(v)) {
            if (SPOOF_FLAG_SET.has(key)) found.add(key);
            walk(v[key], depth + 1);
        }
    };
    walk(plainValue, 0);
    return sortedUnique([...found]);
}

export function splitKeyTokens(key) {
    return String(key)
        .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter(Boolean);
}

export function findForbiddenKeyViolations(value, rootLabel = '$') {
    const violations = [];
    const walk = (v, pathStr) => {
        if (v === null || typeof v !== 'object') return;
        if (Array.isArray(v)) {
            for (let i = 0; i < v.length; i += 1) walk(v[i], `${pathStr}[${i}]`);
            return;
        }
        for (const [k, child] of Object.entries(v)) {
            const matched = splitKeyTokens(k).filter((tok) => FORBIDDEN_TOKEN_SET.has(tok));
            if (matched.length > 0) {
                violations.push(`${pathStr}.${k} (${matched.join(',')})`);
            }
            walk(child, `${pathStr}.${k}`);
        }
    };
    walk(value, rootLabel);
    return violations;
}

export function assertNoForbiddenKeys(value, rootLabel = '$') {
    const violations = findForbiddenKeyViolations(value, rootLabel);
    if (violations.length > 0) {
        throw new Error(`COMPARATIVE_FORBIDDEN_OUTPUT_KEY:${violations[0]}`);
    }
    return value;
}

export function finalizeOutput(value) {
    assertNoForbiddenKeys(value);
    withinBytes(value);
    return deepFreeze(value);
}
