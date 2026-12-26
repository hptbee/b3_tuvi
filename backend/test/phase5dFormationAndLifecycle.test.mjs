// Phase 5D WS4 (Owner-Independent Formation Work) + WS5 (Complete Thành-Phá-Biến-Cứu Giải / NEON-P5C-07)
// Tests Scope-006 / 53 non-Wave-4 Bucket-C audit invariants, preserved holds/FD-P57/FD-P58/FREL-01,
// Phase 5C 12-formation lifecycle/metadata reconciliation, AST-lifecycle connectivity, and real-chart witnesses
// covering positive, negative, broken, rescued, transformed, conflicting, and unresolved cases.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
    ADDITIVE_MING_W1_PHASE_SPECS,
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    FORMATION_DEFINITIONS_W1_EXT_33,
    FORMATION_LIFECYCLE_METADATA_23,
    FORMATION_LIFECYCLE_METADATA_PHASE5C_12,
    FORMATION_LIFECYCLE_METADATA_W1_7,
    FORMATION_LIFECYCLE_SUMMARY_23,
    SHARED_DECLARATIVE_PHASE_SPECS,
    TRUSTED_FORMATION_DEFINITIONS,
    TRUSTED_FORMATION_RELATIONS,
    evaluateChartFormationLifecycles,
    evaluateDynamicFormationLifecycle,
    evaluateExtAstTree,
    getFormationLifecycleMetadata,
    getFormationLifecycleMetadataByDefinitionId,
    getPhase5cLifecycleMetadata,
    prepareFormationChart,
    publicFormationLifecycleFor,
} from '../src/knowledge/semantics/formationsV3/index.js';
import {
    FORMATION_READINESS_ROSTER,
    evaluateScope006FormationReadiness,
} from '../src/knowledge/semantics/formationsV3/scope006FormationReadiness.js';
import { SCOPE006_DEFINITION_PROFILES } from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {
    CONFLICT_VARIANT_B_PHASE_SPECS,
} from '../src/knowledge/semantics/formationsV3/lifecycleEngine.js';
import {
    CONFLICT_VARIANT_DECLARATIVE_PHASE_SPECS,
    DECLARATIVE_PHASE_CATALOG,
    evaluateAllDeclarativeLifecycles,
    evaluateFormationLifecycleDeclarative,
    getDeclarativePhaseSpec,
} from '../private/formationsV3Ext/declarativePhaseCatalog.js';
import { createInertSpecProbeToken } from '../private/formationsV3Ext/schemaAndAuthority.js';
import { castWitnessChart } from '../private/formationsV3Ext/index.js';
import { prepSynthetic } from './fixtures/formationsV3Charts.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));

const DEEP_SEMANTICS = JSON.parse(
    readFileSync(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/phase5c-domain-editorial-and-lifecycle/lifecycle-deep-semantics.v1.json'),
        'utf8',
    ),
);
const BUCKET_C_REASSESSMENT = JSON.parse(
    readFileSync(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/formation-completion-2026-12/bucket-c-reassessment.v1.json'),
        'utf8',
    ),
);

const PROBE_ALL_ACTIVE = createInertSpecProbeToken({
    d3TuHoaActive: true,
    d1BrightnessActive: true,
    sp01MarkerActive: true,
});

const SIM_SCOPE006_OPEN = Object.freeze({
    d3UnanimousLoc: true,
    d3AllTuHoa: true,
    d1Brightness: true,
    sp01Marker: true,
    ext01Than: true,
    ext07Direction: true,
    d2p8CompleteEvidence: true,
    d2p3AllowedReadings: true,
    d2Struct: true,
});

function collectAstTargets(node, targets = new Set()) {
    if (!node || typeof node !== 'object') return targets;
    if (typeof node.target === 'string') targets.add(node.target);
    if (Array.isArray(node.palaces)) node.palaces.forEach((p) => targets.add(p));
    if (Array.isArray(node.items)) node.items.forEach((child) => collectAstTargets(child, targets));
    if (node.item) collectAstTargets(node.item, targets);
    return targets;
}

test('WS4 Audit: Scope-006 15/14 split, closed holds, FD-P57/FD-P58/FREL-01, and 53 non-Wave-4 Bucket-C anchor parity', () => {
    // 1. Scope-006 roster invariants (29 = 3 Bucket-A + 21 Bucket-B + 5 Bucket-C Wave-4; 15 Cat-B / 14 Cat-C)
    assert.equal(FORMATION_READINESS_ROSTER.length, 29);
    const profiles = Object.values(SCOPE006_DEFINITION_PROFILES);
    const catB = profiles.filter((p) => p.category === 'CATEGORY_B_DELEGATED');
    const catC = profiles.filter((p) => p.category === 'CATEGORY_C_SUBSTANTIVE_OWNER');
    assert.equal(catB.length, 15);
    assert.equal(catC.length, 14);
    assert.equal(profiles.length, 29);

    // 2. FD-P57, FD-P58, FREL-01 and additive W3-W1-COMBO_57/58 preserved
    const fdP57 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-P57');
    const fdP58 = TRUSTED_FORMATION_DEFINITIONS.find((d) => d.definitionId === 'FD-P58');
    const frel01 = TRUSTED_FORMATION_RELATIONS.find((r) => r.relationId === 'FREL-01');
    assert.ok(fdP57 && fdP58 && frel01);
    assert.equal(FORMATION_DEFINITIONS_PHASE5B_MING_W1.length, 2);
    assert.deepEqual(
        FORMATION_DEFINITIONS_PHASE5B_MING_W1.map((d) => d.definitionId),
        ['W3-W1-COMBO_57', 'W3-W1-COMBO_58'],
    );
    assert.equal(ADDITIVE_MING_W1_PHASE_SPECS.length, 2);
    assert.equal(SHARED_DECLARATIVE_PHASE_SPECS.length, 86);

    // 3. Scope-006 remains closed/INERT by default and holds dinggui-08 (CW-62), dingfu-03, combo_19
    const c19Chart = castWitnessChart({ year: 1980, month: 2, day: 20, hour: 0, gender: 1 }).chart;
    const c19Closed = evaluateScope006FormationReadiness('combo_19', c19Chart);
    assert.equal(c19Closed.ok, true);
    assert.equal(c19Closed.scope005PublicServingAllowed, false);
    assert.equal(c19Closed.publication, 'WITHHELD');
    assert.equal(c19Closed.interpretationAllowed, false);
    assert.equal(c19Closed.structuralStatus, 'UNRESOLVED');
    assert.ok(c19Closed.reasonCodes.includes('SOURCE_EVIDENCE_INCOMPLETE'));

    const df03Closed = evaluateScope006FormationReadiness('dingfu-03', c19Chart);
    assert.equal(df03Closed.scope005PublicServingAllowed, false);
    assert.ok(['UNRESOLVED', 'DOES_NOT_APPLY'].includes(df03Closed.structuralStatus));

    // dinggui-08 keeps CW-62 hold even under simulated open gates without Owner direction ruling
    const dg08Chart = castWitnessChart({ year: 1970, month: 1, day: 5, hour: 8, gender: 1 }).chart;
    const dg08Sim = evaluateScope006FormationReadiness('dinggui-08', dg08Chart, {
        simulatedScope006Gates: SIM_SCOPE006_OPEN,
    });
    assert.ok(['UNRESOLVED', 'DOES_NOT_APPLY'].includes(dg08Sim.structuralStatus));
    if (dg08Sim.structuralStatus === 'UNRESOLVED') {
        assert.ok(dg08Sim.reasonCodes.includes('CW62_OWNER_ADJUDICATION_REQUIRED'));
    }

    // 4. Audit all 53 non-Wave-4 Bucket-C entries from bucket-c-reassessment.v1.json
    const all58 = BUCKET_C_REASSESSMENT.categories.flatMap((c) => {
        const arr = Object.values(c).find((v) => Array.isArray(v)) ?? [];
        return arr;
    });
    assert.equal(all58.length, 58);
    const wave4 = new Set(['combo_32', 'combo_54', 'combo_59', 'combo_02', 'combo_16']);
    const nonW4 = all58.filter((x) => !wave4.has(x.canonicalId));
    assert.equal(nonW4.length, 53);

    for (const item of nonW4) {
        const fid = item.canonicalId;
        const extDef = FORMATION_DEFINITIONS_W1_EXT_33.find((d) => d.formationId === fid);
        const lcSpec = SHARED_DECLARATIVE_PHASE_SPECS.find((s) => s.formationId === fid);
        if (extDef) {
            const astTargets = new Set();
            if (extDef.condition) collectAstTargets(extDef.condition, astTargets);
            for (const prof of Object.values(extDef.schoolProfiles ?? {})) {
                collectAstTargets(prof.condition, astTargets);
            }
            for (const tgt of astTargets) {
                assert.ok(
                    (extDef.anchors ?? []).includes(tgt),
                    `${fid} (${extDef.definitionId}) missing AST anchor '${tgt}' in [${(extDef.anchors ?? []).join(', ')}]`,
                );
            }
            if (lcSpec) {
                assert.deepEqual(lcSpec.anchors, extDef.anchors, `${fid} lifecycle anchors must match catalogW1Ext`);
            }
        }
        if (item.astStatus === 'EXCLUDED') {
            assert.equal(lcSpec, undefined, `${fid} excluded formation must stay outside SHARED_DECLARATIVE_PHASE_SPECS`);
        } else if (fid === 'combo_41') {
            assert.ok(SHARED_DECLARATIVE_PHASE_SPECS.some((s) => s.formationId === 'combo_41a'));
            assert.ok(SHARED_DECLARATIVE_PHASE_SPECS.some((s) => s.formationId === 'combo_41b'));
        } else {
            assert.ok(lcSpec, `${fid} must have a declarative phase spec in SHARED_DECLARATIVE_PHASE_SPECS`);
        }
    }

    // Verify exact anchor fixes on combo_10, combo_13, combo_35, combo_50
    const anchorExpectations = [
        ['combo_10', ['menh', 'quan_loc']],
        ['combo_13', ['menh', 'than']],
        ['combo_35', ['menh', 'than']],
        ['combo_50', ['menh', 'thien_di']],
    ];
    for (const [fid, expected] of anchorExpectations) {
        assert.deepEqual(FORMATION_DEFINITIONS_W1_EXT_33.find((d) => d.formationId === fid)?.anchors, expected);
        assert.deepEqual(SHARED_DECLARATIVE_PHASE_SPECS.find((s) => s.formationId === fid)?.anchors, expected);
    }
});

test('WS5 (NEON-P5C-07): Phase 5C lifecycle metadata, AST connectivity, and preserved 23/7 invariants', () => {
    // 1. Existing 23/7 invariants untouched
    assert.equal(FORMATION_LIFECYCLE_METADATA_23.length, 23);
    assert.equal(FORMATION_LIFECYCLE_METADATA_W1_7.length, 7);
    assert.equal(FORMATION_LIFECYCLE_SUMMARY_23.bienCachUnresolved, 23);
    assert.equal(FORMATION_LIFECYCLE_SUMMARY_23.phaCachUnresolved, 12);

    // 2. Phase 5C deep metadata reconciles all 12 formations cleanly
    assert.equal(FORMATION_LIFECYCLE_METADATA_PHASE5C_12.length, 12);
    for (const f of DEEP_SEMANTICS.entries) {
        const meta = getPhase5cLifecycleMetadata(f.definitionId) ?? getPhase5cLifecycleMetadata(f.formationId);
        assert.ok(meta, `Missing Phase 5C metadata for ${f.formationId} (${f.definitionId})`);
        assert.ok(getFormationLifecycleMetadataByDefinitionId(f.definitionId), `Missing LIFECYCLE_BY_DEF_ID for ${f.definitionId}`);
    }
    assert.equal(getFormationLifecycleMetadata('combo_44')?.bienCach.status, 'SOURCE_SUPPORTED_DUAL_DIMENSION_MORAL_CORRUPTION');
    assert.equal(getPhase5cLifecycleMetadata('combo_19')?.phaCach.rules.length, 3);
    assert.equal(getPhase5cLifecycleMetadata('W3-W1-COMBO_58')?.cuuGiai.status, 'SOURCE_SUPPORTED_QUALIFIER_HELD_OPEN_CAT_TINH');
    assert.deepEqual(getPhase5cLifecycleMetadata('combo_05')?.companionGeometricCluster, [
        'combo_11 (Thất Sát Triều Đẩu)',
        'combo_38 (Nhật Nguyệt Đồng Lâm)',
    ]);

    // 3. Reconciled declarativePhaseCatalog covers all 12 Phase 5C formations (27 total) and aligns combo_15
    assert.equal(DECLARATIVE_PHASE_CATALOG.length, 27);
    const c15Spec = DECLARATIVE_PHASE_CATALOG.find((s) => s.formationId === 'combo_15');
    assert.equal(c15Spec.definitionId, 'W3-GATED-01-COMBO_15');
    assert.deepEqual(c15Spec.anchors, ['menh', 'than']);
    const c44Spec = DECLARATIVE_PHASE_CATALOG.find((s) => s.formationId === 'combo_44');
    assert.ok(c44Spec.phases.establishment.evidenceRefs.some((r) => r.includes('w1_tongyuan_D.txt:L40')));
    assert.ok(c44Spec.phases.transformation);

    // 4. catalogW1Ext.js marker gate stays closed by default and evaluates when sp01MarkerActive === true + markersKnown === true
    const markerAst = { op: 'marker', markers: ['tuan', 'triet'], target: 'menh', scope: 'target' };
    const tuMaChart = castWitnessChart({ year: 1974, month: 2, day: 15, hour: 12, gender: 1 }).chart;
    const closedMarker = evaluateExtAstTree(markerAst, tuMaChart);
    assert.equal(closedMarker.status, 'UNRESOLVED');
    assert.equal(closedMarker.reasonCode, 'BLOCKED_OPERAND:marker');

    const openMarker = evaluateExtAstTree(markerAst, tuMaChart, { sp01MarkerActive: true });
    assert.equal(openMarker.status, 'MATCH');

    const partialNoMarkers = prepareFormationChart({
        chart: tuMaChart,
        provenance: { kind: 'SYNTHETIC_PARTIAL', castStarIds: ['thien_ma', 'loc_ton'], markersCast: false },
    });
    assert.equal(partialNoMarkers.valid, true);
    const missingMarker = evaluateExtAstTree(markerAst, partialNoMarkers.handle, { sp01MarkerActive: true });
    assert.equal(missingMarker.status, 'UNRESOLVED');
    assert.equal(missingMarker.reasonCode, 'MARKER_PLACEMENT_MISSING');

    // 5. dinggui-01 baseStructure now matches Thân-only flank_split on a real ENGINE_CAST chart when ext01ThanActive === true
    const thanOnlyDg01 = castWitnessChart({ year: 1970, month: 1, day: 1, hour: 2, gender: 1 }).chart;
    const dg01Closed = evaluateDynamicFormationLifecycle('dinggui-01', thanOnlyDg01);
    assert.equal(dg01Closed.canonicalLifecycle.axes.baseStructure.status, 'UNRESOLVED');
    const dg01Open = evaluateDynamicFormationLifecycle('dinggui-01', thanOnlyDg01, { ext01ThanActive: true });
    assert.equal(dg01Open.canonicalLifecycle.axes.baseStructure.satisfied, true);
});

test('WS5 Witnesses: all 33 Phase 5C witnesses + 7 lifecycle categories on real ENGINE_CAST charts', () => {
    // 1. Verify all 33 Phase 5C witnesses + 76 facts remain intact and executable in both engines
    let witnessCount = 0;
    let factCount = 0;
    for (const f of DEEP_SEMANTICS.entries) {
        for (const w of f.witnesses ?? []) {
            witnessCount += 1;
            factCount += Object.keys(w.observedChartFacts ?? {}).length;
            const chart = castWitnessChart(w.birthInput).chart;
            const dyn = evaluateDynamicFormationLifecycle(f.definitionId, chart);
            assert.equal(dyn.found, true, `${f.definitionId}:${w.id} dynamic missing`);
            assert.equal(dyn.scoring, 'NONE');
            assert.equal(dyn.netting, false);
            assert.equal(dyn.interpretationAllowed, false);
            if (f.definitionId !== 'FD-P58') {
                const dpc = evaluateFormationLifecycleDeclarative(chart, f.definitionId);
                assert.equal(dpc.ok, true, `${f.definitionId}:${w.id} declarative failed`);
                assert.equal(dpc.interpretationAllowed, false);
            }
        }
        for (const aw of f.additiveSourceBoundWitnesses ?? []) {
            witnessCount += 1;
            factCount += Object.keys(aw.observedChartFacts ?? {}).length;
            const chart = castWitnessChart(aw.birthInput).chart;
            const dyn = evaluateDynamicFormationLifecycle(aw.definitionId, chart);
            assert.equal(dyn.found, true, `${aw.definitionId}:${aw.id} additive dynamic missing`);
            const dpc = evaluateFormationLifecycleDeclarative(chart, aw.definitionId);
            assert.equal(dpc.ok, true, `${aw.definitionId}:${aw.id} additive declarative failed`);
        }
    }
    assert.equal(witnessCount, 33);
    assert.equal(factCount, 76);

    // 2. POSITIVE (Thanh cach): combo_19 clean under SP-01 + combo_15 Menh & Than-only under D3+EXT01
    const c19Clean = castWitnessChart({ year: 1980, month: 2, day: 20, hour: 0, gender: 1 }).chart;
    assert.equal(evaluateDynamicFormationLifecycle('combo_19', c19Clean).canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(
        evaluateDynamicFormationLifecycle('combo_19', c19Clean, { sp01MarkerActive: true }).canonicalLifecycle.primaryLifecycleState,
        'FULLY_SATISFIED_THANH_CACH',
    );
    assert.equal(
        evaluateFormationLifecycleDeclarative(c19Clean, 'combo_19', { probeToken: PROBE_ALL_ACTIVE }).primaryLifecycleState,
        'FULLY_SATISFIED_THANH_CACH',
    );

    const c15Menh = castWitnessChart({ year: 1970, month: 3, day: 5, hour: 16, gender: 1 }).chart;
    const c15Than = castWitnessChart({ year: 1970, month: 2, day: 9, hour: 8, gender: 1 }).chart;
    assert.equal(
        evaluateDynamicFormationLifecycle('combo_15', c15Menh, { d3AllTuHoaUnanimousActive: true, ext01ThanActive: true }).canonicalLifecycle.primaryLifecycleState,
        'FULLY_SATISFIED_THANH_CACH',
    );
    assert.equal(
        evaluateDynamicFormationLifecycle('combo_15', c15Than, { d3AllTuHoaUnanimousActive: true, ext01ThanActive: true }).canonicalLifecycle.primaryLifecycleState,
        'FULLY_SATISFIED_THANH_CACH',
    );
    assert.equal(
        evaluateFormationLifecycleDeclarative(c15Than, 'combo_15', { probeToken: PROBE_ALL_ACTIVE }).primaryLifecycleState,
        'FULLY_SATISFIED_THANH_CACH',
    );

    // 3. NEGATIVE (Khong thanh cach): non-matching real charts
    const c15Neg = castWitnessChart({ year: 1970, month: 1, day: 5, hour: 0, gender: 1 }).chart;
    assert.equal(
        evaluateDynamicFormationLifecycle('combo_15', c15Neg, { d3AllTuHoaUnanimousActive: true, ext01ThanActive: true }).canonicalLifecycle.primaryLifecycleState,
        'NOT_APPLICABLE',
    );
    assert.equal(
        evaluateDynamicFormationLifecycle('combo_44', c15Neg, { d3AllTuHoaUnanimousActive: true }).canonicalLifecycle.primaryLifecycleState,
        'NOT_APPLICABLE',
    );

    // 4. BROKEN (Pha cach): combo_19 Tu Ma (marker @ Menh), combo_19 Phu Thi Ma (thien_hinh @ Menh),
    //    combo_15 Binh stem exclusion, and controlled Cung Do Ma (Menh @ Hoi)
    const c19TuMa = castWitnessChart({ year: 1974, month: 2, day: 15, hour: 12, gender: 1 }).chart;
    assert.equal(
        evaluateDynamicFormationLifecycle('combo_19', c19TuMa, { sp01MarkerActive: true }).canonicalLifecycle.primaryLifecycleState,
        'FORMATION_BROKEN_PHA_CACH',
    );
    assert.equal(
        evaluateFormationLifecycleDeclarative(c19TuMa, 'combo_19', { probeToken: PROBE_ALL_ACTIVE }).primaryLifecycleState,
        'FORMATION_BROKEN_PHA_CACH',
    );
    const c19PhuThiMa = castWitnessChart({ year: 1975, month: 1, day: 15, hour: 10, gender: 1 }).chart;
    assert.equal(evaluateDynamicFormationLifecycle('combo_19', c19PhuThiMa).canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    assert.equal(evaluateFormationLifecycleDeclarative(c19PhuThiMa, 'combo_19').primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');

    const c15Binh = castWitnessChart({ year: 1976, month: 6, day: 3, hour: 12, gender: 1 }).chart;
    assert.equal(
        evaluateDynamicFormationLifecycle('combo_15', c15Binh, { d3AllTuHoaUnanimousActive: true, ext01ThanActive: true }).canonicalLifecycle.primaryLifecycleState,
        'FORMATION_BROKEN_PHA_CACH',
    );

    const cungDoSynth = prepSynthetic({
        menh: 12,
        stars: { 12: { good: ['Thiên Mã'] }, 6: { good: ['Lộc Tồn'] } },
    }).prepared.handle;
    assert.equal(evaluateDynamicFormationLifecycle('combo_19', cungDoSynth).canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');

    // 5. RESCUED (Cuu giai): real ENGINE_CAST combo_01 rescued under D-3 / probe, broken when D-3 closed
    const c01Rescued = castWitnessChart({ year: 1980, month: 3, day: 1, hour: 12, gender: 1 }).chart;
    const c01Closed = evaluateDynamicFormationLifecycle('combo_01', c01Rescued);
    assert.equal(c01Closed.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    const c01Open = evaluateDynamicFormationLifecycle('combo_01', c01Rescued, { d3AllTuHoaUnanimousActive: true, d3TuHoaActive: true });
    assert.equal(c01Open.canonicalLifecycle.primaryLifecycleState, 'CUU_GIAI_RESTORED');
    assert.equal(
        evaluateFormationLifecycleDeclarative(c01Rescued, 'combo_01', { probeToken: PROBE_ALL_ACTIVE }).primaryLifecycleState,
        'CUU_GIAI_RESTORED',
    );

    // 6. TRANSFORMED (Bien cach): combo_44 dual-dimension, patterns-27 + Hoa Ky, W3-W1-COMBO_58, combo_27 open bad stars
    const c44Pos = castWitnessChart({ year: 1972, month: 6, day: 20, hour: 0, gender: 1 }).chart;
    const c44Open = evaluateDynamicFormationLifecycle('combo_44', c44Pos, { d3AllTuHoaUnanimousActive: true });
    assert.ok(c44Open.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.ok(c44Open.canonicalLifecycle.activeStates.includes('FORMATION_TRANSFORMED_BIEN_CACH'));
    const c44Dpc = evaluateFormationLifecycleDeclarative(c44Pos, 'combo_44', { probeToken: PROBE_ALL_ACTIVE });
    assert.ok(c44Dpc.lifecycle.activeStates.includes('FORMATION_TRANSFORMED_BIEN_CACH'));

    const p27Ky = castWitnessChart({ year: 1974, month: 3, day: 25, hour: 4, gender: 1 }).chart;
    const p27Open = evaluateDynamicFormationLifecycle('patterns-27', p27Ky, { d3AllTuHoaUnanimousActive: true });
    assert.ok(p27Open.canonicalLifecycle.activeStates.includes('FORMATION_TRANSFORMED_BIEN_CACH'));
    assert.ok(p27Open.canonicalLifecycle.reasonCodes.includes('UNDEFINED_SOURCE_SET'));

    const c58W1Chart = castWitnessChart({ year: 1971, month: 10, day: 19, hour: 2, gender: 1 }).chart;
    const c58W1Dyn = evaluateDynamicFormationLifecycle('W3-W1-COMBO_58', c58W1Chart, { d3AllTuHoaUnanimousActive: true });
    assert.ok(c58W1Dyn.canonicalLifecycle.activeStates.includes('FORMATION_TRANSFORMED_BIEN_CACH'));
    // Phase 6A W9-1: rescue: U without a breaker records axes.rescue.status='UNRESOLVED' honestly without poisoning activeStates
    assert.equal(c58W1Dyn.canonicalLifecycle.axes.rescue.status, 'UNRESOLVED');
    assert.ok(c58W1Dyn.canonicalLifecycle.reasonCodes.includes('UNDEFINED_SOURCE_SET'));
    assert.equal(c58W1Dyn.canonicalLifecycle.primaryLifecycleState, 'FORMATION_TRANSFORMED_BIEN_CACH');
    const c58W1Dpc = evaluateFormationLifecycleDeclarative(c58W1Chart, 'W3-W1-COMBO_58', { probeToken: PROBE_ALL_ACTIVE });
    assert.ok(c58W1Dpc.lifecycle.activeStates.includes('FORMATION_TRANSFORMED_BIEN_CACH'));

    // 7. CONFLICTING / SCHOOL-DIVERGENT: dinggui-25 (W1 vs T1), dingfu-02 (W1 vs TRUNG_CHAU), combo_26 (W1 vs T1 19.5)
    const dg25Pos = castWitnessChart({ year: 1970, month: 2, day: 20, hour: 12, gender: 1 }).chart;
    const dg25Open = evaluateDynamicFormationLifecycle('dinggui-25', dg25Pos, { d3TuHoaActive: true, d3AllTuHoaUnanimousActive: true });
    assert.equal(dg25Open.schoolOutcomes.W1_QUANSHU.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.equal(dg25Open.schoolDisagreement.hasDisputedProfiles, true);
    assert.equal(dg25Open.schoolDisagreement.winner, null);
    assert.ok(dg25Open.schoolDisagreement.reasonCodes.includes('CONFLICT_HOLD_UNDECIDED'));

    const df02Pos = castWitnessChart({ year: 1970, month: 1, day: 20, hour: 4, gender: 1 }).chart;
    const df02Dyn = evaluateDynamicFormationLifecycle('dingfu-02', df02Pos);
    assert.equal(df02Dyn.schoolOutcomes.W1_QUANSHU.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.equal(df02Dyn.schoolOutcomes.TRUNG_CHAU.primaryLifecycleState, 'PARTIALLY_SATISFIED');
    assert.equal(df02Dyn.schoolDisagreement.divergesOnChart, true);
    assert.equal(df02Dyn.schoolDisagreement.winner, null);
    assert.equal(df02Dyn.contradictionStatus, 'CONTESTED');

    const c26Pos = castWitnessChart({ year: 1971, month: 2, day: 15, hour: 18, gender: 1 }).chart;
    const c26Open = evaluateDynamicFormationLifecycle('combo_26', c26Pos, { sp01MarkerActive: true });
    assert.ok(c26Open.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.ok(c26Open.canonicalLifecycle.reasonCodes.includes('UNDEFINED_SOURCE_SET'));
    // Phase 6A W9-1: clean Thanh Cach (breaker=null) is not downgraded by unresolved rescue; rescue axis records UNRESOLVED
    assert.equal(c26Open.canonicalLifecycle.axes.rescue.status, 'UNRESOLVED');
    assert.equal(c26Open.canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');

    // 8. UNRESOLVED: closed holds, markersKnown === false, FD-P57/FD-P58 unsourced holds, and non-netted multi-formation catalog
    assert.equal(evaluateDynamicFormationLifecycle('combo_58', c58W1Chart).canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(evaluateDynamicFormationLifecycle('combo_58', c58W1Chart).canonicalLifecycle.reasonCodes.includes('UNSOURCED_PEER_NO_PRIMARY_SPAN'));
    const c45Pos = castWitnessChart({ year: 1970, month: 1, day: 5, hour: 20, gender: 1 }).chart;
    assert.equal(evaluateDynamicFormationLifecycle('combo_45', c45Pos).canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(
        evaluateDynamicFormationLifecycle('combo_45', c45Pos, { sp01MarkerActive: true }).canonicalLifecycle.primaryLifecycleState,
        'FULLY_SATISFIED_THANH_CACH',
    );
    const allDpc = evaluateAllDeclarativeLifecycles(c44Pos, { probeToken: PROBE_ALL_ACTIVE });
    assert.equal(allDpc.ok, true);
    assert.equal(allDpc.totalSpecs, 27);
    assert.equal(allDpc.deduplicatedCount, 27);
    assert.equal(allDpc.zeroNumericScoreAggregation, true);
    assert.equal(allDpc.zeroPolarityNetting, true);
});

test('F06: structural fixtures reject unsupported options and star buckets', () => {
    assert.throws(() => prepSynthetic({ menh: 12, quan_loc: 1 }), /Unsupported synthetic chart option: quan_loc/);
    assert.throws(
        () => prepSynthetic({ menh: 12, stars: { 11: { misc: ['Địa Không'] } } }),
        /Unsupported synthetic star bucket at branch 11: misc/,
    );
});

test('F01: additive combo_57/58 definitions remain separate without cross-formation self-pairs', () => {
    const c57Fixture = prepSynthetic({
        menh: 12,
        stars: { 11: { bad: ['Địa Không'] }, 1: { bad: ['Địa Kiếp'] } },
    });
    assert.equal(c57Fixture.prepared.valid, true);
    assert.equal(c57Fixture.chart.palaces.find((p) => p.functionId === 'menh')?.branchId, 12);
    const placedBranches = (starId) => c57Fixture.chart.palaces
        .filter((p) => p.stars.some((star) => star.starId === starId))
        .map((p) => p.branchId);
    assert.deepEqual(placedBranches('dia_khong'), [11]);
    assert.deepEqual(placedBranches('dia_kiep'), [1]);
    const c57 = c57Fixture.prepared.handle;
    const c58 = castWitnessChart({ year: 1971, month: 10, day: 19, hour: 2, gender: 1 }).chart;
    const options = { d3AllTuHoaUnanimousActive: true };
    for (const [chart, formationId, legacyId, modernId] of [
        [c57, 'combo_57', 'FD-P57', 'W3-W1-COMBO_57'],
        [c58, 'combo_58', 'FD-P58', 'W3-W1-COMBO_58'],
    ]) {
        const batch = evaluateChartFormationLifecycles(chart, {
            ...options,
            formationIds: [modernId, formationId, legacyId, modernId],
        });
        assert.equal(batch.ok, true);
        assert.equal(batch.totalSpecsEvaluated, 2);
        assert.equal(batch.duplicateInputCount, 2);
        assert.deepEqual(batch.results.map((x) => x.definitionId), [legacyId, modernId]);
        const [legacy, modern] = batch.results;
        assert.equal(legacy.canonicalLifecycle.axes.baseStructure.satisfied, true, legacyId);
        assert.equal(modern.canonicalLifecycle.axes.baseStructure.satisfied, true, modernId);
        assert.deepEqual(legacy, evaluateDynamicFormationLifecycle(legacyId, chart, options));
        assert.deepEqual(modern, evaluateDynamicFormationLifecycle(modernId, chart, options));
        assert.equal(batch.byDefinitionId[legacyId], legacy);
        assert.equal(batch.byDefinitionId[modernId], modern);
        assert.equal(batch.byFormationId[formationId], legacy);
        assert.deepEqual(batch.byFormationIdAll[formationId], [legacy, modern]);
        assert.ok(Object.isFrozen(batch.byFormationIdAll[formationId]));
        assert.equal(Object.getPrototypeOf(batch.byFormationIdAll), null);
        assert.deepEqual(batch.activeFormationIds, [formationId]);
        assert.deepEqual(batch.crossFormationAnalysis.coOccurringFormations, []);
        assert.ok(!batch.crossFormationAnalysis.contradictions.some((x) => x.kind.startsWith('CO_OCCURRING')));
        assert.equal(legacy.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
        assert.ok(legacy.canonicalLifecycle.reasonCodes.includes('UNSOURCED_PEER_NO_PRIMARY_SPAN'));
        assert.equal(modern.canonicalLifecycle.primaryLifecycleState,
            formationId === 'combo_58' ? 'FORMATION_TRANSFORMED_BIEN_CACH' : 'EXPLICITLY_UNRESOLVED');
        for (const result of [batch, legacy, modern]) {
            assert.equal(result.publication, 'WITHHELD');
            assert.equal(result.interpretationAllowed, false);
            assert.equal(result.winner, null);
            assert.equal(result.netting, false);
        }
    }
});

test('F01: cross-formation witnesses preserve exact definitions and ignore unresolved selector typos', () => {
    const chart = castWitnessChart({ year: 1971, month: 10, day: 19, hour: 2, gender: 1 }).chart;
    const formationIds = ['combo_03', 'FD-P58', 'W3-W1-COMBO_58', 'missing-formation'];
    const result = evaluateChartFormationLifecycles(chart, { d3AllTuHoaUnanimousActive: true, formationIds });
    const reversed = evaluateChartFormationLifecycles(chart, {
        d3AllTuHoaUnanimousActive: true,
        formationIds: [...formationIds].reverse(),
    });
    assert.deepEqual(result, reversed);
    assert.equal(result.ok, false);
    assert.ok(result.unresolvedFormationIds.includes('missing-formation'));
    assert.ok(!result.activeFormationIds.includes('missing-formation'));
    const pairs = result.crossFormationAnalysis.coOccurringFormations;
    assert.equal(pairs.length, 2);
    assert.deepEqual(pairs.map(({ definitions }) => definitions[1]), ['FD-P58', 'W3-W1-COMBO_58']);
    for (const pair of pairs) {
        assert.deepEqual(pair.formations, ['combo_03', 'combo_58']);
        assert.deepEqual(Object.keys(pair.statesByDefinitionId), pair.definitions);
        for (const id of pair.definitions) {
            const entry = result.byDefinitionId[id];
            assert.equal(pair.statesByDefinitionId[id], entry.canonicalLifecycle.primaryLifecycleState);
            assert.equal(pair.states[entry.formationId], entry.canonicalLifecycle.primaryLifecycleState);
        }
    }
    assert.notEqual(pairs[0].statesByDefinitionId['FD-P58'], pairs[1].statesByDefinitionId['W3-W1-COMBO_58']);
});

test('F01 metadata: historical FD-P58 cannot claim additive W1 establishment or sources', () => {
    const historical = getFormationLifecycleMetadataByDefinitionId('FD-P58');
    const additive = getFormationLifecycleMetadataByDefinitionId('W3-W1-COMBO_58');
    assert.equal(historical?.definitionId, 'FD-P58');
    assert.equal(historical, getPhase5cLifecycleMetadata('FD-P58'));
    assert.equal(historical, getFormationLifecycleMetadata('combo_58'));
    assert.equal(historical.evidenceHoldReason, 'UNSOURCED_PEER_NO_PRIMARY_SPAN');
    assert.deepEqual(historical.sources, []);
    assert.equal(historical.thanhCach.mustStayUnresolved, true);
    assert.equal(publicFormationLifecycleFor('FD-P58').thanhCach, 'UNRESOLVED');
    assert.equal(publicFormationLifecycleFor('combo_58').thanhCach, 'UNRESOLVED');
    assert.equal(additive?.definitionId, 'W3-W1-COMBO_58');
    assert.equal(additive.historicalDefinitionId, 'FD-P58');
    assert.deepEqual(additive.definitionIds, ['W3-W1-COMBO_58']);
    assert.notEqual(historical, additive);
    assert.equal(publicFormationLifecycleFor('W3-W1-COMBO_58').thanhCach, 'SOURCE_BACKED');
});

test('F07: Nhật Nguyệt Tịnh Minh (FD-V05A) preserves menh+quan_loc anchors and Q-19.5 diminution across dynamic and declarative engines', () => {
    const specDyn = SHARED_DECLARATIVE_PHASE_SPECS.find((s) => s.definitionId === 'FD-V05A');
    const specDec = DECLARATIVE_PHASE_CATALOG.find((s) => s.definitionId === 'FD-V05A');
    assert.deepEqual(specDyn.anchors, ['menh', 'quan_loc']);
    assert.deepEqual(specDec.anchors, ['menh', 'quan_loc']);
    assert.deepEqual(getPhase5cLifecycleMetadata('combo_05')?.anchors, ['menh', 'quan_loc']);
    assert.equal(specDyn.phases.reinforcement, null);
    assert.equal(specDec.phases.reinforcement, null);
    assert.equal(specDyn.phases.breaker.predicateId, 'FD-V05A:breaker_q19_5');
    assert.equal(specDec.phases.breaker.predicateId, 'FD-V05A:breaker_q19_5');
    assert.equal(getPhase5cLifecycleMetadata('FD-V05B'), null);
    assert.equal(getPhase5cLifecycleMetadata('FD-V26B'), null);

    // 12/02/1970, 14h: Mệnh has Triệt; Q-19.5 must prevent reporting an unqualified FULLY_SATISFIED_THANH_CACH
    const trietChart = castWitnessChart({ year: 1970, month: 2, day: 12, hour: 14, gender: 1 }).chart;
    const trietDyn = evaluateDynamicFormationLifecycle('combo_05', trietChart);
    const trietDec = evaluateFormationLifecycleDeclarative(trietChart, 'combo_05');
    assert.deepEqual(trietDyn.anchors, ['menh', 'quan_loc']);
    assert.deepEqual(trietDec.anchors, ['menh', 'quan_loc']);
    assert.equal(trietDyn.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(trietDec.lifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(trietDyn.canonicalLifecycle.reasonCodes.includes('BREAKER_UNRESOLVED'));
    assert.ok(trietDec.lifecycle.reasonCodes.includes('BREAKER_EVALUATION_UNRESOLVED'));

    // 07/01/1970, 18h: Matches via Quan Lộc; both engines preserve quan_loc anchor and Q-19.5 hold
    const quanLocChart = castWitnessChart({ year: 1970, month: 1, day: 7, hour: 18, gender: 1 }).chart;
    const qlDyn = evaluateDynamicFormationLifecycle('combo_05', quanLocChart);
    const qlDec = evaluateFormationLifecycleDeclarative(quanLocChart, 'combo_05');
    assert.deepEqual(qlDyn.anchors, ['menh', 'quan_loc']);
    assert.deepEqual(qlDec.anchors, ['menh', 'quan_loc']);
    assert.equal(qlDyn.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(qlDec.lifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
});

test('F08: dingfu-02 (Nhật Nguyệt Giáp Tài) agrees across dynamic and declarative engines on 08/01/1970 and 20/01/1970 04h', () => {
    const specDec = DECLARATIVE_PHASE_CATALOG.find((s) => s.formationId === 'dingfu-02');
    assert.equal(specDec.phases.breaker, null);
    assert.equal(specDec.phases.rescue, null);

    for (const birth of [
        { year: 1970, month: 1, day: 8, hour: 4, gender: 1 },
        { year: 1970, month: 1, day: 20, hour: 4, gender: 1 },
    ]) {
        const ch = castWitnessChart(birth).chart;
        const dyn = evaluateDynamicFormationLifecycle('dingfu-02', ch);
        const dec = evaluateFormationLifecycleDeclarative(ch, 'dingfu-02');
        assert.equal(dyn.canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
        assert.equal(dec.lifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
        assert.equal(dyn.canonicalLifecycle.primaryLifecycleState, dec.lifecycle.primaryLifecycleState);
    }
});

test('WS2 (BUG-1 / ADV-CE-01): FD-V38A vs FD-V38B evaluate independently without aliasing on 1970-01-03 h=6 g=1', () => {
    // Additive B-variant specs keep historical catalog lengths intact (Phase 6A W9-5 adds FD-C60A/B -> 15)
    assert.equal(SHARED_DECLARATIVE_PHASE_SPECS.length, 86);
    assert.equal(CONFLICT_VARIANT_B_PHASE_SPECS.length, 10);
    assert.equal(DECLARATIVE_PHASE_CATALOG.length, 27);
    assert.equal(CONFLICT_VARIANT_DECLARATIVE_PHASE_SPECS.length, 15);

    const advCe01 = castWitnessChart({ year: 1970, month: 1, day: 3, hour: 6, gender: 1 }).chart;

    const dynA = evaluateDynamicFormationLifecycle('FD-V38A', advCe01);
    const dynB = evaluateDynamicFormationLifecycle('FD-V38B', advCe01);
    assert.equal(dynA.found, true);
    assert.equal(dynB.found, true);
    assert.equal(dynA.definitionId, 'FD-V38A');
    assert.equal(dynB.definitionId, 'FD-V38B');
    assert.equal(dynA.canonicalLifecycle.definitionId, 'FD-V38A');
    assert.equal(dynB.canonicalLifecycle.definitionId, 'FD-V38B');
    assert.deepEqual(dynA.anchors, ['menh', 'quan_loc']);
    assert.deepEqual(dynB.anchors, ['menh', 'quan_loc']);
    assert.equal(dynA.canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');
    // Phase 6A W9-7: FD-V38B wires source-supported Q-19.5 breaker parity (matches FD-V05A/B F07 contract)
    assert.equal(dynB.canonicalLifecycle.axes.fullSatisfaction.satisfied, true);
    assert.ok(dynB.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.equal(dynB.canonicalLifecycle.axes.breaker.status, 'UNRESOLVED');
    assert.equal(dynB.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(dynB.explainability.evidenceRefs.some((r) => r.includes('review-b.json')));
    assert.ok(!dynA.explainability.evidenceRefs.some((r) => r.includes('review-b.json')));

    // Side-by-side variantOutcomes must reflect independent A/B evaluation on both calls
    for (const r of [dynA, dynB]) {
        assert.equal(r.variantOutcomes['FD-V38A'].primaryLifecycleState, 'NOT_APPLICABLE');
        assert.equal(r.variantOutcomes['FD-V38B'].primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
        assert.equal(r.schoolDisagreement.divergesOnChart, true);
        assert.ok(r.schoolDisagreement.reasonCodes.includes('CONFLICT_VARIANT_DIVERGENCE'));
        assert.equal(r.contested, true);
        assert.equal(r.contradictionStatus, 'CONTESTED');
        assert.equal(r.winner, null);
        assert.equal(r.publication, 'WITHHELD');
        assert.equal(r.interpretationAllowed, false);
    }

    // Declarative engine parity for FD-V38A vs FD-V38B
    const decA = evaluateFormationLifecycleDeclarative(advCe01, 'FD-V38A');
    const decB = evaluateFormationLifecycleDeclarative(advCe01, 'FD-V38B');
    assert.equal(decA.definitionId, 'FD-V38A');
    assert.equal(decB.definitionId, 'FD-V38B');
    assert.equal(decA.primaryLifecycleState, 'NOT_APPLICABLE');
    assert.equal(decB.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(decB.lifecycle.axes.fullSatisfaction.satisfied, true);
    assert.equal(decB.lifecycle.axes.breaker.status, 'UNRESOLVED');
    assert.equal(decA.winner, null);
    assert.equal(decB.winner, null);
    assert.equal(decA.publication, 'WITHHELD');
    assert.equal(decB.publication, 'WITHHELD');
    assert.equal(decA.interpretationAllowed, false);
    assert.equal(decB.interpretationAllowed, false);

    // Batch evaluation preserves F01 invariant: no self-co-occurrence and no statesByDefinitionId overwrite
    const batch = evaluateChartFormationLifecycles(advCe01, { formationIds: ['FD-V38B', 'FD-V38A'] });
    assert.equal(batch.ok, true);
    assert.equal(batch.totalSpecsEvaluated, 2);
    assert.deepEqual(batch.results.map((r) => r.definitionId), ['FD-V38A', 'FD-V38B']);
    assert.equal(batch.byDefinitionId['FD-V38A'].canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');
    assert.equal(batch.byDefinitionId['FD-V38B'].canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(batch.byFormationId['combo_38'].definitionId, 'FD-V38A');
    assert.deepEqual(batch.byFormationIdAll['combo_38'].map((r) => r.definitionId), ['FD-V38A', 'FD-V38B']);
    assert.deepEqual(batch.crossFormationAnalysis.coOccurringFormations, []);
});

test('WS2 (BUG-1): all conflict B-variants (FD-V05B/V07B/V11B/V12B/V26B/V34B/V38B/V48B/V55B + FD-C60B) resolve independently across dynamic, declarative, and metadata surfaces', () => {
    const sampleChart = castWitnessChart({ year: 1970, month: 1, day: 3, hour: 6, gender: 1 }).chart;
    const conflictPairs = [
        ['FD-V05A', 'FD-V05B'],
        ['FD-V07A', 'FD-V07B'],
        ['FD-V11A', 'FD-V11B'],
        ['FD-V12A', 'FD-V12B'],
        ['FD-V26A', 'FD-V26B'],
        ['FD-V34A', 'FD-V34B'],
        ['FD-V38A', 'FD-V38B'],
        ['FD-V48A', 'FD-V48B'],
        ['FD-V55A', 'FD-V55B'],
    ];

    for (const [idA, idB] of conflictPairs) {
        const dynA = evaluateDynamicFormationLifecycle(idA, sampleChart);
        const dynB = evaluateDynamicFormationLifecycle(idB, sampleChart);
        assert.equal(dynA.found, true, `${idA} dynamic missing`);
        assert.equal(dynB.found, true, `${idB} dynamic missing`);
        assert.equal(dynA.definitionId, idA, `${idA} aliased`);
        assert.equal(dynB.definitionId, idB, `${idB} aliased to ${dynB.definitionId}`);
        assert.equal(dynB.winner, null);
        assert.equal(dynB.publication, 'WITHHELD');
        assert.equal(dynB.interpretationAllowed, false);

        const decA = evaluateFormationLifecycleDeclarative(sampleChart, idA);
        const decB = evaluateFormationLifecycleDeclarative(sampleChart, idB);
        assert.equal(decA.definitionId, idA, `${idA} declarative aliased`);
        assert.equal(decB.definitionId, idB, `${idB} declarative aliased to ${decB.definitionId}`);
        assert.equal(decB.winner, null);
        assert.equal(decB.publication, 'WITHHELD');
        assert.equal(decB.interpretationAllowed, false);

        const specA = getDeclarativePhaseSpec(idA);
        const specB = getDeclarativePhaseSpec(idB);
        assert.ok(specA && specB && specA !== specB, `${idA}/${idB} declarative specs must be distinct`);
        assert.equal(specA.definitionId, idA);
        assert.equal(specB.definitionId, idB);

        const metaA = getFormationLifecycleMetadataByDefinitionId(idA);
        const metaB = getFormationLifecycleMetadataByDefinitionId(idB);
        assert.ok(metaA && metaB && metaA !== metaB, `${idA}/${idB} metadata must be distinct`);
        assert.equal(metaA.definitionId, idA);
        assert.equal(metaB.definitionId, idB);
        assert.equal(metaA.reviewer, 'REVIEW_A');
        assert.equal(metaB.reviewer, 'REVIEW_B');
        assert.equal(metaB.winner, null);
        assert.equal(metaB.publication, 'WITHHELD');
        assert.equal(metaB.interpretationAllowed, false);
    }

    // Capture-bound FD-C60A vs FD-C60B also resolve independently without aliasing
    const dynC60A = evaluateDynamicFormationLifecycle('FD-C60A', sampleChart);
    const dynC60B = evaluateDynamicFormationLifecycle('FD-C60B', sampleChart);
    assert.equal(dynC60A.definitionId, 'FD-C60A');
    assert.equal(dynC60B.definitionId, 'FD-C60B');
    const metaC60A = getFormationLifecycleMetadataByDefinitionId('FD-C60A');
    const metaC60B = getFormationLifecycleMetadataByDefinitionId('FD-C60B');
    assert.ok(metaC60A && metaC60B && metaC60A !== metaC60B);
    assert.equal(metaC60A.definitionId, 'FD-C60A');
    assert.equal(metaC60B.definitionId, 'FD-C60B');

    // Divergent outcome check 1: FD-V12A (Sửu/Mùi) vs FD-V12B (conjunctive Sửu-only) on Mùi Mệnh
    const v12Mui = prepSynthetic({
        menh: 8,
        stars: { 8: { major: ['Tham Lang', 'Vũ Khúc'] } },
    }).prepared.handle;
    assert.equal(evaluateDynamicFormationLifecycle('FD-V12A', v12Mui).canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.equal(evaluateDynamicFormationLifecycle('FD-V12B', v12Mui).canonicalLifecycle.primaryLifecycleState, 'PARTIALLY_SATISFIED');
    assert.equal(evaluateFormationLifecycleDeclarative(v12Mui, 'FD-V12A').primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.equal(evaluateFormationLifecycleDeclarative(v12Mui, 'FD-V12B').primaryLifecycleState, 'PARTIALLY_SATISFIED');

    // Divergent outcome check 2: FD-V26A vs FD-V26B (REVIEW_B bright undefined_set blocks establishment even under SP-01)
    const v26Chart = castWitnessChart({ year: 1971, month: 2, day: 15, hour: 18, gender: 1 }).chart;
    const dyn26A = evaluateDynamicFormationLifecycle('FD-V26A', v26Chart, { sp01MarkerActive: true });
    const dyn26B = evaluateDynamicFormationLifecycle('FD-V26B', v26Chart, { sp01MarkerActive: true });
    assert.ok(dyn26A.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.ok(!dyn26B.canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.equal(dyn26B.canonicalLifecycle.axes.fullSatisfaction.status, 'UNRESOLVED');
    const dec26A = evaluateFormationLifecycleDeclarative(v26Chart, 'FD-V26A', { probeToken: PROBE_ALL_ACTIVE });
    const dec26B = evaluateFormationLifecycleDeclarative(v26Chart, 'FD-V26B', { probeToken: PROBE_ALL_ACTIVE });
    assert.ok(dec26A.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.ok(!dec26B.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));

    // Divergent outcome check 3: FD-V55A (Ngọ + Thái Dương) vs FD-V55B (D-1 brightness gated)
    const v55Chart = castWitnessChart({ year: 1970, month: 1, day: 5, hour: 12, gender: 1 }).chart;
    assert.equal(evaluateDynamicFormationLifecycle('FD-V55A', v55Chart).canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    const dyn55B = evaluateDynamicFormationLifecycle('FD-V55B', v55Chart);
    assert.equal(dyn55B.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(dyn55B.blockedOperands.includes('BLOCKED_OPERAND:brightness'));
    assert.equal(evaluateFormationLifecycleDeclarative(v55Chart, 'FD-V55A').primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.equal(evaluateFormationLifecycleDeclarative(v55Chart, 'FD-V55B').primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');

    // Divergent AST check 4: FD-V34B carries REVIEW_B palace-level bright undefined_set distinct from FD-V34A
    const spec34A = getDeclarativePhaseSpec('FD-V34A');
    const spec34B = getDeclarativePhaseSpec('FD-V34B');
    assert.notDeepEqual(spec34A.phases.establishment.ast, spec34B.phases.establishment.ast);
    assert.ok(JSON.stringify(spec34B.phases.establishment.ast).includes('bright (REVIEW_B, palace level)'));

    // F07 preservation on FD-V05B as well as FD-V05A
    const v05Triet = castWitnessChart({ year: 1970, month: 2, day: 12, hour: 14, gender: 1 }).chart;
    const dyn05B = evaluateDynamicFormationLifecycle('FD-V05B', v05Triet);
    const dec05B = evaluateFormationLifecycleDeclarative(v05Triet, 'FD-V05B');
    assert.equal(dyn05B.definitionId, 'FD-V05B');
    assert.equal(dec05B.definitionId, 'FD-V05B');
    assert.deepEqual(dyn05B.anchors, ['menh', 'quan_loc']);
    assert.deepEqual(dec05B.anchors, ['menh', 'quan_loc']);
    assert.equal(dyn05B.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(dec05B.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
});
