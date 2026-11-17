import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { calculateTuVi, getStarStatus, resolveAnSaoMonth } from '../src/engine/tuviRules.mjs';
import { DEFAULT_SCHOOL, LUU_HA_TABLES, resolveSchool } from '../src/engine/schoolProfile.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { branchIndexRelations, nhiHop, relatedBranchIds, RELATION_TYPES } from '../src/engine/palaceRelation.js';
import { tamHop as formulaTamHop } from '../src/engine/formulaRelations.js';
import { CUNG_CHUC, CUC_SO_MAP, DIA_CHI, STAR_COLORS } from '../src/engine/constants.js';
import { FUNCTION_ID_BY_CHART_LABEL, listFunctionPalaces, PALACE_FUNCTION_ORDER } from '../src/engine/palaceCatalog.js';
import { listCatalogStars, resolveStar } from '../src/engine/starCatalog.js';
import { cleanStarName } from '../src/engine/starNames.js';

import NAP_AM_MAP from '../src/data/NAP_AM_MAP.json' with { type: 'json' };
import placementReference from '../src/data/placementReference.json' with { type: 'json' };
import tuviRing from '../src/data/tuviRing.json' with { type: 'json' };
import phuRing from '../src/data/phuRing.json' with { type: 'json' };
import tsArray from '../src/data/tsArray.json' with { type: 'json' };
import locMap from '../src/data/locMap.json' with { type: 'json' };
import bsArray from '../src/data/bsArray.json' with { type: 'json' };
import tuHoaMap from '../src/data/tuHoaMap.json' with { type: 'json' };
import starStatus from '../src/data/starStatus.json' with { type: 'json' };
import khoiMap from '../src/data/khoiMap.json' with { type: 'json' };
import vietMap from '../src/data/vietMap.json' with { type: 'json' };
import rtEngineConvention from '../src/data/brightness-profiles/rt-engine-convention.v1.json' with { type: 'json' };
import w2IztroJuan2 from '../src/data/brightness-profiles/w2-iztro-juan2.v1.json' with { type: 'json' };
import wqcQingWs2 from '../src/data/brightness-profiles/wqc-qing-ws2.v1.json' with { type: 'json' };

import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    DA_LA_IMPOSSIBLE_BRANCHES,
    evaluateSupBrLeaf,
    KINH_DUONG_IMPOSSIBLE_BRANCHES,
    loadSupportingBrightnessProfile,
    SUPBR_CONTRACT_STARS,
} from '../src/knowledge/semantics/domainContracts/supBr.js';
import {
    evalSupSetMatch,
    SUPSET_DECISION_KEYS,
    SUPSET_JI_B_PRIME,
    SUPSET_JI_WIDER_ARM_UNRESOLVED,
    SUPSET_SISHA,
} from '../src/knowledge/semantics/domainContracts/supSet.js';
import {
    evalSupGrpCohost,
    SUPGRP_ALLOWED_PAIRS,
    SUPGRP_DECISION_KEY,
    SUPGRP_NEVER_COHOST_PAIRS,
} from '../src/knowledge/semantics/domainContracts/supGrp.js';
import { SUPCTX_MINOR_STARS } from '../src/knowledge/semantics/domainContracts/supCtx.js';
import { MALEFIC_STARS } from '../src/knowledge/semantics/contextualProfile.js';
import {
    profileCells,
    profilePinsProblem,
} from '../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import {
    TU_HOA_PROFILE_IDS,
    TU_HOA_SLOTS,
    TU_HOA_STEMS,
} from '../src/knowledge/tuHoa/tuHoaProfiles.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const AUDIT_JSON_PATH = path.join(
    ROOT_DIR,
    'docs',
    'engineering',
    'supporting-campaign',
    'vn-tam-hop-foundation-audit-v1',
    'foundation-consistency-audit.json',
);

const fixChi = (x) => {
    const r = x % 12;
    return r <= 0 ? r + 12 : r;
};

const VALID_GIAP_TY_PAIRS = (() => {
    const pairs = [];
    for (let i = 0; i < 60; i++) {
        pairs.push({ can: i % 10, chi: (i % 12) + 1 });
    }
    return pairs;
})();

const allBoxStars = (box) => [
    ...box.majorStars,
    ...box.goodStars,
    ...box.badStars,
].map(cleanStarName);

const findStarBranches = (chart, starName) => {
    const branches = [];
    for (let b = 1; b <= 12; b++) {
        if (allBoxStars(chart.boxes[b]).includes(starName)) branches.push(b);
    }
    return branches;
};

const chartSignature = (chart) => JSON.stringify({
    menh: chart.menh,
    than: chart.than,
    cucInfo: chart.cucInfo,
    nguHanhBanMenh: chart.nguHanhBanMenh,
    textAmDuong: chart.textAmDuong,
    thuanLy: chart.thuanLy,
    cucKhacMenh: chart.cucKhacMenh,
    chuMenh: chart.chuMenh,
    chuThan: chart.chuThan,
    anSaoMonth: chart.anSaoMonth,
    isLeapMonth: chart.isLeapMonth,
    luuHaTable: chart.luuHaTable,
    boxes: chart.boxes,
});

// ---------------------------------------------------------------------------
// 1. Mệnh – Thân – Cục, Ngũ Hổ Độn, 12-Palace Ring, Đại Hạn
// ---------------------------------------------------------------------------
test('Mệnh, Thân (6 even offsets), Cục, Thuận/Nghịch Lý & 12-palace ring invariants', () => {
    const evenOffsets = new Set([0, 2, 4, 6, 8, 10]);

    // All 144 (anSaoMonth, hour) pairs pin Thân on the 6 even offsets from Mệnh
    for (let month = 1; month <= 12; month++) {
        for (let hour = 1; hour <= 12; hour++) {
            const chart = calculateTuVi(0, 1, 10, month, hour, 1, false);
            const expectedPosThang = fixChi(3 + month - 1);
            const expectedMenh = fixChi(expectedPosThang - (hour - 1));
            const expectedThan = fixChi(expectedPosThang + (hour - 1));
            assert.equal(chart.menh, expectedMenh);
            assert.equal(chart.than, expectedThan);
            const offsetFromMenh = (chart.than - chart.menh + 12) % 12;
            assert.ok(evenOffsets.has(offsetFromMenh), `Expected even offset, got ${offsetFromMenh}`);
        }
    }

    // 12-palace ring clockwise order & palaceCatalog parity across all 12 Mệnh anchors
    assert.deepEqual(listFunctionPalaces().map((p) => p.palaceId), PALACE_FUNCTION_ORDER);
    for (let hour = 1; hour <= 12; hour++) {
        const chart = calculateTuVi(2, 3, 15, 1, hour, 1, false);
        for (let i = 0; i < 12; i++) {
            const b = fixChi(chart.menh + i);
            const rawLabel = chart.boxes[b].cungName.replace(' / THÂN', '');
            assert.equal(rawLabel, CUNG_CHUC[i]);
            assert.equal(FUNCTION_ID_BY_CHART_LABEL[rawLabel], PALACE_FUNCTION_ORDER[i]);
            assert.equal(chart.boxes[b].chiName, DIA_CHI[b]);
        }
        const thanBase = chart.boxes[chart.than].cungName;
        assert.ok(thanBase.endsWith(' / THÂN'), `Expected / THÂN overlay at ${chart.than}, got ${thanBase}`);
    }

    // All 60 Giáp Tý pairs match NAP_AM_MAP, emit valid Cuc, and obey Đại Hạn +/-10 stepping
    const observedCucIds = new Set();
    for (const { can, chi } of VALID_GIAP_TY_PAIRS) {
        for (const gender of [1, -1]) {
            const chart = calculateTuVi(can, chi, 1, 1, 1, gender, false);
            assert.equal(chart.nguHanhBanMenh, NAP_AM_MAP[`${can}-${chi}`]);
            const isDuongYear = can % 2 === 0;
            const isThuan = (gender === 1 && isDuongYear) || (gender === -1 && !isDuongYear);
            const cucEntry = Object.entries(CUC_SO_MAP).find(([, label]) => label === chart.cucInfo);
            assert.ok(cucEntry, `Unknown cucInfo ${chart.cucInfo}`);
            const cucId = Number(cucEntry[0]);
            observedCucIds.add(cucId);
            for (let i = 0; i < 12; i++) {
                const branch = fixChi(isThuan ? chart.menh + i : chart.menh - i);
                assert.equal(chart.boxes[branch].daiHan, cucId + i * 10);
            }
        }
    }
    assert.deepEqual([...observedCucIds].sort((a, b) => a - b), [2, 3, 4, 5, 6]);

    // Opposite-parity input falls back gracefully to "Kim Bạch Kim" without crashing
    const mismatchedParity = calculateTuVi(0, 2, 1, 1, 1, 1, false);
    assert.equal(mismatchedParity.nguHanhBanMenh, 'Kim Bạch Kim');
    assert.throws(() => calculateTuVi(10, 1, 1, 1, 1, 1), RangeError);
});

// ---------------------------------------------------------------------------
// 2. Leap Month Day-15 Boundary & Giờ Tý
// ---------------------------------------------------------------------------
test('resolveAnSaoMonth day-15 leap boundary & hourBranchIndex Giờ Tý invariants', () => {
    for (let month = 1; month <= 12; month++) {
        for (let day = 1; day <= 30; day++) {
            assert.equal(resolveAnSaoMonth(month, day, false), month);
            if (day < 15) {
                assert.equal(resolveAnSaoMonth(month, day, true), month);
            } else {
                const expectedNext = month === 12 ? 1 : month + 1;
                assert.equal(resolveAnSaoMonth(month, day, true), expectedNext);
            }
        }
    }

    // Explicit day 14 vs day 15 transition inside calculateTuVi
    const day14Leap = calculateTuVi(0, 1, 14, 4, 3, 1, true);
    const day15Leap = calculateTuVi(0, 1, 15, 4, 3, 1, true);
    const dec15Leap = calculateTuVi(0, 1, 15, 12, 3, 1, true);
    assert.equal(day14Leap.anSaoMonth, 4);
    assert.equal(day15Leap.anSaoMonth, 5);
    assert.equal(day15Leap.menh, fixChi(day14Leap.menh + 1));
    assert.equal(dec15Leap.anSaoMonth, 1);
    assert.equal(dec15Leap.isLeapMonth, true);

    // Giờ Tý: 23h and 0h both map to branch 1 (Tí) with keepSolarDate convention
    assert.equal(hourBranchIndex(23), 1);
    assert.equal(hourBranchIndex(0), 1);
    for (let h = 1; h < 23; h++) {
        assert.equal(hourBranchIndex(h), Math.floor((h + 1) / 2) + 1);
    }
});

// ---------------------------------------------------------------------------
// 3. Palace Relations & Geometry Across All 12 Branches
// ---------------------------------------------------------------------------
test('Tam Hợp, Xung Chiếu, Giáp, Nhị Hợp & Tam Phương Tứ Chính over all 12 branches', () => {
    const triadKeys = new Set();
    const expectedNhiHopPairs = new Set(['1-2', '3-12', '4-11', '5-10', '6-9', '7-8']);

    assert.deepEqual(RELATION_TYPES, [
        'same', 'tam_hop', 'xung_chieu', 'giap', 'tam_phuong_tu_chinh', 'adjacent', 'nhi_hop',
    ]);

    for (let b = 1; b <= 12; b++) {
        const rel = branchIndexRelations(b);
        assert.equal(rel.branchId, b);
        assert.equal(rel.branchName, DIA_CHI[b]);

        // Tam Hợp partners in palaceRelation.js exclude origin; formulaRelations includes origin
        assert.deepEqual(rel.tamHop, [fixChi(b + 4), fixChi(b - 4)]);
        assert.deepEqual(formulaTamHop(b), [b, fixChi(b + 4), fixChi(b - 4)]);
        triadKeys.add([...formulaTamHop(b)].sort((x, y) => x - y).join('-'));

        // Xung Chiếu is an order-2 involution
        assert.equal(rel.xungChieu, fixChi(b + 6));
        assert.equal(branchIndexRelations(rel.xungChieu).xungChieu, b);

        // Giáp (neighbors)
        assert.deepEqual(rel.giap, [fixChi(b - 1), fixChi(b + 1)]);
        assert.deepEqual(relatedBranchIds(b, 'adjacent'), rel.giap);

        // Nhị Hợp symmetric pairing with sum ≡ 3 mod 12
        const partner = nhiHop(b);
        assert.equal(rel.nhiHop, partner);
        assert.equal(nhiHop(partner), b);
        assert.equal((b + partner) % 12, 3 % 12);
        assert.ok(expectedNhiHopPairs.has([b, partner].sort((x, y) => x - y).join('-')));

        // Tam Phương Tứ Chính has cardinality 4
        assert.deepEqual(rel.tamPhuongTuChinh, [b, fixChi(b + 4), fixChi(b - 4), fixChi(b + 6)]);
        assert.equal(new Set(rel.tamPhuongTuChinh).size, 4);
    }

    assert.deepEqual([...triadKeys].sort(), ['1-5-9', '2-6-10', '3-7-11', '4-8-12']);
    assert.equal(branchIndexRelations(0), null);
    assert.equal(branchIndexRelations(13), null);
});

// ---------------------------------------------------------------------------
// 4. All 150 (cucId, day) States (2,100 cells) for 14 Chính Tinh
// ---------------------------------------------------------------------------
test('All 150 (cucId, day) states (2,100 major cells) match classical An Tử Vi & Dần-Thân mirror symmetry', () => {
    const seedsByCuc = {};
    for (const { can, chi } of VALID_GIAP_TY_PAIRS) {
        for (let hour = 1; hour <= 12; hour++) {
            const probe = calculateTuVi(can, chi, 1, 1, hour, 1, false);
            const cucId = Number(Object.entries(CUC_SO_MAP).find(([, v]) => v === probe.cucInfo)[0]);
            if (!seedsByCuc[cucId]) seedsByCuc[cucId] = { can, chi, hour };
        }
    }
    assert.deepEqual(Object.keys(seedsByCuc).map(Number).sort((a, b) => a - b), [2, 3, 4, 5, 6]);

    // Independent classical "Dần thủ khởi cục" An Tử Vi rule:
    // find smallest non-negative x such that (day + x) is divisible by cucId; quotient q = (day + x) / cucId,
    // advance q - 1 from Dần (3 -> branch 2 + q), then shift -x if x odd or +x if x even.
    const classicalTuViBranch = (cucId, day) => {
        let x = 0;
        while ((day + x) % cucId !== 0) x++;
        const q = (day + x) / cucId;
        const base = fixChi(2 + q);
        return x % 2 === 1 ? fixChi(base - x) : fixChi(base + x);
    };

    const majorNames = new Set([...tuviRing, ...phuRing].filter(Boolean));
    assert.equal(majorNames.size, 14);

    let stateCount = 0;
    let cellCount = 0;
    for (const cucId of [2, 3, 4, 5, 6]) {
        const { can, chi, hour } = seedsByCuc[cucId];
        for (let day = 1; day <= 30; day++) {
            stateCount++;
            const chart = calculateTuVi(can, chi, day, 1, hour, 1, false);
            const expectedTuViPos = classicalTuViBranch(cucId, day);
            const expectedPhuPos = fixChi(18 - expectedTuViPos);
            assert.equal((expectedTuViPos + expectedPhuPos) % 12, 6 % 12);

            const placedMajors = new Map();
            for (let i = 0; i < 12; i++) {
                if (tuviRing[i]) placedMajors.set(tuviRing[i], fixChi(expectedTuViPos - i));
                if (phuRing[i]) placedMajors.set(phuRing[i], fixChi(expectedPhuPos + i));
            }
            assert.equal(placedMajors.size, 14);

            for (const [starName, expectedPos] of placedMajors.entries()) {
                cellCount++;
                const actualBranches = findStarBranches(chart, starName);
                assert.deepEqual(actualBranches, [expectedPos], `Mismatch ${starName} at cuc=${cucId}, day=${day}`);
                const cleanMajors = chart.boxes[expectedPos].majorStars.map(cleanStarName);
                assert.ok(cleanMajors.includes(starName));
            }
        }
    }
    assert.equal(stateCount, 150);
    assert.equal(cellCount, 2100);

    // Also verify placementReference.json supporting seeds match calculateTuVi
    for (let can = 0; can < 10; can++) {
        const chi = can % 2 === 0 ? 1 : 2;
        const chart = calculateTuVi(can, chi, 1, 1, 1, 1, false);
        assert.deepEqual(findStarBranches(chart, 'Văn Tinh'), [placementReference.vanTinhByCan.positions[String(can)]]);
        assert.equal(chart.chuThan, placementReference.chuThan.byChi[String(chi)]);
    }
});

// ---------------------------------------------------------------------------
// 5. Supporting Stars, Fixed Palaces, Hỏa/Linh 1440 States, Thiên Quý, Thiên Trù & Catalog
// ---------------------------------------------------------------------------
test('97 placed stars, 99 catalog parity, fixed palaces, Hỏa/Linh 1440 states, Thiên Quý & Thiên Trù', () => {
    // 5a. Catalog vs placed parity (97 placed = 14 major + 48 good + 35 bad; 99 catalog; STAR_COLORS 98)
    const sample = calculateTuVi(0, 1, 15, 6, 4, 1, false);
    let majorCount = 0;
    let goodCount = 0;
    let badCount = 0;
    for (let b = 1; b <= 12; b++) {
        majorCount += sample.boxes[b].majorStars.length;
        goodCount += sample.boxes[b].goodStars.length;
        badCount += sample.boxes[b].badStars.length;
        for (const rawName of allBoxStars(sample.boxes[b])) {
            assert.equal(resolveStar(rawName).status, 'known', `Unmapped placed star: ${rawName}`);
        }
    }
    assert.equal(majorCount, 14);
    assert.equal(goodCount, 48);
    assert.equal(badCount, 35);
    assert.equal(majorCount + goodCount + badCount, 97);

    const catalog = listCatalogStars();
    assert.equal(catalog.length, 99);
    assert.equal(Object.keys(STAR_COLORS).length, 98);
    assert.equal(Object.hasOwn(STAR_COLORS, 'Thiên Trù'), false);
    assert.equal(resolveStar('Thiên Trù').status, 'known');
    assert.equal(catalog.filter((s) => s.elementStatus === 'unknown').length, 84);

    // 5b. Thiên Thương (Mệnh + 5 = Nô Bộc) & Thiên Sứ (Mệnh + 7 = Tật Ách) stay fixed for both genders
    for (const gender of [1, -1]) {
        for (const can of [0, 1]) {
            const chi = can === 0 ? 1 : 2;
            const chart = calculateTuVi(can, chi, 10, 5, 7, gender, false);
            assert.deepEqual(findStarBranches(chart, 'Thiên Thương'), [fixChi(chart.menh + 5)]);
            assert.deepEqual(findStarBranches(chart, 'Thiên Sứ'), [fixChi(chart.menh + 7)]);
            assert.ok(allBoxStars(chart.boxes[fixChi(chart.menh + 5)]).includes('Thiên Thương'));
            assert.ok(allBoxStars(chart.boxes[fixChi(chart.menh + 7)]).includes('Thiên Sứ'));
            assert.equal(chart.boxes[fixChi(chart.menh + 5)].cungName.replace(' / THÂN', ''), 'NÔ BỘC');
            assert.equal(chart.boxes[fixChi(chart.menh + 7)].cungName.replace(' / THÂN', ''), 'TẬT ÁCH');
        }
    }

    // 5c. Exhaustive Hỏa/Linh isThuan branching across all 1,440 valid-parity (can, chi, hour, gender) states
    const expectedHoaLinhStart = (chi) => {
        if ([3, 7, 11].includes(chi)) return [2, 4];
        if ([9, 1, 5].includes(chi)) return [3, 11];
        if ([6, 10, 2].includes(chi)) return [4, 11];
        return [10, 11]; // Hợi-Mão-Mùi: Quanshu/iztro Dậu/Tuất
    };
    let hoaLinhCount = 0;
    for (const { can, chi } of VALID_GIAP_TY_PAIRS) {
        const isDuongYear = can % 2 === 0;
        const [hoaStart, linhStart] = expectedHoaLinhStart(chi);
        for (let hour = 1; hour <= 12; hour++) {
            for (const gender of [1, -1]) {
                hoaLinhCount++;
                const isThuan = (gender === 1 && isDuongYear) || (gender === -1 && !isDuongYear);
                const chart = calculateTuVi(can, chi, 1, 1, hour, gender, false);
                const expectedHoa = isThuan ? fixChi(hoaStart + hour - 1) : fixChi(hoaStart - hour + 1);
                const expectedLinh = isThuan ? fixChi(linhStart - hour + 1) : fixChi(linhStart + hour - 1);
                assert.deepEqual(findStarBranches(chart, 'Hỏa Tinh'), [expectedHoa]);
                assert.deepEqual(findStarBranches(chart, 'Linh Tinh'), [expectedLinh]);
            }
        }
    }
    assert.equal(hoaLinhCount, 1440);

    // 5d. Thiên Quý backward (vanKhuc - day + 2) vs forward (vanKhuc + day - 2) over 360 states
    let thienQuyOverlapCount = 0;
    const overlapDays = new Set();
    for (let hour = 1; hour <= 12; hour++) {
        const expectedXuong = fixChi(11 - hour + 1);
        const expectedKhuc = fixChi(5 + hour - 1);
        for (let day = 1; day <= 30; day++) {
            const chart = calculateTuVi(0, 1, day, 1, hour, 1, false);
            const quang = findStarBranches(chart, 'Ân Quang')[0];
            const quy = findStarBranches(chart, 'Thiên Quý')[0];
            const forwardQuy = fixChi(expectedKhuc + day - 2);
            assert.equal(quang, fixChi(expectedXuong + day - 2));
            assert.equal(quy, fixChi(expectedKhuc - day + 2));
            if (quy === forwardQuy) {
                thienQuyOverlapCount++;
                overlapDays.add(day);
            }
        }
    }
    assert.equal(thienQuyOverlapCount, 60);
    assert.deepEqual([...overlapDays].sort((a, b) => a - b), [2, 8, 14, 20, 26]);

    // 5e. Thiên Trù across 10 stems (Quý -> Tuất=11) + Khôi/Việt + Tràng Sinh/Bác Sĩ/Thái Tuế + Fixed stars
    const expectedThienTru = { 0: 6, 1: 7, 2: 1, 3: 6, 4: 7, 5: 9, 6: 3, 7: 7, 8: 10, 9: 11 };
    for (let can = 0; can < 10; can++) {
        const chi = (can % 2 === 0) ? 1 : 2;
        const chart = calculateTuVi(can, chi, 1, 1, 1, 1, false);
        assert.deepEqual(findStarBranches(chart, 'Thiên Trù'), [expectedThienTru[can]]);
        assert.deepEqual(findStarBranches(chart, 'Thiên Khôi'), [khoiMap[can]]);
        assert.deepEqual(findStarBranches(chart, 'Thiên Việt'), [vietMap[can]]);
        assert.deepEqual(findStarBranches(chart, 'Lộc Tồn'), [locMap[can]]);
        assert.deepEqual(findStarBranches(chart, 'Thiên La'), [5]);
        assert.deepEqual(findStarBranches(chart, 'Địa Võng'), [11]);
        assert.deepEqual(findStarBranches(chart, 'Thiên Không'), [fixChi(chi + 1)]);
        assert.deepEqual(findStarBranches(chart, 'Giải Thần'), [fixChi(11 - chi + 1)]);
        assert.deepEqual(findStarBranches(chart, 'Nguyệt Đức'), [fixChi(6 + chi - 1)]);
    }
    // Bác Sĩ 12 Quan Phủ in badStars vs Thái Tuế 12 Quan Phù in goodStars
    assert.equal(bsArray[11], 'Quan Phủ');
    const bacSiBadBranch = findStarBranches(sample, 'Quan Phủ')[0];
    const thaiTueGoodBranch = findStarBranches(sample, 'Quan Phù')[0];
    assert.ok(sample.boxes[bacSiBadBranch].badStars.map(cleanStarName).includes('Quan Phủ'));
    assert.ok(sample.boxes[thaiTueGoodBranch].goodStars.map(cleanStarName).includes('Quan Phù'));

    // Tràng Sinh 12 starts across all 5 Cục (Thủy & Thổ co-start at Thân=9) and both directions
    assert.equal(tsArray[0], 'Trường Sinh');
    const tsStartByCuc = { 2: 9, 3: 12, 4: 6, 5: 9, 6: 3 };
    for (const { can, chi } of VALID_GIAP_TY_PAIRS.slice(0, 12)) {
        for (const gender of [1, -1]) {
            const chart = calculateTuVi(can, chi, 1, 1, 1, gender, false);
            const cucId = Number(Object.entries(CUC_SO_MAP).find(([, v]) => v === chart.cucInfo)[0]);
            const isDuongYear = can % 2 === 0;
            const isThuan = (gender === 1 && isDuongYear) || (gender === -1 && !isDuongYear);
            const startBranch = tsStartByCuc[cucId];
            for (let i = 0; i < 12; i++) {
                const branch = fixChi(isThuan ? startBranch + i : startBranch - i);
                assert.equal(chart.boxes[branch].trangSinh, tsArray[i]);
            }
        }
    }
});

// ---------------------------------------------------------------------------
// 6. Tuần & Triệt Across All 60 Giáp Tý Pairs
// ---------------------------------------------------------------------------
test('Tuần & Triệt 2-branch symmetric boolean placement across all 60 Giáp Tý pairs', () => {
    const expectedTriet = {
        0: [9, 10], 5: [9, 10],
        1: [7, 8], 6: [7, 8],
        2: [5, 6], 7: [5, 6],
        3: [3, 4], 8: [3, 4],
        4: [1, 2], 9: [1, 2],
    };

    for (const { can, chi } of VALID_GIAP_TY_PAIRS) {
        const chart = calculateTuVi(can, chi, 1, 1, 1, 1, false);
        const tuanBranches = [];
        const trietBranches = [];
        for (let b = 1; b <= 12; b++) {
            assert.equal(typeof chart.boxes[b].isTuan, 'boolean');
            assert.equal(typeof chart.boxes[b].isTriet, 'boolean');
            if (chart.boxes[b].isTuan) tuanBranches.push(b);
            if (chart.boxes[b].isTriet) trietBranches.push(b);
        }

        const chiStartGiap = fixChi(chi - can);
        const expectedTuan = [fixChi(chiStartGiap - 2), fixChi(chiStartGiap - 1)].sort((a, b) => a - b);
        assert.deepEqual(tuanBranches.sort((a, b) => a - b), expectedTuan);
        assert.deepEqual(trietBranches.sort((a, b) => a - b), expectedTriet[can]);
    }
});

// ---------------------------------------------------------------------------
// 7. Tứ Hóa 40 Cells & D-3 Unanimity (36 Unanimous vs 4 Disputed)
// ---------------------------------------------------------------------------
test('Tứ Hóa 40 cells attach to boxes[].goodStars/badStars and D-3 holds exactly 4 disputed cells', () => {
    assert.equal(profilePinsProblem(), null);
    assert.equal(TU_HOA_PROFILE_IDS.length, 5);
    assert.equal(TU_HOA_STEMS.length, 10);
    assert.equal(TU_HOA_SLOTS.length, 4);

    // Layer 1 chart placement for all 10 stems
    const hoaLabels = ['Hóa Lộc', 'Hóa Quyền', 'Hóa Khoa', 'Hóa Kỵ'];
    for (let can = 0; can < 10; can++) {
        const chi = can % 2 === 0 ? 1 : 2;
        const chart = calculateTuVi(can, chi, 5, 3, 4, 1, false);
        const expectedCarriers = tuHoaMap[String(can)];
        assert.equal(expectedCarriers.length, 4);

        expectedCarriers.forEach((carrier, idx) => {
            const carrierBranch = findStarBranches(chart, carrier);
            assert.equal(carrierBranch.length, 1);
            const hoaLabel = hoaLabels[idx];
            const box = chart.boxes[carrierBranch[0]];
            if (idx === 3) {
                assert.ok(box.badStars.map(cleanStarName).includes(hoaLabel));
            } else {
                assert.ok(box.goodStars.map(cleanStarName).includes(hoaLabel));
            }
        });
    }

    // D-3 40-cell unanimous vs disputed partition
    const disputed = [];
    let unanimousCount = 0;
    for (let stemIndex = 0; stemIndex < 10; stemIndex++) {
        const cells = profileCells(stemIndex, TU_HOA_SLOTS);
        for (const cell of cells) {
            assert.equal(
                cell.byProfile.RUNTIME_ENGINE,
                cell.byProfile['iztro-nanpai-2f00e2ab'],
                `RUNTIME_ENGINE vs iztro mismatch on ${cell.stem} ${cell.slot}`,
            );
            if (cell.disputed) {
                disputed.push(`${cell.stem}:${cell.slot}`);
            } else {
                unanimousCount++;
            }
        }
    }
    assert.equal(unanimousCount, 36);
    assert.deepEqual(disputed, ['Canh:hoa_khoa', 'Canh:hoa_ky', 'Tân:hoa_quyen', 'Nhâm:hoa_khoa']);
});

// ---------------------------------------------------------------------------
// 8. DEFAULT_SCHOOL Provenance & Dynamic-vs-Descriptive Switch Bounds (3 vs 7)
// ---------------------------------------------------------------------------
test('DEFAULT_SCHOOL wiring bounds: exactly 3 dynamic keys vs 7 descriptive-only keys', () => {
    const configKeys = Object.keys(DEFAULT_SCHOOL).filter((k) => k !== 'id' && k !== 'label');
    assert.equal(DEFAULT_SCHOOL.id, 'vn-tam-hop-default');
    assert.equal(configKeys.length, 10);

    // 8a. Wired key 1: chuMenhBy ('yearChi' vs 'menhChi')
    const baseMenhYear = calculateTuVi(0, 1, 1, 1, 3, 1, false, { chuMenhBy: 'yearChi' }); // Mệnh=1 (Tí), yearChi=1 (Tí) -> pick hour=2 so Mệnh=12 != yearChi=1
    const diffBase = calculateTuVi(0, 1, 1, 1, 2, 1, false);
    const diffMenhChi = calculateTuVi(0, 1, 1, 1, 2, 1, false, { chuMenhBy: 'menhChi' });
    assert.notEqual(diffBase.menh, 1);
    assert.equal(diffBase.chuMenh, 'Tham Lang'); // yearChi 1 -> Tham Lang
    assert.equal(diffMenhChi.chuMenh, 'Cự Môn'); // menh 12 -> Cự Môn

    // 8b. Wired key 2: vanTinhNham ('dan' vs 'dau' for Can Nhâm = 8)
    const nhamDan = calculateTuVi(8, 1, 1, 1, 1, 1, false);
    const nhamDau = calculateTuVi(8, 1, 1, 1, 1, 1, false, { vanTinhNham: 'dau' });
    assert.deepEqual(findStarBranches(nhamDan, 'Văn Tinh'), [3]);
    assert.deepEqual(findStarBranches(nhamDau, 'Văn Tinh'), [10]);

    // 8c. Wired key 3: luuHaTable ('t1-tan-bien-8-31' vs 'b3-legacy-initial' + unknown RangeError)
    const luuHaDiffStems = [];
    for (let can = 0; can < 10; can++) {
        const chi = can % 2 === 0 ? 1 : 2;
        const c1 = calculateTuVi(can, chi, 1, 1, 1, 1, false, { luuHaTable: 't1-tan-bien-8-31' });
        const c2 = calculateTuVi(can, chi, 1, 1, 1, 1, false, { luuHaTable: 'b3-legacy-initial' });
        assert.equal(c1.luuHaTable, 't1-tan-bien-8-31');
        assert.equal(c2.luuHaTable, 'b3-legacy-initial');
        if (findStarBranches(c1, 'Lưu Hà')[0] !== findStarBranches(c2, 'Lưu Hà')[0]) {
            luuHaDiffStems.push(can);
        }
    }
    assert.deepEqual(luuHaDiffStems, [3, 6, 7]); // Đinh, Canh, Tân
    assert.deepEqual(Object.keys(LUU_HA_TABLES), ['t1-tan-bien-8-31', 'b3-legacy-initial']);
    assert.throws(() => resolveSchool({ luuHaTable: 'non-existent-table' }), RangeError);

    // 8d. All 7 descriptive keys leave calculateTuVi output identical (Ngọ year + Đinh year + leap day15 + 23h)
    const descriptiveProbeArgs = [3, 7, 15, 6, 1, -1, true];
    const baselineSig = chartSignature(calculateTuVi(...descriptiveProbeArgs));
    const overriddenDescriptiveSig = chartSignature(calculateTuVi(...descriptiveProbeArgs, {
        chuThanNgo: 'Hỏa Tinh',
        ducBy: 'month',
        phaToaiBy: 'other',
        duongPhuBy: 'other',
        leapMonth: 'prevMonth',
        tyHour: 'nextDay',
        thienThuongSwap: true,
    }));
    assert.equal(overriddenDescriptiveSig, baselineSig);
    assert.equal(baseMenhYear.schoolId, 'vn-tam-hop-default');
});

// ---------------------------------------------------------------------------
// 9. Brightness (starStatus vs rt-engine / w2 / supBr), Star Groups & Audit Integrity
// ---------------------------------------------------------------------------
test('Brightness tables, supBr / supSet / supGrp contracts & audit artifact integrity', () => {
    // 9a. starStatus.json (22 keys = 14 majors + 8 unsourced rows) vs rt-engine-convention (168/168)
    const starStatusKeys = Object.keys(starStatus);
    assert.equal(starStatusKeys.length, 22);
    assert.equal(getStarStatus('Thiên Trù', 1), 'Thiên Trù');
    assert.equal(getStarStatus('Tử Vi', 3), 'Tử Vi (M)');

    let rtMatchCount = 0;
    const majorCatalog = listCatalogStars().filter((s) => s.category === 'chinh_tinh');
    assert.equal(majorCatalog.length, 14);
    for (const s of majorCatalog) {
        const rtStarCells = rtEngineConvention.cells[s.starId];
        for (let b = 1; b <= 12; b++) {
            assert.equal(starStatus[s.displayName][String(b)], rtStarCells[String(b)].grade);
            rtMatchCount++;
        }
    }
    assert.equal(rtMatchCount, 168);

    // Cross-profile completeness facts in w2-iztro-juan2 and wqc-qing-ws2
    let w2Doc = 0;
    let w2Unres = 0;
    let w2Xian = 0;
    let w2Folded = 0;
    let wqcDoc = 0;
    let wqcInf = 0;
    for (const s of majorCatalog) {
        for (let b = 1; b <= 12; b++) {
            const w2Cell = w2IztroJuan2.cells[s.starId][String(b)];
            if (w2Cell.status === 'DOCUMENTED') w2Doc++;
            else if (w2Cell.status === 'UNRESOLVED') w2Unres++;
            if (Array.isArray(w2Cell.overlay) && w2Cell.overlay.includes('閑')) w2Xian++;
            if (w2Cell.foldedGrade !== undefined && w2Cell.foldedGrade !== w2Cell.grade) w2Folded++;

            const wqcCell = wqcQingWs2.cells[s.starId][String(b)];
            if (wqcCell.status === 'DOCUMENTED') wqcDoc++;
            else if (wqcCell.status === 'INFERRED') wqcInf++;
        }
    }
    assert.equal(w2Doc, 159);
    assert.equal(w2Unres, 9);
    assert.equal(w2Xian, 15);
    assert.equal(w2Folded, 111);
    assert.equal(wqcDoc, 144);
    assert.equal(wqcInf, 24);

    // 9b. supBr contract: pin check, Văn Khúc 9/12 diffs vs starStatus, impossible branches & fail-closed gate
    const supBrProfile = loadSupportingBrightnessProfile();
    assert.deepEqual(SUPBR_CONTRACT_STARS, ['van_khuc', 'kinh_duong', 'da_la']);
    assert.deepEqual([...KINH_DUONG_IMPOSSIBLE_BRANCHES].sort((a, b) => a - b), [3, 6, 9, 12]);
    assert.deepEqual([...DA_LA_IMPOSSIBLE_BRANCHES].sort((a, b) => a - b), [1, 4, 7, 10]);

    const foldToVn = { '廟': 'M', '旺': 'V', '得地': 'Đ', '平和': 'B', '陷': 'H' };
    let khucDiffs = 0;
    for (let b = 1; b <= 12; b++) {
        const cell = supBrProfile.cells.van_khuc[String(b)];
        assert.equal(cell.status, 'DOCUMENTED');
        const supGrade = foldToVn[cell.foldedGrade ?? cell.grade];
        if (supGrade !== starStatus['Văn Khúc'][String(b)]) khucDiffs++;
    }
    assert.equal(khucDiffs, 9);

    // Fail-closed when DK.SUP_BR inactive
    assert.equal(
        evaluateSupBrLeaf({ starId: 'van_khuc', branchId: 1, grades: ['得地'], profile: supBrProfile, active: new Set() }).status,
        'UNRESOLVED',
    );
    // Impossible branches stay UNRESOLVED even with DK.SUP_BR active
    const activeSupBr = new Set([DK.SUP_BR]);
    assert.equal(
        evaluateSupBrLeaf({ starId: 'kinh_duong', branchId: 3, grades: ['陷'], profile: supBrProfile, active: activeSupBr }).status,
        'UNRESOLVED',
    );
    assert.equal(
        evaluateSupBrLeaf({ starId: 'da_la', branchId: 1, grades: ['陷'], profile: supBrProfile, active: activeSupBr }).status,
        'UNRESOLVED',
    );
    // Active reachable branch evaluates cleanly
    assert.equal(
        evaluateSupBrLeaf({ starId: 'van_khuc', branchId: 1, grades: ['得地'], profile: supBrProfile, active: activeSupBr }).status,
        'MATCH',
    );

    // 9c. Star group partitions & impossible co-host pairs verified across 60 Giáp Tý pairs
    assert.equal(SUPSET_JI_B_PRIME.length, 7);
    assert.equal(SUPSET_JI_WIDER_ARM_UNRESOLVED.length, 5);
    assert.equal(SUPSET_SISHA.length, 4);
    assert.equal(SUPCTX_MINOR_STARS.length, 13);
    assert.equal(MALEFIC_STARS.length, 6);
    assert.equal(SUPGRP_ALLOWED_PAIRS.length, 10);
    assert.equal(SUPGRP_NEVER_COHOST_PAIRS.length, 2);

    for (const { can, chi } of VALID_GIAP_TY_PAIRS) {
        const chart = calculateTuVi(can, chi, 1, 1, 1, 1, false);
        assert.notEqual(findStarBranches(chart, 'Kình Dương')[0], findStarBranches(chart, 'Đà La')[0]);
        assert.notEqual(findStarBranches(chart, 'Thiên Khôi')[0], findStarBranches(chart, 'Thiên Việt')[0]);
    }

    assert.equal(
        evalSupSetMatch({
            kind: 'ji',
            hostStarId: 'van_xuong',
            hostStars: new Set(['van_xuong', 'ta_phu']),
            active: new Set([SUPSET_DECISION_KEYS.SUP_JI, DK.SUP_ZONE]),
        }).result,
        'MATCH',
    );
    assert.equal(
        evalSupGrpCohost({
            stars: ['kinh_duong', 'da_la'],
            hostStars: new Set(['kinh_duong', 'da_la']),
            active: new Set([SUPGRP_DECISION_KEY]),
        }).reason,
        'BARRED_COHOST_PAIR',
    );

    // 9d. Audit artifact JSON integrity: existence of every cited file, non-release posture, zero forbidden scoring keys
    const audit = JSON.parse(readFileSync(AUDIT_JSON_PATH, 'utf8'));
    assert.equal(audit.posture.editorialRelease, 'WITHHELD');
    assert.equal(audit.posture.sourceAuthentication, 'UNRESOLVED');
    assert.equal(audit.posture.rights, 'UNRESOLVED');
    assert.equal(audit.posture.engineMutationApplied, false);
    assert.equal(audit.posture.tuviRulesUntouched, true);
    assert.equal(audit.schoolId, DEFAULT_SCHOOL.id);

    const checkFileList = [
        ...audit.auditedFiles.engine,
        ...audit.auditedFiles.calendar,
        ...audit.auditedFiles.serviceAndRouteCallers.actualCallers,
        ...audit.auditedFiles.dataTables,
        ...audit.auditedFiles.domainContractsAndConsumers,
        ...audit.auditedFiles.researchArtifacts,
    ];
    for (const rel of checkFileList) {
        assert.ok(existsSync(path.join(ROOT_DIR, rel)), `Cited audit file missing: ${rel}`);
    }

    const readmePath = path.join(path.dirname(AUDIT_JSON_PATH), 'README.md');
    const readmeText = readFileSync(readmePath, 'utf8');
    const linkRe = /\]\(([^)#]+)(?:#[^)]+)?\)/g;
    for (const match of readmeText.matchAll(linkRe)) {
        const target = match[1];
        if (/^https?:\/\//i.test(target)) continue;
        assert.ok(existsSync(path.resolve(path.dirname(readmePath), target)), `Broken README link: ${target}`);
    }

    const forbiddenKeys = new Set(['score', 'weight', 'points', 'confidence', 'rank', 'percentage']);
    const scanForbiddenKeys = (node) => {
        if (!node || typeof node !== 'object') return;
        if (Array.isArray(node)) {
            node.forEach(scanForbiddenKeys);
            return;
        }
        for (const [k, v] of Object.entries(node)) {
            assert.equal(forbiddenKeys.has(k), false, `Forbidden evaluative key found: ${k}`);
            scanForbiddenKeys(v);
        }
    };
    scanForbiddenKeys(audit);
});
