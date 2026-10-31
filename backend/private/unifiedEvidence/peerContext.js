// Pure, fail-closed helpers for the private unified evidence pipeline. No I/O, no evaluation.
import {isDeepStrictEqual} from 'node:util';
import {fail, hash, freeze} from './bounds.js';

export const STRUCTURAL_STATUSES = Object.freeze(['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'UNRESOLVED', 'NOT_EVALUABLE', 'DOES_NOT_APPLY', 'EXCLUDED']);
export const EVIDENCE_CLASSES = Object.freeze(['APPLICABLE', 'NOT_APPLICABLE', 'UNKNOWN', 'CONTESTED']);
const CLASS_OF = Object.freeze({
    APPLIES: 'APPLICABLE', APPLIES_UNDER_CONVENTION: 'APPLICABLE',
    DOES_NOT_APPLY: 'NOT_APPLICABLE', EXCLUDED: 'NOT_APPLICABLE',
    UNRESOLVED: 'UNKNOWN', NOT_EVALUABLE: 'UNKNOWN', CONTESTED: 'CONTESTED'});

/** Structural-knowledge class only. It is NOT favourable/adverse and carries no interpretation authority. */
export function classifyStructuralStatus(status) {
    if (typeof status !== 'string' || !Object.hasOwn(CLASS_OF, status)) fail('UNIFIED_UNKNOWN_STATUS');
    return CLASS_OF[status];
}

const KEY = /^[a-z0-9_]+:\S.*$/;
const isRecord = x => !!x && typeof x === 'object' && !Array.isArray(x);

/**
 * Pure validator for one peer context.
 *   identities: [{key, digest}]                                  (the same key may be declared by several layers)
 *   relations:  [{relationId, left, right, shape, chartRevision, sourceRevision}]
 * Rejects (throws): conflicting identity digests, conflicting relation shapes for one id, a relation bound to another
 * chart or source revision. A relation whose endpoint is not a known identity is RETAINED with status
 * UNRESOLVED_MISSING_PEER (never dropped, never negative). Identical duplicate declarations are deduplicated.
 */
export function bindPeerContexts({identities, relations, chartRevision, sourceRevision} = {}) {
    if (!Array.isArray(identities) || !Array.isArray(relations) || typeof chartRevision !== 'string' || typeof sourceRevision !== 'string') fail('UNIFIED_INVALID_PEER_CONTEXT');
    const known = new Map();
    for (const identity of identities) {
        if (!isRecord(identity) || typeof identity.key !== 'string' || !KEY.test(identity.key) || typeof identity.digest !== 'string') fail('UNIFIED_INVALID_PEER_CONTEXT');
        if (known.has(identity.key) && known.get(identity.key) !== identity.digest) fail('UNIFIED_IDENTITY_CONFLICT');
        known.set(identity.key, identity.digest);
    }
    const bound = new Map();
    for (const relation of relations) {
        if (!isRecord(relation) || typeof relation.relationId !== 'string' || typeof relation.left !== 'string' || typeof relation.right !== 'string') fail('UNIFIED_INVALID_PEER_CONTEXT');
        if (relation.chartRevision !== chartRevision || relation.sourceRevision !== sourceRevision) fail('UNIFIED_STALE_PEER_CONTEXT');
        const [left, right] = relation.left < relation.right ? [relation.left, relation.right] : [relation.right, relation.left];
        const shapeDigest = hash({left, right, shape: relation.shape ?? null});
        const prior = bound.get(relation.relationId);
        if (prior && prior.shapeDigest !== shapeDigest) fail('UNIFIED_RELATION_CONFLICT');
        if (prior) continue;
        const missing = [left, right].filter(key => !known.has(key));
        bound.set(relation.relationId, {relationId: relation.relationId, left, right, shapeDigest,
            status: missing.length ? 'UNRESOLVED_MISSING_PEER' : 'BOUND', missing});
    }
    return freeze({
        identities: [...known].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0).map(([key, digest]) => ({key, digest})),
        relations: [...bound.values()].sort((a, b) => a.relationId < b.relationId ? -1 : a.relationId > b.relationId ? 1 : 0),
        chartRevision, sourceRevision});
}

export const POSITIVE_CAPS = Object.freeze(['NEVER_POSITIVE_UNSOURCED', 'NEVER_POSITIVE_DEFINITION_DISPUTED']);
// Relation classes of formationsV3/definitions.js (RELATIONS). A class outside this explicit set is refused, never pattern-matched.
export const DISPUTE_RELATION_CLASSES = Object.freeze(['UNRESOLVED_SOURCE_DISAGREEMENT', 'GENUINE_CONTRADICTION']);

/**
 * D2 positive cap (inactive hold): a capped claim keeps its layer status untouched; only the unified evidence class is lowered
 * APPLICABLE -> UNKNOWN. A cap can never raise anything and never touches a negative or contested status.
 */
export function capStructural(status, positiveCap = null) {
    const raw = classifyStructuralStatus(status);
    if (positiveCap !== null && !POSITIVE_CAPS.includes(positiveCap)) fail('UNIFIED_UNKNOWN_CAP');
    const capped = positiveCap !== null && raw === 'APPLICABLE';
    return freeze({status, evidenceClass: capped ? 'UNKNOWN' : raw, capApplied: capped});
}

/**
 * Pure cross-layer chart agreement check. Every layer must describe exactly the committed chart revision and profile.
 *   layers: {m3:{chartHash, chartRef}, m5:{revision, conventionDigest, profile}, m6:{revision, conventionDigest, profile}}
 */
export function assertLayerChartAgreement(identity, layers) {
    if (!layers?.m3 || !layers.m5 || !layers.m6) fail('UNIFIED_CHART_REVISION_MISMATCH');
    if (layers.m3.chartHash !== identity.revision || layers.m5.revision !== identity.revision || layers.m6.revision !== identity.revision) fail('UNIFIED_CHART_REVISION_MISMATCH');
    for (const key of ['engineVersion', 'schoolId', 'calendarConvention']) if (layers.m3.chartRef?.[key] !== identity.profile[key]) fail('UNIFIED_PROFILE_MISMATCH');
    for (const layer of [layers.m5, layers.m6]) {
        if (layer.conventionDigest !== identity.conventionDigest || !isDeepStrictEqual(layer.profile, identity.profile)) fail('UNIFIED_PROFILE_MISMATCH');
    }
}
