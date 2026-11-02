// V1 -> V2 compatibility of the private unified evidence. V1 (b3.private-unified-evidence/1) is evaluated by its own capability API; V2
// (b3.private-unified-evidence/2) is evaluated over the M6 Successor. Both on engine-cast REF001. Every V1 claim must have exactly one V2 claim
// carrying its V1 claim id and the same structural status. The V1 module is imported by a TEST only (scripts/ importers are restricted).
import test from 'node:test';
import assert from 'node:assert/strict';
import {loadUnifiedEvidenceSource, prepareUnifiedChart, evaluateUnifiedEvidence, projectUnifiedEvidence} from '../private/unifiedEvidence/index.js';
import {loadUnifiedEvidenceV2, prepareUnifiedChartV2, evaluateUnifiedEvidenceV2, projectUnifiedEvidenceV2} from '../private/unifiedEvidenceV2/index.js';
import {REF001, committed} from './helpers/m6Fixtures.mjs';

const request = committed(REF001).request;
// Two heavy loads (about 40-60 s each).
const V1 = projectUnifiedEvidence(evaluateUnifiedEvidence(loadUnifiedEvidenceSource(), prepareUnifiedChart(request).handle));
const prep2 = prepareUnifiedChartV2(request);
const V2 = projectUnifiedEvidenceV2(evaluateUnifiedEvidenceV2(loadUnifiedEvidenceV2(), prep2.handle));

test('both versions are bound to the same committed chart revision and convention digest', () => {
    assert.equal(V1.schemaVersion, 'b3.private-unified-evidence/1');
    assert.equal(V2.schemaVersion, 'b3.private-unified-evidence/2');
    assert.equal(V1.chart.revision, 'bd5ff89ae580486aa4fcc7041274ed0ad4d614dd117fea1a576769da4f18434a');
    assert.equal(V2.chart.revision, V1.chart.revision);
    assert.equal(V2.chart.chartId, V1.chart.chartId);
    assert.equal(V2.chart.conventionDigest, V1.chart.conventionDigest);
    assert.deepEqual(V2.chart.profile, V1.chart.profile);
    assert.deepEqual(V2.calculationProfile, V1.calculationProfile);
    assert.notEqual(V2.resultDigest, V1.resultDigest);
    assert.notEqual(V2.contextId, V1.contextId);
});

test('every V1 claim has exactly one V2 claim with the same V1 claim key and the same structural status', () => {
    // #348's pinned wave2e packet adds exactly these 25 WITHHELD identities.
    // Source-comparative membership, not an expectation derived from either evaluator.
    const added = ['02','03a','03b','03c','04a','04b','05a','05b','06','07','08','09','10','11','12','13a','13b','14a','14b','14c','15a','15b','16a','16b','17']
        .map(suffix => `M3:menh:thien_dong:${suffix}`);
    assert.equal(V1.claims.length, 771);
    assert.equal(V2.claims.length, 804);
    // Wave 2f adds these exact five identities to BOTH versions; no historical identity is replaced.
    const wave2f=['M3:menh:tu_vi:09','M3:menh:tu_vi:19b','M3:menh:thien_phu:05','M3:menh:thien_phu:06a','M3:menh:thien_phu:06b'];
    for(const id of wave2f){assert.equal(V1.claims.filter(c=>c.claimId===`M3:unit:${id}`).length,1,id);assert.equal(V2.claims.filter(c=>c.identity.namespace==='M3_P2_V1'&&c.identity.canonicalId===id).length,1,id);}
    assert.deepEqual(V1.claims.filter(c => c.claimId.startsWith('M3:unit:M3:menh:thien_dong:')).map(c => c.claimId).sort(),
        added.map(id => `M3:unit:${id}`).sort());
    const addedV2 = V2.claims.filter(c => c.identity.namespace === 'M3_P2_V1' && c.identity.canonicalId.startsWith('M3:menh:thien_dong:'));
    assert.deepEqual(addedV2.map(c => c.identity.canonicalId).sort(), [...added].sort());
    for (const c of addedV2) assert.equal(c.ids.v1ClaimKey, `M3:unit:${c.identity.canonicalId}`);
    const byKey = new Map();
    for (const c of V2.claims) if (c.ids.v1ClaimKey !== null) byKey.set(c.ids.v1ClaimKey, [...(byKey.get(c.ids.v1ClaimKey) ?? []), c]);
    for (const [key, rows] of byKey) assert.equal(rows.length, 1, `${key}: a V1 claim key maps to one V2 claim`);
    for (const v1 of V1.claims) {
        const rows = byKey.get(v1.claimId);
        assert.ok(rows && rows.length === 1, v1.claimId);
        const v2 = rows[0];
        assert.equal(v2.structural.status, v1.structural.status, v1.claimId);
        assert.equal(v2.structural.evidenceClass, v1.structural.evidenceClass, v1.claimId);
        assert.equal(v2.structural.positiveCap, v1.structural.positiveCap, v1.claimId);
        assert.equal(v2.layer === 'M6_LEGACY' ? 'M6' : v2.layer, v1.layer, v1.claimId);
        assert.equal(v2.chartRevision, V1.chart.revision);
        assert.deepEqual([v2.interpretation, v2.method], [null, 'NONE']);
    }
    // No V2 claim claims a V1 key that V1 never issued: the V2 keyed set is exactly the V1 claim set.
    assert.deepEqual([...byKey.keys()].sort(), V1.claims.map(c => c.claimId).sort());
    // V2 adds claims V1 never carried: 25 archives and 8 legacy formations have no V1 key.
    const unkeyed = V2.claims.filter(c => c.ids.v1ClaimKey === null);
    assert.equal(unkeyed.length, 804 - 771);
    assert.deepEqual([...new Set(unkeyed.map(c => c.identity.namespace))].sort(), ['LEGACY_FORMATION_V1', 'M3_ARCHIVE_V1']);
    assert.equal(unkeyed.length, 25 + 8);
});

test('V1 shared identities equal the V2 VERIFIED canonical ids (104), and the V1 corpus digest is the V2 pinned digest', () => {
    const v1Shared = V1.crossLayer.sharedIdentities.map(x => x.key.replace(/^unit:/, '')).sort();
    const v2Verified = V2.crossLayer.identityMappings.filter(m => m.pairs.some(p => p.status === 'VERIFIED_SAME_PINNED_CORPUS_CONTENT')).map(m => m.canonicalId).sort();
    assert.equal(v1Shared.length, 104);
    assert.deepEqual(v2Verified, v1Shared);
    assert.deepEqual(V2.crossLayer.sharedIdentities.map(x => x.canonicalId).sort(), v1Shared);
    for (const x of V1.crossLayer.sharedIdentities) {
        const y = V2.crossLayer.sharedIdentities.find(z => z.canonicalId === x.key.replace(/^unit:/, ''));
        assert.deepEqual([y.m3Status, y.legacyStatus, y.agreement], [x.m3Status, x.m6Status, x.agreement], x.key);
    }
    assert.equal(V2.revisions.corpus.legacyUnitsDigest, V1.layers.corpus.unitsDigest);
    assert.equal(V2.revisions.corpus.m3CorpusUnitsDigest, V1.layers.corpus.unitsDigest);
    assert.equal(V1.layers.corpus.unitsDigest, '4f3ef4498de5562e62bb27151c522cac8162885b99961ae0b409df8e1e210a9e');
});

test('V1 and V2 agree on the layer-level counts they both report (Rule E stats, contested set, palace membership, unresolved M3 peers)', () => {
    assert.deepEqual(V2.layers.m3.stats, V1.layers.m3.stats);
    assert.deepEqual(V2.wholeChart.contestedClaimIds.filter(id => id.startsWith('u2:m3:')).map(id => `M3:unit:${id.slice('u2:m3:'.length)}`).sort(),
        V1.wholeChart.contestedClaimIds.filter(id => id.startsWith('M3:')).sort());
    for (const p of V1.palaces) {
        const q = V2.palaces.find(x => x.palaceId === p.palaceId);
        assert.equal(q.unitClaimIds.M3.length, p.claimIds.M3.length, `${p.palaceId} M3`);
        assert.equal(q.unitClaimIds.M6_LEGACY.length + q.natalClaimIds.length, p.claimIds.M6.length, `${p.palaceId} M6`);
        assert.equal(q.vcd.isVcd, p.vcd.status === 'EMPTY', p.palaceId);
    }
    assert.equal(V2.crossLayer.unresolvedPeerRelations.filter(r => r.scope === 'M3_RULE_E').length, V1.crossLayer.unresolvedPeerRelations.filter(r => r.peerContextId.startsWith('m3-')).length);
    assert.equal(V2.crossLayer.migrations.length, V1.identities.filter(i => i.migration).length);
});
