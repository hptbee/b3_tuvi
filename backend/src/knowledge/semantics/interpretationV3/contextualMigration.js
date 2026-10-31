// Explicit offline contextual adapter. Other families need reviewed atomic statements, not guessed prose parsing.
import { createHash } from 'node:crypto';
import { annotateReviewedTree } from './reviewedPacket.js';
import { validateInterpretationUnit } from './validate.js';

const hash = value => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const reference = 'v3-domain-rulings-p1';
/** The per-unit reviewed packet slice the migration compiler validates against. Shared with the offline overlay verifier. */
export function migrationPacket(d, origin, row) {
    return { nodeOrigins: { units: [origin] }, conventions: d.conventions, relations: d.relations,
        specs: { sources: d.specs.sources }, migrationRegister: { rows: [row] } };
}
export function compileMigrationUnit(row, source, inputs) {
    if (row.family !== 'contextual') return { unit: null, validation: null,
        blockers: ['ATOMIC_STATEMENT_MAPPING_NOT_REVIEWED', ...(['star-library-v2', 'supporting-stars-v1'].includes(row.family)
            ? ['THEME_LEVEL_UNIT_IDENTITIES_AND_VALENCE_DOMAINS_UNMAPPED'] : ['CONDITION_NODE_ORIGINS_NOT_REVIEWED', 'ATOMIC_VALENCE_DOMAINS_UNMAPPED'])], unresolvedFields: [] };
    const d = inputs.documents;
    const origin = d.nodeOrigins.units.find(u => u.unit === row.unit);
    const packet = migrationPacket(d, origin, row);
    const blockers = [], unresolvedFields = ['statement.sourceStrength'];
    if (origin.nodes.some(n => n.conventions.includes('TREE-LIMIT') || n.withinConventions?.includes('TREE-LIMIT'))) blockers.push('ORIGINAL_FULL_TREE_UNAVAILABLE');
    if (!row.inProfile) blockers.push('SPEC_ONLY_NOT_EVALUABLE');
    if (origin.nodes.some(n => n.origin === 'RESEARCH_UNRESOLVED')) unresolvedFields.push('researchOperands');
    if (origin.nodes.some(n => n.origin === 'SCHOOL_RULE')) unresolvedFields.push('schoolDependencies');
    if ((row.disputes ?? []).length) unresolvedFields.push('sourceDisputes');
    if (origin.nodes.some(n => n.origin === 'PROJECT_CONVENTION')) unresolvedFields.push('projectConventions');
    const sources = [];
    for (const evidence of Object.values(origin.evidence)) {
        const description = d.specs.sources[evidence.source];
        if (!description?.sourceId || !description.editionId) {
            blockers.push(`SOURCE_EDITION_UNAVAILABLE:${evidence.source}`);
            continue;
        }
        sources.push({ sourceId: description.sourceId, editionId: description.editionId,
            locator: { file: description.path, startLine: evidence.startLine, endLine: evidence.endLine,
                hash: evidence.lfSha256, hashMethod: 'LF_SPAN_SHA256' },
            role: evidence.role, // Never promote context or a counter-witness to independent corroboration.
            witnessFamily: description.sourceId });
    }
    if (blockers.some(b => b.startsWith('SOURCE_EDITION_UNAVAILABLE:'))) return { unit: null, validation: null, blockers: [...new Set(blockers)], unresolvedFields };
    const condition = annotateReviewedTree(row.unit, 'condition', source.condition, packet);
    const exclusion = annotateReviewedTree(row.unit, 'exclusion', source.exclusion ?? null, packet);
    const unit = {
        schemaVersion: 'b3.interpretation-v3/2', unitId: row.unit, scope: row.v3Scope,
        anchors: { stars: [{ starId: row.anchors.host, role: 'host' }, ...row.anchors.coHosts.filter(id => id !== row.anchors.host).map(starId => ({ starId, role: 'co_host' }))],
            palace: { functionPalaceId: row.anchors.functionPalaceId } },
        binding: { school: { schoolId: row.binding.school, schoolStatus: 'RESEARCH_ONLY' }, sources, witnessIndependence: 'UNKNOWN' },
        statement: { valence: row.valence, domains: row.domains, sourceStrength: { wording: null, gloss: null },
            timing: source.statement.timing === 'DELAYED' ? 'PERIOD_BOUND' : source.statement.timing,
            ...(row.kinRole ? { kinRole: row.kinRole } : {}),
            nature: 'TRADITIONAL_SYMBOLIC', editorialRefs: [reference], limitations: (source.limitations ?? []).filter(l => !['not_a_verified_life_event', 'no_public_release'].includes(l)),
            onsetNote: source.statement.timing === 'DELAYED' ? (source.statement.meaningSummary ?? source.statement.timing) : null },
        condition, exclusion,
        relations: d.relations.relations.flatMap((r, i) => r.left === row.unit || r.right === row.unit ? [{ relationId: `REL-${String(i + 1).padStart(4, '0')}`,
            type: r.type, status: r.status, peerEffect: r.peerEffect, targetUnitId: r.left === row.unit ? r.right : r.left, decisionRef: reference }] : []),
        disputes: row.disputes.map(disputeId => ({ disputeId, registryRef: reference })),
        status: { sourceFidelity: 'NOT_REVIEWED', editorialRelease: { state: 'WITHHELD' }, traditionalValidation: 'NONE', sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
        provenance: { packetRef: 'docs/knowledge/research/contextual-stars-v2/SPECS.json', recordId: row.unit,
            contentDigest: hash({ row, source }), researchStatus: row.researchStatus, historicalRestriction: row.historicalRestriction,
            researchConfidence: source.entryDraft?.confidence ? [{ fieldPath: 'entryDraft.confidence', value: source.entryDraft.confidence }] : [], evidenceExplicitness: [],
            migration: { registerId: row.unit, sourceArchiveId: `archive:${row.unit}`, sourceDigest: hash(source), scopeRule: row.scopeRule,
                disposition: blockers.length ? 'BLOCKED_SOURCE_OR_DOMAIN' : 'MIGRATED_UNRESOLVED', blockers: [...new Set(blockers)], unresolvedFields,
                decisionRefs: ['M-D1', 'M-D4', 'M-D5', 'M-D8', 'M-D10', 'M-D12', 'M-D14'] } },
    };
    const registry = [...new Map(sources.map(s => [`${s.sourceId}|${s.editionId}`, { sourceId: s.sourceId, editionId: s.editionId, witnessFamily: s.witnessFamily }])).values()];
    const context = { sources: registry, schools: [unit.binding.school], reviewedPacket: packet };
    const validation = validateInterpretationUnit(unit, context);
    return { unit, validation, blockers: unit.provenance.migration.blockers, unresolvedFields };
}
