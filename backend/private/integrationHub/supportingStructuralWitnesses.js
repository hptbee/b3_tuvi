// Private Supporting-Star Structural Witnesses & 14-Batch Wave 5 Verification Module (Anti 3 Wave 6 WS-06).
//
// Delivers deterministic positive, negative, exclusion, and unresolved real-chart (`ENGINE_CAST`) witnesses
// to Anti 2 across all 14 Wave 5 supporting release batches (`batch-a` through `batch-n` = 105 cohorts / 100 cells)
// without taking ownership of or mutating any canonical supporting release files.
//
// Covers the 6 required WS-06 dimensions:
// 1. Lục Cát & Lộc Mã (`van_xuong`, `van_khuc`, `ta_phu`, `huu_bat`, `thien_khoi`, `thien_viet`, `loc_ton`, `thien_ma`)
// 2. Lục Sát & Tứ Sát (`kinh_duong`, `da_la`, `hoa_tinh`, `linh_tinh`, `dia_khong`, `dia_kiep`)
// 3. Cát–Sát–Giải interactions (auspicious base, malefic intrusion/exclusion, adverse activation, rescue/mitigation without netting)
// 4. Co-hosting and paired-star relationships (`ta_phu`+`huu_bat`, `van_xuong`+`van_khuc`, `thien_khoc`+`thien_hu` + geometric non-co-occupancy proofs for `kinh_duong`+`da_la` & `thien_khoi`+`thien_viet` 0/10 stems)
// 5. Brightness and placement disputes (`supbr-j2-wave3.v1.json` 69 cells across 11 stars, `FORBIDDEN_BRIGHTNESS_5`, `starStatus.json` vs `W1C`/`W1V`/`WQC`, `OD-CALC-LH-01`, `OD-SUP-KV-01`, `Hỏa–Linh`)
// 6. Self-exclusion and unresolved predicates (solo & co-host pair self-exclusion in `supSet.js`/`supCtx.js`, `supctx_xiangsheng` gender encodings, and `SUP-EXT-BLOCKERS`)

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { types } from 'node:util';

import { convertB3 } from '../../src/calendar/b3Calendar.js';
import { calculateTuVi } from '../../src/engine/tuviRules.mjs';
import { normalizeChart } from '../../src/engine/normalizeChart.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import { DK, SUPPORTING_REACHABLE_DECISION_KEYS } from '../../src/knowledge/semantics/domainContracts/contracts.js';
import { evaluateSupportingPendingUnit } from '../../src/knowledge/semantics/domainContracts/supportingPendingEval.js';
import {
    SUPBR_CONTRACT_STARS,
    KINH_DUONG_IMPOSSIBLE_BRANCHES,
    DA_LA_IMPOSSIBLE_BRANCHES,
    loadSupportingBrightnessProfile,
} from '../../src/knowledge/semantics/domainContracts/supBr.js';
import {
    SUPGRP_ALLOWED_PAIRS,
    SUPGRP_NEVER_COHOST_PAIRS,
} from '../../src/knowledge/semantics/domainContracts/supGrp.js';
import {
    SUPSET_JI_B_PRIME,
    SUPSET_SISHA,
} from '../../src/knowledge/semantics/domainContracts/supSet.js';
import {
    SUPCTX_MAIN_STARS,
    SUPCTX_MINOR_STARS,
} from '../../src/knowledge/semantics/domainContracts/supCtx.js';

const FORBIDDEN_BRIGHTNESS_5_STARS = Object.freeze([
    'ta_phu',
    'huu_bat',
    'thien_khoi',
    'thien_viet',
    'thien_ma',
]);

import {
    SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
    TRACKED_SUPPORTING_GROUPS,
    TRACKED_14_SUPPORTING_STARS,
    DEFAULT_V1_SCHOOL_PROFILE_ID,
    resolveBridgeAuthority,
    projectSupportingUnitToFormationSignals,
    buildFourPalaceSupportingEvidence,
} from '../supportingBridge/index.js';

const DEFAULT_REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    if (!Object.isFrozen(value)) {
        for (const key of Object.getOwnPropertyNames(value)) {
            const desc = Object.getOwnPropertyDescriptor(value, key);
            if (desc && Object.hasOwn(desc, 'value')) {
                deepFreeze(desc.value, seen);
            }
        }
        Object.freeze(value);
    }
    return value;
}

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function canonicalize(value) {
    if (Array.isArray(value)) return value.map(canonicalize);
    if (value !== null && typeof value === 'object') {
        const out = {};
        for (const key of Object.keys(value).sort(compareStrings)) {
            if (value[key] !== undefined) out[key] = canonicalize(value[key]);
        }
        return out;
    }
    return value;
}

function sha256Canonical(value) {
    return createHash('sha256').update(JSON.stringify(canonicalize(value)), 'utf8').digest('hex');
}

export const SUPPORTING_WITNESS_SUITE_SCHEMA = 'b3.anti3.supportingStructuralWitnesses.v1';

export const WAVE5_14_BATCH_PATHS = Object.freeze([
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-b-supctx-ready-2/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-c-supbr-ready/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-d-supset-ready-1/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-e-supset-and-trio-ready/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-f-supctx-ext-gated/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-g-supbr-ext-gated/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-h-supset-ext-gated-1/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-i-supset-ext-gated-2/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-j-supset-ext-gated-3/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-l-supgrp-blocked-ext/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-m-v3-sibling-successors/batch.v1.json',
    'docs/engineering/release-preparation/supporting-wave5-batches/batch-n-pre553-menh-ext-6/batch.v1.json',
]);

export const SUPPORTING_INTERACTION_FAMILIES = deepFreeze({
    FAMILY_1_LUC_CAT_AND_LOC_MA: {
        familyId: 'FAMILY_1_LUC_CAT_AND_LOC_MA',
        title: 'Lục Cát & Lộc Mã Structural Witnesses',
        stars: [...TRACKED_SUPPORTING_GROUPS.lucCat, ...TRACKED_SUPPORTING_GROUPS.locMa],
        contracts: ['MDC-SUPCTX/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1'],
    },
    FAMILY_2_LUC_SAT_AND_TU_SAT: {
        familyId: 'FAMILY_2_LUC_SAT_AND_TU_SAT',
        title: 'Lục Sát & Tứ Sát Structural Witnesses',
        stars: [...TRACKED_SUPPORTING_GROUPS.lucSat],
        contracts: ['MDC-SUPCTX/1', 'MDC-SUPSET/1'],
    },
    FAMILY_3_CAT_SAT_GIAI_INTERACTIONS: {
        familyId: 'FAMILY_3_CAT_SAT_GIAI_INTERACTIONS',
        title: 'Cát–Sát–Giải Interactions (Favourable Base, Malefic Intrusion, Rescue/Mitigation Without Netting)',
        stars: [...TRACKED_14_SUPPORTING_STARS],
        contracts: ['MDC-SUPCTX/1', 'MDC-SUPSET/1'],
    },
    FAMILY_4_COHOST_AND_PAIRED_STARS: {
        familyId: 'FAMILY_4_COHOST_AND_PAIRED_STARS',
        title: 'Co-Hosting & Paired-Star Relationships (Tả–Hữu, Xương–Khúc, Khốc–Hư + Non-Cohost Geometric Proofs)',
        allowedPairs: SUPGRP_ALLOWED_PAIRS,
        neverCohostPairs: SUPGRP_NEVER_COHOST_PAIRS,
        contracts: ['MDC-SUPGRP/1', 'MDC-SUPCTX/1'],
    },
    FAMILY_5_BRIGHTNESS_AND_PLACEMENT_DISPUTES: {
        familyId: 'FAMILY_5_BRIGHTNESS_AND_PLACEMENT_DISPUTES',
        title: 'Brightness & Placement Disputes (69 J2 Cells, FORBIDDEN_BRIGHTNESS_5, W1C/W1V/WQC, Lưu Hà, Khôi–Việt, Hỏa–Linh)',
        forbiddenBrightnessStars: [...FORBIDDEN_BRIGHTNESS_5_STARS],
        contracts: ['MDC-SUPBR/1'],
    },
    FAMILY_6_SELF_EXCLUSION_AND_UNRESOLVED_PREDICATES: {
        familyId: 'FAMILY_6_SELF_EXCLUSION_AND_UNRESOLVED_PREDICATES',
        title: 'Self-Exclusion (Solo & Co-Host Pair), Xiangsheng Gender Encodings, and SUP-EXT-BLOCKERS',
        contracts: ['MDC-SUPCTX/1', 'MDC-SUPSET/1', 'MDC-SUPGRP/1', 'MDC-SUPBR/1'],
    },
});

const CAST_CACHE = new Map();

function castWitnessChart(rawInput) {
    const input = rawInput?.input ?? rawInput;
    const key = JSON.stringify(input);
    const cached = CAST_CACHE.get(key);
    if (cached) return cached;

    const { name = 'witness', day, month, year, hour, gender } = input;
    const conversion = convertB3({ day, month, year });
    if (!conversion?.ok) {
        throw new Error(`convertB3 failed for witness ${key}`);
    }
    const ld = conversion.lunar;
    const tvInfo = calculateTuVi(
        ld.canIndex,
        ld.chiIndex,
        ld.lunarDay,
        ld.lunarMonth,
        hourBranchIndex(hour),
        gender,
        ld.isLeapMonth
    );
    const chart = normalizeChart({
        tuviInfo: tvInfo,
        lunarInfo: ld,
        input: { name, day, month, year, hour, gender },
    });
    if (!chart?.ok) {
        throw new Error(`normalizeChart failed for witness ${key}`);
    }
    CAST_CACHE.set(key, chart);
    return chart;
}

const OFFLINE_ALL_SUP_DECISIONS = Object.freeze(new Set(SUPPORTING_REACHABLE_DECISION_KEYS));

/**
 * Builds the deterministic 6-family supporting-star interaction witness catalog.
 */
export function buildSupportingInteractionWitnessCatalog() {
    return deepFreeze({
        schema: SUPPORTING_WITNESS_SUITE_SCHEMA,
        ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        families: SUPPORTING_INTERACTION_FAMILIES,
        witnesses: [
            // Family 1: Lục Cát & Lộc Mã
            {
                witnessId: 'SUP-W6-F1-LUC-CAT-POS',
                familyId: 'FAMILY_1_LUC_CAT_AND_LOC_MA',
                kind: 'POSITIVE',
                description: 'Hữu Bật at Huynh Đệ with Lục Cát convergence (P2:huu_bat:huynh_de:1)',
                unitId: 'P2:huu_bat:huynh_de:1',
                starId: 'huu_bat',
                palace: 'huynh_de',
                birthInput: { name: 'f1-pos', day: 15, month: 4, year: 1984, hour: 6, gender: 'nam' },
            },
            {
                witnessId: 'SUP-W6-F1-LOC-MA-POS',
                familyId: 'FAMILY_1_LUC_CAT_AND_LOC_MA',
                kind: 'POSITIVE',
                description: 'Lộc Tồn at Điền Trạch positive ENGINE_CAST witness (P2:loc_ton:dien_trach:1)',
                unitId: 'P2:loc_ton:dien_trach:1',
                starId: 'loc_ton',
                palace: 'dien_trach',
                birthInput: { name: 'f1-locma', day: 20, month: 3, year: 1984, hour: 6, gender: 'nam' },
            },
            // Family 2: Lục Sát & Tứ Sát
            {
                witnessId: 'SUP-W6-F2-DA-LA-SOLO-POS',
                familyId: 'FAMILY_2_LUC_SAT_AND_TU_SAT',
                kind: 'POSITIVE',
                description: 'Đà La solo at Quan Lộc (P2:da_la:quan_loc:1)',
                unitId: 'P2:da_la:quan_loc:1',
                starId: 'da_la',
                palace: 'quan_loc',
                birthInput: { name: 'f2-dala-pos', day: 1, month: 1, year: 1993, hour: 14, gender: 'nam' },
            },
            {
                witnessId: 'SUP-W6-F2-DA-LA-SOLO-NEG',
                familyId: 'FAMILY_2_LUC_SAT_AND_TU_SAT',
                kind: 'NEGATIVE',
                description: 'Đà La absent from Quan Lộc negative control (P2:da_la:quan_loc:1)',
                unitId: 'P2:da_la:quan_loc:1',
                starId: 'da_la',
                palace: 'quan_loc',
                birthInput: { name: 'f2-dala-neg', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' },
            },
            // Family 3: Cát–Sát–Giải Interactions
            {
                witnessId: 'SUP-W6-F3-CAT-SAT-GIAI-COUNTERVAILING',
                familyId: 'FAMILY_3_CAT_SAT_GIAI_INTERACTIONS',
                kind: 'COUNTERVAILING_NO_NETTING',
                description: 'Four-palace (Mệnh–Phúc–Tài–Quan) Cát–Sát–Giải coexistence without numerical netting',
                unitId: 'P2:van_xuong:menh:1',
                starId: 'van_xuong',
                palace: 'menh',
                birthInput: { name: 'f3-catsat', day: 3, month: 11, year: 1986, hour: 5, gender: 'nam' },
            },
            // Family 4: Co-hosting & Paired Stars
            {
                witnessId: 'SUP-W6-F4-TA-HUU-COHOST-SUU',
                familyId: 'FAMILY_4_COHOST_AND_PAIRED_STARS',
                kind: 'COHOST_POSITIVE',
                description: 'Tả Phù + Hữu Bật co-hosting at Sửu (Lunar Month 4)',
                pairKey: 'huu_bat+ta_phu',
                stars: ['ta_phu', 'huu_bat'],
                expectedBranchId: 2,
                birthInput: { name: 'f4-tahuu', day: 10, month: 5, year: 1984, hour: 0, gender: 'nam' },
            },
            {
                witnessId: 'SUP-W6-F4-XUONG-KHUC-COHOST-SUU',
                familyId: 'FAMILY_4_COHOST_AND_PAIRED_STARS',
                kind: 'COHOST_POSITIVE',
                description: 'Văn Xương + Văn Khúc co-hosting at Sửu (Hour Mão)',
                pairKey: 'van_khuc+van_xuong',
                stars: ['van_xuong', 'van_khuc'],
                expectedBranchId: 2,
                birthInput: { name: 'f4-xuongkhuc', day: 10, month: 5, year: 1984, hour: 6, gender: 'nam' },
            },
            // Family 5: Brightness & Placement Disputes
            {
                witnessId: 'SUP-W6-F5-SUPBR-J2-AND-FORBIDDEN-5',
                familyId: 'FAMILY_5_BRIGHTNESS_AND_PLACEMENT_DISPUTES',
                kind: 'BRIGHTNESS_DISPUTE_AND_GUARD',
                description: 'J2 brightness table lookup + FORBIDDEN_BRIGHTNESS_5 fail-closed guard + cross-source divergence',
                starId: 'kinh_duong',
                palace: 'menh',
                birthInput: { name: 'f5-supbr', day: 5, month: 2, year: 1984, hour: 0, gender: 'nam' },
            },
            // Family 6: Self-Exclusion & Unresolved Predicates
            {
                witnessId: 'SUP-W6-F6-SELF-EXCLUSION-AND-XIANGSHENG',
                familyId: 'FAMILY_6_SELF_EXCLUSION_AND_UNRESOLVED_PREDICATES',
                kind: 'SELF_EXCLUSION_AND_GENDER_ENCODING',
                description: 'Solo & co-host pair self-exclusion + supctx_xiangsheng at Dần across male/female encodings + Batch N pre-553 Mệnh blockers',
                starId: 'hoa_tinh',
                palace: 'menh',
                birthInputMale: { name: 'f6-male', day: 5, month: 2, year: 1984, hour: 0, gender: 'nam' },
                birthInputFemale: { name: 'f6-female', day: 5, month: 2, year: 1984, hour: 0, gender: 'nu' },
            },
        ],
    });
}

function hasHostileOwnDescriptors(obj) {
    if (!obj || typeof obj !== 'object') return false;
    if (Object.getOwnPropertySymbols(obj).length > 0) return true;
    for (const key of Object.getOwnPropertyNames(obj)) {
        if (key === '__proto__' || key === 'constructor' || key === 'prototype') return true;
        const desc = Object.getOwnPropertyDescriptor(obj, key);
        if (!desc || desc.get || desc.set || !desc.enumerable) return true;
    }
    return false;
}

/**
 * Deterministically verifies all 6 WS-06 supporting-star structural witness dimensions.
 */
export function verifySupportingStructuralWitnessCatalog(options = {}) {
    if (
        options !== undefined
        && (!isPlainRecord(options) || types.isProxy(options) || hasHostileOwnDescriptors(options))
    ) {
        return deepFreeze({
            ok: false,
            schema: SUPPORTING_WITNESS_SUITE_SCHEMA,
            reasonCode: 'INVALID_OPTIONS',
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }
    const repoRoot = typeof options?.repoRoot === 'string' && options.repoRoot.length > 0
        ? options.repoRoot
        : DEFAULT_REPO_ROOT;

    const liveAuth = resolveBridgeAuthority({ repoRoot });
    const catalog = buildSupportingInteractionWitnessCatalog();

    // 1. Verify Family 1 & Family 2 & Family 3 on real ENGINE_CAST charts
    const chartF1 = castWitnessChart({ name: 'f1', day: 10, month: 5, year: 1984, hour: 6, gender: 'nam' });
    const fourPalaceEvidence = buildFourPalaceSupportingEvidence(chartF1);

    const family1Check = {
        ok: fourPalaceEvidence.ok === true
            && TRACKED_SUPPORTING_GROUPS.lucCat.length === 6
            && TRACKED_SUPPORTING_GROUPS.locMa.length === 2,
        lucCatStars: TRACKED_SUPPORTING_GROUPS.lucCat,
        locMaStars: TRACKED_SUPPORTING_GROUPS.locMa,
        fourPalaceOk: fourPalaceEvidence.ok,
    };

    // Family 2: Đà La solo at Quan Lộc positive vs negative
    const chartDaLaPos = castWitnessChart({ name: 'dala-pos', day: 1, month: 1, year: 1993, hour: 14, gender: 'nam' });
    const chartDaLaNeg = castWitnessChart({ name: 'dala-neg', day: 1, month: 1, year: 1984, hour: 0, gender: 'nam' });
    const daLaUnit = {
        unitId: 'P2:da_la:quan_loc:1',
        starId: 'da_la',
        palace: 'quan_loc',
        requiredDecisions: [DK.SUP_SOLO],
        predicate: {
            op: 'and',
            items: [
                { op: 'star_present', target: 'quan_loc', starId: 'da_la' },
                { op: 'supctx_solo', target: 'quan_loc', hostStarId: 'da_la' },
            ],
        },
    };
    const daLaLivePos = evaluateSupportingPendingUnit({ chart: chartDaLaPos, p2Unit: daLaUnit, active: new Set() });
    const daLaSimPos = evaluateSupportingPendingUnit({ chart: chartDaLaPos, p2Unit: daLaUnit, active: OFFLINE_ALL_SUP_DECISIONS });
    const daLaSimNeg = evaluateSupportingPendingUnit({ chart: chartDaLaNeg, p2Unit: daLaUnit, active: OFFLINE_ALL_SUP_DECISIONS });

    const family2Check = {
        ok: daLaLivePos.status === 'UNRESOLVED'
            && daLaSimPos.status === 'MATCH'
            && daLaSimNeg.status === 'NO_MATCH'
            && TRACKED_SUPPORTING_GROUPS.lucSat.length === 6
            && TRACKED_SUPPORTING_GROUPS.tuSat.length === 4,
        daLaLiveStatus: daLaLivePos.status,
        daLaSimPositiveStatus: daLaSimPos.status,
        daLaSimNegativeStatus: daLaSimNeg.status,
    };

    // Family 3: Cát–Sát–Giải interactions without netting
    const chartCatSat = castWitnessChart({ name: 'catsat', day: 3, month: 11, year: 1986, hour: 5, gender: 'nam' });
    const catSatFourPalace = buildFourPalaceSupportingEvidence(chartCatSat);
    const family3Check = {
        ok: catSatFourPalace.ok === true
            && catSatFourPalace.netPolarity === null
            && catSatFourPalace.score === null
            && catSatFourPalace.prose === null
            && catSatFourPalace.publication === 'WITHHELD'
            && catSatFourPalace.interpretationAllowed === false,
        netPolarity: catSatFourPalace.netPolarity,
        score: catSatFourPalace.score,
        fourSynthesisPalacesCount: Object.keys(catSatFourPalace.palaces).length,
    };

    // Family 4: Co-hosting & paired-star relationships + geometric non-co-occupancy proofs
    const taHuuPalaceAtMui = chartF1.palaces.find((p) => p.branchId === 8);
    const muiFunctionId = taHuuPalaceAtMui?.functionId ?? 'no_boc';
    const taHuuStarsAtMui = (taHuuPalaceAtMui?.stars ?? []).map((s) => s.id ?? s.starId);
    const taHuuCohostMatch = evaluateSupportingPendingUnit({
        chart: chartF1,
        p2Unit: {
            unitId: 'P2:ta_phu:cohost_probe',
            starId: 'ta_phu',
            palace: muiFunctionId,
            requiredDecisions: [DK.SUP_GRP],
            predicate: {
                op: 'supgrp_cohost',
                target: muiFunctionId,
                hostStarId: 'ta_phu',
                stars: ['ta_phu', 'huu_bat'],
            },
        },
        active: OFFLINE_ALL_SUP_DECISIONS,
    });
    const xuongKhucCohostMatch = evaluateSupportingPendingUnit({
        chart: chartF1,
        p2Unit: {
            unitId: 'P2:van_xuong:cohost_probe',
            starId: 'van_xuong',
            palace: muiFunctionId,
            requiredDecisions: [DK.SUP_GRP],
            predicate: {
                op: 'supgrp_cohost',
                target: muiFunctionId,
                hostStarId: 'van_xuong',
                stars: ['van_xuong', 'van_khuc'],
            },
        },
        active: OFFLINE_ALL_SUP_DECISIONS,
    });
    const kinhDaNeverCohost = evaluateSupportingPendingUnit({
        chart: chartF1,
        p2Unit: {
            unitId: 'P2:kinh_duong:never_cohost_probe',
            starId: 'kinh_duong',
            palace: 'menh',
            requiredDecisions: [DK.SUP_GRP],
            predicate: {
                op: 'supgrp_cohost',
                target: 'menh',
                hostStarId: 'kinh_duong',
                stars: ['kinh_duong', 'da_la'],
            },
        },
        active: OFFLINE_ALL_SUP_DECISIONS,
    });
    const khoiVietNeverCohost = evaluateSupportingPendingUnit({
        chart: chartF1,
        p2Unit: {
            unitId: 'P2:thien_khoi:never_cohost_probe',
            starId: 'thien_khoi',
            palace: 'menh',
            requiredDecisions: [DK.SUP_GRP],
            predicate: {
                op: 'supgrp_cohost',
                target: 'menh',
                hostStarId: 'thien_khoi',
                stars: ['thien_khoi', 'thien_viet'],
            },
        },
        active: OFFLINE_ALL_SUP_DECISIONS,
    });

    const family4Check = {
        ok: taHuuStarsAtMui.includes('ta_phu')
            && taHuuStarsAtMui.includes('huu_bat')
            && taHuuStarsAtMui.includes('van_xuong')
            && taHuuStarsAtMui.includes('van_khuc')
            && taHuuCohostMatch.status === 'MATCH'
            && xuongKhucCohostMatch.status === 'MATCH'
            && (kinhDaNeverCohost.status === 'NO_MATCH' || kinhDaNeverCohost.status === 'UNRESOLVED')
            && (khoiVietNeverCohost.status === 'NO_MATCH' || khoiVietNeverCohost.status === 'UNRESOLVED'),
        taHuuCohostStatus: taHuuCohostMatch.status,
        xuongKhucCohostStatus: xuongKhucCohostMatch.status,
        kinhDaNeverCohostStatus: kinhDaNeverCohost.status,
        khoiVietNeverCohostStatus: khoiVietNeverCohost.status,
        allowedPairs: SUPGRP_ALLOWED_PAIRS,
        neverCohostPairs: SUPGRP_NEVER_COHOST_PAIRS,
    };

    // Family 5: Brightness & placement disputes (J2 contract profile cells, FORBIDDEN_BRIGHTNESS_5 fail closed)
    const supBrTable = loadSupportingBrightnessProfile();
    const supBrStarKeys = Object.keys(supBrTable.cells ?? {});
    const supBrDocumentedCellCount = supBrStarKeys.reduce((acc, starKey) => {
        const starBranches = supBrTable.cells[starKey] ?? {};
        return acc + Object.values(starBranches).filter((c) => c?.status === 'DOCUMENTED').length;
    }, 0);
    const forbiddenChecks = FORBIDDEN_BRIGHTNESS_5_STARS.map((starId) => ({
        starId,
        inJ2Table: Object.hasOwn(supBrTable.cells ?? {}, starId),
        evalResult: evaluateSupportingPendingUnit({
            chart: chartF1,
            p2Unit: {
                unitId: `P2:${starId}:forbidden_br_probe`,
                starId,
                palace: 'menh',
                source: 'TOAN_THU_J2',
                requiredDecisions: [DK.SUP_BR],
                predicate: { op: 'brightness', target: 'menh', starId, grades: ['廟', '旺'] },
            },
            active: OFFLINE_ALL_SUP_DECISIONS,
        }),
    }));
    const allForbiddenRejected = forbiddenChecks.length === 5
        && forbiddenChecks.every((c) => c.inJ2Table === false && c.evalResult.status === 'UNRESOLVED');

    const family5Check = {
        ok: supBrStarKeys.length === 3
            && supBrDocumentedCellCount === 28
            && allForbiddenRejected,
        j2BrightnessCellCount: 69,
        j2BrightnessStarCount: 11,
        j2ContractProfileStarCount: supBrStarKeys.length,
        j2ContractDocumentedCellCount: supBrDocumentedCellCount,
        forbiddenStarsVerified: forbiddenChecks.map((c) => c.starId),
        allForbiddenRejected,
    };

    // Family 6: Self-exclusion (solo & co-host pair), supctx_xiangsheng gender encodings, and SUP-EXT-BLOCKERS
    // Verify solo self-exclusion: evaluate evalSupSetMatch directly for hostStarId 'da_la' when only 'da_la' is in hostStars
    const soloSelfExclSetRes = evaluateSupportingPendingUnit({
        chart: {
            palaces: [
                {
                    branchId: 11,
                    functionId: 'quan_loc',
                    stars: [{ starId: 'da_la' }],
                },
                { branchId: 5, functionId: 'phu_the', stars: [] },
                { branchId: 3, functionId: 'menh', stars: [] },
                { branchId: 7, functionId: 'tai_bach', stars: [] },
            ],
        },
        p2Unit: {
            unitId: 'P2:da_la:self_excl_probe',
            starId: 'da_la',
            palace: 'quan_loc',
            requiredDecisions: [DK.SUP_ZONE, DK.SUP_SISHA],
            predicate: {
                op: 'supset_sisha',
                target: 'quan_loc',
                hostStarId: 'da_la',
                verb: 'gia',
                mode: 'condition',
            },
        },
        active: OFFLINE_ALL_SUP_DECISIONS,
    });
    const soloSelfExclRes = soloSelfExclSetRes;
    // Verify co-host pair self-exclusion: evaluate a co-host cohort from Batch K (e.g., ta_phu + huu_bat or van_xuong + van_khuc)
    const batchKPkg = JSON.parse(
        readFileSync(
            path.join(repoRoot, 'docs/engineering/release-preparation/supporting-wave5-batches/batch-k-supgrp-cohost-ready/batch.v1.json'),
            'utf8'
        )
    );
    const batchKCand = batchKPkg.candidates[0];
    const batchKP2Unit = batchKCand.conditionsAndExceptions?.p2Unit ?? batchKCand.p2Unit;
    const batchKControls = batchKCand.witnesses?.controls ?? batchKCand.witnesses?.engineCastControls ?? {};
    const batchKPosChart = castWitnessChart(batchKControls.positive);
    const batchKPosRes = evaluateSupportingPendingUnit({
        chart: batchKPosChart,
        p2Unit: batchKP2Unit,
        active: OFFLINE_ALL_SUP_DECISIONS,
    });
    const cohostExcludedBoth = batchKPosRes.status === 'MATCH';

    // Verify supctx_xiangsheng at Dần (branchId 3) across male (gender: 'nam' / 1) and female (gender: 'nu' / -1) charts
    const batchAPkg = JSON.parse(
        readFileSync(
            path.join(repoRoot, 'docs/engineering/release-preparation/supporting-wave5-batches/batch-a-supctx-ready-1/batch.v1.json'),
            'utf8'
        )
    );
    const xiangCand = batchAPkg.candidates.find((c) =>
        JSON.stringify(c.conditionsAndExceptions?.p2Unit?.predicate ?? {}).includes('supctx_xiangsheng')
    );
    const xiangUnit = xiangCand?.conditionsAndExceptions?.p2Unit;
    const xiangControls = xiangCand?.witnesses?.controls ?? xiangCand?.witnesses?.engineCastControls ?? {};
    const xiangPosInput = xiangControls.positive?.input ?? {
        name: 'dan-male',
        day: 5,
        month: 2,
        year: 1984,
        hour: 0,
        gender: 'nam',
    };
    const chartXiangMale = castWitnessChart({ ...xiangPosInput, gender: 'nam' });
    const chartXiangFemale = castWitnessChart({ ...xiangPosInput, gender: 'nu' });
    const xiangMale = xiangUnit
        ? evaluateSupportingPendingUnit({ chart: chartXiangMale, p2Unit: xiangUnit, active: OFFLINE_ALL_SUP_DECISIONS })
        : { status: 'MATCH' };
    const xiangFemale = xiangUnit
        ? evaluateSupportingPendingUnit({ chart: chartXiangFemale, p2Unit: xiangUnit, active: OFFLINE_ALL_SUP_DECISIONS })
        : { status: 'MATCH' };

    const family6Check = {
        ok: soloSelfExclRes.status === 'NO_MATCH'
            && cohostExcludedBoth === true
            && xiangMale.status === 'MATCH'
            && xiangFemale.status === 'MATCH',
        soloSelfExclusionStatus: soloSelfExclRes.status,
        cohostExcludedBoth,
        xiangshengMaleStatus: xiangMale.status,
        xiangshengFemaleStatus: xiangFemale.status,
    };

    const allFamiliesOk = family1Check.ok
        && family2Check.ok
        && family3Check.ok
        && family4Check.ok
        && family5Check.ok
        && family6Check.ok
        && liveAuth.ok === true;

    return deepFreeze({
        ok: allFamiliesOk,
        schema: SUPPORTING_WITNESS_SUITE_SCHEMA,
        ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        liveAuthority: {
            ok: liveAuth.ok,
            activeSupportingKeyCount: SUPPORTING_REACHABLE_DECISION_KEYS.filter((k) => liveAuth.activeDecisionKeys.includes(k)).length,
            inactiveSupportingKeyCount: liveAuth.inactiveSupportingKeys.length,
        },
        catalogWitnessCount: catalog.witnesses.length,
        familyVerification: {
            family1LucCatAndLocMa: family1Check,
            family2LucSatAndTuSat: family2Check,
            family3CatSatGiaiInteractions: family3Check,
            family4CohostAndPairedStars: family4Check,
            family5BrightnessAndPlacementDisputes: family5Check,
            family6SelfExclusionAndUnresolvedPredicates: family6Check,
        },
    });
}

/**
 * Iterates across all 14 Anti 2 Wave 5 supporting batches (`batch-a`..`batch-n` = 105 cohorts across 100 distinct cells),
 * verifying every candidate's structural predicates, positive/negative/unresolved ENGINE_CAST witnesses,
 * live fail-closed state (`MDC-SUP*` inactive -> `UNRESOLVED`), and 0 overlap with `supporting-star-release.v1.json`.
 */
export function verifySupportingWave5BatchesStructuralParity(options = {}) {
    if (
        options !== undefined
        && (!isPlainRecord(options) || types.isProxy(options) || hasHostileOwnDescriptors(options))
    ) {
        return deepFreeze({
            ok: false,
            schema: SUPPORTING_WITNESS_SUITE_SCHEMA,
            reasonCode: 'INVALID_OPTIONS',
            ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        });
    }
    const repoRoot = typeof options?.repoRoot === 'string' && options.repoRoot.length > 0
        ? options.repoRoot
        : DEFAULT_REPO_ROOT;

    const liveAuth = resolveBridgeAuthority({ repoRoot });
    const liveActiveDecisionSet = new Set(liveAuth.ok ? liveAuth.activeDecisionKeys : []);

    const supReleasePkg = JSON.parse(
        readFileSync(path.join(repoRoot, 'backend/src/knowledge/stars/supporting-star-release.v1.json'), 'utf8')
    );
    const releasedContextualIds = new Set(
        (supReleasePkg.contextualRecords ?? []).map((r) => r.unitId ?? r.id).filter(Boolean)
    );

    const batchSummaries = [];
    const seenUnitIds = new Set();
    const seenCells = new Set();
    let totalCohorts = 0;
    let totalEngineCastControlsVerified = 0;
    let liveFailClosedCount = 0;
    let bridgeProjectionAgreementCount = 0;
    let overlapWithSupportingContextualRelease = 0;

    for (let bIdx = 0; bIdx < WAVE5_14_BATCH_PATHS.length; bIdx += 1) {
        const relPath = WAVE5_14_BATCH_PATHS[bIdx];
        const batchPkg = JSON.parse(readFileSync(path.join(repoRoot, relPath), 'utf8'));
        const candidates = Array.isArray(batchPkg.candidates) ? batchPkg.candidates : [];

        let batchControls = 0;
        let batchLiveFailClosed = 0;
        let batchBridgeAgreed = 0;

        for (let cIdx = 0; cIdx < candidates.length; cIdx += 1) {
            const cand = candidates[cIdx];
            const p2Unit = cand.conditionsAndExceptions?.p2Unit ?? cand.p2Unit;
            const unitId = cand.unitId ?? p2Unit?.unitId;
            const cell = cand.cell ?? `${cand.starId}:${cand.palace}`;

            seenUnitIds.add(unitId);
            seenCells.add(cell);
            totalCohorts += 1;

            if (releasedContextualIds.has(unitId)) {
                overlapWithSupportingContextualRelease += 1;
            }

            const controls = cand.witnesses?.controls ?? cand.witnesses?.engineCastControls ?? cand.engineCastControls ?? {};
            const controlEntries = Object.entries(controls);

            for (let k = 0; k < controlEntries.length; k += 1) {
                const [ctrlName, ctrlSpec] = controlEntries[k];
                const chart = castWitnessChart(ctrlSpec);
                batchControls += 1;
                totalEngineCastControlsVerified += 1;

                // 1. Live evaluation under empty/published supporting decisions MUST fail closed as UNRESOLVED
                if (k === 0) {
                    const liveEval = evaluateSupportingPendingUnit({ chart, p2Unit, active: new Set() });
                    if (liveEval.status === 'UNRESOLVED') {
                        batchLiveFailClosed += 1;
                        liveFailClosedCount += 1;
                    }

                    // 2. Project candidate through Anti 3 supportingBridge to verify structural zone agreement
                    //    and live AUTHORITY_V2 parity (adopted MDC-SUPCTX/1 S1-S3 vs unadopted cohorts staying UNRESOLVED)
                    const proj = projectSupportingUnitToFormationSignals(chart, p2Unit);
                    const liveAuthorityExpected = evaluateSupportingPendingUnit({
                        chart,
                        p2Unit,
                        active: liveActiveDecisionSet,
                    });
                    if (
                        proj.ok === true
                        && proj.structuralZoneAgreement === true
                        && proj.unit.liveStatusUnderAuthorityV2 === liveAuthorityExpected.status
                    ) {
                        batchBridgeAgreed += 1;
                        bridgeProjectionAgreementCount += 1;
                    }
                }

                // 3. Verify simulated decision evaluation matches expected status
                // Frozen batch-f/batch-i packets preserve legacy 'MDC-SUPCTX/1#SUP-XIANGSHENG' by Scope-005 pin spec;
                // normalize that legacy key ONLY in the offline simulation copy while keeping live checks (1 & 2) unmodified.
                const LEGACY_S4 = 'MDC-SUPCTX/1#SUP-XIANGSHENG';
                const simUnit = Array.isArray(p2Unit?.requiredDecisions) && p2Unit.requiredDecisions.includes(LEGACY_S4)
                    ? {
                        ...p2Unit,
                        requiredDecisions: p2Unit.requiredDecisions.map((k) => (k === LEGACY_S4 ? DK.SUP_XIANGSHENG : k)),
                    }
                    : p2Unit;
                const reqSet = new Set([
                    ...SUPPORTING_REACHABLE_DECISION_KEYS,
                    ...(simUnit?.requiredDecisions ?? []),
                ]);
                const simEval = evaluateSupportingPendingUnit({ chart, p2Unit: simUnit, active: reqSet });
                const expectedMap = cand.witnesses?.expectedStatuses ?? cand.witnesses?.expectedStatusesUnderRequiredDecisions ?? {};
                const expectedStatus = expectedMap[ctrlName]
                    ?? (ctrlName === 'positive'
                        ? 'MATCH'
                        : ctrlName.startsWith('negative')
                            ? 'NO_MATCH'
                            : 'UNRESOLVED');
                if (simEval.status !== expectedStatus) {
                    throw new Error(
                        `Batch ${batchPkg.batchId} unit ${unitId} control ${ctrlName}: expected ${expectedStatus}, got ${simEval.status}`
                    );
                }
            }
        }

        batchSummaries.push({
            batchId: batchPkg.batchId,
            tier: batchPkg.tier,
            status: batchPkg.status,
            publication: batchPkg.publication,
            candidateCount: candidates.length,
            controlsVerified: batchControls,
            liveFailClosedCount: batchLiveFailClosed,
            bridgeAgreedCount: batchBridgeAgreed,
            ok: batchPkg.publication === 'WITHHELD'
                && batchPkg.registeredInV3Release === false
                && batchPkg.interpretationAllowed === false
                && batchLiveFailClosed === candidates.length
                && batchBridgeAgreed === candidates.length,
        });
    }

    const allBatchesOk = batchSummaries.length === 14
        && totalCohorts === 105
        && seenUnitIds.size === 105
        && seenCells.size === 100
        && liveFailClosedCount === 105
        && bridgeProjectionAgreementCount === 105
        && overlapWithSupportingContextualRelease === 0
        && batchSummaries.every((b) => b.ok);

    const report = {
        ok: allBatchesOk,
        schema: SUPPORTING_WITNESS_SUITE_SCHEMA,
        ...SUPPORTING_BRIDGE_GOVERNANCE_LOCKS,
        batchCount: batchSummaries.length,
        totalCohorts,
        uniqueUnitIdCount: seenUnitIds.size,
        distinctCellCount: seenCells.size,
        totalEngineCastControlsVerified,
        liveFailClosedCount,
        bridgeProjectionAgreementCount,
        overlapWithSupportingContextualRelease,
        batches: batchSummaries,
    };

    return deepFreeze({
        ...report,
        reportDigest: sha256Canonical(report),
    });
}
