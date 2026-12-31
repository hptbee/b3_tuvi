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
import { P3_FORMATION_UNIT_IDS, tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { V3_COMMITTED_RELEASED_DIGESTS } from './fixtures/v3CommittedRelease.mjs';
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
import { prepSynthetic } from './fixtures/formationsV3Charts.mjs';
import { listCatalogStars } from '../src/engine/starCatalog.js';

const CATALOG_STAR_BY_ID = new Map(listCatalogStars().map((s) => [s.starId, s]));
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
    assert.equal(evaluateExtAstTree({ op: 'relative_offset_branch', target: 'menh', starIds: ['tu_vi'], offset: 0 }, WITNESS_1977).reasonCode, 'INVALID_OFFSET');
    assert.equal(evaluateExtAstTree({ op: 'relative_offset_branch', target: 'menh', starIds: ['thai_am'], offset: 1 }, WITNESS_1977).status, M);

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

test('Shared 9-state lifecycleEngine covers all 86 formations (75 shared + 2 split + 9 D-7) and enforces all invariants', () => {
    assert.equal(CANONICAL_FORMATION_LIFECYCLE_STATES.length, 9);
    assert.equal(SHARED_DECLARATIVE_PHASE_SPECS.length, 86);

    const coveredIds = new Set(SHARED_DECLARATIVE_PHASE_SPECS.map((s) => s.formationId));
    assert.equal(coveredIds.size, 86, 'all 86 declarative phase specs must have unique formationIds');
    for (const m of [...FORMATION_LIFECYCLE_METADATA_23, ...FORMATION_LIFECYCLE_METADATA_W1_7]) {
        assert.ok(coveredIds.has(m.combinationId), `missing declarative phase spec for ${m.combinationId}`);
    }
    for (const d of [
        ...TRUSTED_FORMATION_DEFINITIONS,
        ...FORMATION_DEFINITIONS_W1_PURE_7,
        ...FORMATION_DEFINITIONS_W1_EXT_33,
        ...TEMPORAL_D7_ISOLATED_FORMATIONS_9,
    ]) {
        assert.ok(coveredIds.has(d.formationId), `missing declarative phase spec for catalog entry ${d.formationId}`);
    }
    assert.ok(coveredIds.has('combo_41a') && coveredIds.has('combo_41b'), 'split combo_41a & combo_41b must both be covered');
    for (const excl of EXCLUDED_DEPRECATED_UNREACHABLE_FORMATIONS_7) {
        assert.equal(coveredIds.has(excl.formationId), false, `excluded formation ${excl.formationId} must not be in lifecycle specs`);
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
    const defaultMatched = exec(c, 'P3:formation:phu_bat_cung_chu:1', 'COMPUTED', { underDecision: true });
    assert.ok(defaultMatched && defaultMatched.result === 'APPLIES_UNDER_CONVENTION', 'expected P3:formation:phu_bat_cung_chu:1 to match on 1984-05-13 h=12');
    assert.ok(defaultMatched.formationAttachment.lifecycle, 'backward-compatible lifecycle metadata preserved');
    assert.equal(Object.hasOwn(defaultMatched.formationAttachment, 'dynamicLifecycle'), false, 'dynamicLifecycle omitted by default');

    const spoofedOpt = exec(c, 'P3:formation:phu_bat_cung_chu:1', 'COMPUTED', { underDecision: true, includeDynamicLifecycle: 'true' });
    assert.equal(Object.hasOwn(spoofedOpt.formationAttachment, 'dynamicLifecycle'), false, 'dynamicLifecycle requires strict boolean true');

    const matched = exec(c, 'P3:formation:phu_bat_cung_chu:1', 'COMPUTED', { underDecision: true, includeDynamicLifecycle: true });
    assert.ok(matched && matched.result === 'APPLIES_UNDER_CONVENTION', 'expected P3:formation:phu_bat_cung_chu:1 to match on 1984-05-13 h=12');
    assert.ok(matched.formationAttachment.lifecycle, 'backward-compatible lifecycle metadata preserved');
    assert.ok(matched.formationAttachment.dynamicLifecycle, 'dynamicLifecycle attached when opted in');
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

test('Phase 5D: extended AST contexts bind immutable chart identity, calendar hints, and per-call gates', () => {
    const a = castWitnessChart({ year: 1970, month: 1, day: 15, hour: 8, gender: 1 });
    const b = castWitnessChart({ year: 1970, month: 1, day: 15, hour: 10, gender: 1 });
    assert.equal(a.meta.menhBranchName, 'Dậu');
    assert.equal(b.meta.menhBranchName, 'Thân');
    const dau = { op: 'branch', target: 'menh', branches: ['Dậu'] };

    const aContext = resolveExtAstContext(a.handle);
    assert.equal(aContext.ok, true);
    assert.equal(evaluateExtAstTree(dau, a.handle, {}, aContext).status, M);
    assert.equal(evaluateExtAstTree(dau, b.handle).status, N);
    assert.deepEqual(evaluateExtAstTree(dau, b.handle, {}, aContext), evaluateExtAstTree(dau, b.handle));
    const rawContext = resolveExtAstContext(a.chart);
    assert.equal(evaluateExtAstTree(dau, a.chart, {}, rawContext).status, M);
    assert.deepEqual(evaluateExtAstTree(dau, b.chart, {}, rawContext), evaluateExtAstTree(dau, b.chart));
    assert.equal(evaluateExtAstTree(dau, b.chart, {}, rawContext).status, N);

    for (const key of ['lunarYearUncertain', 'calendarBoundaryUncertain']) {
        const uncertain = evaluateExtAstTree(dau, a.handle, { [key]: true }, aContext);
        assert.equal(uncertain.status, U);
        assert.equal(uncertain.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
        const blockedContext = resolveExtAstContext(a.handle, { [key]: true });
        assert.equal(blockedContext.ok, false);
        assert.equal(evaluateExtAstTree(dau, a.handle, {}, blockedContext).status, M);
    }
    const mutable = structuredClone(a.chart);
    const mutableContext = resolveExtAstContext(mutable);
    mutable.calendarBoundaryUncertain = true;
    const changed = evaluateExtAstTree(dau, mutable, {}, mutableContext);
    assert.equal(changed.status, U);
    assert.equal(changed.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    const witness = castWitnessChart({ year: 1974, month: 2, day: 15, hour: 12, gender: 1 });
    const marker = { op: 'marker', markers: ['tuan', 'triet'], target: 'menh', scope: 'target' };
    const open = { sp01MarkerActive: true };
    const markerContext = resolveExtAstContext(witness.handle, open);
    assert.equal(evaluateExtAstTree(marker, witness.handle, open, markerContext).status, M);
    const closedMarker = evaluateExtAstTree(marker, witness.handle, {}, markerContext);
    assert.equal(closedMarker.status, U);
    assert.equal(closedMarker.reasonCode, 'BLOCKED_OPERAND:marker');
    assert.equal(closedMarker.interpretationAllowed, false);

    let traps = 0;
    const getter = () => {
        traps += 1;
        throw new Error('unexpected AST context lookalike getter');
    };
    const lookalike = { get handle() { return getter(); }, get ok() { return getter(); } };
    const { proxy, revoke } = Proxy.revocable({}, {});
    revoke();
    for (const fake of [lookalike, proxy]) {
        assert.equal(evaluateExtAstTree(dau, b.handle, {}, fake).status, N);
    }
    const hostileChart = { get valid() { return getter(); }, get palaces() { return getter(); } };
    assert.equal(evaluateExtAstTree(dau, hostileChart, {}, aContext).status, U);
    const hostileOptions = { get lunarYearUncertain() { return getter(); } };
    assert.equal(evaluateExtAstTree(dau, a.handle, hostileOptions, aContext).reasonCode, 'INVALID_EVALUATION_OPTIONS');
    assert.equal(resolveExtAstContext(a.handle, hostileOptions).reasonCode, 'INVALID_EVALUATION_OPTIONS');
    assert.equal(traps, 0);
});

test('Phase 5D: extended AST boundary rejects visited malformed nodes without invoking accessors or proxies', () => {
    const prepared = prepareFormationChart({ chart: WITNESS_1977, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(prepared.valid, true);
    const handle = prepared.handle;
    const token = resolveExtAstContext(handle);
    const run = (node) => evaluateExtAstTree(node, handle, {}, token);
    const yes = { op: 'gender', allow: 'male' };
    const no = { op: 'gender', allow: 'female' };
    let traps = 0;
    function getter(object, key) {
        return Object.defineProperty(object, key, {
            enumerable: true,
            get() {
                traps += 1;
                throw new Error(`unexpected AST getter: ${key}`);
            },
        });
    }
    const { proxy: revokedNode, revoke: revokeNode } = Proxy.revocable({}, {});
    const { proxy: revokedArray, revoke: revokeArray } = Proxy.revocable([], {});
    revokeNode();
    revokeArray();
    const trackedProxy = new Proxy(yes, {
        get() { traps += 1; throw new Error('unexpected AST Proxy get'); },
        ownKeys() { traps += 1; throw new Error('unexpected AST Proxy keys'); },
        getOwnPropertyDescriptor() { traps += 1; throw new Error('unexpected AST Proxy descriptor'); },
    });

    for (const node of [
        getter({}, 'op'),
        revokedNode,
        { op: 'not', item: revokedNode },
        { op: 'or', items: [revokedNode, yes] },
        { op: 'and', items: revokedArray },
        { op: 'and', items: getter([yes], 0) },
        { op: 'not', item: trackedProxy },
        { op: 'branch', target: 'menh', branches: getter(['Dậu'], 0) },
        { op: 'stars_in_zone', target: 'menh', starIds: ['tu_vi'], at: getter({}, 'convention') },
        { op: 'branch', target: 'menh', branches: 1 },
    ]) {
        const result = run(node);
        assert.equal(result.status, U);
        assert.equal(result.reasonCode, 'INVALID_NODE');
        assert.equal(result.interpretationAllowed, false);
    }

    assert.equal(run({ op: 'or', items: [yes, revokedNode] }).status, M);
    assert.equal(run({ op: 'and', items: [no, getter({}, 'op')] }).status, N);
    const shared = { op: 'not', item: no };
    const dag = run({ op: 'and', items: [shared, shared] });
    assert.equal(dag.status, M);
    assert.deepEqual(dag.matched.map((fact) => fact.leafPath), ['$.items[0]', '$.items[1]']);
    const cycle = { op: 'not' };
    cycle.item = cycle;
    assert.equal(run(cycle).reasonCode, 'AST_LIMIT_EXCEEDED');
    assert.equal(traps, 0);
});

test('evalNode supports undefined_set (UNDEFINED_SOURCE_SET) and cluster (min starIds in zone)', () => {
    const undefRes = evaluateExtAstTree(
        { op: 'undefined_set', label: 'Sát tinh', evidenceRef: 'test:undef' },
        WITNESS_1977
    );
    assert.equal(undefRes.status, U);
    assert.equal(undefRes.reasonCode, 'UNDEFINED_SOURCE_SET');
    assert.equal(undefRes.blocked[0]?.operand, 'Sát tinh');

    const satSet = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh'];
    const clusterAst = { op: 'cluster', target: 'menh', starIds: satSet, at: 'tam_phuong_tu_chinh', min: 2, setRef: 'synthetic' };

    const hitHandle = prepSynthetic({ menh: 1, stars: { 5: { bad: ['Hỏa Tinh'] }, 7: { bad: ['Kình Dương'] } }, castStarIds: satSet }).prepared.handle;
    const hitRes = evaluateExtAstTree(clusterAst, hitHandle);
    assert.equal(hitRes.status, M);
    assert.equal(hitRes.count, 2);

    const missHandle = prepSynthetic({ menh: 1, stars: { 5: { bad: ['Hỏa Tinh'] }, 2: { bad: ['Kình Dương'] } }, castStarIds: satSet }).prepared.handle;
    assert.equal(evaluateExtAstTree(clusterAst, missHandle).status, N);

    const unknownHandle = prepSynthetic({ menh: 1, stars: { 5: { bad: ['Hỏa Tinh'] } } }).prepared.handle;
    const unkRes = evaluateExtAstTree(clusterAst, unknownHandle);
    assert.equal(unkRes.status, U);
    assert.equal(unkRes.reasonCode, 'STAR_PLACEMENT_MISSING');

    const convRes = evaluateExtAstTree({ ...clusterAst, at: { convention: 'CONV-HOI-HOP-ZONE' } }, hitHandle);
    assert.equal(convRes.status, U);
    assert.equal(convRes.reasonCode, 'UNAPPROVED_CONVENTION');

    const convMatched = evaluateExtAstTree(
        { ...clusterAst, at: { convention: 'CONV-HOI-HOP-ZONE' } },
        hitHandle,
        { conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' } }
    );
    assert.equal(convMatched.status, M);

    const invalidMin = evaluateExtAstTree({ ...clusterAst, min: 5 }, hitHandle);
    assert.equal(invalidMin.status, U);
    assert.equal(invalidMin.reasonCode, 'INVALID_LEAF');

    const tuHoaCluster = evaluateExtAstTree(
        { op: 'cluster', target: 'menh', starIds: ['hoa_loc', 'loc_ton'], at: 'tam_phuong_tu_chinh', min: 2, setRef: 'loc' },
        WITNESS_1977
    );
    assert.equal(tuHoaCluster.status, U);
    assert.equal(tuHoaCluster.reasonCode, 'BLOCKED_OPERAND:tu_hoa');
});

test('All 86 lifecycle specs evaluate deterministically across witness charts without UNKNOWN_OP, AST_LIMIT_EXCEEDED, or INVALID_LIFECYCLE_INPUT', () => {
    for (const chart of [WITNESS_1977, WITNESS_1984, WITNESS_1988]) {
        for (const spec of SHARED_DECLARATIVE_PHASE_SPECS) {
            const res = evaluateDynamicFormationLifecycle(spec.formationId, chart);
            assert.equal(res.found, true, spec.formationId);
            assert.equal(res.scoring, 'NONE', spec.formationId);
            assert.equal(res.netting, false, spec.formationId);
            assert.equal(res.precedence, 'NONE', spec.formationId);
            assert.equal(res.interpretationAllowed, false, spec.formationId);
            assert.equal(res.canonicalLifecycle.reasonCodes.includes('UNKNOWN_OP'), false, spec.formationId);
            assert.equal(res.canonicalLifecycle.reasonCodes.includes('AST_LIMIT_EXCEEDED'), false, spec.formationId);
            assert.equal(res.canonicalLifecycle.reasonCodes.includes('INVALID_LIFECYCLE_INPUT'), false, spec.formationId);
        }
    }
    for (const alias of ['FD-V05B', 'FD-V07B', 'FD-C60B', 'WF24-41A', 'WF24-41B']) {
        assert.equal(evaluateDynamicFormationLifecycle(alias, WITNESS_1977).found, true, `alias ${alias}`);
    }
});

test('Fixed flagship specs (combo_44, combo_41a, combo_46) and split combo_41b match canonical sources and real witness charts', () => {
    // 1. combo_44 aligns with W3-GATED-02-COMBO_44 / w1_tongyuan_D.txt:L40 (zero A3-SPEC-WM22-11 drift)
    const c44PosChart = castWitnessChart({ year: 1972, month: 6, day: 20, hour: 0, gender: 1 }).chart;
    const c44Closed = evaluateDynamicFormationLifecycle('combo_44', c44PosChart);
    assert.equal(c44Closed.canonicalLifecycle.axes.baseStructure.satisfied, true);
    assert.equal(c44Closed.canonicalLifecycle.axes.fullSatisfaction.status, U);
    assert.equal(c44Closed.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(c44Closed.canonicalLifecycle.reasonCodes.includes('BLOCKED_OPERAND:tu_hoa'));
    assert.ok(c44Closed.explainability.evidenceRefs.some((r) => r.includes('w1_tongyuan_D.txt:L40')));
    assert.equal(c44Closed.explainability.evidenceRefs.some((r) => r.includes('A3-SPEC-WM22-11')), false);

    const c44NearMiss = castWitnessChart({ year: 1970, month: 1, day: 5, hour: 8, gender: 1 }).chart;
    assert.equal(evaluateDynamicFormationLifecycle('combo_44', c44NearMiss).canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');

    // 2. combo_41a (Tứ Mộ + host-scoped Không/Kiếp & Hóa Kỵ + transform_duong_hoa_tumo; zero A3-SPEC-WM22-10 drift)
    const c41PosChart = castWitnessChart({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }).chart;
    const c41aPosClosed = evaluateDynamicFormationLifecycle('combo_41a', c41PosChart);
    assert.equal(c41aPosClosed.explainability.evidenceRefs.some((r) => r.includes('A3-SPEC-WM22-10')), false);
    assert.equal(c41aPosClosed.canonicalLifecycle.axes.baseStructure.satisfied, true);
    assert.equal(c41aPosClosed.canonicalLifecycle.axes.fullSatisfaction.satisfied, true);
    assert.ok(c41aPosClosed.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.equal(c41aPosClosed.canonicalLifecycle.axes.breaker.status, U); // D-3 inactive on hoa_ky
    assert.equal(c41aPosClosed.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');

    const c41aPosD3 = evaluateDynamicFormationLifecycle('combo_41a', c41PosChart, { d3TuHoaActive: true });
    assert.ok(c41aPosD3.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.ok(c41aPosD3.canonicalLifecycle.reasonCodes.includes('D3_NON_LOC_NOT_AUTHORIZED'));

    const c41BrkChart = castWitnessChart({ year: 1975, month: 9, day: 10, hour: 10, gender: 1 }).chart;
    const c41aBrk = evaluateDynamicFormationLifecycle('combo_41a', c41BrkChart);
    assert.equal(c41aBrk.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    assert.ok(c41aBrk.explainability.disruptingConditions.includes('combo_41a:breaker_host_scoped'));

    const duongHoaHostClean = perturbChart(c41PosChart, (c) => {
        for (const p of c.palaces) {
            p.stars = p.stars.filter((s) => s.starId !== 'dia_khong' && s.starId !== 'dia_kiep' && s.starId !== 'hoa_tinh');
            if (p.functionId === 'menh') p.stars.push({ starId: 'hoa_tinh', category: 'phu_tinh' });
            if (p.functionId === 'thien_di') {
                p.stars.push({ starId: 'dia_khong', category: 'phu_tinh' }, { starId: 'dia_kiep', category: 'phu_tinh' });
            }
        }
    });
    const c41aBien = evaluateDynamicFormationLifecycle('combo_41a', duongHoaHostClean);
    assert.equal(c41aBien.canonicalLifecycle.primaryLifecycleState, 'FORMATION_TRANSFORMED_BIEN_CACH');
    assert.ok(c41aBien.explainability.transformationConditions.includes('combo_41a:transform_duong_hoa_tumo'));

    // 3. combo_41b (Mã Đầu Đới Tiễn Ngọ variant) cleanly separated from combo_41a
    const c41bPosChart = castWitnessChart({ year: 1976, month: 5, day: 12, hour: 22, gender: 1 }).chart;
    assert.equal(evaluateDynamicFormationLifecycle('combo_41a', c41bPosChart).canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');
    assert.equal(evaluateDynamicFormationLifecycle('combo_41b', c41PosChart).canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');

    const c41bPosD3 = evaluateDynamicFormationLifecycle('combo_41b', c41bPosChart, { d3TuHoaActive: true });
    assert.ok(c41bPosD3.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.ok(c41bPosD3.canonicalLifecycle.reasonCodes.includes('D3_NON_LOC_NOT_AUTHORIZED'));

    const c41bBrkChart = castWitnessChart({ year: 1976, month: 5, day: 2, hour: 22, gender: 1 }).chart;
    const c41bBrkClosed = evaluateDynamicFormationLifecycle('combo_41b', c41bBrkChart);
    assert.ok(c41bBrkClosed.canonicalLifecycle.activeStates.includes('BASE_STRUCTURAL_PRESENT'));
    assert.ok(c41bBrkClosed.canonicalLifecycle.activeStates.includes('PARTIALLY_SATISFIED'));
    assert.equal(c41bBrkClosed.canonicalLifecycle.axes.breaker.status, U);

    // 4. combo_46 (co_host_any_palace + 12-palace Ngọ/Tuất+Kình/Đà breaker; zero A3-SPEC-WM22-12 drift)
    const c46Same = evaluateDynamicFormationLifecycle('combo_46', castWitnessChart({ year: 1971, month: 2, day: 15, hour: 12, gender: 1 }).chart);
    assert.equal(c46Same.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    assert.ok(c46Same.explainability.evidenceRefs.some((r) => r.includes('A3-W16-COMBO46-PARITY')));
    assert.equal(c46Same.explainability.evidenceRefs.some((r) => r.includes('A3-SPEC-WM22-12')), false);

    const c46Trine = evaluateDynamicFormationLifecycle('combo_46', castWitnessChart({ year: 1971, month: 8, day: 15, hour: 4, gender: 1 }).chart);
    assert.equal(c46Trine.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');

    const c46Outside = evaluateDynamicFormationLifecycle('combo_46', castWitnessChart({ year: 1970, month: 1, day: 5, hour: 12, gender: 1 }).chart);
    assert.equal(c46Outside.canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
});

test('All 13 capture_bound/unsourced_peer formations never produce FULLY_SATISFIED_THANH_CACH, and all 9 D-7 temporal formations fail closed', () => {
    const captureAndUnsourced = [
        { id: 'combo_08', reason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN', chart: prepSynthetic({ menh: 1, stars: { 1: { good: ['Thiên Lương'] }, 7: { major: ['Thái Dương'] } } }).prepared.handle },
        { id: 'combo_20', reason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN', chart: prepSynthetic({ menh: 9, stars: { 9: { major: ['Liêm Trinh'] } } }).prepared.handle },
        { id: 'combo_24', reason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN', chart: prepSynthetic({ menh: 2, stars: { 1: { bad: ['Kình Dương'] }, 3: { bad: ['Đà La'] } } }).prepared.handle },
        { id: 'combo_29', reason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN', chart: prepSynthetic({ menh: 3, stars: { 3: { major: ['Tham Lang'], bad: ['Đà La'] } } }).prepared.handle },
        { id: 'combo_39', reason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN', chart: prepSynthetic({ menh: 7, stars: { 7: { major: ['Thiên Lương'] } } }).prepared.handle },
        { id: 'combo_40', reason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN', chart: prepSynthetic({ menh: 1, stars: { 1: { major: ['Phá Quân'] } } }).prepared.handle },
        { id: 'combo_43', reason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN', chart: WITNESS_1977 },
        { id: 'combo_49', reason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN', chart: prepSynthetic({ menh: 1, stars: { 1: { major: ['Cự Môn'] } } }).prepared.handle },
        { id: 'combo_57', reason: 'UNSOURCED_PEER_NO_PRIMARY_SPAN', chart: prepSynthetic({ menh: 2, stars: { 1: { bad: ['Địa Không'] }, 3: { bad: ['Địa Kiếp'] } } }).prepared.handle },
        { id: 'combo_58', reason: 'UNSOURCED_PEER_NO_PRIMARY_SPAN', chart: prepSynthetic({ menh: 2, stars: { 1: { bad: ['Kình Dương'] }, 3: { bad: ['Đà La'] } } }).prepared.handle },
        { id: 'combo_60', reason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN', chart: prepSynthetic({ menh: 10, stars: { 10: { major: ['Cự Môn', 'Thiên Cơ'] } } }).prepared.handle },
        { id: 'combo_61', reason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN', chart: prepSynthetic({ menh: 1, stars: { 1: { major: ['Thái Âm'] } } }).prepared.handle },
        { id: 'combo_63', reason: 'CAPTURE_BOUND_NO_VERBATIM_SPAN', chart: prepSynthetic({ menh: 1, stars: { 2: { major: ['Tử Vi'] } }, castStarIds: ['tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh', 'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong', 'that_sat', 'pha_quan'] }).prepared.handle },
    ];
    for (const item of captureAndUnsourced) {
        const res = evaluateDynamicFormationLifecycle(item.id, item.chart);
        assert.equal(res.found, true, item.id);
        assert.equal(res.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'), false, `${item.id} must never reach THANH_CACH`);
        assert.equal(res.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED', item.id);
        assert.ok(res.canonicalLifecycle.reasonCodes.includes(item.reason), `${item.id} missing ${item.reason}`);
    }
    const nonMatchingHandle = prepSynthetic({ menh: 6, stars: {} }).prepared.handle;
    assert.equal(evaluateDynamicFormationLifecycle('combo_29', nonMatchingHandle).canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');
    assert.equal(evaluateDynamicFormationLifecycle('combo_40', nonMatchingHandle).canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');

    for (const t of TEMPORAL_D7_ISOLATED_FORMATIONS_9) {
        const res = evaluateDynamicFormationLifecycle(t.formationId, WITNESS_1977);
        assert.equal(res.found, true, t.formationId);
        assert.equal(res.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED', t.formationId);
        assert.ok(res.canonicalLifecycle.reasonCodes.includes('BLOCKED_OPERAND:temporal_limit'), t.formationId);
        assert.ok(res.canonicalLifecycle.axes.unresolved.blockingContracts.includes('MDC-D7/1'), t.formationId);
        assert.equal(res.explainability.authorizationStatus, 'GATED_MDC_D7', t.formationId);
    }
});

test('formation-master-inventory.v1.json reconciles 92 formations, 10 RELEASED, dingfu-03 WITHHELD, and valid locators/aliases', () => {
    const invPath = fileURLToPath(new URL('../../docs/engineering/release-preparation/formation-completion-2026-12/formation-master-inventory.v1.json', import.meta.url));
    const mdPath = fileURLToPath(new URL('../../docs/engineering/release-preparation/formation-completion-2026-12/FORMATION_MASTER_INVENTORY.md', import.meta.url));
    const relPath = fileURLToPath(new URL('../src/knowledge/v3Release/v3-release.v1.json', import.meta.url));
    const invRaw = readFileSync(invPath);
    const mdRaw = readFileSync(mdPath);
    assert.equal(invRaw.includes(0x0d), false, 'CRLF in formation-master-inventory.v1.json');
    assert.equal(mdRaw.includes(0x0d), false, 'CRLF in FORMATION_MASTER_INVENTORY.md');

    const inv = JSON.parse(invRaw.toString('utf8'));
    const rel = JSON.parse(readFileSync(relPath, 'utf8'));
    assert.equal(inv.formations.length, 92);
    assert.equal(new Set(inv.formations.map((e) => e.canonicalId)).size, 92);

    const releasedInInv = inv.formations.filter((e) => e.releaseStatus === 'RELEASED');
    assert.equal(releasedInInv.length, 10);
    const withheldInInv = inv.formations.filter((e) => e.releaseStatus === 'WITHHELD');
    assert.deepEqual(withheldInInv.map((e) => e.canonicalId), ['dingfu-03']);

    const v3P3 = rel.candidates
        .map((c) => ({ unitId: Buffer.from(c.candidateId.replace(/^v3u-/, ''), 'base64').toString('utf8'), publication: c.publication }))
        .filter((x) => x.unitId.startsWith('P3:'));
    assert.deepEqual(v3P3.map(x => x.unitId).sort(), [...P3_FORMATION_UNIT_IDS].sort());
    const liveReleased = v3P3.filter((x) => x.publication === 'released');
    // The prior 28 released units at 6b8387a0 were unchanged by Phase 12C (f87d22b4),
    // which registered and independently approved W3-W1-COMBO_58. Preserve that
    // historical subset while checking the one exact additional live release.
    const phase12c = 'P3:formation:kinh_da_giap_menh:1';
    assert.equal(liveReleased.filter(x => x.unitId !== phase12c).length, 28);
    assert.equal(liveReleased.length, 29);
    const candidate = rel.candidates.find(c => c.candidateId === tokenOf(phase12c));
    assert.equal(candidate.publication, 'released');
    assert.equal(candidate.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[tokenOf(phase12c)]);
    const ledgerPath = fileURLToPath(new URL('../../docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json', import.meta.url));
    const entry = JSON.parse(readFileSync(ledgerPath, 'utf8')).entries.find(e => e.starId === candidate.candidateId);
    assert.equal(entry.contentDigest, candidate.contentDigest);
    assert.equal(entry.aiVerification.at(-1).decision, 'approved');
    assert.equal(entry.aiVerification.at(-1).reviewedDigest, candidate.contentDigest);
    assert.deepEqual(v3P3.filter((x) => x.publication === 'withheld').map((x) => x.unitId), ['P3:formation:tai_loc_giap_ma:1']);

    const c55 = inv.formations.find((e) => e.canonicalId === 'combo_55');
    assert.equal(c55.releaseStatus, 'RELEASED');
    assert.equal(c55.evidenceQuality, 'T1_VERBATIM_SPAN_PINNED');
    assert.equal(c55.primarySourceLocator, 'docs/knowledge/passages/nhat-le-trung-thien/span.txt (phu-giai/70)');

    const d22 = inv.formations.find((e) => e.canonicalId === 'dinggui-22');
    assert.ok(d22.primarySourceLocator.includes('w1_tongyuan_E.txt:L198'));
    assert.equal(d22.primarySourceLocator.includes('w1_tongyuan_D.txt:L160'), false);

    for (const qId of ['combo_06', 'combo_09']) {
        assert.equal(inv.formations.find((e) => e.canonicalId === qId).lifecycleStatus.pha, 'SUPPORTED');
    }
    for (const def of FORMATION_DEFINITIONS_W1_EXT_33) {
        const e = inv.formations.find((x) => x.canonicalId === def.formationId);
        assert.ok(e && e.aliases.includes(def.definitionId), `missing alias ${def.definitionId} on ${def.formationId}`);
    }
    assert.ok(inv.reconciliation.astStatusNote.includes('86 declarative phase specs'));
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
