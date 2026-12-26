import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { createSimulatedAdoption } from '../src/knowledge/semantics/domainContracts/simulation.js';
import { DK } from '../src/knowledge/semantics/domainContracts/contracts.js';
import {
    PRIORITIZED_TINH_HE_PALACES,
    REGIME_DA_SOURCE_ATTRIBUTION,
    REGIME_DB_TYPED_BADGE_VI,
    UNVARIANTED_SECONDARY_PALACES,
    evaluateSharedTinhHe60,
    inspectSharedTinhHeCatalog,
} from '../src/knowledge/semantics/starSystems60/sharedTinhHeRuntime.js';
import {
    evaluateAdvancedStructural,
    handleAdvancedStructuralRequest,
} from '../src/knowledge/semantics/advancedStructural/index.js';

const REPO_ROOT = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));
const AUTHORITY = loadPublishedDomainAuthority();

// 12 real ENGINE_CAST solar birth inputs covering all 12 Tử Vi branches (1..12) -> all 144 bijective cells
const TWELVE_ORBIT_INPUTS = Object.freeze([
    { year: 1990, month: 3, day: 1, hour: 19, gender: 1, expectedTuVi: 1 },
    { year: 1992, month: 11, day: 25, hour: 21, gender: 1, expectedTuVi: 2 },
    { year: 1987, month: 3, day: 1, hour: 17, gender: 1, expectedTuVi: 3 },
    { year: 1984, month: 1, day: 10, hour: 2, gender: 1, expectedTuVi: 4 },
    { year: 1984, month: 1, day: 5, hour: 18, gender: 1, expectedTuVi: 5 },
    { year: 1984, month: 1, day: 10, hour: 22, gender: 1, expectedTuVi: 6 },
    { year: 1984, month: 1, day: 4, hour: 11, gender: 1, expectedTuVi: 7 },
    { year: 1984, month: 2, day: 1, hour: 15, gender: 1, expectedTuVi: 8 },
    { year: 1991, month: 2, day: 28, hour: 11, gender: 1, expectedTuVi: 9 },
    { year: 1984, month: 1, day: 3, hour: 14, gender: 1, expectedTuVi: 10 },
    { year: 1984, month: 1, day: 20, hour: 6, gender: 1, expectedTuVi: 11 },
    { year: 1984, month: 1, day: 2, hour: 8, gender: 1, expectedTuVi: 12 },
]);

const FALSIFIED_LOCATORS = new Set([
    'w1_dingju_C.txt:19',
    'w1_dingju_C.txt:29',
    'w1_dingju_C.txt:110',
    'w1_tongyuan_D.txt:27',
    'w1_tongyuan_D.txt:43',
    'w1_tongyuan_D.txt:44',
    'w1_tongyuan_E.txt:21',
    'w1_tongyuan_E.txt:61',
    'w1_tongyuan_E.txt:87',
    'w1_gusui_F.txt:68',
]);

test('Phase D fail-closed authority gate: rejects missing, null, forged, simulated authority and spoofed options', () => {
    const sampleBirth = TWELVE_ORBIT_INPUTS[0];
    const forged = { mode: 'OWNER_ADOPTION_V1_V2', adopted: true, simulated: false, decisions: [DK.OD_TINHHE_DERIVED_01] };
    const simulated = createSimulatedAdoption([DK.OD_TINHHE_DERIVED_01]);

    for (const badAuth of [undefined, null, {}, forged, simulated]) {
        const catRes = inspectSharedTinhHeCatalog({ authority: badAuth });
        assert.equal(catRes.ok, false);
        assert.equal(catRes.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(catRes.reasonCode, 'UNRESOLVED_AUTHORITY');

        const evalRes = evaluateSharedTinhHe60(sampleBirth, { authority: badAuth });
        assert.equal(evalRes.ok, false);
        assert.equal(evalRes.status, 'UNRESOLVED_AUTHORITY');
        assert.equal(evalRes.reasonCode, 'UNRESOLVED_AUTHORITY');
    }

    const spoofRes = evaluateSharedTinhHe60(sampleBirth, { authority: AUTHORITY, bypassGates: true });
    assert.equal(spoofRes.ok, false);
    assert.equal(spoofRes.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');
});

test('Phase D catalog: all 60 systems valid, 46/60 D-A verified spans, 14/60 NO_NON_FALSIFIED_CLASSICAL_VERSE, 0 falsified anchors emitted', () => {
    const cat = inspectSharedTinhHeCatalog({ authority: AUTHORITY });
    assert.equal(cat.ok, true);
    assert.equal(cat.totalSystems, 60);
    assert.equal(cat.totalVcdAxes, 12);
    assert.equal(cat.bijectiveCellCount, 144);
    assert.equal(cat.explicitTrungChauPrintVerified, false);
    assert.equal(cat.sbZzQuarantined, true);
    assert.equal(cat.borrowedStarsMutateOccupancy, false);
    assert.equal(cat.scoring, 'NONE');
    assert.equal(cat.netting, false);
    assert.equal(cat.winner, null);

    assert.equal(cat.regimeDASummary.verifiedSystemCount, 46);
    assert.equal(cat.regimeDASummary.noValidVerseSystemCount, 14);
    assert.equal(cat.regimeDASummary.falsifiedPositiveAnchorsEmitted, 0);
    assert.equal(cat.regimeDASummary.sourceAttribution, REGIME_DA_SOURCE_ATTRIBUTION);

    for (const sys of cat.systems) {
        for (const sp of sys.verifiedClassicalSpans) {
            assert.equal(sp.sourceAttribution, REGIME_DA_SOURCE_ATTRIBUTION);
            assert.equal(FALSIFIED_LOCATORS.has(sp.locator), false, `Falsified locator leaked into ${sys.shortCode}: ${sp.locator}`);
            assert.doesNotMatch(sp.sourceAttribution, /Trung Châu/i);
        }
        for (const fv of sys.quarantinedFalsifiedVariants) {
            assert.equal(fv.positiveAnchorAllowed, false);
            assert.ok(
                fv.classification === 'FALSIFIED_CLASSICAL_VARIANT' || fv.classification === 'PARTIALLY_FALSIFIED_CLASSICAL_VARIANT',
                `${sys.shortCode} falsified tag`,
            );
        }
    }

    // Regime D-B palace matrix: 60/60 prioritized palaces, 0/60 on phu_mau/no_boc/huynh_de
    assert.deepEqual(cat.regimeDBSummary.prioritizedPalaces, [...PRIORITIZED_TINH_HE_PALACES]);
    assert.deepEqual(cat.regimeDBSummary.unvariantedSecondaryPalaces, [...UNVARIANTED_SECONDARY_PALACES]);
    assert.equal(cat.regimeDBSummary.typedBadgeVi, REGIME_DB_TYPED_BADGE_VI);
    for (const pid of PRIORITIZED_TINH_HE_PALACES) {
        assert.equal(cat.regimeDBSummary.palaceApplicability[pid].applicableSystemCount, 60, `${pid} must cover 60/60`);
    }
    for (const pid of UNVARIANTED_SECONDARY_PALACES) {
        assert.equal(cat.regimeDBSummary.palaceApplicability[pid].applicableSystemCount, 0, `${pid} must stay locked at 0/60`);
    }
});

test('Phase D errata regressions: SYS_04 typo fixed, SYS_19/SYS_22/SYS_49/SYS_03/SYS_13/SYS_05/SYS_41/SYS_56/SYS_60 falsified lines quarantined', () => {
    const rawJsonText = fs.readFileSync(
        path.join(REPO_ROOT, 'docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/sixty-star-systems-conditional-semantics.json'),
        'utf8',
    );
    assert.equal(rawJsonText.includes('w1_tongyuan_E.txt:178'), false, 'SYS_04 typo w1_tongyuan_E.txt:178 must be completely removed');
    assert.equal(rawJsonText.includes('w1_tongyuan_D.txt:178'), true, 'SYS_04 fixed locator w1_tongyuan_D.txt:178 must be present');

    const rawDoc = JSON.parse(rawJsonText);
    const f68Anchor = rawDoc.witnessLineAnchors.find((w) => w.anchorId === 'W1_F_68_FALSIFIED_SUN_TUAT_MOON_MAO');
    assert.ok(f68Anchor, 'W1_F_68_FALSIFIED_SUN_TUAT_MOON_MAO anchor must exist');
    assert.equal(f68Anchor.geometricStatus, 'FALSIFIED_CLASSICAL_VARIANT');
    assert.equal(f68Anchor.positiveInterpretiveAnchorAllowed, false);

    const cat = inspectSharedTinhHeCatalog({ authority: AUTHORITY });
    const byCode = new Map(cat.systems.map((s) => [s.shortCode, s]));

    // SYS_04: fixed erratum note recorded, no page header citation
    const sys04 = byCode.get('SYS_04');
    assert.equal(sys04.regimeDAStatus, 'NO_NON_FALSIFIED_CLASSICAL_VERSE');
    assert.equal(sys04.errataNotes[0].previousTypoLocator, 'w1_tongyuan_E.txt:178');
    assert.equal(sys04.errataNotes[0].correctedLocator, 'w1_tongyuan_D.txt:178');

    // SYS_19: w1_gusui_F.txt:68 quarantined; only w1_tongyuan_D.txt:136 in verifiedClassicalSpans
    const sys19 = byCode.get('SYS_19');
    assert.equal(sys19.regimeDAStatus, 'VERIFIED_CLASSICAL_AXIS_VERSE');
    assert.deepEqual(sys19.verifiedClassicalSpans.map((s) => s.locator), ['w1_tongyuan_D.txt:136']);
    assert.deepEqual(sys19.quarantinedFalsifiedVariants.map((s) => s.locator), ['w1_gusui_F.txt:68']);

    // SYS_22: C:29 and C:110 quarantined, 0 verified spans
    const sys22 = byCode.get('SYS_22');
    assert.equal(sys22.regimeDAStatus, 'NO_NON_FALSIFIED_CLASSICAL_VERSE');
    assert.equal(sys22.verifiedClassicalSpans.length, 0);
    assert.deepEqual(sys22.quarantinedFalsifiedVariants.map((s) => s.locator).sort(), ['w1_dingju_C.txt:110', 'w1_dingju_C.txt:29']);

    // SYS_49: D:44 quarantined, only F:30 verified
    const sys49 = byCode.get('SYS_49');
    assert.equal(sys49.regimeDAStatus, 'VERIFIED_CLASSICAL_AXIS_VERSE');
    assert.deepEqual(sys49.verifiedClassicalSpans.map((s) => s.locator), ['w1_gusui_F.txt:30']);
    assert.deepEqual(sys49.quarantinedFalsifiedVariants.map((s) => s.locator), ['w1_tongyuan_D.txt:44']);

    // SYS_03, SYS_05, SYS_13, SYS_41, SYS_56, SYS_60: 0 positive anchors emitted, all falsified variants quarantined
    for (const code of ['SYS_03', 'SYS_05', 'SYS_13', 'SYS_41', 'SYS_56', 'SYS_60']) {
        const s = byCode.get(code);
        assert.equal(s.regimeDAStatus, 'NO_NON_FALSIFIED_CLASSICAL_VERSE', code);
        assert.equal(s.verifiedClassicalSpans.length, 0, `${code} must emit 0 positive spans`);
        assert.ok(s.quarantinedFalsifiedVariants.length >= 1, `${code} must record quarantined falsified variants`);
    }
});

test('Phase D live 12-orbit ENGINE_CAST evaluation covers all 60 systems + 12 VCD axes, respects D-B locks & 0/60 unvarianted palaces', () => {
    const seenSystems = new Set();
    const seenVcdAxes = new Set();

    for (const { expectedTuVi, ...birth } of TWELVE_ORBIT_INPUTS) {
        const res = evaluateSharedTinhHe60(birth, { authority: AUTHORITY });
        assert.equal(res.ok, true);
        assert.equal(res.tuViBranchId, expectedTuVi);
        assert.equal(res.explicitTrungChauPrintVerified, false);
        assert.equal(res.sbZzQuarantined, true);
        assert.equal(res.winner, null);
        assert.equal(res.scoring, 'NONE');
        assert.equal(res.netting, false);

        for (const [pid, ev] of Object.entries(res.palaces)) {
            assert.equal(ev.ok, true);
            assert.equal(ev.borrowedStarsMutateOccupancy, false);
            if (ev.classificationKind === 'STAR_SYSTEM') {
                seenSystems.add(ev.systemId);
                if (UNVARIANTED_SECONDARY_PALACES.includes(pid)) {
                    assert.equal(ev.regimeDB.status, 'UNVARIANTED_SECONDARY_PALACE_LOCKED_ZERO', `${pid} must lock 0/60`);
                    assert.equal(ev.regimeDB.applicableVariant, false);
                } else if (PRIORITIZED_TINH_HE_PALACES.includes(pid)) {
                    assert.equal(ev.regimeDB.status, 'CONTROLLED_DERIVED_STRUCTURAL_READY');
                    assert.equal(ev.regimeDB.applicableVariant, true);
                    assert.equal(ev.regimeDB.typedBadgeVi, REGIME_DB_TYPED_BADGE_VI);
                    assert.equal(ev.regimeDB.explicitTrungChauPrintVerified, false);
                    assert.equal(ev.regimeDB.sbZzQuarantined, true);
                }
            } else {
                seenVcdAxes.add(ev.vcdSystemId);
                assert.equal(ev.regimeDB.status, 'UNRESOLVED_D5_VCD_HELD');
            }
        }

        // Than dual overlay evaluated cleanly without mutating canonical palace identity
        assert.equal(res.thanOverlay.ok, true);
        assert.equal(res.thanOverlay.isThanOverlay, true);
        if (res.thanOverlay.classificationKind === 'STAR_SYSTEM') {
            assert.equal(res.thanOverlay.regimeDB.palaceApplicabilityTier, 'PRIORITIZED_DUAL_PALACE_OVERLAY');
            assert.equal(res.thanOverlay.regimeDB.applicableVariant, true);
        }

        // Verify zero SB_ZZ brightness grade leaks anywhere in serialized output
        const serialized = JSON.stringify(res);
        assert.doesNotMatch(serialized, /ZZ=|[SW]B_ZZ|Vương Đình Chi|Lục Bân Triệu/i);
    }

    assert.equal(seenSystems.size, 60, '12 real ENGINE_CAST charts must hit all 60/60 systems');
    assert.equal(seenVcdAxes.size, 12, '12 real ENGINE_CAST charts must hit all 12/12 VCD axes');
});

test('Shared /api/advanced-structural helper uses published authority by default and fails closed when closed or spoofed', () => {
    const birth = { year: 1990, month: 3, day: 1, hour: 19, gender: 1 };
    const defaultRes = evaluateAdvancedStructural(birth);
    assert.equal(defaultRes.ok, true);
    assert.equal(defaultRes.phaseDTinhHe60.ok, true);
    assert.equal(defaultRes.phaseGTuHoaPhiTinh.ok, true);
    assert.equal(defaultRes.winner, null);
    assert.equal(defaultRes.netting, false);

    const closedRes = evaluateAdvancedStructural(birth, { authority: null });
    assert.equal(closedRes.ok, false);
    assert.equal(closedRes.status, 'UNRESOLVED_AUTHORITY');

    const httpOk = handleAdvancedStructuralRequest({ input: birth, palaceId: 'menh' });
    assert.equal(httpOk.httpStatus, 200);
    assert.equal(httpOk.body.ok, true);

    const httpSpoof = handleAdvancedStructuralRequest({ input: birth, authority: { adopted: true } });
    assert.equal(httpSpoof.httpStatus, 400);
    assert.equal(httpSpoof.body.reasonCode, 'AUTHORITY_SPOOFING_FORBIDDEN');

    // SEC-01: Client-forged pre-cast chart injection must be refused fail-closed (400 / BLOCKED_CLIENT_CHART_FORBIDDEN)
    const forgedChartBody = { input: birth, chart: { ok: true, palaces: [] } };
    const httpForgedChart = handleAdvancedStructuralRequest(forgedChartBody);
    assert.equal(httpForgedChart.httpStatus, 400);
    assert.equal(httpForgedChart.body.ok, false);
    assert.equal(httpForgedChart.body.reasonCode, 'BLOCKED_CLIENT_CHART_FORBIDDEN');

    const forgedInputPalaces = { input: { ok: true, palaces: Array(12).fill({}) } };
    const httpForgedInput = handleAdvancedStructuralRequest(forgedInputPalaces);
    assert.equal(httpForgedInput.httpStatus, 400);
    assert.equal(httpForgedInput.body.ok, false);
    assert.equal(httpForgedInput.body.reasonCode, 'BLOCKED_CLIENT_CHART_FORBIDDEN');

    // SEC-03: serverOptions: null must not throw TypeError (falls back cleanly to server authority)
    const httpNullOpts = handleAdvancedStructuralRequest({ input: birth, palaceId: 'menh' }, null);
    assert.equal(httpNullOpts.httpStatus, 200);
    assert.equal(httpNullOpts.body.ok, true);
});

test('Phase D SEC-02 & F2 malformed pre-cast chart DoS guard: never throws TypeError and never returns ok:true on broken palaces', () => {
    const malformedCharts = [
        { ok: true, palaces: Array(12).fill(null), lunar: { canIndex: 0, chiIndex: 0 } },
        { ok: true, palaces: Array(12).fill({}), lunar: { canIndex: 0, chiIndex: 0 } },
        {
            ok: true,
            palaces: Array.from({ length: 12 }, (_, i) => ({ branchId: i + 1, functionId: 'menh', stars: [], isThan: i === 0 })),
            lunar: { canIndex: 0, chiIndex: 0 },
        },
        {
            ok: true,
            palaces: Array.from({ length: 12 }, (_, i) => ({
                branchId: i + 1,
                functionId: ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'][i],
                stars: null,
                isThan: i === 0,
            })),
            lunar: { canIndex: 0, chiIndex: 0 },
        },
        {
            ok: true,
            palaces: Array.from({ length: 12 }, (_, i) => ({
                branchId: i + 1,
                functionId: ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'][i],
                stars: [],
                isThan: i === 0,
            })),
            lunar: { canIndex: 99, chiIndex: 0 },
        },
        {
            ok: true,
            palaces: Array.from({ length: 12 }, (_, i) => ({
                branchId: i + 1,
                functionId: ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'][i],
                stars: [],
                isThan: false,
            })),
            lunar: { canIndex: 0, chiIndex: 0 },
        },
    ];

    for (const badChart of malformedCharts) {
        const res = evaluateSharedTinhHe60(badChart, { authority: AUTHORITY });
        assert.equal(res.ok, false);
        assert.equal(res.status, 'BLOCKED');
        assert.equal(res.reasonCode, 'INVALID_CHART_INPUT');
    }
});

test('Phase D P6D-T001 cross-layer boundary parity: Leap-15, Leap 10/20, late-Tý hour=23, and BOUNDARY_UNCERTAIN', () => {
    // Leap Day 15 (2023-04-05) fails closed
    const leap15Birth = evaluateSharedTinhHe60({ day: 5, month: 4, year: 2023, hour: 8, gender: 1 }, { authority: AUTHORITY });
    assert.equal(leap15Birth.ok, false);
    assert.equal(leap15Birth.status, 'UNRESOLVED');
    assert.equal(leap15Birth.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');

    // Leap Day 10 (2023-03-31) and Leap Day 20 (2023-04-10) evaluate normally
    const leap10 = evaluateSharedTinhHe60({ day: 31, month: 3, year: 2023, hour: 8, gender: 1 }, { authority: AUTHORITY });
    assert.equal(leap10.ok, true);
    const leap20 = evaluateSharedTinhHe60({ day: 10, month: 4, year: 2023, hour: 8, gender: 1 }, { authority: AUTHORITY });
    assert.equal(leap20.ok, true);

    // Late-Tý hour=23 (2023-01-21) fails closed
    const lateTy = evaluateSharedTinhHe60({ day: 21, month: 1, year: 2023, hour: 23, gender: 1 }, { authority: AUTHORITY });
    assert.equal(lateTy.ok, false);
    assert.equal(lateTy.status, 'UNRESOLVED');
    assert.equal(lateTy.reasonCode, 'DUAL_CANDIDATE_LATE_TY_BOUNDARY');

    // Month-boundary uncertain (1967-07-07) fails closed
    const monthUnc = evaluateSharedTinhHe60({ day: 7, month: 7, year: 1967, hour: 8, gender: 1 }, { authority: AUTHORITY });
    assert.equal(monthUnc.ok, false);
    assert.equal(monthUnc.status, 'UNRESOLVED');
    assert.equal(monthUnc.reasonCode, 'CALENDAR_BOUNDARY_UNCERTAIN');

    // Pre-cast chart guards (lunar flag, calendar.leapDay15 flag, and val.input Leap-15 date)
    const validPreCast = {
        ok: true,
        palaces: Array.from({ length: 12 }, (_, i) => ({
            branchId: i + 1,
            functionId: ['menh', 'phu_mau', 'phuc_duc', 'dien_trach', 'quan_loc', 'no_boc', 'thien_di', 'tat_ach', 'tai_bach', 'tu_tuc', 'phu_the', 'huynh_de'][i],
            stars: i === 0 ? [{ starId: 'tu_vi', category: 'chinh_tinh' }] : [],
            isThan: i === 0,
        })),
        lunar: { canIndex: 0, chiIndex: 1 },
    };
    for (const preCast of [
        { ...validPreCast, lunar: { canIndex: 0, chiIndex: 1, isLeapMonth: true, lunarDay: 15 } },
        { ...validPreCast, lunar: { canIndex: 0, chiIndex: 1, leapMonthDay: 15 } },
        { ...validPreCast, calendar: { leapDay15: true } },
        { ...validPreCast, input: { day: 5, month: 4, year: 2023, hour: 8, gender: 1 } },
        { ...validPreCast, input: { isLeapMonth: true, lunarDay: 15 } },
        { ...validPreCast, input: { leapMonthDay: 15 } },
    ]) {
        const res = evaluateSharedTinhHe60(preCast, { authority: AUTHORITY });
        assert.equal(res.ok, false);
        assert.equal(res.status, 'UNRESOLVED');
        assert.equal(res.reasonCode, 'LEAP_MONTH_DAY15_SPLIT_CONFLICT');
    }

    // Bad pre-cast lunar / hour types must fail closed as BLOCKED / INVALID_CHART_INPUT (prevent string '15' / '23' bypass)
    for (const badTypePreCast of [
        { ...validPreCast, lunar: { canIndex: 0, chiIndex: 1, isLeapMonth: 'true', lunarDay: 10 } },
        { ...validPreCast, lunar: { canIndex: 0, chiIndex: 1, isLeapMonth: true, lunarDay: '15' } },
        { ...validPreCast, lunar: { canIndex: 0, chiIndex: 1, isLeapMonth: true, lunarDay: 31 } },
        { ...validPreCast, input: { hour: '23' } },
    ]) {
        const res = evaluateSharedTinhHe60(badTypePreCast, { authority: AUTHORITY });
        assert.equal(res.ok, false);
        assert.equal(res.status, 'BLOCKED');
        assert.equal(res.reasonCode, 'INVALID_CHART_INPUT');
    }
});
