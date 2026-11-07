// Private unified evidence (M3 cross-wave + M5 formations + M6 aggregate). Evidence classes covered: engine-cast REF001 and a
// second ENGINE_CAST chart; every expectation is an independent literal from raw layer data or an existing layer test, never
// derived by calling the function under test. No expectation here defines an interpretation outcome.
import test from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {PALACE_FUNCTION_ORDER} from '../src/engine/palaceCatalog.js';
import {canonicalJson, sha256Hex} from '../src/knowledge/stars/starContent.js';
import {loadP2Wave1} from '../src/knowledge/semantics/interpretationV3/p2Wave1.js';
import {loadP2Wave2} from '../src/knowledge/semantics/interpretationV3/p2Wave2.js';
import {prepareV3Chart, inspectV3Chart} from '../src/knowledge/semantics/interpretationV3/applicability.js';
import {castLocalChart, LOCAL_PROFILE} from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {evaluateP2CrossWave} from '../src/knowledge/semantics/interpretationV3/crossWave.js';
import {hourBranchIndex} from '../src/engine/hourBranch.js';
import {loadM5P3Adapter, prepareM5P3Chart, evaluateM5ForP3, projectM5P3Evidence} from '../src/knowledge/semantics/m5P3Adapter/index.js';
import {loadM6Evidence, prepareM6Chart, aggregateM6Evidence, projectM6Evidence} from '../src/knowledge/semantics/m6Evidence/index.js';
import {REF001, committed} from './helpers/m6Fixtures.mjs';
import {loadUnifiedEvidenceSource, prepareUnifiedChart, evaluateUnifiedEvidence, projectUnifiedEvidence, validateUnifiedEvidence, UNIFIED_VERSION, UNIFIED_LIMITS}
    from '../private/unifiedEvidence/index.js';

// Nine UNRESOLVED remaining-Mệnh LIVE_PEER successors add bound edges only;
// remainingMenhGuards.test.mjs independently pins this nine-relation source delta.
const repoRoot = fileURLToPath(new URL('../../', import.meta.url));
const ORDER = ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'];
const SECOND = {year: 1984, month: 6, day: 15, hour: 6, gender: -1}; // gender is +1 / -1 in the engine input contract
const STATUSES = ['APPLIES', 'APPLIES_UNDER_CONVENTION', 'CONTESTED', 'UNRESOLVED', 'NOT_EVALUABLE', 'DOES_NOT_APPLY', 'EXCLUDED'];
const hashOf = x => sha256Hex(canonicalJson(x));
const deepFrozen = x => x === null || typeof x !== 'object' || (Object.isFrozen(x) && Object.values(x).every(deepFrozen));
const keysOf = (x, out = new Set()) => {if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) {out.add(k); keysOf(v, out);} return out;};

// One load for the whole file (about 40-50 s: Wave 1, Wave 2, M5 and M6 sources).
const source = loadUnifiedEvidenceSource();
const prepA = prepareUnifiedChart(committed(REF001).request), prepB = prepareUnifiedChart(committed(SECOND).request);
const evalA = evaluateUnifiedEvidence(source, prepA.handle), evalB = evaluateUnifiedEvidence(source, prepB.handle);
const A = projectUnifiedEvidence(evalA), B = projectUnifiedEvidence(evalB);
const claim = id => A.claims.find(c => c.claimId === id);
const identity = key => A.identities.find(i => i.key === key);
const ofLayer = layer => A.claims.filter(c => c.layer === layer);

test('palace order literal equals the catalog and the DTO carries exactly the 12 function palaces (Than is never a 13th)', () => {
    assert.deepEqual([...PALACE_FUNCTION_ORDER], ORDER);
    assert.deepEqual(A.palaces.map(p => p.palaceId), ORDER);
    assert.deepEqual(A.wholeChart.palaceIds, ORDER);
    assert.equal(A.palaces.length, 12);
    assert.ok(!A.palaces.some(p => p.palaceId === 'than'));
    assert.equal(A.wholeChart.menhPalaceId, 'menh');
    assert.equal(A.schemaVersion, UNIFIED_VERSION);
    assert.equal(UNIFIED_VERSION, 'b3.private-unified-evidence/1');
});

test('layer claim census on REF001: 640 M3, 119 + 5 M6, 7 M5 with literal ids', () => {
    // All counts below are pinned engineering observations on REF001 (cross-wave plan, M6 P4 membership, definitions.js ids), not natal goldens.
    assert.equal(ofLayer('M3').length, 640);
    assert.equal(ofLayer('M6').filter(c => c.subjectKey.startsWith('unit:')).length, 119);
    assert.equal(ofLayer('M6').filter(c => c.subjectKey.startsWith('natal:')).length, 5);
    assert.deepEqual(ofLayer('M5').map(c => c.subjectKey.replace('formation:', '')), ['FD-01', 'FD-02', 'FD-03', 'FD-04', 'FD-05', 'FD-06', 'FD-P58']);
    assert.equal(A.claims.length, 771);
    assert.deepEqual(A.wholeChart.claimCounts, {M3: 640, M5: 7, M6: 124});
    assert.deepEqual(A.palaces.map(p => p.claimIds.M6.length), [20, 11, 12, 7, 10, 12, 9, 7, 4, 15, 12, 0], 'M6 frozen P4 membership');
    assert.deepEqual(A.wholeChart.unanchoredClaimIds, ['M6:natal:H-HOUR-01', 'M6:natal:H-HOUR-02', 'M6:natal:H-MC-01', 'M6:natal:H-MC-02', 'M6:natal:H-MC-03']);
    assert.equal(new Set(A.claims.map(c => c.claimId)).size, 771);
});

test('M3 Rule E stats literal and unified M3 claims equal a direct cross-wave evaluation on a fresh chart', () => {
    const wave1 = loadP2Wave1(repoRoot), wave2 = loadP2Wave2(repoRoot, wave1);
    const chart = castLocalChart(REF001).normalizedChart;
    const v3 = prepareV3Chart(chart, {...LOCAL_PROFILE, hourBranch: hourBranchIndex(REF001.hour)});
    const direct = evaluateP2CrossWave([wave1.registry, wave2.registry], v3.handle, {expectedRevision: inspectV3Chart(v3.handle).contextId});
    assert.deepEqual(direct.plan.stats, {units: 640, relations: 617, components: 333, largestComponent: 59, crossRegistryEdges: 0, missingPeers: 141, multiRegistryUnits: 0});
    assert.deepEqual(A.layers.m3.stats, direct.plan.stats);
    for (const [id, u] of Object.entries(direct.units)) {
        const c = claim(`M3:unit:${id}`);
        assert.equal(c.structural.status, u.result, id);
        assert.equal(c.structural.intrinsicStatus, u.intrinsicResult, id);
        assert.equal(c.peers.length, u.peers.length, id);
        assert.deepEqual(c.structural.errorCodes, u.errors, id);
    }
    // 75 distinct external peer ids (64 + 11 new in wave 2f) behind the 141 missing-peer relations (117 + 24 wave 2f external peers, 3 of them R5 co-host peers; the R5 peers reuse existing external ids), derived from the direct plan.
    const externalIds = [...new Set(direct.plan.missingPeers.map(m => m.peerId))];
    assert.equal(externalIds.length, 75);
    assert.deepEqual(A.identities.filter(i => i.kind === 'EXTERNAL_PEER').map(i => i.key), externalIds.map(id => `external:${id}`).sort());
    assert.ok(A.identities.filter(i => i.kind === 'EXTERNAL_PEER').every(i => i.identityStatus === 'UNRESOLVED_EXTERNAL'));
    assert.equal(A.crossLayer.unresolvedPeerRelations.filter(r => r.peerContextId.startsWith('m3-')).length, 141);
    assert.ok(A.crossLayer.unresolvedPeerRelations.every(r => r.status === 'UNRESOLVED_MISSING_PEER' && r.missing.length > 0));
});

// Census numbers are pinned engineering observations on REF001 (measured from the registries), not independent goldens.
test('identity table: 104 shared verified, 15 M6-only, 536 M3-only, 10 archive-only, migrations linked never merged', () => {
    const units = A.identities.filter(i => i.kind === 'STAR_UNIT');
    assert.equal(units.filter(i => i.identityStatus === 'SHARED_SAME_PINNED_CORPUS_CONTENT').length, 104);
    assert.ok(units.filter(i => i.identityStatus === 'SHARED_SAME_PINNED_CORPUS_CONTENT').every(i => i.layers.join() === 'M3,M6'));
    assert.equal(units.filter(i => i.identityStatus === 'SINGLE_LAYER' && i.layers.join() === 'M6').length, 15);
    assert.equal(units.filter(i => i.identityStatus === 'SINGLE_LAYER' && i.layers.join() === 'M3').length, 536);
    assert.equal(units.filter(i => i.identityStatus === 'ARCHIVE_ONLY').length, 10);
    assert.ok(units.filter(i => i.identityStatus === 'ARCHIVE_ONLY').every(i => i.layers.length === 0));
    assert.equal(A.identities.filter(i => i.migration).length, 9);
    assert.ok(A.identities.filter(i => i.migration).every(i => i.migration.status === 'MIGRATION_NOT_ACTIVATED' && i.identityStatus === 'ARCHIVE_ONLY'));
    // Archive-only units carry no claim; a migration candidate id is never a unified subject of its own.
    for (const i of A.identities.filter(i => i.identityStatus === 'ARCHIVE_ONLY')) assert.ok(!A.claims.some(c => c.subjectKey === i.key), i.key);
    // The legacy candidate id stays a separate string link: it is never the key of the migrated archive identity.
    for (const i of A.identities.filter(i => i.migration)) assert.notEqual(i.key, `unit:${i.migration.candidateId}`);
    assert.deepEqual(identity('formation:FD-01').p3Alias, 'NOT_INTEGRATED');
    assert.ok(A.identities.filter(i => i.kind === 'FORMATION').every(i => i.p3Alias === 'NOT_INTEGRATED' && i.layers.join() === 'M5'));
    assert.equal(new Set(A.identities.map(i => i.key)).size, A.identities.length);
    assert.equal(A.layers.corpus.sharedWithM6, true);
    assert.equal(A.layers.corpus.unitsDigest, A.layers.corpus.m6UnitsDigest);
    assert.equal(A.layers.corpus.unitsDigest, '4f3ef4498de5562e62bb27151c522cac8162885b99961ae0b409df8e1e210a9e');
});

test('shared identities report agreement per chart and never choose a winner', () => {
    const shared = A.crossLayer.sharedIdentities;
    assert.equal(shared.length, 104);
    // Observed on REF001 (0 diffs measured with M3 results vs M6 applicability); per chart, not assumed.
    assert.ok(shared.every(s => s.agreement === 'AGREES_ON_THIS_CHART'));
    for (const s of shared) {
        assert.equal(s.peerContexts.length, 2);
        assert.notEqual(s.peerContexts[0], s.peerContexts[1], 'two distinct peer contexts, neither is preferred');
        assert.ok(!('winner' in s) && !('resolved' in s));
    }
    // Literal pair, copied from the existing M6 test: both layers report APPLIES for this unit on REF001.
    const spot = shared.find(s => s.key === 'unit:CSI-v2-thien_dong-no_boc-04');
    assert.deepEqual([spot.m3Status, spot.m6Status, spot.agreement], ['APPLIES', 'APPLIES', 'AGREES_ON_THIS_CHART']);
    assert.ok(B.crossLayer.sharedIdentities.every(s => ['AGREES_ON_THIS_CHART', 'DIVERGES_ON_THIS_CHART'].includes(s.agreement)));
});

test('literal M6 statuses map to evidence classes', () => {
    const table = [['CSI-v2-thien_dong-no_boc-04', 'APPLIES', 'APPLICABLE'], ['P2:thien_tuong:quan_loc:1a', 'EXCLUDED', 'NOT_APPLICABLE'],
        ['CSI-v1-tu_vi-phu_the-05', 'CONTESTED', 'CONTESTED'], ['P2:vu_khuc:thien_di:1', 'UNRESOLVED', 'UNKNOWN'], ['P2:tu_tuc:section:borrow', 'NOT_EVALUABLE', 'UNKNOWN']];
    for (const [id, status, cls] of table) {
        const c = claim(`M6:unit:${id}`);
        assert.equal(c.structural.status, status, id);
        assert.equal(c.structural.evidenceClass, cls, id);
        assert.equal(c.provenance.citationId, `citation:${id}`);
        assert.equal(c.evidenceRef.pointer, `/evidence/units/${id}`);
    }
    const phuThe = A.palaces.find(p => p.palaceId === 'phu_the');
    assert.ok(phuThe.byEvidenceClass.CONTESTED.includes('M6:unit:CSI-v1-tu_vi-phu_the-05'));
    assert.ok(A.wholeChart.contestedClaimIds.includes('M6:unit:CSI-v1-tu_vi-phu_the-05'));
    assert.ok(A.wholeChart.unknownClaimIds.includes('M6:unit:P2:vu_khuc:thien_di:1'));
    // Class partition is exhaustive per palace and over the whole chart.
    for (const p of A.palaces) {
        const all = [...p.claimIds.M3, ...p.claimIds.M6].sort();
        assert.deepEqual(Object.values(p.byEvidenceClass).flat().sort(), all, p.palaceId);
    }
    for (const layer of ['M3', 'M5', 'M6']) assert.equal(Object.values(A.wholeChart.statusCounts[layer]).reduce((a, b) => a + b, 0), A.wholeChart.claimCounts[layer]);
    assert.deepEqual(Object.keys(A.wholeChart.statusCounts.M3), STATUSES);
});

test('M5 records: every registered definition appears, FD-P58 is never APPLICABLE, breaking conditions are not authorized', () => {
    const m5 = ofLayer('M5');
    assert.equal(m5.length, 7);
    const p58 = claim('M5:formation:FD-P58');
    assert.notEqual(p58.structural.evidenceClass, 'APPLICABLE');
    assert.ok(!['APPLIES', 'APPLIES_UNDER_CONVENTION'].includes(p58.structural.status));
    for (const c of m5) {
        assert.equal(c.breakingConditions.interpretiveEffect, 'NOT_AUTHORIZED', c.claimId);
        assert.ok(c.breakingConditions.exclusions.length >= 1);
        assert.ok(c.interpretation.holds.includes('D2_NOT_ADOPTED'));
        assert.ok(['MATCH', 'NO_MATCH', 'UNKNOWN'].includes(c.structural.conditionTruth));
        assert.equal(c.peerContextId, `m5-registered:${A.chart.revision}`);
        assert.equal(c.evidenceRef.layerDigest, A.layers.m5.resultDigest);
    }
    // definitions.js anchors: FD-04 and FD-05 declare menh + quan_loc, the others menh only. Declared, not P3-matched, and outside the evidence buckets.
    const palace = id => A.palaces.find(p => p.palaceId === id);
    assert.deepEqual(palace('quan_loc').declaredAnchorFormationClaimIds, ['M5:formation:FD-04', 'M5:formation:FD-05']);
    assert.equal(palace('menh').declaredAnchorFormationClaimIds.length, 7);
    assert.ok(A.palaces.every(p => !('M5' in p.claimIds)));
    assert.ok(A.palaces.every(p => !Object.values(p.byEvidenceClass).flat().some(id => id.startsWith('M5:'))), 'formations are never palace evidence');
    assert.ok(A.palaces.every(p => p.matchedAnchorFormationClaimIds.length === 0), 'no REF001 formation matched (all DOES_NOT_APPLY)');
    assert.deepEqual(claim('M5:formation:FD-04').anchors, [{palaceId: 'menh', anchorMatch: 'NOT_MATCHED_RECORDED'}, {palaceId: 'quan_loc', anchorMatch: 'NOT_MATCHED_RECORDED'}]);
    assert.deepEqual(claim('M5:formation:FD-01').anchors, [{palaceId: 'menh', anchorMatch: 'NOT_MATCHED_RECORDED'}]);
    for (const c of A.claims.filter(c => c.layer !== 'M5')) assert.equal(c.breakingConditions, null);
});

test('P4/P5 and M5 compatibility: independent direct layer calls reproduce the bound digests and are not mutated', () => {
    const request = committed(REF001).request;
    const m6Source = loadM6Evidence(), m6Chart = prepareM6Chart(request);
    const before = projectM6Evidence(aggregateM6Evidence(m6Source, m6Chart.handle));
    const m5Source = loadM5P3Adapter(), m5Chart = prepareM5P3Chart(request);
    const m5Before = projectM5P3Evidence(evaluateM5ForP3(m5Source, m5Chart.handle));
    assert.equal(before.resultDigest, A.layers.m6.resultDigest);
    assert.equal(before.contextId, A.layers.m6.contextId);
    assert.equal(m5Before.resultDigest, A.layers.m5.resultDigest);
    assert.equal(m5Before.contextId, A.layers.m5.contextId);
    const again = prepareUnifiedChart(request), e = evaluateUnifiedEvidence(source, again.handle);
    projectUnifiedEvidence(e);
    assert.deepEqual(projectM6Evidence(aggregateM6Evidence(m6Source, m6Chart.handle)), before, 'M6 projection unchanged by a unified evaluation');
    assert.deepEqual(projectM5P3Evidence(evaluateM5ForP3(m5Source, m5Chart.handle)), m5Before);
    assert.equal(A.layers.m6.library, 'PINNED_REF001_119');
    assert.equal(before.evidence.units['CSI-v2-thien_dong-no_boc-04'].applicability.result, claim('M6:unit:CSI-v2-thien_dong-no_boc-04').structural.status);
});

test('D-2 / D-4 / D-5 holds, no interpretation, no score anywhere', () => {
    // Literals copied from docs/planning/d2-d4-d5-contracts.v1.json at a085cfe3 (PR #320 merge on main): recommended, NOT adopted, inactive.
    assert.deepEqual(Object.keys(A.holds), ['D2', 'D4', 'D5']);
    assert.deepEqual(['D2', 'D4', 'D5'].map(k => [A.holds[k].status, A.holds[k].active, A.holds[k].contractId, A.holds[k].recommendedOption]), [
        ['NOT_ADOPTED', false, 'D2-FORMATION-AUTHORITY/v1', 'D2-C/v1'], ['NOT_ADOPTED', false, 'D4-SYNTHESIS-METHOD/v1', 'D4-A/v1'],
        ['NOT_ADOPTED', false, 'D5-VCD-BORROWING/v1', 'D5-B/v1-narrow']]);
    assert.deepEqual(['D2', 'D4', 'D5'].map(k => A.holds[k].effect), ['FORMATION_INTERPRETATION_UNAVAILABLE', 'SYNTHESIS_UNAVAILABLE', 'VCD_BORROWING_UNAVAILABLE']);
    assert.ok(A.holds.D2.constraints.includes('DISPUTED_OR_UNSOURCED_DEFINITION_NEVER_POSITIVE'));
    assert.ok(A.holds.D5.constraints.includes('OPPOSITE_GEOMETRY_NEVER_GRANTS_BORROWING'));
    assert.deepEqual([A.crossLayer.peerPrecedence, A.crossLayer.contradictionBasis, A.crossLayer.layerDivergence],
        ['NONE', 'DECLARED_RELATIONS_DISPUTES_AND_CONTESTED_ONLY', 'DISCLOSED_NOT_A_CONTRADICTION']);
    // D5-B/v1-narrow: only Tu Tuc could ever hold an evidence record (none is built); Menh D5-S2 and all others D5-S3 withheld.
    assert.deepEqual(A.palaces.map(p => p.vcd.d5Scope), ORDER.map(id => id === 'tu_tuc' ? 'D5-S1_RECOMMENDED_INACTIVE_NO_RECORD' : id === 'menh' ? 'D5-S2_WITHHELD' : 'D5-S3_WITHHELD'));
    assert.ok(A.palaces.every(p => p.vcd.geometryGrantsBorrowing === false));
    // D2-R2/R8 positive cap, from definitions.js literals: FD-01 readingRelation UNRESOLVED_SOURCE_DISAGREEMENT, FD-P58 unsourced_peer.
    assert.deepEqual(['FD-01', 'FD-02', 'FD-03', 'FD-04', 'FD-05', 'FD-06', 'FD-P58'].map(id => claim(`M5:formation:${id}`).structural.positiveCap),
        ['NEVER_POSITIVE_DEFINITION_DISPUTED', null, null, null, null, null, 'NEVER_POSITIVE_UNSOURCED']);
    for (const c of ofLayer('M5')) {
        assert.ok(c.interpretation.holds.includes('D2_QUALIFIER_EFFECT_NOT_AUTHORIZED'), c.claimId);
        if (c.structural.positiveCap) assert.notEqual(c.structural.evidenceClass, 'APPLICABLE', c.claimId);
    }
    for (const c of [...ofLayer('M3'), ...ofLayer('M6')]) assert.equal(c.structural.positiveCap, null, c.claimId);
    assert.deepEqual(A.axes, {structuralApplicability: 'LAYER_EVALUATED', interpretationAuthority: 'NONE', publication: 'WITHHELD'});
    assert.equal(A.method, 'NONE'); assert.equal(A.publication, 'WITHHELD'); assert.equal(A.publicationGrant, null);
    assert.equal(A.interpretation, null); assert.equal(A.route, null);
    for (const c of A.claims) {
        assert.deepEqual([c.interpretation.status, c.interpretation.method, c.interpretation.content], ['UNAVAILABLE', 'NONE', null], c.claimId);
        assert.ok(c.interpretation.holds.includes('INTERPRETATION_NOT_AUTHORIZED'), c.claimId);
        assert.deepEqual(c.publication, {status: 'WITHHELD', grant: null});
    }
    for (const p of A.palaces) {
        assert.equal(p.interpretation.content, null); assert.equal(p.interpretation.method, 'NONE'); assert.equal(p.publication, 'WITHHELD');
        assert.ok(p.interpretation.holds.includes('D4_NOT_ADOPTED'));
        assert.equal(p.interpretation.holds.includes('D5_NOT_ADOPTED'), p.vcd.status === 'EMPTY');
        assert.deepEqual([p.vcd.borrowing, p.vcd.borrowedClaimIds], ['HELD_D5', []]);
    }
    // Literal VCD pattern measured on REF001 (EMPTY palaces: tai_bach and huynh_de).
    assert.deepEqual(A.palaces.filter(p => p.vcd.status === 'EMPTY').map(p => p.palaceId), ['tai_bach', 'huynh_de']);
    assert.deepEqual([A.wholeChart.interpretation.content, A.wholeChart.interpretation.holds, A.wholeChart.synthesis], [null, ['D4_NOT_ADOPTED'], 'NONE']);
    const names = keysOf(A);
    for (const forbidden of ['score', 'fortune', 'fortuneScore', 'reading', 'text', 'verdict', 'narrative', 'favourable', 'adverse', 'polarity', 'valence'])
        assert.ok(!names.has(forbidden), forbidden);
    // Evidence is referenced by pointer and digest, never duplicated.
    assert.ok(!names.has('statement') && !names.has('clause') && !names.has('gloss'));
});

test('not-integrated disclosure is fixed, sorted and carries the measured counts', () => {
    const codes = A.crossLayer.notIntegrated.map(n => n.code);
    assert.deepEqual(codes, [...codes].sort());
    const count = code => A.crossLayer.notIntegrated.find(n => n.code === code);
    assert.equal(count('M3_EXTERNAL_PEERS_UNRESOLVED').count, 141);
    assert.equal(count('M3_CROSS_REGISTRY_RELATIONS_NONE_PINNED').count, 0);
    assert.equal(count('M6_LEGACY_LIBRARY_119_NOT_EXTENDED').count, 15);
    assert.deepEqual(count('M6_LEGACY_LIBRARY_119_NOT_EXTENDED').detail, {m3UnitsOutsideM6: 536, m6UnitsOutsideM3: 15});
    assert.equal(count('WAVE_MIGRATIONS_NOT_ACTIVATED').count, 9);
    assert.equal(count('M6_NATAL_RELATIONS_NO_M3_MAPPING').count, 5);
    for (const code of ['M5_STAR_UNIT_PEERS_NOT_INTEGRATED', 'M5_P3_FORMATION_ALIAS_UNVERIFIED', 'M5_ANCHOR_SEMANTICS_DIFFER_FROM_P3', 'M6_P3_FORMATIONS_NO_M5_MAPPING', 'CROSS_LAYER_RELATIONS_NONE_TRUSTED'])
        assert.ok(count(code), code);
    assert.ok(!count('UNIFIED_CORPUS_MISMATCH'), 'corpora match on REF001');
    assert.deepEqual(A.crossLayer.peerContexts.map(p => [p.layer, p.relations, p.bound, p.unresolvedMissingPeer]), [['M3', 617, 476, 141], ['M5', 1, 1, 0]]);
});

test('provenance binds every claim to the chart revision and the layer source revision; no per-preparation UUIDs', () => {
    for (const c of A.claims) {
        assert.equal(c.provenance.chartRevision, A.chart.revision);
        assert.equal(c.provenance.sourceRevision, A.layers.evaluationSourceRevision);
        assert.match(c.provenance.layerSourceRevision, /^[a-f0-9]{64}$/);
    }
    assert.equal(A.chart.chartId, `natal:${A.chart.revision}`);
    assert.equal(A.chart.revision, 'bd5ff89ae580486aa4fcc7041274ed0ad4d614dd117fea1a576769da4f18434a');
    assert.equal(A.calculationProfile.conventionDigest, A.chart.conventionDigest);
    assert.ok(!/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/.test(JSON.stringify(A)), 'no UUID anywhere');
    const body = {...A}; delete body.resultDigest;
    assert.equal(A.resultDigest, hashOf(body));
    assert.ok(Buffer.byteLength(JSON.stringify(A)) < UNIFIED_LIMITS.bytes);
    assert.equal(UNIFIED_LIMITS.bytes, 4 * 1024 * 1024);
});

test('immutability: deeply frozen, mutation attempts throw', () => {
    assert.ok(deepFrozen(A));
    assert.throws(() => {A.claims.push({});}, TypeError);
    assert.throws(() => {A.method = 'X';}, TypeError);
    assert.throws(() => {A.claims[0].structural.status = 'APPLIES';}, TypeError);
    assert.throws(() => {A.palaces[0].claimIds.M3.push('x');}, TypeError);
    assert.throws(() => {A.holds.D2.status = 'ADOPTED';}, TypeError);
});

test('determinism: two preparations and evaluations of the same committed chart give byte-identical DTOs', () => {
    const again = prepareUnifiedChart(committed(REF001).request);
    const dto = projectUnifiedEvidence(evaluateUnifiedEvidence(source, again.handle));
    assert.equal(JSON.stringify(dto), JSON.stringify(A));
    assert.equal(JSON.stringify(projectUnifiedEvidence(evalA)), JSON.stringify(A));
    assert.equal(dto.contextId, A.contextId);
});

test('replay and forgery: only the genuine DTO validates against its own evaluation', () => {
    assert.equal(B.chart.revision !== A.chart.revision, true);
    assert.notEqual(B.resultDigest, A.resultDigest);
    assert.equal(B.palaces.length, 12);
    assert.deepEqual(validateUnifiedEvidence(JSON.parse(JSON.stringify(A)), evalA), {valid: true});
    assert.deepEqual(validateUnifiedEvidence(A, evalA), {valid: true});
    assert.deepEqual(validateUnifiedEvidence(B, evalB), {valid: true});
    assert.deepEqual(validateUnifiedEvidence(A, evalB), {valid: false}, 'DTO of chart A replayed against chart B');
    assert.deepEqual(validateUnifiedEvidence(B, evalA), {valid: false});
    // Forged claim status with a coherently re-hashed digest.
    const forged = JSON.parse(JSON.stringify(A)), target = forged.claims.find(c => c.layer === 'M3' && c.structural.status !== 'APPLIES');
    target.structural.status = 'APPLIES'; target.structural.evidenceClass = 'APPLICABLE';
    const {resultDigest, ...rest} = forged; forged.resultDigest = hashOf(rest);
    assert.equal(forged.resultDigest, hashOf(rest), 'forgery is internally coherent');
    assert.deepEqual(validateUnifiedEvidence(forged, evalA), {valid: false});
    // Schema-level tampering.
    for (const mutate of [d => {d.publication = 'RELEASED';}, d => {d.score = 1;}, d => {d.palaces.pop();}, d => {d.interpretation = 'x';}, d => {d.claims[0].interpretation.content = 'text';}]) {
        const copy = JSON.parse(JSON.stringify(A)); mutate(copy);
        assert.deepEqual(validateUnifiedEvidence(copy, evalA), {valid: false});
    }
    assert.deepEqual(validateUnifiedEvidence(null, evalA), {valid: false});
    assert.deepEqual(validateUnifiedEvidence('x', evalA), {valid: false});
    assert.deepEqual(validateUnifiedEvidence(A), {valid: false}, 'arguments.length checked');
    const hostile = {get resultDigest() {throw Error('getter must not run');}};
    assert.deepEqual(validateUnifiedEvidence(hostile, evalA), {valid: false});
    const huge = {a: 'x'.repeat(UNIFIED_LIMITS.string + 1)};
    assert.deepEqual(validateUnifiedEvidence(huge, evalA), {valid: false});
});

test('committed input is exact: stale digest, wrong profile, extra fields and caller boxes are rejected', () => {
    const good = committed(REF001).request;
    const bad = [
        ['stale digest', {...good, chartDigest: 'f'.repeat(64)}],
        ['non-hex digest', {...good, chartDigest: 'xyz'}],
        ['wrong profile', {...good, profile: {...good.profile, schoolId: 'other'}}],
        ['extra top-level field', {...good, chart: {}}],
        ['caller box', {...good, boxes: [{}]}],
        ['provenance claim', {...good, provenance: {kind: 'ENGINE_CAST'}}],
        ['extra input field', {...good, input: {...good.input, name: 'x'}}],
        ['missing input field', {...good, input: {year: 1993, month: 3, day: 10, hour: 12}}],
        ['non-integer input', {...good, input: {...good.input, year: 1993.5}}],
        ['null', null], ['string', 'x'], ['array', []]];
    for (const [label, input] of bad) {
        const r = prepareUnifiedChart(input);
        assert.equal(r.valid, false, label); assert.equal(r.handle, null, label);
        assert.ok(r.reasonCodes.length === 1 && r.reasonCodes[0].startsWith('UNIFIED_'), label);
        assert.ok(Object.isFrozen(r));
    }
    assert.deepEqual(prepareUnifiedChart({...good, chartDigest: 'f'.repeat(64)}).reasonCodes, ['UNIFIED_STALE_CHART']);
    assert.equal(prepareUnifiedChart(good).valid, true);
    assert.equal(prepareUnifiedChart(good, 'extra').valid, false);
    const accessor = {...good}; Object.defineProperty(accessor, 'chartDigest', {get() {throw Error('getter must not run');}, enumerable: true});
    assert.equal(prepareUnifiedChart(accessor).valid, false);
});

test('foreign capabilities, clones and extra arguments are rejected', () => {
    const request = committed(REF001).request;
    const m5Source = loadM5P3Adapter(), m5Chart = prepareM5P3Chart(request), m5Eval = evaluateM5ForP3(m5Source, m5Chart.handle);
    const m6Source = loadM6Evidence(), m6Chart = prepareM6Chart(request), m6Eval = aggregateM6Evidence(m6Source, m6Chart.handle);
    const clone = {...source}, plain = {kind: 'unified-source-capability/1'}, frozenLookalike = Object.freeze({kind: 'unified-source-capability/1'});
    for (const bogus of [m5Source, m6Source, plain, clone, frozenLookalike, null, undefined, 'x'])
        assert.throws(() => evaluateUnifiedEvidence(bogus, prepA.handle), /UNIFIED_UNPREPARED_SOURCE/);
    for (const bogus of [m5Chart.handle, m6Chart.handle, {...prepA.handle}, {kind: 'unified-chart-capability/1'}, null])
        assert.throws(() => evaluateUnifiedEvidence(source, bogus), /UNIFIED_UNPREPARED_CHART/);
    assert.throws(() => evaluateUnifiedEvidence(source, prepA.handle, 'override'), /UNIFIED_OVERRIDES_FORBIDDEN/);
    assert.throws(() => evaluateUnifiedEvidence(source), /UNIFIED_OVERRIDES_FORBIDDEN/);
    for (const bogus of [m5Eval, m6Eval, evalA && {...evalA}, {kind: 'unified-evaluation-capability/1'}, source, prepA.handle, null])
        assert.throws(() => projectUnifiedEvidence(bogus), /UNIFIED_UNPREPARED_EVALUATION/);
    assert.throws(() => projectUnifiedEvidence(evalA, 1), /UNIFIED_OVERRIDES_FORBIDDEN/);
    for (const bogus of [m5Eval, m6Eval, {...evalA}, source]) assert.deepEqual(validateUnifiedEvidence(A, bogus), {valid: false});
    assert.throws(() => loadUnifiedEvidenceSource('/other/root'), /UNIFIED_OVERRIDES_FORBIDDEN/);
    assert.ok(Object.isFrozen(source) && Object.isFrozen(prepA.handle) && Object.isFrozen(evalA));
});

// ---- review-fix tests. Literals: definitions.js (M5 sources) and pinned engineering observations on REF001 (M6 disputes).
test('M5 provenance: every source-bound claim carries locator, passage digest, source file and decision file (definitions.js literals)', () => {
    const literal = {
        'FD-01': ['combo_01', 'phu-giai/57', 'docs/knowledge/passages/tu-phu-dong-cung/span.txt', 'docs/knowledge/decisions/tu-phu-dong-cung.json', 'f58dc4692312e3b8e17dedf7ce2bc33b540716fdc4c72959d47be3572e80f384'],
        'FD-02': ['combo_32', 'dai-cuong/31', 'docs/knowledge/passages/menh-vo-chinh-dieu/span.txt', 'docs/knowledge/decisions/menh-vo-chinh-dieu.json', '4263a08821c9956bbfb370bc450dacaaa61cad744effa7124a13a8e611628c0b'],
        'FD-03': ['combo_36', 'phu-giai/109', 'docs/knowledge/passages/ta-huu-dong-cung/span.txt', 'docs/knowledge/decisions/ta-huu-dong-cung.json', '7a9bc916e869db67b39a963ffd8e1dc965b3bd4cadbbf3bbec1b6e35ce56ee2b'],
        'FD-04': ['combo_09', '19.2.11+19.5', 'docs/knowledge/reviews/nguyet-lang-thien-mon/span.txt', 'docs/knowledge/decisions/nguyet-lang-thien-mon.json', '950bae3902afe40ca2d65daff0e20bab3fdd0e8fe9667a4804f84d45c276ee3e'],
        'FD-05': ['combo_59', '19.2.3+19.2.4+19.5', 'docs/knowledge/passages/quan-than-khanh-hoi/span.txt', 'docs/knowledge/decisions/quan-than-khanh-hoi.json', '56f853f9f34d622075312af673416400bc7ce8aace930e6f06980ba66c063996'],
        'FD-06': ['combo_03', 'phu-giai/76', 'docs/knowledge/passages/co-nguyet-dong-luong/span.txt', 'docs/knowledge/decisions/co-nguyet-dong-luong.json', '2bec18168b5c9ed8f3f2ce3603711ce298986b39f79266e0123cdb5c1cda2dee']};
    for (const [id, [researchId, locator, file, decisionFile, passageDigest]] of Object.entries(literal)) {
        const [ref, ...rest] = claim(`M5:formation:${id}`).provenance.sourceRefs;
        assert.equal(rest.length, 0, id);
        assert.deepEqual({researchId: ref.researchId, locator: ref.locator, file: ref.file, decisionFile: ref.decisionFile, passageDigest: ref.passageDigest, sourceId: ref.sourceId, editionId: ref.editionId},
            {researchId, locator, file, decisionFile, passageDigest, sourceId: 'thai-thu-lang-tan-bien', editionId: 'tan-bien-retypeset-277-cover-1956'}, id);
        assert.deepEqual(identity(`formation:${id}`).sourceRefs, claim(`M5:formation:${id}`).provenance.sourceRefs, id);
    }
    assert.deepEqual(claim('M5:formation:FD-P58').provenance.sourceRefs, [], 'the unsourced peer has no source to cite');
});

test('M5 unknown inputs and disputes stay visible: blocked operands, convention dependencies, declared dispute', () => {
    const fd01 = claim('M5:formation:FD-01');
    // definitions.js: REVIEW_A exclusion op undefined_set label Sat -> a blocked operand; FREL-01 is an UNRESOLVED_SOURCE_DISAGREEMENT relation.
    assert.deepEqual(fd01.inputs.unresolvedOperands.blocked, [{leafPath: 'REVIEW_A/exclusion$', operand: 'Sát', reasonCode: 'UNDEFINED_SOURCE_SET'}]);
    assert.equal(fd01.inputs.operandDetail, 'CARRIED');
    assert.deepEqual(fd01.disclosures, ['BLOCKED_OPERANDS', 'DECLARED_DISPUTE:FREL-01', 'DECLARED_READING_RELATION:UNRESOLVED_SOURCE_DISAGREEMENT']);
    assert.deepEqual(fd01.provenance.conflictRefs, ['FREL-01']);
    assert.ok(Array.isArray(fd01.provenance.conventionDependencies));
    assert.deepEqual(claim('M5:formation:FD-02').disclosures, []);
});

test('M6 provenance and disputes: conflictRefs, completeness, unit digest and conventions are carried; nothing is hidden', () => {
    const request = committed(REF001).request;
    const direct = projectM6Evidence(aggregateM6Evidence(loadM6Evidence(), prepareM6Chart(request).handle));
    const cit = new Map(direct.citations.map(c => [c.unitId, c]));
    for (const id of Object.keys(direct.evidence.units)) {
        const c = claim(`M6:unit:${id}`), k = cit.get(id);
        assert.deepEqual(c.provenance.conflictRefs, [...k.conflictRefs].sort(), id);
        assert.equal(c.provenance.sourceCompleteness, k.sourceCompleteness, id);
        assert.equal(c.provenance.sourceUnitDigest, k.sourceUnitDigest, id);
        assert.deepEqual(c.provenance.conventionDependencies.filter(x => x.role === 'DECISIVE').map(x => x.id), k.conventionDependencies, id);
        for (const d of k.conflictRefs) {
            assert.ok(c.disclosures.includes(`DECLARED_DISPUTE:${d}`), id);
            assert.ok(Object.hasOwn(direct.evidence.disputes, d), `${d} is a declared M6 dispute record`);
        }
        assert.equal(c.disclosures.includes('MISSING_CLAUSE'), k.sourceCompleteness === 'MISSING_CLAUSE', id);
    }
    // Pinned engineering observations on REF001 (measured from the M6 DTO): one MISSING_CLAUSE unit, 56 units with declared disputes, 16 dispute records.
    assert.deepEqual(A.claims.filter(c => c.disclosures.includes('MISSING_CLAUSE')).map(c => c.claimId), ['M6:unit:CSI-v1-thien_phu-menh-16']);
    assert.equal(ofLayer('M6').filter(c => c.provenance.conflictRefs.length).length, 56);
    assert.deepEqual(claim('M6:unit:CSI-v1-thien_phu-menh-01').provenance.conflictRefs, ['CSI-D-005', 'CSI-D-011', 'CSI-D-020']);
    assert.ok(A.wholeChart.disclosedClaimIds.includes('M6:unit:CSI-v1-thien_phu-menh-16'));
    assert.ok(A.palaces.find(p => p.palaceId === 'menh').disclosedClaimIds.includes('M6:unit:CSI-v1-thien_phu-menh-16'));
    assert.equal(claim('M6:unit:CSI-v1-thien_phu-menh-16').structural.status, direct.evidence.units['CSI-v1-thien_phu-menh-16'].applicability.result, 'disclosure never changes the layer status');
    const sections = A.crossLayer.notIntegrated.find(n => n.code === 'M6_EVIDENCE_SECTIONS_NOT_CARRIED');
    assert.deepEqual([sections.detail.disputes, sections.detail.gaps, sections.detail.relations, sections.detail.interactions, sections.detail.candidates,
        sections.detail.crossRefs, sections.detail.referencePalaces, sections.detail.p3Formations, sections.detail.palaceFormationRefs],
        [16, 66, 170, 25, 6, 48, 5, 8, 10]);
    assert.deepEqual(Object.keys(sections.detail).sort(), ['candidates', 'crossRefs', 'disputes', 'gaps', 'interactions', 'p3Formations', 'palaceFormationRefs', 'palaceInteractionRefs', 'referencePalaces', 'relations']);
    assert.ok(A.crossLayer.notIntegrated.every(n => n.count === undefined || typeof n.countOf === 'string'), 'every count is labelled');
    for (const id of ['H-MC-01', 'H-HOUR-02']) assert.equal(claim(`M6:natal:${id}`).provenance.sourceUnitDigest, cit.get(id).sourceUnitDigest);
});

test('identity digests bind layer content; shared units keep both unit digests and coherent source spans', () => {
    const request = committed(REF001).request;
    const m5 = projectM5P3Evidence(evaluateM5ForP3(loadM5P3Adapter(), prepareM5P3Chart(request).handle));
    for (const r of m5.records) assert.equal(identity(`formation:${r.definitionId}`).contentDigests.M5, r.definitionDigest, r.definitionId);
    const shared = A.identities.filter(i => i.identityStatus === 'SHARED_SAME_PINNED_CORPUS_CONTENT');
    assert.equal(shared.length, 104);
    // Observed on REF001: the M6 passages are spans of the M3 binding sources for all 104 shared units.
    assert.ok(shared.every(i => i.sourceRefCoherence === 'M3_M6_SPAN_MATCH' && /^[a-f0-9]{64}$/.test(i.contentDigests.M3) && /^[a-f0-9]{64}$/.test(i.contentDigests.M6)));
    assert.equal(identity('unit:CSI-v2-thien_dong-no_boc-04').contentDigests.M6, '5d863c2f422672242fb79e081c50fb2d85cc827ee13cf7f0eb397ec7302441f9');
    assert.notEqual(identity('unit:CSI-v2-thien_dong-no_boc-04').contentDigests.M3, identity('unit:CSI-v2-thien_dong-no_boc-04').contentDigests.M6, 'different hashing conventions, no equality is claimed');
    assert.ok(A.identities.filter(i => i.identityStatus !== 'SHARED_SAME_PINNED_CORPUS_CONTENT').every(i => i.sourceRefCoherence === null));
    assert.equal(new Set(A.identities.map(i => i.digest)).size, A.identities.length, 'each identity digest is distinct and content-bound');
    // External peers that are also archive-only unit ids are cross-referenced, never resolved.
    const archiveIds = new Set(A.identities.filter(i => i.identityStatus === 'ARCHIVE_ONLY').map(i => i.key.slice(5)));
    for (const i of A.identities.filter(i => i.kind === 'EXTERNAL_PEER')) assert.equal(i.alsoKnownAs, archiveIds.has(i.key.slice(9)) ? `unit:${i.key.slice(9)}` : null, i.key);
    assert.equal(A.crossLayer.notIntegrated.find(n => n.code === 'M3_EXTERNAL_PEERS_ALSO_ARCHIVE_UNITS').count, A.identities.filter(i => i.alsoKnownAs).length);
    assert.ok(A.identities.filter(i => i.kind === 'EXTERNAL_PEER').every(i => i.identityStatus === 'UNRESOLVED_EXTERNAL'));
});

test('source revision covers the evaluator software and the combined evaluation revision; D2 cap criteria are disclosed as partial', () => {
    assert.match(A.sourceRevision, /^[a-f0-9]{64}$/);
    assert.match(A.layers.evaluationSourceRevision, /^[a-f0-9]{64}$/);
    assert.notEqual(A.layers.evaluationSourceRevision, A.sourceRevision);
    assert.equal(B.sourceRevision, A.sourceRevision, 'same loaded source');
    assert.equal(B.layers.evaluationSourceRevision, A.layers.evaluationSourceRevision);
    assert.notEqual(A.layers.evaluationSourceRevision, A.layers.m5.sourceRevision);
    const cap = A.crossLayer.notIntegrated.find(n => n.code === 'D2_CAP_CRITERIA_PARTIAL');
    assert.equal(cap.count, 7);
    assert.match(cap.reason, /decisionFile/);
    assert.match(cap.reason, /formulaParity/);
    assert.match(cap.reason, /UNRESOLVED/);
    const external = A.crossLayer.notIntegrated.find(n => n.code === 'M3_EXTERNAL_CROSS_WAVE_LITERAL_GUARD_ONLY');
    assert.ok(Number.isInteger(external.count) && external.count > 0);
});
