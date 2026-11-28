// [Anti3][Formation][Security] Wave 25 Comprehensive Verification Suite:
// Workstream A (A01-A08: D-3 gate consistency, SEC-01/SEC-02/SEC-03, Kleene 3-valued propagation)
// Workstream B (B01-B14: combo_01 hoa_tinh/linh_tinh breaker, combo_46 parity & AST fuzzing, 24-gap & differential matrix).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { M, N, U } from '../src/knowledge/semantics/formationsV3/status.js';
import {
    createInertSpecProbeToken,
    createSpecProbeGates,
    evaluateBasicExtLeaf,
    evaluateCatalogThanhPhaBienV3Ext,
    evaluateCatalogV3Ext,
    evaluateCoHostAnyPalaceLeaf,
    evaluateFormationBatchV3Ext,
    evaluateFormationThanhPhaBienV3Ext,
    evaluateFormationV3Ext,
    evaluateFormationV3ExtSpecProbe,
    evaluateRelativeOffsetBranchLeaf,
    evaluateTemporalLimitLeaf,
    evaluateTreeV3Ext,
    evaluateTuHoaOnStarLeaf,
    evaluateV1LeafInExtContext,
    prepareFormationChartV3Ext,
    validateTreeV3Ext,
    castWitnessChart,
} from '../private/formationsV3Ext/index.js';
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
} from '../private/trungChau60/index.js';
import {
    WAVE25_COMBO01_BREAKER_AST,
    evaluateWave25Combo01TuPhu,
} from '../private/trungChau60/wave24FormationsReconciliation.js';
import {
    WAVE25_AUDIT_ARTIFACT_PATH,
    WAVE25_AUDIT_SCHEMA,
    buildWave25D3GatesFormationAuditArtifact,
} from '../../docs/engineering/research-wave25/d3-gates-and-formation-parity/build-and-verify.mjs';
import {
    collectForbiddenEvaluativeKeys,
    verifyPublicToPrivateIsolationBoolean,
} from '../../docs/engineering/research-wave24/formations-gaps-and-parity/build-and-verify.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));

function castChartOnly(input) {
    return castWitnessChart(input).chart;
}

function assertGovernanceLocks(res) {
    assert.equal(res.publication, 'WITHHELD');
    assert.equal(res.editorialRelease, 'WITHHELD');
    assert.equal(res.interpretationAllowed, false);
    assert.equal(res.publicExposure, false);
    assert.equal(res.d2Adopted, false);
    assert.equal(res.d4Adopted, false);
    assert.equal(res.d5Adopted, false);
    assert.equal(res.d7Adopted, false);
}

test('A01-A05: reproduces #1001 combo_22 D-3 bypass across all entrypoints and enforces fail-closed Tu Hoa gating', () => {
    const w22 = castWitnessChart({ year: 1975, month: 3, day: 14, hour: 22, gender: 1 });
    const w22Temporal = { handle: w22.handle, temporalContext: { scope: 'da_han', branchId: 4 } };
    const { specById } = loadPinnedWave23D01Handoff(REPO_ROOT);
    const c22Spec = specById['A3-SPEC-WM22-07'];

    const relHoaLoc = { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_loc'], offset: -1, quantifier: 'all' };
    const coHostHoaLoc = { op: 'co_host_any_palace', starIds: ['hoa_loc'], quantifier: 'all' };
    const temporalHoaLoc = { op: 'temporal_limit', scope: 'da_han', starIds: ['hoa_loc'], at: 'target' };

    const tokenD3Active = createInertSpecProbeToken({ d3TuHoaActive: true });
    const tokenD3Inactive = createInertSpecProbeToken({ d3TuHoaActive: false, d7TemporalAdopted: true });
    const gatesD3Active = createSpecProbeGates({ d3TuHoaActive: true });
    const gatesD7Only = createSpecProbeGates({ d7TemporalAdopted: true, d3TuHoaActive: false });
    const gatesD7AndD3 = createSpecProbeGates({ d7TemporalAdopted: true, d3TuHoaActive: true });

    // 1. Direct leaf & tree & canonical wrapper calls WITHOUT D-3 authority all fail closed
    const relClosed = evaluateRelativeOffsetBranchLeaf(relHoaLoc, w22.handle);
    assert.equal(relClosed.status, U);
    assert.equal(relClosed.reasonCode, 'BLOCKED_OPERAND:tu_hoa');

    const basicClosed = evaluateBasicExtLeaf(relHoaLoc, w22.handle);
    assert.equal(basicClosed.status, U);
    assert.equal(basicClosed.reasonCode, 'BLOCKED_OPERAND:tu_hoa');

    const coHostClosed = evaluateCoHostAnyPalaceLeaf(coHostHoaLoc, w22.handle);
    assert.equal(coHostClosed.status, U);
    assert.equal(coHostClosed.reasonCode, 'BLOCKED_OPERAND:tu_hoa');

    const treeClosed = evaluateTreeV3Ext(c22Spec.astTrees[0].ast, w22.handle);
    assert.equal(treeClosed.status, U);

    const temporalClosedD3 = evaluateTemporalLimitLeaf(temporalHoaLoc, w22Temporal, gatesD7Only);
    assert.equal(temporalClosedD3.status, U);
    assert.equal(temporalClosedD3.reasonCode, 'BLOCKED_OPERAND:tu_hoa');

    const canonClosed = evaluateWm22Combo22ThienTuongFlankCanonical(w22.chart);
    assert.equal(canonClosed.state, 'UNRESOLVED');
    assert.equal(canonClosed.reconciledPaths.ext07TaiAmGiapAn, U);
    assert.ok(canonClosed.reasonCodes.includes('BLOCKED_OPERAND:tu_hoa'));
    assertGovernanceLocks(canonClosed);

    const probeDisabledD3 = evaluateFormationV3ExtSpecProbe(
        { astTree: c22Spec.astTrees[0].ast, formationId: 'combo_22' },
        w22,
        { probeToken: tokenD3Inactive }
    );
    assert.equal(probeDisabledD3.readings[0].condition.status, U);
    assert.equal(probeDisabledD3.publication, 'WITHHELD');

    // 2. Absent / forged authority flags cannot unlock D-3
    for (const forged of [
        { d3TuHoaActive: true },
        { __probeVerified: true, d3TuHoaActive: true },
        new Proxy({ d3TuHoaActive: true }, {}),
        Object.create({ d3TuHoaActive: true }),
    ]) {
        const res = evaluateRelativeOffsetBranchLeaf(relHoaLoc, w22.handle, '$', forged);
        assert.equal(res.status, U);
        assert.equal(res.reasonCode, 'BLOCKED_OPERAND:tu_hoa');
    }

    const forgedTree = evaluateTreeV3Ext(c22Spec.astTrees[0].ast, w22.handle, {
        authority: { d3TuHoaActive: true, __probeVerified: true },
    });
    assert.equal(forgedTree.status, U);

    // 3. Simulated / inert spec-probe D-3 unlocks unanimous stem (At) cleanly
    assert.equal(evaluateRelativeOffsetBranchLeaf(relHoaLoc, w22.handle, '$', gatesD3Active).status, M);
    assert.equal(evaluateCoHostAnyPalaceLeaf(coHostHoaLoc, w22.handle, '$', gatesD3Active).status, M);
    assert.equal(evaluateTemporalLimitLeaf(temporalHoaLoc, w22Temporal, gatesD7AndD3).status, M);
    assert.equal(
        evaluateTreeV3Ext(c22Spec.astTrees[0].ast, w22.handle, {
            authority: { allowInertSpecProbe: true, probeToken: tokenD3Active },
        }).status,
        M
    );
    const canonProbe = evaluateWm22Combo22ThienTuongFlankCanonical(w22.chart, { probeToken: tokenD3Active });
    assert.equal(canonProbe.state, 'THANH_CACH');
    assert.equal(canonProbe.reconciledPaths.ext07TaiAmGiapAn, M);

    // 4. Disputed stem without tuHoaProfileId fails closed under D-3 probe, resolves with explicit tuHoaProfileId
    const wCanh = castWitnessChart({ year: 1990, month: 6, day: 15, hour: 8, gender: 1 });
    const disputedLeaf = evaluateRelativeOffsetBranchLeaf(
        { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_ky'], offset: 0, quantifier: 'all' },
        wCanh.handle,
        '$',
        gatesD3Active
    );
    assert.equal(disputedLeaf.status, U);
    assert.equal(disputedLeaf.reasonCode, 'TU_HOA_PROFILE_DEPENDENT');

    const profileScopedGates = createSpecProbeGates({ d3TuHoaActive: true, tuHoaProfileId: 't1-tan-bien-8-23' });
    const scopedLeaf = evaluateRelativeOffsetBranchLeaf(
        { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_ky'], offset: 0, quantifier: 'all' },
        wCanh.handle,
        '$',
        profileScopedGates
    );
    assert.notEqual(scopedLeaf.status, U);

    // 5. Ordinary natal star offsets preserve MATCH / NO_MATCH without D-3, and mixed ordinary + tu_hoa preserves Kleene
    assert.equal(
        evaluateRelativeOffsetBranchLeaf(
            { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon'], offset: -1, quantifier: 'all' },
            w22.handle
        ).status,
        M
    );
    assert.equal(
        evaluateRelativeOffsetBranchLeaf(
            { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon', 'hoa_loc'], offset: -1, quantifier: 'any' },
            w22.handle
        ).status,
        M
    );
    assert.equal(
        evaluateRelativeOffsetBranchLeaf(
            { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton', 'hoa_loc'], offset: 1, quantifier: 'any' },
            w22.handle
        ).status,
        U
    );
    assert.equal(
        evaluateRelativeOffsetBranchLeaf(
            { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton', 'hoa_loc'], offset: 1, quantifier: 'all' },
            w22.handle
        ).status,
        N
    );
    const mixedAllU = evaluateRelativeOffsetBranchLeaf(
        { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon', 'hoa_loc'], offset: -1, quantifier: 'all' },
        w22.handle
    );
    assert.equal(mixedAllU.status, U);
    assert.equal(mixedAllU.reasonCode, 'BLOCKED_OPERAND:tu_hoa');

    // 6. Malformed nodes fail closed
    assert.equal(evaluateRelativeOffsetBranchLeaf(null, w22.handle).status, U);
    assert.equal(evaluateRelativeOffsetBranchLeaf({ op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_loc'], offset: 99 }, w22.handle).status, U);
    assert.equal(evaluateCoHostAnyPalaceLeaf(new Proxy({}, {}), w22.handle).status, U);
});

test('A06-A07: enforces SEC-01, SEC-02, SEC-03 security hardening, non-D3 gate isolation, and Kleene 3-valued propagation', () => {
    const w22 = castWitnessChart({ year: 1975, month: 3, day: 14, hour: 22, gender: 1 });
    const w01Rst = castChartOnly({ year: 1974, month: 5, day: 2, hour: 6, gender: 1 });
    const w03 = castChartOnly({ year: 1974, month: 1, day: 23, hour: 4, gender: 1 });
    const w09 = castChartOnly({ year: 1976, month: 10, day: 8, hour: 22, gender: 1 });
    const w10 = castChartOnly({ year: 1978, month: 9, day: 12, hour: 12, gender: 1 });
    const w18 = castChartOnly({ year: 1970, month: 1, day: 12, hour: 14, gender: 1 });
    const w41Mau = castChartOnly({ year: 1978, month: 5, day: 12, hour: 22, gender: 1 });

    // SEC-01: inert token with d3TuHoaActive: false MUST NOT bypass D-3, D-1, or SP-01, and c41bBrk === U is never swallowed
    const inactiveD3Token = createInertSpecProbeToken({
        d1BrightnessActive: false,
        d3TuHoaActive: false,
        sp01MarkerActive: false,
    });
    assert.equal(evaluateWm22Combo01TuPhu(w01Rst, { probeToken: inactiveD3Token }).state, 'UNRESOLVED');
    assert.equal(evaluateWm22Combo03CoNguyetDongLuong(w03, { probeToken: inactiveD3Token, conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' } }).state, 'UNRESOLVED');
    assert.equal(evaluateWm22Combo10NhatChieuLoiMon(w10, { probeToken: inactiveD3Token }).state, 'UNRESOLVED');
    assert.equal(evaluateWm22Combo09NguyetLangThienMon(w09, { probeToken: inactiveD3Token, boundaryPolicy: 'MAO_THAN_CIVIL' }).state, 'UNRESOLVED');
    assert.equal(evaluateWm22CoexistenceCombo18And25(w18, { probeToken: inactiveD3Token }).state, 'UNRESOLVED');
    assert.equal(evaluateWm22Combo22ThienTuongFlankCanonical(w22.chart, { probeToken: inactiveD3Token }).state, 'UNRESOLVED');

    const activeD3Token = createInertSpecProbeToken({ d3TuHoaActive: true, d1BrightnessActive: true, sp01MarkerActive: true });
    const c41MauClosed = evaluateCombo41SplitFormations(w41Mau, { probeToken: inactiveD3Token });
    const c41MauProbe = evaluateCombo41SplitFormations(w41Mau, { probeToken: activeD3Token });
    assert.equal(c41MauClosed.combo_41b.state, 'UNRESOLVED');
    assert.ok(c41MauClosed.combo_41b.reasonCodes.includes('BLOCKED_OPERAND:tu_hoa_on_star'));
    assert.notEqual(c41MauProbe.combo_41b.state, 'UNRESOLVED');

    // SEC-02: malformed non-array p.stars never throws TypeError in Wave 24 or Wave 16
    for (const badStars of [{}, 123, 'invalid', null]) {
        const malformedChart = JSON.parse(JSON.stringify(w22.chart));
        malformedChart.palaces[0].stars = badStars;
        const w24Out = evaluateWm22Combo22ThienTuongFlankCanonical(malformedChart);
        assert.equal(w24Out.state, 'UNRESOLVED');
        assert.ok(w24Out.reasonCodes.includes('INVALID_CHART'));

        const w16Out = evaluateWave16Formation(malformedChart, 'WF16-07');
        assert.equal(w16Out.canonicalState, 'UNRESOLVED');
        assert.equal(w16Out.state, 'CHUA_XAC_DINH');
        assert.ok(w16Out.reasonCodes.includes('INVALID_CHART'));
    }

    // SEC-03: prototype getters on options NEVER execute across all evaluateExt entrypoints
    let trapHits = 0;
    const protoHostileOptions = Object.create({
        get definitions() { trapHits += 1; return []; },
        get conventions() { trapHits += 1; return []; },
        get relations() { trapHits += 1; return []; },
        get authority() { trapHits += 1; return {}; },
        get schoolProfileId() { trapHits += 1; return 'W1_QUANSHU'; },
        get tuHoaProfileId() { trapHits += 1; return 'nam-phai-w1-quanshu'; },
        get sources() { trapHits += 1; return new Map(); },
        get definitionIds() { trapHits += 1; return ['FD-01']; },
        get temporalContext() { trapHits += 1; return {}; },
    });

    const c22Ast = loadPinnedWave23D01Handoff(REPO_ROOT).specById['A3-SPEC-WM22-07'].astTrees[0].ast;
    assert.equal(evaluateTreeV3Ext(c22Ast, w22.handle, protoGetterOptions()).status, U);
    assert.equal(evaluateFormationV3Ext('FD-01', w22.handle, protoGetterOptions()).status, 'NOT_EVALUABLE');
    assert.equal(evaluateFormationBatchV3Ext(['FD-01'], w22.handle, protoGetterOptions()).valid, false);
    assert.equal(evaluateFormationV3ExtSpecProbe({ astTree: c22Ast, formationId: 'combo_22' }, w22, protoGetterOptions()).status, 'NOT_EVALUABLE');
    assert.equal(evaluateFormationThanhPhaBienV3Ext('FD-01', w22.handle, protoGetterOptions()).compositeState, 'UNRESOLVED');
    assert.equal(evaluateCatalogThanhPhaBienV3Ext(w22.handle, protoGetterOptions()).valid, false);
    assert.equal(evaluateCatalogV3Ext(w22.handle, protoGetterOptions()).valid, false);
    assert.equal(trapHits, 0);

    function protoGetterOptions() {
        return protoHostileOptions;
    }

    // Also test non-Map custom proto around Map for `sources`
    let mapTrapHits = 0;
    const evilSources = Object.create(new Map());
    Object.defineProperty(Object.getPrototypeOf(evilSources), 'trap', {
        get() { mapTrapHits += 1; return true; },
    });
    const badSourcesBatch = evaluateFormationBatchV3Ext(['FD-01'], w22.handle, { sources: evilSources });
    assert.equal(badSourcesBatch.valid, false);
    assert.equal(mapTrapHits, 0);

    // Kleene 3-valued propagation: U never turns into MATCH via not/and/or
    const blockedLeaf = { op: 'relative_offset_branch', target: 'menh', starIds: ['hoa_loc'], offset: -1, quantifier: 'all' };
    const falseLeaf = { op: 'relative_offset_branch', target: 'menh', starIds: ['loc_ton'], offset: 1, quantifier: 'all' };
    const trueLeaf = { op: 'relative_offset_branch', target: 'menh', starIds: ['cu_mon'], offset: -1, quantifier: 'all' };
    assert.equal(evaluateTreeV3Ext({ op: 'not', item: blockedLeaf }, w22.handle).status, U);
    assert.equal(evaluateTreeV3Ext({ op: 'or', items: [falseLeaf, blockedLeaf] }, w22.handle).status, U);
    assert.equal(evaluateTreeV3Ext({ op: 'and', items: [trueLeaf, blockedLeaf] }, w22.handle).status, U);
    assert.equal(evaluateTreeV3Ext({ op: 'or', items: [trueLeaf, blockedLeaf] }, w22.handle).status, M);
    assert.equal(evaluateTreeV3Ext({ op: 'and', items: [falseLeaf, blockedLeaf] }, w22.handle).status, N);

    // Direct gated exports stay fail-closed without minted authority
    assert.equal(evaluateTuHoaOnStarLeaf({ op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'target' }, w22.handle, {}).status, U);
    assert.equal(evaluateV1LeafInExtContext({ op: 'marker', markers: ['tuan'], scope: 'target', target: 'menh' }, w22.handle, {}).status, U);
});

test('B04: combo_01 Wave 25 breaker AST includes hoa_tinh & linh_tinh and verifies 1977-06-23 h=8 vs 1974-06-25 h=8', () => {
    assert.equal(validateTreeV3Ext(WAVE25_COMBO01_BREAKER_AST).valid, true);
    const probeToken = createInertSpecProbeToken({ d3TuHoaActive: true, d1BrightnessActive: true, sp01MarkerActive: true });

    const w1977 = castChartOnly({ year: 1977, month: 6, day: 23, hour: 8, gender: 1 });
    const r1977 = evaluateWave25Combo01TuPhu(w1977, { probeToken });
    assert.equal(r1977.state, 'PHA_CACH_BROKEN');
    assert.equal(r1977.taHuuWingEvidence.bothPairPresent, true);
    assert.ok(r1977.matchedBreakerStars.includes('linh_tinh'));
    assert.deepEqual(r1977.activeBreakers, ['BRK_TU_PHU_SAT_KIEP_HOA_LINH_TPTC']);
    assertGovernanceLocks(r1977);

    const w1974Clean = castChartOnly({ year: 1974, month: 6, day: 25, hour: 8, gender: 1 });
    const r1974Clean = evaluateWave25Combo01TuPhu(w1974Clean, { probeToken });
    assert.equal(r1974Clean.state, 'THANH_CACH');
    assert.deepEqual(r1974Clean.matchedBreakerStars, []);

    const w1970 = castChartOnly({ year: 1970, month: 1, day: 5, hour: 8, gender: 1 });
    assert.equal(evaluateWm22Combo01TuPhu(w1970, { probeToken }).state, 'THANH_CACH');
    const r1970W25 = evaluateWave25Combo01TuPhu(w1970, { probeToken });
    assert.equal(r1970W25.state, 'PHA_CACH_BROKEN');
    assert.ok(r1970W25.matchedBreakerStars.includes('linh_tinh'));
});

test('B02-B03: combo_46 49-node AST parity and adversarial AST snapshot/evaluation fuzzing', () => {
    const wSame = castChartOnly({ year: 1971, month: 2, day: 15, hour: 12, gender: 1 });
    const wTrine = castChartOnly({ year: 1971, month: 8, day: 15, hour: 4, gender: 1 });
    const wOppTrine = castChartOnly({ year: 1972, month: 5, day: 15, hour: 4, gender: 1 });
    const wOutside = castChartOnly({ year: 1970, month: 1, day: 5, hour: 12, gender: 1 });
    const wNoCohost = castChartOnly({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 });

    for (const [chart, expState] of [
        [wSame, 'PHA_CACH'],
        [wTrine, 'PHA_CACH'],
        [wOppTrine, 'PHA_CACH'],
        [wOutside, 'DAC_CACH'],
        [wNoCohost, 'KHONG_THANH_CACH'],
    ]) {
        const res = evaluateCombo46ParityAudit(chart);
        assert.equal(res.proceduralMatchesCanonicalTptcAst, true);
        assert.equal(res.wave16State, expState);
    }

    const { specById } = loadPinnedWave23D01Handoff(REPO_ROOT);
    const tptc49 = specById['A3-W16-COMBO46-PARITY'].astTrees[1].ast;
    const val49 = validateTreeV3Ext(tptc49);
    assert.equal(val49.valid, true);
    assert.equal(val49.nodeCount, 49);

    // AST fuzzing against hostile inputs: getters, Proxies, cycles, proto pollution, sparse arrays, huge trees, unknown ops
    const w22 = castWitnessChart({ year: 1975, month: 3, day: 14, hour: 22, gender: 1 });
    let astTrapCount = 0;
    const getterNode = {};
    Object.defineProperty(getterNode, 'op', {
        enumerable: true,
        get() { astTrapCount += 1; return 'branch'; },
    });
    const cyclicNode = { op: 'and', items: [] };
    cyclicNode.items.push(cyclicNode);
    const protoPolluted = JSON.parse('{"op":"branch","target":"menh","branches":["Mão"],"__proto__":{"polluted":true}}');
    const sparseItems = [];
    sparseItems[2] = { op: 'branch', target: 'menh', branches: ['Mão'] };

    // >64 AST nodes fails validateTreeV3Ext; >2048 JSON nodes fails evaluateTreeV3Ext guardSafePlainData
    const hugeAstItems = Array.from({ length: 70 }, () => ({ op: 'branch', target: 'menh', branches: ['Mão'] }));
    const hugeAstTree = { op: 'and', items: hugeAstItems };
    assert.equal(validateTreeV3Ext(hugeAstTree).valid, false);

    const deepJsonTree = Array.from({ length: 30 }).reduce(
        (acc) => ({ op: 'not', item: acc }),
        { op: 'branch', target: 'menh', branches: ['Mão'] }
    );
    assert.equal(validateTreeV3Ext(deepJsonTree).valid, false);
    assert.equal(evaluateTreeV3Ext(deepJsonTree, w22.handle).status, U);

    for (const badAst of [
        getterNode,
        new Proxy({ op: 'branch', target: 'menh', branches: ['Mão'] }, {}),
        cyclicNode,
        protoPolluted,
        { op: 'and', items: sparseItems },
        { op: 'nonexistent_op', target: 'menh' },
        { op: 'relative_offset_branch', target: 'unknown_palace', starIds: ['cu_mon'], offset: 1 },
        { op: 'co_host_any_palace', starIds: ['nonexistent_star'], quantifier: 'all' },
    ]) {
        const valRes = validateTreeV3Ext(badAst);
        assert.equal(valRes.valid, false);
        const evalRes = evaluateTreeV3Ext(badAst, w22.handle);
        assert.equal(evalRes.status, U);
    }
    assert.equal(astTrapCount, 0);
});

test('B01, B05-B14: 24-gap executable-vs-wrapper matrix, combo_10 NIGHT 1975-03-25 h=0, combo_21, and Wave 25 artifact check', () => {
    const probeToken = createInertSpecProbeToken({ d3TuHoaActive: true, d1BrightnessActive: true, sp01MarkerActive: true });

    // #1001 NIGHT breaker witness for combo_10: 1975-03-25 h=0
    const c10NightStrict = evaluateWm22Combo10NhatChieuLoiMon(
        castChartOnly({ year: 1975, month: 3, day: 25, hour: 0, gender: 1 }),
        { probeToken }
    );
    assert.equal(c10NightStrict.state, 'PHA_CACH_BROKEN');
    assert.ok(c10NightStrict.activeBreakers.includes('BRK_NIGHT_BIRTH_AT_MAO'));
    assert.equal(c10NightStrict.upgraderOverridesBreaker, false);

    // Deterministic Wave 25 audit artifact parity + hygiene checks
    const built = buildWave25D3GatesFormationAuditArtifact();
    assert.equal(built.schema, WAVE25_AUDIT_SCHEMA);
    assert.equal(built.allChecksPassed, true);
    assert.equal(built.workstreamB_formationParity.B01_gapMatrixExecutableVsWrapper24.length, 24);
    assert.equal(built.publicPrivateIsolation.passed, true);
    assert.deepEqual(collectForbiddenEvaluativeKeys(built), []);
    assert.deepEqual(datedEventProblems(built), []);

    const onDiskRaw = readFileSync(WAVE25_AUDIT_ARTIFACT_PATH, 'utf8');
    assert.equal(onDiskRaw.includes('\r'), false);
    assert.equal(onDiskRaw, `${JSON.stringify(built, null, 2)}\n`);

    const isolation = verifyPublicToPrivateIsolationBoolean(REPO_ROOT);
    assert.equal(isolation.passed, true);
    assert.equal(WAVE24_GAP_RECONCILIATION_MATRIX_24.length, 24);
});

test('PR #1009 reviewer regressions (P1 sources Map slot, P2 TPB extractGatesFromRawDef getter, P2 combo_01/09 unknown profile U)', () => {
    const w22 = castWitnessChart({ year: 1975, month: 3, day: 14, hour: 22, gender: 1 });
    const probeToken = createInertSpecProbeToken({ d3TuHoaActive: true, d1BrightnessActive: true, sp01MarkerActive: true });

    // P1: non-Map / fake-proto `sources` rejected fail-closed before calling .get()
    let fakeGetHits = 0;
    const fakeMapProto = Object.create(Map.prototype);
    const fakeProtoWithGet = Object.create({
        get() {
            fakeGetHits += 1;
            return undefined;
        },
    });
    class SubMap extends Map {}
    const subMapInst = new SubMap();

    for (const badSources of [fakeMapProto, fakeProtoWithGet, subMapInst]) {
        const res = evaluateFormationBatchV3Ext(['FD-01'], w22.handle, { sources: badSources });
        assert.equal(res.valid, false);
        assert.equal(res.errors[0].code, 'INVALID_OPTIONS');
    }
    assert.equal(fakeGetHits, 0);

    // P2: evaluateFormationThanhPhaBienV3Ext failClosedEnvelope / extractGatesFromRawDef never executes getters
    let draftTrapHits = 0;
    const hostileDraft = { definitionId: 'HOSTILE-DRAFT', formationId: 'combo_22' };
    Object.defineProperty(hostileDraft, 'readings', {
        enumerable: true,
        get() {
            draftTrapHits += 1;
            return [];
        },
    });
    const tpbDraftOut = evaluateFormationThanhPhaBienV3Ext(
        { v3ExecutableProbe: { v3DraftDefinition: hostileDraft } },
        w22.handle
    );
    assert.equal(tpbDraftOut.compositeState, 'UNRESOLVED');
    assert.equal(draftTrapHits, 0);

    const hostileCond = {};
    Object.defineProperty(hostileCond, 'op', {
        enumerable: true,
        get() {
            draftTrapHits += 1;
            return 'tu_hoa_on_star';
        },
    });
    const tpbCondOut = evaluateFormationThanhPhaBienV3Ext(
        {
            v3ExecutableProbe: {
                v3DraftDefinition: {
                    definitionId: 'HOSTILE-COND',
                    formationId: 'combo_22',
                    readings: [{ readingId: 'R1', condition: hostileCond }],
                },
            },
        },
        w22.handle
    );
    assert.equal(tpbCondOut.compositeState, 'UNRESOLVED');
    assert.equal(draftTrapHits, 0);

    // P2: unknown tuHoaProfileId propagates U (TU_HOA_PROFILE_UNKNOWN) via kleeneOr in combo_01 and combo_09
    const w01Rst = castChartOnly({ year: 1974, month: 5, day: 2, hour: 6, gender: 1 });
    const w01Clean = castChartOnly({ year: 1974, month: 6, day: 25, hour: 8, gender: 1 });
    const w09Canh = castChartOnly({ year: 1990, month: 11, day: 15, hour: 22, gender: 1 });

    const c01UnknownRst = evaluateWm22Combo01TuPhu(w01Rst, { probeToken, tuHoaProfileId: 'unknown-profile-id' });
    assert.equal(c01UnknownRst.state, 'UNRESOLVED');
    assert.equal(c01UnknownRst.astPhases.restoration, U);
    assert.ok(c01UnknownRst.reasonCodes.includes('TU_HOA_PROFILE_UNKNOWN'));

    const c01UnknownClean = evaluateWm22Combo01TuPhu(w01Clean, { probeToken, tuHoaProfileId: 'unknown-profile-id' });
    assert.equal(c01UnknownClean.state, 'UNRESOLVED');
    assert.equal(c01UnknownClean.astPhases.restoration, U);
    assert.ok(c01UnknownClean.reasonCodes.includes('TU_HOA_PROFILE_UNKNOWN'));

    const c09Unknown = evaluateWm22Combo09NguyetLangThienMon(w09Canh, {
        probeToken,
        boundaryPolicy: 'MAO_THAN_CIVIL',
        tuHoaProfileId: 'unknown-profile-id',
    });
    assert.equal(c09Unknown.state, 'UNRESOLVED');
    assert.ok(c09Unknown.reasonCodes.includes('TU_HOA_PROFILE_UNKNOWN'));
});
