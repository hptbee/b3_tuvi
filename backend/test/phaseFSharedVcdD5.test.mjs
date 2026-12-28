// Phase F (MDC-D5/1#D5-1A) Shared VCD Runtime Verification Suite.
// Verifies R_SECTION 31-star roster, narrow D5-S1 tu_tuc scope, dual Tuần/Triệt guard on target & opposite palace,
// non-tu_tuc WITHHELD / OUT_OF_D5_1A_SCOPE locks, deep non-mutation of occupancy, opposite brightness preservation,
// stem non-borrowing, zero child-count predictions, zero fabricated prose, and fail-closed authority gating.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import {
    SHARED_VCD_D5_1A_SCHEMA,
    R_SECTION_ROSTER_31,
    R_SECTION_CANDIDATE_ROSTER,
    D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS,
    D5_FOUR_SCHOOL_VCD_LOCATORS,
    d5BorrowingEvidence,
    evaluateD5MenhStructuralGeometry,
    evaluateSharedVcdD51A,
    inspectD5MenhStructuralGeometryInert,
} from '../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { getCachedPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { buildReleasedSynthesis, buildReleasedChartSynthesis } from '../src/interpretation/releasedSynthesis.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { R_SECTION_ROSTER_31 as FRONTEND_R_SECTION_ROSTER_31 } from '../../frontend/src/tuvi/readingLayers.js';

// Verified real ENGINE_CAST charts:
// 1. Clean R_SECTION-empty tu_tuc VCD (Tuất, branch 11) with zero Tuần/Triệt on target AND opposite (Thìn, branch 5: thien_co M, thien_luong M)
const CLEAN_TU_TUC_VCD_INPUT = Object.freeze({ day: 15, month: 4, year: 1970, hour: 6, gender: 1 });
// 2. Real ENGINE_CAST R_SECTION-empty tu_tuc VCD carrying palace.isTriet === true (markers: [])
const TARGET_TRIET_TU_TUC_INPUT = Object.freeze({ day: 15, month: 3, year: 1970, hour: 12, gender: 1 });
// 3. Real ENGINE_CAST clean tu_tuc VCD where opposite dien_trach carries palace.isTriet === true
const OPPOSITE_TRIET_TU_TUC_INPUT = Object.freeze({ day: 15, month: 11, year: 1971, hour: 16, gender: 1 });
// 4. Real ENGINE_CAST chart where tu_tuc is NOT VCD / occupied by R_SECTION stars
const OCCUPIED_TU_TUC_INPUT = Object.freeze({ day: 15, month: 6, year: 1990, hour: 10, gender: 1 });

const EXPECTED_31_STAR_ROSTER = Object.freeze([
    // 14 chinh_tinh
    'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu',
    'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan',
    // 17 J2:601-631 modifiers
    'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'loc_ton', 'kinh_duong', 'da_la',
    'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'thien_khoi', 'thien_viet',
    'thien_hinh', 'dai_hao', 'tieu_hao', 'hoa_ky',
]);

const liveAuthority = getCachedPublishedDomainAuthority();
assert.ok(liveAuthority, 'live Scope-005 combined AUTHORITY_V2 capability must load in repository checkout');

test('Phase F 1: exact 31-star R_SECTION roster matches derived-juan2.txt:601-631 collation', () => {
    assert.equal(R_SECTION_ROSTER_31, R_SECTION_CANDIDATE_ROSTER);
    assert.equal(R_SECTION_ROSTER_31.length, 31);
    assert.equal(new Set(R_SECTION_ROSTER_31).size, 31);
    assert.deepEqual([...R_SECTION_ROSTER_31].sort(), [...EXPECTED_31_STAR_ROSTER].sort());
    assert.deepEqual(FRONTEND_R_SECTION_ROSTER_31, R_SECTION_ROSTER_31);
    for (const starId of R_SECTION_ROSTER_31) {
        assert.ok(getStarById(starId), `catalog star exists: ${starId}`);
    }
    for (const excluded of ['hong_loan', 'thien_hy', 'tuan', 'triet', 'thien_ma', 'co_than', 'qua_tu', 'thien_hu', 'thien_khoc']) {
        assert.ok(!R_SECTION_ROSTER_31.includes(excluded), `non-section star excluded: ${excluded}`);
    }
});

test('Phase F 2: positive clean tu_tuc VCD real ENGINE_CAST chart activates D5-1A borrowing context without mutating occupancy or recomputing brightness', () => {
    const chart = normalizedChartCastOf({ ...CLEAN_TU_TUC_VCD_INPUT, name: '' }).chart;
    const beforeSnapshot = structuredClone(chart);

    const res = evaluateSharedVcdD51A(chart, liveAuthority);
    assert.equal(res.schema, SHARED_VCD_D5_1A_SCHEMA);
    assert.equal(res.contract, 'MDC-D5/1');
    assert.equal(res.decisionKey, 'MDC-D5/1#D5-1A');
    assert.equal(res.authorityActive, true);
    assert.equal(res.status, 'BORROWING_CONTEXT_ONLY');
    assert.equal(res.reason, null);
    assert.deepEqual(res.holds, []);
    assert.equal(res.borrowingContextAvailable, true);
    assert.equal(res.roster.status, 'ADOPTED_D5_1A');
    assert.equal(res.roster.count, 31);

    // Opposite palace (dien_trach, branch 5) major stars preserved with opposite-palace brightness, NEVER recomputed at tu_tuc (branch 11)
    assert.equal(res.tuTucEvaluation.branchId, 11);
    assert.equal(res.tuTucEvaluation.isVcd, true);
    assert.equal(res.tuTucEvaluation.rSectionEmpty, true);
    assert.equal(res.tuTucEvaluation.oppositePalace.functionId, 'dien_trach');
    assert.equal(res.tuTucEvaluation.oppositePalace.branchId, 5);
    assert.equal(res.tuTucEvaluation.oppositePalace.stemBorrowed, false);
    assert.equal(res.tuTucEvaluation.oppositeStemBorrowed, false);
    assert.equal(res.tuTucEvaluation.brightnessAtEmptyBranch, 'NOT_EVALUATED');
    assert.equal(res.tuTucEvaluation.childCountPrediction, null);
    assert.equal(res.tuTucEvaluation.countRule, 'D5-S1b WITHHELD');

    const borrowedMajors = res.borrowedContext.filter((s) => s.category === 'chinh_tinh');
    assert.deepEqual(borrowedMajors.map((s) => s.starId).sort(), ['thien_co', 'thien_luong']);
    for (const s of res.borrowedContext) {
        assert.equal(s.sourcePalaceFunctionId, 'dien_trach');
        assert.equal(s.sourceBranchId, 5);
        assert.equal(s.brightnessPreservedFromOpposite, true);
        assert.equal(s.brightnessAtTargetBranch, 'NOT_EVALUATED');
        assert.equal(s.mutatesTargetOccupancy, false);
        assert.equal(s.stemBorrowed, false);
        assert.equal(s.citation, 'J2:602');
        assert.equal(s.role, 'BORROWING_CONTEXT');
    }
    assert.equal(borrowedMajors.find((s) => s.starId === 'thien_co').oppositeBrightness, 'M');
    assert.equal(borrowedMajors.find((s) => s.starId === 'thien_luong').oppositeBrightness, 'M');

    // Local supporting stars of tu_tuc preserved untouched
    assert.ok(res.tuTucEvaluation.localSupportingStars.length >= 2);
    assert.ok(res.tuTucEvaluation.localSupportingStars.every((s) => s.hosted === true));

    // Zero occupancy mutation, zero fabricated prose, zero child counts, 4-school non-merging, frozen output
    assert.deepEqual(chart, beforeSnapshot, 'physical chart occupancy must NEVER be mutated');
    assert.equal(res.invariants.borrowedStarsMutateOccupancy, false);
    assert.equal(res.invariants.oppositeStemBorrowed, false);
    assert.equal(res.invariants.brightnessAtEmptyBranch, 'NOT_EVALUATED');
    assert.equal(res.invariants.childCountPredictionAllowed, false);
    assert.equal(res.invariants.fabricatedProseAllowed, false);
    assert.equal(res.invariants.scoring, 'NONE');
    assert.equal(res.invariants.netting, false);
    assert.equal(res.invariants.winner, null);
    assert.deepEqual(res.borrowedUnitIds, []);
    assert.deepEqual(res.borrowedMainStarIds, []);
    assert.equal(res.proseAllowed, false);
    assert.equal(res.interpretation, null);
    assert.equal(res.publication, 'WITHHELD');
    assert.equal(res.sourceAuthentication, 'UNRESOLVED');
    assert.equal(res.expertVerified, false);
    assert.equal(res.rights, 'UNRESOLVED');
    assert.equal(res.schoolComparison.nonMerging, true);
    assert.equal(res.schoolComparison.winner, null);
    assert.equal(res.schoolComparison.netting, false);
    assert.equal(Object.isFrozen(res), true);
    assert.equal(Object.isFrozen(res.borrowedContext), true);
    assert.equal(datedEventProblems(res).length, 0);
    assert.ok(!/"score"|"verdict"|"rank"/.test(JSON.stringify(res)));
});

test('Phase F 3: Tuần/Triệt on target tu_tuc OR opposite palace triggers UNRESOLVED (TUAN_TRIET_UNCERTAINTY)', () => {
    // Target tu_tuc has palace.isTriet === true (without marker star object in stars[])
    const targetTrietChart = normalizedChartCastOf({ ...TARGET_TRIET_TU_TUC_INPUT, name: '' }).chart;
    const targetRes = evaluateSharedVcdD51A(targetTrietChart, liveAuthority);
    assert.equal(targetRes.authorityActive, true);
    assert.equal(targetRes.status, 'UNRESOLVED');
    assert.equal(targetRes.reason, 'TUAN_TRIET_UNCERTAINTY');
    assert.equal(targetRes.borrowingContextAvailable, false);
    assert.deepEqual(targetRes.borrowedContext, []);
    assert.ok(targetRes.tuTucEvaluation.markerReasons.includes('TARGET_TUAN_TRIET_OPEN'));
    assert.ok(targetRes.holds.includes('D5_MARKER_READING_OPEN'));

    // Target tu_tuc is clean, opposite dien_trach has palace.isTriet === true
    const oppTrietChart = normalizedChartCastOf({ ...OPPOSITE_TRIET_TU_TUC_INPUT, name: '' }).chart;
    const oppRes = evaluateSharedVcdD51A(oppTrietChart, liveAuthority);
    assert.equal(oppRes.authorityActive, true);
    assert.equal(oppRes.status, 'UNRESOLVED');
    assert.equal(oppRes.reason, 'TUAN_TRIET_UNCERTAINTY');
    assert.equal(oppRes.borrowingContextAvailable, false);
    assert.deepEqual(oppRes.borrowedContext, []);
    assert.ok(oppRes.tuTucEvaluation.markerReasons.includes('OPPOSITE_TUAN_TRIET_OPEN'));
    assert.ok(oppRes.holds.includes('D5_MARKER_READING_OPEN'));

    // Marker star object (category: 'marker') on clean chart also triggers TUAN_TRIET_UNCERTAINTY
    const withMarkerStar = structuredClone(normalizedChartCastOf({ ...CLEAN_TU_TUC_VCD_INPUT, name: '' }).chart);
    withMarkerStar.palaces.find((p) => p.functionId === 'tu_tuc').stars.push({ starId: 'tuan', category: 'marker' });
    const markerRes = evaluateSharedVcdD51A(withMarkerStar, liveAuthority);
    assert.equal(markerRes.status, 'UNRESOLVED');
    assert.equal(markerRes.reason, 'TUAN_TRIET_UNCERTAINTY');
    assert.deepEqual(markerRes.borrowedContext, []);
});

test('Phase F 4: non-tu_tuc palaces (D5-S2 menh, D5-S3 other 10) and D5-S1b stay strictly WITHHELD / OUT_OF_D5_1A_SCOPE', () => {
    const chart = normalizedChartCastOf({ ...CLEAN_TU_TUC_VCD_INPUT, name: '' }).chart;
    const res = evaluateSharedVcdD51A(chart, liveAuthority);

    assert.equal(res.d5S1bChildCountScope.scopeId, 'D5-S1b');
    assert.equal(res.d5S1bChildCountScope.status, 'WITHHELD');
    assert.equal(res.d5S1bChildCountScope.reason, 'OUT_OF_D5_1A_SCOPE');
    assert.equal(res.d5S1bChildCountScope.childCountPrediction, null);

    const nonTuTuc = PALACE_FUNCTION_ORDER.filter((fn) => fn !== 'tu_tuc');
    assert.deepEqual(Object.keys(res.nonTuTucScopes).sort(), [...nonTuTuc].sort());
    assert.equal(res.nonTuTucScopes.menh.scopeId, 'D5-S2');
    for (const fn of nonTuTuc) {
        const entry = res.nonTuTucScopes[fn];
        assert.equal(entry.status, 'WITHHELD', fn);
        assert.equal(entry.reason, 'OUT_OF_D5_1A_SCOPE', fn);
        assert.equal(entry.scopeId, fn === 'menh' ? 'D5-S2' : 'D5-S3', fn);
        assert.deepEqual(entry.borrowedUnitIds, [], fn);
        assert.deepEqual(entry.borrowedMainStarIds, [], fn);
        assert.equal(entry.borrowedStarsMutateOccupancy, false, fn);
        assert.equal(entry.publication, 'WITHHELD', fn);
    }

    // Occupied tu_tuc chart yields NOT_APPLICABLE
    const occChart = normalizedChartCastOf({ ...OCCUPIED_TU_TUC_INPUT, name: '' }).chart;
    const occRes = evaluateSharedVcdD51A(occChart, liveAuthority);
    assert.equal(occRes.authorityActive, true);
    assert.equal(occRes.status, 'NOT_APPLICABLE');
    assert.deepEqual(occRes.borrowedContext, []);
});

test('Phase F 5: fail-closed UNRESOLVED_AUTHORITY when authority is null, missing, forged, or simulated', () => {
    const chart = normalizedChartCastOf({ ...CLEAN_TU_TUC_VCD_INPUT, name: '' }).chart;
    const forged = Object.freeze({
        kind: 'b3-domain-contract-authority',
        adopted: true,
        simulated: false,
        decisions: ['MDC-D5/1#D5-1A'],
    });
    for (const badAuth of [null, undefined, {}, forged, createSimulatedAdoption(), 'MDC-D5/1#D5-1A']) {
        const res = evaluateSharedVcdD51A(chart, badAuth);
        assert.equal(res.authorityActive, false);
        assert.equal(res.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(res.reason, 'D5_1A_AUTHORITY_NOT_ACTIVE');
        assert.ok(res.holds.includes('D5_NOT_ADOPTED'));
        assert.equal(res.borrowingContextAvailable, false);
        assert.deepEqual(res.borrowedContext, []);
        assert.equal(res.tuTucEvaluation, null);
        assert.equal(res.roster.status, 'CANDIDATE_NEEDS_REVIEW');
        assert.equal(res.publication, 'WITHHELD');
    }
});

test('Phase F 6: shared releasedSynthesis surface exposes structured non-prose vcdStructuralEvidence with fail-closed authority handling', async () => {
    const liveDto = await buildReleasedSynthesis(CLEAN_TU_TUC_VCD_INPUT);
    assert.equal(liveDto.ok, true);
    assert.equal(liveDto.vcdStructuralEvidence.status, 'BORROWING_CONTEXT_ONLY');
    assert.equal(liveDto.vcdStructuralEvidence.authorityActive, true);
    assert.deepEqual(liveDto.vcdStructuralEvidence, liveDto.wholeChart.vcdStructuralEvidence);
    assert.equal(liveDto.wholeChart.domain.d5.status, 'UNRESOLVED_D5');
    assert.equal(liveDto.wholeChart.domain.d5.d51a.decision, 'MDC-D5/1#D5-1A');
    assert.equal(liveDto.wholeChart.domain.d5.d51a.authorityActive, true);
    assert.equal(liveDto.vcdStructuralEvidence.proseAllowed, false);
    assert.equal(liveDto.vcdStructuralEvidence.interpretation, null);

    // Explicit null authority fails closed even on default runtime
    const closedDto = await buildReleasedSynthesis(CLEAN_TU_TUC_VCD_INPUT, { authority: null });
    assert.equal(closedDto.ok, true);
    assert.equal(closedDto.vcdStructuralEvidence.status, 'UNRESOLVED_AUTHORITY');
    assert.equal(closedDto.vcdStructuralEvidence.authorityActive, false);
    assert.deepEqual(closedDto.vcdStructuralEvidence.borrowedContext, []);

    // Sync builder preserves physical chart immutability when given genuine authority
    const chart = normalizedChartCastOf({ ...CLEAN_TU_TUC_VCD_INPUT, name: '' }).chart;
    const beforeChart = structuredClone(chart);
    const syncDto = buildReleasedChartSynthesis(chart, { authority: liveAuthority });
    assert.equal(syncDto.ok, true);
    assert.equal(syncDto.vcdStructuralEvidence.status, 'BORROWING_CONTEXT_ONLY');
    assert.deepEqual(chart, beforeChart);
});

test('Phase F 7 (F3/SEC-03): malformed charts, non-array palaces, duplicate opposite branchId, and invalid/null opposite stars fail closed without TypeError', () => {
    // 1. Non-array chart.palaces & null elements fail closed BOTH without authority AND with live authority
    for (const malformed of [
        null,
        undefined,
        {},
        { palaces: null },
        { palaces: 'not-an-array' },
        { palaces: 123 },
        { palaces: [null, undefined, 'bad', { functionId: 'tu_tuc', branchId: 11, stars: 'not-an-array' }] },
    ]) {
        const closed = evaluateSharedVcdD51A(malformed, null);
        assert.equal(closed.status, 'UNRESOLVED_AUTHORITY');
        assert.deepEqual(closed.borrowedContext, []);

        const live = evaluateSharedVcdD51A(malformed, liveAuthority);
        assert.equal(live.status, 'UNRESOLVED');
        assert.equal(live.borrowingContextAvailable, false);
        assert.deepEqual(live.borrowedContext, []);
    }

    // 2. Duplicate opposite branchId fails closed with DUPLICATE_OPPOSITE_BRANCH
    const dupBranchChart = structuredClone(normalizedChartCastOf({ ...CLEAN_TU_TUC_VCD_INPUT, name: '' }).chart);
    const nonOppPalace = dupBranchChart.palaces.find((p) => p.functionId === 'menh');
    const oppPalace = dupBranchChart.palaces.find((p) => p.functionId === 'dien_trach');
    nonOppPalace.branchId = oppPalace.branchId;
    const dupRes = evaluateSharedVcdD51A(dupBranchChart, liveAuthority);
    assert.equal(dupRes.authorityActive, true);
    assert.equal(dupRes.status, 'UNRESOLVED');
    assert.equal(dupRes.reason, 'DUPLICATE_OPPOSITE_BRANCH');
    assert.equal(dupRes.borrowingContextAvailable, false);
    assert.deepEqual(dupRes.borrowedContext, []);

    // 3. null/undefined star entry in opposite palace fails starsValid(oppPalace) without throwing TypeError
    const nullStarChart = structuredClone(normalizedChartCastOf({ ...CLEAN_TU_TUC_VCD_INPUT, name: '' }).chart);
    nullStarChart.palaces.find((p) => p.functionId === 'dien_trach').stars.push(null, undefined);
    const nullStarRes = evaluateSharedVcdD51A(nullStarChart, liveAuthority);
    assert.equal(nullStarRes.authorityActive, true);
    assert.equal(nullStarRes.status, 'UNRESOLVED');
    assert.equal(nullStarRes.reason, 'OPPOSITE_STARS_INVALID');
    assert.equal(nullStarRes.borrowingContextAvailable, false);
    assert.deepEqual(nullStarRes.borrowedContext, []);

    // 4. Unknown/forged star entry in opposite palace fails starsValid(oppPalace)
    const unknownStarChart = structuredClone(normalizedChartCastOf({ ...CLEAN_TU_TUC_VCD_INPUT, name: '' }).chart);
    unknownStarChart.palaces.find((p) => p.functionId === 'dien_trach').stars.push({ starId: 'forged_star', category: 'phu_tinh' });
    const unknownStarRes = evaluateSharedVcdD51A(unknownStarChart, liveAuthority);
    assert.equal(unknownStarRes.authorityActive, true);
    assert.equal(unknownStarRes.status, 'UNRESOLVED');
    assert.equal(unknownStarRes.reason, 'OPPOSITE_STARS_INVALID');
    assert.equal(unknownStarRes.borrowingContextAvailable, false);
    assert.deepEqual(unknownStarRes.borrowedContext, []);
});

test('Phase F 8 (F6.4-1..3): d5BorrowingEvidence enforces opposite-palace Tuan/Triet parity and D5 Menh geometry validates branchId & oppositeBranch', () => {
    // 1. Opposite-palace Triet on 1971-11-15 h=16 holds UNRESOLVED_D5 in d5BorrowingEvidence (parity with evaluateSharedVcdD51A)
    const oppTrietChart = normalizedChartCastOf({ ...OPPOSITE_TRIET_TU_TUC_INPUT, name: '' }).chart;
    const ev = d5BorrowingEvidence(oppTrietChart, { capability: liveAuthority });
    assert.equal(ev.status, 'UNRESOLVED_D5');
    assert.ok(ev.holds.includes('D5_MARKER_READING_OPEN'));
    assert.deepEqual(ev.prospective.context, []);
    assert.equal(ev.prospective.oppositeHasTuanTriet, true);

    // Clean tu_tuc VCD (1970-04-15 h=6) still resolves BORROWING_CONTEXT_ONLY
    const cleanChart = normalizedChartCastOf({ ...CLEAN_TU_TUC_VCD_INPUT, name: '' }).chart;
    const cleanEv = d5BorrowingEvidence(cleanChart, { capability: liveAuthority });
    assert.equal(cleanEv.status, 'BORROWING_CONTEXT_ONLY');
    assert.ok(cleanEv.prospective.context.length > 0);
    assert.equal(cleanEv.prospective.oppositeHasTuanTriet, false);

    // 2. inspectD5MenhStructuralGeometryInert rejects invalid branchId (0, 13, non-integer) or non-opposite thien_di branch
    const baseChart = normalizedChartCastOf({ ...CLEAN_TU_TUC_VCD_INPUT, name: '' }).chart;
    const badMenhBranch = structuredClone(baseChart);
    badMenhBranch.palaces.find((p) => p.functionId === 'menh').branchId = 0;
    const rBadMenh = inspectD5MenhStructuralGeometryInert(badMenhBranch);
    assert.equal(rBadMenh.status, 'NOT_EVALUABLE');
    assert.equal(rBadMenh.reason, 'INVALID_OPPOSITE_PALACE_GEOMETRY');

    const badDiBranch = structuredClone(baseChart);
    badDiBranch.palaces.find((p) => p.functionId === 'thien_di').branchId = 13;
    const rBadDi = inspectD5MenhStructuralGeometryInert(badDiBranch);
    assert.equal(rBadDi.status, 'NOT_EVALUABLE');
    assert.equal(rBadDi.reason, 'INVALID_OPPOSITE_PALACE_GEOMETRY');

    const nonOppDi = structuredClone(baseChart);
    const mBranch = nonOppDi.palaces.find((p) => p.functionId === 'menh').branchId;
    nonOppDi.palaces.find((p) => p.functionId === 'thien_di').branchId = (mBranch % 12) + 1;
    const rNonOpp = inspectD5MenhStructuralGeometryInert(nonOppDi);
    assert.equal(rNonOpp.status, 'NOT_EVALUABLE');
    assert.equal(rNonOpp.reason, 'INVALID_OPPOSITE_PALACE_GEOMETRY');

    // Authority gate remains fail-closed without MDC-D5-MENH-STRUCT/1#D5-MENH-STRUCT-V1
    const closedMenh = evaluateD5MenhStructuralGeometry(nonOppDi, null);
    assert.equal(closedMenh.status, 'UNRESOLVED_AUTHORITY');
    // Under live adopted Scope-006/007 authority, geometry validation returns NOT_EVALUABLE on malformed opposite-palace input.
    const liveMenh = evaluateD5MenhStructuralGeometry(nonOppDi, liveAuthority);
    assert.equal(liveMenh.status, 'NOT_EVALUABLE');
});

test('Phase F 9 (P6E-T004 AC3): A-30 dual Tam Khong definitions and 4-school VCD locators are pure, frozen, repo-grounded, and keep D5-S2 WITHHELD', () => {
    const repoRoot = resolve(fileURLToPath(new URL('../../', import.meta.url)));
    const verifyLocatorsExist = (locators, label) => {
        assert.ok(Array.isArray(locators) && locators.length > 0, `${label} locators non-empty`);
        for (const loc of locators) {
            const relPath = loc.split(':')[0];
            assert.equal(existsSync(resolve(repoRoot, relPath)), true, `${label} missing cited file: ${relPath}`);
        }
    };

    assert.equal(Object.isFrozen(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS), true);
    assert.equal(Object.isFrozen(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.sets), true);
    assert.equal(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.trackingId, 'A-30');
    assert.equal(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.status, 'UNRESOLVED_IDENTITY');
    assert.equal(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.d5S2BorrowingStatus, 'WITHHELD');
    assert.equal(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.universalBorrowingAllowed, false);
    assert.equal(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.winner, null);
    assert.equal(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.netting, false);
    assert.equal(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.publication, 'WITHHELD');
    assert.equal(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.sourceAuthentication, 'UNRESOLVED');
    assert.equal(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.expertVerified, false);
    assert.equal(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.rights, 'UNRESOLVED');
    assert.deepEqual(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.sets.setA_tuan_triet_dia_khong.members, ['tuan', 'triet', 'dia_khong']);
    assert.deepEqual(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.sets.setB_tuan_triet_thien_khong.members, ['tuan', 'triet', 'thien_khong']);
    verifyLocatorsExist(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.sets.setA_tuan_triet_dia_khong.locators, 'setA');
    verifyLocatorsExist(D5_TAM_KHONG_DUAL_SCHOOL_DEFINITIONS.sets.setB_tuan_triet_thien_khong.locators, 'setB');

    assert.equal(Object.isFrozen(D5_FOUR_SCHOOL_VCD_LOCATORS), true);
    assert.equal(Object.isFrozen(D5_FOUR_SCHOOL_VCD_LOCATORS.schools), true);
    assert.deepEqual(D5_FOUR_SCHOOL_VCD_LOCATORS.schoolsOrder, ['b3_d5_contract', 'nam_phai_quanshu', 'vn_tam_hop', 'trung_chau']);
    assert.equal(D5_FOUR_SCHOOL_VCD_LOCATORS.nonMerging, true);
    assert.equal(D5_FOUR_SCHOOL_VCD_LOCATORS.winner, null);
    assert.equal(D5_FOUR_SCHOOL_VCD_LOCATORS.netting, false);
    assert.equal(D5_FOUR_SCHOOL_VCD_LOCATORS.d5S2BorrowingStatus, 'WITHHELD');
    assert.equal(D5_FOUR_SCHOOL_VCD_LOCATORS.universalBorrowingAllowed, false);
    assert.equal(D5_FOUR_SCHOOL_VCD_LOCATORS.publication, 'WITHHELD');
    for (const schoolId of D5_FOUR_SCHOOL_VCD_LOCATORS.schoolsOrder) {
        const entry = D5_FOUR_SCHOOL_VCD_LOCATORS.schools[schoolId];
        assert.ok(entry, `school entry exists: ${schoolId}`);
        assert.equal(Object.isFrozen(entry), true, `school entry frozen: ${schoolId}`);
        assert.equal(entry.universalBorrowingAllowed, false, `universal borrowing withheld: ${schoolId}`);
        assert.equal(entry.sourceAuthentication, 'UNRESOLVED', schoolId);
        assert.equal(entry.expertVerified, false, schoolId);
        assert.equal(entry.rights, 'UNRESOLVED', schoolId);
        verifyLocatorsExist(entry.locators, schoolId);
    }
    assert.equal(D5_FOUR_SCHOOL_VCD_LOCATORS.schools.b3_d5_contract.d5S2Status, 'WITHHELD');
    assert.equal(D5_FOUR_SCHOOL_VCD_LOCATORS.schools.b3_d5_contract.d5S1bStatus, 'WITHHELD');
    assert.equal(D5_FOUR_SCHOOL_VCD_LOCATORS.schools.b3_d5_contract.d5S3Status, 'WITHHELD');
    assert.deepEqual(D5_FOUR_SCHOOL_VCD_LOCATORS.schools.trung_chau.subSchools, ['luc_ban_trieu', 'vuong_dinh_chi']);
});
