// Additive reviewed-data validation only. No chart evaluation or publication authority.
import { validateReviewedTree, validateReviewedPacket } from './reviewedPacket.js';

const error = (path, code, message) => ({ path, code, message });
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const relationId = index => `REL-${String(index + 1).padStart(4, '0')}`;
const reference = 'v3-domain-rulings-p1';

export function reviewedUnitChecks(unit, packet, errors, { pins = true } = {}) {
    if (!packet || typeof packet !== 'object' || Array.isArray(packet)
        || !Array.isArray(packet.nodeOrigins?.units) || !Array.isArray(packet.conventions?.conventions)
        || !Array.isArray(packet.relations?.relations) || !packet.specs?.sources
        || !Array.isArray(packet.migrationRegister?.rows)) {
        errors.push(error('/context/reviewedPacket', 'INVALID_REGISTRY', 'Supply reviewed origin, convention, relation, source and migration-register records.'));
        return;
    }
    const rows = packet.migrationRegister.rows.filter(row => row?.unit === unit.unitId);
    if (rows.length !== 1 || rows[0].family !== 'contextual') {
        errors.push(error('/unitId', 'UNSUPPORTED_DOMAIN_MAPPING', 'The reviewed /2 placement adapter requires exactly one contextual migration-register row.'));
        return;
    }
    const row = rows[0];
    const integrity = validateReviewedPacket(packet, { pins });
    if (!integrity.valid) { errors.push(...integrity.errors); return; }
    const origin = packet.nodeOrigins.units.find(r => r.unit === unit.unitId);
    const expectedSources = Object.values(origin?.evidence ?? {}).map(e => {
        const source = packet.specs.sources[e.source];
        return { sourceId: source.sourceId, editionId: source.editionId, witnessFamily: source.sourceId, role: e.role,
            locator: { file: source.path, startLine: e.startLine, endLine: e.endLine, hash: e.lfSha256, hashMethod: 'LF_SPAN_SHA256' } };
    });
    const sourceKeys = values => values.map(s => JSON.stringify([s.sourceId, s.editionId, s.witnessFamily, s.role, s.locator.file, s.locator.startLine, s.locator.endLine, s.locator.hash, s.locator.hashMethod])).sort();
    if (!same(sourceKeys(unit.binding.sources), sourceKeys(expectedSources)) || unit.binding.witnessIndependence !== 'UNKNOWN') {
        errors.push(error('/binding/sources', 'INVALID_SOURCE_IDENTITY', 'Preserve every reviewed source/edition/span/hash/role; no invented witness independence.'));
    }
    if (unit.scope !== row.v3Scope || unit.provenance.migration.registerId !== row.unit
        || unit.provenance.migration.scopeRule !== row.scopeRule
        || unit.anchors.palace?.functionPalaceId !== row.anchors.functionPalaceId
        || unit.binding.school.schoolId !== row.binding.school
        || unit.anchors.stars.filter(star => star.role === 'host').map(star => star.starId).join('|') !== row.anchors.host
        || !same(unit.anchors.stars.filter(star => star.role !== 'host').map(star => star.starId), (row.anchors.coHosts ?? []).filter(id => id !== row.anchors.host))) {
        errors.push(error('/provenance/migration', 'UNSUPPORTED_DOMAIN_MAPPING', 'Scope, anchors and school must match the reviewed per-unit migration mapping.'));
    }
    if (unit.status.editorialRelease.state !== 'WITHHELD' || unit.status.sourceFidelity !== 'NOT_REVIEWED') {
        errors.push(error('/status', 'INVALID_STATUS', 'Migration cannot copy a publication or editorial grant onto a transformed unit.'));
    }
    const migration = unit.provenance.migration;
    if (migration.disposition === 'MIGRATED_VALIDATED' && (migration.blockers.length || migration.unresolvedFields.length)
        || migration.disposition === 'BLOCKED_SOURCE_OR_DOMAIN' && !migration.blockers.length
        || migration.disposition === 'MIGRATED_UNRESOLVED' && !migration.unresolvedFields.length) {
        errors.push(error('/provenance/migration/disposition', 'INVALID_STATUS', 'Disposition must disclose its recorded blockers and unresolved fields.'));
    }
    if ((unit.statement.sourceStrength.wording === null || unit.statement.sourceStrength.gloss === null)
        && !migration.unresolvedFields.includes('statement.sourceStrength')) {
        errors.push(error('/statement/sourceStrength', 'UNSUPPORTED_DOMAIN_MAPPING', 'An absent source qualifier must be disclosed as unresolved; never invent one.'));
    }
    if (!same(unit.statement.domains, row.domains) || unit.statement.valence !== row.valence || unit.statement.kinRole !== row.kinRole || unit.statement.timing !== (row.timing === 'DELAYED' ? 'PERIOD_BOUND' : row.timing)) {
        errors.push(error('/statement', 'UNSUPPORTED_DOMAIN_MAPPING', 'Valence, domains and timing must match the explicit reviewed mapping.'));
    }
    if (row.timing === 'DELAYED' && !unit.statement.onsetNote) errors.push(error('/statement/onsetNote', 'UNSUPPORTED_DOMAIN_MAPPING', 'Delayed source wording requires an onset note.'));
    for (const side of ['condition', 'exclusion']) {
        const result = validateReviewedTree(unit.unitId, side, unit[side], packet);
        errors.push(...result.errors);
    }
    const expected = packet.relations.relations.flatMap((relation, index) => {
        if (relation.left !== unit.unitId && relation.right !== unit.unitId) return [];
        return [{ relationId: relationId(index), type: relation.type, status: relation.status, peerEffect: relation.peerEffect,
            targetUnitId: relation.left === unit.unitId ? relation.right : relation.left, decisionRef: reference }];
    });
    // Record source orientation through relationId; no peer behavior is evaluated here.
    const keyed = values => values.map(value => JSON.stringify([value.relationId, value.type, value.status, value.peerEffect, value.targetUnitId, value.decisionRef])).sort();
    if (!same(keyed(unit.relations), keyed(expected))) errors.push(error('/relations', 'INVALID_RELATION_REFERENCE', 'Relations must preserve every reviewed relation identity, endpoint, type, status and peerEffect.'));
    const disputes = (row.disputes ?? []).map(disputeId => ({ disputeId, registryRef: reference }));
    const disputeKeys = values => values.map(value => `${value.disputeId}|${value.registryRef}`).sort();
    if (!same(disputeKeys(unit.disputes), disputeKeys(disputes))) errors.push(error('/disputes', 'INVALID_DISPUTE', 'Preserve all reviewed dispute references without inferring resolution.'));
}
