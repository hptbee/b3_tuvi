import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, unlinkSync, rmSync, lstatSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    FD_P3_28_PILOT_VERSION,
    FD_P3_28_PARITY_SCHEMA,
    FD_P3_28_DEFINITION_ID,
    FD_P3_28_FORMATION_ID,
    FD_P3_28_FORMATION_NAME,
    FD_P3_28_LOCATOR,
    FD_P3_28_CANDIDATE_ID,
    FD_P3_28_UNIT_ID,
    FD_P3_28_SUPERSEDED_CANDIDATE_ID,
    FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1,
    FD_P3_28_EXPECTED_PASSAGE_DIGEST,
    FD_P3_28_EXPECTED_DECISION_SHA256,
    FD_P3_28_AUTHORED_PACKAGE_PATH,
    FD_P3_28_PILOT_GOVERNANCE_LOCKS,
    FD_P3_28_PILOT_WITNESSES,
    FD_P3_28_WITNESS_CATALOG,
    inspectFdP328PilotArtifacts,
    inspectFdP328TrustRootCoverage,
    evaluateFdP328OnChart,
    evaluateP3PilotStructuralMatch,
    verifyFdP328PublicPrivateParity,
    verifyFdP328PilotReadiness,
    runFdP328PilotDemonstration,
} from '../private/integrationHub/fdP328Pilot.js';
import {
    PILOT_WITNESS_SPECS,
    EXPECTED_J1_145_SHA256,
    EXPECTED_J2_278_SHA256,
    EXPECTED_D2_RECORD_SHA256,
} from '../src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js';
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
    assert.equal(run1.publicPrivateParity.ok, true);
    assert.equal(run1.publicPrivateParity.parityVerified, true);
});

test('W6-WS04.1: FD_P3_28_AUTHORED_PACKAGE_PATH and verifyFdP328PublicPrivateParity verify Dimension 1 (Identity) and Dimension 2 (Definition & Source Digests)', () => {
    assert.equal(
        FD_P3_28_AUTHORED_PACKAGE_PATH,
        'docs/engineering/release-preparation/p3-pilot-fd-p3-28/candidate.authored.json'
    );
    assert.equal(FD_P3_28_UNIT_ID, 'P3:formation:phiem_thuy_dao_hoa:1');

    const parity1 = verifyFdP328PublicPrivateParity();
    const parity2 = verifyFdP328PublicPrivateParity();

    assertDeeplyFrozen(parity1);
    assert.equal(parity1.ok, true);
    assert.equal(parity1.parityVerified, true);
    assert.equal(parity1.schema, FD_P3_28_PARITY_SCHEMA);
    assert.equal(parity1.status, 'PARITY_VERIFIED_INERT_WITHHELD');
    assert.equal(parity1.publication, 'WITHHELD');
    assert.equal(parity1.editorialRelease, 'WITHHELD');
    assert.equal(parity1.reviewStatus, 'NOT_REVIEWED');
    assert.equal(parity1.interpretationAllowed, false);
    assert.equal(parity1.publicExposure, false);
    assert.equal(parity1.defaultSchoolProfileId, 'vn-tam-hop-default');
    assert.equal(parity1.parityDigest, parity2.parityDigest);
    assert.deepEqual(parity1, parity2);

    // Dimension 1: Formation & Candidate Identity Parity
    const dim1 = parity1.dimensions.identityParity;
    assert.equal(dim1.ok, true);
    assert.equal(dim1.formationId, 'FD-P3-28');
    assert.equal(dim1.definitionId, 'FD-P3-28');
    assert.equal(dim1.internalFormationId, 'combo_28');
    assert.equal(dim1.candidateId, 'P3C-28-02');
    assert.equal(dim1.unitId, 'P3:formation:phiem_thuy_dao_hoa:1');
    assert.equal(dim1.canonicalNameVi, 'Phiếm Thủy Đào Hoa');
    assert.equal(dim1.palaceId, 'menh');
    assert.deepEqual(dim1.public, dim1.private);

    // Dimension 2: Definition & Source Digest Parity
    const dim2 = parity1.dimensions.digestParity;
    assert.equal(dim2.ok, true);
    assert.equal(dim2.definitionDigestV1.matched, true);
    assert.equal(dim2.definitionDigestV1.expected, FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1);
    assert.equal(dim2.definitionDigestV1.publicAuthored, FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1);
    assert.equal(dim2.definitionDigestV1.privateWithheld, FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1);

    assert.equal(dim2.passageDigest.matched, true);
    assert.equal(dim2.passageDigest.expected, FD_P3_28_EXPECTED_PASSAGE_DIGEST);
    assert.equal(dim2.passageDigest.publicAuthored, FD_P3_28_EXPECTED_PASSAGE_DIGEST);
    assert.equal(dim2.passageDigest.privateWithheld, FD_P3_28_EXPECTED_PASSAGE_DIGEST);

    assert.equal(dim2.j1_145.matched, true);
    assert.equal(dim2.j1_145.spanSha256, EXPECTED_J1_145_SHA256);
    assert.equal(
        dim2.j1_145.fullFileSha256,
        'd64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c'
    );

    assert.equal(dim2.j2_278.matched, true);
    assert.equal(dim2.j2_278.spanSha256, EXPECTED_J2_278_SHA256);
    assert.equal(
        dim2.j2_278.fullFileSha256,
        'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7'
    );

    assert.equal(dim2.d2DecisionRecord.matched, true);
    assert.equal(dim2.d2DecisionRecord.sha256, EXPECTED_D2_RECORD_SHA256);
    assert.equal(dim2.withheldCandidateCrossRef.matched, true);
});

test('W6-WS04.2: Dimension 3 cross-verifies all 10 witness chart runs (Anti 1 4 witnesses × Anti 3 6 witnesses) with 10/10 agreement', () => {
    const parity = verifyFdP328PublicPrivateParity();
    const dim3 = parity.dimensions.witnessCrossVerification;

    assert.equal(dim3.ok, true);
    assert.equal(dim3.totalRuns, 10);
    assert.equal(dim3.agreedRuns, 10);
    assert.equal(dim3.agreementRatio, '10/10');
    assert.equal(dim3.anti1WitnessesEvaluatedByBoth.length, 4);
    assert.equal(dim3.anti3WitnessesEvaluatedByBoth.length, 6);

    const expectedAnti1Ids = [
        'POS-1-TY-SOLO-THAM-KINH',
        'POS-2-HOI-LIEM-THAM-DA',
        'NEG-1-HOI-LIEM-THAM-NO-DA-KINH',
        'NEG-2-TY-WRONG-PALACE-OR-COHOST',
    ];
    assert.deepEqual(
        dim3.anti1WitnessesEvaluatedByBoth.map((w) => w.witnessId),
        expectedAnti1Ids
    );

    const expectedAnti3Ids = [
        'P1_TY_SOLO_THAM_KINH',
        'P2_HOI_LIEM_THAM_DA',
        'N1_TY_SOLO_THAM_NO_KINH_DA',
        'N2_HOI_LIEM_THAM_NO_KINH_DA',
        'N3_DAN_THAM_LANG_WITH_KINH',
        'N4_HOI_WRONG_MAJOR_STAR',
    ];
    assert.deepEqual(
        FD_P3_28_WITNESS_CATALOG.map((w) => w.witnessId),
        expectedAnti3Ids
    );
    assert.deepEqual(
        dim3.anti3WitnessesEvaluatedByBoth.map((w) => w.witnessId),
        expectedAnti3Ids
    );

    // Every single cross-evaluated run must agree on matched, activeBranch (B1 vs B2), and failureReason
    for (const run of dim3.allRuns) {
        assert.equal(run.agree, true, `Expected cross-run ${run.witnessId} to agree`);
        assert.equal(run.publicMatched, run.privateMatched);
        assert.equal(run.publicStatus, run.privateStatus);
        assert.equal(run.publicActiveBranch, run.privateActiveBranch);
        assert.equal(run.publicFailureReason, run.privateFailureReason);
    }

    // Verify B1 vs B2 active arms on positives
    const anti1Pos1 = dim3.anti1WitnessesEvaluatedByBoth[0];
    assert.equal(anti1Pos1.publicMatched, true);
    assert.equal(anti1Pos1.publicActiveBranch, 'B1');
    assert.equal(anti1Pos1.privateActiveBranch, 'B1');

    const anti1Pos2 = dim3.anti1WitnessesEvaluatedByBoth[1];
    assert.equal(anti1Pos2.publicMatched, true);
    assert.equal(anti1Pos2.publicActiveBranch, 'B2');
    assert.equal(anti1Pos2.privateActiveBranch, 'B2');

    const anti3Pos1 = dim3.anti3WitnessesEvaluatedByBoth[0];
    assert.equal(anti3Pos1.publicMatched, true);
    assert.equal(anti3Pos1.publicActiveBranch, 'B1');
    assert.equal(anti3Pos1.privateActiveBranch, 'B1');

    const anti3Pos2 = dim3.anti3WitnessesEvaluatedByBoth[1];
    assert.equal(anti3Pos2.publicMatched, true);
    assert.equal(anti3Pos2.publicActiveBranch, 'B2');
    assert.equal(anti3Pos2.privateActiveBranch, 'B2');

    // Direct cross-call verification
    for (const spec of PILOT_WITNESS_SPECS) {
        const priv = evaluateFdP328OnChart(spec.birthInput);
        const pub = evaluateP3PilotStructuralMatch(spec.birthInput);
        assert.equal(priv.matched, pub.matched);
        assert.equal(priv.activeBranch, pub.activeBranch);
        assert.equal(priv.failureReason, pub.failureReason);
    }
    for (const cat of FD_P3_28_WITNESS_CATALOG) {
        const priv = evaluateFdP328OnChart(cat.input);
        const pub = evaluateP3PilotStructuralMatch(cat.input);
        assert.equal(priv.matched, pub.matched);
        assert.equal(priv.activeBranch, pub.activeBranch);
        assert.equal(priv.failureReason, pub.failureReason);
    }
});

test('W6-WS04.3: Dimension 4 verifies FX-02 mutual exclusion with FD-P3-27 and explicit Thiên Lương at Mệnh negative witness', () => {
    const parity = verifyFdP328PublicPrivateParity();
    const dim4 = parity.dimensions.fx02MutualExclusionParity;

    assert.equal(dim4.ok, true);
    assert.equal(dim4.exclusionId, 'FX-02');
    assert.equal(dim4.peerDefinitionId, 'FD-P3-27');
    assert.equal(dim4.cuMonWitness.publicStatus, 'DOES_NOT_APPLY');
    assert.equal(dim4.cuMonWitness.privateStatus, 'DOES_NOT_APPLY');
    assert.equal(dim4.cuMonWitness.fx02State, 'CONSISTENT');

    const tl = dim4.thienLuongAtMenhWitness;
    assert.equal(tl.witnessId, 'NEG_FX02_THIEN_LUONG_AT_MENH');
    assert.equal(tl.menhBranch, 'Tí');
    assert.equal(tl.hasThienLuongAtMenh, true);
    assert.equal(tl.hasThamLangAtMenh, false);
    assert.equal(tl.publicMatched, false);
    assert.equal(tl.privateMatched, false);
    assert.equal(tl.publicStatus, 'DOES_NOT_APPLY');
    assert.equal(tl.privateStatus, 'DOES_NOT_APPLY');
    assert.equal(tl.failureReason, 'MISSING_THAM_LANG_AT_MENH');
    assert.equal(tl.fx02State, 'CONSISTENT');

    assert.equal(dim4.syntheticDoubleAppliesCheck.exclusionId, 'FX-02');
    assert.equal(dim4.syntheticDoubleAppliesCheck.state, 'VIOLATED');
});

test('W6-WS04.4: Dimension 5 verifies D-2 Authority Gate Parity (live fail-closed vs inert simulation SIMULATED_D2_UNLOCKED)', () => {
    const parity = verifyFdP328PublicPrivateParity();
    const dim5 = parity.dimensions.authorityGateParity;

    assert.equal(dim5.ok, true);
    assert.equal(dim5.zeroV3ReleaseLeak, true);
    assert.deepEqual(dim5.requiredCanonicalD2DecisionKeys, [
        DK.D2_STRUCT,
        DK.D2_DIGEST,
        DK.D2_UNIT,
    ]);
    assert.deepEqual(dim5.requiredD2StatementKeys, [
        'MDC-D2/1#D2-1',
        'MDC-D2/1#D2-3',
        'MDC-D2/1#D2-4',
    ]);

    assert.equal(dim5.liveMode.ok, true);
    assert.equal(dim5.liveMode.releaseState, 'WITHHELD');
    assert.equal(dim5.liveMode.interpretationAllowed, false);
    assert.equal(dim5.liveMode.publicExposure, false);
    assert.equal(dim5.liveMode.privateGateState, 'BLOCKED_PENDING_ADOPTION');
    assert.equal(dim5.liveMode.privateD2PolicyStatus, 'UNRESOLVED');
    assert.equal(dim5.liveMode.privateEligibleForUnit, false);

    assert.equal(dim5.simulatedUnlockMode.ok, true);
    assert.equal(dim5.simulatedUnlockMode.gateState, 'SIMULATED_D2_UNLOCKED');
    assert.equal(dim5.simulatedUnlockMode.releaseState, 'WITHHELD');
    assert.equal(dim5.simulatedUnlockMode.d2PolicyStatus, 'APPLIES');
    assert.equal(dim5.simulatedUnlockMode.eligibleForUnit, true);
    assert.equal(dim5.simulatedUnlockMode.definitionDigest, FD_P3_28_EXPECTED_DEFINITION_DIGEST_V1);
    assert.equal(dim5.simulatedUnlockMode.interpretationAllowed, false);
    assert.equal(dim5.simulatedUnlockMode.publicExposure, false);
    assert.equal(dim5.simulatedUnlockMode.publication, 'WITHHELD');
    assert.equal(dim5.simulatedUnlockMode.servedProse, null);
});

test('W6-WS04.5: Dimension 6 (Classical Polarity & Editorial Integrity) and Dimension 7 (Governance Handoff Observations) + verifyFdP328PilotReadiness backward compatibility', () => {
    const parity = verifyFdP328PublicPrivateParity();
    const dim6 = parity.dimensions.polarityAndEditorialParity;
    const dim7 = parity.dimensions.governanceObservationTracking;

    // Dimension 6
    assert.equal(dim6.ok, true);
    assert.equal(dim6.normalizedPolarity, 'adverse_only');
    assert.equal(dim6.publicPolarity, 'ADVERSE');
    assert.equal(dim6.publicValence, 'UNFAVOURABLE');
    assert.equal(dim6.privatePolarity, 'ADVERSE');
    assert.equal(dim6.privateFavourableLimbsCount, 0);
    assert.equal(dim6.verbatimPrimaryParagraphMatch, true);
    assert.equal(dim6.allAdverseLimbsPreservedInBoth, true);
    assert.equal(dim6.comparativeCitationsJ1J2Verified, true);
    assert.equal(dim6.aiNoDecisionReviewPlaceholderVerified, true);
    assert.ok(dim6.simulatedMissingReviewReasonCodes.includes('AI_NO_DECISION'));

    // Dimension 7
    assert.equal(dim7.ok, true);
    assert.equal(dim7.manifestValid, true);
    assert.equal(dim7.trustRootsRegistersPilotReadiness, true);
    assert.equal(dim7.trustRootsRegistersAuthoredCandidate, false);
    assert.equal(dim7.observationCount, 3);
    assert.equal(parity.handoffObservations.length, 3);
    assert.ok(
        parity.handoffObservations.some(
            (o) =>
                o.category === 'BRANCH_ARM_ID_LABEL_CONVENTION'
                && o.privateRepresentation.arm1 === 'B1_TY_SOLO_THAM_LANG'
                && o.publicRepresentation.arm1 === 'B1_TY_SOLO_THAM_LANG_WITH_KINH_OR_DA'
        )
    );
    assert.ok(
        parity.handoffObservations.some(
            (o) =>
                o.category === 'TRUST_ROOTS_REGISTRATION_READINESS'
                && o.p3FormationPilotReadinessRegistered === true
        )
    );

    // verifyFdP328PilotReadiness includes publicPrivateParity while preserving all existing demonstration fields
    const readiness = verifyFdP328PilotReadiness();
    assertDeeplyFrozen(readiness);
    assert.equal(readiness.ok, true);
    assert.equal(readiness.publicPrivateParity.ok, true);
    assert.equal(readiness.publicPrivateParity.parityDigest, parity.parityDigest);
    assert.equal(readiness.artifacts.ok, true);
    assert.equal(readiness.witnessEvaluations.positive.length, 2);
    assert.equal(readiness.witnessEvaluations.negative.length, 4);

    // Hostile / spoofed options fail closed on verifyFdP328PublicPrivateParity
    const spoofParity = verifyFdP328PublicPrivateParity({ interpretationAllowed: true });
    assertDeeplyFrozen(spoofParity);
    assert.equal(spoofParity.ok, false);
    assert.equal(spoofParity.parityVerified, false);
    assert.equal(spoofParity.claimRejected, true);
    assert.equal(spoofParity.interpretationAllowed, false);
    assert.equal(spoofParity.publicExposure, false);
});

test('trust-root diagnostic rejects missing and malformed manifests and honors exact path coverage', () => {
    const file = 'backend/src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js';
    const manifest = (roots) => JSON.stringify({ schema: 'b3.trust-roots/1', roots });
    for (const input of [undefined, '', '{}', '{bad', manifest([])]) {
        assert.deepEqual(inspectFdP328TrustRootCoverage(input), {
            manifestValid: false, trustRootsRegistersPilotReadiness: false, trustRootsRegistersAuthoredCandidate: false,
        });
    }
    const lookalike = inspectFdP328TrustRootCoverage(manifest([{ path: `${file}.other`, kind: 'file' }]));
    assert.equal(lookalike.manifestValid, true);
    assert.equal(lookalike.trustRootsRegistersPilotReadiness, false);
    const missing = inspectFdP328TrustRootCoverage(manifest([{ path: 'unrelated/', kind: 'dir' }]));
    assert.equal(missing.manifestValid, true);
    assert.equal(missing.trustRootsRegistersPilotReadiness, false);
    const fileRoot = inspectFdP328TrustRootCoverage(manifest([{ path: file, kind: 'file' }]));
    assert.equal(fileRoot.trustRootsRegistersPilotReadiness, true);
    const directoryRoot = inspectFdP328TrustRootCoverage(manifest([{ path: 'backend/src/knowledge/semantics/interpretationV3/', kind: 'dir' }]));
    assert.equal(directoryRoot.trustRootsRegistersPilotReadiness, true);
    const candidateRoot = inspectFdP328TrustRootCoverage(manifest([{ path: FD_P3_28_AUTHORED_PACKAGE_PATH, kind: 'file' }]));
    assert.equal(candidateRoot.trustRootsRegistersAuthoredCandidate, true);
    assert.equal(candidateRoot.trustRootsRegistersPilotReadiness, false);
});

test('parity fails closed when the working-tree trust manifest is missing', (t) => {
    const root = mkdtempSync(join(tmpdir(), 'b3-fd28-manifest-'));
    const linked = [];
    t.after(() => {
        const realTmp = realpathSync(tmpdir());
        const realRoot = realpathSync(root);
        const rel = relative(realTmp, realRoot);
        if (!rel || rel === '..' || rel.startsWith(`..${process.platform === 'win32' ? '\\' : '/'}`) || isAbsolute(rel)) {
            throw new Error('Temporary test directory is outside the OS temp directory');
        }
        for (const link of linked) {
            if (!lstatSync(link).isSymbolicLink()) throw new Error('Refusing to remove non-link test path');
            unlinkSync(link);
        }
        rmSync(root, { recursive: true, force: true });
    });
    const projectRoot = fileURLToPath(new URL('../../', import.meta.url));
    for (const name of ['docs', 'backend']) {
        const link = join(root, name);
        symlinkSync(join(projectRoot, name), link, 'junction');
        linked.push(link);
    }
    mkdirSync(join(root, 'scripts', 'trust'), { recursive: true });
    const parity = verifyFdP328PublicPrivateParity({ repoRoot: root });
    assert.equal(parity.ok, false);
    assert.equal(parity.dimensions.governanceObservationTracking.ok, false);
    assert.equal(parity.dimensions.governanceObservationTracking.manifestValid, false);
    assert.equal(parity.publication, 'WITHHELD');
    assert.equal(parity.interpretationAllowed, false);
});

