// Phase 10G (P10G-01..P10G-04) backend & live HTTP integrated synthesis, temporal profiles & public boundary suite.
// Covers:
// - P10G-01: Real server-cast Mệnh–Tài–Quan and Phu Thê–Mệnh–Phúc Đức journeys, two comparable real charts
//   differing in ONE decisive modifier (exact before/after V3 evidence shift, zero netting/scoring), and
//   exact single retention of Tử Tức (`tu_tuc`) in `relationships_family` with zero duplicate palace sections.
// - P10G-02: Shared vs unique evidence tracing across all 7 themes & 11 synthesis domains with side-by-side
//   contradictions preserved (zero netting/scoring).
// - P10G-03: Đại hạn (DV-1 classical vs DV-4 modern), Tiểu hạn (modern opt-in vs classical blocked/public held),
//   and Lưu niên (Lưu Thái Tuế vs generic blocked) under explicit profiles while holding natal facts byte-identical
//   across viewing dates; Late Tý (23:00), leap months (day <= 15 hold vs > 15 disclosure), Tết vs Lập Xuân (E-4b)
//   including real Tết Đinh Mùi 2027 birth charts (2027-02-04, 2027-02-05, 2027-02-06), 1984 boundary & Đại hạn
//   period edges, and private isolation of unsupported lunar-month claims.
// - P10G-04: Public boundaries & usability under partial/empty evidence: D4 reviewed templates digest lock,
//   D5 zero-borrowing geometry, D7 byte/stem/filtered-surface limits, view-only temporal holds retaining eligible
//   natal facts verbatim, unrecognized hold codes failing closed as NATAL, and zero forecast from missing evidence.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createApp } from '../src/app.js';
import { convertB3 } from '../src/calendar/b3Calendar.js';
import {
    ELEVEN_SYNTHESIS_DOMAIN_IDS,
    GAP_TEXT_VI,
    SEVEN_THEME_IDS,
    SYNTH_AXIS_IDS,
    buildReleasedChartSynthesis,
} from '../src/interpretation/releasedSynthesis.js';
import { loadPublishedDomainAuthority } from '../src/knowledge/semantics/domainContracts/publishedAuthority.js';
import { defaultV3Release } from '../src/knowledge/v3Release/v3Runtime.js';
import { normalizedChartCastOf } from '../src/routes/contextualRoutes.js';
import {
    MAX_RESPONSE_BYTES,
    MAX_TEMPORAL_SURFACE_BYTES,
    PUBLIC_STRUCTURAL_SYNTHESIS_SCHEMA,
    computeD4StaticTemplatesDigest,
    validatePublicStructuralResponse,
} from '../src/routes/structuralSynthesisRoutes.js';
import { CLASSICAL_MAJOR_PROFILE, classicalMajorCapability } from '../src/time/classicalMajor.js';
import { MODERN_MAJOR_PROFILE, modernMajorCapability } from '../src/time/modernMajor.js';
import { MODERN_MINOR_PROFILE, modernMinorCapability } from '../src/time/modernMinor.js';
import {
    PUBLIC_TEMPORAL_SURFACE_SCHEMA,
    TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES,
    classifyTetVsLapXuanWindow,
    evaluatePublicTemporalDisplaySurface,
} from '../src/time/sharedTemporalDisplay.js';
import { luuThaiTuePosition } from '../src/time/temporalStructure.js';
import { createFortuneTimeContext } from '../src/time/timeContext.js';

const authority = loadPublishedDomainAuthority();

const KEY_MODIFIERS = Object.freeze([
    'ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet',
    'loc_ton', 'thien_ma', 'kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh',
    'dia_khong', 'dia_kiep', 'hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky',
]);

const BIRTH_1990 = Object.freeze({ day: 15, month: 6, year: 1990, hour: 8, gender: 1 });
const BIRTH_VCD_MENH = Object.freeze({ day: 5, month: 3, year: 1970, hour: 0, gender: 1 });

// Real comparable server-cast chart pairs differing in ONE decisive local modifier:
// Pair 1 (Mệnh–Tài–Quan): same Mệnh branch + major hosts (tham_lang, tu_vi), differs ONLY in `huu_bat`.
const PAIR1_WITH_HUU_BAT = Object.freeze({ day: 10, month: 10, year: 1990, hour: 12, gender: 1 });
const PAIR1_NO_HUU_BAT = Object.freeze({ day: 22, month: 4, year: 1991, hour: 2, gender: 1 });

// Pair 2 (Mệnh–Tài–Quan): same Quan Lộc branch + major hosts (liem_trinh, that_sat), differs ONLY in `kinh_duong`.
const PAIR2_NO_KINH_DUONG = Object.freeze({ day: 10, month: 4, year: 1982, hour: 2, gender: 1 });
const PAIR2_WITH_KINH_DUONG = Object.freeze({ day: 22, month: 4, year: 1989, hour: 2, gender: 1 });

// Pair 3 (Phu Thê–Mệnh–Phúc Đức): same Phúc Đức branch + major host (thien_tuong), differs ONLY in `thien_viet`
// (the with-thien_viet side shares PAIR2_NO_KINH_DUONG 1982-04-10, reused via syn2A below).
const PAIR3_NO_THIEN_VIET = Object.freeze({ day: 22, month: 4, year: 1994, hour: 2, gender: 1 });

// Real Tết Đinh Mùi 2027 birth charts (28 tháng Chạp, 29 tháng Chạp, Giao Thừa 23:00, Mùng 1 Tết).
const TET2027_FEB04 = Object.freeze({ day: 4, month: 2, year: 2027, hour: 8, gender: 1 });
const TET2027_FEB05 = Object.freeze({ day: 5, month: 2, year: 2027, hour: 8, gender: 1 });
const TET2027_FEB05_LATE_TY = Object.freeze({ day: 5, month: 2, year: 2027, hour: 23, gender: 1 });
const TET2027_FEB06 = Object.freeze({ day: 6, month: 2, year: 2027, hour: 8, gender: 1 });

const sha256Text = (text) => createHash('sha256').update(text, 'utf8').digest('hex');

const listen = (app) => new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
});
const closeServer = (srv) => new Promise((resolve) => srv.close(resolve));

async function postJson(origin, route, body) {
    const res = await fetch(origin + route, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const text = await res.text();
    return { status: res.status, text, json: JSON.parse(text) };
}

function keyModifiersOf(palace) {
    const mods = palace.structure.stars
        .filter((s) => KEY_MODIFIERS.includes(s.starId))
        .map((s) => s.starId);
    if (palace.structure.tuan) mods.push('tuan');
    if (palace.structure.triet) mods.push('triet');
    return [...new Set(mods)].sort();
}

function majorStarIdsOf(palace) {
    return palace.structure.stars
        .filter((s) => s.category === 'chinh_tinh')
        .map((s) => s.starId)
        .sort();
}

function majorEvidenceMap(palace) {
    const majIds = new Set(majorStarIdsOf(palace));
    return palace.evidence
        .filter((e) => majIds.has(e.starId))
        .map((e) => `${e.unitId}:${e.sourcePolarity}`)
        .sort();
}

test('P10G-01: real server-cast Mệnh–Tài–Quan and Phu Thê–Mệnh–Phúc Đức journeys show exact single-modifier evidence shift without netting and retain Tử Tức exactly once', () => {
    // 1. Pair 1 (Mệnh–Tài–Quan): identical Mệnh major hosts (tham_lang + tu_vi) & branch, differs in ONE modifier (huu_bat)
    const syn1A = buildReleasedChartSynthesis(PAIR1_WITH_HUU_BAT, { v3Runtime: defaultV3Release, authority });
    const syn1B = buildReleasedChartSynthesis(PAIR1_NO_HUU_BAT, { v3Runtime: defaultV3Release, authority });
    assert.equal(syn1A.ok, true);
    assert.equal(syn1B.ok, true);

    const menh1A = syn1A.palaces.find((p) => p.functionId === 'menh');
    const menh1B = syn1B.palaces.find((p) => p.functionId === 'menh');
    assert.equal(menh1A.structure.branchId, menh1B.structure.branchId);
    assert.deepEqual(majorStarIdsOf(menh1A), ['tham_lang', 'tu_vi']);
    assert.deepEqual(majorStarIdsOf(menh1B), ['tham_lang', 'tu_vi']);
    assert.deepEqual(keyModifiersOf(menh1A), ['huu_bat']);
    assert.deepEqual(keyModifiersOf(menh1B), []);

    // Exact before/after evidence shift: adding `huu_bat` adds `P3:formation:phu_bat_cung_chu:1:favourable` alongside `M3:menh:tu_vi:19b:unfavourable`
    assert.deepEqual(majorEvidenceMap(menh1A), [
        'M3:menh:tu_vi:19b:unfavourable',
        'P3:formation:phu_bat_cung_chu:1:favourable',
    ]);
    assert.deepEqual(majorEvidenceMap(menh1B), ['M3:menh:tu_vi:19b:unfavourable']);
    assert.equal(menh1A.groups.countervailing.length, 1, 'favourable + unfavourable on Mệnh must stay side-by-side');
    assert.equal(menh1A.groups.countervailing[0].netting, false);
    assert.equal(menh1A.groups.countervailing[0].winner, null);

    // 2. Pair 2 (Mệnh–Tài–Quan): identical Quan Lộc major hosts (liem_trinh + that_sat) & branch, differs in ONE modifier (kinh_duong)
    const syn2A = buildReleasedChartSynthesis(PAIR2_NO_KINH_DUONG, { v3Runtime: defaultV3Release, authority });
    const syn2B = buildReleasedChartSynthesis(PAIR2_WITH_KINH_DUONG, { v3Runtime: defaultV3Release, authority });
    assert.equal(syn2A.ok, true);
    assert.equal(syn2B.ok, true);

    const quan2A = syn2A.palaces.find((p) => p.functionId === 'quan_loc');
    const quan2B = syn2B.palaces.find((p) => p.functionId === 'quan_loc');
    assert.equal(quan2A.structure.branchId, quan2B.structure.branchId);
    assert.deepEqual(majorStarIdsOf(quan2A), ['liem_trinh', 'that_sat']);
    assert.deepEqual(majorStarIdsOf(quan2B), ['liem_trinh', 'that_sat']);
    assert.deepEqual(keyModifiersOf(quan2A), []);
    assert.deepEqual(keyModifiersOf(quan2B), ['kinh_duong']);
    assert.deepEqual(majorEvidenceMap(quan2A), [
        'P2:liem_trinh:quan_loc:2:neutral',
        'P2:that_sat:quan_loc:2:favourable',
    ]);
    assert.deepEqual(majorEvidenceMap(quan2B), ['P2:liem_trinh:quan_loc:2:neutral']);

    // 3. Pair 3 (Phu Thê–Mệnh–Phúc Đức): identical Phúc Đức major host (thien_tuong) & branch, differs in ONE modifier (thien_viet)
    const syn3A = buildReleasedChartSynthesis(PAIR3_NO_THIEN_VIET, { v3Runtime: defaultV3Release, authority });
    assert.equal(syn3A.ok, true);
    const phuc3A = syn3A.palaces.find((p) => p.functionId === 'phuc_duc');
    const phuc3B = syn2A.palaces.find((p) => p.functionId === 'phuc_duc');
    assert.equal(phuc3A.structure.branchId, phuc3B.structure.branchId);
    assert.deepEqual(majorStarIdsOf(phuc3A), ['thien_tuong']);
    assert.deepEqual(majorStarIdsOf(phuc3B), ['thien_tuong']);
    assert.deepEqual(keyModifiersOf(phuc3A), ['van_khuc']);
    assert.deepEqual(keyModifiersOf(phuc3B), ['thien_viet', 'van_khuc']);
    assert.deepEqual(majorEvidenceMap(phuc3A), ['P2:thien_tuong:phuc_duc:2:favourable']);
    assert.deepEqual(majorEvidenceMap(phuc3B), []);

    // 4. Explicit Tử Tức single retention in `relationships_family` across normal, VCD Mệnh, and Tết 2027 charts
    const synVcd = buildReleasedChartSynthesis(BIRTH_VCD_MENH, { v3Runtime: defaultV3Release, authority });
    const synTet = buildReleasedChartSynthesis(TET2027_FEB06, { v3Runtime: defaultV3Release, authority });
    for (const [label, syn] of [
        ['pair1A', syn1A],
        ['pair2A', syn2A],
        ['pair3A', syn3A],
        ['vcdMenh', synVcd],
        ['tet2027Feb06', synTet],
    ]) {
        const st = syn.phase4WholeChartIntelligence?.sevenThemes;
        assert.ok(st && st.ok === true, label);
        assert.equal(st.scoring, 'NONE', label);
        assert.equal(st.netting, false, label);
        assert.equal(st.winner, null, label);

        const fam = st.themesById.relationships_family;
        assert.deepEqual(fam.palaceScope, ['phu_the', 'tu_tuc', 'phu_mau', 'huynh_de'], label);
        assert.equal(fam.palaceScope.filter((fn) => fn === 'tu_tuc').length, 1, `${label}: tu_tuc retained exactly once`);
        assert.equal(new Set(fam.palaceScope).size, fam.palaceScope.length, `${label}: zero duplicate palaces in family scope`);
        assert.equal(syn.palaces.filter((p) => p.functionId === 'tu_tuc').length, 1, `${label}: single tu_tuc dossier`);
    }
});

test('P10G-02: all 7 themes & 11 synthesis domains partition shared vs unique evidence exactly and preserve side-by-side contradictions', () => {
    for (const [label, birth] of [
        ['baseline1990', BIRTH_1990],
        ['vcdMenh1970', BIRTH_VCD_MENH],
        ['tet2027Feb06', TET2027_FEB06],
    ]) {
        const syn = buildReleasedChartSynthesis(birth, { v3Runtime: defaultV3Release, authority });
        assert.equal(syn.ok, true, label);
        const st = syn.phase4WholeChartIntelligence?.sevenThemes;
        assert.ok(st && st.ok === true, label);

        assert.deepEqual(st.themeOrder, [...SEVEN_THEME_IDS], label);
        assert.equal(st.themeCount, 7, label);
        assert.deepEqual(st.domainCatalog, [...ELEVEN_SYNTHESIS_DOMAIN_IDS], label);
        assert.equal(st.all11DomainsCovered, true, label);
        assert.deepEqual(st.axisCatalog, [...SYNTH_AXIS_IDS], label);
        assert.equal(st.all6Plus1AxesCovered, true, label);
        assert.equal(st.tatAchAxisPreserved, true, label);
        assert.equal(st.overlapDisclosed, true, label);
        assert.ok(st.uniqueCitedUnitCount > 0, label);
        assert.ok(st.totalThemeUnitReferences > st.uniqueCitedUnitCount, `${label}: shared palaces create cross-theme references`);

        const unitToThemes = new Map();
        for (const themeId of SEVEN_THEME_IDS) {
            const theme = st.themesById[themeId];
            for (const uid of theme.citedV3UnitIds) {
                if (!unitToThemes.has(uid)) unitToThemes.set(uid, []);
                unitToThemes.get(uid).push(themeId);
            }
        }

        let sumRefs = 0;
        for (const themeId of SEVEN_THEME_IDS) {
            const theme = st.themesById[themeId];
            const entry = st.themeEvidenceMap[themeId];
            sumRefs += theme.citedV3UnitIds.length;

            const expectedUnique = theme.citedV3UnitIds.filter((uid) => unitToThemes.get(uid).length === 1);
            const expectedShared = theme.citedV3UnitIds.filter((uid) => unitToThemes.get(uid).length > 1);
            assert.deepEqual(entry.uniqueToThemeUnitIds, expectedUnique, `${label}:${themeId} unique`);
            assert.deepEqual(entry.sharedUnitIds, expectedShared, `${label}:${themeId} shared`);
            assert.equal(theme.scoring, 'NONE', `${label}:${themeId}`);
            assert.equal(theme.netting, false, `${label}:${themeId}`);
            assert.equal(theme.winner, null, `${label}:${themeId}`);
        }
        assert.equal(sumRefs, st.totalThemeUnitReferences, label);
        assert.equal(unitToThemes.size, st.uniqueCitedUnitCount, label);

        // Side-by-side contradictions preserved without netting in palaces and themes
        const counterPalaces = syn.palaces.filter((p) => p.groups.countervailing.length > 0);
        assert.ok(counterPalaces.length >= 1, `${label}: real chart has side-by-side countervailing evidence`);
        for (const cp of counterPalaces) {
            const grp = cp.groups.countervailing[0];
            assert.ok(grp.sides.favourable.length > 0 && grp.sides.unfavourable.length > 0, `${label}:${cp.functionId}`);
            assert.equal(grp.bothSidesKept, true, `${label}:${cp.functionId}`);
            assert.equal(grp.netting, false, `${label}:${cp.functionId}`);
            assert.equal(grp.winner, null, `${label}:${cp.functionId}`);
        }
        const svTheme = st.themesById.strengths_vulnerabilities;
        assert.ok(svTheme.supportingEvidenceIds.length > 0 && svTheme.countervailingEvidenceIds.length > 0, label);
    }
});

test('P10G-03: explicit Đại hạn, Tiểu hạn & Lưu niên profiles hold natal facts byte-identical and enforce Late Tý, leap months, Tết Đinh Mùi 2027 (E-4b), 1984, period edges, and private lunar-month isolation', async () => {
    const realLog = console.log;
    const realError = console.error;
    console.log = () => {};
    console.error = () => {};
    let srv = null;
    try {

    // 1. Explicit temporal profiles (Classical DV-1 vs Modern DV-4, Modern Tiểu hạn vs classical blocked, Lưu Thái Tuế vs generic blocked)
    const cast1990 = normalizedChartCastOf({ ...BIRTH_1990, name: '' });
    assert.equal(cast1990.chart.ok, true);
    const natalDigestBefore = sha256Text(JSON.stringify(cast1990.chart));

    const ctxClassic = createFortuneTimeContext(cast1990.chart, {
        gender: 1,
        view: { date: { year: 2026, month: 6, day: 15 }, timezone: 'Asia/Ho_Chi_Minh', nominalAge: 37 },
        conventions: { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year' },
        majorPeriod: { profile: CLASSICAL_MAJOR_PROFILE, nominalAge: 37 },
        minorPeriod: { profile: MODERN_MINOR_PROFILE, nominalAge: 37 },
    });
    const ctxModern = createFortuneTimeContext(cast1990.chart, {
        gender: 1,
        view: { date: { year: 2026, month: 6, day: 15 }, timezone: 'Asia/Ho_Chi_Minh', nominalAge: 37 },
        conventions: { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year' },
        majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 37 },
        minorPeriod: { profile: MODERN_MINOR_PROFILE, nominalAge: 37 },
    });
    const ctxNextYear = createFortuneTimeContext(cast1990.chart, {
        gender: 1,
        view: { date: { year: 2027, month: 6, day: 15 }, timezone: 'Asia/Ho_Chi_Minh', nominalAge: 38 },
        conventions: { ageConvention: 'caller_supplied_nominal_age', yearBoundary: 'lunar_new_year' },
        majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: 38 },
        minorPeriod: { profile: MODERN_MINOR_PROFILE, nominalAge: 38 },
    });

    assert.equal(ctxClassic.capabilities.dai_han_classical.status, 'SUPPORTED');
    assert.equal(ctxClassic.capabilities.dai_han_classical.branch, 'Ngọ');
    assert.equal(ctxClassic.capabilities.dai_han_classical.functionId, 'quan_loc');
    assert.equal(ctxModern.capabilities.dai_han_modern.status, 'SUPPORTED');
    assert.equal(ctxModern.capabilities.dai_han_modern.branch, 'Tị');
    assert.equal(ctxModern.capabilities.dai_han_modern.functionId, 'dien_trach');
    assert.notEqual(
        ctxClassic.capabilities.dai_han_classical.branch,
        ctxModern.capabilities.dai_han_modern.branch,
        'DV-1 classical and DV-4 modern profiles remain distinct with zero silent fallback',
    );
    assert.equal(ctxModern.capabilities.tieu_han_modern.status, 'SUPPORTED');
    assert.equal(ctxModern.capabilities.tieu_han_modern.branch, 'Thìn');
    assert.equal(ctxModern.capabilities.tieu_han.status, 'BLOCKED_SOURCE');
    assert.equal(ctxModern.capabilities.luu_thai_tue.status, 'SUPPORTED');
    assert.equal(ctxModern.capabilities.luu_thai_tue.branch, 'Ngọ');
    assert.equal(ctxNextYear.capabilities.luu_thai_tue.branch, 'Mùi');
    assert.equal(ctxModern.capabilities.luu_nien.status, 'BLOCKED_SOURCE');
    assert.equal(ctxModern.capabilities.leap_month_fortune.status, 'NOT_APPLIED');
    assert.equal(ctxModern.capabilities.tu_hoa_han.status, 'BLOCKED_SOURCE');

    // Natal facts are byte-identical across viewing dates
    assert.equal(sha256Text(JSON.stringify(cast1990.chart)), natalDigestBefore);
    assert.deepEqual(ctxClassic.natal, ctxModern.natal);
    assert.deepEqual(ctxModern.natal, ctxNextYear.natal);

    // 2. Late Tý (23:00) + Giao Thừa 2027-02-05 23:00 rollover
    const lateTy1990 = evaluatePublicTemporalDisplaySurface(
        { ...BIRTH_1990, hour: 23 },
        { date: { year: 2026, month: 6, day: 15 }, timezone: 'Asia/Ho_Chi_Minh', yearBoundary: 'lunar_new_year' },
        { authority },
    );
    assert.equal(lateTy1990.held, true);
    assert.ok(lateTy1990.reasonCodes.includes('DUAL_CANDIDATE_LATE_TY_BOUNDARY'));
    assert.equal(lateTy1990.luuThaiTue, null);
    assert.equal(lateTy1990.dv5Parallel, null);

    const giaoThuaCast = normalizedChartCastOf({ ...TET2027_FEB05_LATE_TY, name: '' });
    const giaoThuaLtt = luuThaiTuePosition(giaoThuaCast.chart, {
        view: { date: { year: 2027, month: 6, day: 15 }, timezone: 'Asia/Ho_Chi_Minh' },
        conventions: { yearBoundary: 'lunar_new_year' },
    });
    assert.ok(
        giaoThuaLtt.conventionReasons.includes('NATAL_YEAR_TY_ROLLOVER_CONVENTION'),
        '2027-02-05 23:00 Giao Thừa must flag NATAL_YEAR_TY_ROLLOVER_CONVENTION',
    );

    // 3. Leap months: day <= 15 hold vs day > 15 disclosure
    const view2030 = { date: { year: 2030, month: 6, day: 15 }, timezone: 'Asia/Ho_Chi_Minh', yearBoundary: 'lunar_new_year', nominalAge: 12 };
    const leapDay10 = evaluatePublicTemporalDisplaySurface({ day: 31, month: 3, year: 2023, hour: 8, gender: 1 }, view2030, { authority });
    const leapDay15 = evaluatePublicTemporalDisplaySurface({ day: 5, month: 4, year: 2023, hour: 8, gender: 1 }, view2030, { authority });
    const leapDay16 = evaluatePublicTemporalDisplaySurface({ day: 6, month: 4, year: 2023, hour: 8, gender: 1 }, view2030, { authority });

    assert.equal(leapDay10.held, true);
    assert.ok(leapDay10.reasonCodes.includes('LEAP_MONTH_DAY_LE_15_HOLD'));
    assert.equal(leapDay10.dv5Parallel, null);

    assert.equal(leapDay15.held, true);
    assert.ok(leapDay15.reasonCodes.includes('LEAP_MONTH_DAY15_SPLIT_CONFLICT'));
    assert.ok(leapDay15.reasonCodes.includes('LEAP_MONTH_DAY_LE_15_HOLD'));
    assert.equal(leapDay15.dv5Parallel, null);

    assert.equal(leapDay16.held, false);
    assert.equal(leapDay16.calendarGuard.leapMonthStatus.natalIsLeapMonth, true);
    assert.equal(leapDay16.calendarGuard.leapMonthStatus.natalLunarDay, 16);
    assert.equal(leapDay16.calendarGuard.leapMonthStatus.leapMonthFortuneStatus, 'BLOCKED');
    assert.equal(leapDay16.dv5Parallel.dv1Candidate.branchName, 'Hợi');
    assert.equal(leapDay16.dv5Parallel.dv4Candidate.branchName, 'Tí');

    // 4. Tết vs Lập Xuân (E-4b) INCLUDING real Tết Đinh Mùi 2027 birth charts (2027-02-04, 2027-02-05, 2027-02-06)
    const view2027Clean = { date: { year: 2027, month: 6, day: 15 }, timezone: 'Asia/Ho_Chi_Minh', yearBoundary: 'lunar_new_year', nominalAge: 10 };
    for (const [iso, birth, expectedLunar, expectedE4b, expectedHeld] of [
        ['2027-02-04', TET2027_FEB04, { y: 2026, m: 12, d: 28 }, 'APPROXIMATE_SOLAR_TERM_WINDOW', true],
        ['2027-02-05', TET2027_FEB05, { y: 2026, m: 12, d: 29 }, 'APPROXIMATE_SOLAR_TERM_WINDOW', true],
        ['2027-02-06', TET2027_FEB06, { y: 2027, m: 1, d: 1 }, 'NO_TET_LAP_XUAN_DIVERGENCE', false],
    ]) {
        const conv = convertB3({ year: birth.year, month: birth.month, day: birth.day });
        assert.equal(conv.ok, true, iso);
        assert.equal(conv.calendar.certainty, 'COMPUTED', iso);
        assert.equal(conv.lunar.lunarYear, expectedLunar.y, iso);
        assert.equal(conv.lunar.lunarMonth, expectedLunar.m, iso);
        assert.equal(conv.lunar.lunarDay, expectedLunar.d, iso);
        const surf = evaluatePublicTemporalDisplaySurface(birth, view2027Clean, { authority });
        assert.equal(surf.calendarGuard.e4bTetVsLapXuan.birth.windowStatus, expectedE4b, iso);
        assert.equal(surf.held, expectedHeld, iso);
        if (expectedHeld) {
            assert.ok(surf.reasonCodes.includes('E4B_TET_VS_LAP_XUAN_HOLD'), iso);
            assert.equal(surf.luuThaiTue, null, iso);
        } else {
            assert.equal(surf.luuThaiTue.yearBranch, 'Mùi', iso);
            assert.equal(surf.dv5Parallel.dv1Candidate.branchName, 'Dậu', iso);
            assert.equal(surf.dv5Parallel.dv4Candidate.branchName, 'Tuất', iso);
        }
    }
    const tet2027GiaoThuaSurf = evaluatePublicTemporalDisplaySurface(TET2027_FEB05_LATE_TY, view2027Clean, { authority });
    assert.equal(tet2027GiaoThuaSurf.held, true);
    assert.ok(tet2027GiaoThuaSurf.reasonCodes.includes('DUAL_CANDIDATE_LATE_TY_BOUNDARY'));
    assert.ok(tet2027GiaoThuaSurf.reasonCodes.includes('E4B_TET_VS_LAP_XUAN_HOLD'));

    // Cross-check non-Feb-3..5 E-4b classes: PRE_TET_POST_LAP_XUAN (2024-02-08) & POST_TET_PRE_LAP_XUAN (2023-01-25)
    assert.equal(classifyTetVsLapXuanWindow({ year: 2024, month: 2, day: 8 }, 2023).windowStatus, 'PRE_TET_POST_LAP_XUAN');
    assert.equal(classifyTetVsLapXuanWindow({ year: 2023, month: 1, day: 25 }, 2023).windowStatus, 'POST_TET_PRE_LAP_XUAN');

    // 5. 1984 boundary & Đại hạn period edges (pre-Cục, exact boundaries, post-12th-decade)
    const view2026 = { date: { year: 2026, month: 6, day: 15 }, timezone: 'Asia/Ho_Chi_Minh', yearBoundary: 'lunar_new_year' };
    for (const [day, month, expectHeld] of [
        [29, 5, false],
        [30, 5, true],
        [28, 6, true],
        [29, 6, false],
        [22, 11, false],
        [23, 11, true],
        [31, 12, true],
    ]) {
        const s = evaluatePublicTemporalDisplaySurface({ day, month, year: 1984, hour: 8, gender: 1 }, view2026, { authority });
        assert.equal(s.held, expectHeld, `1984-${month}-${day}`);
        assert.equal(s.calendarGuard.year1984Disclosure.withinDivergenceSpan, expectHeld, `1984-${month}-${day}`);
        if (expectHeld) assert.ok(s.reasonCodes.includes('CALENDAR_1984_UTC7_VS_UTC8_HOLD'), `1984-${month}-${day}`);
    }

    const cuc = cast1990.chart.cuc.number; // 5
    assert.equal(cuc, 5);
    const preCuc = evaluatePublicTemporalDisplaySurface(BIRTH_1990, { ...view2026, nominalAge: cuc - 1 }, { authority });
    const startP0 = evaluatePublicTemporalDisplaySurface(BIRTH_1990, { ...view2026, nominalAge: cuc }, { authority });
    const endP0 = evaluatePublicTemporalDisplaySurface(BIRTH_1990, { ...view2026, nominalAge: cuc + 9 }, { authority });
    const startP1 = evaluatePublicTemporalDisplaySurface(BIRTH_1990, { ...view2026, nominalAge: cuc + 10 }, { authority });
    const endP11 = evaluatePublicTemporalDisplaySurface(BIRTH_1990, { ...view2026, nominalAge: cuc + 119 }, { authority });
    const post12 = evaluatePublicTemporalDisplaySurface(BIRTH_1990, { ...view2026, nominalAge: cuc + 120 }, { authority });

    assert.equal(preCuc.dv5Parallel.daiVanBoundsStatus, 'BEFORE_FIRST_PERIOD_PRE_CUC');
    assert.equal(preCuc.dv5Parallel.dv1Candidate.branchName, null);
    assert.equal(preCuc.dv5Parallel.dv4Candidate.branchName, null);
    assert.equal(preCuc.dv5Parallel.dongHanApplied, false);

    assert.equal(startP0.dv5Parallel.daiVanBoundsStatus, 'IN_RANGE');
    assert.equal(startP0.dv5Parallel.dv1Candidate.periodIndex, 0);
    assert.equal(endP0.dv5Parallel.dv1Candidate.periodIndex, 0);
    assert.equal(startP1.dv5Parallel.dv1Candidate.periodIndex, 1);
    assert.notEqual(endP0.dv5Parallel.dv1Candidate.branchName, startP1.dv5Parallel.dv1Candidate.branchName);
    assert.notEqual(endP0.dv5Parallel.dv4Candidate.branchName, startP1.dv5Parallel.dv4Candidate.branchName);
    assert.equal(endP11.dv5Parallel.dv1Candidate.periodIndex, 11);

    assert.equal(post12.dv5Parallel.daiVanBoundsStatus, 'AFTER_LAST_PERIOD_POST_12TH_DECADE');
    assert.equal(post12.dv5Parallel.dv1Candidate.branchName, null);
    assert.equal(post12.dv5Parallel.dv4Candidate.branchName, null);

    // Direct classical & modern period-edge parity
    assert.equal(classicalMajorCapability(cast1990.chart, { gender: 1, majorPeriod: { profile: CLASSICAL_MAJOR_PROFILE, nominalAge: cuc - 1 } }).reason, 'before_first_period');
    assert.equal(modernMajorCapability(cast1990.chart, { gender: 1, majorPeriod: { profile: MODERN_MAJOR_PROFILE, nominalAge: cuc - 1 } }).reason, 'before_first_period');
    assert.equal(modernMinorCapability(cast1990.chart, { gender: 1, minorPeriod: { profile: MODERN_MINOR_PROFILE, nominalAge: 1 } }).status, 'branch_placed');

    // 6. Live HTTP byte-identical natal facts across clean viewing dates & private lunar-month isolation
    srv = await listen(createApp({ publicRateLimit: { limit: 1000, windowMs: 60000 } }));
    const origin = `http://127.0.0.1:${srv.address().port}`;
    {
        const r2026 = await postJson(origin, '/api/v3/structural-synthesis', { birth: BIRTH_1990, view: { year: 2026, month: 6, day: 15, nominalAge: 37 } });
        const r2027 = await postJson(origin, '/api/v3/structural-synthesis', { birth: BIRTH_1990, view: { year: 2027, month: 6, day: 15, nominalAge: 38 } });
        const r2028 = await postJson(origin, '/api/v3/structural-synthesis', { birth: BIRTH_1990, view: { year: 2028, month: 6, day: 15, nominalAge: 39 } });

        for (const r of [r2026, r2027, r2028]) {
            assert.equal(r.status, 200);
            assert.equal(r.json.held, false);
            assert.equal(r.json.holdScope, 'NONE');
            assert.equal(r.json.d7Temporal.nguyetHanHold.status, 'BLOCKED');
            assert.equal(r.json.d7Temporal.dauQuanHold.status, 'BLOCKED');
            assert.equal(r.json.d7Temporal.tieuVanHold.status, 'WITHHELD_NOT_ADOPTED');
            assert.deepEqual(r.json.d7Temporal.filteredOutSurfaces, [...TEMPORAL_DISPLAY_FILTERED_OUT_SURFACES]);
            assert.ok(r.json.d7Temporal.filteredOutSurfaces.includes('NGUYET_HAN'));
            assert.ok(r.json.d7Temporal.filteredOutSurfaces.includes('CAT3E_DAU_QUAN_11_PALACES'));
            assert.equal(r.json.d7Temporal.datedEventProblemsCount, 0);
            assert.equal(validatePublicStructuralResponse(r.json).ok, true);
        }

        // Exact byte-level invariance of natal synthesis & D5 geometry across viewing dates
        assert.equal(JSON.stringify(r2026.json.d4Summary), JSON.stringify(r2027.json.d4Summary));
        assert.equal(JSON.stringify(r2026.json.d4Summary), JSON.stringify(r2028.json.d4Summary));
        assert.equal(JSON.stringify(r2026.json.d5Menh), JSON.stringify(r2027.json.d5Menh));
        assert.equal(JSON.stringify(r2026.json.d5Menh), JSON.stringify(r2028.json.d5Menh));

        // While Lưu Thái Tuế advances across years
        assert.equal(r2026.json.d7Temporal.luuThaiTue.yearBranch, 'Ngọ');
        assert.equal(r2027.json.d7Temporal.luuThaiTue.yearBranch, 'Mùi');
        assert.equal(r2028.json.d7Temporal.luuThaiTue.yearBranch, 'Thân');

        // Live HTTP check on Tết Đinh Mùi 2027 birth charts (2027-02-04/05 held NATAL vs 2027-02-06 unheld NONE)
        const httpFeb04 = await postJson(origin, '/api/v3/structural-synthesis', { birth: TET2027_FEB04, view: { year: 2027, month: 6, day: 15 } });
        const httpFeb05 = await postJson(origin, '/api/v3/structural-synthesis', { birth: TET2027_FEB05, view: { year: 2027, month: 6, day: 15 } });
        const httpFeb06 = await postJson(origin, '/api/v3/structural-synthesis', { birth: TET2027_FEB06, view: { year: 2027, month: 6, day: 15 } });
        assert.equal(httpFeb04.json.holdScope, 'NATAL');
        assert.ok(httpFeb04.json.holdReasons.includes('E4B_TET_VS_LAP_XUAN_HOLD'));
        assert.equal(httpFeb05.json.holdScope, 'NATAL');
        assert.ok(httpFeb05.json.holdReasons.includes('E4B_TET_VS_LAP_XUAN_HOLD'));
        assert.equal(httpFeb06.json.holdScope, 'NONE');
        assert.equal(httpFeb06.json.held, false);
        assert.equal(httpFeb06.json.d4Summary.availability, 'released');
        assert.equal(httpFeb06.json.d7Temporal.luuThaiTue.yearBranch, 'Mùi');
    }
    } finally {
        if (srv) await closeServer(srv);
        console.log = realLog;
        console.error = realError;
    }
});

test('P10G-04: public boundaries (D4 templates, D5 geometry, D7 limits), view-only holds preserving natal facts, fail-closed unknown holds, and zero forecast from missing evidence', async () => {
    const realLog = console.log;
    const realError = console.error;
    console.log = () => {};
    console.error = () => {};
    let srv = null;
    let emptySrv = null;
    try {
        const expectedTemplateDigest = computeD4StaticTemplatesDigest();
        srv = await listen(createApp({ publicRateLimit: { limit: 1000, windowMs: 60000 } }));
        const origin = `http://127.0.0.1:${srv.address().port}`;
    try {
        // 1. D4 reviewed templates, D5 geometry (VCD Mệnh & non-VCD Mệnh), and D7 limits
        for (const [label, birth, expectVcd] of [
            ['nonVcdMenh', BIRTH_1990, false],
            ['vcdMenh', BIRTH_VCD_MENH, true],
        ]) {
            const res = await postJson(origin, '/api/v3/structural-synthesis', {
                birth,
                view: { year: 2026, month: 6, day: 15 },
            });
            assert.equal(res.status, 200, label);
            assert.equal(res.json.schema, PUBLIC_STRUCTURAL_SYNTHESIS_SCHEMA, label);
            assert.equal(res.json.d4Summary.availability, 'released', label);
            assert.equal(res.json.d4Summary.templateReviewPassed, true, label);
            assert.equal(res.json.d4Summary.templateSha256, expectedTemplateDigest, label);
            assert.equal(res.json.d4Summary.freeFormProseAllowed, false, label);
            assert.equal(res.json.d4Summary.interpretation, null, label);

            // D5 geometry locks
            assert.equal(res.json.d5Menh.isVcd, expectVcd, label);
            assert.equal(res.json.d5Menh.borrowedStarsMutateOccupancy, false, label);
            assert.equal(res.json.d5Menh.oppositeStemBorrowed, false, label);
            assert.equal(res.json.d5Menh.brightnessAtEmptyBranch, 'NOT_EVALUATED', label);
            assert.equal(res.json.d5Menh.proseAllowed, false, label);
            assert.equal(res.json.d5Menh.publication, 'WITHHELD', label);

            // D7 byte & doctrinal limits
            const guard = validatePublicStructuralResponse(res.json);
            assert.equal(guard.ok, true, `${label}: ${guard.violations.join(',')}`);
            assert.ok(guard.totalBytes <= MAX_RESPONSE_BYTES, label);
            assert.ok(guard.temporalBytes <= MAX_TEMPORAL_SURFACE_BYTES, label);
            assert.equal(res.json.d7Temporal.datedEventProblemsCount, 0, label);
            assert.equal(res.json.d7Temporal.changedVsInvariant.decadeStem, null, label);
            assert.equal(res.json.d7Temporal.changedVsInvariant.temporalTuHoaStatus, 'WITHHELD_NON_NATAL_L10', label);
        }

        // 2. View-only temporal holds on Tết 2027 E-4b view dates retain eligible natal facts byte-identically
        const cleanBase = await postJson(origin, '/api/v3/structural-synthesis', {
            birth: BIRTH_1990,
            view: { year: 2027, month: 6, day: 15 },
        });
        for (const heldView of [
            { year: 2027, month: 2, day: 4 },
            { year: 2027, month: 2, day: 5 },
            { year: 2023, month: 4, day: 5 },
        ]) {
            const heldRes = await postJson(origin, '/api/v3/structural-synthesis', { birth: BIRTH_1990, view: heldView });
            assert.equal(heldRes.status, 200);
            assert.equal(heldRes.json.held, true);
            assert.equal(heldRes.json.holdScope, 'VIEW_ONLY');
            assert.equal(heldRes.json.d4Summary.availability, 'released');
            assert.equal(JSON.stringify(heldRes.json.d4Summary.summary), JSON.stringify(cleanBase.json.d4Summary.summary));
            assert.equal(JSON.stringify(heldRes.json.d5Menh), JSON.stringify(cleanBase.json.d5Menh));
            for (const tid of SEVEN_THEME_IDS.filter((id) => id !== 'life_period_tendencies')) {
                assert.equal(
                    JSON.stringify(heldRes.json.d4Summary.sevenThemes.themesById[tid]),
                    JSON.stringify(cleanBase.json.d4Summary.sevenThemes.themesById[tid]),
                );
            }
            const t7 = heldRes.json.d4Summary.sevenThemes.themesById.life_period_tendencies;
            assert.equal(t7.status, 'VIEW_ONLY_TEMPORAL_HOLD');
            assert.equal(t7.viewOnlyTemporalHold, true);
            assert.equal(heldRes.json.d7Temporal.held, true);
            assert.equal(heldRes.json.d7Temporal.luuThaiTue, null);
            assert.equal(heldRes.json.d7Temporal.dv5Parallel, null);
            assert.equal(validatePublicStructuralResponse(heldRes.json).ok, true);
        }
    } finally {
        await closeServer(srv);
    }

    // 3. Tampered D4 template review fails closed (d4Summary withheld, D5 & D7 still guarded)
    const tamperedReviewSrv = await listen(createApp({
        publicRateLimit: { limit: 100, windowMs: 60000 },
        structuralSynthesis: {
            authority,
            d4TemplateReview: {
                schema: 'b3.d4-static-templates-editorial-review/1',
                policy: 'b3-release-policy/3',
                contractId: 'MDC-D4-SUMMARY/1',
                decisionKey: 'MDC-D4-SUMMARY/1#D4-SUMMARY-V1',
                decision: 'approved',
                blockingFindingsCount: 0,
                provider: 'google',
                model: 'gemini-4-carbon-high',
                tier: 'default',
                unresolved: { sourceAuthentication: 'UNRESOLVED', rights: 'UNRESOLVED' },
                templateSha256: '0'.repeat(64),
            },
        },
    }));
    try {
        const res = await postJson(`http://127.0.0.1:${tamperedReviewSrv.address().port}`, '/api/v3/structural-synthesis', {
            birth: BIRTH_1990,
            view: { year: 2026, month: 6, day: 15 },
        });
        assert.equal(res.status, 200);
        assert.equal(res.json.d4Summary.availability, 'withheld');
        assert.equal(res.json.d4Summary.templateReviewPassed, false);
        assert.ok(res.json.d4Summary.reasonCodes.includes('D4_STATIC_TEMPLATES_DIGEST_MISMATCH'));
        assert.equal(validatePublicStructuralResponse(res.json).ok, true);
    } finally {
        await closeServer(tamperedReviewSrv);
    }

    // 4. Unrecognized hold code AND empty reasonCodes both fail closed as NATAL
    for (const badReasons of [['UNRECOGNIZED_P10G_HOLD_CODE'], []]) {
        const unknownHoldSrv = await listen(createApp({
            publicRateLimit: { limit: 100, windowMs: 60000 },
            structuralSynthesis: {
                authority,
                evaluateTemporalSurface: () => ({
                    schema: PUBLIC_TEMPORAL_SURFACE_SCHEMA,
                    ok: false,
                    held: true,
                    status: 'HELD',
                    availability: 'withheld',
                    reasonCodes: badReasons,
                    scoring: 'NONE',
                    netting: false,
                    winner: null,
                    publication: 'WITHHELD',
                    luuThaiTue: null,
                    dv5Parallel: null,
                }),
            },
        }));
        try {
            const res = await postJson(`http://127.0.0.1:${unknownHoldSrv.address().port}`, '/api/v3/structural-synthesis', {
                birth: BIRTH_1990,
                view: { year: 2026, month: 6, day: 15 },
            });
            assert.equal(res.status, 200);
            assert.equal(res.json.held, true);
            assert.equal(res.json.holdScope, 'NATAL');
            assert.equal(res.json.d4Summary.availability, 'withheld');
            assert.equal(res.json.d5Menh.held, true);
            assert.equal(validatePublicStructuralResponse(res.json).ok, true);
        } finally {
            await closeServer(unknownHoldSrv);
        }
    }

    // 5. Partial & zero-evidence charts remain usable and generate ZERO forecast from missing evidence
    const emptyV3Runtime = {
        activeDecisionIds: () => defaultV3Release.activeDecisionIds(),
        authorizedSelections: () => [],
        interpretIdentified: () => ({
            response: { availability: 'none_released', interpretations: [] },
            served: [],
            undetermined: [],
            traceStatus: 'COMPLETE',
        }),
    };
    const emptySynthesis = buildReleasedChartSynthesis(BIRTH_1990, { v3Runtime: emptyV3Runtime, authority });
    assert.equal(emptySynthesis.ok, true);
    for (const p of emptySynthesis.palaces) {
        assert.equal(p.evidence.length, 0);
        if (!p.structure.voChinhDieu) {
            assert.ok(p.gaps.length >= 1);
            assert.ok(p.gaps.every((g) => g.textVi === GAP_TEXT_VI));
        }
    }
    const emptyThemes = emptySynthesis.phase4WholeChartIntelligence.sevenThemes;
    assert.equal(emptyThemes.uniqueCitedUnitCount, 0);
    assert.equal(emptyThemes.totalThemeUnitReferences, 0);
    for (const themeId of SEVEN_THEME_IDS) {
        const t = emptyThemes.themesById[themeId];
        assert.equal(t.citedV3UnitIds.length, 0);
        assert.deepEqual([...t.missingPalaceIds].sort(), [...t.palaceScope].sort(), `${themeId}: all scoped palaces disclosed missing`);
        assert.equal(t.datedEventPredictionsAllowed, false);
        assert.equal(t.definitePredictionsAllowed, false);
        assert.equal(t.interpretationAllowed, false);
    }

    const emptySrv = await listen(createApp({
        publicRateLimit: { limit: 100, windowMs: 60000 },
        structuralSynthesis: { v3Release: emptyV3Runtime, authority },
    }));
    try {
        const res = await postJson(`http://127.0.0.1:${emptySrv.address().port}`, '/api/v3/structural-synthesis', {
            birth: BIRTH_1990,
            view: { year: 2026, month: 6, day: 15 },
        });
        assert.equal(res.status, 200);
        assert.equal(res.json.held, false);
        assert.equal(res.json.d4Summary.availability, 'released');
        assert.equal(res.json.d4Summary.interpretation, null);
        assert.equal(res.json.d4Summary.freeFormProseAllowed, false);
        assert.equal(res.json.d4Summary.sevenThemes.uniqueCitedUnitCount, 0);
        assert.equal(res.json.d7Temporal.datedEventProblemsCount, 0);
        assert.equal(validatePublicStructuralResponse(res.json).ok, true);
    } finally {
        await closeServer(emptySrv);
    }
    } finally {
        console.log = realLog;
        console.error = realError;
    }
});
