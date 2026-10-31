// PURE per-claim attribution (C3). Every structural status is copied from the successor claim; this file only binds
// identity, mappings, peers, disputes, conventions, authority axes and provenance BY REFERENCE. No evaluation, no I/O,
// no statement text. A structural positive never sets semantic support, editorial approval, release permission or interpretation.
import {fail, freeze, compare, sortedUnique} from './bounds.js';
import {capStructural} from '../unifiedEvidence/peerContext.js';

export {classifyStructuralStatus, capStructural, bindPeerContexts, DISPUTE_RELATION_CLASSES, EVIDENCE_CLASSES, STRUCTURAL_STATUSES} from '../unifiedEvidence/peerContext.js';

// Successor namespace -> subject key prefix (lowercase, accepted by the V1 peer-context key rule), unified layer and identity kind.
export const NAMESPACES = freeze({
    M3_P2_V1: {prefix: 'm3', layer: 'M3', kind: 'STAR_UNIT'},
    LEGACY_P2_V1: {prefix: 'legacy', layer: 'M6_LEGACY', kind: 'STAR_UNIT'},
    LEGACY_NATAL_V1: {prefix: 'natal', layer: 'M6_LEGACY', kind: 'NATAL_RELATION'},
    LEGACY_FORMATION_V1: {prefix: 'legacyformation', layer: 'M6_LEGACY', kind: 'FORMATION'},
    M5_DEFINITION_V1: {prefix: 'm5', layer: 'M5', kind: 'FORMATION'},
    M3_ARCHIVE_V1: {prefix: 'archive', layer: 'M3_ARCHIVE', kind: 'ARCHIVE_UNIT'}});
export const LAYERS = Object.freeze(['M3', 'M3_ARCHIVE', 'M5', 'M6_LEGACY']);
export const PEER_SCOPES = freeze({M3_P2_V1: 'M3_RULE_E', M5_DEFINITION_V1: 'M5_REGISTERED_FORMATIONS',
    LEGACY_P2_V1: 'M6_LEGACY_LIBRARY', LEGACY_NATAL_V1: 'M6_LEGACY_LIBRARY', LEGACY_FORMATION_V1: 'M6_LEGACY_LIBRARY', M3_ARCHIVE_V1: 'NONE'});

export const namespaceInfo = namespace => Object.hasOwn(NAMESPACES, namespace) ? NAMESPACES[namespace] : fail('UNIFIED_V2_UNKNOWN_NAMESPACE');
export const subjectKeyOf = (namespace, canonicalId) => `${namespaceInfo(namespace).prefix}:${canonicalId}`;

const str = x => typeof x === 'string' ? x : null;
const int = x => Number.isInteger(x) ? x : null;
const idOf = x => typeof x === 'string' ? x : String(x?.id ?? x?.conventionId ?? 'UNSPECIFIED');

/** Identity metadata only (never interpretive text): where a statement lives and under which hash. One normaliser for all layers. */
export function normPassage(s) {
    const l = s?.locator !== null && typeof s?.locator === 'object' ? s.locator : {};
    return {sourceId: str(s?.sourceId), editionId: str(s?.editionId), file: str(s?.file ?? s?.path ?? l.file ?? s?.spanFile),
        startLine: int(s?.startLine ?? l.startLine), endLine: int(s?.endLine ?? l.endLine),
        hash: str(s?.hash ?? s?.lfSha256 ?? l.hash), hashMethod: str(s?.hashMethod ?? l.hashMethod),
        locator: typeof s?.locator === 'string' ? s.locator : null, passageDigest: str(s?.passageDigest), decisionFile: str(s?.decisionFile),
        role: str(s?.role), metadataDigest: str(s?.metadataDigest)};
}

/** Structural axis of one claim. A capped positive is UNKNOWN_CAPPED; no axis here ever implies meaning. */
export function structuralAxis(status, capApplied = false) {
    if (capApplied) return 'UNKNOWN_CAPPED';
    switch (status) {
        case 'APPLIES': return 'STRUCTURALLY_APPLICABLE';
        case 'APPLIES_UNDER_CONVENTION': return 'STRUCTURALLY_APPLICABLE_UNDER_CONVENTION';
        case 'DOES_NOT_APPLY': case 'EXCLUDED': return 'NOT_APPLICABLE';
        case 'UNRESOLVED': case 'NOT_EVALUABLE': return 'UNKNOWN';
        case 'CONTESTED': return 'CONTESTED';
        default: return fail('UNIFIED_V2_UNKNOWN_STATUS');
    }
}

/** Inactive D-2 hold: the cap only narrows the unified evidence class; the layer status is kept exactly. */
export function positiveCapOf({namespace, usage = null, readingRelation = null, disputedRelationIds = [], sourceBound, hasContradictions = false}) {
    if (namespace === 'M5_DEFINITION_V1') {
        if (usage !== 'source_bound') return 'NEVER_POSITIVE_UNSOURCED';
        return readingRelation != null || disputedRelationIds.length ? 'NEVER_POSITIVE_DEFINITION_DISPUTED' : null;
    }
    if (namespace === 'LEGACY_FORMATION_V1') return !sourceBound ? 'NEVER_POSITIVE_UNSOURCED' : hasContradictions ? 'NEVER_POSITIVE_DEFINITION_DISPUTED' : null;
    return null;
}

/** Declared dependencies of all layers in one shape. Approval state is only known where the layer reports it. */
export function normConventions(deps) {
    const row = (c, role, state) => ({id: idOf(c), role, side: str(c?.side), path: str(c?.path), state});
    let rows;
    if (Array.isArray(deps)) rows = deps.map(c => row(c, 'DECLARED', 'NOT_REPORTED_BY_LAYER'));
    else if (deps && typeof deps === 'object') {
        const unapproved = new Set((deps.unapproved ?? []).map(idOf));
        rows = [...(deps.decisive ?? []).map(c => row(c, 'DECISIVE', unapproved.has(idOf(c)) ? 'UNAPPROVED' : 'APPROVED')),
            ...(deps.nonDecisive ?? []).map(c => row(c, 'NON_DECISIVE', 'NOT_REQUIRED'))];
    } else rows = [];
    return rows.sort((a, b) => compare(`${a.role}|${a.id}|${a.side}|${a.path}`, `${b.role}|${b.id}|${b.side}|${b.path}`));
}

/** Disclosure only: statuses never change (D-4 inactive). Codes are sorted and unique. */
export function unknownProvenance({namespace, status, capApplied, positiveCap, peers, operands, conventions, completeness, sourceBound, identityConflict, mappingStatus, migrationStatus = 'NONE'}) {
    const codes = [];
    if (['UNRESOLVED', 'NOT_EVALUABLE', 'CONTESTED'].includes(status)) codes.push(`STATUS:${status}`);
    if (capApplied) codes.push(`D2_POSITIVE_CAP:${positiveCap}`);
    for (const p of peers) {
        if (p.binding === 'UNRESOLVED_MISSING_PEER') codes.push(`PEER_MISSING:${p.peerKey}`);
        if (['UNRESOLVED', 'NOT_EVALUABLE'].includes(p.peerResult)) codes.push(`PEER_UNKNOWN:${p.peerKey}`);
        if (p.peerResult === 'CONTESTED') codes.push(`PEER_CONTESTED:${p.peerKey}`);
    }
    if (operands?.missing.length) codes.push('OPERAND_MISSING');
    if (operands?.blocked.length) codes.push('OPERAND_BLOCKED');
    for (const c of conventions) if (c.state === 'UNAPPROVED') codes.push(`CONVENTION_UNAPPROVED:${c.id}`);
    if (completeness.includes('MISSING_CLAUSE')) codes.push('SOURCE_CLAUSE_MISSING');
    if (!sourceBound) codes.push('SOURCE_NOT_BOUND');
    if (identityConflict) codes.push('IDENTITY_CONFLICT');
    if (namespace === 'M3_ARCHIVE_V1') codes.push('ARCHIVE_NOT_EVALUABLE');
    if (mappingStatus === 'NOT_INTEGRATED') codes.push('MAPPING_NOT_INTEGRATED');
    if (migrationStatus === 'MIGRATION_UNRESOLVED') codes.push('MIGRATION_UNRESOLVED');
    return sortedUnique(codes);
}

/**
 * One C3 attribution claim. `c` is the successor claim; `x` carries what the caller derived by reference:
 *   {claimId, subjectKey, ids, positiveCap, disputes, peers, breaking, anchors, operands, mapping, migration}
 */
export function buildAttribution(c, x) {
    const info = namespaceInfo(c.identity.namespace), cap = capStructural(c.evaluationStatus, x.positiveCap), formation = c.identity.domain === 'FORMATION_DEFINITION';
    const conventions = normConventions(c.conventionDependencies), sourceBound = c.axes.SOURCE_BOUND === 'SOURCE_BOUND';
    return {claimId: x.claimId, subjectKey: x.subjectKey, layer: info.layer,
        identity: {domain: c.identity.domain, namespace: c.identity.namespace, canonicalId: c.identity.canonicalId},
        ids: x.ids, chartRevision: c.chartRevision, calculationRevision: c.calculationRevision, profileDigest: c.profileDigest,
        source: {sourceRevision: c.sourceRevision, sourceUnitDigest: c.sourceUnitDigest ?? null, passages: c.sourcePassages.map(normPassage),
            authentication: 'UNRESOLVED', rights: 'UNRESOLVED', binding: c.axes.SOURCE_BOUND, completeness: [...c.completeness]},
        conditions: {evidenceId: c.conditions.evidenceId, pointer: c.conditions.pointer, digest: c.conditions.digest},
        exclusions: {evidenceId: c.exclusions.evidenceId, pointer: c.exclusions.pointer, digest: c.exclusions.digest},
        structural: {status: c.evaluationStatus, evidenceClass: cap.evidenceClass, positiveCap: x.positiveCap, capApplied: cap.capApplied},
        peers: {scope: PEER_SCOPES[c.identity.namespace], dependencies: x.peers},
        disputes: x.disputes, conventions, breakingConditions: x.breaking, anchors: x.anchors, operands: x.operands,
        mapping: x.mapping, migration: x.migration, identityConflict: c.identityConflict === true,
        unknownProvenance: unknownProvenance({namespace: c.identity.namespace, status: c.evaluationStatus, capApplied: cap.capApplied, positiveCap: x.positiveCap,
            peers: x.peers, operands: x.operands, conventions, completeness: c.completeness, sourceBound, identityConflict: c.identityConflict === true, mappingStatus: x.mapping.status, migrationStatus: x.migration.status}),
        axes: {structuralApplicability: structuralAxis(c.evaluationStatus, cap.capApplied), semanticSupport: 'NOT_ESTABLISHED',
            editorialApproval: 'NOT_ESTABLISHED', releasePermission: 'NOT_AUTHORIZED'},
        authority: {sourceAuthentication: 'UNRESOLVED', interpretationAuthority: 'NONE',
            domainAuthority: {D2: formation ? 'HELD_NOT_ADOPTED' : 'NOT_APPLICABLE', D4: 'HELD_NOT_ADOPTED', D5: 'HELD_NOT_ADOPTED'},
            editorialReview: {state: 'NOT_BOUND', reviewId: null}, releaseAuthority: {state: 'NOT_BOUND', authorityId: null},
            publication: {status: 'WITHHELD', grant: null}},
        ineligibilityReasons: sortedUnique([...c.ineligibilityReasons, 'UNIFIED_V2_INTERPRETATION_NOT_AUTHORIZED']),
        interpretation: null, method: 'NONE'};
}
