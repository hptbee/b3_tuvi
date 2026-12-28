// Phase 4 Temporal & Tu Hoa Intelligence Verification Suite.
// Covers:
// 1. Birth-hour uncertainty fail-closed guards & dated-event self-audit in sharedTuHoaPhiTinhRuntime.js
// 2. buildSharedTemporalIntelligenceEnvelope (b3.temporal-assessment/1) + tieuVanHold + <= 128 KiB budget
// 3. evaluatePhase4MultiPlateTemporalOverlay explicit nominalAge override within Dai Van span + ageOrigin tagging while preserving temporalMultiPlateOverlay.js
// 4. multiPlateInteractions.js strict validateTemporalInput calendar checks, UTC comparison & Loc Tuy Ky Tau / Loc Chuyen Ky detectors across 4 schools
// 5. temporalPilot.js tieuVanHold, ageOrigin, contradictionPreservation & multi-plate intelligence summary + auditTemporalThreePlateOutput
// 6. Four-Layer Architecture isolation (zero backend/private imports in backend/src; sharedTemporalDisplay unreachable from server.js / app.js)

import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    buildSharedPhiTinhTopologyGraph,
    datedEventProblems as runtimeDatedEventProblems,
    evaluateNatalTuHoaAndSongLoc,
    evaluateSharedLaiNhanStructural,
    evaluateSharedTuHoaPhiTinh,
    findDatedEventProblems,
} from '../src/knowledge/semantics/tuHoaPhiTinh/sharedTuHoaPhiTinhRuntime.js';
import {
    SHARED_TEMPORAL_DISPLAY_MAX_BYTES,
    TEMPORAL_ASSESSMENT_SCHEMA,
    buildSharedTemporalIntelligenceEnvelope,
    evaluateSharedTemporalDisplay,
} from '../src/time/sharedTemporalDisplay.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { RELEASED_SYNTHESIS_SCHEMA_ID } from '../src/knowledge/semantics/interpretationV3/temporalNatalOverlay.js';
import { castLocalChart, chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import {
    evaluateHourAndCalendarUncertaintyDegradation,
    evaluateMultiPlateTemporalOverlay,
} from '../private/phiTinh/temporalMultiPlateOverlay.js';
import {
    MULTI_PLATE_SCHOOL_IDS,
    evaluateMultiPlatePhiTinhInteractions,
} from '../private/phiTinh/multiPlateInteractions.js';
import { auditTemporalThreePlateOutput } from '../private/phiTinh/temporalAndThreePlate.js';
import {
    TIEU_VAN_HOLD,
    evaluatePhase4MultiPlateTemporalOverlay,
    evaluateTemporalPilotOnChart,
    verifyM7TemporalAuthorityAndConventions,
} from '../private/integrationHub/temporalPilot.js';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const AUTHORITY = loadPublishedDomainAuthority();

const BIRTH_CANH_H0 = Object.freeze({ day: 15, month: 6, year: 1990, hour: 0, gender: 1 });
const BIRTH_CANH_H8 = Object.freeze({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
const BIRTH_CANH_H12 = Object.freeze({ day: 15, month: 6, year: 1990, hour: 12, gender: 1 });
const BIRTH_GIAP_1984 = Object.freeze({ day: 18, month: 4, year: 1984, hour: 1, gender: 1 });
const VIEW_2026_DATE = Object.freeze({ day: 15, month: 6, year: 2026 });
const VIEW_2026_REQ = Object.freeze({ date: VIEW_2026_DATE, timezone: 'Asia/Ho_Chi_Minh' });

test('1. sharedTuHoaPhiTinhRuntime fails closed on birth-hour uncertainty (birth inputs & pre-cast charts) and exposes datedEventProblems self-audit', () => {
    const validCast = castLocalChart(BIRTH_CANH_H8).normalizedChart;

    // 1a. Birth inputs: HOUR_UNKNOWN (omitted hour, null hour, hourUnknown: true), 23:00 late-Ty, odd canhGioBoundary / minute===0
    const uncertainBirthCases = [
        { label: 'hourUnknown true + null hour', input: { day: 15, month: 6, year: 1990, hour: null, hourUnknown: true, gender: 1 }, reason: 'HOUR_UNKNOWN' },
        { label: 'omitted hour', input: { day: 15, month: 6, year: 1990, gender: 1 }, reason: 'HOUR_UNKNOWN' },
        { label: 'late-Ty hour 23', input: { day: 15, month: 6, year: 1990, hour: 23, gender: 1 }, reason: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY' },
        { label: 'odd hour 1 minute 0', input: { day: 15, month: 6, year: 1990, hour: 1, minute: 0, gender: 1 }, reason: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY' },
        { label: 'odd hour 7 canhGioBoundary true', input: { day: 15, month: 6, year: 1990, hour: 7, canhGioBoundary: true, gender: 1 }, reason: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY' },
    ];

    for (const { label, input, reason } of uncertainBirthCases) {
        for (const [fnName, fn] of [
            ['evaluateNatalTuHoaAndSongLoc', evaluateNatalTuHoaAndSongLoc],
            ['buildSharedPhiTinhTopologyGraph', buildSharedPhiTinhTopologyGraph],
            ['evaluateSharedLaiNhanStructural', evaluateSharedLaiNhanStructural],
            ['evaluateSharedTuHoaPhiTinh', evaluateSharedTuHoaPhiTinh],
        ]) {
            const res = fn(input, { authority: AUTHORITY });
            assert.equal(res.ok, false, `${fnName}(${label}) must fail closed`);
            assert.equal(res.status, 'UNRESOLVED', `${fnName}(${label}) status`);
            assert.equal(res.reasonCode, reason, `${fnName}(${label}) reasonCode`);
            assert.equal(res.publication, 'WITHHELD');
            assert.equal(res.winner, null);
            assert.deepEqual(findDatedEventProblems(res), []);
        }
    }

    // 1b. Invalid hour with hourUnknown:true and even canhGioBoundary:true fail closed BLOCKED; late-Ty override rejected
    const badHourWithUnknown = buildSharedPhiTinhTopologyGraph(
        { day: 15, month: 6, year: 1990, hour: 99, hourUnknown: true, gender: 1 },
        { authority: AUTHORITY },
    );
    assert.equal(badHourWithUnknown.ok, false);
    assert.equal(badHourWithUnknown.status, 'BLOCKED');
    assert.equal(badHourWithUnknown.reasonCode, 'INVALID_BIRTH_INPUT');

    const evenBoundary = evaluateSharedLaiNhanStructural(
        { day: 15, month: 6, year: 1990, hour: 8, canhGioBoundary: true, gender: 1 },
        { authority: AUTHORITY },
    );
    assert.equal(evenBoundary.ok, false);
    assert.equal(evenBoundary.status, 'BLOCKED');
    assert.equal(evenBoundary.reasonCode, 'INVALID_CANH_GIO_BOUNDARY_HOUR');

    const overrideReject = evaluateSharedTuHoaPhiTinh(
        { ...BIRTH_CANH_H8, hour: 23, allowLateTySingleChartOverride: true },
        { authority: AUTHORITY },
    );
    assert.equal(overrideReject.ok, false);
    assert.equal(overrideReject.status, 'BLOCKED');
    assert.equal(overrideReject.reasonCode, 'LATE_TY_OVERRIDE_FORBIDDEN');

    // 1c. Pre-cast charts with uncertain hour metadata fail closed identically (including mixed input without hour + top-level hour: 23)
    const inputWithoutHour = {
        day: validCast.input.day,
        month: validCast.input.month,
        year: validCast.input.year,
        gender: validCast.input.gender,
    };
    const uncertainCharts = [
        { label: 'chart input hour null', chart: { ...validCast, input: { ...validCast.input, hour: null } }, reason: 'HOUR_UNKNOWN' },
        { label: 'chart top hourUnknown', chart: { ...validCast, hourUnknown: true }, reason: 'HOUR_UNKNOWN' },
        { label: 'chart input hour 23', chart: { ...validCast, input: { ...validCast.input, hour: 23 } }, reason: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY' },
        { label: 'chart input without hour + top hour 23', chart: { ...validCast, input: inputWithoutHour, hour: 23 }, reason: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY' },
        { label: 'chart input hour 8 + conflicting top hour 23', chart: { ...validCast, hour: 23 }, reason: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY' },
        { label: 'chart input odd minute 0', chart: { ...validCast, input: { ...validCast.input, hour: 3, minute: 0 } }, reason: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY' },
    ];
    for (const { label, chart, reason } of uncertainCharts) {
        const gRes = buildSharedPhiTinhTopologyGraph(chart, { authority: AUTHORITY });
        assert.equal(gRes.ok, false, label);
        assert.equal(gRes.status, 'UNRESOLVED', label);
        assert.equal(gRes.reasonCode, reason, label);

        const lnRes = evaluateSharedLaiNhanStructural(chart, { authority: AUTHORITY });
        assert.equal(lnRes.ok, false, label);
        assert.equal(lnRes.status, 'UNRESOLVED', label);
        assert.equal(lnRes.reasonCode, reason, label);
    }

    // 1d. Self-audit helper detects dated events & mortality phrases cleanly
    assert.equal(findDatedEventProblems, runtimeDatedEventProblems);
    assert.ok(findDatedEventProblems({ eventDate: '2026-06-15' }).length > 0);
    assert.ok(findDatedEventProblems({ text: 'subject will die in 2026' }).length > 0);
    const validRes = evaluateSharedTuHoaPhiTinh(BIRTH_CANH_H8, { authority: AUTHORITY });
    assert.equal(validRes.ok, true);
    assert.deepEqual(findDatedEventProblems(validRes), []);
});

test('2. buildSharedTemporalIntelligenceEnvelope delivers b3.temporal-assessment/1 with all 7 structured fields, tieuVanHold, L-10 natal summary, non-netting, and <= 128 KiB budget', () => {
    // 2a. Explicit tieuVanHold on evaluateSharedTemporalDisplay
    const display = evaluateSharedTemporalDisplay(BIRTH_CANH_H0, VIEW_2026_REQ, { authority: AUTHORITY });
    assert.equal(display.ok, true);
    assert.equal(display.tieuVanHold.status, 'WITHHELD_NOT_ADOPTED');
    assert.equal(display.tieuVanHold.conventionId, 'TIEU_VAN_MODERN_IZTRO');
    assert.equal(display.tieuVanHold.classicalStatus, 'BLOCKED');
    assert.equal(display.dauQuanHold.status, 'BLOCKED');
    assert.equal(display.nguyetHanHold.status, 'BLOCKED');

    // 2b. LTT coincides with natal Menh + DV1 vs DV4 branch divergence + Tam Hop + Canh disputed slots
    const envH0 = buildSharedTemporalIntelligenceEnvelope(BIRTH_CANH_H0, VIEW_2026_REQ, { authority: AUTHORITY });
    assert.equal(envH0.ok, true);
    assert.equal(envH0.tieuVanHold.status, 'WITHHELD_NOT_ADOPTED');
    assert.ok(Buffer.byteLength(JSON.stringify(envH0), 'utf8') <= SHARED_TEMPORAL_DISPLAY_MAX_BYTES);
    assert.deepEqual(datedEventProblems(envH0), []);

    const ta = envH0.temporalAssessment;
    assert.equal(ta.schema, TEMPORAL_ASSESSMENT_SCHEMA);
    assert.equal(ta.schema, 'b3.temporal-assessment/1');

    // relevantPeriod
    assert.deepEqual(ta.relevantPeriod.viewDate, VIEW_2026_DATE);
    assert.equal(ta.relevantPeriod.timezone, 'Asia/Ho_Chi_Minh');
    assert.equal(ta.relevantPeriod.viewingLunarYear, 2026);
    assert.equal(ta.relevantPeriod.yearStem, 'Bính');
    assert.equal(ta.relevantPeriod.yearBranch, 'Ngọ');
    assert.equal(ta.relevantPeriod.nominalAge, 37);
    assert.equal(ta.relevantPeriod.activeLuuThaiTue.conventionId, 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH');
    assert.equal(ta.relevantPeriod.daiVanCandidates.winner, null);
    assert.equal(ta.relevantPeriod.tieuVanHold.status, 'WITHHELD_NOT_ADOPTED');
    assert.equal(ta.relevantPeriod.nguyetHanHold.status, 'BLOCKED');
    assert.equal(ta.relevantPeriod.dauQuanHold.status, 'BLOCKED');

    // natalBaseline (matches chartDigest & discloses Canh 2 unanimous + 2 disputed slots)
    const expectedDigest = chartDigest(castLocalChart(BIRTH_CANH_H0).normalizedChart);
    assert.equal(ta.natalBaseline.status, 'AVAILABLE');
    assert.equal(ta.natalBaseline.chartDigest, expectedDigest);
    assert.equal(ta.natalBaseline.menhBranchId, 7);
    assert.equal(ta.natalBaseline.natalTuHoaSummary.decisionKey, DK.OD_D3_TUHOA_AB);
    assert.equal(ta.natalBaseline.natalTuHoaSummary.timing, 'NATAL');
    assert.equal(ta.natalBaseline.natalTuHoaSummary.nonNatalStatus, 'WITHHELD');
    assert.equal(ta.natalBaseline.natalTuHoaSummary.unanimousSlotCount, 2);
    assert.equal(ta.natalBaseline.natalTuHoaSummary.disputedSlotCount, 2);

    // changedStructuralConditions
    const condIds = ta.changedStructuralConditions.map((c) => c.conditionId);
    assert.ok(condIds.includes('LTT_COINCIDES_NATAL_MENH'));
    assert.ok(condIds.includes('DV1_VS_DV4_BRANCH_DIVERGENCE'));
    assert.ok(
        ta.changedStructuralConditions.some(
            (c) => c.conditionId === 'POINTER_REACHES_NATAL_PALACE' && c.relation === 'same_palace',
        ),
    );
    assert.ok(
        ta.changedStructuralConditions.some(
            (c) => c.conditionId === 'POINTER_REACHES_NATAL_PALACE' && c.relation === 'tam_hop',
        ),
    );

    // opposite_1_7 coverage via BIRTH_CANH_H12 (Menh at Ty 1 vs LTT at Ngo 7)
    const envH12 = buildSharedTemporalIntelligenceEnvelope(BIRTH_CANH_H12, VIEW_2026_REQ, { authority: AUTHORITY });
    assert.ok(
        envH12.temporalAssessment.changedStructuralConditions.some(
            (c) => c.conditionId === 'POINTER_REACHES_NATAL_PALACE' && c.relation === 'opposite_1_7',
        ),
    );

    // Giap 1984 natal Tu Hoa: 4/4 unanimous
    const env1984 = buildSharedTemporalIntelligenceEnvelope(BIRTH_GIAP_1984, VIEW_2026_REQ, { authority: AUTHORITY });
    assert.equal(env1984.temporalAssessment.natalBaseline.natalTuHoaSummary.unanimousSlotCount, 4);
    assert.equal(env1984.temporalAssessment.natalBaseline.natalTuHoaSummary.disputedSlotCount, 0);

    // supportingEvidence + countervailingEvidence preserve both favourable and unfavourable natal citations with zero netting
    const chartH0 = castLocalChart(BIRTH_CANH_H0).normalizedChart;
    const synthMixed = {
        schema: RELEASED_SYNTHESIS_SCHEMA_ID,
        ok: true,
        synthesisDigest: 'c'.repeat(64),
        palaces: chartH0.palaces.map((p, idx) => ({
            functionId: p.functionId,
            structure: { branchId: p.branchId, formations: [] },
            evidence: [
                {
                    kind: 'RELEASED_UNIT',
                    unitId: `SYN:FAV:${idx}`,
                    candidateId: `cand-fav-${idx}`,
                    contentDigest: 'a'.repeat(64),
                    palaceId: p.functionId,
                    starId: p.stars[0]?.starId ?? 'tu_vi',
                    cohostStarIds: [],
                    hostCategory: 'chinh_tinh',
                    sourcePolarity: 'favourable',
                    servedUnder: [],
                },
                {
                    kind: 'RELEASED_UNIT',
                    unitId: `SYN:UNFAV:${idx}`,
                    candidateId: `cand-unfav-${idx}`,
                    contentDigest: 'b'.repeat(64),
                    palaceId: p.functionId,
                    starId: p.stars[0]?.starId ?? 'tu_vi',
                    cohostStarIds: [],
                    hostCategory: 'chinh_tinh',
                    sourcePolarity: 'unfavourable',
                    servedUnder: [],
                },
            ],
        })),
    };
    const envWithSynth = buildSharedTemporalIntelligenceEnvelope(BIRTH_CANH_H0, VIEW_2026_REQ, {
        authority: AUTHORITY,
        natalSynthesis: synthMixed,
    });
    assert.ok(Buffer.byteLength(JSON.stringify(envWithSynth), 'utf8') <= SHARED_TEMPORAL_DISPLAY_MAX_BYTES);
    assert.ok(envWithSynth.temporalAssessment.supportingEvidence.some((e) => e.unitId?.startsWith('SYN:FAV:')));
    assert.ok(envWithSynth.temporalAssessment.countervailingEvidence.some((e) => e.unitId?.startsWith('SYN:UNFAV:')));

    // applicableSchool, unresolvedAssumptions & governance
    assert.equal(ta.applicableSchool.schoolsKeptSeparate, true);
    assert.equal(ta.applicableSchool.winner, null);
    assert.equal(ta.applicableSchool.bySurface.tieuVan.status, 'WITHHELD_NOT_ADOPTED');
    assert.ok(ta.unresolvedAssumptions.some((a) => a.assumptionId === 'CUC_VS_CUC_MINUS_1_START_AGE'));
    assert.ok(ta.unresolvedAssumptions.some((a) => a.assumptionId === 'DV1_VS_DV4_DAI_VAN_ANCHOR'));
    assert.ok(ta.unresolvedAssumptions.some((a) => a.assumptionId === 'TIEU_VAN_HOLD'));
    assert.deepEqual(ta.governance, {
        publication: 'WITHHELD',
        publicRelease: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        scoring: 'NONE',
        netting: false,
        winner: null,
        winnerProfileId: null,
        periodRelabelOfNatalUnits: 'FORBIDDEN',
        datedEvents: 'FORBIDDEN',
        datedEventProblemsCount: 0,
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        expertVerified: false,
    });

    // 2c. Fail-closed on missing/forged/simulated authority & uncertain dates/hours
    const simCap = createSimulatedAdoption([DK.D7_LN1, DK.OD_D3_TUHOA_AB]);
    for (const badAuth of [undefined, null, {}, simCap]) {
        const closedEnv = buildSharedTemporalIntelligenceEnvelope(BIRTH_CANH_H0, VIEW_2026_REQ, { authority: badAuth });
        assert.equal(closedEnv.ok, false);
        assert.equal(closedEnv.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(closedEnv.temporalAssessment.schema, TEMPORAL_ASSESSMENT_SCHEMA);
        assert.equal(closedEnv.temporalAssessment.governance.publication, 'WITHHELD');
        assert.equal(closedEnv.temporalAssessment.governance.netting, false);
        assert.equal(closedEnv.temporalAssessment.governance.winner, null);
    }

    const uncYearEnv = buildSharedTemporalIntelligenceEnvelope(
        BIRTH_CANH_H0,
        { date: { day: 1, month: 2, year: 2117 }, timezone: 'Asia/Ho_Chi_Minh' },
        { authority: AUTHORITY },
    );
    assert.equal(uncYearEnv.ok, false);
    assert.equal(uncYearEnv.status, 'UNRESOLVED');
    assert.equal(uncYearEnv.reasonCode, 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');
    assert.equal(uncYearEnv.temporalAssessment.relevantPeriod.viewingLunarYear, null);
    assert.equal(uncYearEnv.temporalAssessment.relevantPeriod.yearStem, null);
    assert.equal(uncYearEnv.temporalAssessment.relevantPeriod.yearBranch, null);
    assert.ok(uncYearEnv.temporalAssessment.unresolvedAssumptions.some((a) => a.assumptionId === 'LUNAR_YEAR_BOUNDARY_UNCERTAIN'));

    const uncMonthEnv = buildSharedTemporalIntelligenceEnvelope(
        BIRTH_CANH_H0,
        { date: { day: 7, month: 7, year: 1967 }, timezone: 'Asia/Ho_Chi_Minh' },
        { authority: AUTHORITY },
    );
    assert.equal(uncMonthEnv.ok, false);
    assert.equal(uncMonthEnv.temporalAssessment.relevantPeriod.viewingLunarYear, null);
    assert.equal(uncMonthEnv.temporalAssessment.relevantPeriod.yearStem, null);
    assert.equal(uncMonthEnv.temporalAssessment.relevantPeriod.yearBranch, null);

    const lateTyEnv = buildSharedTemporalIntelligenceEnvelope(
        { ...BIRTH_CANH_H0, hour: 23 },
        VIEW_2026_REQ,
        { authority: AUTHORITY },
    );
    assert.equal(lateTyEnv.ok, false);
    assert.equal(lateTyEnv.status, 'UNRESOLVED');
    assert.equal(lateTyEnv.reasonCode, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');
    assert.equal(lateTyEnv.temporalAssessment.relevantPeriod.viewingLunarYear, null);
    assert.equal(lateTyEnv.temporalAssessment.relevantPeriod.yearStem, null);
    assert.equal(lateTyEnv.temporalAssessment.relevantPeriod.yearBranch, null);
    assert.ok(lateTyEnv.temporalAssessment.unresolvedAssumptions.some((a) => a.assumptionId.startsWith('HOUR_UNCERTAINTY:')));
});

test('3. evaluatePhase4MultiPlateTemporalOverlay evaluates trungChauRes, multiPlateRes, and wpqAllRes cleanly when explicit nominalAge is within Dai Van span and tags ageOrigin while preserving untouched temporalMultiPlateOverlay.js', () => {
    // 3a. Untouched base Wave-26 overlay remains backward-compatible
    const baseOverlay = evaluateMultiPlateTemporalOverlay(BIRTH_CANH_H8, VIEW_2026_DATE);
    assert.equal(baseOverlay.ok, true);
    assert.equal(Object.hasOwn(baseOverlay.view, 'ageOrigin'), false);

    // 3b. Default view-date derived age -> VIEW_DATE_DERIVED
    const derivedRes = evaluatePhase4MultiPlateTemporalOverlay(BIRTH_CANH_H8, VIEW_2026_DATE);
    assert.equal(derivedRes.ok, true);
    assert.equal(derivedRes.view.ageOrigin, 'VIEW_DATE_DERIVED');
    assert.equal(derivedRes.layers.DAI_VAN.ageOrigin, 'VIEW_DATE_DERIVED');
    assert.equal(derivedRes.schoolIsolation.TRUNG_CHAU.overlayEvaluated, true);
    assert.equal(derivedRes.schoolIsolation.BAC_PHAI.multiPlateEvaluated, true);
    assert.equal(derivedRes.schoolIsolation.BAC_PHAI.ageOrigin, 'VIEW_DATE_DERIVED');
    assert.ok(Number.isSafeInteger(derivedRes.schoolIsolation.BAC_PHAI.locTuyKyTauCount));
    assert.ok(Number.isSafeInteger(derivedRes.schoolIsolation.BAC_PHAI.locChuyenKyChainCount));
    assert.equal(derivedRes.wpqContractSummary.allWpqEvaluated, true);

    // 3c. Explicit nominalAge override inside Dai Van span (e.g. age 25 while viewDate is 2026) -> EXPLICIT_OVERRIDE
    const overrideRes = evaluatePhase4MultiPlateTemporalOverlay(BIRTH_CANH_H8, VIEW_2026_DATE, { nominalAge: 25 });
    assert.equal(overrideRes.ok, true);
    assert.equal(overrideRes.view.nominalAge, 25);
    assert.equal(overrideRes.view.ageOrigin, 'EXPLICIT_OVERRIDE');
    assert.equal(overrideRes.layers.DAI_VAN.nominalAge, 25);
    assert.equal(overrideRes.layers.DAI_VAN.ageOrigin, 'EXPLICIT_OVERRIDE');
    assert.equal(overrideRes.layers.DAI_VAN.boundsStatus, 'IN_RANGE');
    assert.equal(overrideRes.schoolIsolation.TRUNG_CHAU.overlayEvaluated, true);
    assert.equal(overrideRes.schoolIsolation.TRUNG_CHAU.overlayStatus, 'EVALUATED_INERT_WITHHELD');
    assert.equal(overrideRes.schoolIsolation.BAC_PHAI.multiPlateEvaluated, true);
    assert.equal(overrideRes.schoolIsolation.BAC_PHAI.multiPlateStatus, 'EVALUATED_INERT_WITHHELD');
    assert.equal(overrideRes.schoolIsolation.BAC_PHAI.ageOrigin, 'EXPLICIT_OVERRIDE');
    assert.ok(Number.isSafeInteger(overrideRes.schoolIsolation.BAC_PHAI.locTuyKyTauCount));
    assert.ok(Number.isSafeInteger(overrideRes.schoolIsolation.BAC_PHAI.locChuyenKyChainCount));
    assert.equal(overrideRes.wpqContractSummary.allWpqEvaluated, true);
    assert.deepEqual(datedEventProblems(overrideRes), []);
    assert.equal(auditTemporalThreePlateOutput(overrideRes).ok, true);

    // 3d. Explicit 12th-decade override up to cucNumber + 119 (1984 Cuc 6, nominalAge 123)
    const twelfthDecadeRes = evaluatePhase4MultiPlateTemporalOverlay(BIRTH_GIAP_1984, VIEW_2026_DATE, { nominalAge: 123 });
    assert.equal(twelfthDecadeRes.ok, true);
    assert.equal(twelfthDecadeRes.layers.DAI_VAN.boundsStatus, 'IN_RANGE');
    assert.equal(twelfthDecadeRes.view.ageOrigin, 'EXPLICIT_OVERRIDE');
    assert.equal(twelfthDecadeRes.schoolIsolation.TRUNG_CHAU.overlayEvaluated, true);
    assert.equal(twelfthDecadeRes.schoolIsolation.BAC_PHAI.multiPlateEvaluated, true);
    assert.equal(twelfthDecadeRes.wpqContractSummary.allWpqEvaluated, true);

    // 3e. Pre-Cuc override (nominalAge: 1) stays cleanly bounded without evaluating Dai Van span overlays
    const preCucRes = evaluatePhase4MultiPlateTemporalOverlay(BIRTH_CANH_H8, VIEW_2026_DATE, { nominalAge: 1 });
    assert.equal(preCucRes.ok, true);
    assert.equal(preCucRes.layers.DAI_VAN.boundsStatus, 'BEFORE_FIRST_PERIOD_PRE_CUC');
    assert.equal(preCucRes.view.ageOrigin, 'EXPLICIT_OVERRIDE');
    assert.equal(preCucRes.schoolIsolation.TRUNG_CHAU.overlayEvaluated, false);
    assert.equal(preCucRes.schoolIsolation.TRUNG_CHAU.overlayStatus, 'BEFORE_FIRST_PERIOD_PRE_CUC');
    assert.equal(preCucRes.schoolIsolation.BAC_PHAI.multiPlateEvaluated, false);
    assert.equal(preCucRes.schoolIsolation.BAC_PHAI.multiPlateStatus, 'BEFORE_FIRST_PERIOD_PRE_CUC');

    // 3f. UNRESOLVED inputs (2117-02-01, hour: 23, hour: null, hourBoundaryUncertain) & extra 4th arg fail closed without TypeError
    const unresolvedInputs = [
        {
            label: '2117-02-01 uncertain lunar year',
            birth: BIRTH_CANH_H8,
            view: { day: 1, month: 2, year: 2117 },
            reasonCode: 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN',
        },
        {
            label: 'hour 23 late-Ty',
            birth: { ...BIRTH_CANH_H8, hour: 23 },
            view: VIEW_2026_DATE,
            reasonCode: 'HOUR_LATE_TY_23_DAY_BOUNDARY_SPLIT',
        },
        {
            label: 'hour null',
            birth: { ...BIRTH_CANH_H8, hour: null },
            view: VIEW_2026_DATE,
            reasonCode: 'HOUR_UNKNOWN',
        },
        {
            label: 'hour 1 + minute 0 + hourBoundaryUncertain',
            birth: { ...BIRTH_CANH_H8, hour: 1, minute: 0, hourBoundaryUncertain: true },
            view: VIEW_2026_DATE,
            reasonCode: 'HOUR_CANH_GIO_BOUNDARY_UNCERTAIN',
        },
    ];
    for (const { label, birth, view, reasonCode } of unresolvedInputs) {
        const res = evaluatePhase4MultiPlateTemporalOverlay(birth, view);
        assert.equal(res.ok, true, `${label}: ok`);
        assert.equal(res.outcome, 'UNRESOLVED', `${label}: outcome`);
        assert.equal(res.reasonCode, reasonCode, `${label}: reasonCode`);
        assert.equal(res.layers, null, `${label}: layers null`);
        assert.deepEqual(datedEventProblems(res), [], `${label}: datedEventProblems`);
        assert.equal(auditTemporalThreePlateOutput(res).ok, true, `${label}: audit`);
    }

    const extraArgRes = evaluatePhase4MultiPlateTemporalOverlay(BIRTH_CANH_H8, VIEW_2026_DATE, {}, 'EXTRA_ARG');
    assert.equal(extraArgRes.ok, false);
    assert.equal(extraArgRes.outcome, 'BLOCKED');
    assert.equal(extraArgRes.reasonCode, 'EXTRA_ARGUMENTS_FORBIDDEN');
    assert.equal(auditTemporalThreePlateOutput(extraArgRes).ok, true);
});

test('4. multiPlateInteractions enforces strict calendar/UTC validation and computes Loc Tuy Ky Tau & Loc Chuyen Ky across 4 schools without netting or scoring', () => {
    // 4a. Strict validateTemporalInput calendar checks
    const invalidFeb30 = evaluateMultiPlatePhiTinhInteractions(BIRTH_CANH_H8, { viewDate: '2029-02-30' });
    assert.equal(invalidFeb30.ok, false);
    assert.equal(invalidFeb30.status, 'BLOCKED');
    assert.equal(invalidFeb30.reasonCode, 'INVALID_VIEW_DATE');

    const preRange = evaluateMultiPlatePhiTinhInteractions(BIRTH_CANH_H8, { viewDate: { day: 15, month: 6, year: 1950 } });
    assert.equal(preRange.ok, false);
    assert.equal(preRange.status, 'BLOCKED');
    assert.equal(preRange.reasonCode, 'DATE_OUT_OF_SUPPORTED_RANGE');

    const postRange = evaluateMultiPlatePhiTinhInteractions(BIRTH_CANH_H8, { viewDate: { day: 15, month: 6, year: 2205 } });
    assert.equal(postRange.ok, false);
    assert.equal(postRange.status, 'BLOCKED');
    assert.equal(postRange.reasonCode, 'DATE_OUT_OF_SUPPORTED_RANGE');

    const uncYear = evaluateMultiPlatePhiTinhInteractions(BIRTH_CANH_H8, { viewDate: { day: 1, month: 2, year: 2117 } });
    assert.equal(uncYear.ok, false);
    assert.equal(uncYear.status, 'UNRESOLVED');
    assert.equal(uncYear.reasonCode, 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    const uncMonthDay = evaluateMultiPlatePhiTinhInteractions(BIRTH_CANH_H8, { viewDate: { day: 7, month: 7, year: 1967 } });
    assert.equal(uncMonthDay.ok, false);
    assert.equal(uncMonthDay.status, 'UNRESOLVED');
    assert.equal(uncMonthDay.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

    const preBirthSameYear = evaluateMultiPlatePhiTinhInteractions(BIRTH_CANH_H8, { viewDate: { day: 1, month: 6, year: 1990 } });
    assert.equal(preBirthSameYear.ok, false);
    assert.equal(preBirthSameYear.reasonCode, 'VIEW_DATE_BEFORE_BIRTH');

    // 4b. Loc Tuy Ky Tau (SAME_PALACE_HOA_LOC_PLUS_KY) & Loc Chuyen Ky (LOC_THEN_KY_CHAIN) across all 4 schools
    const mp = evaluateMultiPlatePhiTinhInteractions(BIRTH_CANH_H8, { viewDate: VIEW_2026_DATE });
    assert.equal(mp.ok, true);
    assert.equal(mp.winner, null);
    assert.equal(mp.netting, false);
    assert.equal(mp.numericScore, null);
    assert.equal(mp.publication, 'WITHHELD');
    assert.equal(typeof mp.crossSchoolComparison.allSchoolsAgreeLocTuyKyTau, 'boolean');
    assert.equal(typeof mp.crossSchoolComparison.allSchoolsAgreeLocChuyenKy, 'boolean');
    assert.ok(mp.crossSchoolComparison.referenceLocTuyKyTauOverlaps.length >= 1);
    assert.ok(mp.crossSchoolComparison.referenceLocChuyenKyChains.length >= 1);

    for (const schoolId of MULTI_PLATE_SCHOOL_IDS) {
        const s = mp.crossSchoolComparison.bySchool[schoolId];
        assert.ok(Array.isArray(s.locTuyKyTauOverlaps), `${schoolId}: locTuyKyTauOverlaps array`);
        assert.ok(Array.isArray(s.locChuyenKyChains), `${schoolId}: locChuyenKyChains array`);
        for (const item of s.locTuyKyTauOverlaps) {
            assert.equal(item.overlapType, 'SAME_PALACE_HOA_LOC_PLUS_KY');
            assert.equal(item.detectorId, 'LOC_TUY_KY_TAU');
            assert.equal(item.netting, false);
            assert.equal(item.winner, null);
        }
        for (const chain of s.locChuyenKyChains) {
            assert.equal(chain.chainType, 'LOC_THEN_KY_CHAIN');
            assert.equal(chain.detectorId, 'LOC_CHUYEN_KY');
            assert.equal(chain.netting, false);
            assert.equal(chain.winner, null);
        }
    }
    // KHAM_THIEN retains missing/gated slots rather than borrowing Nam Phai rows
    assert.ok(mp.crossSchoolComparison.bySchool.KHAM_THIEN.unresolvedOutcomeSummary.totalUnresolvedSlots > 0);
});

test('5. temporalPilot surfaces tieuVanHold, ageOrigin, contradictionPreservation, and non-netted multi-plate summary while passing auditTemporalThreePlateOutput', () => {
    const pilotNoDiag = evaluateTemporalPilotOnChart(BIRTH_CANH_H8, { viewDate: VIEW_2026_DATE });
    assert.equal(pilotNoDiag.ok, true);
    assert.deepEqual(pilotNoDiag.tieuVanHold, TIEU_VAN_HOLD);
    assert.equal(pilotNoDiag.tieuVanHold.status, 'WITHHELD_NOT_ADOPTED');
    assert.equal(pilotNoDiag.ageOrigin, 'VIEW_DATE_DERIVED');
    assert.equal(pilotNoDiag.daiVanPointer.ageOrigin, 'VIEW_DATE_DERIVED');
    assert.equal(pilotNoDiag.luuNienPointer.ageOrigin, 'VIEW_DATE_DERIVED');
    assert.deepEqual(pilotNoDiag.luuNienPointer.tieuVanHold, TIEU_VAN_HOLD);
    assert.equal(pilotNoDiag.contradictionPreservation, true);
    assert.equal(pilotNoDiag.temporalIntelligenceSummary.schema, 'b3.private.temporal-intelligence-summary/1');
    assert.equal(pilotNoDiag.temporalIntelligenceSummary.multiPlateSummary.diagnosticEnabled, false);
    assert.equal(pilotNoDiag.temporalIntelligenceSummary.multiPlateSummary.winner, null);
    assert.equal(pilotNoDiag.temporalIntelligenceSummary.multiPlateSummary.netting, false);
    assert.equal(auditTemporalThreePlateOutput(pilotNoDiag).ok, true);
    assert.deepEqual(datedEventProblems(pilotNoDiag), []);

    const pilotWithDiag = evaluateTemporalPilotOnChart(
        BIRTH_CANH_H8,
        { viewDate: VIEW_2026_DATE },
        { includeMultiPlateDiagnostic: true },
    );
    assert.equal(pilotWithDiag.ok, true);
    const ms = pilotWithDiag.temporalIntelligenceSummary.multiPlateSummary;
    assert.equal(ms.diagnosticEnabled, true);
    assert.equal(ms.diagnosticOk, true);
    assert.equal(ms.songKyOverlapsCount, pilotWithDiag.multiPlateDiagnostic.songKyOverlaps.length);
    assert.equal(ms.songLocOverlapsCount, pilotWithDiag.multiPlateDiagnostic.songLocOverlaps.length);
    assert.equal(ms.tuHoaTriggerChainsCount, pilotWithDiag.multiPlateDiagnostic.tuHoaTriggerChains.length);
    assert.ok(ms.locTuyKyTauCount >= 1);
    assert.ok(ms.locChuyenKyCount >= 1);
    assert.deepEqual(Object.keys(ms.bySchoolCounts), [...MULTI_PLATE_SCHOOL_IDS]);
    assert.equal(ms.contradictionPreservation, true);
    assert.equal(ms.winner, null);
    assert.equal(ms.netting, false);
    assert.equal(auditTemporalThreePlateOutput(pilotWithDiag).ok, true);
    assert.deepEqual(datedEventProblems(pilotWithDiag), []);

    const m7 = verifyM7TemporalAuthorityAndConventions(
        BIRTH_CANH_H8,
        { viewDate: VIEW_2026_DATE, nominalAge: 37 },
        { includeMultiPlateDiagnostic: true },
    );
    assert.equal(m7.ok, true);
    assert.deepEqual(m7.tieuVanHold, TIEU_VAN_HOLD);
    assert.equal(m7.ageOrigin, 'EXPLICIT_OVERRIDE');
    assert.equal(m7.contradictionPreservation, true);
    assert.equal(m7.fiveTemporalLayers.layer2DaiVan.ageOrigin, 'EXPLICIT_OVERRIDE');
    assert.deepEqual(m7.fiveTemporalLayers.layer4TieuVan.tieuVanHold, TIEU_VAN_HOLD);
    assert.equal(m7.temporalIntelligenceSummary.multiPlateSummary.diagnosticEnabled, true);
    assert.ok(m7.temporalIntelligenceSummary.multiPlateSummary.locTuyKyTauCount >= 1);
    assert.ok(m7.temporalIntelligenceSummary.multiPlateSummary.locChuyenKyCount >= 1);
    assert.equal(auditTemporalThreePlateOutput(m7).ok, true);
    assert.deepEqual(datedEventProblems(m7), []);
});

test('6. Four-Layer Architecture isolation: backend/src never imports backend/private and sharedTemporalDisplay is unreachable from server.js / app.js', () => {
    const srcDir = path.join(REPO_ROOT, 'backend', 'src');
    const walkJs = (dir, out = []) => {
        for (const name of readdirSync(dir)) {
            const full = path.join(dir, name);
            if (statSync(full).isDirectory()) {
                walkJs(full, out);
            } else if (/\.(?:js|mjs|cjs)$/.test(name)) {
                out.push(full);
            }
        }
        return out;
    };
    const srcFiles = walkJs(srcDir);
    const privateImportRx = /(?:(?:import|export)\b[^;'"]*?\bfrom\s*|import\s*\(\s*|import\s+|require\s*\(\s*)['"][^'"]*\bprivate[\\/]/;
    const privateRefOffenders = srcFiles
        .filter((f) => privateImportRx.test(readFileSync(f, 'utf8')))
        .map((f) => path.relative(REPO_ROOT, f));
    assert.deepEqual(privateRefOffenders, []);

    // P6E-T007 (#1155) explicitly authorizes POST /api/v3/structural-synthesis to expose the guarded public D7 surface.
    const routeBarrier = new Set([path.join(srcDir, 'routes', 'structuralSynthesisRoutes.js')]);
    const reachableFrom = (entry) => {
        const seen = new Set();
        const stack = [entry];
        const specRx = /(?:\bimport|\bexport)\b[^'";]*?\bfrom\s*['"]([^'"]+)['"]|\bimport\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/g;
        while (stack.length > 0) {
            const file = stack.pop();
            if (seen.has(file) || routeBarrier.has(file)) continue;
            seen.add(file);
            if (!/\.m?js$/.test(file)) continue;
            for (const m of readFileSync(file, 'utf8').matchAll(specRx)) {
                const s = m[1] ?? m[2] ?? m[3];
                if (!s.startsWith('.')) continue;
                const base = path.resolve(path.dirname(file), s);
                const hit = [base, `${base}.js`, `${base}.mjs`, path.join(base, 'index.js')].find((c) => {
                    try {
                        return statSync(c).isFile();
                    } catch {
                        return false;
                    }
                });
                if (hit) stack.push(hit);
            }
        }
        return seen;
    };

    const sharedDisplayPath = path.join(srcDir, 'time', 'sharedTemporalDisplay.js');
    const serverReach = reachableFrom(path.join(REPO_ROOT, 'backend', 'server.js'));
    const appReach = reachableFrom(path.join(srcDir, 'app.js'));
    assert.equal(serverReach.has(sharedDisplayPath), false);
    assert.equal(appReach.has(sharedDisplayPath), false);
});

test('7. P6B Bug 3, Bug 5 & Bug 6 regressions: Feb 3..5 Lap Xuan classifier, hour=0 prevCivilDate, leap-day-15 fail-close & multiPlateInteractions disclosures', () => {
    // Bug 3: Conservative Feb 3..5 APPROXIMATE_SOLAR_TERM_WINDOW on BOTH birthCalendar & viewCalendar
    // Fixes false negative 2021-02-03 (pre-Tet, actual Lap Xuan Feb 3) and false positive 1964-02-04 (pre-Tet, actual Lap Xuan Feb 5).
    const fn2021 = evaluateHourAndCalendarUncertaintyDegradation(BIRTH_CANH_H8, { year: 2021, month: 2, day: 3 });
    assert.equal(fn2021.viewCalendar.tetVsLapXuanDivergenceWindow, true);
    assert.equal(fn2021.viewCalendar.tetVsLapXuanDivergenceSide, 'APPROXIMATE_SOLAR_TERM_WINDOW');
    assert.equal(fn2021.viewCalendar.tetVsLapXuanWindowStatus, 'APPROXIMATE_SOLAR_TERM_WINDOW');

    const fp1964 = evaluateHourAndCalendarUncertaintyDegradation(
        { year: 1964, month: 2, day: 4, hour: 8, gender: 1 },
        VIEW_2026_DATE,
    );
    assert.equal(fp1964.birthCalendar.tetVsLapXuanDivergenceWindow, true);
    assert.equal(fp1964.birthCalendar.tetVsLapXuanDivergenceSide, 'APPROXIMATE_SOLAR_TERM_WINDOW');
    assert.notEqual(fp1964.birthCalendar.tetVsLapXuanDivergenceSide, 'PRE_TET_POST_LAP_XUAN');

    const birthPostTetPreLx = evaluateHourAndCalendarUncertaintyDegradation(
        { year: 2025, month: 2, day: 1, hour: 8, gender: 1 },
        VIEW_2026_DATE,
    );
    assert.equal(birthPostTetPreLx.birthCalendar.tetVsLapXuanDivergenceWindow, true);
    assert.equal(birthPostTetPreLx.birthCalendar.tetVsLapXuanDivergenceSide, 'POST_TET_PRE_LAP_XUAN');
    assert.equal(birthPostTetPreLx.viewCalendar.tetVsLapXuanDivergenceWindow, false);
    assert.deepEqual(datedEventProblems(fn2021), []);
    assert.deepEqual(datedEventProblems(fp1964), []);

    // Bug 5a: rawHour === 0 with hourBoundaryUncertain: true uses prevCivilDate(birthDate) @ hour 22 (Hoi)
    const h0Edge = evaluateHourAndCalendarUncertaintyDegradation(
        { year: 1990, month: 3, day: 1, hour: 0, hourBoundaryUncertain: true, gender: 1 },
        VIEW_2026_DATE,
    );
    assert.equal(h0Edge.degradationState, 'UNRESOLVED');
    assert.equal(h0Edge.canSelectSingleChart, false);
    const lowerCand = h0Edge.dualCandidates.find((c) => c.candidateId === 'CANH_GIO_LOWER_CANDIDATE');
    assert.deepEqual(lowerCand.civilDate, { year: 1990, month: 2, day: 28 });
    assert.equal(lowerCand.hour, 22);
    assert.equal(lowerCand.hourBranchId, 12);

    const h0NewYear = evaluateHourAndCalendarUncertaintyDegradation(
        { year: 1990, month: 1, day: 1, hour: 0, hourBoundaryUncertain: true, gender: 1 },
        VIEW_2026_DATE,
    );
    assert.deepEqual(
        h0NewYear.dualCandidates.find((c) => c.candidateId === 'CANH_GIO_LOWER_CANDIDATE').civilDate,
        { year: 1989, month: 12, day: 31 },
    );

    // Bug 5b: LEAP_MONTH_DAY15_SPLIT_CONFLICT sets canSelectSingleChart = false and fails closed in overlay
    const leap15Birth = { year: 1990, month: 7, day: 7, hour: 8, gender: 1 };
    const leap15Deg = evaluateHourAndCalendarUncertaintyDegradation(leap15Birth, VIEW_2026_DATE);
    assert.equal(leap15Deg.degradationState, 'UNRESOLVED');
    assert.equal(leap15Deg.canSelectSingleChart, false);
    assert.ok(leap15Deg.reasonCodes.includes('LEAP_MONTH_DAY15_SPLIT_CONFLICT'));
    const leap15Ov = evaluateMultiPlateTemporalOverlay(leap15Birth, VIEW_2026_DATE);
    assert.equal(leap15Ov.outcome, 'UNRESOLVED');
    assert.equal(leap15Ov.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');
    assert.equal(leap15Ov.singleChartSelectionForbidden, true);
    assert.equal(leap15Ov.layers, null);
    assert.deepEqual(datedEventProblems(leap15Ov), []);

    // Bug 6a: multiPlateInteractions fails closed with status: 'UNRESOLVED' on hour === 23, canhGioBoundary, and leap day 15
    for (const [label, birthInput, expectedReason] of [
        ['hour 23 raw', { ...BIRTH_CANH_H8, hour: 23 }, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY'],
        ['canhGioBoundary raw', { ...BIRTH_CANH_H8, hour: 7, canhGioBoundary: true }, 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY'],
        ['odd minute 0 raw', { ...BIRTH_CANH_H8, hour: 3, minute: 0 }, 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY'],
        ['leap day 15 raw', leap15Birth, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT'],
    ]) {
        const res = evaluateMultiPlatePhiTinhInteractions(birthInput, { viewDate: VIEW_2026_DATE });
        assert.equal(res.ok, false, `${label}: ok false`);
        assert.equal(res.status, 'UNRESOLVED', `${label}: status UNRESOLVED`);
        assert.equal(res.reasonCode, expectedReason, `${label}: reasonCode`);
        assert.equal(res.winner, null);
        assert.equal(res.netting, false);
        assert.deepEqual(datedEventProblems(res), []);
    }
    const leap15Chart = castLocalChart(leap15Birth).normalizedChart;
    const leap15ChartRes = evaluateMultiPlatePhiTinhInteractions(leap15Chart, { viewDate: VIEW_2026_DATE });
    assert.equal(leap15ChartRes.ok, false);
    assert.equal(leap15ChartRes.status, 'UNRESOLVED');
    assert.equal(leap15ChartRes.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');
    const evenCanhRawRes = evaluateMultiPlatePhiTinhInteractions(
        { ...BIRTH_CANH_H8, hour: 8, canhGioBoundary: true },
        { viewDate: VIEW_2026_DATE },
    );
    assert.equal(evenCanhRawRes.ok, false);
    assert.equal(evenCanhRawRes.status, 'BLOCKED');
    assert.equal(evenCanhRawRes.reasonCode, 'INVALID_CANH_GIO_BOUNDARY_HOUR');

    // Bug 6b: dv1VsDv4Disclosure and extended 6-slot disputed disclosure (Tan:hoa_quyen, Quy:hoa_khoa, Canh:hoa_ky) in crossSchoolComparison
    const mpCanh = evaluateMultiPlatePhiTinhInteractions(BIRTH_CANH_H8, { viewDate: VIEW_2026_DATE });
    assert.equal(mpCanh.ok, true);
    const cmp = mpCanh.crossSchoolComparison;
    assert.equal(cmp.winner, null);
    assert.equal(cmp.dv1VsDv4Disclosure.posture, 'DV-5_PARALLEL_NAMED_CANDIDATES');
    assert.equal(cmp.dv1VsDv4Disclosure.dv1VsDv4Diverges, true);
    assert.equal(cmp.dv1VsDv4Disclosure.dv1VsDv4AgreeOnBranch, false);
    assert.equal(cmp.dv1VsDv4Disclosure.winner, null);
    assert.deepEqual(cmp.extendedDisputedSlotsDisclosure.uncoveredRepresentativeCells, [
        'Canh:hoa_ky',
        'Quý:hoa_khoa',
        'Tân:hoa_quyen',
    ]);
    assert.equal(cmp.extendedDisputedSlotsDisclosure.hasActiveCanhHoaKyDispute, true);
    assert.equal(cmp.allSchoolsAgreeSongKy, false);
    assert.equal(cmp.allSchoolsAgreeSongLoc, false);
    assert.equal(cmp.allSchoolsAgreeTuHoaTriggerChains, false);
    assert.equal(cmp.allSchoolsAgreeLocTuyKyTau, false);
    assert.equal(cmp.allSchoolsAgreeLocChuyenKy, false);
    assert.deepEqual(datedEventProblems(mpCanh), []);

    // Security S1/S2/S4 regressions on temporalMultiPlateOverlay & multiPlateInteractions:
    // S1: hourUnknown: true, odd/even canhGioBoundary: true, and BOUNDARY_UNCERTAIN / lunarYearUncertain chart clones
    const baseChartH8 = castLocalChart(BIRTH_CANH_H8).normalizedChart;
    const baseChartH7 = castLocalChart({ ...BIRTH_CANH_H8, hour: 7 }).normalizedChart;

    for (const [label, payload] of [
        ['raw hourUnknown', { ...BIRTH_CANH_H8, hourUnknown: true }],
        ['chart clone hourUnknown', { ...baseChartH8, hourUnknown: true }],
    ]) {
        const deg = evaluateHourAndCalendarUncertaintyDegradation(payload, VIEW_2026_DATE);
        assert.equal(deg.degradationState, 'UNRESOLVED', `${label}: deg UNRESOLVED`);
        assert.equal(deg.canSelectSingleChart, false, `${label}: single chart forbidden`);
        assert.ok(deg.reasonCodes.includes('HOUR_UNKNOWN'), `${label}: HOUR_UNKNOWN`);
        const ov = evaluateMultiPlateTemporalOverlay(payload, VIEW_2026_DATE);
        assert.equal(ov.outcome, 'UNRESOLVED', `${label}: overlay UNRESOLVED`);
        assert.equal(ov.reasonCode, 'HOUR_UNKNOWN', `${label}: overlay reasonCode`);
        assert.equal(ov.singleChartSelectionForbidden, true);
        assert.equal(ov.layers, null);
    }

    for (const [label, payload] of [
        ['raw odd canhGioBoundary', { ...BIRTH_CANH_H8, hour: 7, canhGioBoundary: true }],
        ['chart clone odd canhGioBoundary', { ...baseChartH7, canhGioBoundary: true }],
    ]) {
        const deg = evaluateHourAndCalendarUncertaintyDegradation(payload, VIEW_2026_DATE);
        assert.equal(deg.degradationState, 'UNRESOLVED', `${label}: deg UNRESOLVED`);
        assert.equal(deg.canSelectSingleChart, false);
        assert.ok(deg.reasonCodes.includes('DUAL_CANDIDATE_CANH_GIO_BOUNDARY'));
        const ov = evaluateMultiPlateTemporalOverlay(payload, VIEW_2026_DATE);
        assert.equal(ov.outcome, 'UNRESOLVED');
        assert.equal(ov.reasonCode, 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY');
        assert.equal(ov.singleChartSelectionForbidden, true);
        assert.equal(ov.layers, null);
    }

    for (const [label, payload] of [
        ['raw even canhGioBoundary', { ...BIRTH_CANH_H8, hour: 8, canhGioBoundary: true }],
        ['chart clone even canhGioBoundary', { ...baseChartH8, canhGioBoundary: true }],
    ]) {
        const deg = evaluateHourAndCalendarUncertaintyDegradation(payload, VIEW_2026_DATE);
        assert.equal(deg.degradationState, 'BLOCKED', `${label}: deg BLOCKED`);
        assert.equal(deg.canSelectSingleChart, false);
        assert.ok(deg.reasonCodes.includes('INVALID_CANH_GIO_BOUNDARY_HOUR'));
        const ov = evaluateMultiPlateTemporalOverlay(payload, VIEW_2026_DATE);
        assert.equal(ov.ok, false);
        assert.equal(ov.outcome, 'BLOCKED');
        assert.equal(ov.reasonCode, 'INVALID_CANH_GIO_BOUNDARY_HOUR');
        assert.equal(ov.layers, null);
    }

    const boundaryClone = {
        ...baseChartH8,
        calendar: { ...baseChartH8.calendar, certainty: 'BOUNDARY_UNCERTAIN', reason: 'CLONE_BOUNDARY_TEST' },
    };
    const boundaryCloneDeg = evaluateHourAndCalendarUncertaintyDegradation(boundaryClone, VIEW_2026_DATE);
    assert.equal(boundaryCloneDeg.degradationState, 'UNRESOLVED');
    assert.equal(boundaryCloneDeg.canSelectSingleChart, false);
    assert.ok(boundaryCloneDeg.reasonCodes.includes('CALENDAR_MONTH_OR_DAY_BOUNDARY_UNCERTAIN'));
    const boundaryCloneOv = evaluateMultiPlateTemporalOverlay(boundaryClone, VIEW_2026_DATE);
    assert.equal(boundaryCloneOv.outcome, 'UNRESOLVED');
    assert.equal(boundaryCloneOv.singleChartSelectionForbidden, true);
    assert.equal(boundaryCloneOv.layers, null);

    const lunarYearUncClone = {
        ...baseChartH8,
        calendar: { ...baseChartH8.calendar, lunarYearUncertain: true },
    };
    const lunarYearUncOv = evaluateMultiPlateTemporalOverlay(lunarYearUncClone, VIEW_2026_DATE);
    assert.equal(lunarYearUncOv.outcome, 'UNRESOLVED');
    assert.equal(lunarYearUncOv.singleChartSelectionForbidden, true);
    assert.equal(lunarYearUncOv.layers, null);

    // S2: ZERO allowLateTySingleChartOverride bypass in options, birth, or view
    for (const [label, res] of [
        [
            'overlay option override',
            evaluateMultiPlateTemporalOverlay({ ...BIRTH_CANH_H8, hour: 23 }, VIEW_2026_DATE, { allowLateTySingleChartOverride: true }),
        ],
        [
            'overlay birth override',
            evaluateMultiPlateTemporalOverlay({ ...BIRTH_CANH_H8, hour: 23, allowLateTySingleChartOverride: true }, VIEW_2026_DATE),
        ],
        [
            'multiPlate birth override',
            evaluateMultiPlatePhiTinhInteractions({ ...BIRTH_CANH_H8, hour: 23, allowLateTySingleChartOverride: true }, { viewDate: VIEW_2026_DATE }),
        ],
    ]) {
        assert.equal(res.ok, false, `${label}: must fail closed`);
        assert.equal(res.reasonCode, 'LATE_TY_OVERRIDE_FORBIDDEN', `${label}: LATE_TY_OVERRIDE_FORBIDDEN`);
    }

    // S4: Strict validation of optional minute and boolean boundary flags + Feb 3..5 disclosure in multiPlateInteractions
    for (const badMeta of [
        { minute: 'bad' },
        { minute: 60 },
        { minute: -1 },
        { minute: 1.5 },
        { hourUnknown: 'yes' },
        { canhGioBoundary: 1 },
        { hourBoundaryUncertain: 'true' },
    ]) {
        const badOv = evaluateMultiPlateTemporalOverlay({ ...BIRTH_CANH_H8, ...badMeta }, VIEW_2026_DATE);
        assert.equal(badOv.ok, false);
        assert.equal(badOv.outcome, 'BLOCKED');
        assert.equal(badOv.reasonCode, 'INVALID_BIRTH_INPUT');
        const badMp = evaluateMultiPlatePhiTinhInteractions({ ...BIRTH_CANH_H8, ...badMeta }, { viewDate: VIEW_2026_DATE });
        assert.equal(badMp.ok, false);
        assert.equal(badMp.status, 'BLOCKED');
        assert.equal(badMp.reasonCode, 'INVALID_BIRTH_INPUT');
    }

    const feb3Mp = evaluateMultiPlatePhiTinhInteractions(
        { year: 2021, month: 2, day: 3, hour: 8, gender: 1 },
        { viewDate: VIEW_2026_DATE },
    );
    assert.equal(feb3Mp.ok, true);
    assert.equal(feb3Mp.crossSchoolComparison.e4bTetVsLapXuanDisclosure.birth.windowStatus, 'APPROXIMATE_SOLAR_TERM_WINDOW');
    assert.equal(feb3Mp.crossSchoolComparison.e4bTetVsLapXuanDisclosure.divergesOrUncertain, true);
    assert.equal(feb3Mp.crossSchoolComparison.e4bTetVsLapXuanDisclosure.winner, null);
    assert.deepEqual(datedEventProblems(feb3Mp), []);
});
