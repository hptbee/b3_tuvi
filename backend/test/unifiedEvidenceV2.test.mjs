// Private unified evidence V2 (b3.private-unified-evidence/2) over the M6 Successor V2. Evidence classes: engine-cast REF001 and a second
// ENGINE_CAST chart. Every expectation is an independent literal (existing layer tests, handoff documents, raw layer data) or comes from a
// DIRECT independent call of the successor / legacy M6 / M5 adapter — never from the V2 evaluator under test. No expectation here defines
// an interpretation outcome; these are engineering/source-comparative controls, not independently verified natal goldens.
import test from 'node:test';
import assert from 'node:assert/strict';
import {PALACE_FUNCTION_ORDER} from '../src/engine/palaceCatalog.js';
import {canonicalJson, sha256Hex} from '../src/knowledge/stars/starContent.js';
import * as s from '../src/knowledge/semantics/m6Successor/index.js';
import {loadM6Evidence, prepareM6Chart, aggregateM6Evidence, projectM6Evidence} from '../src/knowledge/semantics/m6Evidence/index.js';
import {loadM5P3Adapter, prepareM5P3Chart, evaluateM5ForP3, projectM5P3Evidence} from '../src/knowledge/semantics/m5P3Adapter/index.js';
import * as v2 from '../private/unifiedEvidenceV2/index.js';
import {REF001, committed} from './helpers/m6Fixtures.mjs';

const ORDER = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
const SECOND = {year: 1993, month: 3, day: 11, hour: 12, gender: 1};
const PREFIX = {M3_P2_V1: 'm3', LEGACY_P2_V1: 'legacy', LEGACY_NATAL_V1: 'natal', LEGACY_FORMATION_V1: 'legacyformation', M5_DEFINITION_V1: 'm5', M3_ARCHIVE_V1: 'archive'};
const LAYER = {M3_P2_V1: 'M3', M3_ARCHIVE_V1: 'M3_ARCHIVE', M5_DEFINITION_V1: 'M5', LEGACY_P2_V1: 'M6_LEGACY', LEGACY_NATAL_V1: 'M6_LEGACY', LEGACY_FORMATION_V1: 'M6_LEGACY'};
const STATUSES = ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'UNRESOLVED', 'NOT_EVALUABLE', 'DOES_NOT_APPLY', 'EXCLUDED'];
const CLASS = {APPLIES: 'APPLICABLE', APPLIES_UNDER_CONVENTION: 'APPLICABLE', DOES_NOT_APPLY: 'NOT_APPLICABLE', EXCLUDED: 'NOT_APPLICABLE', UNRESOLVED: 'UNKNOWN', NOT_EVALUABLE: 'UNKNOWN', CONTESTED: 'CONTESTED'};
const keyOf = c => `${PREFIX[c.identity.namespace]}:${c.identity.canonicalId}`;
const sorted = rows => [...rows].sort();
const hashOf = x => sha256Hex(canonicalJson(x));
const deepFrozen = x => x === null || typeof x !== 'object' || (Object.isFrozen(x) && Object.values(x).every(deepFrozen));
const keysOf = (x, out = new Set()) => {if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) {out.add(k); keysOf(v, out);} return out;};

// One heavy load for the whole file (about 40 s: Wave 1, Wave 2, M5 and M6 sources behind the successor).
const runtime = s.createM6Successor([s.loadM6LegacySource(), s.loadM6M3Source(), s.loadM6M5Source()]);
const source = v2.createUnifiedEvidenceV2(runtime);
const request = {A: committed(REF001).request, B: committed(SECOND).request};
const direct = Object.fromEntries(Object.entries(request).map(([k, req]) => {
    const ev = s.aggregateM6Successor(runtime, s.prepareM6SuccessorChart(req).handle);
    return [k, {ev, dto: s.projectM6Successor(ev)}];
}));
const prep = Object.fromEntries(Object.entries(request).map(([k, req]) => [k, v2.prepareUnifiedChartV2(req)]));
const evaluation = Object.fromEntries(Object.entries(prep).map(([k, p]) => [k, v2.evaluateUnifiedEvidenceV2(source, p.handle)]));
const dto = Object.fromEntries(Object.entries(evaluation).map(([k, e]) => [k, v2.projectUnifiedEvidenceV2(e)]));
const A = dto.A, B = dto.B, dA = direct.A, dB = direct.B;
const claim = id => A.claims.find(c => c.claimId === id);
const ofLayer = layer => A.claims.filter(c => c.layer === layer);
const bySuccessor = d => new Map(d.claims.map(c => [c.ids.successorClaimId, c]));
const forgedValid = (mutate, which = 'A') => {
    const clone = JSON.parse(JSON.stringify(dto[which]));
    mutate(clone);
    const {resultDigest, ...content} = clone;
    clone.resultDigest = hashOf(content);
    return v2.validateUnifiedEvidenceV2(clone, evaluation[which], source, prep[which].handle).valid;
};

// ---- independent expectations computed ONLY from the DIRECT successor (evaluation + DTO + resolver + corpus-binding inspector) ----
const independent = ref => {
    const claims = ref.dto.claims;
    const byNs = Object.fromEntries(Object.keys(PREFIX).map(n => [n, new Map(claims.filter(c => c.identity.namespace === n).map(c => [c.identity.canonicalId, c]))]));
    // Verified same-pinned-corpus pairs: the legacy and M3 pinned corpora share a digest, the M3 unit is the corpus handle's own member, and the palace anchors agree.
    const binding = s.inspectM6SuccessorCorpusBinding(ref.ev), verified = new Set();
    const corpusSame = typeof binding.legacyUnitsDigest === 'string' && binding.legacyUnitsDigest === binding.m3?.corpusUnitsDigest;
    for (const [id, l] of byNs.LEGACY_P2_V1) {
        const m = byNs.M3_P2_V1.get(id);
        if (corpusSame && m && binding.m3.corpusHandleUnitIds.includes(id) && JSON.stringify(l.palaceIds) === JSON.stringify(m.palaceIds)) {verified.add(`legacy:${id}`); verified.add(`m3:${id}`);}
    }
    // Source-declared archive links via the direct resolver.
    const links = new Map();
    for (const [id, a] of byNs.M3_ARCHIVE_V1) {
        const t = s.resolveM6SuccessorEvidence(ref.ev, a.evidenceId).source?.existingEncoding?.candidateId;
        if (typeof t === 'string' && t.length) links.set(`archive:${id}`, t);
    }
    const migrationStatus = dc => {
        const key = keyOf(dc), succ = dc.migration?.status ?? 'NONE';
        return links.has(key) ? 'MIGRATION_NOT_ACTIVATED' : succ === 'NONE' ? 'NONE' : verified.has(key) ? 'RESOLVED_BY_VERIFIED_MAPPING' : 'MIGRATION_UNRESOLVED';
    };
    const expectedMigration = dc => {
        const key = keyOf(dc), target = links.get(key) ?? null;
        return {status: migrationStatus(dc), declaredTarget: target,
            targetKeys: target === null ? [] : sorted(claims.filter(c => c.identity.canonicalId === target && keyOf(c) !== key).map(keyOf)),
            successor: {status: dc.migration?.status ?? 'NONE', target: dc.migration?.target ?? null}};
    };
    // Peers: mirror the binding rule against the direct claim set only.
    const legacyPrefixes = [['LEGACY_P2_V1', 'legacy'], ['LEGACY_NATAL_V1', 'natal'], ['LEGACY_FORMATION_V1', 'legacyformation']];
    const peerOf = (dc, p) => {
        const ns = dc.identity.namespace, id = p.unitId ?? p.definitionId;
        if (ns === 'M3_P2_V1') return byNs.M3_P2_V1.has(id) ? {key: `m3:${id}`, present: true} : {key: `external:${id}`, present: false};
        if (ns === 'M5_DEFINITION_V1') return {key: `m5:${id}`, present: byNs.M5_DEFINITION_V1.has(id)};
        const hit = legacyPrefixes.find(([n]) => byNs[n].has(id));
        return hit ? {key: `${hit[1]}:${id}`, present: true} : {key: `external:${id}`, present: false};
    };
    const peers = dc => dc.identity.namespace === 'M3_ARCHIVE_V1' ? [] : dc.peerDependencies.map(p => {
        const {key, present} = peerOf(dc, p);
        return {relationId: p.relationId, peerKey: key, peerResult: p.result, present};
    });
    const peerCodes = dc => sorted(new Set(peers(dc).flatMap(p => [
        ...(!p.present ? [`PEER_MISSING:${p.peerKey}`] : []),
        ...(['UNRESOLVED', 'NOT_EVALUABLE'].includes(p.peerResult) ? [`PEER_UNKNOWN:${p.peerKey}`] : []),
        ...(p.peerResult === 'CONTESTED' ? [`PEER_CONTESTED:${p.peerKey}`] : [])])));
    return {byNs, binding, verified, links, migrationStatus, expectedMigration, peers, peerCodes};
};
const ind = {A: independent(dA), B: independent(dB)};
// Current source-registry census: five Wave2f units add five M3 identities and 46 relations;
// the pre-existing main relation successors add eight more relations, and the remaining-Mệnh
// LIVE_PEER successor file adds nine UNRESOLVED relations (SHA-256
// e005d8e52e03d4441c4b73c9c64d4b59e4ca856c0f68a3324bb10e1563916a53). Independent traversal of the source-registered graph
// (no V2/M6/planner imports) yields 640 units,617 edges,333 components,max59,
// 141 missing-reference edges and75 distinct M3 external IDs. See the Wave2f takeover audit.
// All status and claim comparisons below still use direct layer controls; counts are not applicability or approval.
// Observed on REF001 after the independent rule (direct successor + direct archive links + direct corpus binding) agreed with V2.
const PINNED_MIGRATION_COUNTS = {
    LEGACY_FORMATION_V1: {NONE: 8}, LEGACY_NATAL_V1: {NONE: 5}, LEGACY_P2_V1: {MIGRATION_UNRESOLVED: 15, RESOLVED_BY_VERIFIED_MAPPING: 104},
    M3_ARCHIVE_V1: {MIGRATION_NOT_ACTIVATED: 9, MIGRATION_UNRESOLVED: 16}, M3_P2_V1: {NONE: 536, RESOLVED_BY_VERIFIED_MAPPING: 104}, M5_DEFINITION_V1: {NONE: 7}};
const PINNED_D4_COUNT = 6;

test('preparation and control: both charts prepare, and an untouched JSON copy validates', () => {
    assert.equal(prep.A.valid, true); assert.equal(prep.B.valid, true);
    assert.equal(A.schemaVersion, 'b3.private-unified-evidence/2');
    assert.equal(A.chart.revision, 'bd5ff89ae580486aa4fcc7041274ed0ad4d614dd117fea1a576769da4f18434a');
    assert.notEqual(A.chart.revision, B.chart.revision);
    assert.equal(A.chart.chartId, `natal:${A.chart.revision}`);
    assert.equal(A.chart.calculationRevision, A.chart.revision);
    assert.deepEqual(A.calculationProfile, {profile: A.chart.profile, conventionDigest: A.chart.conventionDigest});
    assert.equal(A.chart.conventionDigest, dA.dto.context.chart.conventionDigest);
    assert.equal(v2.validateUnifiedEvidenceV2(JSON.parse(JSON.stringify(A)), evaluation.A, source, prep.A.handle).valid, true);
    assert.equal(v2.validateUnifiedEvidenceV2(JSON.parse(JSON.stringify(B)), evaluation.B, source, prep.B.handle).valid, true);
});

for (const [label, d, ref] of [['REF001', A, dA], ['second chart', B, dB]]) {
    test(`${label}: every V2 claim equals its direct successor claim (id, evidence id, status, source unit digest, conditions, exclusions)`, () => {
        assert.equal(d.claims.length, ref.dto.claims.length);
        const mine = bySuccessor(d);
        assert.equal(mine.size, ref.dto.claims.length, 'exactly one V2 claim per successor claim');
        for (const dc of ref.dto.claims) {
            const c = mine.get(dc.claimId);
            assert.ok(c, dc.claimId);
            assert.equal(c.claimId, `u2:${keyOf(dc)}`);
            assert.equal(c.subjectKey, keyOf(dc));
            assert.equal(c.layer, LAYER[dc.identity.namespace]);
            assert.deepEqual(c.identity, dc.identity);
            assert.equal(c.ids.successorEvidenceId, dc.evidenceId);
            assert.equal(c.structural.status, dc.evaluationStatus, dc.claimId);
            assert.equal(c.source.sourceUnitDigest, dc.sourceUnitDigest ?? null);
            assert.equal(c.source.sourceRevision, dc.sourceRevision);
            assert.deepEqual(c.conditions, {evidenceId: dc.conditions.evidenceId, pointer: dc.conditions.pointer, digest: dc.conditions.digest});
            assert.deepEqual(c.exclusions, {evidenceId: dc.exclusions.evidenceId, pointer: dc.exclusions.pointer, digest: dc.exclusions.digest});
            assert.equal(c.chartRevision, d.chart.revision); assert.equal(c.calculationRevision, d.chart.revision); assert.equal(c.profileDigest, d.chart.conventionDigest);
            assert.equal(c.identityConflict, false);
            assert.deepEqual(c.source.completeness, dc.completeness);
            assert.equal(c.source.binding, dc.axes.SOURCE_BOUND);
            assert.deepEqual(c.structural.evidenceClass, CLASS[dc.evaluationStatus] === 'APPLICABLE' && c.structural.capApplied ? 'UNKNOWN' : CLASS[dc.evaluationStatus]);
        }
        assert.equal(new Set(d.claims.map(c => c.claimId)).size, d.claims.length);
        assert.deepEqual(d.claims.map(c => c.claimId), sorted(d.claims.map(c => c.claimId)));
        assert.equal(d.revisions.successor.resultDigest, ref.dto.resultDigest);
        assert.equal(d.revisions.successor.contextId, ref.dto.contextId);
        assert.equal(d.revisions.successor.sourceRevision, ref.dto.context.sourceRevision);
        assert.deepEqual(d.revisions.layers, ref.dto.context.sources.map(x => ({kind: x.kind, sourceRevision: x.sourceRevision})));
        assert.deepEqual(d.wholeChart.identityConflicts, ref.dto.wholeChart.identityConflicts);
        assert.deepEqual(ref.dto.wholeChart.identityConflicts, []);
    });

    test(`${label}: layer census, status counts and the unassigned natal claims`, () => {
        const layerCounts = {M3: 0, M3_ARCHIVE: 0, M5: 0, M6_LEGACY: 0};
        const statusCounts = Object.fromEntries(Object.keys(layerCounts).map(l => [l, Object.fromEntries(STATUSES.map(x => [x, 0]))]));
        for (const dc of ref.dto.claims) {layerCounts[LAYER[dc.identity.namespace]]++; statusCounts[LAYER[dc.identity.namespace]][dc.evaluationStatus]++;}
        assert.deepEqual(d.wholeChart.claimCounts, layerCounts);
        assert.deepEqual(d.wholeChart.statusCounts, statusCounts);
        for (const layer of Object.keys(layerCounts)) assert.deepEqual(Object.keys(d.wholeChart.statusCounts[layer]), STATUSES);
        assert.equal(Object.values(d.wholeChart.claimCounts).reduce((a, b) => a + b, 0), 804);
        // Class counts are the status classification of the direct statuses, minus capped positives (M5 caps never apply on a DOES_NOT_APPLY chart).
        for (const layer of Object.keys(layerCounts)) assert.equal(Object.values(d.wholeChart.evidenceClassCounts[layer]).reduce((a, b) => a + b, 0), layerCounts[layer]);
        assert.deepEqual(d.wholeChart.unassignedClaimIds, ['u2:natal:H-HOUR-01', 'u2:natal:H-HOUR-02', 'u2:natal:H-MC-01', 'u2:natal:H-MC-02', 'u2:natal:H-MC-03']);
        assert.ok(ref.dto.claims.filter(c => c.identity.namespace === 'LEGACY_NATAL_V1').every(c => c.palaceIds.length === 0));
        assert.ok(d.palaces.every(p => p.natalClaimIds.length === 0));
    });

    test(`${label}: 12 function palaces in order, direct M3 membership, body palace and formations outside the evidence buckets`, () => {
        assert.deepEqual([...PALACE_FUNCTION_ORDER], ORDER);
        assert.deepEqual(d.palaces.map(p => p.palaceId), ORDER);
        assert.deepEqual(d.wholeChart.palaceIds, ORDER);
        assert.equal(d.palaces.length, 12);
        assert.ok(!d.palaces.some(p => p.palaceId === 'than') && !d.wholeChart.palaceIds.includes('than'));
        assert.equal(d.wholeChart.menhPalaceId, 'menh');
        assert.equal(d.wholeChart.bodyPalaceId, ref.dto.wholeChart.bodyPalaceId);
        assert.deepEqual(d.palaces.filter(p => p.isBodyPalace).map(p => p.palaceId), [ref.dto.wholeChart.bodyPalaceId]);
        for (const p of d.palaces) {
            const here = (ns) => ref.dto.claims.filter(c => c.identity.namespace === ns && c.palaceIds.includes(p.palaceId)).map(c => `u2:${keyOf(c)}`);
            assert.deepEqual(p.unitClaimIds.M3, sorted(here('M3_P2_V1')), `${p.palaceId} M3`);
            assert.deepEqual(p.unitClaimIds.M6_LEGACY, sorted(here('LEGACY_P2_V1')), `${p.palaceId} legacy`);
            assert.deepEqual(p.archiveClaimIds, sorted(here('M3_ARCHIVE_V1')), `${p.palaceId} archives`);
            assert.deepEqual(p.declaredAnchorFormationClaimIds, sorted([...here('M5_DEFINITION_V1'), ...here('LEGACY_FORMATION_V1')]), `${p.palaceId} formations`);
            // Class partition is exhaustive over unit claims; formations, archives and natal claims never enter a bucket.
            assert.deepEqual(sorted(Object.values(p.byEvidenceClass).flat()), sorted([...p.unitClaimIds.M3, ...p.unitClaimIds.M6_LEGACY]), p.palaceId);
            assert.ok(Object.values(p.byEvidenceClass).flat().every(id => id.startsWith('u2:m3:') || id.startsWith('u2:legacy:')), `${p.palaceId}: only unit claims in buckets`);
            assert.deepEqual(Object.keys(p.byEvidenceClass), ['APPLICABLE', 'NOT_APPLICABLE', 'UNKNOWN', 'CONTESTED']);
            assert.deepEqual([p.interpretation, p.method, p.publication], [null, 'NONE', 'WITHHELD']);
            const dp = ref.dto.palaces.find(x => x.palaceId === p.palaceId);
            assert.equal(p.branchId, dp.branchId);
            assert.equal(p.vcd.isVcd, dp.vcd.isVcd, p.palaceId);
            assert.equal(p.vcd.oppositePalaceId, dp.vcd.oppositePalaceId, p.palaceId);
        }
        assert.ok(d.palaces.every(p => p.matchedAnchorFormationClaimIds.every(id => id.startsWith('u2:m5:'))));
    });

    test(`${label}: every claim status in the shared identities and the compatibility mapping equals the direct successor`, () => {
        const mine = bySuccessor(d), byKey = new Map(ref.dto.claims.map(c => [keyOf(c), c]));
        for (const x of d.crossLayer.sharedIdentities) {
            const m3 = byKey.get(`m3:${x.canonicalId}`), legacy = byKey.get(`legacy:${x.canonicalId}`);
            assert.equal(x.m3Status, m3.evaluationStatus); assert.equal(x.legacyStatus, legacy.evaluationStatus);
            assert.equal(x.agreement, m3.evaluationStatus === legacy.evaluationStatus ? 'AGREES_ON_THIS_CHART' : 'DIVERGES_ON_THIS_CHART');
            assert.equal(mine.get(m3.claimId).mapping.status, 'VERIFIED_SAME_PINNED_CORPUS_CONTENT');
            assert.deepEqual(mine.get(m3.claimId).mapping.counterpartClaimIds, [`u2:legacy:${x.canonicalId}`]);
            assert.ok(!('winner' in x) && !('resolved' in x));
        }
        assert.equal(d.crossLayer.sharedIdentities.length, 104);
    });
}

test('REF001: layer census is 804 = 640 M3 + 25 archive + 7 M5 + 132 legacy (119 P2, 5 natal, 8 formations)', () => {
    const ns = {};
    for (const c of dA.dto.claims) ns[c.identity.namespace] = (ns[c.identity.namespace] ?? 0) + 1;
    assert.deepEqual(ns, {M3_P2_V1: 640, LEGACY_P2_V1: 119, LEGACY_NATAL_V1: 5, LEGACY_FORMATION_V1: 8, M3_ARCHIVE_V1: 25, M5_DEFINITION_V1: 7});
    assert.deepEqual(A.wholeChart.claimCounts, {M3: 640, M3_ARCHIVE: 25, M5: 7, M6_LEGACY: 132});
    assert.equal(A.claims.length, 804);
    assert.equal(A.claims.filter(c => c.identity.namespace === 'LEGACY_P2_V1').length, 119);
    assert.equal(A.claims.filter(c => c.identity.namespace === 'LEGACY_NATAL_V1').length, 5);
    assert.equal(A.claims.filter(c => c.identity.namespace === 'LEGACY_FORMATION_V1').length, 8);
    assert.deepEqual(A.identities.filter(i => i.kind !== 'EXTERNAL_PEER').length, new Set(A.claims.map(c => c.subjectKey)).size);
});

test('REF001: legacy P2 palace membership literal (V1 handoff) and the 15 + 104 + 5 mapping split', () => {
    assert.deepEqual(A.palaces.map(p => p.unitClaimIds.M6_LEGACY.length), [20, 11, 12, 7, 10, 12, 9, 7, 4, 15, 12, 0]);
    assert.equal(A.palaces.reduce((n, p) => n + p.unitClaimIds.M6_LEGACY.length, 0), 119);
    const legacy = A.claims.filter(c => c.identity.namespace === 'LEGACY_P2_V1');
    const verified = legacy.filter(c => c.mapping.status === 'VERIFIED_SAME_PINNED_CORPUS_CONTENT'), rest = legacy.filter(c => c.mapping.status !== 'VERIFIED_SAME_PINNED_CORPUS_CONTENT');
    assert.equal(verified.length, 104); assert.equal(rest.length, 15);
    // The 15 legacy-only units share their ids with M3 ARCHIVE units: a string collision, never a verified mapping.
    assert.ok(rest.every(c => c.mapping.status === 'NOT_INTEGRATED' && c.mapping.reasonCodes.join() === 'ARCHIVE_ONLY_NOT_EVALUABLE' && c.mapping.counterpartClaimIds.length === 0));
    const archiveIds = new Set(dA.dto.claims.filter(c => c.identity.namespace === 'M3_ARCHIVE_V1').map(c => c.identity.canonicalId));
    assert.deepEqual(rest.map(c => c.identity.canonicalId), sorted(dA.dto.claims.filter(c => c.identity.namespace === 'LEGACY_P2_V1' && archiveIds.has(c.identity.canonicalId)).map(c => c.identity.canonicalId)),
        'the 15 are exactly the legacy units whose id is an archive id in the direct successor');
    assert.deepEqual(rest.map(c => c.identity.canonicalId), ['P2:phu_mau:section:both_fallen', 'P2:phu_mau:section:day_sun', 'P2:phu_mau:section:night_moon', 'P2:phu_mau:section:sun_moon',
        'P2:thien_co:tu_tuc:4a', 'P2:thien_co:tu_tuc:4b', 'P2:tu_tuc:section:bad_stars', 'P2:tu_tuc:section:borrow', 'P2:tu_tuc:section:day_night_birth', 'P2:tu_tuc:section:dipper',
        'P2:tu_tuc:section:good_stars', 'P2:tu_tuc:section:malefics', 'P2:tu_tuc:section:moon_first_daughter', 'P2:tu_tuc:section:no_descendants', 'P2:tu_tuc:section:sun_first_son']);
    assert.ok(rest.every(c => c.ids.v1ClaimKey === `M6:unit:${c.identity.canonicalId}`));
    assert.ok(rest.every(c => c.unknownProvenance.includes('MAPPING_NOT_INTEGRATED')));
    assert.ok(verified.every(c => c.unknownProvenance.every(x => x !== 'MAPPING_NOT_INTEGRATED')));
    assert.ok(A.claims.filter(c => c.identity.namespace === 'LEGACY_NATAL_V1').every(c => c.mapping.status === 'NO_COUNTERPART'));
    const pairs = A.crossLayer.identityMappings.flatMap(m => m.pairs);
    assert.equal(pairs.filter(p => p.status === 'VERIFIED_SAME_PINNED_CORPUS_CONTENT').length, 104);
    assert.ok(pairs.filter(p => p.status === 'NOT_INTEGRATED').length >= 15);
    const count = code => A.crossLayer.notIntegrated.find(n => n.code === code);
    assert.equal(count('M6_LEGACY_ONLY_UNITS').count, 15);
    assert.equal(count('M6_NATAL_RELATIONS_NO_M3_MAPPING').count, 5);
    assert.equal(count('MAPPING_PAIRS_NOT_INTEGRATED').count, pairs.filter(p => p.status === 'NOT_INTEGRATED').length);
    assert.equal(count('M3_UNITS_OUTSIDE_LEGACY').count, 536);
    assert.equal(count('WAVE_ARCHIVES_NOT_EVALUABLE').count, 25);
    assert.equal(count('WAVE_MIGRATIONS_NOT_ACTIVATED').count, 9);
    assert.equal(count('M3_EXTERNAL_PEERS_UNRESOLVED').count, 141);
    assert.equal(count('M3_CROSS_REGISTRY_RELATIONS_NONE_PINNED').count, 0);
    assert.ok(!count('UNIFIED_CORPUS_MISMATCH'), 'corpora match on REF001');
    for (const code of ['M5_STAR_UNIT_PEERS_NOT_INTEGRATED', 'M5_P3_FORMATION_ALIAS_UNVERIFIED', 'M5_ANCHOR_SEMANTICS_DIFFER_FROM_P3', 'CROSS_LAYER_RELATIONS_NONE_TRUSTED',
        'CLAIM_ENTAILMENT_CONTRACT_MISSING', 'EDITORIAL_REVIEW_NOT_BOUND', 'RELEASE_AUTHORITY_NOT_BOUND', 'D2_CAP_CRITERIA_PARTIAL']) assert.ok(count(code), code);
    assert.deepEqual(A.crossLayer.notIntegrated.map(n => n.code), sorted(A.crossLayer.notIntegrated.map(n => n.code)));
    assert.equal(A.revisions.corpus.legacyUnitsDigest, '4f3ef4498de5562e62bb27151c522cac8162885b99961ae0b409df8e1e210a9e');
    assert.equal(A.revisions.corpus.m3CorpusUnitsDigest, '4f3ef4498de5562e62bb27151c522cac8162885b99961ae0b409df8e1e210a9e');
    assert.equal(A.revisions.corpus.match, true);
});

test('REF001: legacy statuses equal a DIRECT legacy M6 evidence call', () => {
    const m6 = loadM6Evidence(), d6 = projectM6Evidence(aggregateM6Evidence(m6, prepareM6Chart(request.A).handle));
    const legacy = A.claims.filter(c => c.identity.namespace === 'LEGACY_P2_V1');
    assert.equal(Object.keys(d6.evidence.units).length, 119);
    for (const c of legacy) assert.equal(c.structural.status, d6.evidence.units[c.identity.canonicalId].applicability.result, c.identity.canonicalId);
    // Spot literals copied from the V1 unified test: both layers report these on REF001.
    assert.equal(claim('u2:legacy:CSI-v2-thien_dong-no_boc-04').structural.status, 'APPLIES');
    assert.equal(claim('u2:legacy:P2:thien_tuong:quan_loc:1a').structural.status, 'EXCLUDED');
    assert.equal(claim('u2:legacy:CSI-v1-tu_vi-phu_the-05').structural.status, 'CONTESTED');
    assert.equal(claim('u2:legacy:P2:vu_khuc:thien_di:1').structural.status, 'UNRESOLVED');
    assert.equal(claim('u2:legacy:P2:tu_tuc:section:borrow').structural.status, 'NOT_EVALUABLE');
});

test('REF001: M3 Rule E literals, direct statuses and the M3 / legacy external peers', () => {
    assert.deepEqual(A.layers.m3.stats, {units: 640, relations: 617, components: 333, largestComponent: 59, crossRegistryEdges: 0, missingPeers: 141, multiRegistryUnits: 0});
    const m3Ctx = dA.dto.context.sources.find(x => x.kind === 'M3_CROSS_WAVE_V1').context;
    assert.deepEqual(A.layers.m3.stats, m3Ctx.plan.stats);
    const m3Claims = dA.dto.claims.filter(c => c.identity.namespace === 'M3_P2_V1');
    assert.equal(m3Claims.length, 640);
    const mine = bySuccessor(A);
    for (const dc of m3Claims) assert.equal(mine.get(dc.claimId).structural.status, dc.evaluationStatus, dc.identity.canonicalId);
    const m3Unresolved = A.crossLayer.unresolvedPeerRelations.filter(r => r.scope === 'M3_RULE_E');
    assert.equal(m3Unresolved.length, 141);
    assert.ok(m3Unresolved.every(r => r.missing.length > 0 && r.missing.every(k => k.startsWith('external:'))));
    const m3External = new Set(m3Unresolved.flatMap(r => r.missing));
    assert.equal(m3External.size, 75);
    assert.deepEqual(sorted(m3External), sorted(new Set(m3Ctx.plan.missingPeers.map(m => `external:${m.peerId}`))));
    // Legacy scope: one extra external peer id that no legacy subject carries.
    const legacyIds = new Set(dA.dto.claims.filter(c => c.identity.namespace.startsWith('LEGACY_')).map(c => c.identity.canonicalId));
    const legacyExternal = new Set(dA.dto.claims.filter(c => c.identity.namespace.startsWith('LEGACY_')).flatMap(c => c.peerDependencies.map(p => p.unitId)).filter(id => !legacyIds.has(id)));
    // Four legacy relations point outside the legacy library; three of those ids are also M3 externals, one is legacy-only.
    assert.deepEqual(sorted(legacyExternal), ['CSI-v1-tu_vi-menh-06', 'P2:thien_tuong:quan_loc:1', 'interp-quanshu-phu-the-thien-tuong-host', 'interp-tu-phu-dong-cung-giap-menh']);
    assert.deepEqual([...legacyExternal].filter(id => !m3External.has(`external:${id}`)), ['CSI-v1-tu_vi-menh-06']);
    assert.equal(A.crossLayer.externalPeers.length, 76);
    assert.deepEqual(A.crossLayer.externalPeers.map(e => e.key), sorted(new Set([...m3External, 'external:CSI-v1-tu_vi-menh-06'])));
    assert.equal(A.crossLayer.unresolvedPeerRelations.filter(r => r.scope === 'M6_LEGACY_LIBRARY').length, 4);
    assert.deepEqual(A.crossLayer.peerContexts.map(p => [p.scope, p.relations, p.bound, p.unresolvedMissingPeer]),
        [['M3_RULE_E', 617, 476, 141], ['M5_REGISTERED_FORMATIONS', 1, 1, 0], ['M6_LEGACY_LIBRARY', 67, 63, 4]]);
    assert.ok(A.crossLayer.peerContexts.every(p => p.peerContextId === `${p.scope}:${A.chart.revision}`));
    const legacyOnly = A.crossLayer.externalPeers.find(e => e.canonicalId === 'CSI-v1-tu_vi-menh-06');
    assert.ok(legacyOnly.referencedBy.every(id => id.startsWith('u2:legacy:')));
    assert.deepEqual(legacyOnly.alsoKnownAs, ['m3:CSI-v1-tu_vi-menh-06'], 'cross-referenced, never resolved');
    assert.equal(A.crossLayer.externalPeers.filter(e => e.alsoKnownAs.length).length, 10);
    // An external peer is an identity cross-reference only: no claim, no status.
    for (const e of A.identities.filter(i => i.kind === 'EXTERNAL_PEER')) assert.deepEqual([e.mappingStatus, e.successorClaimIds, e.sourceUnitDigest, e.namespace], ['UNRESOLVED_EXTERNAL', [], null, null]);
    assert.equal(A.identities.length, 804 + 76);
});

test('REF001: peer disclosure per claim equals the direct successor peer dependencies', () => {
    const m3Ids = new Set(dA.dto.claims.filter(c => c.identity.namespace === 'M3_P2_V1').map(c => c.identity.canonicalId));
    const mine = bySuccessor(A);
    let missingSeen = 0, unknownSeen = 0, contestedSeen = 0;
    for (const dc of dA.dto.claims.filter(c => c.identity.namespace === 'M3_P2_V1')) {
        const c = mine.get(dc.claimId), codes = new Set();
        for (const p of dc.peerDependencies) {
            const key = m3Ids.has(p.unitId) ? `m3:${p.unitId}` : `external:${p.unitId}`;
            if (!m3Ids.has(p.unitId)) {codes.add(`PEER_MISSING:${key}`); missingSeen++;}
            if (['UNRESOLVED', 'NOT_EVALUABLE'].includes(p.result)) {codes.add(`PEER_UNKNOWN:${key}`); unknownSeen++;}
            if (p.result === 'CONTESTED') {codes.add(`PEER_CONTESTED:${key}`); contestedSeen++;}
        }
        assert.deepEqual(c.unknownProvenance.filter(x => x.startsWith('PEER_')), sorted(codes), dc.identity.canonicalId);
        assert.equal(c.peers.dependencies.length, dc.peerDependencies.length);
        assert.deepEqual(sorted(c.peers.dependencies.map(p => p.relationId)), sorted(dc.peerDependencies.map(p => p.relationId)));
        assert.deepEqual(sorted(c.peers.dependencies.map(p => `${p.relationId}|${p.peerResult}`)), sorted(dc.peerDependencies.map(p => `${p.relationId}|${p.result}`)));
        for (const p of c.peers.dependencies) assert.equal(p.binding, p.peerKey.startsWith('external:') ? 'UNRESOLVED_MISSING_PEER' : 'BOUND');
        assert.equal(c.peers.scope, 'M3_RULE_E');
    }
    assert.equal(missingSeen, 141);
    assert.ok(unknownSeen > 0, 'REF001 has unresolved peers');
    // Propagation is disclosure only: the statuses were already compared to the direct claims above, and the whole-chart lists are consistent.
    // Whole-chart lists are derived from the DIRECT successor peerDependencies across ALL scopes (M3, legacy x3, M5), not from the V2 output.
    const expectUnknown = dA.dto.claims.filter(c => ind.A.peerCodes(c).some(x => /^PEER_(UNKNOWN|MISSING):/.test(x))).map(c => `u2:${keyOf(c)}`);
    const expectContested = dA.dto.claims.filter(c => ind.A.peerCodes(c).some(x => x.startsWith('PEER_CONTESTED:'))).map(c => `u2:${keyOf(c)}`);
    assert.deepEqual(A.wholeChart.dependsOnUnknownClaimIds, sorted(expectUnknown));
    assert.deepEqual(A.wholeChart.dependsOnContestedClaimIds, sorted(expectContested));
    assert.ok(expectUnknown.length > 0);
    assert.ok(expectUnknown.some(id => id.startsWith('u2:legacy:')), 'legacy scope contributes');
    assert.equal(contestedSeen, 0, 'no M3 peer of REF001 is contested');
    assert.deepEqual(A.wholeChart.dependsOnContestedClaimIds.filter(id => id.startsWith('u2:m3:')), []);
});

const MIGRATION_COUNTS = {};
for (const [label, d, ref, I] of [['REF001', A, dA, ind.A], ['second chart', B, dB, ind.B]]) {
    test(`${label}: peer disclosure in EVERY scope (M3, legacy, natal, legacy formation, M5) equals the direct successor peerDependencies; whole-chart lists derive from them`, () => {
        const mine = bySuccessor(d), seen = {};
        for (const dc of ref.dto.claims) {
            const c = mine.get(dc.claimId), exp = I.peers(dc);
            seen[dc.identity.namespace] = (seen[dc.identity.namespace] ?? 0) + exp.length;
            assert.deepEqual(sorted(c.peers.dependencies.map(p => `${p.relationId}|${p.peerKey}|${p.peerResult}`)), sorted(exp.map(p => `${p.relationId}|${p.peerKey}|${p.peerResult}`)), dc.claimId);
            assert.deepEqual(sorted(c.peers.dependencies.map(p => p.relationId)), sorted(exp.map(p => p.relationId)), `${dc.claimId} relationIds`);
            assert.deepEqual(c.unknownProvenance.filter(x => x.startsWith('PEER_')), I.peerCodes(dc), dc.claimId);
            for (const p of c.peers.dependencies) assert.equal(p.binding, exp.find(e => e.relationId === p.relationId && e.peerKey === p.peerKey).present ? 'BOUND' : 'UNRESOLVED_MISSING_PEER', `${dc.claimId} ${p.relationId}`);
            if (dc.identity.namespace === 'M5_DEFINITION_V1') for (const p of c.peers.dependencies) assert.ok(p.peerKey.startsWith('m5:'));
        }
        assert.ok(seen.LEGACY_P2_V1 > 0 && seen.M5_DEFINITION_V1 > 0 && seen.M3_P2_V1 > 0, JSON.stringify(seen));
        assert.equal(seen.M3_ARCHIVE_V1 ?? 0, 0);
        const ids = pred => ref.dto.claims.filter(pred).map(c => `u2:${keyOf(c)}`);
        assert.deepEqual(d.wholeChart.dependsOnUnknownClaimIds, sorted(ids(c => I.peerCodes(c).some(x => /^PEER_(UNKNOWN|MISSING):/.test(x)))));
        assert.deepEqual(d.wholeChart.dependsOnContestedClaimIds, sorted(ids(c => I.peerCodes(c).some(x => x.startsWith('PEER_CONTESTED:')))));
    });

    test(`${label}: every claim migration.successor equals the DIRECT successor claim migration and migration.status follows the independent rule`, () => {
        const mine = bySuccessor(d), counts = {};
        for (const dc of ref.dto.claims) {
            const c = mine.get(dc.claimId);
            assert.deepEqual(c.migration.successor, {status: dc.migration.status, target: dc.migration.target}, dc.claimId);
            assert.deepEqual(c.migration, I.expectedMigration(dc), dc.claimId);
            assert.equal(c.unknownProvenance.includes('MIGRATION_UNRESOLVED'), c.migration.status === 'MIGRATION_UNRESOLVED', dc.claimId);
            if (c.migration.status === 'RESOLVED_BY_VERIFIED_MAPPING') assert.equal(c.mapping.status, 'VERIFIED_SAME_PINNED_CORPUS_CONTENT');
            if (c.migration.status === 'MIGRATION_UNRESOLVED') assert.notEqual(c.mapping.status, 'VERIFIED_SAME_PINNED_CORPUS_CONTENT');
            const bucket = counts[dc.identity.namespace] ??= {};
            bucket[c.migration.status] = (bucket[c.migration.status] ?? 0) + 1;
        }
        assert.equal(d.crossLayer.migrations.length, I.links.size);
        MIGRATION_COUNTS[label] = counts;
    });
}

test('REF001: the verified set derived from the direct corpus binding is the 104 shared ids; migration counts per namespace are pinned', () => {
    const I = ind.A;
    const legacyIds = [...I.byNs.LEGACY_P2_V1.keys()];
    const v1Shared = legacyIds.filter(id => I.byNs.M3_P2_V1.has(id) && !/^P2:[^:]+:section:/.test(id));
    assert.equal(v1Shared.length, 104);
    assert.deepEqual(sorted([...I.verified].filter(k => k.startsWith('legacy:')).map(k => k.slice(7))), sorted(v1Shared));
    assert.deepEqual(sorted([...I.verified].filter(k => k.startsWith('m3:')).map(k => k.slice(3))), sorted(v1Shared));
    assert.equal(I.verified.size, 208);
    assert.deepEqual(sorted(A.claims.filter(c => c.mapping.status === 'VERIFIED_SAME_PINNED_CORPUS_CONTENT').map(c => c.subjectKey)), sorted(I.verified));
    // Literal: a legacy-only Tu Tuc section unit whose id is an archive id is not verified and its successor migration stays unresolved.
    const borrow = claim('u2:legacy:P2:tu_tuc:section:borrow');
    assert.ok(borrow, 'literal claim exists');
    assert.equal(borrow.migration.status, 'MIGRATION_UNRESOLVED');
    assert.ok(borrow.unknownProvenance.includes('MIGRATION_UNRESOLVED'));
    // Counts by namespace and status: computed from the DIRECT successor + rule, equal to V2, then pinned literally.
    const counts = {};
    for (const dc of dA.dto.claims) {const b = counts[dc.identity.namespace] ??= {}; const st = I.migrationStatus(dc); b[st] = (b[st] ?? 0) + 1;}
    assert.deepEqual(counts, MIGRATION_COUNTS.REF001);
    const mine = {}; for (const c of A.claims) {const b = mine[c.identity.namespace] ??= {}; b[c.migration.status] = (b[c.migration.status] ?? 0) + 1;}
    assert.deepEqual(mine, counts);
    assert.deepEqual(counts, PINNED_MIGRATION_COUNTS);
});

test('REF001: the two new notIntegrated codes and the digest-scheme difference of the 104 verified pairs', () => {
    const count = code => A.crossLayer.notIntegrated.find(n => n.code === code);
    assert.equal(count('MAPPING_VERIFIED_BY_CORPUS_NOT_UNIT_DIGEST').count, 104);
    assert.equal(count('MAPPING_VERIFIED_BY_CORPUS_NOT_UNIT_DIGEST').count, A.crossLayer.sharedIdentities.length);
    const classOf = c => A.claims.find(x => x.ids.successorClaimId === c.claimId).structural.evidenceClass;
    const expectD4 = dA.dto.claims.filter(c => ['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(c.evaluationStatus)
        && ind.A.peerCodes(c).some(x => /^PEER_(UNKNOWN|MISSING):/.test(x)) && classOf(c) === 'APPLICABLE').length;
    assert.ok(expectD4 > 0);
    assert.equal(count('D4_UNKNOWN_DEPENDENCY_NOT_NARROWED').count, expectD4);
    assert.equal(count('D4_UNKNOWN_DEPENDENCY_NOT_NARROWED').count, PINNED_D4_COUNT);
    assert.deepEqual(A.crossLayer.notIntegrated.map(n => n.code), sorted(A.crossLayer.notIntegrated.map(n => n.code)));
    // The verified pairs are corpus-level: the per-unit digests of the two layers come from different schemes and DIFFER for every pair.
    const byKey = new Map(dA.dto.claims.map(c => [keyOf(c), c]));
    assert.equal(A.crossLayer.sharedIdentities.length, 104);
    for (const x of A.crossLayer.sharedIdentities) {
        const m3 = byKey.get(`m3:${x.canonicalId}`), legacy = byKey.get(`legacy:${x.canonicalId}`);
        assert.ok(ind.A.verified.has(`m3:${x.canonicalId}`));
        assert.match(m3.sourceUnitDigest, /^[a-f0-9]{64}$/); assert.match(legacy.sourceUnitDigest, /^[a-f0-9]{64}$/);
        assert.notEqual(m3.sourceUnitDigest, legacy.sourceUnitDigest, x.canonicalId);
        assert.notEqual(claim(`u2:m3:${x.canonicalId}`).source.sourceUnitDigest, claim(`u2:legacy:${x.canonicalId}`).source.sourceUnitDigest, x.canonicalId);
    }
});

test('REF001: all seven M5 definitions, source passages equal the M5 adapter, breaking conditions are not authorized, FREL-01 is a declared dispute', () => {
    const m5 = ofLayer('M5');
    assert.deepEqual(m5.map(c => c.identity.canonicalId), ['FD-01', 'FD-02', 'FD-03', 'FD-04', 'FD-05', 'FD-06', 'FD-P58']);
    assert.deepEqual(A.layers.m5.memberIds, ['FD-01', 'FD-02', 'FD-03', 'FD-04', 'FD-05', 'FD-06', 'FD-P58']);
    const d5 = projectM5P3Evidence(evaluateM5ForP3(loadM5P3Adapter(), prepareM5P3Chart(request.A).handle));
    assert.deepEqual(d5.records.map(r => r.definitionId), m5.map(c => c.identity.canonicalId));
    assert.equal(A.layers.m5.sourceRevision, d5.sourceRevision);
    for (const r of d5.records) {
        const c = claim(`u2:m5:${r.definitionId}`);
        assert.equal(c.ids.m5FormationId, r.formationId); assert.equal(c.ids.m5DefinitionId, r.definitionId);
        assert.equal(c.source.sourceUnitDigest, r.definitionDigest);
        assert.equal(c.structural.status, r.structural.applicability);
        assert.equal(c.breakingConditions.interpretiveEffect, 'NOT_AUTHORIZED');
        assert.equal(c.breakingConditions.exclusions.length, r.specification.readings.length);
        assert.deepEqual(c.breakingConditions.exclusions.map(e => e.readingId), r.specification.readings.map(x => x.readingId));
        assert.equal(c.ids.v1ClaimKey, `M5:formation:${r.definitionId}`);
        assert.deepEqual([c.interpretation, c.method], [null, 'NONE']);
        if (r.sourceIdentity) {
            const [p] = c.source.passages;
            assert.equal(c.source.passages.length, 1);
            assert.deepEqual([p.sourceId, p.editionId, p.locator, p.file, p.decisionFile, p.passageDigest],
                [r.sourceIdentity.sourceId, r.sourceIdentity.editionId, r.sourceIdentity.locator, r.sourceIdentity.spanFile, r.sourceIdentity.decisionFile, r.sourceIdentity.passageDigest]);
            assert.match(p.passageDigest, /^[a-f0-9]{64}$/);
            assert.ok(!JSON.stringify(c).includes(r.sourceIdentity.literal[0]), 'no source text is copied');
        } else assert.deepEqual(c.source.passages, []);
    }
    // Literal locators and passage digests copied from the M5 adapter output observed on REF001.
    assert.deepEqual([claim('u2:m5:FD-01').source.passages[0].locator, claim('u2:m5:FD-01').source.passages[0].passageDigest], ['phu-giai/57', 'f58dc4692312e3b8e17dedf7ce2bc33b540716fdc4c72959d47be3572e80f384']);
    assert.equal(claim('u2:m5:FD-02').source.passages[0].passageDigest, '4263a08821c9956bbfb370bc450dacaaa61cad744effa7124a13a8e611628c0b');
    assert.equal(claim('u2:m5:FD-P58').source.passages.length, 0);
    // Positive caps (definitions.js literals; V1 handoff): FD-01 reading relation UNRESOLVED_SOURCE_DISAGREEMENT, FD-P58 unsourced_peer.
    assert.deepEqual(['FD-01', 'FD-02', 'FD-03', 'FD-04', 'FD-05', 'FD-06', 'FD-P58'].map(id => claim(`u2:m5:${id}`).structural.positiveCap),
        ['NEVER_POSITIVE_DEFINITION_DISPUTED', null, null, null, null, null, 'NEVER_POSITIVE_UNSOURCED']);
    assert.equal(claim('u2:m5:FD-01').disputes.readingRelation, 'UNRESOLVED_SOURCE_DISAGREEMENT');
    assert.notEqual(claim('u2:m5:FD-P58').structural.evidenceClass, 'APPLICABLE');
    // FREL-01 (M5 peer context, direct): FD-01 and FD-P58, a dispute-class relation.
    const frel = d5.peerContext.relations.find(r => r.relationId === 'FREL-01');
    assert.deepEqual([frel.left, frel.right, frel.relationClass], ['FD-01', 'FD-P58', 'UNRESOLVED_SOURCE_DISAGREEMENT']);
    assert.deepEqual(A.crossLayer.contradictions.find(x => x.ref === 'FREL-01'), {basis: 'DECLARED_RELATION', ref: 'FREL-01', claimIds: ['u2:m5:FD-01', 'u2:m5:FD-P58']});
    assert.deepEqual(claim('u2:m5:FD-01').disputes.relationIds, ['FREL-01']); assert.deepEqual(claim('u2:m5:FD-P58').disputes.relationIds, ['FREL-01']);
    for (const id of ['FD-02', 'FD-03', 'FD-04', 'FD-05', 'FD-06']) assert.deepEqual(claim(`u2:m5:${id}`).disputes.relationIds, [], id);
    assert.deepEqual(claim('u2:m5:FD-01').peers.dependencies.map(p => [p.relationId, p.peerKey, p.binding]), [['FREL-01', 'm5:FD-P58', 'BOUND']]);
    // Declared anchors (definitions.js): FD-04 and FD-05 declare menh + quan_loc, the others menh only; nothing matched on REF001.
    assert.deepEqual(claim('u2:m5:FD-04').anchors, [{palaceId: 'menh', anchorMatch: 'NOT_MATCHED_RECORDED'}, {palaceId: 'quan_loc', anchorMatch: 'NOT_MATCHED_RECORDED'}]);
    assert.deepEqual(claim('u2:m5:FD-01').anchors, [{palaceId: 'menh', anchorMatch: 'NOT_MATCHED_RECORDED'}]);
    const palace = id => A.palaces.find(p => p.palaceId === id);
    assert.deepEqual(palace('quan_loc').declaredAnchorFormationClaimIds, ['u2:legacyformation:P3-F-PT-REGISTRY', 'u2:legacyformation:P3-F-PT-T1', 'u2:m5:FD-04', 'u2:m5:FD-05']);
    assert.equal(palace('menh').declaredAnchorFormationClaimIds.length, 7 + 8);
    assert.ok(A.palaces.every(p => p.matchedAnchorFormationClaimIds.length === 0));
    for (const c of A.claims.filter(x => x.layer !== 'M5')) assert.equal(c.breakingConditions, null);
    // Formations are never evidence-bucket members.
    assert.ok(A.palaces.every(p => !Object.values(p.byEvidenceClass).flat().some(id => id.startsWith('u2:m5:') || id.startsWith('u2:legacyformation:'))));
});

test('REF001: archive units are NOT_EVALUABLE and migrations equal the archive existingEncoding.candidateId links via the direct resolver; nothing is merged', () => {
    const archives = dA.dto.claims.filter(c => c.identity.namespace === 'M3_ARCHIVE_V1');
    assert.equal(archives.length, 25);
    const expected = archives.map(a => ({key: keyOf(a), target: s.resolveM6SuccessorEvidence(dA.ev, a.evidenceId).source?.existingEncoding?.candidateId ?? null}))
        .filter(x => typeof x.target === 'string').map(x => ({key: x.key, declaredTarget: x.target,
            targetKeys: sorted(dA.dto.claims.filter(c => c.identity.canonicalId === x.target && keyOf(c) !== x.key).map(keyOf)), status: 'MIGRATION_NOT_ACTIVATED'}))
        .sort((a, b) => a.key < b.key ? -1 : 1);
    assert.equal(expected.length, 9);
    assert.deepEqual(A.crossLayer.migrations, expected);
    assert.ok(expected.some(m => m.targetKeys.length === 2), 'a target that exists in two namespaces lists both');
    const mine = bySuccessor(A);
    for (const a of archives) {
        const c = mine.get(a.claimId);
        assert.deepEqual([c.structural.status, c.structural.evidenceClass, c.axes.structuralApplicability], ['NOT_EVALUABLE', 'UNKNOWN', 'UNKNOWN']);
        assert.ok(c.unknownProvenance.includes('ARCHIVE_NOT_EVALUABLE') && c.unknownProvenance.includes('STATUS:NOT_EVALUABLE'));
        assert.equal(c.ids.v1ClaimKey, null);
        assert.equal(c.mapping.status === 'VERIFIED_SAME_PINNED_CORPUS_CONTENT', false);
        const link = expected.find(m => m.key === c.subjectKey);
        assert.deepEqual(c.migration, ind.A.expectedMigration(a));
        assert.deepEqual(c.migration, {status: link ? 'MIGRATION_NOT_ACTIVATED' : c.migration.status, declaredTarget: link?.declaredTarget ?? null, targetKeys: link?.targetKeys ?? [], successor: {status: a.migration.status, target: a.migration.target}});
        assert.equal(link === undefined, c.migration.status !== 'MIGRATION_NOT_ACTIVATED');
    }
    // Never merged: the archive subject and each target subject keep their own identity and claim lists.
    for (const m of expected) {
        const arch = A.identities.find(i => i.key === m.key);
        assert.equal(arch.kind, 'ARCHIVE_UNIT'); assert.equal(arch.successorClaimIds.length, 1);
        for (const t of m.targetKeys) {
            const target = A.identities.find(i => i.key === t);
            assert.ok(target && target.key !== arch.key && !target.successorClaimIds.some(id => arch.successorClaimIds.includes(id)));
            assert.notEqual(target.mappingStatus, 'UNRESOLVED_EXTERNAL');
        }
    }
    assert.equal(A.crossLayer.notIntegrated.find(n => n.code === 'WAVE_MIGRATIONS_NOT_ACTIVATED').count, 9);
});

test('REF001: declared source contradictions (REL-0013 for CSI-v1-thien_phu-menh-03) and contested claims', () => {
    const direct3 = dA.dto.claims.find(c => c.identity.namespace === 'M3_P2_V1' && c.identity.canonicalId === 'CSI-v1-thien_phu-menh-03');
    const rel13 = direct3.contradictions.find(x => x.id === 'REL-0013');
    assert.equal(rel13.type, 'contradicts');
    assert.deepEqual([rel13.left, rel13.right], ['CSI-v1-thien_phu-menh-03', 'CSI-v1-thien_phu-menh-08']);
    const c = claim('u2:m3:CSI-v1-thien_phu-menh-03');
    assert.ok(c.disputes.relationIds.includes('REL-0013'));
    assert.deepEqual(c.disputes.relationIds, sorted(new Set(direct3.contradictions.filter(x => x.type === 'contradicts').map(x => x.id))));
    assert.deepEqual(A.crossLayer.contradictions.find(x => x.basis === 'DECLARED_RELATION' && x.ref === 'REL-0013'),
        {basis: 'DECLARED_RELATION', ref: 'REL-0013', claimIds: ['u2:m3:CSI-v1-thien_phu-menh-03', 'u2:m3:CSI-v1-thien_phu-menh-08']});
    // Contested results: exactly the claims whose DIRECT successor status is CONTESTED; their status is unchanged.
    const contested = sorted(dA.dto.claims.filter(x => x.evaluationStatus === 'CONTESTED').map(x => `u2:${keyOf(x)}`));
    assert.deepEqual(A.wholeChart.contestedClaimIds, contested);
    assert.deepEqual(contested, ['u2:legacy:CSI-v1-tu_vi-phu_the-05', 'u2:legacy:CSI-v1-tu_vi-phu_the-06', 'u2:m3:CSI-v1-tu_vi-phu_the-05', 'u2:m3:CSI-v1-tu_vi-phu_the-06']);
    assert.deepEqual(A.crossLayer.contradictions.filter(x => x.basis === 'CONTESTED_RESULT').map(x => x.ref), contested);
    for (const id of contested) assert.deepEqual([claim(id).structural.status, claim(id).structural.evidenceClass, claim(id).axes.structuralApplicability, claim(id).unknownProvenance.includes('STATUS:CONTESTED')], ['CONTESTED', 'CONTESTED', 'CONTESTED', true]);
    // Only declared relations / disputes / contested results / identity conflicts are contradictions; layer divergence is disclosed, never a contradiction.
    assert.deepEqual([...new Set(A.crossLayer.contradictions.map(x => x.basis))].sort(), ['CONTESTED_RESULT', 'DECLARED_DISPUTE', 'DECLARED_RELATION']);
    assert.deepEqual([A.crossLayer.peerPrecedence, A.crossLayer.contradictionBasis, A.crossLayer.layerDivergence],
        ['NONE', 'DECLARED_RELATIONS_DISPUTES_CONTESTED_AND_IDENTITY_CONFLICTS_ONLY', 'DISCLOSED_NOT_A_CONTRADICTION']);
    // Declared dispute ids: legacy P2 contradictions strings (direct) appear as DECLARED_DISPUTE.
    const legacyDisputes = sorted(new Set(dA.dto.claims.filter(x => x.identity.namespace === 'LEGACY_P2_V1').flatMap(x => x.contradictions.map(y => typeof y === 'string' ? y : y.id))));
    assert.ok(legacyDisputes.length > 0);
    for (const id of legacyDisputes) assert.ok(A.crossLayer.contradictions.some(x => x.basis === 'DECLARED_DISPUTE' && x.ref === id), id);
});

test('REF001: VCD palaces never borrow; every D5 scope is held', () => {
    const vcdIds = ORDER.filter(id => dA.dto.palaces.find(p => p.palaceId === id).vcd.isVcd);
    assert.ok(vcdIds.includes('tai_bach'), 'tai_bach is a VCD palace on REF001 per the direct successor');
    assert.deepEqual(A.palaces.filter(p => p.vcd.isVcd).map(p => p.palaceId), vcdIds);
    for (const p of A.palaces) {
        assert.deepEqual([p.vcd.borrowing, p.vcd.borrowedClaimIds, p.vcd.geometryGrantsBorrowing, p.vcd.geometryClass], ['HELD_D5', [], false, 'CALCULATED_PROJECT_GEOMETRY'], p.palaceId);
        assert.equal(p.vcd.d5Scope, p.palaceId === 'tu_tuc' ? 'D5-S1_RECOMMENDED_INACTIVE_NO_RECORD' : p.palaceId === 'menh' ? 'D5-S2_WITHHELD' : 'D5-S3_WITHHELD', p.palaceId);
    }
    assert.deepEqual(A.palaces.map(p => p.vcd.d5Scope), ORDER.map(id => id === 'tu_tuc' ? 'D5-S1_RECOMMENDED_INACTIVE_NO_RECORD' : id === 'menh' ? 'D5-S2_WITHHELD' : 'D5-S3_WITHHELD'));
    // The successor itself reported the borrowed unit ids; V2 does not carry any as borrowed evidence.
    assert.ok(A.palaces.every(p => p.vcd.borrowedClaimIds.length === 0));
    assert.deepEqual(['D2', 'D4', 'D5'].map(k => [A.holds[k].status, A.holds[k].active, A.holds[k].contractId]), [
        ['NOT_ADOPTED', false, 'D2-FORMATION-AUTHORITY/v1'], ['NOT_ADOPTED', false, 'D4-SYNTHESIS-METHOD/v1'], ['NOT_ADOPTED', false, 'D5-VCD-BORROWING/v1']]);
    assert.equal(A.holds.contractSet.id, 'D2-D4-D5-CONTRACTS/v1');
    assert.equal(A.revisions.holdContract.lfSha256, A.holds.contractSet.lfSha256);
});

test('REF001 and second chart: no interpretation, no method, no release, no score and no birth input anywhere', () => {
    for (const d of [A, B]) {
        assert.deepEqual(d.axes, {structuralApplicability: 'LAYER_EVALUATED', semanticSupport: 'NOT_ESTABLISHED', editorialApproval: 'NOT_ESTABLISHED', releasePermission: 'NOT_AUTHORIZED', interpretationAuthority: 'NONE'});
        assert.deepEqual([d.method, d.publication, d.publicationGrant, d.interpretation, d.route], ['NONE', 'WITHHELD', null, null, null]);
        for (const c of d.claims) {
            assert.equal(c.interpretation, null, c.claimId); assert.equal(c.method, 'NONE');
            assert.deepEqual(c.axes, {structuralApplicability: c.axes.structuralApplicability, semanticSupport: 'NOT_ESTABLISHED', editorialApproval: 'NOT_ESTABLISHED', releasePermission: 'NOT_AUTHORIZED'});
            assert.deepEqual(c.authority.publication, {status: 'WITHHELD', grant: null});
            assert.equal(c.authority.interpretationAuthority, 'NONE');
            assert.ok(c.ineligibilityReasons.includes('UNIFIED_V2_INTERPRETATION_NOT_AUTHORIZED'));
            assert.deepEqual([c.source.authentication, c.source.rights], ['UNRESOLVED', 'UNRESOLVED']);
        }
        assert.deepEqual([d.wholeChart.synthesis, d.wholeChart.interpretation], ['NONE', null]);
        const names = keysOf(d);
        for (const forbidden of ['score', 'fortune', 'fortuneScore', 'verdict', 'narrative', 'favourable', 'adverse', 'polarity', 'valence', 'statement', 'clause', 'gloss', 'text', 'reading',
            'name', 'input', 'birth', 'birthDate', 'gender', 'year', 'month', 'day', 'hour']) assert.ok(!names.has(forbidden), forbidden);
        const json = JSON.stringify(d);
        assert.ok(!/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/.test(json), 'no UUID');
        assert.ok(Buffer.byteLength(json) < v2.UNIFIED_V2_LIMITS.bytes);
    }
    // A structural positive never grants anything beyond its structural axis.
    const positives = A.claims.filter(c => ['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(c.structural.status));
    assert.ok(positives.length > 0);
    assert.ok(positives.every(c => c.axes.semanticSupport === 'NOT_ESTABLISHED' && c.axes.releasePermission === 'NOT_AUTHORIZED' && c.interpretation === null));
    assert.deepEqual(A.claims.filter(c => c.structural.capApplied), [], 'no REF001 definition is a capped positive (all DOES_NOT_APPLY)');
});

test('stale or tampered committed charts are refused before any layer is prepared', () => {
    const stale = v2.prepareUnifiedChartV2({...request.A, chartDigest: 'a'.repeat(64)});
    assert.deepEqual([stale.valid, stale.handle, [...stale.reasonCodes]], [false, null, ['UNIFIED_V2_STALE_CHART']]);
    const moved = v2.prepareUnifiedChartV2({...request.A, input: {...request.A.input, hour: 13}});
    assert.deepEqual([moved.valid, [...moved.reasonCodes]], [false, ['UNIFIED_V2_STALE_CHART']]);
    const profile = v2.prepareUnifiedChartV2({...request.A, profile: {...request.A.profile, schoolId: 'tampered'}});
    assert.equal(profile.valid, false); assert.equal(profile.handle, null);
    assert.ok(profile.reasonCodes.length >= 1 && profile.reasonCodes.every(c => /^UNIFIED_V2_/.test(c)));
    for (const bad of [null, undefined, {}, 'x', {...request.A, input: null}, {...request.A, chartDigest: 7}]) {
        const out = v2.prepareUnifiedChartV2(bad);
        assert.equal(out.valid, false); assert.ok(out.reasonCodes.every(c => /^UNIFIED_V2_/.test(c)));
    }
    assert.ok(Object.isFrozen(stale) && Object.isFrozen(stale.reasonCodes));
});

test('handles are bound: another chart, another source, a copy of the DTO from the other chart and a foreign handle never validate', () => {
    const copy = () => JSON.parse(JSON.stringify(A));
    assert.equal(v2.validateUnifiedEvidenceV2(copy(), evaluation.A, source, prep.B.handle).valid, false, 'chart B handle');
    assert.equal(v2.validateUnifiedEvidenceV2(copy(), evaluation.B, source, prep.A.handle).valid, false, 'evaluation of B');
    assert.equal(v2.validateUnifiedEvidenceV2(JSON.parse(JSON.stringify(B)), evaluation.A, source, prep.A.handle).valid, false, 'DTO of B against evaluation A');
    const otherSource = v2.createUnifiedEvidenceV2(runtime);
    assert.equal(v2.validateUnifiedEvidenceV2(copy(), evaluation.A, otherSource, prep.A.handle).valid, false, 'a new source never validates an old evaluation');
    assert.equal(v2.validateUnifiedEvidenceV2(copy(), {}, source, prep.A.handle).valid, false);
    assert.equal(v2.validateUnifiedEvidenceV2(A, evaluation.A, source, {}).valid, false);
    assert.throws(() => v2.evaluateUnifiedEvidenceV2(source, {}), /UNIFIED_V2_UNPREPARED_CHART/);
    assert.throws(() => v2.evaluateUnifiedEvidenceV2({}, prep.A.handle), /UNIFIED_V2_UNPREPARED_SOURCE/);
    assert.throws(() => v2.evaluateUnifiedEvidenceV2(prep.A.handle, prep.A.handle), /UNIFIED_V2_UNPREPARED_SOURCE/);
    // A foreign (non-successor) runtime is refused by the successor at evaluation.
    const fake = v2.createUnifiedEvidenceV2({});
    assert.throws(() => v2.evaluateUnifiedEvidenceV2(fake, prep.A.handle));
});

test('resolve returns the complete successor evidence by reference and refuses unknown claims or another evaluation\'s ids', () => {
    const id = 'u2:m3:CSI-v1-thien_phu-menh-03', c = claim(id);
    const out = v2.resolveUnifiedEvidenceV2(evaluation.A, id);
    assert.deepEqual([out.claimId, out.successorClaimId, out.successorEvidenceId], [id, c.ids.successorClaimId, c.ids.successorEvidenceId]);
    assert.equal(out.evidence.evidenceId, c.ids.successorEvidenceId);
    assert.equal(out.evidence.chartRevision, A.chart.revision);
    assert.deepEqual(out.evidence, s.resolveM6SuccessorEvidence(dA.ev, c.ids.successorEvidenceId), 'equals a direct successor resolve');
    assert.ok(Object.isFrozen(out));
    const other = v2.resolveUnifiedEvidenceV2(evaluation.B, id);
    assert.equal(other.evidence.chartRevision, B.chart.revision, 'each evaluation resolves against its own chart');
    for (const bad of ['u2:m3:NOPE', c.ids.successorClaimId, c.ids.successorEvidenceId, B.claims[0].ids.successorClaimId, '', 'M3:unit:CSI-v1-thien_phu-menh-03'])
        assert.throws(() => v2.resolveUnifiedEvidenceV2(evaluation.A, bad), /UNIFIED_V2_UNKNOWN_CLAIM/, bad);
    for (const bad of [undefined, null, 5, {}, 'x'.repeat(257)]) assert.throws(() => v2.resolveUnifiedEvidenceV2(evaluation.A, bad), /UNIFIED_V2_INVALID_CLAIM_REFERENCE/, String(bad));
    assert.throws(() => v2.resolveUnifiedEvidenceV2(prep.A.handle, id), /UNIFIED_V2_UNPREPARED_EVALUATION/);
    // The resolved evidence of a unified claim in chart A is not the evidence of chart B (different evidence ids).
    assert.notEqual(other.successorEvidenceId, out.successorEvidenceId);
});

test('replay: same chart twice is byte-identical, a different chart differs, a new source from the same runtime gives the same digest, the DTO is frozen', () => {
    const again = v2.prepareUnifiedChartV2(committed(REF001).request);
    const second = v2.projectUnifiedEvidenceV2(v2.evaluateUnifiedEvidenceV2(source, again.handle));
    assert.equal(second.resultDigest, A.resultDigest);
    assert.equal(second.contextId, A.contextId);
    assert.equal(JSON.stringify(second), JSON.stringify(A));
    assert.notEqual(B.resultDigest, A.resultDigest); assert.notEqual(B.contextId, A.contextId);
    const fresh = v2.createUnifiedEvidenceV2(runtime);
    const third = v2.projectUnifiedEvidenceV2(v2.evaluateUnifiedEvidenceV2(fresh, v2.prepareUnifiedChartV2(committed(REF001).request).handle));
    assert.equal(third.resultDigest, A.resultDigest, 'the digest binds the module fingerprint and the successor revision, not a handle');
    assert.equal(v2.projectUnifiedEvidenceV2(evaluation.A).resultDigest, A.resultDigest);
    const {resultDigest, ...content} = A;
    assert.equal(resultDigest, hashOf(content));
    assert.match(A.contextId, /^unified2:[a-f0-9]{64}$/);
    assert.ok(deepFrozen(A) && deepFrozen(B));
    assert.throws(() => {A.claims.push({});}, TypeError);
    assert.throws(() => {A.method = 'X';}, TypeError);
    assert.throws(() => {A.claims[0].structural.status = 'APPLIES';}, TypeError);
    assert.throws(() => {A.palaces[0].vcd.borrowedClaimIds.push('x');}, TypeError);
    assert.throws(() => {A.holds.D2.status = 'ADOPTED';}, TypeError);
    assert.notEqual(A.revisions.unifiedSourceRevision, A.revisions.successor.sourceRevision);
    assert.match(A.revisions.moduleFingerprint, /^[a-f0-9]{64}$/);
});

test('replay: a forged DTO with a recomputed digest is rejected for every tampered field; the unmodified copy is accepted', () => {
    assert.equal(forgedValid(() => {}), true, 'control: rehashing an untouched copy validates');
    const first = (pred) => A.claims.findIndex(pred);
    const notApplies = first(c => c.structural.status === 'DOES_NOT_APPLY' && c.mapping.status === 'NO_COUNTERPART'), verified = first(c => c.mapping.status === 'VERIFIED_SAME_PINNED_CORPUS_CONTENT');
    assert.ok(notApplies >= 0 && verified >= 0);
    const forgeries = {
        'claim structural.status (schema-valid)': d => {d.claims[notApplies].structural.status = 'APPLIES';},
        'claim structural.evidenceClass (schema-valid)': d => {d.claims[notApplies].structural.evidenceClass = 'APPLICABLE';},
        'claim axes.semanticSupport': d => {d.claims[0].axes.semanticSupport = 'ESTABLISHED';},
        'claim axes.releasePermission': d => {d.claims[0].axes.releasePermission = 'AUTHORIZED';},
        'claim authority.publication.grant': d => {d.claims[0].authority.publication.grant = {id: 'g'};},
        'claim interpretation': d => {d.claims[0].interpretation = {content: 'x'};},
        'claim mapping.status (schema-valid)': d => {d.claims[notApplies].mapping.status = 'VERIFIED_SAME_PINNED_CORPUS_CONTENT';},
        'verified claim mapping.counterpartClaimIds': d => {d.claims[verified].mapping.counterpartClaimIds = [];},
        'claim ids.successorEvidenceId (schema-valid)': d => {d.claims[0].ids.successorEvidenceId = d.claims[1].ids.successorEvidenceId;},
        'claim source.sourceUnitDigest (schema-valid)': d => {d.claims[0].source.sourceUnitDigest = 'e'.repeat(64);},
        'claim unknownProvenance (schema-valid)': d => {d.claims[0].unknownProvenance = [];},
        'revisions.corpus.match': d => {d.revisions.corpus.match = !d.revisions.corpus.match;},
        'revisions.successor.resultDigest': d => {d.revisions.successor.resultDigest = 'f'.repeat(64);},
        'revisions.unifiedSourceRevision': d => {d.revisions.unifiedSourceRevision = 'f'.repeat(64);},
        'revisions.moduleFingerprint': d => {d.revisions.moduleFingerprint = 'f'.repeat(64);},
        'palace vcd.borrowedClaimIds': d => {d.palaces[8].vcd.borrowedClaimIds = [d.claims[0].claimId];},
        'palace vcd.borrowing': d => {d.palaces[8].vcd.borrowing = 'ADOPTED';},
        'palace byEvidenceClass (schema-valid)': d => {const p = d.palaces[0]; p.byEvidenceClass.UNKNOWN = [...p.byEvidenceClass.UNKNOWN, ...p.byEvidenceClass.APPLICABLE]; p.byEvidenceClass.APPLICABLE = [];},
        'palace order': d => {d.palaces.reverse();},
        'thirteenth palace': d => {d.palaces.push({...d.palaces[0], palaceId: 'than'});},
        'crossLayer.contradictions (schema-valid)': d => {d.crossLayer.contradictions.pop();},
        'crossLayer.migrations (schema-valid)': d => {d.crossLayer.migrations.pop();},
        'crossLayer.sharedIdentities agreement (schema-valid)': d => {d.crossLayer.sharedIdentities[0].agreement = 'DIVERGES_ON_THIS_CHART';},
        'wholeChart.contestedClaimIds (schema-valid)': d => {d.wholeChart.contestedClaimIds = [];},
        'holds.D4.status': d => {d.holds.D4.status = 'ADOPTED';},
        'chart.revision': d => {d.chart.revision = 'a'.repeat(64);},
        'identities (schema-valid)': d => {d.identities.pop();},
        'extra top-level property': d => {d.score = 1;},
        'dropped claim': d => {d.claims.pop();},
        'top-level interpretation': d => {d.interpretation = 'x';},
        'top-level publicationGrant': d => {d.publicationGrant = {id: 1};}};
    for (const [label, mutate] of Object.entries(forgeries)) assert.equal(forgedValid(mutate), false, label);
    // A forged DTO whose digest was NOT recomputed fails too.
    const raw = JSON.parse(JSON.stringify(A)); raw.claims[notApplies].structural.status = 'APPLIES';
    assert.equal(v2.validateUnifiedEvidenceV2(raw, evaluation.A, source, prep.A.handle).valid, false);
    // Non-plain or hostile input never throws.
    const getter = Object.defineProperty({}, 'schemaVersion', {enumerable: true, get() {throw Error('getter must not run');}});
    for (const bad of [null, undefined, 7, 'x', [], getter, new Map(), Object.create({inherited: 1})]) assert.deepEqual({...v2.validateUnifiedEvidenceV2(bad, evaluation.A, source, prep.A.handle)}, {valid: false});
});
