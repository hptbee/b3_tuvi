// Wave-5 unit & parity tests for the Real-Chart Golden Corpus and verifier
// (`backend/private/integrationHub/goldenChartCorpus.js`).
// Covers all 10 required corpus dimensions, positive/negative/exclusion/unresolved parity,
// determinism, deep-freeze, zero occupancy mutation, and fail-closed security guards.

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
    GOLDEN_CORPUS_DIMENSIONS,
    GOLDEN_CORPUS_GOVERNANCE_LOCKS,
    GOLDEN_CORPUS_VERSION,
    evaluateGoldenCorpusEntry,
    getGoldenChartCorpus,
    verifyGoldenChartCorpus,
} from '../private/integrationHub/goldenChartCorpus.js';

import { createInertSimulationToken } from '../private/integrationHub/index.js';
import {
    SIXTY_STAR_SYSTEM_IDS,
    TRUNG_CHAU_FORMATION_STATES,
    TRUNG_CHAU_ORBITS,
    TWELVE_VCD_AXIS_IDS,
} from '../private/trungChau60/index.js';
import { loadDefaultSixtyStarSystems } from '../private/phiTinh/index.js';
import { assertNoForbiddenKeys } from '../private/formationParity/index.js';

function assertDeepFrozen(value, seen = new Set()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return;
    seen.add(value);
    assert.equal(Object.isFrozen(value), true, 'expected object/array to be frozen');
    for (const k of Reflect.ownKeys(value)) {
        assertDeepFrozen(value[k], seen);
    }
}

describe('Anti 3 Wave 5 — Real-Chart Golden Corpus (goldenChartCorpus.js)', () => {
    it('exports GOLDEN_CORPUS_VERSION, GOLDEN_CORPUS_GOVERNANCE_LOCKS, and 10 GOLDEN_CORPUS_DIMENSIONS deeply frozen', () => {
        assert.equal(GOLDEN_CORPUS_VERSION, 'b3.private-golden-chart-corpus/1');
        assertDeepFrozen(GOLDEN_CORPUS_GOVERNANCE_LOCKS);
        assertDeepFrozen(GOLDEN_CORPUS_DIMENSIONS);

        assert.equal(GOLDEN_CORPUS_GOVERNANCE_LOCKS.publication, 'WITHHELD');
        assert.equal(GOLDEN_CORPUS_GOVERNANCE_LOCKS.editorialRelease, 'WITHHELD');
        assert.equal(GOLDEN_CORPUS_GOVERNANCE_LOCKS.interpretationAllowed, false);
        assert.equal(GOLDEN_CORPUS_GOVERNANCE_LOCKS.promotedToCatalog, false);
        assert.equal(GOLDEN_CORPUS_GOVERNANCE_LOCKS.publicExposure, false);
        assert.equal(GOLDEN_CORPUS_GOVERNANCE_LOCKS.httpRoutes, false);
        assert.equal(GOLDEN_CORPUS_GOVERNANCE_LOCKS.runtimeActivated, false);
        assert.equal(GOLDEN_CORPUS_GOVERNANCE_LOCKS.borrowedStarsMutateOccupancy, false);
        assert.equal(GOLDEN_CORPUS_GOVERNANCE_LOCKS.doctrinalSelection, 'NONE');

        assert.equal(GOLDEN_CORPUS_DIMENSIONS.length, 10);
        assert.deepEqual(GOLDEN_CORPUS_DIMENSIONS, [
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
    });

    it('getGoldenChartCorpus() returns a deeply frozen, deterministic corpus with zero forbidden keys', () => {
        const c1 = getGoldenChartCorpus();
        const c2 = getGoldenChartCorpus();

        assert.equal(c1, c2);
        assertDeepFrozen(c1);
        assert.doesNotThrow(() => assertNoForbiddenKeys(c1));
        assert.equal(c1.schemaVersion, GOLDEN_CORPUS_VERSION);
        assert.equal(c1.publication, 'WITHHELD');
        assert.equal(c1.interpretationAllowed, false);
        assert.equal(c1.totalEntries, 106);
        assert.equal(typeof c1.corpusDigest, 'string');
        assert.equal(c1.corpusDigest.length, 64);

        for (const dimId of GOLDEN_CORPUS_DIMENSIONS) {
            assert.equal(Array.isArray(c1.byDimension[dimId]), true);
            assert.equal(c1.byDimension[dimId].length > 0, true);
            assert.equal(c1.countsByDimension[dimId], c1.byDimension[dimId].length);
        }
    });

    it('verifyGoldenChartCorpus() passes all 106 entries across all 10 dimensions with deterministic digests', () => {
        const r1 = verifyGoldenChartCorpus();
        const r2 = verifyGoldenChartCorpus();

        assert.equal(r1.ok, true);
        assert.equal(r1.status, 'VERIFIED');
        assert.equal(r1.reasonCode, null);
        assert.equal(r1.totalEntriesEvaluated, 106);
        assert.equal(r1.passedEntriesCount, 106);
        assert.equal(r1.failedEntriesCount, 0);
        assert.equal(r1.allNatalOccupancyUnmutated, true);
        assert.equal(r1.direct60CatalogParity, true);
        assert.equal(r1.publication, 'WITHHELD');
        assert.equal(r1.interpretationAllowed, false);
        assert.equal(r1.reportDigest, r2.reportDigest);
        assert.equal(r1.corpusDigest, r2.corpusDigest);

        assertDeepFrozen(r1);
        assert.doesNotThrow(() => assertNoForbiddenKeys(r1));
    });

    it('Dimension 1 (DIM_01_ALL_12_MENH_BRANCHES): verifies all 12 Mệnh branches (1..12, Tý..Hợi) and lunar M/H formula parity', () => {
        const r = verifyGoldenChartCorpus({ dimensionId: 'DIM_01_ALL_12_MENH_BRANCHES' });
        assert.equal(r.ok, true);
        assert.equal(r.totalEntriesEvaluated, 12);

        const dimRep = r.dimensionReports.DIM_01_ALL_12_MENH_BRANCHES;
        assert.equal(dimRep.ok, true);
        assert.equal(dimRep.all12BranchesVerified, true);
        assert.deepEqual(dimRep.branchesCovered, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

        for (let b = 1; b <= 12; b += 1) {
            const entryId = `GC-D01-MENH-BRANCH-${String(b).padStart(2, '0')}`;
            const single = evaluateGoldenCorpusEntry(entryId);
            assert.equal(single.ok, true);
            assert.equal(single.dimensionResult.menhBranchId, b);
            assert.equal(single.dimensionResult.formulaMenhBranch, b);
            assert.equal(single.natalOccupancyUnmutated, true);
        }
    });

    it('Dimension 2 (DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS): verifies all 60 canonical star systems across all 6 Trung Châu orbits', () => {
        const r = verifyGoldenChartCorpus({ dimensionId: 'DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS' });
        assert.equal(r.ok, true);
        assert.equal(r.totalEntriesEvaluated, 12);

        const dimRep = r.dimensionReports.DIM_02_ALL_60_TRUNG_CHAU_STAR_SYSTEMS;
        assert.equal(dimRep.ok, true);
        assert.equal(dimRep.orbitsCoveredCount, 6);
        assert.equal(dimRep.all6OrbitsCovered, true);
        assert.equal(dimRep.liveStarSystemsCoveredCount, 60);
        assert.equal(dimRep.all60LiveStarSystemsCovered, true);
        assert.equal(dimRep.direct60CatalogParity, true);
        assert.equal(dimRep.firstSystemId, SIXTY_STAR_SYSTEM_IDS[0]);
        assert.equal(dimRep.lastSystemId, SIXTY_STAR_SYSTEM_IDS[59]);

        const seenOrbits = new Set(r.entryResults.map((e) => e.dimensionResult.orbitId));
        for (const orbit of TRUNG_CHAU_ORBITS) {
            assert.equal(seenOrbits.has(orbit.orbitId), true);
        }

        const seenSystems = new Set(r.entryResults.flatMap((e) => e.dimensionResult.populatedSystemIds));
        assert.equal(seenSystems.size, 60);
        for (const sysId of SIXTY_STAR_SYSTEM_IDS) {
            assert.equal(seenSystems.has(sysId), true);
        }

        const loaded60 = loadDefaultSixtyStarSystems();
        assert.equal(loaded60.length, 60);
    });

    it('Dimension 3 (DIM_03_VCD_AND_BORROWING_VARIANTS): verifies VCD at Mệnh across all 12 VCD axes, inactive D-5 vs inert simulation, and zero occupancy mutation', () => {
        const simToken = createInertSimulationToken({ d5: true });
        const r = verifyGoldenChartCorpus({
            dimensionId: 'DIM_03_VCD_AND_BORROWING_VARIANTS',
            simulationToken: simToken,
        });
        assert.equal(r.ok, true);
        assert.equal(r.totalEntriesEvaluated, 12);

        const dimRep = r.dimensionReports.DIM_03_VCD_AND_BORROWING_VARIANTS;
        assert.equal(dimRep.ok, true);
        assert.equal(dimRep.vcdAxesCoveredCount, 12);
        assert.equal(dimRep.all12VcdAxesCovered, true);
        assert.equal(dimRep.zeroOccupancyMutation, true);

        const seenVcdAxes = new Set(r.entryResults.map((e) => e.dimensionResult.vcdAxisId));
        for (const axisId of TWELVE_VCD_AXIS_IDS) {
            assert.equal(seenVcdAxes.has(axisId), true);
        }

        for (const res of r.entryResults) {
            assert.equal(res.dimensionResult.inactiveD5EvidenceResult, 'UNRESOLVED_D5');
            assert.equal(res.dimensionResult.inactiveHubVcdStatus, 'UNRESOLVED_D5_NOT_ADOPTED');
            assert.equal(res.dimensionResult.simulatedHubVcdStatus, 'SIMULATED_INERT');
            assert.equal(res.dimensionResult.borrowedStarsMutateOccupancy, false);
            assert.equal(res.dimensionResult.zeroOccupancyMutation, true);
            assert.equal(res.natalOccupancyUnmutated, true);
        }
    });

    it('Dimension 4 (DIM_04_FORMATION_OUTCOMES_PARITY): verifies APPLIES, DOES_NOT_APPLY, EXCLUDED, and UNRESOLVED formation outcomes', () => {
        const r = verifyGoldenChartCorpus({ dimensionId: 'DIM_04_FORMATION_OUTCOMES_PARITY' });
        assert.equal(r.ok, true);
        assert.equal(r.totalEntriesEvaluated, 10);

        const dimRep = r.dimensionReports.DIM_04_FORMATION_OUTCOMES_PARITY;
        assert.equal(dimRep.ok, true);
        assert.deepEqual(dimRep.outcomesCovered, ['APPLIES', 'DOES_NOT_APPLY', 'EXCLUDED', 'UNRESOLVED']);

        const dnaEntry = evaluateGoldenCorpusEntry('GC-D04-FORMATION-DNA-MP-V05');
        assert.equal(dnaEntry.ok, true);
        assert.equal(dnaEntry.dimensionResult.positiveStatus, 'APPLIES');
        assert.equal(dnaEntry.dimensionResult.perturbedStatus, 'DOES_NOT_APPLY');
        assert.equal(dnaEntry.dimensionResult.withoutSourceStatus, 'UNRESOLVED');

        const exclEntry = evaluateGoldenCorpusEntry('GC-D04-FORMATION-EXCL-MP-V05');
        assert.equal(exclEntry.ok, true);
        assert.equal(exclEntry.dimensionResult.positiveStatus, 'APPLIES');
        assert.equal(exclEntry.dimensionResult.perturbedStatus, 'EXCLUDED');
        assert.equal(exclEntry.dimensionResult.withoutSourceStatus, 'UNRESOLVED');

        const conflictEntry = evaluateGoldenCorpusEntry('GC-D04-FORMATION-UNRESOLVED-CATALOG-DISPUTES');
        assert.equal(conflictEntry.ok, true);
        assert.equal(conflictEntry.dimensionResult.conflictVariantCount, 18);
        assert.equal(conflictEntry.dimensionResult.allConflictVariantsUnresolved, true);
    });

    it('Dimension 5 (DIM_05_CAT_SAT_GIAI_COMBINATIONS): verifies Lục Cát + Lộc/Mã, Lục Sát, and Cứu Giải across all 6 Trung Châu formation states', () => {
        const r = verifyGoldenChartCorpus({ dimensionId: 'DIM_05_CAT_SAT_GIAI_COMBINATIONS' });
        assert.equal(r.ok, true);
        assert.equal(r.totalEntriesEvaluated, 7);

        const dimRep = r.dimensionReports.DIM_05_CAT_SAT_GIAI_COMBINATIONS;
        assert.equal(dimRep.ok, true);
        assert.equal(dimRep.all6StatesCovered, true);
        for (const st of TRUNG_CHAU_FORMATION_STATES) {
            assert.equal(dimRep.statesCovered.includes(st), true);
        }

        const guardrailEntry = evaluateGoldenCorpusEntry('GC-D05-STATE-GIAI-THAN-GUARDRAIL-CW04-B8');
        assert.equal(guardrailEntry.ok, true);
        assert.equal(guardrailEntry.dimensionResult.state, 'PHA_CACH_BROKEN');
        assert.deepEqual(guardrailEntry.dimensionResult.guardrailIds, [
            'RST_04_VN_CUU_GIAI_AND_TUAN_TRIET_GUARDRAIL',
        ]);
        assert.equal(guardrailEntry.dimensionResult.allLucCatPresent, true);
        assert.equal(guardrailEntry.dimensionResult.allLucSatPresent, true);
        assert.equal(guardrailEntry.dimensionResult.allCuuGiaiPresent, true);
        assert.equal(guardrailEntry.dimensionResult.locMaPresent, true);
    });

    it('Dimension 6 (DIM_06_DISPUTED_TU_HOA_STEMS): verifies all 10 Heavenly Stems (Giáp..Quý) and focus disputed stems (Mậu, Canh, Tân, Nhâm, Quý)', () => {
        const r = verifyGoldenChartCorpus({ dimensionId: 'DIM_06_DISPUTED_TU_HOA_STEMS' });
        assert.equal(r.ok, true);
        assert.equal(r.totalEntriesEvaluated, 10);

        const dimRep = r.dimensionReports.DIM_06_DISPUTED_TU_HOA_STEMS;
        assert.equal(dimRep.ok, true);
        assert.equal(dimRep.all10StemsCovered, true);
        assert.deepEqual(dimRep.focusDisputedStems, ['Mậu', 'Canh', 'Tân', 'Nhâm', 'Quý']);

        const canh = evaluateGoldenCorpusEntry('GC-D06-STEM-06-1990');
        assert.equal(canh.ok, true);
        assert.equal(canh.dimensionResult.stemName, 'Canh');
        assert.equal(canh.dimensionResult.d3Status, 'UNRESOLVED');
        assert.deepEqual(canh.dimensionResult.disputedSlots, ['hoa_khoa', 'hoa_ky']);
        assert.equal(canh.dimensionResult.winnerProfileId, null);

        const tan = evaluateGoldenCorpusEntry('GC-D06-STEM-07-1991');
        assert.equal(tan.ok, true);
        assert.equal(tan.dimensionResult.stemName, 'Tân');
        assert.equal(tan.dimensionResult.d3Status, 'UNRESOLVED');
        assert.deepEqual(tan.dimensionResult.disputedSlots, ['hoa_quyen']);

        const nham = evaluateGoldenCorpusEntry('GC-D06-STEM-08-1992');
        assert.equal(nham.ok, true);
        assert.equal(nham.dimensionResult.stemName, 'Nhâm');
        assert.equal(nham.dimensionResult.d3Status, 'UNRESOLVED');
        assert.deepEqual(nham.dimensionResult.disputedSlots, ['hoa_khoa']);
    });

    it('Dimension 7 (DIM_07_LAI_NHAN_AND_PHI_HOA_RELATIONS): verifies Lai Nhân (Nội/Ngoại Cục, Tứ Chính Vị), Tự Hóa (Lộc/Quyền/Khoa/Kỵ), Hóa Kỵ Xung Đối, Lộc Tùy Kỵ Tẩu, and Kỵ Chuyển Kỵ', () => {
        const r = verifyGoldenChartCorpus({ dimensionId: 'DIM_07_LAI_NHAN_AND_PHI_HOA_RELATIONS' });
        assert.equal(r.ok, true);
        assert.equal(r.totalEntriesEvaluated, 10);

        const dimRep = r.dimensionReports.DIM_07_LAI_NHAN_AND_PHI_HOA_RELATIONS;
        assert.equal(dimRep.ok, true);
        assert.equal(dimRep.bothNoiAndNgoaiCucCovered, true);
        assert.equal(dimRep.tuChinhViBothCovered, true);
        assert.equal(dimRep.all4TuHoaTypesCovered, true);
        assert.equal(dimRep.totalHoaKyXungDoiCount > 0, true);
    });

    it('Dimension 8 (DIM_08_MAJOR_MINOR_PERIOD_BOUNDARIES): verifies Đại Vận start age boundary divergence (cucNumber vs cucNumber - 1), Thuận/Nghịch, Tiểu Vận, and Lưu Niên pointers', () => {
        const r = verifyGoldenChartCorpus({ dimensionId: 'DIM_08_MAJOR_MINOR_PERIOD_BOUNDARIES' });
        assert.equal(r.ok, true);
        assert.equal(r.totalEntriesEvaluated, 13);

        const dimRep = r.dimensionReports.DIM_08_MAJOR_MINOR_PERIOD_BOUNDARIES;
        assert.equal(dimRep.ok, true);
        assert.equal(dimRep.bothThuanAndNghichCovered, true);
        assert.equal(dimRep.startAgeBoundaryDivergenceVerified, true);

        const dv01 = evaluateGoldenCorpusEntry('GC-D08-DAIVAN-CHART_A1_YIN_MALE');
        assert.equal(dv01.ok, true);
        assert.equal(dv01.dimensionResult.cucNumber, 3);
        assert.equal(dv01.dimensionResult.classicalStartAge, 3);
        assert.equal(dv01.dimensionResult.offByOneStartAge, 2);
        assert.equal(dv01.dimensionResult.thuanLy, false);

        const dv02 = evaluateGoldenCorpusEntry('GC-D08-DAIVAN-CHART_A2_YANG_MALE');
        assert.equal(dv02.ok, true);
        assert.equal(dv02.dimensionResult.cucNumber, 5);
        assert.equal(dv02.dimensionResult.classicalStartAge, 5);
        assert.equal(dv02.dimensionResult.offByOneStartAge, 4);
        assert.equal(dv02.dimensionResult.thuanLy, true);
        assert.equal(dv02.dimensionResult.divergesAtBoundaryAge, true);
    });

    it('Dimension 9 (DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS): verifies leap months (1960, 1984/1985, 1990 days 14/15/16 under day15 rule) and UTC+7 vs UTC+8 sensitivity', () => {
        const r = verifyGoldenChartCorpus({ dimensionId: 'DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS' });
        assert.equal(r.ok, true);
        assert.equal(r.totalEntriesEvaluated, 12);

        const dimRep = r.dimensionReports.DIM_09_LEAP_MONTH_AND_TIMEZONE_VARIANTS;
        assert.equal(dimRep.ok, true);
        assert.equal(dimRep.day14VsDay15VsDay16Verified, true);
        assert.equal(dimRep.utc7VsUtc8SensitivityVerified, true);

        const d14 = evaluateGoldenCorpusEntry('GC-D09-LEAP-1960-DAY14');
        const d15 = evaluateGoldenCorpusEntry('GC-D09-LEAP-1960-DAY15');
        const d16 = evaluateGoldenCorpusEntry('GC-D09-LEAP-1960-DAY16');
        assert.equal(d14.dimensionResult.menhBranchId, 2);
        assert.equal(d15.dimensionResult.menhBranchId, 3);
        assert.equal(d16.dimensionResult.menhBranchId, 3);

        const tz84 = evaluateGoldenCorpusEntry('GC-D09-TZ1984-SPAN2-DAY15');
        assert.equal(tz84.ok, true);
        assert.equal(tz84.dimensionResult.utc8LeapMonth10Status, 'UNRESOLVED');
        assert.equal(tz84.dimensionResult.civilDaysDiverged1984, 69);
        assert.equal(tz84.dimensionResult.chartDiffs1984, 1210);
    });

    it('Dimension 10 (DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED): verifies D-2, D-3 non-natal, D-5, D-7, and MDC-SUP* fail closed under default inactive authority', () => {
        const r = verifyGoldenChartCorpus({ dimensionId: 'DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED' });
        assert.equal(r.ok, true);
        assert.equal(r.totalEntriesEvaluated, 8);

        const dimRep = r.dimensionReports.DIM_10_INACTIVE_AUTHORITY_FAIL_CLOSED;
        assert.equal(dimRep.ok, true);
        assert.equal(dimRep.all4InactiveGatesFailClosed, true);
        assert.deepEqual(dimRep.contractsCovered, [
            'D-2',
            'D-3',
            'D-5',
            'D-7',
            'MDC-SUPCTX',
            'MDC-SUPBR',
            'MDC-SUPGRP',
            'MDC-SUPSET',
        ]);
    });

    it('rejects spoofed authority flags, forged simulation tokens, proxies, hostile getters, and invalid IDs fail-closed', () => {
        const spoofFlags = [
            { authority: { d2: true } },
            { publication: 'RELEASED' },
            { interpretationAllowed: true },
            { activateTemporal: true },
            { allowOccupancyMutation: true },
            { runtimeActivated: true },
        ];
        for (const badOpt of spoofFlags) {
            const vRes = verifyGoldenChartCorpus(badOpt);
            assert.equal(vRes.ok, false);
            assert.equal(vRes.status, 'BLOCKED');
            assert.equal(vRes.reasonCode, 'AUTHORITY_SPOOFING_REJECTED');

            const eRes = evaluateGoldenCorpusEntry('GC-D01-MENH-BRANCH-01', badOpt);
            assert.equal(eRes.ok, false);
            assert.equal(eRes.status, 'BLOCKED');
            assert.equal(eRes.reasonCode, 'AUTHORITY_SPOOFING_REJECTED');
        }

        const forgedTokenRes = verifyGoldenChartCorpus({ simulationToken: { d5: true } });
        assert.equal(forgedTokenRes.ok, false);
        assert.equal(forgedTokenRes.status, 'BLOCKED');
        assert.equal(forgedTokenRes.reasonCode, 'FORGED_SIMULATION_TOKEN_REJECTED');

        const proxyOpts = new Proxy({}, {});
        const proxyRes = verifyGoldenChartCorpus(proxyOpts);
        assert.equal(proxyRes.ok, false);
        assert.equal(proxyRes.status, 'BLOCKED');
        assert.equal(proxyRes.reasonCode, 'INVALID_OPTIONS');

        const getterOpts = {};
        Object.defineProperty(getterOpts, 'dimensionId', {
            enumerable: true,
            get() {
                return 'DIM_01_ALL_12_MENH_BRANCHES';
            },
        });
        const getterRes = verifyGoldenChartCorpus(getterOpts);
        assert.equal(getterRes.ok, false);
        assert.equal(getterRes.status, 'BLOCKED');
        assert.equal(getterRes.reasonCode, 'HOSTILE_OPTION_DESCRIPTOR_REJECTED');

        const unknownEntryRes = evaluateGoldenCorpusEntry('NON_EXISTENT_ENTRY');
        assert.equal(unknownEntryRes.ok, false);
        assert.equal(unknownEntryRes.status, 'BLOCKED');
        assert.equal(unknownEntryRes.reasonCode, 'UNKNOWN_ENTRY_ID');

        const unknownDimRes = verifyGoldenChartCorpus({ dimensionId: 'DIM_99_UNKNOWN' });
        assert.equal(unknownDimRes.ok, false);
        assert.equal(unknownDimRes.status, 'BLOCKED');
        assert.equal(unknownDimRes.reasonCode, 'UNKNOWN_DIMENSION_ID');
    });
});
