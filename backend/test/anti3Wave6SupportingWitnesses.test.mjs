// Wave 6 WS-06 — Supporting-Star Structural Witnesses & 14-Batch Wave 5 Verification Test Suite.

import test from 'node:test';
import assert from 'node:assert/strict';

import {
    SUPPORTING_WITNESS_SUITE_SCHEMA,
    WAVE5_14_BATCH_PATHS,
    SUPPORTING_INTERACTION_FAMILIES,
    buildSupportingInteractionWitnessCatalog,
    verifySupportingStructuralWitnessCatalog,
    verifySupportingWave5BatchesStructuralParity,
} from '../private/integrationHub/supportingStructuralWitnesses.js';

const deepFrozen = (v, seen = new WeakSet()) => {
    if (v === null || typeof v !== 'object' || seen.has(v)) return true;
    seen.add(v);
    return Object.isFrozen(v) && Object.values(v).every((c) => deepFrozen(c, seen));
};

test('1: SUPPORTING_WITNESS_SUITE_SCHEMA, WAVE5_14_BATCH_PATHS, and buildSupportingInteractionWitnessCatalog are deep-frozen and cover all 6 families', () => {
    assert.equal(SUPPORTING_WITNESS_SUITE_SCHEMA, 'b3.anti3.supportingStructuralWitnesses.v1');
    assert.equal(WAVE5_14_BATCH_PATHS.length, 14);
    assert.equal(deepFrozen(SUPPORTING_INTERACTION_FAMILIES), true);

    const catalog = buildSupportingInteractionWitnessCatalog();
    assert.equal(deepFrozen(catalog), true);
    assert.equal(catalog.schema, SUPPORTING_WITNESS_SUITE_SCHEMA);
    assert.equal(catalog.publication, 'WITHHELD');
    assert.equal(catalog.editorialRelease, 'WITHHELD');
    assert.equal(catalog.interpretationAllowed, false);
    assert.equal(catalog.publicServingAllowed, false);
    assert.equal(Object.keys(catalog.families).length, 6);
    assert.ok(catalog.witnesses.length >= 9);
});

test('2: verifySupportingStructuralWitnessCatalog verifies all 6 WS-06 dimensions (Lục Cát, Lục Sát, Cát–Sát–Giải, Co-hosting, Brightness/Placement, Self-Exclusion/Xiangsheng)', () => {
    const res = verifySupportingStructuralWitnessCatalog();
    assert.equal(deepFrozen(res), true);
    assert.equal(res.ok, true);
    assert.equal(res.publication, 'WITHHELD');
    assert.equal(res.interpretationAllowed, false);
    assert.equal(res.publicServingAllowed, false);
    assert.equal(res.liveAuthority.ok, true);
    assert.equal(res.liveAuthority.activeSupportingKeyCount, 22);
    assert.equal(res.liveAuthority.inactiveSupportingKeyCount, 1);

    const fv = res.familyVerification;
    assert.equal(fv.family1LucCatAndLocMa.ok, true);
    assert.equal(fv.family2LucSatAndTuSat.ok, true);
    assert.equal(fv.family2LucSatAndTuSat.daLaLiveStatus, 'UNRESOLVED');
    assert.equal(fv.family2LucSatAndTuSat.daLaSimPositiveStatus, 'MATCH');
    assert.equal(fv.family2LucSatAndTuSat.daLaSimNegativeStatus, 'NO_MATCH');
    assert.equal(fv.family3CatSatGiaiInteractions.ok, true);
    assert.equal(fv.family3CatSatGiaiInteractions.netPolarity, null);
    assert.equal(fv.family3CatSatGiaiInteractions.score, null);
    assert.equal(fv.family4CohostAndPairedStars.ok, true);
    assert.equal(fv.family4CohostAndPairedStars.taHuuCohostStatus, 'MATCH');
    assert.equal(fv.family4CohostAndPairedStars.xuongKhucCohostStatus, 'MATCH');
    assert.ok(['NO_MATCH', 'UNRESOLVED'].includes(fv.family4CohostAndPairedStars.kinhDaNeverCohostStatus));
    assert.ok(['NO_MATCH', 'UNRESOLVED'].includes(fv.family4CohostAndPairedStars.khoiVietNeverCohostStatus));
    assert.equal(fv.family5BrightnessAndPlacementDisputes.ok, true);
    assert.equal(fv.family5BrightnessAndPlacementDisputes.j2BrightnessCellCount, 69);
    assert.equal(fv.family5BrightnessAndPlacementDisputes.j2BrightnessStarCount, 11);
    assert.equal(fv.family5BrightnessAndPlacementDisputes.allForbiddenRejected, true);
    assert.equal(fv.family6SelfExclusionAndUnresolvedPredicates.ok, true);
    assert.equal(fv.family6SelfExclusionAndUnresolvedPredicates.soloSelfExclusionStatus, 'NO_MATCH');
    assert.equal(fv.family6SelfExclusionAndUnresolvedPredicates.cohostExcludedBoth, true);
    assert.equal(fv.family6SelfExclusionAndUnresolvedPredicates.xiangshengMaleStatus, 'MATCH');
    assert.equal(fv.family6SelfExclusionAndUnresolvedPredicates.xiangshengFemaleStatus, 'MATCH');
});

test('3: verifySupportingWave5BatchesStructuralParity verifies all 14 Wave 5 batches (105 cohorts across 100 distinct cells)', () => {
    const report = verifySupportingWave5BatchesStructuralParity();
    assert.equal(deepFrozen(report), true);
    assert.equal(report.ok, true);
    assert.equal(report.batchCount, 14);
    assert.equal(report.totalCohorts, 105);
    assert.equal(report.uniqueUnitIdCount, 105);
    assert.equal(report.distinctCellCount, 100);
    assert.equal(report.liveFailClosedCount, 105);
    assert.equal(report.bridgeProjectionAgreementCount, 105);
    assert.equal(report.overlapWithSupportingContextualRelease, 0);
    assert.ok(report.totalEngineCastControlsVerified >= 379);
    assert.match(report.reportDigest, /^[a-f0-9]{64}$/);
});
