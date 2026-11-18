import test from 'node:test';
import assert from 'node:assert/strict';

import {
    FD_P3_28_PILOT_VERSION,
    FD_P3_28_DEFINITION_ID,
    FD_P3_28_FORMATION_ID,
    FD_P3_28_FORMATION_NAME,
    FD_P3_28_LOCATOR,
    FD_P3_28_CANDIDATE_ID,
    FD_P3_28_SUPERSEDED_CANDIDATE_ID,
    FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1,
    FD_P3_28_EXPECTED_PASSAGE_DIGEST,
    FD_P3_28_EXPECTED_DECISION_SHA256,
    FD_P3_28_PILOT_GOVERNANCE_LOCKS,
    FD_P3_28_PILOT_WITNESSES,
    inspectFdP328PilotArtifacts,
    evaluateFdP328OnChart,
    runFdP328PilotDemonstration,
} from '../private/integrationHub/fdP328Pilot.js';
import {
    createInertSimulationToken,
} from '../private/integrationHub/index.js';
import {
    DK,
} from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    loadDomainContractAuthority,
} from '../src/knowledge/semantics/domainContracts/loadAuthority.js';
import {
    loadDomainContractAuthorityV2,
} from '../src/knowledge/semantics/domainContracts/loadAuthorityV2.js';
import {
    createSimulatedAdoption,
} from '../src/knowledge/semantics/domainContracts/simulation.js';
import {
    definitionDigestV1,
    applyD2Policy,
    d2UnitEligibility,
    attachFormationToPalace,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {
    TRUSTED_FORMATION_DEFINITIONS,
} from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import {
    castLocalChart,
} from '../src/knowledge/semantics/interpretationV3/natalCast.js';

function assertDeeplyFrozen(value, seen = new WeakSet(), path = 'root') {
    if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
        return;
    }
    if (seen.has(value)) return;
    seen.add(value);
    assert.equal(Object.isFrozen(value), true, `Expected ${path} to be frozen`);
    for (const key of Object.keys(value)) {
        assertDeeplyFrozen(value[key], seen, `${path}.${key}`);
    }
}

test('W5-3.1: FD-P3-28 pilot exports, version constants, and governance locks are deeply frozen and WITHHELD', () => {
    assert.equal(FD_P3_28_PILOT_VERSION, 'b3.private-fd-p3-28-pilot/1');
    assert.equal(FD_P3_28_DEFINITION_ID, 'FD-P3-28');
    assert.equal(FD_P3_28_FORMATION_ID, 'combo_28');
    assert.equal(FD_P3_28_FORMATION_NAME, 'Phiếm Thủy Đào Hoa');
    assert.equal(FD_P3_28_LOCATOR, 'phu-giai/84');
    assert.equal(FD_P3_28_CANDIDATE_ID, 'P3C-28-02');
    assert.equal(FD_P3_28_SUPERSEDED_CANDIDATE_ID, 'P3C-28-01');
    assert.equal(
        FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1,
        '3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd'
    );
    assert.equal(
        FD_P3_28_EXPECTED_PASSAGE_DIGEST,
        '82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d'
    );
    assert.equal(
        FD_P3_28_EXPECTED_DECISION_SHA256,
        '941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458'
    );

    assertDeeplyFrozen(FD_P3_28_PILOT_GOVERNANCE_LOCKS);
    assertDeeplyFrozen(FD_P3_28_PILOT_WITNESSES);

    assert.equal(FD_P3_28_PILOT_GOVERNANCE_LOCKS.publication, 'WITHHELD');
    assert.equal(FD_P3_28_PILOT_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
    assert.equal(FD_P3_28_PILOT_GOVERNANCE_LOCKS.reviewStatus, 'NOT_REVIEWED');
    assert.equal(FD_P3_28_PILOT_GOVERNANCE_LOCKS.interpretationAllowed, false);
    assert.equal(FD_P3_28_PILOT_GOVERNANCE_LOCKS.proseAllowed, false);
    assert.equal(FD_P3_28_PILOT_GOVERNANCE_LOCKS.promotedToCatalog, false);
    assert.equal(FD_P3_28_PILOT_GOVERNANCE_LOCKS.publicExposure, false);
    assert.equal(FD_P3_28_PILOT_GOVERNANCE_LOCKS.httpRoutes, false);
    assert.equal(FD_P3_28_PILOT_GOVERNANCE_LOCKS.authorityActivated, false);
});

test('W5-3.2: inspectFdP328PilotArtifacts verifies definitionDigestV1, passageDigest, decisionFile SHA-256, P3C-28-02 candidate, and 1/46 unit eligibility', () => {
    const report = inspectFdP328PilotArtifacts();
    assertDeeplyFrozen(report);

    assert.equal(report.ok, true);
    assert.equal(report.version, FD_P3_28_PILOT_VERSION);
    assert.equal(report.publication, 'WITHHELD');
    assert.equal(report.editorialRelease, 'WITHHELD');
    assert.equal(report.interpretationAllowed, false);

    // 1. Formation definition & digest verification
    const defVer = report.definitionVerification;
    assert.equal(defVer.definitionId, 'FD-P3-28');
    assert.equal(defVer.formationId, 'combo_28');
    assert.equal(defVer.name, 'Phiếm Thủy Đào Hoa');
    assert.equal(defVer.usage, 'source_bound');
    assert.deepEqual(defVer.anchors, ['menh']);
    assert.equal(defVer.schemaValid, true);
    assert.equal(
        defVer.computedDefinitionDigestV1,
        '3bfde274f0571f11f7dacf17f8fa0729f87b1abdcbd990ecdde49b3067a4e8cd'
    );
    assert.equal(defVer.definitionDigestVerified, true);
    assert.equal(defVer.d2Identity.ok, true);
    assert.equal(defVer.disputed, false);

    const fd28Catalog = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-P3-28');
    assert.equal(definitionDigestV1(fd28Catalog), FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1);

    // 2. Source passage & decision verification
    const srcVer = report.sourceVerification;
    assert.equal(srcVer.sourceId, 'thai-thu-lang-tan-bien');
    assert.equal(srcVer.editionId, 'tan-bien-retypeset-277-cover-1956');
    assert.equal(srcVer.locator, 'phu-giai/84');
    assert.equal(
        srcVer.computedPassageDigest,
        '82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d'
    );
    assert.equal(srcVer.passageDigestVerified, true);
    assert.equal(
        srcVer.computedDecisionSha256,
        '941b104504dd552fe967354759da1683dda30a529aa59a8e570b05727f5b4458'
    );
    assert.equal(srcVer.decisionDigestVerified, true);
    assert.equal(srcVer.researchDecision, 'AI_ACCEPTED');
    assert.equal(srcVer.formulaComparison, 'PARTIAL');
    assert.equal(srcVer.expertVerified, false);

    // 3. Source-bound candidate inspection (P3C-28-02)
    const cand = report.candidateInspection;
    assert.equal(cand.candidateId, 'P3C-28-02');
    assert.equal(cand.supersedesDraft.candidateId, 'P3C-28-01');
    assert.equal(cand.candidateStatusTag, 'WITHHELD_DRAFT_CANDIDATE_NOT_SERVED');
    assert.equal(cand.publication, 'WITHHELD');
    assert.equal(cand.editorialRelease, 'WITHHELD');
    assert.equal(cand.reviewStatus, 'NOT_REVIEWED');
    assert.equal(cand.interpretationAllowed, false);
    assert.equal(cand.servedByPublicApi, false);
    assert.equal(cand.polarity, 'ADVERSE');
    assert.equal(cand.traditionalFraming, true);
    assert.deepEqual(cand.clauseIds, ['C1', 'C2', 'C3', 'C4']);
    assert.equal(cand.passageDigest, FD_P3_28_EXPECTED_PASSAGE_DIGEST);
    assert.equal(cand.definitionDigestV1, FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1);
    assert.equal(cand.odInterp02Compliance.adverseStrengthPreserved, true);
    assert.equal(cand.odInterp02Compliance.noHanCharacters, true);
    assert.equal(cand.odInterp02Compliance.noApprovalOrRightsClaimsInProse, true);
    assert.equal(cand.odInterp02Compliance.noCertainMedicalPrediction, true);
    assert.equal(cand.odInterp02Compliance.noCertainMortalityPrediction, true);
    assert.equal(cand.odInterp02Compliance.noCertainFertilityPrediction, true);
    assert.ok(cand.supersedesDraft.supersededOmittedLimbs.includes('mờ ám'));
    assert.ok(cand.supersedesDraft.supersededOmittedLimbs.includes('xấu xa'));
    assert.ok(cand.supersedesDraft.supersededOmittedLimbs.includes('chơi bời'));
    assert.ok(cand.supersedesDraft.supersededOmittedLimbs.includes('hoang đàng'));
    assert.ok(cand.blockers.some((b) => b.includes('D2_NOT_ADOPTED (MDC-D2/1 S1, S2, S3 not adopted)')));
    assert.ok(cand.blockers.includes('EDITORIAL_REVIEW_NOT_PERFORMED'));
    assert.ok(cand.blockers.some((b) => b.includes('NO_RELEASE_PATH_FOR_FORMATION_PROSE')));
    assert.ok(cand.blockers.includes('HTTP_UI_INTEGRATION_NOT_BUILT'));

    // 4. Catalog unit eligibility audit (1 / 46 in TRUSTED_FORMATION_DEFINITIONS)
    const audit = report.catalogEligibilityAudit;
    assert.equal(audit.totalDefinitions, 46);
    assert.equal(audit.eligibleBeforeD2Count, 0);
    assert.equal(audit.digestibleAfterD2S1S2Count, 46);
    assert.equal(audit.eligibleAfterD2S1S2S3Count, 1);
    assert.deepEqual(audit.eligibleAfterD2S1S2S3Ids, ['FD-P3-28']);
    assert.equal(audit.soleUnitEligibleFormationId, 'FD-P3-28');

    assert.deepEqual(audit.comparisonPeers['FD-P3-28'].reasonsAfterD2S1S2S3, []);
    assert.equal(audit.comparisonPeers['FD-P3-28'].eligibleAfterD2S1S2S3, true);
    assert.ok(audit.comparisonPeers['FD-02'].reasonsAfterD2S1S2S3.includes('DEPENDS_ON_D5'));
    assert.equal(audit.comparisonPeers['FD-02'].eligibleAfterD2S1S2S3, false);
    assert.ok(
        audit.comparisonPeers['FD-06'].reasonsAfterD2S1S2S3.includes(
            'CONVENTION_UNAPPROVED:CONV-HOI-HOP-ZONE'
        )
    );
    assert.equal(audit.comparisonPeers['FD-06'].eligibleAfterD2S1S2S3, false);
});

test('W5-3.3: Positive witnesses (P1 Tý + Kình Dương, P2 Hợi + Đà La) match across V1 and Wave-4 V3Ext and enforce Mệnh-anchor attachment', () => {
    for (const witness of FD_P3_28_PILOT_WITNESSES.positive) {
        const res = evaluateFdP328OnChart(witness.input);
        assertDeeplyFrozen(res);

        assert.equal(res.ok, true, `${witness.witnessId} should evaluate cleanly`);
        assert.equal(res.structuralStatus, 'APPLIES');
        assert.equal(res.structural.enginesAgree, true);
        assert.equal(res.structural.evidenceState, 'COMPLETE');
        assert.deepEqual(res.structural.matchedAnchors, ['menh']);
        assert.equal(res.structural.cachState.cachState, 'THANH_CACH_STRUCTURAL');
        assert.equal(res.structural.v1.single.status, 'APPLIES');
        assert.equal(res.structural.v1.batchFd28.status, 'APPLIES');
        assert.equal(res.structural.v3Ext.readingOutcome, 'APPLIES');
        assert.equal(res.structural.v3Ext.batchReadingOutcome, 'APPLIES');

        // Chart summary verification
        assert.equal(res.chartSummary.menhBranch, witness.expectedMenhBranch);
        assert.equal(res.chartSummary.hasThamLangAtMenh, true);
        if (witness.expectedCoHostedMalefic === 'kinh_duong') {
            assert.equal(res.chartSummary.hasKinhDuongAtMenh, true);
        } else {
            assert.equal(res.chartSummary.hasDaLaAtMenh, true);
        }

        // Anchor attachment verification via attachFormationToPalace
        assert.equal(res.anchoring.verified, true);
        assert.equal(res.anchoring.menhAttachment.attached, true);
        assert.equal(res.anchoring.menhAttachment.matchedAnchor, 'menh');
        assert.equal(res.anchoring.thanOverlayRefusal.attached, false);
        assert.equal(res.anchoring.thanOverlayRefusal.reason, 'NOT_AN_ANCHOR');
        assert.equal(res.anchoring.nonAnchorPalaces.length, 11);
        for (const nonAnchor of res.anchoring.nonAnchorPalaces) {
            assert.equal(nonAnchor.result.attached, false);
            assert.equal(nonAnchor.result.reason, 'NOT_AN_ANCHOR');
        }
        for (const branchRef of res.anchoring.branchRefRefusals) {
            assert.equal(branchRef.result.attached, false);
            assert.equal(branchRef.result.reason, 'BRANCH_NOT_FUNCTION_PALACE');
        }
        for (const geomRef of res.anchoring.geometryRelocationRefusals) {
            assert.equal(geomRef.result.attached, false);
            assert.equal(geomRef.result.reason, 'GEOMETRY_RELOCATION_REFUSED');
        }

        // Also accept pre-cast normalizedChart directly and produce identical structural evaluation
        const cast = castLocalChart(witness.input).normalizedChart;
        const fromCast = evaluateFdP328OnChart(cast);
        assert.equal(fromCast.structuralStatus, 'APPLIES');
        assert.equal(fromCast.resultDigest, res.resultDigest);
    }
});

test('W5-3.4: Negative witnesses (N1..N4) evaluate to DOES_NOT_APPLY and verify FX-02 mutual exclusion with FD-P3-27', () => {
    const byId = Object.fromEntries(
        FD_P3_28_PILOT_WITNESSES.negative.map((w) => [w.witnessId, evaluateFdP328OnChart(w.input)])
    );

    // N1: Mệnh at Tý with tham_lang, without kinh_duong or da_la
    const n1 = byId.N1_TY_THAM_NO_KINH_DA;
    assertDeeplyFrozen(n1);
    assert.equal(n1.ok, true);
    assert.equal(n1.structuralStatus, 'DOES_NOT_APPLY');
    assert.equal(n1.d2Policy.status, 'DOES_NOT_APPLY');
    assert.equal(n1.chartSummary.menhBranch, 'Tí');
    assert.equal(n1.chartSummary.hasThamLangAtMenh, true);
    assert.equal(n1.chartSummary.hasKinhDuongAtMenh, false);
    assert.equal(n1.chartSummary.hasDaLaAtMenh, false);

    // N2: Mệnh outside Hợi/Tý (at Sửu) with tham_lang + kinh_duong
    const n2 = byId.N2_OUTSIDE_HOI_TY_THAM_KINH;
    assertDeeplyFrozen(n2);
    assert.equal(n2.ok, true);
    assert.equal(n2.structuralStatus, 'DOES_NOT_APPLY');
    assert.equal(n2.d2Policy.status, 'DOES_NOT_APPLY');
    assert.equal(n2.chartSummary.menhBranch, 'Sửu');
    assert.equal(n2.chartSummary.hasThamLangAtMenh, true);
    assert.equal(n2.chartSummary.hasKinhDuongAtMenh, true);

    // N3: Mệnh at Tý with kinh_duong, without tham_lang
    const n3 = byId.N3_TY_KINH_NO_THAM;
    assertDeeplyFrozen(n3);
    assert.equal(n3.ok, true);
    assert.equal(n3.structuralStatus, 'DOES_NOT_APPLY');
    assert.equal(n3.d2Policy.status, 'DOES_NOT_APPLY');
    assert.equal(n3.chartSummary.menhBranch, 'Tí');
    assert.equal(n3.chartSummary.hasThamLangAtMenh, false);
    assert.equal(n3.chartSummary.hasKinhDuongAtMenh, true);

    // N4: FX-02 mutual exclusion witness (FD-P3-27 Cự Hỏa Kình Dương vs FD-P3-28 Phiếm Thủy Đào Hoa)
    const n4 = byId.N4_FX02_CU_HOA_KINH_DUONG_EXCLUSION;
    assertDeeplyFrozen(n4);
    assert.equal(n4.ok, true);
    assert.equal(n4.structuralStatus, 'DOES_NOT_APPLY');
    assert.equal(n4.chartSummary.menhBranch, 'Tí');
    assert.equal(n4.chartSummary.hasCuMonAtMenh, true);
    assert.equal(n4.chartSummary.hasThamLangAtMenh, false);
    assert.equal(n4.fx02Exclusion.fd27Status, 'UNRESOLVED');
    assert.equal(n4.fx02Exclusion.fd28Status, 'DOES_NOT_APPLY');
    assert.equal(n4.fx02Exclusion.exclusionCheck.exclusionId, 'FX-02');
    assert.equal(n4.fx02Exclusion.exclusionCheck.state, 'CONSISTENT');
});

test('W5-3.5: Before Approval vs Under Simulated Approval (S1-only, S1+S2, S1+S2+S3, S3-without-prereqs) via both createSimulatedAdoption and createInertSimulationToken', () => {
    const p1Input = FD_P3_28_PILOT_WITNESSES.positive[0].input;

    // 1. Before Approval: authority = null AND live V1 / V2 authorities from current main
    const liveV1 = loadDomainContractAuthority();
    const liveV2 = loadDomainContractAuthorityV2();

    for (const authCarrier of [null, liveV1.capability, liveV2.capability, liveV1, liveV2]) {
        const before = evaluateFdP328OnChart(p1Input, { authority: authCarrier });
        assertDeeplyFrozen(before);
        assert.equal(before.ok, true);
        assert.equal(before.structuralStatus, 'APPLIES');
        assert.equal(before.d2Policy.status, 'UNRESOLVED');
        assert.equal(before.d2Policy.prospectiveStatus, 'APPLIES');
        assert.ok(before.d2Policy.reasonCodes.includes('D2_NOT_ADOPTED'));
        assert.equal(before.d2Policy.interpretationAllowed, false);
        assert.equal(before.d2Policy.publication, 'WITHHELD');

        assert.equal(before.unitEligibility.eligibleForUnit, false);
        assert.deepEqual(before.unitEligibility.reasons, [
            'D2_STRUCT_NOT_ADOPTED',
            'D2_DIGEST_NOT_ADOPTED',
            'D2_UNIT_NOT_ADOPTED',
        ]);
        assert.equal(before.unitEligibility.definitionDigest, null);
        assert.equal(
            before.unitEligibility.prospectiveDefinitionDigest,
            FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1
        );
        assert.equal(before.unitEligibility.interpretationAllowed, false);
        assert.equal(before.unitEligibility.publication, 'WITHHELD');
    }

    // 2. S1-only ('MDC-D2/1#D2-STRUCT')
    for (const opts of [
        { authority: createSimulatedAdoption({ decisions: [DK.D2_STRUCT] }) },
        { simulationToken: createInertSimulationToken({ decisions: [DK.D2_STRUCT] }) },
    ]) {
        const s1 = evaluateFdP328OnChart(p1Input, opts);
        assertDeeplyFrozen(s1);
        assert.equal(s1.ok, true);
        assert.equal(s1.simulated, true);
        assert.equal(s1.d2Policy.status, 'APPLIES');
        assert.equal(s1.d2Policy.structuralOnly, true);
        assert.equal(s1.d2Policy.meaning, null);
        assert.equal(s1.d2Policy.interpretation, 'WITHHELD_EXPORT_PROHIBITED');
        assert.equal(s1.d2Policy.publication, 'WITHHELD');
        assert.equal(s1.unitEligibility.eligibleForUnit, false);
        assert.deepEqual(s1.unitEligibility.reasons, [
            'D2_DIGEST_NOT_ADOPTED',
            'D2_UNIT_NOT_ADOPTED',
        ]);
        assert.equal(s1.unitEligibility.definitionDigest, null);
        assert.equal(s1.interpretationAllowed, false);
        assert.equal(s1.publication, 'WITHHELD');
    }

    // 3. S1 + S2 ('MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST')
    for (const opts of [
        { authority: createSimulatedAdoption({ decisions: [DK.D2_STRUCT, DK.D2_DIGEST] }) },
        { simulationToken: createInertSimulationToken({ decisions: [DK.D2_STRUCT, DK.D2_DIGEST] }) },
    ]) {
        const s12 = evaluateFdP328OnChart(p1Input, opts);
        assertDeeplyFrozen(s12);
        assert.equal(s12.ok, true);
        assert.equal(s12.simulated, true);
        assert.equal(s12.d2Policy.status, 'APPLIES');
        assert.equal(s12.unitEligibility.eligibleForUnit, false);
        assert.deepEqual(s12.unitEligibility.reasons, ['D2_UNIT_NOT_ADOPTED']);
        assert.equal(
            s12.unitEligibility.definitionDigest,
            FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1
        );
        assert.equal(s12.interpretationAllowed, false);
        assert.equal(s12.publication, 'WITHHELD');
    }

    // 4. Full S1 + S2 + S3 ('MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT')
    for (const opts of [
        {
            authority: createSimulatedAdoption({
                decisions: [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT],
            }),
        },
        {
            simulationToken: createInertSimulationToken({
                decisions: [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT],
            }),
        },
    ]) {
        const full = evaluateFdP328OnChart(p1Input, opts);
        assertDeeplyFrozen(full);
        assert.equal(full.ok, true);
        assert.equal(full.simulated, true);
        assert.equal(full.d2Policy.status, 'APPLIES');
        assert.equal(full.d2Policy.structuralOnly, true);
        assert.equal(full.d2Policy.meaning, null);
        assert.equal(full.d2Policy.interpretation, 'WITHHELD_EXPORT_PROHIBITED');
        assert.equal(full.d2Policy.publication, 'WITHHELD');

        assert.equal(full.unitEligibility.eligibleForUnit, true);
        assert.deepEqual(full.unitEligibility.reasons, []);
        assert.equal(
            full.unitEligibility.definitionDigest,
            FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1
        );
        assert.equal(full.unitEligibility.interpretationAllowed, false);
        assert.equal(full.unitEligibility.publication, 'WITHHELD');
        assert.equal(full.unitEligibility.editorialRelease, 'WITHHELD');
        assert.ok(full.unitEligibility.downstreamBlockers.includes('EDITORIAL_REVIEW_NOT_PERFORMED'));
        assert.ok(
            full.unitEligibility.downstreamBlockers.includes('NO_RELEASE_PATH_FOR_FORMATION_PROSE')
        );
        assert.equal(full.candidateStatus.servedProse, null);
    }

    // 5. S3-only without S1/S2 prerequisites stays closed via closeDecisions
    for (const opts of [
        { authority: createSimulatedAdoption({ decisions: [DK.D2_UNIT] }) },
        { simulationToken: createInertSimulationToken({ decisions: [DK.D2_UNIT] }) },
    ]) {
        const unclosed = evaluateFdP328OnChart(p1Input, opts);
        assert.equal(unclosed.d2Policy.status, 'UNRESOLVED');
        assert.equal(unclosed.unitEligibility.eligibleForUnit, false);
        assert.equal(unclosed.unitEligibility.definitionDigest, null);
    }
});

test('W5-3.6: Fail-closed rejection of raw caller booleans, forged capabilities, Proxies, and hostile getters', () => {
    const p1Input = FD_P3_28_PILOT_WITNESSES.positive[0].input;

    const spoofAttempts = [
        { d2Adopted: true },
        { approved: true },
        { d2StructAdopted: true, d2DigestAdopted: true, d2UnitAdopted: true },
        { eligibleForUnit: true },
        { interpretationAllowed: true },
        { publication: 'RELEASED' },
        { editorialRelease: 'RELEASED' },
        { authorityContext: { d2Adopted: true } },
        {
            authority: {
                kind: 'b3-domain-contract-authority',
                mode: 'OWNER_ADOPTION_V1_V2',
                adopted: true,
                simulated: false,
                decisions: [DK.D2_STRUCT, DK.D2_DIGEST, DK.D2_UNIT],
            },
        },
        {
            simulationToken: {
                domains: ['d2'],
                simulated: true,
            },
        },
        new Proxy({}, {}),
    ];

    const getterTrap = {};
    Object.defineProperty(getterTrap, 'd2Adopted', {
        enumerable: true,
        get() {
            return true;
        },
    });
    spoofAttempts.push(getterTrap);

    for (const spoof of spoofAttempts) {
        const res = evaluateFdP328OnChart(p1Input, spoof);
        assertDeeplyFrozen(res);
        assert.equal(res.ok, false);
        assert.equal(res.claimRejected, true);
        assert.ok(res.reasonCodes.includes('CALLER_AUTHORITY_CLAIM_REJECTED'));
        assert.equal(res.authorityMode, 'CLOSED_DEFAULT');
        if (res.d2Policy) {
            assert.equal(res.d2Policy.status, 'UNRESOLVED');
            assert.equal(res.d2Policy.publication, 'WITHHELD');
        }
        if (res.unitEligibility) {
            assert.equal(res.unitEligibility.eligibleForUnit, false);
            assert.equal(res.unitEligibility.definitionDigest, null);
        }
        assert.equal(res.interpretationAllowed, false);
        assert.equal(res.publication, 'WITHHELD');
    }
});

test('W5-3.7: runFdP328PilotDemonstration executes end-to-end deterministically with all checks passing', () => {
    const run1 = runFdP328PilotDemonstration();
    const run2 = runFdP328PilotDemonstration();

    assertDeeplyFrozen(run1);
    assert.equal(run1.ok, true);
    assert.equal(run1.reportDigest, run2.reportDigest);
    assert.deepEqual(run1, run2);

    assert.equal(run1.publication, 'WITHHELD');
    assert.equal(run1.editorialRelease, 'WITHHELD');
    assert.equal(run1.interpretationAllowed, false);
    assert.equal(run1.witnessEvaluations.positive.length, 2);
    assert.equal(run1.witnessEvaluations.negative.length, 4);
    assert.equal(run1.fx02MutualExclusion.realChartChecksConsistent, true);
    assert.equal(
        run1.fx02MutualExclusion.syntheticViolationCheck.exclusionChecks.find(
            (c) => c.exclusionId === 'FX-02'
        ).state,
        'VIOLATED'
    );
});
