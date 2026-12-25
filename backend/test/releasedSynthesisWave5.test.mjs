// Wave 5 Minimal Controlled M6 Synthesis test suite.
// Verifies Mệnh–Thân–Cục, Phúc–Tài–Quan, Tam Phương Tứ Chính, fail-closed formation linkage,
// digest-bound evidence attribution, unresolved & countervailing polarity preservation without netting,
// and D-4 governance guard invariants on real server-cast charts.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
    buildReleasedSynthesis,
    buildControlledM6SynthesisReadiness,
    D4_GOVERNANCE_GUARD,
    GAP_TEXT_VI,
    RELEASED_SYNTHESIS_SCHEMA,
} from '../src/interpretation/releasedSynthesis.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { unitIdOf, tokenOf } from '../src/knowledge/v3Release/v3Content.js';

// Real server-cast charts:
// Chart A (hour 10, Ngọ): Thân is not co-located with Mệnh
const INPUT_NON_COLOCATED = { day: 15, month: 6, year: 1990, hour: 10, gender: 1 };
const CHART_NON_COLOCATED = normalizedChartCastOf({ ...INPUT_NON_COLOCATED, name: '' }).chart;

// Chart B (hour 0, Tý): Thân is co-located with Mệnh
const INPUT_COLOCATED = { day: 15, month: 6, year: 1990, hour: 0, gender: 1 };
const CHART_COLOCATED = normalizedChartCastOf({ ...INPUT_COLOCATED, name: '' }).chart;

// Load a subset of real released units from the committed v3-release.v1.json artifact for digest-authentic fixtures
const artifactText = fs.readFileSync(
    new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url),
    'utf8',
);
const committedReleasedCandidates = JSON.parse(artifactText).candidates.filter((c) => c.publication === 'released');
assert.ok(committedReleasedCandidates.length >= 190, 'committed V3 artifact must contain released units');

function firstStarInPalace(chart, functionId, category = 'chinh_tinh') {
    const palace = chart.palaces.find((p) => p.functionId === functionId);
    return palace?.stars.find((s) => s.category === category) ?? palace?.stars[0] ?? null;
}

/**
 * Builds a deterministic runtime over a map of `functionId -> Array<{ starId, unitId, candidateId, contentDigest, polarity, attributionVi, servedUnder }>`,
 * plus optional `undeterminedByPalace` and `activeDecisions`.
 */
function makeControlledRuntime({
    byPalace = {},
    undeterminedByPalace = {},
    activeDecisions = ['MDC-D8/1#D8-REG', 'MDC-P2BR/1#P2-BR'],
} = {}) {
    const selections = [];
    for (const [palaceId, items] of Object.entries(byPalace)) {
        for (const item of items) selections.push({ starId: item.starId, palaceId });
    }
    for (const [palaceId, items] of Object.entries(undeterminedByPalace)) {
        for (const item of items) selections.push({ starId: item.starId, palaceId });
    }
    return {
        activeDecisionIds: () => (activeDecisions === null ? null : [...activeDecisions]),
        authorizedSelections: () => selections,
        interpretIdentified(input, selection) {
            const key = `${selection.starId}|${selection.palaceId}`;
            const servedItems = (byPalace[selection.palaceId] ?? []).filter((x) => `${x.starId}|${selection.palaceId}` === key);
            const undetItems = (undeterminedByPalace[selection.palaceId] ?? []).filter((x) => `${x.starId}|${selection.palaceId}` === key);
            if (!servedItems.length) {
                return {
                    response: { availability: undetItems.length ? 'not_evaluable' : 'no_applicable', interpretations: [] },
                    served: [],
                    undetermined: undetItems.map((u) => ({
                        unitId: u.unitId,
                        candidateId: u.candidateId ?? `cand-${u.unitId}`,
                        contentDigest: u.contentDigest,
                        servedUnder: u.servedUnder ?? null,
                    })),
                    traceStatus: 'COMPLETE',
                };
            }
            return {
                response: {
                    availability: 'released',
                    interpretations: servedItems.map((s) => ({
                        starId: s.starId,
                        palace: selection.palaceId,
                        cohostStarIds: s.cohostStarIds ?? [],
                        polarity: s.polarity,
                        paragraphs: s.paragraphs ?? [`Luận giải đã phát hành cho ${s.unitId}`],
                        applicability: 'APPLIES',
                        attributionVi: s.attributionVi ?? `Tử Vi Đẩu Số Toàn Thư (${s.unitId})`,
                        sourceDisclosureVi: s.sourceDisclosureVi ?? 'Bản chép nguồn đã đối chiếu digest.',
                    })),
                },
                served: servedItems.map((s) => ({
                    unitId: s.unitId,
                    candidateId: s.candidateId ?? `cand-${s.unitId}`,
                    contentDigest: s.contentDigest,
                    servedUnder: s.servedUnder ?? null,
                })),
                undetermined: undetItems.map((u) => ({
                    unitId: u.unitId,
                    candidateId: u.candidateId ?? `cand-${u.unitId}`,
                    contentDigest: u.contentDigest,
                    servedUnder: u.servedUnder ?? null,
                })),
                traceStatus: 'COMPLETE',
            };
        },
    };
}

test('1. Mệnh–Thân–Cục structural alignment and released unit citations preserve "Governs is never occupies" on co-located and non-co-located real casts', async () => {
    const menhPalace = CHART_NON_COLOCATED.palaces.find((p) => p.isMenh);
    const thanPalace = CHART_NON_COLOCATED.palaces.find((p) => p.isThan);
    assert.ok(menhPalace && thanPalace);
    assert.equal(thanPalace.isMenh, false, 'non-co-located fixture places Thân outside Mệnh');

    const menhStar = menhPalace.stars[0];
    const thanStar = thanPalace.stars[0];
    assert.ok(menhStar && thanStar);

    const sampleA = committedReleasedCandidates[0];
    const sampleB = committedReleasedCandidates[1];

    const rt = makeControlledRuntime({
        byPalace: {
            menh: [{
                starId: menhStar.starId,
                unitId: `M3:menh:${menhStar.starId}:01`,
                candidateId: sampleA.candidateId,
                contentDigest: sampleA.contentDigest,
                polarity: 'favourable',
                attributionVi: sampleA.publicContent.attributionVi,
                servedUnder: ['MDC-D8/1#D8-REG'],
            }],
            [thanPalace.functionId]: [{
                starId: thanStar.starId,
                unitId: `P2:${thanStar.starId}:${thanPalace.functionId}:1`,
                candidateId: sampleB.candidateId,
                contentDigest: sampleB.contentDigest,
                polarity: 'unfavourable',
                attributionVi: sampleB.publicContent.attributionVi,
                servedUnder: null,
            }],
        },
    });

    const out = await buildReleasedSynthesis(INPUT_NON_COLOCATED, { v3Runtime: rt });
    assert.equal(out.ok, true);
    assert.equal(out.schema, RELEASED_SYNTHESIS_SCHEMA);

    const mtc = out.wholeChart.wave5ControlledSynthesis.menhThanCuc;
    assert.equal(mtc.governsIsNeverOccupies, true);
    assert.equal(mtc.hostingPolicy, 'OCCUPIES_ONLY_GOVERNS_NEVER_OCCUPIES');
    assert.equal(mtc.governingStars.chuMenh, CHART_NON_COLOCATED.chuMenh);
    assert.equal(mtc.governingStars.chuThan, CHART_NON_COLOCATED.chuThan);
    assert.equal(mtc.governingStars.occupiesPalace, false);
    assert.equal(mtc.governingStars.policy, 'GOVERNS_IS_NEVER_OCCUPIES');

    // Hosted stars in Mệnh and Thân strictly match occupying stars in palace.stars
    const actualMenhMajors = menhPalace.stars.filter((s) => s.category === 'chinh_tinh').map((s) => s.starId);
    assert.deepEqual(mtc.menh.hostedMajorStarIds, actualMenhMajors);
    assert.deepEqual(mtc.menh.citedUnitIds, [`M3:menh:${menhStar.starId}:01`]);
    assert.equal(mtc.menh.coverageStatus, 'RELEASED_CITED');

    assert.equal(mtc.than.functionId, thanPalace.functionId);
    assert.equal(mtc.than.thanCuFunctionId, thanPalace.functionId);
    assert.equal(mtc.than.overlay, true);
    assert.equal(mtc.than.coLocatedWithMenh, false);
    assert.deepEqual(mtc.than.citedUnitIds, [`P2:${thanStar.starId}:${thanPalace.functionId}:1`]);
    assert.equal(mtc.than.coverageStatus, 'RELEASED_CITED');

    assert.deepEqual(mtc.citedUnitIds, [
        `M3:menh:${menhStar.starId}:01`,
        `P2:${thanStar.starId}:${thanPalace.functionId}:1`,
    ]);
    assert.equal(mtc.cuc.factStatus, 'CALCULATED');
    assert.equal(mtc.cuc.interpretiveStatus, 'NO_RELEASED_UNIT');
    assert.equal(mtc.cuc.interpretation, null);

    // Co-located Mệnh & Thân cast deduplicates citations and records both roles ['MENH', 'THAN']
    const colocMenhStar = CHART_COLOCATED.palaces.find((p) => p.isMenh).stars[0];
    const rtColoc = makeControlledRuntime({
        byPalace: {
            menh: [{
                starId: colocMenhStar.starId,
                unitId: `M3:menh:${colocMenhStar.starId}:01`,
                contentDigest: sampleA.contentDigest,
                polarity: 'favourable',
            }],
        },
    });
    const colocReadiness = buildControlledM6SynthesisReadiness(CHART_COLOCATED, { v3Runtime: rtColoc });
    assert.equal(colocReadiness.menhThanCuc.than.coLocatedWithMenh, true);
    assert.equal(colocReadiness.menhThanCuc.than.functionId, 'menh');
    assert.deepEqual(colocReadiness.menhThanCuc.citedUnitIds, [`M3:menh:${colocMenhStar.starId}:01`]);
    assert.deepEqual(colocReadiness.menhThanCuc.citedUnits[0].roles, ['MENH', 'THAN']);
});

test('2. Phúc–Tài–Quan triad evidence rollup reports explicit per-palace coverage status and cited released unit IDs/digests', async () => {
    const phucStar = firstStarInPalace(CHART_NON_COLOCATED, 'phuc_duc', 'phu_tinh') ?? firstStarInPalace(CHART_NON_COLOCATED, 'phuc_duc');
    const taiStar = firstStarInPalace(CHART_NON_COLOCATED, 'tai_bach', 'phu_tinh') ?? firstStarInPalace(CHART_NON_COLOCATED, 'tai_bach');
    const quanStar = firstStarInPalace(CHART_NON_COLOCATED, 'quan_loc', 'phu_tinh') ?? firstStarInPalace(CHART_NON_COLOCATED, 'quan_loc');
    assert.ok(phucStar && taiStar && quanStar);

    const dPhuc = committedReleasedCandidates[2].contentDigest;
    const dTai = committedReleasedCandidates[3].contentDigest;
    const dQuan = committedReleasedCandidates[4].contentDigest;

    // Partial triad coverage: Phúc Đức and Quan Lộc served, Tài Bạch unreleased gap
    const rtPartial = makeControlledRuntime({
        byPalace: {
            phuc_duc: [{ starId: phucStar.starId, unitId: `P2:${phucStar.starId}:phuc_duc:1`, contentDigest: dPhuc, polarity: 'favourable' }],
            quan_loc: [{ starId: quanStar.starId, unitId: `P2:${quanStar.starId}:quan_loc:1`, contentDigest: dQuan, polarity: 'mixed' }],
        },
    });

    const outPartial = await buildReleasedSynthesis(INPUT_NON_COLOCATED, { v3Runtime: rtPartial });
    const ptqPartial = outPartial.wholeChart.wave5ControlledSynthesis.phucTaiQuan;
    assert.deepEqual(ptqPartial.triadPalaceIds, ['phuc_duc', 'tai_bach', 'quan_loc']);
    assert.equal(ptqPartial.byPalace.phuc_duc.coverageStatus, 'RELEASED_CITED');
    assert.equal(ptqPartial.byPalace.tai_bach.coverageStatus, 'UNRELEASED_GAP');
    assert.equal(ptqPartial.byPalace.tai_bach.gapTextVi, GAP_TEXT_VI);
    assert.equal(ptqPartial.byPalace.quan_loc.coverageStatus, 'RELEASED_CITED');
    assert.equal(ptqPartial.coverageSummary.triadCoverageStatus, 'PARTIAL_TRIAD_COVERED');
    assert.equal(ptqPartial.coverageSummary.triadCoveredCount, 2);
    assert.deepEqual(ptqPartial.coverageSummary.coveredTriadPalaceIds, ['phuc_duc', 'quan_loc']);
    assert.deepEqual(ptqPartial.coverageSummary.uncoveredTriadPalaceIds, ['tai_bach']);
    assert.deepEqual(ptqPartial.citedUnitIds, [
        `P2:${phucStar.starId}:phuc_duc:1`,
        `P2:${quanStar.starId}:quan_loc:1`,
    ]);
    assert.deepEqual(ptqPartial.contentDigests, [dPhuc, dQuan]);
    assert.equal(ptqPartial.geometry.taiQuanInMenhTamHop, true);

    // Full triad coverage: all 3 triad palaces served
    const rtFull = makeControlledRuntime({
        byPalace: {
            phuc_duc: [{ starId: phucStar.starId, unitId: `P2:${phucStar.starId}:phuc_duc:1`, contentDigest: dPhuc, polarity: 'favourable' }],
            tai_bach: [{ starId: taiStar.starId, unitId: `P2:${taiStar.starId}:tai_bach:1`, contentDigest: dTai, polarity: 'unfavourable' }],
            quan_loc: [{ starId: quanStar.starId, unitId: `P2:${quanStar.starId}:quan_loc:1`, contentDigest: dQuan, polarity: 'mixed' }],
        },
    });
    const fullReadiness = buildControlledM6SynthesisReadiness(CHART_NON_COLOCATED, { v3Runtime: rtFull });
    assert.equal(fullReadiness.phucTaiQuan.coverageSummary.triadCoverageStatus, 'FULL_TRIAD_COVERED');
    assert.equal(fullReadiness.phucTaiQuan.coverageSummary.triadCoveredCount, 3);
    assert.deepEqual(fullReadiness.phucTaiQuan.contentDigests, [dPhuc, dTai, dQuan]);
});

test('3. Tam Phương Tứ Chính four-palace structural frame (Mệnh + Tài Bạch + Quan Lộc + Thiên Di) surfaces citations and countervailing polarity visibility', async () => {
    const menhStar = firstStarInPalace(CHART_NON_COLOCATED, 'menh');
    const taiStar = firstStarInPalace(CHART_NON_COLOCATED, 'tai_bach');
    const quanStar = firstStarInPalace(CHART_NON_COLOCATED, 'quan_loc');
    const diStar = firstStarInPalace(CHART_NON_COLOCATED, 'thien_di');
    assert.ok(menhStar && taiStar && quanStar && diStar);

    const dMenh = committedReleasedCandidates[5].contentDigest;
    const dTai = committedReleasedCandidates[6].contentDigest;
    const dQuan = committedReleasedCandidates[7].contentDigest;
    const dDi = committedReleasedCandidates[8].contentDigest;

    const rt = makeControlledRuntime({
        byPalace: {
            menh: [{ starId: menhStar.starId, unitId: `M3:menh:${menhStar.starId}:01`, contentDigest: dMenh, polarity: 'favourable' }],
            tai_bach: [{ starId: taiStar.starId, unitId: `P2:${taiStar.starId}:tai_bach:1`, contentDigest: dTai, polarity: 'unfavourable' }],
            quan_loc: [{ starId: quanStar.starId, unitId: `P2:${quanStar.starId}:quan_loc:1`, contentDigest: dQuan, polarity: 'mixed' }],
            thien_di: [{ starId: diStar.starId, unitId: `P2:${diStar.starId}:thien_di:1`, contentDigest: dDi, polarity: 'neutral' }],
        },
    });

    const out = await buildReleasedSynthesis(INPUT_NON_COLOCATED, { v3Runtime: rt });
    const tptc = out.wholeChart.wave5ControlledSynthesis.tamPhuongTuChinh;
    assert.equal(tptc.focalFunctionId, 'menh');
    assert.deepEqual([...tptc.framePalaceIds].sort(), ['menh', 'quan_loc', 'tai_bach', 'thien_di']);
    assert.equal(tptc.banCung.functionId, 'menh');
    assert.equal(tptc.banCung.relationRole, 'BAN_CUNG');
    assert.equal(tptc.xungChieu.functionId, 'thien_di');
    assert.equal(tptc.xungChieu.relationRole, 'XUNG_CHIEU');
    assert.deepEqual(tptc.tamHop.map((s) => s.functionId).sort(), ['quan_loc', 'tai_bach']);
    assert.equal(tptc.citedUnitIds.length, 4);

    // Countervailing polarity visibility across the 4-palace frame
    const cv = tptc.countervailingPolarity;
    assert.equal(cv.hasCountervailingPolarity, true);
    assert.equal(cv.hasStrictOppositePolarity, true);
    assert.equal(cv.netting, false);
    assert.equal(cv.bothSidesKept, true);
    assert.equal(cv.winner, null);
    assert.deepEqual(cv.byPolarity.favourable, [`M3:menh:${menhStar.starId}:01`]);
    assert.deepEqual(cv.byPolarity.unfavourable, [`P2:${taiStar.starId}:tai_bach:1`]);
    assert.deepEqual(cv.byPolarity.mixed, [`P2:${quanStar.starId}:quan_loc:1`]);
    assert.deepEqual(cv.byPolarity.neutral, [`P2:${diStar.starId}:thien_di:1`]);
    // 1 favourable × (1 unfavourable + 1 mixed) = 2 countervailing pairs
    assert.equal(cv.countervailingPairs.length, 2);
    assert.ok(cv.countervailingPairs.every((p) => p.netted === false && p.winner === null && p.bothSidesPreserved === true && p.crossPalace === true));
});

test('4. Formation linkage fails closed with INACTIVE_PENDING_D2_AND_RELEASE while D-2/P3 release is inactive, and links only under full D-2 authority + served digest-bound units', async () => {
    const menhStar = firstStarInPalace(CHART_NON_COLOCATED, 'menh');
    const dMenh = committedReleasedCandidates[9].contentDigest;
    const p3Released = committedReleasedCandidates.find((c) => c.candidateId === tokenOf('P3:formation:phiem_thuy_dao_hoa:1'));
    assert.ok(p3Released, 'canonical V3 artifact must contain released P3 formation phiem_thuy_dao_hoa:1');
    const dForm = p3Released.contentDigest;
    const formAttribution = p3Released.publicContent.attributionVi;
    const unitId = `M3:menh:${menhStar.starId}:01`;

    const trustedFormationEvaluator = () => ({
        status: 'EVALUATED',
        reasonCodes: [],
        results: [{
            definitionId: 'FD-P3-28',
            formationId: 'combo_28',
            name: 'Phiếm Thủy Đào Hoa',
            usage: 'source_bound',
            status: 'APPLIES',
            anchors: ['menh'],
            matchedAnchors: ['menh'],
            reasonCodes: [],
        }],
    });

    // Case A: Default (D-2 inactive, no released formations) -> fail-closed
    const rtInactive = makeControlledRuntime({
        byPalace: {
            menh: [{ starId: menhStar.starId, unitId, contentDigest: dMenh, polarity: 'favourable' }],
        },
        activeDecisions: ['MDC-D8/1#D8-REG'],
    });
    const outInactive = await buildReleasedSynthesis(INPUT_NON_COLOCATED, {
        v3Runtime: rtInactive,
        formationEvaluator: trustedFormationEvaluator,
        releasedFormations: [{
            formationId: 'combo_28',
            definitionId: 'FD-P3-28',
            contentDigest: dForm,
            sourceAttribution: formAttribution,
            citedUnitIds: [unitId],
            publication: 'released',
        }],
    });
    const flInactive = outInactive.wholeChart.wave5ControlledSynthesis.formationLinkage;
    assert.equal(flInactive.status, 'INACTIVE_PENDING_D2_AND_RELEASE');
    assert.deepEqual(flInactive.releasedFormationIds, []);
    assert.deepEqual(flInactive.citedUnitIds, []);
    assert.equal(flInactive.d2Active, false);
    assert.equal(flInactive.unsourcedProseAllowed, false);
    assert.equal(flInactive.interpretationAllowed, false);
    assert.equal(flInactive.interpretation, null);

    // Case B: Partial D-2 authority (missing MDC-D2/1#D2-UNIT) -> still fail-closed
    const rtPartialD2 = makeControlledRuntime({
        byPalace: {
            menh: [{ starId: menhStar.starId, unitId, contentDigest: dMenh, polarity: 'favourable' }],
        },
        activeDecisions: ['MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST'],
    });
    const flPartial = buildControlledM6SynthesisReadiness(CHART_NON_COLOCATED, {
        v3Runtime: rtPartialD2,
        formationEvaluator: trustedFormationEvaluator,
        releasedFormations: [{
            formationId: 'combo_28',
            definitionId: 'FD-P3-28',
            contentDigest: dForm,
            sourceAttribution: formAttribution,
            citedUnitIds: [unitId],
            publication: 'released',
        }],
    }).formationLinkage;
    assert.equal(flPartial.status, 'INACTIVE_PENDING_D2_AND_RELEASE');
    assert.deepEqual(flPartial.releasedFormationIds, []);
    assert.deepEqual(flPartial.citedUnitIds, []);

    // Case C: Full D-2 authority active, but formation cites an unserved unit or lacks digest -> fail-closed
    const rtFullD2 = makeControlledRuntime({
        byPalace: {
            menh: [{ starId: menhStar.starId, unitId, contentDigest: dMenh, polarity: 'favourable' }],
        },
        activeDecisions: ['MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-UNIT'],
    });
    const flUnservedUnit = buildControlledM6SynthesisReadiness(CHART_NON_COLOCATED, {
        v3Runtime: rtFullD2,
        formationEvaluator: trustedFormationEvaluator,
        releasedFormations: [{
            formationId: 'combo_28',
            definitionId: 'FD-P3-28',
            contentDigest: dForm,
            sourceAttribution: formAttribution,
            citedUnitIds: ['M3:menh:unserved_star:99'],
            publication: 'released',
        }],
    }).formationLinkage;
    assert.equal(flUnservedUnit.status, 'INACTIVE_PENDING_D2_AND_RELEASE');
    assert.deepEqual(flUnservedUnit.releasedFormationIds, []);
    assert.deepEqual(flUnservedUnit.citedUnitIds, []);

    // Case D: Full D-2 authority active AND canonical released digest-bound P3 formation matches APPLIES definition and served unit -> deterministic linkage
    const flLinked = buildControlledM6SynthesisReadiness(CHART_NON_COLOCATED, {
        v3Runtime: rtFullD2,
        formationEvaluator: trustedFormationEvaluator,
        releasedFormations: [{
            formationId: 'combo_28',
            definitionId: 'FD-P3-28',
            contentDigest: dForm,
            sourceAttribution: formAttribution,
            citedUnitIds: [unitId],
            publication: 'released',
        }],
    }).formationLinkage;
    assert.equal(flLinked.status, 'ACTIVE_LINKED');
    assert.deepEqual(flLinked.releasedFormationIds, ['combo_28']);
    assert.deepEqual(flLinked.citedUnitIds, [unitId]);
    assert.equal(flLinked.unsourcedProseAllowed, false);
    assert.equal(flLinked.interpretationAllowed, false);
    assert.equal(flLinked.interpretation, null);
});

test('5. Evidence attribution records complete digest-bound metadata for every unit cited in the synthesis', async () => {
    const menhStar = firstStarInPalace(CHART_NON_COLOCATED, 'menh');
    const quanStar = firstStarInPalace(CHART_NON_COLOCATED, 'quan_loc');
    const c1 = committedReleasedCandidates[11];
    const c2 = committedReleasedCandidates[12];
    const u1 = unitIdOf(c1.candidateId);
    const u2 = unitIdOf(c2.candidateId);

    const rt = makeControlledRuntime({
        byPalace: {
            menh: [{
                starId: menhStar.starId,
                unitId: u1,
                candidateId: c1.candidateId,
                contentDigest: c1.contentDigest,
                polarity: c1.publicContent.polarity,
                attributionVi: c1.publicContent.attributionVi,
                sourceDisclosureVi: c1.publicContent.sourceDisclosureVi,
                servedUnder: ['MDC-D1-D6/1#D1'],
            }],
            quan_loc: [{
                starId: quanStar.starId,
                unitId: u2,
                candidateId: c2.candidateId,
                contentDigest: c2.contentDigest,
                polarity: c2.publicContent.polarity,
                attributionVi: c2.publicContent.attributionVi,
                sourceDisclosureVi: c2.publicContent.sourceDisclosureVi,
                servedUnder: ['MDC-P2BR/1#P2-BR'],
            }],
        },
        activeDecisions: ['MDC-D1-D6/1#D1', 'MDC-P2BR/1#P2-BR'],
    });

    const out = await buildReleasedSynthesis(INPUT_NON_COLOCATED, { v3Runtime: rt });
    const attr = out.wholeChart.wave5ControlledSynthesis.evidenceAttribution;
    assert.equal(attr.totalCitedUnits, 2);
    assert.equal(attr.allDigestBound, true);
    assert.equal(attr.crossSourceMerge, 'FORBIDDEN');

    const entry1 = attr.byUnitId[u1];
    assert.ok(entry1);
    assert.equal(entry1.unitId, u1);
    assert.equal(entry1.starId, menhStar.starId);
    assert.equal(entry1.palace, 'menh');
    assert.equal(entry1.contentDigest, c1.contentDigest);
    assert.equal(entry1.sourceAttribution, c1.publicContent.attributionVi);
    assert.deepEqual(entry1.decisionsServedUnder, ['MDC-D1-D6/1#D1']);
    assert.ok(entry1.citedInSections.includes('menhThanCuc'));
    assert.ok(entry1.citedInSections.includes('phucTaiQuan'));
    assert.ok(entry1.citedInSections.includes('tamPhuongTuChinh'));

    const entry2 = attr.byUnitId[u2];
    assert.ok(entry2);
    assert.equal(entry2.unitId, u2);
    assert.equal(entry2.starId, quanStar.starId);
    assert.equal(entry2.palace, 'quan_loc');
    assert.equal(entry2.contentDigest, c2.contentDigest);
    assert.equal(entry2.sourceAttribution, c2.publicContent.attributionVi);
    assert.deepEqual(entry2.decisionsServedUnder, ['MDC-P2BR/1#P2-BR']);
    assert.ok(entry2.citedInSections.includes('phucTaiQuan'));
    assert.ok(entry2.citedInSections.includes('tamPhuongTuChinh'));
});

test('6. Unresolved and countervailing conditions preserve favourable vs unfavourable/mixed pairs across Mệnh–Thân–Cục, Phúc–Tài–Quan, and Tam Phương Tứ Chính without netting or scoring', async () => {
    const menhPalace = CHART_NON_COLOCATED.palaces.find((p) => p.isMenh);
    const thanPalace = CHART_NON_COLOCATED.palaces.find((p) => p.isThan);
    const menhStar = menhPalace.stars[0];
    const thanStar = thanPalace.stars[0];
    const phucStar = firstStarInPalace(CHART_NON_COLOCATED, 'phuc_duc');
    const diStar = firstStarInPalace(CHART_NON_COLOCATED, 'thien_di');
    const noBocStar = firstStarInPalace(CHART_NON_COLOCATED, 'no_boc');

    const d1 = committedReleasedCandidates[13].contentDigest;
    const d2 = committedReleasedCandidates[14].contentDigest;
    const d3 = committedReleasedCandidates[15].contentDigest;
    const d4 = committedReleasedCandidates[16].contentDigest;
    const dUndet = committedReleasedCandidates[17].contentDigest;

    const rt = makeControlledRuntime({
        byPalace: {
            menh: [{
                starId: menhStar.starId,
                unitId: `M3:menh:${menhStar.starId}:01`,
                contentDigest: d1,
                polarity: 'favourable',
                attributionVi: 'Nguồn thuận tại Mệnh',
            }],
            [thanPalace.functionId]: [{
                starId: thanStar.starId,
                unitId: `P2:${thanStar.starId}:${thanPalace.functionId}:1`,
                contentDigest: d2,
                polarity: 'mixed',
                attributionVi: 'Nguồn hai chiều tại cung Thân cư',
            }],
            phuc_duc: [{
                starId: phucStar.starId,
                unitId: `P2:${phucStar.starId}:phuc_duc:1`,
                contentDigest: d3,
                polarity: 'unfavourable',
                attributionVi: 'Nguồn bất lợi tại Phúc Đức',
            }],
            thien_di: [{
                starId: diStar.starId,
                unitId: `P2:${diStar.starId}:thien_di:1`,
                contentDigest: d4,
                polarity: 'unfavourable',
                attributionVi: 'Nguồn bất lợi tại Thiên Di',
            }],
        },
        undeterminedByPalace: {
            no_boc: [{
                starId: noBocStar.starId,
                unitId: `P2:${noBocStar.starId}:no_boc:9`,
                contentDigest: dUndet,
            }],
        },
    });

    const out = await buildReleasedSynthesis(INPUT_NON_COLOCATED, { v3Runtime: rt });
    const uc = out.wholeChart.wave5ControlledSynthesis.unresolvedAndCountervailing;
    assert.equal(uc.hasCountervailingPairs, true);
    assert.equal(uc.netting, false);
    assert.equal(uc.polarityNetting, 'FORBIDDEN');
    assert.equal(uc.numericScoring, 'FORBIDDEN');
    assert.equal(uc.bothSidesKept, true);
    assert.equal(uc.winner, null);

    // Mệnh (favourable) vs Thân (mixed) creates a countervailing pair in menhThanCuc
    assert.equal(uc.bySection.menhThanCuc.hasCountervailingPolarity, true);
    assert.equal(uc.bySection.menhThanCuc.countervailingPairs.length, 1);
    assert.deepEqual(uc.bySection.menhThanCuc.countervailingPairs[0].polarities, ['favourable', 'mixed']);
    assert.equal(uc.bySection.menhThanCuc.countervailingPairs[0].favourable.contentDigest, d1);
    assert.equal(uc.bySection.menhThanCuc.countervailingPairs[0].countervailing.contentDigest, d2);

    // Mệnh (favourable) vs Phúc Đức (unfavourable) creates a countervailing pair in phucTaiQuan
    assert.equal(uc.bySection.phucTaiQuan.hasCountervailingPolarity, true);
    assert.ok(uc.bySection.phucTaiQuan.countervailingPairs.some(
        (p) => p.favourable.palace === 'menh' && p.countervailing.palace === 'phuc_duc' && p.countervailing.sourcePolarity === 'unfavourable'
    ));

    // Mệnh (favourable) vs Thiên Di (unfavourable) creates a countervailing pair in tamPhuongTuChinh
    assert.equal(uc.bySection.tamPhuongTuChinh.hasCountervailingPolarity, true);
    assert.ok(uc.bySection.tamPhuongTuChinh.countervailingPairs.some(
        (p) => p.favourable.palace === 'menh' && p.countervailing.palace === 'thien_di' && p.countervailing.sourcePolarity === 'unfavourable'
    ));

    // Undetermined authorized records and unreleased palace notices are surfaced explicitly
    assert.ok(uc.undeterminedUnits.some((u) => u.palace === 'no_boc' && u.unitId === `P2:${noBocStar.starId}:no_boc:9` && u.contentDigest === dUndet));
    assert.ok(uc.unreleasedPalaceNotices.some((n) => n.palace === 'no_boc' && n.textVi === GAP_TEXT_VI));
});

test('7. D-4 governance guard invariants hold both when MDC-D4/1 is inactive and when MDC-D4/1#D4-A is evaluated as active', async () => {
    const menhStar = firstStarInPalace(CHART_NON_COLOCATED, 'menh');
    const d1 = committedReleasedCandidates[18].contentDigest;

    for (const activeDecisions of [
        null,
        [],
        ['MDC-D4/1#D4-A'],
    ]) {
        const rt = makeControlledRuntime({
            byPalace: {
                menh: [{
                    starId: menhStar.starId,
                    unitId: `M3:menh:${menhStar.starId}:01`,
                    contentDigest: d1,
                    polarity: 'favourable',
                }],
            },
            activeDecisions,
        });

        const out = await buildReleasedSynthesis(INPUT_NON_COLOCATED, { v3Runtime: rt });
        const w5 = out.wholeChart.wave5ControlledSynthesis;

        assert.deepEqual(w5.d4GovernanceGuard, {
            unrestrictedProseAllowed: false,
            numericScoringAllowed: false,
            polarityNettingAllowed: false,
            requiresReleasedDigestBoundEvidence: true,
        });
        assert.deepEqual(w5.d4GovernanceGuard, D4_GOVERNANCE_GUARD);

        assert.equal(w5.d4ContractBoundary.unrestrictedProseAllowed, false);
        assert.equal(w5.d4ContractBoundary.numericScoringAllowed, false);
        assert.equal(w5.d4ContractBoundary.polarityNettingAllowed, false);
        assert.equal(w5.d4ContractBoundary.requiresReleasedDigestBoundEvidence, true);
        assert.equal(w5.d4ContractBoundary.crossSourceMergeAllowed, false);
        assert.equal(w5.d4ContractBoundary.method, 'NONE');
        assert.equal(w5.d4ContractBoundary.interpretation, null);
        assert.equal(w5.d4ContractBoundary.publication, 'WITHHELD');

        assert.equal(out.publication, 'WITHHELD');
        assert.equal(out.wholeChart.publication, 'WITHHELD');
        assert.equal(out.wholeChart.method, 'NONE');
        assert.equal(out.wholeChart.interpretation, null);
        assert.ok(!/"score"|"verdict"|"rank"/.test(JSON.stringify(out)));

        // Deterministic helper agreement across input modes (cast chart, birth input, built synthesis DTO)
        const fromChart = buildControlledM6SynthesisReadiness(CHART_NON_COLOCATED, { v3Runtime: rt });
        const fromInput = buildControlledM6SynthesisReadiness(INPUT_NON_COLOCATED, { v3Runtime: rt });
        const fromDto = buildControlledM6SynthesisReadiness(out);
        assert.deepEqual(fromChart, w5);
        assert.deepEqual(fromInput, w5);
        assert.deepEqual(fromDto, w5);
    }
});

test('8. Wave 14 M6/M7 shared synthesis fixes: canonical MDC-D7/1#D7-LN1 authority key and 12-palace + chart-wide countervailing preservation', async () => {
    const phuTheStar = firstStarInPalace(CHART_NON_COLOCATED, 'phu_the');
    const huynhDeStar = firstStarInPalace(CHART_NON_COLOCATED, 'huynh_de');
    assert.ok(phuTheStar && huynhDeStar);

    const dFav = committedReleasedCandidates[19].contentDigest;
    const dUnfav = committedReleasedCandidates[20].contentDigest;

    // Cross-palace countervailing completely outside Mệnh's Tam Phương Tứ Chính frame
    const rt = makeControlledRuntime({
        byPalace: {
            phu_the: [{
                starId: phuTheStar.starId,
                unitId: `P2:${phuTheStar.starId}:phu_the:1`,
                contentDigest: dFav,
                polarity: 'favourable',
                attributionVi: 'Nguồn thuận tại Phu Thê',
            }],
            huynh_de: [{
                starId: huynhDeStar.starId,
                unitId: `P2:${huynhDeStar.starId}:huynh_de:1`,
                contentDigest: dUnfav,
                polarity: 'unfavourable',
                attributionVi: 'Nguồn bất lợi tại Huynh Đệ',
            }],
        },
        activeDecisions: ['MDC-D8/1#D8-REG'],
    });

    const out = await buildReleasedSynthesis(INPUT_NON_COLOCATED, { v3Runtime: rt });
    assert.equal(out.ok, true);
    assert.equal(out.publication, 'WITHHELD');

    // Canonical D-7 authority key matches DK.D7_LN1 with d7Adopted === false
    assert.equal(out.temporalBoundary.d7AuthorityKey, 'MDC-D7/1#D7-LN1');
    assert.equal(out.temporalBoundary.d7Adopted, false);
    assert.equal(out.temporalBoundary.temporalProseAllowed, false);
    assert.equal(out.fourLayerIsolation.layer3FormationsAndTemporal.temporalStatus, 'WITHHELD_PENDING_MDC_D7_1');

    // Non-Mệnh cross-palace countervailing is preserved in chartWideCountervailingPairs and 12-palace TPTC map
    const uc = out.wholeChart.unresolvedAndCountervailing;
    assert.equal(uc.hasCountervailingPairs, true);
    assert.equal(uc.countervailingPairs.length, 0, 'legacy Mệnh-section pairs remain backward-compatible');
    assert.equal(uc.chartWideCountervailingPairs.length, 1);
    assert.equal(uc.bySection.chartWideAll12Palaces.countervailingPairs.length, 1);
    assert.equal(Object.keys(uc.tamPhuongTuChinhByPalace).length, 12);
    assert.equal(uc.netting, false);
    assert.equal(uc.winner, null);
    assert.equal(uc.bothSidesKept, true);
});
