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
    FORMATION_EXCLUSIONS_EXT_V2,
    FORMATION_EXCLUSIONS_V1,
    FORMATION_EXCLUSIONS_VARIANT_B_V1,
    analyzeFormationSet,
} from '../src/knowledge/semantics/formationsV3/structure.js';
import {
    FORMATION_READINESS_ROSTER,
    SC05_FOUR_AXIS_LIFECYCLE_ENUMS,
    SCOPE006_V2_ADDITIVE_ROSTER,
    validateScope006FourAxisLifecycleDto,
    verifyCandidatePackageStructuralPinning,
} from '../src/knowledge/semantics/formationsV3/scope006FormationReadiness.js';
import {
    SC05_FOUR_AXIS_LIFECYCLE_ENUMS as INDEX_SC05_ENUMS,
    validateScope006FourAxisLifecycleDto as indexValidateSc05Dto,
} from '../src/knowledge/semantics/formationsV3/index.js';
import {
    canonicalDefDigest as authorityCanonicalDefDigest,
    d2UnitEligibility,
    definitionDigestV1,
    evaluateScope006AuthorityGates,
    evaluateScope006GatePolicy,
    isD2P3Tier1Allowed,
    isScope006CapabilityAuthorized,
} from '../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import {
    canonicalDefDigest as v3ExecutionCanonicalDefDigest,
} from '../src/knowledge/v3Release/v3Execution.js';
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
import { ALL_STAR_IDS, prepSynthetic } from './fixtures/formationsV3Charts.mjs';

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

    // Static check that v3Execution.js uses canonicalDefDigest with Proxy/accessor guard when indexing formation definitions
    const v3ExecSrc = readFileSync(path.join(REPO_ROOT, 'backend/src/knowledge/v3Release/v3Execution.js'), 'utf8');
    assert.ok(v3ExecSrc.includes('canonicalDefDigest(def)'), 'v3Execution.js must index definitions via canonicalDefDigest');
    assert.ok(v3ExecSrc.includes('hasProxyOrAccessorDeep(def)'), 'v3Execution.js canonicalDefDigest must guard Proxy/accessor inputs');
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
        'backend/src/knowledge/semantics/formationsV3/structure.js',
        'backend/src/knowledge/semantics/formationsV3/index.js',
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

test('Section 5 Defect 1: resolveAstNodeByLeafPath parses .items[N] before .item so dingfu-02 resolves activeAnchors to tai_bach only', () => {
    const chart = castWitnessChart({ year: 1970, month: 1, day: 10, hour: 4, gender: 1 }).chart;
    const dyn = evaluateDynamicFormationLifecycle('dingfu-02', chart);
    assert.equal(dyn.canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.deepEqual(dyn.anchors, ['menh', 'tai_bach']);
    assert.deepEqual(dyn.activeAnchors, ['tai_bach']);
    assert.deepEqual(dyn.matchedStarIds, ['thai_am', 'thai_duong', 'vu_khuc']);

    const batch = evaluateChartFormationLifecycles(chart);
    const pair = batch.crossFormationAnalysis.coOccurringFormations.find(
        (p) => p.formations.includes('dingfu-02') && p.formations.includes('dingfu-03'),
    );
    assert.ok(pair, 'dingfu-02 and dingfu-03 should co-occur on 1970-01-10 h=4');
    assert.deepEqual(pair.sharedAnchors, [], 'dingfu-02 active at tai_bach must not falsely share menh with dingfu-03');
    assert.deepEqual(pair.sharedPalaceBranches, []);
    assert.equal(pair.tptcLinked, true, 'tai_bach and menh are Tam Hợp (TPTC) linked');
});

test('Section 5 Defect 2: evaluateSchoolAndVariantOutcomes preserves school MATCH/UNRESOLVED when parent baseEval is NO_MATCH', () => {
    const chartFeb10 = castWitnessChart({ year: 1970, month: 2, day: 10, hour: 0, gender: 1 }).chart;
    const feb10 = evaluateDynamicFormationLifecycle('combo_04', chartFeb10);
    assert.equal(feb10.canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');
    assert.equal(feb10.schoolOutcomes.T1_TAN_BIEN.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(feb10.schoolOutcomes.W1_QUANSHU.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(feb10.schoolOutcomes.TRUNG_CHAU.primaryLifecycleState, 'NOT_APPLICABLE');
    assert.equal(feb10.schoolDisagreement.divergesOnChart, true);
    assert.ok(feb10.schoolDisagreement.reasonCodes.includes('SCHOOL_LIFECYCLE_DIVERGENCE'));
    assert.equal(feb10.schoolDisagreement.winner, null);

    const chartJan10 = castWitnessChart({ year: 1970, month: 1, day: 10, hour: 0, gender: 1 }).chart;
    const jan10 = evaluateDynamicFormationLifecycle('combo_04', chartJan10);
    assert.equal(jan10.canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');
    assert.equal(jan10.schoolOutcomes.W1_QUANSHU.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.equal(jan10.schoolOutcomes.T1_TAN_BIEN.primaryLifecycleState, 'NOT_APPLICABLE');
    assert.equal(jan10.schoolOutcomes.TRUNG_CHAU.primaryLifecycleState, 'NOT_APPLICABLE');
    assert.equal(jan10.schoolDisagreement.divergesOnChart, true);
    assert.ok(jan10.schoolDisagreement.reasonCodes.includes('SCHOOL_LIFECYCLE_DIVERGENCE'));
    assert.equal(jan10.schoolDisagreement.winner, null);
});

test('Section 5 Defect 3: signature-level school divergence populates SCHOOL_LIFECYCLE_DIVERGENCE even when primaryLifecycleState matches', () => {
    const chartJan10 = castWitnessChart({ year: 1970, month: 1, day: 10, hour: 0, gender: 1 }).chart;
    const res47 = evaluateDynamicFormationLifecycle('combo_47', chartJan10);
    const states = Object.values(res47.schoolDisagreement.bySchool);
    assert.ok(states.length >= 2);
    assert.equal(new Set(states).size, 1, 'all schools share the same primaryLifecycleState on 1970-01-10 h=0');
    assert.equal(res47.schoolDisagreement.divergesOnChart, true, 'school axis signatures still diverge');
    assert.ok(
        res47.schoolDisagreement.reasonCodes.includes('SCHOOL_LIFECYCLE_DIVERGENCE'),
        'reasonCodes must include SCHOOL_LIFECYCLE_DIVERGENCE when school signatures diverge',
    );
    assert.equal(res47.schoolDisagreement.winner, null);
});

test('Section 5 Defect 4: CO_OCCURRING_OPPOSING_OUTCOMES excludes non-broken PARTIALLY_SATISFIED and EXPLICITLY_UNRESOLVED', () => {
    // 1. Clean FULLY_SATISFIED (FD-P3-28 at menh Hợi with Tham Lang + Đà La) vs non-broken PARTIALLY_SATISFIED (FD-V12A base-only Tham+Vũ at menh Hợi) -> NO opposing contradiction
    const synthCleanVsPartial = prepSynthetic({
        menh: 12,
        castStarIds: ALL_STAR_IDS,
        stars: {
            12: { major: ['Tham Lang', 'Vũ Khúc'], bad: ['Đà La'] },
        },
    }).prepared.handle;
    const partialBatch = evaluateChartFormationLifecycles(synthCleanVsPartial, {
        formationIds: ['FD-P3-28', 'FD-V12A'],
    });
    assert.equal(partialBatch.byDefinitionId['FD-P3-28'].canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.equal(partialBatch.byDefinitionId['FD-V12A'].canonicalLifecycle.primaryLifecycleState, 'PARTIALLY_SATISFIED');
    assert.equal(partialBatch.byDefinitionId['FD-V12A'].canonicalLifecycle.axes.breaker.matched, false);
    assert.equal(
        partialBatch.crossFormationAnalysis.contradictions.some((c) => c.kind === 'CO_OCCURRING_OPPOSING_OUTCOMES'),
        false,
        'non-broken PARTIALLY_SATISFIED must not trigger CO_OCCURRING_OPPOSING_OUTCOMES',
    );

    // 2. EXPLICITLY_UNRESOLVED (FD-V11A has Q-19.5 unresolved breaker; activeStates includes FULLY_SATISFIED + EXPLICITLY_UNRESOLVED)
    // vs genuine FORMATION_BROKEN_PHA_CACH (combo_04 with Sát Phá Tham + Kình Dương in tam phương) -> NO opposing contradiction
    const synthUnresolvedVsBroken = prepSynthetic({
        menh: 3,
        castStarIds: ALL_STAR_IDS,
        stars: {
            3: { major: ['Thất Sát'] },
            7: { major: ['Phá Quân'], bad: ['Kình Dương'] },
            9: { major: ['Tử Vi', 'Thiên Phủ'] },
            11: { major: ['Tham Lang'] },
        },
    }).prepared.handle;
    const unrBatch = evaluateChartFormationLifecycles(synthUnresolvedVsBroken, {
        formationIds: ['FD-V11A', 'combo_04'],
    });
    assert.equal(unrBatch.byDefinitionId['FD-V11A'].canonicalLifecycle.primaryLifecycleState, 'EXPLICITLY_UNRESOLVED');
    assert.ok(unrBatch.byDefinitionId['FD-V11A'].canonicalLifecycle.activeStates.includes('FULLY_SATISFIED_THANH_CACH'));
    assert.equal(unrBatch.byFormationId['combo_04'].canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    assert.equal(
        unrBatch.crossFormationAnalysis.contradictions.some((c) => c.kind === 'CO_OCCURRING_OPPOSING_OUTCOMES'),
        false,
        'EXPLICITLY_UNRESOLVED entry must not trigger CO_OCCURRING_OPPOSING_OUTCOMES',
    );

    // 3. Genuine unbroken FULLY_SATISFIED (FD-P3-28 at menh Hợi with Tham Lang + Đà La) vs genuine FORMATION_BROKEN_PHA_CACH (combo_04) at shared menh Hợi -> MUST emit CO_OCCURRING_OPPOSING_OUTCOMES
    const synthCleanVsBroken = prepSynthetic({
        menh: 12,
        castStarIds: ALL_STAR_IDS,
        stars: {
            12: { major: ['Tham Lang'], bad: ['Đà La'] },
            4: { major: ['Phá Quân'], bad: ['Kình Dương'] },
            8: { major: ['Thất Sát'] },
        },
    }).prepared.handle;
    const oppBatch = evaluateChartFormationLifecycles(synthCleanVsBroken, {
        formationIds: ['FD-P3-28', 'combo_04'],
    });
    assert.equal(oppBatch.byDefinitionId['FD-P3-28'].canonicalLifecycle.primaryLifecycleState, 'FULLY_SATISFIED_THANH_CACH');
    assert.equal(oppBatch.byFormationId['combo_04'].canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    const opp = oppBatch.crossFormationAnalysis.contradictions.find((c) => c.kind === 'CO_OCCURRING_OPPOSING_OUTCOMES');
    assert.ok(opp, 'genuine unbroken satisfaction vs genuine breaker on shared palace must emit CO_OCCURRING_OPPOSING_OUTCOMES');
    assert.deepEqual(opp.sharedPalaceBranches, [12]);
    assert.equal(opp.netting, false);
    assert.equal(opp.winner, null);
});

test('Section 5 Defect 5: matchedStarIds, sharedPalaceBranches, menhThanCoincidence, sharedStars, tptcLinked, and tuanTrietAffectedFormations', () => {
    // 1. Check matchedStarIds, sharedPalaceBranches, sharedStars, tptcLinked=false (same branch), and tuanTrietAffectedFormations (Tuần)
    const baseMenhThan = prepSynthetic({
        menh: 12,
        labels: { 12: 'MỆNH / THÂN' },
        tuan: [12],
        castStarIds: ALL_STAR_IDS,
        stars: {
            12: { major: ['Tham Lang'], bad: ['Đà La'] },
            4: { major: ['Phá Quân'], bad: ['Kình Dương'] },
            8: { major: ['Thất Sát'] },
        },
    });
    const mtHandle = prepareFormationChart({
        chart: baseMenhThan.chart,
        provenance: { kind: 'SYNTHETIC_PARTIAL', castStarIds: [...ALL_STAR_IDS], markersCast: true },
    }).handle;

    const batchA = evaluateChartFormationLifecycles(mtHandle, {
        formationIds: ['FD-P3-28', 'combo_04'],
    });
    assert.deepEqual(batchA.byDefinitionId['FD-P3-28'].matchedStarIds, ['da_la', 'tham_lang']);
    assert.ok(batchA.byFormationId['combo_04'].matchedStarIds.includes('tham_lang'));
    const pairA = batchA.crossFormationAnalysis.coOccurringFormations[0];
    assert.ok(pairA);
    assert.deepEqual(pairA.sharedPalaceBranches, [12]);
    assert.deepEqual(pairA.sharedStars, ['tham_lang']);
    assert.equal(pairA.tptcLinked, false, 'same branch diff === 0 is not TPTC {4,6,8}');
    assert.equal(pairA.menhThanCoincidence, false);

    // Tuần marker observation on branch 12 without altering lifecycle states
    const tt = batchA.crossFormationAnalysis.tuanTrietAffectedFormations;
    assert.equal(tt.length, 2);
    for (const item of tt) {
        assert.deepEqual(item.markers, ['tuan']);
        assert.equal(item.effectAuthorized, false);
        assert.equal(item.blockingContract, 'SP-01');
        assert.equal(item.netting, false);
        assert.equal(item.winner, null);
    }

    // 2. Real Mệnh-Thân đồng cung chart (1970-01-01 h=0): menhThanCoincidence === true & resolved sharedPalaceBranches
    const realMt = castWitnessChart({ year: 1970, month: 1, day: 1, hour: 0, gender: 1 }).chart;
    const menhPal = realMt.palaces.find((p) => p.functionId === 'menh');
    assert.equal(menhPal.isThan, true, '1970-01-01 h=0 must be a Mệnh-Thân đồng cung chart');
    const mtBatch = evaluateChartFormationLifecycles(realMt, { d3AllTuHoaUnanimousActive: true, ext01ThanActive: true });
    const mtCoincPairs = mtBatch.crossFormationAnalysis.coOccurringFormations.filter((p) => p.menhThanCoincidence === true);
    assert.ok(mtCoincPairs.length > 0, 'Mệnh-Thân đồng cung chart must detect menhThanCoincidence pairs');
    for (const p of mtCoincPairs) {
        assert.ok(p.sharedPalaceBranches.includes(menhPal.branchId));
    }

    // 3. Real non-coincident Thân chart (1970-02-09 h=8, Thân cư Tài Bạch at branch 7): combo_15 (activeAnchors:['than']) + combo_30 (menh) -> sharedStars + tptcLinked=true
    const c15Real = castWitnessChart({ year: 1970, month: 2, day: 9, hour: 8, gender: 1 }).chart;
    const c15Batch = evaluateChartFormationLifecycles(c15Real, { d3AllTuHoaUnanimousActive: true, ext01ThanActive: true });
    const pair1530 = c15Batch.crossFormationAnalysis.coOccurringFormations.find(
        (p) => p.formations.includes('combo_15') && p.formations.includes('combo_30'),
    );
    assert.ok(pair1530);
    assert.deepEqual(pair1530.sharedStars, ['cu_mon', 'thai_duong']);
    assert.equal(pair1530.tptcLinked, true);
    assert.equal(pair1530.menhThanCoincidence, false);

    // 4. Triệt marker observation on active anchor palace
    const trietBase = prepSynthetic({
        menh: 12,
        triet: [12],
        castStarIds: ALL_STAR_IDS,
        stars: { 12: { major: ['Tham Lang'], bad: ['Đà La'] } },
    });
    const trietHandle = prepareFormationChart({
        chart: trietBase.chart,
        provenance: { kind: 'SYNTHETIC_PARTIAL', castStarIds: [...ALL_STAR_IDS], markersCast: true },
    }).handle;
    const trietBatch = evaluateChartFormationLifecycles(trietHandle, { formationIds: ['FD-P3-28'] });
    assert.equal(trietBatch.crossFormationAnalysis.tuanTrietAffectedFormations.length, 1);
    assert.deepEqual(trietBatch.crossFormationAnalysis.tuanTrietAffectedFormations[0].markers, ['triet']);
    assert.equal(trietBatch.crossFormationAnalysis.tuanTrietAffectedFormations[0].blockingContract, 'SP-01');
});

test('Section 5 Defect 6: FORMATION_EXCLUSIONS_VARIANT_B_V1 and analyzeFormationSet hardening', () => {
    assert.equal(FORMATION_EXCLUSIONS_V1.length, 2);
    assert.equal(FORMATION_EXCLUSIONS_EXT_V2.length, 6);
    assert.deepEqual(
        FORMATION_EXCLUSIONS_VARIANT_B_V1.map((r) => r.exclusionId),
        ['FX-03B', 'FX-04B', 'FX-06B', 'FX-07B'],
    );

    // Contested school lifecycle + CUU_GIAI_RESTORED support + polarityContrastsWithoutTransformation disruption + duplicate IDs + sharedAnchorOverlaps + Variant B exclusions
    const lcRescuedContrast = computeSharedLifecycleState({
        formationId: 'combo_99',
        definitionId: 'SYN-99',
        baseStructure: sig(M, { predicateId: 'syn99:base' }),
        establishment: sig(M, { predicateId: 'syn99:est' }),
        polarityContrastSignals: ['polarity_contrast_observed'],
    });
    const lcRescuedOnly = computeSharedLifecycleState({
        formationId: 'combo_98',
        definitionId: 'SYN-98',
        baseStructure: sig(M, { predicateId: 'syn98:base' }),
        establishment: sig(N, { predicateId: 'syn98:est' }),
        breaker: sig(M, { predicateId: 'syn98:brk' }),
        rescue: sig(M, { predicateId: 'syn98:rsc', targetBreakerIds: ['syn98:brk'] }),
    });
    const chartJan10 = castWitnessChart({ year: 1970, month: 1, day: 10, hour: 0, gender: 1 }).chart;
    const lcSchoolDiv = evaluateDynamicFormationLifecycle('combo_04', chartJan10);

    const analysis = analyzeFormationSet(
        [
            { definitionId: 'FD-01', status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
            { definitionId: 'FD-01', status: 'DOES_NOT_APPLY', matchedAnchors: [], reasonCodes: [] }, // duplicate must NOT mask FX-03B
            { definitionId: 'FD-V55B', status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
            { definitionId: 'FD-P3-28', status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
            { definitionId: 'FD-V12B', status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
        ],
        { lifecycles: [lcRescuedContrast, lcRescuedOnly, lcSchoolDiv] },
    );

    assert.equal(analysis.interactions.extendedExclusionChecks.length, 6, 'historical extendedExclusionChecks length preserved');
    assert.equal(analysis.interactions.variantBExclusionChecks.length, 4);
    assert.equal(analysis.interactions.variantBExclusionChecks.find((c) => c.exclusionId === 'FX-03B').state, 'VIOLATED');
    assert.equal(analysis.interactions.variantBExclusionChecks.find((c) => c.exclusionId === 'FX-04B').state, 'VIOLATED');
    assert.deepEqual(analysis.interactions.duplicateDefinitionIds, ['FD-01']);
    assert.ok(analysis.interactions.unresolvedConflicts.includes('FD-01'));
    assert.ok(analysis.interactions.unresolvedConflicts.includes('FD-V55B'));
    assert.ok(analysis.interactions.unresolvedConflicts.includes('FD-V12B'));
    assert.ok(analysis.interactions.unresolvedConflicts.includes('W3-DISP-02-COMBO_04'), 'contested school divergence must enter unresolvedConflicts');
    assert.ok(
        analysis.interactions.contestedLifecycles.some((c) => c.id === 'W3-DISP-02-COMBO_04' && c.schoolDivergence === true),
        'school divergence lifecycle must appear in contestedLifecycles',
    );
    assert.ok(
        analysis.interactions.coexistingSupportAndDisruption.some((c) => c.id === 'SYN-99'),
        'polarityContrastsWithoutTransformation must count as disruption in coexistingSupportAndDisruption',
    );
    assert.ok(
        analysis.interactions.coexistingSupportAndDisruption.some((c) => c.id === 'SYN-98'),
        'CUU_GIAI_RESTORED must count as support in coexistingSupportAndDisruption',
    );
    assert.ok(
        analysis.interactions.sharedAnchorOverlaps.some(
            (o) => o.definitions.includes('FD-01') && o.definitions.includes('FD-V55B') && o.sharedAnchors.includes('menh'),
        ),
        'sharedAnchorOverlaps must detect shared anchors across simultaneousQualifying',
    );
    assert.equal(analysis.precedence, 'NONE');
    assert.equal(analysis.netting, false);

    // lifecycleEngine also enforces FX-03B/FX-06B when FD-V55B is evaluated
    const synthFx06B = prepSynthetic({
        menh: 7,
        castStarIds: ALL_STAR_IDS,
        stars: { 7: { major: ['Thái Dương'] } },
    }).prepared.handle;
    // Valid Ngọ Thái Dương chart: FD-V55B base is active while FD-02 (Vô Chính Diệu) is NOT_APPLICABLE -> FX-06B stays CONSISTENT (no false violation)
    const fx06BValidRes = evaluateChartFormationLifecycles(synthFx06B, { formationIds: ['FD-02', 'FD-V55B'] });
    assert.equal(fx06BValidRes.byDefinitionId['FD-02'].canonicalLifecycle.primaryLifecycleState, 'NOT_APPLICABLE');
    assert.equal(fx06BValidRes.byDefinitionId['FD-V55B'].canonicalLifecycle.axes.baseStructure.satisfied, true);
    assert.equal(fx06BValidRes.crossFormationAnalysis.exclusionConflicts.length, 0, 'valid Ngọ chart must not falsely violate FX-06B');
    // Impossible dual-positive set in analyzeFormationSet: FD-02 + FD-V55B -> FX-06B VIOLATED, W3-PURE-05-DINGGUI-18 + FD-V12B -> FX-07B VIOLATED
    const fx06B07BSet = analyzeFormationSet([
        { definitionId: 'FD-02', status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
        { definitionId: 'FD-V55B', status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
        { definitionId: 'W3-PURE-05-DINGGUI-18', status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
        { definitionId: 'FD-V12B', status: 'APPLIES', matchedAnchors: ['menh'], reasonCodes: [] },
    ]);
    assert.equal(fx06B07BSet.interactions.variantBExclusionChecks.find((c) => c.exclusionId === 'FX-06B').state, 'VIOLATED');
    assert.equal(fx06B07BSet.interactions.variantBExclusionChecks.find((c) => c.exclusionId === 'FX-07B').state, 'VIOLATED');
    assert.ok(fx06B07BSet.interactions.unresolvedConflicts.includes('FD-02'));
    assert.ok(fx06B07BSet.interactions.unresolvedConflicts.includes('FD-V55B'));
    assert.ok(fx06B07BSet.interactions.unresolvedConflicts.includes('W3-PURE-05-DINGGUI-18'));
    assert.ok(fx06B07BSet.interactions.unresolvedConflicts.includes('FD-V12B'));
    // Construct impossible dual-base fixture: FD-01 (requires Dần/Thân + Tử/Phủ) vs FD-V55B (base requires Thái Dương at Mệnh)
    // On menh=3 with Tử Vi, Thiên Phủ, Thái Dương: FD-01 base is satisfied AND FD-V55B base (Thái Dương at menh) is satisfied -> FX-03B violated!
    const synthFx03B = prepSynthetic({
        menh: 3,
        stars: { 3: { major: ['Tử Vi', 'Thiên Phủ', 'Thái Dương'] } },
    }).prepared.handle;
    const fx03BRes = evaluateChartFormationLifecycles(synthFx03B, { formationIds: ['FD-01', 'FD-V55B'] });
    assert.ok(
        fx03BRes.crossFormationAnalysis.exclusionConflicts.some((c) => c.exclusionId === 'FX-03B' && c.state === 'VIOLATED'),
        'evaluateChartFormationLifecycles must enforce FX-03B for Variant B FD-V55B',
    );
});

test('Section 5 Review Fixes F-01..F-03: canonicalDefDigest hostile inputs, combo_04 baseEval=M school parity, and markersKnown gate', () => {
    // F-01: canonicalDefDigest across definitions.js, d2FormationAuthority.js, and v3Execution.js
    const digestFns = [
        ['definitions.js', canonicalDefDigest],
        ['d2FormationAuthority.js', authorityCanonicalDefDigest],
        ['v3Execution.js', v3ExecutionCanonicalDefDigest],
    ];
    let traps = 0;

    // 1. Top-level revoked Proxy must return null (not throw TypeError in Array.isArray)
    const revocable = Proxy.revocable({ definitionId: 'REV' }, {
        get() { traps += 1; return 'x'; },
    });
    revocable.revoke();

    // 2. Callable Proxy (top-level and nested)
    const callableProxy = new Proxy(() => {}, {
        get() { traps += 1; return 'x'; },
        ownKeys() { traps += 1; return []; },
    });
    const nestedCallable = { definitionId: 'FN-P', nested: callableProxy };

    // 3. Function with toJSON getter (top-level and nested)
    const fnWithToJson = () => {};
    Object.defineProperty(fnWithToJson, 'toJSON', {
        enumerable: true,
        get() { traps += 1; return () => ({ forged: true }); },
    });
    const nestedFnToJson = { definitionId: 'FN-J', nested: fnWithToJson };

    // 4. Array with Proxy prototype
    const arrWithProxyProto = [1, 2];
    Object.setPrototypeOf(arrWithProxyProto, new Proxy(Array.prototype, {
        get() { traps += 1; return undefined; },
    }));
    const nestedProxyProtoArr = { definitionId: 'ARR-P', nested: arrWithProxyProto };

    // 5. Non-plain built-ins (Date, Map)
    const dateHostile = { definitionId: 'DATE', d: new Date('2026-01-01T00:00:00Z') };
    const mapHostile = { definitionId: 'MAP', m: new Map([['a', 1]]) };

    // 6. Own __proto__ key and symbol key
    const ownProtoHostile = JSON.parse('{"definitionId":"PROTO","__proto__":{"polluted":true}}');
    const symHostile = { definitionId: 'SYM', [Symbol('s')]: 1 };

    // 7. Excessive nesting depth (> 32), BigInt, Symbol value, and sparse huge-length array (SEC-01)
    let deepHostile = { leaf: 1 };
    for (let i = 0; i < 40; i += 1) deepHostile = { next: deepHostile };
    const bigIntHostile = { a: 1n };
    const symValHostile = { a: Symbol('x') };
    const sparseArrHostile = (() => { const a = []; a.length = 100000; return { a }; })();

    const hostileCases = [
        ['revokedProxy', revocable.proxy],
        ['callableProxy', callableProxy],
        ['nestedCallable', nestedCallable],
        ['fnWithToJson', fnWithToJson],
        ['nestedFnToJson', nestedFnToJson],
        ['nestedProxyProtoArr', nestedProxyProtoArr],
        ['dateHostile', dateHostile],
        ['mapHostile', mapHostile],
        ['ownProtoHostile', ownProtoHostile],
        ['symHostile', symHostile],
        ['deepHostile', deepHostile],
        ['bigIntHostile', bigIntHostile],
        ['symValHostile', symValHostile],
        ['sparseArrHostile', sparseArrHostile],
    ];

    const dingpinDef = FORMATION_DEFINITIONS_W1_EXT_33.find((d) => d.definitionId === 'W3-GATED-09-DINGPIN-08');
    for (const [label, fn] of digestFns) {
        assert.equal(fn(dingpinDef), dingpinDef.definitionDigestV1, `${label} must still digest valid dingpin-08`);
        for (const [caseName, payload] of hostileCases) {
            assert.equal(fn(payload), null, `${label} must fail closed (null) on ${caseName}`);
        }
    }

    // SEC-03 & SEC-04: hostile Proxy definition & non-string definitionDigestV1 across d2FormationAuthority entry points
    const hostileAuthorityProxy = new Proxy({ definitionId: 'FD-V07A', usage: 'source_bound' }, {
        get() { traps += 1; return 'forged'; },
        ownKeys() { traps += 1; return ['definitionId']; },
    });
    assert.equal(isD2P3Tier1Allowed(hostileAuthorityProxy), false);
    assert.equal(isScope006CapabilityAuthorized('MDC-SCOPE006-FORM/2#S6-D3-NATAL', hostileAuthorityProxy), false);
    const gatePolicyProxy = evaluateScope006GatePolicy({ definition: hostileAuthorityProxy });
    assert.equal(gatePolicyProxy.authorized, false);
    assert.ok(gatePolicyProxy.failClosedReasons.includes('DEFINITION_INVALID'));
    const authGatesProxy = evaluateScope006AuthorityGates({ definition: hostileAuthorityProxy });
    assert.equal(authGatesProxy.authorized, false);
    assert.ok(authGatesProxy.failClosedReasons.includes('DEFINITION_INVALID'));
    const eligProxy = d2UnitEligibility({ definition: hostileAuthorityProxy, evidenceState: 'COMPLETE' });
    assert.equal(eligProxy.eligibleForUnit, false);
    assert.ok(eligProxy.reasons.includes('DEFINITION_DIGEST_INVALID'));

    const nonStringDigestDef = { ...dingpinDef, definitionDigestV1: 123 };
    const eligNonString = d2UnitEligibility({ definition: nonStringDigestDef, evidenceState: 'COMPLETE' });
    assert.equal(eligNonString.eligibleForUnit, false);
    assert.ok(eligNonString.reasons.includes('EMBEDDED_DEFINITION_DIGEST_MISMATCH'));

    assert.equal(traps, 0, 'zero Proxy/accessor traps may fire across all hostile digest & authority inputs');

    // SEC-06 & SEC-07: sparse formationIds array fails closed; non-array exclusions in analyzeFormationSet does not throw
    const sparseFormationIds = ['combo_01', , 'combo_02']; // eslint-disable-line no-sparse-arrays
    const sparseChart = castWitnessChart({ year: 1970, month: 1, day: 10, hour: 4, gender: 1 }).chart;
    const sparseRes = evaluateChartFormationLifecycles(sparseChart, { formationIds: sparseFormationIds });
    assert.equal(sparseRes.ok, false);
    assert.ok(sparseRes.reasonCodes.includes('INVALID_FORMATION_IDS'));
    const nonArrExcl = analyzeFormationSet([], { exclusions: null });
    assert.deepEqual(nonArrExcl.exclusionChecks, []);

    // F-02: combo_04 with baseEval=M, estRes=U, breaker=M -> schoolOutcomes.W1_QUANSHU matches canonicalLifecycle (FORMATION_BROKEN_PHA_CACH, base=true, brk=true)
    const synthCombo04Broken = prepSynthetic({
        menh: 12,
        castStarIds: ALL_STAR_IDS,
        stars: {
            12: { major: ['Tham Lang'] },
            4: { major: ['Phá Quân'], bad: ['Kình Dương'] },
            8: { major: ['Thất Sát'] },
        },
    }).prepared.handle;
    const c04Res = evaluateDynamicFormationLifecycle('combo_04', synthCombo04Broken);
    assert.equal(c04Res.canonicalLifecycle.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    assert.equal(c04Res.canonicalLifecycle.axes.baseStructure.satisfied, true);
    assert.equal(c04Res.canonicalLifecycle.axes.breaker.matched, true);
    assert.equal(c04Res.schoolOutcomes.W1_QUANSHU.primaryLifecycleState, 'FORMATION_BROKEN_PHA_CACH');
    assert.equal(c04Res.schoolOutcomes.W1_QUANSHU.axes.baseStructure.satisfied, true);
    assert.equal(c04Res.schoolOutcomes.W1_QUANSHU.axes.breaker.matched, true);

    // F-03: SYNTHETIC_PARTIAL without markersCast: true (markersKnown === false) must NOT populate tuanTrietAffectedFormations
    const unmarkedSynth = prepSynthetic({
        menh: 12,
        tuan: [12],
        triet: [12],
        castStarIds: ALL_STAR_IDS,
        stars: { 12: { major: ['Tham Lang'], bad: ['Đà La'] } },
    }).prepared.handle; // prepSynthetic does not set markersCast: true -> markersKnown === false
    const unmarkedBatch = evaluateChartFormationLifecycles(unmarkedSynth, { formationIds: ['FD-P3-28'] });
    assert.deepEqual(
        unmarkedBatch.crossFormationAnalysis.tuanTrietAffectedFormations,
        [],
        'markersKnown === false handle must not emit tuanTrietAffectedFormations observations',
    );
});

test('Section 5 Defect 7: includeVariants: true appends all 10 CONFLICT_VARIANT_B_PHASE_SPECS with zero self-overlap', () => {
    const chart = castWitnessChart({ year: 1970, month: 1, day: 10, hour: 4, gender: 1 }).chart;
    const defaultBatch = evaluateChartFormationLifecycles(chart);
    assert.equal(defaultBatch.totalSpecsEvaluated, 86);
    assert.equal(defaultBatch.duplicateInputCount, 0);

    const varBatch = evaluateChartFormationLifecycles(chart, { includeVariants: true });
    assert.equal(varBatch.totalInputCount, 96);
    assert.equal(varBatch.totalSpecsEvaluated, 96);
    assert.equal(varBatch.duplicateInputCount, 0);
    for (const spec of CONFLICT_VARIANT_B_PHASE_SPECS) {
        assert.ok(varBatch.byDefinitionId[spec.definitionId], `missing Variant B ${spec.definitionId}`);
    }
    for (const pair of varBatch.crossFormationAnalysis.coOccurringFormations) {
        assert.notEqual(
            pair.formations[0],
            pair.formations[1],
            `Variant A/B of same formation ${pair.formations[0]} must never self-overlap in coOccurringFormations`,
        );
    }
});

test('P6E-T005A AC2: SC05_FOUR_AXIS_LIFECYCLE_ENUMS and inert validateScope006FourAxisLifecycleDto fail closed on all invalid/spoofed DTOs', () => {
    // Re-export identity & deep-frozen exact enum parity with formationLifecycleMetadata.js
    assert.equal(INDEX_SC05_ENUMS, SC05_FOUR_AXIS_LIFECYCLE_ENUMS);
    assert.equal(indexValidateSc05Dto, validateScope006FourAxisLifecycleDto);
    assert.equal(Object.isFrozen(SC05_FOUR_AXIS_LIFECYCLE_ENUMS), true);
    assert.deepEqual(SC05_FOUR_AXIS_LIFECYCLE_ENUMS, {
        thanhCach: ['SOURCE_BACKED', 'UNRESOLVED'],
        phaCach: ['UNRESOLVED', 'QUALIFIER_HELD', 'DISPUTED_HELD'],
        bienCach: ['UNRESOLVED'],
        cuuGiai: ['UNRESOLVED', 'GATED_HELD'],
    });
    for (const meta of [...FORMATION_LIFECYCLE_METADATA_23, ...FORMATION_LIFECYCLE_METADATA_W1_7, ...FORMATION_LIFECYCLE_METADATA_PHASE5C_12]) {
        const pl = meta.publicLifecycle;
        assert.ok(SC05_FOUR_AXIS_LIFECYCLE_ENUMS.thanhCach.includes(pl.thanhCach), meta.combinationId);
        assert.ok(SC05_FOUR_AXIS_LIFECYCLE_ENUMS.phaCach.includes(pl.phaCach), meta.combinationId);
        assert.ok(SC05_FOUR_AXIS_LIFECYCLE_ENUMS.bienCach.includes(pl.bienCach), meta.combinationId);
        assert.ok(SC05_FOUR_AXIS_LIFECYCLE_ENUMS.cuuGiai.includes(pl.cuuGiai), meta.combinationId);
    }

    const validBase = {
        thanhCach: 'SOURCE_BACKED',
        phaCach: 'QUALIFIER_HELD',
        bienCach: 'UNRESOLVED',
        cuuGiai: 'GATED_HELD',
        witnessIds: ['W-COMBO-01-POS-1', '1970-01-15:h8'],
        sourceAttribution: 'Tan Bien 19.2.15 (source authentication UNRESOLVED)',
        winner: null,
        netting: false,
        scoring: 'NONE',
        publication: 'WITHHELD',
    };

    const assertInertLocks = (res) => {
        assert.equal(Object.isFrozen(res), true);
        assert.equal(res.scope005PublicServingAllowed, false);
        assert.equal(res.publication, 'WITHHELD');
        assert.equal(res.editorialRelease, 'WITHHELD');
        assert.equal(res.interpretationAllowed, false);
        assert.equal(res.scoring, 'NONE');
        assert.equal(res.netting, false);
        assert.equal(res.winner, null);
    };

    // Valid DTOs (string + object sourceAttribution, all valid axis combinations)
    const okStr = validateScope006FourAxisLifecycleDto(validBase);
    assert.equal(okStr.ok, true);
    assert.equal(okStr.status, 'VALID_INERT');
    assert.deepEqual(okStr.reasonCodes, []);
    assert.deepEqual(okStr.axes, {
        thanhCach: 'SOURCE_BACKED',
        phaCach: 'QUALIFIER_HELD',
        bienCach: 'UNRESOLVED',
        cuuGiai: 'GATED_HELD',
    });
    assertInertLocks(okStr);

    const okObj = validateScope006FourAxisLifecycleDto({
        ...validBase,
        thanhCach: 'UNRESOLVED',
        phaCach: 'DISPUTED_HELD',
        cuuGiai: 'UNRESOLVED',
        sourceAttribution: { sourceId: 'thai-thu-lang-tan-bien', locator: '19.2.15', tags: ['unverified'] },
    });
    assert.equal(okObj.ok, true);
    assert.equal(okObj.status, 'VALID_INERT');
    assertInertLocks(okObj);

    // Invalid enum values on each axis
    for (const [axis, badVal] of [
        ['thanhCach', 'APPLIES'],
        ['phaCach', 'BROKEN'],
        ['bienCach', 'TRANSFORMED'],
        ['cuuGiai', 'RESTORED'],
    ]) {
        const res = validateScope006FourAxisLifecycleDto({ ...validBase, [axis]: badVal });
        assert.equal(res.ok, false, axis);
        assert.ok(res.reasonCodes.includes(`INVALID_AXIS_VALUE:${axis}`), axis);
        assertInertLocks(res);
    }

    // Missing axis / missing required key
    for (const axis of ['thanhCach', 'phaCach', 'bienCach', 'cuuGiai', 'witnessIds', 'sourceAttribution']) {
        const copy = { ...validBase };
        delete copy[axis];
        const res = validateScope006FourAxisLifecycleDto(copy);
        assert.equal(res.ok, false, `missing ${axis}`);
        assert.ok(res.reasonCodes.includes(`MISSING_REQUIRED_KEY:${axis}`), `missing ${axis}`);
        assertInertLocks(res);
    }

    // Lock violations: winner, netting, scoring, publication
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, winner: 'SCHOOL_A' }).reasonCodes.includes('WINNER_MUST_BE_NULL'));
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, netting: true }).reasonCodes.includes('NETTING_MUST_BE_FALSE'));
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, scoring: 'NUMERIC' }).reasonCodes.includes('SCORING_MUST_BE_NONE'));
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, publication: 'RELEASED' }).reasonCodes.includes('PUBLICATION_MUST_BE_WITHHELD'));

    // Extra & spoof keys (top-level + nested inside sourceAttribution)
    for (const spoofKey of ['approved', 'authorized', 'score', 'rank', 'ownerAuthorized', 'forceRelease']) {
        const res = validateScope006FourAxisLifecycleDto({ ...validBase, [spoofKey]: true });
        assert.equal(res.ok, false, spoofKey);
        assert.ok(res.reasonCodes.includes(`SPOOF_KEY_REJECTED:${spoofKey}`), spoofKey);
        assertInertLocks(res);
    }
    const extraRes = validateScope006FourAxisLifecycleDto({ ...validBase, unexpectedField: 'x' });
    assert.equal(extraRes.ok, false);
    assert.ok(extraRes.reasonCodes.includes('UNEXPECTED_KEY:unexpectedField'));

    const nestedSpoof = validateScope006FourAxisLifecycleDto({
        ...validBase,
        sourceAttribution: { sourceId: 'tan-bien', approved: true },
    });
    assert.equal(nestedSpoof.ok, false);
    assert.ok(nestedSpoof.reasonCodes.includes('SPOOF_KEY_REJECTED:sourceAttribution.approved'));

    // Proxy (top-level & nested) and getter/accessor traps MUST NOT fire
    let traps = 0;
    const topProxy = new Proxy(validBase, {
        get() { traps += 1; return 'forged'; },
        ownKeys() { traps += 1; return []; },
    });
    const proxyRes = validateScope006FourAxisLifecycleDto(topProxy);
    assert.equal(proxyRes.ok, false);
    assert.ok(proxyRes.reasonCodes.includes('PROXY_REJECTED'));

    const witnessProxy = new Proxy(['W-1'], { get() { traps += 1; return 'W-1'; } });
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, witnessIds: witnessProxy }).reasonCodes.includes('PROXY_REJECTED:witnessIds'));

    const attrProxy = new Proxy({ sourceId: 'x' }, { get() { traps += 1; return 'x'; } });
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, sourceAttribution: attrProxy }).reasonCodes.includes('PROXY_REJECTED:sourceAttribution'));

    const getterDto = { ...validBase };
    Object.defineProperty(getterDto, 'thanhCach', {
        enumerable: true,
        get() { traps += 1; return 'SOURCE_BACKED'; },
    });
    const getterRes = validateScope006FourAxisLifecycleDto(getterDto);
    assert.equal(getterRes.ok, false);
    assert.ok(getterRes.reasonCodes.includes('NON_DATA_DESCRIPTOR_REJECTED:thanhCach'));
    assert.equal(traps, 0, 'zero Proxy/getter traps may fire');

    // Prototype pollution, custom proto, symbol key, non-enumerable key
    const protoPolluted = JSON.parse(JSON.stringify(validBase).replace('{', '{"__proto__":{"polluted":true},'));
    assert.equal(validateScope006FourAxisLifecycleDto(protoPolluted).ok, false);
    const customProto = Object.assign(Object.create({ inherited: 1 }), validBase);
    assert.ok(validateScope006FourAxisLifecycleDto(customProto).reasonCodes.includes('INVALID_PROTOTYPE'));
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, [Symbol('s')]: 1 }).reasonCodes.includes('SYMBOL_KEY_REJECTED'));
    const nonEnumDto = { ...validBase };
    Object.defineProperty(nonEnumDto, 'hidden', { enumerable: false, value: 1 });
    assert.ok(validateScope006FourAxisLifecycleDto(nonEnumDto).reasonCodes.includes('NON_DATA_DESCRIPTOR_REJECTED:hidden'));

    // witnessIds & sourceAttribution bounds/leak checks
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, witnessIds: 'W-1' }).reasonCodes.includes('INVALID_WITNESS_IDS'));
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, witnessIds: [''] }).reasonCodes.includes('INVALID_WITNESS_ID:0'));
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, witnessIds: Array(65).fill('W-1') }).reasonCodes.includes('WITNESS_IDS_TOO_MANY'));
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, witnessIds: ['bad id!'] }).reasonCodes.includes('INVALID_WITNESS_ID:0'));
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, sourceAttribution: '   ' }).reasonCodes.includes('EMPTY_SOURCE_ATTRIBUTION'));
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, sourceAttribution: '紫微斗數' }).reasonCodes.includes('HAN_CHAR_LEAKED:sourceAttribution'));
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, sourceAttribution: 'backend/private/formationsV3Ext/x.js' }).reasonCodes.includes('PRIVATE_LEAK_DETECTED:sourceAttribution'));

    // E-01: extra own properties on witnessIds or nested arrays in sourceAttribution fail closed
    const witnessWithExtraProp = Object.assign(['W-1'], { approved: true });
    assert.ok(validateScope006FourAxisLifecycleDto({ ...validBase, witnessIds: witnessWithExtraProp }).reasonCodes.includes('INVALID_WITNESS_IDS'));
    const tagsWithExtraProp = Object.assign(['ok'], { approved: true });
    assert.ok(validateScope006FourAxisLifecycleDto({
        ...validBase,
        sourceAttribution: { sourceId: 'tan-bien', tags: tagsWithExtraProp },
    }).reasonCodes.includes('INVALID_ATTRIBUTION_VALUE:sourceAttribution.tags'));

    // E-02: control/format chars and >64-char keys in sourceAttribution fail closed
    const longKey = 'k'.repeat(65);
    assert.ok(validateScope006FourAxisLifecycleDto({
        ...validBase,
        sourceAttribution: { [longKey]: 'tan-bien' },
    }).reasonCodes.includes(`ATTRIBUTION_KEY_TOO_LONG:sourceAttribution.${longKey}`));
    assert.ok(validateScope006FourAxisLifecycleDto({
        ...validBase,
        sourceAttribution: { 'bad\u200bkey': 'tan-bien' },
    }).reasonCodes.includes('CONTROL_CHAR_REJECTED:sourceAttribution.bad\u200bkey'));
    assert.ok(validateScope006FourAxisLifecycleDto({
        ...validBase,
        sourceAttribution: 'tan-bien\u2028line2',
    }).reasonCodes.includes('CONTROL_CHAR_REJECTED:sourceAttribution'));
});
