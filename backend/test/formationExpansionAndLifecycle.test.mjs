import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
    M, N, U,
    TRUSTED_FORMATION_DEFINITIONS,
    FORMATION_DEFINITIONS_W1_PURE_7,
    FORMATION_DEFINITIONS_SAFE_GATED_9,
    FORMATION_DEFINITIONS_DISPUTED_24,
    FORMATION_DEFINITIONS_W1_EXT_33,
    TEMPORAL_D7_ISOLATED_FORMATIONS_9,
    EXCLUDED_DEPRECATED_UNREACHABLE_FORMATIONS_7,
    SHARED_REACHABLE_NATAL_FORMATION_SUMMARY,
    FORMATION_LIFECYCLE_METADATA_23,
    FORMATION_LIFECYCLE_METADATA_W1_7,
    CANONICAL_FORMATION_LIFECYCLE_STATES,
    SHARED_DECLARATIVE_PHASE_SPECS,
    FORMATION_EXCLUSIONS_V1,
    FORMATION_EXCLUSIONS_EXT_V2,
    prepareFormationChart,
    evaluateExtAstTree,
    evaluateW1ExtFormation,
    computeCanonicalLifecycleState,
    evaluateDynamicFormationLifecycle,
    analyzeFormationSet,
} from '../src/knowledge/semantics/formationsV3/index.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import { TREE_LIMITS, resolveExtAstContext } from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { castWitnessChart } from '../private/formationsV3Ext/index.js';
import {
    prepareFormationChartV3Ext,
    evaluateRelativeOffsetBranchLeaf,
    evaluateCoHostAnyPalaceLeaf,
} from '../private/formationsV3Ext/operatorsBasicExt.js';
import { evaluateFormationLifecycleDeclarative } from '../private/formationsV3Ext/declarativePhaseCatalog.js';
import {
    WAVE25_COMBO01_BREAKER_AST,
    evaluateWave25Combo01TuPhu,
} from '../private/trungChau60/wave24FormationsReconciliation.js';

const WITNESS_1977 = castWitnessChart({ year: 1977, month: 6, day: 23, hour: 8, gender: 1 }).chart;
const WITNESS_1984 = castWitnessChart({ year: 1984, month: 4, day: 18, hour: 1, gender: 1 }).chart;
const WITNESS_1988 = castWitnessChart({ year: 1988, month: 6, day: 7, hour: 12, gender: -1 }).chart;

test('E01: operatorsBasicExt gates all 4 tu_hoa stars fail-closed when d3TuHoaActive !== true', () => {
    const prep = prepareFormationChartV3Ext({ chart: WITNESS_1977, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(prep.valid, true);
    for (const hua of ['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']) {
        const rel = evaluateRelativeOffsetBranchLeaf(
            { op: 'relative_offset_branch', target: 'menh', starIds: [hua], offset: 0 },
            prep.handle
        );
        assert.equal(rel.status, U, `relative_offset_branch must gate ${hua}`);
        assert.equal(rel.reasonCode, 'BLOCKED_OPERAND:tu_hoa');

        const co = evaluateCoHostAnyPalaceLeaf(
            { op: 'co_host_any_palace', starIds: [hua], quantifier: 'all' },
            prep.handle
        );
        assert.equal(co.status, U, `co_host_any_palace must gate ${hua}`);
        assert.equal(co.reasonCode, 'BLOCKED_OPERAND:tu_hoa');
    }
});

test('E03: combo_01 breaker AST includes hoa_tinh & linh_tinh and fires on real witness 1977-06-23 h=8', () => {
    const breakerStars = WAVE25_COMBO01_BREAKER_AST.items[2].starIds;
    assert.ok(breakerStars.includes('hoa_tinh') && breakerStars.includes('linh_tinh'));

    const w25 = evaluateWave25Combo01TuPhu(WITNESS_1977);
    assert.ok(w25.matchedBreakerStars.includes('linh_tinh'));
    assert.ok(w25.activeBreakers.includes('BRK_TU_PHU_SAT_KIEP_HOA_LINH_TPTC'));

    const dpc = evaluateFormationLifecycleDeclarative(WITNESS_1977, 'combo_01');
    assert.ok(dpc.activeStates.includes('FORMATION_BROKEN_PHA_CACH'));

    const shared = evaluateDynamicFormationLifecycle('combo_01', WITNESS_1977);
    assert.equal(shared.canonicalLifecycle.axes.breaker.matched, true);
    assert.equal(shared.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    assert.ok(shared.canonicalLifecycle.activeStates.includes('FORMATION_BROKEN_PHA_CACH'));
    assert.ok(shared.explainability.disruptingConditions.includes('combo_01:breaker_6sat'));
});

test('Shared executable formations expand 43 -> 76 unique reachable natal formations with 9 D-7 isolated & 7 excluded', () => {
    const v1v2Unique = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));
    const w1PureUnique = new Set(FORMATION_DEFINITIONS_W1_PURE_7.map((d) => d.formationId));
    const safe9Unique = new Set(FORMATION_DEFINITIONS_SAFE_GATED_9.map((d) => d.formationId));
    const disp24Unique = new Set(FORMATION_DEFINITIONS_DISPUTED_24.map((d) => d.formationId));

    assert.equal(v1v2Unique.size, 36);
    assert.equal(w1PureUnique.size, 7);
    assert.equal(safe9Unique.size, 9);
    assert.equal(disp24Unique.size, 24);
    assert.equal(FORMATION_DEFINITIONS_W1_EXT_33.length, 33);
    assert.equal(TEMPORAL_D7_ISOLATED_FORMATIONS_9.length, 9);
    assert.equal(EXCLUDED_DEPRECATED_UNREACHABLE_FORMATIONS_7.length, 7);

    const all76 = new Set([...v1v2Unique, ...w1PureUnique, ...safe9Unique, ...disp24Unique]);
    assert.equal(all76.size, 76);
    assert.equal(SHARED_REACHABLE_NATAL_FORMATION_SUMMARY.totalUniqueReachableNatal, 76);
    assert.equal(SHARED_REACHABLE_NATAL_FORMATION_SUMMARY.temporalD7Isolated, 9);
    assert.equal(SHARED_REACHABLE_NATAL_FORMATION_SUMMARY.excludedDeprecatedUnreachable, 7);

    // All 24 disputed specs keep conflictHold.decided === false and never adopt MODERN_HEURISTIC_DO_NOT_ADOPT
    for (const def of FORMATION_DEFINITIONS_DISPUTED_24) {
        assert.equal(def.conflictHold.decided, false, def.formationId);
        assert.equal(def.conflictHold.disputed, true, def.formationId);
        assert.equal(Object.hasOwn(def.schoolProfiles, 'MODERN_HEURISTIC_DO_NOT_ADOPT'), false, def.formationId);
        assert.ok(Object.keys(def.schoolProfiles).length >= 1, def.formationId);
    }

    // Evaluate all 33 newly promoted + 9 temporal + 7 excluded across real charts
    for (const chart of [WITNESS_1977, WITNESS_1984, WITNESS_1988]) {
        for (const def of FORMATION_DEFINITIONS_W1_EXT_33) {
            const res = evaluateW1ExtFormation(def.formationId, chart);
            assert.equal(res.interpretationAllowed, false, def.formationId);
            assert.equal(res.scoring, 'NONE', def.formationId);
            assert.equal(res.netting, false, def.formationId);
            assert.equal(res.conflictHold.decided, false, def.formationId);
        }
    }

    // Quarantined profile rejected fail-closed
    const quarantined = evaluateW1ExtFormation('combo_02', WITNESS_1977, { schoolProfileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT' });
    assert.equal(quarantined.status, 'UNRESOLVED');
    assert.ok(quarantined.reasonCodes.includes('QUARANTINED_SCHOOL_PROFILE_REJECTED'));

    // D-7 temporal isolated behind MDC-D7/1; excluded returns NOT_EVALUABLE
    for (const t of TEMPORAL_D7_ISOLATED_FORMATIONS_9) {
        if (t.formationId === 'combo_21') continue; // combo_21 is also in disp24 with temporal_limit in W1_QUANSHU
        const r = evaluateW1ExtFormation(t.formationId, WITNESS_1977);
        assert.equal(r.status, 'UNRESOLVED', t.formationId);
        assert.ok(r.reasonCodes.includes('MDC-D7/1'));
    }
    for (const e of EXCLUDED_DEPRECATED_UNREACHABLE_FORMATIONS_7) {
        const r = evaluateW1ExtFormation(e.formationId, WITNESS_1977);
        assert.equal(r.status, 'NOT_EVALUABLE', e.formationId);
    }
});

test('Shared AST evaluator handles extended operators, boundary policies, and strict D-3 hoa_loc gating', () => {
    // birth_stem positive & negative
    assert.equal(evaluateExtAstTree({ op: 'birth_stem', stems: ['Đinh'], mode: 'include' }, WITNESS_1977).status, M);
    assert.equal(evaluateExtAstTree({ op: 'birth_stem', stems: ['Giáp'], mode: 'include' }, WITNESS_1977).status, N);
    assert.equal(evaluateExtAstTree({ op: 'birth_stem', stems: ['Giáp'], mode: 'exclude' }, WITNESS_1977).status, M);

    // birth_time DAY/NIGHT & DN_AGREE_STRICT boundary
    assert.equal(evaluateExtAstTree({ op: 'birth_time', bucket: 'DAY' }, WITNESS_1977).status, M);
    assert.equal(evaluateExtAstTree({ op: 'birth_time', bucket: 'NIGHT' }, WITNESS_1977).status, N);
    const strictBoundary = evaluateExtAstTree({ op: 'birth_time', bucket: 'DAY', boundaryPolicy: 'DN_AGREE_STRICT' }, WITNESS_1977);
    assert.equal(strictBoundary.status, U);
    assert.equal(strictBoundary.reasonCode, 'DN_BOUNDARY_OPEN');
    assert.equal(evaluateExtAstTree({ op: 'birth_time', bucket: 'DAY', boundaryPolicy: 'DN_AGREE_STRICT' }, WITNESS_1988).status, M);

    // gender positive & negative
    assert.equal(evaluateExtAstTree({ op: 'gender', allow: 'male' }, WITNESS_1977).status, M);
    assert.equal(evaluateExtAstTree({ op: 'gender', allow: 'female' }, WITNESS_1977).status, N);
    assert.equal(evaluateExtAstTree({ op: 'gender', allow: 'female' }, WITNESS_1988).status, M);

    // sole_major, palace_co_residence, co_host_any_palace, relative_offset_branch
    assert.equal(evaluateExtAstTree({ op: 'sole_major', target: 'menh', starId: 'tu_vi' }, WITNESS_1977).status, N); // co-hosted with thien_phu
    assert.equal(evaluateExtAstTree({ op: 'palace_co_residence', palaceA: 'menh', palaceB: 'menh' }, WITNESS_1977).status, M);
    assert.equal(evaluateExtAstTree({ op: 'co_host_any_palace', starIds: ['tu_vi', 'thien_phu'], quantifier: 'all' }, WITNESS_1977).status, M);
    assert.equal(evaluateExtAstTree({ op: 'relative_offset_branch', target: 'menh', starIds: ['tu_vi'], offset: 0 }, WITNESS_1977).status, M);

    // D-3 strict gating: fail-closed when d3TuHoaActive !== true; unanimous natal hoa_loc allowed ONLY when d3TuHoaActive === true; non-hoa_loc always UNRESOLVED
    const noD3 = evaluateExtAstTree({ op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'tam_phuong_tu_chinh' }, WITNESS_1977);
    assert.equal(noD3.status, U);
    assert.equal(noD3.reasonCode, 'BLOCKED_OPERAND:tu_hoa');

    const withD3Loc = evaluateExtAstTree({ op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'tam_phuong_tu_chinh' }, WITNESS_1977, { d3TuHoaActive: true });
    assert.ok(withD3Loc.status === M || withD3Loc.status === N);

    const withD3Quyen = evaluateExtAstTree({ op: 'tu_hoa_on_star', huaId: 'hoa_quyen', target: 'menh', at: 'tam_phuong_tu_chinh' }, WITNESS_1977, { d3TuHoaActive: true });
    assert.equal(withD3Quyen.status, U);
    assert.equal(withD3Quyen.reasonCode, 'D3_NON_LOC_NOT_AUTHORIZED');

    // Calendar uncertainty fails closed
    const calUnc = evaluateExtAstTree({ op: 'birth_stem', stems: ['Đinh'], mode: 'include' }, WITNESS_1977, { calendarBoundaryUncertain: true });
    assert.equal(calUnc.status, U);
    assert.equal(calUnc.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    // F2: nhi_hop zone + { convention } zone handling (UNAPPROVED_CONVENTION, never INVALID_ZONE)
    const nhiHopRes = evaluateExtAstTree({ op: 'stars_in_zone', target: 'menh', starIds: ['loc_ton'], at: 'nhi_hop', quantifier: 'all' }, WITNESS_1977);
    assert.ok(nhiHopRes.status === M || nhiHopRes.status === N);
    const convUnapproved = evaluateExtAstTree({ op: 'stars_in_zone', target: 'menh', starIds: ['thien_co'], at: { convention: 'CONV-HOI-HOP-ZONE' }, quantifier: 'all' }, WITNESS_1977);
    assert.equal(convUnapproved.status, U);
    assert.equal(convUnapproved.reasonCode, 'UNAPPROVED_CONVENTION');
    const c33 = evaluateDynamicFormationLifecycle('combo_33', WITNESS_1977);
    assert.notEqual(c33.canonicalLifecycle.reasonCodes[0], 'INVALID_ZONE');

    // F3: flank_any uses both-flanks kleeneAnd semantics (matches leaves.js), while at:'flanking' quantifier:'any' matches single flank
    const singleFlankOnly = evaluateExtAstTree({ op: 'flank_any', target: 'menh', starIds: ['tu_vi'] }, WITNESS_1977);
    assert.equal(singleFlankOnly.status, N);
});

test('Shared 9-state lifecycleEngine covers all 23 TB + 7 W1 + 6 flagship specs and enforces all invariants', () => {
    assert.equal(CANONICAL_FORMATION_LIFECYCLE_STATES.length, 9);
    assert.equal(SHARED_DECLARATIVE_PHASE_SPECS.length, 36);

    const coveredIds = new Set(SHARED_DECLARATIVE_PHASE_SPECS.map((s) => s.formationId));
    for (const m of [...FORMATION_LIFECYCLE_METADATA_23, ...FORMATION_LIFECYCLE_METADATA_W1_7]) {
        assert.ok(coveredIds.has(m.combinationId), `missing declarative phase spec for ${m.combinationId}`);
    }
    assert.ok(coveredIds.has('dingfu-03'), 'tai_loc_giap_ma:1 (dingfu-03) must be covered');

    // Invariant 1: Primary stars alone != Thanh Cach
    const primaryOnly = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
        establishment: { status: N, sourceSupported: true, evidenceRefs: ['ref:est'] },
    });
    assert.equal(primaryOnly.primaryLifecycleState, 'PARTIALLY_SATISFIED');
    assert.equal(primaryOnly.activeStates.includes('FULLY_SATISFIED_THANH_CACH'), false);
    assert.equal(primaryOnly.invariantsVerified.primaryStarsAloneNeverThanhCach, true);

    // Invariant 2: Single malefic != Pha Cach without sourceSupported breaker
    const unsourcedMalefic = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
        establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
        breaker: { status: M, sourceSupported: false, evidenceRefs: [] },
        adverseSignals: ['kinh_duong_unattributed'],
    });
    assert.equal(unsourcedMalefic.activeStates.includes('FORMATION_BROKEN_PHA_CACH'), false);
    assert.ok(unsourcedMalefic.preservedEvidence.adverseSignalsWithoutBreaker.length >= 1);
    assert.equal(unsourcedMalefic.invariantsVerified.singleAdverseStarNeverAutoPhaCach, true);

    // Invariant 3: Polarity contrast != Bien Cach without sourceSupported transformation
    const polarityContrast = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
        establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
        transformation: { status: M, sourceSupported: false, evidenceRefs: [] },
        polarityContrastSignals: ['adverse_note'],
    });
    assert.equal(polarityContrast.activeStates.includes('FORMATION_TRANSFORMED_BIEN_CACH'), false);
    assert.ok(polarityContrast.preservedEvidence.polarityContrastsWithoutTransformation.length >= 1);
    assert.equal(polarityContrast.invariantsVerified.polarityContrastNeverAutoBienCach, true);

    // Invariant 4: Break + rescue coexist without netting (scoring NONE, netting false, precedence NONE)
    const breakAndRescue = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
        establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
        reinforcement: { status: M, sourceSupported: true, evidenceRefs: ['ref:reinf'] },
        breaker: { status: M, sourceSupported: true, evidenceRefs: ['ref:brk'] },
        transformation: { status: M, sourceSupported: true, evidenceRefs: ['ref:trans'] },
        rescue: { status: M, sourceSupported: true, evidenceRefs: ['ref:rsc'] },
    });
    assert.ok(breakAndRescue.activeStates.includes('FORMATION_BROKEN_PHA_CACH'));
    assert.ok(breakAndRescue.activeStates.includes('CUU_GIAI_RESTORED'));
    assert.ok(breakAndRescue.activeStates.includes('FAVOURABLE_REINFORCEMENT'));
    assert.ok(breakAndRescue.activeStates.includes('FORMATION_TRANSFORMED_BIEN_CACH'));
    assert.equal(breakAndRescue.bothBreakAndRescuePreserved, true);
    assert.equal(breakAndRescue.scoring, 'NONE');
    assert.equal(breakAndRescue.netting, false);
    assert.equal(breakAndRescue.precedence, 'NONE');
    assert.equal(breakAndRescue.invariantsVerified.allTransitionsCarryEvidenceRefs, true);

    // Invariant 5: Distinguish NOT_APPLICABLE vs EXPLICITLY_UNRESOLVED
    const notApp = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        baseStructure: { status: N, sourceSupported: true, evidenceRefs: ['ref:base'] },
    });
    assert.equal(notApp.primaryLifecycleState, 'NOT_APPLICABLE');

    const unres = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        baseStructure: { status: U, sourceSupported: true, evidenceRefs: ['ref:base'], reasonCodes: ['MISSING_FACT'] },
    });
    assert.equal(unres.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');

    // Authority spoof rejected fail-closed
    const spoofed = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        approved: true,
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
    });
    assert.equal(spoofed.ok, false);
    assert.equal(spoofed.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(spoofed.reasonCodes.includes('AUTHORITY_SPOOF_REJECTED'));
});

test('structure.js analyzeFormationSet preserves V1 FX-01..FX-02 and checks FX-03..FX-08 in interactions.extendedExclusionChecks', () => {
    assert.equal(FORMATION_EXCLUSIONS_V1.length, 2);
    assert.equal(FORMATION_EXCLUSIONS_EXT_V2.length, 6);
    const lcBreakRescue = computeCanonicalLifecycleState({
        formationId: 'combo_01',
        definitionId: 'FD-01',
        baseStructure: { status: M, sourceSupported: true, evidenceRefs: ['ref:base'] },
        establishment: { status: M, sourceSupported: true, evidenceRefs: ['ref:est'] },
        breaker: { status: M, sourceSupported: true, evidenceRefs: ['ref:brk'] },
        rescue: { status: M, sourceSupported: true, evidenceRefs: ['ref:rsc'] },
    });
    const setRes = analyzeFormationSet(
        [
            { definitionId: 'FD-01', status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
            { definitionId: 'FD-V55A', status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
            { definitionId: 'W3-DISP-01-COMBO_02', status: 'CONTESTED', matchedAnchors: ['menh'], reasonCodes: [] },
        ],
        { lifecycles: [lcBreakRescue] }
    );
    assert.equal(setRes.exclusionChecks.length, 2);
    assert.equal(setRes.interactions.extendedExclusionChecks.length, 6);
    assert.equal(setRes.interactions.extendedExclusionChecks.find((c) => c.exclusionId === 'FX-03').state, 'VIOLATED');
    assert.ok(setRes.interactions.unresolvedConflicts.includes('FD-01') && setRes.interactions.unresolvedConflicts.includes('FD-V55A'));
    assert.deepEqual(setRes.interactions.simultaneousQualifying, ['FD-01', 'FD-V55A']);
    assert.equal(setRes.interactions.coexistingSupportAndDisruption.length, 1);
    assert.equal(setRes.interactions.partialMitigations.length, 1);
    assert.equal(setRes.interactions.competingTransformations.length, 1);
    assert.ok(setRes.interactions.unresolvedConflicts.includes('W3-DISP-01-COMBO_02'));
    assert.equal(setRes.precedence, 'NONE');
    assert.equal(setRes.netting, false);
});

test('v3Execution.js runFormation wires non-breaking dynamicLifecycle + 12-field explainability DTO on real ENGINE_CAST chart', () => {
    const repoRoot = fileURLToPath(new URL('../..', import.meta.url));
    const liveCap = loadPublishedDomainAuthority(repoRoot);
    assert.ok(liveCap, 'expected published domain authority capability');
    const exec = createPublishedP2Executor(repoRoot, { capability: liveCap });
    const c = castWitnessChart({ year: 1984, month: 5, day: 13, hour: 12, gender: 1 }).chart;
    const matched = exec(c, 'P3:formation:phu_bat_cung_chu:1', 'COMPUTED', { underDecision: true });
    assert.ok(matched && matched.result === 'APPLIES_UNDER_CONVENTION', 'expected P3:formation:phu_bat_cung_chu:1 to match on 1984-05-13 h=12');
    assert.ok(matched.formationAttachment.lifecycle, 'backward-compatible lifecycle metadata preserved');
    assert.ok(matched.formationAttachment.dynamicLifecycle, 'dynamicLifecycle attached');
    const dyn = matched.formationAttachment.dynamicLifecycle;
    assert.equal(dyn.scoring, 'NONE');
    assert.equal(dyn.netting, false);
    assert.equal(dyn.precedence, 'NONE');
    const exp = dyn.explainability;
    for (const k of [
        'baseFormation', 'school', 'matchedPredicates', 'missingPredicates',
        'supportingConditions', 'disruptingConditions', 'transformationConditions',
        'mitigationConditions', 'resultingState', 'evidenceRefs',
        'unresolvedDisagreements', 'authorizationStatus',
    ]) {
        assert.ok(Object.hasOwn(exp, k), `explainability DTO missing ${k}`);
    }
});

test('A010: TREE_LIMITS (maxDepth: 8, maxNodes: 64), cycle guard, Kleene short-circuiting, hoisted context & forged-context guard', () => {
    assert.deepEqual(TREE_LIMITS, { maxDepth: 8, maxNodes: 64 });

    // Depth > 8 fails closed with U / AST_LIMIT_EXCEEDED
    const matchingLeaf = { op: 'gender', allow: 'male' };
    const nonMatchingLeaf = { op: 'gender', allow: 'female' };
    let depth9 = matchingLeaf;
    for (let i = 0; i < 8; i += 1) depth9 = { op: 'and', items: [depth9] };
    const depthRes = evaluateExtAstTree(depth9, WITNESS_1977);
    assert.equal(depthRes.status, U);
    assert.equal(depthRes.reasonCode, 'AST_LIMIT_EXCEEDED');

    // Depth === 8 stays within limit
    let depth8 = matchingLeaf;
    for (let i = 0; i < 7; i += 1) depth8 = { op: 'and', items: [depth8] };
    assert.equal(evaluateExtAstTree(depth8, WITNESS_1977).status, M);

    // Node count > 64 fails closed with U / AST_LIMIT_EXCEEDED
    const wide65 = { op: 'and', items: Array.from({ length: 65 }, () => matchingLeaf) };
    const wideRes = evaluateExtAstTree(wide65, WITNESS_1977);
    assert.equal(wideRes.status, U);
    assert.equal(wideRes.reasonCode, 'AST_LIMIT_EXCEEDED');

    // Cyclic AST fails closed with U / AST_LIMIT_EXCEEDED even inside an `or` with a matching sibling
    const cyclic = { op: 'and', items: [] };
    cyclic.items.push(cyclic);
    const cycRes = evaluateExtAstTree({ op: 'or', items: [cyclic, matchingLeaf] }, WITNESS_1977);
    assert.equal(cycRes.status, U);
    assert.equal(cycRes.reasonCode, 'AST_LIMIT_EXCEEDED');

    // Kleene short-circuiting: `and` returns N immediately on first N before reaching cyclic/exceeded sibling
    const andShort = evaluateExtAstTree({ op: 'and', items: [nonMatchingLeaf, cyclic] }, WITNESS_1977);
    assert.equal(andShort.status, N);

    // Kleene short-circuiting: `or` returns M immediately on first M before reaching cyclic/exceeded sibling
    const orShort = evaluateExtAstTree({ op: 'or', items: [matchingLeaf, cyclic] }, WITNESS_1977);
    assert.equal(orShort.status, M);

    // Hoisted context parity + forged precomputed context cannot bypass calendarBoundaryUncertain
    const extCtx = resolveExtAstContext(WITNESS_1977, {});
    assert.equal(extCtx.ok, true);
    assert.deepEqual(
        evaluateExtAstTree(matchingLeaf, WITNESS_1977, {}, extCtx),
        evaluateExtAstTree(matchingLeaf, WITNESS_1977, {})
    );
    const forgedBypass = evaluateExtAstTree(
        matchingLeaf,
        WITNESS_1977,
        { calendarBoundaryUncertain: true },
        { ok: true, ctx: { chart: WITNESS_1977, known: () => true } }
    );
    assert.equal(forgedBypass.status, U);
    assert.equal(forgedBypass.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    // DERIVED_TB_PHASE_SPECS (combo_07) reuses baseEval while preserving distinct predicateIds
    const tbDyn = evaluateDynamicFormationLifecycle('combo_07', WITNESS_1977);
    assert.equal(tbDyn.found, true);
    assert.deepEqual(tbDyn.explainability.missingPredicates, ['FD-V07:base:NO_MATCH', 'FD-V07:establishment:NO_MATCH']);
});

test('Hygiene: zero CRLF and zero backend/private imports in new/modified backend/src modules', () => {
    const srcFiles = [
        '../src/knowledge/semantics/formationsV3/catalogW1Ext.js',
        '../src/knowledge/semantics/formationsV3/lifecycleEngine.js',
        '../src/knowledge/semantics/formationsV3/structure.js',
        '../src/knowledge/semantics/formationsV3/index.js',
        '../src/knowledge/v3Release/v3Execution.js',
    ];
    for (const rel of srcFiles) {
        const p = fileURLToPath(new URL(rel, import.meta.url));
        const raw = readFileSync(p);
        assert.equal(raw.includes(0x0d), false, `CRLF found in ${rel}`);
        const text = raw.toString('utf8');
        assert.equal(/backend\/private|\.\.\/private/.test(text), false, `private import found in ${rel}`);
    }
});
