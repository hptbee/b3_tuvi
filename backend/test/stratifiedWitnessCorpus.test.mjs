// Wave 1B P7A-T001: Stratified Witness Corpus (reusable top-level .test.mjs).
// Inlines `export const STRATIFIED_WITNESSES` directly inside this file because
// `wave25-test-completeness/verify.mjs` forbids non-.test.mjs files/subdirectories
// under `backend/test/**`.
//
// Strictly uses canonical `backend/src/**` APIs (zero `backend/private/**` imports).
// Zero expert-verified golden claims: every expectation is an ENGINE_CAST / B3_CALENDAR
// regression witness verified against real `convertB3`, `classifyViewDate`, and `castLocalChart`.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

import {
    B3_CERTAINTY,
    B3_SUPPORTED_RANGE,
    b3LunarYearUncertainDates,
    convertB3,
    isB3LunarYearUncertain,
} from '../src/calendar/b3Calendar.js';
import { DIA_CHI } from '../src/engine/constants.js';
import { hourBranchIndex } from '../src/engine/hourBranch.js';
import { solarToLunar } from '../src/engine/lunar.js';
import { resolveAnSaoMonth } from '../src/engine/tuviRules.mjs';
import { castLocalChart } from '../src/knowledge/semantics/interpretationV3/natalCast.js';
import { classifyViewDate } from '../src/time/calendarEvidence.js';

const __filename = fileURLToPath(import.meta.url);

function deepFreeze(value) {
    if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
        Object.freeze(value);
        for (const key of Object.keys(value)) {
            deepFreeze(value[key]);
        }
    }
    return value;
}

function fixChi(index) {
    let r = index % 12;
    if (r <= 0) r += 12;
    return r;
}

function boxHasStarPrefix(box, starName) {
    const all = [...(box.majorStars || []), ...(box.goodStars || []), ...(box.badStars || [])];
    return all.some((label) => label === starName || label.startsWith(`${starName} (`));
}

function findStarBranch(boxes, starName) {
    for (let i = 1; i <= 12; i += 1) {
        if (boxHasStarPrefix(boxes[i], starName)) return i;
    }
    return null;
}

function findTrangSinhBranch(boxes, label) {
    for (let i = 1; i <= 12; i += 1) {
        if (boxes[i].trangSinh === label) return i;
    }
    return null;
}

function inferIsThuanFromDaiHan(tuviInfo) {
    const menh = tuviInfo.menh;
    const base = tuviInfo.boxes[menh].daiHan;
    if (tuviInfo.boxes[fixChi(menh + 1)].daiHan === base + 10) return true;
    if (tuviInfo.boxes[fixChi(menh - 1)].daiHan === base + 10) return false;
    return null;
}

function classifyLeapZone(lunar) {
    if (!lunar.isLeapMonth) return 'none';
    if (lunar.lunarDay < 15) return 'days_1_14';
    if (lunar.lunarDay === 15) return 'day_15';
    return 'days_16_30';
}

export const STRATIFIED_WITNESSES = deepFreeze([
    // --- 4 polarity/gender quadrants (also cover hour branches 1 Tí [0h], 2 Sửu [2h], 3 Dần [4h], 4 Mão [6h]) ---
    {
        id: 'quad_duong_nam',
        slice: 'quadrant',
        input: { year: 1984, month: 6, day: 15, hour: 0, gender: 1 },
        expected: {
            lunar: { lunarYear: 1984, lunarMonth: 5, lunarDay: 17, isLeapMonth: false, canName: 'Giáp', chiName: 'Tí', canIndex: 0, chiIndex: 1 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 1,
            hourBranchName: 'Tí',
            leapZone: 'none',
            anSaoMonth: 5,
            textAmDuong: 'Dương Nam',
            isThuan: true,
            menh: 7,
            than: 7,
        },
    },
    {
        id: 'quad_am_nam',
        slice: 'quadrant',
        input: { year: 1985, month: 6, day: 15, hour: 2, gender: 1 },
        expected: {
            lunar: { lunarYear: 1985, lunarMonth: 4, lunarDay: 27, isLeapMonth: false, canName: 'Ất', chiName: 'Sửu', canIndex: 1, chiIndex: 2 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 2,
            hourBranchName: 'Sửu',
            leapZone: 'none',
            anSaoMonth: 4,
            textAmDuong: 'Âm Nam',
            isThuan: false,
            menh: 5,
            than: 7,
        },
    },
    {
        id: 'quad_duong_nu',
        slice: 'quadrant',
        input: { year: 1984, month: 6, day: 15, hour: 4, gender: -1 },
        expected: {
            lunar: { lunarYear: 1984, lunarMonth: 5, lunarDay: 17, isLeapMonth: false, canName: 'Giáp', chiName: 'Tí', canIndex: 0, chiIndex: 1 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 3,
            hourBranchName: 'Dần',
            leapZone: 'none',
            anSaoMonth: 5,
            textAmDuong: 'Dương Nữ',
            isThuan: false,
            menh: 5,
            than: 9,
        },
    },
    {
        id: 'quad_am_nu',
        slice: 'quadrant',
        input: { year: 1985, month: 6, day: 15, hour: 6, gender: -1 },
        expected: {
            lunar: { lunarYear: 1985, lunarMonth: 4, lunarDay: 27, isLeapMonth: false, canName: 'Ất', chiName: 'Sửu', canIndex: 1, chiIndex: 2 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 4,
            hourBranchName: 'Mão',
            leapZone: 'none',
            anSaoMonth: 4,
            textAmDuong: 'Âm Nữ',
            isThuan: true,
            menh: 3,
            than: 9,
        },
    },

    // --- Remaining birth-hour branches (explicitly including late Tí hour: 23 and branches 5..12) ---
    {
        id: 'hr_ty_23',
        slice: 'hour_coverage',
        input: { year: 1986, month: 6, day: 15, hour: 23, gender: 1 },
        expected: {
            lunar: { lunarYear: 1986, lunarMonth: 5, lunarDay: 9, isLeapMonth: false, canName: 'Bính', chiName: 'Dần', canIndex: 2, chiIndex: 3 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 1,
            hourBranchName: 'Tí',
            leapZone: 'none',
            anSaoMonth: 5,
            textAmDuong: 'Dương Nam',
            isThuan: true,
            menh: 7,
            than: 7,
        },
    },
    {
        id: 'hr_thin',
        slice: 'hour_coverage',
        input: { year: 1987, month: 6, day: 15, hour: 8, gender: -1 },
        expected: {
            lunar: { lunarYear: 1987, lunarMonth: 5, lunarDay: 20, isLeapMonth: false, canName: 'Đinh', chiName: 'Mão', canIndex: 3, chiIndex: 4 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 5,
            hourBranchName: 'Thìn',
            leapZone: 'none',
            anSaoMonth: 5,
            textAmDuong: 'Âm Nữ',
            isThuan: true,
            menh: 3,
            than: 11,
        },
    },
    {
        id: 'hr_ti',
        slice: 'hour_coverage',
        input: { year: 1988, month: 6, day: 15, hour: 10, gender: 1 },
        expected: {
            lunar: { lunarYear: 1988, lunarMonth: 5, lunarDay: 2, isLeapMonth: false, canName: 'Mậu', chiName: 'Thìn', canIndex: 4, chiIndex: 5 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 6,
            hourBranchName: 'Tị',
            leapZone: 'none',
            anSaoMonth: 5,
            textAmDuong: 'Dương Nam',
            isThuan: true,
            menh: 2,
            than: 12,
        },
    },
    {
        id: 'hr_ngo',
        slice: 'hour_coverage',
        input: { year: 1989, month: 6, day: 15, hour: 12, gender: -1 },
        expected: {
            lunar: { lunarYear: 1989, lunarMonth: 5, lunarDay: 12, isLeapMonth: false, canName: 'Kỷ', chiName: 'Tị', canIndex: 5, chiIndex: 6 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 7,
            hourBranchName: 'Ngọ',
            leapZone: 'none',
            anSaoMonth: 5,
            textAmDuong: 'Âm Nữ',
            isThuan: true,
            menh: 1,
            than: 1,
        },
    },
    {
        id: 'hr_mui',
        slice: 'hour_coverage',
        input: { year: 1990, month: 6, day: 15, hour: 14, gender: 1 },
        expected: {
            lunar: { lunarYear: 1990, lunarMonth: 5, lunarDay: 23, isLeapMonth: false, canName: 'Canh', chiName: 'Ngọ', canIndex: 6, chiIndex: 7 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 8,
            hourBranchName: 'Mùi',
            leapZone: 'none',
            anSaoMonth: 5,
            textAmDuong: 'Dương Nam',
            isThuan: true,
            menh: 12,
            than: 2,
        },
    },
    {
        id: 'hr_than',
        slice: 'hour_coverage',
        input: { year: 1991, month: 6, day: 15, hour: 16, gender: -1 },
        expected: {
            lunar: { lunarYear: 1991, lunarMonth: 5, lunarDay: 4, isLeapMonth: false, canName: 'Tân', chiName: 'Mùi', canIndex: 7, chiIndex: 8 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 9,
            hourBranchName: 'Thân',
            leapZone: 'none',
            anSaoMonth: 5,
            textAmDuong: 'Âm Nữ',
            isThuan: true,
            menh: 11,
            than: 3,
        },
    },
    {
        id: 'hr_dau',
        slice: 'hour_coverage',
        input: { year: 1992, month: 6, day: 15, hour: 18, gender: 1 },
        expected: {
            lunar: { lunarYear: 1992, lunarMonth: 5, lunarDay: 15, isLeapMonth: false, canName: 'Nhâm', chiName: 'Thân', canIndex: 8, chiIndex: 9 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 10,
            hourBranchName: 'Dậu',
            leapZone: 'none',
            anSaoMonth: 5,
            textAmDuong: 'Dương Nam',
            isThuan: true,
            menh: 10,
            than: 4,
        },
    },
    {
        id: 'hr_tuat',
        slice: 'hour_coverage',
        input: { year: 1993, month: 6, day: 15, hour: 20, gender: -1 },
        expected: {
            lunar: { lunarYear: 1993, lunarMonth: 4, lunarDay: 26, isLeapMonth: false, canName: 'Quý', chiName: 'Dậu', canIndex: 9, chiIndex: 10 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 11,
            hourBranchName: 'Tuất',
            leapZone: 'none',
            anSaoMonth: 4,
            textAmDuong: 'Âm Nữ',
            isThuan: true,
            menh: 8,
            than: 4,
        },
    },
    {
        id: 'hr_hoi',
        slice: 'hour_coverage',
        input: { year: 1994, month: 6, day: 15, hour: 22, gender: 1 },
        expected: {
            lunar: { lunarYear: 1994, lunarMonth: 5, lunarDay: 7, isLeapMonth: false, canName: 'Giáp', chiName: 'Tuất', canIndex: 0, chiIndex: 11 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 12,
            hourBranchName: 'Hợi',
            leapZone: 'none',
            anSaoMonth: 5,
            textAmDuong: 'Dương Nam',
            isThuan: true,
            menh: 8,
            than: 6,
        },
    },

    // --- Leap-month zones: < 15 (days_1_14), === 15 (day_15), > 15 (days_16_30) ---
    // Note: no leap month 12 exists in `1960-01-01..2199-12-31` under `convertB3` or `solarToLunar`.
    // Leap month 2 (2023 Quý Mão) and leap month 11 (2033 Quý Sửu) are the highest real leap boundary witnesses.
    {
        id: 'leap2_d14',
        slice: 'leap_month',
        input: { year: 2023, month: 4, day: 4, hour: 5, gender: -1 },
        expected: {
            lunar: { lunarYear: 2023, lunarMonth: 2, lunarDay: 14, isLeapMonth: true, canName: 'Quý', chiName: 'Mão', canIndex: 9, chiIndex: 4 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 4,
            hourBranchName: 'Mão',
            leapZone: 'days_1_14',
            anSaoMonth: 2,
            textAmDuong: 'Âm Nữ',
            isThuan: true,
            menh: 1,
            than: 7,
        },
    },
    {
        id: 'leap2_d15',
        slice: 'leap_month',
        input: { year: 2023, month: 4, day: 5, hour: 5, gender: -1 },
        expected: {
            lunar: { lunarYear: 2023, lunarMonth: 2, lunarDay: 15, isLeapMonth: true, canName: 'Quý', chiName: 'Mão', canIndex: 9, chiIndex: 4 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 4,
            hourBranchName: 'Mão',
            leapZone: 'day_15',
            anSaoMonth: 3,
            textAmDuong: 'Âm Nữ',
            isThuan: true,
            menh: 2,
            than: 8,
        },
    },
    {
        id: 'leap2_d16',
        slice: 'leap_month',
        input: { year: 2023, month: 4, day: 6, hour: 5, gender: -1 },
        expected: {
            lunar: { lunarYear: 2023, lunarMonth: 2, lunarDay: 16, isLeapMonth: true, canName: 'Quý', chiName: 'Mão', canIndex: 9, chiIndex: 4 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 4,
            hourBranchName: 'Mão',
            leapZone: 'days_16_30',
            anSaoMonth: 3,
            textAmDuong: 'Âm Nữ',
            isThuan: true,
            menh: 2,
            than: 8,
        },
    },
    {
        id: 'leap11_d14',
        slice: 'leap_month',
        input: { year: 2034, month: 1, day: 4, hour: 9, gender: 1 },
        expected: {
            lunar: { lunarYear: 2033, lunarMonth: 11, lunarDay: 14, isLeapMonth: true, canName: 'Quý', chiName: 'Sửu', canIndex: 9, chiIndex: 2 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 6,
            hourBranchName: 'Tị',
            leapZone: 'days_1_14',
            anSaoMonth: 11,
            textAmDuong: 'Âm Nam',
            isThuan: false,
            menh: 8,
            than: 6,
        },
    },
    {
        id: 'leap11_d15',
        slice: 'leap_month',
        input: { year: 2034, month: 1, day: 5, hour: 9, gender: 1 },
        expected: {
            lunar: { lunarYear: 2033, lunarMonth: 11, lunarDay: 15, isLeapMonth: true, canName: 'Quý', chiName: 'Sửu', canIndex: 9, chiIndex: 2 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 6,
            hourBranchName: 'Tị',
            leapZone: 'day_15',
            anSaoMonth: 12,
            textAmDuong: 'Âm Nam',
            isThuan: false,
            menh: 9,
            than: 7,
        },
    },
    {
        id: 'leap11_d16',
        slice: 'leap_month',
        input: { year: 2034, month: 1, day: 6, hour: 9, gender: 1 },
        expected: {
            lunar: { lunarYear: 2033, lunarMonth: 11, lunarDay: 16, isLeapMonth: true, canName: 'Quý', chiName: 'Sửu', canIndex: 9, chiIndex: 2 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 6,
            hourBranchName: 'Tị',
            leapZone: 'days_16_30',
            anSaoMonth: 12,
            textAmDuong: 'Âm Nam',
            isThuan: false,
            menh: 9,
            than: 7,
        },
    },

    // --- 2100..2199 range: lunar-year uncertain (2117-02-01), month-uncertain (2150-06-15), clean COMPUTED (2150-07-15, 2199-12-31) ---
    {
        id: 'c21_2117_uncertain',
        slice: 'century_2100_2199',
        input: { year: 2117, month: 2, day: 1, hour: 23, gender: 1 },
        expected: {
            lunar: { lunarYear: 2116, lunarMonth: 12, lunarDay: 30, isLeapMonth: false, canName: 'Bính', chiName: 'Tí', canIndex: 2, chiIndex: 1 },
            certainty: 'BOUNDARY_UNCERTAIN',
            reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT',
            lunarYearUncertain: true,
            viewEvidence: 'UNRESOLVED',
            viewReason: 'CALENDAR_LUNAR_YEAR_BOUNDARY_UNCERTAIN',
            hourBranch: 1,
            hourBranchName: 'Tí',
            leapZone: 'none',
            anSaoMonth: 12,
            textAmDuong: 'Dương Nam',
            isThuan: true,
            menh: 2,
            than: 2,
        },
    },
    {
        id: 'c21_2150_0615',
        slice: 'century_2100_2199',
        input: { year: 2150, month: 6, day: 15, hour: 4, gender: -1 },
        expected: {
            lunar: { lunarYear: 2150, lunarMonth: 5, lunarDay: 21, isLeapMonth: false, canName: 'Canh', chiName: 'Tuất', canIndex: 6, chiIndex: 11 },
            certainty: 'BOUNDARY_UNCERTAIN',
            reason: 'NEW_MOON_NEAR_LOCAL_MIDNIGHT',
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 3,
            hourBranchName: 'Dần',
            leapZone: 'none',
            anSaoMonth: 5,
            textAmDuong: 'Dương Nữ',
            isThuan: false,
            menh: 5,
            than: 9,
        },
    },
    {
        id: 'c21_2150_0715',
        slice: 'century_2100_2199',
        input: { year: 2150, month: 7, day: 15, hour: 12, gender: 1 },
        expected: {
            lunar: { lunarYear: 2150, lunarMonth: 6, lunarDay: 21, isLeapMonth: false, canName: 'Canh', chiName: 'Tuất', canIndex: 6, chiIndex: 11 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 7,
            hourBranchName: 'Ngọ',
            leapZone: 'none',
            anSaoMonth: 6,
            textAmDuong: 'Dương Nam',
            isThuan: true,
            menh: 2,
            than: 2,
        },
    },
    {
        id: 'c21_2199_edge',
        slice: 'century_2100_2199',
        input: { year: 2199, month: 12, day: 31, hour: 0, gender: -1 },
        expected: {
            lunar: { lunarYear: 2199, lunarMonth: 11, lunarDay: 14, isLeapMonth: false, canName: 'Kỷ', chiName: 'Hợi', canIndex: 5, chiIndex: 12 },
            certainty: 'COMPUTED',
            reason: null,
            lunarYearUncertain: false,
            viewEvidence: 'SUPPORTED_WITH_CONVENTION',
            viewReason: null,
            hourBranch: 1,
            hourBranchName: 'Tí',
            leapZone: 'none',
            anSaoMonth: 11,
            textAmDuong: 'Âm Nữ',
            isThuan: true,
            menh: 1,
            than: 1,
        },
    },
]);

export const STRATIFIED_CORPUS_META = deepFreeze({
    schema: 'b3.test.stratified-witness-corpus/1',
    supportedRange: B3_SUPPORTED_RANGE,
    leapMonth12ExistsInRange: false,
    requiredPolarities: ['Dương Nam', 'Âm Nam', 'Dương Nữ', 'Âm Nữ'],
    requiredHourBranches: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    requiredLeapZones: ['none', 'days_1_14', 'day_15', 'days_16_30'],
    witnessCount: STRATIFIED_WITNESSES.length,
});

describe('P7A-T001 Stratified Witness Corpus', () => {
    it('is deeply frozen, unique, LF-clean, and strictly covers all required strata', () => {
        const raw = fs.readFileSync(__filename);
        assert.equal(raw.includes(0x0d), false, 'test file must use LF line endings');
        assert.equal(raw.at(-1), 0x0a, 'test file must end with LF');

        assert.equal(Object.isFrozen(STRATIFIED_WITNESSES), true);
        assert.equal(Object.isFrozen(STRATIFIED_CORPUS_META), true);
        assert.equal(STRATIFIED_WITNESSES.length, 23);

        const ids = new Set();
        const polarities = new Set();
        const hourBranches = new Set();
        const hours = new Set();
        const leapZones = new Set();
        const century21Ids = [];

        for (const witness of STRATIFIED_WITNESSES) {
            assert.equal(Object.isFrozen(witness), true, `${witness.id} must be frozen`);
            assert.equal(Object.isFrozen(witness.input), true, `${witness.id}.input must be frozen`);
            assert.equal(Object.isFrozen(witness.expected), true, `${witness.id}.expected must be frozen`);
            assert.equal(Object.isFrozen(witness.expected.lunar), true, `${witness.id}.expected.lunar must be frozen`);
            assert.equal(ids.has(witness.id), false, `duplicate witness id: ${witness.id}`);
            ids.add(witness.id);
            polarities.add(witness.expected.textAmDuong);
            hourBranches.add(witness.expected.hourBranch);
            hours.add(witness.input.hour);
            leapZones.add(witness.expected.leapZone);
            if (witness.input.year >= 2100 && witness.input.year <= 2199) {
                century21Ids.push(witness.id);
            }
        }

        assert.deepEqual(
            [...STRATIFIED_CORPUS_META.requiredPolarities].every((p) => polarities.has(p)),
            true,
            'all 4 polarity/gender quadrants must be covered',
        );
        assert.equal(hourBranches.size, 12, 'all 12 birth-hour branches must be covered');
        assert.equal(hours.has(0), true, 'early Tí hour: 0 must be covered');
        assert.equal(hours.has(23), true, 'late Tí hour: 23 must be covered');
        assert.equal(hours.has(4), true, 'Dần hour: 4 must be covered');
        assert.deepEqual(
            [...STRATIFIED_CORPUS_META.requiredLeapZones].every((z) => leapZones.has(z)),
            true,
            'none, days_1_14, day_15, and days_16_30 leap zones must be covered',
        );
        assert.ok(century21Ids.includes('c21_2117_uncertain'));
        assert.ok(century21Ids.includes('c21_2150_0615'));
        assert.ok(century21Ids.includes('c21_2150_0715'));
        assert.ok(century21Ids.includes('c21_2199_edge'));
    });

    it('matches real convertB3, classifyViewDate, hourBranchIndex, and castLocalChart for every witness', () => {
        for (const w of STRATIFIED_WITNESSES) {
            const { year, month, day, hour } = w.input;
            const conv = convertB3({ year, month, day });
            assert.equal(conv.ok, true, `${w.id}: convertB3 must succeed`);
            assert.deepEqual(conv.lunar, w.expected.lunar, `${w.id}: lunar mismatch`);
            assert.equal(conv.calendar.certainty, w.expected.certainty, `${w.id}: certainty mismatch`);
            assert.equal(conv.calendar.reason, w.expected.reason, `${w.id}: calendar reason mismatch`);
            assert.equal(isB3LunarYearUncertain({ year, month, day }), w.expected.lunarYearUncertain, `${w.id}: lunarYearUncertain mismatch`);

            const view = classifyViewDate({ year, month, day });
            assert.equal(view.evidence, w.expected.viewEvidence, `${w.id}: classifyViewDate evidence mismatch`);
            assert.equal(view.reason, w.expected.viewReason, `${w.id}: classifyViewDate reason mismatch`);

            const hb = hourBranchIndex(hour);
            assert.equal(hb, w.expected.hourBranch, `${w.id}: hourBranchIndex mismatch`);
            assert.equal(DIA_CHI[hb], w.expected.hourBranchName, `${w.id}: hourBranchName mismatch`);
            assert.equal(classifyLeapZone(conv.lunar), w.expected.leapZone, `${w.id}: leapZone mismatch`);

            const cast = castLocalChart(w.input);
            assert.equal(cast.normalizedChart.ok, true, `${w.id}: normalizedChart must be ok`);
            assert.equal(cast.normalizedChart.palaces.length, 12, `${w.id}: must have 12 palaces`);
            assert.equal(cast.tuviInfo.anSaoMonth, w.expected.anSaoMonth, `${w.id}: anSaoMonth mismatch`);
            assert.equal(cast.tuviInfo.textAmDuong, w.expected.textAmDuong, `${w.id}: textAmDuong mismatch`);
            assert.equal(inferIsThuanFromDaiHan(cast.tuviInfo), w.expected.isThuan, `${w.id}: isThuan direction mismatch`);
            assert.equal(cast.tuviInfo.menh, w.expected.menh, `${w.id}: menh mismatch`);
            assert.equal(cast.tuviInfo.than, w.expected.than, `${w.id}: than mismatch`);
            assert.equal(cast.normalizedChart.calendar.certainty, w.expected.certainty, `${w.id}: normalizedChart certainty mismatch`);
            assert.equal(cast.normalizedChart.calendar.lunarYearUncertain, w.expected.lunarYearUncertain, `${w.id}: normalizedChart lunarYearUncertain mismatch`);
        }
    });

    it('confirms late Tí (hour 23) matches early Tí (hour 0) on the same birth date', () => {
        const lateTy = castLocalChart({ year: 1986, month: 6, day: 15, hour: 23, gender: 1 });
        const earlyTy = castLocalChart({ year: 1986, month: 6, day: 15, hour: 0, gender: 1 });
        assert.equal(hourBranchIndex(23), 1);
        assert.equal(hourBranchIndex(0), 1);
        assert.deepEqual(lateTy.tuviInfo, earlyTy.tuviInfo);
    });

    it('verifies leap-month day-15 split and absence of leap month 12 in 1960..2199', () => {
        // Real leap-month pairs (2023 leap 2 and 2033 leap 11)
        const byId = Object.fromEntries(STRATIFIED_WITNESSES.map((w) => [w.id, w]));
        assert.equal(byId.leap2_d14.expected.anSaoMonth, 2);
        assert.equal(byId.leap2_d15.expected.anSaoMonth, 3);
        assert.equal(byId.leap2_d16.expected.anSaoMonth, 3);
        assert.equal(byId.leap11_d14.expected.anSaoMonth, 11);
        assert.equal(byId.leap11_d15.expected.anSaoMonth, 12);
        assert.equal(byId.leap11_d16.expected.anSaoMonth, 12);

        // Full 1960-01-01..2199-12-31 scan proves leap month 12 never occurs in supported range.
        let b3Leap12 = 0;
        let legacyLeap12 = 0;
        for (let y = 1960; y <= 2199; y += 1) {
            for (let m = 1; m <= 12; m += 1) {
                const dim = new Date(Date.UTC(y, m, 0)).getUTCDate();
                for (let d = 1; d <= dim; d += 1) {
                    const b3 = convertB3({ year: y, month: m, day: d });
                    if (b3.ok && b3.lunar.isLeapMonth && b3.lunar.lunarMonth === 12) b3Leap12 += 1;
                    const leg = solarToLunar(d, m, y);
                    if (leg.isLeapMonth && leg.lunarMonth === 12) legacyLeap12 += 1;
                }
            }
        }
        assert.equal(b3Leap12, 0, 'convertB3 must not fabricate a leap month 12 in 1960..2199');
        assert.equal(legacyLeap12, 0, 'solarToLunar has no leap month 12 in 1960..2199');
        assert.equal(STRATIFIED_CORPUS_META.leapMonth12ExistsInRange, false);

        // Pure helper contract check for leap month 12 wrap-around (no synthetic solar date).
        for (let day = 1; day <= 14; day += 1) {
            assert.equal(resolveAnSaoMonth(12, day, true), 12);
        }
        for (let day = 15; day <= 30; day += 1) {
            assert.equal(resolveAnSaoMonth(12, day, true), 1);
        }
    });

    it('verifies 2100..2199 boundary uncertainty separation (2117-02-01 vs 2150-06-15 vs 2150-07-15)', () => {
        const uncertainYearDates = b3LunarYearUncertainDates();
        assert.equal(uncertainYearDates.includes('2117-02-01'), true);
        assert.equal(uncertainYearDates.includes('2150-06-15'), false);
        assert.equal(uncertainYearDates.includes('2150-07-15'), false);

        const w2117 = convertB3({ year: 2117, month: 2, day: 1 });
        assert.equal(w2117.ok, true);
        assert.equal(w2117.calendar.certainty, B3_CERTAINTY.BOUNDARY_UNCERTAIN);
        assert.equal(w2117.calendar.reason, 'NEW_MOON_NEAR_LOCAL_MIDNIGHT');
        assert.equal(classifyViewDate({ year: 2117, month: 2, day: 1 }).evidence, 'UNRESOLVED');

        const w2150June = convertB3({ year: 2150, month: 6, day: 15 });
        assert.equal(w2150June.ok, true);
        assert.equal(w2150June.calendar.certainty, B3_CERTAINTY.BOUNDARY_UNCERTAIN);
        assert.equal(w2150June.calendar.reason, 'NEW_MOON_NEAR_LOCAL_MIDNIGHT');
        assert.equal(isB3LunarYearUncertain({ year: 2150, month: 6, day: 15 }), false);
        assert.equal(classifyViewDate({ year: 2150, month: 6, day: 15 }).evidence, 'SUPPORTED_WITH_CONVENTION');

        const w2150July = convertB3({ year: 2150, month: 7, day: 15 });
        assert.equal(w2150July.ok, true);
        assert.equal(w2150July.calendar.certainty, B3_CERTAINTY.COMPUTED);
        assert.equal(w2150July.calendar.reason, null);
        assert.equal(classifyViewDate({ year: 2150, month: 7, day: 15 }).evidence, 'SUPPORTED_WITH_CONVENTION');
    });

    it('verifies female isThuan direction flip across daiHan, trangSinh, and Bac Si rings', () => {
        const pairs = [
            { label: 'Dương Nữ (nghịch) vs Dương Nam (thuận)', female: { year: 1984, month: 6, day: 15, hour: 4, gender: -1 }, male: { year: 1984, month: 6, day: 15, hour: 4, gender: 1 }, expectFemaleThuan: false },
            { label: 'Âm Nữ (thuận) vs Âm Nam (nghịch)', female: { year: 1985, month: 6, day: 15, hour: 6, gender: -1 }, male: { year: 1985, month: 6, day: 15, hour: 6, gender: 1 }, expectFemaleThuan: true },
        ];

        for (const pair of pairs) {
            const fChart = castLocalChart(pair.female).tuviInfo;
            const mChart = castLocalChart(pair.male).tuviInfo;
            const fStep = pair.expectFemaleThuan ? 1 : -1;
            const mStep = -fStep;

            assert.equal(fChart.menh, mChart.menh, `${pair.label}: menh must match on same date/hour`);
            assert.equal(inferIsThuanFromDaiHan(fChart), pair.expectFemaleThuan, `${pair.label}: female daiHan direction`);
            assert.equal(inferIsThuanFromDaiHan(mChart), !pair.expectFemaleThuan, `${pair.label}: male daiHan direction`);

            // Trường Sinh -> Mộc Dục direction flip
            const fTs0 = findTrangSinhBranch(fChart.boxes, 'Trường Sinh');
            const fTs1 = findTrangSinhBranch(fChart.boxes, 'Mộc Dục');
            const mTs0 = findTrangSinhBranch(mChart.boxes, 'Trường Sinh');
            const mTs1 = findTrangSinhBranch(mChart.boxes, 'Mộc Dục');
            assert.equal(fTs0, mTs0, `${pair.label}: Trường Sinh anchor must match`);
            assert.equal(fTs1, fixChi(fTs0 + fStep), `${pair.label}: female Trường Sinh direction`);
            assert.equal(mTs1, fixChi(mTs0 + mStep), `${pair.label}: male Trường Sinh direction`);

            // Bác Sĩ -> Lực Sĩ direction flip
            const fBs0 = findStarBranch(fChart.boxes, 'Bác Sĩ');
            const fBs1 = findStarBranch(fChart.boxes, 'Lực Sĩ');
            const mBs0 = findStarBranch(mChart.boxes, 'Bác Sĩ');
            const mBs1 = findStarBranch(mChart.boxes, 'Lực Sĩ');
            assert.equal(fBs0, mBs0, `${pair.label}: Bác Sĩ anchor must match`);
            assert.equal(fBs1, fixChi(fBs0 + fStep), `${pair.label}: female Bác Sĩ direction`);
            assert.equal(mBs1, fixChi(mBs0 + mStep), `${pair.label}: male Bác Sĩ direction`);
        }

        // Cross-check the two female corpus witnesses directly: Dương Nữ (nghịch) vs Âm Nữ (thuận)
        const duongNu = STRATIFIED_WITNESSES.find((w) => w.id === 'quad_duong_nu');
        const amNu = STRATIFIED_WITNESSES.find((w) => w.id === 'quad_am_nu');
        assert.equal(duongNu.expected.textAmDuong, 'Dương Nữ');
        assert.equal(duongNu.expected.isThuan, false);
        assert.equal(amNu.expected.textAmDuong, 'Âm Nữ');
        assert.equal(amNu.expected.isThuan, true);
    });
});
