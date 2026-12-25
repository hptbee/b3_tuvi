// Phase 6A Formation Engine & Lifecycle Hardening Regression & Parity Suite
// Covers WS7/WS8 (dingpin-08 canonicalDefDigest, W3-W1-COMBO_57/58 unitId alignment,
// verifyCandidatePackageStructuralPinning tamper closure) and WS9 (W9-1..W9-7 lifecycle defects).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
    TRUSTED_FORMATION_DEFINITIONS,
    TRUSTED_FORMATION_RELATIONS,
} from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import {
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    FORMATION_DEFINITIONS_W1_EXT_33,
} from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import {
    canonicalDefDigest,
    definitionDigestV1 as definitionsDigestV1,
} from '../src/knowledge/semantics/formationsV3/definitions.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import {
    FORMATION_LIFECYCLE_METADATA_23,
    FORMATION_LIFECYCLE_METADATA_PHASE5C_12,
    FORMATION_LIFECYCLE_METADATA_W1_7,
    getFormationLifecycleMetadataByDefinitionId,
} from '../src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js';
import {
    CONFLICT_VARIANT_B_PHASE_SPECS,
    SHARED_DECLARATIVE_PHASE_SPECS,
    computeCanonicalLifecycleState as computeSharedLifecycleState,
    evaluateChartFormationLifecycles,
    evaluateDynamicFormationLifecycle,
} from '../src/knowledge/semantics/formationsV3/lifecycleEngine.js';
import {
    FORMATION_READINESS_ROSTER,
    SCOPE006_V2_ADDITIVE_ROSTER,
    verifyCandidatePackageStructuralPinning,
} from '../src/knowledge/semantics/formationsV3/scope006FormationReadiness.js';
import {
    canonicalDefDigest as authorityCanonicalDefDigest,
    d2UnitEligibility,
    definitionDigestV1,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {
    computeCanonicalLifecycleState as computePrivateLifecycleState,
} from '../private/formationsV3Ext/canonicalLifecycleEngine.js';
import {
    CONFLICT_VARIANT_DECLARATIVE_PHASE_SPECS,
    DECLARATIVE_PHASE_CATALOG,
    evaluateFormationLifecycleDeclarative,
    getDeclarativePhaseSpec,
} from '../private/formationsV3Ext/declarativePhaseCatalog.js';
import { createInertSpecProbeToken } from '../private/formationsV3Ext/schemaAndAuthority.js';
import {
    castWitnessChart,
    prepareFormationChartV3Ext,
    inspectFormationChartV3Ext,
} from '../private/formationsV3Ext/index.js';
import { createSpecProbeGates, evaluateTuHoaOnStarLeaf } from '../private/formationsV3Ext/operatorsGatedExt.js';
import { prepSynthetic } from './fixtures/formationsV3Charts.mjs';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));

const PROBE_ALL_ACTIVE = createInertSpecProbeToken({
    d3TuHoaActive: true,
    d3AllTuHoaUnanimousActive: true,
    d3AllTuHoaActive: true,
    sp01MarkerActive: true,
    ext01ThanActive: true,
});

const M = 'MATCH';
const N = 'NO_MATCH';
const U = 'UNRESOLVED';

const sig = (status, extra = {}) => ({
    status,
    sourceSupported: true,
    evidenceRefs: ['test:source-ref#1'],
    predicateId: 'test:pred',
    matchedStars: [],
    matchedPalaces: ['menh'],
    reasonCodes: [],
    blockedOperands: [],
    ...extra,
});

test('WS7/WS8: dingpin-08 canonicalDefDigest alignment across definitions, d2FormationAuthority, and v3Execution', () => {
    const dingpinDef = FORMATION_DEFINITIONS_W1_EXT_33.find((d) => d.definitionId === 'W3-GATED-09-DINGPIN-08');
    assert.ok(dingpinDef, 'W3-GATED-09-DINGPIN-08 must exist in FORMATION_DEFINITIONS_W1_EXT_33');
    assert.equal(typeof dingpinDef.definitionDigestV1, 'string');

    const rawDigest = definitionDigestV1(dingpinDef);
    const canonDigest = canonicalDefDigest(dingpinDef);
    const authCanonDigest = authorityCanonicalDefDigest(dingpinDef);
    assert.equal(canonDigest, authCanonDigest);
    assert.equal(canonDigest, dingpinDef.definitionDigestV1);
    assert.notEqual(rawDigest, dingpinDef.definitionDigestV1, 'raw digest includes self-embedded definitionDigestV1');
    assert.equal(definitionsDigestV1(dingpinDef), rawDigest, 'definitionDigestV1 export must remain backward-compatible');

    // d2UnitEligibility must compute canonicalDefDigest (matching dingpinDef.definitionDigestV1)
    const elig = d2UnitEligibility({
        definition: dingpinDef,
        evidenceState: 'COMPLETE',
    });
    assert.equal(elig.definitionDigest, null, 'D2_DIGEST not adopted without authority');
    assert.equal(elig.prospectiveDefinitionDigest, canonDigest);

    // Static check that v3Execution.js uses canonicalDefDigest when indexing formation definitions
    const v3ExecSrc = readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3Execution.js'), 'utf8');
    assert.ok(v3ExecSrc.includes('canonicalDefDigest(def)'), 'v3Execution.js must index definitions via canonicalDefDigest');
});

test('WS7/WS8: SCOPE006_V2_ADDITIVE_ROSTER unitId parity and verifyCandidatePackageStructuralPinning tamper closure', () => {
    // Preserved historical export counts & FD-P57/FD-P58/FREL-01
    assert.equal(FORMATION_READINESS_ROSTER.length, 29);
    assert.ok(TRUSTED_FORMATION_DEFINITIONS.some((d) => d.definitionId === 'FD-P57'));
    assert.ok(TRUSTED_FORMATION_DEFINITIONS.some((d) => d.definitionId === 'FD-P58'));
    assert.ok(TRUSTED_FORMATION_RELATIONS.some((r) => r.relationId === 'FREL-01'));
    assert.ok(FORMATION_DEFINITIONS_PHASE5B_MING_W1.some((d) => d.definitionId === 'W3-W1-COMBO_57'));
    assert.ok(FORMATION_DEFINITIONS_PHASE5B_MING_W1.some((d) => d.definitionId === 'W3-W1-COMBO_58'));

    const c57Entry = SCOPE006_V2_ADDITIVE_ROSTER.find((e) => e.definitionId === 'W3-W1-COMBO_57');
    const c58Entry = SCOPE006_V2_ADDITIVE_ROSTER.find((e) => e.definitionId === 'W3-W1-COMBO_58');
    assert.equal(c57Entry?.unitId, 'P3:formation:khong_kiep_giap_menh:1');
    assert.equal(c58Entry?.unitId, 'P3:formation:kinh_da_giap_menh:1');

    // Cross-check real candidate packages on disk against verifyCandidatePackageStructuralPinning
    const c57Pkg = JSON.parse(readFileSync(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/formation-completion-2026-12/candidates-wave4/khong-kiep-giap-menh/candidate.authored.json'),
        'utf8',
    ));
    const c58Pkg = JSON.parse(readFileSync(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/formation-completion-2026-12/candidates-wave4/kinh-da-giap-menh/candidate.authored.json'),
        'utf8',
    ));
    const dingpinPkg = JSON.parse(readFileSync(
        path.join(REPO_ROOT, 'docs/engineering/release-preparation/formation-completion-2026-12/candidates/luong-trung-hoa-cai/candidate.authored.json'),
        'utf8',
    ));

    for (const [label, pkg] of [['W3-W1-COMBO_57', c57Pkg], ['W3-W1-COMBO_58', c58Pkg], ['W3-GATED-09-DINGPIN-08', dingpinPkg]]) {
        const res = verifyCandidatePackageStructuralPinning(pkg);
        assert.equal(res.ok, true, label);
        assert.deepEqual(res.reasonCodes, [], label);
    }

    // Tamper check 1: definition WITHOUT embedded .definitionDigestV1 (W3-W1-COMBO_57) must fail closed even on coherent digest tamper
    const c57Def = FORMATION_DEFINITIONS_PHASE5B_MING_W1.find((d) => d.definitionId === 'W3-W1-COMBO_57');
    assert.equal(Object.hasOwn(c57Def, 'definitionDigestV1'), false);
    const tamperedDigestPkg = structuredClone(c57Pkg);
    tamperedDigestPkg.definitionRef.definitionDigestV1 = '0'.repeat(64);
    tamperedDigestPkg.candidates[0].definitionDigestV1 = '0'.repeat(64);
    const digRes = verifyCandidatePackageStructuralPinning(tamperedDigestPkg);
    assert.equal(digRes.ok, false);
    assert.ok(digRes.reasonCodes.includes('CATALOG_DEFINITION_DIGEST_MISMATCH'));

    // Tamper check 2: definition WITH embedded .definitionDigestV1 (W3-GATED-09-DINGPIN-08) rejects coherent digest tamper
    const tamperedDingpin = structuredClone(dingpinPkg);
    tamperedDingpin.definitionRef.definitionDigestV1 = 'f'.repeat(64);
    tamperedDingpin.candidates[0].definitionDigestV1 = 'f'.repeat(64);
    const dpRes = verifyCandidatePackageStructuralPinning(tamperedDingpin);
    assert.equal(dpRes.ok, false);
    assert.ok(dpRes.reasonCodes.includes('CATALOG_DEFINITION_DIGEST_MISMATCH'));
    assert.ok(dpRes.reasonCodes.includes('EMBEDDED_CATALOG_DIGEST_MISMATCH'));

    // Tamper check 3: mismatched unitId must fail closed
    const tamperedUnitPkg = structuredClone(c58Pkg);
    tamperedUnitPkg.candidates[0].unitId = 'P3:formation:kinh_da_giap_menh_w1:1';
    const unitRes = verifyCandidatePackageStructuralPinning(tamperedUnitPkg);
    assert.equal(unitRes.ok, false);
    assert.ok(unitRes.reasonCodes.includes('UNIT_ID_MISMATCH'));
});

test('W9-1: clean Thanh Cach with unresolved rescue (breaker=null/NO_MATCH) is not downgraded; active/unresolved breaker still propagates EXPLICITLY_UNRESOLVED', () => {
    for (const [label, compute] of [
        ['shared', computeSharedLifecycleState],
        ['private', computePrivateLifecycleState],
    ]) {
        // Breaker null + rescue UNRESOLVED -> clean FULLY_SATISFIED_THANH_CACH, rescue axis honestly UNRESOLVED
        const cleanNullBrk = compute({
            formationId: 'test_w9_1',
            definitionId: 'TEST-W9-1',
            baseStructure: sig(M),
            establishment: sig(M),
            breaker: null,
            rescue: sig(U, { reasonCodes: ['UNDEFINED_SOURCE_SET'] }),
        });
        assert.equal(cleanNullBrk.ok, true, label);
        assert.equal(cleanNullBrk.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH', label);
        assert.equal(cleanNullBrk.activeStates.includes('EXPLICITLY_UNRESOLVED'), false, label);
        assert.equal(cleanNullBrk.axes.rescue.status, U, label);
        assert.ok(
            cleanNullBrk.reasonCodes.includes('RESCUE_UNRESOLVED')
            || cleanNullBrk.reasonCodes.includes('RESCUE_EVALUATION_UNRESOLVED'),
            label,
        );

        // Breaker NO_MATCH + rescue UNRESOLVED -> clean FULLY_SATISFIED_THANH_CACH
        const cleanNoMatchBrk = compute({
            formationId: 'test_w9_1b',
            definitionId: 'TEST-W9-1B',
            baseStructure: sig(M),
            establishment: sig(M),
            breaker: sig(N),
            rescue: sig(U, { reasonCodes: ['D3_CLOSED'] }),
        });
        assert.equal(cleanNoMatchBrk.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH', label);
        assert.equal(cleanNoMatchBrk.activeStates.includes('EXPLICITLY_UNRESOLVED'), false, label);
        assert.equal(cleanNoMatchBrk.axes.rescue.status, U, label);

        // Breaker MATCH + rescue UNRESOLVED -> FORMATION_BROKEN_PHA_CACH with EXPLICITLY_UNRESOLVED preserved in activeStates
        const brokenUnresRescue = compute({
            formationId: 'test_w9_1c',
            definitionId: 'TEST-W9-1C',
            baseStructure: sig(M),
            establishment: sig(M),
            breaker: sig(M, { predicateId: 'brk:1' }),
            rescue: sig(U, { targetBreakerIds: ['brk:1'] }),
        });
        assert.equal(brokenUnresRescue.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH', label);
        assert.equal(brokenUnresRescue.activeStates.includes('EXPLICITLY_UNRESOLVED'), true, label);

        // Breaker UNRESOLVED + rescue UNRESOLVED -> EXPLICITLY_UNRESOLVED
        const unresBrkUnresRescue = compute({
            formationId: 'test_w9_1d',
            definitionId: 'TEST-W9-1D',
            baseStructure: sig(M),
            establishment: sig(M),
            breaker: sig(U),
            rescue: sig(U),
        });
        assert.equal(unresBrkUnresRescue.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED', label);
        assert.equal(unresBrkUnresRescue.activeStates.includes('EXPLICITLY_UNRESOLVED'), true, label);
    }

    // Real ENGINE_CAST chart: combo_26 on 1971-02-15 h=18 with sp01MarkerActive stays FULLY_SATISFIED_THANH_CACH
    const c26Chart = castWitnessChart({ year: 1971, month: 2, day: 15, hour: 18, gender: 1 }).chart;
    const c26Res = evaluateDynamicFormationLifecycle('FD-V26A', c26Chart, { sp01MarkerActive: true });
    assert.equal(c26Res.ok, true);
    assert.equal(c26Res.canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.equal(c26Res.canonicalLifecycle.axes.rescue.status, U);
    assert.equal(c26Res.canonicalLifecycle.activeStates.includes('EXPLICITLY_UNRESOLVED'), false);
});

test('W9-2 & W9-3: 4-way semantic parity between Shared lifecycleEngine and Private canonicalLifecycleEngine + unsourced/unresolved reinforcement guards', () => {
    const scenarios = [
        {
            name: 'Thanh + Pha (simultaneous establishment + breaker)',
            input: {
                formationId: 's1', definitionId: 'S1',
                baseStructure: sig(M), establishment: sig(M), breaker: sig(M, { predicateId: 'b1' }),
            },
            expectedPrimary: 'FORMATION_BROKEN_PHA_CACH',
            expectedStates: ['BASE_STRUCTURAL_PRESENT', 'FULLY_SATISFIED_THANH_CACH', 'FORMATION_BROKEN_PHA_CACH'],
            expectedContradictory: false,
        },
        {
            name: 'Pha + Bien (simultaneous breaker + transformation without rescue)',
            input: {
                formationId: 's2', definitionId: 'S2',
                baseStructure: sig(M), establishment: sig(M),
                breaker: sig(M, { predicateId: 'b1' }),
                transformation: sig(M, { predicateId: 't1' }),
            },
            expectedPrimary: 'FORMATION_BROKEN_PHA_CACH',
            expectedStates: ['BASE_STRUCTURAL_PRESENT', 'FULLY_SATISFIED_THANH_CACH', 'FORMATION_BROKEN_PHA_CACH', 'FORMATION_TRANSFORMED_BIEN_CACH'],
            expectedContradictory: true,
        },
        {
            name: 'Pha + Cuu Giai (breaker + targeted complete-evidence rescue)',
            input: {
                formationId: 's3', definitionId: 'S3',
                baseStructure: sig(M), establishment: sig(M),
                breaker: sig(M, { predicateId: 'b1' }),
                rescue: sig(M, { predicateId: 'r1', targetBreakerIds: ['b1'] }),
            },
            expectedPrimary: 'CUU_GIAI_RESTORED',
            expectedStates: ['BASE_STRUCTURAL_PRESENT', 'FULLY_SATISFIED_THANH_CACH', 'FORMATION_BROKEN_PHA_CACH', 'CUU_GIAI_RESTORED'],
            expectedContradictory: true,
        },
        {
            name: 'Thanh + sourced reinforcement (headline stays Thanh Cach, FAVOURABLE_REINFORCEMENT in activeStates)',
            input: {
                formationId: 's4', definitionId: 'S4',
                baseStructure: sig(M), establishment: sig(M),
                reinforcement: sig(M, { predicateId: 'rf1' }),
            },
            expectedPrimary: 'FULLY_SATISFIED_THANH_CACH',
            expectedStates: ['BASE_STRUCTURAL_PRESENT', 'FULLY_SATISFIED_THANH_CACH', 'FAVOURABLE_REINFORCEMENT'],
            expectedContradictory: false,
        },
        {
            name: 'Valid unresolved (establishment U) keeps ok: true on both engines',
            input: {
                formationId: 's5', definitionId: 'S5',
                baseStructure: sig(M), establishment: sig(U),
            },
            expectedPrimary: 'EXPLICITLY_UNRESOLVED',
            expectedStates: ['BASE_STRUCTURAL_PRESENT', 'EXPLICITLY_UNRESOLVED'],
            expectedContradictory: false,
        },
    ];

    for (const sc of scenarios) {
        const sh = computeSharedLifecycleState(sc.input);
        const pr = computePrivateLifecycleState(sc.input);
        assert.equal(sh.ok, true, sc.name);
        assert.equal(pr.ok, true, sc.name);
        assert.equal(sh.primaryLifecycleState, sc.expectedPrimary, `${sc.name} shared`);
        assert.equal(pr.primaryLifecycleState, sc.expectedPrimary, `${sc.name} private`);
        assert.deepEqual(sh.activeStates, sc.expectedStates, `${sc.name} shared states`);
        assert.deepEqual(pr.activeStates, sc.expectedStates, `${sc.name} private states`);
        assert.equal(sh.preservedEvidence.contradictorySignalsCoexisting, sc.expectedContradictory, `${sc.name} shared contradictory`);
        assert.equal(pr.preservedEvidence.contradictorySignalsCoexisting, sc.expectedContradictory, `${sc.name} private contradictory`);
    }

    // W9-3: Unsourced reinforcement MUST be rejected (sourceSupported: false OR empty evidenceRefs)
    for (const badReinforcement of [
        sig(M, { sourceSupported: false, evidenceRefs: ['ref:1'] }),
        sig(M, { sourceSupported: true, evidenceRefs: [] }),
    ]) {
        const input = {
            formationId: 'w9_3_unsourced', definitionId: 'W9-3-U',
            baseStructure: sig(M), establishment: sig(M),
            reinforcement: badReinforcement,
        };
        for (const [label, res] of [
            ['shared', computeSharedLifecycleState(input)],
            ['private', computePrivateLifecycleState(input)],
        ]) {
            assert.equal(res.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH', label);
            assert.equal(res.axes.reinforcement.matched, false, label);
            assert.equal(res.axes.reinforcement.sourceSupported, false, label);
            assert.equal(res.activeStates.includes('FAVOURABLE_REINFORCEMENT'), false, label);
            assert.ok(res.reasonCodes.includes('UNSUPPORTED_REINFORCEMENT_IGNORED'), label);
        }
    }

    // W9-3: Non-gating reinforcement: U MUST NOT downgrade clean FULLY_SATISFIED_THANH_CACH
    const unresReinfInput = {
        formationId: 'w9_3_unres', definitionId: 'W9-3-UNRES',
        baseStructure: sig(M), establishment: sig(M),
        reinforcement: sig(U),
    };
    for (const [label, res] of [
        ['shared', computeSharedLifecycleState(unresReinfInput)],
        ['private', computePrivateLifecycleState(unresReinfInput)],
    ]) {
        assert.equal(res.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH', label);
        assert.equal(res.activeStates.includes('EXPLICITLY_UNRESOLVED'), false, label);
        assert.equal(res.axes.reinforcement.status, U, label);
        assert.ok(res.reasonCodes.includes('REINFORCEMENT_UNRESOLVED'), label);
    }
});

test('W9-4: Dynamic vs Declarative parity (combo_01 v1 handle yearStem forwarding & targetBreakerIds, combo_27 AST, patterns-27 flanking Hoa Ky, combo_10 anchors)', () => {
    // 1. combo_01 v1 prepared handle forwards yearStem in declarativePhaseCatalog
    const c01Full = castWitnessChart({ year: 1980, month: 3, day: 1, hour: 12, gender: 1 }).chart;
    const { lunar: _omitLunar, ...c01NoLunar } = c01Full;
    const v1Handle = prepareFormationChart({ chart: c01NoLunar, provenance: { kind: 'ENGINE_CAST' } }).handle;
    const dpcNoStem = evaluateFormationLifecycleDeclarative(v1Handle, 'combo_01', { probeToken: PROBE_ALL_ACTIVE });
    const dpcWithStem = evaluateFormationLifecycleDeclarative(v1Handle, 'combo_01', { probeToken: PROBE_ALL_ACTIVE, yearStem: 'Canh' });
    assert.equal(dpcNoStem.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    assert.equal(dpcNoStem.lifecycle.axes.rescue.status, U);
    assert.equal(dpcWithStem.primaryLifecycleState, 'CUU_GIAI_RESTORED');
    assert.equal(dpcWithStem.lifecycle.axes.rescue.status, M);

    // 2. combo_01 targetBreakerIds & combo_10 anchors parity
    const c01Spec = getDeclarativePhaseSpec('combo_01');
    assert.equal(c01Spec.phases.breaker.predicateId, 'combo_01:breaker_6sat');
    assert.deepEqual(c01Spec.phases.rescue.targetBreakerIds, ['combo_01:breaker_6sat']);
    const c10Spec = getDeclarativePhaseSpec('combo_10');
    assert.deepEqual(c10Spec.anchors, ['menh', 'quan_loc']);

    // 3. combo_27 AST parity (CONV-HOI-HOP-ZONE + undefined_set('nhiều sao xấu xa ác độc'))
    const c27Synth = prepSynthetic({
        menh: 1,
        stars: {
            1: { major: ['Cự Môn'] },
            5: { bad: ['Hỏa Tinh', 'Kình Dương'] },
            9: { bad: ['Đà La'] },
        },
    }).prepared.handle;
    const c27Dyn = evaluateDynamicFormationLifecycle('combo_27', c27Synth);
    const c27Dpc = evaluateFormationLifecycleDeclarative(c27Synth, 'combo_27');
    assert.equal(c27Dyn.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(c27Dpc.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(c27Dpc.reasonCodes.includes('UNDEFINED_SOURCE_SET') || c27Dpc.reasonCodes.includes('CONVENTION_UNASSIGNED'));

    // 4. patterns-27 flanking Hoa Ky parity on real ENGINE_CAST chart 1974-02-01 h=0 (Hoa Ky in flanking, NOT in menh)
    const p27FlankChart = castWitnessChart({ year: 1974, month: 2, day: 1, hour: 0, gender: 1 }).chart;
    const menhPal = p27FlankChart.palaces.find((p) => p.functionId === 'menh');
    assert.equal((menhPal.stars ?? []).some((s) => s.id === 'hoa_ky'), false, 'Hoa Ky must be flanking, not in menh');
    const p27Dyn = evaluateDynamicFormationLifecycle('patterns-27', p27FlankChart, { d3AllTuHoaUnanimousActive: true });
    const p27Dpc = evaluateFormationLifecycleDeclarative(p27FlankChart, 'patterns-27', { probeToken: PROBE_ALL_ACTIVE });
    assert.equal(p27Dyn.canonicalLifecycle.primaryLifecycleState, 'FORMATION_TRANSFORMED_BIEN_CACH');
    assert.equal(p27Dpc.primaryLifecycleState, 'FORMATION_TRANSFORMED_BIEN_CACH');
});

test('W9-5: evaluateSchoolAndVariantOutcomes evaluates full phase specs per variant (FD-V26A parity) & FD-C60A/B in declarative catalog', () => {
    const c26Chart = castWitnessChart({ year: 1971, month: 2, day: 15, hour: 18, gender: 1 }).chart;
    const directA = evaluateDynamicFormationLifecycle('FD-V26A', c26Chart, { sp01MarkerActive: true });
    const directB = evaluateDynamicFormationLifecycle('FD-V26B', c26Chart, { sp01MarkerActive: true });

    assert.equal(
        directA.variantOutcomes['FD-V26A'].primaryLifecycleState,
        directA.canonicalLifecycle.primaryLifecycleState,
    );
    assert.equal(
        directB.variantOutcomes['FD-V26A'].primaryLifecycleState,
        directA.canonicalLifecycle.primaryLifecycleState,
    );
    assert.equal(
        directA.variantOutcomes['FD-V26B'].primaryLifecycleState,
        directB.canonicalLifecycle.primaryLifecycleState,
    );
    assert.equal(directB.variantOutcomes['FD-V26A'].axes.rescue.status, U);

    // FD-C60A & FD-C60B present in CONFLICT_VARIANT_DECLARATIVE_PHASE_SPECS and fail closed CAPTURE_BOUND_NO_VERBATIM_SPAN
    assert.equal(CONFLICT_VARIANT_DECLARATIVE_PHASE_SPECS.length, 15);
    assert.ok(getDeclarativePhaseSpec('FD-C60A'));
    assert.ok(getDeclarativePhaseSpec('FD-C60B'));
    const c60Synth = prepSynthetic({
        menh: 1,
        stars: { 1: { major: ['Phá Quân'] }, 5: { bad: ['Hỏa Tinh', 'Linh Tinh'] } },
    }).prepared.handle;
    for (const cid of ['FD-C60A', 'FD-C60B']) {
        const dpc = evaluateFormationLifecycleDeclarative(c60Synth, cid);
        assert.notEqual(dpc.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    }
});

test('W9-6: combo_15 Than-only activeAnchors on 1970-02-09 h=8 prevents false sharedAnchors on menh', () => {
    const c15Chart = castWitnessChart({ year: 1970, month: 2, day: 9, hour: 8, gender: 1 }).chart;
    const dyn = evaluateDynamicFormationLifecycle('combo_15', c15Chart, { d3AllTuHoaUnanimousActive: true, ext01ThanActive: true });
    const dpc = evaluateFormationLifecycleDeclarative(c15Chart, 'combo_15', { probeToken: PROBE_ALL_ACTIVE });

    assert.equal(dyn.canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.equal(dpc.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.deepEqual(dyn.anchors, ['menh', 'than']);
    assert.deepEqual(dyn.activeAnchors, ['than']);
    assert.deepEqual(dpc.anchors, ['menh', 'than']);
    assert.deepEqual(dpc.activeAnchors, ['than']);

    const batch = evaluateChartFormationLifecycles(c15Chart, { d3AllTuHoaUnanimousActive: true, ext01ThanActive: true });
    const c15Pairs = batch.crossFormationAnalysis.coOccurringFormations.filter(
        (p) => p.formations.includes('combo_15'),
    );
    assert.ok(c15Pairs.length > 0, 'combo_15 should co-occur with active menh formations on 1970-02-09 h=8');
    for (const pair of c15Pairs) {
        assert.equal(
            pair.sharedAnchors.includes('menh'),
            false,
            `combo_15 active only at than must not falsely claim shared menh with ${pair.formations.join('/')}`,
        );
    }
});

test('W9-7: W3-W1-COMBO_57 metadata + declarative spec, Q-19.5 breaker parity on combo_11 & combo_38, and preserved catalog lengths + LF hygiene', () => {
    // Preserved historical exported array lengths
    assert.equal(SHARED_DECLARATIVE_PHASE_SPECS.length, 86);
    assert.equal(CONFLICT_VARIANT_B_PHASE_SPECS.length, 10);
    assert.equal(DECLARATIVE_PHASE_CATALOG.length, 27);
    assert.equal(FORMATION_LIFECYCLE_METADATA_23.length, 23);
    assert.equal(FORMATION_LIFECYCLE_METADATA_W1_7.length, 7);
    assert.equal(FORMATION_LIFECYCLE_METADATA_PHASE5C_12.length, 12);

    // W3-W1-COMBO_57 metadata & declarative spec distinct from historical FD-P57
    const metaW1 = getFormationLifecycleMetadataByDefinitionId('W3-W1-COMBO_57');
    const metaHist = getFormationLifecycleMetadataByDefinitionId('FD-P57');
    assert.ok(metaW1);
    assert.equal(metaW1.historicalDefinitionId, 'FD-P57');
    assert.ok(metaW1.sources.some((r) => r.includes('w1_shisi_A.txt:L30-34')));
    assert.ok(metaHist);
    assert.equal(metaHist.evidenceHoldReason, 'UNSOURCED_PEER_NO_PRIMARY_SPAN');
    assert.deepEqual(metaHist.sources, []);
    assert.ok(getDeclarativePhaseSpec('W3-W1-COMBO_57'));

    const c57Chart = castWitnessChart({ year: 1971, month: 10, day: 19, hour: 10, gender: 1 }).chart;
    assert.equal(evaluateDynamicFormationLifecycle('W3-W1-COMBO_57', c57Chart).canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(evaluateFormationLifecycleDeclarative(c57Chart, 'W3-W1-COMBO_57').primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(
        evaluateDynamicFormationLifecycle('W3-W1-COMBO_57', c57Chart, { d3AllTuHoaUnanimousActive: true }).canonicalLifecycle.primaryLifecycleState,
        'FORMATION_TRANSFORMED_BIEN_CACH',
    );
    assert.equal(
        evaluateFormationLifecycleDeclarative(c57Chart, 'W3-W1-COMBO_57', { probeToken: PROBE_ALL_ACTIVE }).primaryLifecycleState,
        'FORMATION_TRANSFORMED_BIEN_CACH',
    );
    assert.equal(evaluateDynamicFormationLifecycle('FD-P57', c57Chart).canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');

    // Q-19.5 breaker parity on combo_11 (1970-01-05 h=4) and combo_38 (1970-01-03 h=6)
    const c11Chart = castWitnessChart({ year: 1970, month: 1, day: 5, hour: 4, gender: 1 }).chart;
    for (const defId of ['FD-V11A', 'FD-V11B']) {
        const dyn = evaluateDynamicFormationLifecycle(defId, c11Chart);
        const dpc = evaluateFormationLifecycleDeclarative(c11Chart, defId);
        assert.equal(dyn.canonicalLifecycle.axes.fullSatisfaction.satisfied, true, defId);
        assert.equal(dyn.canonicalLifecycle.axes.breaker.status, U, defId);
        assert.equal(dyn.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED', defId);
        assert.equal(dpc.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED', defId);
        assert.equal(dpc.lifecycle.axes.breaker.status, U, defId);
    }

    const c38Chart = castWitnessChart({ year: 1970, month: 1, day: 3, hour: 6, gender: 1 }).chart;
    const dyn38B = evaluateDynamicFormationLifecycle('FD-V38B', c38Chart);
    const dpc38B = evaluateFormationLifecycleDeclarative(c38Chart, 'FD-V38B');
    assert.equal(dyn38B.canonicalLifecycle.axes.fullSatisfaction.satisfied, true);
    assert.equal(dyn38B.canonicalLifecycle.axes.breaker.status, U);
    assert.equal(dyn38B.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(dpc38B.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(dpc38B.lifecycle.axes.breaker.status, U);

    // LF-only and zero trailing whitespace across all modified Phase 6A files
    const modifiedFiles = [
        'backend/src/knowledge/semantics/formationsV3/definitions.js',
        'backend/src/knowledge/semantics/formationsV3/catalogW1Ext.js',
        'backend/src/knowledge/semantics/domainContracts/d2FormationAuthority.js',
        'backend/src/knowledge/v3Release/v3Execution.js',
        'backend/src/knowledge/semantics/formationsV3/scope006FormationReadiness.js',
        'backend/src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js',
        'backend/src/knowledge/semantics/formationsV3/lifecycleEngine.js',
        'backend/private/formationsV3Ext/canonicalLifecycleEngine.js',
        'backend/private/formationsV3Ext/declarativePhaseCatalog.js',
        'backend/private/formationsV3Ext/evaluateExt.js',
        'backend/private/formationsV3Ext/operatorsBasicExt.js',
        'backend/private/formationsV3Ext/operatorsGatedExt.js',
        'backend/test/phase6aFormationLifecycleHardening.test.mjs',
    ];
    for (const rel of modifiedFiles) {
        const raw = readFileSync(path.join(REPO_ROOT, rel));
        assert.equal(raw.includes(0x0d), false, `CRLF found in ${rel}`);
        const text = raw.toString('utf8');
        for (const [idx, line] of text.split('\n').entries()) {
            assert.equal(/[ \t]+$/.test(line), false, `Trailing whitespace at ${rel}:${idx + 1}`);
        }
    }
});

test('SEC-F01..05 & CODE-F03: provenance preservation, B3 stem cross-check, alias conflicts, Proxy/mismatch digest guards, and v1 birthStemFact forwarding', () => {
    const c01Full = castWitnessChart({ year: 1980, month: 3, day: 1, hour: 12, gender: 1 }).chart;
    const { lunar: _omit01, ...c01NoLunar } = c01Full;

    // SEC-F01 (1): options.provenance cannot erase lunarYearUncertain on a prepared handle
    const uncertainHandle = prepareFormationChart({
        chart: c01NoLunar,
        provenance: { kind: 'ENGINE_CAST', lunarYearUncertain: true },
    }).handle;
    const uncertRes = evaluateFormationLifecycleDeclarative(uncertainHandle, 'combo_01', {
        probeToken: PROBE_ALL_ACTIVE,
        yearStem: 'Canh',
        provenance: { kind: 'ENGINE_CAST', lunarYearUncertain: false },
    });
    assert.equal(uncertRes.ok, false);
    assert.equal(uncertRes.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(uncertRes.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN'));

    // SEC-F01 (2): options.provenance cannot upgrade SYNTHETIC_PARTIAL handle to ENGINE_CAST
    const partialSynth = prepSynthetic({
        menh: 3,
        stars: { 3: { major: ['Tử Vi', 'Thiên Phủ'] } },
    }).prepared.handle;
    const partialAttempt = evaluateFormationLifecycleDeclarative(partialSynth, 'combo_01', {
        yearStem: 'Canh',
        provenance: { kind: 'ENGINE_CAST' },
    });
    assert.equal(partialAttempt.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(partialAttempt.lifecycle.axes.fullSatisfaction.status, U);

    // SEC-F02: convertB3(chart.input) cross-check catches forged yearStem even when chart.lunar is absent
    const forgedPrep = prepareFormationChartV3Ext({
        chart: c01NoLunar,
        provenance: { kind: 'ENGINE_CAST' },
        yearStem: 'Giáp', // 1980-03-01 is Canh, not Giáp
    });
    assert.equal(forgedPrep.valid, true);
    assert.equal(inspectFormationChartV3Ext(forgedPrep.handle).extFacts.birthStem.status, 'CONFLICT');
    assert.equal(inspectFormationChartV3Ext(forgedPrep.handle).extFacts.birthStem.reasonCode, 'BIRTH_STEM_FACT_CONFLICT');

    const v1NoLunar01 = prepareFormationChart({ chart: c01NoLunar, provenance: { kind: 'ENGINE_CAST' } }).handle;
    const forgedDpc = evaluateFormationLifecycleDeclarative(v1NoLunar01, 'combo_01', {
        probeToken: PROBE_ALL_ACTIVE,
        yearStem: 'Giáp',
    });
    assert.equal(forgedDpc.lifecycle.axes.rescue.status, U);
    assert.ok(forgedDpc.phaseTreeResults.rescue.blocked.some((b) => b.reasonCode === 'BIRTH_STEM_FACT_CONFLICT'));

    // SEC-F02: forged yearStem against chart.input in shared catalogW1Ext.js (combo_15 on 1970-02-09 h=8 = Canh)
    const c15Full = castWitnessChart({ year: 1970, month: 2, day: 9, hour: 8, gender: 1 }).chart;
    const { lunar: _omit15, ...c15NoLunar } = c15Full;
    const forgedDyn15 = evaluateDynamicFormationLifecycle('combo_15', c15NoLunar, {
        d3AllTuHoaUnanimousActive: true,
        ext01ThanActive: true,
        yearStem: 'Bính',
    });
    assert.equal(forgedDyn15.canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(forgedDyn15.canonicalLifecycle.reasonCodes.includes('BIRTH_STEM_FACT_CONFLICT'));

    // SEC-F02: readBirthStemIndex rejects status:'VALID' with missing/non-integer canIndex and forged chart.lunar.canName
    const probeGates = createSpecProbeGates({ d3TuHoaActive: true });
    const badFactLeaf = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'tam_phuong_tu_chinh' },
        { handle: v1NoLunar01, birthStemFact: { status: 'VALID', canIndex: 'not-an-int' } },
        {},
        probeGates,
    );
    assert.equal(badFactLeaf.status, U);
    assert.equal(badFactLeaf.reasonCode, 'BIRTH_STEM_FACT_CONFLICT');

    const badNameChart = { ...c01NoLunar, lunar: { canName: 'Giáp' } };
    const badNameHandle = prepareFormationChart({ chart: badNameChart, provenance: { kind: 'ENGINE_CAST' } }).handle;
    const badNameLeaf = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', huaId: 'hoa_loc', target: 'menh', at: 'tam_phuong_tu_chinh' },
        badNameHandle,
        {},
        probeGates,
    );
    assert.equal(badNameLeaf.status, U);
    assert.equal(badNameLeaf.reasonCode, 'BIRTH_STEM_FACT_CONFLICT');

    // SEC-F03: conflicting stem & time aliases fail closed instead of silently dropping
    const conflictStemRes = evaluateFormationLifecycleDeclarative(v1NoLunar01, 'combo_01', {
        yearStem: 'Canh',
        birthStem: 'Giáp',
    });
    assert.equal(conflictStemRes.ok, false);
    assert.ok(conflictStemRes.reasonCodes.includes('BIRTH_STEM_FACT_CONFLICT'));

    const conflictHourRes = evaluateFormationLifecycleDeclarative(v1NoLunar01, 'combo_01', {
        hour: 8,
        birthTime: 10,
    });
    assert.equal(conflictHourRes.ok, false);
    assert.ok(conflictHourRes.reasonCodes.includes('BIRTH_TIME_FACT_CONFLICT'));

    const conflictBranchRes = evaluateFormationLifecycleDeclarative(v1NoLunar01, 'combo_01', {
        hourBranch: 'Thìn',
        birthTime: { hourBranch: 'Ngọ' },
    });
    assert.equal(conflictBranchRes.ok, false);
    assert.ok(conflictBranchRes.reasonCodes.includes('BIRTH_TIME_FACT_CONFLICT'));

    // SEC-F05: canonicalDefDigest rejects Proxy & accessor-bearing definitions without firing traps;
    // d2UnitEligibility flags mismatched embedded definitionDigestV1
    let trapFired = 0;
    const proxyDef = new Proxy({ definitionId: 'FAKE' }, {
        get() { trapFired += 1; return 'boom'; },
        ownKeys() { trapFired += 1; return ['definitionId']; },
    });
    const getterDef = {
        definitionId: 'FAKE-G',
        get definitionDigestV1() { trapFired += 1; return '0'.repeat(64); },
    };
    assert.equal(canonicalDefDigest(proxyDef), null);
    assert.equal(authorityCanonicalDefDigest(proxyDef), null);
    assert.equal(canonicalDefDigest(getterDef), null);
    assert.equal(authorityCanonicalDefDigest(getterDef), null);
    assert.equal(trapFired, 0);

    const dingpinDef = FORMATION_DEFINITIONS_W1_EXT_33.find((d) => d.definitionId === 'W3-GATED-09-DINGPIN-08');
    const tamperedDef = { ...dingpinDef, definitionDigestV1: '0'.repeat(64) };
    const eligTampered = d2UnitEligibility({ definition: tamperedDef, evidenceState: 'COMPLETE' });
    assert.equal(eligTampered.eligibleForUnit, false);
    assert.ok(eligTampered.reasons.includes('EMBEDDED_DEFINITION_DIGEST_MISMATCH'));

    // CODE-F03: W3-W1-COMBO_57 on v1 prepared handle (stripped lunar) + yearStem:'Tân' resolves via evaluateV1LeafInExtContext
    const c57Full = castWitnessChart({ year: 1971, month: 10, day: 19, hour: 10, gender: 1 }).chart;
    const { lunar: _omit57, ...c57NoLunar } = c57Full;
    const v1NoLunar57 = prepareFormationChart({ chart: c57NoLunar, provenance: { kind: 'ENGINE_CAST' } }).handle;
    const c57NoStem = evaluateFormationLifecycleDeclarative(v1NoLunar57, 'W3-W1-COMBO_57', { probeToken: PROBE_ALL_ACTIVE });
    const c57WithStem = evaluateFormationLifecycleDeclarative(v1NoLunar57, 'W3-W1-COMBO_57', {
        probeToken: PROBE_ALL_ACTIVE,
        yearStem: 'Tân',
    });
    const c57ForgedStem = evaluateFormationLifecycleDeclarative(v1NoLunar57, 'W3-W1-COMBO_57', {
        probeToken: PROBE_ALL_ACTIVE,
        yearStem: 'Giáp',
    });
    assert.equal(c57NoStem.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(c57WithStem.primaryLifecycleState, 'FORMATION_TRANSFORMED_BIEN_CACH');
    assert.equal(c57ForgedStem.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(c57ForgedStem.phaseTreeResults.establishment.blocked.some((b) => b.reasonCode === 'BIRTH_STEM_FACT_CONFLICT'));
});
