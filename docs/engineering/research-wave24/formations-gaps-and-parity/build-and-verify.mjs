// Wave 24 Deterministic Formations Gaps, Duplicate Consolidation & Parity Builder & Verifier
// (`b3.research-wave24.formations-gaps-and-parity/1`).
//
// Usage:
//   node docs/engineering/research-wave24/formations-gaps-and-parity/build-and-verify.mjs
//   node docs/engineering/research-wave24/formations-gaps-and-parity/build-and-verify.mjs --check

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { datedEventProblems } from '../../../../backend/src/knowledge/semantics/interpretationV3/temporalEvaluation.js';
import { TU_HOA_PROFILE_IDS } from '../../../../backend/src/knowledge/tuHoa/tuHoaProfiles.js';
import {
    createInertSpecProbeToken,
    castWitnessChart,
} from '../../../../backend/private/formationsV3Ext/index.js';
import {
    EXTENDED_FORMATIONS_PARTITION_INVARIANT,
    WAVE23_HANDOFF_PACKAGE_SHA256,
    WAVE23_D01_PROOF_RECEIPT_SHA256,
    WAVE24_GAP_RECONCILIATION_MATRIX_24,
    verifyTrungChau63CatalogDisposition,
    evaluateAllPrivateExtendedFormations,
    evaluatePrivateExtendedAndWave24Formations,
    verifyWave23FormationHandoffPin,
    verifyAllWave24MathematicalInvariants,
    evaluateWm22Combo01TuPhu,
    evaluateWm22Combo03CoNguyetDongLuong,
    evaluateWm22Combo10NhatChieuLoiMon,
    evaluateWm22Combo09NguyetLangThienMon,
    evaluateWm22CoexistenceCombo18And25,
    evaluateWm22VoChinhDieuCanonical,
    evaluateCombo41SplitFormations,
    evaluateCombo46ParityAudit,
    evaluateWm22HoaLinhThamCanonical,
    evaluateWm22Combo22ThienTuongFlankCanonical,
    evaluateWm22ThatSatVsSatPhaThamCanonical,
    evaluateWm22MenhThanPhucDiExt,
    evaluateWm22Combo41bTemporalCoexistence,
    evaluateWave24Combo21Consumption,
    verifyWave24Implemented11AndDeprecated4,
} from '../../../../backend/private/trungChau60/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = resolve(__dirname, '../../../..');
export const WAVE24_AUDIT_ARTIFACT_PATH = resolve(__dirname, 'wave24-formations-reconciliation.v1.json');
export const WAVE24_AUDIT_SCHEMA = 'b3.research-wave24.formations-gaps-and-parity/1';

export const FORBIDDEN_EVALUATIVE_KEY_SET = new Set([
    'score', 'scores', 'numericscore',
    'weight', 'weights', 'weighting',
    'rank', 'ranks', 'ranking',
    'rate', 'rates', 'rating', 'ratings', 'ratio', 'ratios',
    'pct', 'percent', 'percentage', 'percentages',
    'point', 'points', 'prob', 'probability',
    'confidence', 'strength',
    'netpolarity', 'fortune', 'meaning', 'prose', 'advice',
]);

function compareStrings(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
}

function canonicalSort(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalSort);
    return Object.fromEntries(
        Object.keys(value)
            .sort(compareStrings)
            .map((k) => [k, canonicalSort(value[k])])
    );
}

export function sha256Canonical(value) {
    return createHash('sha256')
        .update(JSON.stringify(canonicalSort(value)), 'utf8')
        .digest('hex');
}

export function collectForbiddenEvaluativeKeys(value, pathLabel = '$', out = []) {
    if (value === null || typeof value !== 'object') return out;
    if (Array.isArray(value)) {
        value.forEach((item, idx) => collectForbiddenEvaluativeKeys(item, `${pathLabel}[${idx}]`, out));
        return out;
    }
    for (const key of Object.keys(value)) {
        const folded = key.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
        const tokens = key
            .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
            .toLowerCase()
            .split(/[^a-z0-9]+/)
            .filter(Boolean);
        if (FORBIDDEN_EVALUATIVE_KEY_SET.has(folded) || tokens.some((tok) => FORBIDDEN_EVALUATIVE_KEY_SET.has(tok))) {
            out.push(`${pathLabel}.${key}`);
        }
        collectForbiddenEvaluativeKeys(value[key], `${pathLabel}.${key}`, out);
    }
    return out;
}

function walkRuntimeFiles(dirAbs) {
    if (!existsSync(dirAbs)) return [];
    const entries = readdirSync(dirAbs).sort(compareStrings);
    const out = [];
    for (const name of entries) {
        if (name === 'node_modules' || name.startsWith('.')) continue;
        const full = join(dirAbs, name);
        const st = statSync(full);
        if (st.isDirectory()) {
            out.push(...walkRuntimeFiles(full));
        } else if (/\.(?:js|mjs|cjs|jsx|ts|tsx|json)$/u.test(name) && !/\.(?:test|spec)\.[cm]?[jt]sx?$/u.test(name)) {
            out.push(full);
        }
    }
    return out;
}

function stripJsComments(source) {
    return source
        .replace(/\/\*[\s\S]*?\*\//gu, '')
        .replace(/(^|[^:\\])\/\/.*$/gmu, '$1');
}

export function verifyPublicToPrivateIsolationBoolean(repoRoot = REPO_ROOT) {
    const backendSrcFiles = walkRuntimeFiles(join(repoRoot, 'backend', 'src'));
    const frontendSrcFiles = walkRuntimeFiles(join(repoRoot, 'frontend', 'src'));
    const serverEntry = join(repoRoot, 'backend', 'server.js');
    const privateRefPattern =
        /(?:backend\/private|\/private\/(?:trungChau60|formationsV3Ext|phiTinh|integrationHub|formationParity)|\.\.\/private\/)/u;

    let backendViolationCount = 0;
    for (const fileAbs of [...backendSrcFiles, ...(existsSync(serverEntry) ? [serverEntry] : [])]) {
        const raw = readFileSync(fileAbs, 'utf8');
        const stripped = fileAbs.endsWith('.json') ? raw : stripJsComments(raw);
        if (privateRefPattern.test(stripped)) backendViolationCount += 1;
    }

    let frontendViolationCount = 0;
    for (const fileAbs of frontendSrcFiles) {
        const raw = readFileSync(fileAbs, 'utf8');
        const stripped = fileAbs.endsWith('.json') ? raw : stripJsComments(raw);
        if (privateRefPattern.test(stripped)) frontendViolationCount += 1;
    }

    return {
        nonEmptyPublicTreesVerified: backendSrcFiles.length > 0 && frontendSrcFiles.length > 0,
        backendViolationCount,
        frontendViolationCount,
        passed: backendSrcFiles.length > 0 && frontendSrcFiles.length > 0 && backendViolationCount === 0 && frontendViolationCount === 0,
    };
}

function castChartOnly(input) {
    return castWitnessChart(input).chart;
}

export function buildWave24FormationsReconciliationArtifact() {
    const probeToken = createInertSpecProbeToken({
        mode: 'INERT_SPEC_PROBE',
        d1BrightnessActive: true,
        d3TuHoaActive: true,
        sp01MarkerActive: true,
        d7TemporalAdopted: false,
    });

    // A01-A04: Upstream #989 handoff verification
    const handoffVerification = verifyWave23FormationHandoffPin({ repoRoot: REPO_ROOT });
    const mathInvariants = verifyAllWave24MathematicalInvariants();

    const wave24DispositionCounts = {
        REMEDIATED_PARTIAL: 0,
        CONSOLIDATED_DUPLICATE: 0,
        IMPLEMENTED_MISSING: 0,
        REGRESSION_VERIFIED_IMPLEMENTED: 0,
    };
    for (const row of WAVE24_GAP_RECONCILIATION_MATRIX_24) {
        wave24DispositionCounts[row.wave24Disposition] += 1;
    }

    // B01: combo_01 Tử Phủ Đồng Cung (1970-01-05 H8 clean THANH_CACH; 1976-01-17 H22 PHA_CACH_BROKEN; 1974-05-02 H6 CUU_GIAI_RESTORED)
    const b01Est = evaluateWm22Combo01TuPhu(castChartOnly({ year: 1970, month: 1, day: 5, hour: 8, gender: 1 }), { probeToken });
    const b01Brk = evaluateWm22Combo01TuPhu(castChartOnly({ year: 1976, month: 1, day: 17, hour: 22, gender: 1 }), { probeToken });
    const b01RstClosed = evaluateWm22Combo01TuPhu(castChartOnly({ year: 1974, month: 5, day: 2, hour: 6, gender: 1 }));
    const b01RstProbe = evaluateWm22Combo01TuPhu(castChartOnly({ year: 1974, month: 5, day: 2, hour: 6, gender: 1 }), { probeToken });
    const b01Passed =
        b01Est.state === 'THANH_CACH'
        && b01Brk.state === 'PHA_CACH_BROKEN'
        && b01RstClosed.state === 'UNRESOLVED'
        && b01RstProbe.state === 'CUU_GIAI_RESTORED'
        && b01RstProbe.bothKept === true
        && b01RstProbe.activeBreakers.length > 0
        && b01RstProbe.rescues.length > 0;

    // B02: combo_03 Cơ Nguyệt Đồng Lương
    const b02EstChart = castChartOnly({ year: 1974, month: 1, day: 23, hour: 4, gender: 1 });
    const b02BrkChart = castChartOnly({ year: 1975, month: 3, day: 12, hour: 8, gender: 1 });
    const b02Unassigned = evaluateWm22Combo03CoNguyetDongLuong(b02EstChart);
    const b02EstProbe = evaluateWm22Combo03CoNguyetDongLuong(b02EstChart, {
        probeToken,
        conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
    });
    const b02BrkProbe = evaluateWm22Combo03CoNguyetDongLuong(b02BrkChart, {
        probeToken,
        conventionAssignment: { 'CONV-HOI-HOP-ZONE': 'tam_phuong_tu_chinh' },
    });
    const b02Passed =
        b02Unassigned.state === 'UNRESOLVED'
        && b02Unassigned.reasonCodes.includes('CONVENTION_UNASSIGNED:CONV-HOI-HOP-ZONE')
        && b02EstProbe.state === 'THANH_CACH'
        && b02EstProbe.stabilizerActive === true
        && b02BrkProbe.state === 'PHA_CACH_BROKEN'
        && b02BrkProbe.activeBreakers.includes('BRK_MENH_TARGET_HOA_KY');

    // B03: combo_10 Nhật Chiếu Lôi Môn
    const b03EstChart = castChartOnly({ year: 1978, month: 9, day: 12, hour: 12, gender: 1 });
    const b03NightChart = castChartOnly({ year: 1974, month: 1, day: 2, hour: 20, gender: 1 });
    const b03DayProbe = evaluateWm22Combo10NhatChieuLoiMon(b03EstChart, { probeToken });
    const b03StrictNight = evaluateWm22Combo10NhatChieuLoiMon(b03NightChart, { probeToken });
    const b03CivilNight = evaluateWm22Combo10NhatChieuLoiMon(b03NightChart, {
        probeToken,
        boundaryPolicy: 'MAO_THAN_CIVIL',
    });
    const b03Passed =
        b03DayProbe.state === 'THANH_CACH'
        && b03DayProbe.activeUpgraders.includes('UPG_EXT04_STEM_LUC_CAT')
        && b03StrictNight.state === 'UNRESOLVED'
        && b03CivilNight.state === 'PHA_CACH_BROKEN'
        && b03CivilNight.upgraderMatchedRaw === true
        && b03CivilNight.upgraderOverridesBreaker === false;

    // B04: combo_09 Nguyệt Lãng Thiên Môn
    const b04CleanNightChart = castChartOnly({ year: 1976, month: 10, day: 8, hour: 22, gender: 1 }); // Bính Thìn, clean Hợi
    const b04EstChart = castChartOnly({ year: 1990, month: 11, day: 15, hour: 22, gender: 1 }); // Canh Ngọ, Đà La trine + Canh Khoa
    const b04BrkChart = castChartOnly({ year: 1974, month: 3, day: 23, hour: 8, gender: 1 });
    const b04StrictBoundary = evaluateWm22Combo09NguyetLangThienMon(b04EstChart, { probeToken });
    const b04CleanCivilNight = evaluateWm22Combo09NguyetLangThienMon(b04CleanNightChart, {
        probeToken,
        boundaryPolicy: 'MAO_THAN_CIVIL',
    });
    const b04CivilCanhWithProfile = evaluateWm22Combo09NguyetLangThienMon(b04EstChart, {
        probeToken,
        boundaryPolicy: 'MAO_THAN_CIVIL',
        tuHoaProfileId: 't1-tan-bien-8-23',
    });
    const b04CivilDayBreak = evaluateWm22Combo09NguyetLangThienMon(b04BrkChart, {
        probeToken,
        boundaryPolicy: 'MAO_THAN_CIVIL',
    });
    const b04TimezoneRejected = evaluateWm22Combo09NguyetLangThienMon(b04EstChart, { timezoneOffsetHours: 7 });
    const b04Passed =
        b04StrictBoundary.state === 'UNRESOLVED'
        && b04CleanCivilNight.state === 'THANH_CACH'
        && b04CivilCanhWithProfile.state === 'CUU_GIAI_RESTORED'
        && b04CivilCanhWithProfile.bothKept === true
        && b04CivilDayBreak.state === 'PHA_CACH_BROKEN'
        && b04TimezoneRejected.state === 'UNRESOLVED'
        && b04TimezoneRejected.reasonCodes.includes('TIMEZONE_CONVERSION_SUBSTITUTION_REJECTED');

    // B05: combo_18 + combo_25 non-netting coexistence (real ENGINE_CAST chart 1970-01-12 H14 Kỷ Dậu!)
    const b05Est = evaluateWm22CoexistenceCombo18And25(castChartOnly({ year: 1974, month: 1, day: 7, hour: 0, gender: 1 }), { probeToken });
    const b05Brk = evaluateWm22CoexistenceCombo18And25(castChartOnly({ year: 1974, month: 3, day: 28, hour: 20, gender: 1 }), { probeToken });
    const b05Coexist = evaluateWm22CoexistenceCombo18And25(castChartOnly({ year: 1970, month: 1, day: 12, hour: 14, gender: 1 }), { probeToken });
    const b05Passed =
        b05Est.formations[0].state === 'THANH_CACH'
        && b05Brk.formations[1].state === 'PHA_CACH_BROKEN'
        && b05Coexist.coexistenceActive === true
        && b05Coexist.bothKept === true
        && b05Coexist.netting === false
        && b05Coexist.sharedWitnessFacts.length > 0
        && b05Coexist.deduplicatedClaims.length < b05Coexist.rawClaimsCount;

    // B06: Vô Chính Diệu canonical reconciliation
    const b06Est = evaluateWm22VoChinhDieuCanonical(castChartOnly({ year: 1974, month: 1, day: 23, hour: 0, gender: 1 }));
    const b06Sp01Closed = evaluateWm22VoChinhDieuCanonical(castChartOnly({ year: 1975, month: 11, day: 14, hour: 8, gender: 1 }));
    const b06Sp01Probe = evaluateWm22VoChinhDieuCanonical(castChartOnly({ year: 1975, month: 11, day: 14, hour: 8, gender: 1 }), {
        probeToken,
        vcdMode: 'OPPOSITE_PALACE_BORROW',
    });
    const b06Passed =
        b06Est.state === 'THANH_CACH'
        && b06Est.borrowedStarsMutateOccupancy === false
        && b06Sp01Closed.state === 'UNRESOLVED'
        && b06Sp01Closed.reasonCodes.includes('BLOCKED_OPERAND:marker')
        && b06Sp01Probe.borrowedStarsMutateOccupancy === false
        && b06Sp01Probe.reconciledRepresentations.schoolBorrowingComparison.OPPOSITE_PALACE_BORROW.length === 2;

    // B07: combo_41a & combo_41b split
    const b07Pos41a = evaluateCombo41SplitFormations(castChartOnly({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }), { probeToken });
    const b07Brk41a = evaluateCombo41SplitFormations(castChartOnly({ year: 1975, month: 9, day: 10, hour: 10, gender: 1 }), { probeToken });
    const b07Pos41b = evaluateCombo41SplitFormations(castChartOnly({ year: 1976, month: 5, day: 12, hour: 22, gender: 1 }), { probeToken });
    const b07Brk41b = evaluateCombo41SplitFormations(castChartOnly({ year: 1976, month: 5, day: 2, hour: 22, gender: 1 }), { probeToken });
    const b07Passed =
        b07Pos41a.zeroKeyCollision === true
        && b07Pos41a.combo_41a.state === 'THANH_CACH'
        && b07Pos41a.combo_41b.state === 'KHONG_THANH_CACH'
        && b07Brk41a.combo_41a.state === 'PHA_CACH_BROKEN'
        && b07Pos41b.combo_41b.state === 'THANH_CACH'
        && b07Pos41b.combo_41a.state === 'KHONG_THANH_CACH'
        && b07Brk41b.combo_41b.state === 'PHA_CACH_BROKEN';

    // B08: combo_46 parity across all 5 geometry classes
    const b08Same = evaluateCombo46ParityAudit(castChartOnly({ year: 1971, month: 2, day: 15, hour: 12, gender: 1 }));
    const b08TrineOnly = evaluateCombo46ParityAudit(castChartOnly({ year: 1971, month: 8, day: 15, hour: 4, gender: 1 }));
    const b08OppAndTrine = evaluateCombo46ParityAudit(castChartOnly({ year: 1972, month: 5, day: 15, hour: 4, gender: 1 }));
    const b08Outside = evaluateCombo46ParityAudit(castChartOnly({ year: 1970, month: 1, day: 5, hour: 12, gender: 1 }));
    const b08NoCohost = evaluateCombo46ParityAudit(castChartOnly({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }));
    const b08Passed =
        b08Same.proceduralMatchesCanonicalTptcAst && b08Same.wave16State === 'PHA_CACH' && b08Same.kinhDaGeometry === 'SAME_PALACE'
        && b08TrineOnly.proceduralMatchesCanonicalTptcAst && b08TrineOnly.wave16State === 'PHA_CACH' && b08TrineOnly.kinhDaGeometry === 'TRINE_ONLY' && b08TrineOnly.astComparison.targetOnlyDivergesFromTptc === true
        && b08OppAndTrine.proceduralMatchesCanonicalTptcAst && b08OppAndTrine.wave16State === 'PHA_CACH' && b08OppAndTrine.kinhDaGeometry === 'OPPOSITE_AND_TRINE' && b08OppAndTrine.astComparison.targetOnlyDivergesFromTptc === true
        && b08Outside.proceduralMatchesCanonicalTptcAst && b08Outside.wave16State === 'DAC_CACH' && b08Outside.kinhDaGeometry === 'OUTSIDE_TPTC'
        && b08NoCohost.proceduralMatchesCanonicalTptcAst && b08NoCohost.wave16State === 'KHONG_THANH_CACH' && b08NoCohost.kinhDaGeometry === 'NO_COHOST';

    // C01: combo_13 & combo_14 unified reconciliation
    const c01Trans = evaluateWm22HoaLinhThamCanonical(castChartOnly({ year: 1979, month: 11, day: 3, hour: 0, gender: 1 }));
    const c01Brk = evaluateWm22HoaLinhThamCanonical(castChartOnly({ year: 1975, month: 9, day: 28, hour: 22, gender: 1 }));
    const c01Passed =
        c01Trans.state === 'BIEN_CACH'
        && c01Trans.starSystemSeatType === 'SOLE_MAJOR_THAM_LANG_SYS_29'
        && c01Brk.state === 'PHA_CACH_BROKEN'
        && c01Trans.duplicateProceduralPathEliminated === true;

    // C02: combo_22 directed EXT-07 (-1/+1)
    const c02Est = evaluateWm22Combo22ThienTuongFlankCanonical(castChartOnly({ year: 1975, month: 3, day: 14, hour: 22, gender: 1 }), { probeToken });
    const c02Brk = evaluateWm22Combo22ThienTuongFlankCanonical(castChartOnly({ year: 1977, month: 5, day: 20, hour: 22, gender: 1 }), { probeToken });
    const c02Passed =
        c02Est.state === 'THANH_CACH'
        && c02Est.directedOffsets.permanentCuMonMinus1ThienLuongPlus1 === true
        && c02Brk.state === 'CUU_GIAI_RESTORED' // 1977-05-20 H22 Dinh Ty has loc_ton co-resident at Menh Ngo + Hoa Ky at -1 + Thien Hinh at +1 -> bothKept!
        && c02Brk.bothKept === true;

    // C03: combo_11 vs combo_04 doctrinal separation + RST_01
    const c03Est = evaluateWm22ThatSatVsSatPhaThamCanonical(castChartOnly({ year: 1974, month: 1, day: 7, hour: 22, gender: 1 }));
    const c03Rst = evaluateWm22ThatSatVsSatPhaThamCanonical(castChartOnly({ year: 1980, month: 3, day: 12, hour: 12, gender: 1 }));
    const c03Passed =
        c03Est.doctrinesCollapsed === false
        && c03Est.combo_11_that_sat_trieu_dau.state === 'THANH_CACH'
        && c03Rst.combo_11_that_sat_trieu_dau.state === 'CUU_GIAI_RESTORED'
        && c03Rst.combo_11_that_sat_trieu_dau.bothKept === true;

    // C04: WM22-11 Mệnh-Thân & Phúc-Di
    const c04Phuc = evaluateWm22MenhThanPhucDiExt(castChartOnly({ year: 1974, month: 3, day: 26, hour: 2, gender: 1 }));
    const c04Di = evaluateWm22MenhThanPhucDiExt(castChartOnly({ year: 1974, month: 3, day: 26, hour: 6, gender: 1 }));
    const c04Passed =
        c04Phuc.state === 'THANH_CACH'
        && c04Phuc.thanCoResidenceByPalace.phuc_duc === true
        && c04Phuc.taPhuInThanTptc === false
        && c04Di.state === 'THANH_CACH'
        && c04Di.thanCoResidenceByPalace.thien_di === true
        && c04Di.taPhuInThanTptc === false;

    // C05: WM22-12 combo_41b + multi_coexistence_d7
    const c05Res = evaluateWm22Combo41bTemporalCoexistence(castChartOnly({ year: 1976, month: 5, day: 12, hour: 22, gender: 1 }), { probeToken });
    const c05Passed =
        c05Res.state === 'UNRESOLVED'
        && c05Res.reasonCodes.includes('D7_NOT_ADOPTED')
        && c05Res.natalCombo41b.state === 'THANH_CACH'
        && c05Res.temporalOverlayEvaluation.datedEventPredictionEmitted === false;

    // C06: combo_21 fail-closed D-7 prototype consumption
    const c06Default = evaluateWave24Combo21Consumption(castChartOnly({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }));
    const c06Sim = evaluateWave24Combo21Consumption(castChartOnly({ year: 1974, month: 1, day: 1, hour: 0, gender: 1 }), {
        temporalSimulationMode: 'TEST_ONLY_D7_SIMULATION',
    });
    const c06Passed =
        c06Default.state === 'UNRESOLVED'
        && c06Default.reasonCodes.includes('D7_NOT_ADOPTED')
        && c06Sim.state === 'UNRESOLVED'
        && c06Sim.reasonCodes.includes('SOURCE_AND_TEMPORAL_EVIDENCE_UNRESOLVED')
        && c06Default.adverseEventInterpretationEmitted === false
        && c06Sim.definitePersonalPredictionAllowed === false;

    // C07: 11 implemented + 4 deprecated + 63/63 partition + non-inflation
    const sampleChart = castChartOnly({ year: 1988, month: 6, day: 15, hour: 10, gender: 1 });
    const c07Reg = verifyWave24Implemented11AndDeprecated4(sampleChart);
    const disp63 = verifyTrungChau63CatalogDisposition();
    const ext22 = evaluateAllPrivateExtendedFormations(sampleChart);
    const combinedOverlay = evaluatePrivateExtendedAndWave24Formations(sampleChart);
    const isolation = verifyPublicToPrivateIsolationBoolean(REPO_ROOT);
    const c07Passed =
        c07Reg.ok === true
        && disp63.ok === true
        && disp63.formula === '36 + 12 + 10 + 1 + 4 = 63 / 63'
        && ext22.ok === true
        && ext22.totalEvaluated === 22
        && ext22.entries.length === 22
        && combinedOverlay.ok === true
        && combinedOverlay.countsInflatedByAliases === false
        && EXTENDED_FORMATIONS_PARTITION_INVARIANT.totalUniqueModeledCount === 58
        && isolation.passed === true;

    const allChecksPassed = Boolean(
        handoffVerification.ok
        && mathInvariants.ok
        && b01Passed
        && b02Passed
        && b03Passed
        && b04Passed
        && b05Passed
        && b06Passed
        && b07Passed
        && b08Passed
        && c01Passed
        && c02Passed
        && c03Passed
        && c04Passed
        && c05Passed
        && c06Passed
        && c07Passed
    );

    const body = {
        schema: WAVE24_AUDIT_SCHEMA,
        governance: {
            status: 'INERT',
            publication: 'WITHHELD',
            editorialRelease: 'WITHHELD',
            interpretationAllowed: false,
            publicExposure: false,
            promotedToCatalog: false,
            runtimeActivated: false,
            d2Adopted: false,
            d4Adopted: false,
            d5Adopted: false,
            d7Adopted: false,
            scoring: 'NONE',
            netting: false,
            winnerProfileId: null,
            decisionOutcome: 'AI_NO_DECISION',
            definiteFutureEventPredictionsAllowed: false,
        },
        upstreamHandoffPin: {
            relativePath: 'docs/engineering/release-preparation/advanced-wave23-anti3-handoffs/wave23-advanced-anti3-handoffs.v1.json',
            packageSha256: WAVE23_HANDOFF_PACKAGE_SHA256,
            d01ProofReceiptSha256: WAVE23_D01_PROOF_RECEIPT_SHA256,
            verified: handoffVerification.ok,
            gapMatrixCount: handoffVerification.gapMatrixCount,
            upstreamGapClassificationCounts: handoffVerification.gapClassificationCounts,
            wave24DispositionCounts,
            actionableSpecsCount: handoffVerification.actionableSpecsCount,
            validatedAstCount: handoffVerification.validatedAstCount,
            verifiedWitnessCount: handoffVerification.verifiedWitnessCount,
        },
        gapMatrixReconciliation24: WAVE24_GAP_RECONCILIATION_MATRIX_24,
        mathematicalInvariantsSummary: {
            allElevenPassed: mathInvariants.ok,
            b01LocTonKinhDaExclusion: mathInvariants.invariants.b01_locTonKinhDaExclusion.ok,
            b03MaoThaiDuongThienLuongCohost: mathInvariants.invariants.b03_maoThaiDuongThienLuongCohost.ok,
            b04HoiThaiAmSoleOppCo: mathInvariants.invariants.b04_hoiThaiAmSoleOppCo.ok,
            b05NhiHopBranchSumMod3: mathInvariants.invariants.b05_nhiHopBranchSumMod3.ok,
            b06VcdZeroDoubleEmpty: mathInvariants.invariants.b06_vcdZeroDoubleEmpty.ok,
            b07Combo41SplitProofs: {
                passed: mathInvariants.invariants.b07_combo41SplitProofs.ok,
                duongHoaTuMoTotal: mathInvariants.invariants.b07_combo41SplitProofs.duongHoaTuMoTotal,
                axisKhongOrKiepForced: mathInvariants.invariants.b07_combo41SplitProofs.axisKhongOrKiepForced,
                hostCleanWithoutKhongKiep: mathInvariants.invariants.b07_combo41SplitProofs.hostCleanWithoutKhongKiep,
                maKinhSamePalaceCount: mathInvariants.invariants.b07_combo41SplitProofs.maKinhSamePalaceCount,
                kinhNgoStems: mathInvariants.invariants.b07_combo41SplitProofs.kinhNgoStems,
            },
            b08Combo46OppositeTrineAlgebra: {
                passed: mathInvariants.invariants.b08_combo46OppositeTrineAlgebra.ok,
                oppositeImpliesTrineTwin: mathInvariants.invariants.b08_combo46OppositeTrineAlgebra.oppositeImpliesTrineTwin,
                daLaAtNgoStems: mathInvariants.invariants.b08_combo46OppositeTrineAlgebra.daLaAtNgoStems,
            },
            c01ThinTuatSoleVsSuuMuiCohost: mathInvariants.invariants.c01_thinTuatSoleVsSuuMuiCohost.ok,
            c02PhuRingDirectedWrapAround: mathInvariants.invariants.c02_phuRingDirectedWrapAround.ok,
            c03TuongSatZeroOverlap: mathInvariants.invariants.c03_tuongSatZeroOverlap.ok,
            c04TaPhuThanImpossibleConjunction: {
                passed: mathInvariants.invariants.c04_taPhuThanImpossibleConjunction.ok,
                totalChartsChecked: mathInvariants.invariants.c04_taPhuThanImpossibleConjunction.totalChartsChecked,
                taPhuInThanTptcWhenRestrictedCount: mathInvariants.invariants.c04_taPhuThanImpossibleConjunction.taPhuInThanTptcWhenRestrictedCount,
            },
        },
        workstreamBVerification: {
            B01_combo_01: {
                passed: b01Passed,
                establishmentState: b01Est.state,
                breakerState: b01Brk.state,
                restorationClosedD3State: b01RstClosed.state,
                restorationProbeState: b01RstProbe.state,
                bothKeptOnRestoration: b01RstProbe.bothKept,
            },
            B02_combo_03: {
                passed: b02Passed,
                unassignedGateState: b02Unassigned.state,
                assignedEstablishmentState: b02EstProbe.state,
                stabilizerActive: b02EstProbe.stabilizerActive,
                assignedTargetHoaKyBreakerState: b02BrkProbe.state,
            },
            B03_combo_10: {
                passed: b03Passed,
                dayUpgradedState: b03DayProbe.state,
                strictNightBoundaryState: b03StrictNight.state,
                civilNightBreakerState: b03CivilNight.state,
                upgraderOverridesBreaker: b03CivilNight.upgraderOverridesBreaker,
            },
            B04_combo_09: {
                passed: b04Passed,
                strictHoiHour22State: b04StrictBoundary.state,
                civilNightProfileState: b04CivilCanhWithProfile.state,
                civilDayBreakerState: b04CivilDayBreak.state,
                timezoneSubstitutionRejected: b04TimezoneRejected.reasonCodes.includes('TIMEZONE_CONVERSION_SUBSTITUTION_REJECTED'),
            },
            B05_combo_18_25: {
                passed: b05Passed,
                combo18WitnessState: b05Est.formations[0].state,
                combo25WitnessState: b05Brk.formations[1].state,
                simultaneousCoexistenceActive: b05Coexist.coexistenceActive,
                sharedWitnessFactsCount: b05Coexist.sharedWitnessFacts.length,
                deduplicatedClaimsCount: b05Coexist.deduplicatedClaims.length,
            },
            B06_vo_chinh_dieu: {
                passed: b06Passed,
                establishmentState: b06Est.state,
                sp01ClosedState: b06Sp01Closed.state,
                borrowedStarsMutateOccupancy: b06Sp01Probe.borrowedStarsMutateOccupancy,
            },
            B07_combo_41_split: {
                passed: b07Passed,
                zeroKeyCollision: b07Pos41a.zeroKeyCollision,
                combo41aPositiveState: b07Pos41a.combo_41a.state,
                combo41aHostBreakerState: b07Brk41a.combo_41a.state,
                combo41bPositiveState: b07Pos41b.combo_41b.state,
                combo41bHoaKyBreakerState: b07Brk41b.combo_41b.state,
            },
            B08_combo_46_parity: {
                passed: b08Passed,
                rootCauseSummary: 'WF16-07 procedural evaluator at wave16FormationsExt.js L3378 checked kinh_duong/da_la only on coHostPalace.stars (at="target"), diverging from embedded 49-node astProfiles[0].breakingConditions.ast (at="tam_phuong_tu_chinh") and WS1:367 (午戌之地，巨門羊陀沖破); additionally evaluateTreeV3Ext at evaluateExt.js L909 capped guardSafePlainData at maxNodes=256 JSON nodes (< ~340 JSON nodes of a valid 49-AST-node tree). Both fixed.',
                geometriesVerified: {
                    samePalace: { geometry: b08Same.kinhDaGeometry, wave16State: b08Same.wave16State, parity: b08Same.proceduralMatchesCanonicalTptcAst },
                    trineOnly: { geometry: b08TrineOnly.kinhDaGeometry, wave16State: b08TrineOnly.wave16State, parity: b08TrineOnly.proceduralMatchesCanonicalTptcAst, targetOnlyDiverges: b08TrineOnly.astComparison.targetOnlyDivergesFromTptc },
                    oppositeAndTrine: { geometry: b08OppAndTrine.kinhDaGeometry, wave16State: b08OppAndTrine.wave16State, parity: b08OppAndTrine.proceduralMatchesCanonicalTptcAst, targetOnlyDiverges: b08OppAndTrine.astComparison.targetOnlyDivergesFromTptc },
                    outsideTptc: { geometry: b08Outside.kinhDaGeometry, wave16State: b08Outside.wave16State, parity: b08Outside.proceduralMatchesCanonicalTptcAst },
                    noCohost: { geometry: b08NoCohost.kinhDaGeometry, wave16State: b08NoCohost.wave16State, parity: b08NoCohost.proceduralMatchesCanonicalTptcAst },
                },
            },
        },
        workstreamCVerification: {
            C01_combo_13_14: {
                passed: c01Passed,
                thinTuatTransformState: c01Trans.state,
                thinTuatBreakerReversionState: c01Brk.state,
                duplicateProceduralPathEliminated: c01Trans.duplicateProceduralPathEliminated,
            },
            C02_combo_22: {
                passed: c02Passed,
                taiAmGiapAnState: c02Est.state,
                hinhKyWithCoResidentLocTonState: c02Brk.state,
                bothKept: c02Brk.bothKept,
            },
            C03_combo_11_vs_04: {
                passed: c03Passed,
                doctrinesCollapsed: c03Est.doctrinesCollapsed,
                combo11EstablishmentState: c03Est.combo_11_that_sat_trieu_dau.state,
                combo11Rst01ContainmentState: c03Rst.combo_11_that_sat_trieu_dau.state,
            },
            C04_menh_than_phuc_di: {
                passed: c04Passed,
                thanPhucState: c04Phuc.state,
                thanDiState: c04Di.state,
            },
            C05_combo_41b_d7_coexistence: {
                passed: c05Passed,
                temporalState: c05Res.state,
                natalCombo41bState: c05Res.natalCombo41b.state,
                datedEventPredictionEmitted: c05Res.temporalOverlayEvaluation.datedEventPredictionEmitted,
            },
            C06_combo_21_d7_prototype: {
                passed: c06Passed,
                defaultState: c06Default.state,
                simulationState: c06Sim.state,
                adverseEventInterpretationEmitted: c06Default.adverseEventInterpretationEmitted,
            },
            C07_catalog_partition_and_isolation: {
                passed: c07Passed,
                canonical63Formula: disp63.formula,
                extendedEvaluatedCount: ext22.totalEvaluated,
                countsInflatedByAliases: combinedOverlay.countsInflatedByAliases,
                publicPrivateIsolation: isolation,
            },
        },
        allChecksPassed,
    };

    const packageSha256 = sha256Canonical(body);
    return {
        ...body,
        packageSha256,
    };
}

function runCli() {
    const isCheck = process.argv.includes('--check');
    const built = buildWave24FormationsReconciliationArtifact();

    const forbiddenKeys = collectForbiddenEvaluativeKeys(built);
    if (forbiddenKeys.length > 0) {
        console.error(`FAIL: Forbidden evaluative keys detected: ${forbiddenKeys.join(', ')}`);
        process.exit(1);
    }

    const datedIssues = datedEventProblems(built);
    if (datedIssues.length > 0) {
        console.error(`FAIL: Dated-event prediction tokens detected: ${datedIssues.join(', ')}`);
        process.exit(1);
    }

    if (!built.allChecksPassed) {
        console.error('FAIL: One or more Wave 24 reconciliation checks failed.');
        process.exit(1);
    }

    const serialized = `${JSON.stringify(built, null, 2)}\n`;
    if (serialized.includes('\r')) {
        console.error('FAIL: CRLF byte detected in serialized output.');
        process.exit(1);
    }

    if (isCheck) {
        if (!existsSync(WAVE24_AUDIT_ARTIFACT_PATH)) {
            console.error(`FAIL: Missing committed artifact at ${WAVE24_AUDIT_ARTIFACT_PATH}`);
            process.exit(1);
        }
        const rawDisk = readFileSync(WAVE24_AUDIT_ARTIFACT_PATH, 'utf8');
        if (rawDisk.includes('\r')) {
            console.error('FAIL: Committed artifact contains CR bytes.');
            process.exit(1);
        }
        if (rawDisk !== serialized) {
            console.error('FAIL: Committed Wave 24 reconciliation artifact differs from deterministic builder output.');
            process.exit(1);
        }
        console.log(`PASS: Wave 24 formations reconciliation artifact verified (${built.packageSha256}).`);
        return;
    }

    writeFileSync(WAVE24_AUDIT_ARTIFACT_PATH, serialized, 'utf8');
    console.log(`WROTE: wave24-formations-reconciliation.v1.json (${built.packageSha256})`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    runCli();
}
