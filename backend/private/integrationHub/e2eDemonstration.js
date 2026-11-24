// Controlled private end-to-end Wave-4 structural demonstration module (Phase E).
// Pure ESM module: zero filesystem writes, zero network/HTTP/env/console, zero wall-clock nondeterminism,
// publication strictly WITHHELD, interpretationAllowed strictly false, zero prose/fortune scoring.
import { types } from 'node:util';
import { castLocalChart, LOCAL_PROFILE } from '../../src/knowledge/semantics/interpretationV3/natalCast.js';
import { prepareFormationChart } from '../../src/knowledge/semantics/formationsV3/chartFacts.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { evaluateFormationBatch } from '../../src/knowledge/semantics/formationsV3/evaluate.js';
import { canonicalJson, sha256Hex } from '../../src/knowledge/stars/starContent.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';

// --- M5P3 & M6 baseline bridges ---
import {
    loadM5P3Adapter,
    prepareM5P3Chart,
    evaluateM5ForP3,
    projectM5P3Evidence,
} from '../../src/knowledge/semantics/m5P3Adapter/index.js';

import {
    loadM6Evidence,
    prepareM6Chart,
    aggregateM6Evidence,
    projectM6Evidence,
} from '../../src/knowledge/semantics/m6Evidence/index.js';

// --- Wave-4: formationsV3Ext ---
import {
    SCHOOL_PROFILES_V3_EXT,
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    GOVERNANCE_LOCKS_V3_EXT,
    validateSchoolProfileId,
    prepareFormationChartV3Ext,
    evaluateFormationBatchV3Ext,
    loadFormationsAstExtCorpus,
} from '../formationsV3Ext/index.js';

// --- Wave-4: trungChau60 ---
import {
    TRUNG_CHAU_GOVERNANCE_LOCKS,
    identifyChartOrbit,
    evaluateAll12PalaceStarSystems,
    evaluateTrungChauFormationState,
    compareLucVuongVariantsOnChart,
    compareAll12PalacesVcdVirtual,
} from '../trungChau60/index.js';

// --- Wave-4: phiTinh ---
import {
    PHI_TINH_GOVERNANCE_LOCKS,
    PHI_TINH_MODES,
    resolvePalaceStems,
    identifyLaiNhanCung,
    buildPhiHoaGraph,
    evaluateD3NatalGuardVector,
} from '../phiTinh/index.js';

// --- Wave-4: formationParity ---
import {
    COMPARATIVE_GOVERNANCE_LOCKS,
    deepFreeze,
    compareBrightnessBySchool,
    compareFormationsBySchool,
    compareTuHoaBySchool,
    compareVcdAndTuanTrietBySchool,
    compareSupportingPlacementsBySchool,
    compareTemporalRulesBySchool,
    auditNineCatalogV2Conflicts,
    detectUnreachableFormationPredicates,
    verifyCatalogPromotionGate,
    verifyAllFormationWitnessesAndHistograms,
} from '../formationParity/index.js';

export const DEMO_VERSION = 'b3.private-e2e-structural-demo/1';

export const DEMO_GOVERNANCE = Object.freeze({
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    proseAllowed: false,
    authorityStatus: 'NONE_CLAIMED',
    runtimeActivated: false,
});

export const DEMO_CLASSIFICATIONS = Object.freeze([
    'VERIFIED_STRUCTURAL',
    'SCHOOL_DISPUTED',
    'UNADOPTED_RESEARCH',
    'UNSUPPORTED',
]);

const INPUT_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 512,
    depth: 8,
    keys: 32,
    string: 256,
    allowUndefined: true,
    truncate: false,
});

function tagSection(classification, data) {
    return {
        classification,
        governance: DEMO_GOVERNANCE,
        data,
    };
}

let cachedM5P3Adapter = null;
let cachedM6Runtime = null;
let cachedV3ExtCorpus = null;
let cachedHistogramVerification = null;
let cachedUnreachableProofs = null;

function getM5P3Adapter() {
    if (!cachedM5P3Adapter) cachedM5P3Adapter = loadM5P3Adapter();
    return cachedM5P3Adapter;
}

function getM6Runtime() {
    if (!cachedM6Runtime) cachedM6Runtime = loadM6Evidence();
    return cachedM6Runtime;
}

function getV3ExtCorpus() {
    if (!cachedV3ExtCorpus) cachedV3ExtCorpus = loadFormationsAstExtCorpus();
    return cachedV3ExtCorpus;
}

function getHistogramVerification() {
    if (!cachedHistogramVerification) {
        cachedHistogramVerification = verifyAllFormationWitnessesAndHistograms({ runExhaustiveSweep: false });
    }
    return cachedHistogramVerification;
}

function getUnreachableProofs() {
    if (!cachedUnreachableProofs) {
        cachedUnreachableProofs = detectUnreachableFormationPredicates();
    }
    return cachedUnreachableProofs;
}

function runSafe(fn, label) {
    try {
        return { ok: true, result: fn() };
    } catch (err) {
        return { ok: false, error: `${label}: ${err?.message || 'ERROR'}` };
    }
}

/**
 * Controlled private end-to-end structural demonstration on real B3 chart inputs.
 * Distinguishes:
 *   1. VERIFIED_STRUCTURAL
 *   2. SCHOOL_DISPUTED
 *   3. UNADOPTED_RESEARCH
 *   4. UNSUPPORTED
 *
 * @param {object} input - Birth input { day, month, year, hour, gender }
 * @param {object} [options] - Optional { schoolProfileId }
 * @returns {object} Deep-frozen, deterministic demonstration report
 */
export function runDemo(input, options = {}) {
    if (!input || typeof input !== 'object' || Array.isArray(input) || types.isProxy(input)) {
        throw new Error('INVALID_INPUT');
    }
    const snapIn = snapshotData(input, INPUT_SNAPSHOT_LIMITS);
    if (!snapIn.ok || !isPlainRecord(snapIn.value)) {
        throw new Error('INVALID_INPUT');
    }
    const { day, month, year, hour, gender } = snapIn.value;
    if (![day, month, year, hour, gender].every(Number.isSafeInteger)) {
        throw new Error('INVALID_INPUT: all fields must be safe integers');
    }

    const snapOpts = snapshotData(options ?? {}, INPUT_SNAPSHOT_LIMITS);
    const safeOpts = snapOpts.ok && isPlainRecord(snapOpts.value) ? snapOpts.value : {};
    const requestedProfileId = safeOpts.schoolProfileId ?? DEFAULT_V1_SCHOOL_PROFILE_ID;
    const profileCheck = validateSchoolProfileId(requestedProfileId);
    if (!profileCheck.valid) {
        throw new Error(`INVALID_SCHOOL_PROFILE: ${profileCheck.reasonCode}`);
    }
    const schoolProfileId = profileCheck.profileId;

    // Normalize gender=0 -> -1 for B3 engine compatibility while preserving caller input record
    const normalizedGender = gender === 0 ? -1 : gender;
    const normalizedCastInput = { day, month, year, hour, gender: normalizedGender };

    const sections = {};
    const errors = [];

    // ===== SECTION 1: Natal Chart Cast (VERIFIED_STRUCTURAL) =====
    const cast = castLocalChart(normalizedCastInput);
    const chart = cast.normalizedChart;
    if (!chart || !chart.ok) {
        throw new Error('CHART_CAST_FAILED');
    }
    const { calendar: _chartCalendar, ...chartCore } = chart;
    const chartDigest = sha256Hex(canonicalJson({ ...chartCore, input: { ...chart.input, name: '' } }));

    sections.natalChart = tagSection('VERIFIED_STRUCTURAL', {
        input: { day, month, year, hour, gender },
        schoolProfileId,
        profile: LOCAL_PROFILE,
        chartDigest,
        menhPalaceId: chart.menhPalaceId,
        thanPalaceId: chart.thanPalaceId,
        cuc: chart.cuc,
        amDuong: chart.amDuong,
        thuanLy: chart.thuanLy,
        palaceCount: chart.palaces.length,
        starCount: chart.palaces.reduce((n, p) => n + p.stars.length, 0),
        unknownStarCount: chart.unknownStars.length,
        lunar: chart.lunar,
    });

    // ===== SECTION 2: M5P3 Baseline (VERIFIED_STRUCTURAL) =====
    const m5p3Result = runSafe(() => {
        const adapter = getM5P3Adapter();
        const chartPrep = prepareM5P3Chart({ input: normalizedCastInput, chartDigest, profile: LOCAL_PROFILE });
        if (!chartPrep.valid) return { valid: false, reasonCodes: chartPrep.reasonCodes };
        const evalHandle = evaluateM5ForP3(adapter, chartPrep.handle);
        const evidence = projectM5P3Evidence(evalHandle);
        return {
            valid: true,
            schemaVersion: evidence.schemaVersion,
            contextId: evidence.contextId,
            recordCount: evidence.records.length,
            publication: evidence.publication,
            method: evidence.method,
            resultDigest: evidence.resultDigest,
        };
    }, 'M5P3');
    if (m5p3Result.ok) {
        sections.m5p3Baseline = tagSection('VERIFIED_STRUCTURAL', m5p3Result.result);
    } else {
        errors.push(m5p3Result.error);
        sections.m5p3Baseline = tagSection('VERIFIED_STRUCTURAL', { valid: false, error: m5p3Result.error });
    }

    // ===== SECTION 3: M6 Baseline (VERIFIED_STRUCTURAL) =====
    const m6Result = runSafe(() => {
        const runtime = getM6Runtime();
        const chartPrep = prepareM6Chart({ input: normalizedCastInput, chartDigest, profile: LOCAL_PROFILE });
        if (!chartPrep.valid) return { valid: false, reasonCodes: chartPrep.reasonCodes };
        const evalHandle = aggregateM6Evidence(runtime, chartPrep.handle);
        const evidence = projectM6Evidence(evalHandle);
        return {
            valid: true,
            schemaVersion: evidence.schemaVersion,
            contextId: evidence.contextId,
            palaceCount: evidence.palaces.length,
            citationCount: evidence.citations.length,
            publication: evidence.publication,
            method: evidence.method,
            resultDigest: evidence.resultDigest,
        };
    }, 'M6');
    if (m6Result.ok) {
        sections.m6Baseline = tagSection('VERIFIED_STRUCTURAL', m6Result.result);
    } else {
        errors.push(m6Result.error);
        sections.m6Baseline = tagSection('VERIFIED_STRUCTURAL', { valid: false, error: m6Result.error });
    }

    // ===== SECTION 4: FormationsV3-Ext (UNADOPTED_RESEARCH) =====
    const v3ExtResult = runSafe(() => {
        const prepared = prepareFormationChartV3Ext({
            chart,
            schoolProfileId,
            provenance: { kind: 'ENGINE_CAST' },
        });
        if (!prepared.valid) return { valid: false, errors: prepared.errors };
        const trustedIds = TRUSTED_FORMATION_DEFINITIONS.slice(0, 12).map((d) => d.definitionId);
        const batch = evaluateFormationBatchV3Ext(trustedIds, prepared.handle);
        const corpus = getV3ExtCorpus();
        return {
            valid: batch.valid,
            schoolProfileId,
            evaluated: batch.results?.length ?? 0,
            corpusTotalSpecs: corpus.specs?.allSpecs?.length ?? 55,
            statuses: (batch.results ?? []).reduce((acc, r) => {
                acc[r.status] = (acc[r.status] || 0) + 1;
                return acc;
            }, {}),
            governanceLocks: GOVERNANCE_LOCKS_V3_EXT,
        };
    }, 'V3Ext');
    if (v3ExtResult.ok) {
        sections.formationsV3Ext = tagSection('UNADOPTED_RESEARCH', v3ExtResult.result);
    } else {
        errors.push(v3ExtResult.error);
        sections.formationsV3Ext = tagSection('UNADOPTED_RESEARCH', { valid: false, error: v3ExtResult.error });
    }

    // ===== SECTION 5: Trung Châu 60 Star Systems (SCHOOL_DISPUTED) =====
    const tc60Result = runSafe(() => {
        const allSystems = evaluateAll12PalaceStarSystems(chart);
        const orbit = identifyChartOrbit(chart);
        return {
            geometryAuthority: 'STRUCTURAL_GEOMETRY_INDEPENDENT_OF_D5',
            allSystems: {
                ok: allSystems.ok,
                populatedSystemCount: allSystems.partition?.populatedSystemCount ?? 0,
                vcdAxisCount: allSystems.partition?.vcdAxisCount ?? 0,
                partitionVerified: allSystems.partition?.partitionVerified ?? false,
                governanceLocks: TRUNG_CHAU_GOVERNANCE_LOCKS,
            },
            orbit: {
                ok: orbit.ok,
                orbitId: orbit.orbitId ?? null,
                orbitNumber: orbit.orbitNumber ?? null,
                tuViBranchId: orbit.tuViBranchId ?? null,
                sunMoonInvariantSatisfied: orbit.sunMoonInvariantSatisfied ?? false,
            },
        };
    }, 'TC60-Systems');
    if (tc60Result.ok) {
        sections.trungChau60StarSystems = tagSection('SCHOOL_DISPUTED', tc60Result.result);
    } else {
        errors.push(tc60Result.error);
        sections.trungChau60StarSystems = tagSection('SCHOOL_DISPUTED', { valid: false, error: tc60Result.error });
    }

    // ===== SECTION 6: Trung Châu Formation State — Lục Bân Triệu vs Vương Đình Chi (SCHOOL_DISPUTED) =====
    const tcFormResult = runSafe(() => {
        const lucState = evaluateTrungChauFormationState(chart, 'menh', { variant: 'LUC_BAN_TRIEU' });
        const vuongState = evaluateTrungChauFormationState(chart, 'menh', { variant: 'VUONG_DINH_CHI' });
        const comparison = compareLucVuongVariantsOnChart(chart, 'menh');
        return {
            menhPalace: {
                lucBanTrieuState: lucState.state,
                vuongDinhChiState: vuongState.state,
                stateAgreement: comparison.stateAgreement,
                variantAgreement: comparison.variantAgreement,
                applicableAxisCodes: comparison.applicableAxisCodes,
                winnerSelected: comparison.winnerSelected,
            },
        };
    }, 'TC60-FormationState');
    if (tcFormResult.ok) {
        sections.trungChau60FormationState = tagSection('SCHOOL_DISPUTED', tcFormResult.result);
    } else {
        errors.push(tcFormResult.error);
        sections.trungChau60FormationState = tagSection('SCHOOL_DISPUTED', { valid: false, error: tcFormResult.error });
    }

    // ===== SECTION 7: Trung Châu VCD Virtual Layer (UNADOPTED_RESEARCH) =====
    const tcVcdResult = runSafe(() => {
        const vcd = compareAll12PalacesVcdVirtual(chart);
        return {
            status: vcd.status,
            d5AuthorityState: 'D5_NOT_ADOPTED',
            totalVcdPalaceCount: vcd.totalVcdPalaceCount,
            vcdFunctionPalaceIds: vcd.vcdFunctionPalaceIds,
            occupiedFunctionPalaceIds: vcd.occupiedFunctionPalaceIds,
            allPalacesRLiteralOccupied: vcd.allPalacesRLiteralOccupied,
        };
    }, 'TC60-VCD');
    if (tcVcdResult.ok) {
        sections.trungChau60VcdVirtual = tagSection('UNADOPTED_RESEARCH', tcVcdResult.result);
    } else {
        errors.push(tcVcdResult.error);
        sections.trungChau60VcdVirtual = tagSection('UNADOPTED_RESEARCH', { valid: false, error: tcVcdResult.error });
    }

    // ===== SECTION 8: Phi Tinh Palace Stems + Lai Nhân Cung (SCHOOL_DISPUTED) =====
    const phiTinhStemsResult = runSafe(() => {
        const canIndex = chart.lunar?.canIndex;
        if (canIndex == null) return { ok: false, reason: 'MISSING_CAN_INDEX' };
        const stems = resolvePalaceStems(canIndex, chart);
        const laiNhan = identifyLaiNhanCung(canIndex, chart);
        return {
            ok: stems.ok && laiNhan.ok,
            palaceStems: {
                ok: stems.ok,
                palaceCount: stems.palaces?.length ?? 0,
            },
            laiNhan: {
                ok: laiNhan.ok,
                laiNhanBranchId: laiNhan.laiNhanBranchId ?? null,
                laiNhanFunctionId: laiNhan.laiNhanFunctionId ?? null,
                laiNhanThreeWayClass: laiNhan.laiNhanThreeWayClass ?? null,
            },
            governanceLocks: PHI_TINH_GOVERNANCE_LOCKS,
        };
    }, 'PhiTinh-Stems');
    if (phiTinhStemsResult.ok) {
        sections.phiTinhPalaceStemsAndLaiNhan = tagSection('SCHOOL_DISPUTED', phiTinhStemsResult.result);
    } else {
        errors.push(phiTinhStemsResult.error);
        sections.phiTinhPalaceStemsAndLaiNhan = tagSection('SCHOOL_DISPUTED', { valid: false, error: phiTinhStemsResult.error });
    }

    // ===== SECTION 9: Phi Hóa Directed Graph (UNADOPTED_RESEARCH) =====
    const phiHoaResult = runSafe(() => {
        const graph = buildPhiHoaGraph(chart, {
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            activateTemporal: false,
        });
        return {
            ok: graph.ok,
            status: graph.status ?? null,
            mode: graph.mode ?? null,
            edgeCount: graph.edges?.length ?? 0,
            publication: graph.publication,
            interpretationAllowed: graph.interpretationAllowed,
        };
    }, 'PhiTinh-Graph');
    if (phiHoaResult.ok) {
        sections.phiHoaGraph = tagSection('UNADOPTED_RESEARCH', phiHoaResult.result);
    } else {
        errors.push(phiHoaResult.error);
        sections.phiHoaGraph = tagSection('UNADOPTED_RESEARCH', { valid: false, error: phiHoaResult.error });
    }

    // ===== SECTION 10: D-3 Natal Guard (UNADOPTED_RESEARCH) =====
    const d3Result = runSafe(() => {
        const guard = evaluateD3NatalGuardVector({
            vectorId: 'e2e-demo-probe',
            input: { chart },
        });
        return {
            ok: guard.ok,
            status: guard.status ?? null,
            reasonCode: guard.reasonCode ?? null,
            nonNatalTuHoaActivation: 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED',
            publication: guard.publication,
            interpretationAllowed: guard.interpretationAllowed,
        };
    }, 'D3-NatalGuard');
    if (d3Result.ok) {
        sections.d3NatalGuard = tagSection('UNADOPTED_RESEARCH', d3Result.result);
    } else {
        errors.push(d3Result.error);
        sections.d3NatalGuard = tagSection('UNADOPTED_RESEARCH', { valid: false, error: d3Result.error });
    }

    // ===== SECTION 11: Cross-School 6-Dimension Comparison (SCHOOL_DISPUTED) =====
    const crossSchoolResult = runSafe(() => {
        const brightness = compareBrightnessBySchool(chart);
        const formations = compareFormationsBySchool(chart);
        const tuHoa = compareTuHoaBySchool(chart);
        const vcd = compareVcdAndTuanTrietBySchool(chart);
        const supporting = compareSupportingPlacementsBySchool(chart);
        const temporal = compareTemporalRulesBySchool(chart);
        return {
            brightness: { status: brightness.status, winnerProfileId: brightness.winnerProfileId },
            formations: { status: formations.status, winnerProfileId: formations.winnerProfileId },
            tuHoa: { status: tuHoa.status, winnerProfileId: tuHoa.winnerProfileId },
            vcd: { status: vcd.status, winnerProfileId: vcd.winnerProfileId },
            supporting: { status: supporting.status, winnerProfileId: supporting.winnerProfileId },
            temporal: { status: temporal.status, winnerProfileId: temporal.winnerProfileId },
            governanceLocks: COMPARATIVE_GOVERNANCE_LOCKS,
        };
    }, 'CrossSchool');
    if (crossSchoolResult.ok) {
        sections.crossSchoolComparison = tagSection('SCHOOL_DISPUTED', crossSchoolResult.result);
    } else {
        errors.push(crossSchoolResult.error);
        sections.crossSchoolComparison = tagSection('SCHOOL_DISPUTED', { valid: false, error: crossSchoolResult.error });
    }

    // ===== SECTION 12: Conflict Group Verification (VERIFIED_STRUCTURAL) =====
    const conflictResult = runSafe(() => {
        const v1Prep = prepareFormationChart({ chart, provenance: { kind: 'ENGINE_CAST' } });
        const audit = auditNineCatalogV2Conflicts(v1Prep.valid ? v1Prep.handle : null);
        return {
            groupCount: audit.conflictGroupCount ?? 0,
            allConflictHoldsOpen: audit.allConflictHoldsOpen ?? false,
            allEvaluationsUnresolved: audit.allEvaluationsUnresolved ?? false,
            winnerSelected: null,
        };
    }, 'ConflictGroups');
    if (conflictResult.ok) {
        sections.conflictGroupVerification = tagSection('VERIFIED_STRUCTURAL', conflictResult.result);
    } else {
        errors.push(conflictResult.error);
        sections.conflictGroupVerification = tagSection('VERIFIED_STRUCTURAL', { valid: false, error: conflictResult.error });
    }

    // ===== SECTION 13: Witness Perturbation & Histogram Validation (VERIFIED_STRUCTURAL) =====
    const histogramResult = runSafe(() => {
        const result = getHistogramVerification();
        return {
            valid: result.valid,
            status: result.status,
            minimalPerturbationValid: result.minimalPerturbation?.valid ?? false,
            classicalAstFixturesValid: result.classicalAstFixtures?.valid ?? false,
            histogramsAndWitnessesValid: result.histogramsAndWitnesses?.valid ?? false,
        };
    }, 'WitnessHistograms');
    if (histogramResult.ok) {
        sections.witnessPerturbationHistograms = tagSection('VERIFIED_STRUCTURAL', histogramResult.result);
    } else {
        errors.push(histogramResult.error);
        sections.witnessPerturbationHistograms = tagSection('VERIFIED_STRUCTURAL', { valid: false, error: histogramResult.error });
    }

    // ===== SECTION 14: Unsupported, Unreachable & Deprecated Refusal Gate (UNSUPPORTED) =====
    const unsupportedResult = runSafe(() => {
        const unreachable = getUnreachableProofs();
        const deprecatedGate = verifyCatalogPromotionGate({
            definitionId: 'FD-DEMO-DEPRECATED-31',
            formationId: 'combo_31',
            usage: 'source_bound',
        });
        const heuristicGate = verifyCatalogPromotionGate({
            definitionId: 'FD-DEMO-MODERN-HEURISTIC',
            schoolProfileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT',
            usage: 'unsourced_peer',
        });
        return {
            unreachableProofCount: unreachable.proofs?.length ?? 0,
            allUnreachableZeroCount: unreachable.allZeroReachable ?? false,
            deprecatedCombo31Blocked: deprecatedGate.allowedForProductionCatalog === false,
            deprecatedBlockerCodes: deprecatedGate.blockerCodes,
            modernHeuristicBlocked: heuristicGate.allowedForProductionCatalog === false,
            modernHeuristicBlockerCodes: heuristicGate.blockerCodes,
        };
    }, 'UnsupportedGate');
    if (unsupportedResult.ok) {
        sections.unsupportedAndDeprecatedCatalogGate = tagSection('UNSUPPORTED', unsupportedResult.result);
    } else {
        errors.push(unsupportedResult.error);
        sections.unsupportedAndDeprecatedCatalogGate = tagSection('UNSUPPORTED', { valid: false, error: unsupportedResult.error });
    }

    const sectionClassifications = {
        VERIFIED_STRUCTURAL: Object.keys(sections).filter((k) => sections[k].classification === 'VERIFIED_STRUCTURAL'),
        SCHOOL_DISPUTED: Object.keys(sections).filter((k) => sections[k].classification === 'SCHOOL_DISPUTED'),
        UNADOPTED_RESEARCH: Object.keys(sections).filter((k) => sections[k].classification === 'UNADOPTED_RESEARCH'),
        UNSUPPORTED: Object.keys(sections).filter((k) => sections[k].classification === 'UNSUPPORTED'),
    };

    return deepFreeze({
        schemaVersion: DEMO_VERSION,
        governance: DEMO_GOVERNANCE,
        input: { day, month, year, hour, gender },
        schoolProfileId,
        chartDigest,
        sections,
        errors,
        sectionClassifications,
    });
}

export const runE2eStructuralDemonstration = runDemo;
export { SCHOOL_PROFILES_V3_EXT };
