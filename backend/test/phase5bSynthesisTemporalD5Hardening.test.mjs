// Phase 5B Hardening Verification Suite: Controlled Synthesis D4, M6 Bridge Hold Hygiene,
// D5 Menh VCD Zero-Borrowing Structural Geometry, and Temporal Display Public Boundary Gates.
import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { getCachedPublishedDomainAuthority, loadPublishedDomainAuthority, PUBLISHED_DOMAIN_AUTHORITY_BASE } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    D5_MENH_STRUCT_SCHEMA,
    D5_MENH_STRUCT_V1_KEY,
    evaluateD5MenhStructuralGeometry,
    inspectD5MenhStructuralGeometryInert,
} from '../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import {
    BRIGHTNESS_AUTHORITY,
    OD_CT13_01_PALACES,
    brightnessAuthorityOf,
    buildReleasedSynthesis,
    buildD4ContractBoundary,
    buildD4EntailmentBridge,
    buildD4TraceableSummary,
    buildControlledSevenThemesSynthesis,
    buildPhase4WholeChartIntelligence,
    buildSixPlusOneAxesGeometry,
    authorizePublicD4Summary,
    SYNTH_AXIS_IDS,
} from '../src/interpretation/releasedSynthesis.js';
import { deriveVerifiedLiveV3AuthoritySync } from '../private/integrationHub/m6EvidenceBridge.js';
import { prepareTemporalNatal, buildTemporalContext } from '../src/knowledge/semantics/interpretationV3/temporalContext.js';
import {
    prepareTemporalEvaluationNatal,
    buildTemporalEvaluation,
    datedEventProblems,
} from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { buildTemporalClauseReadiness, validateTemporalClauseReadiness } from '../src/knowledge/semantics/interpretationV3/temporalClauseReadiness.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {
    D7_ASSESS_V1_KEY,
    TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES,
    evaluatePublicTemporalDisplaySurface,
    buildSharedTemporalIntelligenceEnvelope,
} from '../src/time/sharedTemporalDisplay.js';

const liveAuthority = getCachedPublishedDomainAuthority();
assert.ok(liveAuthority, 'live Scope-006 combined AUTHORITY_V2 capability must load');
const preScope006Authority = loadPublishedDomainAuthority(undefined, Date.now(), PUBLISHED_DOMAIN_AUTHORITY_BASE, 'fd6c5e1ad851531c5b3273fdcfc70be535bb4759');
assert.ok(preScope006Authority, 'pre-Scope-006 (fd6c5e1a) capability must load for negative controls');

const BIRTH_1990 = Object.freeze({ day: 15, month: 6, year: 1990, hour: 10, gender: 1 });
const BIRTH_1984 = Object.freeze({ day: 15, month: 6, year: 1984, hour: 8, gender: -1 });
const BASE_VIEW = Object.freeze({ date: { day: 1, month: 6, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' });

function findRealMenhVcdCharts() {
    let cleanVcd = null;
    let menhMarkerVcd = null;
    let diMarkerVcd = null;
    let nonVcd = null;
    const hasMarker = (p) => Boolean(p?.isTuan || p?.isTriet || (p?.stars ?? []).some((s) => s.category === 'marker' || s.starId === 'tuan' || s.starId === 'triet'));
    const checkInput = (input) => {
        const cast = normalizedChartCastOf({ ...input, name: '' });
        if (!cast?.chart?.ok) return;
        const ch = cast.chart;
        const menh = ch.palaces.find((p) => p.functionId === 'menh');
        const di = ch.palaces.find((p) => p.functionId === 'thien_di');
        const isVcd = !(menh?.stars ?? []).some((s) => s.category === 'chinh_tinh');
        if (!isVcd) {
            if (!nonVcd) nonVcd = ch;
            return;
        }
        const mMark = hasMarker(menh);
        const dMark = hasMarker(di);
        if (!mMark && !dMark && !cleanVcd) cleanVcd = ch;
        else if (mMark && !menhMarkerVcd) menhMarkerVcd = ch;
        else if (!mMark && dMark && !diMarkerVcd) diMarkerVcd = ch;
    };
    for (const seed of [
        { day: 1, month: 1, year: 1970, hour: 4, gender: 1 },
        { day: 2, month: 4, year: 1970, hour: 2, gender: 1 },
        { day: 15, month: 4, year: 1970, hour: 6, gender: 1 },
        { day: 15, month: 6, year: 1990, hour: 10, gender: 1 },
        { day: 15, month: 3, year: 1970, hour: 12, gender: 1 },
        { day: 15, month: 11, year: 1971, hour: 16, gender: 1 },
    ]) {
        checkInput(seed);
    }
    for (let y = 1989; y <= 1993 && (!cleanVcd || !menhMarkerVcd || !diMarkerVcd || !nonVcd); y += 1) {
        for (let m = 1; m <= 12 && (!cleanVcd || !menhMarkerVcd || !diMarkerVcd || !nonVcd); m += 1) {
            for (let d = 1; d <= 28 && (!cleanVcd || !menhMarkerVcd || !diMarkerVcd || !nonVcd); d += 4) {
                for (let h = 0; h <= 22 && (!cleanVcd || !menhMarkerVcd || !diMarkerVcd || !nonVcd); h += 2) {
                    checkInput({ day: d, month: m, year: y, hour: h, gender: 1 });
                }
            }
        }
    }
    return { cleanVcd, menhMarkerVcd, diMarkerVcd, nonVcd };
}

test('Phase 5B 1: D4 public summary strictly WITHHELD without MDC-D4-SUMMARY/1#D4-SUMMARY-V1; neutral/mixed separated, static summaryLinesVi, tat_ach preserved, trace/tamper/uncertainty fail closed', async () => {
    const syn = await buildReleasedSynthesis({ ...BIRTH_1990, name: '' }, { authority: liveAuthority });
    assert.equal(syn.ok, true);

    // 1a. D4-SUMMARY-V1 boundary: unadopted on pre-Scope-006 (fd6c5e1a) -> publicSummary strictly withheld; active on live Scope-006 (53879db4)
    const preBoundary = buildD4ContractBoundary(null, preScope006Authority);
    assert.equal(preBoundary.d4Active, true);
    assert.equal(preBoundary.entailmentActive, true);
    assert.equal(preBoundary.summaryActive, false);
    assert.equal(preBoundary.publicSummaryAuthorized, false);

    const boundary = buildD4ContractBoundary(null, liveAuthority);
    assert.equal(boundary.d4Active, true);
    assert.equal(boundary.entailmentActive, true);
    assert.equal(boundary.summaryActive, true);
    assert.equal(boundary.publicSummaryAuthorized, true);

    const synPre = await buildReleasedSynthesis({ ...BIRTH_1990, name: '' }, { authority: preScope006Authority });
    const p4Pre = synPre.wholeChart.phase4WholeChartIntelligence;
    const sumPre = synPre.wholeChart.d4TraceableSummary;
    assert.equal(sumPre.d4SummaryActive, false);
    assert.equal(sumPre.publicSummaryAuthorized, false);
    assert.deepEqual(sumPre.publicSummary, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assert.equal(p4Pre.d4SummaryActive, false);
    assert.equal(p4Pre.publicSummaryAuthorized, false);
    assert.deepEqual(p4Pre.publicSummary, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assert.deepEqual(authorizePublicD4Summary({
        d4TraceableSummary: sumPre,
        sevenThemes: p4Pre.sevenThemes,
        authority: preScope006Authority,
    }), { availability: 'withheld', interpretation: null, method: 'NONE' });

    const p4 = syn.wholeChart.phase4WholeChartIntelligence;
    const sum = syn.wholeChart.d4TraceableSummary;
    assert.equal(sum.d4SummaryActive, true);
    assert.equal(sum.publicSummaryAuthorized, false);
    assert.deepEqual(sum.publicSummary, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assert.equal(p4.d4SummaryActive, true);

    const simWithD4 = createSimulatedAdoption({ decisions: [DK.D4_A, DK.D4_ENTAILMENT_V1] });
    const forgedSummaryAuth = { kind: 'b3-domain-contract-authority', decisions: [DK.D4_A, DK.D4_ENTAILMENT_V1, 'MDC-D4-SUMMARY/1#D4-SUMMARY-V1'] };
    for (const badAuth of [null, {}, simWithD4, forgedSummaryAuth]) {
        assert.deepEqual(authorizePublicD4Summary({
            d4TraceableSummary: sum,
            sevenThemes: p4.sevenThemes,
            authority: badAuth,
        }), { availability: 'withheld', interpretation: null, method: 'NONE' });
    }

    // 1b. SYNTH-AX-01..07 alignment & tat_ach preservation
    assert.deepEqual(p4.sevenThemes.axisCatalog, [...SYNTH_AXIS_IDS]);
    assert.equal(p4.sevenThemes.all6Plus1AxesCovered, true);
    assert.equal(p4.sevenThemes.tatAchAxisPreserved, true);
    assert.ok(p4.sevenThemes.themesById.strengths_vulnerabilities.contractAxisIds.includes('SYNTH-AX-07'));
    assert.ok(p4.sevenThemes.themesById.strengths_vulnerabilities.axisIds.includes('tat_ach'));

    // 1c. Static summaryLinesVi (no count interpolation) + neutral/mixed separated from supporting/countervailing
    const digestA = 'a'.repeat(64);
    const digestB = 'b'.repeat(64);
    const digestC = 'c'.repeat(64);
    const digestD = 'd'.repeat(64);
    const mixedEvidence = [
        { unitId: 'P2:tu_vi:menh:1', homeFunctionId: 'menh', starId: 'tu_vi', hostCategory: 'chinh_tinh', sourcePolarity: 'favourable', contentDigest: digestA },
        { unitId: 'P2:kinh_duong:menh:1', homeFunctionId: 'menh', starId: 'kinh_duong', hostCategory: 'phu_tinh', sourcePolarity: 'unfavourable', contentDigest: digestB },
        { unitId: 'P2:van_xuong:menh:1', homeFunctionId: 'menh', starId: 'van_xuong', hostCategory: 'phu_tinh', sourcePolarity: 'neutral', contentDigest: digestC },
        { unitId: 'P2:thien_khoi:menh:1', homeFunctionId: 'menh', starId: 'thien_khoi', hostCategory: 'phu_tinh', sourcePolarity: 'mixed', contentDigest: digestD },
    ];
    const castChart = normalizedChartCastOf({ ...BIRTH_1990, name: '' }).chart;
    const mixedThemes = buildControlledSevenThemesSynthesis({
        chart: castChart,
        birth: BIRTH_1990,
        evidenceIndex: mixedEvidence,
        axes6Plus1: buildSixPlusOneAxesGeometry(castChart),
        authority: liveAuthority,
    });
    const pers = mixedThemes.themesById.personality_behavior;
    assert.ok(pers.supportingEvidenceIds.includes('P2:tu_vi:menh:1'));
    assert.ok(!pers.supportingEvidenceIds.includes('P2:van_xuong:menh:1'));
    assert.ok(!pers.supportingEvidenceIds.includes('P2:thien_khoi:menh:1'));
    assert.ok(pers.countervailingEvidenceIds.includes('P2:kinh_duong:menh:1'));
    assert.ok(!pers.countervailingEvidenceIds.includes('P2:van_xuong:menh:1'));
    assert.ok(!pers.countervailingEvidenceIds.includes('P2:thien_khoi:menh:1'));
    assert.deepEqual(pers.neutralOrMixedEvidenceIds, ['P2:van_xuong:menh:1', 'P2:thien_khoi:menh:1']);
    assert.equal(pers.counts.neutralOrMixed, 2);
    for (const line of pers.summaryLinesVi) {
        assert.doesNotMatch(line, /\b\d+\s+(?:chỉ dấu|điểm|cổng)/u, 'summaryLinesVi must be static templates without dynamic counts');
    }
    assert.deepEqual(datedEventProblems(mixedThemes), []);

    // 1d. SELECTION_TRACE_INCOMPLETE scan in palaces[].groups.unresolved & unknownPropagation.items
    const tamperedPalaces = structuredClone(syn.palaces);
    tamperedPalaces[0].groups.unresolved.push({ kind: 'SELECTION_TRACE_INCOMPLETE', starId: 'tu_vi' });
    const traceSummary = buildD4TraceableSummary({
        palaces: tamperedPalaces,
        evidenceIndex: syn.wholeChart.evidenceIndex,
        unresolvedAndCountervailing: syn.wholeChart.unresolvedAndCountervailing,
        d4Entailment: syn.wholeChart.d4Entailment,
        axes6Plus1: syn.wholeChart.axes6Plus1,
        authority: liveAuthority,
    });
    assert.equal(traceSummary.status, 'WITHHELD_INCOMPLETE_TRACE');
    assert.equal(traceSummary.traceStatus, 'INCOMPLETE_TRACE');

    const traceThemes = buildControlledSevenThemesSynthesis({
        chart: castChart,
        palaces: tamperedPalaces,
        evidenceIndex: syn.wholeChart.evidenceIndex,
        authority: liveAuthority,
    });
    assert.equal(traceThemes.status, 'INCOMPLETE_TRACE');
    assert.equal(traceThemes.traceStatus, 'INCOMPLETE_TRACE');
    assert.deepEqual(traceThemes.themesById.personality_behavior.supportingEvidenceIds, []);
    assert.deepEqual(traceThemes.themesById.personality_behavior.neutralOrMixedEvidenceIds, []);

    const unknownTraceThemes = buildControlledSevenThemesSynthesis({
        chart: castChart,
        evidenceIndex: mixedEvidence,
        unknownPropagation: { items: [{ code: 'SELECTION_TRACE_INCOMPLETE', functionId: 'menh' }] },
        authority: liveAuthority,
    });
    assert.equal(unknownTraceThemes.status, 'INCOMPLETE_TRACE');

    // 1e. Tampered (unitId, contentDigest) or claimDigest fails closed WITHHELD_TRACEABILITY_ERROR
    const badDigestThemes = buildControlledSevenThemesSynthesis({
        chart: castChart,
        evidenceIndex: [{ unitId: 'P2:tu_vi:menh:1', homeFunctionId: 'menh', contentDigest: 'not-a-sha256' }],
        authority: liveAuthority,
    });
    assert.equal(badDigestThemes.ok, false);
    assert.equal(badDigestThemes.status, 'WITHHELD_TRACEABILITY_ERROR');
    assert.equal(badDigestThemes.traceStatus, 'INCOMPLETE_CLAIM_TRACE');

    const bridgeC = buildD4EntailmentBridge({
        chart: castChart,
        evidenceIndex: mixedEvidence,
        axes6Plus1: buildSixPlusOneAxesGeometry(castChart),
        unresolvedAndCountervailing: syn.wholeChart.unresolvedAndCountervailing,
        authority: liveAuthority,
    });
    const badBridgeC = structuredClone(bridgeC);
    badBridgeC.bridgeC_releasedIdentityLinkage.claims.push({
        claimId: 'claim:released:P2:tu_vi:menh:1',
        claimDigest: 'f'.repeat(64),
        unitId: 'P2:tu_vi:menh:1',
        contentDigest: 'e'.repeat(64), // disagrees with mixedEvidence digestA
    });
    const bridgeTamperedThemes = buildControlledSevenThemesSynthesis({
        chart: castChart,
        evidenceIndex: mixedEvidence,
        d4Entailment: badBridgeC,
        authority: liveAuthority,
    });
    assert.equal(bridgeTamperedThemes.ok, false);
    assert.equal(bridgeTamperedThemes.status, 'WITHHELD_TRACEABILITY_ERROR');

    // 1e-F01: Forged 64-hex claimDigest in bridgeC.claims or malformed item.claimDigest in evidenceIndex must fail closed
    const forgedBridgeCClaimDigest = structuredClone(syn.wholeChart.d4Entailment);
    forgedBridgeCClaimDigest.bridgeC_releasedIdentityLinkage.claims[0].claimDigest = '0'.repeat(64);
    const f01BridgeSum = buildD4TraceableSummary({
        palaces: syn.palaces,
        evidenceIndex: syn.wholeChart.evidenceIndex,
        unresolvedAndCountervailing: syn.wholeChart.unresolvedAndCountervailing,
        d4Entailment: forgedBridgeCClaimDigest,
        axes6Plus1: syn.wholeChart.axes6Plus1,
        authority: liveAuthority,
    });
    assert.equal(f01BridgeSum.status, 'WITHHELD_TRACEABILITY_ERROR');
    assert.equal(f01BridgeSum.traceStatus, 'INCOMPLETE_CLAIM_TRACE');

    const badItemClaimEvidence = structuredClone(mixedEvidence);
    badItemClaimEvidence[0].claimDigest = 'not-valid-hex';
    const f01ItemClaimSum = buildD4TraceableSummary({
        evidenceIndex: badItemClaimEvidence,
        authority: liveAuthority,
    });
    assert.equal(f01ItemClaimSum.status, 'WITHHELD_TRACEABILITY_ERROR');
    assert.equal(f01ItemClaimSum.traceStatus, 'INCOMPLETE_CLAIM_TRACE');

    // 1e-F02: Empty/null unitId or contentDigest in palaceCountervailingGroups or chartWideCountervailingPairs must fail closed (never silently dropped)
    const f02GroupSum = buildD4TraceableSummary({
        authority: liveAuthority,
        evidenceIndex: mixedEvidence.slice(0, 2),
        unresolvedAndCountervailing: {
            palaceCountervailingGroups: [{
                groupId: 'grp:menh',
                functionId: 'menh',
                sides: {
                    favourable: [{ unitId: 'P2:tu_vi:menh:1', contentDigest: digestA }, { unitId: '', contentDigest: null }],
                    unfavourable: [{ unitId: 'P2:kinh_duong:menh:1', contentDigest: digestB }],
                },
            }],
        },
    });
    assert.equal(f02GroupSum.status, 'WITHHELD_TRACEABILITY_ERROR');
    assert.equal(f02GroupSum.traceStatus, 'INCOMPLETE_CLAIM_TRACE');

    const f02WideSum = buildD4TraceableSummary({
        authority: liveAuthority,
        evidenceIndex: mixedEvidence.slice(0, 2),
        unresolvedAndCountervailing: {
            palaceCountervailingGroups: [],
            chartWideCountervailingPairs: [{
                pairId: 'pair:tampered',
                favourable: { unitId: '', contentDigest: digestA },
                countervailing: { unitId: 'P2:kinh_duong:menh:1', contentDigest: digestB },
            }],
        },
    });
    assert.equal(f02WideSum.status, 'WITHHELD_TRACEABILITY_ERROR');
    assert.equal(f02WideSum.traceStatus, 'INCOMPLETE_CLAIM_TRACE');

    // 1e-F03: Orphan unitId in palaces[].evidence or bridgeC.claims absent from evidenceIndex must fail closed
    const orphanPalaceEvidence = [{
        functionId: 'menh',
        evidence: [{ unitId: 'P2:orphan_absent:menh:1', contentDigest: digestA }],
        groups: { unresolved: [] },
    }];
    const f03OrphanPalaceThemes = buildControlledSevenThemesSynthesis({
        chart: castChart,
        palaces: orphanPalaceEvidence,
        evidenceIndex: mixedEvidence,
        authority: liveAuthority,
    });
    assert.equal(f03OrphanPalaceThemes.ok, false);
    assert.equal(f03OrphanPalaceThemes.status, 'WITHHELD_TRACEABILITY_ERROR');
    assert.equal(f03OrphanPalaceThemes.traceStatus, 'INCOMPLETE_CLAIM_TRACE');

    const orphanBridgeC = structuredClone(bridgeC);
    orphanBridgeC.bridgeC_releasedIdentityLinkage.claims.push({
        claimId: 'claim:released:P2:orphan_bridge:menh:1',
        claimDigest: 'f'.repeat(64),
        unitId: 'P2:orphan_bridge:menh:1',
        contentDigest: digestA,
    });
    const f03OrphanBridgeThemes = buildControlledSevenThemesSynthesis({
        chart: castChart,
        evidenceIndex: mixedEvidence,
        d4Entailment: orphanBridgeC,
        authority: liveAuthority,
    });
    assert.equal(f03OrphanBridgeThemes.ok, false);
    assert.equal(f03OrphanBridgeThemes.status, 'WITHHELD_TRACEABILITY_ERROR');
    assert.equal(f03OrphanBridgeThemes.traceStatus, 'INCOMPLETE_CLAIM_TRACE');

    // 1f. calendarUncertain || hourUncertain clears public evidence arrays cleanly
    const uncertainThemes = buildControlledSevenThemesSynthesis({
        chart: castChart,
        evidenceIndex: mixedEvidence,
        calendarUncertain: true,
        hourUncertain: true,
        authority: liveAuthority,
    });
    assert.equal(uncertainThemes.status, 'UNRESOLVED_CALENDAR_OR_HOUR');
    assert.equal(uncertainThemes.publicEvidenceClearedForUncertainty, true);
    for (const theme of uncertainThemes.themes) {
        assert.deepEqual(theme.supportingEvidenceIds, []);
        assert.deepEqual(theme.countervailingEvidenceIds, []);
        assert.deepEqual(theme.neutralOrMixedEvidenceIds, []);
    }
    const uncertainSum = buildD4TraceableSummary({
        palaces: syn.palaces,
        evidenceIndex: syn.wholeChart.evidenceIndex,
        unresolvedAndCountervailing: syn.wholeChart.unresolvedAndCountervailing,
        d4Entailment: syn.wholeChart.d4Entailment,
        axes6Plus1: syn.wholeChart.axes6Plus1,
        calendarUncertain: true,
        authority: liveAuthority,
    });
    assert.equal(uncertainSum.publicEvidenceClearedForUncertainty, true);
    assert.deepEqual(uncertainSum.primaryStructuralThemes, []);
    assert.deepEqual(uncertainSum.supportingEvidence, []);
    assert.deepEqual(uncertainSum.mitigatingAggravatingConditions, []);
    assert.deepEqual(uncertainSum.publicSummary, { availability: 'withheld', interpretation: null, method: 'NONE' });
});

test('Phase 5B 2: M6 bridge cleans stale NEVER_ACTIVATED_HOLD_PREFIXES while keeping D2/D4/D5/D7 inert & blocking untrusted runtime spoofs', () => {
    const liveSync = deriveVerifiedLiveV3AuthoritySync().liveV3AuthoritySync;
    assert.equal(liveSync.d2Activated, false);
    assert.equal(liveSync.d4Activated, false);
    assert.equal(liveSync.d5Activated, false);
    assert.equal(liveSync.d7Activated, false);
    assert.equal(liveSync.publication, 'WITHHELD');
    assert.equal(liveSync.editorialRelease, 'WITHHELD');
    assert.equal(liveSync.interpretationAllowed, false);
    for (const k of ['d2', 'd4', 'd5', 'd7']) {
        assert.equal(liveSync.liveDomainStatus[k], 'NOT_ADOPTED');
        assert.equal(liveSync.effectiveDomainStatus[k], 'NOT_ADOPTED');
    }

    const spoofRuntime = {
        activeDecisionIds: () => [
            DK.D1,
            DK.D2_STRUCT,
            DK.D4_A,
            'MDC-D4-SUMMARY/1#D4-SUMMARY-V1',
            'MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1',
            'MDC-D7-ASSESS/1#D7-ASSESS-V1',
            'MDC-D5/1#D5-VCD',
            DK.D7_LN1,
        ],
    };
    const spoofSync = deriveVerifiedLiveV3AuthoritySync(spoofRuntime).liveV3AuthoritySync;
    assert.equal(spoofSync.syncStatus, 'SYNCED_WITH_UNVERIFIED_KEYS_STRIPPED');
    assert.deepEqual(spoofSync.verifiedActiveDecisionIds, [DK.D1]);
    assert.equal(spoofSync.rejectedUnverifiedDecisionKeys.length, 7);
});

test('Phase 5B 3: D5 Menh VCD structural geometry is strictly INERT/fail-closed without D5-MENH-STRUCT-V1, enforces NOT_APPLIED, dual Tuần/Triệt, and zero borrowing', () => {
    const { cleanVcd, menhMarkerVcd, diMarkerVcd, nonVcd } = findRealMenhVcdCharts();
    assert.ok(cleanVcd, 'must find real clean Menh VCD chart');
    assert.ok(nonVcd, 'must find real non-VCD Menh chart');

    const simD5 = createSimulatedAdoption({ decisions: [DK.D5_1A] });
    const forgedD5Menh = { kind: 'b3-domain-contract-authority', decisions: [D5_MENH_STRUCT_V1_KEY] };
    for (const auth of [null, undefined, {}, simD5, forgedD5Menh, preScope006Authority]) {
        const res = evaluateD5MenhStructuralGeometry(cleanVcd, auth);
        assert.equal(res.schema, D5_MENH_STRUCT_SCHEMA);
        assert.equal(res.decisionKey, D5_MENH_STRUCT_V1_KEY);
        assert.equal(res.authorityActive, false);
        assert.equal(res.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(res.borrowingStatus, 'WITHHELD_D5_S2');
        assert.equal(res.borrowedStarsMutateOccupancy, false);
        assert.equal(res.oppositeStemBorrowed, false);
        assert.equal(res.brightnessAtEmptyBranch, 'NOT_EVALUATED');
        assert.equal(res.proseAllowed, false);
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.occupies.some((s) => s.category === 'chinh_tinh'), false);
    }
    const liveD5Menh = evaluateD5MenhStructuralGeometry(cleanVcd, liveAuthority);
    assert.equal(liveD5Menh.authorityActive, true);
    assert.equal(liveD5Menh.borrowingStatus, 'ZERO_BORROWING_FORCED');
    assert.equal(liveD5Menh.borrowedStarsMutateOccupancy, false);
    assert.equal(liveD5Menh.oppositeStemBorrowed, false);
    assert.equal(liveD5Menh.brightnessAtEmptyBranch, 'NOT_EVALUATED');
    assert.equal(liveD5Menh.proseAllowed, false);
    assert.equal(liveD5Menh.publication, 'WITHHELD');

    // Shared core structural inspection (INERT) verifies NOT_APPLIED, dual Tuần/Triệt, and clean VCD zero-borrowing
    const nonVcdGeom = inspectD5MenhStructuralGeometryInert(nonVcd);
    assert.equal(nonVcdGeom.authorityActive, false);
    assert.equal(nonVcdGeom.inert, true);
    assert.equal(nonVcdGeom.status, 'NOT_APPLIED');
    assert.equal(nonVcdGeom.reason, 'MENH_NOT_VO_CHINH_DIEU');
    assert.equal(nonVcdGeom.proseAllowed, false);

    const cleanGeom = inspectD5MenhStructuralGeometryInert(cleanVcd);
    assert.equal(cleanGeom.status, 'ZERO_BORROWING_GEOMETRY_ONLY');
    assert.equal(cleanGeom.isVcd, true);
    assert.equal(cleanGeom.borrowedStarsMutateOccupancy, false);
    assert.equal(cleanGeom.oppositeStemBorrowed, false);
    assert.equal(cleanGeom.brightnessAtEmptyBranch, 'NOT_EVALUATED');
    assert.equal(cleanGeom.proseAllowed, false);
    assert.equal(cleanGeom.publication, 'WITHHELD');
    assert.deepEqual(cleanGeom.borrowedStarIds, []);
    const diMajors = new Set((cleanVcd.palaces.find((p) => p.functionId === 'thien_di')?.stars ?? [])
        .filter((s) => s.category === 'chinh_tinh').map((s) => s.starId));
    assert.ok(diMajors.size > 0, 'clean VCD opposite Thien Di has major stars');
    for (const occ of cleanGeom.occupies) {
        assert.equal(occ.borrowed, false);
        assert.equal(diMajors.has(occ.starId), false, 'zero Thien Di major stars may enter Menh occupies[]');
    }

    const tuanTargetChart = menhMarkerVcd ?? (() => {
        const clone = structuredClone(cleanVcd);
        clone.palaces.find((p) => p.functionId === 'menh').isTuan = true;
        return clone;
    })();
    const tuanTargetGeom = inspectD5MenhStructuralGeometryInert(tuanTargetChart);
    assert.equal(tuanTargetGeom.status, 'UNRESOLVED');
    assert.equal(tuanTargetGeom.reason, 'TUAN_TRIET_UNCERTAINTY');

    const trietOppChart = diMarkerVcd ?? (() => {
        const clone = structuredClone(cleanVcd);
        clone.palaces.find((p) => p.functionId === 'thien_di').isTriet = true;
        return clone;
    })();
    const trietOppGeom = inspectD5MenhStructuralGeometryInert(trietOppChart);
    assert.equal(trietOppGeom.status, 'UNRESOLVED');
    assert.equal(trietOppGeom.reason, 'TUAN_TRIET_UNCERTAINTY');
});

test('Phase 5B 4: temporalEvaluation passes authority to buildTemporalClauseReadiness & public temporal display fails closed on all boundary holds', () => {
    // 4a. temporalEvaluation -> buildTemporalClauseReadiness authority propagation
    const committed = { input: BIRTH_1990, chartDigest: chartDigest(castLocalChart(BIRTH_1990).normalizedChart), profile: LOCAL_PROFILE };
    const evalNatal = prepareTemporalEvaluationNatal(committed);
    const ctxNatal = prepareTemporalNatal(committed);
    const evalReq = {
        schemaVersion: 'b3.temporal-evaluation-request/1',
        view: { date: BASE_VIEW.date, timezone: 'Asia/Ho_Chi_Minh' },
        conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
    };
    const withoutAuth = buildTemporalEvaluation(evalNatal.handle, evalReq);
    const withFakeAuth = buildTemporalEvaluation(evalNatal.handle, evalReq, { authority: createSimulatedAdoption() });
    const withAuth = buildTemporalEvaluation(evalNatal.handle, evalReq, { authority: liveAuthority });
    const clauseWithout = withoutAuth.prose.gaps.find((g) => g.target === 'LUU_THAI_TUE').candidateClauses[0];
    const clauseFakeAuth = withFakeAuth.prose.gaps.find((g) => g.target === 'LUU_THAI_TUE').candidateClauses[0];
    const clauseWith = withAuth.prose.gaps.find((g) => g.target === 'LUU_THAI_TUE').candidateClauses[0];
    assert.equal(clauseWithout.pointerAuthorityAdoption, undefined);
    assert.equal(clauseFakeAuth.pointerAuthorityAdoption, undefined);
    assert.equal(withFakeAuth.evaluationId, withoutAuth.evaluationId);
    assert.equal(clauseWith.pointerAuthorityAdoption, 'OWNER_ADOPTED');
    assert.equal(clauseWith.predicateReadiness, 'BLOCKED');
    assert.equal(clauseWith.executionReadiness, 'DENIED');
    assert.equal(clauseWith.publicationReadiness, 'WITHHELD');
    const directReq = {
        schemaVersion: 'b3.temporal-context-request/1',
        periodKind: 'luu_thai_tue',
        calculationProfileId: 'quanshu-ming-qing-year-branch-palace-v1',
        sourceProfileId: 'P7-C-TAISUI',
        view: BASE_VIEW,
        conventions: { yearBoundary: 'lunar_new_year' },
    };
    const directReadiness = buildTemporalClauseReadiness(ctxNatal.handle, directReq, 'P7-T01', null, { authority: liveAuthority });
    assert.equal(directReadiness.pointerAuthorityAdoption, 'OWNER_ADOPTED');
    assert.equal(directReadiness.predicateReadiness, 'BLOCKED');
    assert.equal(directReadiness.executionReadiness, 'DENIED');
    assert.equal(directReadiness.publicationReadiness, 'WITHHELD');
    assert.equal(directReadiness.interpretation, null);
    assert.equal(directReadiness.publicRelease, 'WITHHELD');
    assert.equal(validateTemporalClauseReadiness(directReadiness, ctxNatal.handle, directReq, 'P7-T01', null, { authority: liveAuthority }).valid, true);

    const directBaseline = buildTemporalClauseReadiness(ctxNatal.handle, directReq, 'P7-T01');
    assert.equal(directBaseline.pointerAuthorityAdoption, undefined);
    const forgedDirectCandidate = { ...structuredClone(directBaseline), pointerAuthorityAdoption: 'OWNER_ADOPTED' };
    assert.equal(validateTemporalClauseReadiness(forgedDirectCandidate, ctxNatal.handle, directReq, 'P7-T01').valid, false);

    // Forged caller-controlled pointerAuthorityAdoption option must be ignored on build and rejected by validator.
    const forgedDirectOpt = { pointerAuthorityAdoption: 'OWNER_ADOPTED' };
    assert.equal(buildTemporalClauseReadiness(ctxNatal.handle, directReq, 'P7-T01', null, forgedDirectOpt).pointerAuthorityAdoption, undefined);
    assert.equal(validateTemporalClauseReadiness(directBaseline, ctxNatal.handle, directReq, 'P7-T01', null, forgedDirectOpt).valid, false);
    assert.equal(validateTemporalClauseReadiness(forgedDirectCandidate, ctxNatal.handle, directReq, 'P7-T01', null, forgedDirectOpt).valid, false);
    assert.equal(validateTemporalClauseReadiness(directReadiness, ctxNatal.handle, directReq, 'P7-T01', null, { authority: liveAuthority, pointerAuthorityAdoption: 'OWNER_ADOPTED' }).valid, false);

    // Forged object, simulated adoption, Proxy, non-plain options, and hostile throwing getters fail closed.
    const hostileGetterOpt = Object.defineProperty({}, 'authority', { enumerable: true, get() { throw new Error('hostile getter'); } });
    const proxyAuthority = new Proxy(liveAuthority, {});
    const proxyOptions = new Proxy({ authority: liveAuthority }, {
        get() { throw new Error('hostile proxy get'); },
        getOwnPropertyDescriptor() { throw new Error('hostile proxy descriptor'); },
    });
    const protoOptions = Object.create({ authority: liveAuthority });
    for (const opt of [
        { authority: { kind: 'b3-domain-contract-authority', decisions: ['MDC-D7/1#D7-LN1'] } },
        { authority: createSimulatedAdoption({ decisions: [DK.D7_LN1] }) },
        { authority: proxyAuthority },
        proxyOptions,
        hostileGetterOpt,
        protoOptions,
    ]) {
        assert.equal(buildTemporalClauseReadiness(ctxNatal.handle, directReq, 'P7-T01', null, opt).pointerAuthorityAdoption, undefined);
        assert.equal(validateTemporalClauseReadiness(forgedDirectCandidate, ctxNatal.handle, directReq, 'P7-T01', null, opt).valid, false);
        const evalNeg = buildTemporalEvaluation(evalNatal.handle, evalReq, opt);
        assert.equal(evalNeg.prose.gaps.find((g) => g.target === 'LUU_THAI_TUE').candidateClauses[0].pointerAuthorityAdoption, undefined);
        assert.equal(evalNeg.evaluationId, withoutAuth.evaluationId);
        const pubNeg = evaluatePublicTemporalDisplaySurface(BIRTH_1990, BASE_VIEW, opt);
        assert.equal(pubNeg.held, true);
        assert.equal(pubNeg.d7AssessActive, false);
        const envNeg = buildSharedTemporalIntelligenceEnvelope(BIRTH_1990, BASE_VIEW, opt);
        assert.equal(envNeg.temporalAssessment.publicSurfaceBoundary.held, true);
        const d5Neg = evaluateD5MenhStructuralGeometry(castLocalChart(BIRTH_1990).normalizedChart, opt);
        assert.equal(d5Neg.authorityActive, false);
        assert.equal(d5Neg.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(d5Neg.publication, 'WITHHELD');
    }
    assert.equal(evaluateD5MenhStructuralGeometry(castLocalChart(BIRTH_1990).normalizedChart, proxyAuthority).authorityActive, false);
    for (const nonPlainOpt of [proxyOptions, protoOptions, ['authority'], 'OWNER_ADOPTED']) {
        assert.equal(validateTemporalClauseReadiness(directBaseline, ctxNatal.handle, directReq, 'P7-T01', null, nonPlainOpt).valid, false);
    }

    // Genuine liveAuthority never lifts P7-T05.
    const p7t05Req = { ...directReq, periodKind: 'annual_star', sourceProfileId: 'tan-bien-annual-ma-working-edition-v1', calculationProfileId: 'P7-C-T1-ANNUAL' };
    const p7t05Direct = buildTemporalClauseReadiness(ctxNatal.handle, p7t05Req, 'P7-T05', 2, { authority: liveAuthority });
    assert.equal(p7t05Direct.pointerAuthorityAdoption, undefined);
    assert.equal(p7t05Direct.calculationReadiness, 'BLOCKED');
    assert.equal(p7t05Direct.predicateReadiness, 'BLOCKED');
    assert.equal(p7t05Direct.executionReadiness, 'DENIED');
    assert.equal(p7t05Direct.publicationReadiness, 'WITHHELD');
    assert.equal(p7t05Direct.interpretation, null);
    assert.equal(p7t05Direct.publicRelease, 'WITHHELD');
    assert.equal(validateTemporalClauseReadiness(p7t05Direct, ctxNatal.handle, p7t05Req, 'P7-T05', 2, { authority: liveAuthority }).valid, true);
    assert.equal(validateTemporalClauseReadiness({ ...structuredClone(p7t05Direct), pointerAuthorityAdoption: 'OWNER_ADOPTED' }, ctxNatal.handle, p7t05Req, 'P7-T05', 2, { authority: liveAuthority }).valid, false);
    const ctxCheck = buildTemporalContext(ctxNatal.handle, {
        schemaVersion: 'b3.temporal-context-request/1',
        periodKind: 'luu_thai_tue',
        calculationProfileId: 'quanshu-ming-qing-year-branch-palace-v1',
        sourceProfileId: 'P7-C-TAISUI',
        view: BASE_VIEW,
        conventions: { yearBoundary: 'lunar_new_year' },
    });
    assert.equal(ctxCheck.periodKind, 'luu_thai_tue');

    // 4b. Public temporal display surface holds (held: true) across leapDay <= 15, hour === 23, hourUnknown, 1984 UTC+7/8, E-4b, unadopted D7-ASSESS-V1
    const prePub = evaluatePublicTemporalDisplaySurface(BIRTH_1990, BASE_VIEW, { authority: preScope006Authority });
    assert.equal(prePub.d7AssessActive, false);
    assert.equal(prePub.held, true);
    assert.equal(prePub.availability, 'withheld');
    assert.ok(prePub.reasonCodes.includes('D7_ASSESS_V1_NOT_ADOPTED'));

    const cleanLivePub = evaluatePublicTemporalDisplaySurface(BIRTH_1990, BASE_VIEW, { authority: liveAuthority });
    assert.equal(cleanLivePub.decisionKey, D7_ASSESS_V1_KEY);
    assert.equal(cleanLivePub.d7AssessActive, true);
    assert.equal(cleanLivePub.held, false);
    assert.equal(cleanLivePub.availability, 'released_structural_only');

    const cases = [
        ['leapDay10', { day: 2, month: 7, year: 1990, hour: 8, gender: 1 }, BASE_VIEW, 'LEAP_MONTH_DAY_LE_15_HOLD'],
        ['leapDay15', { day: 7, month: 7, year: 1990, hour: 8, gender: 1 }, BASE_VIEW, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT'],
        ['hour23', { ...BIRTH_1990, hour: 23 }, BASE_VIEW, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY'],
        ['hourUnknown', { day: 15, month: 6, year: 1990, hour: null, hourUnknown: true, gender: 1 }, BASE_VIEW, 'HOUR_UNKNOWN'],
        ['year1984', BIRTH_1984, BASE_VIEW, 'CALENDAR_1984_UTC7_VS_UTC8_HOLD'],
        ['e4b-feb04', BIRTH_1990, { date: { day: 4, month: 2, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' }, 'E4B_TET_VS_LAP_XUAN_HOLD'],
    ];
    for (const [label, birthInput, viewReq, expectedReason] of cases) {
        const pub = evaluatePublicTemporalDisplaySurface(birthInput, viewReq, { authority: liveAuthority });
        assert.equal(pub.decisionKey, D7_ASSESS_V1_KEY);
        assert.equal(pub.d7AssessActive, true);
        assert.equal(pub.held, true, `${label}: public surface must fail closed held: true`);
        assert.equal(pub.availability, 'withheld', `${label}: availability withheld`);
        assert.equal(pub.luuThaiTue, null, `${label}: luuThaiTue suppressed on public hold`);
        assert.equal(pub.dv5Parallel, null, `${label}: dv5Parallel suppressed on public hold`);
        assert.equal(pub.datedEventProblemsCount, 0);
        assert.deepEqual(pub.filteredOutSurfaces, [...TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES]);
        assert.equal(pub.filteredOutSurfaces.length, 10);
        assert.ok(pub.reasonCodes.includes(expectedReason), `${label}: reasonCodes includes ${expectedReason}`);
        assert.deepEqual(datedEventProblems(pub), []);

        const env = buildSharedTemporalIntelligenceEnvelope(birthInput, viewReq, { authority: liveAuthority });
        assert.equal(env.temporalAssessment.publicSurfaceBoundary.held, true);
        assert.equal(env.temporalAssessment.governance.datedEventProblemsCount, 0);
    }
});

test('Phase 5B 5 (F6.1-2, F6.1-4, F6.3-1..5): whole-chart schema alignment, OD-CT13-01 brightness scope, sevenThemes dedup/formation/UNKNOWN-polarity/trace propagation & clean Vietnamese prose', async () => {
    const synCanh = await buildReleasedSynthesis({ ...BIRTH_1990, name: '' }, { authority: liveAuthority });
    assert.equal(synCanh.ok, true);
    const p4 = synCanh.wholeChart.phase4WholeChartIntelligence;

    // F6.1-2a: starSystem60Deep populates coherenceKind, catalystCount, breakerCount & coherenceKindCounts
    assert.equal(p4.starSystem60Deep.ok, true);
    const coherenceCountsSum = Object.values(p4.starSystem60Deep.deepSummary.coherenceKindCounts).reduce((a, b) => a + b, 0);
    assert.equal(coherenceCountsSum, 12, 'coherenceKindCounts must sum to all 12 canonical palaces');
    assert.ok(Object.values(p4.starSystem60Deep.byPalace).every((pe) => typeof pe.coherenceKind === 'string' && pe.coherenceKind.length > 0));
    assert.ok(Object.values(p4.starSystem60Deep.byPalace).some((pe) => pe.catalystCount > 0));
    assert.ok(Object.values(p4.starSystem60Deep.byPalace).some((pe) => pe.breakerCount > 0));

    // F6.1-2b: tuHoaAndPhiTinhTopology populates stemName, stemIndex, unanimous/disputed counts, laiNhan bacPhaiFunctionId, and DISPUTED_NATAL_TU_HOA_STEM_SLOTS
    assert.equal(p4.tuHoaAndPhiTinhTopology.ok, true);
    assert.equal(p4.tuHoaAndPhiTinhTopology.stemName, 'Canh');
    assert.equal(p4.tuHoaAndPhiTinhTopology.stemIndex, 6);
    assert.equal(p4.tuHoaAndPhiTinhTopology.unanimousSlotCount, 2);
    assert.equal(p4.tuHoaAndPhiTinhTopology.disputedSlotCount, 2);
    assert.deepEqual(p4.tuHoaAndPhiTinhTopology.disputedSlots.map((d) => d.slotKey).sort(), ['Canh:hoa_khoa', 'Canh:hoa_ky']);
    assert.ok(typeof p4.tuHoaAndPhiTinhTopology.laiNhanSummary.bacPhaiFunctionId === 'string' && p4.tuHoaAndPhiTinhTopology.laiNhanSummary.bacPhaiFunctionId.length > 0);
    assert.ok(p4.unknownPropagation.items.some((it) => it.kind === 'DISPUTED_NATAL_TU_HOA_STEM_SLOTS'));

    // F6.1-2c/d: Song Loc & VCD Tu Tuc checks match actual emitted schemas
    const cleanTuTucSyn = await buildReleasedSynthesis({ day: 15, month: 4, year: 1970, hour: 6, gender: 1, name: '' }, { authority: liveAuthority });
    assert.equal(cleanTuTucSyn.vcdStructuralEvidence.status, 'BORROWING_CONTEXT_ONLY');
    assert.ok(
        cleanTuTucSyn.wholeChart.phase4WholeChartIntelligence.sevenThemes.themesById.relationships_family.supportingEvidenceIds
            .includes('vcd:d5_1a_tu_tuc_borrowing_context'),
        'clean D5-1A tu_tuc VCD must surface vcd:d5_1a_tu_tuc_borrowing_context',
    );
    const oppTrietSyn = await buildReleasedSynthesis({ day: 15, month: 11, year: 1971, hour: 16, gender: 1, name: '' }, { authority: liveAuthority });
    assert.equal(oppTrietSyn.vcdStructuralEvidence.status, 'UNRESOLVED');
    assert.ok(
        !oppTrietSyn.wholeChart.phase4WholeChartIntelligence.sevenThemes.themesById.relationships_family.supportingEvidenceIds
            .includes('vcd:d5_1a_tu_tuc_borrowing_context'),
        'UNRESOLVED Tuần/Triệt tu_tuc VCD must NOT surface vcd:d5_1a_tu_tuc_borrowing_context',
    );
    const castChart = normalizedChartCastOf({ ...BIRTH_1990, name: '' }).chart;
    const songLocThemes = buildControlledSevenThemesSynthesis({
        chart: castChart,
        birth: BIRTH_1990,
        tuHoaAndPhiTinhTopology: {
            ok: true,
            disputedSlotCount: 0,
            songLocStaticPointer: { status: 'RESOLVED_STATIC_NATAL_ONLY', relation: 'TAM_HOP_TRINE_HOI', dynamicMultiPlateStatus: 'WITHHELD' },
        },
        axes6Plus1: buildSixPlusOneAxesGeometry(castChart),
        authority: liveAuthority,
    });
    assert.ok(songLocThemes.themesById.financial_tendencies.supportingEvidenceIds.includes('tuHoa:song_loc_static_pointer'));
    const songLocNonConv = buildControlledSevenThemesSynthesis({
        chart: castChart,
        birth: BIRTH_1990,
        tuHoaAndPhiTinhTopology: {
            ok: true,
            disputedSlotCount: 0,
            songLocStaticPointer: { status: 'RESOLVED_STATIC_NATAL_ONLY', relation: 'NON_CONVERGENT', dynamicMultiPlateStatus: 'WITHHELD' },
        },
        axes6Plus1: buildSixPlusOneAxesGeometry(castChart),
        authority: liveAuthority,
    });
    assert.ok(!songLocNonConv.themesById.financial_tendencies.supportingEvidenceIds.includes('tuHoa:song_loc_static_pointer'));

    // F6.3-1: Cross-theme dedup metadata & separated V3 vs structural/formation counts
    const st = p4.sevenThemes;
    assert.equal(st.overlapDisclosed, true);
    const allThemeV3UnitIds = st.themes.flatMap((t) => t.citedV3UnitIds);
    assert.equal(st.uniqueCitedUnitCount, new Set(allThemeV3UnitIds).size);
    assert.equal(st.totalThemeUnitReferences, allThemeV3UnitIds.length);
    assert.ok(st.uniqueCitedUnitCount <= synCanh.wholeChart.evidenceIndex.length);
    for (const t of st.themes) {
        assert.equal(t.counts.v3Units, t.citedV3UnitIds.length);
        assert.equal(t.counts.structuralMarkers, t.structuralMarkerIds.length);
        assert.equal(t.counts.formationRefs, t.formationRefIds.length);
    }

    // F6.3-2 & F6.3-3: Formation routing strictly by canonical lifecycle state across all 7 themes + UNKNOWN polarity preserved
    const digestU = '1'.repeat(64);
    const formAndUnknownThemes = buildControlledSevenThemesSynthesis({
        chart: castChart,
        birth: BIRTH_1990,
        evidenceIndex: [
            { unitId: 'P2:tu_vi:menh:1', homeFunctionId: 'menh', starId: 'tu_vi', hostCategory: 'chinh_tinh', sourcePolarity: 'UNKNOWN', contentDigest: digestU },
        ],
        formationLifecycle86: {
            ok: true,
            disputedLifecycleCount: 0,
            notableSpecs: [
                { formationId: 'f_est', anchors: ['thien_di'], primaryLifecycleState: 'FULLY_SATISFIED_THANH_CACH', disruptingConditions: [] },
                { formationId: 'f_brk', anchors: ['quan_loc'], primaryLifecycleState: 'FORMATION_BROKEN_PHA_CACH', disruptingConditions: ['s1'] },
                { formationId: 'f_part', anchors: ['menh'], primaryLifecycleState: 'PARTIALLY_SATISFIED', disruptingConditions: [] },
                { formationId: 'f_unres', anchors: ['tai_bach'], primaryLifecycleState: 'EXPLICITLY_UNRESOLVED', disruptingConditions: [] },
            ],
        },
        axes6Plus1: buildSixPlusOneAxesGeometry(castChart),
        authority: liveAuthority,
    });
    const career = formAndUnknownThemes.themesById.career_development;
    assert.ok(career.supportingEvidenceIds.includes('formation:f_est'), 'thien_di established formation must appear in career_development');
    assert.ok(!career.supportingEvidenceIds.includes('formation:f_part'), 'PARTIALLY_SATISFIED must NEVER enter supportingEvidenceIds');
    assert.ok(!career.supportingEvidenceIds.includes('formation:f_brk'), 'BROKEN must NEVER enter supportingEvidenceIds');
    assert.ok(career.countervailingEvidenceIds.includes('formation_disruption:f_brk'));
    assert.ok(career.unresolvedAssumptionIds.includes('formation_unresolved:f_part:PARTIALLY_SATISFIED'));
    const fin = formAndUnknownThemes.themesById.financial_tendencies;
    assert.ok(!fin.supportingEvidenceIds.includes('formation:f_unres'));
    assert.ok(fin.unresolvedAssumptionIds.includes('formation_unresolved:f_unres:EXPLICITLY_UNRESOLVED'));
    const pers = formAndUnknownThemes.themesById.personality_behavior;
    assert.ok(pers.neutralOrMixedEvidenceIds.includes('P2:tu_vi:menh:1'), 'UNKNOWN polarity unit preserved in neutralOrMixedEvidenceIds');
    assert.deepEqual(pers.unknownPolarityEvidenceIds, ['P2:tu_vi:menh:1']);
    assert.ok(formAndUnknownThemes.uniqueCitedUnitIds.includes('P2:tu_vi:menh:1'));

    // F6.3-4: buildPhase4WholeChartIntelligence propagates incompleteTrace / sevenThemes.ok === false to INCOMPLETE_TRACE
    const tamperedPalaces = structuredClone(synCanh.palaces);
    tamperedPalaces[0].groups.unresolved.push({ kind: 'SELECTION_TRACE_INCOMPLETE', starId: 'tu_vi' });
    const traceP4 = buildPhase4WholeChartIntelligence({
        chart: castChart,
        birth: BIRTH_1990,
        palaces: tamperedPalaces,
        evidenceIndex: synCanh.wholeChart.evidenceIndex,
        axes6Plus1: synCanh.wholeChart.axes6Plus1,
        d4Entailment: synCanh.wholeChart.d4Entailment,
        authority: liveAuthority,
    });
    assert.equal(traceP4.ok, true);
    assert.equal(traceP4.status, 'INCOMPLETE_TRACE');
    assert.equal(traceP4.traceStatus, 'INCOMPLETE_TRACE');
    assert.equal(traceP4.publicSummaryAuthorized, false);

    // F6.3-5: No internal contract/regime tokens in *Vi prose fields
    const internalTokenRx = /\b(?:D5-1A|MDC-D7\/1|MDC-D4-ENTAIL\/1|Regime D-[AB]|D-[2457])\b/;
    const viStrings = [
        synCanh.temporalBoundary.disclosureVi,
        ...synCanh.d4TraceableSummary.schoolDifferences.map((s) => s.topicVi),
        ...p4.crossSchoolDisagreements.map((s) => s.topicVi),
        ...p4.unknownPropagation.items.map((s) => s.summaryLabelVi),
        ...st.themes.flatMap((t) => t.summaryLinesVi),
    ].filter((s) => typeof s === 'string');
    assert.ok(viStrings.length > 0);
    for (const s of viStrings) {
        assert.equal(internalTokenRx.test(s), false, `Internal token leaked in Vietnamese prose: ${s}`);
    }

    // F6.1-4: OD-CT13-01 palaces ['huynh_de', 'tu_tuc', 'tat_ach'] require [P2_BR, P2_BR_DN, OD_CT13_01]
    assert.deepEqual(OD_CT13_01_PALACES, ['huynh_de', 'tu_tuc', 'tat_ach']);
    for (const fn of OD_CT13_01_PALACES) {
        const inactive = brightnessAuthorityOf(fn, 'thai_duong', [DK.P2_BR, DK.P2_BR_DN]);
        assert.equal(inactive.authority, BRIGHTNESS_AUTHORITY.PALACE_P2BR_DN);
        assert.deepEqual(inactive.decisions, [DK.P2_BR, DK.P2_BR_DN, DK.OD_CT13_01]);
        assert.equal(inactive.decisionStatus, 'INACTIVE');
        assert.equal(inactive.leafOutcome, 'UNRESOLVED');

        const active = brightnessAuthorityOf(fn, 'thai_duong', [DK.P2_BR, DK.P2_BR_DN, DK.OD_CT13_01]);
        assert.equal(active.authority, BRIGHTNESS_AUTHORITY.PALACE_P2BR_DN);
        assert.equal(active.decisionStatus, 'ACTIVE');
        assert.equal(active.leafOutcome, 'PER_UNIT_LEAF');
    }
    const ct13Ext = synCanh.wholeChart.domain.brightness.palaceDayNight.ct13Extension;
    assert.equal(ct13Ext.decision, DK.OD_CT13_01);
    assert.deepEqual(ct13Ext.scope, ['huynh_de', 'tu_tuc', 'tat_ach']);
    assert.equal(ct13Ext.status, 'ACTIVE');
});
