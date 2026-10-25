import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateInterpretationUnit as validate, validateInterpretationUnitV2, validateSourceIntegrity } from '../src/knowledge/semantics/interpretationV3/validate.js';
import { annotateReviewedTree } from '../src/knowledge/semantics/interpretationV3/reviewedPacket.js';
import { placement, context as oldContext } from './fixtures/interpretationV3Fixtures.mjs';

const read = file => JSON.parse(readFileSync(new URL(`../../docs/knowledge/research/${file}`, import.meta.url), 'utf8'));
const specs = read('contextual-stars-v2/SPECS.json');
const origins = read('v3-domain-rulings-p1/node-origins.json');
const conventions = read('v3-domain-rulings-p1/conventions.json');
const relations = read('v3-domain-rulings-p1/relations.json');
const register = read('v3-domain-rulings-p1/migration-register.json');
const reference = 'v3-domain-rulings-p1';
const good = result => assert.deepEqual(result, { valid: true, errors: [] });
const bad = (result, code) => { assert.equal(result.valid, false, JSON.stringify(result)); if (code) assert.ok(result.errors.some(e => e.code === code), JSON.stringify(result)); };

// Engineering fixture assembled from reviewed metadata; not a source-authenticated golden unit.
function fixture(index = 0) {
    const source = specs.candidates[index], row = register.rows.find(r => r.unit === source.id), registry = origins.units.find(r => r.unit === source.id);
    const packet = { nodeOrigins: { units: [registry] }, conventions, relations, specs: { sources: specs.sources }, migrationRegister: { rows: [row] } };
    const sources = Object.values(registry.evidence).map(e => {
        const s = specs.sources[e.source];
        return { sourceId: s.sourceId, editionId: s.editionId, witnessFamily: s.sourceId, role: e.role,
            locator: { file: s.path, startLine: e.startLine, endLine: e.endLine, hash: e.lfSha256, hashMethod: 'LF_SPAN_SHA256' } };
    });
    const unit = {
        schemaVersion: 'b3.interpretation-v3/2', unitId: source.id, scope: row.v3Scope,
        anchors: { stars: [{ starId: row.anchors.host, role: 'host' }, ...(row.anchors.coHosts ?? []).filter(id => id !== row.anchors.host).map(starId => ({ starId, role: 'co_host' }))], palace: { functionPalaceId: row.anchors.functionPalaceId } },
        binding: { school: { schoolId: row.binding.school, schoolStatus: 'RESEARCH_ONLY' }, sources, witnessIndependence: 'UNKNOWN' },
        statement: { valence: row.valence, domains: row.domains, sourceStrength: { wording: null, gloss: null }, timing: row.timing === 'DELAYED' ? 'PERIOD_BOUND' : row.timing,
            ...(row.timing === 'DELAYED' ? { onsetNote: source.statement.timing } : {}), nature: 'TRADITIONAL_SYMBOLIC', editorialRefs: [source.id] },
        condition: annotateReviewedTree(source.id, 'condition', source.condition ?? null, packet),
        exclusion: annotateReviewedTree(source.id, 'exclusion', source.exclusion ?? null, packet),
        relations: relations.relations.flatMap((r, i) => r.left !== source.id && r.right !== source.id ? [] : [{ relationId: `REL-${String(i + 1).padStart(4, '0')}`, type: r.type, status: r.status, peerEffect: r.peerEffect, targetUnitId: r.left === source.id ? r.right : r.left, decisionRef: reference }]),
        disputes: (row.disputes ?? []).map(disputeId => ({ disputeId, registryRef: reference })),
        status: { sourceFidelity: 'NOT_REVIEWED', editorialRelease: { state: 'WITHHELD' }, traditionalValidation: 'NONE', sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
        provenance: { packetRef: 'docs/knowledge/research/contextual-stars-v2', recordId: source.id, contentDigest: 'a'.repeat(64),
            migration: { registerId: source.id, sourceArchiveId: source.id, sourceDigest: 'b'.repeat(64), scopeRule: row.scopeRule, disposition: 'MIGRATED_UNRESOLVED', blockers: [], unresolvedFields: ['statement.sourceStrength'], decisionRefs: ['M-D1'] },
            researchStatus: row.researchStatus, historicalRestriction: row.historicalRestriction, researchConfidence: [], evidenceExplicitness: [] }
    };
    const context = { reviewedPacket: packet, sources: [...new Map(sources.map(s => [`${s.sourceId}|${s.editionId}`, { sourceId: s.sourceId, editionId: s.editionId, witnessFamily: s.witnessFamily }])).values()], schools: [unit.binding.school] };
    return { unit, context };
}

test('reviewed /2 is additive and V1 units retain their existing entry point', () => {
    good(validate(placement(), oldContext()));
    bad(validateInterpretationUnitV2(placement(), oldContext()), 'SCHEMA_VIOLATION');
    const { unit, context } = fixture(); good(validate(unit, context)); good(validateInterpretationUnitV2(unit, context));
});

test('reviewed real metadata retains full per-node references, disputes and source hashes', () => {
    const { unit, context } = fixture();
    const files = [...new Set(unit.binding.sources.map(s => s.locator.file))];
    good(validate(unit, context));
    good(validateSourceIntegrity(unit, files.map(file => ({ file, text: readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8') }))));
    const changed = structuredClone(unit); changed.condition.evidence[0].hash = 'f'.repeat(64); bad(validate(changed, context), 'INVALID_NODE_MAPPING');
});

for (const [name, change, code] of [
    ['wrong registry identity', u => { u.condition.originRef.unit = 'SYN.other'; }, 'INVALID_NODE_MAPPING'],
    ['wrong node path', u => { u.condition.originRef.path = '$.item'; }, 'INVALID_NODE_MAPPING'],
    ['wrong node origin', u => { u.condition.origin = 'RESEARCH_UNRESOLVED'; }, 'INVALID_NODE_MAPPING'],
    ['omitted condition', u => { u.condition = null; }, 'MISSING_NODE_MAPPING'],
    ['changed params', u => { u.condition.items[0].starId = 'thien_phu'; }, 'INVALID_CONDITION'],
    ['missing dispute', u => { u.disputes.pop(); }, 'INVALID_DISPUTE'],
    ['changed scope mapping', u => { u.provenance.migration.scopeRule = 'S2'; }, 'UNSUPPORTED_DOMAIN_MAPPING'],
    ['lost qualifier absence', u => { u.provenance.migration.unresolvedFields = []; }, 'UNSUPPORTED_DOMAIN_MAPPING'],
    ['publication promotion', u => { u.status.sourceFidelity = 'AI_REVIEW_PASS'; u.status.editorialRelease = { state: 'RELEASED', contentDigest: u.provenance.contentDigest, releaseRef: 'SYN.release' }; }, 'INVALID_STATUS'],
    ['unsupported score', u => { u.statement.score = 0.9; }, 'FORBIDDEN_NUMERIC_SCORING'],
    ['unexpected version', u => { u.schemaVersion = 'b3.interpretation-v3/99'; }, 'SCHEMA_VIOLATION']
]) test(`reviewed rejection: ${name}`, () => { const { unit, context } = fixture(); change(unit); bad(validate(unit, context), code); });

test('reviewed relation references preserve null type and reject a peerEffect change or omission', () => {
    const index = specs.candidates.findIndex(candidate => relations.relations.some(r => (r.left === candidate.id || r.right === candidate.id) && r.type === null));
    const { unit, context } = fixture(index); good(validate(unit, context));
    const r = unit.relations.find(r => r.type === null); r.peerEffect = r.peerEffect === 'NONE' ? 'LIVE_PEER' : 'NONE'; bad(validate(unit, context), 'INVALID_RELATION_REFERENCE');
    unit.relations = []; bad(validate(unit, context), 'INVALID_RELATION_REFERENCE');
});

test('research scores remain provenance only and cannot become statement strength', () => {
    const { unit, context } = fixture(); unit.provenance.researchConfidence = [{ fieldPath: '$.confidence', value: '80%' }]; good(validate(unit, context));
    unit.statement.sourceStrength.gloss = '80%'; bad(validate(unit, context), 'FORBIDDEN_NUMERIC_SCORING');
});

test('malformed reviewed registries fail closed without executing host objects', () => {
    const { unit, context } = fixture();
    for (const packet of [null, {}, { ...context.reviewedPacket, migrationRegister: { rows: [null] } }, { ...context.reviewedPacket, conventions: { conventions: [null] } }]) bad(validate(unit, { ...context, reviewedPacket: packet }));
    let calls = 0; const hostile = new Proxy({}, { get() { calls++; throw Error('trap'); }, ownKeys() { calls++; throw Error('trap'); } });
    bad(validate(unit, hostile), 'INVALID_REGISTRY'); assert.equal(calls, 0);
});

test('independent review regressions: missing alternatives, jointly changed peers and forged source bindings', () => {
    let f = fixture();
    f.context.reviewedPacket.conventions = structuredClone(conventions);
    f.context.reviewedPacket.conventions.conventions.find(c => c.id === 'DSP-64').alternatives = [];
    bad(validate(f.unit, f.context), 'INVALID_REGISTRY');
    const index = specs.candidates.findIndex(c => relations.relations.some(r => r.status === 'UNVERIFIED_LINT' && [r.left, r.right].includes(c.id)));
    f = fixture(index); f.context.reviewedPacket.relations = structuredClone(relations);
    const peer = f.unit.relations.find(r => r.status === 'UNVERIFIED_LINT'); peer.peerEffect = 'NONE';
    const position = Number(peer.relationId.slice(4)) - 1; f.context.reviewedPacket.relations.relations[position].peerEffect = 'NONE';
    bad(validate(f.unit, f.context), 'INVALID_REGISTRY');
    f = fixture(); f.unit.binding.sources[0].editionId = 'invented-edition'; f.unit.binding.sources[0].locator.hash = 'f'.repeat(64);
    f.context.sources.push({ sourceId: f.unit.binding.sources[0].sourceId, editionId: 'invented-edition', witnessFamily: f.unit.binding.sources[0].witnessFamily });
    bad(validate(f.unit, f.context), 'INVALID_SOURCE_IDENTITY');
});
