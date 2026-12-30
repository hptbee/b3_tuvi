// Phase 5D WS6 + WS7 Verification Suite:
// 1. WS6 Derived 810-Cell Reassessment & Scope-005 Active Gate Audit.
// 2. WS7 D4/D5/D7 & NEON-P5C-08 Backend Hygiene:
//    - Reject legacy 'D4-SYNTHESIS-METHOD/' prefix across boundary, four-layer isolation, and synthesis;
//    - Fail-closed INCOMPLETE_TRACE propagation in buildD4TraceableSummary from phase4Intelligence.sevenThemes & d4Entailment;
//    - Claim-digest integrity check on schoolDifferences/contradictions even when bridgeC claims array is empty;
//    - verifyM6EnvelopeIsolation rejects unadopted D4 summary activation / publicSummary release inside releasedSynthesis.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import { getCachedPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { isBoundedPlainEnvelope, snapshotData } from '../src/knowledge/semantics/plainSnapshot.js';
import {
    buildControlledFormationLinkage,
    buildD4ContractBoundary,
    buildD4TraceableSummary,
    buildFourLayerIsolationSummary,
    buildReleasedChartSynthesis,
    buildControlledM6SynthesisReadiness,
    hasConsistentM6SynthesisGovernance,
} from '../src/interpretation/releasedSynthesis.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { getReleasedP3FormationCatalog, getReleasedP3FormationUnitsCatalog, evaluateTrustedReleasedFormationsOnChart, getCachedFormationEvaluator } from '../src/interpretation/releasedSynthesisSections.js';
import { evaluateSixPairedAxesV26, evaluateTenLevelControlledSynthesis } from '../private/integrationHub/multiLevelSynthesisV26.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import {
    buildM6EvidenceBridgeSync,
    buildM6EvidenceBridge,
    verifyM6EnvelopeIsolation,
} from '../private/integrationHub/m6EvidenceBridge.js';

const REASSESSMENT_PATH = new URL(
    '../../docs/engineering/release-preparation/phase4-deep-star-palace-reassessment/phase4-derived-cell-reassessment.v1.json',
    import.meta.url,
);

function canonicalize(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalize);
    const out = {};
    for (const k of Object.keys(value).sort()) {
        if (value[k] !== undefined) out[k] = canonicalize(value[k]);
    }
    return out;
}

function sha256Json(value) {
    return createHash('sha256').update(JSON.stringify(canonicalize(value))).digest('hex');
}

test('WS6: phase4-derived-cell-reassessment covers exact 810 cells and 0/119 clear all gates on Scope-005', () => {
    const doc = JSON.parse(readFileSync(REASSESSMENT_PATH, 'utf8'));
    assert.equal(doc.status, 'INERT');
    assert.equal(doc.publication, 'WITHHELD');
    assert.equal(doc.editorialRelease, 'WITHHELD');
    assert.equal(doc.interpretationAllowed, false);
    assert.equal(doc.publicExposure, false);
    assert.equal(doc.winner, null);
    assert.equal(doc.scoring, 'NONE');
    assert.equal(doc.netting, false);

    assert.equal(doc.majorDerivedCells.length, 8);
    assert.equal(doc.supportingActiveDerivedCells.length, 802);
    assert.equal(doc.majorDerivedCells.length + doc.supportingActiveDerivedCells.length, 810);

    const summary = doc.reassessmentSummary;
    assert.equal(summary.totalReassessedCells, 810);
    assert.deepEqual(summary.majorDerivedCounts, {
        PROMOTION_READY_WITH_EXISTING_CLASSICAL_EVIDENCE: 0,
        RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE: 5,
        ENHANCED_CONTEXTUAL_QUALIFIERS_WITHOUT_PROMOTION: 3,
    });
    assert.deepEqual(summary.supportingActiveDerivedCounts, {
        PROMOTION_READY_WITH_EXISTING_CLASSICAL_EVIDENCE: 2,
        RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE: 684,
        ENHANCED_CONTEXTUAL_QUALIFIERS_WITHOUT_PROMOTION: 116,
    });
    assert.deepEqual(summary.combinedCounts, {
        PROMOTION_READY_WITH_EXISTING_CLASSICAL_EVIDENCE: 2,
        RETAIN_DERIVED_REQUIRES_NEW_CLASSICAL_SOURCE: 689,
        ENHANCED_CONTEXTUAL_QUALIFIERS_WITHOUT_PROMOTION: 119,
    });
    assert.deepEqual(summary.promotionReadyCellsList, ['huu_bat:menh', 'ta_phu:no_boc']);

    const authority = getCachedPublishedDomainAuthority();
    assert.ok(authority, 'live published Scope-005 authority must load');
    const activeSet = new Set(authority.activeDecisions || []);
    const enhanced = [
        ...doc.majorDerivedCells.filter((c) => c.disposition === 'ENHANCED_CONTEXTUAL_QUALIFIERS_WITHOUT_PROMOTION'),
        ...doc.supportingActiveDerivedCells.filter((c) => c.disposition === 'ENHANCED_CONTEXTUAL_QUALIFIERS_WITHOUT_PROMOTION'),
    ];
    assert.equal(enhanced.length, 119);

    const clearedSolelyByScope005 = enhanced.filter(
        (c) => Array.isArray(c.openGates) && c.openGates.every((g) => activeSet.has(g)),
    );
    assert.equal(clearedSolelyByScope005.length, 0, 'zero enhanced-qualifier cells clear all openGates on Scope-005 alone');

    const externalGateRx = /GATE-RIGHTS-WIKISOURCE-02|GATE-PLATE-NAJ-03|MDC-D7\/1|OD-SRC-TB-01|GATE-EDITION-VARIANT-04|OD-SUP-J3-COMPOUND-PALACE-01|OD-SUP-XIONG-EX-01/;
    const noExternalGates = enhanced.filter(
        (c) => Array.isArray(c.openGates) && c.openGates.every((g) => !externalGateRx.test(g)),
    );
    assert.deepEqual(
        noExternalGates.map((c) => c.cell).sort(),
        [
            'da_la:huynh_de',
            'dai_hao:menh',
            'hoa_tinh:phu_the',
            'hoa_tinh:tat_ach',
            'huu_bat:quan_loc',
            'kiep_sat:tu_tuc',
            'kinh_duong:huynh_de',
            'linh_tinh:phu_the',
            'linh_tinh:tai_bach',
            'linh_tinh:tat_ach',
            'loc_ton:phu_the',
            'thien_khoi:quan_loc',
            'thien_viet:quan_loc',
            'tieu_hao:menh',
            'van_xuong:phuc_duc',
        ],
    );
});

test('WS7: legacy D4-SYNTHESIS-METHOD/ prefix is rejected across boundary, isolation summary, and synthesis', () => {
    const legacyOnly = ['D4-SYNTHESIS-METHOD/v1'];
    const boundary = buildD4ContractBoundary(legacyOnly, { activeDecisions: legacyOnly });
    assert.equal(boundary.status, 'NOT_ADOPTED');
    assert.equal(boundary.d4Active, false);
    assert.equal(boundary.unrestrictedProseAllowed, false);

    const isolation = buildFourLayerIsolationSummary({ activeAuthorityKeys: legacyOnly });
    assert.equal(isolation.layer4CrossSchoolExperimental.d4Adopted, false);
    assert.equal(isolation.layer4CrossSchoolExperimental.status, 'ISOLATED_NON_PUBLIC');
    assert.equal(isolation.layer4CrossSchoolExperimental.publicProseAllowed, false);

    const syn = buildReleasedChartSynthesis(
        { day: 15, month: 6, year: 1990, hour: 10, gender: 1 },
        { authority: { activeDecisions: legacyOnly } },
    );
    assert.equal(syn.ok, true);
    assert.equal(syn.wholeChart.domain.d4.status, 'INACTIVE');
    assert.equal(syn.wholeChart.domain.d4.entailment.status, 'INACTIVE');
    assert.equal(syn.wholeChart.d4ContractBoundary.d4Active, false);
});

test('WS7: buildD4TraceableSummary fails closed on sevenThemes/d4Entailment INCOMPLETE_TRACE and forged claimDigests without bridgeC', () => {
    const liveAuthority = getCachedPublishedDomainAuthority();
    assert.ok(liveAuthority, 'live published Scope-005 authority must load');
    const evidenceItem = {
        unitId: 'P2:tu_vi:menh:1',
        contentDigest: 'a'.repeat(64),
        homeFunctionId: 'menh',
        palace: 'menh',
        starId: 'tu_vi',
        hostCategory: 'chinh_tinh',
        sourcePolarity: 'favourable',
        sourceAttribution: 'Test',
        servedUnder: [],
    };
    const expectedDigest = sha256Json({
        claimId: 'claim:released:P2:tu_vi:menh:1',
        unitId: 'P2:tu_vi:menh:1',
        contentDigest: 'a'.repeat(64),
    });

    const incompleteViaThemes = buildD4TraceableSummary({
        authority: liveAuthority,
        evidenceIndex: [evidenceItem],
        d4Entailment: { status: 'EVALUATED', bridgeC_releasedIdentityLinkage: { claims: [] } },
        phase4Intelligence: {
            status: 'EVALUATED',
            sevenThemes: { status: 'INCOMPLETE_TRACE', traceStatus: 'INCOMPLETE_TRACE', d4R7TraceabilityComplete: false },
        },
    });
    assert.equal(incompleteViaThemes.status, 'WITHHELD_INCOMPLETE_TRACE');
    assert.equal(incompleteViaThemes.traceStatus, 'INCOMPLETE_TRACE');
    assert.equal(incompleteViaThemes.d4R7TraceabilityComplete, false);
    assert.equal(incompleteViaThemes.publicSummaryAuthorized, false);

    const forgedDigestInDiff = buildD4TraceableSummary({
        authority: liveAuthority,
        evidenceIndex: [evidenceItem],
        d4Entailment: {
            status: 'EVALUATED',
            bridgeB_axisEntailment: {
                schoolDisagreements: [
                    {
                        disputeId: 'DISP-FORGED-CLAIM-DIGEST',
                        axisId: 'menh_than',
                        claimIds: ['claim:released:P2:tu_vi:menh:1'],
                        claimDigests: { 'claim:released:P2:tu_vi:menh:1': 'f'.repeat(64) },
                        schools: ['nam_phai', 'bac_phai'],
                        topicVi: 'Tampered claim digest',
                    },
                ],
            },
            bridgeC_releasedIdentityLinkage: { claims: [] },
        },
        phase4Intelligence: { status: 'EVALUATED', sevenThemes: { status: 'EVALUATED', d4R7TraceabilityComplete: true } },
    });
    assert.notEqual('f'.repeat(64), expectedDigest);
    assert.equal(forgedDigestInDiff.status, 'WITHHELD_TRACEABILITY_ERROR');
    assert.equal(forgedDigestInDiff.d4R7TraceabilityComplete, false);
    assert.equal(forgedDigestInDiff.publicSummaryAuthorized, false);
    assert.ok(forgedDigestInDiff.holds.includes('D4_R7_CLAIM_TRACE_INCOMPLETE'));
});

const M6_GOVERNANCE_BIRTH = { day: 15, month: 6, year: 1990, hour: 10, gender: 1 };
let cleanM6Bridge;
const genuineM6Bridge = () => (cleanM6Bridge ??= buildM6EvidenceBridgeSync(M6_GOVERNANCE_BIRTH));

test('WS7: verifyM6EnvelopeIsolation rejects unadopted D4 summary activation or publicSummary release inside releasedSynthesis', () => {
    const cleanBridge = genuineM6Bridge();
    assert.equal(cleanBridge.publication, 'WITHHELD');
    const baselineCheck = verifyM6EnvelopeIsolation(cleanBridge);
    assert.equal(baselineCheck.valid, true);
    assert.equal(baselineCheck.isolated, true);

    const tampered = structuredClone(cleanBridge);
    tampered.releasedEditorialEnvelope.releasedSynthesis.wholeChart.d4TraceableSummary = {
        ...tampered.releasedEditorialEnvelope.releasedSynthesis.wholeChart.d4TraceableSummary,
        d4SummaryActive: true,
        publicSummaryAuthorized: true,
        publicSummary: { availability: 'released', text: 'tampered' },
    };
    const tamperCheck = verifyM6EnvelopeIsolation(tampered);
    assert.equal(tamperCheck.valid, false);
    assert.equal(tamperCheck.isolated, false);
    assert.ok(tamperCheck.violations.includes('UNADOPTED_D4_SUMMARY_ACTIVE_IN_RELEASED_SYNTHESIS'));
});


test('F04: genuine held M6 DTOs are reusable; contradictory duplicated governance never leaves readiness or either bridge', async () => {
    const genuine = genuineM6Bridge();
    assert.equal(genuine.ok, true);
    const syn = genuine.releasedEditorialEnvelope.releasedSynthesis;
    const cached = buildControlledM6SynthesisReadiness(syn);
    assert.deepEqual(cached, syn.wave5ControlledSynthesis);
    assert.equal(cached.publication, 'WITHHELD');
    assert.equal(cached.d4ContractBoundary.d4Active, true);
    assert.equal(cached.d4ContractBoundary.entailmentActive, true);
    assert.equal(cached.d4ContractBoundary.summaryActive, true);
    assert.equal(cached.fourLayerIsolation.layer4CrossSchoolExperimental.trungChau60Served, false);
    assert.equal(buildM6EvidenceBridgeSync(M6_GOVERNANCE_BIRTH, { releasedSynthesis: syn }).ok, true);
    const forgedCapability = { authority: { adopted: true, decisions: ['MDC-D4/1#D4-A', 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1'] } };
    assert.equal(buildControlledM6SynthesisReadiness(syn, forgedCapability).d4ContractBoundary.d4Active, false);

    // Clone only along the mutated path to exercise conflicting copies without mutating the genuine DTO.
    const replace = (node, [key, ...rest], value) => ({
        ...node, [key]: rest.length ? replace(node[key], rest, value) : value,
    });
    const mutations = [
        [['publication'], 'RELEASED'],
        [['wholeChart', 'publication'], 'RELEASED'],
        [['wave5ControlledSynthesis', 'd4ContractBoundary', 'status'], 'NOT_ADOPTED'],
        [['wholeChart', 'wave5ControlledSynthesis', 'd4ContractBoundary', 'summaryActive'], false],
        [['wholeChart', 'wave5ControlledSynthesis', 'd4ContractBoundary', 'publicSummaryAuthorized'], false],
        [['wholeChart', 'wave5ControlledSynthesis', 'controlledSynthesisPolicy', 'entailmentActive'], false],
        [['wholeChart', 'controlledSynthesisPolicy', 'unrestrictedProseAllowed'], true],
        [['wholeChart', 'd4Entailment', 'authorityActive'], false],
        [['wholeChart', 'domain', 'd4', 'status'], 'INACTIVE'],
        [['wholeChart', 'domain', 'activeDecisions'], [...syn.wholeChart.domain.activeDecisions, 'D4-SYNTHESIS-METHOD/v1']],
        [['wholeChart', 'domain', 'activeDecisions'], [...syn.wholeChart.domain.activeDecisions, 'UNGRANTED-SCOPE006-KEY']],
        [['wholeChart', 'domain', 'activeDecisions'], [...syn.wholeChart.domain.activeDecisions, syn.wholeChart.domain.activeDecisions[0]]],
        [['wholeChart', 'domain', 'brightness', 'palaces', 'status'], 'INACTIVE'],
        [['wholeChart', 'domain', 'brightness', 'palaceDayNight', 'scope'], ['menh']],
        [['wholeChart', 'domain', 'supporting', 'supCtx', 'zone'], 'INACTIVE'],
        [['wholeChart', 'vcdStructuralEvidence', 'publication'], 'RELEASED'],
        [['vcdStructuralEvidence', 'proseAllowed'], true],
        [['vcdStructuralEvidence', 'borrowingContextAvailable'], true],
        [['wholeChart', 'phase4WholeChartIntelligence', 'crossLayerCoherence', 'layer4ControlledSynthesisAndTemporal', 'temporalProseAllowed'], true],
        [['wholeChart', 'phase4WholeChartIntelligence', 'temporalBoundaryLocks', 'd7Ln1Active'], false],
        [['wholeChart', 'limitations', 'fourLayerGates', 'layer4SynthesisAndTemporal', 'publication'], 'RELEASED'],
        [['sections', 'unresolvedDisclosures', 'temporalBoundary', 'temporalProseAllowed'], true],
        [['wholeChart', 'phase4WholeChartIntelligence', 'sevenThemes', 'publicSummaryAuthorized'], !syn.wholeChart.phase4WholeChartIntelligence.sevenThemes.publicSummaryAuthorized],
        [['wholeChart', 'wave5ControlledSynthesis', 'temporalBoundary', 'activeCapabilities'], ['PERIOD_PROSE']],
        [['wave5ControlledSynthesis', 'fourLayerIsolation', 'layer4CrossSchoolExperimental', 'trungChau60Served'], true],
    ];
    for (const [path, value] of mutations) {
        const changed = replace(syn, path, value);
        const readiness = buildControlledM6SynthesisReadiness(changed);
        assert.equal(readiness.publication, 'WITHHELD', path.join('.'));
        assert.equal(readiness.d4ContractBoundary.d4Active, false, path.join('.'));
        assert.equal(readiness.d4ContractBoundary.publicSummaryAuthorized, false, path.join('.'));
        for (const refusal of [
            buildM6EvidenceBridgeSync(M6_GOVERNANCE_BIRTH, { releasedSynthesis: changed }),
            await buildM6EvidenceBridge(M6_GOVERNANCE_BIRTH, { releasedSynthesis: changed }),
        ]) {
            assert.equal(refusal.ok, false, path.join('.'));
            assert.equal(refusal.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED', path.join('.'));
            assert.equal(refusal.publication, 'WITHHELD', path.join('.'));
        }
    }

    const variant = (activeDecisions) => buildReleasedChartSynthesis(M6_GOVERNANCE_BIRTH, { activeDecisions, authority: null });
    for (const [keys, correct, incorrect] of [
        [null, 'UNKNOWN_NO_CAPABILITY', 'NOT_ADOPTED'],
        [[], 'NOT_ADOPTED', 'UNKNOWN_NO_CAPABILITY'],
    ]) {
        const legitimate = variant(keys);
        assert.equal(legitimate.ok, true);
        const original = legitimate.wave5ControlledSynthesis.d4ContractBoundary;
        assert.equal(original.status, correct);
        assert.deepEqual(buildControlledM6SynthesisReadiness(legitimate, { authority: null }), legitimate.wave5ControlledSynthesis);
        const conflicting = { ...original, status: incorrect };
        const wave = { ...legitimate.wave5ControlledSynthesis, d4ContractBoundary: conflicting, controlledSynthesisPolicy: conflicting };
        const altered = {
            ...legitimate, wave5ControlledSynthesis: wave,
            wholeChart: { ...legitimate.wholeChart, wave5ControlledSynthesis: wave, d4ContractBoundary: conflicting, controlledSynthesisPolicy: conflicting },
        };
        const refusedCache = buildControlledM6SynthesisReadiness(altered, { authority: null });
        assert.equal(refusedCache.d4ContractBoundary.status, 'NOT_ADOPTED');
        assert.equal(refusedCache.fourLayerIsolation.layer1NatalFoundation.menhAvailable, false);
        assert.equal(buildM6EvidenceBridgeSync(M6_GOVERNANCE_BIRTH, { releasedSynthesis: altered }).reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
    }

    const invalidOuter = replace(genuine, ['releasedEditorialEnvelope', 'wholeChart', 'wave5ControlledSynthesis',
        'd4ContractBoundary', 'publicSummaryAuthorized'], !genuine.releasedEditorialEnvelope.wholeChart.wave5ControlledSynthesis.d4ContractBoundary.publicSummaryAuthorized);
    const audit = verifyM6EnvelopeIsolation(invalidOuter);
    assert.equal(audit.valid, false);
    assert.ok(audit.violations.includes('INCONSISTENT_M6_SYNTHESIS_GOVERNANCE'));
});


test('F04: injected decision claims remain rejection diagnostics, not cached synthesis authority', async () => {
    const v3Runtime = {
        activeDecisionIds: () => [DK.D1, DK.D4_A, DK.D7_LN1, DK.D5_MENH_STRUCT_V1, 'UNGRANTED-KEY'],
        authorizedSelections: () => [],
        interpretIdentified: () => ({ response: { availability: 'none_released', interpretations: [] }, served: [], undetermined: [] }),
    };
    for (const report of [
        buildM6EvidenceBridgeSync(M6_GOVERNANCE_BIRTH, { v3Runtime }),
        await buildM6EvidenceBridge(M6_GOVERNANCE_BIRTH, { v3Runtime }),
    ]) {
        assert.equal(report.ok, true);
        assert.equal(verifyM6EnvelopeIsolation(report).valid, true);
        assert.equal(report.publication, 'WITHHELD');
        assert.equal(report.liveV3AuthoritySync.syncStatus, 'SYNCED_WITH_UNVERIFIED_KEYS_STRIPPED');
        assert.ok(report.liveV3AuthoritySync.rejectedUnverifiedDecisionKeys.includes('UNGRANTED-KEY'));
        const synthesis = report.releasedEditorialEnvelope.releasedSynthesis;
        assert.deepEqual(synthesis.wholeChart.domain.activeDecisions, [DK.D1]);
        assert.equal(synthesis.wholeChart.d4ContractBoundary.d4Active, false);
        assert.equal(synthesis.wholeChart.temporalBoundary.d7Adopted, false);
    }
});

test('F04: centralized D2 formationLinkage governance validates readiness wrappers and all duplicated full-DTO copies', async () => {
    const liveAuthority = getCachedPublishedDomainAuthority();
    assert.ok(liveAuthority, 'live published Scope-005 authority must load');

    // 1. Valid unauthorized and authorized baselines (JSON round-trips for unauthorized full DTO + readiness wrappers; frozen live DTO for authorized baseline).
    const unauthNull = JSON.parse(JSON.stringify(
        buildReleasedChartSynthesis(M6_GOVERNANCE_BIRTH, { activeDecisions: null, authority: null }),
    ));
    const unauthEmpty = JSON.parse(JSON.stringify(
        buildReleasedChartSynthesis(M6_GOVERNANCE_BIRTH, { activeDecisions: [], authority: null }),
    ));
    const authFull = genuineM6Bridge().releasedEditorialEnvelope.releasedSynthesis;
    assert.equal(authFull.wave5ControlledSynthesis.formationLinkage.d2Active, true);
    assert.equal(authFull.wholeChart.limitations.fourLayerGates.layer1MajorStarContextual.d51aActive, true);
    const fallbackWave = JSON.parse(JSON.stringify(buildControlledM6SynthesisReadiness(null, { authority: null })));
    const unauthWrapper = JSON.parse(JSON.stringify({ wave5ControlledSynthesis: unauthNull.wave5ControlledSynthesis }));
    const unauthEmptyWrapper = JSON.parse(JSON.stringify({ wave5ControlledSynthesis: unauthEmpty.wave5ControlledSynthesis }));
    const authWrapper = JSON.parse(JSON.stringify({ wave5ControlledSynthesis: authFull.wave5ControlledSynthesis }));

    assert.equal(hasConsistentM6SynthesisGovernance(unauthNull, null), true);
    assert.equal(hasConsistentM6SynthesisGovernance(unauthWrapper, null, true), true);
    assert.equal(hasConsistentM6SynthesisGovernance(unauthEmpty, null), true);
    assert.equal(hasConsistentM6SynthesisGovernance(unauthEmptyWrapper, null, true), true);
    assert.equal(hasConsistentM6SynthesisGovernance({ wave5ControlledSynthesis: fallbackWave }, null, true), true);
    assert.equal(hasConsistentM6SynthesisGovernance(authFull, liveAuthority), true);
    assert.equal(hasConsistentM6SynthesisGovernance(authWrapper, liveAuthority, true), true);
    const readyAuth = buildControlledM6SynthesisReadiness({ wave5ControlledSynthesis: authFull.wave5ControlledSynthesis }, { authority: liveAuthority });
    assert.equal(readyAuth.publication, 'WITHHELD');
    assert.equal(readyAuth.formationLinkage.d2Active, true);
    assert.equal(readyAuth.d4ContractBoundary.d4Active, true);
    const readyUnauth = buildControlledM6SynthesisReadiness(unauthWrapper, { authority: null });
    assert.equal(JSON.stringify(readyUnauth), JSON.stringify(unauthWrapper.wave5ControlledSynthesis));

    const DEL = Symbol.for('DELETE');
    const mutateAt = (root, path, value) => {
        const [head, ...rest] = path;
        if (Array.isArray(root)) {
            const copy = root.slice();
            if (rest.length === 0) copy[head] = value;
            else copy[head] = mutateAt(root[head], rest, value);
            return copy;
        }
        const copy = { ...root };
        if (rest.length === 0) {
            if (value === DEL) delete copy[head];
            else copy[head] = value;
        } else {
            copy[head] = mutateAt(root[head], rest, value);
        }
        return copy;
    };

    // 2. Unauthorized readiness-wrapper mutations must all fail closed on both rootWave.formationLinkage and rootWave.sections.formationLinkage.
    const wrapperMutations = [
        ['wave5ControlledSynthesis', 'formationLinkage', 'interpretationAllowed', true],
        ['wave5ControlledSynthesis', 'formationLinkage', 'unsourcedProseAllowed', true],
        ['wave5ControlledSynthesis', 'formationLinkage', 'd2Authority', 'proseEligibility', 'RELEASED'],
        ['wave5ControlledSynthesis', 'formationLinkage', 'd2Active', true],
        ['wave5ControlledSynthesis', 'formationLinkage', 'd2Authority', 'decisions', 'struct', 'status', 'ACTIVE'],
        ['wave5ControlledSynthesis', 'formationLinkage', 'status', 'ACTIVE_LINKED'],
        ['wave5ControlledSynthesis', 'formationLinkage', 'linkedFormations', [{ formationId: 'forged', unsourcedProseAllowed: false }]],
        ['wave5ControlledSynthesis', 'formationLinkage', 'd2Authority', DEL],
        ['wave5ControlledSynthesis', 'formationLinkage', 'd2Authority', null],
        ['wave5ControlledSynthesis', 'sections', 'formationLinkage', 'interpretationAllowed', true],
        ['wave5ControlledSynthesis', 'sections', 'formationLinkage', 'unsourcedProseAllowed', true],
        ['wave5ControlledSynthesis', 'sections', 'formationLinkage', 'd2Authority', 'proseEligibility', 'RELEASED'],
        ['wave5ControlledSynthesis', 'sections', 'formationLinkage', 'd2Active', true],
        ['wave5ControlledSynthesis', 'sections', 'formationLinkage', 'd2Authority', DEL],
        // Contradictory d2Authority status between rootWave.formationLinkage and rootWave.sections.formationLinkage
        ['wave5ControlledSynthesis', 'sections', 'formationLinkage', 'd2Authority', 'decisions', {
            struct: { decision: DK.D2_STRUCT, status: 'NOT_ADOPTED' },
            digest: { decision: DK.D2_DIGEST, status: 'NOT_ADOPTED' },
            unit: { decision: DK.D2_UNIT, status: 'NOT_ADOPTED' },
        }],
        ['wave5ControlledSynthesis', 'sections', 'temporalProseAllowed', true],
    ];
    for (const entry of wrapperMutations) {
        const value = entry[entry.length - 1];
        const path = entry.slice(0, -1);
        const mutated = mutateAt(unauthWrapper, path, value);
        assert.equal(
            hasConsistentM6SynthesisGovernance(mutated, null, true),
            false,
            `unauthorized wrapper mutation must fail closed: ${path.join('.')}`,
        );
        const fallback = buildControlledM6SynthesisReadiness(mutated, { authority: null });
        assert.equal(fallback.publication, 'WITHHELD', path.join('.'));
        assert.equal(fallback.formationLinkage.d2Active, false, path.join('.'));
        assert.equal(fallback.formationLinkage.interpretationAllowed, false, path.join('.'));
        assert.equal(fallback.formationLinkage.unsourcedProseAllowed, false, path.join('.'));
    }

    // 3. Fallback wrapper (d2Authority: null) rejects contradictory non-null d2Authority or authorized capability mismatch.
    const fallbackContradictory = mutateAt(
        { wave5ControlledSynthesis: fallbackWave },
        ['wave5ControlledSynthesis', 'sections', 'formationLinkage', 'd2Authority'],
        unauthNull.wave5ControlledSynthesis.formationLinkage.d2Authority,
    );
    assert.equal(hasConsistentM6SynthesisGovernance(fallbackContradictory, null, true), false);
    assert.equal(hasConsistentM6SynthesisGovernance({ wave5ControlledSynthesis: fallbackWave }, liveAuthority, true), true);
    assert.equal(hasConsistentM6SynthesisGovernance({ wave5ControlledSynthesis: authFull.wave5ControlledSynthesis }, null, true), false);

    // 3b. Adversarial SEC-02/SEC-03/SEC-04/SEC-01 controls:
    // SEC-02: injected governance subtrees on readiness wrapper fail closed.
    const injectedWrapperSubtree = mutateAt(
        unauthWrapper,
        ['wave5ControlledSynthesis', 'd4TraceableSummary'],
        { d4SummaryActive: true, publicSummaryAuthorized: true },
    );
    assert.equal(hasConsistentM6SynthesisGovernance(injectedWrapperSubtree, null, true), false);
    assert.equal(buildControlledM6SynthesisReadiness(injectedWrapperSubtree, { authority: null }).d4TraceableSummary, undefined);

    // SEC-03: invalid-chart fallback never activates unverified options.activeDecisions when authority is null or forged.
    const invalidFallbackUnauth = buildControlledM6SynthesisReadiness(
        null,
        { activeDecisions: [DK.D4_A, DK.D4_ENTAILMENT_V1, DK.D7_LN1], authority: null },
    );
    assert.equal(invalidFallbackUnauth.d4ContractBoundary.d4Active, false);
    assert.equal(invalidFallbackUnauth.temporalBoundary.d7Adopted, false);

    // SEC-04: sparse wholeChart.formationLinkage.items, releaseLinkage tamper, palace extra claims, and d51aActive tamper fail closed.
    const sparseItemsAuth = mutateAt(authFull, ['wholeChart', 'formationLinkage', 'items'], new Array(1));
    assert.equal(hasConsistentM6SynthesisGovernance(sparseItemsAuth, liveAuthority), false);
    const palaceClaimTamper = mutateAt(authFull, ['palaces', 0, 'temporalProseAllowed'], true);
    assert.equal(hasConsistentM6SynthesisGovernance(palaceClaimTamper, liveAuthority), false);
    const d51aTamper = mutateAt(
        authFull,
        ['wholeChart', 'limitations', 'fourLayerGates', 'layer1MajorStarContextual', 'd51aActive'],
        !authFull.wholeChart.limitations.fourLayerGates.layer1MajorStarContextual.d51aActive,
    );
    assert.equal(hasConsistentM6SynthesisGovernance(d51aTamper, liveAuthority), false);

    // SEC-01: relEnv top-level aliases (formationLinkage, temporalReadiness, limitations, palaces) and experimental keys on relEnv.wholeChart fail closed.
    for (const [aliasPath, aliasVal, expectedViolation] of [
        [['releasedEditorialEnvelope', 'formationLinkage', 'interpretationAllowed'], true, 'INCONSISTENT_M6_SYNTHESIS_GOVERNANCE'],
        [['releasedEditorialEnvelope', 'temporalReadiness', 'publication'], 'RELEASED', 'INCONSISTENT_M6_SYNTHESIS_GOVERNANCE'],
        [['releasedEditorialEnvelope', 'limitations', 'fourLayerGates', 'layer3FormationAuthority', 'proseEligibility'], 'RELEASED', 'INCONSISTENT_M6_SYNTHESIS_GOVERNANCE'],
        [['releasedEditorialEnvelope', 'palaces', 0, 'publication'], 'RELEASED', 'INCONSISTENT_M6_SYNTHESIS_GOVERNANCE'],
        [['releasedEditorialEnvelope', 'wholeChart', 'trungChau60'], { injected: true }, 'EXPERIMENTAL_KEY_LEAKED_INTO_RELEASED_SYNTHESIS:trungChau60'],
    ]) {
        const tamperedAlias = mutateAt(genuineM6Bridge(), aliasPath, aliasVal);
        const aliasAudit = verifyM6EnvelopeIsolation(tamperedAlias);
        assert.equal(aliasAudit.valid, false, aliasPath.join('.'));
        assert.ok(aliasAudit.violations.includes(expectedViolation), `${aliasPath.join('.')}: ${aliasAudit.violations.join(',')}`);
    }

    // 4. Full DTO JSON round-trip mutations across all duplicated formationLinkage copies (unauthorized and authorized).
    const fullCopies = [
        ['wave5ControlledSynthesis', 'formationLinkage'],
        ['wave5ControlledSynthesis', 'sections', 'formationLinkage'],
        ['wholeChart', 'wave5ControlledSynthesis', 'formationLinkage'],
        ['wholeChart', 'wave5ControlledSynthesis', 'sections', 'formationLinkage'],
        ['sections', 'formationLinkage'],
        ['wholeChart', 'sections', 'formationLinkage'],
    ];
    for (const prefix of fullCopies) {
        for (const [subPath, val] of [
            [['interpretationAllowed'], true],
            [['unsourcedProseAllowed'], true],
            [['d2Authority', 'proseEligibility'], 'RELEASED'],
            [['d2Active'], true],
            [['d2Authority'], DEL],
        ]) {
            const mutatedUnauth = mutateAt(unauthNull, [...prefix, ...subPath], val);
            assert.equal(
                hasConsistentM6SynthesisGovernance(mutatedUnauth, null),
                false,
                `unauth full DTO mutation must fail closed: ${[...prefix, ...subPath].join('.')}`,
            );
        }
        for (const [subPath, val] of [
            [['interpretationAllowed'], true],
            [['unsourcedProseAllowed'], true],
            [['d2Authority', 'proseEligibility'], 'RELEASED'],
            [['d2Active'], false],
        ]) {
            const mutatedAuth = mutateAt(authFull, [...prefix, ...subPath], val);
            assert.equal(
                hasConsistentM6SynthesisGovernance(mutatedAuth, liveAuthority),
                false,
                `auth full DTO mutation must fail closed: ${[...prefix, ...subPath].join('.')}`,
            );
            const readiness = buildControlledM6SynthesisReadiness(mutatedAuth, { authority: liveAuthority });
            assert.equal(readiness.formationLinkage.d2Active, false, [...prefix, ...subPath].join('.'));
            assert.equal(readiness.d4ContractBoundary.d4Active, false, [...prefix, ...subPath].join('.'));
        }
    }

    // 5. wholeChart.formationLinkage (structural items + d2Authority) and M6 bridge / envelope isolation fail closed.
    const wcFormationMutations = [
        [['wholeChart', 'formationLinkage', 'interpretationAllowed'], true],
        [['wholeChart', 'formationLinkage', 'd2Authority', 'proseEligibility'], 'RELEASED'],
        [['wholeChart', 'formationLinkage', 'd2Authority'], DEL],
        [['wave5ControlledSynthesis', 'sections', 'formationLinkage', 'unsourcedProseAllowed'], true],
        [['wholeChart', 'wave5ControlledSynthesis', 'sections', 'formationLinkage', 'd2Authority', 'proseEligibility'], 'RELEASED'],
    ];
    for (const [path, val] of wcFormationMutations) {
        const mutatedAuth = mutateAt(authFull, path, val);
        assert.equal(hasConsistentM6SynthesisGovernance(mutatedAuth, liveAuthority), false, path.join('.'));
        const syncRefusal = buildM6EvidenceBridgeSync(M6_GOVERNANCE_BIRTH, { releasedSynthesis: mutatedAuth });
        const asyncRefusal = await buildM6EvidenceBridge(M6_GOVERNANCE_BIRTH, { releasedSynthesis: mutatedAuth });
        assert.equal(syncRefusal.ok, false, path.join('.'));
        assert.equal(syncRefusal.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED', path.join('.'));
        assert.equal(asyncRefusal.ok, false, path.join('.'));
        assert.equal(asyncRefusal.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED', path.join('.'));
    }

    const tamperedOuter = mutateAt(
        genuineM6Bridge(),
        ['releasedEditorialEnvelope', 'releasedSynthesis', 'wave5ControlledSynthesis', 'sections', 'formationLinkage', 'd2Authority', 'proseEligibility'],
        'RELEASED',
    );
    const outerAudit = verifyM6EnvelopeIsolation(tamperedOuter);
    assert.equal(outerAudit.valid, false);
    assert.ok(outerAudit.violations.includes('INCONSISTENT_M6_SYNTHESIS_GOVERNANCE'));
});

test('F09: M6 formationLinkage enforces canonical released P3 trust boundary on producer, readiness wrappers, full DTOs, and bridges', async () => {
    const liveAuthority = getCachedPublishedDomainAuthority();
    assert.ok(liveAuthority, 'live published Scope-005 authority must load');
    const authFull = genuineM6Bridge().releasedEditorialEnvelope.releasedSynthesis;
    assert.equal(authFull.wave5ControlledSynthesis.formationLinkage.d2Active, true);
    assert.equal(hasConsistentM6SynthesisGovernance(authFull, liveAuthority), true);

    const v3Artifact = JSON.parse(readFileSync(
        new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url),
        'utf8',
    ));
    const releasedP3 = v3Artifact.candidates.find(
        (c) => c.candidateId === tokenOf('P3:formation:phiem_thuy_dao_hoa:1') && c.publication === 'released',
    );
    assert.ok(releasedP3, 'canonical V3 artifact must contain released P3:formation:phiem_thuy_dao_hoa:1');
    const trustedDigest = releasedP3.contentDigest;
    const trustedAttribution = releasedP3.publicContent.attributionVi;
    assert.equal(typeof trustedDigest, 'string');
    assert.equal(typeof trustedAttribution, 'string');

    const mutateAt = (root, path, value) => {
        const [head, ...rest] = path;
        const copy = Array.isArray(root) ? root.slice() : { ...root };
        copy[head] = rest.length === 0 ? value : mutateAt(root[head], rest, value);
        return copy;
    };
    const setAllControlled = (base, linkage) => {
        let out = base;
        for (const p of [
            ['wave5ControlledSynthesis', 'formationLinkage'],
            ['wave5ControlledSynthesis', 'sections', 'formationLinkage'],
            ['wholeChart', 'wave5ControlledSynthesis', 'formationLinkage'],
            ['wholeChart', 'wave5ControlledSynthesis', 'sections', 'formationLinkage'],
            ['sections', 'formationLinkage'],
            ['wholeChart', 'sections', 'formationLinkage'],
        ]) out = mutateAt(out, p, linkage);
        const linkedCount = linkage?.status === 'ACTIVE_LINKED' && Array.isArray(linkage.linkedFormations)
            ? linkage.linkedFormations.length
            : 0;
        const baseLayer3 = out.fourLayerIsolation?.layer3FormationsAndTemporal;
        if (baseLayer3 && linkage?.d2Active === true) {
            const nextLayer3 = {
                ...baseLayer3,
                formationsStatus: linkedCount > 0 ? 'AUTHORITY_ACTIVE_LINKED_UNITS' : 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS',
                releasedFormationCount: linkedCount,
            };
            for (const p of [
                ['fourLayerIsolation', 'layer3FormationsAndTemporal'],
                ['wave5ControlledSynthesis', 'fourLayerIsolation', 'layer3FormationsAndTemporal'],
                ['wholeChart', 'fourLayerIsolation', 'layer3FormationsAndTemporal'],
                ['wholeChart', 'wave5ControlledSynthesis', 'fourLayerIsolation', 'layer3FormationsAndTemporal'],
            ]) out = mutateAt(out, p, nextLayer3);
        }
        return out;
    };

    const baseLinkage = authFull.wave5ControlledSynthesis.formationLinkage;
    const realServedUnitId = authFull.wholeChart.evidenceIndex[0]?.unitId;
    assert.ok(realServedUnitId, 'baseline chart must have at least one served unit');

    // 0. Exact F09 repro: readiness wrapper with served unit + fake_formation_xyz / FD-NONEXISTENT-999
    //    + invented 64-hex digest + identical copies + structuralEvaluationStatus: 'NOT_EVALUABLE' -> MUST FAIL CLOSED
    const f09ReproLinkage = {
        ...baseLinkage,
        status: 'ACTIVE_LINKED',
        structuralEvaluationStatus: 'NOT_EVALUABLE',
        releasedFormationIds: ['fake_formation_xyz'],
        citedUnitIds: [realServedUnitId],
        linkedFormations: [{
            formationId: 'fake_formation_xyz',
            definitionId: 'FD-NONEXISTENT-999',
            contentDigest: 'a'.repeat(64),
            citedUnitIds: [realServedUnitId],
            sourceAttribution: 'FORGED',
            unsourcedProseAllowed: false,
        }],
    };
    const f09ReproWrapper = {
        wave5ControlledSynthesis: {
            ...authFull.wave5ControlledSynthesis,
            formationLinkage: f09ReproLinkage,
            sections: {
                ...authFull.wave5ControlledSynthesis.sections,
                formationLinkage: f09ReproLinkage,
            },
        },
    };
    assert.equal(hasConsistentM6SynthesisGovernance(f09ReproWrapper, liveAuthority, true), false);
    const f09ReadinessFallback = buildControlledM6SynthesisReadiness(f09ReproWrapper, { authority: liveAuthority });
    assert.equal(f09ReadinessFallback.formationLinkage.status, 'INACTIVE_PENDING_D2_AND_RELEASE');
    assert.deepEqual(f09ReadinessFallback.formationLinkage.linkedFormations, []);

    // 1. citedUnitIds not present in served data (INACTIVE_PENDING_D2_AND_RELEASE)
    const inactiveWithUnserved = setAllControlled(authFull, {
        ...baseLinkage,
        citedUnitIds: ['P2:unserved_phantom:menh:999'],
    });
    assert.equal(hasConsistentM6SynthesisGovernance(inactiveWithUnserved, liveAuthority), false);

    // 2. ACTIVE_LINKED with non-existent formationId and missing contentDigest
    const forgedMissingDigest = setAllControlled(authFull, {
        ...baseLinkage,
        status: 'ACTIVE_LINKED',
        releasedFormationIds: ['fake_formation_xyz'],
        citedUnitIds: [realServedUnitId],
        linkedFormations: [{
            formationId: 'fake_formation_xyz',
            definitionId: null,
            citedUnitIds: [realServedUnitId],
            sourceAttribution: 'FORGED',
            unsourcedProseAllowed: false,
        }],
    });
    assert.equal(hasConsistentM6SynthesisGovernance(forgedMissingDigest, liveAuthority), false);

    // 3. ACTIVE_LINKED with valid 64-hex digest + served unitId, but non-existent formationId (not APPLIES in wholeChart.formationLinkage.items)
    const forgedUnknownFormation = setAllControlled(authFull, {
        ...baseLinkage,
        status: 'ACTIVE_LINKED',
        releasedFormationIds: ['fake_formation_xyz'],
        citedUnitIds: [realServedUnitId],
        linkedFormations: [{
            formationId: 'fake_formation_xyz',
            definitionId: 'FD-NONEXISTENT-999',
            contentDigest: 'a'.repeat(64),
            citedUnitIds: [realServedUnitId],
            sourceAttribution: 'FORGED',
            unsourcedProseAllowed: false,
        }],
    });
    assert.equal(hasConsistentM6SynthesisGovernance(forgedUnknownFormation, liveAuthority), false);

    // 4. SEC-01 negative control: fabricating APPLIES (FD-P3-28) on a non-matching chart (1990-06-15 10h) MUST fail closed.
    const fabricatedAppliesOnNonMatchingChart = mutateAt(
        mutateAt(authFull, ['wholeChart', 'formationLinkage', 'status'], 'EVALUATED'),
        ['wholeChart', 'formationLinkage', 'items'],
        [{
            definitionId: 'FD-P3-28',
            formationId: 'combo_28',
            name: 'Phiếm Thủy Đào Hoa',
            usage: 'source_bound',
            status: 'APPLIES',
            anchors: ['menh'],
            matchedAnchors: ['menh'],
            reasonCodes: [],
            structureOnly: true,
            interpretationAllowed: false,
            interpretation: null,
        }],
    );
    const fabricatedLinkedOnNonMatching = setAllControlled(fabricatedAppliesOnNonMatchingChart, {
        ...baseLinkage,
        status: 'ACTIVE_LINKED',
        structuralEvaluationStatus: 'EVALUATED',
        releasedFormationIds: ['combo_28'],
        citedUnitIds: [realServedUnitId],
        linkedFormations: [{
            formationId: 'combo_28',
            definitionId: 'FD-P3-28',
            contentDigest: trustedDigest,
            citedUnitIds: [realServedUnitId],
            sourceAttribution: trustedAttribution,
            unsourcedProseAllowed: false,
        }],
    });
    assert.equal(hasConsistentM6SynthesisGovernance(fabricatedLinkedOnNonMatching, liveAuthority), false);
    // SEC-01b negative control: swapping synthesis.input to a matching birth date on a non-matching DTO still fails closed.
    const swappedInputOnNonMatching = { ...fabricatedLinkedOnNonMatching, input: { day: 15, month: 9, year: 1962, hour: 18, gender: 1 } };
    assert.equal(hasConsistentM6SynthesisGovernance(swappedInputOnNonMatching, liveAuthority), false);

    // 4a. Trusted positive fixture on a REAL FD-P3-28 positive chart (1962-09-15 18h, where FD-P3-28 genuinely APPLIES)
    //     -> passes on FULL DTO, fails closed on !full readiness wrapper.
    const fd28PosBirth = { day: 15, month: 9, year: 1962, hour: 18, gender: 1 };
    const fd28PosSyn = buildM6EvidenceBridgeSync(fd28PosBirth, {
        formationEvaluator: (ch) => evaluateTrustedReleasedFormationsOnChart(ch, ['FD-P3-28']),
    }).releasedEditorialEnvelope.releasedSynthesis;
    assert.ok(
        fd28PosSyn.wholeChart.formationLinkage.items.some((it) => it.definitionId === 'FD-P3-28' && it.status === 'APPLIES'),
        '1962-09-15 18h must genuinely evaluate FD-P3-28 as APPLIES',
    );
    const fd28ServedUnitId = fd28PosSyn.wholeChart.evidenceIndex[0]?.unitId;
    assert.ok(fd28ServedUnitId, 'FD-P3-28 positive chart must have at least one served unit');
    const fd28BaseLinkage = fd28PosSyn.wave5ControlledSynthesis.formationLinkage;
    const withTrustedAppliedFormation = fd28PosSyn;
    const trustedLinkedPayload = {
        ...fd28BaseLinkage,
        status: 'ACTIVE_LINKED',
        structuralEvaluationStatus: 'EVALUATED',
        releasedFormationIds: ['combo_28'],
        citedUnitIds: [fd28ServedUnitId],
        linkedFormations: [{
            formationId: 'combo_28',
            definitionId: 'FD-P3-28',
            contentDigest: trustedDigest,
            citedUnitIds: [fd28ServedUnitId],
            sourceAttribution: trustedAttribution,
            unsourcedProseAllowed: false,
        }],
    };
    const validLinkedFull = setAllControlled(withTrustedAppliedFormation, trustedLinkedPayload);
    assert.equal(hasConsistentM6SynthesisGovernance(validLinkedFull, liveAuthority), true);
    const readyFromFull = buildControlledM6SynthesisReadiness(validLinkedFull, { authority: liveAuthority });
    assert.equal(readyFromFull.formationLinkage.status, 'ACTIVE_LINKED');
    assert.deepEqual(readyFromFull.formationLinkage.releasedFormationIds, ['combo_28']);

    // SEC-06 negative control: non-enumerable data property on linkedFormations[0] fails closed.
    const nonEnumItem = { ...trustedLinkedPayload.linkedFormations[0] };
    Object.defineProperty(nonEnumItem, 'sourceAttribution', { value: trustedAttribution, enumerable: false, configurable: true });
    const nonEnumLinkedFull = setAllControlled(withTrustedAppliedFormation, {
        ...trustedLinkedPayload,
        linkedFormations: [nonEnumItem],
    });
    assert.equal(hasConsistentM6SynthesisGovernance(nonEnumLinkedFull, liveAuthority), false);

    // SEC-02: canonical catalog & trusted definitions lookup are frozen null-prototype objects (not mutable Maps).
    assert.equal(Object.isFrozen(getReleasedP3FormationCatalog()), true);
    assert.equal(Object.getPrototypeOf(getReleasedP3FormationCatalog()), null);

    // 4b. Readiness wrapper (!full) carrying ACTIVE_LINKED even for a REAL released P3 formation MUST fail closed
    //     because a wrapper lacks wholeChart.formationLinkage.items structural APPLIES proof.
    const wrapperWithRealFormation = { wave5ControlledSynthesis: validLinkedFull.wave5ControlledSynthesis };
    assert.equal(hasConsistentM6SynthesisGovernance(wrapperWithRealFormation, liveAuthority, true), false);
    const wrapperFallback = buildControlledM6SynthesisReadiness(wrapperWithRealFormation, { authority: liveAuthority });
    assert.equal(wrapperFallback.formationLinkage.status, 'INACTIVE_PENDING_D2_AND_RELEASE');
    assert.deepEqual(wrapperFallback.formationLinkage.releasedFormationIds, []);

    // 4c. Fabricated APPLIES records with unknown definition, invented 64-hex digest, mismatched attribution,
    //     withheld P3 formation, or unserved citedUnitId MUST fail closed on BOTH producer and all consumers.
    const fullD2Keys = [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT];
    const trustedStructural = {
        status: 'EVALUATED',
        items: [{ definitionId: 'FD-P3-28', formationId: 'combo_28', status: 'APPLIES' }],
        d2Authority: baseLinkage.d2Authority,
    };
    const evidenceIdx = [{ unitId: realServedUnitId }];
    const validCandidate = {
        formationId: 'combo_28',
        definitionId: 'FD-P3-28',
        contentDigest: trustedDigest,
        sourceAttribution: trustedAttribution,
        citedUnitIds: [realServedUnitId],
        publication: 'released',
    };
    // Producer positive check
    const producedValid = buildControlledFormationLinkage(trustedStructural, fullD2Keys, evidenceIdx, [validCandidate]);
    assert.equal(producedValid.status, 'ACTIVE_LINKED');
    assert.deepEqual(producedValid.releasedFormationIds, ['combo_28']);
    // Producer negative checks
    const producerRejectCases = [
        ['NOT_EVALUABLE structural status', { ...trustedStructural, status: 'NOT_EVALUABLE' }, [validCandidate]],
        ['empty appliedDefinitions (no APPLIES items)', { ...trustedStructural, items: [] }, [validCandidate]],
        ['unknown definitionId FD-TEST-1', { ...trustedStructural, items: [{ definitionId: 'FD-TEST-1', formationId: 'form_test_1', status: 'APPLIES' }] }, [{ ...validCandidate, definitionId: 'FD-TEST-1', formationId: 'form_test_1' }]],
        ['invented 64-hex digest', trustedStructural, [{ ...validCandidate, contentDigest: 'b'.repeat(64) }]],
        ['mismatched sourceAttribution', trustedStructural, [{ ...validCandidate, sourceAttribution: 'RELEASED_FORMATION_RECORD' }]],
        ['missing publication field', trustedStructural, [{ formationId: 'combo_28', definitionId: 'FD-P3-28', contentDigest: trustedDigest, sourceAttribution: trustedAttribution, citedUnitIds: [realServedUnitId] }]],
        ['withheld P3 formation (W3-PURE-06-DINGFU-03)', { ...trustedStructural, items: [{ definitionId: 'W3-PURE-06-DINGFU-03', formationId: 'dingfu-03', status: 'APPLIES' }] }, [{ ...validCandidate, definitionId: 'W3-PURE-06-DINGFU-03', formationId: 'dingfu-03' }]],
        ['unserved citedUnitId', trustedStructural, [{ ...validCandidate, citedUnitIds: ['P2:unserved_phantom:menh:999'] }]],
    ];
    for (const [label, structInput, candidates] of producerRejectCases) {
        const res = buildControlledFormationLinkage(structInput, fullD2Keys, evidenceIdx, candidates);
        assert.equal(res.status, 'INACTIVE_PENDING_D2_AND_RELEASE', `producer must fail closed: ${label}`);
        assert.deepEqual(res.linkedFormations, [], `producer linkedFormations must be empty: ${label}`);
        assert.deepEqual(res.releasedFormationIds, [], `producer releasedFormationIds must be empty: ${label}`);
        assert.deepEqual(res.citedUnitIds, [], `producer citedUnitIds must be empty: ${label}`);
    }

    // Consumer negative checks across hasConsistentM6SynthesisGovernance, readiness, sync/async bridge, and verifyM6EnvelopeIsolation
    const forgedSyntheticApplied = mutateAt(
        mutateAt(authFull, ['wholeChart', 'formationLinkage', 'status'], 'EVALUATED'),
        ['wholeChart', 'formationLinkage', 'items'],
        [{
            definitionId: 'FD-TEST-1',
            formationId: 'form_test_1',
            name: 'Test',
            usage: 'source_bound',
            status: 'APPLIES',
            anchors: ['menh'],
            matchedAnchors: ['menh'],
            reasonCodes: [],
            structureOnly: true,
            interpretationAllowed: false,
            interpretation: null,
        }],
    );
    const consumerRejectCases = [
        ['unknown definition FD-TEST-1 with invented digest', setAllControlled(forgedSyntheticApplied, {
            ...trustedLinkedPayload,
            releasedFormationIds: ['form_test_1'],
            linkedFormations: [{
                formationId: 'form_test_1',
                definitionId: 'FD-TEST-1',
                contentDigest: 'b'.repeat(64),
                citedUnitIds: [realServedUnitId],
                sourceAttribution: 'RELEASED_FORMATION_RECORD',
                unsourcedProseAllowed: false,
            }],
        })],
        ['invented 64-hex digest on real FD-P3-28', setAllControlled(withTrustedAppliedFormation, {
            ...trustedLinkedPayload,
            linkedFormations: [{ ...trustedLinkedPayload.linkedFormations[0], contentDigest: 'b'.repeat(64) }],
        })],
        ['mismatched sourceAttribution on real FD-P3-28', setAllControlled(withTrustedAppliedFormation, {
            ...trustedLinkedPayload,
            linkedFormations: [{ ...trustedLinkedPayload.linkedFormations[0], sourceAttribution: 'RELEASED_FORMATION_RECORD' }],
        })],
        ['unserved citedUnitId on real FD-P3-28', setAllControlled(withTrustedAppliedFormation, {
            ...trustedLinkedPayload,
            citedUnitIds: ['P2:unserved_phantom:menh:999'],
            linkedFormations: [{ ...trustedLinkedPayload.linkedFormations[0], citedUnitIds: ['P2:unserved_phantom:menh:999'] }],
        })],
        ['structuralEvaluationStatus NOT_EVALUABLE with ACTIVE_LINKED', setAllControlled(
            mutateAt(withTrustedAppliedFormation, ['wholeChart', 'formationLinkage', 'status'], 'NOT_EVALUABLE'),
            { ...trustedLinkedPayload, structuralEvaluationStatus: 'NOT_EVALUABLE' },
        )],
    ];
    for (const [label, forgedFull] of consumerRejectCases) {
        assert.equal(hasConsistentM6SynthesisGovernance(forgedFull, liveAuthority), false, `consumer must reject: ${label}`);
        const ready = buildControlledM6SynthesisReadiness(forgedFull, { authority: liveAuthority });
        assert.equal(ready.formationLinkage.status, 'INACTIVE_PENDING_D2_AND_RELEASE', `readiness must fail closed: ${label}`);
        const syncBridge = buildM6EvidenceBridgeSync(M6_GOVERNANCE_BIRTH, { releasedSynthesis: forgedFull });
        assert.equal(syncBridge.ok, false, `sync bridge must reject: ${label}`);
        assert.equal(syncBridge.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED', `sync bridge reason: ${label}`);
        const asyncBridge = await buildM6EvidenceBridge(M6_GOVERNANCE_BIRTH, { releasedSynthesis: forgedFull });
        assert.equal(asyncBridge.ok, false, `async bridge must reject: ${label}`);
        assert.equal(asyncBridge.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED', `async bridge reason: ${label}`);
        const tamperedOuter = mutateAt(genuineM6Bridge(), ['releasedEditorialEnvelope', 'releasedSynthesis'], forgedFull);
        const iso = verifyM6EnvelopeIsolation(tamperedOuter);
        assert.equal(iso.valid, false, `envelope isolation must reject: ${label}`);
        assert.ok(iso.violations.includes('INCONSISTENT_M6_SYNTHESIS_GOVERNANCE'), `envelope isolation violation: ${label}`);
    }

    // 5. Two copies of formationLinkage with different statuses -> rejected on both readiness wrapper and full DTO
    const mismatchedWrapper = mutateAt(
        { wave5ControlledSynthesis: validLinkedFull.wave5ControlledSynthesis },
        ['wave5ControlledSynthesis', 'sections', 'formationLinkage'],
        baseLinkage,
    );
    assert.equal(hasConsistentM6SynthesisGovernance(mismatchedWrapper, liveAuthority, true), false);
    const mismatchedFull = mutateAt(validLinkedFull, ['wholeChart', 'sections', 'formationLinkage'], baseLinkage);
    assert.equal(hasConsistentM6SynthesisGovernance(mismatchedFull, liveAuthority), false);

    // 6. R-F09-01: smuggling extra interpretation/publication/prose fields on linkedFormations[0] fails closed
    const smuggledLinkedItem = setAllControlled(withTrustedAppliedFormation, {
        ...trustedLinkedPayload,
        linkedFormations: [{ ...trustedLinkedPayload.linkedFormations[0], interpretation: 'forged prose', publication: 'RELEASED' }],
    });
    assert.equal(hasConsistentM6SynthesisGovernance(smuggledLinkedItem, liveAuthority), false);
    assert.equal(hasConsistentM6SynthesisGovernance({ wave5ControlledSynthesis: smuggledLinkedItem.wave5ControlledSynthesis }, liveAuthority, true), false);
});

test('F6.1-3 & F6.1-5: W3-PURE-* released formations evaluate cleanly and pass M6 governance; multiLevelSynthesisV26 classifies OD-MAJ-DERIVED-01 as derived_rule and checks DK.D5_1A', () => {
    const liveAuthority = getCachedPublishedDomainAuthority();
    // 1. F6.1-3: Real W3-PURE-02-PATTERNS-20 (Xương Khúc Giáp Mệnh) positive chart: 1984-11-15 h=8
    const w1PosBirth = { day: 15, month: 11, year: 1984, hour: 8, gender: 1 };
    const w1Catalog = getReleasedP3FormationCatalog();
    const w1Trusted = w1Catalog['W3-PURE-02-PATTERNS-20'];
    assert.ok(w1Trusted, 'W3-PURE-02-PATTERNS-20 must exist in released P3 catalog');

    const w1Syn = buildM6EvidenceBridgeSync(w1PosBirth, {
        formationEvaluator: getCachedFormationEvaluator(),
    }).releasedEditorialEnvelope.releasedSynthesis;
    assert.equal(w1Syn.wholeChart.formationLinkage.status, 'EVALUATED');
    const releasedDefIds = Object.keys(w1Catalog);
    assert.equal(releasedDefIds.length, 26, 'All 26 distinct released P3 formation definitions must be in catalog');
    assert.equal(Object.keys(getReleasedP3FormationUnitsCatalog()).length, 29, 'All 29 released P3 formation units must be in unit catalog');
    for (const defId of releasedDefIds) {
        assert.ok(
            w1Syn.wholeChart.formationLinkage.items.some((it) => it.definitionId === defId),
            `getCachedFormationEvaluator must include released P3 formation ${defId}`,
        );
    }
    assert.ok(
        w1Syn.wholeChart.formationLinkage.items.some((it) => it.definitionId === 'W3-PURE-02-PATTERNS-20' && it.status === 'APPLIES'),
        '1984-11-15 h=8 must genuinely evaluate W3-PURE-02-PATTERNS-20 as APPLIES',
    );
    const directW1Eval = evaluateTrustedReleasedFormationsOnChart(
        normalizedChartCastOf({ ...w1PosBirth, name: '' }).chart,
        ['W3-PURE-02-PATTERNS-20'],
    );
    assert.equal(directW1Eval.status, 'EVALUATED');
    assert.equal(directW1Eval.results[0].status, 'APPLIES');

    const w1ServedUnitId = w1Syn.wholeChart.evidenceIndex[0]?.unitId;
    assert.ok(w1ServedUnitId);
    const w1Linked = {
        ...w1Syn.wave5ControlledSynthesis.formationLinkage,
        status: 'ACTIVE_LINKED',
        structuralEvaluationStatus: 'EVALUATED',
        releasedFormationIds: [w1Trusted.formationId],
        citedUnitIds: [w1ServedUnitId],
        linkedFormations: [{
            formationId: w1Trusted.formationId,
            definitionId: w1Trusted.definitionId,
            contentDigest: w1Trusted.contentDigest,
            citedUnitIds: [w1ServedUnitId],
            sourceAttribution: w1Trusted.sourceAttribution,
            unsourcedProseAllowed: false,
        }],
    };
    const w1LinkedFull = structuredClone(w1Syn);
    w1LinkedFull.wave5ControlledSynthesis.formationLinkage = structuredClone(w1Linked);
    w1LinkedFull.wave5ControlledSynthesis.sections.formationLinkage = structuredClone(w1Linked);
    w1LinkedFull.wholeChart.wave5ControlledSynthesis.formationLinkage = structuredClone(w1Linked);
    w1LinkedFull.wholeChart.wave5ControlledSynthesis.sections.formationLinkage = structuredClone(w1Linked);
    w1LinkedFull.sections.formationLinkage = structuredClone(w1Linked);
    w1LinkedFull.wholeChart.sections.formationLinkage = structuredClone(w1Linked);
    for (const iso of [
        w1LinkedFull.fourLayerIsolation,
        w1LinkedFull.wave5ControlledSynthesis.fourLayerIsolation,
        w1LinkedFull.wholeChart.fourLayerIsolation,
        w1LinkedFull.wholeChart.wave5ControlledSynthesis.fourLayerIsolation,
    ]) {
        iso.layer3FormationsAndTemporal.formationsStatus = 'AUTHORITY_ACTIVE_LINKED_UNITS';
        iso.layer3FormationsAndTemporal.releasedFormationCount = w1Linked.linkedFormations.length;
    }
    assert.equal(hasConsistentM6SynthesisGovernance(w1LinkedFull, liveAuthority), true, 'W3-PURE-02-PATTERNS-20 ACTIVE_LINKED must pass M6 governance');

    const w1BadStatus = structuredClone(w1LinkedFull);
    for (const iso of [
        w1BadStatus.fourLayerIsolation,
        w1BadStatus.wave5ControlledSynthesis.fourLayerIsolation,
        w1BadStatus.wholeChart.fourLayerIsolation,
        w1BadStatus.wholeChart.wave5ControlledSynthesis.fourLayerIsolation,
    ]) {
        iso.layer3FormationsAndTemporal.formationsStatus = 'AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS';
    }
    assert.equal(hasConsistentM6SynthesisGovernance(w1BadStatus, liveAuthority), false, 'mismatched AUTHORITY_ACTIVE_ZERO_RELEASED_UNITS must fail M6 governance');

    const w1BadCount = structuredClone(w1LinkedFull);
    for (const iso of [
        w1BadCount.fourLayerIsolation,
        w1BadCount.wave5ControlledSynthesis.fourLayerIsolation,
        w1BadCount.wholeChart.fourLayerIsolation,
        w1BadCount.wholeChart.wave5ControlledSynthesis.fourLayerIsolation,
    ]) {
        iso.layer3FormationsAndTemporal.releasedFormationCount = 0;
    }
    assert.equal(hasConsistentM6SynthesisGovernance(w1BadCount, liveAuthority), false, 'mismatched releasedFormationCount=0 must fail M6 governance');

    // 2. F6.1-5: multiLevelSynthesisV26 recognizes DK.D5_1A and classifies thien_luong|tat_ach as derived_rule
    let thienLuongTatAchBirth = null;
    for (let d = 1; d <= 28 && !thienLuongTatAchBirth; d += 1) {
        for (let h = 0; h <= 22 && !thienLuongTatAchBirth; h += 2) {
            const candidate = { day: d, month: 6, year: 1990, hour: h, gender: 1 };
            const ch = normalizedChartCastOf({ ...candidate, name: '' }).chart;
            const tatAch = ch.palaces.find((p) => p.functionId === 'tat_ach');
            if (tatAch?.stars?.some((s) => s.starId === 'thien_luong')) {
                thienLuongTatAchBirth = candidate;
            }
        }
    }
    assert.ok(thienLuongTatAchBirth, 'must find a real chart with thien_luong at tat_ach');
    const mlRes = evaluateTenLevelControlledSynthesis(thienLuongTatAchBirth, { authority: liveAuthority, includeV3SelectionEvaluation: true });
    assert.equal(mlRes.ok, true);
    assert.equal(mlRes.authorityStatus.d5ActiveInV2, true, 'd5ActiveInV2 must resolve via DK.D5_1A');
    assert.equal(mlRes.authorityStatus.d51aActiveInV2, true);
    assert.equal(mlRes.authorityStatus.d5S2BorrowingAdopted, false);
    assert.equal(mlRes.authorityStatus.d5MenhStructActiveInV2, true);
    assert.equal(mlRes.levels.L3_MAJOR_STAR_HOST_RELATIONSHIP.d5AuthorityState, 'D5_1A_ACTIVE_S2_NOT_ADOPTED');
    const mlClosed = evaluateTenLevelControlledSynthesis(thienLuongTatAchBirth, {});
    assert.equal(mlClosed.ok, true);
    assert.equal(mlClosed.authorityStatus.d51aActiveInV2, false);
    assert.equal(mlClosed.levels.L3_MAJOR_STAR_HOST_RELATIONSHIP.d5AuthorityState, 'D5_NOT_ADOPTED');
    const tlStar = mlRes.levels.L1_INDIVIDUAL_STAR.perPalace.tat_ach.stars.find((s) => s.starId === 'thien_luong');
    assert.ok(tlStar);
    assert.equal(tlStar.ruleBasis, 'derived_rule', 'thien_luong|tat_ach (OD-MAJ-DERIVED-01) must emit derived_rule');
});

test('F-2: hasConsistentM6SynthesisGovernance, readiness, and both M6 bridges reject spoofed palaceDayNight.ct13Extension fields under closed runtime', async () => {
    const closedSyn = buildReleasedChartSynthesis(M6_GOVERNANCE_BIRTH, {
        activeDecisions: [],
        authority: null,
    });
    assert.equal(closedSyn.ok, true);
    assert.equal(hasConsistentM6SynthesisGovernance(closedSyn, null), true);
    assert.deepEqual(buildControlledM6SynthesisReadiness(closedSyn, { authority: null }), closedSyn.wave5ControlledSynthesis);

    const tamperCases = [
        ['spoofed ct13Extension.status ACTIVE under closed runtime', (d) => { d.wholeChart.domain.brightness.palaceDayNight.ct13Extension.status = 'ACTIVE'; }],
        ['tampered ct13Extension.decision', (d) => { d.wholeChart.domain.brightness.palaceDayNight.ct13Extension.decision = 'MDC-CT13/1#FORGED'; }],
        ['tampered ct13Extension.requires', (d) => { d.wholeChart.domain.brightness.palaceDayNight.ct13Extension.requires = [DK.P2_BR]; }],
        ['tampered ct13Extension.scope', (d) => { d.wholeChart.domain.brightness.palaceDayNight.ct13Extension.scope = ['menh']; }],
        ['tampered ct13Extension.stars', (d) => { d.wholeChart.domain.brightness.palaceDayNight.ct13Extension.stars = ['tu_vi']; }],
        ['missing ct13Extension', (d) => { delete d.wholeChart.domain.brightness.palaceDayNight.ct13Extension; }],
    ];
    for (const [label, mutate] of tamperCases) {
        const spoofed = structuredClone(closedSyn);
        mutate(spoofed);
        assert.equal(hasConsistentM6SynthesisGovernance(spoofed, null), false, `governance must reject: ${label}`);
        const ready = buildControlledM6SynthesisReadiness(spoofed, { authority: null });
        assert.equal(ready.d4ContractBoundary.status, 'NOT_ADOPTED', `readiness must fail closed: ${label}`);
        assert.equal(ready.fourLayerIsolation.layer1NatalFoundation.menhAvailable, false, `readiness must refuse untrusted DTO cache: ${label}`);
        const syncBridge = buildM6EvidenceBridgeSync(M6_GOVERNANCE_BIRTH, { releasedSynthesis: spoofed });
        assert.equal(syncBridge.ok, false, `sync bridge must reject: ${label}`);
        assert.equal(syncBridge.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED', `sync bridge reason: ${label}`);
        const asyncBridge = await buildM6EvidenceBridge(M6_GOVERNANCE_BIRTH, { releasedSynthesis: spoofed });
        assert.equal(asyncBridge.ok, false, `async bridge must reject: ${label}`);
        assert.equal(asyncBridge.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED', `async bridge reason: ${label}`);
    }
});

test('Security F-01: sparse arrays with named enumerable keys fail closed in plainSnapshot and M6 bridge scanners', async () => {
    const sparseNamed1 = [];
    sparseNamed1.length = 1;
    sparseNamed1.multiPlateObservation = { leaked: true };

    const sparseNamed2 = [];
    sparseNamed2.length = 2;
    sparseNamed2[1] = 'x';
    sparseNamed2.extraKey = 'injected';

    for (const badArr of [sparseNamed1, sparseNamed2]) {
        assert.equal(snapshotData(badArr).ok, false, 'snapshotData must reject sparse array with named key');
        assert.equal(snapshotData({ arr: badArr }).ok, false, 'snapshotData must reject nested sparse array with named key');
        assert.equal(isBoundedPlainEnvelope({ arr: badArr }), false, 'isBoundedPlainEnvelope must reject sparse array with named key');
    }

    const baseSyn = structuredClone(buildReleasedChartSynthesis(M6_GOVERNANCE_BIRTH, { activeDecisions: [], authority: null }));
    baseSyn.wholeChart.domain.activeDecisions = sparseNamed1;
    const syncRefusal = buildM6EvidenceBridgeSync(M6_GOVERNANCE_BIRTH, { releasedSynthesis: baseSyn });
    assert.equal(syncRefusal.ok, false);
    assert.equal(syncRefusal.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
    const asyncRefusal = await buildM6EvidenceBridge(M6_GOVERNANCE_BIRTH, { releasedSynthesis: baseSyn });
    assert.equal(asyncRefusal.ok, false);
    assert.equal(asyncRefusal.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');

    const badReport = structuredClone(genuineM6Bridge());
    badReport.releasedEditorialEnvelope.releasedSynthesis.wholeChart.evidenceIndex = sparseNamed1;
    const iso = verifyM6EnvelopeIsolation(badReport);
    assert.equal(iso.valid, false);
    assert.ok(iso.violations.includes('INVALID_BRIDGE_REPORT_OBJECT'));
});

test('Security F-02 & F-03: nonTuTucScopes tampering and extra public claims on wc.domain sub-nodes fail closed', async () => {
    const liveAuthority = getCachedPublishedDomainAuthority();
    const validSyn = structuredClone(genuineM6Bridge().releasedEditorialEnvelope.releasedSynthesis);
    assert.equal(hasConsistentM6SynthesisGovernance(validSyn, liveAuthority), true);

    const f02Cases = [
        ['nonTuTucScopes.menh publication RELEASED', (d) => { d.vcdStructuralEvidence.nonTuTucScopes.menh.publication = 'RELEASED'; }],
        ['nonTuTucScopes.menh status BORROWING_CONTEXT_ONLY', (d) => { d.vcdStructuralEvidence.nonTuTucScopes.menh.status = 'BORROWING_CONTEXT_ONLY'; }],
        ['nonTuTucScopes.menh borrowedMainStarIds non-empty', (d) => { d.vcdStructuralEvidence.nonTuTucScopes.menh.borrowedMainStarIds = ['tu_vi']; }],
        ['nonTuTucScopes.menh borrowedUnitIds non-empty', (d) => { d.vcdStructuralEvidence.nonTuTucScopes.menh.borrowedUnitIds = ['V3-FAKE']; }],
        ['nonTuTucScopes.menh borrowedStarsMutateOccupancy true', (d) => { d.vcdStructuralEvidence.nonTuTucScopes.menh.borrowedStarsMutateOccupancy = true; }],
        ['nonTuTucScopes.menh extra interpretationAllowed true', (d) => { d.vcdStructuralEvidence.nonTuTucScopes.menh.interpretationAllowed = true; }],
        ['nonTuTucScopes missing menh', (d) => { delete d.vcdStructuralEvidence.nonTuTucScopes.menh; }],
        ['wholeChart nonTuTucScopes.quan_loc tampered', (d) => { d.wholeChart.vcdStructuralEvidence.nonTuTucScopes.quan_loc.status = 'BORROWING_CONTEXT_ONLY'; }],
    ];
    for (const [label, mutate] of f02Cases) {
        const mutated = structuredClone(validSyn);
        mutate(mutated);
        assert.equal(hasConsistentM6SynthesisGovernance(mutated, liveAuthority), false, `F-02 governance must reject: ${label}`);
        const ready = buildControlledM6SynthesisReadiness(mutated, { authority: liveAuthority });
        assert.equal(ready.fourLayerIsolation.layer1NatalFoundation.menhAvailable, false, `F-02 readiness must refuse: ${label}`);
        const syncB = buildM6EvidenceBridgeSync(M6_GOVERNANCE_BIRTH, { releasedSynthesis: mutated });
        assert.equal(syncB.ok, false, `F-02 sync bridge must reject: ${label}`);
        assert.equal(syncB.reasonCode, 'RELEASED_SYNTHESIS_ISOLATION_FAILED');
    }

    const f03Targets = [
        ['domain', (d) => d.wholeChart.domain],
        ['domain.d4', (d) => d.wholeChart.domain.d4],
        ['domain.d5', (d) => d.wholeChart.domain.d5],
        ['domain.d7', (d) => d.wholeChart.domain.d7],
        ['domain.supporting', (d) => d.wholeChart.domain.supporting],
        ['domain.brightness', (d) => d.wholeChart.domain.brightness],
        ['domain.brightness.palaceDayNight', (d) => d.wholeChart.domain.brightness.palaceDayNight],
        ['domain.brightness.palaceDayNight.ct13Extension', (d) => d.wholeChart.domain.brightness.palaceDayNight.ct13Extension],
    ];
    for (const [label, pick] of f03Targets) {
        for (const [prop, val] of [['publication', 'RELEASED'], ['interpretationAllowed', true]]) {
            const mutated = structuredClone(validSyn);
            pick(mutated)[prop] = val;
            assert.equal(hasConsistentM6SynthesisGovernance(mutated, liveAuthority), false, `F-03 must reject ${label}.${prop}=${val}`);
        }
    }
});

test('Security F-04 & F-05: verifyM6EnvelopeIsolation checks m6Evidence locks & mirrors; multiLevelSynthesisV26 cannot downgrade calendarCertainty', () => {
    const cleanClone = structuredClone(genuineM6Bridge());
    assert.equal(verifyM6EnvelopeIsolation(cleanClone).valid, true, 'cloned genuine bridge report must stay valid');

    const m6EvidenceCases = [
        ['m6Evidence.publication RELEASED', (r) => { r.releasedEditorialEnvelope.m6Evidence.publication = 'RELEASED'; }],
        ['m6Evidence.interpretationAllowed true', (r) => { r.releasedEditorialEnvelope.m6Evidence.interpretationAllowed = true; }],
        ['m6Evidence missing', (r) => { delete r.releasedEditorialEnvelope.m6Evidence; }],
    ];
    for (const [label, mutate] of m6EvidenceCases) {
        const tampered = structuredClone(cleanClone);
        mutate(tampered);
        const iso = verifyM6EnvelopeIsolation(tampered);
        assert.equal(iso.valid, false, `F-04 must reject: ${label}`);
        assert.ok(iso.violations.includes('RELEASED_ENVELOPE_M6_EVIDENCE_GOVERNANCE_BREACH'), `F-04 violation tag: ${label}`);
    }

    const mirrorCases = [
        ['evidenceIndex', (r) => { r.releasedEditorialEnvelope.evidenceIndex = []; }],
        ['menhThanCuc', (r) => { r.releasedEditorialEnvelope.menhThanCuc = { tampered: true }; }],
        ['phucTaiQuan', (r) => { r.releasedEditorialEnvelope.phucTaiQuan = { tampered: true }; }],
        ['tamPhuongTuChinh', (r) => { r.releasedEditorialEnvelope.tamPhuongTuChinh = { tampered: true }; }],
        ['countervailing', (r) => { r.releasedEditorialEnvelope.countervailing = []; }],
        ['attributionSummary', (r) => { r.releasedEditorialEnvelope.attributionSummary = { tampered: true }; }],
        ['synthesisDigest', (r) => { r.releasedEditorialEnvelope.synthesisDigest = '0'.repeat(64); }],
    ];
    for (const [label, mutate] of mirrorCases) {
        const tampered = structuredClone(cleanClone);
        mutate(tampered);
        const iso = verifyM6EnvelopeIsolation(tampered);
        assert.equal(iso.valid, false, `F-04 mirror mismatch must fail: ${label}`);
        assert.ok(iso.violations.includes('RELEASED_ENVELOPE_MIRROR_MISMATCH'), `F-04 mirror violation tag: ${label}`);
    }

    // F-05: cannot downgrade non-COMPUTED chart certainty or boundary-uncertain birthInput to COMPUTED
    const baseChart = structuredClone(normalizedChartCastOf({ ...M6_GOVERNANCE_BIRTH, name: '' }).chart);
    baseChart.calendar = { ...(baseChart.calendar ?? {}), certainty: 'BOUNDARY_UNCERTAIN' };
    const downgradedChartRes = evaluateSixPairedAxesV26(baseChart, { calendarCertainty: 'COMPUTED' });
    assert.equal(downgradedChartRes.ok, true);
    assert.equal(downgradedChartRes.calendarCertainty, 'BOUNDARY_UNCERTAIN', 'must not downgrade chart BOUNDARY_UNCERTAIN to COMPUTED');

    // Boundary birth date from canonical B3 lunarYearUncertain table (cannot downgrade to COMPUTED)
    const [uYear, uMonth, uDay] = b3LunarYearUncertainDates()[0].split('-').map(Number);
    const boundaryBirth = { day: uDay, month: uMonth, year: uYear, hour: 12, gender: 1 };
    const boundaryChart = structuredClone(normalizedChartCastOf({ ...boundaryBirth, name: '' }).chart);
    boundaryChart.calendar = { ...(boundaryChart.calendar ?? {}), certainty: 'COMPUTED' };
    const boundaryRes = evaluateSixPairedAxesV26(boundaryChart, {
        birthInput: boundaryBirth,
        calendarCertainty: 'COMPUTED',
    });
    assert.equal(boundaryRes.ok, true);
    assert.equal(boundaryRes.calendarCertainty, 'BOUNDARY_UNCERTAIN', 'must not downgrade isB3LunarYearUncertain(birthInput) to COMPUTED');
});
