// Wave 7.5 Anti 1 release integrity, pre-warm & leak-guard parity verification:
// - Backend/frontend leak-guard regex parity across validPublicContent, validPublicEditorial, and normalizeV3PublicInterpretations
// - Deterministic idempotent fail-closed warm() contract on createV3Interpreter
// - Full 218/218 RELEASED real ENGINE_CAST chart serving audit (215 served + exact 3 contract-held not_evaluable; 0/11 WITHHELD served)
import { LIVE } from '../scripts/testSupport/phase13ReleaseCheckpoint.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PROVENANCE_NOTE_VI, publicProvenance } from '../src/knowledge/stars/starContent.js';
import { defaultStarRelease } from '../src/knowledge/stars/starReleaseV2.js';
import { defaultSupportingStarRelease } from '../src/knowledge/stars/supportingStarRelease.js';
import { V3_WAVE_COHORTS } from '../src/knowledge/v3Release/v3Inputs.js';
import { releasedChartReadings } from '../src/knowledge/v3Release/v3ChartReadings.js';
import { createPublishedP2Executor } from '../src/knowledge/v3Release/v3Execution.js';
import {
    PUBLIC_V3_SCHEMA,
    createV3Interpreter,
    defaultV3Release,
} from '../src/knowledge/v3Release/v3Runtime.js';
import {
    P3_FORMATION_PEER_STARS,
    PRIVATE_PUBLIC_TEXT,
    PUBLIC_MARKUP_CONTROL,
    tokenOf,
    unitIdOf,
    validPublicContent,
    validPublicEditorial,
} from '../src/knowledge/v3Release/v3Content.js';
import { normalizedChartOf } from '../src/routes/contextualRoutes.js';
import {
    PRIVATE_PUBLIC_TEXT as FRONTEND_PRIVATE_PUBLIC_TEXT,
    PUBLIC_MARKUP_CONTROL as FRONTEND_PUBLIC_MARKUP_CONTROL,
} from '../../frontend/src/tuvi/publicTextGuard.js';
import {
    normalizeStarKnowledge,
    normalizeSupportingStarKnowledge,
} from '../../frontend/src/tuvi/starKnowledge.js';
import { normalizeContextualInterpretations } from '../../frontend/src/tuvi/contextualInterpretations.js';
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';
import { m2VuKhucCases } from './fixtures/m2VuKhucFixtures.mjs';
import { supportingPublishedWitnesses } from './fixtures/supportingPublishedWitnesses.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const readJson = (rel) => JSON.parse(fs.readFileSync(ROOT + rel, 'utf8'));

const artifact = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
const releasedCandidates = artifact.candidates.filter((c) => c.publication === 'released');
const withheldCandidates = artifact.candidates.filter((c) => c.publication !== 'released');

const FORBIDDEN_TOKENS = Object.freeze([
    'P2:tu_vi:menh:1',
    'P2S:foo:bar:1',
    'M3:menh:tu_vi:01',
    'CSI-v',
    'CSI-v1-',
    'CSI-v1-001',
    'CSI-D-',
    'CSI-D-056',
    'CLM-01',
    'DE-P2-06',
    'B3-ADJ-v1-016',
    'MDC-SUPCTX/1',
    'MDC-SUPCTX/1#S1',
    'MDC-P2SETS/1',
    'MDC-D3/1',
    'MDC-P2BR/1',
    'MDC-P2SETS/1.2',
    'v3u-abc',
    'docs/a.md',
    'ai-reviews',
]);

const FORBIDDEN_MARKUP_CONTROL = Object.freeze([
    '<b>bold</b>',
    '**bold**',
    '[link](x)',
    '\u200b',
    '\u0007',
]);

const ALLOWED_DISCLOSURES = Object.freeze([
    'Cát hung đan xen theo nguyên văn, không suy diễn ngoài sách.',
]);

const EXPECTED_HELD_UNITS = Object.freeze([
    'M3:menh:thai_duong:02a',
    'M3:menh:that_sat:02',
    // 5 overlapping Level-C cards remain honestly fail-closed under MDC-LEVELC/2 (explicit sibling undetermined/covering):
    'P2:linh_tinh:dien_trach:1',
    'P2:ta_phu:menh:1',
    'P2:ta_phu:quan_loc:1',
    'P2:van_khuc:menh:1',
    'P2:van_xuong:tu_tuc:1',
    'P2M3:pha_quan:menh:25',
    'P2M3:pha_quan:menh:26',
    'P2M3:pha_quan:menh:27',
    'P2M3:pha_quan:menh:28',
]);

function collectSeedInputs() {
    const unique = new Map();
    const addInput = (raw) => {
        if (!raw || !['day', 'month', 'year', 'hour', 'gender'].every((k) => Number.isInteger(raw[k]))) return;
        const clean = { day: raw.day, month: raw.month, year: raw.year, hour: raw.hour, gender: raw.gender };
        unique.set(`${clean.year}-${clean.month}-${clean.day}-${clean.hour}-${clean.gender}`, clean);
    };

    for (const c of m2VuKhucCases) addInput(c?.input);
    const wave9 = readJson('docs/engineering/release-preparation/supporting-wave9-supctx-evidence/wave9-supctx-evidence.v1.json');
    for (const witness of supportingPublishedWitnesses(artifact, wave9).values()) addInput(witness);
    // Deterministic W11-3 MDC-LEVELC/2 derived_fallback witnesses for the 33 newly reachable overlapping Level-C cards:
    for (const fallbackInput of [
        { day: 15, month: 3, year: 1972, hour: 4, gender: -1 },
        { day: 15, month: 11, year: 1970, hour: 0, gender: 1 },
        { day: 15, month: 2, year: 1970, hour: 2, gender: -1 },
        { day: 15, month: 8, year: 1974, hour: 6, gender: 1 },
        { day: 15, month: 8, year: 1970, hour: 0, gender: -1 },
        { day: 15, month: 9, year: 1970, hour: 0, gender: -1 },
        { day: 15, month: 5, year: 1970, hour: 4, gender: -1 },
        { day: 15, month: 4, year: 1970, hour: 4, gender: -1 },
        { day: 15, month: 1, year: 1970, hour: 4, gender: -1 },
        { day: 15, month: 1, year: 1971, hour: 4, gender: -1 },
        { day: 15, month: 1, year: 1970, hour: 0, gender: -1 },
        { day: 15, month: 1, year: 1970, hour: 12, gender: -1 },
        { day: 15, month: 1, year: 1970, hour: 14, gender: 1 },
        { day: 15, month: 4, year: 1970, hour: 6, gender: 1 },
        { day: 15, month: 3, year: 1970, hour: 0, gender: 1 },
        { day: 15, month: 10, year: 1970, hour: 12, gender: 1 },
        { day: 15, month: 11, year: 1970, hour: 12, gender: 1 },
        { day: 15, month: 1, year: 1970, hour: 8, gender: -1 },
        { day: 15, month: 1, year: 1976, hour: 6, gender: -1 },
        { day: 15, month: 1, year: 1970, hour: 16, gender: -1 },
        { day: 15, month: 2, year: 1970, hour: 0, gender: 1 },
        { day: 15, month: 3, year: 1970, hour: 2, gender: -1 },
        { day: 15, month: 2, year: 1970, hour: 8, gender: 1 },
        { day: 15, month: 4, year: 1970, hour: 8, gender: -1 },
        { day: 15, month: 3, year: 1970, hour: 8, gender: 1 },
        { day: 15, month: 5, year: 1970, hour: 0, gender: -1 },
        { day: 15, month: 9, year: 1970, hour: 0, gender: -1 },
        { day: 15, month: 12, year: 1970, hour: 0, gender: -1 },
        { day: 15, month: 6, year: 1970, hour: 0, gender: 1 },
        { day: 15, month: 2, year: 1970, hour: 2, gender: -1 },
    ]) addInput(fallbackInput);
    const httpCasesSrc = fs.readFileSync(ROOT + 'frontend/src/components/ChartReadings.http.integration.test.jsx', 'utf8');
    for (const match of httpCasesSrc.matchAll(/birth\((\d+),(\d+),(\d+),(\d+),(-?1)\)/g)) {
        addInput({
            day: Number(match[1]),
            month: Number(match[2]),
            year: Number(match[3]),
            hour: Number(match[4]),
            gender: Number(match[5]),
        });
    }
    // Positive ENGINE_CAST witness controls for Wave 7.1 SUP-SOLO supporting contextual units:
    for (const supSoloInput of [
        { day: 1, month: 2, year: 1992, hour: 6, gender: 1 },   // P2:huu_bat:phu_mau:1
        { day: 5, month: 1, year: 1992, hour: 18, gender: 1 },  // P2:huu_bat:tat_ach:1
        { day: 1, month: 4, year: 1990, hour: 22, gender: -1 }, // P2:ta_phu:phu_mau:1
        { day: 1, month: 6, year: 1987, hour: 10, gender: 1 },  // P2:ta_phu:tat_ach:1
        { day: 15, month: 12, year: 1989, hour: 6, gender: -1 }, // P2:vu_khuc:tat_ach:1 (OD-QBR01A-01)
        { day: 18, month: 3, year: 1961, hour: 18, gender: 1 },  // P2:cu_mon:tu_tuc:2
        { day: 15, month: 9, year: 1962, hour: 18, gender: 1 },  // P3:formation:phiem_thuy_dao_hoa:1 (FD-P3-28 POS-1)
        { day: 15, month: 3, year: 1970, hour: 2, gender: 1 },   // P3:formation:cu_nhat_dong_cung:1 (FD-V07A POS)
        { day: 15, month: 1, year: 1970, hour: 0, gender: 1 },   // P3:formation:tham_vu_dong_hanh:1 (FD-V12A POS)
        { day: 15, month: 9, year: 1976, hour: 6, gender: 1 },   // P3:formation:nhat_le_trung_thien:1 (FD-V55A POS)
        { day: 15, month: 5, year: 1985, hour: 18, gender: 1 },  // P3:formation:phu_bat_giap_menh:1 (W3-PURE-01 POS)
        { day: 15, month: 11, year: 1984, hour: 8, gender: 1 },  // P3:formation:xuong_khuc_giap_menh:1 (W3-PURE-02 POS)
        { day: 15, month: 8, year: 1984, hour: 22, gender: 1 },  // P3:formation:nguyet_sinh_thuong_hai:1 (W3-PURE-03 POS)
        { day: 15, month: 2, year: 1986, hour: 20, gender: 1 },  // P3:formation:phu_bat_cung_chu:1 (W3-PURE-04 POS)
        { day: 15, month: 8, year: 1986, hour: 10, gender: 1 },  // P3:formation:vu_khuc_thu_vien:1 (W3-PURE-05 POS)
        { day: 15, month: 8, year: 1984, hour: 8, gender: 1 },   // P3:formation:nhat_nguyet_chieu_bich:1 (W3-PURE-07 POS)
        { day: 1, month: 2, year: 1960, hour: 8, gender: 1 },    // P2:tu_vi:quan_loc:1 (Phase B3 r2 positive_dan)
        { day: 28, month: 12, year: 1978, hour: 16, gender: -1 }, // M3:menh:that_sat:19
        // Positive ENGINE_CAST witnesses for Phase B1 explicit MDC-CT13/1 Major-168 units:
        { day: 22, month: 1, year: 1971, hour: 12, gender: 1 },  // P2:thai_duong:huynh_de:1
        { day: 22, month: 4, year: 1971, hour: 12, gender: 1 },  // P2:thai_duong:tu_tuc:1
        { day: 28, month: 3, year: 1971, hour: 0, gender: 1 },   // P2:thai_duong:tat_ach:2
        { day: 16, month: 4, year: 1973, hour: 0, gender: 1 },   // P2:thai_am:phu_the:1
        { day: 4, month: 9, year: 1974, hour: 12, gender: 1 },   // P2:liem_trinh:thien_di:1
        // Positive ENGINE_CAST witnesses for Gate 1 Stage 1A (P6C-T008) servable r2 units:
        { day: 1, month: 4, year: 1960, hour: 10, gender: 1 },   // P2:that_sat:quan_loc:1
        { day: 4, month: 1, year: 1960, hour: 10, gender: 1 },   // P2:thai_am:quan_loc:1
        { day: 10, month: 7, year: 1966, hour: 6, gender: -1 },  // P2M3:pha_quan:menh:29
        // Positive ENGINE_CAST witnesses for Wave EXP-2/3 explicit supporting units (52 units / 32 cells):
        { day: 27, month: 4, year: 1970, hour: 8, gender: 1 },
        { day: 8, month: 5, year: 1970, hour: 4, gender: -1 },
        { day: 8, month: 1, year: 1970, hour: 18, gender: -1 },
        { day: 2, month: 1, year: 1970, hour: 18, gender: -1 },
        { day: 2, month: 1, year: 1970, hour: 20, gender: -1 },
        { day: 22, month: 9, year: 1970, hour: 8, gender: -1 },
        { day: 2, month: 5, year: 1970, hour: 4, gender: -1 },
        { day: 2, month: 8, year: 1970, hour: 8, gender: -1 },
        { day: 8, month: 1, year: 1970, hour: 8, gender: 1 },
        { day: 2, month: 3, year: 1970, hour: 4, gender: -1 },
        { day: 8, month: 3, year: 1970, hour: 4, gender: -1 },
        { day: 2, month: 7, year: 1970, hour: 0, gender: 1 },
        { day: 8, month: 1, year: 1970, hour: 14, gender: 1 },
        { day: 2, month: 5, year: 1970, hour: 4, gender: 1 },
        { day: 8, month: 1, year: 1970, hour: 0, gender: 1 },
        { day: 22, month: 12, year: 1976, hour: 14, gender: 1 },
        { day: 8, month: 5, year: 1970, hour: 2, gender: 1 },
        { day: 2, month: 9, year: 1970, hour: 2, gender: 1 },
        { day: 15, month: 12, year: 1970, hour: 16, gender: 1 },
        { day: 2, month: 1, year: 1970, hour: 0, gender: 1 },
        { day: 2, month: 7, year: 1970, hour: 18, gender: 1 },
        { day: 2, month: 3, year: 1970, hour: 0, gender: 1 },
        { day: 8, month: 2, year: 1970, hour: 4, gender: 1 },
        { day: 8, month: 1, year: 1970, hour: 2, gender: 1 },
        { day: 8, month: 7, year: 1970, hour: 12, gender: 1 },
        { day: 2, month: 12, year: 1978, hour: 6, gender: 1 },
        { day: 2, month: 1, year: 1970, hour: 6, gender: 1 },
        { day: 2, month: 3, year: 1970, hour: 10, gender: -1 },
        { day: 2, month: 3, year: 1970, hour: 4, gender: 1 },
        { day: 8, month: 11, year: 1973, hour: 14, gender: -1 },
        { day: 8, month: 1, year: 1970, hour: 6, gender: -1 },
        { day: 2, month: 1, year: 1970, hour: 8, gender: 1 },
        { day: 8, month: 3, year: 1970, hour: 10, gender: 1 },
        { day: 8, month: 1, year: 1970, hour: 10, gender: -1 },
        { day: 8, month: 9, year: 1973, hour: 18, gender: 1 },
        { day: 2, month: 5, year: 1970, hour: 0, gender: 1 },
        { day: 2, month: 1, year: 1970, hour: 8, gender: -1 },
        { day: 2, month: 3, year: 1970, hour: 20, gender: 1 },
        { day: 15, month: 12, year: 1970, hour: 20, gender: -1 },
        { day: 22, month: 3, year: 1970, hour: 14, gender: -1 },
        { day: 2, month: 3, year: 1970, hour: 10, gender: 1 },
        { day: 8, month: 5, year: 1970, hour: 16, gender: 1 },
        { day: 8, month: 5, year: 1970, hour: 2, gender: -1 },
        { day: 8, month: 3, year: 1970, hour: 12, gender: -1 },
        { day: 2, month: 11, year: 1970, hour: 10, gender: -1 },
    ]) {
        addInput(supSoloInput);
    }
    // Positive ENGINE_CAST witness controls for Tier-1 W26 released supporting contextual units:
    for (const rel of [
        'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-pure-j2-editorial-remediated.v2.json',
        'docs/engineering/release-preparation/supporting-wave15-tier1-remediation/tier1-split-regime-candidates.v1.json',
    ]) {
        const doc = readJson(rel);
        for (const cand of doc.candidates ?? []) {
            for (const ctrl of Object.values(cand.witnesses?.engineCastControls ?? {})) {
                if (ctrl?.expectedStatus !== 'MATCH' || !ctrl.input) continue;
                addInput({
                    day: ctrl.input.day,
                    month: ctrl.input.month,
                    year: ctrl.input.year,
                    hour: ctrl.input.hour,
                    gender: ctrl.input.gender === -1 || ctrl.input.gender === 'nu' ? -1 : 1,
                });
            }
        }
    }
    // W12-1 P3 formations released in PR #1159
    for (const input of [
        { year: 1972, month: 6, day: 20, hour: 0, gender: 1 },  // P3:formation:de_ngo_hung_do:1
        { year: 1971, month: 10, day: 19, hour: 10, gender: 1 }, // P3:formation:khong_kiep_giap_menh:1
        { year: 1993, month: 6, day: 5, hour: 12, gender: 1 },  // P3:formation:loc_ma_boi_an:1
        // Phase 13 newly released major & Scope-009 P3 formation ENGINE_CAST witnesses:
        { day: 14, month: 1, year: 1984, hour: 14, gender: 1 }, // P2:thien_luong:menh:1
        { day: 2, month: 6, year: 1985, hour: 8, gender: 1 },   // P2:thien_luong:menh:4
        { day: 8, month: 6, year: 1984, hour: 12, gender: 1 },  // P2:tu_vi:thien_di:4
        { day: 14, month: 9, year: 1985, hour: 14, gender: 1 }, // P2:tu_vi:no_boc:5
        { day: 14, month: 9, year: 1984, hour: 20, gender: 1 }, // P2:vu_khuc:tu_tuc:4
        { day: 8, month: 2, year: 1984, hour: 18, gender: 1 },  // P2:tu_vi:phu_mau:3
        { day: 14, month: 5, year: 1984, hour: 12, gender: 1 }, // P2:thien_tuong:phu_mau:2
        { day: 15, month: 6, year: 1992, hour: 18, gender: 1 }, // P2:thien_co:thien_di:4
        { day: 8, month: 6, year: 1984, hour: 18, gender: 1 },  // P2:tu_vi:tu_tuc:2
        { day: 20, month: 3, year: 1986, hour: 18, gender: 1 }, // P2:tham_lang:tu_tuc:4
        { day: 14, month: 5, year: 1990, hour: 16, gender: 1 }, // P2:thien_dong:tu_tuc:5
        { day: 2, month: 1, year: 1989, hour: 2, gender: 1 },   // P2:thien_dong:tu_tuc:6
        { day: 2, month: 8, year: 1985, hour: 14, gender: 1 },  // P2:cu_mon:phu_mau:2
        { day: 14, month: 6, year: 1985, hour: 2, gender: 1 },  // P2:thai_duong:dien_trach:3
        { day: 8, month: 6, year: 1985, hour: 6, gender: 1 },   // P2:liem_trinh:tat_ach:5
        { day: 20, month: 3, year: 1986, hour: 2, gender: 1 },  // P2:thien_co:phu_mau:5
        { day: 5, month: 2, year: 1973, hour: 6, gender: 1 },   // P3:formation:tai_loc_giap_ma:1
        { day: 12, month: 2, year: 1970, hour: 14, gender: 1 }, // P3:formation:nhat_nguyet_tinh_minh:1
        { day: 3, month: 2, year: 1970, hour: 12, gender: 1 },  // P3:formation:nhat_nguyet_dong_lam:1
    ]) addInput(input);
    // W12-3 (P6C-T006B) pure-J2 Tài Bạch & Quan Lộc major units
    for (const input of [
        { year: 1970, month: 5, day: 11, hour: 22, gender: 1 }, // P2:vu_khuc:tai_bach:3
        { year: 1970, month: 6, day: 9, hour: 0, gender: 1 },   // P2:thai_am:tai_bach:4
        { year: 1971, month: 5, day: 13, hour: 12, gender: 1 }, // P2:thai_duong:tai_bach:2
        { year: 1970, month: 2, day: 15, hour: 8, gender: 1 },  // P2:thai_am:quan_loc:3
    // W13-1 (P6C-T009) pure-J2 Phu Thê co-host units + M3:menh:thai_duong:06a
        { year: 1970, month: 6, day: 7, hour: 4, gender: 1 },   // P2:tu_vi:phu_the:2
        { year: 1971, month: 2, day: 16, hour: 18, gender: 1 }, // P2:pha_quan:phu_the:3
        { year: 1971, month: 2, day: 7, hour: 18, gender: 1 },  // P2:that_sat:phu_the:2
        { year: 1960, month: 12, day: 16, hour: 12, gender: 1 }, // M3:menh:thai_duong:06a
    // Wave 8B (major-p8b-depth-14) pure-J2 co-host depth units
        { year: 1970, month: 5, day: 2, hour: 20, gender: 1 },  // P2:tu_vi:quan_loc:3 + P2:thien_tuong:quan_loc:6
        { year: 1970, month: 2, day: 10, hour: 0, gender: 1 },  // P2:thien_tuong:quan_loc:7 + P2:liem_trinh:quan_loc:3
        { year: 1970, month: 1, day: 6, hour: 14, gender: 1 },  // P2:cu_mon:quan_loc:2
        { year: 1972, month: 3, day: 10, hour: 8, gender: 1 },  // P2:cu_mon:quan_loc:3
        { year: 1972, month: 3, day: 14, hour: 18, gender: 1 }, // P2:pha_quan:quan_loc:5
        { year: 1971, month: 2, day: 2, hour: 10, gender: 1 },  // P2:thai_am:phu_the:2
        { year: 1970, month: 5, day: 2, hour: 0, gender: 1 },   // P2:thien_luong:phu_the:2
        { year: 1970, month: 3, day: 18, hour: 22, gender: 1 }, // P2:thien_co:phu_the:2
        { year: 1970, month: 9, day: 2, hour: 4, gender: 1 },   // P2:liem_trinh:phu_the:2
        { year: 1970, month: 4, day: 22, hour: 14, gender: 1 }, // P2:vu_khuc:tai_bach:4
        { year: 1970, month: 5, day: 6, hour: 8, gender: 1 },   // P2:thien_phu:tu_tuc:2
        { year: 1971, month: 3, day: 10, hour: 10, gender: 1 }, // P2:tham_lang:dien_trach:2
        { year: 1972, month: 5, day: 6, hour: 18, gender: 1 },  // P2:thai_duong:phuc_duc:3
    // Phase 9C-K1 (major-p9c-k1-priority4-core) 21 pure-J2 major depth units
        { year: 1970, month: 5, day: 22, hour: 22, gender: 1 }, // P2:thien_luong:tai_bach:2
        { year: 1970, month: 4, day: 7, hour: 4, gender: 1 },   // P2:thien_luong:tai_bach:3
        { year: 1970, month: 3, day: 25, hour: 16, gender: 1 }, // P2:tham_lang:quan_loc:2
        { year: 1971, month: 3, day: 13, hour: 2, gender: 1 },  // P2:thien_luong:phu_mau:2 + P2:thai_duong:phu_mau:2
        { year: 1970, month: 2, day: 16, hour: 8, gender: 1 },  // P2:that_sat:quan_loc:3
        { year: 1970, month: 2, day: 7, hour: 12, gender: 1 },  // P2:pha_quan:quan_loc:6
        { year: 1970, month: 4, day: 22, hour: 20, gender: 1 }, // P2:liem_trinh:quan_loc:4 + P2:thien_phu:quan_loc:2
        { year: 1972, month: 4, day: 1, hour: 22, gender: 1 },  // P2:liem_trinh:quan_loc:5
        { year: 1970, month: 3, day: 7, hour: 12, gender: 1 },  // P2:thien_phu:quan_loc:3
        { year: 1971, month: 1, day: 28, hour: 6, gender: 1 },  // P2:thien_phu:quan_loc:4
        { year: 1970, month: 5, day: 4, hour: 8, gender: 1 },   // P2:thien_co:quan_loc:3
        { year: 1970, month: 1, day: 1, hour: 16, gender: 1 },  // P2:thien_co:quan_loc:4
        { year: 1970, month: 1, day: 1, hour: 2, gender: 1 },   // P2:thien_tuong:quan_loc:8
        { year: 1971, month: 3, day: 4, hour: 12, gender: 1 },  // P2:thien_tuong:quan_loc:9
        { year: 1971, month: 2, day: 19, hour: 10, gender: 1 }, // P2:vu_khuc:quan_loc:2
        { year: 1970, month: 7, day: 1, hour: 4, gender: 1 },   // P2:liem_trinh:tai_bach:2
        { year: 1971, month: 4, day: 1, hour: 10, gender: 1 },  // P2:liem_trinh:tai_bach:3
        { year: 1974, month: 6, day: 13, hour: 0, gender: 1 },  // P2:liem_trinh:thien_di:2
    // Phase 9C-K2 (major-p9c-k2-phuthe-secondary8-depth) 46 pure-J2 major depth units
        { year: 1972, month: 2, day: 13, hour: 8, gender: -1 }, // P2:tu_vi:tai_bach:3
        { year: 1971, month: 2, day: 25, hour: 0, gender: 1 }, // P2:thai_duong:phu_the:2
        { year: 1971, month: 10, day: 1, hour: 0, gender: 1 }, // P2:vu_khuc:phu_the:2
        { year: 1970, month: 2, day: 13, hour: 0, gender: -1 }, // P2:thien_dong:phu_the:2
        { year: 1970, month: 4, day: 19, hour: 0, gender: -1 }, // P2:thien_dong:phu_the:3
        { year: 1976, month: 11, day: 25, hour: 12, gender: 1 }, // P2:tham_lang:phu_the:3
        { year: 1972, month: 6, day: 7, hour: 12, gender: -1 }, // P2:cu_mon:phu_the:2
        { year: 1971, month: 3, day: 13, hour: 0, gender: -1 }, // P2:cu_mon:phu_the:3
        { year: 1970, month: 5, day: 1, hour: 8, gender: 1 }, // P2:thien_tuong:phu_the:2
        { year: 1970, month: 4, day: 25, hour: 0, gender: -1 }, // P2:thien_tuong:phu_the:3
        { year: 1970, month: 6, day: 19, hour: 8, gender: -1 }, // P2:thien_luong:phu_the:3
        { year: 1970, month: 3, day: 7, hour: 12, gender: 1 }, // P2:that_sat:phu_the:3
        { year: 1970, month: 2, day: 19, hour: 12, gender: -1 }, // P2:pha_quan:phu_the:4
        { year: 1972, month: 4, day: 1, hour: 12, gender: -1 }, // P2:pha_quan:phu_the:5
        { year: 1970, month: 12, day: 19, hour: 8, gender: -1 }, // P2:thien_phu:tu_tuc:3
        { year: 1970, month: 9, day: 7, hour: 8, gender: 1 }, // P2:thien_phu:tu_tuc:4
        { year: 1972, month: 9, day: 19, hour: 20, gender: 1 }, // P2:liem_trinh:tu_tuc:2
        { year: 1970, month: 5, day: 7, hour: 16, gender: 1 }, // P2:liem_trinh:tu_tuc:3
        { year: 1970, month: 6, day: 13, hour: 8, gender: -1 }, // P2:vu_khuc:tu_tuc:2
        { year: 1972, month: 12, day: 7, hour: 0, gender: -1 }, // P2:vu_khuc:tu_tuc:3
        { year: 1970, month: 5, day: 13, hour: 4, gender: 1 }, // P2:tu_vi:huynh_de:2
        { year: 1970, month: 3, day: 19, hour: 20, gender: 1 }, // P2:tu_vi:huynh_de:3
        { year: 1974, month: 3, day: 1, hour: 4, gender: 1 }, // P2:thien_dong:huynh_de:2
        { year: 1970, month: 3, day: 1, hour: 16, gender: 1 }, // P2:pha_quan:huynh_de:2
        { year: 1972, month: 4, day: 19, hour: 12, gender: -1 }, // P2:pha_quan:huynh_de:3
        { year: 1971, month: 12, day: 25, hour: 0, gender: 1 }, // P2:vu_khuc:phu_mau:2
        { year: 1976, month: 2, day: 19, hour: 0, gender: -1 }, // P2:vu_khuc:phu_mau:3
        { year: 1970, month: 2, day: 13, hour: 8, gender: -1 }, // P2:thien_phu:phu_mau:2
        { year: 1970, month: 8, day: 7, hour: 20, gender: -1 }, // P2:liem_trinh:phu_mau:2
        { year: 1971, month: 2, day: 13, hour: 12, gender: 1 }, // P2:thai_duong:no_boc:3
        { year: 1970, month: 2, day: 1, hour: 8, gender: -1 }, // P2:thai_duong:no_boc:4
        { year: 1970, month: 1, day: 13, hour: 16, gender: 1 }, // P2:thien_dong:no_boc:4
        { year: 1970, month: 2, day: 1, hour: 12, gender: -1 }, // P2:tham_lang:no_boc:2
        { year: 1970, month: 7, day: 19, hour: 12, gender: 1 }, // P2:thien_luong:no_boc:3
        { year: 1970, month: 2, day: 25, hour: 20, gender: -1 }, // P2:tu_vi:phuc_duc:2
        { year: 1970, month: 5, day: 25, hour: 4, gender: 1 }, // P2:thien_dong:phuc_duc:3
        { year: 1970, month: 2, day: 19, hour: 20, gender: -1 }, // P2:thien_co:phuc_duc:2
        { year: 1970, month: 3, day: 7, hour: 8, gender: 1 }, // P2:cu_mon:phuc_duc:2
        { year: 1971, month: 4, day: 25, hour: 16, gender: 1 }, // P2:thien_tuong:phuc_duc:2
        { year: 1970, month: 3, day: 13, hour: 8, gender: 1 }, // P2:thien_luong:dien_trach:2
        { year: 1972, month: 12, day: 13, hour: 0, gender: -1 }, // P2:tham_lang:dien_trach:3
        { year: 1970, month: 5, day: 13, hour: 8, gender: 1 }, // P2:liem_trinh:dien_trach:3
        { year: 1971, month: 7, day: 7, hour: 0, gender: -1 }, // P2:thai_duong:thien_di:2
        { year: 1972, month: 7, day: 19, hour: 0, gender: 1 }, // P2:tham_lang:thien_di:2
        { year: 1970, month: 1, day: 7, hour: 4, gender: 1 }, // P2:that_sat:thien_di:6
        { year: 1970, month: 7, day: 7, hour: 0, gender: 1 }, // P2:tu_vi:tat_ach:2
    // Phase 9D + 9E-04 (5 P3 formations + 2 supporting explicit) + Phase 10E-M1 (46 major) + Phase 10F (2 quan_loc P3 formations)
        { year: 1970, month: 5, day: 5, hour: 20, gender: 1 }, // P3:formation:ta_huu_dong_cung:1
        { year: 1970, month: 2, day: 19, hour: 12, gender: 1 }, // P3:formation:am_loc:1
        { year: 1970, month: 1, day: 16, hour: 2, gender: 1 }, // P3:formation:minh_chau_xuat_hai:1
        { year: 1970, month: 4, day: 5, hour: 8, gender: 1 }, // P3:formation:nguyet_lang_thien_mon:1
        { year: 1970, month: 4, day: 5, hour: 16, gender: 1 }, // P3:formation:nhat_nguyet_tat_ach_menh:1
        { year: 1970, month: 7, day: 5, hour: 20, gender: 1 }, // P2:dia_kiep:menh:3
        { year: 2027, month: 1, day: 31, hour: 9, gender: 1 }, // P3:formation:minh_chau_xuat_hai_quan_loc:1
        { year: 2027, month: 1, day: 30, hour: 11, gender: 1 }, // P3:formation:nguyet_lang_thien_mon_quan_loc:1 + P2:vu_khuc:tat_ach:2
        { year: 1970, month: 1, day: 4, hour: 4, gender: -1 }, // P2:loc_ton:tai_bach:2
        { year: 1970, month: 1, day: 7, hour: 16, gender: 1 }, // P2:cu_mon:quan_loc:4
        { year: 1970, month: 1, day: 13, hour: 6, gender: 1 }, // P2:tham_lang:thien_di:3
        { year: 1970, month: 1, day: 22, hour: 4, gender: -1 }, // P2:thai_am:no_boc:2
        { year: 1970, month: 1, day: 22, hour: 22, gender: -1 }, // P2:vu_khuc:tat_ach:3
        { year: 1970, month: 2, day: 7, hour: 0, gender: -1 }, // P2:that_sat:tu_tuc:3
        { year: 1970, month: 2, day: 7, hour: 12, gender: -1 }, // P2:thien_tuong:phu_the:4
        { year: 1970, month: 2, day: 7, hour: 20, gender: -1 }, // P2:thien_dong:tat_ach:2
        { year: 1970, month: 2, day: 10, hour: 8, gender: 1 }, // P2:pha_quan:phuc_duc:2
        { year: 1970, month: 3, day: 13, hour: 2, gender: 1 }, // P2:liem_trinh:tu_tuc:6 + P2:tham_lang:tu_tuc:2
        { year: 1970, month: 3, day: 13, hour: 22, gender: 1 }, // P2:cu_mon:phu_the:4
        { year: 1970, month: 4, day: 7, hour: 4, gender: -1 }, // P2:thien_co:tai_bach:3
        // Phase 10E-M2 (54 released major units; remaining 13 not hit by earlier seeds)
        { year: 1970, month: 1, day: 28, hour: 14, gender: 1 }, // P2:thien_co:dien_trach:3
        { year: 1970, month: 2, day: 13, hour: 14, gender: -1 }, // P2:thien_co:tat_ach:3
        { year: 1970, month: 4, day: 7, hour: 0, gender: 1 }, // P2:thien_phu:tai_bach:4
        { year: 1970, month: 4, day: 16, hour: 8, gender: 1 }, // P2:vu_khuc:phu_the:3
        { year: 1970, month: 4, day: 19, hour: 22, gender: 1 }, // P2:thien_dong:tu_tuc:2
        { year: 1970, month: 5, day: 1, hour: 0, gender: 1 }, // P2:liem_trinh:phu_the:3
        { year: 1970, month: 6, day: 19, hour: 4, gender: 1 }, // P2:thai_am:tai_bach:6
        { year: 1971, month: 4, day: 1, hour: 22, gender: 1 }, // P2:thai_am:tai_bach:5
        { year: 1971, month: 4, day: 28, hour: 18, gender: 1 }, // P2:thien_co:tat_ach:2
        { year: 1971, month: 5, day: 1, hour: 2, gender: 1 }, // P2:cu_mon:huynh_de:2 + P2:thien_co:huynh_de:2
        { year: 1971, month: 5, day: 1, hour: 10, gender: 1 }, // P2:thien_tuong:tai_bach:5
        { year: 1971, month: 6, day: 1, hour: 18, gender: 1 }, // P2:thien_dong:phu_the:4
        { year: 1970, month: 12, day: 24, hour: 22, gender: 1 }, // Phase 11C: P2:huu_bat:huynh_de:3
        { year: 1970, month: 4, day: 7, hour: 20, gender: -1 }, // P2:tham_lang:huynh_de:3 + P2:tham_lang:huynh_de:4
        { year: 1970, month: 4, day: 16, hour: 20, gender: 1 }, // P2:tu_vi:phu_the:3
        { year: 1970, month: 4, day: 19, hour: 2, gender: -1 }, // P2:pha_quan:tai_bach:4
        { year: 1970, month: 6, day: 4, hour: 18, gender: 1 }, // P2:tham_lang:tai_bach:4
        { year: 1970, month: 6, day: 7, hour: 0, gender: -1 }, // P2:thien_dong:thien_di:3 + P2:thai_duong:tai_bach:3
        { year: 1970, month: 6, day: 10, hour: 20, gender: 1 }, // P2:tu_vi:tai_bach:5
        { year: 1970, month: 6, day: 13, hour: 0, gender: -1 }, // P2:thien_dong:tai_bach:3
        { year: 1970, month: 8, day: 13, hour: 0, gender: -1 }, // P2:thien_dong:thien_di:4 + P2:thien_luong:thien_di:2
        { year: 1971, month: 1, day: 10, hour: 22, gender: 1 }, // P2:pha_quan:tu_tuc:3
        { year: 1971, month: 1, day: 28, hour: 0, gender: 1 }, // P2:tu_vi:huynh_de:4
        { year: 1971, month: 1, day: 28, hour: 22, gender: 1 }, // P2:tu_vi:phu_the:4
        { year: 1971, month: 2, day: 1, hour: 0, gender: 1 }, // P2:thien_luong:quan_loc:3
        { year: 1971, month: 2, day: 25, hour: 18, gender: 1 }, // P2:liem_trinh:tu_tuc:4
        { year: 1971, month: 3, day: 4, hour: 10, gender: 1 }, // P2:liem_trinh:tu_tuc:5
        { year: 1971, month: 3, day: 25, hour: 10, gender: -1 }, // P2:thai_am:tu_tuc:2
        { year: 1971, month: 4, day: 4, hour: 10, gender: -1 }, // P2:thai_am:phuc_duc:2 + P2:thai_duong:phuc_duc:4
        { year: 1971, month: 4, day: 10, hour: 6, gender: -1 }, // P2:thien_co:phuc_duc:3
        { year: 1971, month: 4, day: 10, hour: 8, gender: -1 }, // P2:thien_dong:huynh_de:3
        { year: 1971, month: 4, day: 13, hour: 10, gender: 1 }, // P2:tu_vi:tai_bach:4 + P2:pha_quan:tai_bach:3
        { year: 1971, month: 5, day: 10, hour: 22, gender: 1 }, // P2:vu_khuc:tat_ach:4
        { year: 1971, month: 5, day: 13, hour: 10, gender: -1 }, // P2:thai_am:phu_mau:7
        { year: 1971, month: 5, day: 22, hour: 2, gender: 1 }, // P2:tham_lang:huynh_de:2
        { year: 1971, month: 5, day: 28, hour: 6, gender: 1 }, // P2:vu_khuc:tat_ach:5
        { year: 1971, month: 7, day: 28, hour: 12, gender: 1 }, // P2:thien_dong:thien_di:2
        { year: 1971, month: 10, day: 19, hour: 6, gender: 1 }, // P2:pha_quan:tai_bach:5
        { year: 1971, month: 11, day: 4, hour: 6, gender: 1 }, // P2:tham_lang:tai_bach:3
        { year: 1972, month: 8, day: 25, hour: 6, gender: -1 }, // P2:tu_vi:phu_the:5
        { year: 1973, month: 8, day: 1, hour: 20, gender: 1 }, // P2:thien_tuong:tai_bach:4
        // Phase 11B (major-p11b-p4 rare 4-zone-clean & specific branch witnesses)
        { year: 1981, month: 7, day: 11, hour: 12, gender: 1 }, // P2:liem_trinh:thien_di:4
        { year: 1985, month: 8, day: 13, hour: 4, gender: 1 }, // P2:liem_trinh:thien_di:3 + P2:thien_tuong:tai_bach:6
        { year: 1971, month: 5, day: 9, hour: 16, gender: 1 }, // P2:liem_trinh:tai_bach:5
        { year: 1971, month: 3, day: 27, hour: 18, gender: 1 }, // P2:pha_quan:tai_bach:6
        { year: 1971, month: 2, day: 15, hour: 6, gender: 1 }, // P2:vu_khuc:quan_loc:3
        { year: 1971, month: 8, day: 21, hour: 20, gender: 1 }, // P2:liem_trinh:phu_the:5
        { year: 1970, month: 11, day: 21, hour: 6, gender: 1 }, // P2:tu_vi:quan_loc:4
        { year: 1970, month: 4, day: 21, hour: 8, gender: 1 }, // P2:liem_trinh:phu_the:4
        { year: 1970, month: 11, day: 9, hour: 18, gender: 1 }, // P2:pha_quan:quan_loc:7 + P2:tham_lang:tai_bach:5
        { year: 1970, month: 5, day: 15, hour: 18, gender: 1 }, // P2:tu_vi:phu_the:6
        { year: 1970, month: 3, day: 3, hour: 20, gender: 1 }, // P2:thien_phu:phuc_duc:2
        { year: 1970, month: 11, day: 3, hour: 18, gender: 1 }, // P2:vu_khuc:tai_bach:6
        { year: 1970, month: 5, day: 27, hour: 18, gender: 1 }, // P2:tham_lang:phu_the:4
        // Phase 12B (major-p12b-j2-expansion witnesses outside default grid)
        { year: 1974, month: 7, day: 5, hour: 8, gender: 1 }, // P2:thien_phu:tai_bach:6
        { year: 1980, month: 4, day: 15, hour: 4, gender: 1 }, // P2:tu_vi:quan_loc:5
        { year: 1971, month: 12, day: 9, hour: 18, gender: 1 }, // P2:liem_trinh:phu_mau:3
        { year: 1976, month: 6, day: 15, hour: 10, gender: 1 }, // P2:vu_khuc:phuc_duc:3
        { year: 1976, month: 7, day: 15, hour: 20, gender: 1 }, // P2:thai_am:tai_bach:7
        { year: 1977, month: 2, day: 15, hour: 8, gender: 1 }, // P2:thai_duong:tai_bach:4
        { year: 1976, month: 3, day: 15, hour: 18, gender: 1 }, // P2:thien_co:tu_tuc:8
        { year: 1976, month: 10, day: 15, hour: 0, gender: 1 }, // P2:tham_lang:tu_tuc:3
        { year: 1976, month: 11, day: 15, hour: 12, gender: 1 }, // P2:that_sat:no_boc:2
        { year: 1974, month: 4, day: 15, hour: 4, gender: 1 }, // P2:tu_vi:phuc_duc:4
        { year: 1974, month: 12, day: 15, hour: 16, gender: 1 }, // P2:liem_trinh:phuc_duc:6
        { year: 1974, month: 2, day: 15, hour: 22, gender: 1 }, // P2:that_sat:phuc_duc:2
        { year: 1974, month: 3, day: 15, hour: 20, gender: 1 }, // P2:thai_duong:dien_trach:2
        { year: 1974, month: 11, day: 15, hour: 4, gender: 1 }, // P2:thien_tuong:tat_ach:2
        { year: 1970, month: 4, day: 15, hour: 16, gender: 1 }, // P2:liem_trinh:phuc_duc:7
        { year: 1972, month: 2, day: 15, hour: 14, gender: 1 }, // P2:tu_vi:thien_di:3
        { year: 1970, month: 6, day: 15, hour: 12, gender: 1 }, // P2:thien_co:phuc_duc:6
        { year: 1971, month: 6, day: 15, hour: 2, gender: 1 }, // P2:thien_dong:phuc_duc:4
        { year: 1971, month: 11, day: 15, hour: 0, gender: 1 }, // P2:tu_vi:dien_trach:3
        { year: 1972, month: 9, day: 15, hour: 6, gender: 1 }, // P2:pha_quan:dien_trach:2
        { year: 1970, month: 2, day: 15, hour: 14, gender: 1 }, // P2:thien_phu:phuc_duc:4
        { year: 1971, month: 4, day: 15, hour: 22, gender: 1 }, // P2:vu_khuc:phuc_duc:4
        { year: 1971, month: 1, day: 15, hour: 16, gender: 1 }, // P2:thien_co:huynh_de:3
        { year: 1973, month: 10, day: 15, hour: 22, gender: 1 }, // P2:thai_duong:tu_tuc:2
        // Phase 12C (W3-W1-COMBO_58 + supporting-p12c-j2-tail positive witnesses)
        { year: 1971, month: 10, day: 19, hour: 2, gender: 1 }, // P3:formation:kinh_da_giap_menh:1
        { year: 1972, month: 6, day: 24, hour: 14, gender: 1 }, // P2:ta_phu:tu_tuc:4
        { year: 1970, month: 2, day: 18, hour: 14, gender: 1 }, // P2:ta_phu:tu_tuc:5
        { year: 1970, month: 2, day: 6, hour: 6, gender: 1 }, // P2:loc_ton:tu_tuc:3
        { year: 1970, month: 3, day: 8, hour: 4, gender: 1 }, // P2:van_xuong:tat_ach:3
        { year: 1991, month: 2, day: 3, hour: 18, gender: 1 }, // P2:linh_tinh:phuc_duc:4
    ]) addInput(input);
    return [...unique.values()];
}

test('backend/frontend leak-guard parity rejects private/internal tokens and preserves allowlisted disclosures', () => {
    const cleanCandidate = releasedCandidates.find((c) => !/MDC-/.test(JSON.stringify(c.publicContent)));
    assert.ok(cleanCandidate, 'clean released candidate present');
    const unitId = unitIdOf(cleanCandidate.candidateId);
    const baseContent = structuredClone(cleanCandidate.publicContent);
    const selection = { starId: baseContent.starId, palaceId: baseContent.palace };
    const baseEditorial = {
        paragraphs: [...baseContent.paragraphs],
        conditionVi: baseContent.conditionVi,
        exclusionVi: baseContent.exclusionVi,
        cautionVi: baseContent.cautionVi,
        detailVi: baseContent.sourceExplanationVi,
        relationNoticeVi: baseContent.relationNoticeVi,
        attributionVi: baseContent.attributionVi,
        sourceDisclosureVi: baseContent.sourceDisclosureVi,
    };
    const asDto = (content) => ({
        schema: PUBLIC_V3_SCHEMA,
        availability: 'released',
        selection,
        interpretations: [{ ...content, applicability: 'APPLIES', provenance: cleanCandidate.provenance }],
        undetermined: false,
    });

    assert.equal(validPublicContent(baseContent, unitId), true);
    assert.equal(validPublicEditorial(baseEditorial), true);
    assert.equal(normalizeV3PublicInterpretations(asDto(baseContent), selection).status, 'available');

    for (const token of FORBIDDEN_TOKENS) {
        assert.match(token, PRIVATE_PUBLIC_TEXT, `PRIVATE_PUBLIC_TEXT must reject ${token}`);
        const badContent = { ...baseContent, cautionVi: `${baseContent.cautionVi} (${token})` };
        const badEditorial = { ...baseEditorial, cautionVi: `${baseEditorial.cautionVi} (${token})` };
        assert.equal(validPublicContent(badContent, unitId), false, `validPublicContent rejects ${token}`);
        assert.equal(validPublicEditorial(badEditorial), false, `validPublicEditorial rejects ${token}`);
        assert.equal(
            normalizeV3PublicInterpretations(asDto(badContent), selection).status,
            'invalid_response',
            `frontend normalizeV3PublicInterpretations rejects ${token}`,
        );
    }

    for (const markupOrControl of FORBIDDEN_MARKUP_CONTROL) {
        assert.match(markupOrControl.replace(/[\t\n\r]/g, ''), PUBLIC_MARKUP_CONTROL, `PUBLIC_MARKUP_CONTROL must reject ${JSON.stringify(markupOrControl)}`);
        const badContent = { ...baseContent, cautionVi: `${baseContent.cautionVi} (${markupOrControl})` };
        const badEditorial = { ...baseEditorial, cautionVi: `${baseEditorial.cautionVi} (${markupOrControl})` };
        assert.equal(validPublicContent(badContent, unitId), false, `validPublicContent rejects ${JSON.stringify(markupOrControl)}`);
        assert.equal(validPublicEditorial(badEditorial), false, `validPublicEditorial rejects ${JSON.stringify(markupOrControl)}`);
        assert.equal(
            normalizeV3PublicInterpretations(asDto(badContent), selection).status,
            'invalid_response',
            `frontend normalizeV3PublicInterpretations rejects ${JSON.stringify(markupOrControl)}`,
        );
    }

    for (const prose of ALLOWED_DISCLOSURES) {
        assert.doesNotMatch(prose, PRIVATE_PUBLIC_TEXT, `PRIVATE_PUBLIC_TEXT must allow ${prose}`);
        const okContent = { ...baseContent, relationNoticeVi: `${baseContent.relationNoticeVi} ${prose}` };
        const okEditorial = { ...baseEditorial, relationNoticeVi: `${baseEditorial.relationNoticeVi} ${prose}` };
        assert.equal(validPublicContent(okContent, unitId), true, `validPublicContent accepts ${prose}`);
        assert.equal(validPublicEditorial(okEditorial), true, `validPublicEditorial accepts ${prose}`);
        assert.equal(
            normalizeV3PublicInterpretations(asDto(okContent), selection).status,
            'available',
            `frontend normalizeV3PublicInterpretations accepts ${prose}`,
        );
    }
});

test('createV3Interpreter.warm() is idempotent, lazy-free, and fails closed once on executor error', () => {
    let emptyCalls = 0;
    const empty = createV3Interpreter([], {
        root: ROOT,
        executorFactory: () => {
            emptyCalls += 1;
            return () => null;
        },
    });
    assert.equal(empty.warm(), false);
    assert.equal(emptyCalls, 0);

    const sample = releasedCandidates.find((c) => c.candidateId === tokenOf('P2:vu_khuc:thien_di:2'));
    assert.ok(sample, 'pilot record present');
    const selection = { starId: sample.publicContent.starId, palaceId: sample.publicContent.palace };
    const input = { day: 10, month: 3, year: 1993, hour: 12, gender: 1 };

    let okFactoryCalls = 0;
    const okRuntime = createV3Interpreter([sample], {
        root: ROOT,
        executorFactory: () => {
            okFactoryCalls += 1;
            return () => ({ unitId: 'P2:vu_khuc:thien_di:2', result: 'APPLIES', conventions: [] });
        },
    });
    assert.equal(okFactoryCalls, 0);
    assert.equal(okRuntime.warm(), true);
    assert.equal(okFactoryCalls, 1);
    assert.equal(okRuntime.warm(), true);
    assert.equal(okFactoryCalls, 1);
    const hit = okRuntime.interpret(input, selection);
    assert.equal(okFactoryCalls, 1);
    assert.equal(hit.availability, 'released');

    let failFactoryCalls = 0;
    const warnings = [];
    const origError = console.error;
    console.error = (...args) => warnings.push(args.join(' '));
    try {
        const failRuntime = createV3Interpreter([sample], {
            root: ROOT,
            executorFactory: () => {
                failFactoryCalls += 1;
                throw new Error('SYNTHETIC_EXECUTOR_FAILURE');
            },
        });
        assert.equal(failRuntime.warm(), false);
        assert.equal(failRuntime.warm(), false);
        const failHit = failRuntime.interpret(input, selection);
        assert.equal(failFactoryCalls, 1);
        assert.equal(warnings.length, 1);
        assert.equal(warnings[0], 'V3_BOOT_ERROR:EXECUTOR_UNAVAILABLE');
        assert.equal(failHit.availability, 'not_evaluable');
        assert.deepEqual(failHit.interpretations, []);
    } finally {
        console.error = origError;
    }

    for (const invalidReturn of [null, {}]) {
        let calls = 0;
        const badWarnings = [];
        const prevError = console.error;
        console.error = (...args) => badWarnings.push(args.join(' '));
        try {
            const badRuntime = createV3Interpreter([sample], {
                root: ROOT,
                executorFactory: () => {
                    calls += 1;
                    return invalidReturn;
                },
            });
            assert.equal(badRuntime.warm(), false);
            assert.equal(badRuntime.warm(), false);
            const badHit = badRuntime.interpret(input, selection);
            assert.equal(calls, 1);
            assert.equal(badWarnings.length, 1);
            assert.equal(badWarnings[0], 'V3_BOOT_ERROR:EXECUTOR_UNAVAILABLE');
            assert.equal(badHit.availability, 'not_evaluable');
            assert.deepEqual(badHit.interpretations, []);
        } finally {
            console.error = prevError;
        }
    }
});

test('full 1655/1655 released V3 units serve on real ENGINE_CAST charts (withheld 192/192 unserved; 0/192 WITHHELD served)', () => {
    assert.equal(defaultV3Release.warm(), true);
    assert.equal(defaultV3Release.warm(), true);
    assert.equal(defaultV3Release.releasedCount(), LIVE.released);
    assert.equal(releasedCandidates.length, LIVE.released);
    assert.equal(withheldCandidates.length, LIVE.withheld);

    const withheldUnitIds = new Set(withheldCandidates.map((c) => unitIdOf(c.candidateId)));
    const expectedHeldSet = new Set(EXPECTED_HELD_UNITS);
    const unverifiedByCell = new Map();
    const selectionByCell = new Map();
    const unitToCellKey = new Map();
    for (const c of releasedCandidates) {
        const unitId = unitIdOf(c.candidateId);
        const peerStars = P3_FORMATION_PEER_STARS[unitId] ?? null;
        const cellKey = peerStars ? `${unitId}|${c.publicContent.palace}` : `${c.publicContent.starId}|${c.publicContent.palace}`;
        if (!unverifiedByCell.has(cellKey)) {
            unverifiedByCell.set(cellKey, new Set());
            selectionByCell.set(cellKey, {
                starId: c.publicContent.starId,
                palaceId: c.publicContent.palace,
                peerStars,
            });
        }
        unverifiedByCell.get(cellKey).add(unitId);
        unitToCellKey.set(unitId, cellKey);
    }

    const servedUnits = new Set();
    const hasPendingActionable = (pending) => {
        for (const id of pending) if (!expectedHeldSet.has(id)) return true;
        return false;
    };
    const remainingOutsideHeld = () => {
        const out = [];
        for (const pending of unverifiedByCell.values()) {
            for (const id of pending) if (!expectedHeldSet.has(id)) out.push(id);
        }
        return out;
    };

    const seeds = collectSeedInputs();
    for (const input of seeds) {
        const chart = normalizedChartOf({ ...input, name: '' });
        if (!chart?.ok) continue;
        for (const [cellKey, pending] of unverifiedByCell) {
            if (!hasPendingActionable(pending)) continue;
            const entry = selectionByCell.get(cellKey);
            const palace = chart.palaces.find((p) => p.functionId === entry.palaceId);
            if (!palace) continue;
            let starId = entry.peerStars
                ? entry.peerStars.find((sid) => palace.stars.some((s) => s.starId === sid))
                : (palace.stars.some((s) => s.starId === entry.starId) ? entry.starId : null);
            if (!starId && entry.peerStars && entry.palaceId === 'menh' && palace.stars.every((s) => s.list !== 'major')) {
                starId = entry.starId;
            }
            if (!starId) continue;
            const sel = { starId, palaceId: entry.palaceId };

            const trace = defaultV3Release.interpretIdentified(input, sel);
            for (const row of trace.served) {
                assert.equal(withheldUnitIds.has(row.unitId), false, `WITHHELD unit ${row.unitId} must never be served`);
                servedUnits.add(row.unitId);
                pending.delete(row.unitId);
                const ownerCell = unitToCellKey.get(row.unitId);
                if (ownerCell) unverifiedByCell.get(ownerCell)?.delete(row.unitId);
            }
            if (trace.served.length > 0) {
                assert.equal(trace.response.availability, 'released');
                const dto = normalizeV3PublicInterpretations(JSON.parse(JSON.stringify(trace.response)), sel);
                assert.equal(dto.status, 'available', `${cellKey}: frontend DTO valid`);
                for (const item of trace.response.interpretations) {
                    assert.ok(typeof item.attributionVi === 'string' && item.attributionVi.trim().length > 0, `${cellKey}: attributionVi`);
                    assert.ok(typeof item.sourceDisclosureVi === 'string' && item.sourceDisclosureVi.trim().length > 0, `${cellKey}: sourceDisclosureVi`);
                    assert.deepEqual(item.provenance, publicProvenance('unverified'));
                    assert.equal(item.provenance.noteVi, PROVENANCE_NOTE_VI);
                }
            }
        }
        if (remainingOutsideHeld().length === 0) break;
    }

    const unservedReleased = releasedCandidates
        .map((c) => unitIdOf(c.candidateId))
        .filter((id) => !servedUnits.has(id))
        .sort();
    const expectedServed = LIVE.released - EXPECTED_HELD_UNITS.length;
    assert.equal(servedUnits.size, expectedServed, `expected ${expectedServed} served units; missing ${remainingOutsideHeld().join(', ')}`);
    assert.deepEqual(unservedReleased, [...EXPECTED_HELD_UNITS]);

    // Verify Rule-E CONTESTED OD-PP-1 r2 Phá Quân × Mệnh units (:25..:28) evaluate honestly in undetermined (0 served) on canonical witnesses
    for (const [unitId, input] of [
        ['P2M3:pha_quan:menh:25', { year: 1984, month: 1, day: 1, hour: 0, gender: -1 }],
        ['P2M3:pha_quan:menh:26', { year: 1976, month: 3, day: 15, hour: 16, gender: -1 }],
        ['P2M3:pha_quan:menh:27', { year: 1966, month: 3, day: 10, hour: 22, gender: 1 }],
        ['P2M3:pha_quan:menh:28', { year: 1966, month: 1, day: 20, hour: 2, gender: -1 }],
    ]) {
        const w2 = readJson('docs/engineering/release-preparation/menh-pha-quan-r2-units/menh-pha-quan-r2-units.json');
        const unit = w2.units.find((u) => u.unitId === unitId);
        const wCast = unit.witnesses.find((w) => w.expected === 'CONTESTED')?.cast ?? input;
        const trace = defaultV3Release.interpretIdentified(wCast, { starId: 'pha_quan', palaceId: 'menh' });
        assert.equal(trace.served.some((s) => s.unitId === unitId), false, `${unitId} must not be served while CONTESTED`);
        assert.equal(trace.undetermined.some((u) => u.unitId === unitId), true, `${unitId} must appear in undetermined while CONTESTED`);
    }

    // Verify both remaining allowlisted dead major units stay honestly undetermined (never served) on positive host charts
    {
        const tsTrace = defaultV3Release.interpretIdentified({ year: 1973, month: 6, day: 23, hour: 16, gender: 1 }, { starId: 'that_sat', palaceId: 'menh' });
        assert.equal(tsTrace.response.availability, 'not_evaluable', 'M3:menh:that_sat:02 remains fail-closed not_evaluable');
        assert.deepEqual(tsTrace.response.interpretations, []);
        assert.equal(tsTrace.served.some((s) => s.unitId === 'M3:menh:that_sat:02'), false);
        assert.equal(tsTrace.undetermined.some((u) => u.unitId === 'M3:menh:that_sat:02'), true);

        const tdTrace = defaultV3Release.interpretIdentified({ day: 19, month: 11, year: 2007, hour: 16, gender: 1 }, { starId: 'thai_duong', palaceId: 'menh' });
        assert.equal(tdTrace.served.some((s) => s.unitId === 'M3:menh:thai_duong:02a'), false, 'M3:menh:thai_duong:02a must never be served');
        assert.equal(tdTrace.undetermined.some((u) => u.unitId === 'M3:menh:thai_duong:02a'), true, 'M3:menh:thai_duong:02a remains undetermined');
    }
    const tsFemale = defaultV3Release.interpretIdentified({ year: 1973, month: 6, day: 23, hour: 16, gender: -1 }, { starId: 'that_sat', palaceId: 'menh' });
    assert.equal(tsFemale.response.availability, 'released');
    assert.equal(tsFemale.response.undetermined, true);
    assert.deepEqual(tsFemale.served.map((x) => x.unitId), ['M3:menh:that_sat:19']);
    assert.deepEqual(tsFemale.undetermined.map((x) => x.unitId), ['M3:menh:that_sat:02']);
    const vuTatAch = defaultV3Release.interpret({ day: 15, month: 12, year: 1989, hour: 6, gender: -1 }, { starId: 'vu_khuc', palaceId: 'tat_ach' });
    assert.equal(vuTatAch.availability, 'released', 'P2:vu_khuc:tat_ach:1 serves live under OD-QBR01A-01');
});

test('publicTextGuard.js parity enforces leak guards across main stars (14/14), supporting stars (79/79), and contextual V1 adapters', () => {
    assert.equal(FRONTEND_PRIVATE_PUBLIC_TEXT.source, PRIVATE_PUBLIC_TEXT.source);
    assert.equal(FRONTEND_PRIVATE_PUBLIC_TEXT.flags, PRIVATE_PUBLIC_TEXT.flags);
    assert.equal(FRONTEND_PUBLIC_MARKUP_CONTROL.source, PUBLIC_MARKUP_CONTROL.source);
    assert.equal(FRONTEND_PUBLIC_MARKUP_CONTROL.flags, PUBLIC_MARKUP_CONTROL.flags);

    const releasedMain = defaultStarRelease.index().stars.filter((s) => s.publication.state === 'released');
    assert.equal(releasedMain.length, 14);
    for (const s of releasedMain) {
        const entry = defaultStarRelease.entry(s.starId);
        assert.equal(normalizeStarKnowledge(JSON.parse(JSON.stringify(entry)), s.starId).status, 'available', `main ${s.starId}`);
    }

    const releasedSupporting = defaultSupportingStarRelease.index().stars.filter((s) => s.publication.state === 'released');
    assert.equal(releasedSupporting.length, 79);
    for (const s of releasedSupporting) {
        const entry = defaultSupportingStarRelease.entry(s.starId);
        assert.equal(normalizeSupportingStarKnowledge(JSON.parse(JSON.stringify(entry)), s.starId).status, 'available', `supporting ${s.starId}`);
    }

    const mainSample = JSON.parse(JSON.stringify(defaultStarRelease.entry('tu_vi')));
    const supSample = JSON.parse(JSON.stringify(defaultSupportingStarRelease.entry('loc_ton')));
    for (const token of ['CSI-D-056', 'MDC-SUPCTX/1', 'P2S:foo:bar:1', 'ai-reviews', '**bold**', '\u200b']) {
        const badMain = structuredClone(mainSample);
        badMain.content.paragraphs = [`Tham khảo ${token}.`];
        assert.deepEqual(normalizeStarKnowledge(badMain, 'tu_vi'), { status: 'invalid_response' }, `main rejects ${token}`);

        const badSup = structuredClone(supSample);
        badSup.content.sections[0].paragraphs = [`Tham khảo ${token}.`];
        assert.deepEqual(normalizeSupportingStarKnowledge(badSup, 'loc_ton'), { status: 'invalid_response' }, `supporting rejects ${token}`);

        const badCtx = {
            schema: 'b3.public-contextual/1',
            availability: 'released',
            interpretations: [{
                starId: 'tu_vi',
                palace: 'menh',
                polarity: 'favourable',
                paragraphs: [`Tham khảo ${token}.`],
                conditionVi: 'Điều kiện theo sách cổ.',
                cautionVi: 'Lưu ý theo sách cổ.',
                provenance: { sourceAuthentication: 'authenticated' },
            }],
        };
        assert.deepEqual(normalizeContextualInterpretations(badCtx), { status: 'invalid_response' }, `contextual rejects ${token}`);
    }
});

test('releasedChartReadings uses interpretCast once per chart (14 major stars) with exact legacy interpret fallback parity', () => {
    const input = { day: 10, month: 3, year: 1993, hour: 12, gender: 1 };
    let interpretCalls = 0;
    let interpretCastCalls = 0;
    const singleCastSpy = {
        releasedCount: () => defaultV3Release.releasedCount(),
        interpret: () => {
            interpretCalls += 1;
            throw new Error('interpret() must not be called when interpretCast() exists');
        },
        interpretCast: (cast, certainty, selection) => {
            interpretCastCalls += 1;
            return defaultV3Release.interpretCast(cast, certainty, selection);
        },
    };
    const legacyWrapper = {
        releasedCount: () => defaultV3Release.releasedCount(),
        interpret: (birth, selection) => defaultV3Release.interpret(birth, selection),
    };
    const fastOut = releasedChartReadings(input, singleCastSpy);
    const legacyOut = releasedChartReadings(input, legacyWrapper);
    assert.equal(interpretCalls, 0);
    assert.equal(interpretCastCalls, 14);
    assert.deepEqual(fastOut, legacyOut);
});

function copyExecutorSourceTree(t) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'b3-exec-isolation-'));
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
    fs.cpSync(path.join(ROOT, 'docs'), path.join(dir, 'docs'), { recursive: true });
    fs.cpSync(path.join(ROOT, 'backend/src'), path.join(dir, 'backend/src'), { recursive: true });
    return dir;
}

test('createPublishedP2Executor isolates Ref001 and Wave build failures from unrelated families', (t) => {
    const refChart = normalizedChartOf({ day: 10, month: 3, year: 1993, hour: 12, gender: 1, name: '' });
    const waveChart = normalizedChartOf({ day: 10, month: 1, year: 1960, hour: 4, gender: 1, name: '' });
    const palaceChart = normalizedChartOf({ year: 1960, month: 1, day: 28, hour: 0, gender: 1, name: '' });
    const qlChart = normalizedChartOf({ year: 1960, month: 1, day: 19, hour: 8, gender: 1, name: '' });

    // 1) Remove Ref001 star-specs -> Ref001 returns null, Wave + Palace keep working cleanly
    const refDir = copyExecutorSourceTree(t);
    fs.unlinkSync(path.join(refDir, 'docs/knowledge/research/v3-p2-ref001-star-specs/star-specs.json'));
    const refWarnings = [];
    t.mock.method(console, 'error', (...args) => refWarnings.push(args.join(' ')));
    const execWithoutRef = createPublishedP2Executor(refDir);
    assert.equal(execWithoutRef(refChart, 'P2:vu_khuc:thien_di:2', 'COMPUTED'), null);
    assert.equal(execWithoutRef(waveChart, 'P2M3:vu_khuc:menh:03a', 'COMPUTED')?.result, 'APPLIES');
    assert.equal(execWithoutRef(palaceChart, 'P2:tham_lang:phu_the:1', 'COMPUTED')?.result, 'APPLIES');
    assert.ok(refWarnings.some((w) => w.includes('V3 Ref001 registry unavailable')));
    assert.equal(refWarnings.some((w) => w.includes('V3 wave registry unavailable') || w.includes('V3 palace-family registry unavailable')), false);

    // 2) Remove Wave units -> Wave returns null, Ref001 + Palace + Quan Lộc keep working cleanly
    const waveDir = copyExecutorSourceTree(t);
    fs.unlinkSync(path.join(waveDir, V3_WAVE_COHORTS[0].units));
    const waveWarnings = [];
    t.mock.method(console, 'error', (...args) => waveWarnings.push(args.join(' ')));
    const execWithoutWave = createPublishedP2Executor(waveDir);
    assert.equal(execWithoutWave(waveChart, 'P2M3:vu_khuc:menh:03a', 'COMPUTED'), null);
    assert.equal(execWithoutWave(refChart, 'P2:vu_khuc:thien_di:2', 'COMPUTED')?.result, 'APPLIES');
    assert.equal(execWithoutWave(palaceChart, 'P2:tham_lang:phu_the:1', 'COMPUTED')?.result, 'APPLIES');
    assert.equal(execWithoutWave(qlChart, 'P2:thai_duong:quan_loc:1', 'COMPUTED')?.result, 'APPLIES');
    assert.ok(waveWarnings.some((w) => w.includes('V3 wave registry unavailable')));
    assert.equal(waveWarnings.some((w) => w.includes('V3 Ref001 registry unavailable') || w.includes('V3 palace-family registry unavailable')), false);
});

test('releasedChartReadings calls prepareCast once per chart and forwards preparedChart to all interpretCast calls', () => {
    const input = { day: 10, month: 3, year: 1993, hour: 12, gender: 1 };
    let prepareCalls = 0;
    const seenPrepared = [];
    let realPrepared = null;
    const spyRuntime = {
        releasedCount: () => defaultV3Release.releasedCount(),
        authorizedSelections: () => defaultV3Release.authorizedSelections(),
        authorizedFormationSelections: () => defaultV3Release.authorizedFormationSelections(),
        prepareCast: (cast) => {
            prepareCalls += 1;
            realPrepared = defaultV3Release.prepareCast(cast);
            return realPrepared;
        },
        interpretCast: (cast, certainty, selection, preparedChart) => {
            seenPrepared.push(preparedChart);
            return defaultV3Release.interpretCast(cast, certainty, selection, preparedChart);
        },
    };
    const got = releasedChartReadings(input, spyRuntime);
    assert.equal(prepareCalls, 1);
    assert.ok(seenPrepared.length >= 14, `expected >= 14 interpretCast calls, got ${seenPrepared.length}`);
    assert.ok(realPrepared?.valid);
    assert.ok(seenPrepared.every((p) => p === realPrepared));
    assert.deepEqual(got, releasedChartReadings(input, defaultV3Release));
});

test('createV3Interpreter.warm() calls warmUnits once with authorized unit IDs and pre-warms active lazy families', (t) => {
    const artifact = readJson('backend/src/knowledge/v3Release/v3-release.v1.json');
    const taiRecord = artifact.candidates.find(
        (c) => c.publication === 'released' && unitIdOf(c.candidateId) === 'P2:tu_vi:tai_bach:1',
    );
    assert.ok(taiRecord, 'released tai_bach record present');

    const warmedBatches = [];
    const mockRuntime = createV3Interpreter([taiRecord], {
        root: ROOT,
        executorFactory: () => {
            const exec = () => ({ unitId: 'P2:tu_vi:tai_bach:1', result: 'APPLIES', conventions: [] });
            exec.warmUnits = (ids) => warmedBatches.push(ids);
            return exec;
        },
    });
    assert.equal(mockRuntime.warm(), true);
    assert.equal(mockRuntime.warm(), true);
    assert.deepEqual(warmedBatches, [['P2:tu_vi:tai_bach:1']]);

    // Real filesystem proof: warm() pre-loads active lazy Tài Bạch family before any request runs.
    const dir = copyExecutorSourceTree(t);
    fs.unlinkSync(path.join(dir, 'docs/knowledge/research/v3-p2-tai-bach-units/tai-bach-units.json'));
    const warnings = [];
    t.mock.method(console, 'error', (...args) => warnings.push(args.join(' ')));
    const realWarmRuntime = createV3Interpreter([taiRecord], { root: dir });
    assert.equal(realWarmRuntime.warm(), true);
    assert.equal(
        warnings.filter((w) => w === 'V3 Tài Bạch registry unavailable').length,
        1,
        'warm() eagerly loads authorized Tài Bạch family before live requests arrive',
    );
    assert.equal(warnings.some((w) => w.includes('Quan Lộc')), false, 'unrelated unauthorized lazy families stay untouched');
});
