// Internal domain candidate profile (not wired). Spec: docs/engineering/semantic-engine/K_DOMAIN_CANDIDATES.md
//
// Holds NEW internal candidate claims (profiles/b3-domain-candidates.v1.json), separate from the 14 shipped claims.
// Each entry is evaluated through the existing Semantic Engine V1 condition evaluator (factsForChart +
// evaluateSemanticCondition): there is no second interpretation engine. Result per entry: MATCH, EXCLUDED, NO_MATCH,
// UNRESOLVED (fail-closed) or DISABLED. A result is a candidate-matching fact for engineering evidence only; it is
// not an interpretation, a source approval or a release.
//
// Nothing here is imported by the pipeline, eligibility, publicAnalysis, routes, app.js or server.js. The gate is off
// unless the caller passes an own enumerable data property `enabled: true`. No module state is written; inputs are
// never mutated. Output holds entry ids, candidate ids, palace ids, results and reason codes only: no locator,
// wording, birth input or chart payload.
//
// The validation and evaluation machinery is exported as CANDIDATE_CORE so that a second internal profile kind
// (the contextual star profile, spec L_CONTEXTUAL_RESOLVER.md) runs on the same strict, fail-closed code instead of a copy. This
// profile's own behaviour, output and report are unchanged by that generalisation.
import { types } from 'node:util';
import committedProfile from './profiles/b3-domain-candidates.v1.json' with { type: 'json' };
import { getStarById } from '../../engine/starCatalog.js';
import { getPalaceById } from '../../engine/palaceCatalog.js';
import { LIMITS, validateInternalCondition } from '../conditional/contract.js';
import { evaluateSemanticCondition, factsForChart } from './condition.js';
import { isPlainRecord, ownData, snapshotData } from './plainSnapshot.js';

export const CANDIDATE_GATE = 'internal-domain-candidates/v1';
export const CANDIDATE_STATUS = 'PROVISIONAL_INTERNAL_CANDIDATE';
export const CANDIDATE_PROFILE_ID = 'b3-domain-candidates';
export const CANDIDATE_PROFILE_VERSION = 'v1';
export const RESULTS = Object.freeze(['MATCH', 'EXCLUDED', 'NO_MATCH', 'UNRESOLVED', 'DISABLED']);
export const UNRESOLVED_BEHAVIOUR = 'FAIL_CLOSED';

const PROFILE_KEYS = ['profileId', 'version', 'status', 'authority', 'researchRef', 'retiredEntryIds', 'entries'];
const ENTRY_KEYS = ['entryId', 'candidateId', 'palace', 'locators', 'sourceEdition', 'sourceProfile', 'confidence', 'boardVerdict', 'decisionCondition', 'sensitivity', 'condition', 'exclusion', 'intensifier',
    'unresolvedBehaviour', 'erratumRefs', 'cohortDelta', 'rollback', 'enabled'];
const LOCATOR_KEYS = ['file', 'entry', 'line', 'lfLineSha256', 'lineChars', 'role'];
const DELTA_KEYS = ['positives', 'exclusionHits', 'unresolved', 'net', 'overlapWithEligible', 'gain', 'intensifierHits'];
const SENSITIVITY_LEVELS = ['LOW', 'MEDIUM', 'HIGH'];
const SENSITIVITY_CODE = /^[A-Z][A-Z0-9_]{2,47}$/;
const ENTRY_ID = /^B3-DC-v1-\d{3}$/;
const CANDIDATE_ID = /^DE-P\d-\d{2}$/;
const ERRATUM_ID = /^E-\d{1,2}$/;
const CONFIDENCE = /^(?:LOW|LOW-MEDIUM|MEDIUM|MEDIUM-HIGH|HIGH)$/;
const LOCATOR_FILE = /^docs\/knowledge\/[A-Za-z0-9._\/-]+$/;
export const BOARD_VERDICTS = Object.freeze(['PROVISIONAL_SUPPORTED', 'PROVISIONAL_SUPPORTED_WITH_LIMITATIONS', 'CONTESTED', 'REJECTED', 'ABSTAIN_INSUFFICIENT_EVIDENCE']);
/** Verdicts that can never be enabled, not even in memory. */
export const NEVER_ENABLED_VERDICTS = Object.freeze(['REJECTED', 'ABSTAIN_INSUFFICIENT_EVIDENCE']);
const DECISION_CONDITIONS = ['CONDITIONAL_ON_BOARD_RATIFICATION'];
const HEX64 = /^[0-9a-f]{64}$/;
const AUTHORITY_MARKER = 'PROVISIONAL INTERNAL';
const MAX_ENTRIES = 64;
/** Profile bounds of the domain kind (and the default of any kind that names none): entries and snapshot data nodes. */
const DEFAULT_BOUNDS = Object.freeze({ entries: MAX_ENTRIES, nodes: 8192 });
const MAX_LOCATORS = 32;
const MAX_TEXT = 1024;
const MATCH = 'MATCH';
const NO_MATCH = 'NO_MATCH';

const plain = isPlainRecord;
const isStr = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= MAX_TEXT;
const isCount = (v) => Number.isInteger(v) && v >= 0;
const exactKeys = (v, keys) => plain(v) && Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
const sortedUnique = (items) => [...new Set(items)].sort();

function deepFreeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
    return value;
}

/** Own enumerable data property; getters are never invoked. Proxies are refused. */
function ownValue(obj, key) {
    const d = ownData(obj, key);
    return d.data && Object.prototype.propertyIsEnumerable.call(obj, key) ? d.value : undefined;
}

/** Bounded plain-data copy through the shared snapshot (rejects accessors, Proxies, symbols, holes, cycles, prototype keys). Throws. */
function snapshot(value, nodes = DEFAULT_BOUNDS.nodes) {
    const r = snapshotData(value, { nodes, depth: 24, string: 4096 });
    if (!r.ok) throw new Error('invalid');
    return r.value;
}

/**
 * Condition grammar: and/or/not over the Semantic Engine leaves and host_stars. Logic nodes and bounds are checked
 * here; every other leaf is validated by the engine's own contract (known function palace, catalog star ids).
 * `unresolved` placeholders are allowed (they evaluate UNRESOLVED, i.e. fail closed); unknown operators are not.
 *
 * `leaves` (shared core, see CANDIDATE_CORE): an optional Map op -> validator(node) => boolean for resolver leaves
 * that a profile kind registers through ctx.resolvers (condition.js core unchanged). The domain profile passes none,
 * so its grammar is exactly the one above. A registered op is accepted only when its validator returns true.
 */
function treeProblems(root, leaves = null) {
    const problems = [];
    let nodes = 0;
    const visit = (n, at, depth) => {
        if (++nodes > LIMITS.nodes || depth > LIMITS.depth) { problems.push(`${at}: TREE_LIMIT`); return; }
        if (!plain(n) || typeof n.op !== 'string') { problems.push(`${at}: MALFORMED_NODE`); return; }
        if (leaves !== null && leaves.has(n.op)) {
            let ok = false;
            try { ok = leaves.get(n.op)(n) === true; } catch { ok = false; }
            if (!ok) problems.push(`${at}: INVALID_LEAF`);
            return;
        }
        if (n.op === 'and' || n.op === 'or') {
            if (!exactKeys(n, ['op', 'items']) || !Array.isArray(n.items) || n.items.length < 1 || n.items.length > LIMITS.children) { problems.push(`${at}: MALFORMED_NODE`); return; }
            n.items.forEach((item, i) => visit(item, `${at}.items[${i}]`, depth + 1));
            return;
        }
        if (n.op === 'not') {
            if (!exactKeys(n, ['op', 'item'])) { problems.push(`${at}: MALFORMED_NODE`); return; }
            visit(n.item, `${at}.item`, depth + 1);
            return;
        }
        if (n.op === 'host_stars') {
            const ok = exactKeys(n, ['op', 'target', 'stars', 'mode']) && getPalaceById(n.target)?.kind === 'function' && ['includes', 'exact'].includes(n.mode)
                && Array.isArray(n.stars) && n.stars.length <= 14 && (n.mode === 'exact' || n.stars.length >= 1) && new Set(n.stars).size === n.stars.length
                && n.stars.every((id) => typeof id === 'string' && getStarById(id)?.category === 'chinh_tinh');
            if (!ok) problems.push(`${at}: INVALID_LEAF`);
            return;
        }
        const checked = validateInternalCondition({
            schemaVersion: 'b3.internal-condition/1', conditionId: 'candidate-leaf',
            profile: { sourceId: 'semantic-condition', editionId: 'v1', schoolId: null }, evidenceRefs: [], expression: n
        });
        if (!checked.ok) problems.push(`${at}: INVALID_LEAF`);
        else if (checked.unsupported.some((u) => !u.startsWith('UNRESOLVED_'))) problems.push(`${at}: UNKNOWN_OPERATOR`);
    };
    visit(root, '$', 1);
    return problems;
}

function locatorProblems(l, at) {
    if (!exactKeys(l, LOCATOR_KEYS)) return [`${at}: keys must be exactly ${LOCATOR_KEYS.join(',')}`];
    const out = [];
    if (!isStr(l.file) || !LOCATOR_FILE.test(l.file) || l.file.split('/').some((s) => s === '.' || s === '..' || s === '')) out.push(`${at}: file must be a relative path under docs/knowledge/ without . or .. segments`);
    if (l.entry !== null && !isStr(l.entry)) out.push(`${at}: entry must be a string or null`);
    if (!Number.isInteger(l.line) || l.line < 1) out.push(`${at}: line must be a positive integer`);
    if (typeof l.lfLineSha256 !== 'string' || !HEX64.test(l.lfLineSha256)) out.push(`${at}: lfLineSha256 must be 64 lowercase hex`);
    if (!Number.isInteger(l.lineChars) || l.lineChars < 1) out.push(`${at}: lineChars must be a positive integer`);
    if (!isStr(l.role)) out.push(`${at}: role required`);
    return out;
}

function sensitivityProblems(s, at) {
    if (!exactKeys(s, ['level', 'codes']) || !SENSITIVITY_LEVELS.includes(s.level) || !Array.isArray(s.codes) || s.codes.length < 1 || s.codes.length > 8
        || !s.codes.every((c) => typeof c === 'string' && SENSITIVITY_CODE.test(c)) || new Set(s.codes).size !== s.codes.length) {
        return [`${at}: sensitivity must be {level: LOW|MEDIUM|HIGH, codes: 1..8 unique UPPER_CASE codes}`];
    }
    return [];
}

function entryProblems(e, i, seen, retired) {
    const at = `entries[${i}]`;
    if (!exactKeys(e, ENTRY_KEYS)) return [`${at}: keys must be exactly ${ENTRY_KEYS.join(',')}`];
    const out = [];
    if (typeof e.entryId !== 'string' || !ENTRY_ID.test(e.entryId)) out.push(`${at}: entryId must be B3-DC-v1-nnn`);
    else if (seen.has(e.entryId)) out.push(`${at}: duplicate entryId`);
    else if (retired.has(e.entryId)) out.push(`${at}: entryId is retired and can never be reused`);
    else seen.add(e.entryId);
    if (typeof e.candidateId !== 'string' || !CANDIDATE_ID.test(e.candidateId)) out.push(`${at}: candidateId must be DE-Pn-nn`);
    if (typeof e.palace !== 'string' || getPalaceById(e.palace)?.kind !== 'function') out.push(`${at}: palace must be a function palace id`);
    if (!Array.isArray(e.locators) || e.locators.length < 1 || e.locators.length > MAX_LOCATORS) out.push(`${at}: locators must be 1..${MAX_LOCATORS}`);
    else e.locators.forEach((l, k) => out.push(...locatorProblems(l, `${at}.locators[${k}]`)));
    if (!exactKeys(e.sourceEdition, ['sourceId', 'editionId']) || !isStr(e.sourceEdition.sourceId) || !isStr(e.sourceEdition.editionId)) out.push(`${at}: sourceEdition must be {sourceId, editionId}`);
    if (!isStr(e.sourceProfile)) out.push(`${at}: sourceProfile required`);
    if (typeof e.confidence !== 'string' || !CONFIDENCE.test(e.confidence)) out.push(`${at}: confidence must be LOW, LOW-MEDIUM, MEDIUM, MEDIUM-HIGH or HIGH`);
    if (!BOARD_VERDICTS.includes(e.boardVerdict)) out.push(`${at}: boardVerdict must be one of ${BOARD_VERDICTS.join('|')}`);
    else if (NEVER_ENABLED_VERDICTS.includes(e.boardVerdict) && e.enabled !== false) out.push(`${at}: an entry with boardVerdict ${e.boardVerdict} can never be enabled`);
    if (!DECISION_CONDITIONS.includes(e.decisionCondition)) out.push(`${at}: decisionCondition must be ${DECISION_CONDITIONS.join('|')}`);
    out.push(...sensitivityProblems(e.sensitivity, at));
    out.push(...treeProblems(e.condition).map((p) => `${at}.condition${p.slice(1)}`));
    if (e.exclusion !== null) out.push(...treeProblems(e.exclusion).map((p) => `${at}.exclusion${p.slice(1)}`));
    if (e.intensifier !== null) out.push(...treeProblems(e.intensifier).map((p) => `${at}.intensifier${p.slice(1)}`));
    if (e.unresolvedBehaviour !== UNRESOLVED_BEHAVIOUR) out.push(`${at}: unresolvedBehaviour must be ${UNRESOLVED_BEHAVIOUR}`);
    if (!Array.isArray(e.erratumRefs) || e.erratumRefs.length > 8 || !e.erratumRefs.every((r) => typeof r === 'string' && ERRATUM_ID.test(r)) || new Set(e.erratumRefs).size !== e.erratumRefs.length) {
        out.push(`${at}: erratumRefs must be a list of E-n ids`);
    }
    const d = e.cohortDelta;
    if (!exactKeys(d, DELTA_KEYS) || !DELTA_KEYS.every((k) => isCount(d[k]))) out.push(`${at}: cohortDelta needs non-negative integers ${DELTA_KEYS.join(',')}`);
    else {
        if (d.net !== d.positives - d.exclusionHits - d.unresolved) out.push(`${at}: cohortDelta.net must equal positives - exclusionHits - unresolved`);
        if (d.intensifierHits > d.positives || (e.intensifier === null && d.intensifierHits !== 0)) out.push(`${at}: cohortDelta.intensifierHits must be 0 without an intensifier and at most positives`);
        if (d.overlapWithEligible + d.gain !== d.net) out.push(`${at}: cohortDelta.overlapWithEligible + gain must equal net`);
    }
    if (!isStr(e.rollback)) out.push(`${at}: rollback required`);
    if (typeof e.enabled !== 'boolean') out.push(`${at}: enabled must be a boolean`);
    return out;
}

/**
 * Structural validation of a candidate profile. Returns { ok, errors, profile } where profile is a deep-frozen
 * plain-data copy (null when invalid). Any problem anywhere invalidates the whole profile.
 */
export function validateCandidateProfile(raw) {
    return validateProfileWith(DOMAIN_KIND, raw);
}

/**
 * Shared core: whole-profile, fail-closed validation of one profile kind. A kind names its profile keys, identity,
 * status, entry-id pattern and an entry validator `entryProblems(entry, index, seen, retired, profile)`; everything
 * else (bounded snapshot, authority wording, retired ids, entry bound, deep freeze) is common. Extra profile keys
 * beyond the common seven are checked by the kind's optional `profileProblems(profile)`. A kind may name its own
 * `bounds` { entries, nodes }; without it the domain bounds (64 entries, 8,192 data nodes) apply. The per-tree bounds
 * (contract LIMITS) are the same for every kind.
 */
function validateProfileWith(kind, raw) {
    const bounds = kind.bounds ?? DEFAULT_BOUNDS;
    let p;
    try { p = snapshot(raw, bounds.nodes); } catch { return { ok: false, errors: ['profile must be bounded plain data (no accessors, Proxies, holes, symbols or cycles)'], profile: null }; }
    if (!exactKeys(p, kind.profileKeys)) return { ok: false, errors: [`profile keys must be exactly ${kind.profileKeys.join(',')}`], profile: null };
    const errors = [];
    if (p.profileId !== kind.profileId) errors.push(`profileId must be ${kind.profileId}`);
    if (p.version !== kind.version) errors.push(`version must be ${kind.version}`);
    if (p.status !== kind.status) errors.push(`status must be ${kind.status} (a ${kind.noun} profile is never approved)`);
    if (!isStr(p.authority) || !p.authority.includes(AUTHORITY_MARKER) || !/not\b[^.]*\bapproval/i.test(p.authority) || !/publication or release grant/i.test(p.authority)) {
        errors.push(`authority must state ${AUTHORITY_MARKER}, that it is not an approval and that it is not a publication or release grant`);
    }
    if (!isStr(p.researchRef)) errors.push('researchRef required');
    if (kind.profileProblems) errors.push(...kind.profileProblems(p));
    const retired = new Set();
    if (!Array.isArray(p.retiredEntryIds) || p.retiredEntryIds.length > bounds.entries || !p.retiredEntryIds.every((id) => typeof id === 'string' && kind.entryId.test(id)) || new Set(p.retiredEntryIds).size !== p.retiredEntryIds.length) {
        errors.push(`retiredEntryIds must be a unique list of ${kind.entryIdLabel} ids`);
    } else p.retiredEntryIds.forEach((id) => retired.add(id));
    if (!Array.isArray(p.entries) || p.entries.length > bounds.entries) errors.push(`entries must be an array of 0..${bounds.entries}`);
    else {
        const seen = new Set();
        p.entries.forEach((e, i) => errors.push(...kind.entryProblems(e, i, seen, retired, p)));
    }
    return errors.length ? { ok: false, errors, profile: null } : { ok: true, errors: [], profile: deepFreeze(p) };
}

const DOMAIN_KIND = Object.freeze({
    profileKeys: PROFILE_KEYS, profileId: CANDIDATE_PROFILE_ID, version: CANDIDATE_PROFILE_VERSION, status: CANDIDATE_STATUS, noun: 'candidate',
    entryId: ENTRY_ID, entryIdLabel: 'B3-DC-v1-nnn', entryProblems
});

/** Validates a committed profile and requires every entry to default to enabled false. Throws otherwise. */
export function assertCommittedProfile(raw) {
    const v = validateCandidateProfile(raw);
    if (!v.ok) throw new Error(`invalid committed candidate profile: ${v.errors.join('; ')}`);
    if (v.profile.entries.some((e) => e.enabled !== false)) throw new Error('invalid committed candidate profile: every entry must default to enabled false');
    return v.profile;
}

/** The committed profile, validated once and frozen. Throws at import if invalid or if any entry is enabled. */
export const DEFAULT_CANDIDATE_PROFILE = assertCommittedProfile(committedProfile);

/** Plain copy of `profile` in which exactly the listed entries are enabled (per-entry toggle). */
export function withEnabledEntries(profile, entryIds) {
    const ids = new Set(entryIds);
    const copy = snapshot(profile);
    // A REJECTED or ABSTAIN entry is never enabled, even when listed (fail closed).
    for (const e of copy.entries) e.enabled = ids.has(e.entryId) && !NEVER_ENABLED_VERDICTS.includes(e.boardVerdict);
    return copy;
}

const UNREADABLE = Symbol('unreadable');

const defaultEvaluate = (tree, facts) => evaluateSemanticCondition(tree, facts);

/**
 * Shared core: the fail-closed entry semantics (K §3) for any profile kind. `evaluate(tree, facts, part)` defaults to
 * the plain Semantic Engine call; a kind that registers resolver leaves passes a wrapper that supplies ctx.resolvers.
 * `entry.intensifier` is optional (a kind without that field never evaluates one). Returns
 * { result, reasons (sorted, unique), parts: { condition, exclusion, intensifier } } where each part is the engine
 * result object (or null when that part was not evaluated). Never throws for a valid entry.
 */
function evaluateCandidateEntry(entry, factsOf, evaluate = defaultEvaluate) {
    const parts = { condition: null, exclusion: null, intensifier: null };
    const done = (result, reasons) => ({ result, reasons: sortedUnique(reasons), parts });
    if (entry.enabled !== true) return done('DISABLED', ['ENTRY_DISABLED']);
    const facts = factsOf();
    if (facts === UNREADABLE) return done('UNRESOLVED', ['CHART_UNREADABLE', 'FAIL_CLOSED']);
    const c = parts.condition = evaluate(entry.condition, facts, 'condition');
    if (c.status === NO_MATCH) return done('NO_MATCH', ['CONDITION_NOT_MET']);
    if (c.status !== MATCH) return done('UNRESOLVED', ['CONDITION_UNRESOLVED', ...c.reasons.map((r) => `CONDITION_${r}`), 'FAIL_CLOSED']);
    const intensifier = Object.hasOwn(entry, 'intensifier') ? entry.intensifier : null;
    const matched = (reasons) => {
        // The optional intensifier is evaluated only on a MATCH; it adds a reason code and never changes the result.
        const hit = intensifier !== null && (parts.intensifier = evaluate(intensifier, facts, 'intensifier')).status === MATCH;
        return done('MATCH', hit ? [...reasons, 'INTENSIFIER_PRESENT'] : reasons);
    };
    if (entry.exclusion === null) return matched(['CONDITION_MET']);
    const x = parts.exclusion = evaluate(entry.exclusion, facts, 'exclusion');
    if (x.status === MATCH) return done('EXCLUDED', ['CONDITION_MET', 'EXCLUSION_MET']);
    if (x.status === NO_MATCH) return matched(['CONDITION_MET', 'EXCLUSION_NOT_MET']);
    return done('UNRESOLVED', ['CONDITION_MET', 'EXCLUSION_UNRESOLVED', ...x.reasons.map((r) => `EXCLUSION_${r}`), 'FAIL_CLOSED']);
}

function evaluateEntry(entry, factsOf) {
    const { result, reasons } = evaluateCandidateEntry(entry, factsOf);
    return { entryId: entry.entryId, candidateId: entry.candidateId, palace: entry.palace, result, reasons };
}

/**
 * Lazy, fail-closed facts reader for one chart: factsForChart once; a Proxy or a throwing getter yields UNREADABLE
 * (every enabled entry then becomes UNRESOLVED / CHART_UNREADABLE).
 */
function chartFactsReader(normalizedChart) {
    let facts;
    return () => {
        if (facts === undefined) {
            try { if (types.isProxy(normalizedChart)) throw new Error('proxy'); facts = factsForChart(normalizedChart); } catch { facts = UNREADABLE; }
        }
        return facts;
    };
}

/**
 * Shared, fail-closed candidate-profile machinery for other internal profile kinds (the contextual star profile,
 * docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md). Generalised from this module rather than duplicated:
 * the domain profile itself runs on exactly these functions. Frozen; holds functions and constants only.
 */
export const CANDIDATE_CORE = Object.freeze({
    snapshot, deepFreeze, ownValue, exactKeys, isStr, sortedUnique,
    treeProblems, locatorProblems, sensitivityProblems, validateProfileWith, evaluateCandidateEntry, chartFactsReader,
    UNREADABLE, MAX_ENTRIES, DEFAULT_BOUNDS, MAX_LOCATORS, CONFIDENCE, AUTHORITY_MARKER, UNRESOLVED_BEHAVIOUR, BOARD_VERDICTS, NEVER_ENABLED_VERDICTS
});

/**
 * Evaluate the candidate profile on one normalized chart.
 *
 * @param {object} normalizedChart  normalizeChart() output, as the pipeline receives it
 * @param {{ enabled?: boolean, profile?: object }} options
 *        enabled must be an own enumerable data property exactly `true`; otherwise nothing is read or evaluated.
 *        profile defaults to the committed profile; a supplied profile is validated and any problem fails closed
 *        (ok false, no entries).
 * @returns deep-frozen { enabled: false, gate } | { enabled: true, gate, profileId, version, status, authority, ok, errors,
 *          entries: [{ entryId, candidateId, palace, result, reasons }] }
 */
export function evaluateDomainCandidates(normalizedChart, options = {}) {
    if (ownValue(options, 'enabled') !== true) return Object.freeze({ enabled: false, gate: CANDIDATE_GATE });
    let profile = DEFAULT_CANDIDATE_PROFILE;
    const errors = [];
    const d = Object.getOwnPropertyDescriptor(options, 'profile');
    if (d) {
        if (!Object.hasOwn(d, 'value')) errors.push('profile must be a data property');
        else {
            const v = validateCandidateProfile(d.value);
            if (v.ok) profile = v.profile; else errors.push(...v.errors);
        }
    }
    const out = {
        enabled: true, gate: CANDIDATE_GATE, profileId: CANDIDATE_PROFILE_ID, version: CANDIDATE_PROFILE_VERSION, status: CANDIDATE_STATUS,
        authority: profile.authority, ok: errors.length === 0, errors, entries: [] };
    if (out.ok) {
        // A Proxy or a throwing getter in the chart must not escape: every enabled entry becomes UNRESOLVED.
        const factsOf = chartFactsReader(normalizedChart);
        out.entries = profile.entries.map((e) => evaluateEntry(e, factsOf));
    }
    return deepFreeze(out);
}
