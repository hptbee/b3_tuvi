// Light contract and isolation tests for the private unified evidence V2 (b3.private-unified-evidence/2). Loads NO layer source.
// Evidence classes: SYNTHETIC objects with literal expectations for the pure modules (mapping, attribution, holds, schema) and a
// repository source scan for isolation. Nothing here is derived from the V2 evaluator; the heavy files compare the evaluator
// against direct layer calls.
import test from 'node:test';
import assert from 'node:assert/strict';
import Ajv from 'ajv';
import {createHash} from 'node:crypto';
import {readdirSync, readFileSync, statSync} from 'node:fs';
import {join, relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import schema from '../private/unifiedEvidenceV2/contract.v2.schema.json' with {type: 'json'};
import {deriveIdentityMappings, subjectMappings, deriveMigrations} from '../private/unifiedEvidenceV2/mapping.js';
import {structuralAxis, positiveCapOf, unknownProvenance, buildAttribution, normConventions, normPassage, bindPeerContexts, capStructural,
    classifyStructuralStatus, DISPUTE_RELATION_CLASSES, NAMESPACES, PEER_SCOPES, LAYERS} from '../private/unifiedEvidenceV2/attribution.js';
import {HOLDS, HOLD_CONTRACT} from '../private/unifiedEvidenceV2/holds.js';
import {UNIFIED_V2_LIMITS, withinBytes} from '../private/unifiedEvidenceV2/bounds.js';
import {UNIFIED_V2_VERSION, loadUnifiedEvidenceV2, createUnifiedEvidenceV2, prepareUnifiedChartV2, evaluateUnifiedEvidenceV2, projectUnifiedEvidenceV2,
    validateUnifiedEvidenceV2, resolveUnifiedEvidenceV2} from '../private/unifiedEvidenceV2/index.js';

const backend = fileURLToPath(new URL('..', import.meta.url));
const repo = join(backend, '..');
const moduleDir = join(backend, 'private', 'unifiedEvidenceV2');
const walk = dir => readdirSync(dir).flatMap(name => {
    const full = join(dir, name);
    if (name === 'node_modules') return [];
    return statSync(full).isDirectory() ? walk(full) : [full];
});
const H = 'a'.repeat(64), H2 = 'b'.repeat(64);
const ORDER = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];

// ---------------------------------------------------------------------------------------------------- identity mappings
const PREFIX = {M3_P2_V1: 'm3', LEGACY_P2_V1: 'legacy', LEGACY_NATAL_V1: 'natal', LEGACY_FORMATION_V1: 'legacyformation', M5_DEFINITION_V1: 'm5', M3_ARCHIVE_V1: 'archive'};
const subject = (namespace, canonicalId, over = {}) => ({key: `${PREFIX[namespace]}:${canonicalId}`, namespace, domain: 'P2_UNIT', canonicalId, palaceIds: ['menh'], ...over});
const binding = (over = {}) => ({legacyUnitsDigest: H, m3: {corpusUnitsDigest: H, corpusHandleUnitIds: ['U1']}, ...over});
const pairOf = (subjects, corpusBinding) => deriveIdentityMappings({subjects, corpusBinding}).mappings[0]?.pairs[0];

test('mapping: a legacy unit and an M3 unit are VERIFIED only on equal pinned corpus digests, a pinned handle id and equal palaces', () => {
    const out = deriveIdentityMappings({subjects: [subject('M3_P2_V1', 'U1'), subject('LEGACY_P2_V1', 'U1')], corpusBinding: binding()});
    assert.equal(out.corpusMatch, true);
    assert.deepEqual(out.mappings, [{canonicalId: 'U1', members: ['legacy:U1', 'm3:U1'],
        pairs: [{left: 'legacy:U1', right: 'm3:U1', status: 'VERIFIED_SAME_PINNED_CORPUS_CONTENT', reasonCodes: []}]}]);
    assert.ok(Object.isFrozen(out) && Object.isFrozen(out.mappings[0].pairs[0]));
});

test('mapping: each failed verification condition is reported with its exact reason code', () => {
    const pair = [subject('M3_P2_V1', 'U1'), subject('LEGACY_P2_V1', 'U1')];
    // corpus mismatch: both digests present but different
    let out = deriveIdentityMappings({subjects: pair, corpusBinding: binding({m3: {corpusUnitsDigest: H2, corpusHandleUnitIds: ['U1']}})});
    assert.equal(out.corpusMatch, false);
    assert.deepEqual([out.mappings[0].pairs[0].status, out.mappings[0].pairs[0].reasonCodes], ['NOT_INTEGRATED', ['UNIFIED_CORPUS_MISMATCH']]);
    // binding missing: M3 side absent (also not a pinned handle), or the legacy digest absent / empty / non-string
    out = deriveIdentityMappings({subjects: pair, corpusBinding: {legacyUnitsDigest: H, m3: null}});
    assert.equal(out.corpusMatch, false);
    assert.deepEqual(out.mappings[0].pairs[0].reasonCodes, ['CORPUS_BINDING_MISSING', 'M3_MEMBER_NOT_PINNED_CORPUS_HANDLE']);
    for (const missing of [null, '', undefined, 7])
        assert.deepEqual(pairOf(pair, binding({legacyUnitsDigest: missing})).reasonCodes, ['CORPUS_BINDING_MISSING'], String(missing));
    assert.deepEqual(pairOf(pair, binding({m3: {corpusUnitsDigest: null, corpusHandleUnitIds: ['U1']}})).reasonCodes, ['CORPUS_BINDING_MISSING']);
    // handle not pinned (id absent from the pinned corpus handle list; list missing altogether)
    assert.deepEqual(pairOf(pair, binding({m3: {corpusUnitsDigest: H, corpusHandleUnitIds: ['OTHER']}})).reasonCodes, ['M3_MEMBER_NOT_PINNED_CORPUS_HANDLE']);
    assert.deepEqual(pairOf(pair, binding({m3: {corpusUnitsDigest: H}})).reasonCodes, ['M3_MEMBER_NOT_PINNED_CORPUS_HANDLE']);
    // palace mismatch (different list, different order, different length)
    for (const palaces of [['phu_mau'], ['menh', 'phu_mau'], []]) {
        const legacy = subject('LEGACY_P2_V1', 'U1', {palaceIds: palaces});
        assert.deepEqual(pairOf([subject('M3_P2_V1', 'U1'), legacy], binding()).reasonCodes, ['PALACE_ANCHOR_MISMATCH'], palaces.join());
    }
    assert.deepEqual(pairOf([subject('M3_P2_V1', 'U1', {palaceIds: ['a', 'b']}), subject('LEGACY_P2_V1', 'U1', {palaceIds: ['b', 'a']})], binding()).reasonCodes, ['PALACE_ANCHOR_MISMATCH']);
    // several at once: sorted, unique
    out = deriveIdentityMappings({subjects: [subject('M3_P2_V1', 'U1'), subject('LEGACY_P2_V1', 'U1', {palaceIds: ['x']})],
        corpusBinding: {legacyUnitsDigest: H, m3: {corpusUnitsDigest: H2, corpusHandleUnitIds: []}}});
    assert.deepEqual(out.mappings[0].pairs[0].reasonCodes, ['M3_MEMBER_NOT_PINNED_CORPUS_HANDLE', 'PALACE_ANCHOR_MISMATCH', 'UNIFIED_CORPUS_MISMATCH']);
});

test('mapping: archive, formation alias, domain and unregistered pairs are NOT_INTEGRATED with their own code', () => {
    const b = binding();
    assert.deepEqual(pairOf([subject('M3_ARCHIVE_V1', 'U1'), subject('M3_P2_V1', 'U1')], b), {left: 'archive:U1', right: 'm3:U1', status: 'NOT_INTEGRATED', reasonCodes: ['ARCHIVE_ONLY_NOT_EVALUABLE']});
    assert.deepEqual(pairOf([subject('M3_ARCHIVE_V1', 'U1'), subject('LEGACY_P2_V1', 'U1')], b).reasonCodes, ['ARCHIVE_ONLY_NOT_EVALUABLE']);
    assert.deepEqual(pairOf([subject('M3_ARCHIVE_V1', 'U1', {domain: 'OTHER'}), subject('M5_DEFINITION_V1', 'U1')], b).reasonCodes, ['ARCHIVE_ONLY_NOT_EVALUABLE'], 'archive beats domain');
    const f = {domain: 'FORMATION_DEFINITION'};
    assert.deepEqual(pairOf([subject('LEGACY_FORMATION_V1', 'F1', f), subject('M5_DEFINITION_V1', 'F1', f)], b),
        {left: 'legacyformation:F1', right: 'm5:F1', status: 'NOT_INTEGRATED', reasonCodes: ['M5_P3_FORMATION_ALIAS_UNVERIFIED']});
    assert.deepEqual(pairOf([subject('M3_P2_V1', 'U1'), subject('LEGACY_NATAL_V1', 'U1', {domain: 'NATAL_RELATION'})], b).reasonCodes, ['DOMAIN_MISMATCH']);
    assert.deepEqual(pairOf([subject('M3_P2_V1', 'U1'), subject('M5_DEFINITION_V1', 'U1')], b).reasonCodes, ['NO_REGISTERED_MAPPING_VERIFIER']);
    assert.deepEqual(pairOf([subject('LEGACY_P2_V1', 'U1'), subject('LEGACY_NATAL_V1', 'U1')], b).reasonCodes, ['NO_REGISTERED_MAPPING_VERIFIER']);
});

test('mapping: display names, star names and labels never create a mapping; only an exact canonical id is even a candidate', () => {
    const shared = {domain: 'P2_UNIT', palaceIds: ['menh'], displayName: 'Tu Vi', starName: 'tu_vi', label: 'same', name: 'same', sourceUnitDigest: H};
    const subjects = [subject('M3_P2_V1', 'A', shared), subject('LEGACY_P2_V1', 'B', shared), subject('M5_DEFINITION_V1', 'C', shared), subject('M3_ARCHIVE_V1', 'D', shared)];
    assert.deepEqual(deriveIdentityMappings({subjects, corpusBinding: binding({m3: {corpusUnitsDigest: H, corpusHandleUnitIds: ['A', 'B', 'C', 'D']}})}).mappings, []);
    // near-miss ids are different ids (case, whitespace, suffix)
    for (const other of ['u1', 'U1 ', 'U1#M6', 'U-1'])
        assert.deepEqual(deriveIdentityMappings({subjects: [subject('M3_P2_V1', 'U1'), subject('LEGACY_P2_V1', other)], corpusBinding: binding()}).mappings, [], other);
    // two subjects of the same namespace are not a cross-namespace mapping
    assert.deepEqual(deriveIdentityMappings({subjects: [subject('M3_P2_V1', 'U1'), subject('M3_P2_V1', 'U1', {key: 'm3:U1#2'})], corpusBinding: binding()}).mappings, []);
});

test('mapping: invalid input is refused and the result is order-independent', () => {
    for (const bad of [undefined, {}, {subjects: 'x', corpusBinding: {}}, {subjects: [], corpusBinding: null},
        {subjects: [{key: 'x'}], corpusBinding: {}}, {subjects: [subject('M3_P2_V1', '')], corpusBinding: {}}, {subjects: [{...subject('M3_P2_V1', 'U1'), palaceIds: 'menh'}], corpusBinding: {}}])
        assert.throws(() => deriveIdentityMappings(bad), /UNIFIED_V2_INVALID_MAPPING_INPUT/);
    const subs = [subject('M3_P2_V1', 'U1'), subject('LEGACY_P2_V1', 'U1'), subject('M3_ARCHIVE_V1', 'U1'), subject('M3_P2_V1', 'U2'), subject('LEGACY_P2_V1', 'U2')];
    const one = deriveIdentityMappings({subjects: subs, corpusBinding: binding()}), two = deriveIdentityMappings({subjects: [...subs].reverse(), corpusBinding: binding()});
    assert.deepEqual(one, two);
    assert.deepEqual(one.mappings.map(m => m.canonicalId), ['U1', 'U2']);
    assert.deepEqual(one.mappings[0].members, ['archive:U1', 'legacy:U1', 'm3:U1']);
    assert.equal(one.mappings[0].pairs.length, 3);
    assert.deepEqual(one.mappings[0].pairs.map(p => p.status), ['NOT_INTEGRATED', 'NOT_INTEGRATED', 'VERIFIED_SAME_PINNED_CORPUS_CONTENT']);
});

test('subjectMappings: VERIFIED if any pair is verified, NOT_INTEGRATED if grouped, else NO_COUNTERPART', () => {
    const subs = [subject('M3_P2_V1', 'U1'), subject('LEGACY_P2_V1', 'U1'), subject('M3_ARCHIVE_V1', 'U1'), subject('M3_P2_V1', 'U9'), subject('LEGACY_P2_V1', 'U7'), subject('M3_ARCHIVE_V1', 'U7')];
    const derived = deriveIdentityMappings({subjects: subs, corpusBinding: binding({m3: {corpusUnitsDigest: H, corpusHandleUnitIds: ['U1']}})});
    const view = subjectMappings(derived, subs.map(s => s.key));
    assert.deepEqual(view.get('m3:U1'), {status: 'VERIFIED_SAME_PINNED_CORPUS_CONTENT', counterpartKeys: ['legacy:U1'], reasonCodes: []});
    assert.deepEqual(view.get('legacy:U1'), {status: 'VERIFIED_SAME_PINNED_CORPUS_CONTENT', counterpartKeys: ['m3:U1'], reasonCodes: []});
    assert.deepEqual(view.get('archive:U1'), {status: 'NOT_INTEGRATED', counterpartKeys: [], reasonCodes: ['ARCHIVE_ONLY_NOT_EVALUABLE']});
    assert.deepEqual(view.get('m3:U9'), {status: 'NO_COUNTERPART', counterpartKeys: [], reasonCodes: []});
    assert.deepEqual(view.get('legacy:U7'), {status: 'NOT_INTEGRATED', counterpartKeys: [], reasonCodes: ['ARCHIVE_ONLY_NOT_EVALUABLE']});
});

// ---------------------------------------------------------------------------------------------------- migrations
test('migrations: a declared target is only a MIGRATION_NOT_ACTIVATED link listing every same-id subject; a null target is omitted; nothing is merged', () => {
    const subjects = [subject('M3_P2_V1', 'T1'), subject('LEGACY_P2_V1', 'T1'), subject('M3_ARCHIVE_V1', 'A1'), subject('M3_ARCHIVE_V1', 'A2'), subject('M3_ARCHIVE_V1', 'A3'), subject('M3_P2_V1', 'T2')];
    const archives = [{key: 'archive:A2', canonicalId: 'A2', declaredTarget: 'T2'}, {key: 'archive:A1', canonicalId: 'A1', declaredTarget: 'T1'},
        {key: 'archive:A3', canonicalId: 'A3', declaredTarget: null}, {key: 'archive:A9', canonicalId: 'A9', declaredTarget: 'NOWHERE'}, {key: 'archive:A8', canonicalId: 'A8', declaredTarget: ''}];
    const before = JSON.stringify({subjects, archives});
    const out = deriveMigrations({archives, subjects});
    assert.deepEqual(out, [
        {key: 'archive:A1', declaredTarget: 'T1', targetKeys: ['legacy:T1', 'm3:T1'], status: 'MIGRATION_NOT_ACTIVATED'},
        {key: 'archive:A2', declaredTarget: 'T2', targetKeys: ['m3:T2'], status: 'MIGRATION_NOT_ACTIVATED'},
        {key: 'archive:A9', declaredTarget: 'NOWHERE', targetKeys: [], status: 'MIGRATION_NOT_ACTIVATED'}]);
    assert.ok(!out.some(m => m.key === 'archive:A3' || m.key === 'archive:A8'), 'null or empty target is omitted');
    assert.equal(JSON.stringify({subjects, archives}), before, 'inputs are not mutated or merged');
    assert.ok(Object.isFrozen(out));
    assert.deepEqual(deriveMigrations({archives: [], subjects}), []);
    assert.throws(() => deriveMigrations({archives: 'x', subjects}), /UNIFIED_V2_INVALID_MAPPING_INPUT/);
    assert.throws(() => deriveMigrations(), /UNIFIED_V2_INVALID_MAPPING_INPUT/);
    // an archive never links to itself
    assert.deepEqual(deriveMigrations({archives: [{key: 'archive:A1', canonicalId: 'A1', declaredTarget: 'A1'}], subjects}),
        [{key: 'archive:A1', declaredTarget: 'A1', targetKeys: [], status: 'MIGRATION_NOT_ACTIVATED'}]);
});

// ---------------------------------------------------------------------------------------------------- peers (reused V1 binder)
const REV = 'c'.repeat(64), SREV = 'd'.repeat(64);
const rel = (relationId, left, right, over = {}) => ({relationId, left, right, shape: {kind: 'M3_PEER', peerEffect: null}, chartRevision: REV, sourceRevision: SREV, ...over});
const bind = (identities, relations) => bindPeerContexts({identities, relations, chartRevision: REV, sourceRevision: SREV});

test('peers: a missing endpoint is retained as UNRESOLVED_MISSING_PEER, never dropped and never negative; a stale revision throws', () => {
    const out = bind([{key: 'm3:A', digest: 'd1'}, {key: 'm3:B', digest: 'd2'}], [rel('R1', 'm3:A', 'm3:B'), rel('R2', 'm3:A', 'external:X'), rel('R3', 'external:Y', 'external:Z')]);
    assert.equal(out.relations.length, 3);
    assert.deepEqual(out.relations.map(r => [r.relationId, r.status, r.missing]), [['R1', 'BOUND', []], ['R2', 'UNRESOLVED_MISSING_PEER', ['external:X']],
        ['R3', 'UNRESOLVED_MISSING_PEER', ['external:Y', 'external:Z']]]);
    assert.ok(!JSON.stringify(out).match(/DOES_NOT_APPLY|EXCLUDED/));
    assert.throws(() => bind([{key: 'm3:A', digest: 'd1'}], [rel('R1', 'm3:A', 'external:X', {chartRevision: 'x'.repeat(64)})]), /UNIFIED_STALE_PEER_CONTEXT/);
    assert.throws(() => bind([{key: 'm3:A', digest: 'd1'}], [rel('R1', 'm3:A', 'external:X', {sourceRevision: 'x'.repeat(64)})]), /UNIFIED_STALE_PEER_CONTEXT/);
    assert.throws(() => bind([{key: 'M3:A', digest: 'd1'}], []), /UNIFIED_INVALID_PEER_CONTEXT/, 'subject keys must be lowercase-prefixed');
    assert.throws(() => bind([{key: 'm3:A', digest: 'd1'}, {key: 'm3:A', digest: 'd2'}], []), /UNIFIED_IDENTITY_CONFLICT/);
});

// ---------------------------------------------------------------------------------------------------- structural axis, caps
test('structuralAxis literal table, including capped positives', () => {
    const table = {APPLIES: 'STRUCTURALLY_APPLICABLE', APPLIES_UNDER_CONVENTION: 'STRUCTURALLY_APPLICABLE_UNDER_CONVENTION', DOES_NOT_APPLY: 'NOT_APPLICABLE',
        EXCLUDED: 'NOT_APPLICABLE', UNRESOLVED: 'UNKNOWN', NOT_EVALUABLE: 'UNKNOWN', CONTESTED: 'CONTESTED'};
    for (const [status, axis] of Object.entries(table)) assert.equal(structuralAxis(status), axis, status);
    assert.equal(Object.keys(table).length, 7);
    assert.equal(structuralAxis('APPLIES', true), 'UNKNOWN_CAPPED');
    assert.equal(structuralAxis('APPLIES_UNDER_CONVENTION', true), 'UNKNOWN_CAPPED');
    for (const bad of ['MAYBE', 'applies', '', null, undefined, 'toString', '__proto__'])
        assert.throws(() => structuralAxis(bad), /UNIFIED_V2_UNKNOWN_STATUS/, String(bad));
});

test('positive cap selection (inactive D-2 hold) and capStructural only ever narrow', () => {
    const M5 = 'M5_DEFINITION_V1', F = 'LEGACY_FORMATION_V1';
    assert.equal(positiveCapOf({namespace: M5, usage: 'unsourced_peer', sourceBound: true}), 'NEVER_POSITIVE_UNSOURCED');
    assert.equal(positiveCapOf({namespace: M5, usage: null, sourceBound: true}), 'NEVER_POSITIVE_UNSOURCED');
    assert.equal(positiveCapOf({namespace: M5, usage: 'source_bound', readingRelation: 'UNRESOLVED_SOURCE_DISAGREEMENT', sourceBound: true}), 'NEVER_POSITIVE_DEFINITION_DISPUTED');
    assert.equal(positiveCapOf({namespace: M5, usage: 'source_bound', disputedRelationIds: ['FREL-X'], sourceBound: true}), 'NEVER_POSITIVE_DEFINITION_DISPUTED');
    assert.equal(positiveCapOf({namespace: M5, usage: 'source_bound', sourceBound: true}), null);
    assert.equal(positiveCapOf({namespace: F, sourceBound: false}), 'NEVER_POSITIVE_UNSOURCED');
    assert.equal(positiveCapOf({namespace: F, sourceBound: true, hasContradictions: true}), 'NEVER_POSITIVE_DEFINITION_DISPUTED');
    assert.equal(positiveCapOf({namespace: F, sourceBound: true, hasContradictions: false}), null);
    for (const ns of ['M3_P2_V1', 'LEGACY_P2_V1', 'LEGACY_NATAL_V1', 'M3_ARCHIVE_V1'])
        assert.equal(positiveCapOf({namespace: ns, usage: 'unsourced_peer', sourceBound: false, hasContradictions: true, readingRelation: 'X'}), null, ns);
    const statuses = ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'UNRESOLVED', 'NOT_EVALUABLE', 'DOES_NOT_APPLY', 'EXCLUDED'];
    for (const cap of ['NEVER_POSITIVE_UNSOURCED', 'NEVER_POSITIVE_DEFINITION_DISPUTED', null]) for (const status of statuses) {
        const capped = capStructural(status, cap), plain = capStructural(status, null);
        assert.equal(capped.status, status, 'the layer status is never changed');
        if (['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(status) && cap) assert.deepEqual([capped.evidenceClass, capped.capApplied], ['UNKNOWN', true]);
        else assert.deepEqual(capped, plain, `${status}/${cap}: a cap never alters a non-positive class`);
        assert.ok(capped.evidenceClass !== 'APPLICABLE' || !cap, 'a capped result is never positive');
    }
    assert.deepEqual([...DISPUTE_RELATION_CLASSES], ['UNRESOLVED_SOURCE_DISAGREEMENT', 'GENUINE_CONTRADICTION']);
    assert.equal(classifyStructuralStatus('CONTESTED'), 'CONTESTED');
});

// ---------------------------------------------------------------------------------------------------- unknown / contested propagation
test('unknownProvenance discloses every propagated unknown with its own code and never invents one', () => {
    const peers = [
        {relationId: 'R1', peerKey: 'external:X', peerResult: null, binding: 'UNRESOLVED_MISSING_PEER'},
        {relationId: 'R2', peerKey: 'm3:A', peerResult: 'UNRESOLVED', binding: 'BOUND'},
        {relationId: 'R3', peerKey: 'm3:B', peerResult: 'NOT_EVALUABLE', binding: 'BOUND'},
        {relationId: 'R4', peerKey: 'm3:C', peerResult: 'CONTESTED', binding: 'BOUND'},
        {relationId: 'R5', peerKey: 'm3:D', peerResult: 'APPLIES', binding: 'BOUND'},
        {relationId: 'R6', peerKey: 'm3:E', peerResult: 'DOES_NOT_APPLY', binding: 'BOUND'}];
    const out = unknownProvenance({namespace: 'M5_DEFINITION_V1', status: 'UNRESOLVED', capApplied: true, positiveCap: 'NEVER_POSITIVE_UNSOURCED', peers,
        operands: {missing: ['a|b|c'], blocked: [{leafPath: 'p', operand: 'o', reasonCode: 'r'}]}, conventions: [{id: 'DSP-7', state: 'UNAPPROVED'}, {id: 'DSP-8', state: 'APPROVED'}],
        completeness: ['MISSING_CLAUSE'], sourceBound: false, identityConflict: true, mappingStatus: 'NOT_INTEGRATED'});
    assert.deepEqual(out, ['CONVENTION_UNAPPROVED:DSP-7', 'D2_POSITIVE_CAP:NEVER_POSITIVE_UNSOURCED', 'IDENTITY_CONFLICT', 'MAPPING_NOT_INTEGRATED', 'OPERAND_BLOCKED', 'OPERAND_MISSING',
        'PEER_CONTESTED:m3:C', 'PEER_MISSING:external:X', 'PEER_UNKNOWN:m3:A', 'PEER_UNKNOWN:m3:B', 'SOURCE_CLAUSE_MISSING', 'SOURCE_NOT_BOUND', 'STATUS:UNRESOLVED']);
    const base = {namespace: 'M3_P2_V1', status: 'APPLIES', capApplied: false, positiveCap: null, peers: [], operands: null, conventions: [], completeness: [], sourceBound: true, identityConflict: false, mappingStatus: 'NO_COUNTERPART'};
    assert.deepEqual(unknownProvenance(base), []);
    assert.deepEqual(unknownProvenance({...base, status: 'CONTESTED'}), ['STATUS:CONTESTED']);
    assert.deepEqual(unknownProvenance({...base, status: 'NOT_EVALUABLE', namespace: 'M3_ARCHIVE_V1'}), ['ARCHIVE_NOT_EVALUABLE', 'STATUS:NOT_EVALUABLE']);
    for (const status of ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'DOES_NOT_APPLY', 'EXCLUDED']) assert.deepEqual(unknownProvenance({...base, status}), [], status);
    assert.deepEqual(unknownProvenance({...base, peers: [peers[1], peers[1]]}), ['PEER_UNKNOWN:m3:A'], 'unique');
    assert.deepEqual(unknownProvenance({...base, migrationStatus: 'MIGRATION_UNRESOLVED'}), ['MIGRATION_UNRESOLVED']);
    for (const migrationStatus of ['NONE', 'MIGRATION_NOT_ACTIVATED', 'RESOLVED_BY_VERIFIED_MAPPING', undefined]) assert.deepEqual(unknownProvenance({...base, migrationStatus}), [], String(migrationStatus));
    assert.deepEqual(unknownProvenance({...base, mappingStatus: 'NOT_INTEGRATED', migrationStatus: 'MIGRATION_UNRESOLVED'}), ['MAPPING_NOT_INTEGRATED', 'MIGRATION_UNRESOLVED']);
});

test('normalisers: conventions keep role/state exactly as the layer reports; passages carry identity metadata only', () => {
    assert.deepEqual(normConventions(['DSP-59', 'DSP-10']), [{id: 'DSP-10', role: 'DECLARED', side: null, path: null, state: 'NOT_REPORTED_BY_LAYER'},
        {id: 'DSP-59', role: 'DECLARED', side: null, path: null, state: 'NOT_REPORTED_BY_LAYER'}]);
    assert.deepEqual(normConventions([{id: 'C1', side: 'left', path: '/p'}]), [{id: 'C1', role: 'DECLARED', side: 'left', path: '/p', state: 'NOT_REPORTED_BY_LAYER'}]);
    assert.deepEqual(normConventions({decisive: ['D1', 'D2'], nonDecisive: ['N1'], unapproved: ['D2']}), [
        {id: 'D1', role: 'DECISIVE', side: null, path: null, state: 'APPROVED'}, {id: 'D2', role: 'DECISIVE', side: null, path: null, state: 'UNAPPROVED'},
        {id: 'N1', role: 'NON_DECISIVE', side: null, path: null, state: 'NOT_REQUIRED'}]);
    assert.deepEqual(normConventions(undefined), []);
    assert.deepEqual(normConventions([{}]), [{id: 'UNSPECIFIED', role: 'DECLARED', side: null, path: null, state: 'NOT_REPORTED_BY_LAYER'}]);
    const p = normPassage({sourceId: 's', editionId: 'e', locator: 'phu-giai/57', passageDigest: H, text: 'MUST NOT COPY', statement: 'MUST NOT COPY', file: 'f.txt'});
    assert.deepEqual(Object.keys(p), ['sourceId', 'editionId', 'file', 'startLine', 'endLine', 'hash', 'hashMethod', 'locator', 'passageDigest', 'decisionFile', 'role', 'metadataDigest']);
    assert.ok(!JSON.stringify(p).includes('MUST NOT COPY'));
    assert.equal(p.locator, 'phu-giai/57');
    assert.deepEqual(normPassage({locator: {file: 'span.txt', startLine: 3, endLine: 9, hash: H, hashMethod: 'sha256-lf'}}),
        {sourceId: null, editionId: null, file: 'span.txt', startLine: 3, endLine: 9, hash: H, hashMethod: 'sha256-lf', locator: null, passageDigest: null, decisionFile: null, role: null, metadataDigest: null});
});

// ---------------------------------------------------------------------------------------------------- attribution (claim shape)
const succClaim = (over = {}) => ({claimId: `m6claim:${H}`, evidenceId: `m6evidence:${H}`, identity: {domain: 'P2_UNIT', namespace: 'M3_P2_V1', canonicalId: 'U1'},
    chartRevision: REV, calculationRevision: REV, profileDigest: H, sourceRevision: SREV, sourceUnitDigest: H, sourcePassages: [], completeness: [],
    conditions: {evidenceId: `m6evidence:${H}`, pointer: '/conditions', digest: H}, exclusions: {evidenceId: `m6evidence:${H}`, pointer: '/exclusions', digest: H},
    evaluationStatus: 'APPLIES', conventionDependencies: [], axes: {SOURCE_BOUND: 'SOURCE_BOUND'}, contradictions: [], ineligibilityReasons: ['EDITORIAL_REVIEW_NOT_BOUND'],
    identityConflict: false, ...over});
const extras = (over = {}) => ({claimId: 'u2:m3:U1', subjectKey: 'm3:U1', ids: {m3UnitId: 'U1', m5DefinitionId: null, m5FormationId: null, legacyM6Id: null,
    successorClaimId: `m6claim:${H}`, successorEvidenceId: `m6evidence:${H}`, v1ClaimKey: 'M3:unit:U1'}, positiveCap: null,
    disputes: {relationIds: [], disputeIds: [], readingRelation: null}, peers: [], breaking: null, anchors: [], operands: null,
    mapping: {status: 'NO_COUNTERPART', counterpartClaimIds: [], reasonCodes: []}, migration: {status: 'NONE', declaredTarget: null, targetKeys: [], successor: {status: 'NONE', target: null}}, ...over});

test('a structural positive never yields semantic support, editorial approval, release permission, publication or interpretation', () => {
    for (const status of ['APPLIES', 'APPLIES_UNDER_CONVENTION']) {
        const a = buildAttribution(succClaim({evaluationStatus: status}), extras());
        assert.equal(a.structural.status, status);
        assert.equal(a.structural.evidenceClass, 'APPLICABLE');
        assert.equal(a.axes.structuralApplicability, status === 'APPLIES' ? 'STRUCTURALLY_APPLICABLE' : 'STRUCTURALLY_APPLICABLE_UNDER_CONVENTION');
        assert.deepEqual([a.axes.semanticSupport, a.axes.editorialApproval, a.axes.releasePermission], ['NOT_ESTABLISHED', 'NOT_ESTABLISHED', 'NOT_AUTHORIZED']);
        assert.deepEqual([a.interpretation, a.method, a.authority.interpretationAuthority, a.authority.publication], [null, 'NONE', 'NONE', {status: 'WITHHELD', grant: null}]);
        assert.deepEqual([a.authority.editorialReview, a.authority.releaseAuthority], [{state: 'NOT_BOUND', reviewId: null}, {state: 'NOT_BOUND', authorityId: null}]);
        assert.deepEqual([a.source.authentication, a.source.rights, a.authority.sourceAuthentication], ['UNRESOLVED', 'UNRESOLVED', 'UNRESOLVED']);
        assert.ok(a.ineligibilityReasons.includes('UNIFIED_V2_INTERPRETATION_NOT_AUTHORIZED') && a.ineligibilityReasons.includes('EDITORIAL_REVIEW_NOT_BOUND'));
        assert.deepEqual(a.ineligibilityReasons, [...a.ineligibilityReasons].sort());
    }
});

test('a capped positive keeps its layer status, becomes UNKNOWN_CAPPED and discloses the cap; a cap never touches a negative status', () => {
    const capped = buildAttribution(succClaim(), extras({positiveCap: 'NEVER_POSITIVE_DEFINITION_DISPUTED'}));
    assert.deepEqual(capped.structural, {status: 'APPLIES', evidenceClass: 'UNKNOWN', positiveCap: 'NEVER_POSITIVE_DEFINITION_DISPUTED', capApplied: true});
    assert.equal(capped.axes.structuralApplicability, 'UNKNOWN_CAPPED');
    assert.deepEqual(capped.unknownProvenance, ['D2_POSITIVE_CAP:NEVER_POSITIVE_DEFINITION_DISPUTED']);
    const negative = buildAttribution(succClaim({evaluationStatus: 'DOES_NOT_APPLY'}), extras({positiveCap: 'NEVER_POSITIVE_UNSOURCED'}));
    assert.deepEqual(negative.structural, {status: 'DOES_NOT_APPLY', evidenceClass: 'NOT_APPLICABLE', positiveCap: 'NEVER_POSITIVE_UNSOURCED', capApplied: false});
    assert.equal(negative.axes.structuralApplicability, 'NOT_APPLICABLE');
    assert.deepEqual(negative.unknownProvenance, []);
});

test('unknown and contested propagation does not change the claim status or class', () => {
    const peers = [{relationId: 'R1', peerKey: 'external:X', peerResult: null, availability: null, live: null, peerEffect: null, binding: 'UNRESOLVED_MISSING_PEER'},
        {relationId: 'R2', peerKey: 'm3:B', peerResult: 'UNRESOLVED', availability: 'x', live: true, peerEffect: null, binding: 'BOUND'},
        {relationId: 'R3', peerKey: 'm3:C', peerResult: 'CONTESTED', availability: 'x', live: true, peerEffect: null, binding: 'BOUND'}];
    for (const [status, cls, axis] of [['APPLIES', 'APPLICABLE', 'STRUCTURALLY_APPLICABLE'], ['DOES_NOT_APPLY', 'NOT_APPLICABLE', 'NOT_APPLICABLE'], ['EXCLUDED', 'NOT_APPLICABLE', 'NOT_APPLICABLE']]) {
        const a = buildAttribution(succClaim({evaluationStatus: status}), extras({peers}));
        assert.deepEqual([a.structural.status, a.structural.evidenceClass, a.axes.structuralApplicability], [status, cls, axis], status);
        assert.deepEqual(a.unknownProvenance, ['PEER_CONTESTED:m3:C', 'PEER_MISSING:external:X', 'PEER_UNKNOWN:m3:B'], status);
    }
    const contested = buildAttribution(succClaim({evaluationStatus: 'CONTESTED'}), extras());
    assert.deepEqual([contested.structural.status, contested.structural.evidenceClass, contested.axes.structuralApplicability, contested.unknownProvenance], ['CONTESTED', 'CONTESTED', 'CONTESTED', ['STATUS:CONTESTED']]);
});

test('buildAttribution refuses an unknown namespace or status and keeps D2 authority NOT_APPLICABLE for star units', () => {
    assert.throws(() => buildAttribution(succClaim({evaluationStatus: 'FAVOURABLE'}), extras()), /UNIFIED_V2_UNKNOWN_STATUS|UNIFIED_UNKNOWN_STATUS/);
    assert.throws(() => buildAttribution(succClaim({identity: {domain: 'P2_UNIT', namespace: 'NOPE_V1', canonicalId: 'U1'}}), extras()), /UNIFIED_V2_UNKNOWN_NAMESPACE/);
    assert.equal(buildAttribution(succClaim(), extras()).authority.domainAuthority.D2, 'NOT_APPLICABLE');
    const formation = buildAttribution(succClaim({identity: {domain: 'FORMATION_DEFINITION', namespace: 'M5_DEFINITION_V1', canonicalId: 'FD-01'}}), extras());
    assert.deepEqual(formation.authority.domainAuthority, {D2: 'HELD_NOT_ADOPTED', D4: 'HELD_NOT_ADOPTED', D5: 'HELD_NOT_ADOPTED'});
    assert.deepEqual(NAMESPACES.M3_P2_V1, {prefix: 'm3', layer: 'M3', kind: 'STAR_UNIT'});
    assert.deepEqual(Object.fromEntries(Object.entries(NAMESPACES).map(([k, v]) => [k, v.prefix])), PREFIX);
    assert.deepEqual([...LAYERS], ['M3', 'M3_ARCHIVE', 'M5', 'M6_LEGACY']);
    assert.deepEqual({...PEER_SCOPES}, {M3_P2_V1: 'M3_RULE_E', M5_DEFINITION_V1: 'M5_REGISTERED_FORMATIONS', LEGACY_P2_V1: 'M6_LEGACY_LIBRARY',
        LEGACY_NATAL_V1: 'M6_LEGACY_LIBRARY', LEGACY_FORMATION_V1: 'M6_LEGACY_LIBRARY', M3_ARCHIVE_V1: 'NONE'});
});

// ---------------------------------------------------------------------------------------------------- holds
test('holds: D2/D4/D5 are recommended contracts, NOT_ADOPTED, inactive; the contract set is pinned by an independently computed LF hash', () => {
    assert.deepEqual(Object.keys(HOLDS), ['D2', 'D4', 'D5', 'contractSet']);
    assert.deepEqual(['D2', 'D4', 'D5'].map(k => [HOLDS[k].status, HOLDS[k].active, HOLDS[k].contractId, HOLDS[k].recommendedOption, HOLDS[k].effect]), [
        ['NOT_ADOPTED', false, 'D2-FORMATION-AUTHORITY/v1', 'D2-C/v1', 'FORMATION_INTERPRETATION_UNAVAILABLE'],
        ['NOT_ADOPTED', false, 'D4-SYNTHESIS-METHOD/v1', 'D4-A/v1', 'SYNTHESIS_UNAVAILABLE'],
        ['NOT_ADOPTED', false, 'D5-VCD-BORROWING/v1', 'D5-B/v1-narrow', 'VCD_BORROWING_UNAVAILABLE']]);
    assert.ok(HOLDS.D2.constraints.includes('DISPUTED_OR_UNSOURCED_DEFINITION_NEVER_POSITIVE'));
    assert.ok(HOLDS.D4.constraints.includes('METHOD_NONE_EVERYWHERE'));
    assert.ok(HOLDS.D5.constraints.includes('OPPOSITE_GEOMETRY_NEVER_GRANTS_BORROWING'));
    assert.ok(['D2', 'D4', 'D5'].every(k => HOLDS[k].constraints.length >= 1));
    const text = readFileSync(join(repo, 'docs', 'planning', 'd2-d4-d5-contracts.v1.json'), 'utf8').replaceAll('\r\n', '\n');
    const doc = JSON.parse(text);
    assert.equal(doc.contractSetId, 'D2-D4-D5-CONTRACTS/v1');
    assert.equal(doc.status, 'RECOMMENDED_PENDING_OWNER_ADOPTION');
    assert.deepEqual(doc.contracts.map(c => [c.contractId, c.status]), [['D2-FORMATION-AUTHORITY/v1', 'RECOMMENDED_PENDING_OWNER_ADOPTION'],
        ['D4-SYNTHESIS-METHOD/v1', 'RECOMMENDED_PENDING_OWNER_ADOPTION'], ['D5-VCD-BORROWING/v1', 'D5-S1 RECOMMENDED_PENDING_OWNER_ADOPTION; D5-S1b, D5-S2, D5-S3 WITHHELD']]);
    assert.deepEqual({...HOLD_CONTRACT}, {id: 'D2-D4-D5-CONTRACTS/v1', lfSha256: createHash('sha256').update(text, 'utf8').digest('hex')});
    assert.deepEqual({...HOLDS.contractSet}, {...HOLD_CONTRACT});
    assert.ok(Object.isFrozen(HOLDS) && Object.isFrozen(HOLDS.D2) && Object.isFrozen(HOLDS.D5.constraints) && Object.isFrozen(HOLD_CONTRACT));
    assert.throws(() => {HOLDS.D4.status = 'ADOPTED';}, TypeError);
    assert.throws(() => {HOLDS.D5.active = true;}, TypeError);
});

test('schema pins the VCD D5 scope literals and every hold as NOT_ADOPTED / inactive', () => {
    assert.deepEqual(schema.$defs.palace.properties.vcd.properties.d5Scope.enum, ['D5-S1_RECOMMENDED_INACTIVE_NO_RECORD', 'D5-S2_WITHHELD', 'D5-S3_WITHHELD']);
    assert.deepEqual(schema.$defs.hold.properties.status, {const: 'NOT_ADOPTED'});
    assert.deepEqual(schema.$defs.hold.properties.active, {const: false});
    assert.deepEqual(schema.$defs.palace.properties.vcd.properties.borrowing, {const: 'HELD_D5'});
    assert.deepEqual(schema.$defs.palace.properties.vcd.properties.geometryGrantsBorrowing, {const: false});
    assert.deepEqual(schema.$defs.palace.properties.vcd.properties.borrowedClaimIds, {type: 'array', maxItems: 0});
});

// ---------------------------------------------------------------------------------------------------- schema (synthetic documents)
const ajv = new Ajv({strict: true, allErrors: true});
const compiled = ajv.compile(schema);
const palaceOf = id => ({palaceId: id, branchId: 1, isBodyPalace: id === 'menh', unitClaimIds: {M3: [], M6_LEGACY: []}, archiveClaimIds: [], natalClaimIds: [],
    byEvidenceClass: {APPLICABLE: [], NOT_APPLICABLE: [], UNKNOWN: [], CONTESTED: []}, declaredAnchorFormationClaimIds: [], matchedAnchorFormationClaimIds: [], disclosedClaimIds: [],
    vcd: {isVcd: false, oppositePalaceId: null, geometryClass: 'CALCULATED_PROJECT_GEOMETRY', borrowing: 'HELD_D5', borrowedClaimIds: [], geometryGrantsBorrowing: false,
        d5Scope: id === 'tu_tuc' ? 'D5-S1_RECOMMENDED_INACTIVE_NO_RECORD' : id === 'menh' ? 'D5-S2_WITHHELD' : 'D5-S3_WITHHELD'},
    interpretation: null, method: 'NONE', publication: 'WITHHELD'});
const statusCounts = {APPLIES: 1, APPLIES_UNDER_CONVENTION: 0, CONTESTED: 0, UNRESOLVED: 0, NOT_EVALUABLE: 0, DOES_NOT_APPLY: 0, EXCLUDED: 0};
const classCounts = {APPLICABLE: 1, NOT_APPLICABLE: 0, UNKNOWN: 0, CONTESTED: 0}, zeroStatus = Object.fromEntries(Object.keys(statusCounts).map(k => [k, 0])), zeroClass = Object.fromEntries(Object.keys(classCounts).map(k => [k, 0]));
const synthetic = () => structuredClone({
    schemaVersion: 'b3.private-unified-evidence/2', contextId: `unified2:${H}`,
    chart: {chartId: `natal:${H}`, revision: H, calculationRevision: H, profile: {}, conventionDigest: H, calendar: {}}, calculationProfile: {profile: {}, conventionDigest: H},
    revisions: {unifiedSourceRevision: H, moduleFingerprint: H, holdContract: {id: 'D2-D4-D5-CONTRACTS/v1', lfSha256: H},
        successor: {schemaVersion: 's', contextId: 'c', sourceRevision: H, resultDigest: H, software: {}}, layers: [{kind: 'LEGACY_V1', sourceRevision: H}],
        corpus: {legacyUnitsDigest: H, m3CorpusUnitsDigest: H, match: true}},
    layers: {m3: {schemaVersion: 's', registryIds: [], stats: {}}, m5: {schemaVersion: 's', sourceRevision: H, memberIds: []}, m6Legacy: {schemaVersion: 's', scope: 'x'}},
    identities: [{key: 'm3:U1', kind: 'STAR_UNIT', namespace: 'M3_P2_V1', canonicalId: 'U1', functionPalaceIds: ['menh'], sourceUnitDigest: H, successorClaimIds: ['u2:m3:U1'], alsoKnownAs: [], mappingStatus: 'NO_COUNTERPART'}],
    claims: [buildAttribution(succClaim(), extras())],
    crossLayer: {identityMappings: [], migrations: [], sharedIdentities: [], peerContexts: [], unresolvedPeerRelations: [], externalPeers: [], contradictions: [],
        notIntegrated: [{code: 'X', scope: 'Y', reason: 'Z'}], peerPrecedence: 'NONE', contradictionBasis: 'DECLARED_RELATIONS_DISPUTES_CONTESTED_AND_IDENTITY_CONFLICTS_ONLY', layerDivergence: 'DISCLOSED_NOT_A_CONTRADICTION'},
    palaces: ORDER.map(palaceOf),
    wholeChart: {palaceIds: [...ORDER], menhPalaceId: 'menh', bodyPalaceId: 'menh', claimCounts: {M3: 1, M3_ARCHIVE: 0, M5: 0, M6_LEGACY: 0},
        statusCounts: {M3: statusCounts, M3_ARCHIVE: zeroStatus, M5: zeroStatus, M6_LEGACY: zeroStatus}, evidenceClassCounts: {M3: classCounts, M3_ARCHIVE: zeroClass, M5: zeroClass, M6_LEGACY: zeroClass},
        contestedClaimIds: [], unknownClaimIds: [], unassignedClaimIds: [], dependsOnUnknownClaimIds: [], dependsOnContestedClaimIds: [], identityConflicts: [], synthesis: 'NONE', interpretation: null},
    holds: JSON.parse(JSON.stringify(HOLDS)),
    axes: {structuralApplicability: 'LAYER_EVALUATED', semanticSupport: 'NOT_ESTABLISHED', editorialApproval: 'NOT_ESTABLISHED', releasePermission: 'NOT_AUTHORIZED', interpretationAuthority: 'NONE'},
    method: 'NONE', publication: 'WITHHELD', publicationGrant: null, interpretation: null, route: null, resultDigest: H});

test('schema: the synthetic positive control (with a real buildAttribution claim) validates', () => {
    assert.equal(compiled(synthetic()), true, JSON.stringify(compiled.errors));
});

test('schema rejects forged interpretation, publication grant, changed semantic support, release permission, scores, extra properties and 11/13 palaces', () => {
    const mutations = {
        'top interpretation non-null': d => {d.interpretation = {content: 'x'};},
        'top interpretation empty string': d => {d.interpretation = '';},
        'publicationGrant non-null': d => {d.publicationGrant = {id: 1};},
        'publicationGrant false': d => {d.publicationGrant = false;},
        'route non-null': d => {d.route = '/x';},
        'method != NONE': d => {d.method = 'RULE_ENGINE';},
        'publication != WITHHELD': d => {d.publication = 'RELEASED';},
        'top semanticSupport changed': d => {d.axes.semanticSupport = 'ESTABLISHED';},
        'top editorialApproval changed': d => {d.axes.editorialApproval = 'APPROVED';},
        'top releasePermission changed': d => {d.axes.releasePermission = 'AUTHORIZED';},
        'top interpretationAuthority changed': d => {d.axes.interpretationAuthority = 'GRANTED';},
        'claim interpretation non-null': d => {d.claims[0].interpretation = {content: 'x'};},
        'claim interpretation field removed': d => {delete d.claims[0].interpretation;},
        'claim method': d => {d.claims[0].method = 'LLM';},
        'claim semanticSupport': d => {d.claims[0].axes.semanticSupport = 'SUPPORTED';},
        'claim editorialApproval': d => {d.claims[0].axes.editorialApproval = 'APPROVED';},
        'claim releasePermission': d => {d.claims[0].axes.releasePermission = 'AUTHORIZED';},
        'claim publication grant': d => {d.claims[0].authority.publication.grant = {id: 1};},
        'claim publication status': d => {d.claims[0].authority.publication.status = 'PUBLISHED';},
        'claim interpretationAuthority': d => {d.claims[0].authority.interpretationAuthority = 'EDITORIAL';},
        'claim editorial review bound': d => {d.claims[0].authority.editorialReview = {state: 'BOUND', reviewId: 'r'};},
        'claim release authority bound': d => {d.claims[0].authority.releaseAuthority.authorityId = 'a';},
        'claim source authenticated': d => {d.claims[0].source.authentication = 'AUTHENTICATED';},
        'claim rights cleared': d => {d.claims[0].source.rights = 'CLEARED';},
        'claim D4 adopted': d => {d.claims[0].authority.domainAuthority.D4 = 'ADOPTED';},
        'claim breaking condition effect': d => {d.claims[0].breakingConditions = {exclusions: [], qualifiers: [], interpretiveEffect: 'AUTHORIZED'};},
        'claim unknown status': d => {d.claims[0].structural.status = 'FAVOURABLE';},
        'claim unknown evidence class': d => {d.claims[0].structural.evidenceClass = 'ADVERSE';},
        'claim unknown positive cap': d => {d.claims[0].structural.positiveCap = 'POSITIVE_ALLOWED';},
        'claim unknown structural axis': d => {d.claims[0].axes.structuralApplicability = 'GOOD';},
        'claim score': d => {d.claims[0].score = 1;},
        'claim extra property': d => {d.claims[0].verdict = 'x';},
        'claim extra nested property': d => {d.claims[0].structural.polarity = 'x';},
        'claim missing field': d => {delete d.claims[0].unknownProvenance;},
        'claim empty ineligibility': d => {d.claims[0].ineligibilityReasons = [];},
        'claim id without u2 prefix': d => {d.claims[0].claimId = 'M3:unit:U1';},
        'claim mapping status invented': d => {d.claims[0].mapping.status = 'SAME_UNIT';},
        'claim migration merged': d => {d.claims[0].migration.status = 'MERGED';},
        'claim migration unknown status': d => {d.claims[0].migration.status = 'MIGRATION_ACTIVATED';},
        'claim migration successor missing': d => {delete d.claims[0].migration.successor;},
        'claim migration successor extra': d => {d.claims[0].migration.successor.merged = true;},
        'top extra property': d => {d.score = 0.5;},
        'top fortune field': d => {d.fortune = 'x';},
        'wholeChart extra': d => {d.wholeChart.fortuneScore = 1;},
        'wholeChart synthesis': d => {d.wholeChart.synthesis = 'SUMMARY';},
        'wholeChart interpretation': d => {d.wholeChart.interpretation = {content: 'x'};},
        'palace extra': d => {d.palaces[0].score = 1;},
        'palace interpretation': d => {d.palaces[0].interpretation = {content: 'x'};},
        'palace method': d => {d.palaces[0].method = 'RULE';},
        'palace publication': d => {d.palaces[0].publication = 'RELEASED';},
        'palace natal claims': d => {d.palaces[0].natalClaimIds = ['u2:natal:H-HOUR-01'];},
        'borrowed claim ids': d => {d.palaces[0].vcd.borrowedClaimIds = ['u2:m3:U1'];},
        'borrowing adopted': d => {d.palaces[0].vcd.borrowing = 'ADOPTED';},
        'geometry grants borrowing': d => {d.palaces[0].vcd.geometryGrantsBorrowing = true;},
        'geometry class': d => {d.palaces[0].vcd.geometryClass = 'CLASSICAL_BORROWING';},
        'd5 scope adopted': d => {d.palaces[0].vcd.d5Scope = 'D5-S1_ADOPTED';},
        '11 palaces': d => {d.palaces.pop();},
        '13 palaces': d => {d.palaces.push(palaceOf('than'));},
        '13 palace ids': d => {d.wholeChart.palaceIds.push('than');},
        'D4 adopted': d => {d.holds.D4.status = 'ADOPTED';},
        'D2 active': d => {d.holds.D2.active = true;},
        'D5 constraints empty': d => {d.holds.D5.constraints = [];},
        'hold contract set id': d => {d.holds.contractSet.id = 'D2-D4-D5-CONTRACTS/v2';},
        'peer precedence': d => {d.crossLayer.peerPrecedence = 'FORMATION_FIRST';},
        'contradiction basis': d => {d.crossLayer.contradictionBasis = 'ANY_DIVERGENCE';},
        'layer divergence': d => {d.crossLayer.layerDivergence = 'CONTRADICTION';},
        'mapping pair status': d => {d.crossLayer.identityMappings = [{canonicalId: 'U1', members: [], pairs: [{left: 'a', right: 'b', status: 'MERGED', reasonCodes: []}]}];},
        'migration activated': d => {d.crossLayer.migrations = [{key: 'archive:A', declaredTarget: 'U1', targetKeys: [], status: 'MIGRATION_ACTIVATED'}];},
        'identity key namespace': d => {d.identities[0].key = 'unit:U1';},
        'wrong schema version': d => {d.schemaVersion = 'b3.private-unified-evidence/1';},
        'bad digest': d => {d.resultDigest = 'zz';},
        'bad context id': d => {d.contextId = `unified:${H}`;},
        'missing section': d => {delete d.holds;}};
    for (const [label, mutate] of Object.entries(mutations)) {
        const d = synthetic(); mutate(d);
        assert.equal(compiled(d), false, label);
    }
});

test('schema: a claim is valid on its own sub-schema and the claim sub-schema rejects extra and forged fields', () => {
    const claimCheck = ajv.getSchema('b3.private-unified-evidence/2#/$defs/claim');
    assert.ok(claimCheck);
    const good = buildAttribution(succClaim(), extras());
    assert.equal(claimCheck(good), true, JSON.stringify(claimCheck.errors));
    for (const [label, bad] of [['interpretation', {...good, interpretation: 'x'}], ['extra', {...good, extra: 1}], ['score', {...good, score: 3}],
        ['axes', {...good, axes: {...good.axes, semanticSupport: 'ESTABLISHED'}}]]) assert.equal(claimCheck(bad), false, label);
});

// ---------------------------------------------------------------------------------------------------- API surface without loading
test('the V2 API refuses overrides and unprepared handles before touching any layer', () => {
    assert.equal(UNIFIED_V2_VERSION, 'b3.private-unified-evidence/2');
    for (const args of [['x'], [undefined], [{root: '/tmp'}], [null]]) assert.throws(() => loadUnifiedEvidenceV2(...args), /UNIFIED_V2_OVERRIDES_FORBIDDEN/);
    assert.throws(() => createUnifiedEvidenceV2(), /UNIFIED_V2_OVERRIDES_FORBIDDEN/);
    assert.throws(() => createUnifiedEvidenceV2({}, {}), /UNIFIED_V2_OVERRIDES_FORBIDDEN/);
    assert.throws(() => evaluateUnifiedEvidenceV2({}), /UNIFIED_V2_OVERRIDES_FORBIDDEN/);
    assert.throws(() => evaluateUnifiedEvidenceV2({}, {}), /UNIFIED_V2_UNPREPARED_SOURCE/);
    assert.throws(() => projectUnifiedEvidenceV2({}), /UNIFIED_V2_UNPREPARED_EVALUATION/);
    assert.throws(() => projectUnifiedEvidenceV2(), /UNIFIED_V2_OVERRIDES_FORBIDDEN/);
    assert.throws(() => resolveUnifiedEvidenceV2({}, 'u2:m3:x'), /UNIFIED_V2_UNPREPARED_EVALUATION/);
    assert.throws(() => resolveUnifiedEvidenceV2({}), /UNIFIED_V2_OVERRIDES_FORBIDDEN/);
    assert.deepEqual(validateUnifiedEvidenceV2({}, {}, {}, {}), {valid: false});
    assert.deepEqual(validateUnifiedEvidenceV2(), {valid: false});
    const bad = prepareUnifiedChartV2({input: {year: 1993}});
    assert.equal(bad.valid, false);
    assert.equal(bad.handle, null);
    assert.deepEqual(bad.reasonCodes, ['UNIFIED_V2_INVALID_COMMITTED_CHART']);
    assert.deepEqual(prepareUnifiedChartV2().reasonCodes.length, 1);
    assert.deepEqual(prepareUnifiedChartV2({}, {}).reasonCodes, ['UNIFIED_V2_OVERRIDES_FORBIDDEN']);
    assert.ok(Object.isFrozen(bad) && Object.isFrozen(bad.reasonCodes));
});

test('bounds: V2 limits are literal and an oversized value is rejected, never truncated', () => {
    assert.deepEqual({...UNIFIED_V2_LIMITS}, {nodes: 524288, depth: 32, keys: 4096, string: 24000, bytes: 6 * 1024 * 1024});
    assert.equal(withinBytes({a: [1, 2, 'x']}), JSON.stringify({a: [1, 2, 'x']}).length);
    assert.throws(() => withinBytes({a: 'x'.repeat(100)}, {...UNIFIED_V2_LIMITS, bytes: 50}), /UNIFIED_V2_OUTPUT_LIMIT/);
    assert.throws(() => withinBytes('x'.repeat(24001)), /UNIFIED_V2_OUTPUT_LIMIT/);
    let deep = {}; for (let i = 0; i < 40; i++) deep = {d: deep};
    assert.throws(() => withinBytes(deep), /UNIFIED_V2_OUTPUT_LIMIT/);
});

// ---------------------------------------------------------------------------------------------------- isolation
const v2Files = () => walk(moduleDir).filter(f => !relative(moduleDir, f).replaceAll('\\', '/').startsWith('tools/'));
const importsOf = text => [...text.matchAll(/(?:^|\n)\s*(?:import|export)\b[^;'"]*?\bfrom\s*['"]([^'"]+)['"]/g)].map(m => m[1]).sort();

test('nothing under backend/src or frontend/src references the V2 module', () => {
    const files = [...walk(join(backend, 'src')), ...walk(join(repo, 'frontend', 'src'))];
    assert.ok(files.length > 100, 'scan actually found the source trees');
    const hits = files.filter(f => /unifiedEvidenceV2/i.test(readFileSync(f).toString('utf8'))).map(f => f.replaceAll('\\', '/'));
    assert.deepEqual(hits, []);
    const server = readFileSync(join(backend, 'server.js'), 'utf8');
    assert.ok(!/private[\\/]/.test(server) && !/unifiedEvidence/i.test(server), 'server.js imports nothing from private/');
    const holders = walk(join(backend, 'scripts')).filter(f => /\.(js|mjs|cjs)$/.test(f));
    assert.deepEqual(holders.filter(f => /private[\\/]+unifiedEvidenceV2/.test(readFileSync(f, 'utf8'))), [], 'no script imports V2 (the benchmark lives in the V2 tools directory)');
});

test('V2 module files are exactly the reviewed set and have no server, network, environment, console, storage, clock, random or write surface', () => {
    const names = v2Files().map(f => relative(moduleDir, f).replaceAll('\\', '/')).sort();
    assert.deepEqual(names, ['attribution.js', 'bounds.js', 'contract.v2.schema.json', 'holds.js', 'index.js', 'mapping.js']);
    const banned = [/\bexpress\b/, /\bfetch\s*\(/, /process\.env/, /console\./, /localStorage/, /sessionStorage/, /writeFile/, /appendFile/, /Date\.now/, /new Date\b/, /Math\.random/, /randomUUID/,
        /\b(app|router)\.(get|post|put|delete|patch|use|all)\s*\(/, /from\s+['"](node:)?(http|https|net|child_process|worker_threads|dns|tls)['"]/, /\brequire\s*\(/,
        /\bimport\s*\(/, /createRequire/, /\beval\s*\(/, /new Function\s*\(/, /process\.(argv|exit|stdout|stderr)/];
    for (const file of v2Files()) {
        const text = readFileSync(file, 'utf8');
        for (const pattern of banned) assert.ok(!pattern.test(text), `${relative(moduleDir, file)} matches ${pattern}`);
    }
});

test('V2 index, mapping, attribution, holds and bounds import only from the explicit allow list', () => {
    const expected = {
        'index.js': ['./attribution.js', './bounds.js', './contract.v2.schema.json', './holds.js', './mapping.js', '../../src/engine/palaceCatalog.js',
            '../../src/knowledge/semantics/m6Successor/index.js', 'ajv', 'node:fs', 'node:util'],
        'mapping.js': ['./bounds.js'],
        'attribution.js': ['./bounds.js', '../unifiedEvidence/peerContext.js', '../unifiedEvidence/peerContext.js'],
        'holds.js': ['./bounds.js', 'node:crypto', 'node:fs'],
        'bounds.js': ['../../src/knowledge/semantics/plainSnapshot.js', '../../src/knowledge/stars/starContent.js']};
    for (const [file, list] of Object.entries(expected)) assert.deepEqual(importsOf(readFileSync(join(moduleDir, file), 'utf8')), [...list].sort(), file);
    for (const file of Object.keys(expected)) {
        const text = readFileSync(join(moduleDir, file), 'utf8');
        for (const spec of importsOf(text)) assert.ok(/^(\.\.?\/|node:|ajv$)/.test(spec), `${file}: ${spec}`);
        // The evaluator reads the successor through its public index only, never a layer evaluator.
        assert.ok(!/evaluateP2CrossWave|evaluateM5ForP3|aggregateM6Evidence|castLocalChart|prepareV3Chart/.test(text), `${file} must not call a layer evaluator`);
    }
    // The evaluator never imports its own tools directory, and the tools directory is not part of the fingerprinted surface.
    for (const f of v2Files()) assert.ok(!/['"][^'"]*\/tools\//.test(readFileSync(f, 'utf8')), relative(moduleDir, f));
    const index = readFileSync(join(moduleDir, 'index.js'), 'utf8');
    assert.ok(!/from\s*['"][^'"]*(?:unifiedEvidence\/index|src\/knowledge\/semantics\/(?:interpretationV3|m5P3Adapter|m6Evidence)\/)/.test(index));
});

test('the V1 helpers reused by V2 are exactly the V1 module exports (no copy)', () => {
    const text = readFileSync(join(moduleDir, 'attribution.js'), 'utf8');
    assert.match(text, /export \{classifyStructuralStatus, capStructural, bindPeerContexts, DISPUTE_RELATION_CLASSES, EVIDENCE_CLASSES, STRUCTURAL_STATUSES\} from '\.\.\/unifiedEvidence\/peerContext\.js'/);
    for (const name of ['function classifyStructuralStatus', 'function capStructural', 'function bindPeerContexts'])
        assert.ok(!text.includes(name), `${name} must not be re-implemented in attribution.js`);
});
