// Wave-15 deterministic Formations & Cross-School Stabilization builder & verifier
// (`b3.research-wave15.formations-cross-school-stabilization/1`).
// Purely private/withheld diagnostic verification: zero edits to backend/src/**,
// zero activation of D-2/D-4/D-5/D-7, zero winning school selection, zero invented rules.

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
    b3LunarYearUncertainDates,
    convertB3,
    isB3LunarYearUncertain,
} from '../../../../backend/src/calendar/b3Calendar.js';
import { buildReleasedSynthesis } from '../../../../backend/src/interpretation/releasedSynthesis.js';
import { D7_WAVE2_BOUNDARY_LOCKS } from '../../../../backend/src/knowledge/semantics/domainContracts/d7Temporal.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js';
import { FORMATION_DEFINITIONS_V1 } from '../../../../backend/src/knowledge/semantics/formationsV3/definitions.js';
import {
    castLocalChart,
    chartDigest,
} from '../../../../backend/src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    TU_HOA_PROFILE_IDS,
    TU_HOA_SLOTS,
    TU_HOA_STEMS,
    verifyRuntimeEngineProfile,
} from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import { profilePinsProblem } from '../../../../backend/src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { defaultV3Release } from '../../../../backend/src/knowledge/v3Release/v3Runtime.js';

import {
    createInertSpecProbeToken,
    createSpecProbeGates,
    evaluateBasicExtLeaf,
    evaluateBirthStemLeaf,
    evaluateBirthTimeLeaf,
    evaluateCatalogThanhPhaBienV3Ext,
    evaluateCatalogV3Ext,
    evaluateCoHostAnyPalaceLeaf,
    evaluateFormationBatchV3Ext,
    evaluateFormationThanhPhaBienV3Ext,
    evaluateFormationV3Ext,
    evaluateFormationV3ExtSpecProbe,
    evaluateGenderLeaf,
    evaluateOnePerPalaceLeaf,
    evaluatePalaceCoResidenceLeaf,
    evaluateRelativeOffsetBranchLeaf,
    evaluateSoleMajorLeaf,
    evaluateTemporalLimitLeaf,
    evaluateTreeV3Ext,
    evaluateTuHoaOnStarLeaf,
    evaluateV1LeafInExtContext,
    inspectFormationChartV3Ext,
    prepareFormationChartV3Ext,
    verifyExt01ThanAnchorIntegration,
} from '../../../../backend/private/formationsV3Ext/index.js';
import {
    buildM6EvidenceBridgeSync,
} from '../../../../backend/private/integrationHub/m6EvidenceBridge.js';
import {
    DEFAULT_WAVE12_AUDIT_COHORT,
} from '../../../../backend/private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    ALL_CROSS_SCHOOL_PROFILE_IDS,
    B3_PINNED_PROFILE_IDS,
    COMPLETE_CROSS_SCHOOL_PROFILE_IDS,
    EXTENDED_TU_HOA_PROFILES,
    NON_NATAL_BLOCKED_LAYERS,
    PHI_TINH_MODES,
    analyzeLaiNhanFlyingGeometryAcrossProfiles,
    analyzePhiHoaStructuralRelations,
    auditConflictingTuHoaProfileDefinitions,
    buildPhiHoaGraph,
    classifyTuHoaRelations,
    compareChartTuHoaPlacementsAcrossProfiles,
    computeFlyingTransformation,
    detectLocTuyKyTau,
    detectPhiHoaStructuralPatterns,
    enumerateAll120LaiNhanStates,
    evaluateD3NatalGuardVector,
    evaluateDaiVanAndTrangSinhProfile,
    evaluateNatalVsTemporalBoundaryLock,
    evaluateTieuVanAndLuuTinhOverlay,
    evaluateTrungChauThreePlateOverlay,
    evaluateWave12CrossSchoolTuHoaSuite,
    identifyLaiNhanCung,
    inspectCrossSchoolTuHoaStemMatrix,
    lookupSixtyStarSystem,
    resolvePalaceStems,
    resolvePalaceStemsAndLaiNhan,
    traceKyChuyenKy,
    validateTemporalPhiTinhAuthority,
    verifyTuHoaPhiTinhCrossSchoolMatrix,
} from '../../../../backend/private/phiTinh/index.js';
import {
    WAVE12_FORMATION_CATALOG,
    WAVE12_FORMATION_IDS,
    compareAll12PalacesVcdVirtual,
    compareLucVuongVariantsOnChart,
    computeWave12LiveCoverageSnapshot,
    evaluateAll12PalaceStarSystems,
    evaluateAllWave12Formations,
    evaluatePalaceGeometry,
    evaluateTrungChauFormationState,
    evaluateTrungChauVcdVirtualLayer,
    evaluateWave12Formation,
    identifyChartOrbit,
    identifyPalaceStarSystem,
    verifyAll60StarSystemsCatalogAndOrbits,
    verifyWave12GeometricInvariants,
    verifyWave12SourceAndDefinitionDigests,
} from '../../../../backend/private/trungChau60/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(__dirname, '../../../..');
export const STABILIZATION_ARTIFACT_PATH = resolve(__dirname, 'formations-cross-school-stabilization.v1.json');
export const STABILIZATION_SCHEMA = 'b3.research-wave15.formations-cross-school-stabilization/1';

export const UNENCODED_15_COMBO_IDS = Object.freeze([
    'combo_17',
    'combo_21',
    'combo_23',
    'combo_31',
    'combo_35',
    'combo_37',
    'combo_41',
    'combo_42',
    'combo_45',
    'combo_46',
    'combo_47',
    'combo_50',
    'combo_51',
    'combo_52',
    'combo_62',
]);

export const FORBIDDEN_EVALUATIVE_KEY_SET = new Set([
    'score', 'scores', 'numericscore',
    'weight', 'weights', 'weighting',
    'rank', 'ranks', 'ranking',
    'rate', 'rates', 'rating', 'ratings', 'ratio', 'ratios',
    'pct', 'percent', 'percentage', 'percentages',
    'point', 'points', 'prob', 'probability',
    'confidence', 'strength',
    'netpolarity', 'fortune', 'meaning', 'prose', 'advice',
]);

const ANTI2_WAVE14_PR_ARTIFACTS = Object.freeze([
    {
        prNumber: 917,
        mergeTopic: 'anti2/wave14-rights-and-tier1-closure',
        relativePaths: [
            'docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/source-rights-authentication-closure.v1.json',
            'docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/tier1-28-independent-evidence-closure.v1.json',
        ],
    },
    {
        prNumber: 918,
        mergeTopic: 'anti2/wave14-remediation-and-241-queue',
        relativePaths: [
            'docs/engineering/release-preparation/supporting-wave14-remediation-and-queue/wave13-25-cell-remediation-and-enriched-witnesses.v1.json',
            'docs/engineering/release-preparation/supporting-wave14-remediation-and-queue/supporting-241-cell-release-readiness-queue.v1.json',
        ],
    },
]);

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value)
            .sort()
            .map((k) => [k, canonicalSort(value[k])]),
    );
}

export function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function sha256LfText(absPath) {
    const raw = readFileSync(absPath, 'utf8').replaceAll('\r\n', '\n');
    return createHash('sha256').update(raw, 'utf8').digest('hex');
}

export function collectForbiddenEvaluativeKeys(value, pathLabel = '$', out = []) {
    if (value === null || typeof value !== 'object') return out;
    if (Array.isArray(value)) {
        value.forEach((item, idx) => collectForbiddenEvaluativeKeys(item, `${pathLabel}[${idx}]`, out));
        return out;
    }
    for (const key of Object.keys(value)) {
        const folded = key.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const tokens = key
            .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter(Boolean);
        if (FORBIDDEN_EVALUATIVE_KEY_SET.has(folded) || tokens.some((tok) => FORBIDDEN_EVALUATIVE_KEY_SET.has(tok))) {
            out.push(`${pathLabel}.${key}`);
        }
        collectForbiddenEvaluativeKeys(value[key], `${pathLabel}.${key}`, out);
    }
    return out;
}

function walkSourceFiles(dirAbs) {
    if (!existsSync(dirAbs)) return [];
    const entries = readdirSync(dirAbs).sort();
    const out = [];
    for (const name of entries) {
        if (name === 'node_modules' || name.startsWith('.')) continue;
        const full = join(dirAbs, name);
        const st = statSync(full);
        if (st.isDirectory()) {
            out.push(...walkSourceFiles(full));
        } else if (/\.(?:js|mjs|cjs|jsx|ts|tsx|json)$/u.test(name) && !/\.(?:test|spec)\.[cm]?[jt]sx?$/u.test(name)) {
            out.push(full);
        }
    }
    return out;
}

function stripJsComments(source) {
    return source
        .replace(/\/\*[\s\S]*?\*\//gu, '')
        .replace(/(^|[^:\\])\/\/.*$/gmu, '$1');
}

export function scanPublicToPrivateIsolation(repoRoot = REPO_ROOT) {
    const backendSrcFiles = walkSourceFiles(join(repoRoot, 'backend', 'src'));
    const frontendSrcFiles = walkSourceFiles(join(repoRoot, 'frontend', 'src'));
    const serverEntry = join(repoRoot, 'backend', 'server.js');
    const dockerfilePath = join(repoRoot, 'deploy', 'backend.Dockerfile');

    const privateRefPattern =
        /(?:backend\/private|\/private\/(?:trungChau60|formationsV3Ext|phiTinh|integrationHub|formationParity)|\.\.\/private\/)/u;

    const backendViolations = [];
    for (const fileAbs of [...backendSrcFiles, ...(existsSync(serverEntry) ? [serverEntry] : [])]) {
        const raw = readFileSync(fileAbs, 'utf8');
        const stripped = fileAbs.endsWith('.json') ? raw : stripJsComments(raw);
        if (privateRefPattern.test(stripped)) {
            backendViolations.push(fileAbs.slice(repoRoot.length + 1).replaceAll('\\', '/'));
        }
    }

    const frontendViolations = [];
    for (const fileAbs of frontendSrcFiles) {
        const raw = readFileSync(fileAbs, 'utf8');
        const stripped = fileAbs.endsWith('.json') ? raw : stripJsComments(raw);
        if (privateRefPattern.test(stripped)) {
            frontendViolations.push(fileAbs.slice(repoRoot.length + 1).replaceAll('\\', '/'));
        }
    }

    const dockerfileRaw = existsSync(dockerfilePath) ? readFileSync(dockerfilePath, 'utf8') : '';
    const dockerfileClean = !/\bbackend\/private\b/u.test(dockerfileRaw);

    const passed =
        backendSrcFiles.length > 0 &&
        frontendSrcFiles.length > 0 &&
        backendViolations.length === 0 &&
        frontendViolations.length === 0 &&
        dockerfileClean;

    return {
        backendSrcScannedCount: backendSrcFiles.length,
        frontendSrcScannedCount: frontendSrcFiles.length,
        backendViolationCount: backendViolations.length,
        frontendViolationCount: frontendViolations.length,
        dockerfileClean,
        passed,
    };
}

function evaluateAllLayer2And3EntrypointsOnAmbiguousDate(birthInput, viewDate, expectedPrimaryCode) {
    const conv = convertB3({ year: birthInput.year, month: birthInput.month, day: birthInput.day });
    const yearUncertain = isB3LunarYearUncertain({
        year: birthInput.year,
        month: birthInput.month,
        day: birthInput.day,
    });
    const chart = castLocalChart(birthInput).normalizedChart;

    // Layer 2A — trungChau60
    const orbit = identifyChartOrbit(chart);
    const geom = evaluatePalaceGeometry(chart, 'menh');
    const singleSys = identifyPalaceStarSystem(chart, 'menh');
    const all12Sys = evaluateAll12PalaceStarSystems(chart);
    const tcState = evaluateTrungChauFormationState(chart, 'menh', { variant: 'VUONG_DINH_CHI' });
    const lucVuong = compareLucVuongVariantsOnChart(chart, 'menh');
    const vcdLayer = evaluateTrungChauVcdVirtualLayer(chart, 'menh');
    const vcdAll12 = compareAll12PalacesVcdVirtual(chart);
    const w12Single = evaluateWave12Formation(chart, 'WF12-01');
    const w12Batch = evaluateAllWave12Formations(chart);

    const trungChau60Checks = {
        identifyChartOrbit: orbit.ok === false && orbit.status === 'UNRESOLVED' && orbit.reasonCode === expectedPrimaryCode && orbit.publication === 'WITHHELD' && orbit.interpretationAllowed === false,
        evaluatePalaceGeometry: geom.ok === false && geom.status === 'UNRESOLVED' && geom.reasonCode === expectedPrimaryCode && geom.publication === 'WITHHELD',
        identifyPalaceStarSystem: singleSys.ok === false && singleSys.status === 'UNRESOLVED' && singleSys.reasonCode === expectedPrimaryCode && singleSys.publication === 'WITHHELD',
        evaluateAll12PalaceStarSystems: all12Sys.ok === false && all12Sys.status === 'UNRESOLVED' && all12Sys.reasonCode === expectedPrimaryCode && all12Sys.publication === 'WITHHELD',
        evaluateTrungChauFormationState: tcState.state === 'UNRESOLVED' && tcState.reasonCodes[0] === expectedPrimaryCode && tcState.publication === 'WITHHELD' && tcState.interpretationAllowed === false,
        compareLucVuongVariantsOnChart: lucVuong.variants.LUC_BAN_TRIEU.state === 'UNRESOLVED' && lucVuong.variants.VUONG_DINH_CHI.state === 'UNRESOLVED' && lucVuong.variantAgreement === false && lucVuong.winnerSelected === null && lucVuong.reasonCodes[0] === expectedPrimaryCode,
        evaluateTrungChauVcdVirtualLayer: vcdLayer.status === 'UNRESOLVED' && vcdLayer.errorCode === expectedPrimaryCode && vcdLayer.borrowedStarsMutateOccupancy === false && vcdLayer.interpretationAllowed === false,
        compareAll12PalacesVcdVirtual: vcdAll12.status === 'UNRESOLVED' && vcdAll12.errorCode === expectedPrimaryCode && vcdAll12.palaces.length === 0 && vcdAll12.borrowedStarsMutateOccupancy === false,
        evaluateWave12Formation: w12Single.state === 'UNRESOLVED' && w12Single.reasonCodes[0] === expectedPrimaryCode && w12Single.publication === 'WITHHELD' && w12Single.interpretationAllowed === false,
        evaluateAllWave12Formations: w12Batch.ok === false && w12Batch.reasonCode === expectedPrimaryCode && w12Batch.countsByState.UNRESOLVED === 12 && w12Batch.publication === 'WITHHELD' && w12Batch.interpretationAllowed === false,
    };

    // Layer 2B — formationsV3Ext
    const prepExt = prepareFormationChartV3Ext({ chart, provenance: { kind: 'ENGINE_CAST' } });
    const inspectedExt = inspectFormationChartV3Ext(prepExt.handle);
    const probeGates = createSpecProbeGates({
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
        d7TemporalAdopted: true,
    });
    const probeToken = createInertSpecProbeToken({
        mode: 'INERT_SPEC_PROBE',
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
        d7TemporalAdopted: true,
    });

    const soleMajorRes = evaluateSoleMajorLeaf({ op: 'sole_major', target: 'menh', starId: 'tu_vi' }, prepExt.handle);
    const coHostRes = evaluateCoHostAnyPalaceLeaf({ op: 'co_host_any_palace', starIds: ['tu_vi', 'thien_phu'] }, prepExt.handle);
    const birthStemRes = evaluateBirthStemLeaf({ op: 'birth_stem', stems: ['Giáp'], mode: 'include' }, prepExt.handle);
    const birthTimeRes = evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'DAY' }, prepExt.handle);
    const genderRes = evaluateGenderLeaf({ op: 'gender', allow: 'male' }, prepExt.handle);
    const relOffsetRes = evaluateRelativeOffsetBranchLeaf({ op: 'relative_offset_branch', target: 'menh', starIds: ['tu_vi'], offset: 1 }, prepExt.handle);
    const coResRes = evaluatePalaceCoResidenceLeaf({ op: 'palace_co_residence', palaceA: 'menh', palaceB: 'than' }, prepExt.handle);
    const basicDispatchRes = evaluateBasicExtLeaf({ op: 'sole_major', target: 'menh', starId: 'tu_vi' }, prepExt.handle);

    const extChartWithTemp = {
        chart,
        provenance: { kind: 'ENGINE_CAST' },
        known: () => true,
        markersKnown: true,
        temporalContext: { scope: 'DAI_HAN', branchId: 3, age: 25 },
    };
    const tuHoaOnStarRes = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', target: 'menh', huaId: 'hoa_loc', sourceStarId: null },
        extChartWithTemp,
        {},
        probeGates,
    );
    const tempLimitRes = evaluateTemporalLimitLeaf(
        { op: 'temporal_limit', scope: 'DAI_HAN', branches: ['Dần'] },
        extChartWithTemp,
        probeGates,
    );
    const v1StarsInExtRes = evaluateV1LeafInExtContext(
        { op: 'stars_in_zone', target: 'menh', at: 'target', starIds: ['tu_vi'], quantifier: 'any' },
        extChartWithTemp,
        {},
        probeGates,
    );
    const v1TuHoaInExtRes = evaluateV1LeafInExtContext(
        { op: 'tu_hoa', target: 'menh', at: 'tam_phuong_tu_chinh', starIds: ['hoa_loc'], quantifier: 'any' },
        extChartWithTemp,
        {},
        probeGates,
    );
    const onePerPalaceRes = evaluateOnePerPalaceLeaf(
        { op: 'one_per_palace', palaces: ['menh', 'tai_bach'], starIds: ['tu_vi', 'vu_khuc'] },
        prepExt.handle,
    );
    const treeExtRes = evaluateTreeV3Ext(
        { op: 'stars_in_zone', target: 'menh', at: 'target', starIds: ['tu_vi'], quantifier: 'any' },
        prepExt.handle,
    );
    const firstTrustedId = TRUSTED_FORMATION_DEFINITIONS[0].definitionId;
    const formExtRes = evaluateFormationV3Ext(firstTrustedId, prepExt.handle);
    const batchExtRes = evaluateFormationBatchV3Ext([firstTrustedId], prepExt.handle);
    const catalogExtRes = evaluateCatalogV3Ext(prepExt.handle);
    const specProbeRes = evaluateFormationV3ExtSpecProbe(
        {
            definitionId: 'PROBE-W15-CAL',
            formationId: 'synthetic_probe_w15',
            astTree: { op: 'stars_in_zone', target: 'menh', at: 'target', starIds: ['tu_vi'], quantifier: 'any' },
        },
        prepExt,
        { probeToken },
    );
    const tpbSingleRes = evaluateFormationThanhPhaBienV3Ext(firstTrustedId, prepExt.handle);
    const tpbCatalogRes = evaluateCatalogThanhPhaBienV3Ext(prepExt.handle);
    const ext01ThanRes = verifyExt01ThanAnchorIntegration(chart);
    const rawOnePerPalaceRes = evaluateOnePerPalaceLeaf(
        { op: 'one_per_palace', palaces: ['menh', 'tai_bach'], starIds: ['tu_vi', 'vu_khuc'] },
        chart,
    );

    const formationsV3ExtChecks = {
        prepareAndInspectCertainty:
            prepExt.valid === true &&
            inspectedExt.extFacts.calendarCertainty.evaluable === false &&
            inspectedExt.extFacts.calendarCertainty.reasonCode === expectedPrimaryCode,
        allSevenBasicLeavesFailClosed: [
            soleMajorRes,
            coHostRes,
            birthStemRes,
            birthTimeRes,
            genderRes,
            relOffsetRes,
            coResRes,
            basicDispatchRes,
        ].every((r) => r.status === 'UNRESOLVED' && r.reasonCode === expectedPrimaryCode),
        allGatedAndV1LeavesFailClosed: [
            tuHoaOnStarRes,
            tempLimitRes,
            v1StarsInExtRes,
            v1TuHoaInExtRes,
            onePerPalaceRes,
            rawOnePerPalaceRes,
        ].every((r) => r.status === 'UNRESOLVED' && r.reasonCode === expectedPrimaryCode) &&
            ext01ThanRes.valid === false &&
            ext01ThanRes.status === 'UNRESOLVED' &&
            ext01ThanRes.reasonCode === expectedPrimaryCode,
        evaluateTreeV3Ext:
            treeExtRes.status === 'UNRESOLVED' &&
            treeExtRes.blocked?.[0]?.reasonCode === expectedPrimaryCode &&
            treeExtRes.publication === 'WITHHELD' &&
            treeExtRes.interpretationAllowed === false,
        evaluateFormationAndBatchAndCatalog:
            formExtRes.status === 'NOT_EVALUABLE' &&
            formExtRes.reasonCodes[0] === expectedPrimaryCode &&
            batchExtRes.valid === true &&
            batchExtRes.results.length === 1 &&
            batchExtRes.results.every((r) => r.status === 'NOT_EVALUABLE' && r.reasonCodes[0] === expectedPrimaryCode) &&
            catalogExtRes.valid === true &&
            catalogExtRes.results.length === TRUSTED_FORMATION_DEFINITIONS.length &&
            catalogExtRes.results.every((r) => r.status === 'NOT_EVALUABLE' && r.reasonCodes[0] === expectedPrimaryCode),
        evaluateFormationV3ExtSpecProbe:
            specProbeRes.status === 'NOT_EVALUABLE' &&
            specProbeRes.reasonCodes[0] === expectedPrimaryCode &&
            specProbeRes.publication === 'WITHHELD' &&
            specProbeRes.interpretationAllowed === false,
        evaluateThanhPhaBienSingleAndCatalog:
            tpbSingleRes.compositeState === 'UNRESOLVED' &&
            tpbSingleRes.applicability.status === 'UNRESOLVED_PREREQUISITE' &&
            tpbSingleRes.applicability.reasonCodes.includes(expectedPrimaryCode) &&
            tpbCatalogRes.valid === false &&
            tpbCatalogRes.status === 'NOT_EVALUABLE' &&
            tpbCatalogRes.results.length === 0 &&
            tpbCatalogRes.errors?.[0]?.code === expectedPrimaryCode,
    };

    // Layer 3 — phiTinh
    const stemsRes = resolvePalaceStems(chart.lunar.canIndex, chart);
    const laiNhanRes = identifyLaiNhanCung(chart.lunar.canIndex, chart);
    const combinedStemsRes = resolvePalaceStemsAndLaiNhan(chart.lunar.canIndex, chart);
    const flyEdgeRes = computeFlyingTransformation({
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        fromBranchId: 3,
        palaceStemIndex: 0,
        slot: 'hoa_loc',
        chart,
    });
    const graphRes = buildPhiHoaGraph(chart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    const patternsRes = detectPhiHoaStructuralPatterns(graphRes);
    const relClassRes = classifyTuHoaRelations(graphRes);
    const locTuyRes = detectLocTuyKyTau(graphRes);
    const kyTraceRes = traceKyChuyenKy(graphRes, 1);
    const structRelRes = analyzePhiHoaStructuralRelations(graphRes);
    const verifyMatBirthRes = verifyTuHoaPhiTinhCrossSchoolMatrix(birthInput);
    const verifyMatChartRes = verifyTuHoaPhiTinhCrossSchoolMatrix(chart);
    const stemMatBirthRes = inspectCrossSchoolTuHoaStemMatrix(birthInput);
    const stemMatChartRes = inspectCrossSchoolTuHoaStemMatrix(chart);
    const placeBirthRes = compareChartTuHoaPlacementsAcrossProfiles(birthInput);
    const placeChartRes = compareChartTuHoaPlacementsAcrossProfiles(chart);
    const laiGeomBirthRes = analyzeLaiNhanFlyingGeometryAcrossProfiles(birthInput);
    const laiGeomChartRes = analyzeLaiNhanFlyingGeometryAcrossProfiles(chart);
    const suiteBirthRes = evaluateWave12CrossSchoolTuHoaSuite(birthInput);
    const suiteChartRes = evaluateWave12CrossSchoolTuHoaSuite(chart);
    const lookupSysRes = lookupSixtyStarSystem(chart, 1);
    const daiVanRes = evaluateDaiVanAndTrangSinhProfile(birthInput);
    const tieuVanRes = evaluateTieuVanAndLuuTinhOverlay(birthInput, viewDate);
    const threePlateRes = evaluateTrungChauThreePlateOverlay(birthInput, viewDate);

    const phiTinhChecks = {
        palaceStemsAndLaiNhan: [stemsRes, laiNhanRes, combinedStemsRes].every(
            (r) => r.ok === false && r.status === 'UNRESOLVED' && r.reasonCode === expectedPrimaryCode && r.publication === 'WITHHELD',
        ),
        flyingEdgeAndGraph:
            flyEdgeRes.status === 'UNRESOLVED' &&
            flyEdgeRes.reasonCode === expectedPrimaryCode &&
            flyEdgeRes.toBranchId === null &&
            graphRes.ok === false &&
            graphRes.status === 'UNRESOLVED' &&
            graphRes.reasonCode === expectedPrimaryCode,
        downstreamPatternAndCycleAnalyzers: [
            patternsRes,
            relClassRes,
            locTuyRes,
            kyTraceRes,
            structRelRes,
        ].every((r) => r.ok === false && r.status === 'UNRESOLVED' && r.reasonCode === expectedPrimaryCode),
        crossSchoolTuHoaComparatorsBirthAndChart: [
            verifyMatBirthRes,
            verifyMatChartRes,
            stemMatBirthRes,
            stemMatChartRes,
            placeBirthRes,
            placeChartRes,
            laiGeomBirthRes,
            laiGeomChartRes,
            suiteBirthRes,
            suiteChartRes,
        ].every((r) => r.ok === false && r.status === 'UNRESOLVED' && r.reasonCode === expectedPrimaryCode && r.publication === 'WITHHELD'),
        temporalAndSixtyLookup:
            lookupSysRes === null &&
            [daiVanRes, tieuVanRes, threePlateRes].every(
                (r) =>
                    r.ok === false &&
                    r.status === 'UNRESOLVED' &&
                    r.reasonCode === expectedPrimaryCode &&
                    r.publication === 'WITHHELD' &&
                    datedEventProblems(r).length === 0,
            ),
    };

    const bridgeRes = buildM6EvidenceBridgeSync(birthInput);
    const crossLayerBridgeParity =
        bridgeRes.ok === false &&
        bridgeRes.code === 'NOT_EVALUABLE_CALENDAR' &&
        bridgeRes.publication === 'WITHHELD' &&
        bridgeRes.interpretationAllowed === false;

    const layer2Passed =
        Object.values(trungChau60Checks).every(Boolean) &&
        Object.values(formationsV3ExtChecks).every(Boolean);
    const layer3Passed = Object.values(phiTinhChecks).every(Boolean);

    return {
        civilDate: { year: birthInput.year, month: birthInput.month, day: birthInput.day },
        b3CalendarCertainty: conv.ok ? conv.calendar.certainty : conv.code,
        b3CalendarReason: conv.ok ? conv.calendar.reason : null,
        isLunarYearUncertain: yearUncertain,
        expectedPrimaryReasonCode: expectedPrimaryCode,
        trungChau60Checks,
        formationsV3ExtChecks,
        phiTinhChecks,
        crossLayerBridgeParity,
        allEntrypointsFailClosed: Boolean(conv.ok && conv.calendar.certainty === 'BOUNDARY_UNCERTAIN' && layer2Passed && layer3Passed && crossLayerBridgeParity),
    };
}

async function buildDimension1CalendarCertaintyParity() {
    const monthUncBirth = { year: 1967, month: 7, day: 7, hour: 18, gender: 1 };
    const [yrUncY, yrUncM, yrUncD] = b3LunarYearUncertainDates()[0].split('-').map(Number);
    const yearUncBirth = { year: yrUncY, month: yrUncM, day: yrUncD, hour: 12, gender: 1 };

    const monthBoundaryAudit = evaluateAllLayer2And3EntrypointsOnAmbiguousDate(
        monthUncBirth,
        { year: 2026, month: 6, day: 15 },
        'CALENDAR_CERTAINTY_NOT_COMPUTED',
    );
    const yearBoundaryAudit = evaluateAllLayer2And3EntrypointsOnAmbiguousDate(
        yearUncBirth,
        { year: yrUncY + 3, month: 6, day: 15 },
        'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
    );

    // Public V3 releasedSynthesis parity on both uncertain dates
    const pubMonthSyn = await buildReleasedSynthesis(monthUncBirth);
    const pubYearSyn = await buildReleasedSynthesis(yearUncBirth);
    const publicV3SynthesisRefusedBoth =
        pubMonthSyn.ok === false &&
        pubMonthSyn.code === 'NOT_EVALUABLE_CALENDAR' &&
        pubYearSyn.ok === false &&
        pubYearSyn.code === 'NOT_EVALUABLE_CALENDAR';

    // Viewing-date month-level BOUNDARY_UNCERTAIN check on computed natal chart (1962-06-15 viewing 1967-07-07)
    const computedNatal1962 = { year: 1962, month: 6, day: 15, hour: 8, gender: 1 };
    const monthUncView = { year: 1967, month: 7, day: 7 };
    const viewMonthTv = evaluateTieuVanAndLuuTinhOverlay(computedNatal1962, monthUncView);
    const viewMonth3P = evaluateTrungChauThreePlateOverlay(computedNatal1962, monthUncView);
    const viewingMonthBoundaryFailClosed =
        viewMonthTv.ok === false &&
        viewMonthTv.status === 'UNRESOLVED' &&
        viewMonthTv.reasonCode === 'CALENDAR_CERTAINTY_NOT_COMPUTED' &&
        viewMonth3P.ok === false &&
        viewMonth3P.status === 'UNRESOLVED' &&
        viewMonth3P.reasonCode === 'CALENDAR_CERTAINTY_NOT_COMPUTED';

    // Synthetic chart without {day, month, year} in chart.input remains 100% compatible
    const realComputed = castLocalChart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 }).normalizedChart;
    const syntheticNoDateChart = {
        ...realComputed,
        input: { gender: 1, hour: 6 },
    };
    const synthOrbit = identifyChartOrbit(syntheticNoDateChart);
    const synthW12 = evaluateAllWave12Formations(syntheticNoDateChart);
    const synthStems = resolvePalaceStems(syntheticNoDateChart.lunar.canIndex, syntheticNoDateChart);
    const synthGraph = buildPhiHoaGraph(syntheticNoDateChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
    });
    const syntheticNoDateCompatible =
        synthOrbit.ok === true &&
        synthW12.ok === true &&
        synthStems.ok === true &&
        synthGraph.ok === true;

    // All 7 Wave-12 M6/M7 cohort charts remain COMPUTED and produce deterministic bridges
    const cohortAllComputedAndEvaluated = DEFAULT_WAVE12_AUDIT_COHORT.every((item) => {
        const c = convertB3(item.input);
        const b = buildM6EvidenceBridgeSync(item.input);
        return c.ok === true && c.calendar.certainty === 'COMPUTED' && b.ok === true && typeof b.bridgeDigest === 'string' && b.bridgeDigest.length === 64;
    });

    const dimension1Passed =
        monthBoundaryAudit.allEntrypointsFailClosed &&
        yearBoundaryAudit.allEntrypointsFailClosed &&
        publicV3SynthesisRefusedBoth &&
        viewingMonthBoundaryFailClosed &&
        syntheticNoDateCompatible &&
        cohortAllComputedAndEvaluated;

    return {
        monthBoundaryAudit,
        yearBoundaryAudit,
        publicV3SynthesisRefusedBoth,
        viewingMonthBoundaryFailClosed,
        syntheticNoDateCompatible,
        cohortAllComputedAndEvaluated,
        dimension1Passed,
    };
}

function buildDimension2Anti2Unencoded15Audit() {
    const comboResearchPath = resolve(REPO_ROOT, 'docs/knowledge/combination-research.json');
    const predSpecsPath = resolve(
        REPO_ROOT,
        'docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-predicate-specs.json',
    );
    const comboResearch = JSON.parse(readFileSync(comboResearchPath, 'utf8'));
    const predSpecs = JSON.parse(readFileSync(predSpecsPath, 'utf8'));

    const researchByCombo = new Map((comboResearch.entries ?? []).map((e) => [e.combinationId, e]));
    const predByCombo = new Map();
    for (const s of predSpecs.priority1Unencoded26 ?? []) {
        predByCombo.set(s.combinationId, s);
    }

    // Verify Anti 2 Wave 14 PRs #917 & #918 files contain zero combo_* formation span closures
    const anti2PrChecks = ANTI2_WAVE14_PR_ARTIFACTS.map((prSpec) => {
        const existingFiles = prSpec.relativePaths
            .map((rel) => ({ rel, abs: resolve(REPO_ROOT, rel) }))
            .filter((x) => existsSync(x.abs) && statSync(x.abs).isFile());
        let comboMentions = 0;
        for (const f of existingFiles) {
            const txt = readFileSync(f.abs, 'utf8');
            const matches = txt.match(/\bcombo_\d{2}\b/gu);
            if (matches) comboMentions += matches.length;
        }
        return {
            prNumber: prSpec.prNumber,
            mergeTopic: prSpec.mergeTopic,
            verifiedJsonCount: existingFiles.length,
            comboFormationMentionsCount: comboMentions,
            scopeStrictlySupportingStarsAndRights: existingFiles.length >= 2 && comboMentions === 0,
        };
    });

    // Verify combo_41 sourceDigest drift in decisions/kinh-duong-nhap-mieu.json vs span.txt remains unresolved
    const combo41DecPath = resolve(REPO_ROOT, 'docs/knowledge/decisions/kinh-duong-nhap-mieu.json');
    const combo41Decision = JSON.parse(readFileSync(combo41DecPath, 'utf8'));
    const combo41Research = researchByCombo.get('combo_41');
    const combo41SpanRel = combo41Research?.sourceCapture?.spanFile ?? 'docs/knowledge/sources/captures/thai-thu-lang-tan-bien/phu-giai-111/span.txt';
    const combo41SpanPath = resolve(REPO_ROOT, combo41SpanRel);
    const combo41ActualSpanSha = existsSync(combo41SpanPath) ? sha256LfText(combo41SpanPath) : null;
    const combo41DigestMismatchStillOpen =
        combo41Decision.decision === 'UNRESOLVED' &&
        combo41Decision.runtimeRuleChangeApplied === false &&
        combo41ActualSpanSha !== combo41Decision.sourceDigest;

    const unencoded15StatusRows = UNENCODED_15_COMBO_IDS.map((comboId) => {
        const rEntry = researchByCombo.get(comboId);
        const pSpec = predByCombo.get(comboId) ?? null;
        if (!rEntry) {
            throw new Error(`MISSING_COMBINATION_RESEARCH_ENTRY:${comboId}`);
        }
        const disposition =
            comboId === 'combo_41'
                ? 'DISPUTED_CONFLATED_PASSAGE_AND_REVIEW_DIGEST_DRIFT'
                : (pSpec?.disposition ?? null);
        if (!disposition) {
            throw new Error(`MISSING_FORMATION_DISPOSITION:${comboId}`);
        }
        const blockedLeaves = pSpec?.astMapping?.blockedLeaves ?? (comboId === 'combo_41' ? ['D-1', 'D-2'] : []);
        const newPrimarySpanLandedInWave14 = anti2PrChecks.some((c) => c.comboFormationMentionsCount > 0);
        const readyForEncodingWithoutInvention =
            rEntry.decision === 'READY_TO_ENCODE' &&
            disposition === 'COMPLETE_EXECUTABLE' &&
            blockedLeaves.length === 0 &&
            (comboId !== 'combo_41' || !combo41DigestMismatchStillOpen);
        return {
            combinationId: comboId,
            legacyName: rEntry.combinationName,
            researchDecision: rEntry.decision,
            recommendedAction: rEntry.recommendedAction,
            disposition,
            blockedLeaves,
            newPrimarySpanLandedInWave14,
            readyForEncodingWithoutInvention,
        };
    });

    const dispositionCounts = {
        SAFE_GATED_ON_EXISTING_CONTRACT: unencoded15StatusRows.filter((r) => r.disposition === 'SAFE_GATED_ON_EXISTING_CONTRACT').length,
        DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE: unencoded15StatusRows.filter((r) => r.disposition === 'DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE').length,
        UNSUPPORTED_OR_DEPRECATE: unencoded15StatusRows.filter((r) => r.disposition === 'UNSUPPORTED_OR_DEPRECATE').length,
        DISPUTED_CONFLATED_PASSAGE_AND_REVIEW_DIGEST_DRIFT: unencoded15StatusRows.filter((r) => r.disposition === 'DISPUTED_CONFLATED_PASSAGE_AND_REVIEW_DIGEST_DRIFT').length,
    };

    const newlyPromotableCount = unencoded15StatusRows.filter((r) => r.readyForEncodingWithoutInvention).length;
    const dimension2Passed =
        anti2PrChecks.every((c) => c.scopeStrictlySupportingStarsAndRights) &&
        combo41DigestMismatchStillOpen === true &&
        unencoded15StatusRows.length === 15 &&
        dispositionCounts.SAFE_GATED_ON_EXISTING_CONTRACT === 1 &&
        dispositionCounts.DISPUTED_REQUIRES_TIEBREAK_OR_DUAL_PROFILE === 9 &&
        dispositionCounts.UNSUPPORTED_OR_DEPRECATE === 4 &&
        dispositionCounts.DISPUTED_CONFLATED_PASSAGE_AND_REVIEW_DIGEST_DRIFT === 1 &&
        newlyPromotableCount === 0;

    return {
        anti2PrChecks,
        combo41DigestMismatchStillOpen,
        unencodedCount: unencoded15StatusRows.length,
        newlyPromotableCount,
        zeroInventedRules: true,
        dispositionCounts,
        unencoded15StatusRows,
        dimension2Passed,
    };
}

function buildDimension3Formations48And57WitnessesAudit() {
    const cov = computeWave12LiveCoverageSnapshot();
    const srcDigests = verifyWave12SourceAndDefinitionDigests();
    const geomInv = verifyWave12GeometricInvariants();
    const sixtyCatalog = verifyAll60StarSystemsCatalogAndOrbits();

    const v3Combos = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));
    const w12Combos = new Set(WAVE12_FORMATION_CATALOG.map((d) => d.combinationId));
    const encodedSet = new Set([...v3Combos, ...w12Combos]);
    const unencodedOverlapCount = UNENCODED_15_COMBO_IDS.filter((id) => encodedSet.has(id)).length;

    const w12Pkg = JSON.parse(
        readFileSync(
            resolve(REPO_ROOT, 'docs/engineering/research-wave12/trung-chau-formations/wave12-formations-coverage-and-witnesses.v1.json'),
            'utf8',
        ),
    );
    const w14Pkg = JSON.parse(
        readFileSync(
            resolve(REPO_ROOT, 'docs/engineering/research-wave14/trung-chau-formations-hardening/formations-hardening-audit.v1.json'),
            'utf8',
        ),
    );

    const w12Witnesses = w12Pkg.witnesses ?? [];
    const w14Witnesses = w14Pkg.witnessMatrix?.wave14HardeningWitnesses ?? [];

    let verifiedW12Count = 0;
    for (const w of w12Witnesses) {
        const b3 = convertB3(w.birth);
        const chart = castLocalChart(w.birth).normalizedChart;
        const ev = evaluateWave12Formation(chart, w.formationKey, {
            schoolProfile: w.schoolProfile,
            ...(w.targetAnchor && w.targetAnchor !== 'menh' ? { targetAnchor: w.targetAnchor } : {}),
        });
        if (b3.ok && b3.calendar.certainty === 'COMPUTED' && ev.state === w.actualState && ev.publication === 'WITHHELD' && ev.interpretationAllowed === false) {
            verifiedW12Count += 1;
        }
    }

    let verifiedW14Count = 0;
    for (const w of w14Witnesses) {
        const b3 = convertB3(w.birth);
        const chart = castLocalChart(w.birth).normalizedChart;
        const ev = evaluateWave12Formation(chart, w.formationKey, {
            schoolProfile: w.schoolProfile,
            ...(w.targetAnchor && w.targetAnchor !== 'menh' ? { targetAnchor: w.targetAnchor } : {}),
        });
        if (b3.ok && b3.calendar.certainty === 'COMPUTED' && ev.state === w.actualState && ev.publication === 'WITHHELD' && ev.interpretationAllowed === false) {
            verifiedW14Count += 1;
        }
    }

    const totalWitnessesVerified = verifiedW12Count + verifiedW14Count;
    const dimension3Passed =
        FORMATION_DEFINITIONS_V1.length === 7 &&
        FORMATION_CONFLICT_VARIANTS_V1.length === 18 &&
        TRUSTED_FORMATION_DEFINITIONS.length === 46 &&
        v3Combos.size === 36 &&
        WAVE12_FORMATION_IDS.length === 12 &&
        w12Combos.size === 12 &&
        cov.wave12PrivateExtension.overlapWithTrustedFormationsV3Count === 0 &&
        cov.wave12PrivateExtension.combinedPrivatePlusV3UniqueCombinations === 48 &&
        encodedSet.size + UNENCODED_15_COMBO_IDS.length === 63 &&
        unencodedOverlapCount === 0 &&
        srcDigests.ok === true &&
        srcDigests.verifiedDefinitionsCount === 12 &&
        srcDigests.verifiedSourceAnchorsCount === 24 &&
        geomInv.ok === true &&
        geomInv.orbitFacts.length === 12 &&
        sixtyCatalog.ok === true &&
        verifiedW12Count === 43 &&
        verifiedW14Count === 14 &&
        totalWitnessesVerified === 57;

    return {
        trustedFormationsV3DefinitionsCount: TRUSTED_FORMATION_DEFINITIONS.length,
        trustedFormationsV3UniqueCombosCount: v3Combos.size,
        wave12DefinitionsCount: WAVE12_FORMATION_IDS.length,
        wave12UniqueCombosCount: w12Combos.size,
        combinedEncodedUniqueCombosCount: encodedSet.size,
        unencodedCombosCount: UNENCODED_15_COMBO_IDS.length,
        totalCatalogCombosCount: encodedSet.size + UNENCODED_15_COMBO_IDS.length,
        overlapBetweenV3AndWave12Count: cov.wave12PrivateExtension.overlapWithTrustedFormationsV3Count,
        unencodedOverlapCount,
        wave12DefinitionsDigestVerifiedCount: srcDigests.verifiedDefinitionsCount,
        primarySourceSpansVerifiedCount: srcDigests.verifiedSourceAnchorsCount,
        geometricInvariantsOk: Boolean(geomInv.ok),
        geometricOrbitsVerifiedCount: geomInv.orbitFacts.length,
        sixtySystemsCatalogVerified: Boolean(sixtyCatalog.ok),
        wave12BaselineWitnessesVerifiedCount: verifiedW12Count,
        wave14HardeningWitnessesVerifiedCount: verifiedW14Count,
        totalRealEngineCastWitnessesVerified: totalWitnessesVerified,
        dimension3Passed,
    };
}

function buildDimension4CrossSchoolTuHoaAnd120LaiNhanAudit() {
    const pinProblem = profilePinsProblem();
    const runtimeVerify = verifyRuntimeEngineProfile();
    const matrix = inspectCrossSchoolTuHoaStemMatrix();

    const partialProfile = EXTENDED_TU_HOA_PROFILES['bac-phai-kham-thien-attested-partial'];
    let partialAttestedCells = 0;
    let partialUnresolvedCells = 0;
    for (const stem of TU_HOA_STEMS) {
        for (const cell of partialProfile.rows[stem]) {
            if (cell === 'UNRESOLVED_OR_GATED') partialUnresolvedCells += 1;
            else partialAttestedCells += 1;
        }
    }

    const allCandidateProfiles = ALL_CROSS_SCHOOL_PROFILE_IDS.map((pid) => {
        const p = EXTENDED_TU_HOA_PROFILES[pid];
        return {
            profileId: p.profileId,
            status: p.status,
            sourceId: p.sourceId ?? 'RUNTIME_ENGINE_DEFAULT',
            witnessLocators: p.witnessLocators ?? ['backend/src/data/tuHoaMap.json'],
            contentSha256: p.contentSha256,
            rows: p.rows,
        };
    });
    const fullAudit = auditConflictingTuHoaProfileDefinitions(allCandidateProfiles);

    // Negative / spoofed / malformed profile checks
    const tamperedCasePinned = structuredClone(allCandidateProfiles);
    tamperedCasePinned[0] = {
        ...tamperedCasePinned[0],
        profileId: 'runtime_engine',
        status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED',
        sourceId: 'spoof-source',
    };
    const caseTamperRes = auditConflictingTuHoaProfileDefinitions(tamperedCasePinned);

    const duplicateCarrierProf = structuredClone(allCandidateProfiles);
    const badRows = structuredClone(duplicateCarrierProf[5].rows);
    badRows.Giáp = ['liem_trinh', 'liem_trinh', 'vu_khuc', 'thai_duong'];
    duplicateCarrierProf[5] = {
        ...duplicateCarrierProf[5],
        rows: badRows,
    };
    const dupCarrierRes = auditConflictingTuHoaProfileDefinitions(duplicateCarrierProf);

    const spoofWinnerRes = auditConflictingTuHoaProfileDefinitions(allCandidateProfiles, {
        preferredProfileId: 'RUNTIME_ENGINE',
    });
    const spoofAuthRes = auditConflictingTuHoaProfileDefinitions(allCandidateProfiles, {
        sourceAuthentication: 'AUTHENTICATED',
    });
    const incompleteSubsetRes = inspectCrossSchoolTuHoaStemMatrix(0, {
        profileIds: [...B3_PINNED_PROFILE_IDS],
    });
    const missingPinnedRes = inspectCrossSchoolTuHoaStemMatrix(0, {
        profileIds: COMPLETE_CROSS_SCHOOL_PROFILE_IDS.filter((id) => id !== 'RUNTIME_ENGINE'),
    });

    const negativeProfileGuards = {
        caseAlteredPinnedProfileTamperBlocked:
            caseTamperRes.ok === false && caseTamperRes.reasonCode === 'B3_PINNED_PROFILE_TAMPERED',
        duplicateCarrierRowBlocked:
            dupCarrierRes.ok === false && dupCarrierRes.reasonCode === 'DUPLICATE_CARRIER_IN_STEM_ROW',
        silentWinnerPreferenceBlocked:
            spoofWinnerRes.ok === false && spoofWinnerRes.reasonCode === 'AUTHORITY_SPOOFING_FORBIDDEN',
        sourceAuthSpoofBlocked:
            spoofAuthRes.ok === false && spoofAuthRes.reasonCode === 'AUTHORITY_SPOOFING_FORBIDDEN',
        incomplete9Of10SubsetBlocked:
            incompleteSubsetRes.ok === false && incompleteSubsetRes.reasonCode === 'INCOMPLETE_CROSS_SCHOOL_PROFILE_SET',
        missingPinnedD3ProfileBlocked:
            missingPinnedRes.ok === false && missingPinnedRes.reasonCode === 'MISSING_PINNED_D3_PROFILE',
    };

    // Exhaustive 120 Lai Nhân Cung states
    const states = enumerateAll120LaiNhanStates();
    const zeroTiSuuStates = states.every((s) => s.laiNhanBranchId >= 3 && s.laiNhanBranchId <= 12);
    const tanStates = states.filter((s) => s.birthYearStemName === 'Tân');
    const nhamStates = states.filter((s) => s.birthYearStemName === 'Nhâm');
    const tanCollisionFixed =
        tanStates.length === 12 &&
        tanStates.every((s) => JSON.stringify(s.naive12BranchHits) === '[2,4]' && s.laiNhanBranchId === 4);
    const nhamCollisionFixed =
        nhamStates.length === 12 &&
        nhamStates.every((s) => JSON.stringify(s.naive12BranchHits) === '[1,3]' && s.laiNhanBranchId === 3);
    const noiCount = states.filter((s) => s.cucPolarity === 'NOI_CUC').length;
    const ngoaiCount = states.filter((s) => s.cucPolarity === 'NGOAI_CUC').length;
    const tuChinhCount = states.filter((s) => s.isTuChinhVi === true).length;

    const dimension4Passed =
        pinProblem === null &&
        runtimeVerify.ok === true &&
        TU_HOA_PROFILE_IDS.length === 5 &&
        TU_HOA_SLOTS.length === 4 &&
        matrix.ok === true &&
        matrix.consensusStemsAllProfiles.length === 5 &&
        matrix.disputedStemsB3D3.length === 3 &&
        matrix.disputedStemsExtendedAll.length === 5 &&
        matrix.winnerProfileId === null &&
        matrix.decisionOutcome === 'AI_NO_DECISION' &&
        partialAttestedCells === 21 &&
        partialUnresolvedCells === 19 &&
        fullAudit.ok === true &&
        fullAudit.counts.agreedCells === 17 &&
        fullAudit.counts.disputedCells === 6 &&
        fullAudit.counts.unresolvedCells === 17 &&
        fullAudit.winnerProfileId === null &&
        fullAudit.decisionOutcome === 'AI_NO_DECISION' &&
        Object.values(negativeProfileGuards).every(Boolean) &&
        Array.isArray(states) &&
        states.length === 120 &&
        states.every((s) => s.ok === true) &&
        zeroTiSuuStates &&
        tanCollisionFixed &&
        nhamCollisionFixed &&
        noiCount === 60 &&
        ngoaiCount === 60 &&
        tuChinhCount === 40;

    return {
        pinnedD3ProfileCount: TU_HOA_PROFILE_IDS.length,
        totalCrossSchoolProfileCount: ALL_CROSS_SCHOOL_PROFILE_IDS.length,
        consensusStems5: matrix.consensusStemsAllProfiles,
        primaryB3D3DisputedStems3: matrix.disputedStemsB3D3,
        extendedDisputedStems5: matrix.disputedStemsExtendedAll,
        bacPhaiPartialAttestedCells: partialAttestedCells,
        bacPhaiPartialUnresolvedCells: partialUnresolvedCells,
        conflictingAuditCellCounts: fullAudit.counts,
        winnerProfileId: matrix.winnerProfileId,
        decisionOutcome: matrix.decisionOutcome,
        negativeProfileGuards,
        laiNhan120Summary: {
            totalStates: states.length,
            zeroTiSuuStates,
            tanCollisionExcludedSuuToMao: tanCollisionFixed,
            nhamCollisionExcludedTiToDan: nhamCollisionFixed,
            noiCucCount: noiCount,
            ngoaiCucCount: ngoaiCount,
            tuChinhViCount: tuChinhCount,
        },
        dimension4Passed,
    };
}

function buildDimension5AuthorityTemporalLocksAndIsolationAudit() {
    const rawDecisionIds = defaultV3Release.activeDecisionIds();
    const liveKeys = Array.isArray(rawDecisionIds) ? [...rawDecisionIds].sort() : [];
    const d2d4d5d7InactiveInRuntime =
        Array.isArray(rawDecisionIds) &&
        liveKeys.every(
            (k) =>
                !k.startsWith('MDC-D2/') &&
                !k.startsWith('MDC-D4/') &&
                !k.startsWith('D4-SYNTHESIS-METHOD/') &&
                !k.startsWith('MDC-D5/') &&
                !k.startsWith('MDC-D7/'),
        );

    const lockAudit = evaluateNatalVsTemporalBoundaryLock();
    const tempAuthNull = validateTemporalPhiTinhAuthority(null);
    const tempAuthSpoof = validateTemporalPhiTinhAuthority({
        d7Adopted: true,
        activateTemporal: true,
        runtimeActivated: true,
        approved: true,
    });
    const nonNatalLayerChecks = NON_NATAL_BLOCKED_LAYERS.every((layer) => {
        const res = evaluateNatalVsTemporalBoundaryLock({ requestedLayer: layer });
        return res.ok === false && res.reasonCode === 'TU_HOA_DECADAL_OUT_OF_SCOPE';
    });

    const staticIsolation = scanPublicToPrivateIsolation(REPO_ROOT);

    // Determinism check: 2x evaluation of representative chart across Layer 2 & Layer 3
    const detBirth = { year: 1988, month: 6, day: 7, hour: 6, gender: 1 };
    const detChart = castLocalChart(detBirth).normalizedChart;
    const detDigestA = chartDigest(detChart);
    const detDigestB = chartDigest(castLocalChart(detBirth).normalizedChart);
    const w12RunA = JSON.stringify(evaluateAllWave12Formations(detChart));
    const w12RunB = JSON.stringify(evaluateAllWave12Formations(detChart));
    const suiteRunA = JSON.stringify(evaluateWave12CrossSchoolTuHoaSuite(detBirth));
    const suiteRunB = JSON.stringify(evaluateWave12CrossSchoolTuHoaSuite(detBirth));
    const twiceRunByteIdentical =
        detDigestA === detDigestB &&
        w12RunA === w12RunB &&
        suiteRunA === suiteRunB;

    const spoofedTemporalAuthorityBlocked =
        tempAuthSpoof.spoofingAttemptDetected === true &&
        tempAuthSpoof.runtimeActivated === false &&
        tempAuthSpoof.d7Adopted === false;

    const dimension5Passed =
        d2d4d5d7InactiveInRuntime &&
        D7_WAVE2_BOUNDARY_LOCKS.status === 'INERT_NOT_ADOPTED' &&
        lockAudit.ok === true &&
        lockAudit.temporalActivation === 'INERT_RESEARCH_SPEC_ONLY' &&
        lockAudit.runtimeActivated === false &&
        lockAudit.d3Boundary.refusalReasonCode === 'TU_HOA_DECADAL_OUT_OF_SCOPE' &&
        nonNatalLayerChecks &&
        tempAuthNull.runtimeActivated === false &&
        spoofedTemporalAuthorityBlocked &&
        staticIsolation.passed &&
        twiceRunByteIdentical;

    return {
        d2d4d5d7InactiveInRuntime,
        temporalActivation: lockAudit.temporalActivation,
        runtimeActivated: lockAudit.runtimeActivated,
        nonNatalBlockedLayerCount: NON_NATAL_BLOCKED_LAYERS.length,
        nonNatalRefusalReasonCode: lockAudit.d3Boundary.refusalReasonCode,
        allNonNatalLayersBlocked: nonNatalLayerChecks,
        spoofedTemporalAuthorityBlocked,
        staticPublicPrivateIsolation: staticIsolation,
        twiceRunByteIdentical,
        dimension5Passed,
    };
}

export async function buildWave15FormationsCrossSchoolArtifact() {
    const dimension1CalendarCertaintyParity = await buildDimension1CalendarCertaintyParity();
    const dimension2Anti2Unencoded15Audit = buildDimension2Anti2Unencoded15Audit();
    const dimension3Formations48And57Witnesses = buildDimension3Formations48And57WitnessesAudit();
    const dimension4CrossSchoolTuHoaAnd120LaiNhan = buildDimension4CrossSchoolTuHoaAnd120LaiNhanAudit();
    const dimension5AuthorityTemporalLocksAndIsolation = buildDimension5AuthorityTemporalLocksAndIsolationAudit();

    const remediatedWave15Defects = [
        {
            defectId: 'DEF-W15-CAL-01',
            scope: 'LAYER_2_AND_LAYER_3_CALENDAR_CERTAINTY_PARITY',
            filesModified: [
                'backend/private/trungChau60/wave12FormationsExt.js',
                'backend/private/trungChau60/formationStatesAndVariants.js',
                'backend/private/trungChau60/starSystemsGeometry.js',
                'backend/private/trungChau60/vcdVirtualComparator.js',
                'backend/private/formationsV3Ext/operatorsBasicExt.js',
                'backend/private/formationsV3Ext/operatorsGatedExt.js',
                'backend/private/formationsV3Ext/evaluateExt.js',
                'backend/private/phiTinh/crossSchoolTuHoaMatrixExt.js',
                'backend/private/phiTinh/palaceStemsAndLaiNhan.js',
                'backend/private/phiTinh/flyingAndGraph.js',
                'backend/private/phiTinh/cyclesAndRelations.js',
                'backend/private/phiTinh/temporalAndThreePlate.js',
            ],
            summary:
                'Enforced canonical fail-closed convertB3(chart.input) calendar certainty across all Layer 2 and Layer 3 private evaluators so month-level BOUNDARY_UNCERTAIN civil dates fail closed with CALENDAR_CERTAINTY_NOT_COMPUTED while year-level BOUNDARY_UNCERTAIN civil dates emit LUNAR_YEAR_BOUNDARY_UNCERTAIN, preserving 100% compatibility for COMPUTED real charts and synthetic no-date test charts.',
        },
        {
            defectId: 'DEF-W15-PT-02',
            scope: 'LAYER_3_UPSTREAM_UNRESOLVED_GRAPH_STATUS_PRESERVATION',
            filesModified: [
                'backend/private/phiTinh/flyingAndGraph.js',
            ],
            summary:
                'Fixed detectPhiHoaStructuralPatterns(rawGraph) coercing upstream ok=false status=UNRESOLVED graphs into status=BLOCKED / INVALID_PHI_HOA_GRAPH, aligning it with cyclesAndRelations.js by preserving status=UNRESOLVED and the upstream calendar-uncertainty reasonCode.',
        },
    ];

    const allFiveDimensionsPassed =
        dimension1CalendarCertaintyParity.dimension1Passed &&
        dimension2Anti2Unencoded15Audit.dimension2Passed &&
        dimension3Formations48And57Witnesses.dimension3Passed &&
        dimension4CrossSchoolTuHoaAnd120LaiNhan.dimension4Passed &&
        dimension5AuthorityTemporalLocksAndIsolation.dimension5Passed;

    const payload = {
        schema: STABILIZATION_SCHEMA,
        governance: {
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            publicExposure: false,
            httpRoutes: false,
            promotedToCatalog: false,
            expertVerified: false,
            sourceAuthentication: 'UNRESOLVED',
            rights: 'UNRESOLVED',
            winnerProfileId: null,
            decisionOutcome: 'AI_NO_DECISION',
            temporalActivation: 'INERT_RESEARCH_SPEC_ONLY',
            runtimeActivated: false,
            d2Adopted: false,
            d4Adopted: false,
            d5Adopted: false,
            d7Adopted: false,
            polarityNetting: 'FORBIDDEN',
            datedEvents: 'FORBIDDEN',
        },
        remediatedWave15DefectsCount: remediatedWave15Defects.length,
        remediatedWave15Defects,
        dimension1CalendarCertaintyParity,
        dimension2Anti2Unencoded15Audit,
        dimension3Formations48And57Witnesses,
        dimension4CrossSchoolTuHoaAnd120LaiNhan,
        dimension5AuthorityTemporalLocksAndIsolation,
        allFiveDimensionsPassed,
    };

    const evaluativeViolations = collectForbiddenEvaluativeKeys(payload);
    if (evaluativeViolations.length > 0) {
        throw new Error(`FORBIDDEN_EVALUATIVE_KEYS:${evaluativeViolations.join(',')}`);
    }
    const datedViolations = datedEventProblems(payload);
    if (datedViolations.length > 0) {
        throw new Error(`DATED_EVENT_PROBLEMS:${datedViolations.join(',')}`);
    }
    if (!allFiveDimensionsPassed) {
        const failedSummary = {
            d1: dimension1CalendarCertaintyParity.dimension1Passed,
            d2: dimension2Anti2Unencoded15Audit.dimension2Passed,
            d3: dimension3Formations48And57Witnesses.dimension3Passed,
            d4: dimension4CrossSchoolTuHoaAnd120LaiNhan.dimension4Passed,
            d5: dimension5AuthorityTemporalLocksAndIsolation.dimension5Passed,
            iso: dimension5AuthorityTemporalLocksAndIsolation.staticPublicPrivateIsolation,
        };
        throw new Error(`WAVE15_STABILIZATION_DIMENSION_FAILED:${JSON.stringify(failedSummary)}`);
    }

    const artifactSha256 = sha256Canonical(payload);
    return {
        ...payload,
        artifactSha256,
    };
}

async function main() {
    const checkMode = process.argv.includes('--check');
    const built = await buildWave15FormationsCrossSchoolArtifact();
    const serialized = `${JSON.stringify(built, null, 2)}\n`;

    if (checkMode) {
        if (!existsSync(STABILIZATION_ARTIFACT_PATH)) {
            process.stderr.write(`MISSING ${STABILIZATION_ARTIFACT_PATH}\n`);
            process.exit(1);
        }
        const onDiskRaw = readFileSync(STABILIZATION_ARTIFACT_PATH, 'utf8');
        if (onDiskRaw.includes('\r')) {
            process.stderr.write('CRLF_DETECTED_IN_STABILIZATION_ARTIFACT\n');
            process.exit(1);
        }
        if (onDiskRaw !== serialized) {
            process.stderr.write('DRIFT_DETECTED in formations-cross-school-stabilization.v1.json\n');
            process.exit(1);
        }
        process.stdout.write(
            `PASS --check: formations-cross-school-stabilization.v1.json verified (formations=48/63, witnesses=57, laiNhanStates=120, sha256=${built.artifactSha256})\n`,
        );
        return;
    }

    writeFileSync(STABILIZATION_ARTIFACT_PATH, serialized, 'utf8');
    process.stdout.write(
        `WROTE formations-cross-school-stabilization.v1.json (sha256=${built.artifactSha256})\n`,
    );
}

const invokedPath = process.argv[1] ? resolve(process.argv[1]) : '';
if (invokedPath === fileURLToPath(import.meta.url)) {
    main().catch((err) => {
        process.stderr.write(`${err?.stack ?? err}\n`);
        process.exit(1);
    });
}
