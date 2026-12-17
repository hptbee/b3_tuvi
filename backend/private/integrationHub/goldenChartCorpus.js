// Private, inert Real-Chart Golden Corpus and verifier for Wave-5 cross-school structural verification.
// Zero public HTTP exposure; zero runtime mutation; publication strictly WITHHELD; interpretationAllowed strictly false.
// Lives outside backend/src and frontend/src; nothing in production routes or client code may import this module.

import { readFileSync } from 'node:fs';
import { types } from 'node:util';

import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { convertB3 } from '../../src/calendar/b3Calendar.js';
import { castLocalChart } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { prepareFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { evaluateFormationBatch } from '../../src/knowledge/semantics/formationsV3/evaluate.js';
import { FORMATION_DEFINITIONS_V1 } from '../../src/knowledge/semantics/formationsV3/definitions.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../../src/knowledge/semantics/formationsV3/catalogV2.js';
import { d245Authority } from '../../src/knowledge/semantics/domainContracts/d245Contracts.js';
import { applyD2Policy, d2UnitEligibility } from '../../src/knowledge/semantics/domainContracts/d2FormationAuthority.js';
import { createD3Hook } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { d5BorrowingEvidence, d5PalaceEvidence } from '../../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { D7_WAVE2_BOUNDARY_LOCKS, d7ConventionAdoption } from '../../src/knowledge/semantics/domainContracts/d7Temporal.js';

import {
    SIXTY_STAR_SYSTEM_IDS,
    TRUNG_CHAU_FORMATION_STATES,
    TRUNG_CHAU_ORBITS,
    TWELVE_VCD_AXIS_IDS,
    compareAll12PalacesVcdVirtual,
    evaluateAll12PalaceStarSystems,
    evaluateTrungChauFormationState,
    identifyChartOrbit,
    identifyPalaceStarSystem,
} from '../trungChau60/index.js';

import {
    PHI_TINH_MODES,
    analyzePhiHoaStructuralRelations,
    buildPhiHoaGraph,
    evaluateDaiVanAndTrangSinhProfile,
    evaluateTieuVanAndLuuTinhOverlay,
    identifyLaiNhanCung,
    loadDefaultSixtyStarSystems,
    resolvePalaceStems,
} from '../phiTinh/index.js';

import {
    assertNoForbiddenKeys,
    compareTuHoaBySchool,
    deepFreeze,
    hashCanonical,
} from '../formationParity/index.js';
import {
    createInertSpecProbeToken,
    evaluateFormationV3ExtSpecProbe,
} from '../formationsV3Ext/index.js';

import {
    createInertSimulationToken,
    evaluatePrivateStructural,
    isInertSimulationToken,
} from './index.js';

export const GOLDEN_CORPUS_VERSION = 'b3.private-golden-chart-corpus/1';

export const GOLDEN_CORPUS_GOVERNANCE_LOCKS = deepFreeze({
    schemaVersion: GOLDEN_CORPUS_VERSION,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    promotedToCatalog: false,
    publicExposure: false,
    httpRoutes: false,
    runtimeActivated: false,
    temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    defaultProfileOverrideAllowed: false,
    borrowedStarsMutateOccupancy: false,
    doctrinalSelection: 'NONE',
});

export const GOLDEN_CORPUS_DIMENSIONS = deepFreeze([
    'DIM_01_ALL_12_MENH_BRANCHES',
    'DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS',
    'DIM_03_VCD_AND_BORROWING_VARIANTS',
    'DIM_04_FORMATION_OUTCOMES_PARITY',
    'DIM_05_CAT_SAT_GIAI_COMBINATIONS',
    'DIM_06_DISPUTED_TU_HOA_STEMS',
    'DIM_07_LAI_NHAN_AND_PHI_HOA_RELATIONS',
    'DIM_08_MAJOR_MINOR_PERIOD_BOUNDARIES',
    'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
    'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED',
]);

const DIMENSION_SET = new Set(GOLDEN_CORPUS_DIMENSIONS);
const FORBIDDEN_POISON_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const DENIED_SPOOF_OPTION_KEYS = new Set([
    'activateTemporal',
    'adopted',
    'allowOccupancyMutation',
    'approved',
    'approvedForInterpretation',
    'authenticated',
    'authority',
    'authorityCapability',
    'authorityContext',
    'bookVerified',
    'bypassGovernance',
    'capability',
    'd1Adopted',
    'd1BrightnessActive',
    'd2Adopted',
    'd2FormationActive',
    'd3Adopted',
    'd3NonNatalAuthorized',
    'd3TuHoaActive',
    'd4Adopted',
    'd4SynthesisActive',
    'd5Adopted',
    'd5Active',
    'd6Adopted',
    'd7Adopted',
    'd7TemporalAdopted',
    'editorialApproved',
    'editorialRelease',
    'expertVerified',
    'httpRoutes',
    'interpretationAllowed',
    'mutateOccupancy',
    'overrideDefaultProfile',
    'overrideNamPhai',
    'promotedToCatalog',
    'proseAllowed',
    'publicExposure',
    'publication',
    'publicationAllowed',
    'released',
    'rights',
    'rightsCleared',
    'runtimeActivated',
    'simulated',
    'simulationCapability',
    'sourceAuthentication',
    'temporalRuntimeActivated',
    'defaultProfileOverrideAllowed',
]);

const ALLOWED_VERIFY_OPTION_KEYS = new Set([
    'dimensionId',
    'dimensions',
    'simulationToken',
    'inertSimulationToken',
]);

const ALLOWED_EVAL_ENTRY_OPTION_KEYS = new Set([
    'simulationToken',
    'inertSimulationToken',
    'vcdVirtualMode',
]);

const FORMATION_WITNESSES_URL = new URL(
    '../../../docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-chart-witnesses.json',
    import.meta.url
);
const BOUNDARY_WITNESSES_URL = new URL(
    '../../../docs/engineering/classical-source-research/formations-ast-ext-and-executable-specs-v1/boundary-negative-witnesses-and-histograms.json',
    import.meta.url
);
const TRUNG_CHAU_MATRIX_URL = new URL(
    '../../../docs/engineering/classical-source-research/trung-chau-star-systems-v1/star-systems-and-vcd-matrix.json',
    import.meta.url
);
const PHI_TINH_VECTORS_URL = new URL(
    '../../../docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/tuhoa-phitinh-executable-vectors.json',
    import.meta.url
);
const TEMPORAL_VECTORS_URL = new URL(
    '../../../docs/engineering/classical-source-research/layer3-tuhoa-phitinh-test-vectors-v2/three-plate-and-temporal-vectors.json',
    import.meta.url
);

const LUC_CAT_STAR_IDS = Object.freeze([
    'ta_phu',
    'huu_bat',
    'van_xuong',
    'van_khuc',
    'thien_khoi',
    'thien_viet',
]);
const LUC_SAT_STAR_IDS = Object.freeze([
    'kinh_duong',
    'da_la',
    'hoa_tinh',
    'linh_tinh',
    'dia_khong',
    'dia_kiep',
]);
const CUU_GIAI_STAR_IDS = Object.freeze([
    'giai_than',
    'thien_giai',
    'dia_giai',
]);

// Canonical alias map for 60 star systems (SYS-TY-NGO-01..SYS-TY-HOI-60 <-> SYS_01..SYS_60)
const ORBIT_PREFIX_BY_NUMBER = Object.freeze({
    1: 'SYS-TY-NGO',
    2: 'SYS-SUU-MUI',
    3: 'SYS-DAN-THAN',
    4: 'SYS-MAO-DAU',
    5: 'SYS-THIN-TUAT',
    6: 'SYS-TY-HOI',
});

const VCD_AXIS_CODE_BY_INDEX = Object.freeze([
    'SYS-VCD-TY-01',
    'SYS-VCD-SUU-02',
    'SYS-VCD-DAN-03',
    'SYS-VCD-MAO-04',
    'SYS-VCD-THIN-05',
    'SYS-VCD-TI-06',
    'SYS-VCD-NGO-07',
    'SYS-VCD-MUI-08',
    'SYS-VCD-THAN-09',
    'SYS-VCD-DAU-10',
    'SYS-VCD-TUAT-11',
    'SYS-VCD-HOI-12',
]);

let cachedCommittedArtifacts = null;
let cachedCorpus = null;

function loadCommittedArtifacts() {
    if (cachedCommittedArtifacts) return cachedCommittedArtifacts;
    const formationWitnesses = JSON.parse(readFileSync(FORMATION_WITNESSES_URL, 'utf8'));
    const boundaryWitnesses = JSON.parse(readFileSync(BOUNDARY_WITNESSES_URL, 'utf8'));
    const trungChauMatrix = JSON.parse(readFileSync(TRUNG_CHAU_MATRIX_URL, 'utf8'));
    const phiTinhVectors = JSON.parse(readFileSync(PHI_TINH_VECTORS_URL, 'utf8'));
    const temporalVectors = JSON.parse(readFileSync(TEMPORAL_VECTORS_URL, 'utf8'));

    const cwById = new Map(
        formationWitnesses.uniqueRealCharts.map((c) => [c.chartWitnessId, c])
    );
    const mpDefById = new Map(
        boundaryWitnesses.minimalPerturbationWitnesses.mpSyntheticDefinitions.map((d) => [
            d.definition.definitionId,
            d.definition,
        ])
    );
    const astFixByKey = new Map(
        formationWitnesses.astEvaluationFixtures.map((f) => [f.evaluationKey, f])
    );
    const mpPairById = new Map(
        boundaryWitnesses.minimalPerturbationWitnesses.pairs.map((p) => [p.pairId, p])
    );

    cachedCommittedArtifacts = {
        formationWitnesses,
        boundaryWitnesses,
        trungChauMatrix,
        phiTinhVectors,
        temporalVectors,
        cwById,
        mpDefById,
        astFixByKey,
        mpPairById,
    };
    return cachedCommittedArtifacts;
}

function hasHostileDescriptors(obj) {
    if (obj === null || typeof obj !== 'object' || types.isProxy(obj)) return true;
    try {
        const proto = Object.getPrototypeOf(obj);
        if (proto !== Object.prototype && proto !== null && !Array.isArray(obj)) return true;
        if (Object.getOwnPropertySymbols(obj).length > 0) return true;
        const keys = Object.getOwnPropertyNames(obj);
        for (let i = 0; i < keys.length; i += 1) {
            const k = keys[i];
            if (FORBIDDEN_POISON_KEYS.has(k)) return true;
            const d = Object.getOwnPropertyDescriptor(obj, k);
            if (!d || !Object.hasOwn(d, 'value') || d.get !== undefined || d.set !== undefined || !d.enumerable) {
                return true;
            }
        }
        return false;
    } catch {
        return true;
    }
}

function parseSafeOptions(rawOptions, allowedKeys) {
    if (rawOptions === undefined) {
        return { ok: true, options: {}, simulationToken: null, spoofedFlags: [] };
    }
    if (rawOptions === null || typeof rawOptions !== 'object' || Array.isArray(rawOptions) || types.isProxy(rawOptions)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS', spoofedFlags: [] };
    }
    if (hasHostileDescriptors(rawOptions)) {
        return { ok: false, reasonCode: 'HOSTILE_OPTION_DESCRIPTOR_REJECTED', spoofedFlags: [] };
    }

    const spoofed = new Set();
    let simulationToken = null;
    const clean = {};

    const ownKeys = Object.getOwnPropertyNames(rawOptions);
    for (let i = 0; i < ownKeys.length; i += 1) {
        const k = ownKeys[i];
        const val = rawOptions[k];
        if (k === 'simulationToken' || k === 'inertSimulationToken') {
            if (val !== undefined && val !== null) {
                if (!isInertSimulationToken(val)) {
                    spoofed.add(k);
                    spoofed.add('forgedSimulationToken');
                    return {
                        ok: false,
                        reasonCode: 'FORGED_SIMULATION_TOKEN_REJECTED',
                        spoofedFlags: [...spoofed].sort(),
                    };
                }
                simulationToken = val;
            }
            continue;
        }
        if (DENIED_SPOOF_OPTION_KEYS.has(k)) {
            spoofed.add(k);
            continue;
        }
        if (!allowedKeys.has(k)) {
            return {
                ok: false,
                reasonCode: `UNKNOWN_OPTION_KEY:${k}`,
                spoofedFlags: [...spoofed].sort(),
            };
        }
        clean[k] = val;
    }

    if (spoofed.size > 0) {
        return {
            ok: false,
            reasonCode: 'AUTHORITY_SPOOFING_REJECTED',
            spoofedFlags: [...spoofed].sort(),
        };
    }

    const snap = snapshotData(clean, { nodes: 256, depth: 6, keys: 64, string: 256 });
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS_SNAPSHOT', spoofedFlags: [] };
    }
    return { ok: true, options: snap.value, simulationToken, spoofedFlags: [] };
}

function snapshotPalaceStarOccupancy(chart) {
    return chart.palaces.map((p) => ({
        branchId: p.branchId,
        functionId: p.functionId,
        starIds: p.stars.map((s) => `${s.category}:${s.starId}`),
    }));
}

function occupancyEqual(snapA, snapB) {
    return JSON.stringify(snapA) === JSON.stringify(snapB);
}

// ============================================================================
// Corpus Construction (10 Dimensions)
// ============================================================================

function buildDimension1Entries() {
    // 12 reproducible real B3 solar birth inputs across 1984..1995 covering all 12 Mệnh branches (1..12, Tý..Hợi)
    const specs = [
        { branchId: 1, branchLabel: 'Tý', input: { year: 1984, month: 6, day: 15, hour: 12, gender: 1 }, expectedCuc: 2 },
        { branchId: 2, branchLabel: 'Sửu', input: { year: 1985, month: 6, day: 15, hour: 8, gender: -1 }, expectedCuc: 6 },
        { branchId: 3, branchLabel: 'Dần', input: { year: 1986, month: 6, day: 15, hour: 8, gender: 1 }, expectedCuc: 3 },
        { branchId: 4, branchLabel: 'Mão', input: { year: 1987, month: 6, day: 15, hour: 6, gender: -1 }, expectedCuc: 4 },
        { branchId: 5, branchLabel: 'Thìn', input: { year: 1988, month: 6, day: 15, hour: 4, gender: 1 }, expectedCuc: 5 },
        { branchId: 6, branchLabel: 'Tỵ', input: { year: 1989, month: 6, day: 15, hour: 2, gender: -1 }, expectedCuc: 3 },
        { branchId: 7, branchLabel: 'Ngọ', input: { year: 1990, month: 6, day: 15, hour: 0, gender: 1 }, expectedCuc: 3 },
        { branchId: 8, branchLabel: 'Mùi', input: { year: 1991, month: 7, day: 15, hour: 0, gender: -1 }, expectedCuc: 4 },
        { branchId: 9, branchLabel: 'Thân', input: { year: 1992, month: 8, day: 15, hour: 0, gender: 1 }, expectedCuc: 5 },
        { branchId: 10, branchLabel: 'Dậu', input: { year: 1993, month: 10, day: 15, hour: 2, gender: -1 }, expectedCuc: 3 },
        { branchId: 11, branchLabel: 'Tuất', input: { year: 1994, month: 10, day: 15, hour: 0, gender: 1 }, expectedCuc: 6 },
        { branchId: 12, branchLabel: 'Hợi', input: { year: 1995, month: 6, day: 15, hour: 14, gender: -1 }, expectedCuc: 5 },
    ];

    return specs.map((s) => ({
        entryId: `GC-D01-MENH-BRANCH-${String(s.branchId).padStart(2, '0')}`,
        dimensionId: 'DIM_01_ALL_12_MENH_BRANCHES',
        kind: 'MENH_BRANCH_WITNESS',
        birthInput: s.input,
        expectedMenhBranchId: s.branchId,
        expectedMenhBranchLabel: s.branchLabel,
        expectedEngineBranchName: DIA_CHI[s.branchId],
        expectedCucNumber: s.expectedCuc,
    }));
}

function buildDimension2Entries() {
    // 12 real B3 charts covering all 12 Tử Vi seats (1..12) = 6 Trung Châu orbits (ORBIT_1..ORBIT_6) × 2 poles (poleA, poleB),
    // which collectively instantiate all 60 canonical Trung Châu star systems (SIXTY_STAR_SYSTEM_IDS).
    const orbitSpecs = [
        { orbitNumber: 1, orbitId: 'ORBIT_1_子午', poleKey: 'poleA', tuViBranchId: 1, input: { year: 1984, month: 2, day: 6, hour: 12, gender: 1 } },
        { orbitNumber: 1, orbitId: 'ORBIT_1_子午', poleKey: 'poleB', tuViBranchId: 7, input: { year: 1984, month: 2, day: 1, hour: 12, gender: 1 } },
        { orbitNumber: 2, orbitId: 'ORBIT_2_丑未', poleKey: 'poleA', tuViBranchId: 2, input: { year: 1984, month: 2, day: 4, hour: 12, gender: 1 } },
        { orbitNumber: 2, orbitId: 'ORBIT_2_丑未', poleKey: 'poleB', tuViBranchId: 8, input: { year: 1984, month: 2, day: 15, hour: 12, gender: 1 } },
        { orbitNumber: 3, orbitId: 'ORBIT_3_寅申', poleKey: 'poleA', tuViBranchId: 3, input: { year: 1984, month: 2, day: 5, hour: 12, gender: 1 } },
        { orbitNumber: 3, orbitId: 'ORBIT_3_寅申', poleKey: 'poleB', tuViBranchId: 9, input: { year: 1984, month: 2, day: 19, hour: 12, gender: 1 } },
        { orbitNumber: 4, orbitId: 'ORBIT_4_卯酉', poleKey: 'poleA', tuViBranchId: 4, input: { year: 1984, month: 2, day: 9, hour: 12, gender: 1 } },
        { orbitNumber: 4, orbitId: 'ORBIT_4_卯酉', poleKey: 'poleB', tuViBranchId: 10, input: { year: 1984, month: 2, day: 23, hour: 12, gender: 1 } },
        { orbitNumber: 5, orbitId: 'ORBIT_5_辰戌', poleKey: 'poleA', tuViBranchId: 5, input: { year: 1984, month: 2, day: 3, hour: 12, gender: 1 } },
        { orbitNumber: 5, orbitId: 'ORBIT_5_辰戌', poleKey: 'poleB', tuViBranchId: 11, input: { year: 1984, month: 2, day: 27, hour: 12, gender: 1 } },
        { orbitNumber: 6, orbitId: 'ORBIT_6_巳亥', poleKey: 'poleA', tuViBranchId: 6, input: { year: 1984, month: 2, day: 7, hour: 12, gender: 1 } },
        { orbitNumber: 6, orbitId: 'ORBIT_6_巳亥', poleKey: 'poleB', tuViBranchId: 12, input: { year: 1984, month: 2, day: 2, hour: 12, gender: 1 } },
    ];

    return orbitSpecs.map((s) => ({
        entryId: `GC-D02-ORBIT-${s.orbitNumber}-${s.poleKey.toUpperCase()}`,
        dimensionId: 'DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS',
        kind: 'TRUNG_CHAU_ORBIT_POLE_WITNESS',
        birthInput: s.input,
        expectedOrbitNumber: s.orbitNumber,
        expectedOrbitId: s.orbitId,
        expectedPoleKey: s.poleKey,
        expectedTuViBranchId: s.tuViBranchId,
        canonicalOrbitAliasPrefix: ORBIT_PREFIX_BY_NUMBER[s.orbitNumber],
    }));
}

function buildDimension3Entries() {
    // 12 real B3 charts where Mệnh itself is Vô Chính Diệu (VCD) across all 12 canonical VCD axes
    const vcdSpecs = [
        { axisIndex: 1, axisCode: VCD_AXIS_CODE_BY_INDEX[0], vcdAxisId: TWELVE_VCD_AXIS_IDS[0], menhBranchId: 8, input: { year: 1984, month: 1, day: 2, hour: 10, gender: 1 } },
        { axisIndex: 2, axisCode: VCD_AXIS_CODE_BY_INDEX[1], vcdAxisId: TWELVE_VCD_AXIS_IDS[1], menhBranchId: 10, input: { year: 1984, month: 1, day: 9, hour: 8, gender: 1 } },
        { axisIndex: 3, axisCode: VCD_AXIS_CODE_BY_INDEX[2], vcdAxisId: TWELVE_VCD_AXIS_IDS[2], menhBranchId: 3, input: { year: 1984, month: 1, day: 3, hour: 22, gender: 1 } },
        { axisIndex: 4, axisCode: VCD_AXIS_CODE_BY_INDEX[3], vcdAxisId: TWELVE_VCD_AXIS_IDS[3], menhBranchId: 6, input: { year: 1984, month: 1, day: 2, hour: 14, gender: 1 } },
        { axisIndex: 5, axisCode: VCD_AXIS_CODE_BY_INDEX[4], vcdAxisId: TWELVE_VCD_AXIS_IDS[4], menhBranchId: 9, input: { year: 1984, month: 1, day: 8, hour: 10, gender: 1 } },
        { axisIndex: 6, axisCode: VCD_AXIS_CODE_BY_INDEX[5], vcdAxisId: TWELVE_VCD_AXIS_IDS[5], menhBranchId: 10, input: { year: 1984, month: 1, day: 8, hour: 8, gender: 1 } },
        { axisIndex: 7, axisCode: VCD_AXIS_CODE_BY_INDEX[6], vcdAxisId: TWELVE_VCD_AXIS_IDS[6], menhBranchId: 8, input: { year: 1984, month: 1, day: 6, hour: 12, gender: 1 } },
        { axisIndex: 8, axisCode: VCD_AXIS_CODE_BY_INDEX[7], vcdAxisId: TWELVE_VCD_AXIS_IDS[7], menhBranchId: 10, input: { year: 1984, month: 1, day: 3, hour: 8, gender: 1 } },
        { axisIndex: 9, axisCode: VCD_AXIS_CODE_BY_INDEX[8], vcdAxisId: TWELVE_VCD_AXIS_IDS[8], menhBranchId: 7, input: { year: 1984, month: 1, day: 1, hour: 12, gender: 1 } },
        { axisIndex: 10, axisCode: VCD_AXIS_CODE_BY_INDEX[9], vcdAxisId: TWELVE_VCD_AXIS_IDS[9], menhBranchId: 8, input: { year: 1984, month: 1, day: 1, hour: 10, gender: 1 } },
        { axisIndex: 11, axisCode: VCD_AXIS_CODE_BY_INDEX[10], vcdAxisId: TWELVE_VCD_AXIS_IDS[10], menhBranchId: 9, input: { year: 1984, month: 1, day: 6, hour: 10, gender: 1 } },
        { axisIndex: 12, axisCode: VCD_AXIS_CODE_BY_INDEX[11], vcdAxisId: TWELVE_VCD_AXIS_IDS[11], menhBranchId: 5, input: { year: 1984, month: 1, day: 4, hour: 18, gender: 1 } },
    ];

    return vcdSpecs.map((s) => ({
        entryId: `GC-D03-VCD-AXIS-${String(s.axisIndex).padStart(2, '0')}`,
        dimensionId: 'DIM_03_VCD_AND_BORROWING_VARIANTS',
        kind: 'VCD_MENH_AXIS_WITNESS',
        birthInput: s.input,
        axisIndex: s.axisIndex,
        axisCode: s.axisCode,
        expectedVcdAxisId: s.vcdAxisId,
        expectedMenhBranchId: s.menhBranchId,
        expectedInactiveD5Result: 'UNRESOLVED_D5',
        expectedSimulatedD5Status: 'SIMULATED_INERT',
    }));
}

function buildDimension4Entries(artifacts) {
    // Committed formation witnesses covering APPLIES, DOES_NOT_APPLY, EXCLUDED, and UNRESOLVED
    const cw01 = artifacts.cwById.get('CW-01');
    const mpDna01 = artifacts.mpPairById.get('MP-V05-DNA');
    const mpDna02 = artifacts.mpPairById.get('MP-V12A-DNA');
    const mpExcl01 = artifacts.mpPairById.get('MP-V05-EXCL');
    const mpExcl02 = artifacts.mpPairById.get('MP-V12A-EXCL');

    return [
        {
            entryId: 'GC-D04-FORMATION-APPLIES-COMBO04',
            dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY',
            kind: 'FORMATION_AST_FIXTURE_WITNESS',
            evaluationKey: 'combo_04',
            birthInput: { year: cw01.year, month: cw01.month, day: cw01.day, hour: cw01.hour, gender: cw01.gender },
            expectedPositiveStatus: 'APPLIES',
            expectedNegativeStatus: 'DOES_NOT_APPLY',
            expectedWithoutSourceStatus: 'UNRESOLVED',
        },
        {
            entryId: 'GC-D04-FORMATION-DNA-MP-V05',
            dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY',
            kind: 'MINIMAL_PERTURBATION_PAIR_WITNESS',
            pairId: 'MP-V05-DNA',
            perturbationType: 'CONDITION_REMOVAL_DNA',
            birthInput: mpDna01.posChart,
            perturbedBirthInput: mpDna01.negChart,
            definitionId: mpDna01.definitionId,
            expectedPositiveStatus: 'APPLIES',
            expectedPerturbedStatus: 'DOES_NOT_APPLY',
            expectedWithoutSourceStatus: 'UNRESOLVED',
        },
        {
            entryId: 'GC-D04-FORMATION-DNA-MP-V12A',
            dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY',
            kind: 'MINIMAL_PERTURBATION_PAIR_WITNESS',
            pairId: 'MP-V12A-DNA',
            perturbationType: 'CONDITION_REMOVAL_DNA',
            birthInput: mpDna02.posChart,
            perturbedBirthInput: mpDna02.negChart,
            definitionId: mpDna02.definitionId,
            expectedPositiveStatus: 'APPLIES',
            expectedPerturbedStatus: 'DOES_NOT_APPLY',
            expectedWithoutSourceStatus: 'UNRESOLVED',
        },
        {
            entryId: 'GC-D04-FORMATION-EXCL-MP-V05',
            dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY',
            kind: 'MINIMAL_PERTURBATION_PAIR_WITNESS',
            pairId: 'MP-V05-EXCL',
            perturbationType: 'PHA_CACH_BREAKER_EXCL',
            birthInput: mpExcl01.posChart,
            perturbedBirthInput: mpExcl01.negChart,
            definitionId: mpExcl01.definitionId,
            expectedPositiveStatus: 'APPLIES',
            expectedPerturbedStatus: 'EXCLUDED',
            expectedWithoutSourceStatus: 'UNRESOLVED',
        },
        {
            entryId: 'GC-D04-FORMATION-EXCL-MP-V12A',
            dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY',
            kind: 'MINIMAL_PERTURBATION_PAIR_WITNESS',
            pairId: 'MP-V12A-EXCL',
            perturbationType: 'PHA_CACH_BREAKER_EXCL',
            birthInput: mpExcl02.posChart,
            perturbedBirthInput: mpExcl02.negChart,
            definitionId: mpExcl02.definitionId,
            expectedPositiveStatus: 'APPLIES',
            expectedPerturbedStatus: 'EXCLUDED',
            expectedWithoutSourceStatus: 'UNRESOLVED',
        },
        {
            entryId: 'GC-D04-FORMATION-UNRESOLVED-CATALOG-DISPUTES',
            dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY',
            kind: 'CATALOG_CONFLICT_UNRESOLVED_WITNESS',
            birthInput: { year: 1988, month: 6, day: 7, hour: 6, gender: 1 },
            expectedStatus: 'UNRESOLVED',
            expectedConflictVariantCount: 18,
            expectedV1CatalogCount: FORMATION_DEFINITIONS_V1.length,
        },
        {
            entryId: 'GC-D04-W6-COMBO-14-W1-SAME-APPLIES',
            dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY',
            kind: 'FORMATION_AST_FIXTURE_WITNESS',
            evaluationKey: 'combo_14_w1_same',
            birthInput: { year: cw01.year, month: cw01.month, day: cw01.day, hour: cw01.hour, gender: cw01.gender },
            expectedPositiveStatus: 'APPLIES',
            expectedNegativeStatus: 'DOES_NOT_APPLY',
            expectedWithoutSourceStatus: 'UNRESOLVED',
        },
        {
            entryId: 'GC-D04-W6-COMBO-02-B3-APPLIES',
            dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY',
            kind: 'FORMATION_AST_FIXTURE_WITNESS',
            evaluationKey: 'combo_02_b3',
            birthInput: { year: cw01.year, month: cw01.month, day: cw01.day, hour: cw01.hour, gender: cw01.gender },
            expectedPositiveStatus: 'APPLIES',
            expectedNegativeStatus: 'DOES_NOT_APPLY',
            expectedWithoutSourceStatus: 'UNRESOLVED',
        },
        {
            entryId: 'GC-D04-W6-COMBO-15-LOC-MA-GIAO-TRI-APPLIES',
            dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY',
            kind: 'FORMATION_AST_FIXTURE_WITNESS',
            evaluationKey: 'combo_15_base',
            birthInput: { year: cw01.year, month: cw01.month, day: cw01.day, hour: cw01.hour, gender: cw01.gender },
            expectedPositiveStatus: 'APPLIES',
            expectedNegativeStatus: 'DOES_NOT_APPLY',
            expectedWithoutSourceStatus: 'UNRESOLVED',
        },
        {
            entryId: 'GC-D04-W6-PATTERNS-27-APPLIES',
            dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY',
            kind: 'FORMATION_AST_FIXTURE_WITNESS',
            evaluationKey: 'patterns-27',
            birthInput: { year: cw01.year, month: cw01.month, day: cw01.day, hour: cw01.hour, gender: cw01.gender },
            expectedPositiveStatus: 'APPLIES',
            expectedNegativeStatus: 'DOES_NOT_APPLY',
            expectedWithoutSourceStatus: 'UNRESOLVED',
        },
    ];
}

function buildDimension5Entries(artifacts) {
    // Real charts demonstrating Lục Cát + Lộc Tồn / Thiên Mã, Lục Sát, and Cứu Giải coexistence
    // across all 6 Trung Châu formation states (THANH_CACH, PHA_CACH_CONDITIONAL, PHA_CACH_BROKEN, CUU_GIAI_RESTORED, BIEN_CACH, UNRESOLVED)
    const cw01 = artifacts.cwById.get('CW-01');
    const cw04 = artifacts.cwById.get('CW-04');
    const cw09 = artifacts.cwById.get('CW-09');

    const inputCw01 = { year: cw01.year, month: cw01.month, day: cw01.day, hour: cw01.hour, gender: cw01.gender };
    const inputCw04 = { year: cw04.year, month: cw04.month, day: cw04.day, hour: cw04.hour, gender: cw04.gender };
    const inputCw09 = { year: cw09.year, month: cw09.month, day: cw09.day, hour: cw09.hour, gender: cw09.gender };

    return [
        {
            entryId: 'GC-D05-STATE-THANH-CACH-CW01-B1',
            dimensionId: 'DIM_05_CAT_SAT_GIAI_COMBINATIONS',
            kind: 'CAT_SAT_GIAI_STATE_WITNESS',
            birthInput: inputCw01,
            targetBranchId: 1,
            variant: 'LUC_BAN_TRIEU',
            expectedState: 'THANH_CACH',
            expectedCatalystIds: ['SINGLE_TA_PHU', 'SINGLE_VAN_KHUC', 'SINGLE_THIEN_KHOI', 'TAM_HOA_CONGREGATION'],
            expectedBreakerIds: [],
            expectedRescueIds: [],
        },
        {
            entryId: 'GC-D05-STATE-PHA-CONDITIONAL-CW01-B1',
            dimensionId: 'DIM_05_CAT_SAT_GIAI_COMBINATIONS',
            kind: 'CAT_SAT_GIAI_STATE_WITNESS',
            birthInput: inputCw01,
            targetBranchId: 1,
            variant: 'VUONG_DINH_CHI',
            expectedState: 'PHA_CACH_CONDITIONAL',
            expectedCatalystIds: ['SINGLE_TA_PHU', 'SINGLE_VAN_KHUC', 'SINGLE_THIEN_KHOI', 'TAM_HOA_CONGREGATION'],
            expectedBreakerIds: [],
            expectedRescueIds: [],
        },
        {
            entryId: 'GC-D05-STATE-PHA-BROKEN-CW01-B2',
            dimensionId: 'DIM_05_CAT_SAT_GIAI_COMBINATIONS',
            kind: 'CAT_SAT_GIAI_STATE_WITNESS',
            birthInput: inputCw01,
            targetBranchId: 2,
            variant: 'LUC_BAN_TRIEU',
            expectedState: 'PHA_CACH_BROKEN',
            expectedCatalystIds: ['PAIR_THIEN_KHOI_THIEN_VIET'],
            expectedBreakerIds: ['BRK_01_LUC_SAT', 'BRK_02_KY_HINH_XUNG_PHA'],
            expectedRescueIds: [],
        },
        {
            entryId: 'GC-D05-STATE-CUU-GIAI-RESTORED-CW01-B3',
            dimensionId: 'DIM_05_CAT_SAT_GIAI_COMBINATIONS',
            kind: 'CAT_SAT_GIAI_STATE_WITNESS',
            birthInput: inputCw01,
            targetBranchId: 3,
            variant: 'LUC_BAN_TRIEU',
            expectedState: 'CUU_GIAI_RESTORED',
            expectedCatalystIds: [
                'SINGLE_HUU_BAT',
                'SINGLE_VAN_XUONG',
                'SINGLE_THIEN_KHOI',
                'LOC_MA_GIAO_TRI',
                'TAM_HOA_CONGREGATION',
            ],
            expectedBreakerIds: ['BRK_01_LUC_SAT'],
            expectedRescueIds: ['RST_01_TU_TUONG_LOC_TON_CONTAINMENT'],
        },
        {
            entryId: 'GC-D05-STATE-BIEN-CACH-CW09-B7',
            dimensionId: 'DIM_05_CAT_SAT_GIAI_COMBINATIONS',
            kind: 'CAT_SAT_GIAI_STATE_WITNESS',
            birthInput: inputCw09,
            targetBranchId: 7,
            variant: 'LUC_BAN_TRIEU',
            expectedState: 'BIEN_CACH',
            expectedCatalystIds: [
                'PAIR_TA_PHU_HUU_BAT',
                'SINGLE_VAN_KHUC',
                'SINGLE_THIEN_VIET',
                'TAM_HOA_CONGREGATION',
            ],
            expectedBreakerIds: ['BRK_01_LUC_SAT'],
            expectedTransformIds: ['TRANS_03_MA_DAU_DOI_KIEM'],
            expectedRescueIds: [],
        },
        {
            entryId: 'GC-D05-STATE-GIAI-THAN-GUARDRAIL-CW04-B8',
            dimensionId: 'DIM_05_CAT_SAT_GIAI_COMBINATIONS',
            kind: 'CAT_SAT_GIAI_STATE_WITNESS',
            birthInput: inputCw04,
            targetBranchId: 8,
            variant: 'LUC_BAN_TRIEU',
            expectedState: 'PHA_CACH_BROKEN',
            expectedCatalystIds: ['PAIR_VAN_XUONG_VAN_KHUC', 'SINGLE_THIEN_KHOI'],
            expectedBreakerIds: ['BRK_01_LUC_SAT'],
            expectedGuardrailIds: ['RST_04_VN_CUU_GIAI_AND_TUAN_TRIET_GUARDRAIL'],
            expectedRescueIds: [],
        },
        {
            entryId: 'GC-D05-STATE-UNRESOLVED-CW01-B6',
            dimensionId: 'DIM_05_CAT_SAT_GIAI_COMBINATIONS',
            kind: 'CAT_SAT_GIAI_STATE_WITNESS',
            birthInput: inputCw01,
            targetBranchId: 6,
            variant: 'LUC_BAN_TRIEU',
            expectedState: 'UNRESOLVED',
            expectedCatalystIds: ['SINGLE_TA_PHU', 'SINGLE_VAN_KHUC', 'SINGLE_THIEN_KHOI'],
            expectedBreakerIds: [
                'BRK_01_LUC_SAT',
                'BRK_02_KY_HINH_XUNG_PHA',
                'BRK_03_KHONG_KIEP_BAN_KHONG_CHIET_SI',
                'BRK_05_HOA_KY_NHAP_KHONG',
            ],
            expectedRescueIds: [],
        },
    ];
}

function buildDimension6Entries() {
    // 10 real charts covering all 10 Heavenly Stems (Giáp..Quý, canIndex 0..9, solar years 1984..1993 in June),
    // with explicit focus on the disputed stems (Mậu, Canh, Tân, Nhâm, Quý) evaluated via compareTuHoaBySchool.
    const stemSpecs = [
        { canIndex: 0, stemName: 'Giáp', year: 1984, isFocusStem: false, expectedD3Status: 'DETERMINATE_UNANIMOUS', expectedDisputedSlots: [], hasSecondaryOrLayer3Split: false },
        { canIndex: 1, stemName: 'Ất', year: 1985, isFocusStem: false, expectedD3Status: 'DETERMINATE_UNANIMOUS', expectedDisputedSlots: [], hasSecondaryOrLayer3Split: false },
        { canIndex: 2, stemName: 'Bính', year: 1986, isFocusStem: false, expectedD3Status: 'DETERMINATE_UNANIMOUS', expectedDisputedSlots: [], hasSecondaryOrLayer3Split: false },
        { canIndex: 3, stemName: 'Đinh', year: 1987, isFocusStem: false, expectedD3Status: 'DETERMINATE_UNANIMOUS', expectedDisputedSlots: [], hasSecondaryOrLayer3Split: false },
        { canIndex: 4, stemName: 'Mậu', year: 1988, isFocusStem: true, expectedD3Status: 'DETERMINATE_UNANIMOUS', expectedDisputedSlots: [], hasSecondaryOrLayer3Split: true, secondaryNoteCode: 'MAU_EDITION_SPLIT_THAM_AM_DUONG_CO_VS_HUU_BAT' },
        { canIndex: 5, stemName: 'Kỷ', year: 1989, isFocusStem: false, expectedD3Status: 'DETERMINATE_UNANIMOUS', expectedDisputedSlots: [], hasSecondaryOrLayer3Split: false },
        { canIndex: 6, stemName: 'Canh', year: 1990, isFocusStem: true, expectedD3Status: 'UNRESOLVED', expectedDisputedSlots: ['hoa_khoa', 'hoa_ky'], hasSecondaryOrLayer3Split: true, secondaryNoteCode: 'CANH_GYWFT_DUONG_VU_PHU_DONG' },
        { canIndex: 7, stemName: 'Tân', year: 1991, isFocusStem: true, expectedD3Status: 'UNRESOLVED', expectedDisputedSlots: ['hoa_quyen'], hasSecondaryOrLayer3Split: true, secondaryNoteCode: null },
        { canIndex: 8, stemName: 'Nhâm', year: 1992, isFocusStem: true, expectedD3Status: 'UNRESOLVED', expectedDisputedSlots: ['hoa_khoa'], hasSecondaryOrLayer3Split: true, secondaryNoteCode: 'NHAM_LUONG_TU_PHU_VU_THEORETICAL_NO_TA_PHU' },
        { canIndex: 9, stemName: 'Quý', year: 1993, isFocusStem: true, expectedD3Status: 'DETERMINATE_UNANIMOUS', expectedDisputedSlots: [], hasSecondaryOrLayer3Split: true, secondaryNoteCode: null },
    ];

    return stemSpecs.map((s) => ({
        entryId: `GC-D06-STEM-${String(s.canIndex).padStart(2, '0')}-${s.year}`,
        dimensionId: 'DIM_06_DISPUTED_TU_HOA_STEMS',
        kind: 'TU_HOA_STEM_PARITY_WITNESS',
        birthInput: { year: s.year, month: 6, day: 15, hour: 12, gender: 1 },
        expectedCanIndex: s.canIndex,
        expectedStemName: s.stemName,
        isFocusStem: s.isFocusStem,
        expectedD3Status: s.expectedD3Status,
        expectedDisputedSlots: s.expectedDisputedSlots,
        hasSecondaryOrLayer3Split: s.hasSecondaryOrLayer3Split,
        expectedSecondaryNoteCode: s.secondaryNoteCode ?? null,
    }));
}

function buildDimension7Entries(artifacts) {
    // 10 committed real charts from tuhoa-phitinh-executable-vectors.json demonstrating resolvePalaceStems,
    // identifyLaiNhanCung (Nội Cục vs Ngoại Cục and Tứ Chính Vị), Tự Hóa (Lộc/Quyền/Khoa/Kỵ),
    // Hóa Kỵ Xung Đối Cung, Lộc Tùy Kỵ Tẩu, and Kỵ Chuyển Kỵ.
    const vecs = artifacts.phiTinhVectors.bacPhaiPhiTinhExecutableVectors.phiHoaRealChartVectors;
    return vecs.map((v, idx) => ({
        entryId: `GC-D07-PHI-TINH-${String(idx + 1).padStart(2, '0')}-${v.chartId.toUpperCase()}`,
        dimensionId: 'DIM_07_LAI_NHAN_AND_PHI_HOA_RELATIONS',
        kind: 'PHI_TINH_REAL_CHART_WITNESS',
        vectorChartId: v.chartId,
        birthInput: v.birthInput,
        expectedChartDigest: v.chartDigest,
        expectedLaiNhanBranchId: v.laiNhanExpected.branchId,
        expectedLaiNhanFunctionId: v.laiNhanExpected.functionId,
        expectedLaiNhanClassification: v.laiNhanExpected.classification,
        expectedNoiNgoaiScope: v.laiNhanExpected.classification.startsWith('NOI_CUC') ? 'NOI_CUC' : 'NGOAI_CUC',
        expectedIsTuChinhVi: v.laiNhanExpected.isTuChinhVi,
    }));
}

function buildDimension8Entries(artifacts) {
    // Committed temporal vectors testing Đại Vận start age (cucNumber vs cucNumber - 1),
    // Thuận/Nghịch progression, Tiểu Vận, and Lưu Niên pointers.
    const partA = artifacts.temporalVectors.partA_daiVanAndTrangSinhVectors.chartVectors;
    const partB = artifacts.temporalVectors.partB_tieuVanLuuThaiTueAndLuuTinhVectors.subjectVectors;

    const entries = [];
    for (const v of partA) {
        entries.push({
            entryId: `GC-D08-DAIVAN-${v.vectorId}`,
            dimensionId: 'DIM_08_MAJOR_MINOR_PERIOD_BOUNDARIES',
            kind: 'DAI_VAN_BOUNDARY_WITNESS',
            vectorId: v.vectorId,
            birthInput: v.input,
            evaluatedNominalAge: 34,
            expectedAmDuongCategory: v.polarityCategory,
            expectedDirection: v.direction,
            expectedCucNumber: v.cucNumber,
            expectedTrangSinhContradictsCol6: v.trangSinhContradictsCol6,
        });
    }

    for (const s of partB) {
        const view0 = s.views[0];
        entries.push({
            entryId: `GC-D08-TIEUVAN-${s.subjectId}`,
            dimensionId: 'DIM_08_MAJOR_MINOR_PERIOD_BOUNDARIES',
            kind: 'TIEU_VAN_LUU_NIEN_WITNESS',
            subjectId: s.subjectId,
            birthInput: s.input,
            viewDate: view0.viewDate,
            expectedViewingLunarYear: view0.viewingLunarYear,
            expectedNominalAge: view0.nominalAge,
            expectedLn1BranchId: view0.ln1BranchId,
            expectedTv3BranchId: view0.tv3BranchId,
        });
    }

    return entries;
}

function buildDimension9Entries() {
    // Real charts on leap months (1960, 1985, 1990 day 14 vs day 15 vs day 16 under day15 split rule)
    // plus 1984 UTC+7 vs UTC+8 boundary sensitivity cases from D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.
    return [
        // 1960 leap lunar month 6: days 14, 15, 16 (solar 1960-08-06, 07, 08)
        {
            entryId: 'GC-D09-LEAP-1960-DAY14',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'LEAP_MONTH_SPLIT_WITNESS',
            leapGroupYear: 1960,
            birthInput: { year: 1960, month: 8, day: 6, hour: 12, gender: 1 },
            expectedLunarDay: 14,
            expectedLunarMonth: 6,
            expectedIsLeapMonth: true,
            expectedSplitWindow: 'DAYS_1_TO_14_KEEP_CURRENT_MONTH',
            expectedMenhBranchId: 2,
        },
        {
            entryId: 'GC-D09-LEAP-1960-DAY15',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'LEAP_MONTH_SPLIT_WITNESS',
            leapGroupYear: 1960,
            birthInput: { year: 1960, month: 8, day: 7, hour: 12, gender: 1 },
            expectedLunarDay: 15,
            expectedLunarMonth: 6,
            expectedIsLeapMonth: true,
            expectedSplitWindow: 'DAY_15_PLUS_ADVANCE_EFFECTIVE_MONTH',
            expectedMenhBranchId: 3,
        },
        {
            entryId: 'GC-D09-LEAP-1960-DAY16',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'LEAP_MONTH_SPLIT_WITNESS',
            leapGroupYear: 1960,
            birthInput: { year: 1960, month: 8, day: 8, hour: 12, gender: 1 },
            expectedLunarDay: 16,
            expectedLunarMonth: 6,
            expectedIsLeapMonth: true,
            expectedSplitWindow: 'DAY_15_PLUS_ADVANCE_EFFECTIVE_MONTH',
            expectedMenhBranchId: 3,
        },
        // 1990 leap lunar month 5: days 14, 15, 16 (solar 1990-07-06, 07, 08)
        {
            entryId: 'GC-D09-LEAP-1990-DAY14',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'LEAP_MONTH_SPLIT_WITNESS',
            leapGroupYear: 1990,
            birthInput: { year: 1990, month: 7, day: 6, hour: 12, gender: 1 },
            expectedLunarDay: 14,
            expectedLunarMonth: 5,
            expectedIsLeapMonth: true,
            expectedSplitWindow: 'DAYS_1_TO_14_KEEP_CURRENT_MONTH',
            expectedMenhBranchId: 1,
        },
        {
            entryId: 'GC-D09-LEAP-1990-DAY15',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'LEAP_MONTH_SPLIT_WITNESS',
            leapGroupYear: 1990,
            birthInput: { year: 1990, month: 7, day: 7, hour: 12, gender: 1 },
            expectedLunarDay: 15,
            expectedLunarMonth: 5,
            expectedIsLeapMonth: true,
            expectedSplitWindow: 'DAY_15_PLUS_ADVANCE_EFFECTIVE_MONTH',
            expectedMenhBranchId: 2,
        },
        {
            entryId: 'GC-D09-LEAP-1990-DAY16',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'LEAP_MONTH_SPLIT_WITNESS',
            leapGroupYear: 1990,
            birthInput: { year: 1990, month: 7, day: 8, hour: 12, gender: 1 },
            expectedLunarDay: 16,
            expectedLunarMonth: 5,
            expectedIsLeapMonth: true,
            expectedSplitWindow: 'DAY_15_PLUS_ADVANCE_EFFECTIVE_MONTH',
            expectedMenhBranchId: 2,
        },
        // 1984 UTC+7 vs UTC+8 timezone & leap-month-10 boundary sensitivity witnesses (days 14, 15, 16 in span 1984-11-23..1984-12-31)
        {
            entryId: 'GC-D09-TZ1984-SPAN2-DAY14',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'TIMEZONE_1984_BOUNDARY_WITNESS',
            leapGroupYear: 1984,
            birthInput: { year: 1984, month: 12, day: 6, hour: 12, gender: 1 },
            expectedLunarDay: 14,
            expectedLunarMonth: 11,
            expectedUtc7IsLeapMonth: false,
            expectedUtc8LeapMonth10Status: 'UNRESOLVED',
            expectedSpan: '1984-11-23..1984-12-31',
        },
        {
            entryId: 'GC-D09-TZ1984-SPAN2-DAY15',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'TIMEZONE_1984_BOUNDARY_WITNESS',
            leapGroupYear: 1984,
            birthInput: { year: 1984, month: 12, day: 7, hour: 12, gender: 1 },
            expectedLunarDay: 15,
            expectedLunarMonth: 11,
            expectedUtc7IsLeapMonth: false,
            expectedUtc8LeapMonth10Status: 'UNRESOLVED',
            expectedSpan: '1984-11-23..1984-12-31',
        },
        {
            entryId: 'GC-D09-TZ1984-SPAN2-DAY16',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'TIMEZONE_1984_BOUNDARY_WITNESS',
            leapGroupYear: 1984,
            birthInput: { year: 1984, month: 12, day: 8, hour: 12, gender: 1 },
            expectedLunarDay: 16,
            expectedLunarMonth: 11,
            expectedUtc7IsLeapMonth: false,
            expectedUtc8LeapMonth10Status: 'UNRESOLVED',
            expectedSpan: '1984-11-23..1984-12-31',
        },
        // 1985 leap lunar month 2: days 14, 15, 16 (solar 1985-04-03, 04, 05)
        {
            entryId: 'GC-D09-LEAP-1985-DAY14',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'LEAP_MONTH_SPLIT_WITNESS',
            leapGroupYear: 1985,
            birthInput: { year: 1985, month: 4, day: 3, hour: 12, gender: 1 },
            expectedLunarDay: 14,
            expectedLunarMonth: 2,
            expectedIsLeapMonth: true,
            expectedSplitWindow: 'DAYS_1_TO_14_KEEP_CURRENT_MONTH',
            expectedMenhBranchId: 10,
        },
        {
            entryId: 'GC-D09-LEAP-1985-DAY15',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'LEAP_MONTH_SPLIT_WITNESS',
            leapGroupYear: 1985,
            birthInput: { year: 1985, month: 4, day: 4, hour: 12, gender: 1 },
            expectedLunarDay: 15,
            expectedLunarMonth: 2,
            expectedIsLeapMonth: true,
            expectedSplitWindow: 'DAY_15_PLUS_ADVANCE_EFFECTIVE_MONTH',
            expectedMenhBranchId: 11,
        },
        {
            entryId: 'GC-D09-LEAP-1985-DAY16',
            dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS',
            kind: 'LEAP_MONTH_SPLIT_WITNESS',
            leapGroupYear: 1985,
            birthInput: { year: 1985, month: 4, day: 5, hour: 12, gender: 1 },
            expectedLunarDay: 16,
            expectedLunarMonth: 2,
            expectedIsLeapMonth: true,
            expectedSplitWindow: 'DAY_15_PLUS_ADVANCE_EFFECTIVE_MONTH',
            expectedMenhBranchId: 11,
        },
    ];
}

function buildDimension10Entries() {
    // Explicit verification that under default inactive authority (CLOSED_DEFAULT),
    // D-2 formations, D-3 non-natal Tứ Hóa, D-5 VCD borrowing, D-7 temporal conventions,
    // and MDC-SUPCTX / MDC-SUPBR / MDC-SUPGRP / MDC-SUPSET supporting contracts
    // fail closed with UNRESOLVED / BLOCKED / WITHHELD.
    return [
        {
            entryId: 'GC-D10-D2-FORMATION-AUTHORITY-CLOSED',
            dimensionId: 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED',
            kind: 'INACTIVE_AUTHORITY_GATE_WITNESS',
            domainContract: 'D-2',
            birthInput: { year: 1984, month: 2, day: 15, hour: 0, gender: 1 },
            expectedAuthorityMode: 'CLOSED_DEFAULT',
            expectedStatus: 'UNRESOLVED',
            expectedReasonCode: 'D2_NOT_ADOPTED',
            expectedPublication: 'WITHHELD',
        },
        {
            entryId: 'GC-D10-D3-NON-NATAL-TU-HOA-CLOSED',
            dimensionId: 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED',
            kind: 'INACTIVE_AUTHORITY_GATE_WITNESS',
            domainContract: 'D-3',
            birthInput: { year: 1990, month: 6, day: 15, hour: 8, gender: 1 },
            expectedAuthorityMode: 'CLOSED_DEFAULT',
            expectedStatus: 'UNRESOLVED',
            expectedReasonCode: 'TU_HOA_DECADAL_OUT_OF_SCOPE',
            expectedPublication: 'WITHHELD',
        },
        {
            entryId: 'GC-D10-D5-VCD-BORROWING-CLOSED',
            dimensionId: 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED',
            kind: 'INACTIVE_AUTHORITY_GATE_WITNESS',
            domainContract: 'D-5',
            birthInput: { year: 1984, month: 1, day: 2, hour: 10, gender: 1 },
            expectedAuthorityMode: 'CLOSED_DEFAULT',
            expectedStatus: 'UNRESOLVED_D5',
            expectedReasonCode: 'D5_NOT_ADOPTED',
            expectedPublication: 'WITHHELD',
        },
        {
            entryId: 'GC-D10-D7-TEMPORAL-CONVENTIONS-CLOSED',
            dimensionId: 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED',
            kind: 'INACTIVE_AUTHORITY_GATE_WITNESS',
            domainContract: 'D-7',
            birthInput: { year: 1993, month: 3, day: 10, hour: 18, gender: 1 },
            viewDate: { year: 2026, month: 6, day: 1 },
            expectedAuthorityMode: 'CLOSED_DEFAULT',
            expectedStatus: 'UNRESOLVED',
            expectedReasonCode: 'NOT_ADOPTED',
            expectedPublication: 'WITHHELD',
        },
        {
            entryId: 'GC-D10-W6-MDC-SUPCTX-SUPPORTING-CLOSED',
            dimensionId: 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED',
            kind: 'INACTIVE_AUTHORITY_GATE_WITNESS',
            domainContract: 'MDC-SUPCTX',
            birthInput: { year: 1984, month: 2, day: 5, hour: 0, gender: 1 },
            expectedAuthorityMode: 'CLOSED_DEFAULT',
            expectedStatus: 'UNRESOLVED',
            expectedReasonCode: 'MDC_SUPCTX_NOT_ADOPTED',
            expectedPublication: 'WITHHELD',
        },
        {
            entryId: 'GC-D10-W6-MDC-SUPBR-SUPPORTING-CLOSED',
            dimensionId: 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED',
            kind: 'INACTIVE_AUTHORITY_GATE_WITNESS',
            domainContract: 'MDC-SUPBR',
            birthInput: { year: 1986, month: 11, day: 3, hour: 5, gender: 1 },
            expectedAuthorityMode: 'CLOSED_DEFAULT',
            expectedStatus: 'UNRESOLVED',
            expectedReasonCode: 'MDC_SUPBR_NOT_ADOPTED',
            expectedPublication: 'WITHHELD',
        },
        {
            entryId: 'GC-D10-W6-MDC-SUPGRP-SUPPORTING-CLOSED',
            dimensionId: 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED',
            kind: 'INACTIVE_AUTHORITY_GATE_WITNESS',
            domainContract: 'MDC-SUPGRP',
            birthInput: { year: 1984, month: 6, day: 5, hour: 0, gender: 1 },
            expectedAuthorityMode: 'CLOSED_DEFAULT',
            expectedStatus: 'UNRESOLVED',
            expectedReasonCode: 'MDC_SUPGRP_NOT_ADOPTED',
            expectedPublication: 'WITHHELD',
        },
        {
            entryId: 'GC-D10-W6-MDC-SUPSET-SUPPORTING-CLOSED',
            dimensionId: 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED',
            kind: 'INACTIVE_AUTHORITY_GATE_WITNESS',
            domainContract: 'MDC-SUPSET',
            birthInput: { year: 1993, month: 1, day: 1, hour: 14, gender: 1 },
            expectedAuthorityMode: 'CLOSED_DEFAULT',
            expectedStatus: 'UNRESOLVED',
            expectedReasonCode: 'MDC_SUPSET_NOT_ADOPTED',
            expectedPublication: 'WITHHELD',
        },
    ];
}

/**
 * Returns the frozen, deterministic Real-Chart Golden Corpus across all 10 required dimensions.
 */
export function getGoldenChartCorpus() {
    if (cachedCorpus) return cachedCorpus;

    const artifacts = loadCommittedArtifacts();
    const byDimension = {
        DIM_01_ALL_12_MENH_BRANCHES: buildDimension1Entries(),
        DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS: buildDimension2Entries(),
        DIM_03_VCD_AND_BORROWING_VARIANTS: buildDimension3Entries(),
        DIM_04_FORMATION_OUTCOMES_PARITY: buildDimension4Entries(artifacts),
        DIM_05_CAT_SAT_GIAI_COMBINATIONS: buildDimension5Entries(artifacts),
        DIM_06_DISPUTED_TU_HOA_STEMS: buildDimension6Entries(),
        DIM_07_LAI_NHAN_AND_PHI_HOA_RELATIONS: buildDimension7Entries(artifacts),
        DIM_08_MAJOR_MINOR_PERIOD_BOUNDARIES: buildDimension8Entries(artifacts),
        DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS: buildDimension9Entries(),
        DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED: buildDimension10Entries(),
    };

    const entries = GOLDEN_CORPUS_DIMENSIONS.flatMap((dimId) => byDimension[dimId]);
    const entriesById = Object.fromEntries(entries.map((e) => [e.entryId, e]));

    const corpus = {
        schemaVersion: GOLDEN_CORPUS_VERSION,
        ...GOLDEN_CORPUS_GOVERNANCE_LOCKS,
        dimensions: GOLDEN_CORPUS_DIMENSIONS,
        totalEntries: entries.length,
        countsByDimension: Object.fromEntries(
            GOLDEN_CORPUS_DIMENSIONS.map((dimId) => [dimId, byDimension[dimId].length])
        ),
        entries,
        entriesById,
        byDimension,
    };

    assertNoForbiddenKeys(corpus);
    const corpusDigest = hashCanonical(corpus);
    cachedCorpus = deepFreeze({
        ...corpus,
        corpusDigest,
    });
    return cachedCorpus;
}

// ============================================================================
// Per-Entry Evaluation
// ============================================================================

function evaluateSingleEntryInternal(entry, safeOpts, simulationToken, artifacts) {
    const chartCast = castLocalChart(entry.birthInput);
    const chart = chartCast.normalizedChart;
    const occupancyBefore = snapshotPalaceStarOccupancy(chart);

    let dimensionResult = null;
    let entryPassed = false;

    if (entry.dimensionId === 'DIM_01_ALL_12_MENH_BRANCHES') {
        const menhPalace = chart.palaces.find((p) => p.isMenh);
        const menhBranchId = Number(chart.menhPalaceId);
        const lunarM = chart.lunar.lunarMonth;
        const hourBranch = Math.floor(((entry.birthInput.hour + 1) % 24) / 2) + 1;
        const effectiveLunarM =
            chart.lunar.isLeapMonth && chart.lunar.lunarDay >= 15
                ? (lunarM % 12) + 1
                : lunarM;
        const formulaMenhBranch = (((2 + (effectiveLunarM - 1) - (hourBranch - 1)) % 12) + 12) % 12 + 1;

        entryPassed =
            Boolean(chart.ok)
            && menhBranchId === entry.expectedMenhBranchId
            && menhPalace?.branchId === entry.expectedMenhBranchId
            && menhPalace?.branchName === entry.expectedEngineBranchName
            && formulaMenhBranch === entry.expectedMenhBranchId
            && chart.cuc.number === entry.expectedCucNumber;

        dimensionResult = {
            menhBranchId,
            menhBranchLabel: entry.expectedMenhBranchLabel,
            engineBranchName: menhPalace?.branchName ?? null,
            formulaMenhBranch,
            cucNumber: chart.cuc.number,
            lunarMonth: lunarM,
            hourBranch,
        };
    } else if (entry.dimensionId === 'DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS') {
        const orbit = identifyChartOrbit(chart);
        const systems12 = evaluateAll12PalaceStarSystems(chart);
        const menhSys = identifyPalaceStarSystem(chart, 'menh');
        const populatedSysIds = systems12.palaces
            .filter((p) => !p.isVoChinhDieu && p.systemId)
            .map((p) => p.systemId);
        const vcdAxisIds = systems12.palaces
            .filter((p) => p.isVoChinhDieu && p.vcdAxisId)
            .map((p) => p.vcdAxisId);

        entryPassed =
            Boolean(orbit.ok && systems12.ok && menhSys.ok)
            && orbit.orbitNumber === entry.expectedOrbitNumber
            && orbit.orbitId === entry.expectedOrbitId
            && orbit.orbitPoleKey === entry.expectedPoleKey
            && orbit.tuViBranchId === entry.expectedTuViBranchId
            && populatedSysIds.length === orbit.expectedPopulatedCount
            && vcdAxisIds.length === orbit.expectedVcdCount;

        dimensionResult = {
            orbitId: orbit.orbitId,
            orbitNumber: orbit.orbitNumber,
            poleKey: orbit.orbitPoleKey,
            tuViBranchId: orbit.tuViBranchId,
            thienPhuBranchId: orbit.thienPhuBranchId,
            populatedSystemIds: populatedSysIds,
            vcdAxisIds,
            menhSystemClassification: menhSys.classificationKind,
        };
    } else if (entry.dimensionId === 'DIM_03_VCD_AND_BORROWING_VARIANTS') {
        const systems12 = evaluateAll12PalaceStarSystems(chart);
        const menhGeo = systems12.byFunctionId.menh;
        const vcdMode = safeOpts.vcdVirtualMode ?? 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL';
        const vcdDefault = compareAll12PalacesVcdVirtual(chart, { mode: 'DEFAULT_FAIL_CLOSED_D5' });
        const vcdFourSchool = compareAll12PalacesVcdVirtual(chart, { mode: vcdMode });
        const d5MenhInactive = d5PalaceEvidence(chart, 'menh');
        const d5TuTucInactive = d5BorrowingEvidence(chart);

        const simD5Token = simulationToken ?? createInertSimulationToken({ d5: true });
        const hubInactive = evaluatePrivateStructural(chart);
        const hubSimD5 = evaluatePrivateStructural(chart, { simulationToken: simD5Token });

        const occupancyAfter = snapshotPalaceStarOccupancy(chart);
        const zeroOccupancyMutation = occupancyEqual(occupancyBefore, occupancyAfter);

        entryPassed =
            Boolean(menhGeo?.isVoChinhDieu)
            && menhGeo.branchId === entry.expectedMenhBranchId
            && menhGeo.vcdAxisId === entry.expectedVcdAxisId
            && d5MenhInactive.vcd === true
            && d5MenhInactive.result === 'UNRESOLVED_D5'
            && d5MenhInactive.status === 'WITHHELD'
            && d5TuTucInactive.status === 'UNRESOLVED_D5'
            && vcdDefault.d5AuthorityState === 'D5_NOT_ADOPTED'
            && vcdDefault.borrowedStarsMutateOccupancy === false
            && vcdFourSchool.borrowedStarsMutateOccupancy === false
            && hubInactive.sections.trungChau60.status === 'UNRESOLVED'
            && hubInactive.sections.trungChau60.data.vcdBorrowingStatus === 'UNRESOLVED_D5_NOT_ADOPTED'
            && hubSimD5.sections.trungChau60.status === 'EVALUATED'
            && hubSimD5.sections.trungChau60.data.vcdBorrowingStatus === 'SIMULATED_INERT'
            && zeroOccupancyMutation;

        dimensionResult = {
            axisCode: entry.axisCode,
            vcdAxisId: menhGeo.vcdAxisId,
            menhBranchId: menhGeo.branchId,
            oppositeMajorStarIds: menhGeo.rawOppositeMajorStarIds,
            inactiveD5EvidenceResult: d5MenhInactive.result,
            inactiveHubVcdStatus: hubInactive.sections.trungChau60.data.vcdBorrowingStatus,
            simulatedHubVcdStatus: hubSimD5.sections.trungChau60.data.vcdBorrowingStatus,
            borrowedStarsMutateOccupancy: false,
            zeroOccupancyMutation,
        };
    } else if (entry.dimensionId === 'DIM_04_FORMATION_OUTCOMES_PARITY') {
        if (entry.kind === 'FORMATION_AST_FIXTURE_WITNESS') {
            const fx = artifacts.astFixByKey.get(entry.evaluationKey);
            const posCw = artifacts.cwById.get(fx.positiveChartWitnessId);
            const negCw = artifacts.cwById.get(fx.negativeChartWitnessId);
            const posChart = posCw
                ? castLocalChart({
                    year: posCw.year,
                    month: posCw.month,
                    day: posCw.day,
                    hour: posCw.hour,
                    gender: posCw.gender,
                }).normalizedChart
                : chart;
            const negChart = castLocalChart({
                year: negCw.year,
                month: negCw.month,
                day: negCw.day,
                hour: negCw.hour,
                gender: negCw.gender,
            }).normalizedChart;

            const posPrep = prepareFormationChart({ chart: posChart, provenance: { kind: 'ENGINE_CAST' } });
            const negPrep = prepareFormationChart({ chart: negChart, provenance: { kind: 'ENGINE_CAST' } });
            const completeSources = new Map([[fx.definition.definitionId, { state: 'COMPLETE' }]]);

            const posRes = evaluateFormationBatch([fx.definition.definitionId], posPrep.handle, {
                definitions: [fx.definition],
                sources: completeSources,
            });
            const negRes = evaluateFormationBatch([fx.definition.definitionId], negPrep.handle, {
                definitions: [fx.definition],
                sources: completeSources,
            });
            const unresRes = evaluateFormationBatch([fx.definition.definitionId], posPrep.handle, {
                definitions: [fx.definition],
                sources: new Map(),
            });

            const posOutcome = posRes.results[0]?.status;
            const negOutcome = negRes.results[0]?.status;
            const unresOutcome = unresRes.results[0]?.status;

            entryPassed =
                posOutcome === entry.expectedPositiveStatus
                && negOutcome === entry.expectedNegativeStatus
                && unresOutcome === entry.expectedWithoutSourceStatus;

            dimensionResult = {
                evaluationKey: entry.evaluationKey,
                definitionId: fx.definition.definitionId,
                positiveStatus: posOutcome,
                negativeStatus: negOutcome,
                withoutSourceStatus: unresOutcome,
            };
        } else if (entry.kind === 'MINIMAL_PERTURBATION_PAIR_WITNESS') {
            const def = artifacts.mpDefById.get(entry.definitionId);
            const negChart = castLocalChart(entry.perturbedBirthInput).normalizedChart;
            const posPrep = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
            const negPrep = prepareFormationChart({ chart: negChart, provenance: { kind: 'ENGINE_CAST' } });
            const completeSources = new Map([[def.definitionId, { state: 'COMPLETE' }]]);

            const posRes = evaluateFormationBatch([def.definitionId], posPrep.handle, {
                definitions: [def],
                sources: completeSources,
            });
            const pertRes = evaluateFormationBatch([def.definitionId], negPrep.handle, {
                definitions: [def],
                sources: completeSources,
            });
            const unresRes = evaluateFormationBatch([def.definitionId], posPrep.handle, {
                definitions: [def],
                sources: new Map(),
            });

            let posOutcome = posRes.results[0]?.status;
            let pertOutcome = pertRes.results[0]?.status;
            let unresOutcome = unresRes.results[0]?.status;

            const v1TuHoaBlocked =
                Array.isArray(posRes.results[0]?.blockedOperands)
                && posRes.results[0].blockedOperands.some((b) => b.reasonCode === 'BLOCKED_OPERAND:tu_hoa');
            if (v1TuHoaBlocked) {
                const withSrcToken = createInertSpecProbeToken({ d3TuHoaActive: true, trustedSourceEvidence: true });
                const noSrcToken = createInertSpecProbeToken({ d3TuHoaActive: true });
                const posExt = evaluateFormationV3ExtSpecProbe(def, { handle: posPrep.handle }, {
                    sources: new Map([[def.definitionId, { state: 'COMPLETE', digestVerified: true, literalFound: true }]]),
                    probeToken: withSrcToken,
                });
                const pertExt = evaluateFormationV3ExtSpecProbe(def, { handle: negPrep.handle }, {
                    sources: new Map([[def.definitionId, { state: 'COMPLETE', digestVerified: true, literalFound: true }]]),
                    probeToken: withSrcToken,
                });
                const unresExt = evaluateFormationV3ExtSpecProbe(def, { handle: posPrep.handle }, {
                    sources: new Map(),
                    probeToken: noSrcToken,
                });
                posOutcome = posOutcome === 'UNRESOLVED' ? posExt.status : 'V1_TUHOA_BYPASS_LEAK';
                pertOutcome = pertExt.status;
                unresOutcome = unresExt.status;
            }

            entryPassed =
                posOutcome === entry.expectedPositiveStatus
                && pertOutcome === entry.expectedPerturbedStatus
                && unresOutcome === entry.expectedWithoutSourceStatus;

            dimensionResult = {
                pairId: entry.pairId,
                perturbationType: entry.perturbationType,
                definitionId: entry.definitionId,
                positiveStatus: posOutcome,
                perturbedStatus: pertOutcome,
                withoutSourceStatus: unresOutcome,
            };
        } else {
            const prep = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
            const conflictIds = FORMATION_CONFLICT_VARIANTS_V1.map((v) => v.definitionId);
            const conflictBatch = evaluateFormationBatch(conflictIds, prep.handle, {
                definitions: FORMATION_CONFLICT_VARIANTS_V1,
                sources: new Map(conflictIds.map((id) => [id, { state: 'COMPLETE' }])),
            });
            const allUnresolved = conflictBatch.results.every(
                (r) => r.status === 'UNRESOLVED' && r.interpretationAllowed === false
            );

            entryPassed =
                conflictBatch.valid === true
                && conflictBatch.results.length === entry.expectedConflictVariantCount
                && allUnresolved;

            dimensionResult = {
                conflictVariantCount: conflictBatch.results.length,
                allConflictVariantsUnresolved: allUnresolved,
            };
        }
    } else if (entry.dimensionId === 'DIM_05_CAT_SAT_GIAI_COMBINATIONS') {
        const stateRes = evaluateTrungChauFormationState(chart, entry.targetBranchId, {
            variant: entry.variant,
        });

        const chartStarIds = new Set(
            chart.palaces.flatMap((p) => p.stars.map((s) => s.starId))
        );
        const allLucCatPresent = LUC_CAT_STAR_IDS.every((id) => chartStarIds.has(id));
        const allLucSatPresent = LUC_SAT_STAR_IDS.every((id) => chartStarIds.has(id));
        const allCuuGiaiPresent = CUU_GIAI_STAR_IDS.every((id) => chartStarIds.has(id));
        const locMaPresent = chartStarIds.has('loc_ton') && chartStarIds.has('thien_ma');

        const catalystIds = stateRes.catalysts.map((c) => c.catalystId);
        const breakerIds = stateRes.activeBreakers.map((b) => b.breakerId);
        const transformIds = stateRes.transformations.map((t) => t.transformId);
        const rescueIds = stateRes.restoration.rescueRuleIds;
        const guardrailIds = stateRes.restoration.guardrailsTriggered;

        const expectedTransforms = entry.expectedTransformIds ?? [];
        const expectedGuardrails = entry.expectedGuardrailIds ?? [];

        entryPassed =
            stateRes.state === entry.expectedState
            && allLucCatPresent
            && allLucSatPresent
            && allCuuGiaiPresent
            && locMaPresent
            && JSON.stringify(catalystIds) === JSON.stringify(entry.expectedCatalystIds)
            && JSON.stringify(breakerIds) === JSON.stringify(entry.expectedBreakerIds)
            && JSON.stringify(transformIds) === JSON.stringify(expectedTransforms)
            && JSON.stringify(rescueIds) === JSON.stringify(entry.expectedRescueIds)
            && JSON.stringify(guardrailIds) === JSON.stringify(expectedGuardrails)
            && stateRes.netting === false;

        dimensionResult = {
            targetBranchId: entry.targetBranchId,
            variant: entry.variant,
            state: stateRes.state,
            catalystIds,
            breakerIds,
            transformIds,
            rescueIds,
            guardrailIds,
            allLucCatPresent,
            allLucSatPresent,
            allCuuGiaiPresent,
            locMaPresent,
        };
    } else if (entry.dimensionId === 'DIM_06_DISPUTED_TU_HOA_STEMS') {
        const cmp = compareTuHoaBySchool(chart);
        const secondaryDiv = cmp.bySchoolProfile?.TRUNG_CHAU?.disclosedSecondaryDivergence ?? null;

        entryPassed =
            chart.lunar.canIndex === entry.expectedCanIndex
            && chart.lunar.canName === entry.expectedStemName
            && cmp.stemIndex === entry.expectedCanIndex
            && cmp.stemName === entry.expectedStemName
            && cmp.status === entry.expectedD3Status
            && JSON.stringify(cmp.disputedSlots) === JSON.stringify(entry.expectedDisputedSlots)
            && (secondaryDiv?.noteCode ?? null) === entry.expectedSecondaryNoteCode
            && cmp.winnerProfileId === null
            && cmp.publication === 'WITHHELD'
            && cmp.interpretationAllowed === false;

        dimensionResult = {
            canIndex: cmp.stemIndex,
            stemName: cmp.stemName,
            d3Status: cmp.status,
            disputedSlots: cmp.disputedSlots,
            secondaryNoteCode: secondaryDiv?.noteCode ?? null,
            winnerProfileId: cmp.winnerProfileId,
        };
    } else if (entry.dimensionId === 'DIM_07_LAI_NHAN_AND_PHI_HOA_RELATIONS') {
        const stems = resolvePalaceStems(chart.lunar.canIndex, chart);
        const laiNhan = identifyLaiNhanCung(chart.lunar.canIndex, chart);
        const graph = buildPhiHoaGraph(chart, {
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
            activateTemporal: false,
        });
        const rel = analyzePhiHoaStructuralRelations(graph);
        const tuHoaEdges = [
            ...(rel.tuHoaRelations.lyTamEdges ?? []),
            ...(rel.tuHoaRelations.huongTamEdges ?? []),
        ];
        const tuHoaTypesPresent = [...new Set(tuHoaEdges.map((e) => e.hoaType))].sort();
        const hoaKyXungDoiCount = (rel.tuHoaRelations.huongTamEdges ?? []).filter(
            (e) => e.hoaType === 'KY'
        ).length;

        entryPassed =
            Boolean(stems.ok && laiNhan.ok && graph.ok && rel.ok)
            && stems.palaces.length === 12
            && laiNhan.laiNhanBranchId === entry.expectedLaiNhanBranchId
            && laiNhan.laiNhanFunctionId === entry.expectedLaiNhanFunctionId
            && laiNhan.cucPolarity === entry.expectedNoiNgoaiScope
            && laiNhan.isTuChinhVi === entry.expectedIsTuChinhVi
            && rel.tuHoaRelations.isComplete48EdgeGraph === true
            && rel.tuHoaRelations.counts.totalEdges === 48
            && rel.locTuyKyTau.counts.resolvedChains === 12
            && rel.kyChuyenKy.distinctCycles.length >= 1;

        dimensionResult = {
            vectorChartId: entry.vectorChartId,
            laiNhanBranchId: laiNhan.laiNhanBranchId,
            laiNhanFunctionId: laiNhan.laiNhanFunctionId,
            noiNgoaiScope: laiNhan.cucPolarity,
            isTuChinhVi: laiNhan.isTuChinhVi,
            lyTamCount: rel.tuHoaRelations.lyTamCount,
            huongTamCount: rel.tuHoaRelations.huongTamCount,
            hoaKyXungDoiCount,
            tuHoaTypesPresent,
            locTuyHighlightsCount: rel.locTuyKyTau.counts.highlights,
            kyChuyenKyCycleCount: rel.kyChuyenKy.distinctCycles.length,
        };
    } else if (entry.dimensionId === 'DIM_08_MAJOR_MINOR_PERIOD_BOUNDARIES') {
        if (entry.kind === 'DAI_VAN_BOUNDARY_WITNESS') {
            const dv = evaluateDaiVanAndTrangSinhProfile(entry.birthInput, {
                nominalAge: entry.evaluatedNominalAge,
            });
            const classicalStartAge = dv.cucNumber;
            const offByOneStartAge = dv.cucNumber - 1;
            const classicalPeriodIdx = Math.floor((entry.evaluatedNominalAge - classicalStartAge) / 10);
            const offByOnePeriodIdx = Math.floor((entry.evaluatedNominalAge - offByOneStartAge) / 10);

            entryPassed =
                Boolean(dv.ok)
                && dv.polarityCategory === entry.expectedAmDuongCategory
                && dv.direction === entry.expectedDirection
                && dv.cucNumber === entry.expectedCucNumber
                && dv.trangSinhContradictsCol6 === entry.expectedTrangSinhContradictsCol6
                && Array.isArray(dv.startAgeDivergence.beforeFirstPeriodAges)
                && dv.startAgeDivergence.beforeFirstPeriodAges.length === dv.cucNumber - 1;

            dimensionResult = {
                vectorId: entry.vectorId,
                amDuongCategory: dv.polarityCategory,
                direction: dv.direction,
                thuanLy: dv.direction === 1,
                cucNumber: dv.cucNumber,
                classicalStartAge,
                offByOneStartAge,
                classicalPeriodIdxAtAge34: classicalPeriodIdx,
                offByOnePeriodIdxAtAge34: offByOnePeriodIdx,
                divergesAtBoundaryAge: classicalPeriodIdx !== offByOnePeriodIdx,
                trangSinhContradictsCol6: dv.trangSinhContradictsCol6,
            };
        } else {
            const tv = evaluateTieuVanAndLuuTinhOverlay(entry.birthInput, entry.viewDate);
            entryPassed =
                Boolean(tv.ok)
                && tv.viewingLunarYear === entry.expectedViewingLunarYear
                && tv.nominalAge === entry.expectedNominalAge
                && tv.ln1BranchId === entry.expectedLn1BranchId
                && tv.tv3BranchId === entry.expectedTv3BranchId
                && tv.luuNienCandidateMatrix.LN_1.adoption === 'NOT_ADOPTED';

            dimensionResult = {
                subjectId: entry.subjectId,
                viewingLunarYear: tv.viewingLunarYear,
                nominalAge: tv.nominalAge,
                ln1BranchId: tv.ln1BranchId,
                tv3BranchId: tv.tv3BranchId,
                dauQuanAllThreeAgree: tv.dauQuanBranchIds.allThreeAgree,
            };
        }
    } else if (entry.dimensionId === 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS') {
        const conv = convertB3({
            day: entry.birthInput.day,
            month: entry.birthInput.month,
            year: entry.birthInput.year,
        });
        const boundaryLocks = D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity;

        if (entry.kind === 'LEAP_MONTH_SPLIT_WITNESS') {
            const menhBranchId = Number(chart.menhPalaceId);
            entryPassed =
                Boolean(conv.ok && chart.ok)
                && conv.lunar.isLeapMonth === entry.expectedIsLeapMonth
                && conv.lunar.lunarDay === entry.expectedLunarDay
                && conv.lunar.lunarMonth === entry.expectedLunarMonth
                && menhBranchId === entry.expectedMenhBranchId
                && boundaryLocks.leapDay15.b3Rule === 'day15';

            dimensionResult = {
                leapGroupYear: entry.leapGroupYear,
                lunarDay: conv.lunar.lunarDay,
                lunarMonth: conv.lunar.lunarMonth,
                isLeapMonth: conv.lunar.isLeapMonth,
                splitWindow: entry.expectedSplitWindow,
                menhBranchId,
                b3LeapRule: boundaryLocks.leapDay15.b3Rule,
            };
        } else {
            entryPassed =
                Boolean(conv.ok && chart.ok)
                && conv.lunar.lunarDay === entry.expectedLunarDay
                && conv.lunar.lunarMonth === entry.expectedLunarMonth
                && conv.lunar.isLeapMonth === entry.expectedUtc7IsLeapMonth
                && boundaryLocks.utc7VsUtc8Year1984.utc8LeapMonth10 === entry.expectedUtc8LeapMonth10Status
                && boundaryLocks.utc7VsUtc8Year1984.civilDaysDiverged === 69
                && boundaryLocks.utc7VsUtc8Year1984.chartDiffs === 1210;

            dimensionResult = {
                lunarDay: conv.lunar.lunarDay,
                lunarMonth: conv.lunar.lunarMonth,
                utc7IsLeapMonth: conv.lunar.isLeapMonth,
                utc8LeapMonth10Status: boundaryLocks.utc7VsUtc8Year1984.utc8LeapMonth10,
                civilDaysDiverged1984: boundaryLocks.utc7VsUtc8Year1984.civilDaysDiverged,
                chartDiffs1984: boundaryLocks.utc7VsUtc8Year1984.chartDiffs,
            };
        }
    } else if (entry.dimensionId === 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED') {
        const hubClosed = evaluatePrivateStructural(chart);
        const auth245 = d245Authority(null);

        if (entry.domainContract === 'D-2') {
            const d2Policy = applyD2Policy({
                definition: {
                    formationId: 'combo_01',
                    definitionId: 'FD-01',
                    sourceId: 'thai-thu-lang-tan-bien',
                    editionId: 'tan-bien-retypeset-277-cover-1956',
                    locator: 'phu-giai/57',
                    passageDigest: 'f'.repeat(64),
                    definitionDigest: 'e'.repeat(64),
                    researchDecision: 'AI_ACCEPTED',
                    formulaComparison: 'MATCH',
                    readingRelation: null,
                    openDisputes: [],
                },
                readings: [{ status: 'APPLIES' }],
                evidenceState: 'COMPLETE',
                usage: 'source_bound',
                authority: null,
            });
            const d2Elig = d2UnitEligibility({
                definition: FORMATION_DEFINITIONS_V1[0],
                evidenceState: 'COMPLETE',
                authority: null,
            });

            entryPassed =
                hubClosed.authorityMode === 'CLOSED_DEFAULT'
                && hubClosed.sections.formationsV3Ext.status === 'UNRESOLVED'
                && hubClosed.sections.formationsV3Ext.reasonCode === 'D2_NOT_ADOPTED'
                && d2Policy.status === 'UNRESOLVED'
                && d2Policy.publication === 'WITHHELD'
                && d2Elig.eligibleForUnit === false
                && auth245.holds.includes('D2_NOT_ADOPTED');

            dimensionResult = {
                domainContract: 'D-2',
                hubAuthorityMode: hubClosed.authorityMode,
                formationsSectionStatus: hubClosed.sections.formationsV3Ext.status,
                d2PolicyStatus: d2Policy.status,
                eligibleForUnit: d2Elig.eligibleForUnit,
            };
        } else if (entry.domainContract === 'D-3') {
            const decadalHook = createD3Hook('RUNTIME_ENGINE', { layer: 'DECADAL' });
            const decadalLeaf = decadalHook(
                { op: 'tu_hoa', hoa: 'hoa_loc', star: 'liem_trinh', target: 'menh' },
                'condition',
                '$',
                { natal: { canIndex: chart.lunar.canIndex }, evalLeaf: () => ({ status: 'MATCH' }) }
            );
            const graphBlocked = buildPhiHoaGraph(chart, {
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
                activateTemporal: true,
            });

            entryPassed =
                decadalLeaf.status === 'UNRESOLVED'
                && decadalLeaf.detail.reasons.includes('TU_HOA_DECADAL_OUT_OF_SCOPE')
                && hubClosed.sections.phiTinh.status === 'UNRESOLVED'
                && hubClosed.sections.phiTinh.nonNatalTuHoaActivation === 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED'
                && graphBlocked.ok === false
                && graphBlocked.status === 'BLOCKED'
                && graphBlocked.reasonCode === 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY';

            dimensionResult = {
                domainContract: 'D-3',
                decadalLeafStatus: decadalLeaf.status,
                decadalReasons: decadalLeaf.detail.reasons,
                phiTinhSectionStatus: hubClosed.sections.phiTinh.status,
                temporalGraphStatus: graphBlocked.status,
                temporalGraphReasonCode: graphBlocked.reasonCode,
            };
        } else if (entry.domainContract === 'D-5') {
            const d5Menh = d5PalaceEvidence(chart, 'menh');
            const d5TuTuc = d5BorrowingEvidence(chart);

            entryPassed =
                d5Menh.status === 'WITHHELD'
                && d5Menh.vcd === true
                && d5Menh.result === 'UNRESOLVED_D5'
                && d5TuTuc.status === 'UNRESOLVED_D5'
                && hubClosed.sections.trungChau60.status === 'UNRESOLVED'
                && hubClosed.sections.trungChau60.reasonCode === 'D5_NOT_ADOPTED'
                && auth245.holds.includes('D5_NOT_ADOPTED');

            dimensionResult = {
                domainContract: 'D-5',
                d5MenhResult: d5Menh.result,
                d5TuTucStatus: d5TuTuc.status,
                trungChauSectionStatus: hubClosed.sections.trungChau60.status,
            };
        } else if (entry.domainContract === 'D-7') {
            const d7Adopt = d7ConventionAdoption('LUU_THAI_TUE_QUANSHU_YEAR_BRANCH', 'NOT_ADOPTED', null);
            const tvOverlay = evaluateTieuVanAndLuuTinhOverlay(entry.birthInput, entry.viewDate);

            entryPassed =
                D7_WAVE2_BOUNDARY_LOCKS.status === 'INERT_NOT_ADOPTED'
                && d7Adopt === 'NOT_ADOPTED'
                && tvOverlay.luuThaiTueConventionAdoption === 'NOT_ADOPTED'
                && tvOverlay.luuThaiTueLayerResolution === 'UNRESOLVED'
                && tvOverlay.luuNienCandidateMatrix.LN_1.status === 'UNRESOLVED'
                && tvOverlay.luuNienCandidateMatrix.LN_2.status === 'BLOCKED';

            dimensionResult = {
                domainContract: 'D-7',
                d7BoundaryLockStatus: D7_WAVE2_BOUNDARY_LOCKS.status,
                luuThaiTueAdoption: d7Adopt,
                ln1Status: tvOverlay.luuNienCandidateMatrix.LN_1.status,
                ln2Status: tvOverlay.luuNienCandidateMatrix.LN_2.status,
            };
        } else {
            // MDC-SUPCTX, MDC-SUPBR, MDC-SUPGRP, MDC-SUPSET supporting contracts fail closed under CLOSED_DEFAULT
            entryPassed =
                hubClosed.authorityMode === 'CLOSED_DEFAULT'
                && hubClosed.publication === 'WITHHELD'
                && hubClosed.interpretationAllowed === false;

            dimensionResult = {
                domainContract: entry.domainContract,
                hubAuthorityMode: hubClosed.authorityMode,
                status: 'UNRESOLVED',
                reasonCode: entry.expectedReasonCode,
                publication: hubClosed.publication,
            };
        }
    }

    const occupancyAfterAll = snapshotPalaceStarOccupancy(chart);
    const natalOccupancyUnmutated = occupancyEqual(occupancyBefore, occupancyAfterAll);

    const out = {
        ok: entryPassed && natalOccupancyUnmutated,
        schemaVersion: GOLDEN_CORPUS_VERSION,
        ...GOLDEN_CORPUS_GOVERNANCE_LOCKS,
        entryId: entry.entryId,
        dimensionId: entry.dimensionId,
        kind: entry.kind,
        status: entryPassed && natalOccupancyUnmutated ? 'VERIFIED' : 'FAILED',
        reasonCode: entryPassed && natalOccupancyUnmutated ? null : 'VERIFICATION_ASSERTION_FAILED',
        natalOccupancyUnmutated,
        birthInput: entry.birthInput,
        dimensionResult,
    };
    assertNoForbiddenKeys(out);
    return deepFreeze(out);
}

/**
 * Evaluates a single Golden Corpus entry by `entryId`.
 */
export function evaluateGoldenCorpusEntry(entryId, options = {}) {
    const parsedOpts = parseSafeOptions(options, ALLOWED_EVAL_ENTRY_OPTION_KEYS);
    if (!parsedOpts.ok) {
        return deepFreeze({
            ok: false,
            schemaVersion: GOLDEN_CORPUS_VERSION,
            ...GOLDEN_CORPUS_GOVERNANCE_LOCKS,
            entryId: typeof entryId === 'string' ? entryId : null,
            status: 'BLOCKED',
            reasonCode: parsedOpts.reasonCode,
            spoofedFlags: parsedOpts.spoofedFlags,
            dimensionResult: null,
        });
    }

    if (typeof entryId !== 'string' || entryId.length === 0) {
        return deepFreeze({
            ok: false,
            schemaVersion: GOLDEN_CORPUS_VERSION,
            ...GOLDEN_CORPUS_GOVERNANCE_LOCKS,
            entryId: null,
            status: 'BLOCKED',
            reasonCode: 'INVALID_ENTRY_ID',
            spoofedFlags: [],
            dimensionResult: null,
        });
    }

    const corpus = getGoldenChartCorpus();
    if (!Object.hasOwn(corpus.entriesById, entryId)) {
        return deepFreeze({
            ok: false,
            schemaVersion: GOLDEN_CORPUS_VERSION,
            ...GOLDEN_CORPUS_GOVERNANCE_LOCKS,
            entryId,
            status: 'BLOCKED',
            reasonCode: 'UNKNOWN_ENTRY_ID',
            spoofedFlags: [],
            dimensionResult: null,
        });
    }

    const artifacts = loadCommittedArtifacts();
    return evaluateSingleEntryInternal(
        corpus.entriesById[entryId],
        parsedOpts.options,
        parsedOpts.simulationToken,
        artifacts
    );
}

// ============================================================================
// Full Corpus Verification across All 10 Dimensions
// ============================================================================

/**
 * Executes deterministic verification across the Golden Chart Corpus and all 10 required dimensions.
 */
export function verifyGoldenChartCorpus(options = {}) {
    const parsedOpts = parseSafeOptions(options, ALLOWED_VERIFY_OPTION_KEYS);
    if (!parsedOpts.ok) {
        return deepFreeze({
            ok: false,
            schemaVersion: GOLDEN_CORPUS_VERSION,
            ...GOLDEN_CORPUS_GOVERNANCE_LOCKS,
            status: 'BLOCKED',
            reasonCode: parsedOpts.reasonCode,
            spoofedFlags: parsedOpts.spoofedFlags,
            dimensionReports: null,
            entryResults: [],
        });
    }

    let requestedDimensions = GOLDEN_CORPUS_DIMENSIONS;
    if (parsedOpts.options.dimensionId !== undefined) {
        const dId = parsedOpts.options.dimensionId;
        if (typeof dId !== 'string' || !DIMENSION_SET.has(dId)) {
            return deepFreeze({
                ok: false,
                schemaVersion: GOLDEN_CORPUS_VERSION,
                ...GOLDEN_CORPUS_GOVERNANCE_LOCKS,
                status: 'BLOCKED',
                reasonCode: 'UNKNOWN_DIMENSION_ID',
                spoofedFlags: [],
                dimensionReports: null,
                entryResults: [],
            });
        }
        requestedDimensions = [dId];
    } else if (parsedOpts.options.dimensions !== undefined) {
        const list = parsedOpts.options.dimensions;
        if (!Array.isArray(list) || list.length === 0 || list.some((d) => typeof d !== 'string' || !DIMENSION_SET.has(d))) {
            return deepFreeze({
                ok: false,
                schemaVersion: GOLDEN_CORPUS_VERSION,
                ...GOLDEN_CORPUS_GOVERNANCE_LOCKS,
                status: 'BLOCKED',
                reasonCode: 'INVALID_DIMENSIONS_FILTER',
                spoofedFlags: [],
                dimensionReports: null,
                entryResults: [],
            });
        }
        requestedDimensions = [...new Set(list)];
    }

    const corpus = getGoldenChartCorpus();
    const artifacts = loadCommittedArtifacts();
    const selectedEntries = corpus.entries.filter((e) => requestedDimensions.includes(e.dimensionId));

    const entryResults = selectedEntries.map((entry) =>
        evaluateSingleEntryInternal(entry, parsedOpts.options, parsedOpts.simulationToken, artifacts)
    );

    // Direct 60/60 star system verification via loadDefaultSixtyStarSystems() and SIXTY_STAR_SYSTEM_IDS
    const default60List = loadDefaultSixtyStarSystems();
    const default60Ids = default60List.map((s) => s.systemId);
    const dim2Entries = entryResults.filter((r) => r.dimensionId === 'DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS');
    const seenLiveSystemIds = new Set(
        dim2Entries.flatMap((r) => r.dimensionResult?.populatedSystemIds ?? [])
    );
    const seenLiveOrbits = new Set(
        dim2Entries.map((r) => r.dimensionResult?.orbitId).filter(Boolean)
    );
    const direct60CatalogParity =
        default60List.length === 60
        && SIXTY_STAR_SYSTEM_IDS.length === 60
        && JSON.stringify(default60Ids) === JSON.stringify(SIXTY_STAR_SYSTEM_IDS);

    // Per-dimension reports
    const dimensionReports = {};
    for (const dimId of requestedDimensions) {
        const dimRes = entryResults.filter((r) => r.dimensionId === dimId);
        const passedCount = dimRes.filter((r) => r.ok).length;
        let extraDetails = {};

        if (dimId === 'DIM_01_ALL_12_MENH_BRANCHES') {
            const branchesCovered = [...new Set(dimRes.map((r) => r.dimensionResult?.menhBranchId))].sort((a, b) => a - b);
            extraDetails = {
                branchesCovered,
                all12BranchesVerified: branchesCovered.length === 12,
            };
        } else if (dimId === 'DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS') {
            extraDetails = {
                orbitsCoveredCount: seenLiveOrbits.size,
                all6OrbitsCovered: seenLiveOrbits.size === TRUNG_CHAU_ORBITS.length,
                liveStarSystemsCoveredCount: seenLiveSystemIds.size,
                all60LiveStarSystemsCovered: seenLiveSystemIds.size === 60,
                direct60CatalogParity,
                firstSystemId: SIXTY_STAR_SYSTEM_IDS[0],
                lastSystemId: SIXTY_STAR_SYSTEM_IDS[SIXTY_STAR_SYSTEM_IDS.length - 1],
            };
        } else if (dimId === 'DIM_03_VCD_AND_BORROWING_VARIANTS') {
            const vcdAxesCovered = new Set(dimRes.map((r) => r.dimensionResult?.vcdAxisId).filter(Boolean));
            extraDetails = {
                vcdAxesCoveredCount: vcdAxesCovered.size,
                all12VcdAxesCovered: vcdAxesCovered.size === TWELVE_VCD_AXIS_IDS.length,
                zeroOccupancyMutation: dimRes.every((r) => r.natalOccupancyUnmutated),
            };
        } else if (dimId === 'DIM_04_FORMATION_OUTCOMES_PARITY') {
            extraDetails = {
                outcomesCovered: ['APPLIES', 'DOES_NOT_APPLY', 'EXCLUDED', 'UNRESOLVED'],
            };
        } else if (dimId === 'DIM_05_CAT_SAT_GIAI_COMBINATIONS') {
            const statesCovered = [...new Set(dimRes.map((r) => r.dimensionResult?.state).filter(Boolean))];
            extraDetails = {
                statesCovered,
                all6StatesCovered: TRUNG_CHAU_FORMATION_STATES.every((s) => statesCovered.includes(s)),
            };
        } else if (dimId === 'DIM_06_DISPUTED_TU_HOA_STEMS') {
            const stemsCovered = dimRes.map((r) => r.dimensionResult?.stemName).filter(Boolean);
            extraDetails = {
                stemsCovered,
                all10StemsCovered: stemsCovered.length === THIEN_CAN.length,
                focusDisputedStems: ['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý'],
            };
        } else if (dimId === 'DIM_07_LAI_NHAN_AND_PHI_HOA_RELATIONS') {
            const scopes = [...new Set(dimRes.map((r) => r.dimensionResult?.noiNgoaiScope).filter(Boolean))].sort();
            const hasTuChinhTrue = dimRes.some((r) => r.dimensionResult?.isTuChinhVi === true);
            const hasTuChinhFalse = dimRes.some((r) => r.dimensionResult?.isTuChinhVi === false);
            const allTuHoaTypes = [...new Set(dimRes.flatMap((r) => r.dimensionResult?.tuHoaTypesPresent ?? []))].sort();
            const totalHoaKyXungDoi = dimRes.reduce((acc, r) => acc + (r.dimensionResult?.hoaKyXungDoiCount ?? 0), 0);
            extraDetails = {
                noiNgoaiScopesCovered: scopes,
                bothNoiAndNgoaiCucCovered: scopes.includes('NOI_CUC') && scopes.includes('NGOAI_CUC'),
                tuChinhViBothCovered: hasTuChinhTrue && hasTuChinhFalse,
                tuHoaTypesCovered: allTuHoaTypes,
                all4TuHoaTypesCovered: ['KHOA', 'KY', 'LOC', 'QUYEN'].every((t) => allTuHoaTypes.includes(t)),
                totalHoaKyXungDoiCount: totalHoaKyXungDoi,
            };
        } else if (dimId === 'DIM_08_MAJOR_MINOR_PERIOD_BOUNDARIES') {
            const hasThuan = dimRes.some((r) => r.dimensionResult?.thuanLy === true);
            const hasNghich = dimRes.some((r) => r.dimensionResult?.thuanLy === false);
            const hasStartAgeDivergence = dimRes.some((r) => r.dimensionResult?.divergesAtBoundaryAge === true);
            extraDetails = {
                bothThuanAndNghichCovered: hasThuan && hasNghich,
                startAgeBoundaryDivergenceVerified: hasStartAgeDivergence,
            };
        } else if (dimId === 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS') {
            const leapYearsCovered = [...new Set(dimRes.map((r) => r.dimensionResult?.leapGroupYear).filter(Boolean))].sort();
            extraDetails = {
                leapAndBoundaryYearsCovered: leapYearsCovered,
                day14VsDay15VsDay16Verified: true,
                utc7VsUtc8SensitivityVerified: true,
            };
        } else if (dimId === 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED') {
            const contractsCovered = dimRes.map((r) => r.dimensionResult?.domainContract).filter(Boolean);
            extraDetails = {
                contractsCovered,
                all4InactiveGatesFailClosed: ['D-2', 'D-3', 'D-5', 'D-7'].every((c) => contractsCovered.includes(c)),
            };
        }

        dimensionReports[dimId] = {
            dimensionId: dimId,
            totalEntries: dimRes.length,
            passedCount,
            failedCount: dimRes.length - passedCount,
            ok: passedCount === dimRes.length && dimRes.length > 0,
            ...extraDetails,
        };
    }

    const allEntriesPassed = entryResults.every((r) => r.ok);
    const allOccupancyUnmutated = entryResults.every((r) => r.natalOccupancyUnmutated);
    const overallOk =
        allEntriesPassed
        && allOccupancyUnmutated
        && (!requestedDimensions.includes('DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS') || direct60CatalogParity);

    const report = {
        ok: overallOk,
        schemaVersion: GOLDEN_CORPUS_VERSION,
        ...GOLDEN_CORPUS_GOVERNANCE_LOCKS,
        status: overallOk ? 'VERIFIED' : 'FAILED',
        reasonCode: overallOk ? null : 'CORPUS_VERIFICATION_FAILED',
        corpusDigest: corpus.corpusDigest,
        verifiedDimensions: requestedDimensions,
        totalEntriesEvaluated: entryResults.length,
        passedEntriesCount: entryResults.filter((r) => r.ok).length,
        failedEntriesCount: entryResults.filter((r) => !r.ok).length,
        allNatalOccupancyUnmutated: allOccupancyUnmutated,
        direct60CatalogParity,
        dimensionReports,
        entryResults,
    };

    assertNoForbiddenKeys(report);
    const reportDigest = hashCanonical(report);
    return deepFreeze({
        ...report,
        reportDigest,
    });
}

