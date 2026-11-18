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
