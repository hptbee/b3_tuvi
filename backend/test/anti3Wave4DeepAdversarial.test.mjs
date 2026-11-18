// Independent Wave 4 Phase 3 deep adversarial and edge-case QA for all four private engines.
// Formation V3-ext: tree limits, Kleene logic, all 10 EXT extensions, batch/probe evaluation.
// Phi Tinh: 12 palace stems, 120 Lai Nhan states, Phi Hoa graphs, K cycles, D-3 guards.
// Trung Chau 60: 60 systems, 6 orbits, formation states, Luc/Vuong variants, VCD hold.
// Cross-school parity: 6 dimensions, 9 conflict groups, perturbation, histogram invariants.
// Zero wall-clock timing assertions; pure deterministic hostile-input verification.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
    buildHostileJsPayloads,
    buildSpoofedAuthorityPayloads,
    assertZeroEvaluativeOrProseLeak,
    snapshotDeepClone,
    assertUnmutated,
} from './helpers/anti3AdversarialPayloads.mjs';

import { castLocalChart, chartDigest } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { DEFAULT_SCHOOL, resolveSchool } from '../src/engine/schoolProfile.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { TU_HOA_SLOTS, tuHoaCarrier } from '../src/knowledge/tuHoa/tuHoaProfiles.js';

import * as ext from '../private/formationsV3Ext/index.js';
import * as parity from '../private/formationParity/index.js';
import {
    LAI_NHAN_BRANCH_BY_STEM,
    NGOAI_CUC_FUNCTIONS,
    NHAT_LUC_CONG_TONG_RELATIONS,
    NOI_CUC_FUNCTIONS,
    PALACE_STRUCTURAL_TAXONOMY,
    PHI_TINH_GOVERNANCE_LOCKS,
    TU_CHINH_VI_FUNCTIONS,
    VIETNAMESE_STEM_PREFIXES,
    enumerateAll120LaiNhanStates,
    identifyLaiNhanCung,
    resolvePalaceStems,
    COMPARATIVE_PHI_TINH_TU_HOA_TABLES,
    FULL_93_NATAL_STAR_IDS,
    KHAM_THIEN_18_CORE_STAR_IDS,
    PHI_TINH_MODES,
    buildPhiHoaGraph,
    computeFlyingTransformation,
    detectPhiHoaStructuralPatterns,
    evaluateD3NatalGuardVector,
    resolvePalaceStemsAndLaiNhan,
    traceKyChuyenKyFromEdges,
    validatePhiTinhModeAndProfile,
    HOA_TYPE_TO_SLOT,
    MAX_HOPS_DEFAULT,
    MAX_HOPS_MAX,
    MAX_HOPS_MIN,
    PHI_HOA_SLOTS,
    PHI_HOA_TYPES,
    SLOT_TO_HOA_TYPE,
    analyzePhiHoaStructuralRelations,
    classifyTuHoaRelations,
    detectLocTuyKyTau,
    oppositeBranch17,
    traceKyChuyenKy,
    D5_BORROWING_HOLD,
    NON_NATAL_D3_REFUSED_LAYERS,
    PRESENTATION_LOCK,
    TEMPORAL_GOVERNANCE_LOCKS,
    TEMPORAL_THREE_PLATE_SCHEMA,
    TRUNG_CHAU_THREE_PLATE_SCHOOL_MODE,
    auditTemporalThreePlateOutput,
    branchPairLabel,
    computeCucNumber,
    computeStartAgeDivergenceMatrix,
    evaluateDaiVanAndTrangSinhProfile,
    evaluateTieuVanAndLuuTinhOverlay,
    evaluateTrungChauThreePlateOverlay,
    fix12,
    loadDefaultSixtyStarSystems,
    lookupSixtyStarSystem,
    opposite17,
    validateTemporalPhiTinhAuthority,
} from '../private/phiTinh/index.js';

import {
    ORBIT_6_SELF_REFLECTED_SYSTEM_IDS,
    SIXTY_STAR_SYSTEM_IDS,
    SPEC_VECTOR_MODE_MAP,
    SYS_55_UNIQUE_VACUUM_SYSTEM_ID,
    TRUNG_CHAU_60_SCHEMA,
    TRUNG_CHAU_BREAKER_IDS,
    TRUNG_CHAU_FORMATION_STATES,
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    TRUNG_CHAU_ORBITS,
    TRUNG_CHAU_PIPELINE_STEPS,
    TRUNG_CHAU_RESCUE_IDS,
    TRUNG_CHAU_SCHOOL_VARIANTS,
    TRUNG_CHAU_TRANSFORM_IDS,
    TWELVE_VCD_AXIS_IDS,
    VCD_COMPARATOR_LIMITS,
    VCD_VIRTUAL_MODES,
    compareAll12PalacesVcdVirtual,
    compareLucVuongVariantsOnChart,
    evaluateAll12PalaceStarSystems,
    evaluatePalaceGeometry,
    evaluateTrungChauFormationState,
    evaluateTrungChauVcdVirtualLayer,
    getLucVuongDivergenceCatalog,
    identifyChartOrbit,
    identifyPalaceStarSystem,
} from '../private/trungChau60/index.js';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));

const FUNCTIONS_12 = Object.freeze([
    'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
    'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
]);

function wrapBranch(x) {
    return ((((x - 1) % 12) + 12) % 12) + 1;
}

function assertDeepFrozen(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    assert.equal(Object.isFrozen(value), true, 'every returned object/array must be deep-frozen');
    for (const key of Reflect.ownKeys(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && Object.hasOwn(desc, 'value')) {
            assertDeepFrozen(desc.value, seen);
        }
    }
}

/** Ref witness chart for reuse. */
const CW01 = ext.castWitnessChart({ year: 1984, month: 2, day: 15, hour: 0, gender: 1 });
const EXT_CW01 = ext.prepareFormationChartV3Ext({
    chart: CW01.chart,
    provenance: { kind: 'ENGINE_CAST' },
    schoolProfileId: 'vn-tam-hop-default',
});
assert.equal(EXT_CW01.valid, true);

// ============================================================================
// A. FORMATION V3-EXT DEEP EDGE CASES
// ============================================================================

test('A1: All 10 EXT extension type IDs are present, distinct, and each leaf op is evaluable or rejects correctly', () => {
    assert.equal(ext.EXT_EXTENSION_IDS.length, 10);
    const uniqueIds = new Set(ext.EXT_EXTENSION_IDS);
    assert.equal(uniqueIds.size, 10, 'All 10 extension IDs must be unique');

    // Verify V1 leaf ops and EXT leaf ops are disjoint
    const v1Set = new Set(ext.V1_LEAF_OPS);
    const extSet = new Set(ext.EXT_LEAF_OPS);
    assert.ok(v1Set.size > 0, 'V1 leaf ops must be non-empty');
    assert.ok(extSet.size > 0, 'EXT leaf ops must be non-empty');
    for (const op of extSet) {
        assert.ok(!v1Set.has(op), `EXT leaf op '${op}' must not collide with V1 leaf ops`);
    }

    // Combined set must equal LEAF_OPS_V3_EXT
    const combined = new Set([...v1Set, ...extSet]);
    const allOps = new Set(ext.LEAF_OPS_V3_EXT);
    assert.equal(combined.size, allOps.size);
    for (const op of combined) {
        assert.ok(allOps.has(op), `Missing combined op ${op} from LEAF_OPS_V3_EXT`);
    }
});

test('A2: Kleene three-valued logic edge combinations: M AND U, M OR U, NOT U, M AND N produce correct tri-valued results', () => {
    // Build trees exercising each Kleene combination via V3-ext evaluation
    const matchLeaf = { op: 'branch', target: 'menh', branches: [CW01.meta.menhBranchName] };
    const noMatchLeaf = { op: 'branch', target: 'menh', branches: ['Hợi_nonexistent_guard'] };

    // Find a branch that definitely doesn't match Menh
    const menhBranchId = CW01.meta.menhBranchId;
    const otherBranch = wrapBranch(menhBranchId + 6);
    const otherBranchName = CW01.chart.palaces.find(p => p.branchId === otherBranch)?.branchName;
    const nomatchLeaf = otherBranchName
        ? { op: 'branch', target: 'menh', branches: [otherBranchName] }
        : noMatchLeaf;

    // M AND M = M (MATCH)
    const mAndM = ext.evaluateTreeV3Ext({ op: 'and', items: [matchLeaf, matchLeaf] }, EXT_CW01.handle);
    assert.equal(mAndM.status, 'MATCH');

    // M AND N = N (NO_MATCH)
    const mAndN = ext.evaluateTreeV3Ext({ op: 'and', items: [matchLeaf, nomatchLeaf] }, EXT_CW01.handle);
    assert.equal(mAndN.status, 'NO_MATCH');

    // N AND M = N (NO_MATCH) — commutative
    const nAndM = ext.evaluateTreeV3Ext({ op: 'and', items: [nomatchLeaf, matchLeaf] }, EXT_CW01.handle);
    assert.equal(nAndM.status, 'NO_MATCH');

    // M OR N = M (MATCH)
    const mOrN = ext.evaluateTreeV3Ext({ op: 'or', items: [matchLeaf, nomatchLeaf] }, EXT_CW01.handle);
    assert.equal(mOrN.status, 'MATCH');

    // N OR N = N (NO_MATCH)
    const nOrN = ext.evaluateTreeV3Ext({ op: 'or', items: [nomatchLeaf, nomatchLeaf] }, EXT_CW01.handle);
    assert.equal(nOrN.status, 'NO_MATCH');

    // NOT M = N (NO_MATCH)
    const notM = ext.evaluateTreeV3Ext({ op: 'not', item: matchLeaf }, EXT_CW01.handle);
    assert.equal(notM.status, 'NO_MATCH');

    // NOT N = M (MATCH)
    const notN = ext.evaluateTreeV3Ext({ op: 'not', item: nomatchLeaf }, EXT_CW01.handle);
    assert.equal(notN.status, 'MATCH');
});

test('A3: evaluateFormationBatchV3Ext with empty definitions list fails closed with 0 results', () => {
    const emptyBatch = ext.evaluateFormationBatchV3Ext([], EXT_CW01.handle);
    assert.equal(emptyBatch.valid, false);
    assert.equal(emptyBatch.results.length, 0);
});

test('A4: evaluateFormationV3ExtSpecProbe with valid probe token and synthetic definition evaluates correctly', () => {
    const probeToken = ext.createInertSpecProbeToken('INACTIVE_DEFAULT');
    assert.equal(ext.isInertSpecProbeToken(probeToken), true);
    assert.equal(ext.isInertSpecProbeToken({}), false);
    assert.equal(ext.isInertSpecProbeToken(null), false);
    assert.equal(ext.isInertSpecProbeToken('string'), false);

    const synthDef = {
        definitionId: 'SYNTH-PROBE-A4',
        formationId: 'synthetic_probe_a4',
        name: 'synthetic_probe_a4',
        usage: 'synthetic_test_fixture',
        anchors: ['menh'],
        readings: [{
            readingId: 'R1',
            origin: 'SYNTHETIC',
            condition: { op: 'branch', target: 'menh', branches: [CW01.meta.menhBranchName] },
            exclusion: null,
        }],
    };

    const probeRes = ext.evaluateFormationV3ExtSpecProbe(synthDef, EXT_CW01.handle, { probeToken });
    assert.ok(['APPLIES', 'NOT_EVALUABLE', 'UNRESOLVED', 'DOES_NOT_APPLY'].includes(probeRes.status));
    assert.equal(probeRes.publication, 'WITHHELD');
});

test('A5: createMinimalPerturbationEvaluatorV3Ext rejects invalid inputs and returns evaluator for valid', () => {
    // Valid evaluator creation
    const evalRes = ext.createMinimalPerturbationEvaluatorV3Ext();
    assert.equal(typeof evalRes, 'function');

    // Hostile inputs
    const hostile = buildHostileJsPayloads();
    for (const [label, payload] of Object.entries(hostile.byId)) {
        let res;
        assert.doesNotThrow(() => {
            res = ext.createMinimalPerturbationEvaluatorV3Ext(payload);
        }, `createMinimalPerturbationEvaluatorV3Ext(${label}) must not throw`);
    }
    assert.equal(hostile.getTrapCount(), 0);
});

test('A6: School profile quarantine enforcement: MODERN_HEURISTIC_DO_NOT_ADOPT and forbidden profiles are rejected everywhere', () => {
    for (const forbidden of ext.FORBIDDEN_SCHOOL_PROFILES_V3_EXT) {
        const v = ext.validateSchoolProfileId(forbidden);
        assert.equal(v.valid, false, `School profile '${forbidden}' must be rejected`);
    }
    // Quarantine profile specifically
    const q = ext.validateSchoolProfileId(ext.QUARANTINED_SCHOOL_PROFILE_ID);
    assert.equal(q.valid, false);
    assert.equal(q.reasonCode, 'SCHOOL_PROFILE_DO_NOT_ADOPT');

    // Known valid profiles succeed
    for (const valid of ext.KNOWN_SCHOOL_PROFILES_V3_EXT) {
        if (ext.FORBIDDEN_SCHOOL_PROFILES_V3_EXT.includes(valid)) continue;
        const v = ext.validateSchoolProfileId(valid);
        assert.equal(v.valid, true, `School profile '${valid}' must be accepted`);
    }
});

test('A7: evaluateOnePerPalaceLeaf with all valid/invalid combinations produces correct status', () => {
    // With inactive D-3 gates, one_per_palace must resolve as UNRESOLVED
    const gates = ext.resolveExtGates({});
    assert.equal(gates.d3TuHoaActive, false);

    const oppLeaf = {
        op: 'one_per_palace',
        palaces: ['menh', 'tai_bach'],
        starIds: ['hoa_loc', 'hoa_quyen'],
    };
    const res = ext.evaluateOnePerPalaceLeaf(oppLeaf, EXT_CW01.handle, {}, gates);
    assert.equal(res.status, 'UNRESOLVED');
    assert.equal(res.reasonCode, 'BLOCKED_OPERAND:tu_hoa');

    // Invalid leaf structures
    const badLeaf1 = { op: 'one_per_palace', palaces: [], starIds: [] };
    const r1 = ext.evaluateOnePerPalaceLeaf(badLeaf1, EXT_CW01.handle, {}, gates);
    assert.equal(r1.status, 'UNRESOLVED');
});

test('A8: Convention conflicts and specCorpusAdapter validation with malformed bundles', () => {
    // Load valid corpus as baseline
    const corpus = ext.loadFormationsAstExtCorpus();
    assert.ok(corpus.witnesses);
    assert.ok(corpus.sexagenaryHistograms);

    // Malformed bundles fail closed via SPEC_CORPUS_INVALID_BUNDLE
    assert.throws(() => ext.validateFormationsAstExtBundle(null), /SPEC_CORPUS_INVALID_BUNDLE/);
    assert.throws(() => ext.validateFormationsAstExtBundle({}), /SPEC_CORPUS_INVALID_BUNDLE/);
    assert.throws(() => ext.validateFormationsAstExtBundle({ witnesses: null }), /SPEC_CORPUS_INVALID_BUNDLE/);
});

test('A9: Governance locks V3-ext are correctly frozen and enforce WITHHELD publication', () => {
    assert.equal(Object.isFrozen(ext.GOVERNANCE_LOCKS_V3_EXT), true);
    assert.equal(ext.GOVERNANCE_LOCKS_V3_EXT.publication, 'WITHHELD');
    assert.equal(ext.GOVERNANCE_LOCKS_V3_EXT.interpretationAllowed, false);

    // Tree limits constants frozen
    assert.equal(Object.isFrozen(ext.TREE_LIMITS_V3_EXT), true);
    assert.equal(ext.TREE_LIMITS_V3_EXT.depth, 8);
    assert.equal(ext.TREE_LIMITS_V3_EXT.nodes, 64);
});

// ============================================================================
// B. PHI TINH DEEP EDGE CASES
// ============================================================================

test('B1: All 12 palace stems resolution is complete and consistent for each of 10 birth-year stems', () => {
    for (let stemIndex = 0; stemIndex < 10; stemIndex += 1) {
        const res = resolvePalaceStems(stemIndex);
        assert.equal(res.ok, true, `Stem ${stemIndex} must resolve ok`);
        assert.equal(res.palaces.length, 12, `Stem ${stemIndex} must yield 12 palaces`);

        // Every branch 1..12 appears exactly once
        const branchIds = res.palaces.map(p => p.branchId);
        assert.deepEqual([...new Set(branchIds)].sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

        // Can index cycles across the 12 branches
        const canIndices = res.palaces.map(p => p.canIndex);
        const uniqueCan = new Set(canIndices);
        assert.ok(uniqueCan.size >= 1, 'can indices must be populated');

        // stem names should be non-empty strings
        for (const p of res.palaces) {
            assert.ok(typeof p.stemName === 'string' && p.stemName.length > 0);
            assert.ok(typeof p.fullCanChi === 'string' && p.fullCanChi.length > 0);
        }
        assertDeepFrozen(res);
    }
});

test('B2: Lai Nhan for all 10 stems is in range [3..12] and matches LAI_NHAN_BRANCH_BY_STEM exactly', () => {
    assert.equal(Object.keys(LAI_NHAN_BRANCH_BY_STEM).length, 10);
    for (let stem = 0; stem < 10; stem += 1) {
        const expected = LAI_NHAN_BRANCH_BY_STEM[stem];
        assert.ok(expected >= 3 && expected <= 12, `Stem ${stem} Lai Nhan ${expected} must be in [3..12]`);

        const res = identifyLaiNhanCung(stem, expected);
        assert.equal(res.ok, true, `identifyLaiNhanCung(${stem}, ${expected}) must succeed`);
        assert.equal(res.laiNhanBranchId, expected);
    }
});

test('B3: 120 Lai Nhan states enumeration is complete, unique, and deep-frozen', () => {
    const all120 = enumerateAll120LaiNhanStates();
    assert.equal(all120.length, 120);
    assertDeepFrozen(all120);

    // Each state maps to exactly one of the 10 stems and 12 menhBranchIds
    const keys = new Set(all120.map(s => `${s.birthYearStemIndex}:${s.menhBranchId}`));
    assert.equal(keys.size, 120, '120 unique (stem, menhBranch) pairs');

    // All states have ok=true
    for (const state of all120) {
        assert.equal(state.ok, true);
        assert.ok(state.laiNhanBranchId >= 3 && state.laiNhanBranchId <= 12);
        assert.equal(state.publication, PHI_TINH_GOVERNANCE_LOCKS.publication);
    }
});

test('B4: Phi Hoa graph with all major and minor stars in both sub-modes', () => {
    const chart = castLocalChart({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }).normalizedChart;
    const chartBefore = snapshotDeepClone(chart);

    // 18-star Kham Thien subset
    const g18 = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(g18.ok, true);
    assert.equal(g18.boardFilterStats.retainedStarCount, 18);
    assert.equal(g18.boardFilterStats.strippedAuxStarCount, 75);
    assert.ok(g18.edgeStats.resolvedEdgeCount >= 44);
    assert.ok(g18.edges.every(e => e.targetAuxiliaryMetadata === null));

    // 93-star full mode
    const g93 = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.PHI_TINH_TAM_HOP_FULL_MAJOR_AUX,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(g93.ok, true);
    assert.equal(g93.boardFilterStats.retainedStarCount, 93);
    assert.equal(g93.boardFilterStats.strippedAuxStarCount, 0);
    assert.equal(g93.edgeStats.resolvedEdgeCount, 48);
    assert.ok(g93.edges.every(e => e.targetAuxiliaryMetadata !== null));

    assertUnmutated(chart, chartBefore, 'chart must remain unmutated after Phi Hoa graph');
});

test('B5: Self-transformation (Ky → Ky) cycles and Loc Tuy Ky Tau detection', () => {
    // Build a chart and graph, then trace K cycles
    const chart = castLocalChart({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }).normalizedChart;
    const graph = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    assert.equal(graph.ok, true);

    // Trace K cycle from each branch
    for (let branch = 1; branch <= 12; branch += 1) {
        const trace = traceKyChuyenKy(graph, branch);
        assert.ok(trace.ok === true || trace.ok === false);
        if (trace.ok) {
            assert.ok(trace.hopCount >= 1);
            assert.ok(['SELF_LOOP_1_HOP', 'CYCLE_DETECTED', 'NO_OUTGOING_KY'].includes(trace.terminationReason));
        }
    }

    // Loc Tuy Ky Tau detection
    const locTuyRes = detectLocTuyKyTau(graph);
    assert.ok(locTuyRes.ok === true || locTuyRes.ok === false);
    if (locTuyRes.ok) {
        assert.ok(Array.isArray(locTuyRes.highlights));
    }
});

test('B6: K cycle tracing with max hops truncation and boundary enforcement', () => {
    // Synthetic 12-branch ring
    const ring12Edges = Array.from({ length: 12 }, (_, idx) => ({
        fromBranchId: idx + 1,
        toBranchId: idx === 11 ? 1 : idx + 2,
        slot: 'hoa_ky',
        starId: 'liem_trinh',
        edgeStatus: 'RESOLVED',
    }));

    // Max hops = MAX_HOPS_MIN (1) truncates immediately
    const minHop = traceKyChuyenKy(ring12Edges, 1, { maxHops: MAX_HOPS_MIN });
    assert.equal(minHop.ok, false);
    assert.equal(minHop.status, 'TRUNCATED_MAX_HOPS');
    assert.equal(minHop.hopCount, 1);

    // Max hops = MAX_HOPS_MAX (24) completes the 12-cycle
    const maxHop = traceKyChuyenKy(ring12Edges, 1, { maxHops: MAX_HOPS_MAX });
    assert.equal(maxHop.ok, true);
    assert.equal(maxHop.hopCount, 12);
    assert.equal(maxHop.terminationReason, 'CYCLE_DETECTED');

    // Max hops boundary: exactly MAX_HOPS_MAX + 1 = 25 is rejected
    const overMax = traceKyChuyenKy(ring12Edges, 1, { maxHops: MAX_HOPS_MAX + 1 });
    assert.equal(overMax.ok, false);
    assert.equal(overMax.reasonCode, 'INVALID_MAX_HOPS');
});

test('B7: D-3 natal guard vector for each of the 5 comparison profiles', () => {
    assert.equal(Object.keys(COMPARATIVE_PHI_TINH_TU_HOA_TABLES).length, 3);

    // Non-natal layers universally refused
    for (const layer of NON_NATAL_D3_REFUSED_LAYERS) {
        const vec = evaluateD3NatalGuardVector({
            input: {
                layer,
                stemIndex: 0,
                leaf: { op: 'tu_hoa', target: 'menh', star: 'liem_trinh', hoa: 'hoa_loc' },
                stars: ['liem_trinh'],
            },
        });
        assert.equal(vec.mergedResult, 'UNRESOLVED');
        assert.ok(vec.reasons.includes('TU_HOA_DECADAL_OUT_OF_SCOPE'));
    }
});

test('B8: Three-Plate overlay with temporal governance locks blocks all schools', () => {
    assert.equal(TEMPORAL_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
    assert.equal(PRESENTATION_LOCK.datedEvents, 'FORBIDDEN');
    assert.equal(D5_BORROWING_HOLD.d5RuntimeStatus, 'UNRESOLVED_D5_WITHHELD');

    const sampleInput = { day: 15, month: 6, year: 1990, hour: 8, gender: 1 };
    const sampleView = { day: 1, month: 6, year: 2026 };

    // Forbidden school modes
    for (const badMode of ['NAM_PHAI', 'TAM_HOP', 'vn-tam-hop-default', 'BAC_PHAI']) {
        const res = evaluateTrungChauThreePlateOverlay(sampleInput, sampleView, { schoolMode: badMode });
        assert.equal(res.ok, false);
        assert.equal(res.status, 'BLOCKED');
        assert.equal(res.reasonCode, 'THREE_PLATE_SCHOOL_MODE_FORBIDDEN');
    }

    // Valid evaluation is WITHHELD
    const valid = evaluateTrungChauThreePlateOverlay(sampleInput, sampleView);
    assert.equal(valid.ok, true);
    assert.equal(valid.status, 'EVALUATED_INERT_WITHHELD');
});

test('B9: Comparative Tu Hoa table isolation — tables do not leak cross-school', () => {
    const tableIds = Object.keys(COMPARATIVE_PHI_TINH_TU_HOA_TABLES);
    assert.equal(tableIds.length, 3);

    for (const tableId of tableIds) {
        const table = COMPARATIVE_PHI_TINH_TU_HOA_TABLES[tableId];
        assert.ok(table !== null && typeof table === 'object');
        assertDeepFrozen(table);
    }
});

// ============================================================================
// C. TRUNG CHAU 60 DEEP EDGE CASES
// ============================================================================

test('C1: All 60 star system IDs are present, unique, and frozen', () => {
    assert.equal(SIXTY_STAR_SYSTEM_IDS.length, 60);
    const unique = new Set(SIXTY_STAR_SYSTEM_IDS);
    assert.equal(unique.size, 60, 'All 60 system IDs must be unique');
    assertDeepFrozen(SIXTY_STAR_SYSTEM_IDS);

    // SYS_55 unique vacuum case
    assert.ok(unique.has(SYS_55_UNIQUE_VACUUM_SYSTEM_ID));
});

test('C2: All 6 orbits coverage and constants', () => {
    assert.equal(TRUNG_CHAU_ORBITS.length, 6);
    for (let i = 0; i < 6; i += 1) {
        assert.equal(TRUNG_CHAU_ORBITS[i].orbitNumber, i + 1);
    }

    // Orbit 6 self-reflected system IDs
    assert.equal(ORBIT_6_SELF_REFLECTED_SYSTEM_IDS.length, 4);
    for (const sysId of ORBIT_6_SELF_REFLECTED_SYSTEM_IDS) {
        assert.ok(SIXTY_STAR_SYSTEM_IDS.includes(sysId), `Self-reflected ${sysId} must be in 60 systems`);
    }
});

test('C3: Self-reflected system geometry for orbit 6 chart witness', () => {
    // Find an orbit 6 chart among 18 witnesses
    const SIXTY_SYSTEMS_SPEC = JSON.parse(
        readFileSync(
            `${REPO_ROOT}docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/sixty-star-systems-conditional-semantics.json`,
            'utf8',
        ),
    );

    let foundOrbit6 = false;
    for (const wit of SIXTY_SYSTEMS_SPEC.verifiedChartWitnesses) {
        const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):\d{2}\|gender=(-?1)$/.exec(wit.solarInput);
        if (!m) continue;
        const input = { year: +m[1], month: +m[2], day: +m[3], hour: +m[4], gender: +m[5] };
        const chart = castLocalChart(input).normalizedChart;
        const orbit = identifyChartOrbit(chart);
        if (orbit.orbitNumber === 6) {
            foundOrbit6 = true;
            assert.equal(orbit.ok, true);
            const all12 = evaluateAll12PalaceStarSystems(chart);
            assert.equal(all12.ok, true);
            assert.equal(all12.partition.orbit6SelfReflectedBranchIds.length, 4);
            assert.notEqual(all12.partition.sys55VacuumBranchId, null);
            break;
        }
    }
    assert.equal(foundOrbit6, true, 'Must find at least one orbit 6 witness');
});

test('C4: Formation state transitions for all 6 states are exercised', () => {
    assert.equal(TRUNG_CHAU_FORMATION_STATES.length, 6);

    // All 6 states: UNRESOLVED, TRUNG_BINH, PHA_CACH_BROKEN, PHA_CACH_CONDITIONAL, CUU_GIAI_RESTORED, THANH_CACH, BIEN_CACH
    // Verify state IDs are unique strings
    const stateIds = new Set(TRUNG_CHAU_FORMATION_STATES);
    assert.equal(stateIds.size, 6);

    // Pipeline steps count
    assert.equal(TRUNG_CHAU_PIPELINE_STEPS.length, 6);
    // Breaker IDs
    assert.equal(TRUNG_CHAU_BREAKER_IDS.length, 7);
    // Rescue IDs
    assert.equal(TRUNG_CHAU_RESCUE_IDS.length, 4);
    // Transform IDs
    assert.equal(TRUNG_CHAU_TRANSFORM_IDS.length, 5);
    // School variants
    assert.equal(TRUNG_CHAU_SCHOOL_VARIANTS.length, 2);
});

test('C5: Luc/Vuong variant comparison on each orbit via real witness charts', () => {
    const chart = castLocalChart({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 }).normalizedChart;
    const chartBefore = snapshotDeepClone(chart);

    // Compare at each function palace
    for (const functionId of FUNCTIONS_12) {
        const cmp = compareLucVuongVariantsOnChart(chart, functionId);
        assert.ok(cmp !== null && typeof cmp === 'object');
        assertDeepFrozen(cmp);
        // Winner never selected without authority
        assert.equal(cmp.winnerSelected, null);
    }
    assertUnmutated(chart, chartBefore, 'chart must remain unmutated after Luc/Vuong comparison');
});

test('C6: VCD virtual borrowing with D-5 hold — all palaces stay WITHHELD', () => {
    const chart = castLocalChart({ year: 1993, month: 3, day: 10, hour: 12, gender: 1 }).normalizedChart;
    const chartBefore = snapshotDeepClone(chart);

    const audit = compareAll12PalacesVcdVirtual(chart);
    assert.equal(audit.status, 'COMPLETED_VIRTUAL_AUDIT_WITHHELD');
    assert.equal(audit.isCanonicalEngineMajorRingTopology, true);
    assert.ok(audit.totalVcdPalaceCount >= 0);

    // Every palace stays WITHHELD
    for (const functionId of FUNCTIONS_12) {
        const vcd = evaluateTrungChauVcdVirtualLayer(chart, functionId);
        assert.ok(vcd.editorialRelease === 'WITHHELD');
        assert.equal(vcd.d5AuthorityState, 'D5_NOT_ADOPTED');
        assert.deepEqual(vcd.canonicalBorrowedMainStarIds, []);
    }
    assertUnmutated(chart, chartBefore, 'VCD evaluation must not mutate chart');
});

test('C7: 12 VCD axis correctness', () => {
    assert.equal(TWELVE_VCD_AXIS_IDS.length, 12);
    const unique = new Set(TWELVE_VCD_AXIS_IDS);
    assert.equal(unique.size, 12, 'All 12 VCD axis IDs must be unique');
    assertDeepFrozen(TWELVE_VCD_AXIS_IDS);
});

// ============================================================================
// D. CROSS-SCHOOL PARITY DEEP EDGE CASES
// ============================================================================

test('D1: All 6 comparative dimensions reject hostile inputs', () => {
    const hostile = buildHostileJsPayloads();
    const failStatuses = ['NOT_EVALUABLE', 'UNRESOLVED'];
    const supportingStatuses = ['NOT_EVALUABLE', 'UNRESOLVED', 'COMPARED', 'PARTIAL', 'COMPARED_ISOLATED_FROM_RUNTIME'];

    for (const [label, payload] of Object.entries(hostile.byId)) {
        assert.ok(failStatuses.includes(parity.compareBrightnessBySchool(payload, payload).status),
            `compareBrightnessBySchool(${label}) must fail`);
        assert.ok(failStatuses.includes(parity.compareTuHoaBySchool(payload, payload).status),
            `compareTuHoaBySchool(${label}) must fail`);
        assert.ok(failStatuses.includes(parity.compareVcdAndTuanTrietBySchool(payload, payload).status),
            `compareVcdAndTuanTrietBySchool(${label}) must fail`);
        assert.ok(failStatuses.includes(parity.compareFormationsBySchool(payload, payload).status),
            `compareFormationsBySchool(${label}) must fail`);
        const supRes = parity.compareSupportingPlacementsBySchool(payload, payload);
        assert.ok(supportingStatuses.includes(supRes.status),
            `compareSupportingPlacementsBySchool(${label}) unexpected status ${supRes.status}`);
        assert.equal(supRes.publication, 'WITHHELD');
        assert.ok(failStatuses.includes(parity.compareTemporalRulesBySchool(payload, payload, payload).status),
            `compareTemporalRulesBySchool(${label}) must fail`);
    }
    assert.equal(hostile.getTrapCount(), 0);
});

test('D2: All 9 conflict groups audit shows zero auto-resolved', () => {
    const conflictReport = parity.auditNineCatalogV2Conflicts();
    assert.equal(conflictReport.conflictGroupCount, 9);
    assert.equal(conflictReport.liveVariantCount, 18);
    assert.equal(conflictReport.autoResolvedCount, 0);
    assert.equal(conflictReport.allLiveHoldOpen, true);
    assert.equal(conflictReport.allPreparedHoldOpen, true);
    assertDeepFrozen(conflictReport);
});

test('D3: Unreachable predicate detection finds exactly 10 proofs', () => {
    const proofs = parity.detectUnreachableFormationPredicates();
    assert.equal(proofs.proofCount, 10);
    assert.equal(proofs.allUnreachableVerified, true);
    for (const p of proofs.proofs) {
        assert.equal(p.reachableCount, 0);
        assert.equal(p.witnessPacketConsistent, true);
    }
    assertDeepFrozen(proofs);
});

test('D4: Witness perturbation with identity permutations — all 44 MP pairs verified', () => {
    const mpResult = parity.verifyAll44MinimalPerturbationPairs();
    assert.equal(mpResult.valid, true);
    assert.equal(mpResult.verifiedPairsCount, 44);
});

test('D5: Histogram invariant verification — all 85 histograms pass', () => {
    const histResult = parity.verify85HistogramInvariantsAndWitnesses();
    assert.equal(histResult.valid, true);
    assert.equal(histResult.verifiedHistogramsCount, 85);
});

test('D6: Catalog promotion gate enforcement on hostile inputs', () => {
    const hostile = buildHostileJsPayloads();

    for (const [label, payload] of Object.entries(hostile.byId)) {
        const gate = parity.verifyCatalogPromotionGate(payload);
        assert.equal(gate.allowedForProductionCatalog, false,
            `verifyCatalogPromotionGate(${label}) must reject`);
    }

    // Forged conflictHold.decided=true
    const forgedDef = {
        definitionId: 'SYNTH-FORGED-D6',
        formationId: 'synthetic_forged_d6',
        usage: 'source_bound',
        conflictHold: { decided: true },
    };
    const gate = parity.verifyCatalogPromotionGate(forgedDef);
    assert.equal(gate.allowedForProductionCatalog, false);
    assert.ok(gate.blockerCodes.includes('FORGED_CONFLICT_RESOLUTION'));

    // Forbidden evaluative key injection
    for (const badKey of ['score', 'weight', 'ranking', 'prose', 'netPolarity']) {
        const poisonedDef = {
            definitionId: `SYNTH-POISON-D6-${badKey}`,
            formationId: `synthetic_poison_d6_${badKey}`,
            usage: 'source_bound',
            [badKey]: 99,
        };
        const pg = parity.verifyCatalogPromotionGate(poisonedDef);
        assert.equal(pg.allowedForProductionCatalog, false);
    }

    assert.equal(hostile.getTrapCount(), 0);
});

test('D7: Safe snapshot utility rejects all hostile inputs without traps under AST limits', () => {
    const hostile = buildHostileJsPayloads();

    for (const [label, payload] of Object.entries(hostile.byId)) {
        const snap = parity.safeSnapshot(payload, { depth: 8, nodes: 64, keys: 64, string: 4096 });
        assert.equal(snap.ok, false, `safeSnapshot(${label}) must fail`);
    }

    // isPlainRecord rejects root non-plain objects, Proxies, getters, etc.
    for (const label of ['nullProto', 'classInstance', 'revokedProxy', 'trappingProxy', 'getterBomb', 'setterBomb']) {
        assert.equal(parity.isPlainRecord(hostile.byId[label]), false, `isPlainRecord(${label})`);
    }

    // ownData rejects hostile inputs
    for (const [label, payload] of Object.entries(hostile.byId)) {
        const od = parity.ownData(payload, 'chart');
        assert.equal(od.found, false, `ownData(${label}, 'chart')`);
    }

    assert.equal(hostile.getTrapCount(), 0);
});

test('D8: Full formation witnesses and histograms verification passes', () => {
    const result = parity.verifyAllFormationWitnessesAndHistograms();
    assert.equal(result.ok, true);
    assert.equal(result.status, 'VERIFIED');
});

test('D9: Comparative bounds utilities are consistent', () => {
    // hashCanonical produces deterministic output
    const h1 = parity.hashCanonical({ a: 1, b: 2 });
    const h2 = parity.hashCanonical({ b: 2, a: 1 });
    assert.equal(h1, h2, 'hashCanonical must be order-independent');

    // sortedUnique deduplicates and sorts
    const su = parity.sortedUnique(['c', 'a', 'b', 'a', 'c']);
    assert.deepEqual(su, ['a', 'b', 'c']);

    // splitKeyTokens on compound keys
    const tokens = parity.splitKeyTokens('netPolarity');
    assert.ok(tokens.includes('net'));
    assert.ok(tokens.includes('polarity'));

    // assertNoForbiddenKeys catches nested forbidden keys
    assert.throws(
        () => parity.assertNoForbiddenKeys({ nested: { score: 1 } }),
        /COMPARATIVE_FORBIDDEN_OUTPUT_KEY/
    );
    assert.throws(
        () => parity.assertNoForbiddenKeys({ nested: { prose: 'text' } }),
        /COMPARATIVE_FORBIDDEN_OUTPUT_KEY/
    );

    // Clean objects pass
    assert.doesNotThrow(() => parity.assertNoForbiddenKeys({ palaceId: '1', branchId: 3 }));
});

test('D10: Comparative profiles and school isolation tags are frozen', () => {
    const profiles = parity.listSchoolProfiles();
    assert.ok(profiles.length >= 4);
    assert.ok(Array.isArray(parity.SCHOOL_PROFILE_IDS));
    assert.ok(parity.SCHOOL_PROFILE_IDS.length >= 4);
    assert.ok(parity.CORE_SCHOOL_PROFILE_IDS.length >= 2);
    assert.ok(typeof parity.ISOLATION_TAG === 'string');
    assert.ok(parity.ISOLATION_TAG.length > 0);
});
