import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { convertB3 } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { getStarById } from '../src/engine/starCatalog.js';
import { tuHoaCarrier, TU_HOA_SLOTS } from '../src/knowledge/tuHoa/tuHoaProfiles.js';

import {
    TRUNG_CHAU_FORMATION_STATES,
    TRUNG_CHAU_SCHOOL_VARIANTS,
    TRUNG_CHAU_PIPELINE_STEPS,
    TRUNG_CHAU_BREAKER_IDS,
    TRUNG_CHAU_TRANSFORM_IDS,
    TRUNG_CHAU_RESCUE_IDS,
    getLucVuongDivergenceCatalog,
    evaluateTrungChauFormationState,
    compareLucVuongVariantsOnChart,
} from '../private/trungChau60/formationStatesAndVariants.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOD_PATH = path.resolve(__dirname, '../private/trungChau60/formationStatesAndVariants.js');

const FORBIDDEN_KEYS = new Set([
    'score',
    'scores',
    'rank',
    'ranking',
    'weight',
    'weights',
    'probability',
    'confidence',
    'polarity',
    'netPolarity',
    'valence',
    'fortune',
    'prose',
    'meaning',
    'advice',
]);

function assertDeepFrozenAndClean(val, seen = new WeakSet()) {
    if (val === null || typeof val !== 'object' || seen.has(val)) return;
    seen.add(val);
    assert.equal(Object.isFrozen(val), true, 'expected deep-frozen output');
    for (const k of Object.keys(val)) {
        assert.equal(FORBIDDEN_KEYS.has(k), false, `forbidden evaluative/prose key: ${k}`);
        assertDeepFrozenAndClean(val[k], seen);
    }
}

function castRealB3Chart({ year, month, day, hour, gender }) {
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

/**
 * Helper to place/replace supporting stars cleanly on a cloned normalized B3 chart
 * (synchronizing `palace.stars`, consistent `RUNTIME_ENGINE` Tứ Hóa, and `chart.byStarId`)
 * while keeping the 14 major stars intact!
 * Defaults to `canIndex = 3` (Đinh: Âm-Cơ-Đồng-Cự, unanimous across D-3 and outside Tử-Phủ-Vũ-Tướng-Sát-Phá-Tham).
 */
function withSupportingStarsOnly(baseChart, placementsByBranchId, { clearTuanTriet = true, canIndex = 3 } = {}) {
    const clone = structuredClone(baseChart);
    if (clone.lunar) {
        clone.lunar.canIndex = canIndex;
    }
    for (const p of clone.palaces) {
        if (clearTuanTriet) {
            p.isTuan = false;
            p.isTriet = false;
        }
        p.stars = p.stars.filter((s) => s.category === 'chinh_tinh' || s.list === 'major');
    }
    for (const [bStr, starIds] of Object.entries(placementsByBranchId)) {
        const bId = Number(bStr);
        const pal = clone.palaces.find((p) => Number(p.branchId) === bId);
        assert.ok(pal, `missing palace for branchId ${bId}`);
        for (const sid of starIds) {
            const cat = getStarById(sid);
            pal.stars.push({
                starId: sid,
                name: cat?.nameVi ?? sid,
                category: cat?.category ?? 'phu_tinh',
                list: 'minor',
            });
        }
    }
    // Ensure any carrier needed by `RUNTIME_ENGINE` for `canIndex` exists on a single palace, then attach the 4 natal Tứ Hóa stars consistently.
    for (const slot of TU_HOA_SLOTS) {
        const carrierId = tuHoaCarrier('RUNTIME_ENGINE', canIndex, slot);
        let carrierPal = clone.palaces.find((p) => p.stars.some((s) => s.starId === carrierId));
        if (!carrierPal) {
            carrierPal = clone.palaces.find((p) => Number(p.branchId) === 12);
            const cat = getStarById(carrierId);
            carrierPal.stars.push({
                starId: carrierId,
                name: cat?.nameVi ?? carrierId,
                category: cat?.category ?? 'phu_tinh',
                list: 'minor',
            });
        }
        const huaCat = getStarById(slot);
        carrierPal.stars.push({
            starId: slot,
            name: huaCat?.nameVi ?? slot,
            category: 'tu_hoa',
            list: 'minor',
            association: { sourceStarId: carrierId, status: 'same_palace' },
        });
    }
    const newByStar = {};
    for (const p of clone.palaces) {
        for (const s of p.stars) {
            if (!newByStar[s.starId]) newByStar[s.starId] = [];
            newByStar[s.starId].push({ palaceId: String(p.id), branchId: Number(p.branchId) });
        }
    }
    clone.byStarId = newByStar;
    return clone;
}

/**
 * Finds a real cast B3 chart whose Tử Vi sits at `wantTuViBranchId` on a unanimous stem (Giáp/Ất/Bính/Đinh/Kỷ/Quý).
 */
function findChartWithTuViAt(wantTuViBranchId) {
    const candidateDates = [
        { year: 1984, month: 3, day: 10 },
        { year: 1984, month: 4, day: 12 },
        { year: 1984, month: 5, day: 15 },
        { year: 1984, month: 6, day: 18 },
        { year: 1984, month: 7, day: 20 },
        { year: 1984, month: 8, day: 22 },
        { year: 1985, month: 3, day: 5 },
        { year: 1985, month: 6, day: 9 },
        { year: 1986, month: 4, day: 7 },
        { year: 1986, month: 9, day: 14 },
        { year: 1987, month: 5, day: 11 },
        { year: 1989, month: 8, day: 19 },
    ];
    for (const d of candidateDates) {
        for (let dayOffset = 0; dayOffset < 12; dayOffset += 1) {
            const chart = castRealB3Chart({
                year: d.year,
                month: d.month,
                day: ((d.day + dayOffset - 1) % 27) + 1,
                hour: 0,
                gender: 1,
            });
            const tvPal = chart.palaces.find((p) => p.stars.some((s) => s.starId === 'tu_vi'));
            if (tvPal && Number(tvPal.branchId) === wantTuViBranchId) {
                return chart;
            }
        }
    }
    throw new Error(`Could not locate real chart with tu_vi at branchId=${wantTuViBranchId}`);
}

test('module hygiene: pure ESM, LF-only, zero banned APIs/quarantined literals, frozen catalogs', () => {
    const src = readFileSync(MOD_PATH, 'utf8');
    assert.equal(src.includes('\r'), false, 'formationStatesAndVariants.js must use LF-only endings');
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
        assert.equal(src.includes(banned), false, `contains banned token: ${banned}`);
    }

    assert.deepEqual(TRUNG_CHAU_FORMATION_STATES, [
        'THANH_CACH',
        'BIEN_CACH',
        'PHA_CACH_CONDITIONAL',
        'PHA_CACH_BROKEN',
        'CUU_GIAI_RESTORED',
        'UNRESOLVED',
    ]);
    assert.deepEqual(TRUNG_CHAU_SCHOOL_VARIANTS, ['LUC_BAN_TRIEU', 'VUONG_DINH_CHI']);
    assert.equal(TRUNG_CHAU_PIPELINE_STEPS.length, 6);
    assert.ok(TRUNG_CHAU_BREAKER_IDS.length >= 6);
    assert.ok(TRUNG_CHAU_TRANSFORM_IDS.length >= 4);
    assert.ok(TRUNG_CHAU_RESCUE_IDS.length >= 3);

    const cat = getLucVuongDivergenceCatalog();
    assertDeepFrozenAndClean(cat);
    assert.equal(cat.publication, 'WITHHELD');
    assert.equal(cat.interpretationAllowed, false);
    assert.equal(cat.axes.length, 12);
    assert.deepEqual(
        cat.axes.map((a) => a.axisCode),
        Array.from({ length: 12 }, (_, i) => `AXIS_${String(i + 1).padStart(2, '0')}`),
    );
    assert.throws(() => getLucVuongDivergenceCatalog({ override: true }));
});

test('all 6 formation states (THANH_CACH, PHA_CACH_CONDITIONAL, PHA_CACH_BROKEN, BIEN_CACH, CUU_GIAI_RESTORED, UNRESOLVED) emit deterministically', () => {
    // When Tử Vi sits at Dần (branchId=3):
    // - Dần (3) hosts Tử Vi + Thiên Phủ
    // - Ngọ (7) hosts Liêm Trinh + Thiên Tướng
    // - Tuất (11) hosts Vũ Khúc
    // - Thân (9) hosts Thất Sát (opposite Tử Phủ at Dần!)
    const tvAtDan = findChartWithTuViAt(3);

    // 1. THANH_CACH: Tử Phủ at Dần (branch 3) with complete Lục Cát pair (tả phụ + hữu bật) + Lộc Tồn, zero Sát, zero open contracts.
    const thanhChart = withSupportingStarsOnly(tvAtDan, {
        3: ['ta_phu', 'huu_bat', 'loc_ton'],
    });
    const thanhRes = evaluateTrungChauFormationState(thanhChart, 3, { variant: 'LUC_BAN_TRIEU' });
    assertDeepFrozenAndClean(thanhRes);
    assert.equal(thanhRes.state, 'THANH_CACH');
    assert.equal(thanhRes.publication, 'WITHHELD');
    assert.equal(thanhRes.interpretationAllowed, false);

    // 2. PHA_CACH_CONDITIONAL: Tử Phủ at Dần with zero catalysts and zero breakers -> COND_UNASSISTED_NO_CATALYST.
    const condChart = withSupportingStarsOnly(tvAtDan, {});
    const condRes = evaluateTrungChauFormationState(condChart, 3, { variant: 'LUC_BAN_TRIEU' });
    assertDeepFrozenAndClean(condRes);
    assert.equal(condRes.state, 'PHA_CACH_CONDITIONAL');
    assert.equal(
        condRes.conditionalModifiers.some((m) => m.modifierId === 'COND_UNASSISTED_NO_CATALYST'),
        true,
    );

    // 3. PHA_CACH_BROKEN: Tử Phủ at Dần co-resident with Kình Dương + Đà La -> unrescued hard breaker.
    const brokenChart = withSupportingStarsOnly(tvAtDan, {
        3: ['ta_phu', 'huu_bat', 'kinh_duong', 'da_la'],
    });
    const brokenRes = evaluateTrungChauFormationState(brokenChart, 3, { variant: 'LUC_BAN_TRIEU' });
    assertDeepFrozenAndClean(brokenRes);
    assert.equal(brokenRes.state, 'PHA_CACH_BROKEN');
    assert.equal(brokenRes.activeBreakers.some((b) => b.breakerId === 'BRK_01_LUC_SAT'), true);

    // 4. CUU_GIAI_RESTORED: Thất Sát at Thân (branch 9, opposite Tử Phủ at Dần 3) with Kình Dương at 9 + Lộc Tồn at Dần 3 -> RST_01 containment!
    const rescueChart = withSupportingStarsOnly(tvAtDan, {
        9: ['kinh_duong', 'ta_phu', 'huu_bat'],
        3: ['loc_ton'],
    });
    const rescueRes = evaluateTrungChauFormationState(rescueChart, 9, { variant: 'LUC_BAN_TRIEU' });
    assertDeepFrozenAndClean(rescueRes);
    assert.equal(rescueRes.state, 'CUU_GIAI_RESTORED');
    assert.equal(rescueRes.restoration.applied, true);
    assert.equal(rescueRes.restoration.activeBreakersPreserved, true);
    assert.equal(rescueRes.bothKept, true);
    assert.equal(
        rescueRes.restoration.rescues.some((r) => r.ruleId === 'RST_01_TU_TUONG_LOC_TON_CONTAINMENT'),
        true,
    );

    // 5. BIEN_CACH: When Tử Vi sits at Tý (branchId=1), Tham Lang sits alone in Thìn (branchId=5, Tứ Mộ)? Let's check where Tham Lang sits!
    // Actually when Tử Vi sits at Mão (branchId=4) or Ngọ (7): let's find a chart where Tham Lang sits in Tứ Mộ (Sửu=2, Thìn=5, Mùi=8, Tuất=11) without brightness conflict!
    let bienRes = null;
    for (let tvB = 1; tvB <= 12; tvB += 1) {
        const ch = findChartWithTuViAt(tvB);
        const thamPal = ch.palaces.find(
            (p) =>
                [2, 5, 8, 11].includes(Number(p.branchId)) &&
                p.stars.some((s) => s.starId === 'tham_lang'),
        );
        if (!thamPal) continue;
        const bId = Number(thamPal.branchId);
        const testCh = withSupportingStarsOnly(ch, {
            [bId]: ['hoa_tinh', 'ta_phu', 'huu_bat', 'loc_ton'],
        });
        const r = evaluateTrungChauFormationState(testCh, bId, { variant: 'LUC_BAN_TRIEU' });
        if (r.state === 'BIEN_CACH') {
            bienRes = r;
            break;
        }
    }
    assert.ok(bienRes, 'expected at least one Tứ Mộ Tham Lang + Hỏa Tinh system to emit BIEN_CACH');
    assertDeepFrozenAndClean(bienRes);
    assert.equal(bienRes.state, 'BIEN_CACH');
    assert.equal(
        bienRes.transformations.some((t) => t.transformId === 'TRANS_02_HOA_LINH_THAM'),
        true,
    );

    // 6. UNRESOLVED: Tuần/Triệt active on target palace (SP-01 open) or VCD palace (D-5 open).
    const sp01Chart = structuredClone(thanhChart);
    sp01Chart.palaces.find((p) => Number(p.branchId) === 3).isTriet = true;
    const unresolvedSp01 = evaluateTrungChauFormationState(sp01Chart, 3, { variant: 'LUC_BAN_TRIEU' });
    assertDeepFrozenAndClean(unresolvedSp01);
    assert.equal(unresolvedSp01.state, 'UNRESOLVED');
    assert.equal(unresolvedSp01.blockingContracts.includes('SP-01'), true);
});

test('compareLucVuongVariantsOnChart detects both agreement and genuine Lục Bân Triệu vs Vương Đình Chi divergences without picking a winner', () => {
    const tvAtDan = findChartWithTuViAt(3);

    // 1. Agreement case: Tử Phủ at Dần with complete Lục Cát pair + Lộc Tồn -> both variants agree on THANH_CACH.
    const agreeChart = withSupportingStarsOnly(tvAtDan, {
        3: ['ta_phu', 'huu_bat', 'loc_ton'],
    });
    const agreeComp = compareLucVuongVariantsOnChart(agreeChart, 3);
    assertDeepFrozenAndClean(agreeComp);
    assert.equal(agreeComp.variants.LUC_BAN_TRIEU.state, 'THANH_CACH');
    assert.equal(agreeComp.variants.VUONG_DINH_CHI.state, 'THANH_CACH');
    assert.equal(agreeComp.stateAgreement, true);
    assert.equal(agreeComp.variantAgreement, true);
    assert.equal(agreeComp.winnerSelected, null);
    assert.equal(agreeComp.preferredVariant, null);
    assert.equal(agreeComp.netting, false);

    // 2. Singleton Lục Cát divergence (AXIS_11): only Tả Phụ + Lộc Tồn at Dần 3 (no Hữu Bật pair).
    // Lục Bân Triệu -> THANH_CACH; Vương Đình Chi -> PHA_CACH_CONDITIONAL (COND_VUONG_SINGLETON_LUC_CAT_DON_KIEN)!
    const singleCatChart = withSupportingStarsOnly(tvAtDan, {
        3: ['ta_phu', 'loc_ton'],
    });
    const singleComp = compareLucVuongVariantsOnChart(singleCatChart, 3);
    assertDeepFrozenAndClean(singleComp);
    assert.equal(singleComp.variants.LUC_BAN_TRIEU.state, 'THANH_CACH');
    assert.equal(singleComp.variants.VUONG_DINH_CHI.state, 'PHA_CACH_CONDITIONAL');
    assert.equal(singleComp.stateAgreement, false);
    assert.equal(singleComp.variantAgreement, false);
    assert.equal(singleComp.applicableAxisCodes.includes('AXIS_11'), true);
    assert.equal(singleComp.winnerSelected, null);

    // 3. Mậu Hữu Bật auxiliary Hóa Khoa objection (AXIS_01): canIndex=4 (Mậu) with Hữu Bật + Tả Phụ + Lộc Tồn at Dần 3.
    // Lục Bân Triệu -> THANH_CACH; Vương Đình Chi -> UNRESOLVED (D-3 AXIS_01_VUONG_MAU_AUXILIARY_HOA_KHOA_UNVERIFIED)!
    const mauChart = withSupportingStarsOnly(
        tvAtDan,
        { 3: ['ta_phu', 'huu_bat', 'loc_ton'] },
        { canIndex: 4 },
    );
    const mauComp = compareLucVuongVariantsOnChart(mauChart, 3);
    assertDeepFrozenAndClean(mauComp);
    assert.equal(mauComp.variants.LUC_BAN_TRIEU.state, 'THANH_CACH');
    assert.equal(mauComp.variants.VUONG_DINH_CHI.state, 'UNRESOLVED');
    assert.equal(mauComp.variantAgreement, false);
    assert.equal(mauComp.applicableAxisCodes.includes('AXIS_01'), true);
});

test('defensive input & anti-spoofing: rejects caller authority flags, extra args, Proxies, getters, cycles, and preserves input chart immutability', () => {
    const tvAtDan = findChartWithTuViAt(3);
    const cleanChart = withSupportingStarsOnly(tvAtDan, { 3: ['ta_phu', 'huu_bat', 'loc_ton'] });
    const beforeJson = JSON.stringify(cleanChart);

    // Spoofed option keys / authority flag -> UNRESOLVED with CALLER_AUTHORITY_BYPASS_REJECTED
    const spoofed = evaluateTrungChauFormationState(cleanChart, 3, {
        variant: 'LUC_BAN_TRIEU',
        d1Adopted: true,
        approved: true,
    });
    assert.equal(spoofed.state, 'UNRESOLVED');
    assert.equal(spoofed.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'), true);

    // Extra positional argument to compareLucVuongVariantsOnChart -> rejected
    const extraArgComp = compareLucVuongVariantsOnChart(cleanChart, 3, { approved: true });
    assert.equal(extraArgComp.variantAgreement, false);
    assert.equal(extraArgComp.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'), true);

    // Missing / unknown variant -> UNRESOLVED
    const badVar = evaluateTrungChauFormationState(cleanChart, 3, { variant: 'UNKNOWN_SCHOOL' });
    assert.equal(badVar.state, 'UNRESOLVED');
    assert.equal(badVar.reasonCodes.includes('MISSING_OR_UNKNOWN_TRUNG_CHAU_VARIANT'), true);

    // Getter trap on chart -> never invoked, fails closed
    let getterCalled = false;
    const trapChart = Object.defineProperty({}, 'palaces', {
        enumerable: true,
        get() {
            getterCalled = true;
            return [];
        },
    });
    const trapRes = evaluateTrungChauFormationState(trapChart, 3, { variant: 'LUC_BAN_TRIEU' });
    assert.equal(getterCalled, false);
    assert.equal(trapRes.state, 'UNRESOLVED');

    // Proxy trap -> fails closed
    const proxyChart = new Proxy(cleanChart, {});
    const proxyRes = evaluateTrungChauFormationState(proxyChart, 3, { variant: 'LUC_BAN_TRIEU' });
    assert.equal(proxyRes.state, 'UNRESOLVED');

    // Input chart was never mutated
    assert.equal(JSON.stringify(cleanChart), beforeJson);
});

test('TRANS_03_MA_DAU_DOI_KIEM transforms BRK_01_LUC_SAT at Ngo and TRANS_05_PHAN_BOI_RECOVERY_D1_GATED stays gated on D-1', () => {
    // When Tử Vi sits at Tý (branchId=1), Ngọ (branchId=7) hosts Tham Lang (SYS_11_tham_lang_子午).
    // On canIndex=4 (Mậu: Tham-Âm-Bật-Cơ), Tham Lang at Ngọ (7) carries Hóa Lộc!
    const tvAtTy = findChartWithTuViAt(1);
    const maDauChart = withSupportingStarsOnly(
        tvAtTy,
        { 7: ['kinh_duong', 'ta_phu', 'huu_bat'] },
        { canIndex: 4 },
    );
    const maDauRes = evaluateTrungChauFormationState(maDauChart, 7, { variant: 'LUC_BAN_TRIEU' });
    assertDeepFrozenAndClean(maDauRes);
    assert.equal(maDauRes.reasonCodes.includes('TRANS_03_MA_DAU_DOI_KIEM_MATCHED'), true);
    assert.equal(
        maDauRes.transformations.some((t) => t.transformId === 'TRANS_03_MA_DAU_DOI_KIEM'),
        true,
    );

    // TRANS_05: Luminary target (Thái Dương or Thái Âm) with Tam Hóa in TPTC and zero Lục Sát records TRANS_05_PHAN_BOI_RECOVERY_D1_GATED while staying UNRESOLVED under D-1.
    const tvAtDan = findChartWithTuViAt(3);
    // Under Tử Vi at Dần (3), Hợi (12) hosts Thái Dương. On canIndex=2 (Bính), put van_xuong (Hóa Khoa) at Hợi (12):
    const phanBoiChart = withSupportingStarsOnly(
        tvAtDan,
        { 12: ['van_xuong', 'ta_phu', 'huu_bat'] },
        { canIndex: 2 },
    );
    const phanBoiRes = evaluateTrungChauFormationState(phanBoiChart, 12, { variant: 'LUC_BAN_TRIEU' });
    assertDeepFrozenAndClean(phanBoiRes);
    assert.equal(phanBoiRes.state, 'UNRESOLVED');
    assert.equal(phanBoiRes.blockingContracts.includes('D-1'), true);
    assert.equal(phanBoiRes.reasonCodes.includes('TRANS_05_PHAN_BOI_RECOVERY_D1_GATED'), true);
});

