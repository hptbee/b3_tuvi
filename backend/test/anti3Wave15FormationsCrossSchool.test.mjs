// Anti 3 Wave-15 Workstream D — Formation & Cross-School Stabilization Suite
// Verifies:
// 1. Committed Wave-15 stabilization artifact (`formations-cross-school-stabilization.v1.json`)
//    determinism, governance locks, zero evaluative/scoring keys, and zero dated-event claims.
// 2. Month-level (`1967-07-07`) vs Year-level (`2117-02-01` + all `b3LunarYearUncertainDates()`)
//    `BOUNDARY_UNCERTAIN` fail-closed parity across ALL Layer 2 (`trungChau60`, `formationsV3Ext`)
//    and Layer 3 (`phiTinh`) entrypoints, plus public V3 & Layer 4 (`m6EvidenceBridge`) parity,
//    `DEF-W15-PT-02` `detectPhiHoaStructuralPatterns` upstream `UNRESOLVED` preservation,
//    month-uncertain `viewDate` rejection, synthetic no-date chart compatibility, and zero
//    `bridgeDigest` drift on all 7 Wave-12 M6/M7 cohort charts.
// 3. Empirical Anti 2 PRs `#917`/`#918` check on merged `9c8bb9b1`, `48/63` unique encoded
//    combinations (`0` overlap, `15` unencoded honestly preserved), `12/12` Wave-12 digests,
//    `24/24` primary source span hashes, `12/12` geometric orbit invariants, and `57` real
//    `ENGINE_CAST` witnesses (`43` Wave-12 + `14` Wave-14).
// 4. 10-stem cross-school `Tứ Hóa` matrix (`5` agreed / `5` extended disputed / `3` primary B3
//    `D-3` disputed, `21/40` partial Khâm Thiên, `winnerProfileId: null`, `AI_NO_DECISION`),
//    exhaustive `120` `Lai Nhân Cung` states, and malformed/spoofed profile rejection.
// 5. Natal-vs-temporal locks (`INERT_RESEARCH_SPEC_ONLY`, `runtimeActivated: false`,
//    `TU_HOA_DECADAL_OUT_OF_SCOPE`, `D-2/D-4/D-5/D-7` inactive) and public/private isolation + LF hygiene.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
    b3LunarYearUncertainDates,
    convertB3,
    isB3LunarYearUncertain,
} from '../src/calendar/b3Calendar.js';
import { buildReleasedSynthesis } from '../src/interpretation/releasedSynthesis.js';
import { D7_WAVE2_BOUNDARY_LOCKS } from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { profilePinsProblem } from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../src/knowledge/semantics/formationsV3/catalogV2.js';
import { FORMATION_DEFINITIONS_V1 } from '../src/knowledge/semantics/formationsV3/definitions.js';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    TU_HOA_PROFILE_IDS,
    TU_HOA_SLOTS,
    TU_HOA_STEMS,
    verifyRuntimeEngineProfile,
} from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';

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
} from '../private/formationsV3Ext/index.js';
import { buildM6EvidenceBridgeSync } from '../private/integrationHub/m6EvidenceBridge.js';
import { DEFAULT_WAVE12_AUDIT_COHORT } from '../private/integrationHub/m6m7ConsistencyAuditor.js';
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
} from '../private/phiTinh/index.js';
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
} from '../private/trungChau60/index.js';

import {
    STABILIZATION_ARTIFACT_PATH,
    STABILIZATION_SCHEMA,
    UNENCODED_15_COMBO_IDS,
    buildWave15FormationsCrossSchoolArtifact,
    collectForbiddenEvaluativeKeys,
} from '../../docs/engineering/research-wave15/formations-cross-school-stabilization/build-and-verify.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '../..');

const MONTH_UNCERTAIN_INPUT = Object.freeze({
    year: 1967,
    month: 7,
    day: 7,
    hour: 12,
    gender: 1,
});

const YEAR_UNCERTAIN_INPUT = Object.freeze({
    year: 2117,
    month: 2,
    day: 1,
    hour: 12,
    gender: 1,
});

const COMPUTED_WITNESS_INPUT = Object.freeze({
    year: 1970,
    month: 2,
    day: 7,
    hour: 20,
    gender: 1,
});

const COMPUTED_VIEW_DATE = Object.freeze({
    year: 2026,
    month: 6,
    day: 15,
});

const WAVE15_OWNED_RELATIVE_FILES = Object.freeze([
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
    'backend/test/anti3Wave15FormationsCrossSchool.test.mjs',
    'docs/engineering/research-wave15/formations-cross-school-stabilization/README.md',
    'docs/engineering/research-wave15/formations-cross-school-stabilization/build-and-verify.mjs',
    'docs/engineering/research-wave15/formations-cross-school-stabilization/formations-cross-school-stabilization.v1.json',
]);

function walkJsAndMjsFiles(dir, out = []) {
    if (!existsSync(dir)) return out;
    for (const name of readdirSync(dir)) {
        const full = join(dir, name);
        const st = statSync(full);
        if (st.isDirectory()) {
            walkJsAndMjsFiles(full, out);
        } else if (/\.(?:m?js|jsx|ts|tsx)$/u.test(name) && !/\.(?:test|spec)\.[cm]?[jt]sx?$/u.test(name)) {
            out.push(full);
        }
    }
    return out;
}

describe('Anti 3 Wave 15 — Formation & Cross-School Stabilization (Workstream D)', () => {
    it('1. committed stabilization artifact is byte-identical to deterministic builder, LF-only, WITHHELD, and evaluative/dated-event clean', async () => {
        assert.equal(existsSync(STABILIZATION_ARTIFACT_PATH), true);
        const rawDisk = readFileSync(STABILIZATION_ARTIFACT_PATH, 'utf8');
        assert.equal(rawDisk.includes('\r'), false, 'Committed JSON artifact must use LF only');

        const built = await buildWave15FormationsCrossSchoolArtifact();
        assert.equal(rawDisk, `${JSON.stringify(built, null, 2)}\n`);
        assert.equal(built.schema, STABILIZATION_SCHEMA);
        assert.equal(built.allFiveDimensionsPassed, true);
        assert.equal(built.remediatedWave15DefectsCount, 2);

        assert.equal(built.governance.publication, 'WITHHELD');
        assert.equal(built.governance.editorialRelease, 'WITHHELD');
        assert.equal(built.governance.interpretationAllowed, false);
        assert.equal(built.governance.publicExposure, false);
        assert.equal(built.governance.httpRoutes, false);
        assert.equal(built.governance.winnerProfileId, null);
        assert.equal(built.governance.decisionOutcome, 'AI_NO_DECISION');
        assert.equal(built.governance.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
        assert.equal(built.governance.runtimeActivated, false);
        assert.equal(built.governance.d2Adopted, false);
        assert.equal(built.governance.d4Adopted, false);
        assert.equal(built.governance.d5Adopted, false);
        assert.equal(built.governance.d7Adopted, false);

        assert.deepEqual(collectForbiddenEvaluativeKeys(built), []);
        assert.deepEqual(datedEventProblems(built), []);
    });

    it('2. month-level BOUNDARY_UNCERTAIN (1967-07-07) fails closed across ALL Layer 2 & Layer 3 entrypoints and matches Public V3 & M6 Bridge', async () => {
        const b3Month = convertB3(MONTH_UNCERTAIN_INPUT);
        assert.equal(b3Month.ok, true);
        assert.equal(b3Month.calendar.certainty, 'BOUNDARY_UNCERTAIN');
        assert.equal(isB3LunarYearUncertain(MONTH_UNCERTAIN_INPUT), false);

        // Public V3 & Layer 4 fail-closed baseline
        const pubSynth = await buildReleasedSynthesis(MONTH_UNCERTAIN_INPUT);
        assert.equal(pubSynth.ok, false);
        assert.equal(pubSynth.code, 'NOT_EVALUABLE_CALENDAR');

        const m6Bridge = buildM6EvidenceBridgeSync(MONTH_UNCERTAIN_INPUT);
        assert.equal(m6Bridge.ok, false);
        assert.equal(m6Bridge.code, 'NOT_EVALUABLE_CALENDAR');
        assert.equal(m6Bridge.publication, 'WITHHELD');
        assert.equal(m6Bridge.interpretationAllowed, false);

        const rawMonthChart = castLocalChart(MONTH_UNCERTAIN_INPUT).normalizedChart;
        const calendarPropagatedMonthChart = structuredClone(rawMonthChart);
        calendarPropagatedMonthChart.calendar = structuredClone(b3Month.calendar);

        for (const chart of [rawMonthChart, calendarPropagatedMonthChart]) {
            // Layer 2A: trungChau60
            const orbit = identifyChartOrbit(chart);
            assert.equal(orbit.ok, false);
            assert.equal(orbit.status, 'UNRESOLVED');
            assert.equal(orbit.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const geom = evaluatePalaceGeometry(chart, 'menh');
            assert.equal(geom.ok, false);
            assert.equal(geom.status, 'UNRESOLVED');
            assert.equal(geom.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const sysSingle = identifyPalaceStarSystem(chart, 'menh');
            assert.equal(sysSingle.ok, false);
            assert.equal(sysSingle.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const sysAll12 = evaluateAll12PalaceStarSystems(chart);
            assert.equal(sysAll12.ok, false);
            assert.equal(sysAll12.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const tcState = evaluateTrungChauFormationState(chart, 'menh', { variant: 'VUONG_DINH_CHI' });
            assert.equal(tcState.state, 'UNRESOLVED');
            assert.equal(tcState.reasonCodes[0], 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(tcState.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN'), false);

            const lucVuong = compareLucVuongVariantsOnChart(chart, 'menh');
            assert.equal(lucVuong.variants.LUC_BAN_TRIEU.state, 'UNRESOLVED');
            assert.equal(lucVuong.variants.VUONG_DINH_CHI.state, 'UNRESOLVED');
            assert.equal(lucVuong.winnerSelected, null);
            assert.equal(lucVuong.reasonCodes[0], 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const vcdSingle = evaluateTrungChauVcdVirtualLayer(chart, 'menh');
            assert.equal(vcdSingle.status, 'UNRESOLVED');
            assert.equal(vcdSingle.errorCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(vcdSingle.borrowedStarsMutateOccupancy, false);

            const vcdAll12 = compareAll12PalacesVcdVirtual(chart);
            assert.equal(vcdAll12.status, 'UNRESOLVED');
            assert.equal(vcdAll12.errorCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const w12Single = evaluateWave12Formation(chart, 'WF12-01');
            assert.equal(w12Single.state, 'UNRESOLVED');
            assert.equal(w12Single.reasonCodes[0], 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(w12Single.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN'), false);

            const w12Batch = evaluateAllWave12Formations(chart);
            assert.equal(w12Batch.ok, false);
            assert.equal(w12Batch.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(w12Batch.countsByState.UNRESOLVED, 12);

            // Layer 2B: formationsV3Ext
            const prepExt = prepareFormationChartV3Ext({ chart, provenance: { kind: 'ENGINE_CAST' } });
            assert.equal(prepExt.valid, true);
            const inspected = inspectFormationChartV3Ext(prepExt.handle);
            assert.equal(inspected.extFacts.calendarCertainty.evaluable, false);
            assert.equal(inspected.extFacts.calendarCertainty.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            for (const leafRes of [
                evaluateSoleMajorLeaf({ op: 'sole_major', target: 'menh', starId: 'tu_vi' }, prepExt.handle),
                evaluateCoHostAnyPalaceLeaf({ op: 'co_host_any_palace', starIds: ['tu_vi', 'thien_phu'] }, prepExt.handle),
                evaluateBirthStemLeaf({ op: 'birth_stem', stems: ['Giáp'], mode: 'include' }, prepExt.handle),
                evaluateBirthTimeLeaf({ op: 'birth_time', bucket: 'DAY' }, prepExt.handle),
                evaluateGenderLeaf({ op: 'gender', allow: 'male' }, prepExt.handle),
                evaluateRelativeOffsetBranchLeaf({ op: 'relative_offset_branch', target: 'menh', starIds: ['tu_vi'], offset: 1 }, prepExt.handle),
                evaluatePalaceCoResidenceLeaf({ op: 'palace_co_residence', palaceA: 'menh', palaceB: 'than' }, prepExt.handle),
                evaluateBasicExtLeaf({ op: 'sole_major', target: 'menh', starId: 'tu_vi' }, prepExt.handle),
                evaluateOnePerPalaceLeaf({ op: 'one_per_palace', palaces: ['menh', 'tai_bach'], starIds: ['tu_vi', 'vu_khuc'] }, prepExt.handle),
            ]) {
                assert.equal(leafRes.status, 'UNRESOLVED');
                assert.equal(leafRes.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            }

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
            const extChartWithTemp = {
                chart,
                provenance: { kind: 'ENGINE_CAST' },
                known: () => true,
                markersKnown: true,
                temporalContext: { scope: 'DAI_HAN', branchId: 3, age: 25 },
            };
            for (const gatedRes of [
                evaluateTuHoaOnStarLeaf({ op: 'tu_hoa_on_star', target: 'menh', huaId: 'hoa_loc', sourceStarId: null }, extChartWithTemp, {}, probeGates),
                evaluateTemporalLimitLeaf({ op: 'temporal_limit', scope: 'DAI_HAN', branches: ['Dần'] }, extChartWithTemp, probeGates),
                evaluateV1LeafInExtContext({ op: 'stars_in_zone', target: 'menh', at: 'target', starIds: ['tu_vi'], quantifier: 'any' }, extChartWithTemp, {}, probeGates),
            ]) {
                assert.equal(gatedRes.status, 'UNRESOLVED');
                assert.equal(gatedRes.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            }

            const firstDefId = TRUSTED_FORMATION_DEFINITIONS[0].definitionId;
            const treeRes = evaluateTreeV3Ext({ op: 'stars_in_zone', target: 'menh', at: 'target', starIds: ['tu_vi'], quantifier: 'any' }, prepExt.handle);
            assert.equal(treeRes.status, 'UNRESOLVED');
            assert.equal(treeRes.blocked[0].reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const formRes = evaluateFormationV3Ext(firstDefId, prepExt.handle);
            assert.equal(formRes.status, 'NOT_EVALUABLE');
            assert.equal(formRes.reasonCodes[0], 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const batchRes = evaluateFormationBatchV3Ext([firstDefId], prepExt.handle);
            assert.equal(batchRes.results[0].status, 'NOT_EVALUABLE');
            assert.equal(batchRes.results[0].reasonCodes[0], 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const catRes = evaluateCatalogV3Ext(prepExt.handle);
            assert.equal(catRes.results.length, TRUSTED_FORMATION_DEFINITIONS.length);
            assert.equal(catRes.results.every((r) => r.status === 'NOT_EVALUABLE' && r.reasonCodes[0] === 'CALENDAR_CERTAINTY_NOT_COMPUTED'), true);

            const probeRes = evaluateFormationV3ExtSpecProbe(
                {
                    definitionId: 'PROBE-W15-MONTH',
                    formationId: 'synthetic_probe_w15_month',
                    astTree: { op: 'stars_in_zone', target: 'menh', at: 'target', starIds: ['tu_vi'], quantifier: 'any' },
                },
                prepExt,
                { probeToken },
            );
            assert.equal(probeRes.status, 'NOT_EVALUABLE');
            assert.equal(probeRes.reasonCodes[0], 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const tpbSingle = evaluateFormationThanhPhaBienV3Ext(firstDefId, prepExt.handle);
            assert.equal(tpbSingle.compositeState, 'UNRESOLVED');
            assert.equal(tpbSingle.applicability.status, 'UNRESOLVED_PREREQUISITE');
            assert.equal(tpbSingle.applicability.reasonCodes.includes('CALENDAR_CERTAINTY_NOT_COMPUTED'), true);

            const tpbCatalog = evaluateCatalogThanhPhaBienV3Ext(prepExt.handle);
            assert.equal(tpbCatalog.valid, false);
            assert.equal(tpbCatalog.status, 'NOT_EVALUABLE');
            assert.equal(tpbCatalog.results.length, 0);
            assert.equal(tpbCatalog.errors?.[0]?.code, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const ext01Than = verifyExt01ThanAnchorIntegration(chart);
            assert.equal(ext01Than.valid, false);
            assert.equal(ext01Than.status, 'UNRESOLVED');
            assert.equal(ext01Than.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            // Layer 3: phiTinh (including DEF-W15-PT-02 detectPhiHoaStructuralPatterns status preservation)
            for (const ptRes of [
                resolvePalaceStems(chart.lunar.canIndex, chart),
                identifyLaiNhanCung(chart.lunar.canIndex, chart),
                resolvePalaceStemsAndLaiNhan(chart.lunar.canIndex, chart),
                inspectCrossSchoolTuHoaStemMatrix(chart),
                compareChartTuHoaPlacementsAcrossProfiles(chart),
                analyzeLaiNhanFlyingGeometryAcrossProfiles(chart),
                evaluateWave12CrossSchoolTuHoaSuite(chart),
                verifyTuHoaPhiTinhCrossSchoolMatrix(chart),
            ]) {
                assert.equal(ptRes.ok, false);
                assert.equal(ptRes.status, 'UNRESOLVED');
                assert.equal(ptRes.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
                assert.equal(ptRes.publication, 'WITHHELD');
            }

            const edgeRes = computeFlyingTransformation({
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
                fromBranchId: 3,
                palaceStemIndex: 0,
                slot: 'hoa_loc',
                chart,
            });
            assert.equal(edgeRes.status, 'UNRESOLVED');
            assert.equal(edgeRes.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(edgeRes.toBranchId, null);

            const graphRes = buildPhiHoaGraph(chart, {
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
            });
            assert.equal(graphRes.ok, false);
            assert.equal(graphRes.status, 'UNRESOLVED');
            assert.equal(graphRes.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            for (const downRes of [
                detectPhiHoaStructuralPatterns(graphRes),
                classifyTuHoaRelations(graphRes),
                detectLocTuyKyTau(graphRes),
                traceKyChuyenKy(graphRes, 1),
                analyzePhiHoaStructuralRelations(graphRes),
            ]) {
                assert.equal(downRes.ok, false);
                assert.equal(downRes.status, 'UNRESOLVED', 'Downstream graph analyzers must preserve UNRESOLVED status');
                assert.equal(downRes.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            }

            assert.equal(lookupSixtyStarSystem(chart, 1), null);
        }

        // Birth-input entrypoints + month-uncertain viewDate on COMPUTED natal birth
        const computedNatal1962 = { year: 1962, month: 6, day: 15, hour: 8, gender: 1 };
        for (const birthPtRes of [
            inspectCrossSchoolTuHoaStemMatrix(MONTH_UNCERTAIN_INPUT),
            compareChartTuHoaPlacementsAcrossProfiles(MONTH_UNCERTAIN_INPUT),
            analyzeLaiNhanFlyingGeometryAcrossProfiles(MONTH_UNCERTAIN_INPUT),
            evaluateWave12CrossSchoolTuHoaSuite(MONTH_UNCERTAIN_INPUT),
            verifyTuHoaPhiTinhCrossSchoolMatrix(MONTH_UNCERTAIN_INPUT),
            evaluateDaiVanAndTrangSinhProfile(MONTH_UNCERTAIN_INPUT),
            evaluateTieuVanAndLuuTinhOverlay(MONTH_UNCERTAIN_INPUT, COMPUTED_VIEW_DATE),
            evaluateTrungChauThreePlateOverlay(MONTH_UNCERTAIN_INPUT, COMPUTED_VIEW_DATE),
            evaluateTieuVanAndLuuTinhOverlay(computedNatal1962, { year: 1967, month: 7, day: 7 }),
            evaluateTrungChauThreePlateOverlay(computedNatal1962, { year: 1967, month: 7, day: 7 }),
        ]) {
            assert.equal(birthPtRes.ok, false);
            assert.equal(birthPtRes.status, 'UNRESOLVED');
            assert.equal(birthPtRes.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.deepEqual(datedEventProblems(birthPtRes), []);
        }
    });

    it('3. year-level BOUNDARY_UNCERTAIN (2117-02-01 + all b3LunarYearUncertainDates) emits LUNAR_YEAR_BOUNDARY_UNCERTAIN while preserving synthetic & COMPUTED compatibility', () => {
        const yearDates = b3LunarYearUncertainDates();
        assert.equal(yearDates.length >= 1, true);
        assert.equal(isB3LunarYearUncertain(YEAR_UNCERTAIN_INPUT), true);

        const yearChart = castLocalChart(YEAR_UNCERTAIN_INPUT).normalizedChart;
        assert.equal(identifyChartOrbit(yearChart).reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
        assert.equal(evaluateTrungChauVcdVirtualLayer(yearChart, 'menh').errorCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

        const w12Year = evaluateWave12Formation(yearChart, 'WF12-01');
        assert.equal(w12Year.state, 'UNRESOLVED');
        assert.equal(w12Year.reasonCodes[0], 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
        assert.equal(w12Year.reasonCodes.includes('CALENDAR_CERTAINTY_NOT_COMPUTED'), true);

        const prepYear = prepareFormationChartV3Ext({ chart: yearChart, provenance: { kind: 'ENGINE_CAST' } });
        assert.equal(
            evaluateSoleMajorLeaf({ op: 'sole_major', target: 'menh', starId: 'tu_vi' }, prepYear.handle).reasonCode,
            'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
        );
        assert.equal(
            evaluateFormationV3Ext(TRUSTED_FORMATION_DEFINITIONS[0].definitionId, prepYear.handle).reasonCodes[0],
            'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
        );

        const graphYear = buildPhiHoaGraph(yearChart, {
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });
        assert.equal(graphYear.status, 'UNRESOLVED');
        assert.equal(graphYear.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
        assert.equal(detectPhiHoaStructuralPatterns(graphYear).status, 'UNRESOLVED');
        assert.equal(detectPhiHoaStructuralPatterns(graphYear).reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
        assert.equal(evaluateWave12CrossSchoolTuHoaSuite(YEAR_UNCERTAIN_INPUT).reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

        for (const iso of yearDates) {
            const [y, m, d] = iso.split('-').map(Number);
            const birth = { year: y, month: m, day: d, hour: 12, gender: 1 };
            const chart = castLocalChart(birth).normalizedChart;
            assert.equal(evaluateAllWave12Formations(chart).ok, false);
            assert.equal(evaluateAllWave12Formations(chart).reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
            assert.equal(evaluateWave12CrossSchoolTuHoaSuite(birth).reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
        }

        // Synthetic in-memory chart without { year, month, day } stays compatible
        const synthChart = structuredClone(castLocalChart(COMPUTED_WITNESS_INPUT).normalizedChart);
        delete synthChart.input;
        assert.equal(identifyChartOrbit(synthChart).ok, true);
        assert.equal(evaluateWave12Formation(synthChart, 'WF12-01', { schoolProfile: 'VUONG_DINH_CHI' }).state, 'THANH_CACH');
        assert.equal(resolvePalaceStemsAndLaiNhan(synthChart.lunar.canIndex, synthChart).ok, true);

        // Synthetic calendar flag without real uncertain civil date still honors LUNAR_YEAR_BOUNDARY_UNCERTAIN
        synthChart.calendar = { certainty: 'BOUNDARY_UNCERTAIN' };
        assert.equal(identifyChartOrbit(synthChart).reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
        assert.equal(resolvePalaceStemsAndLaiNhan(synthChart.lunar.canIndex, synthChart).reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

        // Non-plain chart.calendar values fail closed across Layer 2 & Layer 3
        for (const malformedCalendar of ['BOUNDARY_UNCERTAIN', ['COMPUTED'], 42]) {
            const badCalChart = structuredClone(castLocalChart(COMPUTED_WITNESS_INPUT).normalizedChart);
            delete badCalChart.input;
            badCalChart.calendar = malformedCalendar;
            assert.equal(identifyChartOrbit(badCalChart).ok, false);
            assert.equal(identifyChartOrbit(badCalChart).reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(evaluateWave12Formation(badCalChart, 'WF12-01').state, 'UNRESOLVED');
            assert.equal(evaluateWave12Formation(badCalChart, 'WF12-01').reasonCodes[0], 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            const badPrep = prepareFormationChartV3Ext({ chart: badCalChart, provenance: { kind: 'ENGINE_CAST' } });
            assert.equal(
                evaluateSoleMajorLeaf({ op: 'sole_major', target: 'menh', starId: 'tu_vi' }, badPrep.handle).reasonCode,
                'CALENDAR_CERTAINTY_NOT_COMPUTED',
            );
            assert.equal(
                buildPhiHoaGraph(badCalChart, {
                    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                    tuHoaProfileId: 'RUNTIME_ENGINE',
                }).reasonCode,
                'CALENDAR_CERTAINTY_NOT_COMPUTED',
            );
            assert.equal(compareChartTuHoaPlacementsAcrossProfiles(badCalChart).reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(verifyTuHoaPhiTinhCrossSchoolMatrix(badCalChart).reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(lookupSixtyStarSystem(badCalChart, 1), null);
        }

        // Hostile throwing own getters & Proxies on chart.input / chart.calendar fail closed without throwing
        const hostileChart = structuredClone(castLocalChart(COMPUTED_WITNESS_INPUT).normalizedChart);
        Object.defineProperty(hostileChart.input, 'year', {
            enumerable: true,
            get() {
                throw new Error('HOSTILE_YEAR_GETTER');
            },
        });
        assert.equal(evaluateWave12Formation(hostileChart, 'WF12-01').state, 'UNRESOLVED');
        assert.equal(
            buildPhiHoaGraph(hostileChart, {
                mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                tuHoaProfileId: 'RUNTIME_ENGINE',
            }).ok,
            false,
        );
        const probeGates = createSpecProbeGates({
            d1BrightnessActive: true,
            d3TuHoaActive: true,
            sp01MarkerActive: true,
            d7TemporalAdopted: true,
        });
        const proxyCalChart = structuredClone(castLocalChart(COMPUTED_WITNESS_INPUT).normalizedChart);
        delete proxyCalChart.input;
        proxyCalChart.calendar = new Proxy(
            { certainty: 'COMPUTED' },
            {
                get() {
                    throw new Error('HOSTILE_PROXY_TRAP');
                },
            },
        );
        const gatedProxyRes = evaluateTuHoaOnStarLeaf(
            { op: 'tu_hoa_on_star', target: 'menh', huaId: 'hoa_loc', sourceStarId: null },
            { chart: proxyCalChart, provenance: { kind: 'ENGINE_CAST' }, known: () => true, markersKnown: true },
            {},
            probeGates,
        );
        assert.equal(gatedProxyRes.status, 'UNRESOLVED');

        // COMPUTED chart.calendar block preserves exact chartDigest and reportSha256 parity
        const cleanComputedChart = castLocalChart(COMPUTED_WITNESS_INPUT).normalizedChart;
        const calendarAnnotatedComputedChart = structuredClone(cleanComputedChart);
        calendarAnnotatedComputedChart.calendar = structuredClone(convertB3(COMPUTED_WITNESS_INPUT).calendar);
        const cmpWithoutCal = compareChartTuHoaPlacementsAcrossProfiles(cleanComputedChart);
        const cmpWithCal = compareChartTuHoaPlacementsAcrossProfiles(calendarAnnotatedComputedChart);
        assert.equal(cmpWithoutCal.ok, true);
        assert.equal(cmpWithCal.ok, true);
        assert.equal(cmpWithCal.chartDigest, cmpWithoutCal.chartDigest);
        assert.equal(cmpWithCal.reportSha256, cmpWithoutCal.reportSha256);
        assert.equal(verifyTuHoaPhiTinhCrossSchoolMatrix(calendarAnnotatedComputedChart).ok, true);

        // Zero bridgeDigest drift across all 7 Wave-12 M6/M7 cohort charts
        assert.equal(DEFAULT_WAVE12_AUDIT_COHORT.length, 7);
        for (const cohortEntry of DEFAULT_WAVE12_AUDIT_COHORT) {
            assert.equal(convertB3(cohortEntry.input).calendar.certainty, 'COMPUTED');
            const bridgeA = buildM6EvidenceBridgeSync(cohortEntry.input);
            const bridgeB = buildM6EvidenceBridgeSync(cohortEntry.input);
            assert.equal(bridgeA.ok, true);
            assert.equal(bridgeA.bridgeDigest, bridgeB.bridgeDigest);
            assert.equal(typeof bridgeA.bridgeDigest, 'string');
            assert.equal(bridgeA.bridgeDigest.length, 64);
        }
    });

    it('4. Anti 2 PRs #917/#918 empirical audit keeps 48/63 encoded formations honestly with 57 verified ENGINE_CAST witnesses', () => {
        const anti2Files = [
            'docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/source-rights-authentication-closure.v1.json',
            'docs/engineering/release-preparation/supporting-wave14-rights-and-tier1-closure/tier1-28-independent-evidence-closure.v1.json',
            'docs/engineering/release-preparation/supporting-wave14-remediation-and-queue/wave13-25-cell-remediation-and-enriched-witnesses.v1.json',
            'docs/engineering/release-preparation/supporting-wave14-remediation-and-queue/supporting-241-cell-release-readiness-queue.v1.json',
        ];
        for (const relPath of anti2Files) {
            const abs = resolve(REPO_ROOT, relPath);
            assert.equal(existsSync(abs), true, `Missing merged Anti 2 file: ${relPath}`);
            const text = readFileSync(abs, 'utf8');
            assert.equal(/\bcombo_\d{2}\b/u.test(text), false, `Unexpected combo_* span in ${relPath}`);
        }

        assert.equal(FORMATION_DEFINITIONS_V1.length, 7);
        assert.equal(FORMATION_CONFLICT_VARIANTS_V1.length, 18);
        assert.equal(TRUSTED_FORMATION_DEFINITIONS.length, 46);
        assert.equal(WAVE12_FORMATION_IDS.length, 12);
        assert.equal(UNENCODED_15_COMBO_IDS.length, 15);

        const cov = computeWave12LiveCoverageSnapshot();
        assert.equal(cov.wave12PrivateExtension.overlapWithTrustedFormationsV3Count, 0);
        assert.equal(cov.wave12PrivateExtension.combinedPrivatePlusV3UniqueCombinations, 48);

        const encodedSet = new Set([
            ...TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId),
            ...WAVE12_FORMATION_CATALOG.map((d) => d.combinationId),
        ]);
        assert.equal(encodedSet.size, 48);
        for (const unencodedId of UNENCODED_15_COMBO_IDS) {
            assert.equal(encodedSet.has(unencodedId), false);
        }

        const digests = verifyWave12SourceAndDefinitionDigests();
        assert.equal(digests.ok, true);
        assert.equal(digests.verifiedDefinitionsCount, 12);
        assert.equal(digests.verifiedSourceAnchorsCount, 24);

        const geom = verifyWave12GeometricInvariants();
        assert.equal(geom.ok, true);
        assert.equal(geom.orbitFacts.length, 12);
        assert.equal(verifyAll60StarSystemsCatalogAndOrbits().ok, true);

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
        const allWitnesses = [
            ...(w12Pkg.witnesses ?? []),
            ...(w14Pkg.witnessMatrix?.wave14HardeningWitnesses ?? []),
        ];
        assert.equal(allWitnesses.length, 57);
        for (const w of allWitnesses) {
            assert.equal(convertB3(w.birth).calendar.certainty, 'COMPUTED');
            const chart = castLocalChart(w.birth).normalizedChart;
            const res = evaluateWave12Formation(chart, w.formationKey, {
                schoolProfile: w.schoolProfile,
                ...(w.targetAnchor && w.targetAnchor !== 'menh' ? { targetAnchor: w.targetAnchor } : {}),
            });
            assert.equal(res.state, w.actualState, `Witness ${w.witnessId} drifted`);
            assert.equal(res.publication, 'WITHHELD');
            assert.equal(res.interpretationAllowed, false);
        }
    });

    it('5. verifies 10-stem cross-school Tứ Hóa matrix, all 120 Lai Nhân Cung states, and malformed/spoofed profile rejection', () => {
        assert.equal(profilePinsProblem(), null);
        assert.equal(verifyRuntimeEngineProfile().ok, true);
        assert.equal(TU_HOA_PROFILE_IDS.length, 5);
        assert.equal(TU_HOA_SLOTS.length, 4);
        assert.equal(ALL_CROSS_SCHOOL_PROFILE_IDS.length, 10);

        const matrix = inspectCrossSchoolTuHoaStemMatrix();
        assert.equal(matrix.ok, true);
        assert.deepEqual(matrix.consensusStemsAllProfiles, ['Giáp', 'Ất', 'Bính', 'Đinh', 'Kỷ']);
        assert.deepEqual(matrix.disputedStemsB3D3, ['Canh', 'Tân', 'Nhâm']);
        assert.deepEqual(matrix.disputedStemsExtendedAll, ['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý']);
        assert.equal(matrix.winnerProfileId, null);
        assert.equal(matrix.decisionOutcome, 'AI_NO_DECISION');

        const partialRows = EXTENDED_TU_HOA_PROFILES['bac-phai-kham-thien-attested-partial'].rows;
        let attested = 0;
        let unresolved = 0;
        for (const stem of TU_HOA_STEMS) {
            for (const cell of partialRows[stem]) {
                if (cell === 'UNRESOLVED_OR_GATED') unresolved += 1;
                else attested += 1;
            }
        }
        assert.equal(attested, 21);
        assert.equal(unresolved, 19);

        const candidateProfiles = ALL_CROSS_SCHOOL_PROFILE_IDS.map((pid) => {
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
        const cleanAudit = auditConflictingTuHoaProfileDefinitions(candidateProfiles);
        assert.equal(cleanAudit.ok, true);
        assert.equal(cleanAudit.winnerProfileId, null);
        assert.equal(cleanAudit.decisionOutcome, 'AI_NO_DECISION');
        assert.deepEqual(cleanAudit.counts, {
            candidateProfiles: 10,
            totalCells: 40,
            agreedCells: 17,
            disputedCells: 6,
            unresolvedCells: 17,
        });

        // Case-tampered pinned profile & exact tampered pinned profile
        const caseTampered = structuredClone(candidateProfiles);
        caseTampered[0] = { ...caseTampered[0], profileId: 'runtime_engine', status: 'EXTENDED_RESEARCH_PROFILE_NOT_ADOPTED' };
        assert.equal(auditConflictingTuHoaProfileDefinitions(caseTampered).reasonCode, 'B3_PINNED_PROFILE_TAMPERED');

        const rowTampered = structuredClone(candidateProfiles);
        const mutatedGiapRows = { ...rowTampered[0].rows, Giáp: ['vu_khuc', 'pha_quan', 'liem_trinh', 'thai_duong'] };
        rowTampered[0] = {
            ...rowTampered[0],
            rows: mutatedGiapRows,
        };
        assert.equal(auditConflictingTuHoaProfileDefinitions(rowTampered).reasonCode, 'CONTENT_SHA256_MISMATCH');

        const forgedHashTampered = structuredClone(candidateProfiles);
        forgedHashTampered[0] = {
            ...forgedHashTampered[0],
            rows: mutatedGiapRows,
            contentSha256: createHash('sha256')
                .update(JSON.stringify(TU_HOA_STEMS.map((stem) => [stem, mutatedGiapRows[stem]])), 'utf8')
                .digest('hex'),
        };
        assert.equal(auditConflictingTuHoaProfileDefinitions(forgedHashTampered).reasonCode, 'B3_PINNED_PROFILE_TAMPERED');

        // Duplicate carrier in stem row
        const dupCarrier = structuredClone(candidateProfiles);
        dupCarrier[5] = {
            ...dupCarrier[5],
            rows: { ...dupCarrier[5].rows, Giáp: ['liem_trinh', 'liem_trinh', 'vu_khuc', 'thai_duong'] },
        };
        assert.equal(auditConflictingTuHoaProfileDefinitions(dupCarrier).reasonCode, 'DUPLICATE_CARRIER_IN_STEM_ROW');

        // Incomplete subsets & authority spoofing
        assert.equal(
            inspectCrossSchoolTuHoaStemMatrix(0, { profileIds: [...B3_PINNED_PROFILE_IDS] }).reasonCode,
            'INCOMPLETE_CROSS_SCHOOL_PROFILE_SET',
        );
        assert.equal(
            inspectCrossSchoolTuHoaStemMatrix(0, {
                profileIds: COMPLETE_CROSS_SCHOOL_PROFILE_IDS.filter((id) => id !== 'RUNTIME_ENGINE'),
            }).reasonCode,
            'MISSING_PINNED_D3_PROFILE',
        );
        assert.equal(
            auditConflictingTuHoaProfileDefinitions(candidateProfiles, { preferredProfileId: 'RUNTIME_ENGINE' }).reasonCode,
            'AUTHORITY_SPOOFING_FORBIDDEN',
        );
        assert.equal(
            auditConflictingTuHoaProfileDefinitions(candidateProfiles, { sourceAuthentication: 'AUTHENTICATED' }).reasonCode,
            'AUTHORITY_SPOOFING_FORBIDDEN',
        );

        // Exhaustive 120 Lai Nhân Cung states
        const lai120 = enumerateAll120LaiNhanStates();
        assert.equal(Array.isArray(lai120), true);
        assert.equal(lai120.length, 120);
        assert.equal(lai120.every((s) => s.ok === true), true);
        assert.equal(lai120.every((s) => s.laiNhanBranchId >= 3 && s.laiNhanBranchId <= 12), true);
        const tanStates = lai120.filter((s) => s.birthYearStemName === 'Tân');
        const nhamStates = lai120.filter((s) => s.birthYearStemName === 'Nhâm');
        assert.equal(tanStates.length, 12);
        assert.equal(nhamStates.length, 12);
        assert.equal(
            tanStates.every((s) => JSON.stringify(s.naive12BranchHits) === '[2,4]' && s.laiNhanBranchId === 4),
            true,
        );
        assert.equal(
            nhamStates.every((s) => JSON.stringify(s.naive12BranchHits) === '[1,3]' && s.laiNhanBranchId === 3),
            true,
        );
        assert.equal(lai120.filter((s) => s.cucPolarity === 'NOI_CUC').length, 60);
        assert.equal(lai120.filter((s) => s.cucPolarity === 'NGOAI_CUC').length, 60);
        assert.equal(lai120.filter((s) => s.isTuChinhVi === true).length, 40);
    });

    it('6. enforces natal-vs-temporal locks, inactive D-2/D-4/D-5/D-7, zero backend/src exposure, and LF-only file hygiene', () => {
        const activeIds = defaultV3Release.activeDecisionIds();
        assert.equal(Array.isArray(activeIds), true);
        for (const id of activeIds) {
            assert.equal(id.startsWith('MDC-D2/'), false);
            assert.equal(id.startsWith('MDC-D4/'), false);
            assert.equal(id.startsWith('D4-SYNTHESIS-METHOD/'), false);
            assert.equal(id.startsWith('MDC-D5/'), false);
            assert.equal(id.startsWith('MDC-D7/'), false);
        }

        assert.equal(D7_WAVE2_BOUNDARY_LOCKS.status, 'INERT_NOT_ADOPTED');
        const lockAudit = evaluateNatalVsTemporalBoundaryLock();
        assert.equal(lockAudit.ok, true);
        assert.equal(lockAudit.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
        assert.equal(lockAudit.runtimeActivated, false);
        assert.equal(lockAudit.d3Boundary.refusalReasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');

        for (const layer of NON_NATAL_BLOCKED_LAYERS) {
            const guard = evaluateNatalVsTemporalBoundaryLock({ requestedLayer: layer });
            assert.equal(guard.ok, false);
            assert.equal(guard.reasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');
        }

        const spoofTemp = validateTemporalPhiTinhAuthority({
            d7Adopted: true,
            activateTemporal: true,
            runtimeActivated: true,
            approved: true,
        });
        assert.equal(spoofTemp.spoofingAttemptDetected, true);
        assert.equal(spoofTemp.runtimeActivated, false);
        assert.equal(spoofTemp.d7Adopted, false);

        // Zero public -> private import leaks across backend/src/** and frontend/src/**
        const publicFiles = [
            ...walkJsAndMjsFiles(resolve(REPO_ROOT, 'backend/src')),
            ...walkJsAndMjsFiles(resolve(REPO_ROOT, 'frontend/src')),
        ];
        assert.equal(publicFiles.length > 50, true);
        for (const f of publicFiles) {
            const content = readFileSync(f, 'utf8');
            assert.equal(
                /(?:private\/(?:trungChau60|formationsV3Ext|phiTinh|integrationHub|vcdStars|tuHoa)|research-wave1[2345])/u.test(content),
                false,
                `Public file leaks private research reference: ${f}`,
            );
        }

        // LF-only and zero trailing whitespace on all Wave-15 owned files
        for (const rel of WAVE15_OWNED_RELATIVE_FILES) {
            const abs = resolve(REPO_ROOT, rel);
            assert.equal(existsSync(abs), true, `Missing owned Wave-15 file: ${rel}`);
            const text = readFileSync(abs, 'utf8');
            assert.equal(text.includes('\r'), false, `CRLF found in ${rel}`);
            const lines = text.split('\n');
            lines.forEach((line, idx) => {
                assert.equal(/[ \t]+$/u.test(line), false, `Trailing whitespace in ${rel}:${idx + 1}`);
            });
        }
    });

    it('7. adversarial review regressions F1-F7: TPB catalog errors, EXT-01 Than calendar/getter guard, non-plain prototypes, raw one_per_palace, graph status strictness, non-plain chart.input, and temporal viewDate authority', () => {
        const monthChart = castLocalChart(MONTH_UNCERTAIN_INPUT).normalizedChart;
        const yearChart = castLocalChart(YEAR_UNCERTAIN_INPUT).normalizedChart;
        const computedChart = castLocalChart(COMPUTED_WITNESS_INPUT).normalizedChart;

        // F1: non-vacuous evaluateCatalogThanhPhaBienV3Ext assertions on both month and year uncertain handles
        const prepMonth = prepareFormationChartV3Ext({ chart: monthChart, provenance: { kind: 'ENGINE_CAST' } });
        const prepYear = prepareFormationChartV3Ext({ chart: yearChart, provenance: { kind: 'ENGINE_CAST' } });
        const tpbCatMonth = evaluateCatalogThanhPhaBienV3Ext(prepMonth.handle);
        assert.equal(tpbCatMonth.valid, false);
        assert.equal(tpbCatMonth.status, 'NOT_EVALUABLE');
        assert.equal(tpbCatMonth.results.length, 0);
        assert.equal(tpbCatMonth.errors?.[0]?.code, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

        const tpbCatYear = evaluateCatalogThanhPhaBienV3Ext(prepYear.handle);
        assert.equal(tpbCatYear.valid, false);
        assert.equal(tpbCatYear.status, 'NOT_EVALUABLE');
        assert.equal(tpbCatYear.results.length, 0);
        assert.equal(tpbCatYear.errors?.[0]?.code, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

        // F2: verifyExt01ThanAnchorIntegration fails closed on 1967-07-07 & 2117-02-01 and never invokes nested getters
        const ext01Month = verifyExt01ThanAnchorIntegration(monthChart);
        assert.equal(ext01Month.valid, false);
        assert.equal(ext01Month.status, 'UNRESOLVED');
        assert.equal(ext01Month.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

        const ext01Year = verifyExt01ThanAnchorIntegration(yearChart);
        assert.equal(ext01Year.valid, false);
        assert.equal(ext01Year.status, 'UNRESOLVED');
        assert.equal(ext01Year.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

        let nestedGetterCalls = 0;
        const nestedGetterChart = structuredClone(computedChart);
        Object.defineProperty(nestedGetterChart.input, 'year', {
            enumerable: true,
            get() {
                nestedGetterCalls += 1;
                throw new Error('NESTED_INPUT_GETTER_MUST_NOT_RUN');
            },
        });
        const ext01Hostile = verifyExt01ThanAnchorIntegration(nestedGetterChart);
        assert.equal(ext01Hostile.valid, false);
        assert.equal(ext01Hostile.status, 'NOT_EVALUABLE');
        assert.equal(ext01Hostile.reasonCode, 'CHART_INVALID');
        assert.equal(nestedGetterCalls, 0);

        // F3: non-plain prototype instances (Date, Map, Set, class instance) on chart.calendar and chart.input fail closed
        const probeGates = createSpecProbeGates({
            d1BrightnessActive: true,
            d3TuHoaActive: true,
            sp01MarkerActive: true,
            d7TemporalAdopted: true,
        });
        class CustomCalendarBox {}
        for (const nonPlainObj of [new Date(0), new Map(), new Set(), new CustomCalendarBox()]) {
            const cCal = structuredClone(computedChart);
            delete cCal.input;
            cCal.calendar = nonPlainObj;
            const resCal = evaluateTuHoaOnStarLeaf(
                { op: 'tu_hoa_on_star', target: 'menh', huaId: 'hoa_loc', sourceStarId: null },
                { chart: cCal, provenance: { kind: 'ENGINE_CAST' }, known: () => true, markersKnown: true },
                {},
                probeGates,
            );
            assert.equal(resCal.status, 'UNRESOLVED');
            assert.equal(resCal.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

            const cInp = structuredClone(computedChart);
            cInp.input = nonPlainObj;
            const resInp = evaluateTuHoaOnStarLeaf(
                { op: 'tu_hoa_on_star', target: 'menh', huaId: 'hoa_loc', sourceStarId: null },
                { chart: cInp, provenance: { kind: 'ENGINE_CAST' }, known: () => true, markersKnown: true },
                {},
                probeGates,
            );
            assert.equal(resInp.status, 'UNRESOLVED');
            assert.equal(resInp.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
        }

        // F4: raw evaluateOnePerPalaceLeaf without provenance fails closed on 1967-07-07 and 2117-02-01 instead of NO_MATCH
        const oppLeaf = { op: 'one_per_palace', palaces: ['menh', 'menh'], starIds: ['tu_vi', 'thien_phu'] };
        const rawOppMonth = evaluateOnePerPalaceLeaf(oppLeaf, monthChart);
        assert.equal(rawOppMonth.status, 'UNRESOLVED');
        assert.equal(rawOppMonth.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

        const rawOppYear = evaluateOnePerPalaceLeaf(oppLeaf, yearChart);
        assert.equal(rawOppYear.status, 'UNRESOLVED');
        assert.equal(rawOppYear.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

        // F5: detectPhiHoaStructuralPatterns strict UNRESOLVED graph validation
        const omittedOkUnresolved = detectPhiHoaStructuralPatterns({ status: 'UNRESOLVED', edges: [] });
        assert.equal(omittedOkUnresolved.ok, false);
        assert.equal(omittedOkUnresolved.status, 'BLOCKED');
        assert.equal(omittedOkUnresolved.reasonCode, 'INVALID_PHI_HOA_GRAPH');

        const missingReasonUnresolved = detectPhiHoaStructuralPatterns({ ok: false, status: 'UNRESOLVED', edges: [] });
        assert.equal(missingReasonUnresolved.ok, false);
        assert.equal(missingReasonUnresolved.status, 'BLOCKED');
        assert.equal(missingReasonUnresolved.reasonCode, 'INVALID_PHI_HOA_GRAPH');

        const nonEmptyUnresolved = detectPhiHoaStructuralPatterns({
            ok: false,
            status: 'UNRESOLVED',
            reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
            edges: [{ sourceBranchId: 1, hoaType: 'LOC', edgeStatus: 'UNRESOLVED' }],
        });
        assert.equal(nonEmptyUnresolved.ok, false);
        assert.equal(nonEmptyUnresolved.status, 'BLOCKED');
        assert.equal(nonEmptyUnresolved.reasonCode, 'INVALID_PHI_HOA_GRAPH');

        // F6: non-plain JSON chart.input ('1967-07-07', [], 42) fails closed across all 9 trungChau60 & phiTinh modules
        for (const badInput of ['1967-07-07', ['1967-07-07'], 42]) {
            const badInpChart = structuredClone(computedChart);
            badInpChart.input = badInput;

            assert.equal(evaluateWave12Formation(badInpChart, 'WF12-01').state, 'UNRESOLVED');
            assert.equal(evaluateWave12Formation(badInpChart, 'WF12-01').reasonCodes[0], 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(
                evaluateTrungChauFormationState(badInpChart, 'menh', { variant: 'VUONG_DINH_CHI' }).reasonCodes[0],
                'CALENDAR_CERTAINTY_NOT_COMPUTED',
            );
            assert.equal(identifyChartOrbit(badInpChart).reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(evaluateTrungChauVcdVirtualLayer(badInpChart, 'menh').errorCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(inspectCrossSchoolTuHoaStemMatrix(badInpChart).reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(compareChartTuHoaPlacementsAcrossProfiles(badInpChart).reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(resolvePalaceStems(badInpChart.lunar.canIndex, badInpChart).reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(
                buildPhiHoaGraph(badInpChart, {
                    mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
                    tuHoaProfileId: 'RUNTIME_ENGINE',
                }).reasonCode,
                'CALENDAR_CERTAINTY_NOT_COMPUTED',
            );
            assert.equal(verifyTuHoaPhiTinhCrossSchoolMatrix(badInpChart).reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');
            assert.equal(lookupSixtyStarSystem(badInpChart, 1), null);
        }

        // F7: natalCalendarCertainty dynamic propagation & validateTemporalPhiTinhAuthority viewDate uncertainty guard
        const dvMonth = evaluateDaiVanAndTrangSinhProfile(MONTH_UNCERTAIN_INPUT);
        assert.equal(dvMonth.natalCalendarCertainty, 'BOUNDARY_UNCERTAIN');

        const authViewMonth = validateTemporalPhiTinhAuthority({
            input: { year: 1962, month: 6, day: 15, hour: 8, gender: 1 },
            viewDate: { year: 1967, month: 7, day: 7 },
        });
        assert.equal(authViewMonth.ok, false);
        assert.equal(authViewMonth.status, 'UNRESOLVED');
        assert.equal(authViewMonth.reasonCode, 'CALENDAR_CERTAINTY_NOT_COMPUTED');

        const authViewYear = validateTemporalPhiTinhAuthority({
            input: COMPUTED_WITNESS_INPUT,
            viewDate: { year: 2117, month: 2, day: 1 },
        });
        assert.equal(authViewYear.ok, false);
        assert.equal(authViewYear.status, 'UNRESOLVED');
        assert.equal(authViewYear.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

        // F8: cyclic { handle: self } and deep { handle: ... } chains fail closed cleanly in evaluateOnePerPalaceLeaf without RangeError
        const cyclicHandle = {};
        cyclicHandle.handle = cyclicHandle;
        const cyclicOppRes = evaluateOnePerPalaceLeaf(oppLeaf, cyclicHandle);
        assert.equal(cyclicOppRes.status, 'UNRESOLVED');
        assert.equal(cyclicOppRes.reasonCode, 'CIRCULAR_INPUT');

        let deepHandle = { chart: monthChart };
        for (let i = 0; i < 12; i += 1) {
            deepHandle = { handle: deepHandle };
        }
        const deepOppRes = evaluateOnePerPalaceLeaf(oppLeaf, deepHandle);
        assert.equal(deepOppRes.status, 'UNRESOLVED');

        // F9: valid non-cyclic DAG chart sharing a frozen sub-object reference succeeds in verifyExt01ThanAnchorIntegration, while true cycles fail closed
        const sharedDagChart = structuredClone(computedChart);
        const sharedSubMeta = Object.freeze({ tag: 'shared-non-cyclic-sub-object' });
        sharedDagChart.palaces[0].sharedMeta = sharedSubMeta;
        sharedDagChart.palaces[1].sharedMeta = sharedSubMeta;
        const dagThanRes = verifyExt01ThanAnchorIntegration(sharedDagChart);
        assert.equal(dagThanRes.valid, true);

        const cyclicChart = structuredClone(computedChart);
        cyclicChart.self = cyclicChart;
        const cyclicThanRes = verifyExt01ThanAnchorIntegration(cyclicChart);
        assert.equal(cyclicThanRes.valid, false);
        assert.equal(cyclicThanRes.status, 'NOT_EVALUABLE');
        assert.equal(cyclicThanRes.reasonCode, 'CHART_INVALID');
    });
});
