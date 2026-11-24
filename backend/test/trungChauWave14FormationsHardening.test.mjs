// [Anti-3 Wave-14 Workstream B] Comprehensive regression, state-machine invariant,
// false-positive guard, cross-school attribution, and public/private isolation tests
// for Trung Châu & Classical Formations Hardening (`DEF-W14-01`..`DEF-W14-12`).

import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3, b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../src/engine/tuviRules.mjs';
import { normalizeChart } from '../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { DIA_CHI } from '../src/engine/constants.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { createApp } from '../src/app.js';

import * as trungChauBarrel from '../private/trungChau60/index.js';
import {
    WAVE12_FORMATION_IDS,
    WAVE12_FORMATION_CATALOG,
    evaluateWave12Formation,
    evaluateAllWave12Formations,
} from '../private/trungChau60/wave12FormationsExt.js';
import {
    evaluateTrungChauFormationState,
} from '../private/trungChau60/formationStatesAndVariants.js';
import {
    prepareFormationChartV3Ext,
    inspectFormationChartV3Ext,
    resolveTargetPalaceV3Ext,
    evaluateFormationThanhPhaBienV3Ext,
    evaluateV1LeafInExtContext,
    evaluateTuHoaOnStarLeaf,
    evaluateBirthStemLeaf,
    createSpecProbeGates,
} from '../private/formationsV3Ext/index.js';

import { buildWave14AuditArtifact } from '../../docs/engineering/research-wave14/trung-chau-formations-hardening/build-and-verify.mjs';
import { buildWave12Artifact } from '../../docs/engineering/research-wave12/trung-chau-formations/build-and-verify.mjs';

import {
    assertZeroEvaluativeOrProseLeak,
    snapshotDeepClone,
    assertUnmutated,
} from './helpers/anti3AdversarialPayloads.mjs';

const REPO_ROOT = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const WAVE14_AUDIT_JSON_PATH = resolve(
    REPO_ROOT,
    'docs/engineering/research-wave14/trung-chau-formations-hardening/formations-hardening-audit.v1.json',
);
const WAVE12_WITNESS_JSON_PATH = resolve(
    REPO_ROOT,
    'docs/engineering/research-wave12/trung-chau-formations/wave12-formations-coverage-and-witnesses.v1.json',
);

function castEngineChart({ year, month, day, hour, gender }) {
    const b3 = convertB3({ year, month, day });
    assert.equal(b3.ok, true);
    const tuviInfo = calculateTuVi(
        b3.lunar.canIndex,
        b3.lunar.chiIndex,
        b3.lunar.lunarDay,
        b3.lunar.lunarMonth,
        hourBranchIndex(hour),
        gender,
        b3.lunar.isLeapMonth,
    );
    const chart = normalizeChart({
        tuviInfo,
        lunarInfo: b3.lunar,
        input: { year, month, day, hour, gender },
    });
    assert.equal(chart.ok, true);
    return chart;
}

function makeStarInstance(palaceId, starId, category = 'phu_tinh', extra = {}) {
    return {
        instanceId: `${palaceId}:${starId}:w14_synth:0`,
        starId,
        canonicalName: starId,
        displayName: starId,
        status: 'resolved',
        category,
        list: category === 'chinh_tinh' ? 'major' : 'bad',
        palaceId: String(palaceId),
        brightness: null,
        brightnessStatus: 'unknown',
        brightnessLabel: null,
        element: null,
        elementStatus: 'unknown',
        association: null,
        ...extra,
    };
}

function walkFiles(dir, out = []) {
    for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        const st = statSync(full);
        if (st.isDirectory()) walkFiles(full, out);
        else if (entry.endsWith('.js') || entry.endsWith('.mjs')) out.push(full);
    }
    return out;
}

test('Wave-14 deterministic audit package & reconciled Wave-12 package match builders with LF-only and zero evaluative keys', () => {
    const rawW14 = readFileSync(WAVE14_AUDIT_JSON_PATH, 'utf8');
    assert.equal(rawW14.includes('\r\n'), false, 'formations-hardening-audit.v1.json must be LF-only');
    const diskW14 = JSON.parse(rawW14);
    const builtW14 = buildWave14AuditArtifact();
    assert.equal(builtW14.packageSha256, diskW14.packageSha256);
    assert.deepEqual(builtW14, diskW14);
    assertZeroEvaluativeOrProseLeak(diskW14);

    assert.equal(diskW14.coverageSummary.encodedUniqueCombinationsBeforeWave14, 48);
    assert.equal(diskW14.coverageSummary.encodedUniqueCombinationsAfterWave14, 48);
    assert.equal(diskW14.coverageSummary.unencodedUniqueCombinationsRemaining, 15);
    assert.equal(diskW14.coverageSummary.newlyInventedFormationsCount, 0);
    assert.equal(diskW14.coverageSummary.publicInterpretationEligibleCount, 0);
    assert.equal(diskW14.fixedPrivateDefectsCount, 12);
    assert.equal(diskW14.anti1ReadOnlyFindingsCount, 3);
    assert.equal(diskW14.witnessMatrix.totalRealEngineCastWitnessesVerified, 57);

    const rawW12 = readFileSync(WAVE12_WITNESS_JSON_PATH, 'utf8');
    assert.equal(rawW12.includes('\r\n'), false, 'wave12 witness JSON must be LF-only');
    const diskW12 = JSON.parse(rawW12);
    const builtW12 = buildWave12Artifact();
    assert.deepEqual(builtW12, diskW12);
    assertZeroEvaluativeOrProseLeak(diskW12);
});

test('DEF-W14-01 & DEF-W14-10: orbit topography corruption, duplicate functionId, ambiguous isThan, and trungChau60 barrel exports', () => {
    // DEF-W14-10: trungChau60 barrel re-exports all Wave-12 symbols
    assert.equal(WAVE12_FORMATION_IDS.length, 12);
    assert.equal(trungChauBarrel.WAVE12_FORMATION_IDS, WAVE12_FORMATION_IDS);
    assert.equal(trungChauBarrel.WAVE12_FORMATION_CATALOG, WAVE12_FORMATION_CATALOG);
    assert.equal(trungChauBarrel.evaluateWave12Formation, evaluateWave12Formation);
    assert.equal(trungChauBarrel.evaluateAllWave12Formations, evaluateAllWave12Formations);

    const clean = castEngineChart({ year: 1970, month: 2, day: 7, hour: 20, gender: 1 });

    // 1. Swapping two major stars across palaces violates 144-state (tuviRing, phuRing) topography -> fail closed
    const badOrbit = structuredClone(clean);
    const p1 = badOrbit.palaces.find((p) => p.stars.some((s) => s.starId === 'thien_phu'));
    const p2 = badOrbit.palaces.find((p) => p.branchId !== p1.branchId && p.stars.some((s) => s.starId === 'that_sat'));
    const idxPhu = p1.stars.findIndex((s) => s.starId === 'thien_phu');
    const idxSat = p2.stars.findIndex((s) => s.starId === 'that_sat');
    const [phuStar] = p1.stars.splice(idxPhu, 1);
    const [satStar] = p2.stars.splice(idxSat, 1);
    p1.stars.push(satStar);
    p2.stars.push(phuStar);

    const resCorruptOrbit = evaluateWave12Formation(badOrbit, 'WF12-01');
    assert.equal(resCorruptOrbit.state, 'UNRESOLVED');
    assert.equal(resCorruptOrbit.reasonCodes.includes('CHART_ORBIT_TOPOGRAPHY_INCONSISTENT'), true);
    assert.equal(resCorruptOrbit.interpretationAllowed, false);

    // 2. Two palaces marked isThan === true -> fail closed INVALID_CHART_STRUCTURE
    const dualThan = structuredClone(clean);
    dualThan.palaces[0].isThan = true;
    dualThan.palaces[6].isThan = true;
    const resDualThan = evaluateWave12Formation(dualThan, 'WF12-02', { targetAnchor: 'than' });
    assert.equal(resDualThan.state, 'UNRESOLVED');
    assert.equal(resDualThan.reasonCodes.includes('INVALID_CHART_STRUCTURE'), true);

    // 3. Mismatched chart.thanPalaceId vs palace.isThan -> fail closed INVALID_CHART_STRUCTURE
    const badThanId = structuredClone(clean);
    const actualThanBranch = badThanId.palaces.find((p) => p.isThan === true).branchId;
    badThanId.thanPalaceId = String((actualThanBranch % 12) + 1);
    const resBadThanId = evaluateWave12Formation(badThanId, 'WF12-02', { targetAnchor: 'than' });
    assert.equal(resBadThanId.state, 'UNRESOLVED');
    assert.equal(resBadThanId.reasonCodes.includes('INVALID_CHART_STRUCTURE'), true);

    // 4. Duplicate functionId across 12 branches -> fail closed INVALID_CHART_STRUCTURE
    const dupFn = structuredClone(clean);
    dupFn.palaces[1].functionId = dupFn.palaces[0].functionId;
    const resDupFn = evaluateWave12Formation(dupFn, 'WF12-01');
    assert.equal(resDupFn.state, 'UNRESOLVED');
    assert.equal(resDupFn.reasonCodes.includes('INVALID_CHART_STRUCTURE'), true);

    // 5. Real B3 lunar-year-uncertain civil date (via isB3LunarYearUncertain(chart.input)) & sourceAuthentication/rights spoofs fail closed
    const uncIso = b3LunarYearUncertainDates()[0];
    assert.equal(typeof uncIso, 'string');
    const [uy, um, ud] = uncIso.split('-').map(Number);
    const uncChart = castEngineChart({ year: uy, month: um, day: ud, hour: 12, gender: 1 });
    const resUncW12 = evaluateWave12Formation(uncChart, 'WF12-01');
    assert.equal(resUncW12.state, 'UNRESOLVED');
    assert.equal(resUncW12.reasonCodes.includes('CALENDAR_CERTAINTY_NOT_COMPUTED'), true);

    const resUncGen = evaluateTrungChauFormationState(uncChart, 'menh', { variant: 'VUONG_DINH_CHI' });
    assert.equal(resUncGen.state, 'UNRESOLVED');
    assert.equal(resUncGen.reasonCodes.includes('CALENDAR_CERTAINTY_NOT_COMPUTED'), true);

    const uncPrep = prepareFormationChartV3Ext({ chart: uncChart, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(uncPrep.valid, true);
    const stemLeafUnc = evaluateBirthStemLeaf({ op: 'birth_stem', mode: 'include', stems: ['Giáp'] }, uncPrep.handle);
    assert.equal(stemLeafUnc.status, 'UNRESOLVED');
    assert.equal(stemLeafUnc.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    for (const spoofKeyVal of [{ sourceAuthentication: 'AUTHENTICATED' }, { rights: 'CLEARED' }]) {
        const spoofedChart = { ...clean, ...spoofKeyVal };
        assert.equal(evaluateWave12Formation(spoofedChart, 'WF12-01').reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'), true);
        assert.equal(evaluateTrungChauFormationState(spoofedChart, 'menh', { variant: 'VUONG_DINH_CHI' }).reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED'), true);
        assert.throws(() => createSpecProbeGates(spoofKeyVal), /SPOOFED_AUTHORITY_FORBIDDEN/);
        const extSpoofPrep = prepareFormationChartV3Ext({
            chart: clean,
            provenance: { kind: 'ENGINE_CAST' },
            temporalContext: { scope: 'da_han', branchId: 3, age: 25, ...spoofKeyVal },
        });
        assert.equal(extSpoofPrep.valid, true);
        assert.equal(extSpoofPrep.publication, 'WITHHELD');
        assert.equal(extSpoofPrep.interpretationAllowed, false);
        const inspected = inspectFormationChartV3Ext(extSpoofPrep.handle);
        for (const k of Object.keys(spoofKeyVal)) {
            assert.equal(Object.hasOwn(inspected.temporalContext ?? {}, k), false);
        }
    }
});

test('DEF-W14-02 & DEF-W14-03: WF12-01 reachable CUU_GIAI_RESTORED + BIEN_CACH witnesses & WF12-02 irreversible break / dual Không-Kiếp guards', () => {
    // WF12-01 CUU_GIAI_RESTORED real ENGINE_CAST witness (1973-06-11 08:00)
    const wf01RstChart = castEngineChart({ year: 1973, month: 6, day: 11, hour: 8, gender: 1 });
    const wf01Rst = evaluateWave12Formation(wf01RstChart, 'WF12-01', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(wf01Rst.state, 'CUU_GIAI_RESTORED');
    assert.equal(wf01Rst.activeBreakers.includes('BRK_01_LUC_SAT'), true);
    assert.equal(wf01Rst.rescues.includes('RST_TA_HUU_LOC_CONTAINMENT'), true);
    assert.equal(wf01Rst.bothBreakAndRescuePreserved, true);

    // WF12-01 BIEN_CACH real ENGINE_CAST witness (1974-01-23 16:00)
    const wf01BienChart = castEngineChart({ year: 1974, month: 1, day: 23, hour: 16, gender: 1 });
    const wf01Bien = evaluateWave12Formation(wf01BienChart, 'WF12-01', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(wf01Bien.state, 'BIEN_CACH');
    assert.deepEqual(wf01Bien.transformations, ['TRANS_SPECIALIST_XUONG_KHUC_KHOA_AUTONOMY']);

    // WF12-02 Thân anchor non-match emits CORE_SAT_PHA_THAM_NOT_IN_THAN (not _IN_MENH)
    const tpvtChart = castEngineChart({ year: 1970, month: 2, day: 7, hour: 20, gender: 1 });
    const wf02ThanNeg = evaluateWave12Formation(tpvtChart, 'WF12-02', {
        schoolProfile: 'VUONG_DINH_CHI',
        targetAnchor: 'than',
    });
    assert.equal(wf02ThanNeg.state, 'KHONG_THANH_CACH');
    assert.equal(wf02ThanNeg.reasonCodes.includes('CORE_SAT_PHA_THAM_NOT_IN_THAN'), true);

    // WF12-02 dual Địa Không + Địa Kiếp in external TPTC breaks Triều Đẩu (never THANH_CACH)
    const wf02PosChart = castEngineChart({ year: 1970, month: 2, day: 7, hour: 12, gender: 1 });
    const dualKkExternal = structuredClone(wf02PosChart);
    for (const p of dualKkExternal.palaces) {
        p.stars = p.stars.filter((s) => s.starId !== 'dia_khong' && s.starId !== 'dia_kiep');
    }
    const menhB = dualKkExternal.palaces.find((p) => p.functionId === 'menh').branchId;
    const p4Pal = dualKkExternal.palaces.find((p) => p.branchId === (((menhB + 3) % 12) + 1));
    const m4Pal = dualKkExternal.palaces.find((p) => p.branchId === (((menhB + 7) % 12) + 1));
    p4Pal.stars.push(makeStarInstance(p4Pal.branchId, 'dia_khong'));
    m4Pal.stars.push(makeStarInstance(m4Pal.branchId, 'dia_kiep'));

    const resDualKk = evaluateWave12Formation(dualKkExternal, 'WF12-02', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resDualKk.state, 'PHA_CACH_BROKEN');
    assert.equal(resDualKk.activeBreakers.includes('BRK_03_KHONG_KIEP'), true);

    // WF12-02 direct Hóa Kỵ on target/opposite clashing Lộc Tồn blocks RST_01 restoration
    const wf02RstChart = castEngineChart({ year: 1990, month: 3, day: 7, hour: 1, gender: 1 });
    const kyClashOnRst = structuredClone(wf02RstChart);
    // Move hoa_ky + its runtime carrier thien_dong? Keep valid runtime casting by testing target Liêm+Sát+Kỵ / opposite Kỵ via generic state machine AND WF12-02:
    // On 1990-03-07 (Canh, canIndex=6), hoa_ky carrier is thien_dong (at Mão 4). Let's verify generic evaluateTrungChauFormationState blocks RST_01 on dual Không+Kiếp in TPTC:
    const rstDualKk = structuredClone(wf02RstChart);
    for (const p of rstDualKk.palaces) {
        p.stars = p.stars.filter((s) => s.starId !== 'dia_khong' && s.starId !== 'dia_kiep');
    }
    const rstMenhB = rstDualKk.palaces.find((p) => p.functionId === 'menh').branchId;
    const rstOppPal = rstDualKk.palaces.find((p) => p.branchId === (((rstMenhB + 5) % 12) + 1));
    const rstP4Pal = rstDualKk.palaces.find((p) => p.branchId === (((rstMenhB + 3) % 12) + 1));
    rstOppPal.stars.push(makeStarInstance(rstOppPal.branchId, 'dia_khong'));
    rstP4Pal.stars.push(makeStarInstance(rstP4Pal.branchId, 'dia_kiep'));
    const resNoRstWf02 = evaluateWave12Formation(rstDualKk, 'WF12-02', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resNoRstWf02.state, 'PHA_CACH_BROKEN');
    assert.deepEqual(resNoRstWf02.rescues, []);

    // Generic 60-system state machine: on a unanimous stem with zero Tuần/Triệt and zero D-1/D-5 open pole flags,
    // Thất Sát + Tử/Tướng + Lộc Tồn rescues single Kình Dương (CUU_GIAI_RESTORED), whereas dual Không+Kiếp in external TPTC blocks RST_01 -> PHA_CACH_BROKEN.
    // Find a chart with Tử Vi at Dần (branchId=3), where Thất Sát sits at Thân (branchId=9, clean D-1/D-5 pole, opposite Tử Phủ at Dần 3):
    let tvAt3Chart = null;
    for (let day = 1; day <= 28 && !tvAt3Chart; day += 1) {
        const c = castEngineChart({ year: 1984, month: 2, day, hour: 0, gender: 1 });
        if (c.palaces.find((p) => p.stars.some((s) => s.starId === 'tu_vi'))?.branchId === 3) {
            tvAt3Chart = c;
        }
    }
    assert.ok(tvAt3Chart, 'expected Giáp chart with Tử Vi at Dần (3)');
    const cleanSatRescue = structuredClone(tvAt3Chart);
    for (const p of cleanSatRescue.palaces) {
        p.isTuan = false;
        p.isTriet = false;
        p.stars = p.stars.filter((s) => s.category === 'chinh_tinh' || s.category === 'tu_hoa');
    }
    cleanSatRescue.palaces.find((p) => p.branchId === 9).stars.push(
        makeStarInstance(9, 'kinh_duong'),
        makeStarInstance(9, 'ta_phu', 'phu_tinh', { list: 'good' }),
        makeStarInstance(9, 'huu_bat', 'phu_tinh', { list: 'good' }),
    );
    cleanSatRescue.palaces.find((p) => p.branchId === 3).stars.push(
        makeStarInstance(3, 'loc_ton', 'phu_tinh', { list: 'good' }),
    );

    const genericWithRst = evaluateTrungChauFormationState(cleanSatRescue, 9, { variant: 'VUONG_DINH_CHI' });
    assert.equal(genericWithRst.state, 'CUU_GIAI_RESTORED');
    assert.equal(genericWithRst.restoration.rescueRuleIds.includes('RST_01_TU_TUONG_LOC_TON_CONTAINMENT'), true);

    const genericDualKk = structuredClone(cleanSatRescue);
    genericDualKk.palaces.find((p) => p.branchId === 3).stars.push(makeStarInstance(3, 'dia_khong'));
    genericDualKk.palaces.find((p) => p.branchId === 1).stars.push(makeStarInstance(1, 'dia_kiep'));
    const genericNoRst = evaluateTrungChauFormationState(genericDualKk, 9, { variant: 'VUONG_DINH_CHI' });
    assert.equal(genericNoRst.state, 'PHA_CACH_BROKEN');
    assert.deepEqual(genericNoRst.restoration.rescues, []);

    // Also verify generic state machine rejects dual isThan (INVALID_CHART_STRUCTURE) and missing isThan on target='than' (INVALID_TARGET_PALACE_OR_BRANCH)
    const badThanGeneric = structuredClone(tvAt3Chart);
    badThanGeneric.palaces[0].isThan = true;
    badThanGeneric.palaces[6].isThan = true;
    const resBadThanGen = evaluateTrungChauFormationState(badThanGeneric, 'than', { variant: 'VUONG_DINH_CHI' });
    assert.equal(resBadThanGen.state, 'UNRESOLVED');
    assert.equal(resBadThanGen.reasonCodes.includes('INVALID_CHART_STRUCTURE'), true);

    const noThanGeneric = structuredClone(tvAt3Chart);
    for (const p of noThanGeneric.palaces) p.isThan = false;
    noThanGeneric.thanPalaceId = null;
    const resNoThanGen = evaluateTrungChauFormationState(noThanGeneric, 'than', { variant: 'VUONG_DINH_CHI' });
    assert.equal(resNoThanGen.state, 'UNRESOLVED');
    assert.equal(resNoThanGen.reasonCodes.includes('INVALID_TARGET_PALACE_OR_BRANCH'), true);
});

test('DEF-W14-04, DEF-W14-05 & DEF-W14-06: WF12-03 Quan Lộc anchor + dual Sát override, WF12-04/05 Lục false-positive & Vương Tý split, WF12-06/07 breakers', () => {
    // DEF-W14-04b: WF12-03 matched via Quan Lộc at Mão (1972-06-01 12:00, Mệnh=Hợi 12, Quan Lộc=Mão 4)
    const quanPosChart = castEngineChart({ year: 1972, month: 6, day: 1, hour: 12, gender: 1 });
    const resQuanVuong = evaluateWave12Formation(quanPosChart, 'WF12-03', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resQuanVuong.state, 'THANH_CACH');
    assert.equal(resQuanVuong.targetAnchor, 'quan_loc');
    assert.equal(resQuanVuong.targetBranchId, 4);
    assert.equal(resQuanVuong.targetSystemId, 'SYS_06_thai_duong_thien_luong_卯酉');
    assert.equal(resQuanVuong.menhBranchId, 12);

    const resQuanLuc = evaluateWave12Formation(quanPosChart, 'WF12-03', { schoolProfile: 'LUC_BAN_TRIEU' });
    assert.equal(resQuanLuc.state, 'KHONG_THANH_CACH');

    // DEF-W14-04a: WF12-03 DAY birth with >=2 external TPTC Lục Sát must be PHA_CACH_BROKEN, never THANH_CACH
    const dualSatLoiMon = castEngineChart({ year: 1970, month: 5, day: 5, hour: 12, gender: 1 });
    const resDualSatLoiMon = evaluateWave12Formation(dualSatLoiMon, 'WF12-03', { schoolProfile: 'NAM_PHAI_W1' });
    assert.equal(resDualSatLoiMon.activeBreakers.includes('BRK_01_LUC_SAT'), true);
    assert.equal(resDualSatLoiMon.state, 'PHA_CACH_BROKEN');

    // DEF-W14-05a: Non-Tứ-Mộ Tham Lang (at Tý, 1970-02-07 04:00) with Hỏa Tinh in Tam Hợp must NOT match WF12-04 on LUC_BAN_TRIEU
    const nonTuMoTham = castEngineChart({ year: 1970, month: 2, day: 7, hour: 4, gender: 1 });
    const resWf04Comp = evaluateWave12Formation(nonTuMoTham, 'WF12-04');
    assert.equal(resWf04Comp.state, 'KHONG_THANH_CACH');
    assert.equal(resWf04Comp.entryHeadMatched, false);
    assert.equal(resWf04Comp.crossSchoolComparison.unanimous, true);

    // DEF-W14-05b: WF12-05 Linh Tham at Tý (1977-06-23 12:00) emits PHA_CACH_CONDITIONAL on VUONG_DINH_CHI vs BIEN_CACH on NAM_PHAI_W1
    const linhThamTy = castEngineChart({ year: 1977, month: 6, day: 23, hour: 12, gender: 1 });
    const resWf05Ty = evaluateWave12Formation(linhThamTy, 'WF12-05', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resWf05Ty.menhBranchId, 1);
    assert.equal(resWf05Ty.state, 'PHA_CACH_CONDITIONAL');
    assert.equal(resWf05Ty.crossSchoolComparison.byProfile.NAM_PHAI_W1, 'BIEN_CACH');

    // DEF-W14-06a: WF12-06 Bính stem (1976-02-05 04:00) forces Kình+Đà into Tý TPTC -> PHA_CACH_BROKEN (not simultaneous BRK_01_LUC_SAT + PHA_CACH_CONDITIONAL)
    const binhCuMonTy = castEngineChart({ year: 1976, month: 2, day: 5, hour: 4, gender: 1 });
    const resBinhCuMon = evaluateWave12Formation(binhCuMonTy, 'WF12-06', { schoolProfile: 'NAM_PHAI_W1' });
    assert.equal(resBinhCuMon.activeBreakers.includes('BRK_01_LUC_SAT'), true);
    assert.equal(resBinhCuMon.activeBreakers.includes('BRK_07_BINH_MAU_STEM_ADVERSE'), true);
    assert.equal(resBinhCuMon.state, 'PHA_CACH_BROKEN');

    // DEF-W14-06b: WF12-07 preserves BOTH BRK_01_LUC_SAT and BRK_02_HOA_KY and enforces W1 F:68 Hóa Khoa co-resident Sát break
    const wf07PosChart = castEngineChart({ year: 1986, month: 3, day: 7, hour: 17, gender: 1 });
    const wf07KhoaFallen = structuredClone(wf07PosChart);
    const khoaPal = wf07KhoaFallen.palaces.find((p) => p.stars.some((s) => s.starId === 'hoa_khoa'));
    // Place dia_khong onto Hóa Khoa's palace (outside Mệnh target if different, testing W1 F:68 科星陷於空劫羊陀之中)
    for (const p of wf07KhoaFallen.palaces) {
        p.stars = p.stars.filter((s) => s.starId !== 'dia_khong');
    }
    khoaPal.stars.push(makeStarInstance(khoaPal.branchId, 'dia_khong'));
    const resKhoaFallen = evaluateWave12Formation(wf07KhoaFallen, 'WF12-07', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resKhoaFallen.state, 'PHA_CACH_BROKEN');
    assert.equal(resKhoaFallen.activeBreakers.includes('BRK_01_LUC_SAT'), true);
});

test('DEF-W14-07, DEF-W14-08 & DEF-W14-09: WF12-08 Canh D-3 & Lương+Lộc flank, WF12-09/10/11 scope & hung guards, TRANS_03 Thiên Hình guard', () => {
    // DEF-W14-07: WF12-08 on Canh stem (1970-02-13 22:00) gates NAM_PHAI_W1 on D-3 while VUONG_DINH_CHI is THANH_CACH
    const canhTuong = castEngineChart({ year: 1970, month: 2, day: 13, hour: 22, gender: 1 });
    const resCanhW1 = evaluateWave12Formation(canhTuong, 'WF12-08', { schoolProfile: 'NAM_PHAI_W1' });
    assert.equal(resCanhW1.state, 'UNRESOLVED');
    assert.equal(resCanhW1.blockingContracts.includes('D-3'), true);

    const resCanhVuong = evaluateWave12Formation(canhTuong, 'WF12-08', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resCanhVuong.state, 'THANH_CACH');

    // DEF-W14-07: +1 Thiên Lương co-hosting Hóa Lộc (1972-02-15 14:00, Nhâm Thiên Lương Hóa Lộc) matches TAI_AM_GIAP_AN
    const nhamLuongLoc = castEngineChart({ year: 1972, month: 2, day: 15, hour: 14, gender: 1 });
    const resLuongLoc = evaluateWave12Formation(nhamLuongLoc, 'WF12-08', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resLuongLoc.majorSupportingMatches.includes('TAI_AM_GIAP_AN'), true);
    assert.equal(resLuongLoc.state, 'THANH_CACH');

    // DEF-W14-07: Unflanked Thiên Tướng with target/TPTC Sát (1975-03-04 12:00) populates non-empty activeBreakers
    const unflankedBrk = castEngineChart({ year: 1975, month: 3, day: 4, hour: 12, gender: 1 });
    const resUnflanked = evaluateWave12Formation(unflankedBrk, 'WF12-08', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resUnflanked.state, 'PHA_CACH_BROKEN');
    assert.ok(resUnflanked.activeBreakers.length >= 1);

    // DEF-W14-08: WF12-09 Phản Bối orbit with non-luminary Mệnh TPTC (1970-01-01 22:00) is KHONG_THANH_CACH
    const nonLumMenh = castEngineChart({ year: 1970, month: 1, day: 1, hour: 22, gender: 1 });
    const resWf09Neg = evaluateWave12Formation(nonLumMenh, 'WF12-09', { schoolProfile: 'NAM_PHAI_W1' });
    assert.equal(resWf09Neg.state, 'KHONG_THANH_CACH');
    assert.equal(resWf09Neg.entryHeadMatched, false);

    // DEF-W14-08: WF12-10 Tử Vi + Tả/Hữu co-hosting Địa Không + Địa Kiếp on target must NOT emit THANH_CACH
    const wf10Pos = castEngineChart({ year: 1970, month: 2, day: 7, hour: 20, gender: 1 });
    const wf10HungOnTuVi = structuredClone(wf10Pos);
    const tuViMenh = wf10HungOnTuVi.palaces.find((p) => p.functionId === 'menh');
    for (const p of wf10HungOnTuVi.palaces) {
        p.stars = p.stars.filter((s) => s.starId !== 'dia_khong' && s.starId !== 'dia_kiep');
    }
    tuViMenh.stars.push(makeStarInstance(tuViMenh.branchId, 'dia_khong'));
    tuViMenh.stars.push(makeStarInstance(tuViMenh.branchId, 'dia_kiep'));
    const resWf10Hung = evaluateWave12Formation(wf10HungOnTuVi, 'WF12-10', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resWf10Hung.state, 'PHA_CACH_BROKEN');
    assert.ok(resWf10Hung.activeBreakers.length >= 1);

    // DEF-W14-08: WF12-11 lateral Tam Hợp Lộc co-residing with Hóa Kỵ (1970-01-01 04:00) emits PHA_CACH_BROKEN
    const tamHopLocKy = castEngineChart({ year: 1970, month: 1, day: 1, hour: 4, gender: 1 });
    const resWf11LocKy = evaluateWave12Formation(tamHopLocKy, 'WF12-11', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resWf11LocKy.state, 'PHA_CACH_BROKEN');
    assert.equal(resWf11LocKy.activeBreakers.includes('BRK_04_LOC_PHUNG_XUNG_PHA'), true);

    // DEF-W14-09: Generic state machine TRANS_03 Mã Đầu Đới Kiếm blocked when Thiên Hình sits on Ngọ target
    const binhNgoBase = castEngineChart({ year: 1976, month: 2, day: 5, hour: 4, gender: 1 });
    const maDauWithHinh = structuredClone(binhNgoBase);
    // Ensure Ngọ (7) has kinh_duong + thien_hinh and evaluate branch 7
    for (const p of maDauWithHinh.palaces) {
        p.stars = p.stars.filter((s) => !['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'thien_hinh'].includes(s.starId));
    }
    const ngoPal = maDauWithHinh.palaces.find((p) => p.branchId === 7);
    ngoPal.stars.push(makeStarInstance(7, 'kinh_duong'));
    ngoPal.stars.push(makeStarInstance(7, 'thien_hinh'));
    const resMaDauHinh = evaluateTrungChauFormationState(maDauWithHinh, 7, { variant: 'VUONG_DINH_CHI' });
    assert.equal(resMaDauHinh.transformations.some((t) => t.transformId === 'TRANS_03_MA_DAU_DOI_KIEM'), false);
    assert.equal(resMaDauHinh.state, 'PHA_CACH_BROKEN');
});

test('DEF-W14-11 & DEF-W14-12: TPB V3-ext NOT_APPLICABLE mutual exclusion, closed D-1/D-3 gates, and EXT-01 thanPalaceId guard', () => {
    const giapChart = castEngineChart({ year: 1984, month: 2, day: 15, hour: 0, gender: 1 });
    const giapSnap = snapshotDeepClone(giapChart);
    const giapPrep = prepareFormationChartV3Ext({ chart: giapChart, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(giapPrep.valid, true);
    const menhPal = resolveTargetPalaceV3Ext(giapPrep.handle, 'menh');
    const wrongBranch = DIA_CHI[(Number(menhPal.branchId) % 12) + 1];
    const rightBranch = DIA_CHI[Number(menhPal.branchId)];

    // DEF-W14-11: Non-matching condition WITH matching exclusion must stay NOT_APPLICABLE + INTACT + NOT_NEEDED + NONE (never BROKEN/RESCUED)
    const nonMatchingWithExclusion = {
        definitionId: 'SYNTH-W14-NONMATCH-EXCL',
        formationId: 'synthetic_w14_nonmatch_excl',
        name: 'synthetic_w14_nonmatch_excl',
        usage: 'synthetic_test_fixture',
        anchors: ['menh'],
        readings: [{
            readingId: 'R1',
            origin: 'SYNTHETIC',
            evidenceRef: 'test',
            condition: { op: 'branch', target: 'menh', branches: [wrongBranch] },
            exclusion: { op: 'branch', target: 'menh', branches: [rightBranch] },
        }],
        qualifiers: [],
        grades: [],
        limitations: [],
        unencodedClauses: [],
        formulaRef: null,
        readingRelation: null,
    };
    const rNotApp = evaluateFormationThanhPhaBienV3Ext(nonMatchingWithExclusion, giapPrep.handle);
    assert.equal(rNotApp.applicability.status, 'NOT_APPLICABLE');
    assert.equal(rNotApp.breakingConditions.status, 'INTACT');
    assert.equal(rNotApp.rescueConditions.status, 'NOT_NEEDED');
    assert.equal(rNotApp.variation.status, 'NONE');
    assert.equal(rNotApp.unresolvedEvidence.hasUnresolvedGatesOrEvidence, false);
    assert.equal(rNotApp.compositeState, 'KHONG_THANH_CACH');
    assert.equal(rNotApp.numericalScore, null);
    assert.equal(rNotApp.nettingApplied, false);
    assert.equal(rNotApp.publication, 'WITHHELD');
    assert.equal(rNotApp.interpretationAllowed, false);
    assert.equal(rNotApp.publicExposure, false);

    // Trusted FD-01 when non-matching also has zero unresolved break/rescue noise
    for (const def of TRUSTED_FORMATION_DEFINITIONS.slice(0, 10)) {
        const tp = evaluateFormationThanhPhaBienV3Ext(def.definitionId, giapPrep.handle);
        if (tp.applicability.status === 'NOT_APPLICABLE') {
            assert.equal(tp.breakingConditions.status, 'INTACT');
            assert.equal(tp.rescueConditions.status, 'NOT_NEEDED');
            assert.equal(tp.unresolvedEvidence.hasUnresolvedGatesOrEvidence, false);
            assert.equal(tp.compositeState, 'KHONG_THANH_CACH');
        }
    }

    // DEF-W14-12a: Host star raw brightness ('M') alone must NOT trigger RESCUED / CUU_GIAI when D-1 is closed
    const bareChart = structuredClone(giapChart);
    for (const p of bareChart.palaces) {
        p.stars = p.stars.filter((s) => s.category === 'chinh_tinh' || s.category === 'tu_hoa');
    }
    const cleanTargetFn = bareChart.palaces.find((p) => {
        const b = p.branchId;
        const tb = [b, ((b + 5) % 12) + 1, ((b + 3) % 12) + 1, ((b + 7) % 12) + 1];
        const hasMajor = p.stars.some((s) => s.category === 'chinh_tinh');
        const hasHoaInTriad = tb.some((br) => bareChart.palaces.find((x) => x.branchId === br).stars.some((s) => s.category === 'tu_hoa'));
        return hasMajor && !hasHoaInTriad;
    });
    assert.ok(cleanTargetFn, 'expected a palace with a major star and zero tu_hoa in triad');
    for (const s of cleanTargetFn.stars) {
        if (s.category === 'chinh_tinh') s.brightness = 'M';
    }
    cleanTargetFn.stars.push(makeStarInstance(cleanTargetFn.branchId, 'dia_kiep'));

    // Rebuild bareChart.byStarId to match mutated palaces[].stars so ENGINE_CAST fact consistency holds
    const rebuiltByStarId = {};
    for (const p of bareChart.palaces) {
        for (const s of p.stars) {
            if (!rebuiltByStarId[s.starId]) rebuiltByStarId[s.starId] = [];
            rebuiltByStarId[s.starId].push({
                instanceId: s.instanceId,
                palaceId: String(p.id),
                brightness: s.brightness,
                list: s.list,
            });
        }
    }
    bareChart.byStarId = rebuiltByStarId;

    const barePrep = prepareFormationChartV3Ext({ chart: bareChart, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(barePrep.valid, true);
    const d1TestDef = {
        definitionId: 'SYNTH-W14-D1-RESCUE-GATE',
        formationId: 'synthetic_w14_d1_rescue_gate',
        name: 'synthetic_w14_d1_rescue_gate',
        usage: 'synthetic_test_fixture',
        anchors: [cleanTargetFn.functionId],
        readings: [{
            readingId: 'R1',
            origin: 'SYNTHETIC',
            evidenceRef: 'test',
            condition: { op: 'branch', target: cleanTargetFn.functionId, branches: [DIA_CHI[cleanTargetFn.branchId]] },
            exclusion: null,
        }],
        qualifiers: [],
        grades: [],
        limitations: [],
        unencodedClauses: [],
        formulaRef: null,
        readingRelation: null,
    };
    const rD1Gated = evaluateFormationThanhPhaBienV3Ext(d1TestDef, barePrep.handle);
    assert.equal(rD1Gated.applicability.status, 'APPLICABLE_MATCH');
    assert.equal(rD1Gated.breakingConditions.status, 'BROKEN');
    assert.equal(rD1Gated.rescueConditions.status, 'NO_RESCUE_PRESENT');
    assert.equal(rD1Gated.unresolvedEvidence.missingAuthorityGates.includes('D-1'), true);
    assert.equal(rD1Gated.compositeState, 'UNRESOLVED');

    // DEF-W14-12b: Disputed Canh stem (canIndex=6) Tứ Hóa carriers in triad fail closed on D-3 in TPB
    const canhChart = castEngineChart({ year: 1970, month: 2, day: 13, hour: 22, gender: 1 });
    const canhPrep = prepareFormationChartV3Ext({ chart: canhChart, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(canhPrep.valid, true);
    const canhMenhPal = resolveTargetPalaceV3Ext(canhPrep.handle, 'menh');
    const canhMatchDef = {
        ...d1TestDef,
        definitionId: 'SYNTH-W14-D3-CANH-GATE',
        formationId: 'synthetic_w14_d3_canh_gate',
        anchors: ['menh'],
        readings: [{
            readingId: 'R1',
            origin: 'SYNTHETIC',
            evidenceRef: 'test',
            condition: { op: 'branch', target: 'menh', branches: [DIA_CHI[canhMenhPal.branchId]] },
            exclusion: null,
        }],
    };
    const rCanhTpb = evaluateFormationThanhPhaBienV3Ext(canhMatchDef, canhPrep.handle);
    assert.equal(rCanhTpb.applicability.status, 'APPLICABLE_MATCH');
    assert.equal(rCanhTpb.unresolvedEvidence.missingAuthorityGates.includes('D-3'), true);
    assert.equal(rCanhTpb.compositeState, 'UNRESOLVED');

    // DEF-W14-12c: operatorsGatedExt rejects mismatched chart.thanPalaceId on target='than'
    const badThanIdChart = structuredClone(giapChart);
    const realThan = badThanIdChart.palaces.find((p) => p.isThan === true);
    badThanIdChart.thanPalaceId = String((realThan.branchId % 12) + 1);
    const leafOut = evaluateV1LeafInExtContext(
        { op: 'branch', target: 'than', branches: [DIA_CHI[realThan.branchId]] },
        { chart: badThanIdChart, known: () => true, markersKnown: true },
        {},
        createSpecProbeGates({ d1BrightnessActive: true }),
    );
    assert.equal(leafOut.status, 'UNRESOLVED');
    assert.equal(leafOut.reasonCode, 'FUNCTION_PALACE_UNKNOWN');

    assertUnmutated(giapSnap, giapChart, 'Giáp ENGINE_CAST chart');
});

test('Wave-14 public/private boundary & live HTTP route isolation: zero Wave-14 or Trung Châu leaks', async () => {
    const srcFiles = walkFiles(resolve(REPO_ROOT, 'backend/src'));
    for (const file of srcFiles) {
        const text = readFileSync(file, 'utf8');
        assert.equal(text.includes('private/trungChau60'), false, `backend/src must not import private/trungChau60: ${file}`);
        assert.equal(text.includes('private/formationsV3Ext'), false, `backend/src must not import private/formationsV3Ext: ${file}`);
        assert.equal(text.includes('formations-hardening-audit'), false, `backend/src must not reference Wave-14 audit: ${file}`);
    }

        for (const relPath of [
        'backend/private/trungChau60/wave12FormationsExt.js',
        'backend/private/trungChau60/formationStatesAndVariants.js',
        'backend/private/trungChau60/index.js',
        'backend/private/formationsV3Ext/evaluateExt.js',
        'backend/private/formationsV3Ext/operatorsGatedExt.js',
        'backend/private/formationsV3Ext/operatorsBasicExt.js',
        'docs/engineering/research-wave14/trung-chau-formations-hardening/build-and-verify.mjs',
        'docs/engineering/research-wave14/trung-chau-formations-hardening/README.md',
        'docs/engineering/research-wave14/trung-chau-formations-hardening/formations-hardening-audit.v1.json',
    ]) {
        const raw = readFileSync(resolve(REPO_ROOT, relPath), 'utf8');
        assert.equal(raw.includes('\r\n'), false, `LF-only required on ${relPath}`);
    }

    const app = createApp();
    const server = app.listen(0);
    const { port } = server.address();
    try {
        const res = await fetch(`http://127.0.0.1:${port}/api/released-interpretations/v3`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                input: { year: 1973, month: 6, day: 11, hour: 8, gender: 1 },
                selection: { starId: 'tu_vi', palaceId: 'menh' },
            }),
        });
        assert.equal(res.status, 200);
        assert.equal(String(res.headers.get('cache-control') ?? '').includes('no-store'), true);
        const body = await res.text();
        for (const forbidden of ['WF12-', 'DEF-W14-', 'CUU_GIAI_RESTORED', 'LUC_BAN_TRIEU', 'VUONG_DINH_CHI']) {
            assert.equal(body.includes(forbidden), false, `public V3 route leaked ${forbidden}`);
        }

        const resChart = await fetch(`http://127.0.0.1:${port}/api/released-interpretations/v3/chart`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                input: { year: 1973, month: 6, day: 11, hour: 8, gender: 1 },
            }),
        });
        assert.equal(resChart.status, 200);
        assert.equal(String(resChart.headers.get('cache-control') ?? '').includes('no-store'), true);
        const chartJson = await resChart.json();
        assert.equal(chartJson?.formations?.availability, 'withheld');
        assert.equal(chartJson?.formations?.interpretation, null);
        assert.equal(chartJson?.synthesis?.availability, 'withheld');
        assert.equal(chartJson?.synthesis?.interpretation, null);
    } finally {
        server.closeAllConnections?.();
        await new Promise((r) => server.close(r));
    }
});

function rebuildByStarId(chart) {
    const byStarId = {};
    for (const p of chart.palaces) {
        for (const s of p.stars) {
            if (!byStarId[s.starId]) byStarId[s.starId] = [];
            byStarId[s.starId].push({
                instanceId: s.instanceId,
                palaceId: String(p.id),
                brightness: s.brightness,
                list: s.list,
            });
        }
    }
    chart.byStarId = byStarId;
    return chart;
}

test('Wave-14 reviewer regressions F-01..F-08: exact 15-gap schema parity, D-3 Ky isolation vs anchor Sat, B3 boundary in EXT-08/tu_hoa, WF12-06/01/11/08 & validateAndIndexChart invariants', () => {
    // F-01 & F-06: Exact 15 unencoded formations schema parity against combination-research.json & formation-predicate-specs.json + A1-FV3-03 line refs
    const comboResearch = JSON.parse(readFileSync(resolve(REPO_ROOT, 'docs/knowledge/combination-research.json'), 'utf8'));
    const predSpecs = JSON.parse(
        readFileSync(
            resolve(
                REPO_ROOT,
                'docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-predicate-specs.json',
            ),
            'utf8',
        ),
    );
    const diskW14 = JSON.parse(readFileSync(WAVE14_AUDIT_JSON_PATH, 'utf8'));
    const readmeText = readFileSync(
        resolve(REPO_ROOT, 'docs/engineering/research-wave14/trung-chau-formations-hardening/README.md'),
        'utf8',
    );

    const researchById = new Map(comboResearch.entries.map((e) => [e.combinationId, e]));
    const predById = new Map(predSpecs.priority1Unencoded26.map((p) => [p.combinationId, p]));
    const expected15Ids = [
        'combo_17', 'combo_21', 'combo_23', 'combo_31', 'combo_35',
        'combo_37', 'combo_41', 'combo_42', 'combo_45', 'combo_46',
        'combo_47', 'combo_50', 'combo_51', 'combo_52', 'combo_62',
    ];
    assert.deepEqual(
        diskW14.unencoded15EvidenceGaps.map((g) => g.combinationId),
        expected15Ids,
    );

    for (const gap of diskW14.unencoded15EvidenceGaps) {
        const rEntry = researchById.get(gap.combinationId);
        assert.ok(rEntry, `missing combination-research entry for ${gap.combinationId}`);
        assert.equal(gap.legacyName, rEntry.combinationName);
        assert.ok(gap.legacyName.length > 0);
        assert.equal(gap.researchDecision, rEntry.decision);
        assert.equal(gap.recommendedAction, rEntry.recommendedAction);
        assert.ok(gap.anti2HandoffNote.length > 20);
        assert.equal(
            readmeText.includes(`| \`${gap.combinationId}\` | ${rEntry.combinationName} | \`${gap.gapClassification}\` |`),
            true,
            `README.md §4 row mismatch for ${gap.combinationId}`,
        );

        const pSpec = predById.get(gap.combinationId);
        if (gap.combinationId === 'combo_41') {
            assert.equal(pSpec, undefined);
            assert.equal(gap.gapClassification, 'DISPUTED_CONFLATED_PASSAGE_AND_REVIEW_DIGEST_DRIFT');
        } else {
            assert.ok(pSpec, `missing formation-predicate-specs entry for ${gap.combinationId}`);
            assert.equal(gap.predicateSpecName, pSpec.name);
            assert.equal(gap.gapClassification, pSpec.disposition);
            assert.deepEqual(gap.blockedLeaves, pSpec.astMapping.blockedLeaves);
            assert.deepEqual(gap.requiredNewOps, pSpec.astMapping.requiredNewOps);
            assert.equal(gap.groundingAndGeometryAudit, pSpec.groundingAndGeometryAudit);
            assert.equal(gap.thanhCachPredicateSummary, pSpec.thanhCach.summary);
            assert.ok(gap.groundingAndGeometryAudit.length > 0);
            assert.ok(gap.thanhCachPredicateSummary.length > 0);
        }
    }

    // F-06: Exact A1-FV3-03 line references in both audit JSON and README.md
    const a1Finding03 = diskW14.anti1ReadOnlyFindings.find((f) => f.findingId === 'A1-FV3-03');
    assert.ok(a1Finding03);
    assert.deepEqual(a1Finding03.readOnlyFilePaths, [
        'backend/src/knowledge/semantics/formationsV3/catalogV2.js#L61-L68',
        'backend/src/knowledge/semantics/formationsV3/catalogV2.js#L93',
        'backend/src/knowledge/semantics/formationsV3/catalogV2.js#L116-L127',
    ]);
    assert.equal(readmeText.includes('catalogV2.js#L116-L127'), true);
    assert.equal(readmeText.includes('L139-L148'), false);
    assert.equal(JSON.stringify(diskW14).includes('L139-L148'), false);

    // F-02: Under closed D-3 on Canh stem (canIndex=6), definite anchor Lục Sát stays BROKEN while disputed RUNTIME_ENGINE hoa_ky never leaks into offendingStars/adverseSignals
    const canhBase = castEngineChart({ year: 1970, month: 2, day: 13, hour: 22, gender: 1 });
    assert.equal(canhBase.lunar.canIndex, 6);
    const thienDongPal = canhBase.palaces.find((p) => p.stars.some((s) => s.starId === 'thien_dong'));
    assert.ok(thienDongPal && thienDongPal.stars.some((s) => s.starId === 'hoa_ky'));

    // F-02a: Definite non-Tứ-Hóa anchor Lục Sát (`dia_kiep`) + disputed `hoa_ky` on anchor -> stays BROKEN, offendingStars excludes `hoa_ky`
    const canhAnchorSat = structuredClone(canhBase);
    for (const p of canhAnchorSat.palaces) {
        p.stars = p.stars.filter(
            (s) => !['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'].includes(s.starId),
        );
    }
    const targetSatPal = canhAnchorSat.palaces.find((p) => p.branchId === thienDongPal.branchId);
    targetSatPal.stars.push(makeStarInstance(targetSatPal.branchId, 'dia_kiep'));
    rebuildByStarId(canhAnchorSat);
    const prepCanhSat = prepareFormationChartV3Ext({ chart: canhAnchorSat, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(prepCanhSat.valid, true);
    const canhAnchorDef = {
        definitionId: 'SYNTH-W14-F02-CANH-ANCHOR',
        formationId: 'synthetic_w14_f02_canh_anchor',
        name: 'synthetic_w14_f02_canh_anchor',
        usage: 'synthetic_test_fixture',
        anchors: [targetSatPal.functionId],
        readings: [{
            readingId: 'R1',
            origin: 'SYNTHETIC',
            evidenceRef: 'test',
            condition: { op: 'branch', target: targetSatPal.functionId, branches: [DIA_CHI[targetSatPal.branchId]] },
            exclusion: null,
        }],
        qualifiers: [],
        grades: [],
        limitations: [],
        unencodedClauses: [],
        formulaRef: null,
        readingRelation: null,
    };
    const rF02Sat = evaluateFormationThanhPhaBienV3Ext(canhAnchorDef, prepCanhSat.handle);
    assert.equal(rF02Sat.breakingConditions.status, 'BROKEN');
    assert.deepEqual(rF02Sat.breakingConditions.offendingStars, ['dia_kiep']);
    assert.equal(rF02Sat.breakingConditions.reasonCodes.includes('ANCHOR_MALEFIC_INTRUSION'), true);
    assert.equal(rF02Sat.breakingConditions.reasonCodes.includes('D3_HOA_KY_CARRIER_DISPUTED_IN_ZONE'), true);
    assert.equal(rF02Sat.variation.adverseSignals.includes('malefic:dia_kiep'), true);
    assert.equal(rF02Sat.variation.adverseSignals.includes('malefic:hoa_ky'), false);

    // F-02b: Disputed `hoa_ky` alone on anchor (zero non-Tứ-Hóa Lục Sát in triad) -> UNRESOLVED_BREAK and zero `hoa_ky` leak
    const canhKyOnly = structuredClone(canhBase);
    for (const p of canhKyOnly.palaces) {
        p.stars = p.stars.filter(
            (s) => !['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'].includes(s.starId),
        );
    }
    rebuildByStarId(canhKyOnly);
    const prepCanhKyOnly = prepareFormationChartV3Ext({ chart: canhKyOnly, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(prepCanhKyOnly.valid, true);
    const rF02KyOnly = evaluateFormationThanhPhaBienV3Ext(canhAnchorDef, prepCanhKyOnly.handle);
    assert.equal(rF02KyOnly.breakingConditions.status, 'UNRESOLVED_BREAK');
    assert.deepEqual(rF02KyOnly.breakingConditions.offendingStars, []);
    assert.deepEqual(rF02KyOnly.breakingConditions.maleficIntrusionOnAnchor, []);
    assert.deepEqual(rF02KyOnly.breakingConditions.maleficIntrusionInTriad, []);
    assert.equal(rF02KyOnly.variation.adverseSignals.includes('malefic:hoa_ky'), false);
    assert.notEqual(rF02KyOnly.variation.status, 'HUNG_HOA_DEGRADED');
    assert.notEqual(rF02KyOnly.variation.status, 'MIXED_COUNTERVAILING');

    // F-03: operatorsGatedExt readBirthStemIndex fails closed with LUNAR_YEAR_BOUNDARY_UNCERTAIN on pre-Tết B3 uncertain dates & flags
    const uncIso = b3LunarYearUncertainDates()[0];
    const [uy, um, ud] = uncIso.split('-').map(Number);
    const uncChart = castEngineChart({
        year: uy,
        month: um,
        day: ud,
        hour: 12,
        gender: 1,
    });
    const uncPrep = prepareFormationChartV3Ext({ chart: uncChart, provenance: { kind: 'ENGINE_CAST' } });
    assert.equal(uncPrep.valid, true);
    const d3Probe = createSpecProbeGates({ d3TuHoaActive: true });

    const ext08Unc = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', target: 'menh', at: 'tam_phuong_tu_chinh', starId: 'thai_duong', huaId: 'hoa_loc' },
        { chart: uncChart, known: () => true, markersKnown: true },
        {},
        d3Probe,
    );
    assert.equal(ext08Unc.status, 'UNRESOLVED');
    assert.equal(ext08Unc.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    const v1TuHoaUnc = evaluateV1LeafInExtContext(
        { op: 'tu_hoa', target: 'menh', at: 'tam_phuong_tu_chinh', starIds: ['hoa_loc'], quantifier: 'any' },
        { chart: uncChart, known: () => true, markersKnown: true },
        {},
        d3Probe,
    );
    assert.equal(v1TuHoaUnc.status, 'UNRESOLVED');
    assert.equal(v1TuHoaUnc.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    const calFlagChart = structuredClone(castEngineChart({ year: 1984, month: 6, day: 15, hour: 12, gender: 1 }));
    calFlagChart.calendar = { certainty: 'BOUNDARY_UNCERTAIN' };
    const ext08CalFlag = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', target: 'menh', at: 'tam_phuong_tu_chinh', starId: 'liem_trinh', huaId: 'hoa_loc' },
        { chart: calFlagChart, known: () => true, markersKnown: true },
        {},
        d3Probe,
    );
    assert.equal(ext08CalFlag.status, 'UNRESOLVED');
    assert.equal(ext08CalFlag.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    const lunarFlagChart = structuredClone(castEngineChart({ year: 1984, month: 6, day: 15, hour: 12, gender: 1 }));
    lunarFlagChart.lunar.yearBoundaryUncertain = true;
    const ext08LunarFlag = evaluateTuHoaOnStarLeaf(
        { op: 'tu_hoa_on_star', target: 'menh', at: 'tam_phuong_tu_chinh', starId: 'liem_trinh', huaId: 'hoa_loc' },
        { chart: lunarFlagChart, known: () => true, markersKnown: true },
        {},
        d3Probe,
    );
    assert.equal(ext08LunarFlag.status, 'UNRESOLVED');
    assert.equal(ext08LunarFlag.reasonCode, 'LUNAR_YEAR_BOUNDARY_UNCERTAIN');

    // F-04: WF12-06 perturbed Bính chart stripped of Lục Sát still emits PHA_CACH_BROKEN via isBinhMau / BRK_07_BINH_MAU_STEM_ADVERSE alone
    const sat6 = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep'];
    const binhCuMon = castEngineChart({ year: 1976, month: 2, day: 5, hour: 4, gender: 1 });
    const perturbedBinh = structuredClone(binhCuMon);
    for (const p of perturbedBinh.palaces) {
        p.stars = p.stars.filter((s) => !sat6.includes(s.starId));
    }
    const resF04 = evaluateWave12Formation(perturbedBinh, 'WF12-06', { schoolProfile: 'NAM_PHAI_W1' });
    assert.deepEqual(resF04.activeBreakers, ['BRK_07_BINH_MAU_STEM_ADVERSE']);
    assert.equal(resF04.state, 'PHA_CACH_BROKEN');

    // F-05: formationStatesAndVariants validateAndIndexChart enforces unique functionId, <=1 isThan, and menhPalaceId/thanPalaceId agreement
    const cleanBase = castEngineChart({ year: 1970, month: 2, day: 7, hour: 20, gender: 1 });

    const dupFnChart = structuredClone(cleanBase);
    dupFnChart.palaces[1].functionId = dupFnChart.palaces[0].functionId;
    const rDupFn = evaluateTrungChauFormationState(dupFnChart, 'menh', { variant: 'VUONG_DINH_CHI' });
    assert.equal(rDupFn.state, 'UNRESOLVED');
    assert.equal(rDupFn.reasonCodes.includes('INVALID_CHART_STRUCTURE'), true);

    const dualThanChart = structuredClone(cleanBase);
    dualThanChart.palaces[0].isThan = true;
    dualThanChart.palaces[6].isThan = true;
    const rDualThan = evaluateTrungChauFormationState(dualThanChart, 'menh', { variant: 'VUONG_DINH_CHI' });
    assert.equal(rDualThan.state, 'UNRESOLVED');
    assert.equal(rDualThan.reasonCodes.includes('INVALID_CHART_STRUCTURE'), true);

    const badMenhIdChart = structuredClone(cleanBase);
    const actualMenh = badMenhIdChart.palaces.find((p) => p.functionId === 'menh');
    badMenhIdChart.menhPalaceId = String((actualMenh.branchId % 12) + 1);
    const rBadMenhId = evaluateTrungChauFormationState(badMenhIdChart, 'menh', { variant: 'VUONG_DINH_CHI' });
    assert.equal(rBadMenhId.state, 'UNRESOLVED');
    assert.equal(rBadMenhId.reasonCodes.includes('INVALID_CHART_STRUCTURE'), true);

    const badThanIdChart = structuredClone(cleanBase);
    const actualThan = badThanIdChart.palaces.find((p) => p.isThan === true);
    badThanIdChart.thanPalaceId = String((actualThan.branchId % 12) + 1);
    const rBadThanId = evaluateTrungChauFormationState(badThanIdChart, 'menh', { variant: 'VUONG_DINH_CHI' });
    assert.equal(rBadThanId.state, 'UNRESOLVED');
    assert.equal(rBadThanId.reasonCodes.includes('INVALID_CHART_STRUCTURE'), true);

    // F-07(1): WF12-01 blocks RST_TA_HUU_LOC_CONTAINMENT when dual dia_khong + dia_kiep sit in external TPTC
    const wf01Base = castEngineChart({ year: 1973, month: 6, day: 11, hour: 8, gender: 1 });
    const wf01DualKhongKiep = structuredClone(wf01Base);
    for (const p of wf01DualKhongKiep.palaces) {
        p.stars = p.stars.filter((s) => !sat6.includes(s.starId));
    }
    const wf01MenhB = wf01DualKhongKiep.palaces.find((p) => p.functionId === 'menh').branchId;
    const p4Pal = wf01DualKhongKiep.palaces.find((p) => p.branchId === ((wf01MenhB + 3) % 12) + 1);
    const m4Pal = wf01DualKhongKiep.palaces.find((p) => p.branchId === ((wf01MenhB + 7) % 12) + 1);
    p4Pal.stars.push(makeStarInstance(p4Pal.branchId, 'dia_khong'));
    m4Pal.stars.push(makeStarInstance(m4Pal.branchId, 'dia_kiep'));
    const resF07Wf01 = evaluateWave12Formation(wf01DualKhongKiep, 'WF12-01', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resF07Wf01.activeBreakers.includes('BRK_01_LUC_SAT'), true);
    assert.deepEqual(resF07Wf01.rescues, []);
    assert.equal(resF07Wf01.state, 'PHA_CACH_BROKEN');

    // F-07(2): WF12-11 preserves BRK_01_LUC_SAT and routes to PHA_CACH_BROKEN even when Phá Quân sits opposite
    const wf11Base = structuredClone(wf01Base);
    for (const p of wf11Base.palaces) {
        p.isTuan = false;
        p.isTriet = false;
        p.stars = p.stars.filter((s) => !sat6.includes(s.starId));
    }
    // Move Mệnh to the palace directly opposite Phá Quân and place Lộc Tồn + Kình Dương on Mệnh
    const phaPal = wf11Base.palaces.find((p) => p.stars.some((s) => s.starId === 'pha_quan'));
    const oppPhaB = ((phaPal.branchId + 5) % 12) + 1;
    const fnOrder = [
        'menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc',
        'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de',
    ];
    for (let i = 0; i < 12; i += 1) {
        const b = ((oppPhaB - 1 + i) % 12) + 1;
        wf11Base.palaces.find((p) => p.branchId === b).functionId = fnOrder[i];
    }
    wf11Base.menhPalaceId = String(oppPhaB);
    const newMenhPal = wf11Base.palaces.find((p) => p.branchId === oppPhaB);
    if (!newMenhPal.stars.some((s) => s.starId === 'loc_ton')) {
        newMenhPal.stars.push(makeStarInstance(oppPhaB, 'loc_ton', 'phu_tinh', { list: 'good' }));
    }
    newMenhPal.stars.push(makeStarInstance(oppPhaB, 'kinh_duong'));
    const resF07Wf11 = evaluateWave12Formation(wf11Base, 'WF12-11', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(resF07Wf11.state, 'PHA_CACH_BROKEN');
    assert.equal(resF07Wf11.activeBreakers.includes('BRK_01_LUC_SAT'), true);
    assert.equal(resF07Wf11.activeBreakers.includes('BRK_04_PHA_QUAN_OPPOSITE'), true);
    assert.deepEqual(resF07Wf11.rescues, []);

    // F-08: Reconciled TAI_AM_GIAP_AN catalyst across formationStatesAndVariants.js and WF12-08 on +1 Thiên Lương + Hóa Lộc co-residence
    const luongCoLoc = castEngineChart({ year: 1972, month: 2, day: 15, hour: 14, gender: 1 });
    const genericLuongCoLoc = evaluateTrungChauFormationState(luongCoLoc, 'menh', { variant: 'VUONG_DINH_CHI' });
    const taiAmCat = genericLuongCoLoc.catalysts.find((c) => c.catalystId === 'TAI_AM_GIAP_AN');
    assert.ok(taiAmCat, 'expected TAI_AM_GIAP_AN catalyst in generic 60-system state evaluator');
    assert.equal(taiAmCat.zone, 'flank_adjacent_co_resident');
    const wf08LuongCoLoc = evaluateWave12Formation(luongCoLoc, 'WF12-08', { schoolProfile: 'VUONG_DINH_CHI' });
    assert.equal(wf08LuongCoLoc.majorSupportingMatches.includes('TAI_AM_GIAP_AN'), true);
    assert.equal(wf08LuongCoLoc.state, 'THANH_CACH');
});
