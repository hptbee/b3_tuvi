// Phase 5B Workstream 3 (P1): Complete Formation Lifecycle Engineering (Thành–Phá–Biến–Cứu Giải)
// Tests all 9 lifecycle dimensions on real ENGINE_CAST charts, multi-formation charts,
// false-rescue negative controls, contradictory/incomplete evidence, hostile Proxy/spoof inputs,
// and side-by-side school-specific divergences without silent winner selection.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { listCatalogStars } from '../src/engine/starCatalog.js';
import {
    CANONICAL_FORMATION_LIFECYCLE_STATES,
    FORMATION_LIFECYCLE_METADATA_23,
    FORMATION_LIFECYCLE_METADATA_W1_7,
    FORMATION_LIFECYCLE_SUMMARY_W1_7,
    LIFECYCLE_GOVERNANCE_LOCKS,
    M,
    N,
    SHARED_CHART_LIFECYCLE_SCHEMA,
    SHARED_DECLARATIVE_PHASE_SPECS,
    U,
    computeCanonicalLifecycleState,
    evaluateChartFormationLifecycles,
    evaluateDynamicFormationLifecycle,
    getFormationLifecycleMetadataByDefinitionId,
    prepareFormationChart,
} from '../src/knowledge/semantics/formationsV3/index.js';
import {
    CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS,
    computeCanonicalLifecycleState as computePrivateCanonicalLifecycleState,
} from '../private/formationsV3Ext/canonicalLifecycleEngine.js';
import {
    DECLARATIVE_PHASE_CATALOG,
    evaluateAllDeclarativeLifecycles,
    evaluateFormationLifecycleDeclarative,
} from '../private/formationsV3Ext/declarativePhaseCatalog.js';
import { castWitnessChart } from '../private/formationsV3Ext/index.js';
import { prepSynthetic } from './fixtures/formationsV3Charts.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const CATALOG_STAR_BY_ID = new Map(listCatalogStars().map((s) => [s.starId, s]));
const FORBIDDEN_SCORE_KEYS = new Set([
    'score', 'scores', 'numericScore', 'totalScore', 'netScore',
    'weight', 'weights', 'rank', 'ranking', 'netPolarity',
]);

function castRealChart(birth) {
    return castWitnessChart(birth).chart;
}

function perturbChart(baseChart, mutator) {
    const copy = structuredClone(baseChart);
    mutator(copy);
    const byStarId = {};
    for (const p of copy.palaces) {
        p.id = String(p.branchId);
        const normalizedStars = [];
        for (const st of p.stars) {
            const cat = CATALOG_STAR_BY_ID.get(st.starId);
            const category = st.category ?? cat?.category ?? 'phu_tinh';
            const cleanStar = {
                ...st,
                starId: st.starId,
                displayName: st.displayName ?? cat?.displayName ?? st.starId,
                category,
                palaceId: p.id,
                instanceId: `${st.starId}@${p.id}`,
                brightness: st.brightness ?? null,
                list: st.list ?? (category === 'chinh_tinh' ? 'major' : 'good'),
            };
            normalizedStars.push(cleanStar);
            if (!byStarId[cleanStar.starId]) byStarId[cleanStar.starId] = [];
            byStarId[cleanStar.starId].push(structuredClone(cleanStar));
        }
        p.stars = normalizedStars;
    }
    copy.byStarId = byStarId;
    return copy;
}

function assertGovernanceLocks(res) {
    assert.equal(res.publication, 'WITHHELD');
    assert.equal(res.interpretationAllowed, false);
    assert.equal(res.scoring, 'NONE');
    assert.equal(res.netting, false);
    assert.equal(res.winner, null);
    assert.equal(Object.isFrozen(res), true);
}

function assertNoForbiddenScoreKeys(value, seen = new WeakSet(), label = '$') {
    if (value === null || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    if (Array.isArray(value)) {
        value.forEach((item, idx) => assertNoForbiddenScoreKeys(item, seen, `${label}[${idx}]`));
        return;
    }
    for (const k of Object.keys(value)) {
        assert.equal(FORBIDDEN_SCORE_KEYS.has(k), false, `Forbidden evaluative key ${label}.${k}`);
        assertNoForbiddenScoreKeys(value[k], seen, `${label}.${k}`);
    }
}

// Real ENGINE_CAST witness charts
const CHART_C01_CLEAN = castRealChart({ year: 1970, month: 1, day: 5, hour: 8, gender: 1 });
const CHART_C01_PARTIAL = castRealChart({ year: 1977, month: 5, day: 10, hour: 16, gender: 1 });
const CHART_C01_BROKEN = castRealChart({ year: 1977, month: 6, day: 23, hour: 8, gender: 1 });
const CHART_C01_BREAK_RESCUE = castRealChart({ year: 1974, month: 5, day: 2, hour: 6, gender: 1 });
const CHART_C04_BREAK_RESCUE = castRealChart({ year: 1972, month: 7, day: 15, hour: 0, gender: 1 });
const CHART_C41A_POS = castRealChart({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 });
const CHART_C41A_BROKEN = castRealChart({ year: 1975, month: 9, day: 10, hour: 10, gender: 1 });
const CHART_C41B_POS = castRealChart({ year: 1976, month: 5, day: 12, hour: 22, gender: 1 });
const CHART_C46_CLEAN = castRealChart({ year: 1970, month: 1, day: 5, hour: 12, gender: 1 });
const CHART_C46_BROKEN = castRealChart({ year: 1971, month: 2, day: 15, hour: 12, gender: 1 });
const CHART_C02_TRUNG_CHAU = castRealChart({ year: 1970, month: 12, day: 15, hour: 12, gender: 1 });
const CHART_C16_STACKED = castRealChart({ year: 1971, month: 2, day: 15, hour: 14, gender: 1 });
const CHART_MULTI_1986 = castRealChart({ year: 1986, month: 8, day: 15, hour: 10, gender: 1 });
const CHART_C28_POS = castRealChart({ year: 1962, month: 9, day: 15, hour: 18, gender: 1 });

test('Dim 1-4 & 6: Detection, Fulfillment (Thanh Cach), Breaking (Pha Cach), Transformation (Bien Cach), and Partial Fulfillment on real ENGINE_CAST charts', () => {
    // 1. Detection vs NOT_APPLICABLE
    const c41aMiss = evaluateDynamicFormationLifecycle('combo_41a', CHART_C41B_POS);
    assertGovernanceLocks(c41aMiss);
    assert.equal(c41aMiss.canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');
    assert.equal(c41aMiss.canonicalLifecycle.axes.baseStructure.satisfied, false);
    assert.equal(c41aMiss.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'), false);

    // 2. Fulfillment (FULLY_SATISFIED_THANH_CACH)
    const c46Thanh = evaluateDynamicFormationLifecycle('combo_46', CHART_C46_CLEAN);
    assertGovernanceLocks(c46Thanh);
    assert.equal(c46Thanh.canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.equal(c46Thanh.canonicalLifecycle.axes.fullSatisfaction.satisfied, true);
    assert.equal(c46Thanh.contradictionStatus, 'CONSISTENT');

    const c28Thanh = evaluateDynamicFormationLifecycle('combo_28', CHART_C28_POS);
    assertGovernanceLocks(c28Thanh);
    assert.equal(c28Thanh.canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');

    // Primary stars alone or unsourced establishment NEVER yield FULLY_SATISFIED_THANH_CACH (shared + private parity)
    for (const [label, fn] of [
        ['shared', computeCanonicalLifecycleState],
        ['private', computePrivateCanonicalLifecycleState],
    ]) {
        const unsourcedEst = fn({
            formationId: 'combo_01',
            baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
            establishment: { status: M, sourceSupported: false, evidenceRefs: [] },
        });
        assertGovernanceLocks(unsourcedEst);
        assert.equal(unsourcedEst.activeStates.includes('FULLY_SATISFIED_THANH_CACH'), false, label);
        assert.equal(unsourcedEst.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED', label);
        assert.ok(unsourcedEst.reasonCodes.includes('ESTABLISHMENT_NOT_SOURCE_SUPPORTED'), label);
    }

    // 3. Breaking conditions (FORMATION_BROKEN_PHA_CACH)
    const c01Broken = evaluateDynamicFormationLifecycle('combo_01', CHART_C01_BROKEN);
    assertGovernanceLocks(c01Broken);
    assert.equal(c01Broken.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    assert.equal(c01Broken.canonicalLifecycle.axes.breaker.matched, true);
    assert.equal(c01Broken.canonicalLifecycle.axes.breaker.sourceSupported, true);

    const c46Broken = evaluateDynamicFormationLifecycle('combo_46', CHART_C46_BROKEN);
    assertGovernanceLocks(c46Broken);
    assert.equal(c46Broken.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');

    const c41aBroken = evaluateDynamicFormationLifecycle('combo_41a', CHART_C41A_BROKEN);
    assertGovernanceLocks(c41aBroken);
    assert.equal(c41aBroken.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');

    // 4. Transformation conditions (FORMATION_TRANSFORMED_BIEN_CACH)
    const duongHoaClean = perturbChart(CHART_C41A_POS, (c) => {
        for (const p of c.palaces) {
            p.stars = p.stars.filter((s) => s.starId !== 'dia_khong' && s.starId !== 'dia_kiep' && s.starId !== 'hoa_tinh');
            if (p.functionId === 'menh') p.stars.push({ starId: 'hoa_tinh', category: 'phu_tinh' });
            if (p.functionId === 'thien_di') {
                p.stars.push({ starId: 'dia_khong', category: 'phu_tinh' }, { starId: 'dia_kiep', category: 'phu_tinh' });
            }
        }
    });
    const c41aTrans = evaluateDynamicFormationLifecycle('combo_41a', duongHoaClean);
    assertGovernanceLocks(c41aTrans);
    assert.equal(c41aTrans.canonicalLifecycle.primaryLifecycleState, 'FORMATION_TRANSFORMED_BIEN_CACH');
    assert.ok(c41aTrans.explainability.transformationConditions.includes('combo_41a:transform_duong_hoa_tumo'));

    // 6. Partial fulfillment (PARTIALLY_SATISFIED)
    const c01Partial = evaluateDynamicFormationLifecycle('combo_01', CHART_C01_PARTIAL);
    assertGovernanceLocks(c01Partial);
    assert.equal(c01Partial.canonicalLifecycle.primaryLifecycleState, 'PARTIALLY_SATISFIED');
    assert.ok(c01Partial.canonicalLifecycle.activeStates.includes('BASE_STRUCTURAL_PRESENT'));
    assert.equal(c01Partial.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'), false);
});

test('Dim 5: Rescue conditions (CUU_GIAI_RESTORED) and strict false-rescue prevention across shared and private engines', () => {
    // Positive break+rescue coexistence on real ENGINE_CAST charts (combo_01 & combo_04)
    const c01Rescue = evaluateDynamicFormationLifecycle('combo_01', CHART_C01_BREAK_RESCUE, { d3TuHoaActive: true });
    assertGovernanceLocks(c01Rescue);
    assert.equal(c01Rescue.canonicalLifecycle.primaryLifecycleState, 'CUU_GIAI_RESTORED');
    assert.ok(c01Rescue.canonicalLifecycle.activeStates.includes('FORMATION_BROKEN_PHA_CACH'));
    assert.ok(c01Rescue.canonicalLifecycle.activeStates.includes('CUU_GIAI_RESTORED'));
    assert.equal(c01Rescue.canonicalLifecycle.preservedEvidence.bothBreakAndRescueActive, true);
    assert.equal(c01Rescue.canonicalLifecycle.bothBreakAndRescuePreserved, true);
    assert.equal(c01Rescue.canonicalLifecycle.invariantsVerified.noFalseRescueWithoutSourceSupportedTargetedBreaker, true);
    assert.ok(c01Rescue.explainability.mitigationConditions.includes('combo_01:rescue_loc_tam_hoa'));

    const c04Rescue = evaluateDynamicFormationLifecycle('combo_04', CHART_C04_BREAK_RESCUE, { d3TuHoaActive: true });
    assertGovernanceLocks(c04Rescue);
    assert.ok(c04Rescue.canonicalLifecycle.activeStates.includes('FORMATION_BROKEN_PHA_CACH'));
    assert.ok(c04Rescue.canonicalLifecycle.activeStates.includes('CUU_GIAI_RESTORED'));
    assert.equal(c04Rescue.canonicalLifecycle.preservedEvidence.bothBreakAndRescueActive, true);

    // Real-chart negative control A: remove breaker (Địa Kiếp/6-sát) from combo_01 break+rescue chart -> NO false rescue!
    const c01NoBreakerChart = perturbChart(CHART_C01_BREAK_RESCUE, (c) => {
        const satIds = new Set(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
        const nonTptc = c.palaces.find((p) => ![3, 9, 7, 11].includes(Number(p.branchId)));
        for (const p of c.palaces) {
            if ([3, 9, 7, 11].includes(Number(p.branchId))) {
                const moved = p.stars.filter((s) => satIds.has(s.starId));
                p.stars = p.stars.filter((s) => !satIds.has(s.starId));
                nonTptc.stars.push(...moved);
            }
        }
    });
    const noBreakerRes = evaluateDynamicFormationLifecycle('combo_01', c01NoBreakerChart, { d3TuHoaActive: true });
    assertGovernanceLocks(noBreakerRes);
    assert.equal(noBreakerRes.canonicalLifecycle.axes.breaker.matched, false);
    assert.equal(noBreakerRes.canonicalLifecycle.axes.rescue.matched, false);
    assert.equal(noBreakerRes.canonicalLifecycle.activeStates.includes('CUU_GIAI_RESTORED'), false);
    assert.equal(noBreakerRes.explainability.mitigationConditions.length, 0);
    assert.ok(noBreakerRes.canonicalLifecycle.reasonCodes.includes('RESCUE_WITHOUT_SOURCE_SUPPORTED_BREAKER_IGNORED'));

    // Real-chart negative control B: D-3 closed on 1974-05-02 h=6 -> rescue blocked UNRESOLVED, never CUU_GIAI_RESTORED
    const d3ClosedBreak = evaluateDynamicFormationLifecycle('combo_01', CHART_C01_BREAK_RESCUE);
    assertGovernanceLocks(d3ClosedBreak);
    assert.equal(d3ClosedBreak.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    assert.equal(d3ClosedBreak.canonicalLifecycle.activeStates.includes('CUU_GIAI_RESTORED'), false);
    assert.ok(d3ClosedBreak.canonicalLifecycle.activeStates.includes('EXPLICITLY_UNRESOLVED'));

    // Strict false-rescue negative controls on BOTH shared and private computeCanonicalLifecycleState
    for (const [fnLabel, evalFn] of [
        ['shared', computeCanonicalLifecycleState],
        ['private', computePrivateCanonicalLifecycleState],
    ]) {
        // 1. Rescue matched when NO breaker matched -> rejected
        const noBreaker = evalFn({
            formationId: 'combo_01',
            baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
            establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
            breaker: { status: N, sourceSupported: true, evidenceRefs: ['ref:brk'], predicateId: 'brk:1' },
            rescue: { status: M, sourceSupported: true, evidenceRefs: ['ref:rsc'], targetBreakerIds: ['brk:1'] },
        });
        assertGovernanceLocks(noBreaker);
        assert.equal(noBreaker.activeStates.includes('CUU_GIAI_RESTORED'), false, `${fnLabel}: no breaker`);
        assert.ok(noBreaker.reasonCodes.includes('RESCUE_WITHOUT_SOURCE_SUPPORTED_BREAKER_IGNORED'), fnLabel);

        // 2. Rescue matched when breaker is UNRESOLVED -> fails closed, no CUU_GIAI_RESTORED
        const unresolvedBreaker = evalFn({
            formationId: 'combo_01',
            baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
            establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
            breaker: { status: U, sourceSupported: true, evidenceRefs: ['ref:brk'], predicateId: 'brk:1', blockedOperands: ['BLOCKED_OPERAND:tu_hoa'] },
            rescue: { status: M, sourceSupported: true, evidenceRefs: ['ref:rsc'], targetBreakerIds: ['brk:1'] },
        });
        assertGovernanceLocks(unresolvedBreaker);
        assert.equal(unresolvedBreaker.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED', `${fnLabel}: unresolved breaker fails closed`);
        assert.equal(unresolvedBreaker.activeStates.includes('CUU_GIAI_RESTORED'), false, `${fnLabel}: unresolved breaker`);
        assert.ok(unresolvedBreaker.reasonCodes.includes('RESCUE_BLOCKED_BY_UNRESOLVED_BREAKER'), fnLabel);

        // 3. Unsourced rescue -> rejected
        const unsourcedRescue = evalFn({
            formationId: 'combo_01',
            baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
            establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
            breaker: { status: M, sourceSupported: true, evidenceRefs: ['ref:brk'], predicateId: 'brk:1' },
            rescue: { status: M, sourceSupported: false, evidenceRefs: [] },
        });
        assertGovernanceLocks(unsourcedRescue);
        assert.equal(unsourcedRescue.activeStates.includes('CUU_GIAI_RESTORED'), false, `${fnLabel}: unsourced rescue`);
        assert.ok(unsourcedRescue.reasonCodes.includes('UNSOURCED_RESCUE_IGNORED'), fnLabel);

        // 4. Partial / incomplete-evidence rescue -> fails closed
        const partialRescue = evalFn({
            formationId: 'combo_01',
            baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
            establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
            breaker: { status: M, sourceSupported: true, evidenceRefs: ['ref:brk'], predicateId: 'brk:1' },
            rescue: { status: M, sourceSupported: true, evidenceRefs: ['ref:rsc'], partial: true, targetBreakerIds: ['brk:1'] },
        });
        assertGovernanceLocks(partialRescue);
        assert.equal(partialRescue.activeStates.includes('CUU_GIAI_RESTORED'), false, `${fnLabel}: partial rescue`);
        assert.ok(partialRescue.activeStates.includes('EXPLICITLY_UNRESOLVED'), fnLabel);
        assert.ok(partialRescue.reasonCodes.includes('RESCUE_INCOMPLETE_EVIDENCE_HELD'), fnLabel);

        const incompleteEvidenceRescue = evalFn({
            formationId: 'combo_01',
            baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
            establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
            breaker: { status: M, sourceSupported: true, evidenceRefs: ['ref:brk'], predicateId: 'brk:1' },
            rescue: { status: M, sourceSupported: true, evidenceRefs: ['ref:rsc'], evidenceComplete: false, targetBreakerIds: ['brk:1'] },
        });
        assert.equal(incompleteEvidenceRescue.activeStates.includes('CUU_GIAI_RESTORED'), false, `${fnLabel}: evidenceComplete=false`);

        // 4b. Partial / incomplete-evidence / blocked-operand breaker -> fails closed, never yields PHA_CACH or CUU_GIAI_RESTORED (F1)
        for (const [bLabel, breakerPatch] of [
            ['partialBreaker', { partial: true }],
            ['incompleteBreaker', { evidenceComplete: false }],
            ['blockedBreaker', { blockedOperands: ['BLOCKED_OPERAND:tu_hoa'] }],
        ]) {
            const heldBreaker = evalFn({
                formationId: 'combo_01',
                baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
                establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
                breaker: { status: M, sourceSupported: true, evidenceRefs: ['ref:brk'], predicateId: 'brk:1', ...breakerPatch },
                rescue: { status: M, sourceSupported: true, evidenceRefs: ['ref:rsc'], targetBreakerIds: ['brk:1'] },
            });
            assertGovernanceLocks(heldBreaker);
            assert.equal(heldBreaker.axes.breaker.matched, false, `${fnLabel}:${bLabel}`);
            assert.equal(heldBreaker.axes.rescue.matched, false, `${fnLabel}:${bLabel}`);
            assert.equal(heldBreaker.activeStates.includes('FORMATION_BROKEN_PHA_CACH'), false, `${fnLabel}:${bLabel}`);
            assert.equal(heldBreaker.activeStates.includes('CUU_GIAI_RESTORED'), false, `${fnLabel}:${bLabel}`);
            assert.equal(heldBreaker.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED', `${fnLabel}:${bLabel}`);
            assert.ok(heldBreaker.reasonCodes.includes('BREAKER_INCOMPLETE_EVIDENCE_HELD'), `${fnLabel}:${bLabel}`);
            assert.ok(heldBreaker.reasonCodes.includes('RESCUE_BLOCKED_BY_UNRESOLVED_BREAKER'), `${fnLabel}:${bLabel}`);
        }

        // 5. Rescue targeting wrong breaker -> rejected
        const wrongTargetRescue = evalFn({
            formationId: 'combo_01',
            baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
            establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
            breaker: { status: M, sourceSupported: true, evidenceRefs: ['ref:brk'], predicateId: 'brk:actual' },
            rescue: { status: M, sourceSupported: true, evidenceRefs: ['ref:rsc'], targetBreakerIds: ['brk:different'] },
        });
        assertGovernanceLocks(wrongTargetRescue);
        assert.equal(wrongTargetRescue.activeStates.includes('CUU_GIAI_RESTORED'), false, `${fnLabel}: wrong target`);
        assert.ok(wrongTargetRescue.reasonCodes.includes('RESCUE_DOES_NOT_TARGET_ACTIVE_BREAKER'), fnLabel);

        // 6. Valid targeted rescue -> succeeds cleanly while preserving breaker
        const validTargetedRescue = evalFn({
            formationId: 'combo_01',
            baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
            establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
            breaker: { status: M, sourceSupported: true, evidenceRefs: ['ref:brk'], predicateId: 'brk:actual' },
            rescue: { status: M, sourceSupported: true, evidenceRefs: ['ref:rsc'], targetBreakerIds: ['brk:actual'] },
        });
        assertGovernanceLocks(validTargetedRescue);
        assert.equal(validTargetedRescue.primaryLifecycleState, 'CUU_GIAI_RESTORED', fnLabel);
        assert.ok(validTargetedRescue.activeStates.includes('FORMATION_BROKEN_PHA_CACH'), fnLabel);
        assert.ok(validTargetedRescue.activeStates.includes('CUU_GIAI_RESTORED'), fnLabel);
        assert.equal(validTargetedRescue.invariantsVerified.noFalseRescueWithoutSourceSupportedTargetedBreaker, true, fnLabel);
    }

    // Declarative Phase Catalog (private) also enforces targeted rescue
    const dpcRescue = evaluateFormationLifecycleDeclarative(CHART_C01_BREAK_RESCUE, 'combo_01');
    assertGovernanceLocks(dpcRescue);
    assert.equal(dpcRescue.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
});

test('Dim 7: Multi-formation chart evaluator evaluateChartFormationLifecycles enforces deduplication, stable order, co-occurrence, contradictions, and zero scoring/netting', () => {
    // Full 86-spec evaluation on real ENGINE_CAST multi-formation charts
    for (const ch of [CHART_MULTI_1986, CHART_C01_BREAK_RESCUE, CHART_C01_BROKEN, CHART_C46_CLEAN]) {
        const chartRes = evaluateChartFormationLifecycles(ch, { d3TuHoaActive: true });
        assertGovernanceLocks(chartRes);
        assertNoForbiddenScoreKeys(chartRes);
        assert.equal(chartRes.schema, SHARED_CHART_LIFECYCLE_SCHEMA);
        assert.equal(chartRes.ok, true);
        assert.equal(chartRes.totalSpecsEvaluated, 86);
        assert.equal(chartRes.deduplicatedCount, 86);
        assert.equal(chartRes.duplicateInputCount, 0);
        assert.equal(chartRes.results.length, 86);
        const histTotal = Object.values(chartRes.stateHistogram).reduce((a, b) => a + b, 0);
        assert.equal(histTotal, 86);
        assert.deepEqual(Object.keys(chartRes.stateHistogram), [...CANONICAL_FORMATION_LIFECYCLE_STATES]);
        assert.equal(chartRes.invariants.deduplicatedByFormationAndDefinitionId, true);
        assert.equal(chartRes.invariants.zeroDuplicateInterpretations, true);
        assert.equal(chartRes.invariants.zeroNumericScoreAggregation, true);
        assert.equal(chartRes.invariants.zeroPolarityNetting, true);
        assert.equal(chartRes.invariants.noSilentSchoolWinner, true);
        assert.equal(chartRes.invariants.noFalseRescues, true);
    }

    // Deduplication by (formationId, definitionId) + order invariance
    const permA = evaluateChartFormationLifecycles(CHART_C01_CLEAN, {
        formationIds: ['combo_46', 'FD-01', 'combo_01', 'WF16-07', 'combo_01', 'combo_44'],
    });
    const permB = evaluateChartFormationLifecycles(CHART_C01_CLEAN, {
        formationIds: ['combo_44', 'combo_01', 'combo_46'],
    });
    assertGovernanceLocks(permA);
    assert.equal(permA.totalInputCount, 6);
    assert.equal(permA.deduplicatedCount, 3);
    assert.equal(permA.duplicateInputCount, 3);
    assert.deepEqual(permA.results.map((r) => `${r.formationId}:${r.definitionId}`), [
        'combo_01:FD-01',
        'combo_44:W3-GATED-02-COMBO_44',
        'combo_46:W3-DISP-14-COMBO_46',
    ]);
    assert.deepEqual(permA.results, permB.results);

    // Cross-formation co-occurrence and opposing/exclusion contradictions on synthetic & real charts
    const coOccurRes = evaluateChartFormationLifecycles(CHART_C01_BREAK_RESCUE, {
        d3TuHoaActive: true,
        formationIds: ['combo_01', 'combo_02', 'combo_17', 'combo_44'],
    });
    assert.ok(coOccurRes.activeFormationIds.length >= 2);
    assert.ok(coOccurRes.crossFormationAnalysis.coOccurringFormations.length >= 1);
    for (const co of coOccurRes.crossFormationAnalysis.coOccurringFormations) {
        assert.equal(co.netting, false);
        assert.equal(co.winner, null);
    }
    assert.ok(coOccurRes.crossFormationAnalysis.contradictions.some((c) => c.kind === 'INTRA_FORMATION_CONTESTED'));

    // Mutually exclusive FX-03 (FD-01 Tử Phủ at Dần vs FD-V55A Thái Dương in Mệnh when Mệnh is Dần) -> impossible on real cast, tested via synthetic perturbation
    const fx03ConflictChart = perturbChart(CHART_C01_CLEAN, (c) => {
        for (const p of c.palaces) {
            p.stars = p.stars.filter((s) => s.starId !== 'thai_duong');
        }
        const menh = c.palaces.find((p) => p.functionId === 'menh');
        menh.stars.push({ starId: 'thai_duong', category: 'chinh_tinh' });
    });
    const fx03Res = evaluateChartFormationLifecycles(fx03ConflictChart, {
        formationIds: ['combo_01', 'combo_55'],
    });
    assertGovernanceLocks(fx03Res);
    assert.ok(fx03Res.crossFormationAnalysis.exclusionConflicts.some((c) => (
        c.exclusionId === 'FX-03'
        && c.state === 'VIOLATED'
        && c.left === 'FD-01'
        && c.right === 'FD-V55A'
        && c.winner === null
        && c.netting === false
    )));
    assert.ok(fx03Res.crossFormationAnalysis.contradictions.some((c) => (
        c.kind === 'CROSS_FORMATION_STRUCTURAL_EXCLUSION'
        && c.exclusionId === 'FX-03'
    )));

    // Also verify FX-04 (FD-P3-28 vs FD-V12A) cross-formation structural exclusion surfacing on a synthetic multi-branch fixture
    const synthFx04 = prepSynthetic({
        menh: 12,
        stars: { 12: { major: ['Tham Lang', 'Vũ Khúc'], bad: ['Đà La'] } },
    });
    assert.equal(synthFx04.prepared.valid, true);
    const fx04Menh = synthFx04.chart.palaces.find((p) => p.functionId === 'menh');
    assert.equal(fx04Menh?.branchId, 12);
    assert.deepEqual(new Set(fx04Menh.stars.map((star) => star.starId)), new Set(['tham_lang', 'vu_khuc', 'da_la']));
    const fx04Res = evaluateChartFormationLifecycles(synthFx04.prepared.handle, {
        formationIds: ['combo_28', 'combo_12'],
    });
    assertGovernanceLocks(fx04Res);
    for (const id of ['FD-P3-28', 'FD-V12A']) {
        assert.equal(fx04Res.byDefinitionId[id].canonicalLifecycle.axes.baseStructure.satisfied, true, id);
    }
    assert.ok(fx04Res.crossFormationAnalysis.exclusionConflicts.some((c) => (
        c.exclusionId === 'FX-04'
        && c.state === 'VIOLATED'
        && c.left === 'FD-P3-28'
        && c.right === 'FD-V12A'
        && c.winner === null
        && c.netting === false
    )));
    assert.ok(fx04Res.crossFormationAnalysis.contradictions.some((c) => (
        c.kind === 'CROSS_FORMATION_STRUCTURAL_EXCLUSION'
        && c.exclusionId === 'FX-04'
    )));
    const multiReal = evaluateChartFormationLifecycles(CHART_C46_BROKEN, {
        formationIds: ['combo_46', 'combo_01'],
        includeNotApplicable: false,
    });
    assertGovernanceLocks(multiReal);
    assert.ok(multiReal.results.every((r) => r.canonicalLifecycle.primaryLifecycleState !== 'NOT_APPLICABLE'));

    // Private evaluateAllDeclarativeLifecycles also deduplicates and blocks scoring/netting
    const privAll = evaluateAllDeclarativeLifecycles(CHART_C01_BREAK_RESCUE);
    assertGovernanceLocks(privAll);
    assertNoForbiddenScoreKeys(privAll);
    assert.equal(privAll.totalSpecs, DECLARATIVE_PHASE_CATALOG.length);
    assert.equal(privAll.deduplicatedCount, DECLARATIVE_PHASE_CATALOG.length);
    assert.ok(privAll.coOccurringFormations.length >= 1);
    assert.equal(privAll.zeroDuplicateInterpretations, true);
    assert.equal(privAll.zeroNumericScoreAggregation, true);
    assert.equal(privAll.zeroPolarityNetting, true);
});

test('Dim 8 & 9: Contradictory/incomplete evidence and side-by-side school-specific outcomes without silent winner selection', () => {
    // 1. School divergence on combo_02 (1970-12-15 h=12): TRUNG_CHAU satisfies fullSatisfaction/FULLY_SATISFIED_THANH_CACH vs W1_QUANSHU blocked on D-3 tu_hoa
    const c02Div = evaluateDynamicFormationLifecycle('combo_02', CHART_C02_TRUNG_CHAU);
    assertGovernanceLocks(c02Div);
    assert.equal(c02Div.schoolOutcomes.TRUNG_CHAU.axes.fullSatisfaction.satisfied, true);
    assert.ok(c02Div.schoolOutcomes.TRUNG_CHAU.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.equal(c02Div.schoolOutcomes.W1_QUANSHU.axes.fullSatisfaction.satisfied, false);
    assert.equal(c02Div.schoolOutcomes.W1_QUANSHU.activeStates.includes('FULLY_SATISFIED_THANH_CACH'), false);
    assert.equal(c02Div.schoolOutcomes.W1_QUANSHU.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(c02Div.schoolOutcomes.W1_QUANSHU.blockedOperands.includes('BLOCKED_OPERAND:tu_hoa'));
    assert.equal(c02Div.schoolDisagreement.hasDisputedProfiles, true);
    assert.equal(c02Div.schoolDisagreement.divergesOnChart, true);
    assert.equal(c02Div.schoolDisagreement.winner, null);
    assert.equal(c02Div.contested, true);
    assert.equal(c02Div.contradictionStatus, 'CONTESTED');
    assert.ok(c02Div.blockedOperands.includes('BLOCKED_OPERAND:tu_hoa'));

    // Selecting one school via schoolProfileId STILL preserves all sibling schools side-by-side and winner: null
    const c02Scoped = evaluateDynamicFormationLifecycle('combo_02', CHART_C02_TRUNG_CHAU, { schoolProfileId: 'TRUNG_CHAU' });
    assertGovernanceLocks(c02Scoped);
    assert.equal(c02Scoped.selectedSchoolProfileId, 'TRUNG_CHAU');
    assert.equal(c02Scoped.selectedSchoolOutcome.axes.fullSatisfaction.satisfied, true);
    assert.ok(c02Scoped.selectedSchoolOutcome.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.ok(c02Scoped.schoolOutcomes.W1_QUANSHU);
    assert.ok(c02Scoped.schoolOutcomes.T1_TAN_BIEN);
    assert.equal(c02Scoped.schoolDisagreement.winner, null);

    // 2. School divergence on combo_23 (1971-02-15 h=14, D-3 active): W1_QUANSHU (PARTIALLY_SATISFIED) vs TRUNG_CHAU (EXPLICITLY_UNRESOLVED)
    const c23Div = evaluateDynamicFormationLifecycle('combo_23', CHART_C16_STACKED, { d3TuHoaActive: true });
    assertGovernanceLocks(c23Div);
    assert.equal(c23Div.schoolOutcomes.W1_QUANSHU.primaryLifecycleState, 'PARTIALLY_SATISFIED');
    assert.equal(c23Div.schoolOutcomes.TRUNG_CHAU.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(c23Div.schoolDisagreement.divergesOnChart, true);
    assert.equal(c23Div.contested, true);
    assert.equal(c23Div.contradictionStatus, 'CONTESTED');
    assert.equal(c23Div.winner, null);

    // 3. Conflict variants preserved side-by-side (combo_55: FD-V55A vs FD-V55B brightness gate)
    const c55Pos = castRealChart({ year: 1970, month: 1, day: 5, hour: 12, gender: 1 });
    const c55Res = evaluateDynamicFormationLifecycle('combo_55', c55Pos);
    assertGovernanceLocks(c55Res);
    assert.ok(c55Res.variantOutcomes['FD-V55A']);
    assert.ok(c55Res.variantOutcomes['FD-V55B']);
    assert.equal(c55Res.variantOutcomes['FD-V55B'].primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(c55Res.variantOutcomes['FD-V55B'].blockedOperands.includes('BLOCKED_OPERAND:brightness'));

    // 4. Calendar boundary uncertainty fails closed (explicit flag AND real uncertain solar date)
    const calFlagged = evaluateChartFormationLifecycles(CHART_C46_CLEAN, {
        calendarBoundaryUncertain: true,
        formationIds: ['combo_46', 'combo_28'],
    });
    assertGovernanceLocks(calFlagged);
    assert.equal(calFlagged.results[0].canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(calFlagged.results[0].canonicalLifecycle.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN'));

    const uncertainDateStr = b3LunarYearUncertainDates()[0];
    const [uY, uM, uD] = uncertainDateStr.split('-').map(Number);
    const realUncertainChart = castRealChart({ year: uY, month: uM, day: uD, hour: 10, gender: 1 });
    const calReal = evaluateDynamicFormationLifecycle('combo_01', realUncertainChart);
    assertGovernanceLocks(calReal);
    assert.equal(calReal.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(calReal.canonicalLifecycle.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN'));

    // 5. Quarantined school profile rejected fail-closed
    const quarantined = evaluateDynamicFormationLifecycle('combo_02', CHART_C02_TRUNG_CHAU, {
        schoolProfileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT',
    });
    assertGovernanceLocks(quarantined);
    assert.equal(quarantined.ok, false);
    assert.ok(quarantined.canonicalLifecycle.reasonCodes.includes('QUARANTINED_SCHOOL_PROFILE_REJECTED'));
});

test('Security, Hostile Inputs, Metadata Helpers & Hygiene: Proxy/getter/spoof traps never execute and LF-only maintained', () => {
    let trapHits = 0;
    const proxyTrap = new Proxy({ approved: true, winner: 'W1_QUANSHU', score: 999 }, {
        get() { trapHits += 1; return true; },
        ownKeys() { trapHits += 1; return ['approved']; },
        getOwnPropertyDescriptor() { trapHits += 1; return { value: true, enumerable: true, configurable: true }; },
    });
    const getterOpts = {};
    Object.defineProperty(getterOpts, 'd3TuHoaActive', {
        enumerable: true,
        get() { trapHits += 1; return true; },
    });
    const protoOpts = Object.create({ d3TuHoaActive: true });
    const symbolOpts = { [Symbol('evil')]: true };
    const pollutedOpts = JSON.parse('{"__proto__":{"p5bPolluted":true}}');

    const spoofInputs = [
        proxyTrap,
        getterOpts,
        protoOpts,
        symbolOpts,
        pollutedOpts,
        { approved: true },
        { interpretationAllowed: true },
        { publication: 'RELEASED' },
        { winner: 'TRUNG_CHAU' },
        { score: 100 },
        { unknownOptionKey: true },
    ];

    for (const bad of spoofInputs) {
        const dRes = evaluateDynamicFormationLifecycle('combo_01', CHART_C01_CLEAN, bad);
        assertGovernanceLocks(dRes);
        assert.equal(dRes.ok, false);

        const cRes = evaluateChartFormationLifecycles(CHART_C01_CLEAN, bad);
        assertGovernanceLocks(cRes);
        assert.equal(cRes.ok, false);

        const pRes = evaluateFormationLifecycleDeclarative(CHART_C01_CLEAN, 'combo_01', bad);
        assertGovernanceLocks(pRes);
        assert.equal(pRes.ok, false);
    }

    // Hostile chart inputs
    for (const badChart of [null, undefined, [], proxyTrap, { palaces: null }]) {
        const dChartRes = evaluateDynamicFormationLifecycle('combo_01', badChart);
        assertGovernanceLocks(dChartRes);
        assert.equal(dChartRes.ok, false);

        const cChartRes = evaluateChartFormationLifecycles(badChart);
        assertGovernanceLocks(cChartRes);
        assert.equal(cChartRes.ok, false);
    }
    assert.equal(trapHits, 0);

    // Prototype-pollution keys in formationIds MUST fail closed and lookup maps use null prototypes (F2)
    for (const badIds of [['__proto__', 'constructor'], ['combo_01', '__proto__'], ['prototype']]) {
        const protoChartRes = evaluateChartFormationLifecycles(CHART_C01_CLEAN, { formationIds: badIds });
        assertGovernanceLocks(protoChartRes);
        assert.equal(protoChartRes.ok, false);
        assert.ok(protoChartRes.reasonCodes.includes('INVALID_FORMATION_IDS'));
        assert.equal(Object.getPrototypeOf(protoChartRes.byFormationId), null);
        assert.equal(Object.getPrototypeOf(protoChartRes.byDefinitionId), null);

        const protoDynRes = evaluateDynamicFormationLifecycle('combo_01', CHART_C01_CLEAN, { formationIds: badIds });
        assertGovernanceLocks(protoDynRes);
        assert.equal(protoDynRes.ok, false);
    }
    const cleanChartCheck = evaluateChartFormationLifecycles(CHART_C01_CLEAN, { formationIds: ['combo_01'] });
    assert.equal(Object.getPrototypeOf(cleanChartCheck.byFormationId), null);
    assert.equal(Object.getPrototypeOf(cleanChartCheck.byDefinitionId), null);
    assert.equal(({}).p5bPolluted, undefined);
    assert.equal(Object.hasOwn(Object.prototype, 'p5bPolluted'), false);

    // Metadata definitionId lookup & W1 summary parity
    assert.equal(FORMATION_LIFECYCLE_SUMMARY_W1_7.totalW1Pure, 7);
    assert.equal(getFormationLifecycleMetadataByDefinitionId('FD-01')?.combinationId, 'combo_01');
    assert.equal(getFormationLifecycleMetadataByDefinitionId('W3-PURE-01-PATTERNS-19')?.combinationId, 'patterns-19');
    assert.equal(getFormationLifecycleMetadataByDefinitionId('NON_EXISTENT'), null);

    // Governance lock parity & LF-only hygiene on all edited lifecycle modules
    assert.equal(LIFECYCLE_GOVERNANCE_LOCKS.publication, 'WITHHELD');
    assert.equal(CANONICAL_LIFECYCLE_GOVERNANCE_LOCKS.publication, 'WITHHELD');
    assert.equal(SHARED_DECLARATIVE_PHASE_SPECS.length, 86);
    assert.equal(FORMATION_LIFECYCLE_METADATA_23.length, 23);
    assert.equal(FORMATION_LIFECYCLE_METADATA_W1_7.length, 7);
    const preparedCheck = prepareFormationChart({ chart: CHART_C01_CLEAN, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(preparedCheck.valid, true);
    assert.equal(evaluateChartFormationLifecycles(preparedCheck.handle, { formationIds: ['combo_01'] }).ok, true);

    const filesToCheck = [
        'backend/src/knowledge/semantics/formationsV3/lifecycleEngine.js',
        'backend/src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js',
        'backend/src/knowledge/semantics/formationsV3/index.js',
        'backend/private/formationsV3Ext/canonicalLifecycleEngine.js',
        'backend/private/formationsV3Ext/declarativePhaseCatalog.js',
        'backend/test/phase5bFormationLifecycleCompleteness.test.mjs',
    ];
    for (const rel of filesToCheck) {
        const raw = readFileSync(path.join(REPO_ROOT, rel));
        assert.equal(raw.includes(0x0d), false, `CRLF found in ${rel}`);
    }
});
