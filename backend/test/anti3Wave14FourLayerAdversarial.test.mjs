// Anti 3 Wave 14 (Workstream D) — Four-Layer Integration & Golden-Chart Adversarial QA Suite.
// Reuses existing golden fixtures (goldenChartCorpus, DEFAULT_WAVE12_AUDIT_COHORT, FD-P3-28, and PRs #893-#898
// boundary witnesses) with zero redundant test corpus generation to verify Layers 1-4 end-to-end:
//   - Layer 1: Natal chart geometry, 12 palaces, 14 major stars, Menh/Than/Cuc, late-Ti (23:00-23:59),
//              leap-month days 1-14 vs 15-30, pre-Tet lunar year boundary, UTC+7 vs UTC+8, missing birth time.
//   - Layer 2: formationsV3 + wave12FormationsExt + starSystemsGeometry + formationStatesAndVariants.
//   - Layer 3: tuHoaProfiles + crossSchoolTuHoaMatrixExt + palaceStemsAndLaiNhan + flyingAndGraph + temporalAndThreePlate.
//   - Layer 4: wholeChartPipeline + m6EvidenceBridge + temporalPilot + live public HTTP server (createApp()).
// Assertions target core structural & governance invariants so the suite remains 100% compatible with
// both origin/main and additive Wave 14 enrichments across Workstreams A, B, and C.

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import os from 'node:os';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { createApp } from '../src/app.js';
import {
    b3LunarYearUncertainDates,
    convertB3,
    isB3LunarYearUncertain,
} from '../src/calendar/b3Calendar.js';
import { convertWithProfile } from '../src/calendar/calendarProfiles.js';
import { validateChartInput } from '../src/engine/chartInput.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { branchIndexRelations } from '../src/engine/palaceRelation.js';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';
import { calculateTuVi, resolveAnSaoMonth } from '../src/engine/tuviRules.mjs';
import { buildReleasedSynthesis } from '../src/interpretation/releasedSynthesis.js';
import { VN_EDITORIAL_RECOMMENDATION } from '../src/knowledge/editorial/vnEditorialRecommendation.js';
import { D7_WAVE2_BOUNDARY_LOCKS } from '../src/knowledge/semantics/domainContracts/d7Temporal.js';
import { FORMATION_CONFLICT_VARIANTS_V1 } from '../src/knowledge/semantics/formationsV3/catalogV2.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import { FORMATION_DEFINITIONS_V1 } from '../src/knowledge/semantics/formationsV3/definitions.js';
import { evaluateFormationBatch } from '../src/knowledge/semantics/formationsV3/evaluate.js';
import {
    PILOT_CANDIDATE_ID,
    PILOT_DEFINITION_ID,
    PILOT_UNIT_ID,
    PILOT_WITNESS_SPECS,
    verifyP3PilotStructuralWitnesses,
} from '../src/knowledge/semantics/interpretationV3/p3FormationPilotReadiness.js';
import {
    castLocalChart,
    chartDigest,
} from '../src/knowledge/semantics/interpretationV3/preview/evaluate.js';
import { datedEventProblems } from '../src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import {
    TU_HOA_PROFILE_IDS,
    TU_HOA_SLOTS,
    TU_HOA_STEMS,
    tuHoaCarrier,
    verifyRuntimeEngineProfile,
} from '../src/knowledge/tuHoa/tuHoaProfiles.js';
import { tokenOf } from '../src/knowledge/v3Release/v3Content.js';
import { V3_COMMITTED_RELEASED_DIGESTS } from './fixtures/v3CommittedRelease.mjs';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { createFortuneTimeContext } from '../src/time/timeContext.js';

import {
    inspectFormationChartV3Ext,
    prepareFormationChartV3Ext,
} from '../private/formationsV3Ext/index.js';
import {
    GOLDEN_CORPUS_DIMENSIONS,
    GOLDEN_CORPUS_VERSION,
    evaluateGoldenCorpusEntry,
    getGoldenChartCorpus,
    verifyGoldenChartCorpus,
} from '../private/integrationHub/goldenChartCorpus.js';
import {
    buildM6EvidenceBridge,
    buildM6EvidenceBridgeSync,
    propagateUnknowns,
    verifyM6EnvelopeIsolation,
} from '../private/integrationHub/m6EvidenceBridge.js';
import { DEFAULT_WAVE12_AUDIT_COHORT } from '../private/integrationHub/m6m7ConsistencyAuditor.js';
import {
    evaluateTemporalPilotOnChart,
    runTemporalPilotVectorVerification,
} from '../private/integrationHub/temporalPilot.js';
import {
    evaluateFourLayerNormalizedChart,
    runFourLayerChartPipeline,
    verifyWholeChartPipelineCompleteness,
} from '../private/integrationHub/wholeChartPipeline.js';
import {
    ALL_CROSS_SCHOOL_PROFILE_IDS,
    STEM_VARIANT_CLASSIFICATION,
    analyzeLaiNhanFlyingGeometryAcrossProfiles,
    compareChartTuHoaPlacementsAcrossProfiles,
    evaluateNatalVsTemporalBoundaryLock,
    evaluateWave12CrossSchoolTuHoaSuite,
    inspectCrossSchoolTuHoaStemMatrix,
} from '../private/phiTinh/crossSchoolTuHoaMatrixExt.js';
import {
    PHI_TINH_MODES,
    analyzePhiHoaStructuralRelations,
    buildPhiHoaGraph,
    computeFlyingTransformation,
    detectPhiHoaStructuralPatterns,
    enumerateAll120LaiNhanStates,
    evaluateD3NatalGuardVector,
    evaluateDaiVanAndTrangSinhProfile,
    evaluateTieuVanAndLuuTinhOverlay,
    evaluateTrungChauThreePlateOverlay,
    identifyLaiNhanCung,
    resolvePalaceStems,
    validateTemporalPhiTinhAuthority,
} from '../private/phiTinh/index.js';
import {
    SIXTY_STAR_SYSTEM_IDS,
    TRUNG_CHAU_FORMATION_STATES,
    TWELVE_VCD_AXIS_IDS,
    compareAll12PalacesVcdVirtual,
    compareLucVuongVariantsOnChart,
    evaluateAll12PalaceStarSystems,
    evaluateTrungChauFormationState,
    getLucVuongDivergenceCatalog,
    identifyChartOrbit,
    identifyPalaceStarSystem,
    verifyAll60StarSystemsCatalogAndOrbits,
} from '../private/trungChau60/index.js';
import {
    WAVE12_FORMATION_IDS,
    WAVE12_SCHOOL_COMPARISON_PROFILES,
    evaluateAllWave12Formations,
    evaluateWave12Formation,
    verifyWave12GeometricInvariants,
    verifyWave12SourceAndDefinitionDigests,
} from '../private/trungChau60/wave12FormationsExt.js';

import {
    FORBIDDEN_PRIVATE_SCHEMA_PATTERNS,
    SUMMARY_PATH,
    SUMMARY_SCHEMA,
    runStaticImportGraphIsolationScan,
    scanNoScoringNettingOrCertainPrediction,
} from '../../docs/engineering/research-wave14/four-layer-golden-hardening/build-and-verify.mjs';
import { expectedOn } from './fixtures/b3Utc7References.mjs';
import {
    buildHostileJsPayloads,
    buildSpoofedAuthorityPayloads,
} from './helpers/anti3AdversarialPayloads.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '../..');
const V3_ARTIFACT_PATH = path.join(REPO_ROOT, 'backend', 'src', 'knowledge', 'v3Release', 'v3-release.v1.json');

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value).sort().map((k) => [k, canonicalSort(value[k])])
    );
}

function sha256Canonical(value) {
    return crypto
        .createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

function isRecursivelyFrozen(value, seen = new WeakSet()) {
    if (value === null || (typeof value !== 'object' && typeof value !== 'function')) {
        return true;
    }
    if (seen.has(value)) return true;
    seen.add(value);
    if (!Object.isFrozen(value)) return false;
    for (const key of Reflect.ownKeys(value)) {
        const desc = Object.getOwnPropertyDescriptor(value, key);
        if (desc && Object.hasOwn(desc, 'value')) {
            if (!isRecursivelyFrozen(desc.value, seen)) return false;
        }
    }
    return true;
}

function wrap12(x) {
    return (((x - 1) % 12) + 12) % 12 + 1;
}

// Independent Tu Vi / Thien Phu major-star ring offsets (matching calculationAudit.test.mjs oracle)
const TUVI_OFFSETS = Object.freeze({
    tu_vi: 0,
    thien_co: -1,
    thai_duong: -3,
    vu_khuc: -4,
    thien_dong: -5,
    liem_trinh: -8,
});
const PHU_OFFSETS = Object.freeze({
    thien_phu: 0,
    thai_am: 1,
    tham_lang: 2,
    cu_mon: 3,
    thien_tuong: 4,
    thien_luong: 5,
    that_sat: 6,
    pha_quan: 10,
});
const DAN_THAN_MIRROR = Object.freeze({
    3: 3, 9: 9, 2: 4, 4: 2, 1: 5, 5: 1, 12: 6, 6: 12, 11: 7, 7: 11, 10: 8, 8: 10,
});

function assertNatalLayer1Invariants(castResult, label) {
    const { lunarInfo, normalizedChart: chart } = castResult;
    assert.equal(chart.ok, true, `${label}: chart.ok`);
    assert.equal(chart.palaces.length, 12, `${label}: 12 palaces`);

    const branches = chart.palaces.map((p) => p.branchId).sort((a, b) => a - b);
    assert.deepEqual(branches, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], `${label}: bijective branches 1..12`);

    const functions = chart.palaces.map((p) => p.functionId).sort();
    assert.deepEqual(functions, [...PALACE_FUNCTION_ORDER].sort(), `${label}: bijective 12 functionIds`);

    // Independent Menh / Than / anSaoMonth formula parity
    const hb = hourBranchIndex(chart.input.hour);
    const expectedAnSaoMonth = resolveAnSaoMonth(lunarInfo.lunarMonth, lunarInfo.lunarDay, lunarInfo.isLeapMonth);
    assert.equal(chart.anSaoMonth, expectedAnSaoMonth, `${label}: anSaoMonth`);

    const expectedMenh = wrap12(3 + (expectedAnSaoMonth - 1) - (hb - 1));
    const expectedThan = wrap12(3 + (expectedAnSaoMonth - 1) + (hb - 1));
    assert.equal(Number(chart.menhPalaceId), expectedMenh, `${label}: menhPalaceId`);
    assert.equal(Number(chart.thanPalaceId), expectedThan, `${label}: thanPalaceId`);
    assert.deepEqual(chart.palaces.filter((p) => p.isMenh).map((p) => p.branchId), [expectedMenh], `${label}: single isMenh`);
    assert.deepEqual(chart.palaces.filter((p) => p.isThan).map((p) => p.branchId), [expectedThan], `${label}: single isThan`);
    assert.equal([2, 3, 4, 5, 6].includes(chart.cuc.number), true, `${label}: valid Cuc number`);

    // All 14 major stars placed uniquely and matching Tu Vi / Thien Phu ring offsets
    const majorPlacements = new Map();
    for (const palace of chart.palaces) {
        const majors = palace.stars.filter((s) => s.category === 'chinh_tinh');
        for (const m of majors) {
            assert.equal(majorPlacements.has(m.starId), false, `${label}: duplicate major star ${m.starId}`);
            majorPlacements.set(m.starId, palace.branchId);
        }
        const rel = branchIndexRelations(palace.branchId);
        assert.equal(Math.abs(rel.xungChieu - palace.branchId), 6, `${label}: opposite axis`);
    }
    assert.equal(majorPlacements.size, 14, `${label}: 14 distinct major stars`);

    const tuViBranch = majorPlacements.get('tu_vi');
    const expectedPhuBranch = DAN_THAN_MIRROR[tuViBranch];
    for (const [starId, off] of Object.entries(TUVI_OFFSETS)) {
        assert.equal(majorPlacements.get(starId), wrap12(tuViBranch + off), `${label}: ${starId} offset`);
    }
    for (const [starId, off] of Object.entries(PHU_OFFSETS)) {
        assert.equal(majorPlacements.get(starId), wrap12(expectedPhuBranch + off), `${label}: ${starId} offset`);
    }
}

// ============================================================================
// LAYER 1: NATAL CHART GEOMETRY, STAR PLACEMENT & BOUNDARY HARDENING
// ============================================================================

test('Layer 1.1: Reused goldenChartCorpus (DIM_01..DIM_03) satisfies 12-palace, 14-major-star, Menh/Than/Cuc, and stateless 2x run parity', () => {
    const corpus = getGoldenChartCorpus();
    assert.equal(corpus.schemaVersion, GOLDEN_CORPUS_VERSION);
    assert.ok(GOLDEN_CORPUS_DIMENSIONS.length >= 10);
    assert.ok(corpus.totalEntries >= 106);
    assert.ok(corpus.byDimension.DIM_01_ALL_12_MENH_BRANCHES.length >= 12);
    assert.ok(corpus.byDimension.DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS.length >= 12);
    assert.ok(corpus.byDimension.DIM_03_VCD_AND_BORROWING_VARIANTS.length >= 12);

    const targetEntries = [
        ...corpus.byDimension.DIM_01_ALL_12_MENH_BRANCHES,
        ...corpus.byDimension.DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS,
        ...corpus.byDimension.DIM_03_VCD_AND_BORROWING_VARIANTS,
    ];
    assert.ok(targetEntries.length >= 36);

    for (const entry of targetEntries) {
        const runA = castLocalChart(entry.birthInput);
        // Interleave a contrasting birth to prove statelessness
        const intervening = calculateTuVi(9, 12, 30, 12, 12, -1, true);
        intervening.boxes[1].majorStars.push('MUTATED_CALLER_STAR');
        const runB = castLocalChart(entry.birthInput);

        assertNatalLayer1Invariants(runA, entry.entryId);
        assert.equal(isDeepStrictEqual(runA, runB), true, `${entry.entryId}: exact parity across repeated runs`);
        assert.equal(chartDigest(runA.normalizedChart), chartDigest(runB.normalizedChart));
    }
});

test('Layer 1.2: Late-Ti (23:00-23:59 / ZI_BOUNDARY / keepSolarDate) and Pre-Tet / Lunar-Year boundaries (#893-#896)', () => {
    // 1. Late-Ti (23:00-23:59) vs early-Ti (00:00-00:59) vs Hoi (22:00) vs next solar day (#894, #896)
    assert.equal(DEFAULT_SCHOOL.tyHour, 'keepSolarDate');
    assert.equal(VN_EDITORIAL_RECOMMENDATION.calendar.tyHour.alternatives.includes('rollAt23'), true);
    assert.equal(VN_EDITORIAL_RECOMMENDATION.calendar.tyHour.alternatives.includes('hoiSameDate'), true);
    assert.equal(VN_EDITORIAL_RECOMMENDATION.appliedToCalculation, false);

    for (const iso of ['1992-11-03', '1985-04-04', '2023-04-05']) {
        const [year, month, day] = iso.split('-').map(Number);
        const h22 = castLocalChart({ year, month, day, hour: 22, gender: -1 });
        const h23 = castLocalChart({ year, month, day, hour: 23, gender: -1 });
        const h00 = castLocalChart({ year, month, day, hour: 0, gender: -1 });
        const nextDay00 = castLocalChart({ year, month, day: day + 1, hour: 0, gender: -1 });

        assertNatalLayer1Invariants(h22, `${iso} h22`);
        assertNatalLayer1Invariants(h23, `${iso} h23`);
        assertNatalLayer1Invariants(h00, `${iso} h00`);
        assertNatalLayer1Invariants(nextDay00, `${iso}+1d h00`);

        // B3 keepSolarDate: hour 23 and hour 0 on the same entered date share branch 1 (Ti) and identical tuviInfo
        assert.equal(hourBranchIndex(23), 1);
        assert.equal(hourBranchIndex(0), 1);
        assert.equal(hourBranchIndex(22), 12);
        assert.deepEqual(h23.lunarInfo, h00.lunarInfo, `${iso}: h23 keeps entered civil date lunarInfo`);
        assert.deepEqual(h23.tuviInfo, h00.tuviInfo, `${iso}: h23 and h00 share exact placement`);
        assert.notEqual(h23.normalizedChart.menhPalaceId, h22.normalizedChart.menhPalaceId, `${iso}: h23 != h22`);
        assert.notDeepEqual(h23.tuviInfo, nextDay00.tuviInfo, `${iso}: keepSolarDate differs from rollAt23 next day`);
    }

    // 2. Pre-Tet lunar year boundary vs Tet day vs Lap Xuan (#893, #894)
    const preTet65 = castLocalChart({ year: 1965, month: 1, day: 31, hour: 23, gender: 1 });
    const tet65 = castLocalChart({ year: 1965, month: 2, day: 1, hour: 0, gender: 1 });
    assert.deepEqual([preTet65.lunarInfo.lunarYear, preTet65.lunarInfo.lunarMonth, preTet65.lunarInfo.canName, preTet65.lunarInfo.chiName], [1964, 12, 'Giáp', 'Thìn']);
    assert.deepEqual([tet65.lunarInfo.lunarYear, tet65.lunarInfo.lunarMonth, tet65.lunarInfo.lunarDay, tet65.lunarInfo.canName, tet65.lunarInfo.chiName], [1965, 1, 1, 'Ất', 'Tị']);
    assertNatalLayer1Invariants(preTet65, '1965-01-31 pre-Tet');
    assertNatalLayer1Invariants(tet65, '1965-02-01 Tet');

    const preTet23 = castLocalChart({ year: 2023, month: 1, day: 21, hour: 8, gender: 1 });
    const tet23 = castLocalChart({ year: 2023, month: 1, day: 22, hour: 8, gender: 1 });
    const lapXuan23 = castLocalChart({ year: 2023, month: 2, day: 4, hour: 8, gender: 1 });
    assert.equal(preTet23.lunarInfo.lunarYear, 2022);
    assert.equal(tet23.lunarInfo.lunarYear, 2023);
    assert.equal(lapXuan23.lunarInfo.lunarYear, 2023);
    assert.equal(lapXuan23.lunarInfo.canIndex, tet23.lunarInfo.canIndex, 'Year stem shifts at Tet, not Lap Xuan');

    // 3. Lunar-year boundary uncertain dates (b3LunarYearUncertainDates)
    const uncertainYearDates = b3LunarYearUncertainDates();
    assert.ok(uncertainYearDates.length >= 1);
    for (const iso of uncertainYearDates.slice(0, 3)) {
        const [year, month, day] = iso.split('-').map(Number);
        assert.equal(isB3LunarYearUncertain({ year, month, day }), true, `${iso}: isB3LunarYearUncertain`);
        const conv = convertB3({ year, month, day });
        assert.equal(conv.ok, true);
        assert.equal(conv.calendar.certainty, 'BOUNDARY_UNCERTAIN', `${iso}: BOUNDARY_UNCERTAIN`);
    }
});

test('Layer 1.3: Leap-month days 1-14 vs 15-30 (1990-06-25 day 3 & 1990-07-10 day 18), UTC+7 vs UTC+8 parity/divergence, and missing/conflicting birth time', () => {
    // 1. Leap-month lunar dates: 1990-06-25 (leap month 5 day 3) vs 1990-07-06/07/08 (days 14/15/16) vs 1990-07-10 (day 18)
    const leap1990Day3 = castLocalChart({ year: 1990, month: 6, day: 25, hour: 12, gender: -1 });
    const leap1990Day14 = castLocalChart({ year: 1990, month: 7, day: 6, hour: 12, gender: 1 });
    const leap1990Day15 = castLocalChart({ year: 1990, month: 7, day: 7, hour: 12, gender: 1 });
    const leap1990Day18 = castLocalChart({ year: 1990, month: 7, day: 10, hour: 12, gender: -1 });

    assert.deepEqual(
        [leap1990Day3.lunarInfo.isLeapMonth, leap1990Day3.lunarInfo.lunarMonth, leap1990Day3.lunarInfo.lunarDay, leap1990Day3.normalizedChart.anSaoMonth],
        [true, 5, 3, 5]
    );
    assert.deepEqual(
        [leap1990Day14.lunarInfo.isLeapMonth, leap1990Day14.lunarInfo.lunarMonth, leap1990Day14.lunarInfo.lunarDay, leap1990Day14.normalizedChart.anSaoMonth],
        [true, 5, 14, 5]
    );
    assert.deepEqual(
        [leap1990Day15.lunarInfo.isLeapMonth, leap1990Day15.lunarInfo.lunarMonth, leap1990Day15.lunarInfo.lunarDay, leap1990Day15.normalizedChart.anSaoMonth],
        [true, 5, 15, 6]
    );
    assert.deepEqual(
        [leap1990Day18.lunarInfo.isLeapMonth, leap1990Day18.lunarInfo.lunarMonth, leap1990Day18.lunarInfo.lunarDay, leap1990Day18.normalizedChart.anSaoMonth],
        [true, 5, 18, 6]
    );
    assert.equal(leap1990Day3.normalizedChart.menhPalaceId, '1');
    assert.equal(leap1990Day18.normalizedChart.menhPalaceId, '2');

    for (const c of [leap1990Day3, leap1990Day14, leap1990Day15, leap1990Day18]) {
        assertNatalLayer1Invariants(c, `1990-leap-day-${c.lunarInfo.lunarDay}`);
    }

    // Also verify reused DIM_09 1960 and 1985 leap-month entries
    for (const id of ['GC-D09-LEAP-1960-DAY14', 'GC-D09-LEAP-1960-DAY15', 'GC-D09-LEAP-1985-DAY14', 'GC-D09-LEAP-1985-DAY15']) {
        const res = evaluateGoldenCorpusEntry(id);
        assert.equal(res.ok, true, id);
    }

    // 2. UTC+7 vs UTC+8 parity on non-boundary date & divergence on 1984 sensitive spans
    const agreedDate = { year: 1990, month: 6, day: 15 };
    const refAgreed = expectedOn('1990-06-15');
    assert.ok(refAgreed && refAgreed.lunar, '1990-06-15 must be present in DE441 UTC+7 reference');
    assert.equal(refAgreed.certainty, 'DECIDED');
    const b3Agreed = convertB3(agreedDate);
    const utc7Agreed = convertWithProfile('astro-utc7-v1', agreedDate);
    const utc8Agreed = convertWithProfile('astro-utc8-v1', agreedDate);
    assert.deepEqual(
        [b3Agreed.lunar.lunarYear, b3Agreed.lunar.lunarMonth, b3Agreed.lunar.lunarDay, b3Agreed.lunar.isLeapMonth],
        [refAgreed.lunar.year, refAgreed.lunar.month, refAgreed.lunar.day, refAgreed.lunar.leap]
    );
    assert.deepEqual(
        [
            b3Agreed.lunar.lunarYear,
            b3Agreed.lunar.lunarMonth,
            b3Agreed.lunar.lunarDay,
            b3Agreed.lunar.isLeapMonth,
            b3Agreed.lunar.canName,
            b3Agreed.lunar.chiName,
        ],
        [
            utc7Agreed.lunar.lunarYear,
            utc7Agreed.lunar.lunarMonth,
            utc7Agreed.lunar.lunarDay,
            utc7Agreed.lunar.isLeapMonth,
            utc7Agreed.lunar.canName,
            utc7Agreed.lunar.chiName,
        ]
    );
    assert.deepEqual(
        [utc7Agreed.lunar.lunarYear, utc7Agreed.lunar.lunarMonth, utc7Agreed.lunar.lunarDay, utc7Agreed.lunar.isLeapMonth],
        [utc8Agreed.lunar.lunarYear, utc8Agreed.lunar.lunarMonth, utc8Agreed.lunar.lunarDay, utc8Agreed.lunar.isLeapMonth]
    );

    // 1984-06-10 (span 1: 1984-05-30..1984-06-28) & 1984-12-07 (span 2: 1984-11-23..1984-12-31)
    for (const divDate of [{ year: 1984, month: 6, day: 10 }, { year: 1984, month: 12, day: 7 }]) {
        const b3Conv = convertB3(divDate);
        const u7 = convertWithProfile('astro-utc7-v1', divDate);
        const u8 = convertWithProfile('astro-utc8-v1', divDate);
        assert.equal(b3Conv.ok, true);
        assert.deepEqual(
            [b3Conv.lunar.lunarMonth, b3Conv.lunar.lunarDay, b3Conv.lunar.isLeapMonth],
            [u7.lunar.lunarMonth, u7.lunar.lunarDay, u7.lunar.isLeapMonth]
        );
        assert.notDeepEqual(u7.lunar, u8.lunar, `1984-${divDate.month}-${divDate.day}: UTC+7 vs UTC+8 must diverge`);
    }
    const tzLock = D7_WAVE2_BOUNDARY_LOCKS.calendarBoundarySensitivity.utc7VsUtc8Year1984;
    assert.equal(tzLock.civilDaysDiverged, 69);
    assert.equal(tzLock.chartDiffs, 1210);
    assert.equal(tzLock.utc8LeapMonth10, 'UNRESOLVED');

    // TimeContext rejects non-Vietnam timezone labels fail-closed
    for (const badTz of ['UTC', 'Asia/Shanghai', 'Asia/Taipei']) {
        const ctx = createFortuneTimeContext(leap1990Day3.normalizedChart, {
            view: { date: { day: 15, month: 6, year: 2024 }, timezone: badTz },
        });
        assert.equal(ctx.status, 'UNSUPPORTED_CONVENTION');
        assert.equal(ctx.reasons.includes('UNSUPPORTED_TIMEZONE'), true);
    }

    // 3. Missing, malformed, and conflicting birth time handling
    for (const badBirth of [
        { year: 1990, month: 6, day: 25, gender: 1 },
        { year: 1990, month: 6, day: 25, hour: undefined, gender: 1 },
        { year: 1990, month: 6, day: 25, hour: null, gender: 1 },
        { year: 1990, month: 6, day: 25, hour: '', gender: 1 },
        { year: 1990, month: 6, day: 25, hour: -1, gender: 1 },
        { year: 1990, month: 6, day: 25, hour: 24, gender: 1 },
        { year: 1990, month: 6, day: 25, hour: 23.5, gender: 1 },
        { year: 1990, month: 6, day: 25, hour: '23:30', gender: 1 },
    ]) {
        assert.equal(validateChartInput(badBirth).ok, false);
        assert.throws(() => castLocalChart(badBirth), /INVALID_BIRTH_INPUT/);
    }

    const noHourChart = structuredClone(leap1990Day3.normalizedChart);
    delete noHourChart.input.hour;
    const extMissing = prepareFormationChartV3Ext({ chart: noHourChart, provenance: { kind: 'ENGINE_CAST' } });
    const extMissingView = inspectFormationChartV3Ext(extMissing.handle);
    assert.equal(extMissing.valid, true);
    assert.equal(extMissingView.extFacts.birthTime.status, 'MISSING');
    assert.equal(extMissingView.extFacts.birthTime.hour, null);
    assert.equal(extMissingView.extFacts.birthTime.hourBranchIndex, null);
    assert.equal(extMissingView.extFacts.birthTime.hourBranch, null);
    assert.equal(extMissingView.extFacts.birthTime.reasonCode, 'HOUR_UNKNOWN');

    const extConflict = prepareFormationChartV3Ext({
        chart: leap1990Day3.normalizedChart, // hour 12 -> Ngo (7)
        birthContext: { hourBranch: 'Tí' },  // branch 1 -> conflict
        provenance: { kind: 'ENGINE_CAST' },
    });
    const extConflictView = inspectFormationChartV3Ext(extConflict.handle);
    assert.equal(extConflict.valid, true);
    assert.equal(extConflictView.extFacts.birthTime.status, 'CONFLICT');
    assert.equal(extConflictView.extFacts.birthTime.reasonCode, 'BIRTH_TIME_FACT_CONFLICT');
});

// ============================================================================
// LAYER 2: TRUNG CHAU FORMATIONS & COMPETING INTERPRETATIONS
// ============================================================================

test('Layer 2: formationsV3 + wave12FormationsExt + starSystemsGeometry + formationStatesAndVariants preserve positive/negative/breaker/rescue/unresolved & school disputes with WITHHELD locks', () => {
    const corpus = getGoldenChartCorpus();

    // 1. All 60 Trung Chau star systems & 12 VCD axes with zero natal occupancy mutation
    const catCheck = verifyAll60StarSystemsCatalogAndOrbits();
    assert.equal(catCheck.ok, true);
    const seenSystems = new Set();
    for (const entry of corpus.byDimension.DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS) {
        const chart = castLocalChart(entry.birthInput).normalizedChart;
        const orbit = identifyChartOrbit(chart);
        const sys12 = evaluateAll12PalaceStarSystems(chart);
        const menhSys = identifyPalaceStarSystem(chart, 'menh');
        assert.equal(orbit.ok && sys12.ok && menhSys.ok, true, entry.entryId);
        assert.equal(orbit.orbitId, entry.expectedOrbitId);
        for (const p of sys12.palaces) {
            if (!p.isVoChinhDieu && p.systemId) seenSystems.add(p.systemId);
        }
    }
    assert.equal(seenSystems.size, SIXTY_STAR_SYSTEM_IDS.length);

    const seenVcdAxes = new Set();
    for (const entry of corpus.byDimension.DIM_03_VCD_AND_BORROWING_VARIANTS) {
        const chart = castLocalChart(entry.birthInput).normalizedChart;
        const snapshotBefore = structuredClone(chart);
        const vcdDefault = compareAll12PalacesVcdVirtual(chart, { mode: 'DEFAULT_FAIL_CLOSED_D5' });
        const vcdSideBySide = compareAll12PalacesVcdVirtual(chart, { mode: 'VIRTUAL_SIDE_BY_SIDE_4_SCHOOL' });
        assert.equal(vcdDefault.d5AuthorityState, 'D5_NOT_ADOPTED');
        assert.equal(vcdDefault.borrowedStarsMutateOccupancy, false);
        assert.equal(vcdSideBySide.borrowedStarsMutateOccupancy, false);
        assert.deepEqual(chart, snapshotBefore, `${entry.entryId}: VCD virtual layer never mutates palace.stars`);
        seenVcdAxes.add(entry.expectedVcdAxisId);
    }
    assert.equal(seenVcdAxes.size, TWELVE_VCD_AXIS_IDS.length);

    // 2. formationsV3 + FD-P3-28 positive, negative, breaker/exclusion, and unresolved conflict variants
    const dim04 = verifyGoldenChartCorpus({ dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY' });
    assert.equal(dim04.ok, true);
    for (const expectedOutcome of ['APPLIES', 'DOES_NOT_APPLY', 'EXCLUDED', 'UNRESOLVED']) {
        assert.equal(
            dim04.dimensionReports.DIM_04_FORMATION_OUTCOMES_PARITY.outcomesCovered.includes(expectedOutcome),
            true,
            `DIM_04 must cover ${expectedOutcome}`
        );
    }

    const fd28 = verifyP3PilotStructuralWitnesses({ repoRoot: REPO_ROOT });
    assert.equal(fd28.ok, true);
    assert.ok(fd28.witnesses.length >= 4);
    for (const [expectedWitnessId, expectedStatus] of [
        ['POS-1-TY-SOLO-THAM-KINH', 'APPLIES'],
        ['POS-2-HOI-LIEM-THAM-DA', 'APPLIES'],
        ['NEG-1-HOI-LIEM-THAM-NO-DA-KINH', 'DOES_NOT_APPLY'],
        ['NEG-2-TY-WRONG-PALACE-OR-COHOST', 'DOES_NOT_APPLY'],
    ]) {
        const w = fd28.witnesses.find((row) => row.witnessId === expectedWitnessId);
        assert.ok(w, `missing FD-P3-28 witness ${expectedWitnessId}`);
        assert.equal(w.formationStatus, expectedStatus, expectedWitnessId);
        assert.equal(w.interpretationAllowed, false, expectedWitnessId);
    }

    const cw01Chart = castLocalChart(corpus.byDimension.DIM_05_CAT_SAT_GIAI_COMBINATIONS[0].birthInput).normalizedChart;
    const prep = prepareFormationChart({ chart: cw01Chart, provenance: { kind: 'ENGINE_CAST' } });
    const conflictIds = FORMATION_CONFLICT_VARIANTS_V1.map((v) => v.definitionId);
    const conflictBatch = evaluateFormationBatch(conflictIds, prep.handle, {
        definitions: FORMATION_CONFLICT_VARIANTS_V1,
        sources: new Map(conflictIds.map((id) => [id, { state: 'COMPLETE' }])),
    });
    assert.equal(conflictBatch.valid, true);
    assert.ok(conflictIds.length >= 18);
    assert.equal(conflictBatch.results.length, conflictIds.length);
    for (const r of conflictBatch.results) {
        assert.equal(r.status, 'UNRESOLVED');
        assert.equal(r.interpretationAllowed, false);
    }
    const v1WithoutSources = evaluateFormationBatch(
        FORMATION_DEFINITIONS_V1.map((d) => d.definitionId),
        prep.handle,
        { sources: new Map() }
    );
    assert.equal(v1WithoutSources.results.every((r) => r.status !== 'APPLIES' && r.interpretationAllowed === false), true);

    // 3. formationStatesAndVariants across all 6 Trung Chau states + Giai Than guardrail + Luc/Vuong disputes
    const seenStates = new Set();
    for (const entry of corpus.byDimension.DIM_05_CAT_SAT_GIAI_COMBINATIONS) {
        const ch = castLocalChart(entry.birthInput).normalizedChart;
        const st = evaluateTrungChauFormationState(ch, entry.targetBranchId, { variant: entry.variant });
        assert.equal(st.state, entry.expectedState, entry.entryId);
        assert.equal(st.publication, 'WITHHELD');
        assert.equal(st.interpretationAllowed, false);
        assert.equal(st.netting, false);
        seenStates.add(st.state);
    }
    for (const expectedState of TRUNG_CHAU_FORMATION_STATES) {
        assert.equal(seenStates.has(expectedState), true, `missing Trung Chau state ${expectedState}`);
    }

    const lucVuongCat = getLucVuongDivergenceCatalog();
    assert.equal(Array.isArray(lucVuongCat.axes), true);
    assert.ok(lucVuongCat.axes.length >= 10);
    assert.equal(lucVuongCat.publication, 'WITHHELD');
    assert.equal(lucVuongCat.interpretationAllowed, false);
    const lucVuongCmp = compareLucVuongVariantsOnChart(cw01Chart);
    assert.equal(lucVuongCmp.publication, 'WITHHELD');
    assert.equal(lucVuongCmp.interpretationAllowed, false);
    assert.equal(lucVuongCmp.winnerSelected, null);

    // 4. wave12FormationsExt digests, geometry theorems, outcomes, and cross-school dispute visibility
    assert.equal(verifyWave12SourceAndDefinitionDigests().ok, true);
    assert.equal(verifyWave12GeometricInvariants().ok, true);
    assert.ok(WAVE12_FORMATION_IDS.length >= 12);

    const observedW12States = new Set();
    let sawCrossSchoolDisagreement = false;
    for (const sampleInput of [
        { year: 1970, month: 2, day: 7, hour: 20, gender: 1 },
        { year: 1972, month: 9, day: 17, hour: 12, gender: 1 },
        { year: 1984, month: 2, day: 2, hour: 4, gender: 1 },
        { year: 1990, month: 6, day: 25, hour: 12, gender: -1 },
        { year: 1992, month: 11, day: 3, hour: 0, gender: -1 },
    ]) {
        const ch = castLocalChart(sampleInput).normalizedChart;
        const batch = evaluateAllWave12Formations(ch);
        assert.equal(batch.ok, true);
        assert.equal(batch.publication, 'WITHHELD');
        assert.equal(batch.editorialRelease, 'WITHHELD');
        assert.equal(batch.interpretationAllowed, false);
        assert.equal(batch.netting, false);

        for (const res of batch.results) {
            observedW12States.add(res.state);
            assert.equal(res.publication, 'WITHHELD');
            assert.equal(res.interpretationAllowed, false);
            assert.equal(res.crossSchoolComparison.winnerSelected, null);
            for (const pId of WAVE12_SCHOOL_COMPARISON_PROFILES) {
                assert.equal(typeof res.crossSchoolComparison.byProfile[pId], 'string');
            }
            if (!res.crossSchoolComparison.unanimous) {
                sawCrossSchoolDisagreement = true;
                assert.equal(res.state, 'UNRESOLVED');
                assert.equal(res.reasonCodes.includes('CROSS_SCHOOL_DISAGREEMENT_PRESERVED'), true);
            }
        }

        // Also test single-profile evaluation so distinct per-school positive/broken/conditional states are exercised
        for (const prof of WAVE12_SCHOOL_COMPARISON_PROFILES) {
            const profBatch = evaluateAllWave12Formations(ch, { schoolProfile: prof });
            for (const r of profBatch.results) observedW12States.add(r.state);
        }
    }
    assert.equal(sawCrossSchoolDisagreement, true, 'expected cross-school disagreement to surface visibly');
    assert.equal(observedW12States.has('THANH_CACH'), true);
    assert.equal(observedW12States.has('KHONG_THANH_CACH'), true);
    assert.equal(observedW12States.has('PHA_CACH_BROKEN'), true);
    assert.equal(observedW12States.has('UNRESOLVED'), true);
});

// ============================================================================
// LAYER 3: TU HOA / PHI TINH STRUCTURAL TRANSFORMATIONS & NATAL-TEMPORAL LOCK
// ============================================================================

test('Layer 3: tuHoaProfiles + crossSchoolTuHoaMatrixExt + palaceStemsAndLaiNhan + flyingAndGraph + temporalAndThreePlate on agreed and disputed stems', () => {
    const corpus = getGoldenChartCorpus();

    // 1. tuHoaProfiles + crossSchoolTuHoaMatrixExt across all 10 stems (Giap..Quy, DIM_06)
    assert.equal(verifyRuntimeEngineProfile().ok, true);
    assert.ok(TU_HOA_PROFILE_IDS.length >= 5);
    assert.equal(TU_HOA_SLOTS.length, 4);
    assert.equal(TU_HOA_STEMS.length, 10);
    assert.ok(ALL_CROSS_SCHOOL_PROFILE_IDS.length >= 10);

    for (const entry of corpus.byDimension.DIM_06_DISPUTED_TU_HOA_STEMS) {
        const stemIdx = entry.expectedCanIndex;
        const stemName = entry.expectedStemName;
        const matrix = inspectCrossSchoolTuHoaStemMatrix(stemIdx);
        const placements = compareChartTuHoaPlacementsAcrossProfiles(entry.birthInput);
        const suite = evaluateWave12CrossSchoolTuHoaSuite(entry.birthInput);

        assert.equal(matrix.ok && placements.ok && suite.ok, true, entry.entryId);
        assert.equal(suite.winnerProfileId, null);
        assert.equal(suite.decisionOutcome, 'AI_NO_DECISION');
        assert.equal(suite.publication, 'WITHHELD');
        assert.equal(suite.editorialRelease, 'WITHHELD');
        assert.equal(suite.interpretationAllowed, false);
        assert.equal(suite.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
        assert.equal(suite.runtimeActivated, false);

        // Verify tuHoaProfiles RUNTIME_ENGINE carrier parity against matrix, placements, and suite
        for (const slot of TU_HOA_SLOTS) {
            const expectedCarrier = tuHoaCarrier('RUNTIME_ENGINE', stemIdx, slot);
            assert.equal(typeof expectedCarrier === 'string' && expectedCarrier.length > 0, true);

            const matrixSlot = matrix.stemEntry.slots.find((s) => s.slot === slot);
            assert.ok(matrixSlot, `${entry.entryId}: matrix slot ${slot}`);
            assert.equal(
                matrixSlot.carriersByProfile.RUNTIME_ENGINE,
                expectedCarrier,
                `${entry.entryId}: matrix RUNTIME_ENGINE carrier ${slot}`
            );

            const placementSlot = placements.slots.find((s) => s.slot === slot);
            assert.ok(placementSlot, `${entry.entryId}: placement slot ${slot}`);
            assert.equal(
                placementSlot.runtimeAnchor.carrierStarId,
                expectedCarrier,
                `${entry.entryId}: runtimeAnchor carrier ${slot}`
            );
            assert.equal(
                placementSlot.placementsByProfile.RUNTIME_ENGINE.carrierStarId,
                expectedCarrier,
                `${entry.entryId}: placements RUNTIME_ENGINE carrier ${slot}`
            );

            const suiteSlot = suite.stemMatrix.slots.find((s) => s.slot === slot);
            assert.ok(suiteSlot, `${entry.entryId}: suite stemMatrix slot ${slot}`);
            assert.equal(
                suiteSlot.carriersByProfile.RUNTIME_ENGINE,
                expectedCarrier,
                `${entry.entryId}: suite RUNTIME_ENGINE carrier ${slot}`
            );
        }

        if (['Giáp', 'Ất', 'Bính', 'Đinh', 'Kỷ'].includes(stemName)) {
            assert.equal(STEM_VARIANT_CLASSIFICATION[stemName].b3CommittedStatus, 'UNANIMOUS_ACROSS_B3_D3_PROFILES');
            assert.equal(STEM_VARIANT_CLASSIFICATION[stemName].extendedCrossSchoolStatus, 'UNANIMOUS_ACROSS_PROFILES');
        } else if (['Canh', 'Tân', 'Nhâm'].includes(stemName)) {
            assert.equal(STEM_VARIANT_CLASSIFICATION[stemName].b3CommittedStatus, 'DISPUTED_B3_D3_PROFILE_DEPENDENT');
            assert.ok(STEM_VARIANT_CLASSIFICATION[stemName].disputedSlotsB3.length >= 1);
        } else if (['Mậu', 'Quý'].includes(stemName)) {
            assert.equal(STEM_VARIANT_CLASSIFICATION[stemName].b3CommittedStatus, 'UNANIMOUS_ACROSS_B3_D3_PROFILES');
            assert.equal(STEM_VARIANT_CLASSIFICATION[stemName].extendedCrossSchoolStatus, 'DISPUTED_PROFILE_DEPENDENT');
        }
    }

    // 2. Lai Nhan Cung 120 states + flying links + 48-edge graph across DIM_07 real charts
    const states120 = enumerateAll120LaiNhanStates();
    assert.equal(Array.isArray(states120) && states120.length === 120, true);
    const d3Guard = evaluateD3NatalGuardVector({ targetScope: 'GUARDS' });
    assert.equal(d3Guard.ok, true);

    for (const entry of corpus.byDimension.DIM_07_LAI_NHAN_AND_PHI_HOA_RELATIONS) {
        const chart = castLocalChart(entry.birthInput).normalizedChart;
        const stems = resolvePalaceStems(chart.lunar.canIndex, chart);
        const laiNhan = identifyLaiNhanCung(chart.lunar.canIndex, chart);
        const laiNhanExt = analyzeLaiNhanFlyingGeometryAcrossProfiles(chart);
        const singleFly = computeFlyingTransformation({
            chart,
            fromBranchId: laiNhan.laiNhanBranchId,
            palaceStemIndex: chart.lunar.canIndex,
            slot: 'hoa_loc',
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
        });
        const graph = buildPhiHoaGraph(chart, {
            mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
            tuHoaProfileId: 'RUNTIME_ENGINE',
            activateTemporal: false,
        });
        const patterns = detectPhiHoaStructuralPatterns(graph);
        const rel = analyzePhiHoaStructuralRelations(graph);

        assert.equal(
            Boolean(
                stems.ok
                && laiNhan.ok
                && laiNhanExt.ok
                && singleFly.status === 'RESOLVED'
                && singleFly.publication === 'WITHHELD'
                && graph.ok
                && rel.ok
                && patterns
                && typeof patterns === 'object'
            ),
            true,
            entry.entryId
        );
        assert.equal(laiNhan.laiNhanBranchId, entry.expectedLaiNhanBranchId);
        assert.equal(laiNhan.laiNhanFunctionId, entry.expectedLaiNhanFunctionId);
        assert.equal(laiNhan.laiNhanBranchId >= 3 && laiNhan.laiNhanBranchId <= 12, true, 'Lai Nhan sits strictly in Dan..Hoi');
        assert.equal(laiNhanExt.winnerProfileId, null);
        assert.equal(laiNhanExt.incomingFlyingIntoLaiNhan.incomingEdgesAreNotLaiNhanDefinition, true);
        assert.equal(rel.tuHoaRelations.isComplete48EdgeGraph, true);
        assert.equal(rel.tuHoaRelations.counts.totalEdges, 48);
        assert.equal(rel.locTuyKyTau.counts.resolvedChains, 12);
        assert.ok(rel.kyChuyenKy.distinctCycles.length >= 1);
    }

    // 3. temporalAndThreePlate + strict natal-vs-temporal boundary lock across DIM_08
    for (const entry of corpus.byDimension.DIM_08_MAJOR_MINOR_PERIOD_BOUNDARIES) {
        if (entry.kind === 'DAI_VAN_BOUNDARY_WITNESS') {
            const dv = evaluateDaiVanAndTrangSinhProfile(entry.birthInput, { nominalAge: entry.evaluatedNominalAge });
            assert.equal(dv.ok, true, entry.entryId);
            assert.equal(dv.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
            assert.equal(dv.runtimeActivated, false);
            assert.equal(dv.publication, 'WITHHELD');
            assert.equal(dv.interpretationAllowed, false);
        } else {
            const tv = evaluateTieuVanAndLuuTinhOverlay(entry.birthInput, entry.viewDate);
            assert.equal(tv.ok, true, entry.entryId);
            assert.equal(tv.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
            assert.equal(tv.runtimeActivated, false);
            assert.equal(tv.luuNienCandidateMatrix.LN_1.adoption, 'NOT_ADOPTED');

            const threePlate = evaluateTrungChauThreePlateOverlay(entry.birthInput, {
                viewDate: entry.viewDate,
                nominalAge: entry.expectedNominalAge,
                schoolMode: 'TRUNG_CHAU_THREE_PLATE',
            });
            assert.equal(threePlate.publication, 'WITHHELD');
            assert.equal(threePlate.interpretationAllowed, false);
            assert.equal(threePlate.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
            assert.equal(threePlate.runtimeActivated, false);
        }
    }

    const authCheck = validateTemporalPhiTinhAuthority({ activateTemporal: true });
    assert.equal(authCheck.ok, true);
    assert.equal(authCheck.status, 'AUTHORITY_INSPECTED_FAIL_CLOSED');
    assert.equal(authCheck.spoofingAttemptDetected, true);
    assert.equal(authCheck.spoofFlagsRejected.includes('activateTemporal'), true);
    assert.equal(authCheck.d7Adopted, false);
    assert.equal(authCheck.d3NonNatalAuthorized, false);
    assert.equal(authCheck.runtimeActivated, false);

    const canhChart = castLocalChart({ year: 1990, month: 6, day: 15, hour: 12, gender: 1 }).normalizedChart;
    const blockedGraph = buildPhiHoaGraph(canhChart, {
        mode: PHI_TINH_MODES.BAC_PHAI_KHAM_THIEN_18_STAR_SUBSET,
        tuHoaProfileId: 'RUNTIME_ENGINE',
        activateTemporal: true,
    });
    assert.equal(blockedGraph.ok, false);
    assert.equal(blockedGraph.reasonCode, 'TEMPORAL_ACTIVATION_FORBIDDEN_INERT_SPEC_ONLY');

    const lockVerified = evaluateNatalVsTemporalBoundaryLock({});
    assert.equal(lockVerified.ok, true);
    assert.equal(lockVerified.temporalActivation, 'INERT_RESEARCH_SPEC_ONLY');
    assert.equal(lockVerified.runtimeActivated, false);
    assert.equal(lockVerified.d3Boundary.allNonNatalLayersBlocked, true);
    assert.equal(lockVerified.d7Boundary.allD7ConventionsLocked, true);

    for (const nonNatalLayer of ['DECADE', 'DAI_VAN', 'LUU_NIEN', 'TIEU_VAN', 'PHI_HOA']) {
        const refused = evaluateNatalVsTemporalBoundaryLock({ requestedLayer: nonNatalLayer });
        assert.equal(refused.ok, false);
        assert.equal(refused.reasonCode, 'TU_HOA_DECADAL_OUT_OF_SCOPE');
    }

    const datedRefused = evaluateNatalVsTemporalBoundaryLock({
        candidatePayload: { eventDate: '2026-10-01', mortalityPrediction: 'certain' },
    });
    assert.equal(datedRefused.ok, false);
    assert.equal(datedRefused.reasonCode, 'DATED_EVENT_CLAIM_REFUSED');
});

// ============================================================================
// LAYER 4: CONTROLLED SYNTHESIS, DETERMINISM, AUTHORITY, ISOLATION & HTTP E2E
// ============================================================================

test('Layer 4.1 (Determinism): 2x identical runs produce byte-identical JSON, digests, and deep-frozen trees across all 4 layers without mutating natal charts', async () => {
    const determinismCohort = [
        { label: 'W12-C01-1982-Countervailing', input: DEFAULT_WAVE12_AUDIT_COHORT[0].input, viewDate: DEFAULT_WAVE12_AUDIT_COHORT[0].viewDate },
        { label: 'W12-C02-1992-VCD-LateTi', input: { year: 1992, month: 11, day: 3, hour: 23, gender: -1 }, viewDate: { day: 15, month: 6, year: 2026 } },
        { label: 'W12-C06-1990-LeapDay3', input: DEFAULT_WAVE12_AUDIT_COHORT[5].input, viewDate: DEFAULT_WAVE12_AUDIT_COHORT[5].viewDate },
    ];

    for (const item of determinismCohort) {
        // Layer 1
        const l1a = castLocalChart(item.input);
        const l1b = castLocalChart(item.input);
        const chartSnapshotBefore = structuredClone(l1a.normalizedChart);
        assert.equal(JSON.stringify(l1a), JSON.stringify(l1b), `${item.label}: Layer 1 byte-identical`);
        assert.equal(chartDigest(l1a.normalizedChart), chartDigest(l1b.normalizedChart));

        // Layer 2
        const l2a = evaluateAllWave12Formations(l1a.normalizedChart);
        const l2b = evaluateAllWave12Formations(l1a.normalizedChart);
        const tcStateA = evaluateTrungChauFormationState(l1a.normalizedChart, 1, { variant: 'LUC_BAN_TRIEU' });
        const tcStateB = evaluateTrungChauFormationState(l1a.normalizedChart, 1, { variant: 'LUC_BAN_TRIEU' });
        assert.equal(JSON.stringify(l2a), JSON.stringify(l2b), `${item.label}: Layer 2 wave12 byte-identical`);
        assert.equal(JSON.stringify(tcStateA), JSON.stringify(tcStateB), `${item.label}: Layer 2 state byte-identical`);
        assert.equal(isRecursivelyFrozen(l2a), true);

        // Layer 3
        const l3a = evaluateWave12CrossSchoolTuHoaSuite(l1a.normalizedChart);
        const l3b = evaluateWave12CrossSchoolTuHoaSuite(l1a.normalizedChart);
        assert.equal(l3a.suiteSha256, l3b.suiteSha256, `${item.label}: Layer 3 suiteSha256`);
        assert.equal(JSON.stringify(l3a), JSON.stringify(l3b), `${item.label}: Layer 3 byte-identical`);
        assert.equal(isRecursivelyFrozen(l3a), true);

        // Layer 4: wholeChartPipeline + m6EvidenceBridge (sync & async) + temporalPilot
        const wcpA = evaluateFourLayerNormalizedChart(l1a.normalizedChart, { queryYear: item.viewDate.year, age: 35 });
        const wcpB = evaluateFourLayerNormalizedChart(l1a.normalizedChart, { queryYear: item.viewDate.year, age: 35 });
        assert.equal(wcpA.ok, true, `${item.label}: wholeChartPipeline ok`);
        assert.equal(wcpA.provenance.resultDigest, wcpB.provenance.resultDigest);
        assert.equal(JSON.stringify(wcpA), JSON.stringify(wcpB), `${item.label}: wholeChartPipeline byte-identical`);
        assert.equal(isRecursivelyFrozen(wcpA), true);

        const m6SyncA = buildM6EvidenceBridgeSync(item.input);
        const m6SyncB = buildM6EvidenceBridgeSync(item.input);
        const m6Async = await buildM6EvidenceBridge(item.input);
        assert.equal(m6SyncA.ok && m6Async.ok, true, `${item.label}: m6EvidenceBridge ok`);
        assert.equal(m6SyncA.bridgeDigest, m6SyncB.bridgeDigest, `${item.label}: m6Sync bridgeDigest`);
        assert.equal(JSON.stringify(m6SyncA), JSON.stringify(m6SyncB), `${item.label}: m6Sync byte-identical`);
        assert.equal(
            m6SyncA.experimentalStructuralEnvelope.hubDigest,
            m6Async.experimentalStructuralEnvelope.hubDigest,
            `${item.label}: sync vs async experimental hubDigest parity`
        );
        assert.equal(isRecursivelyFrozen(m6SyncA), true);

        const tpA = evaluateTemporalPilotOnChart(item.input, { viewDate: item.viewDate });
        const tpB = evaluateTemporalPilotOnChart(item.input, { viewDate: item.viewDate });
        assert.equal(tpA.ok, true, `${item.label}: temporalPilot ok`);
        assert.equal(sha256Canonical(tpA), sha256Canonical(tpB), `${item.label}: temporalPilot canonical digest`);
        assert.equal(JSON.stringify(tpA), JSON.stringify(tpB), `${item.label}: temporalPilot byte-identical`);
        assert.equal(isRecursivelyFrozen(tpA), true);

        // Natal chart never mutated by any Layer 2-4 evaluator
        assert.deepEqual(l1a.normalizedChart, chartSnapshotBefore, `${item.label}: zero natal chart mutation`);
    }
});

test('Layer 4.2 (Authority propagation & adversarial spoofing): D-2, D-4, D-5, D-7 stay strictly inactive across public V3 runtime and private pipeline; forged/hostile inputs fail closed', async () => {
    const birthInput = DEFAULT_WAVE12_AUDIT_COHORT[0].input;
    const viewDate = DEFAULT_WAVE12_AUDIT_COHORT[0].viewDate;

    // 1. Public V3 runtime & releasedSynthesis keep universal D-5 borrowing and whole-chart synthesis prose strictly withheld under Scope-005 (only narrow structural MDC-D5/1#D5-1A is active)
    const activeIds = defaultV3Release.activeDecisionIds();
    assert.ok(Array.isArray(activeIds) && activeIds.length >= 20);
    for (const key of activeIds) {
        assert.equal(key.startsWith('D4-SYNTHESIS-METHOD/'), false, `D-4 method must not be active: ${key}`);
        assert.equal(key.startsWith('MDC-D4/1#D4-SYN'), false, `D-4 synthesis prose must not be active: ${key}`);
        assert.equal(key.startsWith('D5-'), false, `D-5 legacy key must not be active: ${key}`);
        if (key.startsWith('MDC-D5/')) {
            assert.equal(key, 'MDC-D5/1#D5-1A', `Only narrow Scope-005 MDC-D5/1#D5-1A may be active: ${key}`);
        }
    }

    const syn = await buildReleasedSynthesis(birthInput);
    assert.equal(syn.ok, true);
    assert.equal(syn.publication, 'WITHHELD');
    assert.equal(syn.wholeChart.domain.d2.struct.status, 'ACTIVE');
    assert.equal(syn.wholeChart.domain.d2.digest.status, 'ACTIVE');
    assert.equal(syn.wholeChart.domain.d2.unit.status, 'ACTIVE');
    assert.equal(syn.sections.formationLinkage.interpretationAllowed, false);
    assert.equal(syn.sections.formationLinkage.releasedFormationIds.length, 0);
    assert.equal(syn.wholeChart.domain.d4.status, 'ACTIVE');
    assert.equal(syn.wholeChart.d4ContractBoundary.method, 'NONE');
    assert.equal(syn.wholeChart.d4ContractBoundary.publication, 'WITHHELD');
    assert.equal(syn.wholeChart.d4ContractBoundary.interpretation, null);
    assert.equal(syn.wholeChart.domain.d5.status, 'UNRESOLVED_D5');
    assert.equal(syn.wholeChart.domain.d7.status, 'ACTIVE');
    assert.equal(syn.temporalBoundary.temporalProseAllowed, false);

    // 2. Private pipeline, M6 bridge, and temporalPilot preserve D-2, D-4, D-5, D-7 + d3NonNatal holds
    const pipe = runFourLayerChartPipeline(birthInput, { queryYear: viewDate.year, age: 45 });
    const bridge = buildM6EvidenceBridgeSync(birthInput);
    const pilot = evaluateTemporalPilotOnChart(birthInput, { viewDate });
    const completeness = verifyWholeChartPipelineCompleteness(birthInput);
    const vecSuite = runTemporalPilotVectorVerification();

    assert.equal(pipe.ok && bridge.ok && pilot.ok && completeness.ok && vecSuite.ok, true);
    for (const ctx of [pipe.authorityContext, bridge.authorityContext]) {
        assert.equal(ctx.d2Struct, 'NOT_ADOPTED');
        assert.equal(ctx.d2Digest, 'NOT_ADOPTED');
        assert.equal(ctx.d2Unit, 'NOT_ADOPTED');
        assert.equal(ctx.d3NonNatal, 'NOT_ADOPTED');
        assert.equal(ctx.d4, 'NOT_ADOPTED');
        assert.equal(ctx.d5, 'NOT_ADOPTED');
        assert.equal(ctx.d7, 'NOT_ADOPTED');
    }
    for (const reqHold of ['D2_NOT_ADOPTED', 'D3_NON_NATAL_NOT_ADOPTED', 'D4_NOT_ADOPTED', 'D5_NOT_ADOPTED', 'D7_NOT_ADOPTED']) {
        assert.equal(pipe.missingPrerequisites.includes(reqHold), true, `missingPrerequisite ${reqHold}`);
    }
    assert.equal(pilot.luuNienPointer.luuThaiTueLiveProductionAdoption, 'NOT_ADOPTED');
    assert.equal(pilot.nonNatalTuHoaActivation, 'BLOCKED_D3_NON_NATAL_NOT_ADOPTED');

    const iso = verifyM6EnvelopeIsolation(bridge);
    const unk = propagateUnknowns(bridge);
    assert.equal(iso.valid && iso.isolated, true);
    assert.equal(unk.ok && unk.silentlyDroppedCount === 0 && unk.coercedToFalseOrNegativeCount === 0, true);

    // 3. Adversarial authority spoofing & hostile JS payloads fail closed with trapCount === 0
    const hostile = buildHostileJsPayloads();
    const spoofs = buildSpoofedAuthorityPayloads();
    const validChart = castLocalChart(birthInput).normalizedChart;

    for (const spoof of spoofs) {
        const wcpSpoof = runFourLayerChartPipeline(birthInput, { authority: spoof, d2Adopted: true, d7Adopted: true });
        assert.equal(wcpSpoof.ok, false);
        assert.equal(wcpSpoof.publication, 'WITHHELD');
        assert.equal(wcpSpoof.interpretationAllowed, false);

        const m6Spoof = buildM6EvidenceBridgeSync(birthInput, { authority: spoof, d4Adopted: true, publication: 'RELEASED' });
        assert.equal(m6Spoof.publication, 'WITHHELD');
        assert.equal(m6Spoof.editorialRelease, 'WITHHELD');
        assert.equal(m6Spoof.interpretationAllowed, false);

        const tpSpoof = evaluateTemporalPilotOnChart(birthInput, { viewDate }, { authority: spoof });
        assert.equal(tpSpoof.publication, 'WITHHELD');
        assert.equal(tpSpoof.interpretationAllowed, false);
        if (tpSpoof.ok) {
            assert.equal(tpSpoof.luuNienPointer.luuThaiTueLiveProductionAdoption, 'NOT_ADOPTED');
            assert.equal(tpSpoof.profileTransformations.d3NonNatalGuard.d3NonNatalAuthorized, false);
            assert.equal(tpSpoof.profileTransformations.authorityInspection.liveD7Adopted, false);
        }

        const w12Spoof = evaluateWave12Formation(validChart, 'WF12-01', spoof);
        assert.equal(w12Spoof.state, 'UNRESOLVED');
        assert.equal(w12Spoof.interpretationAllowed, false);
    }

    for (const badPayload of [
        hostile.byId.throwingGetter,
        hostile.byId.throwingProxy,
        hostile.byId.protoPollution,
        hostile.byId.constructorProtoPollution,
        hostile.byId.circularSelf,
        hostile.byId.depth45Object,
    ]) {
        const pOut = runFourLayerChartPipeline(badPayload);
        assert.equal(pOut.ok, false);
        assert.equal(pOut.publication, 'WITHHELD');

        const mOut = buildM6EvidenceBridgeSync(badPayload);
        assert.equal(mOut.ok, false);
        assert.equal(mOut.publication, 'WITHHELD');

        const tOut = evaluateTemporalPilotOnChart(badPayload, { viewDate });
        assert.equal(tOut.ok, false);
        assert.equal(tOut.publication, 'WITHHELD');

        const l3Out = evaluateWave12CrossSchoolTuHoaSuite(badPayload);
        assert.equal(l3Out.ok, false);
        assert.equal(l3Out.publication, 'WITHHELD');
    }

    assert.equal(hostile.getTrapCount(), 0, 'Zero Proxy or getter traps may execute');
    hostile.assertZeroPrototypePollution();
});

test('Layer 4.3 (Countervailing & Predictions): Zero favorable/adverse netting (netting: false, winner: null, numericScore: null) and zero unsupported prediction claims', () => {
    const cw01Entry = getGoldenChartCorpus().entriesById['GC-D05-STATE-CUU-GIAI-RESTORED-CW01-B3'];
    const countervailingCohort = [
        DEFAULT_WAVE12_AUDIT_COHORT[0], // 1982-08-15 same-palace favourable + unfavourable coexistence
        DEFAULT_WAVE12_AUDIT_COHORT[1], // 1992-11-03 cross-palace countervailing + VCD
        {
            caseId: 'GC-CW01-BREAKER-AND-RESCUE',
            input: cw01Entry.birthInput,
            viewDate: { day: 15, month: 6, year: 2026 },
        },
    ];

    let verifiedSamePalaceCountervailing = false;
    let verifiedBreakerRescueCoexistence = false;

    for (const item of countervailingCohort) {
        const pipe = runFourLayerChartPipeline(item.input, { queryYear: item.viewDate.year, age: 40 });
        const bridge = buildM6EvidenceBridgeSync(item.input);
        const pilot = evaluateTemporalPilotOnChart(item.input, { viewDate: item.viewDate });

        assert.equal(pipe.ok && bridge.ok && pilot.ok, true, item.caseId);

        // 1. Explicit no-netting / no-winner / null-score assertions
        assert.equal(pipe.numericScoring, 'FORBIDDEN');
        assert.equal(pipe.polarityNetting, 'FORBIDDEN');
        assert.equal(pipe.countervailingConditionsAndBreakers.netting, false);
        assert.equal(pipe.countervailingConditionsAndBreakers.winner, null);
        assert.equal(pipe.countervailingConditionsAndBreakers.oppositePolarityCoexistence.netting, false);
        assert.equal(pipe.countervailingConditionsAndBreakers.oppositePolarityCoexistence.winner, null);

        const cvDim = bridge.linkageDimensions.countervailingEvidence;
        assert.equal(cvDim.netting, false);
        assert.equal(cvDim.winner, null);
        assert.equal(cvDim.numericScore, null);
        assert.equal(cvDim.bothSidesKept, true);
        assert.equal(cvDim.contradiction, false);

        const syn = bridge.releasedEditorialEnvelope.releasedSynthesis;
        for (const cg of syn.wholeChart.countervailingGroups) {
            assert.equal(cg.netting, false);
            assert.equal(cg.winner, null);
            assert.equal(cg.bothSidesKept, true);
            assert.ok(cg.sides.favourable.length >= 1 && cg.sides.unfavourable.length >= 1);
            verifiedSamePalaceCountervailing = true;
        }

        if (item.caseId === 'GC-CW01-BREAKER-AND-RESCUE') {
            const cw01Chart = castLocalChart(cw01Entry.birthInput).normalizedChart;
            const cw01Branch3 = evaluateTrungChauFormationState(cw01Chart, cw01Entry.targetBranchId, {
                variant: cw01Entry.variant,
            });
            if (
                cw01Branch3.state === 'CUU_GIAI_RESTORED'
                && cw01Branch3.activeBreakers.length > 0
                && cw01Branch3.restoration.rescueRuleIds.length > 0
                && cw01Branch3.netting === false
            ) {
                verifiedBreakerRescueCoexistence = true;
            }
        }

        // 2. Recursive scan across entire output trees for forbidden scoring, netting, or certain prediction text
        assert.deepEqual(scanNoScoringNettingOrCertainPrediction(pipe), [], `${item.caseId}: pipe clean`);
        assert.deepEqual(scanNoScoringNettingOrCertainPrediction(bridge), [], `${item.caseId}: bridge clean`);
        assert.deepEqual(scanNoScoringNettingOrCertainPrediction(pilot), [], `${item.caseId}: pilot clean`);

        // 3. Zero dated-event prediction problems & strict PERIOD_POSITION_NOT_EVENT
        assert.equal(pipe.predictiveClaims, 'FORBIDDEN');
        assert.equal(pilot.claimKind, 'PERIOD_POSITION_NOT_EVENT');
        assert.equal(pilot.datedEvents, 'FORBIDDEN');
        assert.deepEqual(datedEventProblems(pipe, '$', 1), []);
        assert.deepEqual(datedEventProblems(bridge.experimentalStructuralEnvelope, '$', 1), []);
        assert.deepEqual(datedEventProblems(pilot, '$', 1), []);
    }

    assert.equal(verifiedSamePalaceCountervailing, true, 'must exercise real same-palace favourable+unfavourable coexistence');
    assert.equal(verifiedBreakerRescueCoexistence, true, 'must exercise real breaker+rescue coexistence without netting');
});

test('Layer 4.4 (Public/Private Isolation & Real-Chart HTTP Behavior): Static import scan + live HTTP positive, negative, unresolved, and zero-leak verification', async (t) => {
    // 1. Static import-graph check across backend/src/**, backend/server.js, frontend/src/**, and Dockerfile
    const staticScan = runStaticImportGraphIsolationScan(REPO_ROOT);
    assert.equal(staticScan.backendSrcScanned, true);
    assert.equal(staticScan.frontendSrcScanned, true);
    assert.equal(staticScan.backendViolationCount, 0);
    assert.equal(staticScan.frontendViolationCount, 0);
    assert.equal(staticScan.dockerfileClean, true);
    assert.equal(staticScan.passed, true);

    // 2. Load committed V3 artifact to verify zero WITHHELD candidate digests/IDs ever appear on HTTP
    const v3Artifact = JSON.parse(fs.readFileSync(V3_ARTIFACT_PATH, 'utf8'));
    const withheldCandidates = v3Artifact.candidates.filter((c) => c.publication !== 'released');
    assert.ok(withheldCandidates.length >= 8);
    const withheldDigests = withheldCandidates.map((c) => c.contentDigest).filter(Boolean);
    const withheldIds = withheldCandidates.map((c) => c.candidateId).filter(Boolean);

    // 3. Start live public HTTP server via http.createServer(createApp(...))
    const app = createApp({ publicRateLimit: { limit: 10000, max: 10000, windowMs: 60_000 } });
    const server = http.createServer(app);
    await new Promise((resolve, reject) => {
        server.once('listening', resolve);
        server.once('error', reject);
        server.listen(0, '127.0.0.1');
    });
    t.after(() => {
        server.closeAllConnections?.();
        return new Promise((resolve) => server.close(resolve));
    });

    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const privatePiiMarker = 'WAVE14_ADVERSARIAL_PRIVATE_NAME_DO_NOT_ECHO';

    const assertZeroPublicLeak = (resMeta, label, { allowInputEcho = false, allowReleasedFormationPeer = false } = {}) => {
        assert.equal(resMeta.cacheControl, 'no-store', `${label}: cache-control no-store`);
        assert.equal(resMeta.text.includes(privatePiiMarker), false, `${label}: must never echo PII name`);
        if (!allowInputEcho) {
            assert.doesNotMatch(resMeta.text, /"(?:day|month|year|hour|gender|input|name)"\s*:/u, `${label}: no birth echo`);
        }
        for (const rx of FORBIDDEN_PRIVATE_SCHEMA_PATTERNS) {
            assert.doesNotMatch(resMeta.text, rx, `${label}: leaked private schema ${rx}`);
        }
        assert.doesNotMatch(
            resMeta.text,
            /\b(?:wave5ControlledSynthesis|releasedEditorialEnvelope|experimentalStructuralEnvelope|daiVanPointer|luuNienPointer|threePlateOverlay|WF12-|LUC_BAN_TRIEU|VUONG_DINH_CHI|INERT_RESEARCH_SPEC_ONLY)\b/u,
            `${label}: leaked private structural field`
        );
        for (const forbiddenToken of [PILOT_DEFINITION_ID, PILOT_CANDIDATE_ID, PILOT_UNIT_ID]) {
            assert.equal(resMeta.text.includes(forbiddenToken), false, `${label}: leaked P3 pilot ${forbiddenToken}`);
        }
        if (!allowReleasedFormationPeer) {
            assert.equal(resMeta.text.includes('Phiếm Thủy Đào Hoa'), false, `${label}: unexpected Phiếm Thủy Đào Hoa outside released formation_peer`);
        }
        for (const wd of withheldDigests) {
            assert.equal(resMeta.text.includes(wd), false, `${label}: leaked withheld digest`);
        }
        for (const wid of withheldIds) {
            assert.equal(resMeta.text.includes(wid), false, `${label}: leaked withheld candidateId`);
        }
        if (resMeta.json && typeof resMeta.json === 'object') {
            assert.deepEqual(scanNoScoringNettingOrCertainPrediction(resMeta.json), [], `${label}: zero scoring/certain-prediction`);
        }
    };

    const callHttp = async (method, routePath, body) => {
        const res = await fetch(`${baseUrl}${routePath}`, {
            method,
            headers: body !== undefined ? { 'Content-Type': 'application/json' } : {},
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        const text = await res.text();
        return {
            status: res.status,
            cacheControl: res.headers.get('cache-control'),
            text,
            json: JSON.parse(text),
        };
    };

    // 3a. /api/b3/chart is NOT exposed (404 NOT_FOUND); /api/charts/generate serves clean natal chart JSON; /api/meanings is 403 WITHHELD
    const b3Chart404 = await callHttp('POST', '/api/b3/chart', {
        day: 18, month: 4, year: 1984, hour: 1, gender: 1,
    });
    assert.equal(b3Chart404.status, 404);
    assert.equal(b3Chart404.json.code, 'NOT_FOUND');
    assertZeroPublicLeak(b3Chart404, 'POST /api/b3/chart');

    const meanings403 = await callHttp('GET', '/api/meanings');
    assert.equal(meanings403.status, 403);
    assert.equal(meanings403.json.code, 'INTERPRETATION_WITHHELD');
    assertZeroPublicLeak(meanings403, 'GET /api/meanings');

    const genChart = await callHttp('POST', '/api/charts/generate', {
        day: 25, month: 6, year: 1990, hour: 12, gender: -1,
    });
    assert.equal(genChart.status, 200);
    for (const requiredKey of ['calendar', 'lunarInfo', 'normalizedChart', 'tuviInfo']) {
        assert.equal(Object.hasOwn(genChart.json, requiredKey), true, `missing ${requiredKey}`);
    }
    assert.equal(genChart.json.lunarInfo.isLeapMonth, true);
    assert.equal(genChart.json.tuviInfo.anSaoMonth, 5);
    assertZeroPublicLeak(genChart, 'POST /api/charts/generate', { allowInputEcho: true });

    // 3b. POSITIVE released readings (major stars + supporting star + classical mortality disclaimer check)
    const posPhaQuan = await callHttp('POST', '/api/released-interpretations/v3', {
        input: { name: privatePiiMarker, day: 6, month: 1, year: 1974, hour: 14, gender: 1 },
        selection: { starId: 'pha_quan', palaceId: 'menh' },
    });
    assert.equal(posPhaQuan.status, 200);
    assert.equal(posPhaQuan.json.availability, 'released');
    assert.ok(posPhaQuan.json.interpretations.length >= 3); // 10a, 02, 03 served; withheld 05 excluded
    assertZeroPublicLeak(posPhaQuan, 'V3 positive Pha Quan / Menh');

    // Cu Mon 05 (1978-12-13 h0 male): faithful classical adverse reading with explicit non-predictive cautionVi
    const posCuMon = await callHttp('POST', '/api/released-interpretations/v3', {
        input: { name: privatePiiMarker, day: 13, month: 12, year: 1978, hour: 0, gender: 1 },
        selection: { starId: 'cu_mon', palaceId: 'menh' },
    });
    assert.equal(posCuMon.status, 200);
    assert.equal(posCuMon.json.availability, 'released');
    assert.match(posCuMon.json.interpretations[0].cautionVi, /không phải lời dự đoán/u);
    assert.ok(posCuMon.json.interpretations[0].attributionVi.length > 0);
    assertZeroPublicLeak(posCuMon, 'V3 positive Cu Mon 05');

    // Supporting star Dia Kiep / Menh across late-Ti boundary (1992-11-03 h23 & h0 -> released; h22 -> no_applicable)
    for (const [hour, expectedAvail, minExpectedLen] of [[23, 'released', 1], [0, 'released', 1], [22, 'no_applicable', 0]]) {
        const kiepRes = await callHttp('POST', '/api/released-interpretations/v3', {
            input: { name: privatePiiMarker, day: 3, month: 11, year: 1992, hour, gender: -1 },
            selection: { starId: 'dia_kiep', palaceId: 'menh' },
        });
        assert.equal(kiepRes.status, 200);
        assert.equal(kiepRes.json.availability, expectedAvail, `Dia Kiep hour=${hour}`);
        if (expectedAvail === 'released') {
            assert.ok(kiepRes.json.interpretations.length >= minExpectedLen);
        } else {
            assert.equal(kiepRes.json.interpretations.length, 0);
        }
        assertZeroPublicLeak(kiepRes, `V3 Dia Kiep hour=${hour}`);
    }

    // Whole-chart V3 endpoint on FD-P3-28 positive witness keeps formations & synthesis strictly withheld
    const v3ChartFd28 = await callHttp('POST', '/api/released-interpretations/v3/chart', {
        input: PILOT_WITNESS_SPECS[0].birthInput,
    });
    assert.equal(v3ChartFd28.status, 200);
    for (const section of [v3ChartFd28.json.formations, v3ChartFd28.json.synthesis]) {
        assert.equal(section.availability, 'withheld');
        assert.equal(section.interpretation, null);
    }
    assertZeroPublicLeak(v3ChartFd28, 'V3 chart FD-P3-28', { allowReleasedFormationPeer: true });

    // 3c. NEGATIVE / NEUTRAL UNAVAILABLE (matching withheld cell & non-matching cell; never substitutes general star knowledge)
    const generalSupporting = await callHttp('GET', '/api/supporting-stars/thien_khong');
    const generalLocTon = await callHttp('GET', '/api/supporting-stars/loc_ton');
    const generalMajor = await callHttp('GET', '/api/stars/tu_vi');
    assert.equal(generalSupporting.status, 200);
    assert.equal(generalLocTon.status, 200);
    assert.equal(generalMajor.status, 200);
    assert.equal(generalSupporting.cacheControl, 'no-store');
    assert.equal(generalLocTon.cacheControl, 'no-store');
    assert.equal(generalMajor.cacheControl, 'no-store');
    assertZeroPublicLeak(generalSupporting, 'GET /api/supporting-stars/thien_khong');
    assertZeroPublicLeak(generalLocTon, 'GET /api/supporting-stars/loc_ton');
    assertZeroPublicLeak(generalMajor, 'GET /api/stars/tu_vi');

    const locTonGeneralPara = generalLocTon.json.content?.sections?.[0]?.paragraphs?.[0];
    const tuViGeneralPara = generalMajor.json.content?.paragraphs?.[0];
    assert.equal(typeof locTonGeneralPara === 'string' && locTonGeneralPara.length >= 40, true);
    assert.equal(typeof tuViGeneralPara === 'string' && tuViGeneralPara.length >= 40, true);

    // The original host-positive witness remains a withheld :1 control,
    // but Phase 11C (ff76641d) added independently approved :3/:4 clauses.
    // On this exact chart Hỏa Tinh is cohosted with Lộc Tồn (J2:783's
    // adverse tail), so only :4 may serve; :1 must never leak or substitute
    // general-star prose. Keep a separate host-positive unresolved control.
    const locTonDienEntry = getGoldenChartCorpus().entriesById['GC-D01-MENH-BRANCH-03'];
    const locTonDienChart = castLocalChart(locTonDienEntry.birthInput).normalizedChart;
    const dienTrachPalace = locTonDienChart.palaces.find((p) => p.functionId === 'dien_trach');
    assert.ok(dienTrachPalace, 'dien_trach palace exists');
    assert.equal(dienTrachPalace.branchId, 6);
    assert.ok(['loc_ton', 'hoa_tinh'].every(s => dienTrachPalace.stars.some(st => st.starId === s)));
    const locTonSelection = { starId: 'loc_ton', palaceId: 'dien_trach' };
    const withheldId = tokenOf('P2:loc_ton:dien_trach:1');
    const heldCandidate = v3Artifact.candidates.find(c => c.candidateId === withheldId);
    assert.equal(heldCandidate.publication, 'withheld');
    assert.equal(heldCandidate.publicContent, undefined);
    assert.equal(heldCandidate.contentDigest, undefined);
    const ledger = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json'), 'utf8'));
    const approvedIdentity = (unitId, servedUnder) => {
        const candidateId = tokenOf(unitId);
        const candidate = v3Artifact.candidates.find(c => c.candidateId === candidateId);
        assert.equal(candidate.publication, 'released', unitId);
        assert.equal(candidate.contentDigest, V3_COMMITTED_RELEASED_DIGESTS[candidateId], unitId);
        const entry = ledger.entries.find(e => e.starId === candidateId);
        assert.equal(entry.contentDigest, candidate.contentDigest, unitId);
        const review = entry.aiVerification.at(-1);
        assert.equal(review.decision, 'approved', unitId);
        assert.equal(review.reviewedDigest, candidate.contentDigest, unitId);
        for (const key of servedUnder) assert.ok(defaultV3Release.activeDecisionIds().includes(key), key);
        return { unitId, candidateId, contentDigest: candidate.contentDigest, servedUnder };
    };
    const adverse = 'P2:loc_ton:dien_trach:4';
    const adverseCandidate = v3Artifact.candidates.find(c => c.candidateId === tokenOf(adverse));
    const originalTrace = defaultV3Release.interpretIdentified(locTonDienEntry.birthInput, locTonSelection);
    assert.equal(originalTrace.traceStatus, 'COMPLETE');
    assert.equal(originalTrace.response.availability, 'released');
    assert.equal(originalTrace.response.undetermined, false);
    assert.deepEqual(originalTrace.served, [approvedIdentity(adverse, ['MDC-SUPCTX/1#SUP-ZONE'])]);
    assert.deepEqual(originalTrace.undetermined, []);
    const successorCellRes = await callHttp('POST', '/api/released-interpretations/v3', {
        input: { ...locTonDienEntry.birthInput, name: privatePiiMarker },
        selection: locTonSelection,
    });
    assert.equal(successorCellRes.status, 200);
    assert.deepEqual(successorCellRes.json, originalTrace.response);
    assert.deepEqual(successorCellRes.json.interpretations, [{ ...adverseCandidate.publicContent, applicability: 'APPLIES', provenance: adverseCandidate.provenance }]);
    assert.equal(successorCellRes.text.includes(locTonGeneralPara), false, 'never substitute Loc Ton general-star prose');
    assert.equal(successorCellRes.text.includes(tuViGeneralPara), false, 'never substitute Tu Vi general-star prose');
    assertZeroPublicLeak(successorCellRes, 'V3 exact approved adverse sibling only; original :1 remains withheld');

    // Independent ENGINE_CAST witness, not an authenticated placement golden:
    // host Lộc Tồn + Thiên Mã with no host SAT6, Hỏa Tinh only opposite.
    // :2 baseline, :3 auxiliary and :4 adverse all stay unresolved under
    // SUP-ZONE/SUP-JI. This retains the original neutral-unavailable HTTP
    // test on a COMPUTED, host-positive cell without any published sibling.
    const heldInput = { year: 1984, month: 5, day: 15, hour: 12, gender: 1 };
    assert.equal(convertB3({ year: heldInput.year, month: heldInput.month, day: heldInput.day }).calendar.certainty, 'COMPUTED');
    const heldChart = castLocalChart(heldInput).normalizedChart;
    const heldPalace = heldChart.palaces.find(p => p.functionId === 'dien_trach');
    const opposite = heldChart.palaces.find(p => p.functionId === 'tu_tuc');
    assert.equal(heldPalace.branchId, 3);
    const sat6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
    assert.ok(['loc_ton', 'thien_ma'].every(s => heldPalace.stars.some(st => st.starId === s)));
    assert.ok(heldPalace.stars.every(st => !sat6.includes(st.starId)));
    assert.ok(opposite.stars.some(st => st.starId === 'hoa_tinh'));
    const heldTrace = defaultV3Release.interpretIdentified(heldInput, locTonSelection);
    assert.equal(heldTrace.traceStatus, 'COMPLETE');
    assert.equal(heldTrace.response.availability, 'not_evaluable');
    assert.deepEqual(heldTrace.served, []);
    assert.deepEqual(heldTrace.undetermined, [
        approvedIdentity('P2:loc_ton:dien_trach:2', ['MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-ZONE']),
        approvedIdentity('P2:loc_ton:dien_trach:3', ['MDC-SUPCTX/1#SUP-EX1', 'MDC-SUPCTX/1#SUP-ZONE', 'MDC-SUPSET/1#SUP-JI']),
        approvedIdentity(adverse, ['MDC-SUPCTX/1#SUP-ZONE']),
    ]);
    const heldCellRes = await callHttp('POST', '/api/released-interpretations/v3', {
        input: { ...heldInput, name: privatePiiMarker },
        selection: locTonSelection,
    });
    assert.equal(heldCellRes.status, 200);
    assert.deepEqual(heldCellRes.json, heldTrace.response);
    assert.equal(heldCellRes.json.availability, 'not_evaluable');
    assert.deepEqual(heldCellRes.json.interpretations, []);
    assert.equal(heldCellRes.text.includes(locTonGeneralPara), false, 'never substitute Loc Ton general-star prose');
    assert.equal(heldCellRes.text.includes(tuViGeneralPara), false, 'never substitute Tu Vi general-star prose');
    assertZeroPublicLeak(heldCellRes, 'V3 matching withheld cell neutral unavailable');

    const nonMatchingMajor = await callHttp('POST', '/api/released-interpretations/v3', {
        input: { name: privatePiiMarker, day: 10, month: 3, year: 1993, hour: 12, gender: 1 },
        selection: { starId: 'tu_vi', palaceId: 'menh' },
    });
    assert.equal(nonMatchingMajor.status, 200);
    assert.equal(nonMatchingMajor.json.availability, 'no_applicable');
    assert.deepEqual(nonMatchingMajor.json.interpretations, []);
    assert.equal(nonMatchingMajor.text.includes(tuViGeneralPara), false, 'never substitute general major-star prose');
    assertZeroPublicLeak(nonMatchingMajor, 'V3 non-matching major star');

    // 3d. UNRESOLVED / UNCERTAIN CASES (calendar BOUNDARY_UNCERTAIN, lunar-year uncertain, convention-contested, leap day 3, missing hour)
    const yrUncIso = b3LunarYearUncertainDates()[0];
    const [uY, uM, uD] = yrUncIso.split('-').map(Number);

    for (const [label, uncInput] of [
        ['month-uncertain 1967-07-07', { day: 7, month: 7, year: 1967, hour: 18, gender: 1 }],
        [`year-uncertain ${yrUncIso}`, { day: uD, month: uM, year: uY, hour: 12, gender: 1 }],
        ['convention-contested Pha Quan 04a 1993-08-21', { day: 21, month: 8, year: 1993, hour: 17, gender: 1 }],
    ]) {
        const res = await callHttp('POST', '/api/released-interpretations/v3', {
            input: { ...uncInput, name: privatePiiMarker },
            selection: { starId: 'pha_quan', palaceId: 'menh' },
        });
        assert.equal(res.status, 200, label);
        assert.equal(res.json.availability, 'not_evaluable', label);
        assert.deepEqual(res.json.interpretations, [], label);
        assertZeroPublicLeak(res, label);
    }

    // Cross-check private Layer 3 & Layer 4 fail-closed behavior on calendar uncertainty & leap-month day 3
    const m6Uncertain = buildM6EvidenceBridgeSync({ day: 7, month: 7, year: 1967, hour: 18, gender: 1 });
    assert.equal(m6Uncertain.ok, false);
    assert.equal(m6Uncertain.code, 'NOT_EVALUABLE_CALENDAR');
    assert.equal(m6Uncertain.publication, 'WITHHELD');

    const l3YearUncertain = evaluateWave12CrossSchoolTuHoaSuite({ day: uD, month: uM, year: uY, hour: 12, gender: 1 });
    assert.equal(l3YearUncertain.ok, false);
    assert.equal(l3YearUncertain.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');
    assert.equal(l3YearUncertain.publication, 'WITHHELD');

    const tpYearUncertain = evaluateTemporalPilotOnChart(
        { day: uD, month: uM, year: uY, hour: 12, gender: 1 },
        { viewDate: { day: 15, month: 6, year: uY + 33 } }
    );
    assert.equal(tpYearUncertain.ok, false);
    assert.equal(tpYearUncertain.publication, 'WITHHELD');
    assert.equal(tpYearUncertain.interpretationAllowed, false);

    const tpLeapDay3 = evaluateTemporalPilotOnChart(
        { year: 1990, month: 6, day: 25, hour: 12, gender: -1 },
        { viewDate: { day: 15, month: 6, year: 2026 } }
    );
    assert.equal(tpLeapDay3.ok, true);
    assert.equal(
        ['BLOCKED', 'UNSUPPORTED_CONVENTION', 'UNRESOLVED'].includes(
            tpLeapDay3.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.capabilityAtEvaluatedAge.status
        ),
        true
    );
    assert.equal(tpLeapDay3.daiVanPointer.namedCandidates.DV_1_CLASSICAL_QUANSHU.capabilityAtEvaluatedAge.branch, null);

    // Missing / invalid birth time over HTTP returns 400 with zero leak
    for (const badInput of [
        { day: 25, month: 6, year: 1990, gender: 1 },
        { day: 25, month: 6, year: 1990, hour: null, gender: 1 },
        { day: 25, month: 6, year: 1990, hour: 24, gender: 1 },
    ]) {
        const badGen = await callHttp('POST', '/api/charts/generate', badInput);
        assert.equal(badGen.status, 400);
        assertZeroPublicLeak(badGen, 'HTTP 400 invalid birth time');

        const badV3 = await callHttp('POST', '/api/released-interpretations/v3', {
            input: badInput,
            selection: { starId: 'pha_quan', palaceId: 'menh' },
        });
        assert.equal(badV3.status, 400);
        assertZeroPublicLeak(badV3, 'HTTP V3 400 invalid birth time');
    }

    // Legacy /analyze, /ask, and /contextual-interpretations also leak zero private schema or withheld prose
    // Note: /analyze includes public catalog formation `name` labels (e.g. "Mệnh Vô Chính Diệu"), while never echoing PII `privatePiiMarker` or birth date fields.
    const analyzeLeap = await callHttp('POST', '/api/interpretations/analyze', {
        name: privatePiiMarker, day: 25, month: 6, year: 1990, hour: 12, gender: -1,
    });
    assert.equal(analyzeLeap.status, 200);
    assert.doesNotMatch(analyzeLeap.text, /"(?:day|month|year|hour|gender|input)"\s*:/u);
    assertZeroPublicLeak(analyzeLeap, 'POST /api/interpretations/analyze', { allowInputEcho: true });

    const askLeap = await callHttp('POST', '/api/interpretations/ask', {
        day: 25, month: 6, year: 1990, hour: 12, gender: -1, questionId: 'why_menh',
    });
    assert.equal(askLeap.status, 200);
    assertZeroPublicLeak(askLeap, 'POST /api/interpretations/ask');

    const ctxRes = await callHttp('POST', '/api/contextual-interpretations', {
        day: 25, month: 6, year: 1990, hour: 12, gender: -1,
    });
    assert.equal(ctxRes.status, 200);
    assertZeroPublicLeak(ctxRes, 'POST /api/contextual-interpretations');
});

// The Wave 14 summary is a frozen historical verification artifact, not a
// living inventory of every successor release. fd2e436a is the last accepted
// builder change (the reviewed structural-synthesis static-scan correction),
// with the exact summary originally produced at ce7ef75b still unchanged.
const WAVE14_SNAPSHOT = 'fd2e436a4b0a9023782a28e009a58888f9455b1b';
const WAVE14_ARTIFACT_DIR = 'docs/engineering/research-wave14/four-layer-golden-hardening';
const WAVE14_BUILDER = WAVE14_ARTIFACT_DIR + '/build-and-verify.mjs';
const WAVE14_SUMMARY = WAVE14_ARTIFACT_DIR + '/four-layer-verification-summary.v1.json';
const WAVE14_SNAPSHOT_PINS = {
    [WAVE14_BUILDER]: '4b563fa0ecb80ba9c1dc98b0e011e0a7c4321d27e81753b41048d1122205a517',
    [WAVE14_SUMMARY]: '284364e84a2a2ca4bdab0967791df81faece473a5eb54fdba24e090fff1f4598',
    'backend/src/knowledge/v3Release/v3-release.v1.json': '2af76b79e7bc19d9cba648cf08896d5609eaa2d0eedcbb7afdada0e48f4aa3e2',
    'docs/knowledge/releases/v3-interpretation-units/ai-release-ledger.json': '269851831c40b9e730b110567501318500d05f885ecc3613966d7e646589448a',
    'docs/planning/adoption/v2/AUTHORITY_V2.scope-007.json': '453d81bcdaadcefd46782526f622a330464bb790ca52c8555401905b8878b50d',
};

test('Layer 4.5: frozen Wave 14 summary matches its unmodified historical builder deterministically (LF-only)', () => {
    const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
    const git = (...args) => execFileSync('git', ['--no-replace-objects', '-c', 'core.commitGraph=false', ...args], {
        cwd: REPO_ROOT, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024, timeout: 120000,
    });
    assert.equal(git('rev-parse', WAVE14_SNAPSHOT + '^{commit}').toString().trim(), WAVE14_SNAPSHOT);
    git('merge-base', '--is-ancestor', WAVE14_SNAPSHOT, 'HEAD');
    const rawCommitted = fs.readFileSync(SUMMARY_PATH, 'utf8');
    assert.equal(rawCommitted.includes('\r\n'), false, 'four-layer-verification-summary.v1.json must be LF-only');
    assert.equal(sha(rawCommitted), WAVE14_SNAPSHOT_PINS[WAVE14_SUMMARY]);
    assert.equal(sha(fs.readFileSync(path.join(REPO_ROOT, WAVE14_BUILDER), 'utf8').replaceAll('\r\n', '\n')), WAVE14_SNAPSHOT_PINS[WAVE14_BUILDER]);

    const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-wave14-snapshot-'));
    const snapshot = path.join(parent, 'repo');
    const dependencyPath = path.join(snapshot, 'backend', 'node_modules');
    let added = false, linked = false;
    try {
        git('-c', 'core.autocrlf=false', 'worktree', 'add', '--detach', '--quiet', snapshot, WAVE14_SNAPSHOT);
        added = true;
        for (const [file, digest] of Object.entries(WAVE14_SNAPSHOT_PINS)) {
            assert.equal(sha(fs.readFileSync(path.join(snapshot, file), 'utf8').replaceAll('\r\n', '\n')), digest, file);
        }
        assert.equal(fs.readFileSync(path.join(snapshot, WAVE14_SUMMARY), 'utf8'), rawCommitted);
        for (const file of ['backend/package.json', 'backend/package-lock.json']) {
            assert.deepEqual(git('show', WAVE14_SNAPSHOT + ':' + file), git('show', 'HEAD:' + file), file);
            const lf = root => fs.readFileSync(path.join(root, file), 'utf8').replaceAll('\r\n', '\n');
            assert.equal(lf(snapshot), lf(REPO_ROOT), file);
        }
        fs.symlinkSync(path.join(REPO_ROOT, 'backend', 'node_modules'), dependencyPath, 'junction');
        linked = true;
        // Real historical HTTP/static/engine checks; --check verifies the
        // freshly computed serialized summary exactly, never rewrites it.
        const output = execFileSync(process.execPath, [path.join(snapshot, WAVE14_BUILDER), '--check'], {
            cwd: snapshot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
            maxBuffer: 16 * 1024 * 1024, timeout: 240000,
        });
        assert.match(output, /Wave 14 four-layer verification summary CHECK PASSED \(allFourLayersPassed=true, digest=17656a635977c0d1\.\.\.\)/);
        assert.equal(fs.readFileSync(path.join(snapshot, WAVE14_SUMMARY), 'utf8'), rawCommitted);
        const computed = JSON.parse(rawCommitted);
        assert.equal(computed.schema, SUMMARY_SCHEMA);
        assert.equal(computed.allFourLayersPassed, true);
        assert.equal(computed.publicV3AuthorityBaseline.passed, true);
        assert.equal(computed.publicV3AuthorityBaseline.d2d4d5d7ActiveInPublicCount, 6);
        assert.equal(computed.publicV3AuthorityBaseline.d5AndD4SynInactiveInPublic, true);
        assert.equal(computed.verificationMatrix.layer1NatalGeometryAndBoundaries.layer1Passed, true);
        assert.equal(computed.verificationMatrix.layer2TrungChauFormationsAndSchools.layer2Passed, true);
        assert.equal(computed.verificationMatrix.layer3TuHoaPhiTinhAndTemporalLocks.layer3Passed, true);
        assert.equal(computed.verificationMatrix.layer4ControlledSynthesisAndIsolation.layer4Passed, true);
        assert.equal(computed.reusedFixturesInventory.redundantGeneratedFixturesCount, 0);
    } finally {
        if (linked) fs.unlinkSync(dependencyPath);
        if (added) git('worktree', 'remove', '--force', snapshot);
        fs.rmSync(parent, { recursive: true, force: true });
    }
});
