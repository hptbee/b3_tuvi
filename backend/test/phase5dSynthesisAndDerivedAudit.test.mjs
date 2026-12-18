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
import { getCachedPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import {
    buildD4ContractBoundary,
    buildD4TraceableSummary,
    buildFourLayerIsolationSummary,
    buildReleasedChartSynthesis,
} from '../src/interpretation/releasedSynthesis.js';
import {
    buildM6EvidenceBridgeSync,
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

test('WS7: verifyM6EnvelopeIsolation rejects unadopted D4 summary activation or publicSummary release inside releasedSynthesis', () => {
    const cleanBridge = buildM6EvidenceBridgeSync({ day: 15, month: 6, year: 1990, hour: 10, gender: 1 });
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
