// Wave 15 Workstream A1 — M6/M7 Shared Synthesis Runtime Integration Test Suite.
// Verifies end-to-end integration of anti1-shared-synthesis-m6m7.patch into releasedSynthesisSections.js:
//   1. GAP_D7_AUTHORITY_KEY_DRIFT resolved: canonical DK.D7_LN1 ('MDC-D7/1#D7-LN1') with d7Adopted: false.
//   2. GAP_COUNTERVAILING_SCOPE_ASYMMETRY resolved: 12-palace tamPhuongTuChinhByPalace,
//      nonMenhTptcCountervailingPalaces, bySection.chartWideAll12Palaces, and chartWideCountervailingPairs
//      with netting: false, winner: null, bothSidesKept: true, numericScoring: 'FORBIDDEN'.
//   3. Zero activation of D-2, D-4, D-5, D-7; publication: 'WITHHELD'; temporalProseAllowed: false; publicProseAllowed: false.
//   4. 7-chart real ENGINE_CAST cohort audit confirms 0 total gaps (0 private + 0 shared-runtime),
//      all 7 charts AUDITED_CLEAN, and bit-identical bridgeSynthesisParityOk: true.
//   5. verify-anti1-patch.mjs confirms ALREADY_APPLIED cleanly via git apply --reverse --check.
import test from 'node:test';
import assert from 'node:assert/strict';

import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { defaultSupportingStarRelease } from '../src/knowledge/stars/supportingStarRelease.js';
import {
    buildReleasedSynthesis,
    buildReleasedChartSynthesis,
} from '../src/interpretation/releasedSynthesis.js';
import {
    buildTemporalBoundaryDisclosure,
    buildFourLayerIsolationSummary,
    getCachedFormationEvaluator,
} from '../src/interpretation/releasedSynthesisSections.js';
import {
    buildM6EvidenceBridgeSync,
} from '../private/integrationHub/m6EvidenceBridge.js';
import {
    DEFAULT_WAVE12_AUDIT_COHORT,
    auditM6M7ConsistencyOnChart,
    auditM6M7CohortConsistency,
} from '../private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    verifyAnti1HandoffPatch,
} from '../../docs/engineering/research-wave14/anti1-m6m7-handoff/verify-anti1-patch.mjs';

test('1: GAP_D7_AUTHORITY_KEY_DRIFT resolved — buildTemporalBoundaryDisclosure and buildFourLayerIsolationSummary use canonical DK.D7_LN1 with d7Adopted: false', () => {
    const defaultTb = buildTemporalBoundaryDisclosure();
    assert.equal(defaultTb.d7AuthorityKey, DK.D7_LN1);
    assert.equal(defaultTb.d7AuthorityKey, 'MDC-D7/1#D7-LN1');
    assert.equal(defaultTb.d7Adopted, false);
    assert.equal(defaultTb.temporalProseAllowed, false);

    // Legacy non-canonical key 'MDC-D7/1#D7' no longer falsely triggers d7Adopted
    const legacyKeyTb = buildTemporalBoundaryDisclosure({
        activeAuthorityKeys: new Set(['MDC-D7/1#D7']),
    });
    assert.equal(legacyKeyTb.d7AuthorityKey, 'MDC-D7/1#D7-LN1');
    assert.equal(legacyKeyTb.d7Adopted, false);
    assert.equal(legacyKeyTb.temporalProseAllowed, false);

    const legacyKeyIso = buildFourLayerIsolationSummary({
        activeAuthorityKeys: new Set(['MDC-D7/1#D7']),
    });
    assert.equal(legacyKeyIso.layer3FormationsAndTemporal.temporalStatus, 'WITHHELD_PENDING_MDC_D7_1');
    assert.equal(legacyKeyIso.layer4CrossSchoolExperimental.d4Adopted, false);
    assert.equal(legacyKeyIso.layer4CrossSchoolExperimental.publicProseAllowed, false);

    // Canonical DK.D7_LN1 is recognized by contract check while temporalProseAllowed stays strictly false
    const canonicalKeyTb = buildTemporalBoundaryDisclosure({
        activeAuthorityKeys: new Set([DK.D7_LN1]),
    });
    assert.equal(canonicalKeyTb.d7AuthorityKey, 'MDC-D7/1#D7-LN1');
    assert.equal(canonicalKeyTb.d7Adopted, true);
    assert.equal(canonicalKeyTb.temporalProseAllowed, false);

    const canonicalKeyIso = buildFourLayerIsolationSummary({
        activeAuthorityKeys: new Set([DK.D7_LN1]),
    });
    assert.equal(canonicalKeyIso.layer3FormationsAndTemporal.temporalStatus, 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS');
    assert.equal(canonicalKeyIso.layer3FormationsAndTemporal.releasedTemporalCount, 0);
    assert.equal(canonicalKeyIso.layer4CrossSchoolExperimental.publicProseAllowed, false);
});

test('2: GAP_COUNTERVAILING_SCOPE_ASYMMETRY resolved — real cross-palace ENGINE_CAST chart preserves 12-palace TPTC and chart-wide countervailing pairs in shared runtime', async () => {
    const crossPalaceCase = DEFAULT_WAVE12_AUDIT_COHORT[1]; // W12-C02-CROSS-PALACE-COUNTERVAILING-VCD
    const rtOpts = {
        v3Runtime: defaultV3Release,
        supportingRuntime: defaultSupportingStarRelease,
        formationEvaluator: getCachedFormationEvaluator(),
    };
    const synAsync = await buildReleasedSynthesis(crossPalaceCase.input, rtOpts);
    const synSync = buildReleasedChartSynthesis(crossPalaceCase.input, rtOpts);
    const bridge = buildM6EvidenceBridgeSync(crossPalaceCase.input, rtOpts);

    assert.equal(synAsync.ok, true);
    assert.equal(synSync.ok, true);
    assert.equal(bridge.ok, true);
    assert.deepEqual(synAsync, synSync);
    assert.deepEqual(bridge.releasedEditorialEnvelope.releasedSynthesis, synSync);

    assert.equal(synSync.publication, 'WITHHELD');
    assert.equal(synSync.temporalBoundary.d7AuthorityKey, 'MDC-D7/1#D7-LN1');
    assert.equal(synSync.temporalBoundary.d7Adopted, true);
    assert.equal(synSync.temporalBoundary.temporalProseAllowed, false);
    assert.equal(synSync.fourLayerIsolation.layer3FormationsAndTemporal.temporalStatus, 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS');
    assert.equal(synSync.fourLayerIsolation.layer4CrossSchoolExperimental.publicProseAllowed, false);

    const uc = synSync.wholeChart.unresolvedAndCountervailing;
    assert.equal(uc.hasCountervailingPairs, true);
    assert.equal(uc.netting, false);
    assert.equal(uc.polarityNetting, 'FORBIDDEN');
    assert.equal(uc.numericScoring, 'FORBIDDEN');
    assert.equal(uc.bothSidesKept, true);
    assert.equal(uc.winner, null);

    // Chart-wide countervailing pairs match private bridge exactly (7 pairs: 1 favourable vs 6 unfavourable + 1 mixed)
    assert.equal(uc.chartWideCountervailingPairs.length, 7);
    assert.equal(uc.bySection.chartWideAll12Palaces.countervailingPairs.length, 7);
    assert.equal(
        uc.chartWideCountervailingPairs.length,
        bridge.linkageDimensions.countervailingEvidence.chartWideCountervailingPairs.length,
    );

    // 12-palace TPTC countervailing map covers all 12 functional palaces with non-Menh countervailing palaces surfaced
    assert.deepEqual(Object.keys(uc.tamPhuongTuChinhByPalace).sort(), [...PALACE_FUNCTION_ORDER].sort());
    assert.ok(uc.nonMenhTptcCountervailingPalaces.length > 0);
    assert.deepEqual(
        uc.nonMenhTptcCountervailingPalaces,
        bridge.linkageDimensions.countervailingEvidence.nonMenhTptcCountervailingPalaces,
    );

    for (const fn of PALACE_FUNCTION_ORDER) {
        const entry = uc.tamPhuongTuChinhByPalace[fn];
        assert.equal(entry.focalFunctionId, fn);
        assert.equal(entry.netting, false);
        assert.equal(entry.polarityNetting, 'FORBIDDEN');
        assert.equal(entry.numericScoring, 'FORBIDDEN');
        assert.equal(entry.bothSidesKept, true);
        assert.equal(entry.winner, null);
    }
});

test('3: 7-chart ENGINE_CAST cohort audit confirms 0 total gaps, 0 invariant violations, all 7 cases AUDITED_CLEAN, and ALREADY_APPLIED patch state', () => {
    const cohort = auditM6M7CohortConsistency();
    assert.equal(cohort.ok, true);
    assert.equal(cohort.status, 'COHORT_AUDITED_VERIFIED');
    assert.equal(cohort.publication, 'WITHHELD');
    assert.equal(cohort.interpretationAllowed, false);

    assert.equal(cohort.summary.cohortSize, 7);
    assert.equal(cohort.summary.allInvariantsPassed, true);
    assert.equal(cohort.summary.totalInvariantViolations, 0);
    assert.equal(cohort.summary.privateGapCount, 0);
    assert.equal(cohort.summary.anti1SharedRuntimeGapCount, 0);
    assert.deepEqual(cohort.summary.gapFrequency, {});
    assert.deepEqual(cohort.summary.distinctPrivateGapCodesFound, []);
    assert.deepEqual(cohort.summary.distinctAnti1SharedRuntimeGapCodesFound, []);
    assert.deepEqual(cohort.summary.distinctGapCodesFound, []);
    assert.equal(cohort.summary.allHoldsPreserved, true);
    assert.equal(cohort.summary.zeroDatedEventProblems, true);

    for (const c of cohort.cases) {
        assert.equal(c.ok, true);
        assert.equal(c.status, 'AUDITED_CLEAN');
        assert.deepEqual(c.detectedGapCodes, []);
        assert.deepEqual(c.privateGapCodes, []);
        assert.deepEqual(c.anti1SharedRuntimeGapCodes, []);
        assert.equal(c.d2HoldPreserved, true);
        assert.equal(c.d4HoldPreserved, true);
        assert.equal(c.d5HoldPreserved, true);
        assert.equal(c.d7HoldEnforced, true);
        assert.equal(c.adversePreserved, true);
    }

    const sampleAudit = auditM6M7ConsistencyOnChart(DEFAULT_WAVE12_AUDIT_COHORT[1].input, {
        viewDate: DEFAULT_WAVE12_AUDIT_COHORT[1].viewDate,
    });
    assert.equal(sampleAudit.structuralLinkageAudit.runtimeGrounding.bridgeSynthesisParityOk, true);
    assert.equal(sampleAudit.countervailingAudit.countervailingCoverage.sharedRuntimeCountervailingSynced, true);

    const patchCheck = verifyAnti1HandoffPatch();
    assert.equal(patchCheck.ok, true);
    assert.equal(patchCheck.gitApplyClean, true);
    assert.equal(patchCheck.patchState, 'ALREADY_APPLIED');
    assert.equal(patchCheck.zeroHoldActivationVerified, true);
    assert.equal(patchCheck.lfOnlyVerified, true);
});
