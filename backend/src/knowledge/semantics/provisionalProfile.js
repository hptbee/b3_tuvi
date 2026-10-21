// Internal provisional editorial profile (not wired). Spec: docs/engineering/semantic-engine/J_PROVISIONAL_PROFILE.md
//
// Evaluates, for one normalized chart and every shipped claim, the current runtime eligibility (read by calling the
// unchanged pipeline, which calls claimEligibility) and a PROVISIONAL eligibility under the AI adjudication board's
// provisional profile (profiles/b3-provisional-editorial.v1.json). Each profile entry is one board decision and can be
// switched off on its own (`enabled`). The entries are treated as ACTIVE only inside this evaluation: they are fed
// to the qualifier engine as `inactive` qualifiers and only its hypothetical view is read, so nothing here can turn a
// qualifier into an approved one, and the result is a separate frozen object that is never merged into the default
// result. The profile status is PROVISIONAL_AI_BOARD: not a human, expert or owner approval and not a release grant.
//
// Nothing here is imported by the pipeline, eligibility, publicAnalysis, routes, app.js or server.js. The gate is off
// unless the caller passes an own data property `enabled: true`. No module state is written; inputs are never mutated.
// Output holds claim ids, decision ids and reason codes only: no birth input, chart payload, wording or locator.
import { types } from 'node:util';
import interpretationClaims from '../../../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import committedProfile from './profiles/b3-provisional-editorial.v1.json' with { type: 'json' };
import { interpretChart } from '../../interpretation/pipeline.js';
import { getStarById } from '../../engine/starCatalog.js';
import { evaluateSemanticCondition, factsForChart } from './condition.js';
import { applyQualifiers, validateQualifier } from './qualifiers.js';

export const PROVISIONAL_GATE = 'internal-provisional-profile/v1';
export const PROVISIONAL_STATUS = 'PROVISIONAL_AI_BOARD';
export const PROVISIONAL_PROFILE_ID = 'b3-provisional-editorial';
export const PROVISIONAL_PROFILE_VERSION = 'v1';
/**
 * EXCLUDES: a determinate match withholds the claim. WIDENS: an alternative predicate that can only add charts.
 * QUARANTINES: the claim is withheld on every chart (wording quarantine; no condition).
 */
export const ENTRY_EFFECTS = Object.freeze(['EXCLUDES', 'WIDENS', 'QUARANTINES']);
/** Record flags carried from entries (board record conditions on serving the claim, never a release state). */
export const WORDING_STATUSES = Object.freeze(['NEEDS_UPDATE_NAMES_DIA_KHONG_DIA_KIEP']);
export const DISCLOSURE_STATUSES = Object.freeze(['HOST_TAIL_EVALUATED_IN_PROFILE']);
export const QUARANTINE_REASON = 'WORDING_QUARANTINED';

const PROFILE_KEYS = ['profileId', 'version', 'status', 'authority', 'decisionsRef', 'entries'];
const ENTRY_KEYS = ['decisionId', 'claimId', 'readingId', 'kind', 'effect', 'precedence', 'condition', 'sourceProfile', 'sourceEdition',
    'confidence', 'reversalConditions', 'wordingStatus', 'disclosureStatus', 'enabled'];
const CONFIDENCE = /^(?:LOW|LOW-MEDIUM|MEDIUM|MEDIUM-HIGH|HIGH)(?: \([a-z ]{1,24}\))?$/;
const AUTHORITY_MARKER = 'PROVISIONAL INTERNAL EDITORIAL';
const DECISION_ID = /^B3-ADJ-v1-\d{3}$/;
const READING_ID = /^[A-Za-z0-9][A-Za-z0-9+._-]{0,63}$/;
const STAR_LEAVES = new Set(['star_present', 'star_absent']);
const TREE = Object.freeze({ nodes: 64, depth: 8, children: 8 });
const MAX_ENTRIES = 32;
const CONDITION_NOT_MET = 'conditions_not_met';
const MATCH = 'MATCH';
const UNRESOLVED = 'UNRESOLVED';
const CLAIMS = interpretationClaims.claims;

const plain = (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const isStr = (v) => typeof v === 'string' && v.trim().length > 0;
const exactKeys = (v, keys) => plain(v) && Object.keys(v).length === keys.length && keys.every((k) => Object.hasOwn(v, k));
const sortedUnique = (items) => [...new Set(items)].sort();

function deepFreeze(value) {
    if (value && typeof value === 'object') { Object.values(value).forEach(deepFreeze); Object.freeze(value); }
    return value;
}

/** Own enumerable data property; getters are never invoked. Proxies are refused. */
function ownValue(obj, key) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return undefined;
    const d = Object.getOwnPropertyDescriptor(obj, key);
    return d && d.enumerable && Object.hasOwn(d, 'value') ? d.value : undefined;
}

/**
 * Bounded plain-data copy. Rejects accessors, Proxies, symbols, holes, cycles, class instances, non-finite numbers
 * and prototype keys. Throws; the caller turns that into a fail-closed result.
 */
function snapshot(value, { nodes = 4096, depth = 24 } = {}) {
    let count = 0;
    const path = new Set();
    const copy = (v, level) => {
        if (++count > nodes || level > depth) throw new Error('limit');
        if (v === null || typeof v === 'boolean' || typeof v === 'string' || (typeof v === 'number' && Number.isFinite(v))) return v;
        if (typeof v !== 'object' || types.isProxy(v) || path.has(v)) throw new Error('invalid');
        const isArr = Array.isArray(v);
        if (!isArr && !plain(v)) throw new Error('invalid');
        if (Reflect.ownKeys(v).some((k) => typeof k !== 'string')) throw new Error('symbol');
        path.add(v);
        const descriptors = Object.getOwnPropertyDescriptors(v);
        const keys = Object.keys(descriptors).filter((k) => !(isArr && k === 'length'));
        if (isArr && (keys.length !== v.length || keys.some((k, i) => k !== String(i)))) throw new Error('sparse');
        const out = isArr ? [] : {};
        for (const key of keys) {
            const d = descriptors[key];
            if (!d.enumerable || !Object.hasOwn(d, 'value') || ['__proto__', 'constructor', 'prototype'].includes(key)) throw new Error('property');
            out[key] = copy(d.value, level + 1);
        }
        path.delete(v);
        return out;
    };
    return copy(value, 0);
}

/** Condition grammar of a profile entry: and/or/not over host-palace star leaves with explicit catalog star ids. */
function conditionProblems(node, host) {
    const problems = [];
    let nodes = 0;
    const visit = (n, at, depth) => {
        if (++nodes > TREE.nodes || depth > TREE.depth) { problems.push(`${at}: TREE_LIMIT`); return; }
        if (!plain(n) || typeof n.op !== 'string') { problems.push(`${at}: MALFORMED_NODE`); return; }
        if (n.op === 'and' || n.op === 'or') {
            if (!exactKeys(n, ['op', 'items']) || !Array.isArray(n.items) || n.items.length < 1 || n.items.length > TREE.children) { problems.push(`${at}: MALFORMED_NODE`); return; }
            n.items.forEach((item, i) => visit(item, `${at}.items[${i}]`, depth + 1));
            return;
        }
        if (n.op === 'not') {
            if (!exactKeys(n, ['op', 'item'])) { problems.push(`${at}: MALFORMED_NODE`); return; }
            visit(n.item, `${at}.item`, depth + 1);
            return;
        }
        if (!STAR_LEAVES.has(n.op)) { problems.push(`${at}: UNSUPPORTED_OPERATOR`); return; }
        if (!exactKeys(n, ['op', 'target', 'starId'])) { problems.push(`${at}: STAR_ID_NOT_EXPLICIT`); return; }
        if (n.target !== host) problems.push(`${at}: TARGET_NOT_HOST_PALACE`);
        if (typeof n.starId !== 'string' || !getStarById(n.starId)) problems.push(`${at}: UNKNOWN_STAR_ID`);
    };
    visit(node, '$', 1);
    return problems;
}

function claimById(id) {
    return typeof id === 'string' ? CLAIMS.find((c) => c.claimId === id) ?? null : null;
}

/** The qualifier the qualifier engine evaluates for an EXCLUDES entry (inactive: counted only in the hypothetical view). */
function qualifierOf(entry, claim) {
    return {
        id: entry.decisionId,
        kind: entry.kind,
        condition: entry.condition,
        activation: 'inactive',
        sourceRef: { sourceId: entry.sourceEdition.sourceId, locator: claim.section },
        ...(entry.precedence ? { precedence: entry.precedence } : {})
    };
}

function entryProblems(e, i, seen) {
    const at = `entries[${i}]`;
    if (!exactKeys(e, ENTRY_KEYS)) return [`${at}: keys must be exactly ${ENTRY_KEYS.join(',')}`];
    const out = [];
    if (typeof e.decisionId !== 'string' || !DECISION_ID.test(e.decisionId)) out.push(`${at}: decisionId must be B3-ADJ-v1-nnn`);
    else if (seen.has(e.decisionId)) out.push(`${at}: duplicate decisionId`);
    else seen.add(e.decisionId);
    const claim = claimById(e.claimId);
    if (!claim) { out.push(`${at}: unknown claimId`); return out; }
    if (claim.releasePermission !== 'withheld') out.push(`${at}: claim is not withheld (a provisional profile never touches a released claim)`);
    if (e.effect === 'QUARANTINES' ? e.readingId !== null : (typeof e.readingId !== 'string' || !READING_ID.test(e.readingId))) {
        out.push(`${at}: readingId required (null for QUARANTINES)`);
    }
    if (typeof e.enabled !== 'boolean') out.push(`${at}: enabled must be a boolean`);
    if (typeof e.confidence !== 'string' || !CONFIDENCE.test(e.confidence)) out.push(`${at}: confidence must be a board confidence label`);
    if (!isStr(e.reversalConditions) || e.reversalConditions.length > 1024) out.push(`${at}: reversalConditions required`);
    if (!(e.wordingStatus === null || WORDING_STATUSES.includes(e.wordingStatus))) out.push(`${at}: wordingStatus must be null or ${WORDING_STATUSES.join('|')}`);
    if (!(e.disclosureStatus === null || DISCLOSURE_STATUSES.includes(e.disclosureStatus))) out.push(`${at}: disclosureStatus must be null or ${DISCLOSURE_STATUSES.join('|')}`);
    if (e.wordingStatus !== null && e.effect !== 'WIDENS') out.push(`${at}: wordingStatus flags charts gained by a WIDENS entry only`);
    if (e.disclosureStatus !== null && e.effect !== 'EXCLUDES') out.push(`${at}: disclosureStatus belongs to an EXCLUDES entry only`);
    if (e.sourceProfile !== claim.sourceProfile) out.push(`${at}: sourceProfile must equal the claim's sourceProfile`);
    if (!exactKeys(e.sourceEdition, ['sourceId', 'editionId']) || e.sourceEdition.sourceId !== claim.sourceId || e.sourceEdition.editionId !== claim.editionId) {
        out.push(`${at}: sourceEdition must equal the claim's {sourceId, editionId}`);
    }
    const overrides = plain(e.precedence) && exactKeys(e.precedence, ['decision', 'sourceId']) && e.precedence.decision === 'ALTERNATIVE_OVERRIDES'
        && plain(e.sourceEdition) && e.precedence.sourceId === e.sourceEdition.sourceId;
    if (e.effect === 'EXCLUDES') {
        const ok = (e.kind === 'EXCLUSION' && e.precedence === null) || (e.kind === 'MANDATORY_CONDITION' && e.precedence === null)
            || (e.kind === 'ALTERNATIVE_CASE' && overrides);
        if (!ok) out.push(`${at}: EXCLUDES needs EXCLUSION or MANDATORY_CONDITION (precedence null) or ALTERNATIVE_CASE with source-scoped ALTERNATIVE_OVERRIDES`);
    } else if (e.effect === 'WIDENS') {
        if (e.kind !== 'ALTERNATIVE_CASE' || e.precedence !== null) out.push(`${at}: WIDENS needs ALTERNATIVE_CASE with precedence null`);
    } else if (e.effect === 'QUARANTINES') {
        if (e.kind !== 'EXCLUSION' || e.precedence !== null || e.condition !== null) out.push(`${at}: QUARANTINES needs EXCLUSION with precedence null and condition null`);
        return out;
    } else out.push(`${at}: effect must be one of ${ENTRY_EFFECTS.join('|')}`);
    const host = Array.isArray(claim.relatedPalaces) ? claim.relatedPalaces[0] : null;
    out.push(...conditionProblems(e.condition, host).map((p) => `${at}.condition${p.slice(1)}`));
    if (!out.length && e.effect === 'EXCLUDES') {
        const q = validateQualifier(qualifierOf(e, claim));
        if (!q.ok) out.push(...q.errors.map((m) => `${at}: ${m}`));
    }
    return out;
}

/**
 * Structural validation of a provisional profile. Returns { ok, errors, profile } where profile is a deep-frozen
 * plain-data copy (null when invalid). Any problem anywhere invalidates the whole profile.
 */
export function validateProvisionalProfile(raw) {
    let p;
    try { p = snapshot(raw); } catch { return { ok: false, errors: ['profile must be bounded plain data (no accessors, Proxies, holes, symbols or cycles)'], profile: null }; }
    const errors = [];
    if (!exactKeys(p, PROFILE_KEYS)) return { ok: false, errors: [`profile keys must be exactly ${PROFILE_KEYS.join(',')}`], profile: null };
    if (p.profileId !== PROVISIONAL_PROFILE_ID) errors.push(`profileId must be ${PROVISIONAL_PROFILE_ID}`);
    if (p.version !== PROVISIONAL_PROFILE_VERSION) errors.push(`version must be ${PROVISIONAL_PROFILE_VERSION}`);
    if (p.status !== PROVISIONAL_STATUS) errors.push(`status must be ${PROVISIONAL_STATUS} (a provisional profile is never approved)`);
    if (!isStr(p.authority) || !p.authority.includes(AUTHORITY_MARKER)) errors.push(`authority must state ${AUTHORITY_MARKER}`);
    if (!isStr(p.decisionsRef)) errors.push('decisionsRef required');
    if (!Array.isArray(p.entries) || p.entries.length < 1 || p.entries.length > MAX_ENTRIES) errors.push(`entries must be an array of 1..${MAX_ENTRIES}`);
    else {
        const seen = new Set();
        p.entries.forEach((e, i) => errors.push(...entryProblems(e, i, seen)));
    }
    return errors.length ? { ok: false, errors, profile: null } : { ok: true, errors: [], profile: deepFreeze(p) };
}

/** The committed profile, validated once and frozen. Throws at import if the committed file is invalid. */
export const DEFAULT_PROVISIONAL_PROFILE = (() => {
    const v = validateProvisionalProfile(committedProfile);
    if (!v.ok) throw new Error(`invalid committed provisional profile: ${v.errors.join('; ')}`);
    return v.profile;
})();

/** Plain copy of `profile` in which exactly the listed decisions are enabled (per-decision toggle). */
export function withEnabledDecisions(profile, decisionIds) {
    const ids = new Set(decisionIds);
    const copy = snapshot(profile);
    for (const e of copy.entries) e.enabled = ids.has(e.decisionId);
    return copy;
}

/** The legacy gate must be { eligible: boolean, reasons: string[] } with eligible === (reasons.length === 0). */
function legacyGate(raw) {
    if (!plain(raw)) return null;
    const eligible = ownValue(raw, 'eligible');
    const reasons = ownValue(raw, 'reasons');
    if (typeof eligible !== 'boolean' || !Array.isArray(reasons) || !reasons.every((r) => typeof r === 'string')) return null;
    if (eligible !== (reasons.length === 0)) return null;
    return { eligible, reasons: [...reasons] };
}

/** One unchanged interpretChart call; each claim's gate is read from its host palace statement (not the Thân overlay). */
function legacyGates(chart) {
    let reading;
    try { reading = interpretChart(chart); } catch { reading = null; }
    return (claim) => {
        const host = Array.isArray(claim.relatedPalaces) ? claim.relatedPalaces[0] : null;
        if (!reading?.ok || !Array.isArray(reading.statements) || !host) return null;
        const statement = reading.statements.find((s) => s?.functionId === host && !s.thanOverlay);
        const gates = (statement?.claimApplicability || []).filter((g) => g?.claimId === claim.claimId);
        return gates.length === 1 ? legacyGate(gates[0]) : null;
    };
}

/** One output record. Flags are set only on a provisionally eligible record, from the entries that shaped it. */
function makeRecord(claimId, defaultEligible, provisionalEligible, applied, reasons, flags = {}) {
    return {
        claimId, defaultEligible, provisionalEligible, appliedDecisions: sortedUnique(applied), reasons: sortedUnique(reasons),
        wordingStatus: provisionalEligible ? flags.wordingStatus ?? null : null,
        disclosureStatus: provisionalEligible ? flags.disclosureStatus ?? null : null
    };
}

function evaluateClaim(claim, gate, entries, factsOf) {
    const record = (defaultEligible, provisionalEligible, applied, reasons, flags) => makeRecord(claim.claimId, defaultEligible, provisionalEligible, applied, reasons, flags);
    // QUARANTINES dominates: the claim renders nothing in this profile on any chart; nothing else is evaluated.
    const quarantine = entries.filter((x) => x.effect === 'QUARANTINES').map((x) => x.decisionId);
    if (quarantine.length) return record(gate ? gate.eligible : null, false, quarantine, [QUARANTINE_REASON, ...(gate ? [] : ['LEGACY_GATE_UNAVAILABLE'])]);
    if (!gate) return record(null, false, [], ['LEGACY_GATE_UNAVAILABLE']);
    if (!entries.length) return record(gate.eligible, gate.eligible, [], []);
    const applied = [];
    const reasons = [];
    let eligible = gate.eligible;
    let failClosed = false;
    const flags = {};

    // WIDENS: an alternative predicate. It can only add a chart whose runtime gate failed on the condition layer
    // alone (every reason is conditions_not_met); it never overrides a non-condition gate or an unevaluated condition.
    const conditionOnly = gate.reasons.length > 0 && gate.reasons.every((r) => r === CONDITION_NOT_MET);
    for (const e of entries.filter((x) => x.effect === 'WIDENS')) {
        if (gate.eligible || !conditionOnly) continue;
        const r = evaluateSemanticCondition(e.condition, factsOf());
        if (r.status === MATCH) {
            eligible = true; applied.push(e.decisionId); reasons.push(`${e.decisionId}:WIDENED`);
            if (e.wordingStatus) flags.wordingStatus = e.wordingStatus;
        }
        else if (r.status === UNRESOLVED) { failClosed = true; reasons.push(`${e.decisionId}:UNRESOLVED`, ...r.reasons.map((c) => `${e.decisionId}:${c}`)); }
    }

    // EXCLUDES: qualifier engine, hypothetical view (the entries are inactive qualifiers, counted only here).
    const excluders = entries.filter((x) => x.effect === 'EXCLUDES');
    if (eligible && !failClosed && excluders.length) {
        const q = applyQualifiers('MATCH', excluders.map((e) => qualifierOf(e, claim)), factsOf(), {
            evaluate: (node, facts, ctx) => evaluateSemanticCondition(node, facts, ctx)
        });
        for (const r of q.reasons) if (r.view !== 'active') reasons.push(`${r.qualifierId ?? 'profile'}:${r.code}`);
        q.perQualifier.forEach((pq) => { if (pq.effect === 'EXCLUDES' || pq.effect === 'ALTERNATIVE_APPLIES') applied.push(pq.id); });
        if (q.hypotheticalApplicability === 'EXCLUDED') eligible = false;
        else if (q.hypotheticalApplicability !== 'APPLIES') failClosed = true;
        // The host tail was evaluated and did not withhold the claim: carry the entry's disclosure status.
        const disclosure = excluders.find((e) => e.disclosureStatus);
        if (disclosure) flags.disclosureStatus = disclosure.disclosureStatus;
    }
    if (failClosed) reasons.push('PROVISIONAL_UNRESOLVED_FAIL_CLOSED');
    return record(gate.eligible, eligible && !failClosed, applied, reasons, flags);
}

/**
 * Evaluate the provisional profile on one normalized chart.
 *
 * @param {object} normalizedChart  normalizeChart() output, as the pipeline receives it
 * @param {{ enabled?: boolean, profile?: object }} options
 *        enabled must be an own data property exactly `true`; otherwise nothing is read or evaluated.
 *        profile defaults to the committed profile; a supplied profile is validated and any problem fails closed
 *        (every claim provisionalEligible false, reason PROFILE_INVALID).
 * @returns deep-frozen { enabled: false, gate } | { enabled: true, gate, profileId, version, status, ok, errors,
 *          records: [{ claimId, defaultEligible, provisionalEligible, appliedDecisions, reasons, wordingStatus, disclosureStatus }] }
 */
export function evaluateProvisionalProfile(normalizedChart, options = {}) {
    if (ownValue(options, 'enabled') !== true) return Object.freeze({ enabled: false, gate: PROVISIONAL_GATE });
    let profile = DEFAULT_PROVISIONAL_PROFILE;
    const errors = [];
    const d = types.isProxy(options) ? null : Object.getOwnPropertyDescriptor(options, 'profile');
    if (types.isProxy(options)) errors.push('options must be plain data');
    else if (d) {
        if (!Object.hasOwn(d, 'value')) errors.push('profile must be a data property');
        else {
            const v = validateProvisionalProfile(d.value);
            if (v.ok) profile = v.profile; else errors.push(...v.errors);
        }
    }
    const out = {
        enabled: true, gate: PROVISIONAL_GATE, profileId: PROVISIONAL_PROFILE_ID, version: PROVISIONAL_PROFILE_VERSION, status: PROVISIONAL_STATUS,
        ok: errors.length === 0, errors, records: []
    };
    const gateOf = legacyGates(normalizedChart);
    let facts;
    const factsOf = () => { if (facts === undefined) facts = factsForChart(normalizedChart); return facts; };
    for (const claim of CLAIMS) {
        const gate = gateOf(claim);
        if (!out.ok) {
            out.records.push(makeRecord(claim.claimId, gate ? gate.eligible : null, false, [], ['PROFILE_INVALID']));
            continue;
        }
        const entries = profile.entries.filter((e) => e.enabled === true && e.claimId === claim.claimId);
        out.records.push(evaluateClaim(claim, gate, entries, factsOf));
    }
    return deepFreeze(out);
}
