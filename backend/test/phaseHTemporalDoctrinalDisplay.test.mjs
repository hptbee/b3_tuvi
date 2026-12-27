// Phase H2-H4 Temporal Doctrinal Resolution & Bounded Multi-Plate Structural Display Suite.
// Verifies all 6 Phase H3 doctrinal locks (F-01, F-07a-d), strict F-02 pointer allowlist,
// F-03 calendar/Lap Xuan Feb 3..5/leap-month/late-Ty/canh-gio/pre-Cuc/post-12th-decade/view-before-birth
// degradation, F-04 Scope-005 & MDC-D7/1 non-widening lock, F-05 datedEventProblems() === 0 + Han/EN/VN
// mortality guard, F-06 regime/explicitRulePresent preservation in natal overlay citations, F-08 worker
// authority pre-warm, fail-closed authority, and client-forged chart rejection.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    PHASE_H3_DOCTRINAL_LOCKS,
    SHARED_TEMPORAL_DISPLAY_GOVERNANCE_LOCKS,
    SHARED_TEMPORAL_DISPLAY_SCHEMA,
    TEMPORAL_DISPLAY_ALLOWED_POINTERS,
    TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES,
    buildSharedTemporalIntelligenceEnvelope,
    buildTemporalAssessment,
    classifyTetVsLapXuanWindow,
    evaluateSharedTemporalDisplay as evaluateCoreTemporalDisplay,
} from '../src/time/sharedTemporalDisplay.js';
import {
    evaluateSharedTemporalDisplay,
    handleSharedTemporalDisplayRequest,
} from '../src/knowledge/semantics/advancedStructural/index.js';
import {
    AUTHORITY_RETRY_COOLDOWN_MS,
    getCachedPublishedDomainAuthority,
    loadPublishedDomainAuthority,
} from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { COMBINED_AUTHORITY_MODE, activeDecisions, inspectAuthority } from '../src/knowledge/semantics/domainContracts/authority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    buildTemporalEvaluation,
    datedEventProblems,
    prepareTemporalEvaluationNatal,
} from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    RELEASED_SYNTHESIS_SCHEMA_ID,
    joinTemporalNatalOverlay,
} from '../src/knowledge/semantics/interpretationV3/temporalNatalOverlay.js';
import { castLocalChart, chartDigest, LOCAL_PROFILE } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const LIVE_AUTHORITY = loadPublishedDomainAuthority();
const BASE_BIRTH = Object.freeze({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
const BASE_VIEW = Object.freeze({ date: { day: 1, month: 6, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' });

test('Phase H3 doc: cleaned doctrinal record fixes F-01, incorporates F-07(a-d) and F-04, and stays LF-clean', () => {
    const docPath = join(REPO_ROOT, 'docs/engineering/temporal-phase-h3/PHASE_H3_DOCTRINAL_RESOLUTION.md');
    const rawBuf = readFileSync(docPath);
    assert.equal(rawBuf.includes(0x0d), false, 'LF only');
    const text = rawBuf.toString('utf8');
    // F-01: OD-SUP-KV-01 governs Khoi-Viet, NOT Khong Vong / 截路空亡
    assert.match(text, /OD-SUP-KV-01.*Thiên Khôi & Thiên Việt/i);
    assert.doesNotMatch(text, /OD-SUP-KV-01.*holds.*截路空亡/);
    // F-07(a-d): all 3 Phi Thien Tam Sat homonyms, Five-Element polarity inversion, annual Nguyet Duc, 3rd childhood threshold
    assert.match(text, /飛天三殺/);
    assert.match(text, /奏書/);
    assert.match(text, /將軍/);
    assert.match(text, /直符/);
    assert.match(text, /w1_dingju_C\.txt.*87/);
    assert.match(text, /金空則鳴/);
    assert.match(text, /w1_juan3_f79_C\.txt.*25/);
    assert.match(text, /出十六歲不論/);
    assert.match(text, /w1_juan5a_I\.txt.*102/);
    // F-04: Scope-005 + MDC-D7/1 non-widening lock
    assert.match(text, /AUTHORITY_V2\.scope-005\.json/);
    assert.match(text, /MDC-D3-TUHOA\/1#OD-D3-TUHOA-AB/);
    assert.match(text, /prior\.has\(s\.contractId\)/);
});

test('Phase H3 runtime doctrinal locks expose all 6 dispositions with F-01 and F-07(a-d) intact', () => {
    assert.deepEqual(Object.keys(PHASE_H3_DOCTRINAL_LOCKS).sort(), [
        'Q1_TRUC_PHU_VS_QUAN_PHU',
        'Q2_KIEP_SAT_VS_DIA_KIEP',
        'Q3_THIEN_MA_KHONG_VONG',
        'Q4_TANG_DIEU_CLUSTERS_AND_ANNUAL_NGUYET_DUC',
        'Q5_MENH_THAN_AGE30_HANDOVER',
        'Q6_LUU_LOC_AND_DONG_HAN',
    ]);
    assert.deepEqual(PHASE_H3_DOCTRINAL_LOCKS.Q1_TRUC_PHU_VS_QUAN_PHU.isolatedAnnualTriadHomonyms, [
        'phi_thien_tam_sat_tau_thu',
        'phi_thien_tam_sat_tuong_quan',
        'phi_thien_tam_sat_truc_phu',
    ]);
    assert.equal(PHASE_H3_DOCTRINAL_LOCKS.Q1_TRUC_PHU_VS_QUAN_PHU.quanPhuGoodStarsEngineBucketIsUiArtifactOnly, true);
    assert.deepEqual(PHASE_H3_DOCTRINAL_LOCKS.Q2_KIEP_SAT_VS_DIA_KIEP.kiepSatReachableBranches, [3, 6, 9, 12]);
    assert.equal(PHASE_H3_DOCTRINAL_LOCKS.Q3_THIEN_MA_KHONG_VONG.odSupKv01AppliesToKhongVong, false);
    assert.equal(PHASE_H3_DOCTRINAL_LOCKS.Q3_THIEN_MA_KHONG_VONG.odSupKv01Scope, 'THIEN_KHOI_THIEN_VIET_ONLY');
    assert.equal(PHASE_H3_DOCTRINAL_LOCKS.Q3_THIEN_MA_KHONG_VONG.fiveElementPolarityInversionPreserved, true);
    assert.equal(PHASE_H3_DOCTRINAL_LOCKS.Q3_THIEN_MA_KHONG_VONG.setsMerged, false);
    assert.equal(PHASE_H3_DOCTRINAL_LOCKS.Q4_TANG_DIEU_CLUSTERS_AND_ANNUAL_NGUYET_DUC.annualNguyetDucStartBranchId, 1);
    assert.equal(PHASE_H3_DOCTRINAL_LOCKS.Q4_TANG_DIEU_CLUSTERS_AND_ANNUAL_NGUYET_DUC.natalNguyetDucStartBranchId, 6);
    assert.equal(PHASE_H3_DOCTRINAL_LOCKS.Q4_TANG_DIEU_CLUSTERS_AND_ANNUAL_NGUYET_DUC.annualAndNatalNguyetDucMerged, false);
    assert.equal(PHASE_H3_DOCTRINAL_LOCKS.Q5_MENH_THAN_AGE30_HANDOVER.age30HardCutoffApplied, false);
    assert.equal(PHASE_H3_DOCTRINAL_LOCKS.Q5_MENH_THAN_AGE30_HANDOVER.winnerProfileId, null);
    assert.deepEqual(PHASE_H3_DOCTRINAL_LOCKS.Q6_LUU_LOC_AND_DONG_HAN.conflictingChildhoodThresholdsAges, [13, 15, 16]);
    assert.equal(SHARED_TEMPORAL_DISPLAY_GOVERNANCE_LOCKS.mdcD7WidenedInPlace, false);
});

test('F-02 strict pointer allowlist & DV-5 parallel display: surfaces only LUU_THAI_TUE + DV-1/DV-4 (winner: null) with zero T1/non-natal D-3 leakage', () => {
    assert.ok(LIVE_AUTHORITY, 'live published combined authority must load');
    const out = evaluateCoreTemporalDisplay(BASE_BIRTH, BASE_VIEW, { authority: LIVE_AUTHORITY });
    assert.equal(out.schemaVersion, SHARED_TEMPORAL_DISPLAY_SCHEMA);
    assert.equal(out.ok, true);
    assert.equal(out.status, 'EVALUATED_BOUNDED_TEMPORAL_DISPLAY');
    assert.equal(out.publicRelease, 'WITHHELD');
    assert.equal(out.publication, 'WITHHELD');
    assert.equal(out.scoring, 'NONE');
    assert.equal(out.netting, false);
    assert.equal(out.winner, null);
    assert.equal(out.winnerProfileId, null);
    assert.equal(out.expertVerified, false);
    assert.equal(out.interpretation, null);

    // Adopted LUU_THAI_TUE calculation pointer only
    assert.equal(out.luuThaiTue.conventionId, 'LUU_THAI_TUE_QUANSHU_YEAR_BRANCH');
    assert.equal(out.luuThaiTue.adoption, 'OWNER_ADOPTED');
    assert.equal(out.luuThaiTue.resolution, 'RESOLVED');
    assert.equal(out.luuThaiTue.flowYearMenhRotation, 'not_applied');
    assert.equal(out.luuThaiTue.viewingLunarYear, 2026);
    assert.equal(out.luuThaiTue.yearBranch, 'Ngọ');
    assert.equal(out.luuThaiTue.branchId, 7);
    assert.equal(out.luuThaiTue.interpretation, null);

    // DV-5 parallel named candidates (DV-1 vs DV-4 differ by 1 palace, winner: null, all 5 pending human checks)
    assert.equal(out.dv5Parallel.posture, 'DV-5_PARALLEL_NAMED_CANDIDATES');
    assert.equal(out.dv5Parallel.winner, null);
    assert.equal(out.dv5Parallel.winnerProfileId, null);
    assert.equal(out.dv5Parallel.expertVerified, false);
    assert.deepEqual(out.dv5Parallel.pendingHumanChecks, ['HW-06', 'HW3-C-01', 'HW3-C-03', 'HW3-C-06', 'HW3-B-03']);
    assert.equal(out.dv5Parallel.dv1Candidate.profileId, 'quanshu-classical-major-v1');
    assert.equal(out.dv5Parallel.dv4Candidate.profileId, 'iztro-pinned-menh-cuc-decadal');
    assert.equal(out.dv5Parallel.dv1Candidate.adoption, 'NOT_ADOPTED');
    assert.equal(out.dv5Parallel.dv4Candidate.adoption, 'NOT_ADOPTED');
    assert.equal(out.dv5Parallel.dv1Candidate.decadeStem, null);
    assert.equal(out.dv5Parallel.dv4Candidate.decadeStem, null);
    assert.equal(out.dv5Parallel.dv1Candidate.decadeTuHoaStatus, 'WITHHELD_NON_NATAL_L10');
    assert.equal(out.dv5Parallel.dv4Candidate.decadeTuHoaStatus, 'WITHHELD_NON_NATAL_L10');
    assert.equal(out.dv5Parallel.dv1VsDv4AgreeOnBranch, false);

    // Strict F-02 allowlist verification: zero T1 annual stars, zero DAI_VAN_TU_HOA mutagens, zero Dau Quan / Nguyet Han placements
    assert.deepEqual(out.allowedPointers, [...TEMPORAL_DISPLAY_ALLOWED_POINTERS]);
    for (const blocked of ['ANNUAL_THIEN_MA_T1', 'P7_T05', 'ANNUAL_THIEN_DUC_NGUYET_DUC', 'DAI_VAN_TU_HOA', 'ANNUAL_TU_HOA', 'T1_ANNUAL_LUU_BRANCH_IDS', 'CAT3E_DAU_QUAN_11_PALACES', 'NGUYET_HAN', 'DONG_HAN_CHILDHOOD']) {
        assert.ok(out.filteredOutSurfaces.includes(blocked), `filteredOutSurfaces must list ${blocked}`);
    }
    assert.equal(out.dauQuanHold.status, 'BLOCKED');
    assert.equal(out.dauQuanHold.gatedPalaceCount, 11);
    assert.equal(out.nguyetHanHold.status, 'BLOCKED');
    assert.equal(Object.hasOwn(out, 'annualStars'), false);
    assert.equal(Object.hasOwn(out, 'transformations'), false);
    assert.equal(Object.hasOwn(out, 't1AnnualLuuBranchIds'), false);
    const json = JSON.stringify(out);
    assert.doesNotMatch(json, /\b(?:ANNUAL_STAR:thien_ma|t1AnnualLuuBranchIds|luuTangMon|luuBachHo|luuKhoc|luuHu|luuLocTon|mutagens)\b/);

    // Even-offset Menh-Than invariant (R-AX01-03) and zero age-30 hard cutover
    assert.ok([0, 2, 4, 6, 8, 10].includes(out.natalAnchor.menhThanEvenOffset));
    assert.equal(out.natalAnchor.age30HardCutoffApplied, false);

    // F-05: datedEventProblems() === 0 and zero Han characters
    assert.deepEqual(datedEventProblems(out), []);
    assert.doesNotMatch(json, /[㐀-鿿豈-﫿]/u);
    assert.doesNotMatch(json, /\b\d{4}-\d{2}-\d{2}\b/, 'no ISO date strings anywhere in display DTO');

    // Deterministic digest
    const out2 = evaluateCoreTemporalDisplay(BASE_BIRTH, BASE_VIEW, { authority: LIVE_AUTHORITY });
    assert.equal(out2.displayDigest, out.displayDigest);
});

test('F-03 calendar, E-4b Feb 3..5 Lap Xuan window, 1984 disclosure, leap month, hour uncertainty, age bounds & viewDate < birthDate', () => {
    // 1. Outside product range 1960..2199 -> BLOCKED OUTSIDE_PRODUCT_RANGE
    const preRange = evaluateCoreTemporalDisplay({ ...BASE_BIRTH, year: 1959 }, BASE_VIEW, { authority: LIVE_AUTHORITY });
    assert.equal(preRange.ok, false);
    assert.equal(preRange.status, 'BLOCKED');
    assert.equal(preRange.reasonCode, 'OUTSIDE_PRODUCT_RANGE');
    assert.deepEqual(datedEventProblems(preRange), []);

    const postRange = evaluateCoreTemporalDisplay(BASE_BIRTH, { ...BASE_VIEW, date: { day: 1, month: 1, year: 2200 } }, { authority: LIVE_AUTHORITY });
    assert.equal(postRange.ok, false);
    assert.equal(postRange.reasonCode, 'OUTSIDE_PRODUCT_RANGE');

    // 2. All 4 lunar-year boundary-uncertain dates fail closed UNRESOLVED
    for (const d of [
        { year: 2117, month: 2, day: 1 },
        { year: 2175, month: 1, day: 22 },
        { year: 2179, month: 2, day: 6 },
        { year: 2199, month: 1, day: 26 },
    ]) {
        const res = evaluateCoreTemporalDisplay(BASE_BIRTH, { date: d, timezone: 'Asia/Ho_Chi_Minh' }, { authority: LIVE_AUTHORITY });
        assert.equal(res.ok, false);
        assert.equal(res.status, 'UNRESOLVED');
        assert.equal(res.reasonCode, 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN');
        assert.equal(res.luuThaiTue, null);
        assert.equal(res.dv5Parallel, null);
        assert.deepEqual(datedEventProblems(res), []);
    }

    // 3. Month/day BOUNDARY_UNCERTAIN (1967-07-07) fails closed on multi-plate
    const mdUnc = evaluateCoreTemporalDisplay({ day: 7, month: 7, year: 1967, hour: 8, gender: 1 }, BASE_VIEW, { authority: LIVE_AUTHORITY });
    assert.equal(mdUnc.ok, false);
    assert.equal(mdUnc.status, 'UNRESOLVED');
    assert.equal(mdUnc.reasonCode, 'CALENDAR_MONTH_OR_DAY_BOUNDARY_UNCERTAIN');
    assert.deepEqual(datedEventProblems(mdUnc), []);

    // 4. 1984 UTC+7/UTC+8 disclosure (integer tuples, zero ISO strings)
    const y1984 = evaluateCoreTemporalDisplay({ day: 15, month: 6, year: 1984, hour: 8, gender: -1 }, BASE_VIEW, { authority: LIVE_AUTHORITY });
    assert.equal(y1984.ok, true);
    assert.equal(y1984.calendarGuard.year1984Disclosure.code, 'CALENDAR_1984_UTC7_VS_UTC8_DISCLOSURE');
    assert.equal(y1984.calendarGuard.year1984Disclosure.withinDivergenceSpan, true);
    assert.equal(y1984.calendarGuard.year1984Disclosure.civilDaysDiverged, 69);
    assert.deepEqual(datedEventProblems(y1984), []);

    // 5. E-4b conservative Feb 3..5 APPROXIMATE_SOLAR_TERM_WINDOW + symmetric pre/post flags (no hardcoded Feb 4!)
    for (const day of [3, 4, 5]) {
        const win = classifyTetVsLapXuanWindow({ year: 2026, month: 2, day }, 2025);
        assert.equal(win.windowStatus, 'APPROXIMATE_SOLAR_TERM_WINDOW', `Feb ${day} must be APPROXIMATE_SOLAR_TERM_WINDOW`);
        assert.equal(win.divergesOrUncertain, true);
        assert.deepEqual(win.solarTermBound, { month: 2, minDay: 3, maxDay: 5 });
    }
    const preTetPostLx = evaluateCoreTemporalDisplay(BASE_BIRTH, { date: { day: 16, month: 2, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' }, { authority: LIVE_AUTHORITY });
    assert.equal(preTetPostLx.ok, true);
    assert.equal(preTetPostLx.calendarGuard.e4bTetVsLapXuan.view.windowStatus, 'PRE_TET_POST_LAP_XUAN');
    const postTetPreLx = evaluateCoreTemporalDisplay(BASE_BIRTH, { date: { day: 30, month: 1, year: 2025 }, timezone: 'Asia/Ho_Chi_Minh' }, { authority: LIVE_AUTHORITY });
    assert.equal(postTetPreLx.ok, true);
    assert.equal(postTetPreLx.calendarGuard.e4bTetVsLapXuan.view.windowStatus, 'POST_TET_PRE_LAP_XUAN');

    // Unsupported Lập Xuân boundary & bare civil year refused
    assert.equal(evaluateCoreTemporalDisplay(BASE_BIRTH, { ...BASE_VIEW, yearBoundary: 'lap_xuan' }, { authority: LIVE_AUTHORITY }).reasonCode, 'UNSUPPORTED_YEAR_BOUNDARY');
    assert.equal(evaluateCoreTemporalDisplay(BASE_BIRTH, { year: 2026, timezone: 'Asia/Ho_Chi_Minh' }, { authority: LIVE_AUTHORITY }).reasonCode, 'CIVIL_YEAR_NOT_ACCEPTED');

    // 6. Leap month day 1..14 (1990-07-02 = 5L-10) blocks DV-1 only; day === 15 (1990-07-07 = 5L-15) fails closed UNRESOLVED
    const leapDay10 = evaluateCoreTemporalDisplay({ day: 2, month: 7, year: 1990, hour: 8, gender: 1 }, BASE_VIEW, { authority: LIVE_AUTHORITY });
    assert.equal(leapDay10.ok, true);
    assert.equal(leapDay10.dv5Parallel.dv1Candidate.branchId, null);
    assert.equal(leapDay10.dv5Parallel.dv1Candidate.reason, 'CLASSICAL_DV1_LEAP_DAY_1_14_BLOCKED');
    assert.equal(leapDay10.dv5Parallel.dv4Candidate.natalLeapDay1To14Disclosed, true);
    assert.ok(Number.isInteger(leapDay10.dv5Parallel.dv4Candidate.branchId));
    assert.deepEqual(datedEventProblems(leapDay10), []);

    const leapDay15 = evaluateCoreTemporalDisplay({ day: 7, month: 7, year: 1990, hour: 8, gender: 1 }, BASE_VIEW, { authority: LIVE_AUTHORITY });
    assert.equal(leapDay15.ok, false);
    assert.equal(leapDay15.status, 'UNRESOLVED');
    assert.equal(leapDay15.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');
    assert.equal(leapDay15.canSelectSingleChart, false);

    // 7. Hour uncertainty: HOUR_UNKNOWN, hour === 23 late-Ty (ZERO override bypass!), +/-1 canh gio boundary
    const hUnk = evaluateCoreTemporalDisplay({ day: 15, month: 6, year: 1990, hour: null, hourUnknown: true, gender: 1 }, BASE_VIEW, { authority: LIVE_AUTHORITY });
    assert.equal(hUnk.ok, false);
    assert.equal(hUnk.status, 'UNRESOLVED');
    assert.equal(hUnk.reasonCode, 'HOUR_UNKNOWN');
    assert.equal(hUnk.canSelectSingleChart, false);

    const lateTy = evaluateCoreTemporalDisplay({ ...BASE_BIRTH, hour: 23 }, BASE_VIEW, { authority: LIVE_AUTHORITY });
    assert.equal(lateTy.ok, false);
    assert.equal(lateTy.status, 'UNRESOLVED');
    assert.equal(lateTy.reasonCode, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');
    assert.equal(lateTy.canSelectSingleChart, false);
    assert.equal(lateTy.hourUncertainty.lateTyOverrideSupported, false);
    assert.equal(lateTy.hourUncertainty.candidates.length, 2);
    assert.deepEqual(datedEventProblems(lateTy), []);

    // ZERO allowLateTySingleChartOverride bypass in birth, view, or options!
    assert.equal(
        evaluateCoreTemporalDisplay({ ...BASE_BIRTH, hour: 23, allowLateTySingleChartOverride: true }, BASE_VIEW, { authority: LIVE_AUTHORITY }).reasonCode,
        'LATE_TY_OVERRIDE_FORBIDDEN',
    );
    assert.equal(
        evaluateCoreTemporalDisplay({ ...BASE_BIRTH, hour: 23 }, { ...BASE_VIEW, allowLateTySingleChartOverride: true }, { authority: LIVE_AUTHORITY }).reasonCode,
        'LATE_TY_OVERRIDE_FORBIDDEN',
    );
    assert.equal(
        evaluateCoreTemporalDisplay({ ...BASE_BIRTH, hour: 23 }, BASE_VIEW, { authority: LIVE_AUTHORITY, allowLateTySingleChartOverride: true }).reasonCode,
        'LATE_TY_OVERRIDE_FORBIDDEN',
    );

    const canhEdge = evaluateCoreTemporalDisplay({ ...BASE_BIRTH, hour: 1, minute: 0 }, BASE_VIEW, { authority: LIVE_AUTHORITY });
    assert.equal(canhEdge.ok, false);
    assert.equal(canhEdge.status, 'UNRESOLVED');
    assert.equal(canhEdge.reasonCode, 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY');
    assert.equal(canhEdge.canSelectSingleChart, false);
    assert.equal(canhEdge.hourUncertainty.candidates[0].hour, 0);
    assert.equal(canhEdge.hourUncertainty.candidates[0].hourBranchIndex, 1);
    assert.equal(canhEdge.hourUncertainty.candidates[1].hour, 1);
    assert.equal(canhEdge.hourUncertainty.candidates[1].hourBranchIndex, 2);

    // F4 regressions: hourUnknown:true still validates malformed hour; canhGioBoundary:true rejects even hours
    for (const badHour of ['bad', 99, -1, 1.5]) {
        const res = evaluateCoreTemporalDisplay({ ...BASE_BIRTH, hourUnknown: true, hour: badHour }, BASE_VIEW, { authority: LIVE_AUTHORITY });
        assert.equal(res.ok, false);
        assert.equal(res.status, 'BLOCKED');
        assert.equal(res.reasonCode, 'INVALID_BIRTH_INPUT');
    }
    for (const evenHour of [0, 2, 8, 22]) {
        const res = evaluateCoreTemporalDisplay({ ...BASE_BIRTH, hour: evenHour, canhGioBoundary: true }, BASE_VIEW, { authority: LIVE_AUTHORITY });
        assert.equal(res.ok, false);
        assert.equal(res.status, 'BLOCKED');
        assert.equal(res.reasonCode, 'INVALID_CANH_GIO_BOUNDARY_HOUR');
    }
    for (const oddHour of [1, 3, 21]) {
        const res = evaluateCoreTemporalDisplay({ ...BASE_BIRTH, hour: oddHour, canhGioBoundary: true }, BASE_VIEW, { authority: LIVE_AUTHORITY });
        assert.equal(res.ok, false);
        assert.equal(res.status, 'UNRESOLVED');
        assert.equal(res.reasonCode, 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY');
        assert.equal(res.hourUncertainty.candidates[0].hour, oddHour - 1);
        assert.equal(res.hourUncertainty.candidates[1].hour, oddHour);
        assert.notEqual(res.hourUncertainty.candidates[0].hourBranchIndex, res.hourUncertainty.candidates[1].hourBranchIndex);
    }

    // 8. Consistent viewDate < birthDate handling (even inside the same lunar year!) -> BLOCKED VIEW_PRECEDES_BIRTH_DATE
    const sameLunarYearBeforeBirth = evaluateCoreTemporalDisplay(
        { day: 15, month: 6, year: 1990, hour: 8, gender: 1 },
        { date: { day: 14, month: 6, year: 1990 }, timezone: 'Asia/Ho_Chi_Minh' },
        { authority: LIVE_AUTHORITY },
    );
    assert.equal(sameLunarYearBeforeBirth.ok, false);
    assert.equal(sameLunarYearBeforeBirth.status, 'BLOCKED');
    assert.equal(sameLunarYearBeforeBirth.reasonCode, 'VIEW_PRECEDES_BIRTH_DATE');
    assert.deepEqual(datedEventProblems(sameLunarYearBeforeBirth), []);

    // 9. Pre-Cuc (nominalAge < cucNumber) & post-12th-decade (nominalAge > cucNumber + 119)
    const preCuc = evaluateCoreTemporalDisplay(
        BASE_BIRTH,
        { date: { day: 1, month: 8, year: 1990 }, timezone: 'Asia/Ho_Chi_Minh' },
        { authority: LIVE_AUTHORITY },
    );
    assert.equal(preCuc.ok, true);
    assert.equal(preCuc.dv5Parallel.daiVanBoundsStatus, 'BEFORE_FIRST_PERIOD_PRE_CUC');
    assert.equal(preCuc.dv5Parallel.dongHanApplied, false);
    assert.equal(preCuc.dv5Parallel.dv1Candidate.branchId, null);
    assert.equal(preCuc.dv5Parallel.dv4Candidate.branchId, null);

    const post12th = evaluateCoreTemporalDisplay(
        BASE_BIRTH,
        { date: { day: 1, month: 6, year: 2125 }, timezone: 'Asia/Ho_Chi_Minh' },
        { authority: LIVE_AUTHORITY },
    );
    assert.equal(post12th.ok, true);
    assert.equal(post12th.dv5Parallel.daiVanBoundsStatus, 'AFTER_LAST_PERIOD_POST_12TH_DECADE');
    assert.equal(post12th.dv5Parallel.dv1Candidate.branchId, null);
    assert.equal(post12th.dv5Parallel.dv4Candidate.branchId, null);
    assert.deepEqual(datedEventProblems(post12th), []);
});

test('F-05 hardened datedEventProblems catches Han/EN/VN deterministic mortality phrases', () => {
    for (const bad of [
        { prose: { text: '若大小二限相遇作死限斷' } },
        { prose: { text: 'tất phải mạng vong' } },
        { prose: { text: 'người này chắc chắn chết' } },
        { prose: { text: 'subject will die in this decade' } },
        { prose: { text: 'certainly fatal outcome' } },
    ]) {
        assert.ok(datedEventProblems(bad).length > 0, `must reject deterministic mortality phrase: ${JSON.stringify(bad)}`);
    }
});

test('F-06 regime & explicitRulePresent preserved in both temporalNatalOverlay and sharedTemporalDisplay natal overlay', () => {
    const chart = castLocalChart(BASE_BIRTH).normalizedChart;
    const committed = { input: BASE_BIRTH, chartDigest: chartDigest(chart), profile: LOCAL_PROFILE };
    const evalReq = {
        schemaVersion: 'b3.temporal-evaluation-request/1',
        view: { date: BASE_VIEW.date, timezone: 'Asia/Ho_Chi_Minh' },
        conventions: { yearBoundary: 'lunar_new_year', ageConvention: 'lunar_year_difference_plus_one' },
    };
    const evaluation = buildTemporalEvaluation(prepareTemporalEvaluationNatal(committed).handle, evalReq);

    // Synthetic synthesis with BOTH explicit_rule and MDC-LEVELC derived_rule units + real Array-shaped wholeChart.evidenceIndex (F1)
    const pointedFn = chart.palaces.find((p) => p.branchId === 7).functionId; // Ngọ (2026 LUU_THAI_TUE target)
    const syntheticSynthesis = {
        schema: RELEASED_SYNTHESIS_SCHEMA_ID,
        ok: true,
        synthesisDigest: 'e'.repeat(64),
        wholeChart: {
            evidenceIndex: [
                {
                    evidenceId: 'unit:SYN:dedup:1',
                    unitId: 'SYN:dedup:1',
                    homeFunctionId: 'menh',
                    citedBy: [
                        { functionId: pointedFn, via: 'TAM_PHUONG_TU_CHINH' },
                        { functionId: pointedFn, via: 'SECOND_SELECTION', starId: 'tu_vi' },
                    ],
                },
            ],
        },
        palaces: chart.palaces.map((p, idx) => {
            const host = p.stars.find((s) => s.category === 'chinh_tinh');
            const sup = p.stars.find((s) => s.category !== 'chinh_tinh');
            const evidence = [];
            if (host) {
                evidence.push({
                    kind: 'RELEASED_UNIT',
                    unitId: `SYN:EXP:${host.starId}:${p.functionId}`,
                    candidateId: `v3u-exp-${idx}`,
                    contentDigest: 'a'.repeat(64),
                    palaceId: p.functionId,
                    starId: host.starId,
                    cohostStarIds: [],
                    hostCategory: 'chinh_tinh',
                    sourcePolarity: 'favourable',
                    servedUnder: [],
                    content: { paragraphs: ['must never be copied'] },
                });
            }
            if (sup) {
                evidence.push({
                    kind: 'RELEASED_UNIT',
                    unitId: `SYN:DER:${sup.starId}:${p.functionId}`,
                    candidateId: `v3u-der-${idx}`,
                    contentDigest: 'b'.repeat(64),
                    palaceId: p.functionId,
                    starId: sup.starId,
                    cohostStarIds: [],
                    hostCategory: 'phu_tinh',
                    sourcePolarity: 'mixed',
                    servedUnder: ['MDC-LEVELC/1#OD-SUP-DERIVED-01'],
                    content: { regime: 'derived_rule', paragraphs: ['must never be copied'] },
                });
            }
            return { functionId: p.functionId, structure: { branchId: p.branchId, formations: [] }, evidence };
        }),
    };

    const overlay = joinTemporalNatalOverlay(evaluation, syntheticSynthesis, committed.chartDigest);
    const allCitations = overlay.overlays.flatMap((o) => o.natalCitations);
    const explicitCites = allCitations.filter((c) => c.unitId.startsWith('SYN:EXP:'));
    const derivedCites = allCitations.filter((c) => c.unitId.startsWith('SYN:DER:'));
    assert.ok(explicitCites.length > 0 && derivedCites.length > 0);
    for (const c of explicitCites) {
        assert.equal(c.regime, 'explicit_rule');
        assert.equal(c.explicitRulePresent, true);
        assert.equal(c.readingLayer, 'NATAL');
        assert.equal(c.timing, 'NATAL_NOT_PERIOD_BOUND');
        assert.equal(c.periodRelabel, 'FORBIDDEN');
        assert.equal(c.periodApplicability, 'UNRESOLVED_D7_OPEN');
        assert.equal(c.interpretation, null);
    }
    for (const c of derivedCites) {
        assert.equal(c.regime, 'derived_rule');
        assert.equal(c.explicitRulePresent, false, 'derived_rule must NEVER be flattened into explicit_rule');
        assert.equal(c.readingLayer, 'NATAL');
        assert.equal(c.timing, 'NATAL_NOT_PERIOD_BOUND');
        assert.equal(c.periodRelabel, 'FORBIDDEN');
        assert.equal(c.periodApplicability, 'UNRESOLVED_D7_OPEN');
        assert.equal(c.interpretation, null);
    }
    assert.deepEqual(datedEventProblems(overlay), []);
    // F1 regression: real Array-shaped evidenceIndex SECOND_SELECTION yields non-empty crossPalaceDedupRefs
    const pointedOverlay = overlay.overlays.find((o) => o.natalFunctionId === pointedFn);
    assert.ok(pointedOverlay, 'pointed palace must exist in overlay');
    assert.equal(pointedOverlay.crossPalaceDedupRefs.length, 1);
    assert.equal(pointedOverlay.crossPalaceDedupRefs[0].evidenceId, 'unit:SYN:dedup:1');
    assert.equal(pointedOverlay.crossPalaceDedupRefs[0].homeFunctionId, 'menh');
    assert.equal(pointedOverlay.crossPalaceDedupRefs[0].starId, 'tu_vi');
    assert.equal(pointedOverlay.crossPalaceDedupRefs[0].disclosure, 'CROSS_PALACE_DEDUP_PRIMARY_CITED_ELSEWHERE');

    // F2 regression: malformed null-filled palaces array fails closed NOT_EVALUABLE without TypeError
    const malformedSynth = { schema: RELEASED_SYNTHESIS_SCHEMA_ID, ok: true, palaces: Array(12).fill(null) };
    const malformedOverlay = joinTemporalNatalOverlay(evaluation, malformedSynth, committed.chartDigest);
    assert.equal(malformedOverlay.synthesisStatus, 'NOT_EVALUABLE');
    assert.ok(malformedOverlay.overlays.every((o) => o.natalCitationStatus === 'NOT_EVALUABLE' && o.natalCitations.length === 0));

    // Also verify sharedTemporalDisplay natal-citation overlay preserves regime/explicitRulePresent, F1 dedup & F2 null-palace guard
    const display = evaluateCoreTemporalDisplay(BASE_BIRTH, BASE_VIEW, {
        authority: LIVE_AUTHORITY,
        natalSynthesis: syntheticSynthesis,
    });
    assert.equal(display.ok, true);
    assert.equal(display.natalCitationOverlay.status, 'AVAILABLE');
    assert.ok(display.natalCitationOverlay.counts.derivedCitations > 0);
    assert.ok(display.natalCitationOverlay.counts.explicitCitations > 0);
    const displayPointed = display.natalCitationOverlay.overlays.find((o) => o.natalFunctionId === pointedFn);
    assert.ok(displayPointed, 'pointed palace must exist in display natalCitationOverlay');
    assert.equal(displayPointed.crossPalaceDedupRefs.length, 1);
    assert.equal(displayPointed.crossPalaceDedupRefs[0].evidenceId, 'unit:SYN:dedup:1');
    for (const ov of display.natalCitationOverlay.overlays) {
        assert.ok(ov.pointers.every((p) => TEMPORAL_DISPLAY_ALLOWED_POINTERS.includes(p.pointerId)));
        for (const c of ov.natalCitations) {
            if (c.unitId.startsWith('SYN:DER:')) {
                assert.equal(c.regime, 'derived_rule');
                assert.equal(c.explicitRulePresent, false);
            }
        }
    }
    assert.deepEqual(datedEventProblems(display), []);

    const displayMalformed = evaluateCoreTemporalDisplay(BASE_BIRTH, BASE_VIEW, {
        authority: LIVE_AUTHORITY,
        natalSynthesis: malformedSynth,
    });
    assert.equal(displayMalformed.ok, true);
    assert.equal(displayMalformed.natalCitationOverlay.status, 'NOT_EVALUABLE');
});

test('Fail-closed authority & client-forged chart rejection + advancedStructural/index.js export & F-08 worker pre-warm', () => {
    // 1. Direct core call fails closed on missing, null, forged, or simulated authority
    const simCap = createSimulatedAdoption([DK.D7_LN1, DK.OD_D3_TUHOA_AB]);
    for (const badAuth of [
        undefined,
        null,
        {},
        { kind: 'b3-domain-contract-authority', decisions: [DK.D7_LN1, DK.OD_D3_TUHOA_AB] },
        simCap,
    ]) {
        const res = evaluateCoreTemporalDisplay(BASE_BIRTH, BASE_VIEW, { authority: badAuth });
        assert.equal(res.ok, false);
        assert.equal(res.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(res.reasonCode, 'UNRESOLVED_AUTHORITY');
        assert.equal(res.luuThaiTue, null);
        assert.equal(res.dv5Parallel, null);
    }

    // 2. Client-forged pre-cast chart rejected fail-closed
    const forgedChart = castLocalChart(BASE_BIRTH).normalizedChart;
    const directForged = evaluateCoreTemporalDisplay(forgedChart, BASE_VIEW, { authority: LIVE_AUTHORITY });
    assert.equal(directForged.ok, false);
    assert.equal(directForged.status, 'BLOCKED');
    assert.equal(directForged.reasonCode, 'BLOCKED_CLIENT_CHART_FORBIDDEN');

    const reqForged = handleSharedTemporalDisplayRequest({
        input: BASE_BIRTH,
        view: BASE_VIEW,
        chart: forgedChart,
    });
    assert.equal(reqForged.httpStatus, 400);
    assert.equal(reqForged.body.reasonCode, 'BLOCKED_CLIENT_CHART_FORBIDDEN');

    // F5 / SEC-H-01 regression: forged chart nested inside rawBody.input is rejected before 256-node snapshot cap
    const reqNestedForged = handleSharedTemporalDisplayRequest({
        input: forgedChart,
        view: BASE_VIEW,
    });
    assert.equal(reqNestedForged.httpStatus, 400);
    assert.equal(reqNestedForged.body.reasonCode, 'BLOCKED_CLIENT_CHART_FORBIDDEN');

    const reqSpoof = handleSharedTemporalDisplayRequest({
        input: BASE_BIRTH,
        view: BASE_VIEW,
        allowLateTySingleChartOverride: true,
    });
    assert.equal(reqSpoof.httpStatus, 400);
    assert.equal(reqSpoof.body.reasonCode, 'LATE_TY_OVERRIDE_FORBIDDEN');

    // 3. Server-owned advancedStructural/index.js wrapper uses live published authority by default and fails closed on authority: null
    const advLive = evaluateSharedTemporalDisplay(BASE_BIRTH, BASE_VIEW);
    assert.equal(advLive.ok, true);
    assert.equal(advLive.luuThaiTue.resolution, 'RESOLVED');
    const advClosed = evaluateSharedTemporalDisplay(BASE_BIRTH, BASE_VIEW, { authority: null });
    assert.equal(advClosed.ok, false);
    assert.equal(advClosed.status, 'UNRESOLVED_AUTHORITY');

    const httpOk = handleSharedTemporalDisplayRequest({ input: BASE_BIRTH, view: BASE_VIEW });
    assert.equal(httpOk.httpStatus, 200);
    assert.equal(httpOk.body.ok, true);
    assert.deepEqual(datedEventProblems(httpOk.body), []);

    // 4. F-08 & F3 hygiene checks: preview/worker.js pre-warms authority; cached published authority returns full V1+V2 combined capability with bounded retry cooldown
    const workerSrc = readFileSync(join(REPO_ROOT, 'backend/src/knowledge/semantics/interpretationV3/preview/worker.js'), 'utf8');
    assert.match(workerSrc, /warmTemporalEvaluationAuthority\(\)/);
    assert.equal(AUTHORITY_RETRY_COOLDOWN_MS, 30_000);
    const cached1 = getCachedPublishedDomainAuthority();
    const cached2 = getCachedPublishedDomainAuthority();
    assert.ok(cached1 && cached1 === cached2, 'full combined published authority is cached across calls');
    const report = inspectAuthority(cached1);
    assert.equal(report.mode, COMBINED_AUTHORITY_MODE);
    assert.equal(report.adopted, true);
    assert.equal(report.simulated, false);
    const active = activeDecisions(cached1);
    assert.ok(active.has(DK.D7_LN1) && active.has(DK.OD_D3_TUHOA_AB));
});

test('F09 Phase H wrappers read only own option and input data without invoking getters or revoked proxies', () => {
    assert.ok(LIVE_AUTHORITY, 'live published combined authority must load');
    const request = { input: BASE_BIRTH, view: BASE_VIEW };
    let traps = 0;
    const withGetter = (obj, key) => Object.defineProperty(obj, key, {
        enumerable: true,
        get() {
            traps += 1;
            throw new Error(`unexpected getter: ${key}`);
        },
    });
    const revoked = (target) => {
        const { proxy, revoke } = Proxy.revocable(target, {});
        revoke();
        return proxy;
    };
    const palaces = castLocalChart(BASE_BIRTH).normalizedChart.palaces.map((palace) => ({
        functionId: palace.functionId,
        structure: { branchId: palace.branchId },
        evidence: [],
    }));
    const synthesis = {
        schema: RELEASED_SYNTHESIS_SCHEMA_ID,
        ok: true,
        synthesisDigest: 'a'.repeat(64),
        palaces,
    };
    const validOptions = { authority: LIVE_AUTHORITY, natalSynthesis: synthesis };
    const direct = evaluateSharedTemporalDisplay(BASE_BIRTH, BASE_VIEW, validOptions);
    const http = handleSharedTemporalDisplayRequest(request, validOptions);
    assert.equal(http.httpStatus, 200);
    assert.deepEqual(http.body, direct);
    assert.equal(direct.ok, true);
    assert.equal(direct.publication, 'WITHHELD');
    assert.equal(direct.natalCitationOverlay.status, 'AVAILABLE');
    assert.equal(direct.natalCitationOverlay.synthesisDigest, synthesis.synthesisDigest);

    for (const options of [
        withGetter({ authority: LIVE_AUTHORITY }, 'natalSynthesis'),
        { authority: LIVE_AUTHORITY, natalSynthesis: revoked({}) },
        { authority: LIVE_AUTHORITY, natalSynthesis: { ...synthesis, palaces: revoked([]) } },
    ]) {
        const display = evaluateSharedTemporalDisplay(BASE_BIRTH, BASE_VIEW, options);
        const response = handleSharedTemporalDisplayRequest(request, options);
        assert.equal(display.ok, true, 'only the optional malformed overlay is refused');
        assert.equal(display.natalCitationOverlay.status, 'NOT_EVALUABLE');
        assert.deepEqual(display.natalCitationOverlay.overlays, []);
        assert.equal(display.publication, 'WITHHELD');
        assert.equal(response.httpStatus, 200);
        assert.deepEqual(response.body, display);
    }
    for (const options of [withGetter({}, 'authority'), { authority: revoked({}) }]) {
        const display = evaluateSharedTemporalDisplay(BASE_BIRTH, BASE_VIEW, options);
        const response = handleSharedTemporalDisplayRequest(request, options);
        assert.equal(display.reasonCode, 'UNRESOLVED_AUTHORITY');
        assert.equal(display.publication, 'WITHHELD');
        assert.equal(response.httpStatus, 403);
        assert.deepEqual(response.body, display);
    }
    for (const options of [withGetter({}, 'reloadAuthority'), revoked({}), revoked([])]) {
        const display = evaluateSharedTemporalDisplay(BASE_BIRTH, BASE_VIEW, options);
        const response = handleSharedTemporalDisplayRequest(request, options);
        assert.equal(display.reasonCode, 'INVALID_OPTIONS');
        assert.equal(response.httpStatus, 400);
        assert.equal(response.body.reasonCode, 'INVALID_SERVER_OPTIONS');
    }

    for (const body of [withGetter({ view: BASE_VIEW }, 'input'), { input: revoked({}), view: BASE_VIEW }]) {
        const response = handleSharedTemporalDisplayRequest(body, validOptions);
        assert.equal(response.httpStatus, 400);
        assert.equal(response.body.reasonCode, 'INVALID_REQUEST_BODY');
    }
    assert.equal(traps, 0);
});

test('P6B Bug 1 & Bug 2: 6-slot disputed Natal Tu Hoa parity (Mau/Quy) and birth+view E-4b sensitivity disclosures', () => {
    // Bug 1: Mậu (1988) and Quý (1993) extended secondary splits fail-close all 6 disputed Natal Tứ Hóa slots
    // with distinct gatingReason ('EXTENDED_SECONDARY_SPLIT_GATED' vs 'B3_D3_DISPUTED_SLOT') and emit D3_DISPUTED_STEM_SLOTS_PRESERVED.
    for (const [label, birthInput, expectedStem] of [
        ['Mau-1988', { day: 15, month: 6, year: 1988, hour: 8, gender: 1 }, 'Mậu'],
        ['Quy-1993', { day: 15, month: 6, year: 1993, hour: 8, gender: -1 }, 'Quý'],
    ]) {
        const env = buildSharedTemporalIntelligenceEnvelope(birthInput, BASE_VIEW, { authority: LIVE_AUTHORITY });
        assert.equal(env.ok, true, `${label}: envelope ok`);
        const summary = env.temporalAssessment.natalBaseline.natalTuHoaSummary;
        assert.equal(summary.unanimousSlotCount, 3, `${label}: 3/4 unanimous slots`);
        assert.equal(summary.disputedSlotCount, 1, `${label}: 1/4 disputed slot`);
        const khoa = summary.slots.find((s) => s.hoaSlot === 'hoa_khoa');
        assert.equal(khoa.stemName, expectedStem);
        assert.equal(khoa.b3Unanimous, true);
        assert.equal(khoa.extendedSecondaryDisputed, true);
        assert.equal(khoa.status, 'UNRESOLVED_OR_GATED');
        assert.equal(khoa.gatingReason, 'EXTENDED_SECONDARY_SPLIT_GATED');
        assert.equal(khoa.carrierStarId, null);
        assert.equal(khoa.branchId, null);
        assert.equal(khoa.branchName, null);
        assert.equal(khoa.natalFunctionId, null);
        const disputeDisc = env.temporalAssessment.countervailingEvidence.find(
            (e) => e.disclosureId === 'D3_DISPUTED_STEM_SLOTS_PRESERVED',
        );
        assert.ok(disputeDisc, `${label}: D3_DISPUTED_STEM_SLOTS_PRESERVED emitted`);
        assert.equal(disputeDisc.disputedSlotCount, 1);
        assert.equal(disputeDisc.winner, null);
        assert.equal(disputeDisc.netting, false);
        assert.deepEqual(datedEventProblems(env), []);
    }
    const canhEnv = buildSharedTemporalIntelligenceEnvelope(BASE_BIRTH, BASE_VIEW, { authority: LIVE_AUTHORITY });
    const canhKhoa = canhEnv.temporalAssessment.natalBaseline.natalTuHoaSummary.slots.find((s) => s.hoaSlot === 'hoa_khoa');
    assert.equal(canhKhoa.status, 'UNRESOLVED_OR_GATED');
    assert.equal(canhKhoa.gatingReason, 'B3_D3_DISPUTED_SLOT');

    // Bug 2a: Birth-side E-4b divergence (birth 2025-02-01 + view 2026-06-15) emits both
    // E4B_TET_VS_LAP_XUAN_SENSITIVITY and E4B_TET_VS_LAP_XUAN_DIVERGENCE matching public surface hold.
    const birthE4bInput = { day: 1, month: 2, year: 2025, hour: 8, gender: 1 };
    const viewMid2026 = { date: { day: 15, month: 6, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' };
    const birthE4bEnv = buildSharedTemporalIntelligenceEnvelope(birthE4bInput, viewMid2026, { authority: LIVE_AUTHORITY });
    assert.equal(birthE4bEnv.ok, true);
    assert.equal(birthE4bEnv.calendarGuard.e4bTetVsLapXuan.birth.divergesOrUncertain, true);
    assert.equal(birthE4bEnv.calendarGuard.e4bTetVsLapXuan.birth.windowStatus, 'POST_TET_PRE_LAP_XUAN');
    assert.equal(birthE4bEnv.calendarGuard.e4bTetVsLapXuan.view.divergesOrUncertain, false);
    const e4bCond = birthE4bEnv.temporalAssessment.changedStructuralConditions.find(
        (c) => c.conditionId === 'E4B_TET_VS_LAP_XUAN_SENSITIVITY',
    );
    assert.ok(e4bCond, 'birth-side E-4b must emit E4B_TET_VS_LAP_XUAN_SENSITIVITY');
    assert.equal(e4bCond.windowStatus, 'POST_TET_PRE_LAP_XUAN');
    assert.deepEqual(e4bCond.affectedSides, ['BIRTH']);
    const e4bCounter = birthE4bEnv.temporalAssessment.countervailingEvidence.find(
        (e) => e.disclosureId === 'E4B_TET_VS_LAP_XUAN_DIVERGENCE',
    );
    assert.ok(e4bCounter, 'birth-side E-4b must emit E4B_TET_VS_LAP_XUAN_DIVERGENCE');
    assert.equal(e4bCounter.windowStatus, 'POST_TET_PRE_LAP_XUAN');
    assert.deepEqual(e4bCounter.affectedSides, ['BIRTH']);
    assert.equal(e4bCounter.winner, null);
    assert.equal(e4bCounter.netting, false);
    assert.ok(birthE4bEnv.temporalAssessment.publicSurfaceBoundary.reasonCodes.includes('E4B_TET_VS_LAP_XUAN_HOLD'));
    assert.deepEqual(datedEventProblems(birthE4bEnv), []);

    // Bug 2b: Both birth-side and view-side E-4b divergence
    const bothSidesE4b = buildSharedTemporalIntelligenceEnvelope(
        birthE4bInput,
        { date: { day: 16, month: 2, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' },
        { authority: LIVE_AUTHORITY },
    );
    const cond = bothSidesE4b.temporalAssessment.changedStructuralConditions.find(
        (c) => c.conditionId === 'E4B_TET_VS_LAP_XUAN_SENSITIVITY',
    );
    assert.ok(cond);
    assert.deepEqual(cond.affectedSides, ['BIRTH', 'VIEW']);
    assert.equal(cond.birthWindowStatus, 'POST_TET_PRE_LAP_XUAN');
    assert.equal(cond.viewWindowStatus, 'PRE_TET_POST_LAP_XUAN');
    assert.equal(bothSidesE4b.temporalAssessment.governance.winner, null);
    assert.equal(bothSidesE4b.temporalAssessment.governance.scoring, 'NONE');
    assert.equal(bothSidesE4b.temporalAssessment.governance.netting, false);
    assert.deepEqual(datedEventProblems(bothSidesE4b), []);
});

test('P6D-T002: 1984 divergence hold/disclosure strictly scoped to 69 divergent days, year1984Disclosure kept on all 366 days, and D7 alias export matches', () => {
    assert.equal(buildTemporalAssessment, buildSharedTemporalIntelligenceEnvelope);

    const view2026 = { date: { day: 1, month: 6, year: 2026 }, timezone: 'Asia/Ho_Chi_Minh' };
    const birth1970 = { day: 15, month: 6, year: 1970, hour: 8, gender: 1 };

    const boundaryCases = [
        [{ year: 1984, month: 2, day: 29 }, false, true],
        [{ year: 1984, month: 3, day: 15 }, false, true],
        [{ year: 1984, month: 5, day: 29 }, false, true],
        [{ year: 1984, month: 5, day: 30 }, true, true],
        [{ year: 1984, month: 6, day: 28 }, true, true],
        [{ year: 1984, month: 6, day: 29 }, false, true],
        [{ year: 1984, month: 11, day: 22 }, false, true],
        [{ year: 1984, month: 11, day: 23 }, true, true],
        [{ year: 1984, month: 12, day: 31 }, true, true],
        [{ year: 1985, month: 1, day: 1 }, false, false],
    ];

    for (const [date, expectedDivergent, expectedDisclosureObject] of boundaryCases) {
        const tag = `${date.year}-${String(date.month).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`;
        const sides = [
            ['birth', { ...date, hour: 8, gender: -1 }, view2026],
            ['view', birth1970, { date, timezone: 'Asia/Ho_Chi_Minh' }],
        ];
        for (const [side, birthInput, viewReq] of sides) {
            const env = buildTemporalAssessment(birthInput, viewReq, { authority: LIVE_AUTHORITY });
            assert.equal(env.ok, true, `${side} ${tag}: envelope ok`);

            const disc = env.calendarGuard.year1984Disclosure;
            if (expectedDisclosureObject) {
                assert.ok(disc, `${side} ${tag}: year1984Disclosure kept for 1984`);
                assert.equal(disc.code, 'CALENDAR_1984_UTC7_VS_UTC8_DISCLOSURE');
                assert.equal(disc.withinDivergenceSpan, expectedDivergent, `${side} ${tag}: withinDivergenceSpan`);
            } else {
                assert.equal(disc, null, `${side} ${tag}: year1984Disclosure null outside 1984`);
            }

            // MDC-D7-ASSESS/1 active on live Scope-006 (pre-Scope-006 D7_ASSESS_V1_NOT_ADOPTED controls live in phase5bSynthesisTemporalD5Hardening & phase5dF09BoundaryHardening)
            const boundary = env.temporalAssessment.publicSurfaceBoundary;
            assert.equal(boundary.d7AssessActive, true, `${side} ${tag}: d7AssessActive true`);
            assert.equal(boundary.held, expectedDivergent, `${side} ${tag}: held matches 1984 divergence span`);
            assert.equal(
                boundary.reasonCodes.includes('D7_ASSESS_V1_NOT_ADOPTED'),
                false,
                `${side} ${tag}: D7_ASSESS_V1_NOT_ADOPTED absent on live Scope-006`,
            );

            assert.equal(
                boundary.reasonCodes.includes('CALENDAR_1984_UTC7_VS_UTC8_HOLD'),
                expectedDivergent,
                `${side} ${tag}: CALENDAR_1984_UTC7_VS_UTC8_HOLD strictly matches divergence span`,
            );
            assert.equal(
                env.temporalAssessment.countervailingEvidence.some(
                    (e) => e.disclosureId === 'CALENDAR_1984_UTC7_VS_UTC8_DISCLOSURE',
                ),
                expectedDivergent,
                `${side} ${tag}: CALENDAR_1984_UTC7_VS_UTC8_DISCLOSURE strictly matches divergence span`,
            );
            assert.equal(
                env.temporalAssessment.changedStructuralConditions.some(
                    (c) => c.conditionId === 'CALENDAR_1984_UTC7_VS_UTC8_SENSITIVITY',
                ),
                expectedDivergent,
                `${side} ${tag}: CALENDAR_1984_UTC7_VS_UTC8_SENSITIVITY strictly matches divergence span`,
            );
            assert.deepEqual(datedEventProblems(env), []);
        }
    }

    // Full 366-day leap-year 1984 sweep
    let totalDays = 0;
    let divergentCount = 0;
    let nonDivergentCount = 0;
    const cursor = new Date(Date.UTC(1984, 0, 1));
    while (cursor.getUTCFullYear() === 1984) {
        totalDays += 1;
        const viewDate = {
            year: cursor.getUTCFullYear(),
            month: cursor.getUTCMonth() + 1,
            day: cursor.getUTCDate(),
        };
        const env = buildTemporalAssessment(
            birth1970,
            { date: viewDate, timezone: 'Asia/Ho_Chi_Minh' },
            { authority: LIVE_AUTHORITY },
        );
        assert.equal(env.ok, true);
        const disc = env.calendarGuard.year1984Disclosure;
        assert.ok(disc, `day ${totalDays}: year1984Disclosure present`);
        const isDiv = disc.withinDivergenceSpan === true;
        if (isDiv) divergentCount += 1;
        else nonDivergentCount += 1;

        const boundary = env.temporalAssessment.publicSurfaceBoundary;
        assert.equal(boundary.d7AssessActive, true);
        const hasOtherHold = boundary.reasonCodes.includes('E4B_TET_VS_LAP_XUAN_HOLD');
        assert.equal(boundary.held, isDiv || hasOtherHold);
        assert.equal(boundary.reasonCodes.includes('D7_ASSESS_V1_NOT_ADOPTED'), false);
        assert.equal(boundary.reasonCodes.includes('CALENDAR_1984_UTC7_VS_UTC8_HOLD'), isDiv);
        assert.equal(
            env.temporalAssessment.countervailingEvidence.some(
                (e) => e.disclosureId === 'CALENDAR_1984_UTC7_VS_UTC8_DISCLOSURE',
            ),
            isDiv,
        );
        cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    assert.equal(totalDays, 366);
    assert.equal(divergentCount, 69);
    assert.equal(nonDivergentCount, 297);
});
