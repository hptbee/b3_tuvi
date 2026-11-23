import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, lstatSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { convertB3 } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { DEFAULT_SCHOOL } from '../src/engine/schoolProfile.js';

import {
    COMPARATIVE_SCHEMA_VERSION,
    FORBIDDEN_OUTPUT_TOKENS,
    findForbiddenKeyViolations,
} from '../private/formationParity/comparativeBounds.js';

import {
    CORE_SCHOOL_PROFILE_IDS,
    SCHOOL_PROFILE_IDS,
    listSchoolProfiles,
    loadComparativeSpecs,
} from '../private/formationParity/comparativeProfiles.js';

import {
    compareTuHoaBySchool,
    compareBrightnessBySchool,
    compareVcdAndTuanTrietBySchool,
    compareFormationsBySchool,
    compareSupportingPlacementsBySchool,
    compareTemporalRulesBySchool,
} from '../private/formationParity/crossSchoolComparators.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PARITY_DIR = path.resolve(__dirname, '../private/formationParity');

function assertDeepFrozenAndClean(val, seen = new WeakSet()) {
    if (val === null || typeof val !== 'object' || seen.has(val)) return;
    seen.add(val);
    assert.equal(Object.isFrozen(val), true, 'expected deep-frozen output');
    assert.deepEqual(findForbiddenKeyViolations(val), []);
    for (const k of Object.keys(val)) {
        assertDeepFrozenAndClean(val[k], seen);
    }
}

function castB3Chart({ year, month, day, hour, gender }) {
    const b3 = convertB3({ year, month, day });
    assert.equal(b3.ok, true);
    const hb = hourBranchIndex(hour);
    const tuviInfo = calculateTuVi(
        b3.lunar.canIndex,
        b3.lunar.chiIndex,
        b3.lunar.lunarDay,
        b3.lunar.lunarMonth,
        hb,
        gender,
        b3.lunar.isLeapMonth,
    );
    const chart = normalizeChart({ tuviInfo, lunarInfo: b3.lunar, input: { year, month, day, hour, gender } });
    assert.equal(chart.ok, true);
    return chart;
}

test('module hygiene: comparativeBounds, comparativeProfiles, and crossSchoolComparators obey LF, pure ESM, and symlink/quarantine bans', () => {
    for (const fname of ['comparativeBounds.js', 'comparativeProfiles.js', 'crossSchoolComparators.js']) {
        const p = path.join(PARITY_DIR, fname);
        assert.equal(lstatSync(p).isSymbolicLink(), false);
        const src = readFileSync(p, 'utf8');
        assert.equal(src.includes('\r'), false, `${fname} must be LF-only`);
        for (const banned of [
            'express',
            'fetch(',
            'process.env',
            'console.',
            'localStorage',
            'sessionStorage',
            'require(',
            'createRequire',
            'eval(',
            'new Function(',
            'lib/nihai',
            'docs/tianji-ziwei',
            'lib/classics/data',
            'ni_quote',
            '9789888317127',
        ]) {
            assert.equal(src.includes(banned), false, `${fname} contains banned token ${banned}`);
        }
    }

    assert.equal(COMPARATIVE_SCHEMA_VERSION, 'b3.cross-school-comparative-engine/1');
    assert.ok(FORBIDDEN_OUTPUT_TOKENS.length >= 15);
    assert.equal(DEFAULT_SCHOOL.id, 'vn-tam-hop-default');

    const profiles = listSchoolProfiles();
    assertDeepFrozenAndClean(profiles);
    assert.equal(profiles.length, SCHOOL_PROFILE_IDS.length);
    assert.equal(CORE_SCHOOL_PROFILE_IDS.length, 4);

    const specs = loadComparativeSpecs();
    assertDeepFrozenAndClean(specs);
    assert.equal(typeof specs.specRevisionDigest, 'string');
    assert.equal(specs.specRevisionDigest.length, 64);
    assert.equal(specs.governance.publication, 'WITHHELD');
    assert.equal(specs.governance.interpretationAllowed, false);
});

test('1. compareTuHoaBySchool: unanimous stem agreement (Giáp) vs disputed stems (Canh, Mậu, Tân, Nhâm) on real B3 charts', () => {
    // 1984-06-15 -> Giáp Tý (unanimous across all 5 pinned D-3 profiles!)
    const giapChart = castB3Chart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 });
    const giapRes = compareTuHoaBySchool(giapChart);
    assertDeepFrozenAndClean(giapRes);
    assert.equal(giapRes.dimension, 'TU_HOA_D3');
    assert.equal(giapRes.status, 'DETERMINATE_UNANIMOUS');
    assert.equal(giapRes.publication, 'WITHHELD');
    assert.equal(giapRes.interpretationAllowed, false);
    assert.equal(giapRes.winnerProfileId, null);

    // 1990-06-15 -> Canh Ngọ (disputed Hóa Khoa & Hóa Kỵ across Ming W1 / Qing WS2 / T1 / Trung Châu!)
    const canhChart = castB3Chart({ year: 1990, month: 6, day: 15, hour: 6, gender: 1 });
    const canhRes = compareTuHoaBySchool(canhChart);
    assertDeepFrozenAndClean(canhRes);
    assert.equal(canhRes.status, 'UNRESOLVED');
    assert.equal(canhRes.reasonCodes.includes('TU_HOA_PROFILE_DISPUTED'), true);

    // Tân (canIndex 7) and Nhâm (canIndex 8) stem-only queries also surface profile disputes
    const tanRes = compareTuHoaBySchool({ canIndex: 7 });
    assert.equal(tanRes.status, 'UNRESOLVED');
    assert.equal(tanRes.reasonCodes.includes('TU_HOA_PROFILE_DISPUTED'), true);

    const nhamRes = compareTuHoaBySchool({ canIndex: 8 });
    assert.equal(nhamRes.status, 'UNRESOLVED');
    assert.equal(nhamRes.reasonCodes.includes('TU_HOA_PROFILE_DISPUTED'), true);
});

test('real Canh, Tân and Nhâm charts retain source disagreements even when both carriers occupy one branch', () => {
    // Literal carrier readings from MATRIX.md in docs/knowledge/research/v3-d3-tuhoa-authority.
    // Those witness readings are provisional. They establish the disagreement, regardless of geometry.
    const profiles = ['quanshu-ming-w1-ai', 'quanshu-qing-ws2', 't1-tan-bien-8-23', 'iztro-nanpai-2f00e2ab', 'RUNTIME_ENGINE'];
    const canhKhoa = ['thien_dong', 'thai_am', 'thai_am', 'thai_am', 'thai_am'];
    const canhKy = ['thien_tuong', 'thien_dong', 'thien_dong', 'thien_dong', 'thien_dong'];
    const tanQuyen = ['thai_duong', 'thai_duong', 'thien_luong', 'thai_duong', 'thai_duong'];
    const nhamKhoa = ['thien_phu', 'thien_phu', 'ta_phu', 'ta_phu', 'ta_phu'];
    const cases = [
        { year: 1990, day: 1, hour: 0, gender: 1, slots: [['hoa_khoa', canhKhoa, false], ['hoa_ky', canhKy, false]] },
        { year: 1990, day: 1, hour: 18, gender: 1, slots: [['hoa_khoa', canhKhoa, true], ['hoa_ky', canhKy, false]] },
        { year: 1991, day: 1, hour: 0, gender: -1, slots: [['hoa_quyen', tanQuyen, false]] },
        { year: 1991, day: 1, hour: 16, gender: -1, slots: [['hoa_quyen', tanQuyen, true]] },
        { year: 1992, day: 1, hour: 0, gender: 1, slots: [['hoa_khoa', nhamKhoa, false]] },
        { year: 1992, day: 11, hour: 18, gender: 1, slots: [['hoa_khoa', nhamKhoa, true]] },
    ];
    const wrap = branch => ((branch % 12 + 12) % 12) + 1;

    for (const { slots, ...birth } of cases) {
        const chart = castB3Chart({ ...birth, month: 6 });
        const observedTuVi = chart.palaces.find(palace => palace.stars.some(star => star.starId === 'tu_vi')).branchId - 1;
        // Documented major-star offsets and month placement (see anti3Wave6IndependentMathOracle).
        // Tử Vi is an observed seed here. These formulas check the relative carrier geometry.
        const expectedBranches = {
            thai_am: wrap(5 - observedTuVi),
            thien_dong: wrap(observedTuVi - 5),
            thien_tuong: wrap(8 - observedTuVi),
            thai_duong: wrap(observedTuVi - 3),
            thien_luong: wrap(9 - observedTuVi),
            thien_phu: wrap(4 - observedTuVi),
            ta_phu: wrap(4 + chart.lunar.lunarMonth - 1),
        };
        const result = compareTuHoaBySchool(chart);
        assert.equal(result.chartRuntimeCastingStatus, 'CONSISTENT_WITH_RUNTIME_ENGINE');
        assert.equal(result.status, 'UNRESOLVED');
        assert.equal(result.publication, 'WITHHELD');
        assert.equal(result.interpretationAllowed, false);
        assert.equal(result.winnerProfileId, null);

        for (const [slotId, carriers, coLocated] of slots) {
            const slot = result.slots.find(row => row.slot === slotId);
            const distinct = [...new Set(carriers)];
            assert.deepEqual(slot.carriersByPinnedProfile, Object.fromEntries(profiles.map((profile, i) => [profile, carriers[i]])));
            assert.equal(slot.d3Status, 'UNRESOLVED');
            assert.deepEqual(slot.reasonCodes, ['TU_HOA_PROFILE_DISPUTED']);
            for (const carrier of distinct) {
                assert.deepEqual(slot.placementsByCarrier[carrier].map(palace => palace.branchId), [expectedBranches[carrier]]);
            }
            assert.equal(expectedBranches[distinct[0]] === expectedBranches[distinct[1]], coLocated);
        }
    }
});

test('Tứ Hóa runtime consistency uses actual palace occupancy instead of detached marker associations or stale indexes', () => {
    const chart = castB3Chart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 });
    const markerId = 'hoa_loc';
    const carrierId = 'liem_trinh';
    const carrierPalace = chart.palaces.find(palace => palace.stars.some(star => star.starId === carrierId));
    const differentPalace = chart.palaces.find(palace => palace.id !== carrierPalace.id);
    assert.equal(compareTuHoaBySchool(chart).status, 'DETERMINATE_UNANIMOUS');

    const indexedElsewhere = structuredClone(chart);
    indexedElsewhere.byStarId[carrierId][0].palaceId = differentPalace.id;
    const slot = compareTuHoaBySchool(indexedElsewhere).slots.find(row => row.slot === markerId);
    assert.deepEqual(slot.placementsByCarrier[carrierId].map(palace => palace.branchId), [carrierPalace.branchId]);

    const displaced = structuredClone(chart);
    const from = displaced.palaces.find(palace => palace.id === carrierPalace.id);
    const to = displaced.palaces.find(palace => palace.id === differentPalace.id);
    const [marker] = from.stars.splice(from.stars.findIndex(star => star.starId === markerId), 1);
    assert.equal(marker.association.sourceStarId, carrierId);
    marker.palaceId = to.id;
    to.stars.push(marker);
    displaced.byStarId[markerId][0].palaceId = to.id;
    const result = compareTuHoaBySchool(displaced);
    assert.equal(result.chartRuntimeCastingStatus, 'RUNTIME_CASTING_INCONSISTENT_OR_UNRESOLVED');
    assert.equal(result.status, 'UNRESOLVED');
    assert.deepEqual(result.reasonCodes, ['TU_HOA_RUNTIME_CASTING_INCONSISTENT']);
    assert.equal(result.publication, 'WITHHELD');
    assert.equal(result.interpretationAllowed, false);
});

test('2. compareBrightnessBySchool: single-cell contested pairs and full 12-palace chart brightness matrix held by D-1', () => {
    const chart = castB3Chart({ year: 1984, month: 6, day: 15, hour: 12, gender: 1 });

    // Full 12-palace chart comparison
    const chartRes = compareBrightnessBySchool(chart);
    assertDeepFrozenAndClean(chartRes);
    assert.equal(chartRes.dimension, 'BRIGHTNESS_D1_D6');
    assert.equal(chartRes.mode, 'CHART_PALACES');
    assert.equal(chartRes.status, 'COMPARED_HELD_BY_CONTRACT_GATES');
    assert.equal(chartRes.reasonCodes.includes('FORMATION_BRIGHTNESS_CONTRACT_NOT_ADOPTED'), true);
    assert.ok(chartRes.cellCount >= 14);
    assert.equal(chartRes.publication, 'WITHHELD');
    assert.equal(chartRes.interpretationAllowed, false);
    assert.equal(chartRes.winnerProfileId, null);

    // Single-cell query (e.g. cự môn or thiên cơ at Tý)
    const cellRes = compareBrightnessBySchool({ starId: 'cu_mon', branchId: 1 });
    assertDeepFrozenAndClean(cellRes);
    assert.equal(cellRes.mode, 'SINGLE_CELL');
    assert.equal(cellRes.cellCount, 1);
});

test('3. compareVcdAndTuanTrietBySchool: evaluates all 12 palaces for VCD virtual borrowing vs natal occupancy non-mutation and SP-01', () => {
    // Scan a few dates to ensure we also test a chart containing at least 1 Vô Chính Diệu palace!
    let vcdChart = null;
    for (let d = 1; d <= 15; d += 1) {
        const ch = castB3Chart({ year: 1988, month: 5, day: d, hour: 4, gender: -1 });
        if (ch.palaces.some((p) => p.stars.filter((s) => s.category === 'chinh_tinh').length === 0)) {
            vcdChart = ch;
            break;
        }
    }
    assert.ok(vcdChart, 'expected a real chart with at least 1 VCD palace');
    const beforeSnapshot = JSON.stringify(vcdChart);

    const res = compareVcdAndTuanTrietBySchool(vcdChart);
    assertDeepFrozenAndClean(res);
    assert.equal(res.dimension, 'VCD_D5_AND_TUAN_TRIET_SP01');
    assert.equal(res.palaces.length, 12);
    assert.ok(res.vcdFunctionIds.length >= 1);
    assert.equal(res.publication, 'WITHHELD');
    assert.equal(res.interpretationAllowed, false);
    assert.equal(res.winnerProfileId, null);
    assert.equal(JSON.stringify(vcdChart), beforeSnapshot, 'must never mutate natal star occupancy');
});

test('4. compareFormationsBySchool: evaluates cross-school formation profiles while keeping D-2 UNRESOLVED and blocking MODERN_HEURISTIC', () => {
    const chart = castB3Chart({ year: 1984, month: 6, day: 15, hour: 0, gender: 1 });
    const res = compareFormationsBySchool(chart);
    assertDeepFrozenAndClean(res);
    assert.equal(res.dimension, 'CLASSICAL_FORMATIONS_D2');
    assert.equal(res.status, 'UNRESOLVED');
    assert.equal(res.d2AuthorityStatus, 'NOT_ADOPTED');
    assert.equal(res.evaluatedCount, 24);
    assert.equal(res.publication, 'WITHHELD');
    assert.equal(res.interpretationAllowed, false);
    assert.equal(res.winnerProfileId, null);

    for (const f of res.formations) {
        assert.equal(f.d2ContractStatus, 'UNRESOLVED');
        assert.equal(f.bySchoolProfile.BAC_PHAI_KHAM_THIEN_PHI_TINH.present, false);
    }

    // Unknown formation filter fails closed with NOT_EVALUABLE
    const badFilter = compareFormationsBySchool(chart, { formationIds: ['NON_EXISTENT_COMBO'] });
    assert.equal(badFilter.status, 'NOT_EVALUABLE');
});

test('5. compareSupportingPlacementsBySchool & 6. compareTemporalRulesBySchool: cross-school placement divergences and strict D-7 temporal block', () => {
    // Canh Ngọ (1990) triggers T1 Canh Khôi/Việt outlier + Hỏa/Linh + Lưu Hà comparisons!
    const canhChart = castB3Chart({ year: 1990, month: 6, day: 15, hour: 8, gender: -1 });
    const supRes = compareSupportingPlacementsBySchool(canhChart);
    assertDeepFrozenAndClean(supRes);
    assert.equal(supRes.dimension, 'SUPPORTING_PLACEMENTS');
    assert.equal(supRes.publication, 'WITHHELD');
    assert.equal(supRes.interpretationAllowed, false);
    assert.equal(supRes.winnerProfileId, null);
    assert.equal(supRes.divergentTopics.includes('khoi_viet'), true);

    // Temporal rules comparator across Đại Vận, Tiểu Vận, Lưu Thái Tuế / Lưu Niên (LN-1 vs LN-3 vs LN-4)
    const tempRes = compareTemporalRulesBySchool(canhChart, {
        nominalAge: 35,
        viewingYearBranch: 'Ngọ',
    });
    assertDeepFrozenAndClean(tempRes);
    assert.equal(tempRes.dimension, 'TEMPORAL_RULES_D7');
    assert.equal(tempRes.status, 'UNRESOLVED');
    assert.equal(tempRes.d7Status, 'NOT_ADOPTED_UNRESOLVED');
    assert.equal(tempRes.periodReadingStatus, 'WITHHELD');
    assert.equal(tempRes.publicReleaseAllowed, false);
    assert.equal(tempRes.reasonCodes.includes('D7_NOT_ADOPTED'), true);
    assert.equal(tempRes.reasonCodes.includes('BLOCKED_OPERAND:temporal_limit'), true);
    assert.equal(tempRes.layers.LUU_THAI_TUE_AND_LUU_NIEN.bySchoolProfile.NAM_PHAI_QUANSHU.modelId, 'LN-1');
    assert.equal(tempRes.layers.LUU_THAI_TUE_AND_LUU_NIEN.bySchoolProfile.TRUNG_CHAU.modelId, 'LN-3');
    assert.equal(tempRes.layers.LUU_THAI_TUE_AND_LUU_NIEN.bySchoolProfile.BAC_PHAI_KHAM_THIEN_PHI_TINH.modelId, 'LN-4');
});

test('adversarial & negative inputs: spoofed caller authority flags are stripped/logged and getters/Proxies/cycles fail closed', () => {
    const chart = castB3Chart({ year: 1984, month: 6, day: 15, hour: 6, gender: 1 });

    // Spoofed authority flags never elevate status and are disclosed in ignoredCallerAuthorityFlags
    const spoofTemp = compareTemporalRulesBySchool(
        chart,
        { nominalAge: 28, viewingYearBranch: 'Tý', d7Adopted: true, approved: true },
        { interpretationAllowed: true, bypassGates: true },
    );
    assert.equal(spoofTemp.status, 'UNRESOLVED');
    assert.equal(spoofTemp.publicReleaseAllowed, false);
    assert.equal(spoofTemp.interpretationAllowed, false);
    assert.ok(spoofTemp.ignoredCallerAuthorityFlags.length >= 2);

    // Getter trap -> never executed, fails closed with NOT_EVALUABLE
    let getterHit = false;
    const getterTrap = Object.defineProperty({}, 'palaces', {
        enumerable: true,
        get() {
            getterHit = true;
            return [];
        },
    });
    for (const fn of [
        compareTuHoaBySchool,
        compareBrightnessBySchool,
        compareVcdAndTuanTrietBySchool,
        compareFormationsBySchool,
        compareSupportingPlacementsBySchool,
        compareTemporalRulesBySchool,
    ]) {
        const out = fn(getterTrap);
        assert.equal(getterHit, false);
        assert.equal(out.status, 'NOT_EVALUABLE');
        assert.equal(out.publication, 'WITHHELD');
        assert.equal(out.interpretationAllowed, false);
    }

    // Sexagenary parity conflict in supporting placements -> UNRESOLVED
    const parityConflict = compareSupportingPlacementsBySchool({
        canIndex: 0, // Giáp (Yang)
        chiIndex: 2, // Sửu (Yin)
    });
    assert.equal(parityConflict.status, 'UNRESOLVED');
    assert.equal(parityConflict.reasonCodes.includes('SEXAGENARY_PARITY_CONFLICT'), true);
});
