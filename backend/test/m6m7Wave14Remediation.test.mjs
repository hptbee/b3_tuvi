// Anti 3 Wave 14 — Workstream A (P0) M6/M7 Consistency Defect Remediation Test Suite.
// Verifies all 5 PR #903 M6/M7 findings, backward compatibility, D-2/D-4/D-5/D-7 non-activation,
// spoofed authority rejection, reconciled auditor state (0 private gaps, 2 Anti 1 shared-runtime gaps),
// and the self-contained Anti 1 handoff patch verifier (`verify-anti1-patch.mjs`).
import test from 'node:test';
import assert from 'node:assert/strict';

import { DIA_CHI } from '../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';

import {
    CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE,
    deriveSelectedBranchId,
    deriveCanonicalCalculationStatus,
    evaluateTemporalPilotOnChart,
} from '../private/integrationHub/temporalPilot.js';
import {
    deriveVerifiedLiveV3AuthoritySync,
    buildM6EvidenceBridgeSync,
    verifyM6EnvelopeIsolation,
} from '../private/integrationHub/m6EvidenceBridge.js';
import {
    derivePipelineLiveV3AuthoritySync,
    evaluateWholeChartPipeline,
} from '../private/integrationHub/wholeChartPipeline.js';
import {
    KNOWN_M6M7_GAP_CODES,
    DEFAULT_WAVE12_AUDIT_COHORT,
    auditM6M7CohortConsistency,
} from '../private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    verifyAnti1HandoffPatch,
    parsePatchTargetsAndAddedSrcLines,
} from '../../docs/engineering/research-wave14/anti1-m6m7-handoff/verify-anti1-patch.mjs';

test('1: GAP_TEMPORAL_PILOT_PROJECTION_DROPS remediated — selectedBranchId, startAge/endAge, and natalFunctionMapping/natalFunctionAtBranch preserved without drops', () => {
    // 1a. Deterministic 1..12 branch derivation across all 12 DIA_CHI branches (DIA_CHI[0] === '')
    for (let id = 1; id <= 12; id += 1) {
        assert.equal(deriveSelectedBranchId({ branch: DIA_CHI[id] }), id, `DIA_CHI[${id}] (${DIA_CHI[id]}) must map to ${id}`);
        assert.equal(deriveSelectedBranchId({ palaceId: String(id) }), id, `palaceId "${id}" must map to ${id}`);
    }
    assert.equal(deriveSelectedBranchId(null), null);
    assert.equal(deriveSelectedBranchId({ branch: null, palaceId: null }), null);
    assert.equal(deriveSelectedBranchId({ branch: 'INVALID' }), null);

    // 1b. Real chart evaluation at adult viewDate
    const c1 = DEFAULT_WAVE12_AUDIT_COHORT[0];
    const pilot = evaluateTemporalPilotOnChart(c1.input, { viewDate: c1.viewDate });
    assert.equal(pilot.ok, true);
    assert.equal(pilot.publication, 'WITHHELD');
    assert.equal(pilot.interpretationAllowed, false);

    const dv1 = pilot.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU;
    const dv4 = pilot.daiVanPointer.namedCandidates.DV_4_MODERN_IZTRO;

    const expectedDv1Branch = DIA_CHI.indexOf(dv1.capabilityAtEvaluatedAge.branch);
    const expectedDv4Branch = DIA_CHI.indexOf(dv4.capabilityAtEvaluatedAge.branch);
    assert.ok(expectedDv1Branch >= 1 && expectedDv1Branch <= 12);
    assert.ok(expectedDv4Branch >= 1 && expectedDv4Branch <= 12);

    assert.equal(dv1.classicalMajorPeriodResult.selectedBranchId, expectedDv1Branch);
    assert.equal(dv4.modernMajorPeriodResult.selectedBranchId, expectedDv4Branch);
    assert.equal(Number.isSafeInteger(dv4.modernMajorPeriodResult.startAge), true);
    assert.equal(Number.isSafeInteger(dv4.modernMajorPeriodResult.endAge), true);
    assert.equal(dv4.modernMajorPeriodResult.startAge, dv4.modernMajorPeriodResult.decadeStartAge);
    assert.equal(dv4.modernMajorPeriodResult.endAge, dv4.modernMajorPeriodResult.decadeEndAge);

    const allCandidates = pilot.luuNienPointer.b3TemporalEvaluation.layers.flatMap((l) => l.candidates);
    const placedCandidates = allCandidates.filter((c) => Boolean(c.physicalBranch));
    assert.ok(placedCandidates.length >= 4);
    for (const cand of placedCandidates) {
        assert.ok(cand.natalFunctionMapping !== null, `natalFunctionMapping must not drop on ${cand.sourceProfileId}`);
        assert.ok(cand.natalFunctionAtBranch !== null, `natalFunctionAtBranch must not drop on ${cand.sourceProfileId}`);
        assert.deepEqual(cand.natalFunctionAtBranch, cand.natalFunctionMapping);
    }

    // 1c. Pre-major-period nominalAge = 1 fails closed to null selectedBranchId cleanly
    const prePeriod = evaluateTemporalPilotOnChart(c1.input, { viewDate: c1.viewDate, nominalAge: 1 });
    assert.equal(prePeriod.ok, true);
    assert.equal(
        prePeriod.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult.selectedBranchId,
        null,
    );
});

test('2: GAP_TEMPORAL_LEAP_STATUS_VOCABULARY_DRIFT remediated — backward-compatible status + canonicalCalculationStatus + vocabulary bridge without resolving convention', () => {
    assert.equal(Object.isFrozen(CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE), true);
    assert.equal(CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE.conventionResolvedSilently, false);
    assert.equal(
        CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE.pilotToEvaluationEquivalence,
        'BLOCKED <-> UNSUPPORTED_CONVENTION',
    );
    assert.equal(
        deriveCanonicalCalculationStatus('BLOCKED', 'LEAP_MONTH_NATAL_CONVENTION_CONFLICT'),
        'UNSUPPORTED_CONVENTION',
    );
    assert.equal(deriveCanonicalCalculationStatus('SUPPORTED_WITH_CONVENTION', null), 'COMPUTED');

    // 1990-06-25: lunar leap month 5, day 3 (days 1..14 blocked window for classical DV-1)
    const leapDay3 = DEFAULT_WAVE12_AUDIT_COHORT[5];
    const pBlocked = evaluateTemporalPilotOnChart(leapDay3.input, { viewDate: leapDay3.viewDate });
    assert.equal(pBlocked.ok, true);
    const dv1Blocked = pBlocked.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult;
    assert.equal(dv1Blocked.status, 'BLOCKED', 'legacy status field stays backward-compatible');
    assert.equal(dv1Blocked.canonicalCalculationStatus, 'UNSUPPORTED_CONVENTION');
    assert.equal(dv1Blocked.selectedBranchId, null);

    const leapSens = pBlocked.natalAnchor.calendarBoundaryCertainty.leapMonthDay15Sensitivity;
    assert.equal(leapSens.natalInDays1To14LeapWindow, true);
    assert.equal(leapSens.canonicalCalculationStatus, 'UNSUPPORTED_CONVENTION');
    assert.deepEqual(leapSens.calendarUncertaintyVocabularyBridge, CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE);
    assert.equal(datedEventProblems(pBlocked).length, 0);

    // 1990-07-08: lunar leap month 5, day 16 (days 15+ supported with convention)
    const pDay16 = evaluateTemporalPilotOnChart(
        { year: 1990, month: 7, day: 8, hour: 12, gender: -1 },
        { viewDate: leapDay3.viewDate },
    );
    assert.equal(pDay16.ok, true);
    const dv1Supported = pDay16.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult;
    assert.equal(dv1Supported.status, 'SUPPORTED_WITH_CONVENTION');
    assert.equal(dv1Supported.canonicalCalculationStatus, 'COMPUTED');
    assert.equal(datedEventProblems(pDay16).length, 0);
});

test('3: GAP_M6_BRIDGE_LIVE_AUTHORITY_SYNC_DRIFT remediated — CLOSED_DEFAULT preserved, adopted V3 keys synced, spoofed keys rejected, D-2/D-4/D-5/D-7 never activated', () => {
    const birth = DEFAULT_WAVE12_AUDIT_COHORT[1].input;
    const chart = normalizedChartCastOf({ ...birth, name: '' }).chart;

    const bridge = buildM6EvidenceBridgeSync(birth, { v3Runtime: defaultV3Release });
    const pipeline = evaluateWholeChartPipeline(chart, { v3Runtime: defaultV3Release });

    assert.equal(bridge.ok, true);
    assert.equal(pipeline.ok, true);

    // Wave 5 backward compatibility: experimental structural envelope & root authorityMode remain CLOSED_DEFAULT
    assert.equal(bridge.authorityMode, 'CLOSED_DEFAULT');
    assert.equal(bridge.experimentalStructuralEnvelope.authorityMode, 'CLOSED_DEFAULT');
    assert.equal(pipeline.authorityMode, 'CLOSED_DEFAULT');
    assert.ok(pipeline.missingPrerequisites.includes('D1_NOT_ADOPTED'));
    assert.ok(pipeline.missingPrerequisites.includes('D3_NATAL_NOT_ADOPTED'));

    // Live V3 authority sync reflects verified adopted domains without misreporting them as missingAuthorityBlockers
    const blockerDomains = new Set(
        bridge.linkageDimensions.unknownPropagation.missingAuthorityBlockers.map((b) => b.domainKey),
    );
    for (const adoptedKey of ['d1', 'd3Natal', 'd8', 'd8a', 'p2br', 'p2sets', 'supctx']) {
        assert.ok(
            bridge.effectiveDomainStatus[adoptedKey] === 'ADOPTED'
                || bridge.effectiveDomainStatus[adoptedKey] === 'PARTIALLY_ADOPTED',
            `bridge.effectiveDomainStatus.${adoptedKey} must be ADOPTED/PARTIALLY_ADOPTED`,
        );
        assert.equal(
            pipeline.effectiveDomainStatus[adoptedKey],
            bridge.effectiveDomainStatus[adoptedKey],
            `pipeline and bridge effectiveDomainStatus must match on ${adoptedKey}`,
        );
        assert.equal(
            blockerDomains.has(adoptedKey),
            false,
            `Adopted domain ${adoptedKey} must not appear in missingAuthorityBlockers`,
        );
    }

    // Unadopted domains strictly remain NOT_ADOPTED blockers
    for (const holdKey of ['d2', 'd4', 'd5', 'd7']) {
        assert.equal(bridge.authorityContext[holdKey], 'NOT_ADOPTED');
        assert.equal(bridge.effectiveDomainStatus[holdKey], 'NOT_ADOPTED');
        assert.equal(pipeline.effectiveDomainStatus[holdKey], 'NOT_ADOPTED');
        assert.equal(blockerDomains.has(holdKey), true, `Unadopted hold ${holdKey} must remain a blocker`);
    }
    assert.equal(bridge.liveV3AuthoritySync.d2Activated, false);
    assert.equal(bridge.liveV3AuthoritySync.d4Activated, false);
    assert.equal(bridge.liveV3AuthoritySync.d5Activated, false);
    assert.equal(bridge.liveV3AuthoritySync.d7Activated, false);

    // Spoofed activeDecisionIds on an injected runtime are stripped and never activate D-2/D-4/D-5/D-7
    const spoofRuntime = {
        activeDecisionIds: () => [
            DK.D1,
            DK.D2_STRUCT,
            DK.D4_A,
            'MDC-D5/1#D5-VCD',
            DK.D7_LN1,
            'SPOOF-UNVERIFIED-KEY/1',
        ],
        authorizedSelections: () => [],
        interpretIdentified: () => ({
            response: { availability: 'none_released', interpretations: [] },
            served: [],
            undetermined: [],
            traceStatus: 'COMPLETE',
        }),
    };
    const spoofBridgeSync = deriveVerifiedLiveV3AuthoritySync(spoofRuntime);
    const spoofPipeSync = derivePipelineLiveV3AuthoritySync(spoofRuntime);
    assert.equal(spoofBridgeSync.liveV3AuthoritySync.syncStatus, 'SYNCED_WITH_UNVERIFIED_KEYS_STRIPPED');
    assert.deepEqual(spoofBridgeSync.liveV3AuthoritySync.verifiedActiveDecisionIds, [DK.D1]);
    assert.equal(spoofBridgeSync.liveV3AuthoritySync.rejectedUnverifiedDecisionKeys.length, 5);
    assert.equal(spoofBridgeSync.effectiveDomainStatus.d1, 'ADOPTED');
    for (const holdKey of ['d2', 'd4', 'd5', 'd7']) {
        assert.equal(spoofBridgeSync.effectiveDomainStatus[holdKey], 'NOT_ADOPTED');
        assert.equal(spoofPipeSync.effectiveDomainStatus[holdKey], 'NOT_ADOPTED');
    }
});

test('4: private GAP_COUNTERVAILING_SCOPE_ASYMMETRY remediated — 12-palace TPTC + chartWideCountervailingPairs with zero netting and backward compatibility', () => {
    const crossPalaceCase = DEFAULT_WAVE12_AUDIT_COHORT[1]; // W12-C02: 1 fav vs 6 unfav + 1 mixed across palaces
    const bridge = buildM6EvidenceBridgeSync(crossPalaceCase.input);
    assert.equal(bridge.ok, true);

    const cv = bridge.linkageDimensions.countervailingEvidence;
    // Backward-compatible same-palace field preserved (synced to canonical 1,236-unit release)
    assert.equal(cv.chartWideReleasedCountervailingGroups.length, 11);
    assert.deepEqual(
        cv.chartWideReleasedCountervailingGroups.map((g) => g.functionId),
        ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'phu_the', 'huynh_de'],
    );

    // Full 12-palace Tam Phuong Tu Chinh countervailing map + chart-wide pairs
    assert.deepEqual(Object.keys(cv.tamPhuongTuChinhCountervailingByPalace).sort(), [...PALACE_FUNCTION_ORDER].sort());
    assert.ok(cv.nonMenhTptcCountervailingPalaces.length > 0);
    assert.equal(cv.chartWideCountervailingPairs.length, 1269);
    assert.equal(cv.adverseUnitPreservation.totalAdverseUnits, 47);
    assert.equal(cv.adverseUnitPreservation.droppedAdverseUnitIds.length, 0);
    assert.equal(cv.adverseUnitPreservation.zeroDroppedAdverseUnits, true);

    for (const fn of PALACE_FUNCTION_ORDER) {
        const entry = cv.tamPhuongTuChinhCountervailingByPalace[fn];
        assert.equal(entry.netting, false);
        assert.equal(entry.winner, null);
        assert.equal(entry.bothSidesKept, true);
        assert.equal(entry.numericScore, null);
        assert.equal(entry.publication, 'WITHHELD');
        assert.equal(entry.interpretationAllowed, false);
    }
    for (const pair of cv.chartWideCountervailingPairs) {
        assert.equal(pair.netting, false);
        assert.equal(pair.winner, null);
        assert.equal(pair.bothSidesKept, true);
        assert.equal(pair.numericScore, null);
    }
});

test('5: private GAP_D7_AUTHORITY_KEY_DRIFT defensive mirror — canonical MDC-D7/1#D7-LN1 enforced with d7Adopted: false', () => {
    const bridge = buildM6EvidenceBridgeSync(DEFAULT_WAVE12_AUDIT_COHORT[0].input);
    assert.equal(bridge.ok, true);
    assert.equal(bridge.d7AuthorityKey, DK.D7_LN1);
    assert.equal(bridge.d7AuthorityKey, 'MDC-D7/1#D7-LN1');
    assert.equal(bridge.d7Adopted, false);
    assert.equal(bridge.d7CanonicalMirror.d7AuthorityKey, 'MDC-D7/1#D7-LN1');
    assert.equal(bridge.d7CanonicalMirror.d7Adopted, false);
    assert.equal(bridge.d7CanonicalMirror.temporalProseAllowed, false);
    assert.equal(bridge.linkageDimensions.unknownPropagation.d7AuthorityKey, 'MDC-D7/1#D7-LN1');
    assert.equal(bridge.linkageDimensions.unknownPropagation.d7Adopted, false);

    const iso = verifyM6EnvelopeIsolation(bridge);
    assert.equal(iso.valid, true);
    assert.equal(iso.isolated, true);
});

test('6: reconciled m6m7ConsistencyAuditor reports 0 private gaps and 0 Anti 1 shared-runtime gaps across cohort after Wave 15 integration', () => {
    const cohort = auditM6M7CohortConsistency();
    assert.equal(cohort.ok, true);
    assert.equal(cohort.publication, 'WITHHELD');
    assert.equal(cohort.interpretationAllowed, false);
    assert.equal(cohort.summary.allInvariantsPassed, true);
    assert.equal(cohort.summary.totalInvariantViolations, 0);
    assert.equal(cohort.summary.privateGapCount, 0);
    assert.deepEqual(cohort.summary.distinctPrivateGapCodesFound, []);
    assert.equal(cohort.summary.anti1SharedRuntimeGapCount, 0);
    assert.deepEqual(cohort.summary.distinctAnti1SharedRuntimeGapCodesFound, []);
    assert.deepEqual(cohort.summary.distinctGapCodesFound, []);
    assert.deepEqual(cohort.summary.gapFrequency, {});
    assert.equal(cohort.summary.allHoldsPreserved, true);
    assert.equal(cohort.summary.zeroDatedEventProblems, true);
    for (const c of cohort.cases) {
        assert.equal(c.ok, true);
        assert.equal(c.status, 'AUDITED_CLEAN');
        assert.deepEqual(c.detectedGapCodes, []);
        assert.deepEqual(c.privateGapCodes, []);
        assert.deepEqual(c.anti1SharedRuntimeGapCodes, []);
    }
});

test('7: verify-anti1-patch.mjs validates Anti 1 handoff patch cleanly and rejects out-of-scope or hold-activating diffs', () => {
    const res = verifyAnti1HandoffPatch();
    assert.equal(res.ok, true, `Expected clean Anti 1 patch verification, got errors: ${res.errors.join(', ')}`);
    assert.equal(res.gitApplyClean, true);
    assert.equal(res.patchState, 'ALREADY_APPLIED');
    assert.equal(res.zeroHoldActivationVerified, true);
    assert.equal(res.lfOnlyVerified, true);
    assert.ok(res.targets.includes('backend/src/interpretation/releasedSynthesisSections.js'));
    assert.equal(res.targets.some((t) => t.startsWith('backend/private/')), false);
    assert.equal(res.targets.some((t) => t.startsWith('docs/planning/adoption/')), false);

    // Negative parser guard: out-of-scope target and hardcoded d7Adopted: true are flagged
    const syntheticBadPatch = [
        'diff --git a/docs/planning/adoption/v2/adoptionPins.v2.json b/docs/planning/adoption/v2/adoptionPins.v2.json',
        '--- a/docs/planning/adoption/v2/adoptionPins.v2.json',
        '+++ b/docs/planning/adoption/v2/adoptionPins.v2.json',
        '@@ -1 +1 @@',
        '+{"evil":true}',
        'diff --git a/backend/src/interpretation/releasedSynthesisSections.js b/backend/src/interpretation/releasedSynthesisSections.js',
        '--- a/backend/src/interpretation/releasedSynthesisSections.js',
        '+++ b/backend/src/interpretation/releasedSynthesisSections.js',
        '@@ -1 +1 @@',
        '+const bad = { d7Adopted: true };',
    ].join('\n');
    const parsedBad = parsePatchTargetsAndAddedSrcLines(syntheticBadPatch);
    assert.deepEqual(parsedBad.targets, [
        'docs/planning/adoption/v2/adoptionPins.v2.json',
        'backend/src/interpretation/releasedSynthesisSections.js',
    ]);
    assert.equal(parsedBad.srcAddedLines.length, 1);
    assert.match(parsedBad.srcAddedLines[0].content, /d7Adopted:\s*true/);
});
