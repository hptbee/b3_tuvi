// Phase I (MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1 + 6+1 Canonical Axes + D4-TRACEABLE-SUMMARY/v1) Verification Suite.
// Verifies Bridges A/B/C entailment, all 6+1 axes canonical chart geometry, D4-TRACEABLE-SUMMARY/v1 traceStatus === COMPLETE
// and D4-R7 full claim-ID traceability, method NONE / scoring NONE / netting false / winner null, fail-closed without authority,
// incomplete-trace fail-closed, and zero private/withheld leakage.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { getCachedPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { unitIdOf } from '../src/knowledge/v3Release/v3Content.js';
import {
    buildReleasedSynthesis,
    buildReleasedChartSynthesis,
    buildSixPlusOneAxesGeometry,
    buildD4EntailmentBridge,
    buildD4TraceableSummary,
    SIX_PLUS_ONE_AXES_SCHEMA,
    D4_ENTAILMENT_BRIDGE_SCHEMA,
    D4_TRACEABLE_SUMMARY_SCHEMA,
    SUMMARY_SECTION_LABELS_VI,
    PALACE_LABELS_VI,
} from '../src/interpretation/releasedSynthesis.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';

const INPUT_NON_COLOC = Object.freeze({ day: 15, month: 6, year: 1990, hour: 10, gender: 1 });
const INPUT_COLOC = Object.freeze({ day: 15, month: 6, year: 1990, hour: 0, gender: 1 });
const INPUT_VCD_CLEAN = Object.freeze({ day: 15, month: 4, year: 1970, hour: 6, gender: 1 });
const INPUT_CROSS_PALACE = Object.freeze({ day: 3, month: 11, year: 1992, hour: 0, gender: -1 });

const HAN = /[㐀-鿿豈-﫿]/;
const liveAuthority = getCachedPublishedDomainAuthority();
assert.ok(liveAuthority, 'live Scope-005 combined AUTHORITY_V2 capability must load in repository checkout');

const v3Artifact = JSON.parse(
    fs.readFileSync(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url), 'utf8'),
);
const withheldUnitIds = new Set(
    v3Artifact.candidates
        .filter((c) => c.publication !== 'released')
        .map((c) => {
            try { return unitIdOf(c.candidateId); } catch { return c.candidateId; }
        }),
);
assert.ok(withheldUnitIds.size > 0, 'v3-release artifact contains WITHHELD candidates for leak-guard testing');

test('Phase I 1: all 6+1 named analytical axes compute and verify exact canonical chart geometry across co-located and non-co-located real charts', () => {
    for (const input of [INPUT_NON_COLOC, INPUT_COLOC, INPUT_VCD_CLEAN, INPUT_CROSS_PALACE]) {
        const chart = normalizedChartCastOf({ ...input, name: '' }).chart;
        const axes = buildSixPlusOneAxesGeometry(chart, {});

        assert.equal(axes.schema, SIX_PLUS_ONE_AXES_SCHEMA);
        assert.equal(axes.axisCount, 7);
        assert.equal(axes.pairedAxisCount, 6);
        assert.equal(axes.standaloneAxisCount, 1);
        assert.deepEqual(axes.axisOrder, ['menh_than', 'tai_quan', 'phuc_dien', 'phu_tu', 'di_no', 'phu_huynh', 'tat_ach']);
        assert.equal(axes.allGeometriesVerified, true);
        assert.equal(axes.method, 'NONE');
        assert.equal(axes.scoring, 'NONE');
        assert.equal(axes.netting, false);
        assert.equal(axes.winner, null);

        // 1. Mệnh–Thân: (than - menh) mod 12 ∈ {0, 2, 4, 6, 8, 10}
        const mt = axes.byId.menh_than;
        assert.equal(mt.geometry.isEvenOffset, true);
        assert.ok([0, 2, 4, 6, 8, 10].includes(mt.geometry.branchOffsetMod12));
        assert.equal(mt.geometry.geometryVerified, true);
        if (input.hour === 0) {
            assert.equal(mt.geometry.coLocatedWithMenh, true);
            assert.equal(mt.geometry.branchOffsetMod12, 0);
            assert.equal(mt.geometry.relationKind, 'CO_LOCATED');
        }

        // 2. Tài–Quan: Tam Hợp ±4 (quan_loc - tai_bach mod 12 === 8), NOT opposite
        const tq = axes.byId.tai_quan;
        assert.equal(tq.geometry.branchOffsetMod12, 8);
        assert.equal(tq.geometry.isTamHop, true);
        assert.equal(tq.geometry.inMenhTamHop, true);
        assert.equal(tq.geometry.isOppositePair, false);
        assert.equal(tq.geometry.oppositePalaces.tai_bach, 'phuc_duc');
        assert.equal(tq.geometry.oppositePalaces.quan_loc, 'phu_the');
        assert.equal(tq.geometry.geometryVerified, true);

        // 3. Phúc–Điền: Adjacent +1, NOT opposite
        const pd = axes.byId.phuc_dien;
        assert.equal(pd.geometry.branchOffsetMod12, 1);
        assert.equal(pd.geometry.isAdjacent, true);
        assert.equal(pd.geometry.isOppositePair, false);
        assert.equal(pd.geometry.oppositePalaces.phuc_duc, 'tai_bach');
        assert.equal(pd.geometry.oppositePalaces.dien_trach, 'tu_tuc');
        assert.equal(pd.geometry.geometryVerified, true);

        // 4. Phu–Tử: Adjacent -1 (+11), NOT opposite
        const pt = axes.byId.phu_tu;
        assert.equal(pt.geometry.branchOffsetMod12, 11);
        assert.equal(pt.geometry.isAdjacent, true);
        assert.equal(pt.geometry.isOppositePair, false);
        assert.equal(pt.geometry.oppositePalaces.phu_the, 'quan_loc');
        assert.equal(pt.geometry.oppositePalaces.tu_tuc, 'dien_trach');
        assert.equal(pt.geometry.geometryVerified, true);

        // 5. Di–Nô: Adjacent -1 (+11), NOT opposite
        const dn = axes.byId.di_no;
        assert.equal(dn.geometry.branchOffsetMod12, 11);
        assert.equal(dn.geometry.isAdjacent, true);
        assert.equal(dn.geometry.isOppositePair, false);
        assert.equal(dn.geometry.oppositePalaces.thien_di, 'menh');
        assert.equal(dn.geometry.oppositePalaces.no_boc, 'huynh_de');
        assert.equal(dn.geometry.geometryVerified, true);

        // 6. Phụ–Huynh: Flanking Mệnh ±1 (offset 10 / -2), NOT opposite and NOT adjacent
        const ph = axes.byId.phu_huynh;
        assert.equal(ph.geometry.branchOffsetMod12, 10);
        assert.equal(ph.geometry.flanksMenh, true);
        assert.equal(ph.geometry.isOppositePair, false);
        assert.equal(ph.geometry.isAdjacent, false);
        assert.equal(ph.geometry.oppositePalaces.phu_mau, 'tat_ach');
        assert.equal(ph.geometry.oppositePalaces.huynh_de, 'no_boc');
        assert.equal(ph.geometry.geometryVerified, true);

        // +1. Tật Ách: standalone focal + exact opposite Phụ Mẫu (+6)
        const ta = axes.byId.tat_ach;
        assert.equal(ta.standaloneFocal, true);
        assert.equal(ta.geometry.isStandalone, true);
        assert.equal(ta.geometry.oppositePalaceId, 'phu_mau');
        assert.equal(ta.geometry.branchOffsetToOppositeMod12, 6);
        assert.equal(ta.geometry.branchOffsetFromMenhMod12, 7);
        assert.equal(ta.geometry.isOppositeWithPhuMau, true);
        assert.equal(ta.geometry.geometryVerified, true);
    }

    // Tampered branch geometry fails verification cleanly
    const tampered = structuredClone(normalizedChartCastOf({ ...INPUT_NON_COLOC, name: '' }).chart);
    tampered.palaces.find((p) => p.functionId === 'dien_trach').branchId = tampered.palaces.find((p) => p.functionId === 'phuc_duc').branchId;
    const tamperedAxes = buildSixPlusOneAxesGeometry(tampered, {});
    assert.equal(tamperedAxes.byId.phuc_dien.geometry.geometryVerified, false);
    assert.equal(tamperedAxes.allGeometriesVerified, false);
});

test('Phase I 2: active MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1 Bridges A/B/C preserve exact claims, digests, school attribution, missing-premise narrowing, and non-netting locks', async () => {
    const dto = await buildReleasedSynthesis(INPUT_CROSS_PALACE);
    assert.equal(dto.ok, true);

    const ent = dto.d4Entailment;
    assert.deepEqual(ent, dto.wholeChart.d4Entailment);
    assert.equal(ent.schema, D4_ENTAILMENT_BRIDGE_SCHEMA);
    assert.equal(ent.contract, 'MDC-D4-ENTAIL/1');
    assert.equal(ent.decisionKey, 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1');
    assert.equal(ent.authorityActive, true);
    assert.equal(ent.d4AActive, true);
    assert.equal(ent.d4EntailActive, true);
    assert.equal(ent.status, 'ACTIVE_STRUCTURAL_WITHHELD');
    assert.deepEqual(ent.holds, []);
    assert.equal(ent.method, 'NONE');
    assert.equal(ent.scoring, 'NONE');
    assert.equal(ent.netting, false);
    assert.equal(ent.winner, null);
    assert.equal(ent.eligibleForText, false);
    assert.equal(ent.interpretation, null);
    assert.equal(ent.publication, 'WITHHELD');

    // Bridge A: live AUTHORITY_V2 capability -> d4Synthesis.synthesize()
    const ba = ent.bridgeA_authorityCapability;
    assert.equal(ba.active, true);
    assert.deepEqual(ba.d4Synthesis.holds, []);
    assert.equal(ba.d4Synthesis.method, 'NONE');
    assert.equal(ba.d4Synthesis.scoring, 'NONE');
    assert.equal(ba.d4Synthesis.netting, false);
    assert.equal(ba.d4Synthesis.winner, null);
    assert.equal(ba.d4Synthesis.rawEvaluativeFieldsNullVerified, true);
    assert.equal(ba.d4Synthesis.publication, 'WITHHELD');

    // Bridge B: exact 18 axis rules (5 evidenced + 8 partial + 5 blocked abstaining)
    const bb = ent.bridgeB_axisEntailment;
    assert.equal(bb.active, true);
    assert.equal(bb.totalRules, 18);
    assert.equal(bb.evidencedCount, 5);
    assert.equal(bb.partialCount, 8);
    assert.equal(bb.blockedRuleCount, 5);
    assert.equal(bb.abstainedCount, 13);
    for (const c of bb.axisClaims) {
        assert.match(c.claimId, /^claim:entail:SYNTH-AX-0[1-7]:R-AX0[1-7]-0[1-3]$/);
        assert.match(c.claimDigest, /^[0-9a-f]{64}$/);
        assert.equal(c.attributionFieldsVerified, true);
        assert.equal(c.digestBindingBound, true);
        assert.equal(c.eligibleForText, false);
        assert.equal(c.publication, 'WITHHELD');
        assert.ok(typeof c.schoolAttribution === 'string' && c.schoolAttribution.length > 0);
        if (c.tier === 'IMPLEMENTED') assert.equal(c.state, 'EVIDENCED');
        else assert.equal(c.state, 'UNKNOWN');
    }
    assert.equal(bb.missingPremisePropagation.abstainedClaims.length, 13);
    assert.ok(bb.missingPremisePropagation.missingPremises.length >= 13);
    assert.ok(bb.declaredContradictions.length >= 2);
    assert.ok(bb.declaredContradictions.every((x) => x.bothSidesKept === true && x.winner === null && x.netting === false));
    assert.ok(bb.schoolDisagreements.length >= 2);
    assert.ok(bb.schoolDisagreements.every((x) => x.bothSidesKept === true && x.winner === null && x.winnerProfileId === null && x.netting === false));
    assert.equal(bb.countervailingEvidence.contradiction, false);
    assert.equal(bb.countervailingEvidence.netting, false);
    assert.equal(bb.countervailingEvidence.winner, null);
    assert.equal(bb.countervailingEvidence.bothSidesKept, true);

    // Bridge C: identity-only released unit linkage
    const bc = ent.bridgeC_releasedIdentityLinkage;
    assert.equal(bc.active, true);
    assert.equal(bc.identityOnlyBinding, true);
    assert.equal(bc.withheldExcluded, true);
    assert.equal(bc.zeroProseConcatenation, true);
    assert.equal(bc.linkedUnitCount, dto.wholeChart.evidenceIndex.length);
    assert.ok(bc.linkedUnitCount > 0);
    for (const rc of bc.claims) {
        assert.match(rc.claimDigest, /^[0-9a-f]{64}$/);
        assert.ok(typeof rc.unitId === 'string' && rc.unitId.length > 0);
        assert.ok(typeof rc.contentDigest === 'string' && rc.contentDigest.length > 0);
        assert.equal(rc.eligibleForText, false);
        assert.equal(rc.publication, 'WITHHELD');
    }

    // Whole-chart domain boundary reflects active MDC-D4-ENTAIL/1
    assert.equal(dto.wholeChart.domain.d4.entailment.decision, 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1');
    assert.equal(dto.wholeChart.domain.d4.entailment.status, 'ACTIVE');
    assert.equal(dto.wholeChart.d4ContractBoundary.entailmentActive, true);
    assert.equal(dto.wholeChart.d4ContractBoundary.traceableSummarySeparated, true);
    assert.equal(datedEventProblems(ent).length, 0);
    assert.ok(!/"score"|"verdict"|"rank"/.test(JSON.stringify(ent)));
});

test('Phase I 3: separately governed D4-TRACEABLE-SUMMARY/v1 enforces traceStatus === COMPLETE, full D4-R7 claim-ID traceability, all 6 Vietnamese buckets, and zero withheld leakage', async () => {
    const dto = await buildReleasedSynthesis(INPUT_CROSS_PALACE);
    const sum = dto.d4TraceableSummary;

    assert.deepEqual(sum, dto.wholeChart.d4TraceableSummary);
    assert.equal(sum.schema, D4_TRACEABLE_SUMMARY_SCHEMA);
    assert.equal(sum.separatelyGoverned, true);
    assert.equal(sum.bundledInD4Entailment, false);
    assert.deepEqual(sum.requiredContracts, ['MDC-D4/1#D4-A', 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1']);
    assert.equal(sum.authorityActive, true);
    assert.equal(sum.status, 'READY_STRUCTURAL_WITHHELD');
    assert.equal(sum.traceStatus, 'COMPLETE');
    assert.equal(sum.d4R7TraceabilityComplete, true);
    assert.deepEqual(sum.holds, []);
    assert.equal(sum.method, 'NONE');
    assert.equal(sum.scoring, 'NONE');
    assert.equal(sum.netting, false);
    assert.equal(sum.winner, null);
    assert.equal(sum.winnerProfileId, null);
    assert.equal(sum.freeFormProseAllowed, false);
    assert.equal(sum.definitePredictionsAllowed, false);
    assert.equal(sum.datedEventPredictionsAllowed, false);
    assert.equal(sum.eligibleForText, false);
    assert.equal(sum.publication, 'WITHHELD');
    assert.equal(sum.byteBudgetWithinLimit, true);

    // Fixed audited Vietnamese labels contain zero Han characters
    for (const label of [...Object.values(SUMMARY_SECTION_LABELS_VI), ...Object.values(PALACE_LABELS_VI)]) {
        assert.equal(typeof label, 'string');
        assert.ok(!HAN.test(label), `label must not contain Han characters: ${label}`);
    }

    // All 6 summary buckets present & D4-R7 verified against actually served released units
    const servedMap = new Map(dto.wholeChart.evidenceIndex.map((e) => [e.unitId, e.contentDigest]));
    assert.ok(sum.primaryStructuralThemes.length > 0);
    assert.ok(sum.supportingEvidence.length > 0);
    assert.ok(sum.mitigatingAggravatingConditions.length > 0);
    assert.ok(sum.contradictions.length >= 2);
    assert.ok(sum.schoolDifferences.length >= 3);
    assert.ok(sum.unresolvedGaps.length > 0);

    for (const entry of [...sum.primaryStructuralThemes, ...sum.supportingEvidence, ...sum.mitigatingAggravatingConditions]) {
        assert.ok(typeof entry.claimId === 'string' && entry.claimId.length > 0);
        assert.match(entry.claimDigest, /^[0-9a-f]{64}$/);
        assert.ok(servedMap.has(entry.unitId), `unitId must be actually released & served on chart: ${entry.unitId}`);
        assert.equal(entry.contentDigest, servedMap.get(entry.unitId), `contentDigest must match served unit: ${entry.unitId}`);
        assert.ok(!withheldUnitIds.has(entry.unitId), `WITHHELD unit must never leak: ${entry.unitId}`);
    }

    // Zero WITHHELD candidate IDs anywhere in d4Entailment or d4TraceableSummary
    const serialized = JSON.stringify({ ent: dto.d4Entailment, sum });
    for (const wId of withheldUnitIds) {
        assert.ok(!serialized.includes(wId), `WITHHELD unit leaked into controlled synthesis: ${wId}`);
    }
    assert.equal(datedEventProblems(sum).length, 0);
    assert.ok(!/"score"|"verdict"|"rank"/.test(serialized));
});

test('Phase I 4: D4-TRACEABLE-SUMMARY/v1 fails closed when selection trace is incomplete', async () => {
    const chart = normalizedChartCastOf({ ...INPUT_NON_COLOC, name: '' }).chart;
    const host = chart.palaces.find((p) => p.stars.some((s) => s.category === 'chinh_tinh'));
    const major = host.stars.find((s) => s.category === 'chinh_tinh');
    const incompleteRuntime = {
        activeDecisionIds: () => ['MDC-D4/1#D4-A', 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1'],
        authorizedSelections: () => [{ starId: major.starId, palaceId: host.functionId }],
        interpretIdentified: () => ({
            response: { availability: 'not_evaluable', interpretations: [] },
            served: [],
            undetermined: [],
            traceStatus: 'RESPONSE_BUDGET_EXCEEDED',
        }),
    };
    const dto = await buildReleasedSynthesis(INPUT_NON_COLOC, { v3Runtime: incompleteRuntime, authority: liveAuthority });
    assert.equal(dto.ok, true);
    assert.equal(dto.d4TraceableSummary.status, 'WITHHELD_INCOMPLETE_TRACE');
    assert.equal(dto.d4TraceableSummary.traceStatus, 'INCOMPLETE_TRACE');
    assert.equal(dto.d4TraceableSummary.d4R7TraceabilityComplete, false);
    assert.deepEqual(dto.d4TraceableSummary.primaryStructuralThemes, []);
    assert.deepEqual(dto.d4TraceableSummary.supportingEvidence, []);
    assert.ok(dto.d4TraceableSummary.incompleteTracePalaces.some((x) => x.traceStatus === 'RESPONSE_BUDGET_EXCEEDED'));
});

test('Phase I 5: fail-closed UNRESOLVED_AUTHORITY without active MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1 (null, forged, simulated)', async () => {
    const forged = Object.freeze({
        kind: 'b3-domain-contract-authority',
        adopted: true,
        simulated: false,
        decisions: ['MDC-D4/1#D4-A', 'MDC-D4-ENTAIL/1#D4-ENTAILMENT-V1'],
    });
    for (const badAuth of [null, undefined, {}, forged, createSimulatedAdoption()]) {
        const dto = buildReleasedChartSynthesis(INPUT_NON_COLOC, { authority: badAuth });
        assert.equal(dto.ok, true);

        const ent = dto.d4Entailment;
        assert.equal(ent.authorityActive, false);
        assert.equal(ent.status, 'UNRESOLVED_AUTHORITY');
        assert.ok(ent.holds.includes('D4_NOT_ADOPTED'));
        assert.ok(ent.holds.includes('D4_ENTAILMENT_NOT_ADOPTED'));
        assert.deepEqual(ent.bridgeB_axisEntailment.axisClaims, []);
        assert.deepEqual(ent.bridgeC_releasedIdentityLinkage.claims, []);
        assert.equal(ent.method, 'NONE');
        assert.equal(ent.scoring, 'NONE');
        assert.equal(ent.netting, false);
        assert.equal(ent.winner, null);
        assert.equal(ent.publication, 'WITHHELD');

        const sum = dto.d4TraceableSummary;
        assert.equal(sum.authorityActive, false);
        assert.equal(sum.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(sum.traceStatus, 'INCOMPLETE_AUTHORITY');
        assert.equal(sum.d4R7TraceabilityComplete, false);
        assert.deepEqual(sum.primaryStructuralThemes, []);
        assert.deepEqual(sum.supportingEvidence, []);
        assert.equal(sum.publication, 'WITHHELD');

        // Direct buildD4TraceableSummary call also fails closed
        const direct = buildD4TraceableSummary({ authority: badAuth });
        assert.equal(direct.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(direct.traceStatus, 'INCOMPLETE_AUTHORITY');
    }
});

test('Phase I 6 (F2/SEC-02): WITHHELD_TRACEABILITY_ERROR strictly clears all 6 summary buckets and referenced claim/unit IDs', () => {
    const validDigest = 'a'.repeat(64);
    const badEvidenceSummary = buildD4TraceableSummary({
        authority: liveAuthority,
        evidenceIndex: [
            {
                unitId: 'P2:tu_vi:menh:1',
                contentDigest: validDigest,
                homeFunctionId: 'menh',
                starId: 'tu_vi',
                hostCategory: 'chinh_tinh',
                sourcePolarity: 'favourable',
                sourceAttribution: 'Toàn Thư',
            },
            {
                // Missing contentDigest -> fails D4-R7 verification
                unitId: 'P2:unverified:menh:1',
                contentDigest: '',
                homeFunctionId: 'menh',
                starId: 'thien_phu',
                hostCategory: 'chinh_tinh',
                sourcePolarity: 'unfavourable',
                sourceAttribution: 'Toàn Thư',
            },
        ],
    });
    assert.equal(badEvidenceSummary.authorityActive, true);
    assert.equal(badEvidenceSummary.status, 'WITHHELD_TRACEABILITY_ERROR');
    assert.equal(badEvidenceSummary.traceStatus, 'INCOMPLETE_CLAIM_TRACE');
    assert.equal(badEvidenceSummary.d4R7TraceabilityComplete, false);
    assert.deepEqual(badEvidenceSummary.holds, ['D4_R7_CLAIM_TRACE_INCOMPLETE']);
    assert.deepEqual(badEvidenceSummary.primaryStructuralThemes, []);
    assert.deepEqual(badEvidenceSummary.supportingEvidence, []);
    assert.deepEqual(badEvidenceSummary.mitigatingAggravatingConditions, []);
    assert.deepEqual(badEvidenceSummary.contradictions, []);
    assert.deepEqual(badEvidenceSummary.schoolDifferences, []);
    assert.deepEqual(badEvidenceSummary.unresolvedGaps, []);
    assert.deepEqual(badEvidenceSummary.referencedClaimIds, []);
    assert.deepEqual(badEvidenceSummary.referencedUnitIds, []);

    // Tampered countervailing reference pointing at an unserved unit also fails closed and clears all 6 buckets
    const tamperedCountervailing = buildD4TraceableSummary({
        authority: liveAuthority,
        evidenceIndex: [
            {
                unitId: 'P2:tu_vi:menh:1',
                contentDigest: validDigest,
                homeFunctionId: 'menh',
                starId: 'tu_vi',
                hostCategory: 'chinh_tinh',
                sourcePolarity: 'favourable',
                sourceAttribution: 'Toàn Thư',
            },
        ],
        unresolvedAndCountervailing: {
            palaceCountervailingGroups: [{
                groupId: 'grp:menh',
                functionId: 'menh',
                sides: {
                    favourable: [{ unitId: 'P2:tu_vi:menh:1', contentDigest: validDigest }],
                    unfavourable: [{ unitId: 'P2:forged_unserved:menh:1', contentDigest: 'b'.repeat(64) }],
                },
            }],
        },
    });
    assert.equal(tamperedCountervailing.status, 'WITHHELD_TRACEABILITY_ERROR');
    assert.equal(tamperedCountervailing.traceStatus, 'INCOMPLETE_CLAIM_TRACE');
    assert.equal(tamperedCountervailing.d4R7TraceabilityComplete, false);
    assert.deepEqual(tamperedCountervailing.primaryStructuralThemes, []);
    assert.deepEqual(tamperedCountervailing.supportingEvidence, []);
    assert.deepEqual(tamperedCountervailing.mitigatingAggravatingConditions, []);
    assert.deepEqual(tamperedCountervailing.contradictions, []);
    assert.deepEqual(tamperedCountervailing.schoolDifferences, []);
    assert.deepEqual(tamperedCountervailing.unresolvedGaps, []);
    assert.deepEqual(tamperedCountervailing.referencedClaimIds, []);
    assert.deepEqual(tamperedCountervailing.referencedUnitIds, []);
});

test('Phase I 7 (F4 & F5): malformed direct inputs never throw TypeError, and menh_than binds than.functionId to exact canonical offset', () => {
    // F5: Mismatched than.functionId at a valid even offset MUST fail menh_than geometryVerified
    for (const [offset, wrongFn] of [[0, 'thien_di'], [2, 'phu_the'], [4, 'tai_bach'], [6, 'tai_bach'], [8, 'quan_loc'], [10, 'phuc_duc']]) {
        const chart = structuredClone(normalizedChartCastOf({ ...INPUT_NON_COLOC, name: '' }).chart);
        const menh = chart.palaces.find((p) => p.functionId === 'menh');
        for (const p of chart.palaces) p.isThan = false;
        const targetBranch = ((menh.branchId - 1 + offset) % 12) + 1;
        const target = chart.palaces.find((p) => p.branchId === targetBranch);
        target.isThan = true;
        target.functionId = wrongFn;
        const axes = buildSixPlusOneAxesGeometry(chart, {});
        assert.equal(axes.byId.menh_than.geometry.branchOffsetMod12, offset);
        assert.equal(axes.byId.menh_than.geometry.geometryVerified, false, `offset ${offset} with wrong fn ${wrongFn} must fail`);
        assert.equal(axes.allGeometriesVerified, false);
    }

    // F4: Malformed direct inputs across buildSixPlusOneAxesGeometry, buildD4EntailmentBridge, buildD4TraceableSummary
    const malformedAxes1 = buildSixPlusOneAxesGeometry(null, null);
    assert.equal(malformedAxes1.allGeometriesVerified, false);
    const malformedAxes2 = buildSixPlusOneAxesGeometry({ palaces: [null, undefined, { functionId: 'menh', branchId: 'bad' }] }, 'bad');
    assert.equal(malformedAxes2.allGeometriesVerified, false);

    assert.equal(buildD4EntailmentBridge(null).status, 'UNRESOLVED_AUTHORITY');
    const malformedEnt = buildD4EntailmentBridge({
        chart: { palaces: [null, { functionId: 'menh', branchId: 1, stars: [null, 'bad'] }, { stars: 'not-array' }] },
        palaces: [null, { functionId: 'menh', groups: { unresolved: [null, 'bad'] } }],
        evidenceIndex: [null, 'bad', {}],
        unresolvedAndCountervailing: { palaceCountervailingGroups: [null, { sides: { favourable: 'bad', unfavourable: [null] } }], chartWideCountervailingPairs: 'bad' },
        axes6Plus1: { byId: null },
        authority: liveAuthority,
    });
    assert.equal(malformedEnt.status, 'ACTIVE_STRUCTURAL_WITHHELD');
    assert.equal(malformedEnt.bridgeC_releasedIdentityLinkage.linkedUnitCount, 0);

    assert.equal(buildD4TraceableSummary(null).status, 'UNRESOLVED_AUTHORITY');
    const malformedSum = buildD4TraceableSummary({
        palaces: 'bad',
        evidenceIndex: 'bad',
        unresolvedAndCountervailing: {
            palaceCountervailingGroups: 'bad',
            chartWideCountervailingPairs: [{
                pairId: 'p1',
                favourable: { unitId: 'U1', contentDigest: 'a'.repeat(64) },
                countervailing: { unitId: 'U2', contentDigest: 'b'.repeat(64) },
                polarities: 123,
            }],
            unreleasedPalaceNotices: 'bad',
            undeterminedUnits: [null],
        },
        d4Entailment: {
            bridgeB_axisEntailment: {
                declaredContradictions: [null, { basis: 'DISPUTE', claimIds: 'not-iterable' }],
                schoolDisagreements: [null, { disputeId: 'd1', axisId: 'menh_than', claimIds: null, schools: 42 }],
                missingPremisePropagation: { abstainedClaims: [null, { claimId: 'c1', abstentionReasons: 'not-iterable' }] },
            },
            bridgeC_releasedIdentityLinkage: { claims: 'not-array' },
        },
        vcdStructuralEvidence: { schoolComparison: { schools: 'not-iterable' } },
        axes6Plus1: { byId: { menh_than: { axisId: 'menh_than', palaceIds: 'not-iterable' } } },
        authority: liveAuthority,
    });
    // Chart-wide sample references U1/U2 not in evidenceIndex -> cleanly fails closed WITHHELD_TRACEABILITY_ERROR without throwing TypeError
    assert.equal(malformedSum.status, 'WITHHELD_TRACEABILITY_ERROR');
    assert.deepEqual(malformedSum.primaryStructuralThemes, []);
    assert.deepEqual(malformedSum.referencedClaimIds, []);
});
