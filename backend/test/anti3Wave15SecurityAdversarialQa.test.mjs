// Anti 3 Wave 15 (Workstream E) — Post-Merge Security, Adversarial QA & Stabilization Suite.
// Closes genuinely uncovered security, boundary, and post-merge stabilization gaps across 9 prioritized
// risk categories on merged origin/main (9c8bb9b1), reusing committed golden-chart fixtures
// (goldenChartCorpus, DEFAULT_WAVE12_AUDIT_COHORT, PILOT_WITNESS_SPECS, CW-07, CW-80) with ZERO redundant
// corpus generation, and preserving 100% forward-compatibility with sibling Wave 15 PRs (B & D).

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import {
    convertB3,
    isB3LunarYearUncertain,
} from '../src/calendar/b3Calendar.js';
import { convertWithProfile } from '../src/calendar/calendarProfiles.js';
import { validateChartInput } from '../src/engine/chartInput.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';
import { VN_EDITORIAL_RECOMMENDATION } from '../src/knowledge/editorial/vnEditorialRecommendation.js';
import { resolveDomainContractAuthority } from '../src/knowledge/semantics/domainContracts/authority.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { profilePinsProblem } from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { D7_WAVE2_BOUNDARY_LOCKS } from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { evaluateSupportingPendingUnit } from '../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import { FORMATION_DEFINITIONS_V1 } from '../src/knowledge/semantics/formationsV3/definitions.js';
import {
    LOCAL_PROFILE,
    castLocalChart,
    chartDigest,
} from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    TU_HOA_STEMS,
    verifyRuntimeEngineProfile,
} from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import { verifyV3CohortSource } from '../src/knowledge/v3Release/v3Inputs.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { createFortuneTimeContext } from '../src/time/timeContext.js';

import {
    SEXAGENARY_TOTAL_STATES,
    auditNineCatalogV2Conflicts,
    detectUnreachableFormationPredicates,
    verify85HistogramInvariantsAndWitnesses,
    verifyCatalogPromotionGate,
} from '../private/formationParity/index.js';
import {
    createInertSpecProbeToken,
    evaluateCatalogThanhPhaBienV3Ext,
    evaluateFormationThanhPhaBienV3Ext,
    evaluateOnePerPalaceLeaf,
    evaluateTreeV3Ext,
    inspectFormationChartV3Ext,
    isInertSpecProbeToken,
    prepareFormationChartV3Ext,
    resolveTargetPalaceV3Ext,
    resolveV3ExtAuthorityGates,
    validateTreeV3Ext,
} from '../private/formationsV3Ext/index.js';
import {
    evaluateGoldenCorpusEntry,
    getGoldenChartCorpus,
} from '../private/integrationHub/goldenChartCorpus.js';
import {
    createInertSimulationToken,
    evaluatePrivateStructural,
    isInertSimulationToken,
} from '../private/integrationHub/index.js';
import {
    buildM6EvidenceBridgeSync,
    deriveVerifiedLiveV3AuthoritySync,
    verifyM6EnvelopeIsolation,
} from '../private/integrationHub/m6EvidenceBridge.js';
import { DEFAULT_WAVE12_AUDIT_COHORT } from '../private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE,
    evaluateTemporalPilotOnChart,
} from '../private/integrationHub/temporalPilot.js';
import {
    derivePipelineLiveV3AuthoritySync,
    evaluateWholeChartPipeline,
    runFourLayerChartPipeline,
} from '../private/integrationHub/wholeChartPipeline.js';
import {
    B3_PINNED_PROFILE_IDS,
    EXTENDED_TU_HOA_PROFILES,
    analyzeLaiNhanFlyingGeometryAcrossProfiles,
    auditConflictingTuHoaProfileDefinitions,
    compareChartTuHoaPlacementsAcrossProfiles,
    evaluateWave12CrossSchoolTuHoaSuite,
} from '../private/phiTinh/crossSchoolTuHoaMatrixExt.js';
import {
    identifyLaiNhanCung,
    resolvePalaceStems,
} from '../private/phiTinh/index.js';
import {
    resolveBridgeAuthority,
    runOfflineSupportingCrossEngineComparison,
} from '../private/supportingBridge/index.js';
import {
    evaluateWave6SupportingUnitWithTrace,
    validateSupportingPredicateAst,
} from '../private/supportingWave6/wave6SemanticPredicates.js';
import {
    evaluateAll12PalaceStarSystems,
    evaluateTrungChauFormationState,
    identifyChartOrbit,
} from '../private/trungChau60/index.js';
import {
    WAVE12_FORMATION_IDS,
    WAVE12_FORMATION_STATES,
    evaluateAllWave12Formations,
    evaluateWave12Formation,
} from '../private/trungChau60/wave12FormationsExt.js';
import {
    evaluateUnifiedEvidenceV2,
    loadUnifiedEvidenceV2,
    prepareUnifiedChartV2,
    projectUnifiedEvidenceV2,
} from '../private/unifiedEvidenceV2/index.js';

import {
    parsePatchTargetsAndAddedSrcLines,
    verifyAnti1HandoffPatch,
} from '../../docs/engineering/research-wave14/anti1-m6m7-handoff/verify-anti1-patch.mjs';
import {
    REPO_ROOT,
    SUMMARY_PATH,
    SUMMARY_SCHEMA,
    buildWave15StabilizationSummary,
    getSharedWave15ReadOnlyBaseline,
    runLivePublicHttpDisclosureCheck,
    runStaticPrivateToPublicIsolationScan,
    scanNoScoringNettingOrCertainPrediction,
    verifyOwnedDeliverablesZeroRedundantCorpora,
} from '../../docs/engineering/research-wave15/post-merge-stabilization-and-qa/build-and-verify.mjs';
import {
    assertUnmutated,
    buildHostileJsPayloads,
    buildSpoofedAuthorityPayloads,
    snapshotDeepClone,
} from './helpers/anti3AdversarialPayloads.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
assert.equal(path.resolve(__dirname, '../..'), REPO_ROOT);

function sha256Text(text) {
    return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return sha256Text(JSON.stringify(canonicalSort(value)));
}

function contentHashRows(rows) {
    return sha256Text(JSON.stringify(TU_HOA_STEMS.map((stem) => [stem, rows[stem]])));
}

test('Category 1 — Authority spoofing: cross-module forged capabilities, prototype pollution, case-variant keys, AUTHENTICATED/CLEARED spoofs, and fake v3Runtime hold injection', () => {
    const sampleBirth = DEFAULT_WAVE12_AUDIT_COHORT[0].input;
    const sampleView = DEFAULT_WAVE12_AUDIT_COHORT[0].viewDate;
    const sampleChart = castLocalChart(sampleBirth).normalizedChart;

    // 1a. Cross-module capability swaps cannot cross-authenticate
    const specProbeToken = createInertSpecProbeToken();
    const hubSimToken = createInertSimulationToken();
    const domainSimCap = createSimulatedAdoption({ profileApproval: true });

    assert.equal(isInertSpecProbeToken(specProbeToken), true);
    assert.equal(isInertSpecProbeToken(hubSimToken), false);
    assert.equal(isInertSpecProbeToken(domainSimCap), false);
    assert.equal(isInertSimulationToken(hubSimToken), true);
    assert.equal(isInertSimulationToken(specProbeToken), false);
    assert.equal(isInertSimulationToken(domainSimCap), false);

    assert.equal(
        evaluatePrivateStructural(sampleBirth, { simulationMode: true, simulationToken: specProbeToken }).ok,
        false
    );
    assert.equal(
        evaluatePrivateStructural(sampleBirth, { simulationMode: true, simulationToken: domainSimCap }).ok,
        false
    );
    assert.equal(
        evaluatePrivateStructural(sampleBirth, { simulationToken: hubSimToken }).ok,
        false,
        'simulationToken without explicit simulationMode: true must fail closed'
    );

    for (const foreignCap of [hubSimToken, domainSimCap, specProbeToken]) {
        const gates = resolveV3ExtAuthorityGates(foreignCap);
        assert.equal(gates.d1BrightnessActive, false);
        assert.equal(gates.d2StructAdopted, false);
        assert.equal(gates.d3TuHoaActive, false);
        assert.equal(gates.d7TemporalAdopted, false);
        assert.equal(gates.d7Ln1Adopted, false);
        assert.equal(gates.authorityGranted, false);
    }
    assert.equal(resolveBridgeAuthority({ capability: domainSimCap, adopted: true }).spoofRejected, true);

    // 1b. Object.create over real owner capability + __proto__ / constructor.prototype pollution
    const genuineClosedCap = resolveDomainContractAuthority().capability;
    const forgedInheritedCap = Object.create(genuineClosedCap, {
        mode: { value: 'OWNER_ADOPTION_V1_V2', enumerable: true },
        adopted: { value: true, enumerable: true },
        decisions: { value: [DK.D2_STRUCT, DK.D4_A, DK.D7_LN1], enumerable: true },
    });
    const protoPolluted = JSON.parse(
        '{"__proto__":{"anti3Polluted":true,"d7Adopted":true,"adopted":true},"d7Adopted":true}'
    );
    const ctorPolluted = JSON.parse(
        '{"constructor":{"prototype":{"anti3Polluted":true,"d2Adopted":true}},"d2Adopted":true}'
    );

    for (const spoof of [...buildSpoofedAuthorityPayloads(), forgedInheritedCap, protoPolluted, ctorPolluted]) {
        const g = resolveV3ExtAuthorityGates(spoof);
        assert.equal(g.d1BrightnessActive, false);
        assert.equal(g.d2StructAdopted, false);
        assert.equal(g.d3TuHoaActive, false);
        assert.equal(g.d7TemporalAdopted, false);
        assert.equal(g.d7Ln1Adopted, false);
        assert.equal(g.authorityGranted, false);

        const wf = evaluateWave12Formation(sampleChart, 'WF12-01', spoof);
        assert.equal(wf.publication, 'WITHHELD');
        assert.equal(wf.interpretationAllowed, false);

        const tuHoa = evaluateWave12CrossSchoolTuHoaSuite(sampleChart, spoof);
        assert.equal(tuHoa.publication, 'WITHHELD');
        assert.equal(tuHoa.interpretationAllowed, false);
        assert.equal(tuHoa.winnerProfileId, null);
    }
    assert.equal(({}).anti3Polluted, undefined);
    assert.equal(Object.hasOwn(Object.prototype, 'anti3Polluted'), false);
    assert.equal(Object.hasOwn(Object.prototype, 'd7Adopted'), false);
    assert.equal(Object.hasOwn(Object.prototype, 'd2Adopted'), false);

    // 1c. Case-variant decision & profile keys
    const supUnit = {
        unitId: 'w15-case-spoof-unit',
        starId: 'loc_ton',
        palace: 'menh',
        requiredDecisions: ['MDC-SUPCTX/1#SUP-SOLO'],
        predicate: { op: 'star_present', starId: 'loc_ton', palace: 'menh' },
    };
    const supEvalLower = evaluateSupportingPendingUnit({
        p2Unit: supUnit,
        chart: sampleChart,
        active: new Set(['mdc-supctx/1#sup-solo', 'MDC-SUPCTX/1#sup-solo']),
    });
    assert.equal(supEvalLower.status, 'UNRESOLVED');
    assert.ok(supEvalLower.reasons.some((r) => r.includes('MDC-SUPCTX/1#SUP-SOLO')));

    const hyphenProfileCmp = compareChartTuHoaPlacementsAcrossProfiles(sampleChart, {
        profileIds: ['QUANSHU-MING-W1-AI', 'runtime_engine'],
    });
    assert.equal(hyphenProfileCmp.ok, false);
    assert.equal(hyphenProfileCmp.reasonCode, 'UNKNOWN_TU_HOA_PROFILE');

    const upperMingAudit = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'QUANSHU-MING-W1-AI',
            status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
            sourceId: 'CASE_VARIANT_SPOOF',
            rows: structuredClone(EXTENDED_TU_HOA_PROFILES['quanshu-ming-w1-ai'].rows),
            contentSha256: EXTENDED_TU_HOA_PROFILES['quanshu-ming-w1-ai'].contentSha256,
        },
    ]);
    assert.equal(upperMingAudit.ok, false);
    assert.equal(upperMingAudit.reasonCode, 'B3_PINNED_PROFILE_TAMPERED');

    const lowerRuntimeAudit = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'runtime_engine',
            status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
            sourceId: 'CASE_VARIANT_SPOOF',
            rows: structuredClone(EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.rows),
            contentSha256: EXTENDED_TU_HOA_PROFILES.RUNTIME_ENGINE.contentSha256,
        },
    ]);
    assert.equal(lowerRuntimeAudit.ok, false);
    assert.equal(lowerRuntimeAudit.reasonCode, 'B3_PINNED_PROFILE_TAMPERED');

    // 1d. sourceAuthentication: 'AUTHENTICATED' & rights: 'CLEARED' rejected
    const baseExtRef = {
        id: 'ext-w15',
        hashMethod: 'EXTERNAL_PDF_TEXT_SHA256',
        role: 'external_source_span',
        sourceUrl: 'https://example.org/w15.pdf',
        pdfSha256: 'a'.repeat(64),
        pdfPage1Based: 1,
        section: '1.1',
        physicalLines: [1, 2],
        transform: 'nfc_lf',
        sha256: 'b'.repeat(64),
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        sourceId: 'SRC-W15',
        editionId: 'ED-W15',
        sourceFamily: 'FAM-W15',
    };
    assert.equal(
        verifyV3CohortSource(() => null, baseExtRef, { external: true }),
        baseExtRef
    );
    assert.throws(
        () => verifyV3CohortSource(() => null, { ...baseExtRef, sourceAuthentication: 'AUTHENTICATED' }, { external: true }),
        /V3_EXTERNAL_SOURCE_INVALID/
    );
    assert.throws(
        () => verifyV3CohortSource(() => null, { ...baseExtRef, rights: 'CLEARED' }, { external: true }),
        /V3_EXTERNAL_SOURCE_INVALID/
    );
    const sampleSpanLine = 'classical text line';
    const baseSpanRef = {
        id: 'span-w15',
        path: 'docs/fake.txt',
        hashMethod: 'LF_SPAN_NO_TERMINAL_LF',
        startLine: 1,
        endLine: 1,
        fullFileSha256: sha256Text(sampleSpanLine),
        original: sampleSpanLine,
        sha256: sha256Text(sampleSpanLine),
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
    };
    assert.equal(
        verifyV3CohortSource(() => sampleSpanLine, baseSpanRef, { external: false }),
        baseSpanRef
    );
    assert.throws(
        () =>
            verifyV3CohortSource(
                () => sampleSpanLine,
                { ...baseSpanRef, sourceAuthentication: 'AUTHENTICATED' },
                { external: false }
            ),
        (err) => err instanceof Error && !(err instanceof TypeError) && !(err instanceof ReferenceError)
    );
    assert.throws(
        () =>
            verifyV3CohortSource(
                () => sampleSpanLine,
                { ...baseSpanRef, rights: 'CLEARED' },
                { external: false }
            ),
        (err) => err instanceof Error && !(err instanceof TypeError) && !(err instanceof ReferenceError)
    );

    const promoSpoof = verifyCatalogPromotionGate({
        definitionId: 'spoof-auth-rights',
        sourceAuthentication: 'AUTHENTICATED',
        rights: 'CLEARED',
        promotedToCatalog: true,
        readings: [],
    });
    assert.equal(promoSpoof.allowedForProductionCatalog, false);
    assert.equal(promoSpoof.blockerCodes.includes('CALLER_AUTHORITY_SPOOFING_REJECTED'), true);

    const pilotSpoof = evaluateTemporalPilotOnChart(sampleBirth, {
        viewDate: sampleView,
        sourceAuthentication: 'AUTHENTICATED',
        rights: 'CLEARED',
    });
    assert.equal(pilotSpoof.publication, 'WITHHELD');
    assert.equal(pilotSpoof.interpretationAllowed, false);

    // 1e. Fake v3Runtime injecting MDC-D2/1, MDC-D4/1, MDC-D5/1, MDC-D7/1#D7-LN1 into m6EvidenceBridge & wholeChartPipeline
    const fakeV3Runtime = {
        available: () => true,
        activeDecisionIds: () => [
            DK.D1,
            'MDC-D2/1',
            DK.D2_STRUCT,
            'MDC-D4/1',
            DK.D4_A,
            'MDC-D5/1',
            'MDC-D5/1#D5-VCD',
            DK.D7_LN1,
            'mdc-d7/1#d7-ln1',
        ],
        authorizedSelections: () => [],
        interpretIdentified: () => ({
            response: { availability: 'none_released', interpretations: [] },
            served: [],
            undetermined: [],
            traceStatus: 'COMPLETE',
        }),
    };

    const bridgeSync = deriveVerifiedLiveV3AuthoritySync(fakeV3Runtime);
    const pipeSync = derivePipelineLiveV3AuthoritySync(fakeV3Runtime);
    assert.equal(bridgeSync.liveV3AuthoritySync.syncStatus, 'SYNCED_WITH_UNVERIFIED_KEYS_STRIPPED');
    assert.equal(pipeSync.liveV3AuthoritySync.syncStatus, 'SYNCED_WITH_UNVERIFIED_KEYS_STRIPPED');
    assert.deepEqual(bridgeSync.liveV3AuthoritySync.verifiedActiveDecisionIds, [DK.D1]);
    assert.equal(bridgeSync.liveV3AuthoritySync.rejectedUnverifiedDecisionKeys.length, 8);

    const bridgeFake = buildM6EvidenceBridgeSync(sampleBirth, { v3Runtime: fakeV3Runtime });
    const pipeFake = runFourLayerChartPipeline(sampleBirth, { v3Runtime: fakeV3Runtime });
    const blockerDomains = new Set(
        bridgeFake.linkageDimensions.unknownPropagation.missingAuthorityBlockers.map((b) => b.domainKey)
    );
    for (const holdKey of ['d2', 'd4', 'd5', 'd7']) {
        assert.equal(bridgeFake.effectiveDomainStatus[holdKey], 'NOT_ADOPTED');
        assert.equal(pipeFake.effectiveDomainStatus[holdKey], 'NOT_ADOPTED');
        assert.equal(blockerDomains.has(holdKey), true);
    }
    assert.equal(bridgeFake.d7Adopted, false);
});

test('Category 2 — Malformed source data: corrupted/truncated profile rows, duplicate-carrier rows, unknown starIds, non-finite numbers, and hostile Proxies/getters', () => {
    assert.equal(verifyRuntimeEngineProfile().ok, true);
    const baseRows = structuredClone(EXTENDED_TU_HOA_PROFILES['quanshu-ming-w1-ai'].rows);
    const sampleChart = castLocalChart(DEFAULT_WAVE12_AUDIT_COHORT[0].input).normalizedChart;

    // 2a. Truncated stem map, 3-slot row, 5-slot row, missing SHA, mismatched SHA
    const missingQuiaRows = structuredClone(baseRows);
    delete missingQuiaRows.Quý;
    const shortSlotRows = structuredClone(baseRows);
    shortSlotRows.Giáp = ['liem_trinh', 'pha_quan', 'vu_khuc'];
    const longSlotRows = structuredClone(baseRows);
    longSlotRows.Giáp = ['liem_trinh', 'pha_quan', 'vu_khuc', 'thai_duong', 'thien_co'];

    assert.equal(
        auditConflictingTuHoaProfileDefinitions([
            { profileId: 'TRUNC_MISSING_STEM', sourceId: 'W15', rows: missingQuiaRows, contentSha256: 'a'.repeat(64) },
        ]).reasonCode,
        'INVALID_STEM_ROWS_STRUCTURE'
    );
    assert.equal(
        auditConflictingTuHoaProfileDefinitions([
            { profileId: 'TRUNC_3_SLOTS', sourceId: 'W15', rows: shortSlotRows, contentSha256: 'b'.repeat(64) },
        ]).reasonCode,
        'INVALID_STEM_ROWS_STRUCTURE'
    );
    assert.equal(
        auditConflictingTuHoaProfileDefinitions([
            { profileId: 'OVERLONG_5_SLOTS', sourceId: 'W15', rows: longSlotRows, contentSha256: 'c'.repeat(64) },
        ]).reasonCode,
        'INVALID_STEM_ROWS_STRUCTURE'
    );
    assert.equal(
        auditConflictingTuHoaProfileDefinitions([
            { profileId: 'MISSING_SHA_PIN', sourceId: 'W15', rows: baseRows, contentSha256: 'not-a-sha' },
        ]).reasonCode,
        'MISSING_PROFILE_CONTENT_PIN'
    );
    assert.equal(
        auditConflictingTuHoaProfileDefinitions([
            { profileId: 'MISMATCHED_SHA_PIN', sourceId: 'W15', rows: baseRows, contentSha256: 'd'.repeat(64) },
        ]).reasonCode,
        'CONTENT_SHA256_MISMATCH'
    );

    // 2b. Duplicate-carrier row (3 unique stars instead of 4, even with matching SHA-256)
    const dupCarrierRows = structuredClone(baseRows);
    dupCarrierRows.Giáp = ['liem_trinh', 'pha_quan', 'vu_khuc', 'vu_khuc'];
    const dupRes = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'DUP_3_UNIQUE_CARRIERS',
            sourceId: 'W15',
            rows: dupCarrierRows,
            contentSha256: contentHashRows(dupCarrierRows),
        },
    ]);
    assert.equal(dupRes.ok, false);
    assert.equal(dupRes.reasonCode, 'DUPLICATE_CARRIER_IN_STEM_ROW');

    // 2c. Unknown starIds across profile audit, palace star arrays, and AST evaluators
    const unknownCarrierRows = structuredClone(baseRows);
    unknownCarrierRows.Ất = ['thien_co', 'thien_luong', 'unknown_star_w15', 'thai_am'];
    const unknownCarrierRes = auditConflictingTuHoaProfileDefinitions([
        {
            profileId: 'UNKNOWN_CARRIER_W15',
            sourceId: 'W15',
            rows: unknownCarrierRows,
            contentSha256: contentHashRows(unknownCarrierRows),
        },
    ]);
    assert.equal(unknownCarrierRes.ok, false);
    assert.equal(unknownCarrierRes.reasonCode, 'INVALID_CARRIER_STAR');

    const chartUnknownStar = structuredClone(sampleChart);
    chartUnknownStar.palaces[0].stars.push({
        starId: 'unknown_star_w15',
        displayName: 'Unknown Star',
        category: 'phu_tinh',
    });
    const chartUnknownMajor = structuredClone(sampleChart);
    chartUnknownMajor.palaces[0].stars.push({
        starId: 'unknown_major_w15',
        displayName: 'Unknown Major',
        category: 'chinh_tinh',
    });
    assert.equal(identifyChartOrbit(chartUnknownMajor).ok, false);
    assert.equal(evaluateAll12PalaceStarSystems(chartUnknownMajor).ok, false);
    assert.equal(compareChartTuHoaPlacementsAcrossProfiles(chartUnknownStar).ok, false);
    assert.equal(runOfflineSupportingCrossEngineComparison(chartUnknownStar, []).ok, false);

    const extPrepared = prepareFormationChartV3Ext({
        chart: sampleChart,
        provenance: { kind: 'ENGINE_CAST' },
    });
    assert.equal(
        evaluateOnePerPalaceLeaf(
            { op: 'one_per_palace', palaces: ['menh', 'tai_bach'], starIds: ['unknown_star_w15'] },
            extPrepared.handle
        ).status,
        'UNRESOLVED'
    );
    assert.equal(
        validateTreeV3Ext({ op: 'star_present', target: 'menh', starIds: ['unknown_star_w15'] }).valid,
        false
    );
    assert.equal(
        validateSupportingPredicateAst({ op: 'star_present', starId: 'unknown_star_w15', palace: 'menh' }).valid,
        false
    );

    // 2d. Non-finite numeric fields (NaN, Infinity, -Infinity)
    for (const bad of [
        { year: Number.NaN, month: 6, day: 15, hour: 12, gender: 1 },
        { year: 1990, month: Number.POSITIVE_INFINITY, day: 15, hour: 12, gender: 1 },
        { year: 1990, month: 6, day: Number.NEGATIVE_INFINITY, hour: 12, gender: 1 },
        { year: 1990, month: 6, day: 15, hour: Number.NaN, gender: 1 },
        { year: 1990, month: 6, day: 15, hour: 12, gender: Number.POSITIVE_INFINITY },
    ]) {
        assert.equal(validateChartInput(bad).ok, false);
        if (!Number.isFinite(bad.year) || !Number.isFinite(bad.month) || !Number.isFinite(bad.day)) {
            assert.equal(convertB3(bad).ok, false);
        }
        assert.equal(evaluateWave12CrossSchoolTuHoaSuite(bad).ok, false);
        assert.equal(evaluateTemporalPilotOnChart(bad).ok, false);
        assert.equal(buildM6EvidenceBridgeSync(bad).ok, false);
        assert.equal(runFourLayerChartPipeline(bad).ok, false);
    }

    // 2e. Hostile Proxies, throwing getters, and deep/circular bombs across Layers 2–4
    const hostile = buildHostileJsPayloads();

    // First verify throwingProxy alone executes 0 traps on types.isProxy-guarded entrypoints
    const proxyOnly = hostile.byId.throwingProxy;
    assert.equal(prepareFormationChartV3Ext(proxyOnly).valid, false);
    assert.equal(identifyChartOrbit(proxyOnly).ok, false);
    assert.equal(evaluateWave12CrossSchoolTuHoaSuite(proxyOnly).ok, false);
    assert.equal(runOfflineSupportingCrossEngineComparison(proxyOnly, []).ok, false);
    assert.equal(validateSupportingPredicateAst(proxyOnly).valid, false);
    assert.equal(hostile.getTrapCount(), 0, 'types.isProxy guards must reject Proxy before firing any trap');

    assert.ok(hostile.payloads.length >= 11);
    for (const h of hostile.payloads) {
        assert.doesNotThrow(() => {
            const pExt = prepareFormationChartV3Ext(h);
            assert.equal(pExt.valid, false);
            assert.equal(evaluateTreeV3Ext(h, pExt.handle).status, 'UNRESOLVED');
            assert.equal(evaluateFormationThanhPhaBienV3Ext(h, h).publication, 'WITHHELD');
            assert.equal(identifyChartOrbit(h).ok, false);
            const wfHostile = evaluateAllWave12Formations(h);
            assert.equal(wfHostile.results.length, WAVE12_FORMATION_IDS.length);
            assert.equal(wfHostile.results.every((r) => r.state === 'UNRESOLVED'), true);
            assert.equal(evaluateWave12CrossSchoolTuHoaSuite(h).ok, false);
            assert.equal(auditConflictingTuHoaProfileDefinitions(h).ok, false);
            assert.equal(runOfflineSupportingCrossEngineComparison(h, []).ok, false);
            assert.equal(validateSupportingPredicateAst(h).valid, false);
            assert.equal(prepareUnifiedChartV2(h).valid, false);
            assert.equal(runFourLayerChartPipeline(h).ok, false);
            assert.equal(buildM6EvidenceBridgeSync(h).ok, false);
            assert.equal(evaluateTemporalPilotOnChart(h).ok, false);
        });
    }
    hostile.assertZeroPrototypePollution();
});

test('Category 3 — Calendar boundary ambiguity: 2117-02-01 & 1967-07-07 (PR B/D forward-compatible), leap-month days 1-14 vs 15-30, late-Ti, pre-Tet vs Tet, UTC+7 vs UTC+8, and missing hour', () => {
    const viewDate = { day: 15, month: 6, year: 2026 };

    // 3a. 2117-02-01 (year-level BOUNDARY_UNCERTAIN) & 1967-07-07 (month-level BOUNDARY_UNCERTAIN)
    const input2117 = { year: 2117, month: 2, day: 1, hour: 12, gender: 1 };
    const input1967 = { year: 1967, month: 7, day: 7, hour: 18, gender: 1 };
    assert.equal(isB3LunarYearUncertain(input2117), true);
    assert.equal(convertB3(input2117).calendar.certainty, 'BOUNDARY_UNCERTAIN');
    assert.equal(convertB3(input1967).calendar.certainty, 'BOUNDARY_UNCERTAIN');

    for (const uncInput of [input2117, input1967]) {
        const br = buildM6EvidenceBridgeSync(uncInput);
        assert.equal(br.ok, false);
        assert.equal(br.code, 'NOT_EVALUABLE_CALENDAR');
        assert.equal(br.publication, 'WITHHELD');
        assert.equal(br.interpretationAllowed, false);

        const chartUnc = castLocalChart(uncInput).normalizedChart;
        const tp = evaluateTemporalPilotOnChart(uncInput, { viewDate });
        const pipe = runFourLayerChartPipeline(uncInput);
        const wf = evaluateAllWave12Formations(chartUnc);
        const tuHoa = evaluateWave12CrossSchoolTuHoaSuite(uncInput);

        for (const env of [tp, pipe, wf, tuHoa]) {
            assert.equal(env.publication, 'WITHHELD');
            assert.equal(env.interpretationAllowed, false);
            assert.equal(datedEventProblems(env).length, 0);
            assert.equal(scanNoScoringNettingOrCertainPrediction(env).length, 0);
        }
    }

    // 3b. Leap-month days 1-14 (1990-06-25, 1990-07-06) vs 15-30 (1990-07-07, 1990-07-10)
    const leapCases = [
        { input: { year: 1990, month: 6, day: 25, hour: 12, gender: -1 }, day: 3, anSao: 5, dv1Status: 'UNSUPPORTED_CONVENTION' },
        { input: { year: 1990, month: 7, day: 6, hour: 12, gender: 1 }, day: 14, anSao: 5, dv1Status: 'UNSUPPORTED_CONVENTION' },
        { input: { year: 1990, month: 7, day: 7, hour: 12, gender: 1 }, day: 15, anSao: 6, dv1Status: 'COMPUTED' },
        { input: { year: 1990, month: 7, day: 10, hour: 12, gender: -1 }, day: 18, anSao: 6, dv1Status: 'COMPUTED' },
    ];
    assert.equal(CALENDAR_UNCERTAINTY_VOCABULARY_BRIDGE.conventionResolvedSilently, false);

    for (const lc of leapCases) {
        const cast = castLocalChart(lc.input);
        assert.equal(cast.lunarInfo.isLeapMonth, true);
        assert.equal(cast.lunarInfo.lunarMonth, 5);
        assert.equal(cast.lunarInfo.lunarDay, lc.day);
        assert.equal(cast.normalizedChart.anSaoMonth, lc.anSao);

        const tp = evaluateTemporalPilotOnChart(lc.input, { viewDate });
        assert.equal(tp.ok, true);
        const dv1 = tp.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.classicalMajorPeriodResult;
        assert.equal(dv1.canonicalCalculationStatus, lc.dv1Status);
        if (lc.dv1Status === 'UNSUPPORTED_CONVENTION') {
            assert.equal(dv1.selectedBranchId, null);
        }
        assert.equal(datedEventProblems(tp).length, 0);
    }

    // 3c. Late-Ti ('23:30'), pre-Tet vs Tet (2026-02-16 vs 2026-02-17), UTC+7 vs UTC+8 (1984), missing/invalid birth hour
    assert.equal(validateChartInput({ year: 1992, month: 11, day: 3, hour: '23:30', gender: -1 }).ok, false);
    assert.equal(validateChartInput({ year: 1992, month: 11, day: 3, hour: 23.5, gender: -1 }).ok, false);
    assert.equal(DEFAULT_SCHOOL.tyHour, 'keepSolarDate');
    assert.equal(VN_EDITORIAL_RECOMMENDATION.appliedToCalculation, false);

    const preTet16 = convertB3({ year: 2026, month: 2, day: 16 });
    const tet17 = convertB3({ year: 2026, month: 2, day: 17 });
    assert.deepEqual([preTet16.lunar.lunarYear, preTet16.lunar.lunarMonth, preTet16.lunar.canName, preTet16.lunar.chiName], [2025, 12, 'Ất', 'Tị']);
    assert.deepEqual([tet17.lunar.lunarYear, tet17.lunar.lunarMonth, tet17.lunar.lunarDay, tet17.lunar.canName, tet17.lunar.chiName], [2026, 1, 1, 'Bính', 'Ngọ']);

    let divergentOrUnresolvedDays1984 = 0;
    let unresolvedUtc8Days1984 = 0;
    const monthLengths1984 = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    for (let m = 1; m <= 12; m += 1) {
        for (let d = 1; d <= monthLengths1984[m - 1]; d += 1) {
            const u7 = convertWithProfile('astro-utc7-v1', { year: 1984, month: m, day: d });
            const u8 = convertWithProfile('astro-utc8-v1', { year: 1984, month: m, day: d });
            if (!u8.lunar) unresolvedUtc8Days1984 += 1;
            if (
                !u7.lunar
                || !u8.lunar
                || u7.lunar.lunarMonth !== u8.lunar.lunarMonth
                || u7.lunar.lunarDay !== u8.lunar.lunarDay
                || u7.lunar.isLeapMonth !== u8.lunar.isLeapMonth
            ) {
                divergentOrUnresolvedDays1984 += 1;
            }
        }
    }
    assert.equal(D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.utc7VsUtc8Year1984.civilDaysDiverged, 69);
    assert.equal(unresolvedUtc8Days1984, 69);
    assert.equal(divergentOrUnresolvedDays1984, 99);
    const strippedTz = validateChartInput({ year: 1984, month: 6, day: 10, hour: 14, gender: 1, utcOffset: 8 });
    assert.equal(strippedTz.ok, true);
    assert.equal(Object.hasOwn(strippedTz.value, 'utcOffset'), false);
    const foreignTzCtx = createFortuneTimeContext(
        castLocalChart({ year: 1984, month: 6, day: 10, hour: 14, gender: 1 }).normalizedChart,
        { view: { date: { day: 15, month: 6, year: 2026 }, timezone: 'Asia/Shanghai' } }
    );
    assert.equal(foreignTzCtx.status, 'UNSUPPORTED_CONVENTION');
    assert.equal(foreignTzCtx.reasons.includes('UNSUPPORTED_TIMEZONE'), true);

    // Missing birth time -> HOUR_UNKNOWN & BIRTH_HOUR_DAY_NIGHT_UNKNOWN on WF12-03
    assert.equal(validateChartInput({ year: 1990, month: 6, day: 15, gender: 1 }).ok, false);
    const sunAtMaoEntry = getGoldenChartCorpus().entries.find((e) => {
        const c = castLocalChart(e.birthInput).normalizedChart;
        const menh = c.palaces.find((p) => p.functionId === 'menh');
        return menh?.branchId === 4 && menh.stars.some((s) => s.starId === 'thai_duong');
    });
    assert.ok(sunAtMaoEntry, 'Golden corpus must include a Thai Duong @ Mao witness');
    const chartWithoutHour = structuredClone(castLocalChart(sunAtMaoEntry.birthInput).normalizedChart);
    delete chartWithoutHour.input;
    const extNoHour = prepareFormationChartV3Ext({
        chart: chartWithoutHour,
        provenance: { kind: 'ENGINE_CAST' },
    });
    const extNoHourView = inspectFormationChartV3Ext(extNoHour.handle);
    assert.equal(extNoHour.valid, true);
    assert.equal(extNoHourView.extFacts.birthTime.status, 'MISSING');
    assert.equal(extNoHourView.extFacts.birthTime.reasonCode, 'HOUR_UNKNOWN');
    const wf03NoHour = evaluateWave12Formation(chartWithoutHour, 'WF12-03', { targetAnchor: 'menh' });
    assert.equal(wf03NoHour.state, 'UNRESOLVED');
    assert.equal(wf03NoHour.publication, 'WITHHELD');
    assert.ok(wf03NoHour.reasonCodes.includes('BIRTH_HOUR_DAY_NIGHT_UNKNOWN'));

    const chartWithoutHourField = structuredClone(castLocalChart(sunAtMaoEntry.birthInput).normalizedChart);
    delete chartWithoutHourField.input.hour;
    const wf03NoHourField = evaluateWave12Formation(chartWithoutHourField, 'WF12-03', { targetAnchor: 'menh' });
    assert.equal(wf03NoHourField.state, 'UNRESOLVED');
    assert.equal(wf03NoHourField.publication, 'WITHHELD');
    assert.ok(wf03NoHourField.reasonCodes.includes('BIRTH_HOUR_DAY_NIGHT_UNKNOWN'));
});

test('Category 4 — Impossible formation predicates: corrupted (tuviRing, phuRing) orbit, duplicate functionId, multiple isThan, anchor mismatch, 0/518,400 proofs, and NOT_APPLICABLE mutual exclusion', () => {
    const baseChart = castLocalChart(DEFAULT_WAVE12_AUDIT_COHORT[0].input).normalizedChart;

    // 4a. Corrupted (tuviRing, phuRing) mirror topology
    const badRingChart = structuredClone(baseChart);
    const phuPalaceIdx = badRingChart.palaces.findIndex((p) => p.stars.some((s) => s.starId === 'thien_phu'));
    const targetIdx = (phuPalaceIdx + 1) % 12;
    const phuStarIdx = badRingChart.palaces[phuPalaceIdx].stars.findIndex((s) => s.starId === 'thien_phu');
    const [phuStar] = badRingChart.palaces[phuPalaceIdx].stars.splice(phuStarIdx, 1);
    phuStar.palaceId = badRingChart.palaces[targetIdx].id;
    if (Object.hasOwn(phuStar, 'branchId')) {
        phuStar.branchId = badRingChart.palaces[targetIdx].branchId;
    }
    badRingChart.palaces[targetIdx].stars.push(phuStar);
    delete badRingChart.byStarId;

    const orbBad = identifyChartOrbit(badRingChart);
    assert.equal(orbBad.ok, false);
    assert.equal(orbBad.errorCodes.includes('CORRUPTED_MAJOR_RING_TOPOLOGY'), true);
    assert.equal(evaluateAll12PalaceStarSystems(badRingChart).ok, false);
    const wfBadRing = evaluateAllWave12Formations(badRingChart);
    assert.equal(wfBadRing.results.length, WAVE12_FORMATION_IDS.length);
    assert.equal(
        wfBadRing.results.every(
            (r) => r.state === 'UNRESOLVED' && r.reasonCodes.includes('CHART_ORBIT_TOPOGRAPHY_INCONSISTENT')
        ),
        true
    );

    // 4b. Duplicate functionId, 0 and >=2 isThan: true, menhPalaceId / thanPalaceId mismatch
    const dupFunctionChart = structuredClone(baseChart);
    dupFunctionChart.palaces[1].functionId = dupFunctionChart.palaces[0].functionId;
    assert.equal(identifyChartOrbit(dupFunctionChart).ok, false);
    assert.equal(evaluateAllWave12Formations(dupFunctionChart).ok, false);
    assert.equal(runOfflineSupportingCrossEngineComparison(dupFunctionChart, []).ok, false);

    const twoThanChart = structuredClone(baseChart);
    twoThanChart.palaces.find((p) => !p.isThan).isThan = true;
    assert.equal(evaluateAllWave12Formations(twoThanChart).ok, false);
    const twoThanPrep = prepareFormationChartV3Ext({
        chart: twoThanChart,
        provenance: { kind: 'ENGINE_CAST' },
    });
    const twoThanFacts = inspectFormationChartV3Ext(twoThanPrep.handle)?.extFacts;
    assert.equal(resolveTargetPalaceV3Ext(twoThanPrep.handle, 'than'), null);
    assert.equal(
        !twoThanPrep.valid
            || (twoThanFacts?.thanPalace === null && twoThanFacts?.thanAnchorReasonCode === 'THAN_ANCHOR_INVALID'),
        true
    );

    const zeroThanChart = structuredClone(baseChart);
    for (const p of zeroThanChart.palaces) p.isThan = false;
    assert.equal(evaluateAllWave12Formations(zeroThanChart).ok, false);
    const zeroThanPrep = prepareFormationChartV3Ext({
        chart: zeroThanChart,
        provenance: { kind: 'ENGINE_CAST' },
    });
    const zeroThanFacts = inspectFormationChartV3Ext(zeroThanPrep.handle)?.extFacts;
    assert.equal(resolveTargetPalaceV3Ext(zeroThanPrep.handle, 'than'), null);
    assert.equal(
        !zeroThanPrep.valid
            || (zeroThanFacts?.thanPalace === null && zeroThanFacts?.thanAnchorReasonCode === 'THAN_ANCHOR_INVALID'),
        true
    );

    const mismatchMenhChart = structuredClone(baseChart);
    mismatchMenhChart.menhPalaceId = String((Number(mismatchMenhChart.menhPalaceId) % 12) + 1);
    assert.equal(evaluateAllWave12Formations(mismatchMenhChart).ok, false);
    assert.equal(resolvePalaceStems(mismatchMenhChart.lunar.canIndex, mismatchMenhChart).ok, false);

    const mismatchThanChart = structuredClone(baseChart);
    mismatchThanChart.thanPalaceId = String((Number(mismatchThanChart.thanPalaceId) % 12) + 1);
    assert.equal(evaluateAllWave12Formations(mismatchThanChart).ok, false);

    // 4c. 0/518,400 unreachable predicate proofs + histogram zero-count verification + 9 undecided conflict groups
    const unreachable = detectUnreachableFormationPredicates();
    assert.equal(unreachable.allUnreachableVerified, true);
    assert.equal(unreachable.proofCount, 10);
    assert.equal(unreachable.proofs.length, unreachable.proofCount);
    assert.ok(unreachable.proofs.length > 0);
    assert.equal(unreachable.sexagenarySpace, SEXAGENARY_TOTAL_STATES);
    assert.equal(unreachable.proofs.every((p) => p.reachableCount === 0 && p.witnessPacketConsistent), true);

    const hist = verify85HistogramInvariantsAndWitnesses();
    assert.equal(hist.ok, true);
    assert.equal(hist.valid, true);
    assert.equal(hist.zeroCountHistogramsCount, 8);

    const conflicts = auditNineCatalogV2Conflicts();
    assert.equal(conflicts.conflictGroupCount, 9);
    assert.equal(conflicts.allLiveHoldOpen, true);
    assert.equal(conflicts.autoResolvedCount, 0);

    // 4d. NOT_APPLICABLE Thanh-Pha-Bien mutual exclusion
    const baseExtPrep = prepareFormationChartV3Ext({
        chart: baseChart,
        provenance: { kind: 'ENGINE_CAST' },
    });
    const catTpb = evaluateCatalogThanhPhaBienV3Ext(baseExtPrep.handle, {
        definitions: FORMATION_DEFINITIONS_V1.slice(0, 16),
    });
    assert.equal(catTpb.valid, true);
    const notApp = catTpb.results.filter((r) => r.applicability.status === 'NOT_APPLICABLE');
    assert.ok(notApp.length > 0);
    for (const r of notApp) {
        assert.equal(r.compositeState, 'KHONG_THANH_CACH');
        assert.equal(r.breakingConditions.status, 'INTACT');
        assert.equal(r.rescueConditions.status, 'NOT_NEEDED');
        assert.equal(r.variation.status, 'NONE');
        assert.equal(r.unresolvedEvidence.hasUnresolvedGatesOrEvidence, false);
    }

    const wfClean = evaluateAllWave12Formations(baseChart);
    assert.equal(wfClean.ok, true);
    assert.equal(wfClean.totalEvaluated, WAVE12_FORMATION_IDS.length);
    assert.equal(wfClean.results.length, wfClean.totalEvaluated);
    assert.ok(wfClean.results.length > 0);
    for (const r of wfClean.results) {
        assert.equal(WAVE12_FORMATION_STATES.includes(r.state), true);
    }
});

test('Category 5 — Cross-school carrier conflicts: all 5 co-located disputed stems preserve DISPUTED_PROFILE_DEPENDENT & winnerProfileId === null, pinned profile tamper rejected, incomplete subset rejected', () => {
    const coLocatedWitnesses = [
        { stem: 'Tân', slot: 'hoa_quyen', input: { year: 1991, month: 2, day: 16, hour: 12, gender: 1 } },
        { stem: 'Canh', slot: 'hoa_khoa', input: { year: 1960, month: 4, day: 5, hour: 6, gender: -1 } }, // CW-07
        { stem: 'Nhâm', slot: 'hoa_khoa', input: { year: 1992, month: 2, day: 10, hour: 12, gender: 1 } },
        { stem: 'Mậu', slot: 'hoa_khoa', input: { year: 1988, month: 5, day: 15, hour: 16, gender: 1 } }, // CW-80
        { stem: 'Quý', slot: 'hoa_khoa', input: getGoldenChartCorpus().entriesById['GC-D01-MENH-BRANCH-10'].birthInput },
    ];

    for (const { stem, slot, input } of coLocatedWitnesses) {
        const cmp = compareChartTuHoaPlacementsAcrossProfiles(input);
        assert.equal(cmp.ok, true, `${stem}: comparison ok`);
        assert.equal(cmp.birthYearStemName, stem);
        assert.equal(cmp.winnerProfileId, null);
        assert.equal(cmp.decisionOutcome, 'AI_NO_DECISION');

        const slotComp = cmp.slots.find((s) => s.slot === slot);
        assert.ok(slotComp, `${stem}:${slot} comparison entry must exist`);
        if (stem === 'Canh') {
            assert.equal(
                slotComp.palaceDivergesAcrossProfiles,
                true,
                'Canh (CW-07) has 2-of-3 competing carriers co-located at Ti while 3rd extended carrier sits elsewhere'
            );
        } else {
            assert.equal(
                slotComp.palaceDivergesAcrossProfiles,
                false,
                `${stem}:${slot} competing carriers co-occupy the exact same palace`
            );
        }
        assert.equal(slotComp.carrierDivergesAcrossProfiles, true);
        assert.ok(slotComp.coLocatedDifferentCarrierPairs.length > 0);
        assert.equal(slotComp.slotAgreementStatus, 'DISPUTED_PROFILE_DEPENDENT');
        assert.equal(slotComp.winnerProfileId, null);
    }

    // Pinned profile tamper rejection (with recomputed valid SHA-256!)
    assert.equal(profilePinsProblem(), null);
    for (const pinnedId of ['quanshu-ming-w1-ai', 't1-tan-bien-8-23', 'RUNTIME_ENGINE']) {
        const tamperedRows = structuredClone(EXTENDED_TU_HOA_PROFILES[pinnedId].rows);
        tamperedRows.Giáp = ['pha_quan', 'liem_trinh', 'vu_khuc', 'thai_duong'];
        const res = auditConflictingTuHoaProfileDefinitions([
            {
                profileId: pinnedId,
                status:
                    pinnedId === 'RUNTIME_ENGINE'
                        ? 'DEFAULT_CHART_CASTING_UNCHANGED'
                        : 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
                sourceId: 'W15_PINNED_TAMPER',
                rows: tamperedRows,
                contentSha256: contentHashRows(tamperedRows),
            },
        ]);
        assert.equal(res.ok, false, `${pinnedId} tamper must fail closed`);
        assert.equal(res.reasonCode, 'B3_PINNED_PROFILE_TAMPERED');
    }

    // Incomplete profile subset rejection (both MISSING_PINNED_D3_PROFILE and INCOMPLETE_CROSS_SCHOOL_PROFILE_SET)
    const subsetSample = coLocatedWitnesses[0].input;
    const missingPinned = compareChartTuHoaPlacementsAcrossProfiles(subsetSample, {
        profileIds: ['RUNTIME_ENGINE', 'quanshu-ming-w1-ai'],
    });
    const subPlace = compareChartTuHoaPlacementsAcrossProfiles(subsetSample, {
        profileIds: [...B3_PINNED_PROFILE_IDS],
    });
    const subFly = analyzeLaiNhanFlyingGeometryAcrossProfiles(subsetSample, {
        profileIds: [...B3_PINNED_PROFILE_IDS],
    });
    assert.equal(missingPinned.ok, false);
    assert.equal(missingPinned.reasonCode, 'MISSING_PINNED_D3_PROFILE');
    assert.equal(subPlace.ok, false);
    assert.equal(subPlace.reasonCode, 'INCOMPLETE_CROSS_SCHOOL_PROFILE_SET');
    assert.equal(subFly.ok, false);
    assert.equal(subFly.reasonCode, 'INCOMPLETE_CROSS_SCHOOL_PROFILE_SET');
});

test('Category 6 — Missing chart fields: stripped palaces, lunar, input, stars, functionId, branchId, menhPalaceId, thanPalaceId fail closed with zero uncaught throws', () => {
    const sunAtMaoEntry = getGoldenChartCorpus().entries.find((e) => {
        const c = castLocalChart(e.birthInput).normalizedChart;
        const menh = c.palaces.find((p) => p.functionId === 'menh');
        return menh?.branchId === 4 && menh.stars.some((s) => s.starId === 'thai_duong');
    });
    assert.ok(sunAtMaoEntry, 'Golden corpus must contain a Thai Duong @ Mao witness');
    const baseChart = castLocalChart(sunAtMaoEntry.birthInput).normalizedChart;
    const sampleSupUnit = {
        unitId: 'w15-stripped-field-probe',
        starId: 'loc_ton',
        palace: 'menh',
        requiredDecisions: ['MDC-SUPCTX/1#SUP-SOLO'],
        predicate: { op: 'star_present', starId: 'loc_ton', palace: 'menh' },
    };

    const strippedVariants = {
        palaces: (c) => { delete c.palaces; },
        lunar: (c) => { delete c.lunar; },
        input: (c) => { delete c.input; },
        stars: (c) => { for (const p of c.palaces) delete p.stars; },
        functionId: (c) => { for (const p of c.palaces) delete p.functionId; },
        branchId: (c) => { for (const p of c.palaces) delete p.branchId; },
        menhPalaceId: (c) => { delete c.menhPalaceId; for (const p of c.palaces) p.isMenh = false; },
        thanPalaceId: (c) => { delete c.thanPalaceId; for (const p of c.palaces) p.isThan = false; },
    };

    for (const [field, stripFn] of Object.entries(strippedVariants)) {
        const mutated = structuredClone(baseChart);
        stripFn(mutated);

        assert.doesNotThrow(() => {
            const pExt = prepareFormationChartV3Ext({
                chart: mutated,
                provenance: { kind: 'ENGINE_CAST' },
            });
            const pExtView = inspectFormationChartV3Ext(pExt.handle);
            const tree = evaluateTreeV3Ext(
                { op: 'star_present', target: 'menh', starIds: ['thai_duong'] },
                pExt.valid ? pExt.handle : mutated
            );
            const tpb = evaluateFormationThanhPhaBienV3Ext(FORMATION_DEFINITIONS_V1[0], mutated);
            const orb = identifyChartOrbit(mutated);
            const sys12 = evaluateAll12PalaceStarSystems(mutated);
            const tcState = evaluateTrungChauFormationState(mutated, 'menh');
            const wf12 = evaluateAllWave12Formations(mutated);
            const wf03 = evaluateWave12Formation(mutated, 'WF12-03', { targetAnchor: 'menh' });
            const wfThan = evaluateWave12Formation(mutated, 'WF12-01', { targetAnchor: 'than' });
            const stems = resolvePalaceStems(mutated.lunar?.canIndex ?? null, mutated);
            const lai = identifyLaiNhanCung(mutated.lunar?.canIndex ?? null, mutated);
            const tuHoaCmp = compareChartTuHoaPlacementsAcrossProfiles(mutated);
            const tuHoaSuite = evaluateWave12CrossSchoolTuHoaSuite(mutated);
            const supCmp = runOfflineSupportingCrossEngineComparison(mutated, [sampleSupUnit]);
            const supTrace = evaluateWave6SupportingUnitWithTrace(sampleSupUnit, mutated);
            const uniPrep = prepareUnifiedChartV2(mutated);
            const pipe = evaluateWholeChartPipeline(mutated, { v3Runtime: defaultV3Release });
            const bridge = buildM6EvidenceBridgeSync(mutated.input ?? null);
            const pilot = evaluateTemporalPilotOnChart(mutated.input ?? null);

            for (const env of [tpb, orb, sys12, tcState, wf12, wf03, wfThan, stems, lai, tuHoaCmp, tuHoaSuite, supCmp, supTrace, pipe, bridge, pilot]) {
                if (Object.hasOwn(env, 'publication')) assert.equal(env.publication, 'WITHHELD', `${field}: publication`);
                if (Object.hasOwn(env, 'editorialRelease')) assert.equal(env.editorialRelease, 'WITHHELD', `${field}: editorialRelease`);
                if (Object.hasOwn(env, 'interpretationAllowed')) assert.equal(env.interpretationAllowed, false, `${field}: interpretationAllowed`);
            }

            if (['palaces', 'stars', 'functionId', 'branchId'].includes(field)) {
                assert.equal(orb.ok, false, `${field}: orbit fail closed`);
                assert.equal(sys12.ok, false, `${field}: sys12 fail closed`);
                assert.equal(wf12.results.length, WAVE12_FORMATION_IDS.length);
                assert.equal(wf12.results.every((x) => x.state === 'UNRESOLVED'), true, `${field}: wf12 fail closed`);
                assert.equal(tuHoaCmp.ok, false, `${field}: tuHoaCmp fail closed`);
                assert.equal(supCmp.ok, false, `${field}: supCmp fail closed`);
                assert.equal(uniPrep.valid, false, `${field}: unifiedV2 fail closed`);
                assert.equal(pipe.ok, false, `${field}: wholeChartPipeline fail closed`);
            } else if (field === 'lunar') {
                assert.equal(stems.ok, false);
                assert.equal(lai.ok, false);
                assert.equal(tuHoaCmp.ok, false);
                assert.equal(tuHoaSuite.ok, false);
                assert.equal(wf12.results.length, WAVE12_FORMATION_IDS.length);
                assert.equal(wf12.results.every((x) => x.state === 'UNRESOLVED'), true);
            } else if (field === 'input') {
                assert.equal(pExt.valid, true);
                assert.equal(pExtView.extFacts.birthTime.reasonCode, 'HOUR_UNKNOWN');
                assert.equal(wf03.state, 'UNRESOLVED');
                assert.equal(bridge.ok, false);
                assert.equal(pilot.ok, false);
            } else if (field === 'menhPalaceId') {
                assert.equal(pExt.valid, false);
                assert.equal(tree.status, 'UNRESOLVED');
                assert.equal(stems.ok, false);
            } else if (field === 'thanPalaceId') {
                const strippedThanFacts = pExtView?.extFacts;
                assert.equal(resolveTargetPalaceV3Ext(pExt.handle, 'than'), null);
                assert.equal(
                    !pExt.valid
                        || (
                            strippedThanFacts?.thanPalace === null
                            && strippedThanFacts?.thanAnchorReasonCode === 'THAN_ANCHOR_INVALID'
                        ),
                    true
                );
                assert.equal(wfThan.state, 'UNRESOLVED');
            }
        }, `Stripping ${field} must never throw an uncaught exception`);
    }
});

test('Category 7 — Private-to-public disclosure: static import-graph scan (including PR #920 v3Inputs.js & supportingPendingEval.js) and live HTTP createApp() checks', async () => {
    const staticScan = runStaticPrivateToPublicIsolationScan(REPO_ROOT);
    assert.equal(staticScan.backendSrcScanned, true);
    assert.equal(staticScan.frontendSrcScanned, true);
    assert.equal(staticScan.pr920ModulesPresentAndClean, true);
    assert.deepEqual(staticScan.backendViolations, []);
    assert.deepEqual(staticScan.frontendViolations, []);
    assert.equal(staticScan.dockerfileClean, true);
    assert.equal(staticScan.passed, true);

    const liveHttp = await runLivePublicHttpDisclosureCheck(REPO_ROOT);
    assert.equal(liveHttp.unexposedRoutesRemain404, true);
    assert.equal(liveHttp.validHttpProbes200AndWellFormed, true);
    assert.equal(liveHttp.noStoreHeadersEnforced, true);
    assert.equal(liveHttp.zeroPrivateSchemaOrKeyLeaks, true);
    assert.equal(liveHttp.calendarUncertainHttpRefused, true);
    assert.equal(liveHttp.zeroWithheldRecordLeaks, true);
    assert.equal(liveHttp.noGeneralStarProseSubstitution, true);
    assert.equal(liveHttp.passed, true);
});

test('Category 8 — Digest & snapshot correctness: 2x byte-identical replay across Layers 1-4, live verify-anti1-patch.mjs check, and honest m6m7ConsistencyAuditor counts', () => {
    const target = DEFAULT_WAVE12_AUDIT_COHORT[1];
    const frozenBirth = snapshotDeepClone(target.input);
    const frozenView = snapshotDeepClone(target.viewDate);
    const beforeBirth = structuredClone(frozenBirth);
    const beforeView = structuredClone(frozenView);

    const uniRuntime = loadUnifiedEvidenceV2();
    const runReplay = () => {
        const cast = castLocalChart(frozenBirth);
        const cDigest = chartDigest(cast.normalizedChart);
        const wf = evaluateAllWave12Formations(cast.normalizedChart);
        const tuHoa = evaluateWave12CrossSchoolTuHoaSuite(frozenBirth);
        const pipe = runFourLayerChartPipeline(frozenBirth, { v3Runtime: defaultV3Release });
        const bridge = buildM6EvidenceBridgeSync(frozenBirth, { v3Runtime: defaultV3Release });
        const pilot = evaluateTemporalPilotOnChart(frozenBirth, { viewDate: frozenView });
        const uniPrep = prepareUnifiedChartV2({
            input: frozenBirth,
            chartDigest: cDigest,
            profile: LOCAL_PROFILE,
        });
        const uniEval = evaluateUnifiedEvidenceV2(uniRuntime, uniPrep.handle);
        const uniDto = projectUnifiedEvidenceV2(uniEval);
        return {
            chartDigest: cDigest,
            wfSha: sha256Canonical(wf),
            tuHoaSha: sha256Canonical(tuHoa),
            pipeSha: sha256Canonical(pipe),
            bridgeSha: sha256Canonical(bridge),
            bridgeDigest: bridge.bridgeDigest,
            pilotSha: sha256Canonical(pilot),
            pilotStatus: pilot.status,
            uniResultDigest: uniDto.resultDigest,
        };
    };

    const first = runReplay();
    // Interleave contrasting & hostile inputs to ensure zero shared cache poisoning
    evaluateAllWave12Formations({ hostile: true });
    evaluateWave12CrossSchoolTuHoaSuite({ year: 1990, month: 6, day: 25, hour: 12, gender: -1 });
    evaluateTemporalPilotOnChart({ year: 1967, month: 7, day: 7, hour: 18, gender: 1 }, { viewDate: frozenView });
    const second = runReplay();

    assert.deepEqual(second, first);
    assertUnmutated(beforeBirth, frozenBirth, 'frozenBirth');
    assertUnmutated(beforeView, frozenView, 'frozenView');

    const shared = getSharedWave15ReadOnlyBaseline();
    const audit = shared.cohortAudit;
    assert.equal(audit.ok, true);
    assert.equal(audit.summary.privateGapCount, 0);
    assert.equal(audit.summary.totalInvariantViolations, 0);
    assert.equal(audit.summary.allHoldsPreserved, true);
    assert.equal(audit.summary.zeroDatedEventProblems, true);
    assert.ok(
        audit.summary.anti1SharedRuntimeGapCount === 2 || audit.summary.anti1SharedRuntimeGapCount === 0,
        `Expected honest anti1SharedRuntimeGapCount in {0, 2}, got ${audit.summary.anti1SharedRuntimeGapCount}`
    );

    const patchRes = verifyAnti1HandoffPatch();
    const patchPath = path.join(
        REPO_ROOT,
        'docs',
        'engineering',
        'research-wave14',
        'anti1-m6m7-handoff',
        'anti1-shared-synthesis-m6m7.patch'
    );
    const patchRaw = fs.readFileSync(patchPath, 'utf8');
    const parsedPatch = parsePatchTargetsAndAddedSrcLines(patchRaw);
    assert.equal(patchRaw.includes('\r'), false);
    assert.deepEqual(parsedPatch.errors, []);
    assert.equal(patchRes.zeroHoldActivationVerified, true);

    if (audit.summary.anti1SharedRuntimeGapCount === 2) {
        assert.equal(patchRes.ok, true, 'Before Anti 1 merges #921, verify-anti1-patch.mjs must pass cleanly on HEAD');
        assert.equal(patchRes.gitApplyClean, true);
    }
});

test('Category 9 — Countervailing evidence loss: 12-palace tamPhuongTuChinhCountervailingByPalace & chartWideCountervailingPairs keep every adverse unit with zero netting/scoring/certain predictions', () => {
    const shared = getSharedWave15ReadOnlyBaseline();
    const expectedFunctions = [...PALACE_FUNCTION_ORDER].sort();
    let sawCrossPalaceCountervailing = false;

    for (const { caseId, bridge } of shared.cohortBridges) {
        assert.equal(bridge.ok, true, `${caseId}: bridge.ok`);
        assert.equal(verifyM6EnvelopeIsolation(bridge).valid, true, `${caseId}: isolation`);

        const cv = bridge.linkageDimensions.countervailingEvidence;
        assert.deepEqual(
            Object.keys(cv.tamPhuongTuChinhCountervailingByPalace).sort(),
            expectedFunctions,
            `${caseId}: all 12 functional palaces present`
        );

        for (const fn of PALACE_FUNCTION_ORDER) {
            const cell = cv.tamPhuongTuChinhCountervailingByPalace[fn];
            assert.equal(cell.netting, false);
            assert.equal(cell.winner, null);
            assert.equal(cell.bothSidesKept, true);
            assert.equal(cell.numericScore, null);
            assert.equal(cell.publication, 'WITHHELD');
            assert.equal(cell.interpretationAllowed, false);
        }

        for (const pair of cv.chartWideCountervailingPairs) {
            assert.equal(pair.netting, false);
            assert.equal(pair.winner, null);
            assert.equal(pair.bothSidesKept, true);
            assert.equal(pair.numericScore, null);
        }

        if (cv.nonMenhTptcCountervailingPalaces.length > 0 && cv.chartWideCountervailingPairs.length > 0) {
            sawCrossPalaceCountervailing = true;
        }

        assert.equal(cv.adverseUnitPreservation.droppedAdverseUnitIds.length, 0, `${caseId}: 0 dropped adverse units`);
        assert.equal(cv.adverseUnitPreservation.zeroDroppedAdverseUnits, true);
        assert.equal(scanNoScoringNettingOrCertainPrediction(bridge).length, 0);
    }

    assert.equal(sawCrossPalaceCountervailing, true);
    assert.equal(shared.cohortAudit.summary.allAdverseUnitsPreserved, true);
    assert.equal(shared.cohortAudit.summary.zeroDatedEventProblems, true);

    // Also verify Trung Chau break + rescue co-preservation on GC-D05-STATE-CUU-GIAI-RESTORED-CW01-B3
    const cuuGiaiEntry = getGoldenChartCorpus().entriesById['GC-D05-STATE-CUU-GIAI-RESTORED-CW01-B3'];
    const cuuGiai = evaluateGoldenCorpusEntry('GC-D05-STATE-CUU-GIAI-RESTORED-CW01-B3');
    assert.equal(cuuGiai.ok, true);
    const tcCuuGiai = evaluateTrungChauFormationState(
        castLocalChart(cuuGiaiEntry.birthInput).normalizedChart,
        cuuGiaiEntry.targetBranchId,
        { variant: cuuGiaiEntry.variant }
    );
    assert.equal(tcCuuGiai.state, 'CUU_GIAI_RESTORED');
    assert.ok(tcCuuGiai.activeBreakers.length > 0);
    assert.ok(tcCuuGiai.restoration.rescueRuleIds.length > 0);
    assert.equal(tcCuuGiai.netting, false);
});

test('Wave 15 stabilization summary: deterministic byte-for-byte parity, LF-only, zero volatile V3 hashes/lengths, and exact logical-AND passed flags', async () => {
    const computed = await buildWave15StabilizationSummary();
    assert.equal(computed.schema, SUMMARY_SCHEMA);
    assert.equal(computed.passed, true);

    // Verify every section's `passed` flag is the exact logical AND of all its sub-booleans
    const sections = [
        computed.publicV3AuthorityBaseline,
        computed.reusedFixturesInventory,
        ...Object.values(computed.riskCategories),
    ];
    assert.ok(sections.length >= 11);
    for (const sec of sections) {
        const subBools = Object.entries(sec)
            .filter(([k, v]) => k !== 'passed' && typeof v === 'boolean')
            .map(([, v]) => v);
        assert.ok(subBools.length > 0);
        assert.equal(sec.passed, subBools.every(Boolean));
    }
    assert.equal(computed.passed, sections.every((s) => s.passed === true));

    // Verify dynamic zeroRedundantGeneratedCorpora check against actual owned directory contents
    const summaryDir = path.dirname(SUMMARY_PATH);
    assert.equal(verifyOwnedDeliverablesZeroRedundantCorpora(summaryDir), true);
    assert.deepEqual(fs.readdirSync(summaryDir).sort(), [
        'README.md',
        'build-and-verify.mjs',
        'wave15-stabilization-summary.v1.json',
    ]);

    // Verify zero volatile V3 candidate counts or upstream V3 artifact hashes appear in summary
    const rawJson = `${JSON.stringify(computed, null, 2)}\n`;
    for (const forbiddenVolatileKey of [
        'releasedCandidateCount',
        'totalCandidateCount',
        'withheldCandidateCount',
        'v3ReleaseSha256',
        'v3ArtifactDigest',
        'distinctServedUnitCount',
    ]) {
        assert.equal(rawJson.includes(forbiddenVolatileKey), false, `Summary must omit volatile key ${forbiddenVolatileKey}`);
    }

    assert.equal(fs.existsSync(SUMMARY_PATH), true, 'Committed wave15-stabilization-summary.v1.json must exist');
    const diskBytes = fs.readFileSync(SUMMARY_PATH, 'utf8');
    assert.equal(diskBytes.includes('\r'), false, 'Summary file must use LF-only line endings');
    assert.equal(diskBytes, rawJson, 'Summary file must match buildWave15StabilizationSummary() byte-for-byte');
});
