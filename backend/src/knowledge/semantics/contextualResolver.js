// Contextual star resolver (internal only, not wired). Spec: docs/engineering/semantic-engine/L_CONTEXTUAL_RESOLVER.md
//
// For one normalized chart it evaluates three candidate sources and groups them per palace x star:
//   CONTEXTUAL        the contextual star profile b3-contextual-stars/v2 (contextualProfile.js, resolver leaves)
//   CLAIM             the 14 shipped claims; their gate is READ from the unchanged pipeline (interpretChart)
//   DOMAIN_CANDIDATE  the domain candidate profile entries, on the same shared core (CANDIDATE_CORE)
// Output per palace x star: matched / noMatch / excluded / unresolved / disabled ids; per candidate the per-leaf
// trace, evidence ids, fired exclusions and unresolved requirements; conflicts (mutual exclusion, opposite valence;
// explicit precedence only, otherwise REPORT_BOTH_WITH_CONFLICT); duplicates (same scope); eligibility, which is
// always WITHHELD. Each contextual candidate carries its research labels (classification, polarity,
// publicationRestriction, claimRef; null for claims and domain candidates); a publication restriction adds the
// eligibility reason PUBLICATION_RESTRICTED_<CODE>. The labels never change a result. An optional internal preview of
// editorial text is attached only when `preview: true`.
//
// UNRESOLVED is never MATCH. Nothing invokes an LLM. Nothing here is imported by the pipeline, eligibility,
// publicAnalysis, routes, app.js or server.js; there is no route. The gate is off unless `enabled` is an own
// enumerable data property exactly `true` (no getter, no Proxy, not inherited). Inputs are copied once as bounded
// plain data and never mutated; the result is deterministic and deep-frozen.
import { createHash } from 'node:crypto';
import { types } from 'node:util';
import interpretationClaims from '../../../../docs/knowledge/interpretation-claims.json' with { type: 'json' };
import formulaRules from '../../data/rulesV2.json' with { type: 'json' };
import { getStarById, resolveStar } from '../../engine/starCatalog.js';
import { PALACE_FUNCTION_ORDER } from '../../engine/palaceCatalog.js';
import { interpretChart } from '../../interpretation/pipeline.js';
import { evaluateSemanticCondition } from './condition.js';
import { CONTEXTUAL_LEAF_VERSION, chartContextOf } from './contextualLeaves.js';
import {
    CANDIDATE_CORE, DEFAULT_CONTEXTUAL_PROFILE, DOMAIN_SOURCE, evaluateContextualEntry, treeNodes, validateContextualProfile, withEnabledContextualEntries
} from './contextualProfile.js';
import { isPlainRecord, ownData, snapshotData } from './plainSnapshot.js';

const { deepFreeze, ownValue, sortedUnique, evaluateCandidateEntry, chartFactsReader, UNREADABLE } = CANDIDATE_CORE;
const DEFAULT_DOMAIN_PROFILE = DOMAIN_SOURCE.profile;

export const CONTEXTUAL_GATE = 'internal-contextual-resolver/v1';
export const CONTEXTUAL_RESOLVER_VERSION = 'contextual-resolver/v2';
export const SOURCES = Object.freeze(['CONTEXTUAL', 'CLAIM', 'DOMAIN_CANDIDATE']);
export const ELIGIBILITY = 'WITHHELD';
export const CONFLICT_MODES = Object.freeze(['EXPLICIT_PRECEDENCE', 'REPORT_BOTH_WITH_CONFLICT']);

const MATCH = 'MATCH';
const NO_MATCH = 'NO_MATCH';
const UNRESOLVED = 'UNRESOLVED';
const BASE_WITHHELD = Object.freeze(['INTERNAL_RESOLVER_ONLY', 'NO_PUBLICATION_OR_RELEASE_GRANT']);
const CHART_LIMITS = Object.freeze({ nodes: 60000, depth: 12, keys: 4096, string: 4096, allowUndefined: true });
const MAX_EDITORIAL = 4096;

// ---------------------------------------------------------------- anchors (palace x star placement of claims and domain candidates)

const starIdOfName = (name) => {
    const r = typeof name === 'string' ? resolveStar(name) : null;
    return r && r.status === 'known' && r.canonicalName === name ? r.starId : null;
};

/**
 * Stars a tree names positively on `palace` (not under `not`): runtime form (`star` / `stars` display names) or
 * semantic form (`starId` / `starIds`). Main stars when any are named, otherwise every named star.
 */
function anchorsOf(tree, palace) {
    const named = [];
    for (const { node: n, negated } of treeNodes(tree)) {
        if (negated || n.target !== palace || !['star_present', 'same_palace', 'host_stars'].includes(n.op)) continue;
        let ids = [];
        if (n.op === 'star_present') ids = [n.starId ?? starIdOfName(n.star)];
        else if (n.op === 'same_palace') ids = Array.isArray(n.starIds) ? n.starIds : (Array.isArray(n.stars) ? n.stars.map(starIdOfName) : []);
        else ids = Array.isArray(n.stars) ? n.stars : [];
        named.push(...ids.filter((id) => typeof id === 'string' && getStarById(id)));
    }
    const main = named.filter((id) => getStarById(id).category === 'chinh_tinh');
    return sortedUnique(main.length ? main : named);
}

/** Claims, with host palace and anchors, fixed at import. A claim the table cannot place throws (fail at import). */
const CLAIMS = Object.freeze(interpretationClaims.claims.map((c) => {
    const palace = c.relatedPalaces?.[0];
    let anchors = [];
    if (c.conditionTree) anchors = anchorsOf(c.conditionTree, palace);
    else if (c.formulaCatalogId) {
        const rule = formulaRules.find((r) => r.id === c.formulaCatalogId && r.target === palace);
        anchors = sortedUnique((rule?.samePalace || []).map(starIdOfName).filter(Boolean));
    }
    if (typeof palace !== 'string' || !PALACE_FUNCTION_ORDER.includes(palace) || anchors.length === 0) throw new Error(`contextual resolver: cannot place claim ${c.claimId}`);
    return Object.freeze({ claimId: c.claimId, palace, anchors: Object.freeze(anchors), internalIds: Object.freeze([c.claimId, ...(c.conditionIds || [])]) });
}));

/** The committed candidate sources (frozen), for reports and tests: the contextual profile, the claims as placed, the domain profile. */
export const CONTEXTUAL_SOURCES = Object.freeze({ contextual: DEFAULT_CONTEXTUAL_PROFILE, claims: CLAIMS, domain: DEFAULT_DOMAIN_PROFILE });

// ---------------------------------------------------------------- trace helpers

/** Node of a validated tree at an engine path ($, .items[i], .item). */
function nodeAt(tree, path) {
    let n = tree;
    const re = /\.items\[(\d+)\]|\.item/g;
    if (typeof path !== 'string' || !path.startsWith('$')) return null;
    let m;
    let consumed = 1;
    while ((m = re.exec(path)) !== null) {
        if (m.index !== consumed) return null;
        n = m[1] !== undefined ? n?.items?.[Number(m[1])] : n?.item;
        consumed = re.lastIndex;
    }
    return consumed === path.length ? n ?? null : null;
}

function partTrace(part) {
    if (!part) return null;
    return { status: part.status, leaves: part.evaluated.map((e) => ({ path: e.path, op: e.op, status: e.status })), details: (part.details || []).map((d) => ({ ...d })) };
}

function requirementsOf(part, tree, partName) {
    if (!part || part.status !== UNRESOLVED) return [];
    const details = new Map((part.details || []).map((d) => [d.path, d]));
    return part.unresolved.map((u) => {
        if (u.reason === 'UNSUPPORTED_OPERAND') {
            const operand = nodeAt(tree, u.path)?.operand ?? null;
            return { part: partName, path: u.path, operand, code: operand ? `${operand.toUpperCase()}_PLACEHOLDER` : 'UNSUPPORTED_OPERAND' };
        }
        if (u.reason === 'RESOLVER_UNRESOLVED') return { part: partName, path: u.path, operand: u.op, code: details.get(u.path)?.code ?? 'RESOLVER_UNRESOLVED' };
        if (u.reason === 'INSUFFICIENT_FACTS') return { part: partName, path: u.path, operand: 'chart', code: 'CHART_FACTS_MISSING' };
        return { part: partName, path: u.path, operand: u.op, code: u.reason };
    });
}

function firedExclusions(part, tree) {
    if (!part) return { fired: [], unresolved: [] };
    const at = new Map(part.evaluated.map((e) => [e.path, e.status]));
    const items = tree.op === 'or' ? tree.items.map((_, i) => `$.items[${i}]`) : ['$'];
    return { fired: items.filter((p) => at.get(p) === MATCH), unresolved: items.filter((p) => at.get(p) === UNRESOLVED) };
}

function withheld(source, result, extra = []) {
    const reasons = [...BASE_WITHHELD, ...extra];
    if (source === 'CONTEXTUAL') reasons.push('CONTEXTUAL_ENTRY_PROVISIONAL');
    if (source === 'CLAIM') reasons.push('CLAIM_RELEASE_WITHHELD');
    if (source === 'DOMAIN_CANDIDATE') reasons.push('DOMAIN_CANDIDATE_PROVISIONAL');
    if (result === UNRESOLVED) reasons.push('UNRESOLVED_FAIL_CLOSED');
    else if (result !== MATCH) reasons.push('NOT_MATCHED');
    return { status: ELIGIBILITY, reasons: sortedUnique(reasons) };
}

// ---------------------------------------------------------------- candidate records

/** The v2 research labels of a contextual entry (null for a claim or a domain candidate, which carry none). */
function labelsOf(entry) {
    if (!entry) return { classification: null, polarity: null, publicationRestriction: null, claimRef: null };
    const r = entry.publicationRestriction;
    return { classification: entry.classification, polarity: entry.polarity, publicationRestriction: r === null ? null : { code: r.code, note: r.note }, claimRef: entry.claimRef };
}

/** A publication restriction is a release-gate flag: it adds a WITHHELD reason and never changes the result. */
const restrictionReasons = (entry) => (entry && entry.publicationRestriction ? [`PUBLICATION_RESTRICTED_${entry.publicationRestriction.code}`] : []);

function profileRecord(source, entry, committedEnabled, core, placement, preview, editorial) {
    const requirements = core.result === 'UNRESOLVED'
        ? (core.reasons.includes('CHART_UNREADABLE') ? [{ part: 'chart', path: null, operand: 'chart', code: 'CHART_UNREADABLE' }]
            : core.reasons.includes(ANCHOR_NOT_PRESENT) ? [{ part: 'condition', path: '$', operand: 'anchor', code: ANCHOR_NOT_PRESENT }]
            : [...requirementsOf(core.parts.condition, entry.condition, 'condition'), ...requirementsOf(core.parts.exclusion, entry.exclusion, 'exclusion')])
        : [];
    const exclusions = entry.exclusion && core.parts.exclusion ? firedExclusions(core.parts.exclusion, entry.exclusion) : { fired: [], unresolved: [] };
    const record = {
        id: entry.entryId, source, palace: placement.palace, starIds: placement.starIds,
        scope: source === 'CONTEXTUAL' ? entry.scope : null,
        valence: source === 'CONTEXTUAL' ? entry.valence : 'UNSPECIFIED',
        ...labelsOf(source === 'CONTEXTUAL' ? entry : null),
        mutualExclusionGroup: source === 'CONTEXTUAL' ? entry.mutualExclusionGroup : null,
        precedence: source === 'CONTEXTUAL' ? entry.precedence : null,
        disputes: source === 'CONTEXTUAL' ? entry.disputes.map((d) => ({ code: d.code, against: d.against })) : [],
        committedEnabled,
        result: core.result, reasons: core.reasons,
        trace: { condition: partTrace(core.parts.condition), exclusion: partTrace(core.parts.exclusion) },
        exclusionsFired: exclusions.fired, exclusionsUnresolved: exclusions.unresolved,
        evidence: {
            internalIds: sortedUnique([entry.entryId, ...(source === 'DOMAIN_CANDIDATE' ? [entry.candidateId] : []), ...(source === 'CONTEXTUAL' && entry.editorialRef ? [entry.editorialRef] : [])]),
            locatorIds: entry.locators.map((_, k) => `${entry.entryId}#L${k}`)
        },
        unresolvedRequirements: requirements,
        eligibility: withheld(source, core.result, [...(committedEnabled ? [] : ['ENTRY_DISABLED_IN_PROFILE']), ...restrictionReasons(source === 'CONTEXTUAL' ? entry : null)])
    };
    if (preview && source === 'CONTEXTUAL') {
        const text = entry.editorialRef && Object.hasOwn(editorial, entry.editorialRef) ? editorial[entry.editorialRef] : null;
        record.preview = entry.editorialRef === null ? { editorialRef: null, status: 'NO_EDITORIAL_REF', text: null }
            : core.result !== MATCH ? { editorialRef: entry.editorialRef, status: 'NOT_MATCHED', text: null }
                : text === null ? { editorialRef: entry.editorialRef, status: 'EDITORIAL_UNAVAILABLE', text: null }
                    : { editorialRef: entry.editorialRef, status: 'INTERNAL_PREVIEW_NOT_RELEASED', text };
    }
    return record;
}

function claimRecord(claim, statements) {
    let result = UNRESOLVED;
    let reasons = ['CLAIM_GATE_UNAVAILABLE', 'FAIL_CLOSED'];
    let layers = null;
    const requirements = [];
    const host = Array.isArray(statements) ? statements.filter((s) => s && s.thanOverlay !== true && s.functionId === claim.palace) : [];
    const gates = host.length === 1 && Array.isArray(host[0].claimApplicability) ? host[0].claimApplicability.filter((g) => g && g.claimId === claim.claimId) : [];
    if (statements === UNREADABLE) {
        reasons = ['CHART_UNREADABLE', 'FAIL_CLOSED'];
        requirements.push({ part: 'chart', path: null, operand: 'chart', code: 'CHART_UNREADABLE' });
    } else if (gates.length === 1 && typeof gates[0].eligible === 'boolean' && Array.isArray(gates[0].reasons) && isPlainRecord(gates[0].layers)) {
        const g = gates[0];
        layers = { ...g.layers };
        const unresolved = g.layers.interpretationBinding !== 'verified' || g.layers.runtimeConditions === 'not_evaluated';
        if (g.eligible) { result = MATCH; reasons = ['CLAIM_ELIGIBLE']; }
        else if (unresolved) {
            result = UNRESOLVED;
            reasons = [...g.reasons.map((r) => `CLAIM_${String(r).toUpperCase()}`), 'FAIL_CLOSED'];
            if (g.layers.interpretationBinding !== 'verified') requirements.push({ part: 'claim', path: 'layers.interpretationBinding', operand: 'claim_binding', code: 'CLAIM_BINDING_UNVERIFIED' });
            if (g.layers.runtimeConditions === 'not_evaluated') requirements.push({ part: 'claim', path: 'layers.runtimeConditions', operand: 'runtime_conditions', code: 'CLAIM_CONDITIONS_NOT_EVALUATED' });
        } else { result = NO_MATCH; reasons = g.reasons.map((r) => `CLAIM_${String(r).toUpperCase()}`); }
    } else requirements.push({ part: 'claim', path: null, operand: 'claim_gate', code: 'CLAIM_GATE_UNAVAILABLE' });
    return {
        id: claim.claimId, source: 'CLAIM', palace: claim.palace, starIds: [...claim.anchors], scope: null, valence: 'UNSPECIFIED', ...labelsOf(null),
        mutualExclusionGroup: null, precedence: null, disputes: [], committedEnabled: true,
        result, reasons: sortedUnique(reasons),
        // The claim's gate comes from the unchanged pipeline; its trace is the gate result and the pipeline's layer states.
        trace: { condition: { status: result, leaves: [{ path: '$', op: 'claim_gate', status: result }], details: [], layers }, exclusion: null },
        exclusionsFired: [], exclusionsUnresolved: [],
        evidence: { internalIds: sortedUnique(claim.internalIds), locatorIds: [] },
        unresolvedRequirements: requirements,
        eligibility: withheld('CLAIM', result)
    };
}

// ---------------------------------------------------------------- per-context analysis

function resolution(candidates) {
    const p = candidates.map((c) => c.precedence);
    if (p.every((v) => Number.isInteger(v))) {
        const min = Math.min(...p);
        if (p.filter((v) => v === min).length === 1) {
            const winner = candidates[p.indexOf(min)].id;
            return { mode: 'EXPLICIT_PRECEDENCE', winner, suppressed: candidates.map((c) => c.id).filter((id) => id !== winner).sort() };
        }
    }
    return { mode: 'REPORT_BOTH_WITH_CONFLICT', winner: null, suppressed: [] };
}

const disputed = (a, b) => a.disputes.some((d) => d.against === b.id) || b.disputes.some((d) => d.against === a.id);
const declaredConflict = (a, b) => a.disputes.some((d) => d.code === 'SOURCE_CONFLICT' && d.against === b.id) || b.disputes.some((d) => d.code === 'SOURCE_CONFLICT' && d.against === a.id);
const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

function analyseContext(candidates) {
    const matched = candidates.filter((c) => c.result === MATCH);
    const conflicts = [];
    const groups = new Map();
    for (const c of matched) if (c.mutualExclusionGroup) groups.set(c.mutualExclusionGroup, [...(groups.get(c.mutualExclusionGroup) || []), c]);
    for (const [group, members] of [...groups.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))) {
        if (members.length < 2) continue;
        conflicts.push({ kind: 'MUTUAL_EXCLUSION', group, candidateIds: members.map((c) => c.id).sort(), explained: true, resolution: resolution(members) });
    }
    for (let i = 0; i < matched.length; i++) for (let j = i + 1; j < matched.length; j++) {
        const [a, b] = [matched[i], matched[j]];
        const opposite = (a.valence === 'FAVOURABLE' && b.valence === 'UNFAVOURABLE') || (a.valence === 'UNFAVOURABLE' && b.valence === 'FAVOURABLE');
        if (!opposite) continue;
        const sameGroup = a.mutualExclusionGroup !== null && a.mutualExclusionGroup === b.mutualExclusionGroup;
        if (sameGroup) continue; // already reported as a mutual-exclusion conflict
        conflicts.push({ kind: 'OPPOSITE_VALENCE', group: null, candidateIds: [a.id, b.id].sort(), explained: disputed(a, b), resolution: resolution([a, b]) });
    }
    // A declared SOURCE_CONFLICT dispute between two matched candidates is a conflict whatever their valence (a MIXED
    // or NEUTRAL entry never forms OPPOSITE_VALENCE), unless a mutual-exclusion or opposite-valence conflict already
    // covers the pair. Never a winner: the sources disagree and no precedence is invented.
    const covered = new Set();
    for (const k of conflicts) for (let i = 0; i < k.candidateIds.length; i++) for (let j = i + 1; j < k.candidateIds.length; j++) covered.add(pairKey(k.candidateIds[i], k.candidateIds[j]));
    for (let i = 0; i < matched.length; i++) for (let j = i + 1; j < matched.length; j++) {
        const [a, b] = [matched[i], matched[j]];
        if (!declaredConflict(a, b) || covered.has(pairKey(a.id, b.id))) continue;
        conflicts.push({ kind: 'DECLARED_DISPUTE', group: null, candidateIds: [a.id, b.id].sort(), explained: true, resolution: { mode: 'REPORT_BOTH_WITH_CONFLICT', winner: null, suppressed: [] } });
    }
    const byScope = new Map();
    for (const c of matched) if (c.scope) byScope.set(c.scope, [...(byScope.get(c.scope) || []), c.id]);
    const duplicates = [...byScope.entries()].filter(([, ids]) => ids.length > 1).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([scope, ids]) => ({ scope, candidateIds: ids.sort() }));
    return { conflicts, duplicates };
}

// ---------------------------------------------------------------- invariants and committed state

export const ANCHOR_NOT_PRESENT = 'ANCHOR_NOT_PRESENT';

/**
 * Invariant: a contextual MATCH requires star_present MATCH for its own (palace, star). The validator already requires
 * the anchor at the root or as a direct conjunct of a root `and`; this is the run-time guard behind it. A MATCH whose
 * star is not present is reported UNRESOLVED (ANCHOR_NOT_PRESENT, FAIL_CLOSED), never MATCH.
 */
export function applyAnchorInvariant(core, starPresent) {
    if (core.result !== MATCH || starPresent === MATCH) return core;
    return { ...core, result: UNRESOLVED, reasons: sortedUnique([...core.reasons, ANCHOR_NOT_PRESENT, 'FAIL_CLOSED']) };
}

/** Canonical form for the profile sha: object keys sorted at every level, entries sorted by entryId (array order inside an entry kept). */
function canonical(value) {
    if (Array.isArray(value)) return value.map(canonical);
    if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map((k) => [k, canonical(value[k])]));
    return value;
}
const canonicalSha = (profile) => {
    const c = canonical(profile);
    if (Array.isArray(c.entries)) c.entries.sort((a, b) => (a.entryId < b.entryId ? -1 : a.entryId > b.entryId ? 1 : 0));
    return createHash('sha256').update(JSON.stringify(c)).digest('hex');
};
/** Committed state by entry id: committedEnabled is read from here, never from a caller-supplied profile. */
const COMMITTED_ENABLED = Object.freeze({
    contextual: new Map(DEFAULT_CONTEXTUAL_PROFILE.entries.map((e) => [e.entryId, e.enabled === true])),
    domain: new Map(DEFAULT_DOMAIN_PROFILE.entries.map((e) => [e.entryId, e.enabled === true]))
});
const COMMITTED_SHA = Object.freeze({ contextual: canonicalSha(DEFAULT_CONTEXTUAL_PROFILE), domain: canonicalSha(DEFAULT_DOMAIN_PROFILE) });

/** Test seam (internal functions, frozen). Nothing here is reachable that the entry point does not use itself. */
export const CONTEXTUAL_RESOLVER_INTERNALS = Object.freeze({ claimRecord, applyAnchorInvariant, analyseContext });

// ---------------------------------------------------------------- options

function readOptions(options) {
    const errors = [];
    const preview = ownValue(options, 'preview') === true;
    const asIfEnabled = ownValue(options, 'asIfEnabled') === true;
    let contextual = DEFAULT_CONTEXTUAL_PROFILE;
    let domain = DEFAULT_DOMAIN_PROFILE;
    const overridden = { contextual: false, domain: false };
    const p = ownData(options, 'profiles');
    if (p.found) {
        if (!p.data || !isPlainRecord(p.value)) errors.push('profiles must be a plain data object');
        else {
            const extra = Reflect.ownKeys(p.value).filter((k) => k !== 'contextual' && k !== 'domain');
            if (extra.length) errors.push('profiles may only name contextual and domain');
            for (const [key, validate] of [['contextual', validateContextualProfile], ['domain', DOMAIN_SOURCE.validate]]) {
                const d = ownData(p.value, key);
                if (!d.found) continue;
                if (!d.data) { errors.push(`profiles.${key} must be a data property`); continue; }
                const v = validate(d.value);
                if (!v.ok) errors.push(...v.errors.map((e) => `profiles.${key}: ${e}`));
                else { overridden[key] = true; if (key === 'contextual') contextual = v.profile; else domain = v.profile; }
            }
        }
    }
    let editorial = {};
    const ed = ownData(options, 'editorial');
    if (ed.found) {
        const snap = ed.data ? snapshotData(ed.value, { nodes: 2048, depth: 2, string: MAX_EDITORIAL }) : { ok: false };
        if (!snap.ok || !isPlainRecord(snap.value) || !Object.values(snap.value).every((t) => typeof t === 'string' && t.length > 0)) errors.push('editorial must be a plain object of id -> non-empty text');
        else editorial = snap.value;
    }
    return { errors, preview, asIfEnabled, contextual, domain, editorial, overridden };
}

// ---------------------------------------------------------------- entry point

/** Source identity: `overridden` when the caller supplied the profile; profileSha256 is the sha256 of its canonical JSON (LF-free). */
function sourceInfo(profile, overridden, committedSha) {
    const sha = overridden ? canonicalSha(profile) : committedSha;
    return { profileId: profile.profileId, version: profile.version, entries: profile.entries.length, overridden, profileSha256: sha, matchesCommitted: sha === committedSha };
}

/**
 * @param {object} normalizedChart  normalizeChart() output (with lunarInfo for the natal stem)
 * @param {{ enabled: true, profiles?: { contextual?, domain? }, preview?: boolean, asIfEnabled?: boolean, editorial?: object }} options
 *   enabled     own enumerable data property exactly true, else { enabled: false, gate } and nothing is read
 *   profiles    replacement profiles, validated whole; any problem gives ok: false and no contexts
 *   asIfEnabled evaluate every profile entry as if enabled (engineering evidence, as the cohort reports do);
 *               otherwise a disabled entry is reported DISABLED and not evaluated. Eligibility stays WITHHELD.
 *   preview     attach the editorial text of MATCH contextual entries whose editorialRef is in `editorial`
 * @returns deep-frozen resolver result (see L_CONTEXTUAL_RESOLVER.md §4)
 */
export function resolveContextualInterpretation(normalizedChart, options = {}) {
    if (ownValue(options, 'enabled') !== true) return Object.freeze({ enabled: false, gate: CONTEXTUAL_GATE });
    const opts = readOptions(options);
    const out = {
        enabled: true, gate: CONTEXTUAL_GATE, version: CONTEXTUAL_RESOLVER_VERSION, leafVersion: CONTEXTUAL_LEAF_VERSION,
        ok: opts.errors.length === 0, errors: opts.errors,
        options: { asIfEnabled: opts.asIfEnabled, preview: opts.preview },
        sources: {
            contextual: sourceInfo(opts.contextual, opts.overridden.contextual, COMMITTED_SHA.contextual),
            claims: { count: CLAIMS.length },
            domain: sourceInfo(opts.domain, opts.overridden.domain, COMMITTED_SHA.domain)
        },
        chart: null,
        eligibility: { status: ELIGIBILITY, reasons: [...BASE_WITHHELD] },
        contexts: [],
        summary: null
    };
    if (!out.ok) return deepFreeze(out);

    // One bounded plain copy of the chart; everything below reads only the copy (a Proxy or accessor fails closed).
    let chart = UNREADABLE;
    if (!types.isProxy(normalizedChart)) {
        const snap = snapshotData(normalizedChart, CHART_LIMITS);
        if (snap.ok && isPlainRecord(snap.value)) chart = snap.value;
    }
    const factsOf = chart === UNREADABLE ? () => UNREADABLE : chartFactsReader(chart);
    const facts = factsOf();
    const context = chart === UNREADABLE ? chartContextOf(null) : chartContextOf(chart);
    out.chart = { readable: chart !== UNREADABLE, factsOk: facts !== UNREADABLE && facts.ok === true, birthStemStatus: context.stemStatus, nativeSexStatus: context.sexStatus };

    const contextualProfile = opts.asIfEnabled ? withEnabledContextualEntries(opts.contextual, opts.contextual.entries.map((e) => e.entryId)) : opts.contextual;
    const domainProfile = opts.asIfEnabled ? DOMAIN_SOURCE.withEnabled(opts.domain, opts.domain.entries.map((e) => e.entryId)) : opts.domain;
    const records = [];
    contextualProfile.entries.forEach((entry, k) => {
        const raw = evaluateContextualEntry(entry, factsOf, context);
        const present = raw.result === MATCH ? evaluateSemanticCondition({ op: 'star_present', target: entry.palaceRole, starId: entry.starId }, facts).status : null;
        const core = applyAnchorInvariant(raw, present);
        records.push(profileRecord('CONTEXTUAL', entry, COMMITTED_ENABLED.contextual.get(entry.entryId) === true, core, { palace: entry.palaceRole, starIds: [entry.starId] }, opts.preview, opts.editorial));
    });
    domainProfile.entries.forEach((entry) => {
        const core = evaluateCandidateEntry(entry, factsOf);
        records.push(profileRecord('DOMAIN_CANDIDATE', entry, COMMITTED_ENABLED.domain.get(entry.entryId) === true, core, { palace: entry.palace, starIds: anchorsOf(entry.condition, entry.palace) }, false, {}));
    });
    let statements = UNREADABLE;
    if (chart !== UNREADABLE) {
        try { const reading = interpretChart(chart); statements = reading && reading.ok === true && Array.isArray(reading.statements) ? reading.statements : null; } catch { statements = null; }
    }
    for (const claim of CLAIMS) records.push(claimRecord(claim, statements));

    // Group per palace x star (a candidate with several anchors appears under each).
    const contexts = new Map();
    for (const r of records) {
        for (const starId of r.starIds) {
            const key = `${r.palace}|${starId}`;
            if (!contexts.has(key)) contexts.set(key, { palace: r.palace, starId, candidates: [] });
            contexts.get(key).candidates.push(r);
        }
    }
    const rank = (c) => SOURCES.indexOf(c.source);
    const sorted = [...contexts.values()].sort((a, b) => (PALACE_FUNCTION_ORDER.indexOf(a.palace) - PALACE_FUNCTION_ORDER.indexOf(b.palace)) || (a.starId < b.starId ? -1 : a.starId > b.starId ? 1 : 0));
    const summary = { contexts: sorted.length, candidates: records.length, matched: 0, noMatch: 0, excluded: 0, unresolved: 0, disabled: 0, conflicts: 0, duplicates: 0 };
    for (const r of records) {
        if (r.result === MATCH) summary.matched++;
        else if (r.result === NO_MATCH) summary.noMatch++;
        else if (r.result === 'EXCLUDED') summary.excluded++;
        else if (r.result === UNRESOLVED) summary.unresolved++;
        else summary.disabled++;
    }
    out.contexts = sorted.map((ctx) => {
        const candidates = ctx.candidates.sort((a, b) => (rank(a) - rank(b)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
        const ids = (pred) => candidates.filter(pred).map((c) => c.id);
        const starPresent = facts === UNREADABLE ? UNRESOLVED : evaluateSemanticCondition({ op: 'star_present', target: ctx.palace, starId: ctx.starId }, facts).status;
        const { conflicts, duplicates } = analyseContext(candidates);
        summary.conflicts += conflicts.length;
        summary.duplicates += duplicates.length;
        const requirements = [];
        for (const c of candidates) for (const r of c.unresolvedRequirements) requirements.push({ candidateId: c.id, ...r });
        return {
            palace: ctx.palace, starId: ctx.starId, starPresent,
            matched: ids((c) => c.result === MATCH),
            noMatch: ids((c) => c.result === NO_MATCH || c.result === 'EXCLUDED'),
            excluded: ids((c) => c.result === 'EXCLUDED'),
            unresolved: ids((c) => c.result === UNRESOLVED),
            disabled: ids((c) => c.result === 'DISABLED'),
            candidates: candidates.map((c) => structuredClone(c)),
            conflicts, duplicates,
            unresolvedRequirements: requirements,
            eligibility: { status: ELIGIBILITY, reasons: [...BASE_WITHHELD] }
        };
    });
    out.summary = summary;
    return deepFreeze(out);
}
