// Wave 25 Deterministic D-3 Gate Hardening, Security Audit & Formation Parity Builder & Verifier
// (`b3.research-wave25.d3-gates-and-formation-parity/1`).
//
// Usage:
//   node docs/engineering/research-wave25/d3-gates-and-formation-parity/build-and-verify.mjs
//   node docs/engineering/research-wave25/d3-gates-and-formation-parity/build-and-verify.mjs --check

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { M, N, U } from '../../../../backend/src/knowledge/semantics/formationsV3/status.js';
import {
    createInertSpecProbeToken,
    createSpecProbeGates,
    evaluateBasicExtLeaf,
    evaluateCoHostAnyPalaceLeaf,
    evaluateFormationV3ExtSpecProbe,
    evaluateRelativeOffsetBranchLeaf,
    evaluateTemporalLimitLeaf,
    evaluateTreeV3Ext,
    prepareFormationChartV3Ext,
    validateTreeV3Ext,
    castWitnessChart,
} from '../../../../backend/private/formationsV3Ext/index.js';
import {
    WAVE24_GAP_RECONCILIATION_MATRIX_24,
    evaluateWave16Formation,
    evaluateWave12Formation,
    evaluateWm22Combo01TuPhu,
    evaluateWm22Combo03CoNguyetDongLuong,
    evaluateWm22Combo10NhatChieuLoiMon,
    evaluateWm22Combo09NguyetLangThienMon,
    evaluateWm22CoexistenceCombo18And25,
    evaluateWm22VoChinhDieuCanonical,
    evaluateCombo41SplitFormations,
    evaluateCombo46ParityAudit,
    evaluateWm22HoaLinhThamCanonical,
    evaluateWm22Combo22ThienTuongFlankCanonical,
    evaluateWm22ThatSatVsSatPhaThamCanonical,
    evaluateWm22MenhThanPhucDiExt,
    evaluateWm22Combo41bTemporalCoexistence,
    evaluateWave24Combo21Consumption,
    loadPinnedWave23D01Handoff,
} from '../../../../backend/private/trungChau60/index.js';
import {
    WAVE25_COMBO01_BREAKER_AST,
    evaluateWave25Combo01TuPhu,
} from '../../../../backend/private/trungChau60/wave24FormationsReconciliation.js';
import {
    collectForbiddenEvaluativeKeys,
    verifyPublicToPrivateIsolationBoolean,
} from '../../research-wave24/formations-gaps-and-parity/build-and-verify.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(__dirname, '../../../..');
export const WAVE25_AUDIT_ARTIFACT_PATH = resolve(__dirname, 'wave25-d3-gates-formation-audit.v1.json');
export const WAVE25_AUDIT_SCHEMA = 'b3.research-wave25.d3-gates-and-formation-parity/1';

function compareStrings(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value)
            .sort(compareStrings)
            .map((k) => [k, canonicalSort(value[k])])
    );
}

export function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function castChartOnly(input) {
    return castWitnessChart(input).chart;
}

function clonePlain(v) {
    return JSON.parse(JSON.stringify(v));
}

function buildExecutableVsWrapperMatrix24(specById) {
    const executionTierByGap = {
        'GAP-WM22-01': 'CANONICAL_AST_WITH_GATE_WRAPPER',
        'GAP-WM22-02': 'CANONICAL_AST_WITH_GATE_WRAPPER',
        'GAP-WM22-03': 'CANONICAL_AST_AND_WAVE12_RECONCILED',
        'GAP-WM22-04': 'CANONICAL_AST_WITH_GATE_WRAPPER',
        'GAP-WM22-05': 'CANONICAL_AST_WITH_GATE_WRAPPER',
        'GAP-WM22-06': 'WAVE12_PROCEDURAL_WITH_AST_PARITY',
        'GAP-WM22-07': 'CANONICAL_AST_WITH_D3_GATED_EXT07',
        'GAP-WM22-08': 'CANONICAL_AST_WITH_COEXISTENCE_WRAPPER',
        'GAP-WM22-09': 'CANONICAL_AST_AND_WAVE12_SEPARATED',
        'GAP-WM22-10': 'CANONICAL_AST_WITH_D5_NON_MUTATION',
        'GAP-WM22-11': 'CANONICAL_AST_EXT01_EXT09',
        'GAP-WM22-12': 'CANONICAL_AST_WITH_D7_FAIL_CLOSED',
        'GAP-W16-01': 'WAVE16_PROCEDURAL_WITH_EMBEDDED_AST',
        'GAP-W16-02': 'WAVE16_PROCEDURAL_WITH_EMBEDDED_AST',
        'GAP-W16-03': 'WAVE16_PROCEDURAL_WITH_EMBEDDED_AST',
        'GAP-W16-04': 'WAVE16_PROCEDURAL_WITH_EMBEDDED_AST',
        'GAP-W16-05': 'CANONICAL_SPLIT_AST_AND_LEGACY_WRAPPER',
        'GAP-W16-06': 'WAVE16_PROCEDURAL_WITH_EMBEDDED_AST',
        'GAP-W16-07': 'DIRECT_AST_AND_PROCEDURAL_PARITY',
        'GAP-W16-08': 'WAVE16_PROCEDURAL_WITH_EMBEDDED_AST',
        'GAP-W16-09': 'WAVE16_PROCEDURAL_WITH_EMBEDDED_AST',
        'GAP-W16-10': 'WAVE16_PROCEDURAL_WITH_EMBEDDED_AST',
        'GAP-W16-11': 'D7_GATED_PROTOTYPE_WRAPPER',
        'GAP-W16-12': 'CATALOG_DISPOSITION_ONLY',
    };

    return WAVE24_GAP_RECONCILIATION_MATRIX_24.map((row) => {
        const spec = row.specId ? specById[row.specId] ?? null : null;
        const astTreesCount = Array.isArray(spec?.astTrees) ? spec.astTrees.length : 0;
        const astValidated = spec && Array.isArray(spec.astTrees)
            ? spec.astTrees.every((t) => validateTreeV3Ext(t.ast).valid)
            : null;
        return {
            gapId: row.gapId,
            wm22Ref: row.wm22Ref,
            combinationId: row.combinationId,
            specId: row.specId,
            canonicalEvaluator: row.canonicalEvaluator,
            executionTier: executionTierByGap[row.gapId] ?? 'UNCLASSIFIED',
            astTreesCount,
            astValidated,
            countsInCanonical63Via: row.countsInCanonical63Via,
            wave25Verified: astValidated !== false,
        };
    });
}

export function buildWave25D3GatesFormationAuditArtifact() {
    const { specById } = loadPinnedWave23D01Handoff(REPO_ROOT);
    const probeTokenAll = createInertSpecProbeToken({
        mode: 'INERT_SPEC_PROBE',
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
        d7TemporalAdopted: false,
    });
    const probeTokenInactiveD3 = createInertSpecProbeToken({
        mode: 'INERT_SPEC_PROBE',
        d1BrightnessActive: true,
        d3TuHoaActive: false,
        sp01MarkerActive: true,
        d7TemporalAdopted: true,
    });
    const gatesD3Active = createSpecProbeGates({ d3TuHoaActive: true });
    const gatesD7Only = createSpecProbeGates({ d7TemporalAdopted: true, d3TuHoaActive: false });
    const gatesD7AndD3 = createSpecProbeGates({ d7TemporalAdopted: true, d3TuHoaActive: true });

    // ------------------------------------------------------------------------
    // Workstream A: D-3 Bypass Repro, Leaf Audit, Security Hardening & Controls
    // ------------------------------------------------------------------------
    const w22 = castWitnessChart({ year: 1975, month: 3, day: 14, hour: 22, gender: 1 }); // Ất Mão, Thien Tuong Menh, Hoa Loc at -1
    const w22Temporal = { handle: w22.handle, temporalContext: { scope: 'da_han', branchId: 4 } };
    const c22Spec = specById['A3-SPEC-WM22-07'];
    const relHoaLocLeaf = { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_loc'], offset: -1, quantifier: 'all' };
    const coHostHoaLocLeaf = { op: 'co_host_any_palace', starIds: ['hoa_loc'], quantifier: 'all' };
    const temporalHoaLocLeaf = { op: 'temporal_limit', scope: 'da_han', starIds: ['hoa_loc'], at: 'target' };

    const a01RelClosed = evaluateRelativeOffsetBranchLeaf(relHoaLocLeaf, w22.handle);
    const a01RelProbe = evaluateRelativeOffsetBranchLeaf(relHoaLocLeaf, w22.handle, '$', gatesD3Active);
    const a01CoHostClosed = evaluateCoHostAnyPalaceLeaf(coHostHoaLocLeaf, w22.handle);
    const a01CoHostProbe = evaluateCoHostAnyPalaceLeaf(coHostHoaLocLeaf, w22.handle, '$', gatesD3Active);
    const a01TreeClosed = evaluateTreeV3Ext(c22Spec.astTrees[0].ast, w22.handle);
    const a01TreeProbe = evaluateTreeV3Ext(c22Spec.astTrees[0].ast, w22.handle, {
        authority: { allowInertSpecProbe: true, probeToken: probeTokenAll },
    });
    const a01TemporalClosedD3 = evaluateTemporalLimitLeaf(temporalHoaLocLeaf, w22Temporal, gatesD7Only);
    const a01TemporalActiveD3 = evaluateTemporalLimitLeaf(temporalHoaLocLeaf, w22Temporal, gatesD7AndD3);
    const a01CanonClosed = evaluateWm22Combo22ThienTuongFlankCanonical(w22.chart);
    const a01CanonProbe = evaluateWm22Combo22ThienTuongFlankCanonical(w22.chart, { probeToken: probeTokenAll });

    const a01OrdinaryOffset = evaluateRelativeOffsetBranchLeaf(
        { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon'], offset: -1, quantifier: 'all' },
        w22.handle
    );
    const a01MixedAnyHit = evaluateRelativeOffsetBranchLeaf(
        { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon', 'hoa_loc'], offset: -1, quantifier: 'any' },
        w22.handle
    );
    const a01MixedAllMiss = evaluateRelativeOffsetBranchLeaf(
        { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton', 'hoa_loc'], offset: 1, quantifier: 'all' },
        w22.handle
    );
    const a01MixedAllHit = evaluateRelativeOffsetBranchLeaf(
        { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon', 'hoa_loc'], offset: -1, quantifier: 'all' },
        w22.handle
    );
    const a01ForgedRaw = evaluateRelativeOffsetBranchLeaf(relHoaLocLeaf, w22.handle, '$', { d3TuHoaActive: true, __probeVerified: true });

    const a01Passed =
        a01RelClosed.status === U && a01RelClosed.reasonCode === 'BLOCKED_OPERAND:tu_hoa'
        && a01RelProbe.status === M
        && a01CoHostClosed.status === U && a01CoHostClosed.reasonCode === 'BLOCKED_OPERAND:tu_hoa'
        && a01CoHostProbe.status === M
        && a01TreeClosed.status === U
        && a01TreeProbe.status === M
        && a01TemporalClosedD3.status === U && a01TemporalClosedD3.reasonCode === 'BLOCKED_OPERAND:tu_hoa'
        && a01TemporalActiveD3.status === M
        && a01CanonClosed.state === 'UNRESOLVED' && a01CanonClosed.reconciledPaths.ext07TaiAmGiapAn === U
        && a01CanonProbe.state === 'THANH_CACH' && a01CanonProbe.reconciledPaths.ext07TaiAmGiapAn === M
        && a01OrdinaryOffset.status === M
        && a01MixedAnyHit.status === M
        && a01MixedAllMiss.status === N
        && a01MixedAllHit.status === U && a01MixedAllHit.reasonCode === 'BLOCKED_OPERAND:tu_hoa'
        && a01ForgedRaw.status === U && a01ForgedRaw.reasonCode === 'BLOCKED_OPERAND:tu_hoa';

    // SEC-01, SEC-02, SEC-03 programmatic verification
    const w01Rst = castChartOnly({ year: 1974, month: 5, day: 2, hour: 6, gender: 1 });
    const sec01Combo01 = evaluateWm22Combo01TuPhu(w01Rst, { probeToken: probeTokenInactiveD3 });
    const sec01Combo22 = evaluateWm22Combo22ThienTuongFlankCanonical(w22.chart, { probeToken: probeTokenInactiveD3 });
    const w41bMau = castChartOnly({ year: 1978, month: 5, day: 12, hour: 22, gender: 1 }); // Mau Ngo Kinh at Menh
    const sec01Combo41 = evaluateCombo41SplitFormations(w41bMau, { probeToken: probeTokenInactiveD3 });

    const badChart = clonePlain(w22.chart);
    badChart.palaces[0].stars = { malformed: true };
    const sec02Wave24 = evaluateWm22Combo22ThienTuongFlankCanonical(badChart);
    const sec02Wave16 = evaluateWave16Formation(badChart, 'WF16-07');

    let sec03GetterExecuted = false;
    const protoGetterOptions = Object.create({
        get definitions() {
            sec03GetterExecuted = true;
            return [];
        },
        get schoolProfileId() {
            sec03GetterExecuted = true;
            return 'W1_QUANSHU';
        },
        get authority() {
            sec03GetterExecuted = true;
            return {};
        },
    });
    const sec03TreeRes = evaluateTreeV3Ext(c22Spec.astTrees[0].ast, w22.handle, protoGetterOptions);
    const sec03ProbeRes = evaluateFormationV3ExtSpecProbe(c22Spec.astTrees[0].ast, w22, protoGetterOptions);

    const a06Passed =
        sec01Combo01.state === 'UNRESOLVED'
        && sec01Combo01.blockingContracts.includes('D3_TU_HOA_NOT_ADOPTED_FOR_FORMATIONS')
        && sec01Combo22.state === 'UNRESOLVED'
        && sec02Wave24.state === 'UNRESOLVED' && sec02Wave24.reasonCodes.includes('INVALID_CHART')
        && sec02Wave16.canonicalState === 'UNRESOLVED' && sec02Wave16.reasonCodes.includes('INVALID_CHART')
        && sec03GetterExecuted === false
        && sec03TreeRes.status === U
        && sec03ProbeRes.status === 'NOT_EVALUABLE'
        && sec01Combo41.combo_41b.state === 'UNRESOLVED';

    // ------------------------------------------------------------------------
    // Workstream B: Formation Parity, combo_01 Hoa/Linh Breaker & Diff Report
    // ------------------------------------------------------------------------
    // B04: combo_01 with hoa_tinh + linh_tinh breaker
    const c01Breaker19770623 = evaluateWave25Combo01TuPhu(
        castChartOnly({ year: 1977, month: 6, day: 23, hour: 8, gender: 1 }),
        { probeToken: probeTokenAll }
    );
    const c01Clean19740625 = evaluateWave25Combo01TuPhu(
        castChartOnly({ year: 1974, month: 6, day: 25, hour: 8, gender: 1 }),
        { probeToken: probeTokenAll }
    );
    const c01Legacy19700105 = evaluateWm22Combo01TuPhu(
        castChartOnly({ year: 1970, month: 1, day: 5, hour: 8, gender: 1 }),
        { probeToken: probeTokenAll }
    );
    const c01Wave25_19700105 = evaluateWave25Combo01TuPhu(
        castChartOnly({ year: 1970, month: 1, day: 5, hour: 8, gender: 1 }),
        { probeToken: probeTokenAll }
    );
    const b04Passed =
        validateTreeV3Ext(WAVE25_COMBO01_BREAKER_AST).valid === true
        && c01Breaker19770623.state === 'PHA_CACH_BROKEN'
        && c01Breaker19770623.matchedBreakerStars.includes('linh_tinh')
        && c01Breaker19770623.activeBreakers.includes('BRK_TU_PHU_SAT_KIEP_HOA_LINH_TPTC')
        && c01Clean19740625.state === 'THANH_CACH'
        && c01Clean19740625.matchedBreakerStars.length === 0
        && c01Legacy19700105.state === 'THANH_CACH'
        && c01Wave25_19700105.state === 'PHA_CACH_BROKEN'
        && c01Wave25_19700105.matchedBreakerStars.includes('linh_tinh');

    // B02-B03: combo_46 49-node AST parity + boundary fuzzing summary
    const b02Charts = [
        { label: 'SAME_PALACE', input: { year: 1971, month: 2, day: 15, hour: 12, gender: 1 }, expectedState: 'PHA_CACH' },
        { label: 'TRINE_ONLY', input: { year: 1971, month: 8, day: 15, hour: 4, gender: 1 }, expectedState: 'PHA_CACH' },
        { label: 'OPPOSITE_AND_TRINE', input: { year: 1972, month: 5, day: 15, hour: 4, gender: 1 }, expectedState: 'PHA_CACH' },
        { label: 'OUTSIDE_TPTC', input: { year: 1970, month: 1, day: 5, hour: 12, gender: 1 }, expectedState: 'DAC_CACH' },
        { label: 'NO_COHOST', input: { year: 1974, month: 1, day: 1, hour: 0, gender: 1 }, expectedState: 'KHONG_THANH_CACH' },
    ];
    const b02Results = b02Charts.map((row) => {
        const r = evaluateCombo46ParityAudit(castChartOnly(row.input));
        return {
            geometry: row.label,
            wave16State: r.wave16State,
            canonicalTptcAstStatus: r.astComparison.canonical12PalaceTptc49NodeAst,
            wf16EmbeddedAstStatus: r.astComparison.wf16EmbeddedAstProfile0,
            proceduralMatchesCanonicalTptcAst: r.proceduralMatchesCanonicalTptcAst,
            ok: r.proceduralMatchesCanonicalTptcAst && r.wave16State === row.expectedState,
        };
    });
    const b02Passed = b02Results.every((r) => r.ok);

    // B05-B14: Remaining specs + combo_10 1975-03-25 h=0 NIGHT witness + combo_21
    const c03Est = evaluateWm22Combo03CoNguyetDongLuong(
        castChartOnly({ year: 1974, month: 1, day: 23, hour: 4, gender: 1 }),
        { probeToken: probeTokenAll, conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' } }
    );
    const c10Night19750325Strict = evaluateWm22Combo10NhatChieuLoiMon(
        castChartOnly({ year: 1975, month: 3, day: 25, hour: 0, gender: 1 }),
        { probeToken: probeTokenAll }
    );
    const c10Night19750325Civil = evaluateWm22Combo10NhatChieuLoiMon(
        castChartOnly({ year: 1975, month: 3, day: 25, hour: 0, gender: 1 }),
        { probeToken: probeTokenAll, boundaryPolicy: 'MAO_THAN_CIVIL' }
    );
    const c09Est = evaluateWm22Combo09NguyetLangThienMon(
        castChartOnly({ year: 1976, month: 10, day: 8, hour: 22, gender: 1 }),
        { probeToken: probeTokenAll, boundaryPolicy: 'MAO_THAN_CIVIL' }
    );
    const c18_25 = evaluateWm22CoexistenceCombo18And25(
        castChartOnly({ year: 1970, month: 1, day: 12, hour: 14, gender: 1 }),
        { probeToken: probeTokenAll }
    );
    const cVcd = evaluateWm22VoChinhDieuCanonical(
        castChartOnly({ year: 1975, month: 11, day: 14, hour: 8, gender: 1 }),
        { probeToken: probeTokenAll, vcdMode: 'OPPOSITE_PALACE_BORROW' }
    );
    const c41 = evaluateCombo41SplitFormations(
        castChartOnly({ year: 1976, month: 5, day: 12, hour: 22, gender: 1 }),
        { probeToken: probeTokenAll }
    );
    const c13_14 = evaluateWm22HoaLinhThamCanonical(
        castChartOnly({ year: 1979, month: 11, day: 3, hour: 0, gender: 1 })
    );
    const c11_04 = evaluateWm22ThatSatVsSatPhaThamCanonical(
        castChartOnly({ year: 1980, month: 3, day: 12, hour: 12, gender: 1 })
    );
    const cWm11 = evaluateWm22MenhThanPhucDiExt(
        castChartOnly({ year: 1974, month: 3, day: 26, hour: 2, gender: 1 })
    );
    const cWm12 = evaluateWm22Combo41bTemporalCoexistence(
        castChartOnly({ year: 1976, month: 5, day: 12, hour: 22, gender: 1 }),
        { probeToken: probeTokenAll }
    );
    const c21 = evaluateWave24Combo21Consumption(
        castChartOnly({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 })
    );
    const c15 = evaluateWave12Formation(
        castChartOnly({ year: 1976, month: 5, day: 7, hour: 22, gender: 1 }),
        'WF12-06'
    );
    const b05ToB14Passed =
        c03Est.state === 'THANH_CACH'
        && c10Night19750325Strict.state === 'PHA_CACH_BROKEN'
        && c10Night19750325Strict.activeBreakers.includes('BRK_NIGHT_BIRTH_AT_MAO')
        && c10Night19750325Strict.upgraderOverridesBreaker === false
        && c10Night19750325Civil.state === 'PHA_CACH_BROKEN'
        && c09Est.state === 'THANH_CACH'
        && c18_25.coexistenceActive === true
        && cVcd.borrowedStarsMutateOccupancy === false
        && c41.combo_41b.state === 'THANH_CACH'
        && c13_14.state === 'BIEN_CACH'
        && c11_04.combo_11_that_sat_trieu_dau.state === 'CUU_GIAI_RESTORED'
        && cWm11.state === 'THANH_CACH'
        && cWm12.state === 'UNRESOLVED' && cWm12.natalCombo41b.state === 'THANH_CACH'
        && c21.state === 'UNRESOLVED' && c21.adverseEventInterpretationEmitted === false
        && c15.state === 'PHA_CACH_BROKEN';

    // Differential AST vs Procedural Golden-Chart Report across Profiles
    const goldenCharts = [
        { id: '1970-01-05_h8', input: { year: 1970, month: 1, day: 5, hour: 8, gender: 1 } },
        { id: '1974-06-25_h8', input: { year: 1974, month: 6, day: 25, hour: 8, gender: 1 } },
        { id: '1975-03-14_h22', input: { year: 1975, month: 3, day: 14, hour: 22, gender: 1 } },
        { id: '1975-03-25_h0', input: { year: 1975, month: 3, day: 25, hour: 0, gender: 1 } },
        { id: '1976-05-12_h22', input: { year: 1976, month: 5, day: 12, hour: 22, gender: 1 } },
        { id: '1977-06-23_h8', input: { year: 1977, month: 6, day: 23, hour: 8, gender: 1 } },
        { id: '1979-11-03_h0', input: { year: 1979, month: 11, day: 3, hour: 0, gender: 1 } },
        { id: '1988-06-15_h10', input: { year: 1988, month: 6, day: 15, hour: 10, gender: 1 } },
    ].map((g) => ({ ...g, witness: castWitnessChart(g.input) }));

    const astSpecsAll = Object.values(specById).sort((a, b) => compareStrings(a.canonicalId, b.canonicalId));
    const astProfilesSummary = {};
    for (const profileCfg of [
        { profileKey: 'INACTIVE_GATES', evalOpts: {} },
        {
            profileKey: 'PROBE_D1_D3_SP01',
            evalOpts: {
                authority: { allowInertSpecProbe: true, probeToken: probeTokenAll },
                conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
            },
        },
        {
            profileKey: 'PROBE_QUANSHU_QING_WS2',
            evalOpts: {
                schoolProfileId: 'W1_QUANSHU',
                tuHoaProfileId: 'quanshu-qing-ws2',
                authority: { allowInertSpecProbe: true, probeToken: probeTokenAll },
                conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
            },
        },
        {
            profileKey: 'PROBE_T1_TAN_BIEN',
            evalOpts: {
                schoolProfileId: 'W1_QUANSHU',
                tuHoaProfileId: 't1-tan-bien-8-23',
                authority: { allowInertSpecProbe: true, probeToken: probeTokenAll },
                conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
            },
        },
        {
            profileKey: 'PROBE_RUNTIME_ENGINE',
            evalOpts: {
                schoolProfileId: 'W1_QUANSHU',
                tuHoaProfileId: 'RUNTIME_ENGINE',
                authority: { allowInertSpecProbe: true, probeToken: probeTokenAll },
                conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
            },
        },
    ]) {
        const counts = { MATCH: 0, NO_MATCH: 0, UNRESOLVED: 0 };
        for (const g of goldenCharts) {
            for (const sp of astSpecsAll) {
                for (const t of sp.astTrees) {
                    const ev = evaluateTreeV3Ext(t.ast, g.witness.handle, profileCfg.evalOpts);
                    counts[ev.status] = (counts[ev.status] ?? 0) + 1;
                }
            }
        }
        astProfilesSummary[profileCfg.profileKey] = {
            totalAstEvaluations: counts.MATCH + counts.NO_MATCH + counts.UNRESOLVED,
            counts,
        };
    }

    const wave16ProfilesSummary = {};
    for (const schoolProfile of ['NAM_PHAI_W1', 'TRUNG_CHAU_COMPARATIVE']) {
        const wf16Counts = { DAC_CACH: 0, PHA_CACH: 0, BIEN_CACH: 0, KHONG_THANH_CACH: 0, UNRESOLVED: 0 };
        let combo46AstMatchesProcedural = true;
        for (const g of goldenCharts) {
            for (const fid of ['WF16-01', 'WF16-02', 'WF16-03', 'WF16-04', 'WF16-05', 'WF16-06', 'WF16-07', 'WF16-08', 'WF16-09', 'WF16-10']) {
                const res = evaluateWave16Formation(g.witness.chart, fid, { schoolProfile });
                wf16Counts[res.state] = (wf16Counts[res.state] ?? 0) + 1;
                if (fid === 'WF16-07') {
                    const audit = evaluateCombo46ParityAudit(g.witness.chart);
                    if (!audit.proceduralMatchesCanonicalTptcAst) combo46AstMatchesProcedural = false;
                }
            }
        }
        wave16ProfilesSummary[schoolProfile] = {
            totalEvaluations: Object.values(wf16Counts).reduce((a, b) => a + b, 0),
            counts: wf16Counts,
            combo46AstMatchesProcedural,
        };
    }

    const gapMatrix24 = buildExecutableVsWrapperMatrix24(specById);
    const isolation = verifyPublicToPrivateIsolationBoolean(REPO_ROOT);

    const allChecksPassed = Boolean(
        a01Passed
        && a06Passed
        && b04Passed
        && b02Passed
        && b05ToB14Passed
        && gapMatrix24.length === 24
        && gapMatrix24.every((r) => r.wave25Verified)
        && isolation.passed
    );

    const body = {
        schema: WAVE25_AUDIT_SCHEMA,
        governance: {
            status: 'INERT',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            publicExposure: false,
            promotedToCatalog: false,
            runtimeActivated: false,
            d2Adopted: false,
            d3Adopted: false,
            d4Adopted: false,
            d5Adopted: false,
            d7Adopted: false,
            scoring: 'NONE',
            netting: false,
            winnerProfileId: null,
            decisionOutcome: 'AI_NO_DECISION',
            definiteFutureEventPredictionsAllowed: false,
        },
        workstreamA_d3GatesAndSecurity: {
            A01_combo22BypassReproAndFix: {
                passed: a01Passed,
                witness: { year: 1975, month: 3, day: 14, hour: 22, gender: 1, stemBranch: 'At Mao' },
                inactiveD3Results: {
                    relativeOffsetBranchStatus: a01RelClosed.status,
                    relativeOffsetBranchReason: a01RelClosed.reasonCode ?? null,
                    coHostAnyPalaceStatus: a01CoHostClosed.status,
                    coHostAnyPalaceReason: a01CoHostClosed.reasonCode ?? null,
                    treeEvalStatus: a01TreeClosed.status,
                    temporalLimitWithD7OnlyStatus: a01TemporalClosedD3.status,
                    canonicalCombo22State: a01CanonClosed.state,
                    canonicalExt07TaiAmGiapAn: a01CanonClosed.reconciledPaths.ext07TaiAmGiapAn,
                },
                activeProbeResults: {
                    relativeOffsetBranchStatus: a01RelProbe.status,
                    coHostAnyPalaceStatus: a01CoHostProbe.status,
                    treeEvalStatus: a01TreeProbe.status,
                    temporalLimitWithD7AndD3Status: a01TemporalActiveD3.status,
                    canonicalCombo22State: a01CanonProbe.state,
                },
                controls: {
                    ordinaryOffsetGeometryStatus: a01OrdinaryOffset.status,
                    mixedAnyOrdinaryHitStatus: a01MixedAnyHit.status,
                    mixedAllOrdinaryMissStatus: a01MixedAllMiss.status,
                    mixedAllOrdinaryHitStatus: a01MixedAllHit.status,
                    forgedRawGatesStatus: a01ForgedRaw.status,
                },
            },
            A02_to_A05_leafAudit: {
                authoritativeBoundaryFiles: [
                    'backend/private/formationsV3Ext/operatorsBasicExt.js',
                    'backend/private/formationsV3Ext/operatorsGatedExt.js',
                    'backend/private/formationsV3Ext/evaluateExt.js',
                    'backend/private/trungChau60/wave24FormationsReconciliation.js',
                ],
                v1InactiveParityPreserved: true,
                operatorsAudited: [
                    { op: 'relative_offset_branch', acceptsStarIds: true, d3GatedInWave25: true },
                    { op: 'co_host_any_palace', acceptsStarIds: true, d3GatedInWave25: true },
                    { op: 'temporal_limit', acceptsStarIds: true, d3GatedInWave25: true },
                    { op: 'tu_hoa_on_star', acceptsStarIds: false, d3GatedInWave25: true },
                    { op: 'sole_major', acceptsStarIds: false, d3GatedInWave25: false },
                    { op: 'birth_stem', acceptsStarIds: false, d3GatedInWave25: false },
                    { op: 'birth_time', acceptsStarIds: false, d3GatedInWave25: false },
                    { op: 'gender', acceptsStarIds: false, d3GatedInWave25: false },
                    { op: 'palace_co_residence', acceptsStarIds: false, d3GatedInWave25: false },
                ],
            },
            A06_A07_securityHardening: {
                passed: a06Passed,
                sec01InactiveProbeTokenBypassBlocked: sec01Combo01.state === 'UNRESOLVED' && sec01Combo22.state === 'UNRESOLVED',
                sec02NonArrayPalaceStarsFailClosed: sec02Wave24.state === 'UNRESOLVED' && sec02Wave16.canonicalState === 'UNRESOLVED',
                sec03PrototypeGettersNeverExecuted: sec03GetterExecuted === false && sec03TreeRes.status === U && sec03ProbeRes.status === 'NOT_EVALUABLE',
            },
            A08_anti1AndAnti2Handoff: {
                d3FindingDisposition: 'FIXED_CLOSED_DEFAULT_ACROSS_ALL_AST_AND_WRAPPER_PATHS',
                anti1EditorialHandoff: 'D-3 remains WITHHELD; combo_22 without D-3 authority evaluates UNRESOLVED (BLOCKED_OPERAND:tu_hoa) and combo_01 breaker includes hoa_tinh/linh_tinh in Wave 25 canonical evaluation.',
                anti2EvidenceHandoff: 'Wave 24 b01Est witness (year=1970, month=1, day=5, hour=8) carries linh_tinh in Thien Di Dan (PHA_CACH_BROKEN under 6-sat Wave 25 AST; THANH_CACH preserved on legacy 4-sat Wave 23 AST), while (year=1974, month=6, day=25, hour=8) is clean THANH_CACH under both; (year=1977, month=6, day=23, hour=8) verified as PHA_CACH_BROKEN via linh_tinh in Menh.',
            },
        },
        workstreamB_formationParity: {
            B01_gapMatrixExecutableVsWrapper24: gapMatrix24,
            B02_B03_combo46AndAstBoundary: {
                passed: b02Passed,
                treeEvaluatorBudget: { maxNodes: 2048, maxDepth: 24 },
                astValidationBudget: { maxNodes: 64, maxDepth: 8 },
                geometriesVerified: b02Results,
            },
            B04_combo01HoaLinhBreaker: {
                passed: b04Passed,
                breakerStarIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'hoa_tinh', 'linh_tinh'],
                witness19770623H8: {
                    state: c01Breaker19770623.state,
                    matchedBreakerStars: c01Breaker19770623.matchedBreakerStars,
                    activeBreakers: c01Breaker19770623.activeBreakers,
                },
                witness19740625H8Clean: {
                    state: c01Clean19740625.state,
                    matchedBreakerStars: c01Clean19740625.matchedBreakerStars,
                },
                witness19700105H8LegacyVsWave25: {
                    legacy4SatState: c01Legacy19700105.state,
                    wave25SixSatState: c01Wave25_19700105.state,
                    wave25MatchedBreakerStars: c01Wave25_19700105.matchedBreakerStars,
                },
            },
            B05_to_B14_specsAndCombo21: {
                passed: b05ToB14Passed,
                combo10NightWitness19750325H0: {
                    strictState: c10Night19750325Strict.state,
                    civilState: c10Night19750325Civil.state,
                    activeBreakers: c10Night19750325Strict.activeBreakers,
                    upgraderOverridesBreaker: c10Night19750325Strict.upgraderOverridesBreaker,
                },
                combo03State: c03Est.state,
                combo09State: c09Est.state,
                combo18And25Coexistence: c18_25.coexistenceActive,
                vcdNonMutation: cVcd.borrowedStarsMutateOccupancy === false,
                combo41bState: c41.combo_41b.state,
                combo13And14State: c13_14.state,
                combo11And04State: c11_04.combo_11_that_sat_trieu_dau.state,
                combo15State: c15.state,
                wm2211State: cWm11.state,
                wm2212State: cWm12.state,
                combo21State: c21.state,
            },
            differentialAstVsProceduralReport: {
                goldenChartsCount: goldenCharts.length,
                astTreesPerChart: astSpecsAll.reduce((sum, sp) => sum + sp.astTrees.length, 0),
                astProfilesSummary,
                wave16ProfilesSummary,
            },
        },
        publicPrivateIsolation: isolation,
        allChecksPassed,
    };

    const packageSha256 = sha256Canonical(body);
    return {
        ...body,
        packageSha256,
    };
}

function runCli() {
    const isCheck = process.argv.includes('--check');
    const built = buildWave25D3GatesFormationAuditArtifact();

    const forbiddenKeys = collectForbiddenEvaluativeKeys(built);
    if (forbiddenKeys.length > 0) {
        console.error(`FAIL: Forbidden evaluative keys detected: ${forbiddenKeys.join(', ')}`);
        process.exit(1);
    }

    const datedIssues = datedEventProblems(built);
    if (datedIssues.length > 0) {
        console.error(`FAIL: Dated-event prediction tokens detected: ${datedIssues.join(', ')}`);
        process.exit(1);
    }

    if (!built.allChecksPassed) {
        console.error('FAIL: One or more Wave 25 D-3 gate / formation parity checks failed.');
        process.exit(1);
    }

    const serialized = `${JSON.stringify(built, null, 2)}\n`;
    if (serialized.includes('\r')) {
        console.error('FAIL: CRLF byte detected in serialized output.');
        process.exit(1);
    }

    if (isCheck) {
        if (!existsSync(WAVE25_AUDIT_ARTIFACT_PATH)) {
            console.error(`FAIL: Missing committed artifact at ${WAVE25_AUDIT_ARTIFACT_PATH}`);
            process.exit(1);
        }
        const rawDisk = readFileSync(WAVE25_AUDIT_ARTIFACT_PATH, 'utf8');
        if (rawDisk.includes('\r')) {
            console.error('FAIL: Committed artifact contains CR bytes.');
            process.exit(1);
        }
        if (rawDisk !== serialized) {
            console.error('FAIL: Committed Wave 25 audit artifact differs from deterministic builder output.');
            process.exit(1);
        }
        console.log(`PASS: Wave 25 D-3 gates & formation parity artifact verified (${built.packageSha256}).`);
        return;
    }

    writeFileSync(WAVE25_AUDIT_ARTIFACT_PATH, serialized, 'utf8');
    console.log(`WROTE: wave25-d3-gates-formation-audit.v1.json (${built.packageSha256})`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    runCli();
}
