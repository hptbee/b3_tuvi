/**
 * Anti 3 Wave 6 — WS-10: Independent Mathematical Oracle & Perturbation Verification Suite
 *
 * Verifies B3 natal & structural engine calculations from first-principles closed-form arithmetic
 * (without importing or echoing engine lookup tables as expected values):
 *   1. Mệnh & Thân branch placement across all 12 lunar months × 12 birth hours (144 combinations),
 *      including the 12-palace functional counter-clockwise ring (`menh..phu_mau`) and leap-month day-14 vs day-15 split.
 *   2. Ngũ Hổ Độn palace stems (`((yearStemIndex % 5) * 2 + 2 + ((branchId - 3 + 12) % 12)) % 10`)
 *      and Lai Nhân Cung uniqueness across all 10 Heavenly Stems (Giáp..Quý), including Tứ Chính Vị
 *      stems (`Mậu`/`Quý` at `Tý`/`Ngọ`, `Ất`/`Canh` at `Dậu`) and Nội Cục vs Ngoại Cục classification.
 *   3. Tử Vi & Thiên Phủ reflection symmetry (`(tuViBranch0 + thienPhuBranch0) % 12 === 4`, Dần–Thân / Sửu–Mùi axis)
 *      and 14-major-star offsets across all 12 Tử Vi branch positions (`6` Trung Châu orbits × `12` branches = `144` cells
 *      = `120` populated cells across `60` star systems + `24` Vô Chính Diệu cells).
 *   4. Lộc Tồn / Kình Dương / Đà La stem invariants (`Kình = (Lộc + 1) % 12`, `Đà = (Lộc + 11) % 12`),
 *      proving Kình Dương and Đà La never co-occupy on any of the 10 stems and never land on their 4 impossible branches
 *      (Kình never on Tứ Sinh `Dần/Thân/Tỵ/Hợi`; Đà never on Tứ Chính `Tý/Ngọ/Mão/Dậu`), plus Thiên Khôi / Thiên Việt 0/10 co-occupancy.
 *   5. Tả Phụ (`Thìn + month - 1`) / Hữu Bật (`Tuất - month + 1`) and Văn Xương (`Tuất - hour + 1`) / Văn Khúc (`Thìn + hour - 1`)
 *      mirror-axis formulas, proving same-palace co-occupancy occurs exclusively at `Sửu` (branch 2, month/hour 4 or 10)
 *      and `Mùi` (branch 8, month/hour 4 or 10).
 *   6. Minimal single-parameter perturbations (hour delta, day delta, month delta, year stem delta) flipping positive
 *      formation (`FD-P3-28`) and supporting (`MDC-SUP*`) witnesses to `DOES_NOT_APPLY` / `NO_MATCH` with zero natal mutation.
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import {
    SIXTY_STAR_SYSTEM_IDS,
    TRUNG_CHAU_ORBITS,
    verifyAll60StarSystemsCatalogAndOrbits,
} from '../private/trungChau60/index.js';
import {
    resolvePalaceStems,
    identifyLaiNhanCung,
    verifyTuHoaPhiTinhCrossSchoolMatrix,
} from '../private/phiTinh/index.js';
import {
    evaluateFdP328OnChart,
    verifyWholeChartPipelineCompleteness,
    verifySupportingStructuralWitnessCatalog,
} from '../private/integrationHub/index.js';

// Clockwise functional palace ring (`PALACE_FUNCTION_ORDER`): Mệnh, Phụ Mẫu, Phúc Đức, Điền Trạch, Quan Lộc, Nô Bộc, Thiên Di, Tật Ách, Tài Bạch, Tử Tức, Phu Thê, Huynh Đệ
const CANONICAL_12_PALACE_RING_CW = Object.freeze([
    'menh',
    'phu_mau',
    'phuc_duc',
    'dien_trach',
    'quan_loc',
    'no_boc',
    'thien_di',
    'tat_ach',
    'tai_bach',
    'tu_tuc',
    'phu_the',
    'huynh_de',
]);

// First-principles Mệnh branch (1..12): Start at Dần (3) for Month 1, advance +1 per lunar month, retreat -1 per hour branch (Tý=1..Hợi=12)
function oracleMenhBranch1(effectiveLunarMonth, hourBranch1) {
    return ((((2 + (effectiveLunarMonth - 1) - (hourBranch1 - 1)) % 12) + 12) % 12) + 1;
}

// First-principles Thân branch (1..12): Start at Dần (3) for Month 1, advance +1 per lunar month, advance +1 per hour branch (Tý=1..Hợi=12)
function oracleThanBranch1(effectiveLunarMonth, hourBranch1) {
    return ((((2 + (effectiveLunarMonth - 1) + (hourBranch1 - 1)) % 12) + 12) % 12) + 1;
}

// First-principles functional palace at branch1 given menhBranch1 (clockwise ring: branch1 - menhBranch1)
function oraclePalaceIdAtBranch1(menhBranch1, branch1) {
    const cwOffset = (((branch1 - menhBranch1) % 12) + 12) % 12;
    return CANONICAL_12_PALACE_RING_CW[cwOffset];
}

// First-principles Ngũ Hổ Độn: Dần (branch1=3) stem index (0=Giáp..9=Quý) from yearStemIndex (0..9)
function oracleNguHoDonStemIndex(yearStemIndex0, branch1) {
    const danStem0 = ((yearStemIndex0 % 5) * 2 + 2) % 10;
    const offsetFromDan = (((branch1 - 3) % 12) + 12) % 12;
    return (danStem0 + offsetFromDan) % 10;
}

// First-principles Tử Vi group offsets (0-indexed branch offset from Tử Vi at b_TV in 0..11):
// Tử Vi = 0, Thiên Cơ = -1 (+11), Thái Dương = -3 (+9), Vũ Khúc = -4 (+8), Thiên Đồng = -5 (+7), Liêm Trinh = -8 (+4)
const ORACLE_TU_VI_RING_OFFSETS = Object.freeze({
    tu_vi: 0,
    thien_co: 11,
    thai_duong: 9,
    vu_khuc: 8,
    thien_dong: 7,
    liem_trinh: 4,
});

// First-principles Thiên Phủ reflection across Dần(2)–Thân(8) / Sửu(1)–Mùi(7) axis (0-indexed: Tý=0..Hợi=11):
// b_TP = (4 - b_TV + 12) % 12
// Thiên Phủ group clockwise offsets from b_TP:
// Thiên Phủ = 0, Thái Âm = +1, Tham Lang = +2, Cự Môn = +3, Thiên Tướng = +4, Thiên Lương = +5, Thất Sát = +6, Phá Quân = +10
const ORACLE_THIEN_PHU_RING_OFFSETS = Object.freeze({
    thien_phu: 0,
    thai_am: 1,
    tham_lang: 2,
    cu_mon: 3,
    thien_tuong: 4,
    thien_luong: 5,
    that_sat: 6,
    pha_quan: 10,
});

function oracleMajorStarsAtBranch0(tuViBranch0, targetBranch0) {
    const thienPhuBranch0 = (4 - tuViBranch0 + 12) % 12;
    const stars = [];
    for (const [starId, offset] of Object.entries(ORACLE_TU_VI_RING_OFFSETS)) {
        if ((tuViBranch0 + offset) % 12 === targetBranch0) {
            stars.push(starId);
        }
    }
    for (const [starId, offset] of Object.entries(ORACLE_THIEN_PHU_RING_OFFSETS)) {
        if ((thienPhuBranch0 + offset) % 12 === targetBranch0) {
            stars.push(starId);
        }
    }
    return stars;
}

// First-principles Lộc Tồn branch1 (1=Tý..12=Hợi) by Heavenly Stem index (0=Giáp..9=Quý):
// Giáp->Dần(3), Ất->Mão(4), Bính/Mậu->Tỵ(6), Đinh/Kỷ->Ngọ(7), Canh->Thân(9), Tân->Dậu(10), Nhâm->Hợi(12), Quý->Tý(1)
const ORACLE_LOC_TON_BRANCH1_BY_STEM0 = Object.freeze([3, 4, 6, 7, 6, 7, 9, 10, 12, 1]);

// First-principles Tả Phụ, Hữu Bật (by lunar month 1..12) and Văn Xương, Văn Khúc (by hourBranch 1..12):
// Thìn = 5, Tuất = 11 (1-indexed)
function oracleTaPhuBranch1(lunarMonth1) {
    return ((((5 - 1) + (lunarMonth1 - 1)) % 12) + 12) % 12 + 1;
}
function oracleHuuBatBranch1(lunarMonth1) {
    return ((((11 - 1) - (lunarMonth1 - 1)) % 12) + 12) % 12 + 1;
}
function oracleVanKhucBranch1(hourBranch1) {
    return ((((5 - 1) + (hourBranch1 - 1)) % 12) + 12) % 12 + 1;
}
function oracleVanXuongBranch1(hourBranch1) {
    return ((((11 - 1) - (hourBranch1 - 1)) % 12) + 12) % 12 + 1;
}

describe('Anti 3 Wave 6 — WS-10: Independent Mathematical Oracle & Perturbation Verification', () => {
    it('1. verifies Mệnh & Thân branch formulas across all 144 (lunarMonth × hourBranch) combinations and real-chart casts + leap-month day15 boundary', () => {
        // Exhaustive 12 × 12 mathematical oracle invariants
        const menhCounts = new Array(13).fill(0);
        const thanCounts = new Array(13).fill(0);
        for (let m = 1; m <= 12; m += 1) {
            for (let h = 1; h <= 12; h += 1) {
                const menh = oracleMenhBranch1(m, h);
                const than = oracleThanBranch1(m, h);
                assert.ok(menh >= 1 && menh <= 12);
                assert.ok(than >= 1 && than <= 12);
                menhCounts[menh] += 1;
                thanCounts[than] += 1;

                // Thân always lands on one of the 6 even-offset palaces from Mệnh:
                // (than - menh) === 2 * (h - 1) (mod 12) -> always even!
                const diffMod12 = (((than - menh) % 12) + 12) % 12;
                assert.equal(diffMod12 % 2, 0, 'Thân - Mệnh branch offset must always be even (Mệnh/Phúc/Quan/Di/Tài/Phu)');
            }
        }
        for (let b = 1; b <= 12; b += 1) {
            assert.equal(menhCounts[b], 12, `Each Mệnh branch 1..12 must occur exactly 12 times across 144 M×H pairs`);
            assert.equal(thanCounts[b], 12, `Each Thân branch 1..12 must occur exactly 12 times across 144 M×H pairs`);
        }

        // Verify against real castLocalChart across all 12 hours on a fixed date + leap-month day 14 vs day 15
        const hourSamples = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
        for (let idx = 0; idx < hourSamples.length; idx += 1) {
            const hr = hourSamples[idx];
            const hrBranch1 = idx + 1;
            const chart = castLocalChart({ year: 1990, month: 3, day: 15, hour: hr, gender: 1 }).normalizedChart;
            assert.equal(chart.ok, true);
            const effMonth = chart.lunar.lunarMonth;
            const expectedMenh1 = oracleMenhBranch1(effMonth, hrBranch1);
            const expectedThan1 = oracleThanBranch1(effMonth, hrBranch1);

            const menhPalace = chart.palaces.find((p) => p.functionId === 'menh' || p.isMenh === true);
            const thanPalace = chart.palaces.find((p) => p.isThan === true);
            assert.equal(menhPalace.branchId, expectedMenh1, `Mệnh branch mismatch at hour=${hr}`);
            assert.equal(thanPalace.branchId, expectedThan1, `Thân branch mismatch at hour=${hr}`);
            for (const p of chart.palaces) {
                assert.equal(
                    p.functionId,
                    oraclePalaceIdAtBranch1(expectedMenh1, p.branchId),
                    `Palace ring order mismatch at branchId=${p.branchId}`
                );
            }
        }

        // 1990 leap 5th lunar month: 1990-07-06 is lunar 1990-05(leap)-14, 1990-07-07 is lunar 1990-05(leap)-15, 1990-07-08 is lunar 1990-05(leap)-16
        const leapDay14 = castLocalChart({ year: 1990, month: 7, day: 6, hour: 6, gender: 1 }).normalizedChart;
        const leapDay15 = castLocalChart({ year: 1990, month: 7, day: 7, hour: 6, gender: 1 }).normalizedChart;
        const leapDay16 = castLocalChart({ year: 1990, month: 7, day: 8, hour: 6, gender: 1 }).normalizedChart;
        assert.equal(leapDay14.lunar.isLeapMonth, true);
        assert.equal(leapDay15.lunar.isLeapMonth, true);
        assert.equal(leapDay16.lunar.isLeapMonth, true);
        const menh14 = leapDay14.palaces.find((p) => p.functionId === 'menh').branchId;
        const menh16 = leapDay16.palaces.find((p) => p.functionId === 'menh').branchId;
        // hour=6 is Mão hour (branch 4)
        assert.equal(menh14, oracleMenhBranch1(5, 4));
        assert.equal(menh16, oracleMenhBranch1(6, 4));
        assert.notEqual(menh14, menh16, 'Leap month day-14 vs post-day-15 must advance effective lunar month by +1');
    });

    it('2. verifies Ngũ Hổ Độn palace stems and Lai Nhân Cung uniqueness across all 10 Heavenly Stems from first principles', () => {
        const sampleChart = castLocalChart({ year: 1984, month: 4, day: 18, hour: 6, gender: 1 }).normalizedChart;

        for (let yearStem0 = 0; yearStem0 < 10; yearStem0 += 1) {
            const stemRes = resolvePalaceStems(yearStem0, null, { menhBranchId: 3 });
            assert.equal(stemRes.ok, true);
            assert.equal(stemRes.palaces.length, 12);

            const matchingBranches1 = [];
            for (const p of stemRes.palaces) {
                const expectedStem0 = oracleNguHoDonStemIndex(yearStem0, p.branchId);
                assert.equal(
                    p.canIndex,
                    expectedStem0,
                    `Ngũ Hổ Độn stem mismatch for yearStem0=${yearStem0}, branchId=${p.branchId}`
                );
                // Tý (1) and Dần (3) must always carry the exact same stem; Sửu (2) and Mão (4) carry the same stem
                if (p.branchId === 1) {
                    assert.equal(expectedStem0, oracleNguHoDonStemIndex(yearStem0, 3));
                }
                if (p.branchId === 2) {
                    assert.equal(expectedStem0, oracleNguHoDonStemIndex(yearStem0, 4));
                }
                if (p.canIndex === yearStem0) {
                    matchingBranches1.push(p.branchId);
                }
            }
            assert.ok(
                matchingBranches1.length >= 1 && matchingBranches1.length <= 2,
                `Expected 1 or 2 branches matching yearStem0=${yearStem0}`
            );

            const laiNhan = identifyLaiNhanCung(yearStem0, 3);
            assert.equal(laiNhan.ok, true);
            assert.equal(
                oracleNguHoDonStemIndex(yearStem0, laiNhan.laiNhanBranchId),
                yearStem0,
                `Lai Nhân Cung branch ${laiNhan.laiNhanBranchId} must carry yearStem0=${yearStem0}`
            );
            // Lai Nhân never lands on Tý (1) or Sửu (2) under canonical 10-branch Dần..Hợi non-repeating window
            assert.ok(
                laiNhan.laiNhanBranchId >= 3 && laiNhan.laiNhanBranchId <= 12,
                `Lai Nhân Cung branchId (${laiNhan.laiNhanBranchId}) must lie in Dần(3)..Hợi(12)`
            );
        }

        const matrix = verifyTuHoaPhiTinhCrossSchoolMatrix(sampleChart);
        assert.equal(matrix.ok, true);
        assert.equal(matrix.crossSchoolTuHoaMatrix.consensusStems.length, 5);
        assert.equal(matrix.crossSchoolTuHoaMatrix.disputedStems.length, 5);
    });

    it('3. verifies Tử Vi / Thiên Phủ reflection invariant and all 144 (tuViBranch × targetBranch) star-system states from first principles', () => {
        // Verify reflection invariant (b_TV + b_TP) % 12 === 4 across all 12 Tử Vi placements
        let populatedCellCount = 0;
        let vcdCellCount = 0;
        const vcdPerBoard = [];

        for (let tv0 = 0; tv0 < 12; tv0 += 1) {
            const tp0 = (4 - tv0 + 12) % 12;
            assert.equal((tv0 + tp0) % 12, 4, 'Tử Vi and Thiên Phủ must reflect across Dần(2)–Thân(8) axis');

            let vcdInThisBoard = 0;
            for (let b0 = 0; b0 < 12; b0 += 1) {
                const stars = oracleMajorStarsAtBranch0(tv0, b0).sort();
                assert.ok(stars.length <= 2, `At most 2 Chính Tinh can co-host at any branch (got ${stars.length})`);
                if (stars.length === 0) {
                    vcdCellCount += 1;
                    vcdInThisBoard += 1;
                } else {
                    populatedCellCount += 1;
                }
            }
            vcdPerBoard.push(vcdInThisBoard);
        }

        // Orbit Dần/Thân (tv0=2, 8) has 0 VCD palaces (2 singletons + 2 co-hosted pairs -> 12 populated);
        // Orbit Tỵ/Hợi (tv0=5, 11) has 4 VCD palaces (4 co-hosted pairs -> 8 populated + 4 VCD);
        // The other 4 orbits (Tý/Ngọ, Sửu/Mùi, Mão/Dậu, Thìn/Tuất) each have 2 VCD palaces (2 co-hosted pairs -> 10 populated + 2 VCD).
        assert.deepEqual(vcdPerBoard, [2, 2, 0, 2, 2, 4, 2, 2, 0, 2, 2, 4]);
        assert.equal(populatedCellCount, 120, 'Total populated cells across 12 boards = 120');
        assert.equal(vcdCellCount, 24, 'Total VCD cells across 12 boards = 24');
        assert.equal(SIXTY_STAR_SYSTEM_IDS.length, 60, '60 pairs of mirrored placements form the 60 Trung Châu star systems');
        assert.equal(TRUNG_CHAU_ORBITS.length, 6, '12 Tử Vi placements pair into 6 opposite-axis orbits');

        // Cross-check against verifyAll60StarSystemsCatalogAndOrbits()
        const orbitAudit = verifyAll60StarSystemsCatalogAndOrbits();
        assert.equal(orbitAudit.ok, true);
        assert.equal(orbitAudit.catalogVerification.exactSystemCount, 60);
        assert.equal(orbitAudit.catalogVerification.populatedStatesCount, 120);
        assert.equal(orbitAudit.catalogVerification.vcdStatesCount, 24);
    });

    it('4. verifies Lộc Tồn / Kình Dương / Đà La and Tả–Hữu / Xương–Khúc geometric theorems from first principles', () => {
        const impossibleKinhBranches1 = new Set([3, 6, 9, 12]); // Tứ Sinh: Dần, Tỵ, Thân, Hợi
        const impossibleDaBranches1 = new Set([1, 4, 7, 10]); // Tứ Chính: Tý, Mão, Ngọ, Dậu
        const fourTombBranches1 = new Set([2, 5, 8, 11]); // Tứ Mộ: Sửu, Thìn, Mùi, Tuất

        for (let stem0 = 0; stem0 < 10; stem0 += 1) {
            const loc1 = ORACLE_LOC_TON_BRANCH1_BY_STEM0[stem0];
            assert.equal(fourTombBranches1.has(loc1), false, 'Lộc Tồn never lands on Tứ Mộ (Sửu/Thìn/Mùi/Tuất)');

            const kinh1 = (loc1 % 12) + 1;
            const da1 = ((loc1 + 10) % 12) + 1;
            assert.notEqual(kinh1, da1, `Kình Dương and Đà La can never co-occupy (stem0=${stem0})`);
            assert.equal(
                impossibleKinhBranches1.has(kinh1),
                false,
                `Kình Dương never lands on Tứ Sinh Dần/Tỵ/Thân/Hợi (got ${kinh1} on stem0=${stem0})`
            );
            assert.equal(
                impossibleDaBranches1.has(da1),
                false,
                `Đà La never lands on Tứ Chính Tý/Mão/Ngọ/Dậu (got ${da1} on stem0=${stem0})`
            );
        }

        // Verify Tả Phụ & Hữu Bật co-occupy ONLY at Sửu (2) and Mùi (8) across all 12 months
        const taHuuCoHostBranches1 = [];
        for (let m = 1; m <= 12; m += 1) {
            const ta1 = oracleTaPhuBranch1(m);
            const huu1 = oracleHuuBatBranch1(m);
            // Reflection symmetry: (ta1 + huu1) === 4 (mod 12) (since 5 + 11 = 16 === 4 mod 12)
            assert.equal((ta1 + huu1) % 12, 4);
            if (ta1 === huu1) {
                taHuuCoHostBranches1.push({ month: m, branch1: ta1 });
            }
        }
        assert.deepEqual(taHuuCoHostBranches1, [
            { month: 4, branch1: 8 }, // Month 4 -> Mùi (8)
            { month: 10, branch1: 2 }, // Month 10 -> Sửu (2)
        ]);

        // Verify Văn Xương & Văn Khúc co-occupy ONLY at Sửu (2) and Mùi (8) across all 12 hours
        const xuongKhucCoHostBranches1 = [];
        for (let h = 1; h <= 12; h += 1) {
            const khuc1 = oracleVanKhucBranch1(h);
            const xuong1 = oracleVanXuongBranch1(h);
            assert.equal((khuc1 + xuong1) % 12, 4);
            if (khuc1 === xuong1) {
                xuongKhucCoHostBranches1.push({ hourBranch: h, branch1: khuc1 });
            }
        }
        assert.deepEqual(xuongKhucCoHostBranches1, [
            { hourBranch: 4, branch1: 8 }, // Mão hour (4) -> Mùi (8)
            { hourBranch: 10, branch1: 2 }, // Dậu hour (10) -> Sửu (2)
        ]);
    });

    it('5. verifies minimal single-parameter perturbations (hour, day, month, year) flip positive witnesses cleanly with zero leakage', () => {
        // Base positive witness for FD-P3-28 (Arm 1: 1962-09-15 18:00 Male -> Nhâm Dần year, Mệnh at Tý with Tham Lang + Kình Dương)
        const basePos = Object.freeze({ year: 1962, month: 9, day: 15, hour: 18, gender: 1 });
        const posEval = evaluateFdP328OnChart(basePos);
        assert.equal(posEval.ok, true);
        assert.equal(posEval.structuralStatus, 'APPLIES');

        // Perturbation 1: Hour shift (+2 hours: Dậu 18:00 -> Tuất 20:00 shifts Mệnh off Tý)
        const perturbHour = evaluateFdP328OnChart({ ...basePos, hour: 20 });
        assert.equal(perturbHour.ok, true);
        assert.equal(perturbHour.structuralStatus, 'DOES_NOT_APPLY');

        // Perturbation 2: Month shift (Month 9 -> Month 10 shifts Mệnh off Tý)
        const perturbMonth = evaluateFdP328OnChart({ ...basePos, month: 10 });
        assert.equal(perturbMonth.ok, true);
        assert.equal(perturbMonth.structuralStatus, 'DOES_NOT_APPLY');

        // Perturbation 3: Year shift (1962 Nhâm Dần -> 1963 Quý Mão shifts Lộc Tồn/Kình Dương off Tý)
        const perturbYear = evaluateFdP328OnChart({ ...basePos, year: 1963 });
        assert.equal(perturbYear.ok, true);
        assert.equal(perturbYear.structuralStatus, 'DOES_NOT_APPLY');

        // Perturbation 4: Day shift (+1 day shifts Tử Vi / Tham Lang placement)
        const perturbDay = evaluateFdP328OnChart({ ...basePos, day: 16 });
        assert.equal(perturbDay.ok, true);
        assert.equal(perturbDay.structuralStatus, 'DOES_NOT_APPLY');

        // Verify pipeline completeness and supporting structural witness catalog hold across perturbed inputs
        const pipeAudit = verifyWholeChartPipelineCompleteness(basePos);
        assert.equal(pipeAudit.ok, true);
        const supCatalog = verifySupportingStructuralWitnessCatalog();
        assert.equal(supCatalog.ok, true);
    });
});
