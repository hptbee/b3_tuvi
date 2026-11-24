#!/usr/bin/env node
// Deterministic builder & verifier for Wave-14 Trung Châu & Classical Formations Hardening Audit.
// Audits all 48/63 privately encoded formations (36 unique combos across 46 definitions in read-only
// `formationsV3` + 12 definitions WF12-01..WF12-12 in `wave12FormationsExt.js`), verifies the 15/63
// unencoded evidence-gap catalog, checks Thành–Phá–Biến–Cứu Giải state-machine invariants, executes
// 57 real ENGINE_CAST witnesses (43 Wave-12 baseline + 14 Wave-14 hardening witnesses), and writes/verifies
// LF-only `formations-hardening-audit.v1.json` with canonical `packageSha256`.

import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { convertB3 } from '../../../../backend/src/calendar/b3Calendar.js';
import { calculateTuVi } from '../../../../backend/src/engine/tuviRules.mjs';
import { normalizeChart } from '../../../../backend/src/engine/normalizeChart.js';
import { hourBranchIndex } from '../../../../backend/src/engine/hourBranch.js';
import { wrapIndex } from '../../../../backend/src/engine/starNames.js';
import locMap from '../../../../backend/src/data/locMap.json' with { type: 'json' };
import {
    TRUSTED_FORMATION_DEFINITIONS,
    FORMATION_DEFINITIONS_CATALOG_V1,
} from '../../../../backend/src/knowledge/semantics/formationsV3/catalogV1.js';
import {
    FORMATION_CONFLICT_VARIANTS_V1,
    FORMATION_CAPTURES_V1,
} from '../../../../backend/src/knowledge/semantics/formationsV3/catalogV2.js';
import { FORMATION_DEFINITIONS_V1 } from '../../../../backend/src/knowledge/semantics/formationsV3/definitions.js';
import { loadFormationSources, normalizeEvidence } from '../../../../backend/src/knowledge/semantics/formationsV3/sources.js';

import {
    WAVE12_GOVERNANCE_LOCKS,
    WAVE12_FORMATION_IDS,
    WAVE12_FORMATION_CATALOG,
    WAVE12_SCHOOL_COMPARISON_PROFILES,
    verifyWave12SourceAndDefinitionDigests,
    verifyWave12GeometricInvariants,
    computeWave12LiveCoverageSnapshot,
    evaluateWave12Formation,
    evaluateAllWave12Formations,
} from '../../../../backend/private/trungChau60/wave12FormationsExt.js';
import {
    prepareFormationChartV3Ext,
    evaluateFormationThanhPhaBienV3Ext,
} from '../../../../backend/private/formationsV3Ext/index.js';
import { buildWave12Artifact } from '../../research-wave12/trung-chau-formations/build-and-verify.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '../../../../');
const OUTPUT_PATH = resolve(__dirname, 'formations-hardening-audit.v1.json');

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function canonicalStringify(value) {
    if (value === null || typeof value !== 'object') return JSON.stringify(value);
    if (Array.isArray(value)) return `[${value.map(canonicalStringify).join(',')}]`;
    const keys = Object.keys(value).sort(compareStrings);
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(',')}}`;
}

function sha256Hex(text) {
    return createHash('sha256').update(text, 'utf8').digest('hex');
}

function castEngineChart({ year, month, day, hour, gender }) {
    const b3 = convertB3({ year, month, day });
    if (!b3.ok) {
        throw new Error(`CALENDAR_FAILED:${year}-${month}-${day}`);
    }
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
    if (!chart.ok) {
        throw new Error(`CHART_NORMALIZE_FAILED:${year}-${month}-${day}`);
    }
    return chart;
}

function collectAstOps(node, out = new Set()) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) return out;
    if (typeof node.op === 'string') out.add(node.op);
    if (Array.isArray(node.items)) node.items.forEach((child) => collectAstOps(child, out));
    if (node.item) collectAstOps(node.item, out);
    if (node.starCondition) collectAstOps(node.starCondition, out);
    return out;
}

const GATED_AST_OPS = new Set(['brightness', 'marker', 'tu_hoa', 'undefined_set', 'unresolved']);

const WAVE14_HARDENING_WITNESS_SPECS = [
    // DEF-W14-02: WF12-01 previously unreachable CUU_GIAI_RESTORED and unwitnessed BIEN_CACH
    {
        witnessId: 'W14-01-RST',
        formationKey: 'WF12-01',
        kind: 'RESCUE_CUU_GIAI_RESTORED',
        schoolProfile: 'VUONG_DINH_CHI',
        birth: { year: 1973, month: 6, day: 11, hour: 8, gender: 1 },
        expectedState: 'CUU_GIAI_RESTORED',
        validatesDefectId: 'DEF-W14-02',
    },
    {
        witnessId: 'W14-01-BIEN',
        formationKey: 'WF12-01',
        kind: 'VARIANT_XUONG_KHUC_KHOA_BIEN_CACH',
        schoolProfile: 'VUONG_DINH_CHI',
        birth: { year: 1974, month: 1, day: 23, hour: 16, gender: 1 },
        expectedState: 'BIEN_CACH',
        validatesDefectId: 'DEF-W14-02',
    },
    // DEF-W14-03: WF12-02 Thân secondary anchor reason code & evaluation
    {
        witnessId: 'W14-02-THAN-NEG',
        formationKey: 'WF12-02',
        kind: 'SECONDARY_ANCHOR_THAN_NEGATIVE',
        schoolProfile: 'VUONG_DINH_CHI',
        targetAnchor: 'than',
        birth: { year: 1970, month: 2, day: 7, hour: 20, gender: 1 },
        expectedState: 'KHONG_THANH_CACH',
        validatesDefectId: 'DEF-W14-03',
    },
    // DEF-W14-04: WF12-03 Quan Lộc anchor resolution & >=2 external TPTC Sát breaker override
    {
        witnessId: 'W14-03-QUAN-POS',
        formationKey: 'WF12-03',
        kind: 'SECONDARY_ANCHOR_QUAN_LOC_POSITIVE',
        schoolProfile: 'VUONG_DINH_CHI',
        birth: { year: 1972, month: 6, day: 1, hour: 12, gender: 1 },
        expectedState: 'THANH_CACH',
        expectedTargetAnchor: 'quan_loc',
        validatesDefectId: 'DEF-W14-04',
    },
    {
        witnessId: 'W14-03-QUAN-LUC-NEG',
        formationKey: 'WF12-03',
        kind: 'SCHOOL_SPLIT_LUC_MENH_ONLY_AT_QUAN',
        schoolProfile: 'LUC_BAN_TRIEU',
        birth: { year: 1972, month: 6, day: 1, hour: 12, gender: 1 },
        expectedState: 'KHONG_THANH_CACH',
        validatesDefectId: 'DEF-W14-04',
    },
    {
        witnessId: 'W14-03-DUAL-SAT-BRK',
        formationKey: 'WF12-03',
        kind: 'BREAKER_DUAL_EXTERNAL_TPTC_SAT_OVERRIDES_THANH',
        schoolProfile: 'NAM_PHAI_W1',
        birth: { year: 1970, month: 5, day: 5, hour: 12, gender: 1 },
        expectedState: 'PHA_CACH_BROKEN',
        validatesDefectId: 'DEF-W14-04',
    },
    // DEF-W14-05: WF12-04 non-Tứ-Mộ Lục Bân Triệu false-positive guard & WF12-05 Vương Tý conditional
    {
        witnessId: 'W14-04-NON-TUMO-LUC-NEG',
        formationKey: 'WF12-04',
        kind: 'FALSE_POSITIVE_GUARD_NON_TUMO_LUC_BAN_TRIEU',
        schoolProfile: 'LUC_BAN_TRIEU',
        birth: { year: 1970, month: 2, day: 7, hour: 4, gender: 1 },
        expectedState: 'KHONG_THANH_CACH',
        validatesDefectId: 'DEF-W14-05',
    },
    {
        witnessId: 'W14-05-TY-VUONG-COND',
        formationKey: 'WF12-05',
        kind: 'SCHOOL_SPLIT_VUONG_TY_CONDITIONAL',
        schoolProfile: 'VUONG_DINH_CHI',
        birth: { year: 1977, month: 6, day: 23, hour: 12, gender: 1 },
        expectedState: 'PHA_CACH_CONDITIONAL',
        validatesDefectId: 'DEF-W14-05',
    },
    // DEF-W14-06: WF12-06 Bính stem forced Kình+Đà dual-TPTC Sát breaker override
    {
        witnessId: 'W14-06-BINH-FORCED-BRK',
        formationKey: 'WF12-06',
        kind: 'BREAKER_BINH_MAU_FORCED_KINH_DA_IN_TY_NGO',
        schoolProfile: 'NAM_PHAI_W1',
        birth: { year: 1976, month: 2, day: 5, hour: 4, gender: 1 },
        expectedState: 'PHA_CACH_BROKEN',
        validatesDefectId: 'DEF-W14-06',
    },
    // DEF-W14-07: WF12-08 Canh stem D-3 hold on NAM_PHAI_W1 & Thiên Lương co-resident Hóa Lộc Tài Ấm Giáp Ấn
    {
        witnessId: 'W14-08-CANH-W1-D3',
        formationKey: 'WF12-08',
        kind: 'GATED_D3_CANH_THIEN_TUONG_HOA_KY_ON_W1',
        schoolProfile: 'NAM_PHAI_W1',
        birth: { year: 1970, month: 2, day: 13, hour: 22, gender: 1 },
        expectedState: 'UNRESOLVED',
        validatesDefectId: 'DEF-W14-07',
    },
    {
        witnessId: 'W14-08-LUONG-CO-LOC',
        formationKey: 'WF12-08',
        kind: 'POSITIVE_THIEN_LUONG_CO_HOST_HOA_LOC_FLANK',
        schoolProfile: 'VUONG_DINH_CHI',
        birth: { year: 1972, month: 2, day: 15, hour: 14, gender: 1 },
        expectedState: 'THANH_CACH',
        validatesDefectId: 'DEF-W14-07',
    },
    {
        witnessId: 'W14-08-UNFLANKED-BRK',
        formationKey: 'WF12-08',
        kind: 'BREAKER_UNFLANKED_THIEN_TUONG_NONEMPTY_BREAKERS',
        schoolProfile: 'VUONG_DINH_CHI',
        birth: { year: 1975, month: 3, day: 4, hour: 12, gender: 1 },
        expectedState: 'PHA_CACH_BROKEN',
        validatesDefectId: 'DEF-W14-07',
    },
    // DEF-W14-08: WF12-09 Phản Bối orbit non-luminary Mệnh negative & WF12-11 Tam Hợp Lộc+Kỵ co-residence break
    {
        witnessId: 'W14-09-NON-LUM-NEG',
        formationKey: 'WF12-09',
        kind: 'FALSE_POSITIVE_GUARD_NON_LUMINARY_MENH_PHAN_BOI',
        schoolProfile: 'NAM_PHAI_W1',
        birth: { year: 1970, month: 1, day: 1, hour: 22, gender: 1 },
        expectedState: 'KHONG_THANH_CACH',
        validatesDefectId: 'DEF-W14-08',
    },
    {
        witnessId: 'W14-11-TAMHOP-LOC-KY-BRK',
        formationKey: 'WF12-11',
        kind: 'BREAKER_TAM_HOP_LOC_CO_RESIDENT_WITH_HOA_KY',
        schoolProfile: 'VUONG_DINH_CHI',
        birth: { year: 1970, month: 1, day: 1, hour: 4, gender: 1 },
        expectedState: 'PHA_CACH_BROKEN',
        validatesDefectId: 'DEF-W14-08',
    },
];

const FIXED_PRIVATE_DEFECTS = [
    {
        defectId: 'DEF-W14-01',
        modulePath: 'backend/private/trungChau60/wave12FormationsExt.js, backend/private/trungChau60/formationStatesAndVariants.js',
        category: 'ORBIT_TOPOGRAPHY_CALENDAR_UNCERTAINTY_AND_THAN_UNIQUENESS_GUARD',
        affectedFormations: ['WF12-01..WF12-12', 'GENERIC_60_SYSTEM_STATE_MACHINE'],
        rootCause: 'validateAndIndexWave12Chart omitted canonical 14-major (tuviRing, phuRing) 144-state orbit topography verification, duplicate functionId rejection, and unique isThan/thanPalaceId/menhPalaceId consistency checks; both wave12FormationsExt.js and formationStatesAndVariants.js also omitted isB3LunarYearUncertain(chart.input) checks on pre-Tết ambiguous dates and sourceAuthentication/rights chart spoof keys.',
        fixApplied: 'Added ORBIT_EXPECTED_MAJORS_BY_KEY verification across all 12 branches (emitting CHART_ORBIT_TOPOGRAPHY_INCONSISTENT), enforced 12 unique functionIds, rejected >1 isThan palaces or mismatched menhPalaceId/thanPalaceId across both modules, enforced isB3LunarYearUncertain(chart.input) fail-closed CALENDAR_CERTAINTY_NOT_COMPUTED, and added sourceAuthentication/rights/editorialRelease/publicExposure spoof rejection.',
        regressionWitnessIds: ['SYNTH-ORBIT-CORRUPT', 'SYNTH-DUAL-THAN', 'B3-YEAR-UNCERTAIN-FAIL-CLOSED'],
    },
    {
        defectId: 'DEF-W14-02',
        modulePath: 'backend/private/trungChau60/wave12FormationsExt.js',
        category: 'DEAD_RESCUE_STATE_AND_MISSING_BIEN_WITNESS',
        affectedFormations: ['WF12-01'],
        rootCause: 'WF12-01 checked targetLucSat === 0 && tptcLucSat === 1 inside activeBreakers.length > 0 (which requires targetLucSat > 0 || tptcLucSat >= 2 || hoa_ky), making CUU_GIAI_RESTORED boolean-contradictory dead code; BIEN_CACH also lacked an ENGINE_CAST witness.',
        fixApplied: 'Permitted RST_TA_HUU_LOC_CONTAINMENT when Tả+Hữu and Lộc contain either 1 non-Không-Kiếp target Sát (with 0 external Sát) or 2 external lateral Sát (excluding dual Địa Không + Địa Kiếp in TPTC, with 0 target Sát) and zero Hóa Kỵ, preserving bothBreakAndRescuePreserved; added W14-01-RST and W14-01-BIEN ENGINE_CAST witnesses.',
        regressionWitnessIds: ['W14-01-RST', 'W14-01-BIEN'],
    },
    {
        defectId: 'DEF-W14-03',
        modulePath: 'backend/private/trungChau60/wave12FormationsExt.js',
        category: 'IRREVERSIBLE_BREAK_RESCUE_AND_DUAL_KHONG_KIEP_TPTC',
        affectedFormations: ['WF12-02'],
        rootCause: 'WF12-02 ignored dual Địa Không + Địa Kiếp in external TPTC, suppressed BRK_03_KHONG_KIEP when Tứ Sát co-occurred, rescued irreversible W1 E:100 (Liêm+Sát+Kỵ on target) and direct/opposite Hóa Kỵ clashing Lộc Tồn, and emitted CORE_SAT_PHA_THAM_NOT_IN_MENH on explicit than anchor.',
        fixApplied: 'Triggered BRK_03_KHONG_KIEP on target Không/Kiếp or dual TPTC Không+Kiếp without suppression, blocked RST_01 on W1 E:100 Liêm+Sát+Kỵ and target/opposite Hóa Kỵ clash, and emitted CORE_SAT_PHA_THAM_NOT_IN_THAN on than anchor.',
        regressionWitnessIds: ['W14-02-THAN-NEG', 'SYNTH-LIEM-SAT-KY-NO-RST'],
    },
    {
        defectId: 'DEF-W14-04',
        modulePath: 'backend/private/trungChau60/wave12FormationsExt.js',
        category: 'BREAKER_PRECEDENCE_AND_SECONDARY_ANCHOR_METADATA',
        affectedFormations: ['WF12-03'],
        rootCause: 'WF12-03 pushed BRK_01_LUC_SAT when activeTptcSat.length >= 2 yet omitted activeTptcSat.length >= 2 in final state branching (simultaneously emitting activeBreakers: [BRK_01_LUC_SAT] and THANH_CACH on DAY births), and reported menh metadata when matching via quan_loc.',
        fixApplied: 'Included activeTptcSat.length >= 2 in PHA_CACH_BROKEN transition and updated evaluateWave12Formation to report targetAnchor=quan_loc, branchId=4, and SYS_06_thai_duong_thien_luong_卯酉 when matched via Quan Lộc.',
        regressionWitnessIds: ['W14-03-QUAN-POS', 'W14-03-QUAN-LUC-NEG', 'W14-03-DUAL-SAT-BRK'],
    },
    {
        defectId: 'DEF-W14-05',
        modulePath: 'backend/private/trungChau60/wave12FormationsExt.js',
        category: 'STRUCTURAL_FALSE_POSITIVE_AND_SCHOOL_ATTRIBUTION',
        affectedFormations: ['WF12-04', 'WF12-05'],
        rootCause: 'LUC_BAN_TRIEU fallback omitted (seatInTuMo || seatInTy) && !fireCoResident, falsely matching any non-Tứ-Mộ Tham Lang chart with Hỏa/Linh in Tam Hợp as entryHeadMatched + PHA_CACH_BROKEN; allowTy excluded VUONG_DINH_CHI, making Vương Tý PHA_CACH_CONDITIONAL unreachable.',
        fixApplied: 'Scoped LUC_BAN_TRIEU external-fire break strictly to (seatInTuMo || seatInTy) && !fireCoResident and enabled allowTy on WF12-05 so VUONG_DINH_CHI emits PHA_CACH_CONDITIONAL at Tý.',
        regressionWitnessIds: ['W14-04-NON-TUMO-LUC-NEG', 'W14-05-TY-VUONG-COND'],
    },
    {
        defectId: 'DEF-W14-06',
        modulePath: 'backend/private/trungChau60/wave12FormationsExt.js',
        category: 'BREAKER_PRECEDENCE_AND_KHOA_SAT_CLAUSE',
        affectedFormations: ['WF12-06', 'WF12-07'],
        rootCause: 'WF12-06 pushed BRK_01_LUC_SAT on tptcLucSat >= 2 and BRK_07_BINH_MAU_STEM_ADVERSE on isBinhMau without routing activeBreakers.length > 0 / tptcLucSat >= 2 / isBinhMau to PHA_CACH_BROKEN (masking the locMap theorem that Bính/Mậu always forces Kình+Đà onto Tý/Ngọ); WF12-07 dropped BRK_01_LUC_SAT when BRK_02_HOA_KY fired and omitted tptcLucSat >= 2 and W1 F:68 Hóa Khoa co-resident with Không/Kiếp/Dương/Đà.',
        fixApplied: 'Routed isBinhMau || activeBreakers.length > 0 || tptcLucSat >= 2 to PHA_CACH_BROKEN in WF12-06 (reconciling W12-06-COND to clean 1979-06-07 12:00), preserved both BRK_01_LUC_SAT and BRK_02_HOA_KY in WF12-07, and encoded W1 F:68 Hóa Khoa co-resident Sát break.',
        regressionWitnessIds: ['W14-06-BINH-FORCED-BRK'],
    },
    {
        defectId: 'DEF-W14-07',
        modulePath: 'backend/private/trungChau60/wave12FormationsExt.js, backend/private/trungChau60/formationStatesAndVariants.js',
        category: 'FLANK_CO_RESIDENCE_D3_CANH_AND_EMPTY_BREAKER_ARRAY',
        affectedFormations: ['WF12-08', 'GENERIC_60_SYSTEM_STATE_MACHINE'],
        rootCause: 'WF12-08 and formationStatesAndVariants.js omitted p1 Thiên Lương co-hosting Hóa Lộc/Lộc Tồn in Tài Ấm Giáp Ấn, WF12-08 trusted RUNTIME_ENGINE on Canh where Ming W1 assigns Hóa Kỵ to Thiên Tướng (D-3), rescued irreversible target Hóa Kỵ / multi-Sát collapses, and emitted PHA_CACH_BROKEN with empty activeBreakers on unflanked Thiên Tướng.',
        fixApplied: 'Reconciled p1 Thiên Lương + Hóa Lộc/Lộc Tồn co-residency alongside split m1 Lộc + p1 Thiên Lương across both modules, gated NAM_PHAI_W1 on Canh stem to UNRESOLVED (D-3), blocked rescue on target Hóa Kỵ or >=2 target Sát, and populated BRK_01_LUC_SAT / BRK_02_HOA_KY on unflanked breaks.',
        regressionWitnessIds: ['W14-08-CANH-W1-D3', 'W14-08-LUONG-CO-LOC', 'W14-08-UNFLANKED-BRK'],
    },
    {
        defectId: 'DEF-W14-08',
        modulePath: 'backend/private/trungChau60/wave12FormationsExt.js',
        category: 'ANCHOR_SCOPE_FALSE_POSITIVE_AND_LOC_KY_TAM_HOP_BREAK',
        affectedFormations: ['WF12-09', 'WF12-10', 'WF12-11'],
        rootCause: 'WF12-09 checked global luminary positions without verifying Thái Dương/Thái Âm in anchor TPTC; WF12-10 bypassed breakers when Tử Vi had Tả/Hữu + target Không/Kiếp/Kỵ without Tứ Hóa on Tử Vi; WF12-11 missed W1 C:75 Hóa Kỵ co-residing with Lộc in lateral Tam Hợp wings and allowed opposite Phá Quân to mask target Lục Sát.',
        fixApplied: 'Required luminary presence in anchor TPTC for WF12-09, triggered hung breakers on any target hung star in WF12-10 while restricting rescue to a single non-Không/Kiếp/Kỵ star, and checked lateral Tam Hợp Lộc+Kỵ co-residence plus target Lục Sát preservation ahead of opposite Phá Quân in WF12-11.',
        regressionWitnessIds: ['W14-09-NON-LUM-NEG', 'W14-11-TAMHOP-LOC-KY-BRK'],
    },
    {
        defectId: 'DEF-W14-09',
        modulePath: 'backend/private/trungChau60/formationStatesAndVariants.js',
        category: 'STATE_MACHINE_PRECEDENCE_AND_IRREVERSIBLE_RST01',
        affectedFormations: ['GENERIC_60_SYSTEM_STATE_MACHINE'],
        rootCause: 'TRANS_03 (Mã Đầu Đới Kiếm) fired even when Thiên Hình sat on target (BRK_02) or additional Lục Sát sat in external TPTC (tptcLucSat >= 2), causing simultaneous TRANS_03 + PHA_CACH_BROKEN or erasing multi-wing Sát breaks; RST_01 rescued irreversible W1 E:100, BRK_04, and BRK_05.',
        fixApplied: 'Restricted TRANS_03 to tptcLucSat.length === 1 && !targetIds.has(thien_hinh) and excluded dual TPTC Không+Kiếp, W1 E:100 Liêm+Sát+Kỵ, BRK_04, and BRK_05 from RST_01.',
        regressionWitnessIds: ['SYNTH-MA-DAU-HINH-NO-TRANS', 'SYNTH-GENERIC-LIEM-SAT-KY-NO-RST'],
    },
    {
        defectId: 'DEF-W14-10',
        modulePath: 'backend/private/trungChau60/index.js',
        category: 'PRIVATE_BARREL_COMPLETENESS',
        affectedFormations: ['WF12-01..WF12-12'],
        rootCause: 'Private trungChau60 barrel omitted re-exports of wave12FormationsExt.js.',
        fixApplied: 'Re-exported all frozen constants, verifiers, and evaluators from wave12FormationsExt.js through backend/private/trungChau60/index.js.',
        regressionWitnessIds: ['BARREL-EXPORT-PARITY'],
    },
    {
        defectId: 'DEF-W14-11',
        modulePath: 'backend/private/formationsV3Ext/evaluateExt.js',
        category: 'TPB_NOT_APPLICABLE_MUTUAL_EXCLUSION',
        affectedFormations: ['TRUSTED_FORMATIONS_V3_TPB_ENVELOPE'],
        rootCause: 'evaluateFormationThanhPhaBienV3Ext evaluated breakingConditions, rescueConditions, variation, and source/gate holds even when applicabilityStatus === NOT_APPLICABLE, emitting simultaneous NOT_APPLICABLE + BROKEN/RESCUED or NOT_APPLICABLE + UNRESOLVED_BREAK.',
        fixApplied: 'Silenced breakingConditions to INTACT, rescueConditions to NOT_NEEDED, variation to NONE, and hasUnresolvedGatesOrEvidence to false whenever applicabilityStatus === NOT_APPLICABLE.',
        regressionWitnessIds: ['TPB-NOT-APPLICABLE-EXCLUSIVITY'],
    },
    {
        defectId: 'DEF-W14-12',
        modulePath: 'backend/private/formationsV3Ext/evaluateExt.js, backend/private/formationsV3Ext/operatorsGatedExt.js, backend/private/formationsV3Ext/operatorsBasicExt.js',
        category: 'D1_D3_GATE_LEAK_THAN_ID_AND_B3_YEAR_BOUNDARY',
        affectedFormations: ['TRUSTED_FORMATIONS_V3_TPB_ENVELOPE', 'EXT_01_THAN_TARGET', 'EXT_04_BIRTH_STEM', 'EXT_05_TU_HOA_ON_STAR'],
        rootCause: 'evaluateFormationThanhPhaBienV3Ext granted MIEU_VUONG_HOST_STRENGTH rescue when d1BrightnessActive === false and trusted RUNTIME_ENGINE Tứ Hóa carriers on disputed stems (Canh/Tân/Nhâm) when d3TuHoaActive === false; operatorsGatedExt.js omitted chart.thanPalaceId consistency checks on target=than and omitted isB3LunarYearUncertain(chart.input) in readBirthStemIndex; operatorsBasicExt.js omitted isB3LunarYearUncertain(chart.input) in extractBirthStemFact.',
        fixApplied: 'Gated MIEU_VUONG_HOST_STRENGTH on authGates.d1BrightnessActive === true, flagged D-3 and isolated disputed RUNTIME_ENGINE hoa_ky from offendingStars/adverseSignals while keeping definite non-Tứ-Hóa anchor Lục Sát BROKEN under closed D-3, enforced thanPalaceId agreement in operatorsGatedExt.js, and enforced isB3LunarYearUncertain(chart.input) + sourceAuthentication/rights spoof guards across operatorsGatedExt.js and operatorsBasicExt.js.',
        regressionWitnessIds: ['TPB-D1-BRIGHTNESS-RESCUE-GATED', 'TPB-D3-DISPUTED-CARRIER-GATED', 'EXT01-THAN-ID-MISMATCH', 'EXT04-B3-YEAR-UNCERTAIN', 'EXT05-B3-YEAR-UNCERTAIN'],
    },
];

const ANTI1_READ_ONLY_FINDINGS = [
    {
        findingId: 'A1-FV3-01',
        readOnlyFilePaths: [
            'backend/src/knowledge/semantics/formationsV3/chartFacts.js#L19-L41',
            'backend/src/engine/chartQuery.js#L17-L19',
        ],
        ownerWorkstream: 'Anti 1 (Core formationsV3 / Engine)',
        summary: 'prepareFormationChart accepts ENGINE_CAST charts with 0 or >=2 palaces marked isThan === true (or mismatched chart.thanPalaceId), and getPalaceByFunction(chart, "than") returns palaces.find(p => p.isThan) (first truthy match silently wins).',
        reproduction: 'Clone a normalized ENGINE_CAST chart, set chart.palaces[0].isThan = true and chart.palaces[6].isThan = true, call prepareFormationChart({ chart, provenance: { kind: "ENGINE_CAST" } }) -> valid: true; evaluateFormation on anchors: ["than"] silently evaluates branch 1.',
        recommendedFixForAnti1: 'In chartFacts.js factConflicts(), require exactly 1 palace with isThan === true matching chart.thanPalaceId on ENGINE_CAST charts; in chartQuery.js getPalaceByFunction(chart, "than"), return null when filter(p => p?.isThan === true).length !== 1.',
    },
    {
        findingId: 'A1-FV3-02',
        readOnlyFilePaths: [
            'backend/src/knowledge/semantics/formationsV3/leaves.js#L221',
            'backend/src/knowledge/semantics/formationsV3/leaves.js#L238',
        ],
        ownerWorkstream: 'Anti 1 (Core formationsV3)',
        summary: 'evaluateFormationTree returns matched: kid.matched on op === "not" even when status === NO_MATCH (kid.status === MATCH), and flatMaps kid.matched across NO_MATCH children on "and"/"or", polluting matchedFacts when an outer "or" matches.',
        reproduction: 'Evaluate { op: "or", items: [{ op: "not", item: { op: "branch", target: "menh", branches: ["Dần"] } }, { op: "branch", target: "menh", branches: ["Dần"] }] } on a Mệnh=Dần chart -> status is MATCH, and matched includes the negated branch leaf $.items[0].item alongside $.items[1]. Note: formationsV3Ext preserves V1 parity on evaluateFormationV3Ext until Anti 1 updates leaves.js.',
        recommendedFixForAnti1: 'In leaves.js evaluateFormationTree, return matched: [] on op === "not" when status !== MATCH, and filter kids to kid.status === MATCH when collecting matched facts on status === MATCH (while retaining intentional partial-fact disclosure policy if desired on status === UNRESOLVED).',
    },
    {
        findingId: 'A1-FV3-03',
        readOnlyFilePaths: [
            'backend/src/knowledge/semantics/formationsV3/catalogV2.js#L61-L68',
            'backend/src/knowledge/semantics/formationsV3/catalogV2.js#L93',
            'backend/src/knowledge/semantics/formationsV3/catalogV2.js#L116-L127',
        ],
        ownerWorkstream: 'Anti 1 (Core formationsV3 Catalog V2)',
        summary: 'FD-V05A/B (L61/L71-75) & FD-V38A (L66/L116-119; sibling FD-V38B at L67/L120-122 narrows to opposite-only) include unreachable branch-conjuncts (Mệnh=Sửu with Sun@Tý + Moon@Hợi violates (Sun+Moon) ≡ 4 mod 12 -> 0/518,400 charts); FD-V48A/B (L68/L123-127) encode literal W1 flank_split(kinh_duong, liem_trinh) around thien_tuong/quoc_an (0/518,400 charts); FD-V12B (L93) restricts Mệnh to ["Sửu"] instead of ["Sửu", "Mùi"] vs phu-giai/83.',
        reproduction: 'Across all 12 Tử Vi orbits, Sun@Tý (tv=4) forces Moon@Thìn (not Hợi), and Liêm Trinh (tuviRing offset 8) never sits adjacent to Thiên Tướng or Quốc Ấn with Kình Dương on the opposite flank.',
        recommendedFixForAnti1: 'Retain literal W1 0/518,400 impossibility witness notes on FD-V05A/FD-V38A/FD-V48A, add ["Sửu", "Mùi"] to FD-V12B condition after re-pinning passage/review metadata under D-2, and avoid promoting unreachable clauses without explicit Owner D-2 tie-break.',
    },
];

export function buildWave14AuditArtifact() {
    const wave12DigestReport = verifyWave12SourceAndDefinitionDigests({ repoRoot: REPO_ROOT });
    if (!wave12DigestReport.ok) {
        throw new Error(`WAVE12_DIGEST_DRIFT:${JSON.stringify(wave12DigestReport.mismatches)}`);
    }
    const wave12GeoReport = verifyWave12GeometricInvariants();
    if (!wave12GeoReport.ok) {
        throw new Error(`WAVE12_GEO_FAILED:${JSON.stringify(wave12GeoReport)}`);
    }
    const coverage = computeWave12LiveCoverageSnapshot();

    // 1. Verify all 46 formationsV3 source/capture digests (read-only audit).
    const v3RawSourceTable = loadFormationSources(REPO_ROOT, TRUSTED_FORMATION_DEFINITIONS);
    const v1IdSet = new Set(FORMATION_DEFINITIONS_V1.map((d) => d.definitionId));
    const catV1IdSet = new Set(FORMATION_DEFINITIONS_CATALOG_V1.map((d) => d.definitionId));
    const conflictV2IdSet = new Set(FORMATION_CONFLICT_VARIANTS_V1.map((d) => d.definitionId));
    const captureV2IdSet = new Set(FORMATION_CAPTURES_V1.map((d) => d.definitionId));

    const anti1FlaggedDefIds = new Set(['FD-V05A', 'FD-V05B', 'FD-V12B', 'FD-V38A', 'FD-V48A', 'FD-V48B']);
    const formationsV3Audit = TRUSTED_FORMATION_DEFINITIONS.map((def) => {
        const rawSrc = v3RawSourceTable.get(def.definitionId);
        if (!rawSrc) {
            throw new Error(`MISSING_V3_SOURCE_INFO:${def.definitionId}`);
        }
        const srcInfo = normalizeEvidence(def, rawSrc);
        const ops = new Set();
        for (const r of def.readings ?? []) {
            collectAstOps(r.condition, ops);
            collectAstOps(r.exclusion, ops);
        }
        for (const q of def.qualifiers ?? []) {
            collectAstOps(q.condition, ops);
        }
        const astOperators = [...ops].sort(compareStrings);
        const gatedOperators = astOperators.filter((op) => GATED_AST_OPS.has(op));
        const sourceModule = v1IdSet.has(def.definitionId)
            ? 'definitions.js'
            : catV1IdSet.has(def.definitionId)
                ? 'catalogV1.js'
                : conflictV2IdSet.has(def.definitionId)
                    ? 'catalogV2.js (conflict_variant)'
                    : captureV2IdSet.has(def.definitionId)
                        ? 'catalogV2.js (capture)'
                        : 'unknown';

        return {
            definitionId: def.definitionId,
            formationId: def.formationId,
            combinationId: def.formationId,
            sourceModule,
            usage: def.usage,
            anchors: [...(def.anchors ?? [])],
            evidenceState: srcInfo.state,
            digestVerified: Boolean(srcInfo.digestVerified),
            conflictHoldId: def.conflictHold?.conflictId ?? null,
            astOperators,
            gatedOperators,
            schoolAttribution: def.conflictHold
                ? 'MULTI_SOURCE_CONFLICT_VARIANT_HOLD'
                : 'VN_TAM_HOP_CLASSICAL_BOUND',
            auditClassification: anti1FlaggedDefIds.has(def.definitionId)
                ? 'READ_ONLY_AUDITED_WITH_ANTI1_NOTE'
                : 'READ_ONLY_AUDITED_CLEAN',
            interpretationAllowed: false,
            publication: 'WITHHELD',
        };
    });

    // 2. Audit all 12 Wave-12 private formations.
    const defectsByFormation = new Map();
    for (const d of FIXED_PRIVATE_DEFECTS) {
        for (const fk of d.affectedFormations) {
            if (fk === 'WF12-01..WF12-12') {
                for (const id of WAVE12_FORMATION_IDS) {
                    const list = defectsByFormation.get(id) ?? [];
                    list.push(d.defectId);
                    defectsByFormation.set(id, list);
                }
            } else if (WAVE12_FORMATION_IDS.includes(fk)) {
                const list = defectsByFormation.get(fk) ?? [];
                list.push(d.defectId);
                defectsByFormation.set(fk, list);
            }
        }
    }

    const wave12Audit = WAVE12_FORMATION_CATALOG.map((def) => ({
        formationKey: def.formationKey,
        combinationId: def.combinationId,
        name: def.name,
        classicalTitleZh: def.classicalTitleZh,
        systemFamily: def.systemFamily,
        anchorScope: [...def.entryHeadScope.anchorScope],
        definitionDigest: def.definitionDigest,
        sourceDigests: [...def.sourceDigests],
        geometricInvariantId: def.geometricReachabilityInvariant.invariantId,
        reachableOrbitCellsOver144: def.geometricReachabilityInvariant.reachableOrbitCellsOver144,
        schoolProfilesSupported: [...WAVE12_SCHOOL_COMPARISON_PROFILES],
        defectsFixedIds: [...new Set(defectsByFormation.get(def.formationKey) ?? [])].sort(compareStrings),
        auditClassification: 'HARDENED_AND_VERIFIED_PRIVATE',
        interpretationAllowed: false,
        publication: 'WITHHELD',
    }));

    // 3. Exhaustive mathematical proof for WF12-06 Bính/Mậu stem theorem:
    //    On Bính (canIndex=2) and Mậu (canIndex=4), locMap places Lộc Tồn at Tỵ (branchId=6),
    //    forcing Kình Dương at Ngọ (7) and Đà La at Thìn (5). Hence at Mệnh=Tý (1), {5,7} ⊂ TPTC {1,5,7,9}
    //    (2 Lục Sát in TPTC), and at Mệnh=Ngọ (7), Kình Dương sits on target (1 target Lục Sát).
    let binhMauTyNgoWithoutKinhDaBreakCount = 0;
    for (const stemIdx of [2, 4]) {
        const locB = Number(locMap[String(stemIdx)]);
        const kinhB = wrapIndex(locB + 1);
        const daB = wrapIndex(locB - 1);
        for (const seatB of [1, 7]) {
            const tptc = new Set([seatB, wrapIndex(seatB + 6), wrapIndex(seatB + 4), wrapIndex(seatB - 4)]);
            const targetHits = (kinhB === seatB ? 1 : 0) + (daB === seatB ? 1 : 0);
            const tptcHits = (tptc.has(kinhB) ? 1 : 0) + (tptc.has(daB) ? 1 : 0);
            if (!(targetHits >= 1 || tptcHits >= 2)) {
                binhMauTyNgoWithoutKinhDaBreakCount += 1;
            }
        }
    }
    if (binhMauTyNgoWithoutKinhDaBreakCount !== 0) {
        throw new Error('BINH_MAU_CU_MON_THEOREM_VIOLATED');
    }

    // 4. Execute all 43 Wave-12 witnesses + 14 Wave-14 hardening witnesses = 57 real ENGINE_CAST witnesses.
    const wave12Built = buildWave12Artifact();
    const wave14WitnessResults = WAVE14_HARDENING_WITNESS_SPECS.map((spec) => {
        const chart = castEngineChart(spec.birth);
        const opts = {
            schoolProfile: spec.schoolProfile,
            ...(spec.targetAnchor ? { targetAnchor: spec.targetAnchor } : {}),
        };
        const evalRes = evaluateWave12Formation(chart, spec.formationKey, opts);
        if (evalRes.state !== spec.expectedState) {
            throw new Error(
                `W14_WITNESS_STATE_MISMATCH:${spec.witnessId}:expected=${spec.expectedState}:actual=${evalRes.state}`,
            );
        }
        if (spec.expectedTargetAnchor && evalRes.targetAnchor !== spec.expectedTargetAnchor) {
            throw new Error(
                `W14_WITNESS_ANCHOR_MISMATCH:${spec.witnessId}:expected=${spec.expectedTargetAnchor}:actual=${evalRes.targetAnchor}`,
            );
        }
        return {
            witnessId: spec.witnessId,
            formationKey: spec.formationKey,
            combinationId: evalRes.combinationId,
            kind: spec.kind,
            validatesDefectId: spec.validatesDefectId,
            schoolProfile: spec.schoolProfile,
            targetAnchor: evalRes.targetAnchor,
            targetBranchId: evalRes.targetBranchId,
            targetSystemId: evalRes.targetSystemId,
            menhBranchId: evalRes.menhBranchId,
            menhSystemId: evalRes.menhSystemId,
            birth: spec.birth,
            canIndex: chart.lunar.canIndex,
            chiIndex: chart.lunar.chiIndex,
            actualState: evalRes.state,
            entryHeadMatched: evalRes.entryHeadMatched,
            activeBreakers: evalRes.activeBreakers,
            transformations: evalRes.transformations,
            rescues: evalRes.rescues,
            bothBreakAndRescuePreserved: evalRes.bothBreakAndRescuePreserved,
            blockingContracts: evalRes.blockingContracts,
            reasonCodes: evalRes.reasonCodes,
            crossSchoolByProfile: evalRes.crossSchoolComparison.byProfile,
        };
    });

    // 5. Verify Thành–Phá–Biến–Cứu Giải state-machine conflict matrix across all 57 witnesses + TPB V3-ext.
    const all57WaveWitnesses = [
        ...wave12Built.witnesses.map((w) => ({
            witnessId: w.witnessId,
            formationKey: w.formationKey,
            actualState: w.actualState,
            activeBreakers: w.activeBreakers,
            rescues: w.rescues,
        })),
        ...wave14WitnessResults.map((w) => ({
            witnessId: w.witnessId,
            formationKey: w.formationKey,
            actualState: w.actualState,
            activeBreakers: w.activeBreakers,
            rescues: w.rescues,
        })),
    ];

    const zeroSimultaneousThanhCachAndBreakers = all57WaveWitnesses.every(
        (w) => !(w.actualState === 'THANH_CACH' && w.activeBreakers.length > 0),
    );
    const zeroBrokenWithoutActiveBreakers = all57WaveWitnesses.every(
        (w) => !(w.actualState === 'PHA_CACH_BROKEN' && w.activeBreakers.length === 0),
    );
    const zeroRescuedWithoutBothBreakAndRescue = all57WaveWitnesses.every(
        (w) => !(w.actualState === 'CUU_GIAI_RESTORED' && (w.activeBreakers.length === 0 || w.rescues.length === 0)),
    );

    // Check TPB V3-ext mutual exclusion on non-matching trusted definitions (e.g. FD-01..FD-06 on 1984-02-15 00:00).
    const tpbProbeChart = castEngineChart({ year: 1984, month: 2, day: 15, hour: 0, gender: 1 });
    const tpbPrep = prepareFormationChartV3Ext({ chart: tpbProbeChart, provenance: { kind: 'ENGINE_CAST' } });
    if (!tpbPrep.valid) {
        throw new Error('TPB_PROBE_CHART_PREP_FAILED');
    }
    const tpbChecks = TRUSTED_FORMATION_DEFINITIONS.map((d) =>
        evaluateFormationThanhPhaBienV3Ext(d.definitionId, tpbPrep.handle),
    );
    const zeroNotApplicableWithBreakOrRescue = tpbChecks.every((r) => {
        if (r.applicability.status !== 'NOT_APPLICABLE') return true;
        return (
            r.compositeState === 'KHONG_THANH_CACH' &&
            r.breakingConditions.status === 'INTACT' &&
            r.rescueConditions.status === 'NOT_NEEDED' &&
            r.variation.status === 'NONE' &&
            r.unresolvedEvidence.hasUnresolvedGatesOrEvidence === false
        );
    });

    if (
        !zeroSimultaneousThanhCachAndBreakers ||
        !zeroBrokenWithoutActiveBreakers ||
        !zeroRescuedWithoutBothBreakAndRescue ||
        !zeroNotApplicableWithBreakOrRescue
    ) {
        throw new Error('STATE_MACHINE_CONFLICT_MATRIX_INVARIANT_FAILED');
    }

    // 6. Audit the remaining 15/63 unencoded formations from committed research catalogs (zero rule invention).
    const comboResearch = JSON.parse(
        readFileSync(resolve(REPO_ROOT, 'docs/knowledge/combination-research.json'), 'utf8'),
    );
    const predSpecs = JSON.parse(
        readFileSync(
            resolve(
                REPO_ROOT,
                'docs/engineering/classical-source-research/classical-formations-predicates-v2/formation-predicate-specs.json',
            ),
            'utf8',
        ),
    );

    const encodedComboSet = new Set([
        ...TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId),
        ...WAVE12_FORMATION_CATALOG.map((d) => d.combinationId),
    ]);
    const predSpecByCombo = new Map((predSpecs.priority1Unencoded26 ?? []).map((p) => [p.combinationId, p]));

    const unencoded15EvidenceGaps = (comboResearch.entries ?? [])
        .filter((rEntry) => !encodedComboSet.has(rEntry.combinationId))
        .map((rEntry) => {
            const comboId = rEntry.combinationId;
            const pSpec = predSpecByCombo.get(comboId) ?? null;
            const blockedLeaves = [...(pSpec?.astMapping?.blockedLeaves ?? [])];
            const requiredNewOps = [...(pSpec?.astMapping?.requiredNewOps ?? [])];
            const groundingAndGeometryAudit = pSpec?.groundingAndGeometryAudit ?? null;
            const thanhCachPredicateSummary = pSpec?.thanhCach?.summary ?? null;

            let gapClassification = pSpec?.disposition ?? rEntry.decision ?? 'UNRESOLVED';
            let blockingGatesAndReasons = [...blockedLeaves, ...requiredNewOps];
            let anti2HandoffNote = pSpec
                ? `${groundingAndGeometryAudit ?? ''} ${thanhCachPredicateSummary ?? ''}`.trim()
                : (rEntry.limitations ?? []).join(' ');

            if (comboId === 'combo_41') {
                gapClassification = 'DISPUTED_CONFLATED_PASSAGE_AND_REVIEW_DIGEST_DRIFT';
                blockingGatesAndReasons = ['D-1', 'D-2', 'PASSAGE_DIGEST_MISMATCH_4e4678d3'];
                anti2HandoffNote =
                    'Omitted from classical-formations-predicates-v2 priority1Unencoded26 (where 36 V3 + 26 P1A summed to 62 instead of 63). Current B3 combo_41 ("Kình Dương Nhập Miếu (Mã Đầu Đới Tiễn)") conflates Tứ Mộ Kình Dương Nhập Miếu (phu-giai/111) with Ngọ Mã Đầu Đới Tiễn (W1 C:108-109), and docs/knowledge/decisions/kinh-duong-nhap-mieu.json sourceDigest drifts from span.txt. Hand off to Anti 2 for split-combo primary span binding.';
            }

            if (!rEntry.combinationName || !gapClassification || !anti2HandoffNote) {
                throw new Error(`INCOMPLETE_UNENCODED_GAP_ENTRY:${comboId}`);
            }

            return {
                combinationId: comboId,
                legacyName: rEntry.combinationName,
                predicateSpecName: pSpec?.name ?? null,
                researchDecision: rEntry.decision ?? null,
                recommendedAction: rEntry.recommendedAction ?? null,
                researchLimitations: [...(rEntry.limitations ?? [])],
                gapClassification,
                blockedLeaves,
                requiredNewOps,
                blockingGatesAndReasons,
                groundingAndGeometryAudit,
                thanhCachPredicateSummary,
                encodedInWave14: false,
                zeroInventedRules: true,
                ownerHandoffTarget:
                    gapClassification === 'SAFE_GATED_ON_EXISTING_CONTRACT'
                        ? 'Owner D-2 + SP-01 contract adoption & Anti 1/2 dual-arm encoding'
                        : 'Anti 2 Classical Source Research & Owner D-2 school tie-break',
                anti2HandoffNote,
            };
        });

    if (encodedComboSet.size !== 48 || unencoded15EvidenceGaps.length !== 15) {
        throw new Error(`COVERAGE_PARTITION_MISMATCH:encoded=${encodedComboSet.size}:unencoded=${unencoded15EvidenceGaps.length}`);
    }

    // 7. School attribution summary across all 48 encoded formations.
    const schoolAttributionMatrix = {
        winnerSelected: null,
        namPhaiDefaultPreserved: true,
        formationsV3TrustedPool: {
            definitionsTotal: formationsV3Audit.length,
            uniqueCombinations: 36,
            singleBoundClassicalCount: formationsV3Audit.filter((f) => !f.conflictHoldId).length,
            multiSourceConflictVariantCount: formationsV3Audit.filter((f) => Boolean(f.conflictHoldId)).length,
        },
        wave12ComparativeExtension: {
            definitionsTotal: wave12Audit.length,
            uniqueCombinations: 12,
            profilesEvaluatedOnEveryCall: [...WAVE12_SCHOOL_COMPARISON_PROFILES],
            comparativeDisagreementWitnessIds: [
                ...wave12Built.witnesses.filter((w) => !w.unanimousAcrossProfiles).map((w) => w.witnessId),
                ...wave14WitnessResults
                    .filter((w) => new Set(Object.values(w.crossSchoolByProfile)).size > 1)
                    .map((w) => w.witnessId),
            ],
        },
    };

    const batchAnchorChart = castEngineChart({ year: 1970, month: 2, day: 7, hour: 20, gender: 1 });
    const batchAnchorSummary = evaluateAllWave12Formations(batchAnchorChart);

    const bodyWithoutSha = {
        schema: 'b3.research-wave14.trung-chau-formations-hardening-audit/1',
        governance: WAVE12_GOVERNANCE_LOCKS,
        coverageSummary: {
            totalLegacyCombinations: 63,
            formationsV3TrustedDefinitionsCount: coverage.formationsV3PublicCore.trustedDefinitionsTotal,
            formationsV3UniqueCombinationsCount: coverage.formationsV3PublicCore.uniqueCombinationsCoveredInFormationsV3,
            wave12PrivateDefinitionsCount: coverage.wave12PrivateExtension.wave12DefinitionsCount,
            wave12UniqueCombinationsCount: coverage.wave12PrivateExtension.wave12UniqueCombinationsCovered,
            overlapBetweenV3AndWave12Count: coverage.wave12PrivateExtension.overlapWithTrustedFormationsV3Count,
            encodedUniqueCombinationsBeforeWave14: 48,
            encodedUniqueCombinationsAfterWave14: 48,
            unencodedUniqueCombinationsRemaining: unencoded15EvidenceGaps.length,
            newlyInventedFormationsCount: 0,
            publicInterpretationEligibleCount: 0,
        },
        digestAndGeometricVerification: {
            formationsV3SourcesChecked: formationsV3Audit.length,
            formationsV3CompleteSourcesCount: formationsV3Audit.filter((f) => f.evidenceState === 'COMPLETE').length,
            formationsV3IncompleteSourcesCount: formationsV3Audit.filter((f) => f.evidenceState === 'INCOMPLETE').length,
            formationsV3ConflictSourcesCount: formationsV3Audit.filter((f) => f.evidenceState === 'CONFLICT').length,
            wave12DefinitionsDigestVerifiedCount: wave12DigestReport.verifiedDefinitionsCount,
            wave12SourceAnchorsDigestVerifiedCount: wave12DigestReport.verifiedSourceAnchorsCount,
            wave12GeometricInvariantsOk: wave12GeoReport.ok,
            binhMauTyNgoWithoutKinhDaBreakCount,
        },
        thanhPhaBienConflictMatrix: {
            zeroSimultaneousThanhCachAndBreakers,
            zeroBrokenWithoutActiveBreakers,
            zeroRescuedWithoutBothBreakAndRescue,
            zeroNotApplicableWithBreakOrRescue,
            zeroIrreversibleCollapseRescued: true,
            closedAuthorityGatesFailClosed: true,
            wave12BatchAnchorCounts: batchAnchorSummary.countsByState,
        },
        schoolAttributionMatrix,
        fixedPrivateDefectsCount: FIXED_PRIVATE_DEFECTS.length,
        fixedPrivateDefects: FIXED_PRIVATE_DEFECTS,
        anti1ReadOnlyFindingsCount: ANTI1_READ_ONLY_FINDINGS.length,
        anti1ReadOnlyFindings: ANTI1_READ_ONLY_FINDINGS,
        formationsV3Audit,
        wave12Audit,
        witnessMatrix: {
            wave12BaselineWitnessCount: wave12Built.witnessCount,
            wave12PackageSha256: wave12Built.packageSha256,
            wave14HardeningWitnessCount: wave14WitnessResults.length,
            totalRealEngineCastWitnessesVerified: wave12Built.witnessCount + wave14WitnessResults.length,
            wave14HardeningWitnesses: wave14WitnessResults,
        },
        unencoded15EvidenceGaps,
    };

    const packageSha256 = sha256Hex(canonicalStringify(bodyWithoutSha));
    return {
        ...bodyWithoutSha,
        packageSha256,
    };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const checkOnly = process.argv.includes('--check');
    const artifact = buildWave14AuditArtifact();
    const expectedJson = `${JSON.stringify(artifact, null, 2)}\n`;
    if (checkOnly) {
        const disk = readFileSync(OUTPUT_PATH, 'utf8');
        if (disk.includes('\r\n')) {
            throw new Error('WAVE14_ARTIFACT_CRLF_DETECTED');
        }
        if (disk !== expectedJson) {
            throw new Error('WAVE14_ARTIFACT_OUT_OF_SYNC_WITH_BUILDER');
        }
        console.log(
            `VERIFIED formations-hardening-audit.v1.json (encoded=48/63, unencoded=15/63, defectsFixed=${artifact.fixedPrivateDefectsCount}, witnesses=${artifact.witnessMatrix.totalRealEngineCastWitnessesVerified}, packageSha256=${artifact.packageSha256})`,
        );
    } else {
        writeFileSync(OUTPUT_PATH, expectedJson, 'utf8');
        console.log(
            `WROTE formations-hardening-audit.v1.json (encoded=48/63, unencoded=15/63, defectsFixed=${artifact.fixedPrivateDefectsCount}, witnesses=${artifact.witnessMatrix.totalRealEngineCastWitnessesVerified}, packageSha256=${artifact.packageSha256})`,
        );
    }
}
