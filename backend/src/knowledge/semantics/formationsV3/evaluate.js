// Formation V3 evaluator: structural applicability plus evidence. No meaning, polarity, grade or score is produced.
// APPLIES needs source-bound evidence, a MATCH condition, no unresolved decisive operand, no exclusion, no unresolved
// qualifier, agreeing readings and conventions, and no live Rule E peer. Rule E is resolved only through resolveRuleE.
import { evaluateRule } from '../../../engine/ruleEngine.js';
import { formulaByName, resolveRuntime } from '../../../data/formulaV1.mjs';
import { classifyApplicability } from '../interpretationV3/applicability.js';
import { resolveRuleE } from '../interpretationV3/peers.js';
import { formationChartRecord } from './chartFacts.js';
import { evaluateFormationTree } from './leaves.js';
import { M, U, mergeConventionOutcomes, mergeReadings, capBySource } from './status.js';
import {
    FORMATION_DEFINITIONS_V1, FORMATION_CONVENTIONS_V1, FORMATION_RELATIONS_V1,
    validateFormationDefinition, validateFormationConvention, validateFormationRelation, conventionIdsOf
} from './definitions.js';
import { normalizeEvidence } from './sources.js'; import { TRUSTED_FORMATION_DEFINITIONS, TRUSTED_FORMATION_CONVENTIONS, TRUSTED_FORMATION_RELATIONS } from './catalogV1.js';

const freeze = x => { if (x && typeof x === 'object' && !Object.isFrozen(x)) { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const uniq = list => [...new Set(list)];
const dedupe = rows => { const seen = new Set(); return rows.filter(row => { const k = JSON.stringify(row); return seen.has(k) ? false : (seen.add(k), true); }); };
const MAX_ASSIGNMENTS = 16;
const SYNTHETIC = 'synthetic_test_fixture';

const v1Definitions = new Map(TRUSTED_FORMATION_DEFINITIONS.map(def => [def.definitionId, def])); // V1 plus the P3 catalog
const v1Set = new Set([...TRUSTED_FORMATION_DEFINITIONS, ...TRUSTED_FORMATION_CONVENTIONS, ...TRUSTED_FORMATION_RELATIONS]);
const validated = new WeakSet();
for (const def of TRUSTED_FORMATION_DEFINITIONS) {
    const check = validateFormationDefinition(def, { conventions: TRUSTED_FORMATION_CONVENTIONS });
    if (!check.valid) throw Error(`FORMATION_DEFINITION_V1_INVALID:${def.definitionId}:${JSON.stringify(check.errors)}`);
    validated.add(def);
}

// ---------- pools ----------
function overrideOk(list, allowV1) {
    return list === undefined || (Array.isArray(list) && list.every(item => (allowV1 && v1Set.has(item)) || item?.usage === SYNTHETIC));
}

/** Overrides are test seams for synthetic fixtures only; they can never replace or approve anything in the V1 data. */
function resolvePools({ definitions, conventions, relations }) {
    if (!overrideOk(definitions, true) || !overrideOk(conventions, true) || !overrideOk(relations, true)) return { error: 'DEFINITION_INVALID' };
    const defs = new Map(v1Definitions), conv = new Map(TRUSTED_FORMATION_CONVENTIONS.map(c => [c.id, c])), rels = new Map(TRUSTED_FORMATION_RELATIONS.map(r => [r.relationId, r]));
    for (const def of definitions ?? []) {
        if (v1Set.has(def)) continue;
        if (defs.has(def.definitionId)) return { error: 'DEFINITION_INVALID' };
        defs.set(def.definitionId, def);
    }
    for (const convention of conventions ?? []) {
        if (v1Set.has(convention)) continue;
        if (!validateFormationConvention(convention).valid || conv.has(convention.id)) return { error: 'DEFINITION_INVALID' };
        conv.set(convention.id, convention);
    }
    for (const relation of relations ?? []) {
        if (v1Set.has(relation)) continue;
        if (rels.has(relation.relationId)) return { error: 'DEFINITION_INVALID' };
        rels.set(relation.relationId, relation);
    }
    return { defs, conv, rels };
}

function definitionValid(def, conv) {
    // Only the frozen V1 objects are cached; anything else is revalidated on every call (nested fields of a shallow-frozen object can change).
    if (validated.has(def)) return true;
    return validateFormationDefinition(def, { conventions: conv }).valid;
}

// ---------- result construction ----------
function blank(definitionId, formationId, status, reasonCodes, usage = null) {
    return {
        definitionId, formationId: formationId ?? null, usage, status, intrinsicResult: status, reasonCodes, matchedAnchors: [], readings: [],
        conventions: { decisive: [], nonDecisive: [], unapproved: [] }, alternativeChecks: [], matchedFacts: [], missingFacts: [], blockedOperands: [],
        evidence: null, grades: [], unencodedClauses: [], formulaParity: null, peers: [], interpretationAllowed: false
    };
}
const notEvaluable = (definitionId, formationId, code, usage = null) => ({ result: freeze(blank(definitionId, formationId, 'NOT_EVALUABLE', [code], usage)), matchedAnchors: [], possibleUnresolved: [] });

function assignmentsFor(ids, conv) {
    let rows = [{}];
    for (const id of ids) {
        const alternatives = conv.get(id)?.alternatives ?? [];
        rows = rows.flatMap(row => alternatives.map(alt => ({ ...row, [id]: alt })));
        if (rows.length > MAX_ASSIGNMENTS) return null;
    }
    return rows;
}

const scoped = (readingId, side, rows) => rows.map(row => ({ ...row, leafPath: `${readingId}/${side}${row.leafPath}` }));
const codesOf = (...lists) => uniq(lists.flat().map(row => row.reasonCode).filter(Boolean));

function evaluateRow(reading, qualifiers, chartData, assignment) {
    const condition = evaluateFormationTree(reading.condition, chartData, assignment);
    const exclusion = reading.exclusion ? evaluateFormationTree(reading.exclusion, chartData, assignment) : null;
    const base = classifyApplicability(condition.status, exclusion ? exclusion.status : null, false);
    const consulted = base === 'APPLIES' || base === 'UNRESOLVED';
    const qualified = qualifiers.map(q => {
        if (!consulted) return { qualifierId: q.qualifierId, effect: q.effect, status: 'NOT_CONSULTED', tree: null };
        const tree = evaluateFormationTree(q.tree, chartData, assignment);
        return { qualifierId: q.qualifierId, effect: q.effect, status: tree.status, tree };
    });
    const qualifierCodes = [];
    if (qualified.some(q => q.status === U)) qualifierCodes.push('QUALIFIER_UNRESOLVED');
    if (qualified.some(q => q.status === M)) qualifierCodes.push('QUALIFIER_EFFECT_REQUIRES_D2');
    let outcome = base;
    if (consulted && qualifierCodes.length) outcome = 'UNRESOLVED';
    // Decisive-position operands only: an N condition silences the exclusion and qualifiers; a non-positive base silences qualifiers.
    const keepExclusion = exclusion && condition.status !== 'NO_MATCH';
    const qualTrees = qualified.filter(q => q.tree);
    const missing = [...condition.missing, ...(keepExclusion ? exclusion.missing : []), ...qualTrees.flatMap(q => q.tree.missing)];
    const blocked = [...condition.blocked, ...(keepExclusion ? exclusion.blocked : []), ...qualTrees.flatMap(q => q.tree.blocked)];
    const reasonCodes = [];
    if (outcome === 'DOES_NOT_APPLY') reasonCodes.push('CONDITION_NOT_MET');
    if (outcome === 'EXCLUDED') reasonCodes.push('BREAKING_CONDITION_MET');
    if (outcome === 'UNRESOLVED') reasonCodes.push(...codesOf(missing, blocked), ...qualifierCodes);
    return { assignment, outcome, condition, exclusion, qualified, missing, blocked, reasonCodes: uniq(reasonCodes) };
}

function evaluateReading(definition, reading, chartData, conv) {
    const ids = [...new Set([reading.condition, reading.exclusion, ...definition.qualifiers.map(q => q.tree)].flatMap(tree => [...conventionIdsOf(tree)]))].sort();
    const assignments = assignmentsFor(ids, conv);
    if (!assignments) return null;
    const rows = assignments.map(assignment => evaluateRow(reading, definition.qualifiers, chartData, assignment));
    const merged = mergeConventionOutcomes(rows.map(row => ({ assignment: row.assignment, outcome: row.outcome })), conv);
    const target = merged.status === 'APPLIES_UNDER_CONVENTION' ? 'APPLIES' : merged.status;
    const matching = rows.filter(row => row.outcome === target);
    const conditionStatuses = uniq(rows.map(row => row.condition.status));
    const first = rows[0];
    const status = conditionStatuses.length === 1 ? conditionStatuses[0] : 'UNRESOLVED';
    return {
        merged, rows, matching,
        reasonCodes: uniq([...merged.reasonCodes, ...matching.flatMap(row => row.reasonCodes)]),
        reading: {
            readingId: reading.readingId,
            condition: { status, trace: first.condition.trace, conventionDependent: conditionStatuses.length > 1 },
            exclusion: first.exclusion ? { status: uniq(rows.map(row => row.exclusion.status)).length === 1 ? first.exclusion.status : 'UNRESOLVED', trace: first.exclusion.trace } : null,
            qualifiers: first.qualified.map((q, i) => ({ qualifierId: q.qualifierId, effect: q.effect,
                status: uniq(rows.map(row => row.qualified[i].status)).length === 1 ? q.status : 'UNRESOLVED' })),
            outcome: merged.status
        },
        matchedAnchors: uniq(rows.filter(row => row.condition.status === M).flatMap(row => row.condition.anchors.matched)),
        possibleUnresolved: uniq(rows.flatMap(row => [...row.condition.anchors.anyUnresolved, ...(row.exclusion ? row.exclusion.anchors.anyUnresolved : [])]))
    };
}

function formulaParity(definition, chart) {
    if (!definition.formulaRef || definition.usage === SYNTHETIC) return null;
    const runtime = resolveRuntime(formulaByName(definition.formulaRef.combination), definition.formulaRef.profile);
    if (!runtime.evaluable) return null;
    return { combination: definition.formulaRef.combination, profile: definition.formulaRef.profile, evaluateRuleHit: Boolean(evaluateRule(chart, runtime.rule)) };
}

function intrinsic(definition, record, evidenceRaw, conv) {
    const chartData = { chart: record.chart, known: record.known, markersKnown: record.markersKnown === true };
    const evidence = normalizeEvidence(definition, evidenceRaw);
    const parts = definition.readings.map(reading => evaluateReading(definition, reading, chartData, conv));
    if (parts.includes(null)) return notEvaluable(definition.definitionId, definition.formationId, 'CONVENTION_RESOURCE_LIMIT');
    const readingMerge = mergeReadings(parts.map(part => part.merged.status), definition.readingRelation);
    const cap = capBySource(readingMerge.status, evidence.state, definition.usage);
    // A variant_of definition with an open conflict is UNRESOLVED whatever its geometry says (negatives included); the held
    // structural status is disclosed beside it, never used. The hold is read from the pooled definition, never from a caller.
    const conflictOpen = Boolean(definition.conflictHold) && definition.conflictHold.decided !== true;
    const status = conflictOpen ? 'UNRESOLVED' : cap.status;
    const readingCodes = parts.filter(part => part.merged.status === cap.status || part.merged.status === 'UNRESOLVED').flatMap(part => part.reasonCodes);
    const reasonCodes = uniq([...readingMerge.reasonCodes, ...readingCodes, ...cap.reasonCodes, ...(conflictOpen ? [`VARIANT_CONFLICT_OPEN:${definition.conflictHold.conflictId}`] : [])]);
    const matchedAnchors = uniq(parts.flatMap(part => part.matchedAnchors)).filter(a => definition.anchors.includes(a));
    // Every unresolved leaf counts, whatever its parent decided; a targetless unresolved leaf ('*') could concern any anchor.
    const raw = uniq(parts.flatMap(part => part.possibleUnresolved));
    const possibleUnresolved = raw.includes('*') ? [...definition.anchors] : raw.filter(a => definition.anchors.includes(a));
    const rowsOf = list => parts.flatMap((part, i) => part.matching.flatMap(row => list(row, definition.readings[i].readingId)));
    const result = {
        definitionId: definition.definitionId, formationId: definition.formationId, usage: definition.usage, status, intrinsicResult: status, reasonCodes, matchedAnchors,
        readings: parts.map(part => part.reading),
        conventions: {
            decisive: uniq(parts.flatMap(part => part.merged.decisive)).sort(),
            nonDecisive: uniq(parts.flatMap(part => part.merged.nonDecisive)).filter(id => !parts.some(part => part.merged.decisive.includes(id))).sort(),
            unapproved: uniq(parts.flatMap(part => part.merged.unapproved)).sort()
        },
        alternativeChecks: parts.flatMap((part, i) => part.rows.length > 1
            ? part.rows.map(row => ({ readingId: definition.readings[i].readingId, assignment: { ...row.assignment }, outcome: row.outcome })) : []),
        matchedFacts: dedupe(rowsOf((row, id) => scoped(id, 'condition', row.condition.matched))),
        missingFacts: dedupe(rowsOf((row, id) => [...scoped(id, 'condition', row.condition.missing),
            ...(row.exclusion ? scoped(id, 'exclusion', row.exclusion.missing) : []), ...row.qualified.filter(q => q.tree).flatMap(q => scoped(id, `qualifier:${q.qualifierId}`, q.tree.missing))])),
        blockedOperands: dedupe(rowsOf((row, id) => [...scoped(id, 'condition', row.condition.blocked),
            ...(row.exclusion ? scoped(id, 'exclusion', row.exclusion.blocked) : []), ...row.qualified.filter(q => q.tree).flatMap(q => scoped(id, `qualifier:${q.qualifierId}`, q.tree.blocked))])),
        evidence: { researchId: evidence.researchId, sourceId: evidence.sourceId, editionId: evidence.editionId, locator: evidence.locator,
            passageDigest: evidence.passageDigest, digestVerified: evidence.digestVerified, literalFound: evidence.literalFound, state: evidence.state, limitations: [...evidence.limitations, ...(definition.limitations ?? [])] },
        grades: definition.grades.map(g => ({ gradeId: g.gradeId, evidenceRef: g.evidenceRef, status: g.status, blockers: [...g.blockers] })),
        unencodedClauses: definition.unencodedClauses.map(c => ({ clause: c.text, classification: c.classification, gating: c.gating })),
        formulaParity: formulaParity(definition, record.chart), peers: [], interpretationAllowed: false,
        ...(conflictOpen ? { variantHold: { variantOf: definition.variantOf, conflictId: definition.conflictHold.conflictId, heldStructuralStatus: cap.status, attribution: { ...definition.attribution } } } : {})
    };
    return { result, matchedAnchors, possibleUnresolved };
}

const referencedConventions = def => [...new Set([...def.readings.flatMap(r => [r.condition, r.exclusion]), ...def.qualifiers.map(q => q.tree)].flatMap(tree => [...conventionIdsOf(tree)]))];

// ---------- Rule E ----------
// DISJOINT relaxation: V3 evaluateV3Batch fails a whole batch with RELATION_ANCHOR_MISMATCH when peers sit on different function
// palaces. M5 instead keeps such a peer silent, but only when both sides are fully decided: every unresolved leaf (whatever its
// parent decided) counts as a possible anchor, and anything not fully decided is UNKNOWN, which is live. This is an M5
// extension beyond V3, not a V3 behaviour.
function sideDecided(side) {
    if (side.result.intrinsicResult === 'NOT_EVALUABLE') return false;
    if (side.possibleUnresolved.length) return false;
    return !(side.result.intrinsicResult === 'UNRESOLVED' && side.matchedAnchors.length === 0);
}

function anchorCheck(relation, own, peer, ownIsLeft) {
    if (!peer) return 'UNKNOWN';
    const left = ownIsLeft ? own : peer, right = ownIsLeft ? peer : own;
    if (relation.scope === 'CROSS_PALACE') {
        if (left.matchedAnchors.includes(relation.anchorPair.left) && right.matchedAnchors.includes(relation.anchorPair.right)) return 'SHARED';
    } else if (own.matchedAnchors.some(a => peer.matchedAnchors.includes(a))) return 'SHARED';
    return sideDecided(own) && sideDecided(peer) ? 'DISJOINT' : 'UNKNOWN';
}

const LIVE_RESULTS = new Set(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'UNRESOLVED']);

function applyRuleE(id, entry, relations, byId) {
    const peers = [];
    for (const relation of relations) {
        if (relation.left !== id && relation.right !== id) continue;
        const ownIsLeft = relation.left === id, peerId = ownIsLeft ? relation.right : relation.left;
        const peerEntry = byId.get(peerId) ?? null;
        const result = peerEntry ? peerEntry.result.intrinsicResult : 'UNRESOLVED';
        const check = anchorCheck(relation, entry, peerEntry, ownIsLeft);
        peers.push({
            relationId: relation.relationId, definitionId: peerId, result,
            availability: peerEntry ? 'BATCH_MEMBER' : 'MISSING_ENCODING_OR_BATCH_MEMBER',
            live: relation.peerEffect === 'LIVE_PEER' && LIVE_RESULTS.has(result) && check !== 'DISJOINT',
            peerEffect: relation.peerEffect, relationStatus: relation.relationStatus, scope: relation.scope, anchorCheck: check
        });
    }
    const status = resolveRuleE(entry.result.intrinsicResult, peers.map(p => ({ result: p.result, peerEffect: p.live ? 'LIVE_PEER' : 'NONE' })));
    const contested = status === 'CONTESTED' && entry.result.intrinsicResult !== 'CONTESTED';
    return freeze({ ...entry.result, status, reasonCodes: contested ? uniq([...entry.result.reasonCodes, 'RULE_E_LIVE_PEER']) : entry.result.reasonCodes, peers });
}

// ---------- public API ----------
function batchFailure(code, detail) { return Object.freeze({ valid: false, errors: Object.freeze([Object.freeze({ code, detail })]), results: Object.freeze([]) }); }

export function evaluateFormationBatch(definitionIds, chartHandle, { sources = new Map(), definitions, conventions, relations } = {}) {
    if (!Array.isArray(definitionIds) || definitionIds.length < 1 || definitionIds.length > 64 || definitionIds.some(id => typeof id !== 'string')) return batchFailure('BATCH_SIZE', null);
    if (new Set(definitionIds).size !== definitionIds.length) return batchFailure('DUPLICATE_DEFINITION', null);
    const pools = resolvePools({ definitions, conventions, relations });
    const record = formationChartRecord(chartHandle);
    const all = code => Object.freeze({ valid: true, errors: Object.freeze([]), results: Object.freeze(definitionIds.map(id => notEvaluable(id, pools.defs?.get(id)?.formationId, code).result)) });
    if (pools.error) return all(pools.error);
    if (!record) return all('UNPREPARED_CHART');
    if (!record.valid) return all(record.errors[0]?.code ?? 'UNPREPARED_CHART');
    const { defs, conv, rels } = pools;
    const ids = new Set(defs.keys());
    const relationList = [...rels.values()].filter(r => definitionIds.includes(r.left) || definitionIds.includes(r.right));
    for (const relation of relationList) {
        const check = validateFormationRelation(relation, ids);
        if (!check.valid) return Object.freeze({ valid: false, errors: Object.freeze(check.errors.map(e => Object.freeze({ ...e, relationId: relation.relationId }))), results: Object.freeze([]) });
    }
    const byId = new Map();
    for (const id of definitionIds) {
        const def = defs.get(id);
        if (!def) byId.set(id, notEvaluable(id, null, 'UNKNOWN_DEFINITION'));
        else if (!definitionValid(def, conv)) byId.set(id, notEvaluable(id, def.formationId, 'DEFINITION_INVALID', def.usage));
        else if (def.usage !== SYNTHETIC && referencedConventions(def).some(cid => !v1Set.has(conv.get(cid)))) byId.set(id, notEvaluable(id, def.formationId, 'DEFINITION_INVALID', def.usage));
        else byId.set(id, intrinsic(def, record, typeof sources?.get === 'function' ? sources.get(id) : undefined, conv));
    }
    const results = definitionIds.map(id => byId.get(id).result.status === 'NOT_EVALUABLE'
        ? byId.get(id).result : applyRuleE(id, byId.get(id), relationList, byId));
    return Object.freeze({ valid: true, errors: Object.freeze([]), results: Object.freeze(results) });
}

export function evaluateFormation(definitionId, chartHandle, options = {}) {
    const batch = evaluateFormationBatch([definitionId], chartHandle, options);
    return batch.valid ? batch.results[0] : notEvaluable(String(definitionId), null, batch.errors[0].code).result;
}

export { FORMATION_DEFINITIONS_V1, FORMATION_CONVENTIONS_V1, FORMATION_RELATIONS_V1 };
