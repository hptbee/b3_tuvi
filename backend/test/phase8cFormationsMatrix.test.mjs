// Wave 8C (P8C-01..P8C-05) Comprehensive Formations & Interactions Verification Matrix:
// - P8C-01: historical registry + exact accepted additions (30/30 live) 4-stage inventory (source span, detector digest,
//   non-null publicFormationLifecycleFor, release/ledger status, tai_loc_giap_ma:1 hold,
//   and non-breaking Scope-007 W3-DISP-22-DINGGUI_08_V2 readiness resolution).
// - P8C-02 & P8C-03: live ENGINE_CAST positive, single-condition near-miss, and unknown-operand
//   fail-closed witnesses for all 11 Wave-12 formations (markersKnown: false for SP-01,
//   disputed D-3 stems for S6-D3-NATAL, uncertain calendar across all 22 units, quarantined
//   profile isolation for W3-DISP-20-PATTERNS_21 & W3-DISP-21-PATTERNS_27).
// - P8C-04: order-permutation invariance on analyzeFormationSet and evaluateChartFormationLifecycles,
//   deduplication without hiding contrary readings, zero numeric scoring / silent winner.
// - P8C-05: live HTTP public boundary checks (P3 positives/negatives + lifecycle DTO, legacy
//   /api/combinations redaction, zero private fields/Han, chart-route formations withheld).
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { b3LunarYearUncertainDates } from '../src/calendar/b3Calendar.js';
import { createApp } from '../src/app.js';
import { normalizedChartOf } from '../src/routes/contextualRoutes.js';
import { V3_LIBRARY, deriveV3Release, readV3Inputs } from '../scripts/buildV3Release.mjs';
import {
    P3_FORMATION_PEER_STARS,
    P3_FORMATION_UNIT_IDS,
    PRIVATE_PUBLIC_TEXT,
    tokenOf,
} from '../src/knowledge/v3Release/v3Content.js';
import { V3_P3_FORMATION_REGISTRATIONS } from '../src/knowledge/v3Release/v3Inputs.js';
import { createPublishedP2Executor, canonicalDefDigest } from '../src/knowledge/v3Release/v3Execution.js';
import { defaultV3Release, loadPublishedDomainAuthority } from '../src/knowledge/v3Release/v3Runtime.js';
import { TRUSTED_FORMATION_DEFINITIONS } from '../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_DEFINITIONS_W1_PURE_7 } from '../src/knowledge/semantics/formationsV3/catalogW1.js';
import {
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    FORMATION_DEFINITIONS_SCOPE007_MING_W1,
    FORMATION_DEFINITIONS_W1_EXT_33,
    evaluateW1ExtFormation,
} from '../src/knowledge/semantics/formationsV3/catalogW1Ext.js';
import { prepareFormationChart } from '../src/knowledge/semantics/formationsV3/chartFacts.js';
import {
    FORMATION_LIFECYCLE_METADATA_23,
    FORMATION_LIFECYCLE_METADATA_PHASE5C_12,
    FORMATION_LIFECYCLE_METADATA_W12_7,
    FORMATION_LIFECYCLE_METADATA_W1_7,
    getFormationLifecycleMetadataByDefinitionId,
    publicFormationLifecycleFor,
} from '../src/knowledge/semantics/formationsV3/formationLifecycleMetadata.js';
import { M, N } from '../src/knowledge/semantics/formationsV3/status.js';
import {
    computeCanonicalLifecycleState,
    evaluateChartFormationLifecycles,
    evaluateDynamicFormationLifecycle,
} from '../src/knowledge/semantics/formationsV3/lifecycleEngine.js';
import {
    FORMATION_READINESS_ROSTER,
    SCOPE007_ADDITIVE_ROSTER,
    evaluateScope006FormationReadiness,
    resolveScope006OrScope007Definition,
    validateScope006FourAxisLifecycleDto,
    verifyCandidatePackageStructuralPinning,
} from '../src/knowledge/semantics/formationsV3/scope006FormationReadiness.js';
import { analyzeFormationSet } from '../src/knowledge/semantics/formationsV3/structure.js';
import legacyCatalog from '../src/data/combinations.json' with { type: 'json' };
import { normalizeV3PublicInterpretations } from '../../frontend/src/tuvi/v3PublicInterpretations.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const HAN_RE = /\p{Script=Han}/u;
const RAW_INTERNAL_ID_RE = /\b(?:MDC-|FD-V|FD-P3|W3-PURE|W3-GATED|W3-DISP|W3-W1|RF-P1|D2P-3|Q-19\.5|combo_\d|dingpin-|dinggui-|dingfu-|patterns-)\b/u;

const liveCap = loadPublishedDomainAuthority(ROOT);
const liveExec = createPublishedP2Executor(ROOT, { capability: liveCap });
const chartOf = (b) => normalizedChartOf({ ...b, name: '' });

const ALL_DEFS_BY_ID = new Map(
    [
        ...TRUSTED_FORMATION_DEFINITIONS,
        ...FORMATION_DEFINITIONS_W1_PURE_7,
        ...FORMATION_DEFINITIONS_W1_EXT_33,
        ...FORMATION_DEFINITIONS_PHASE5B_MING_W1,
        ...FORMATION_DEFINITIONS_SCOPE007_MING_W1,
    ].map((d) => [d.definitionId, d]),
);

const EXPECTED_PUBLIC_LIFECYCLE_CLEAN = Object.freeze({
    thanhCach: 'SOURCE_BACKED',
    phaCach: 'UNRESOLVED',
    bienCach: 'UNRESOLVED',
    cuuGiai: 'UNRESOLVED',
});

const NEWLY_WIRED_W12_7_DEF_IDS = Object.freeze([
    'W3-GATED-09-DINGPIN-08',
    'W3-DISP-20-PATTERNS_21',
    'W3-GATED-05-DINGGUI-22',
    'W3-GATED-06-DINGPIN-01',
    'W3-GATED-07-DINGPIN-05',
    'W3-GATED-08-DINGPIN-06',
    'W3-DISP-22-DINGGUI_08_V2',
]);

// All 11 Wave-12 registered formations with live ENGINE_CAST positive & single-condition near-miss witnesses
const WAVE12_WITNESS_SPECS = Object.freeze([
    {
        unitId: 'P3:formation:luong_trung_hoa_cai:1',
        definitionId: 'W3-GATED-09-DINGPIN-08',
        formationId: 'dingpin-08',
        publicFormationId: 'luong-trung-hoa-cai',
        palaceId: 'menh',
        positive: { day: 5, month: 1, year: 1974, hour: 2, gender: 1 },
        positiveStar: 'loc_ton',
        nearMiss: { day: 26, month: 2, year: 1970, hour: 12, gender: 1 },
        nearMissStar: 'loc_ton',
        nearMissReason: 'loc_ton + hoa_loc in menh, missing ONLY dia_khong/dia_kiep',
    },
    {
        unitId: 'P3:formation:de_ngo_hung_do:1',
        definitionId: 'W3-GATED-02-COMBO_44',
        formationId: 'combo_44',
        publicFormationId: 'de-ngo-hung-do',
        palaceId: 'menh',
        positive: { day: 20, month: 6, year: 1972, hour: 0, gender: 1 },
        positiveStar: 'tu_vi',
        nearMiss: { day: 5, month: 1, year: 1970, hour: 8, gender: 1 },
        nearMissStar: 'tu_vi',
        nearMissReason: 'tu_vi in menh, missing ONLY hoa_quyen/hoa_loc on tu_vi',
    },
    {
        unitId: 'P3:formation:nhat_nguyet_tat_ach:1',
        definitionId: 'W3-GATED-03-COMBO_45',
        formationId: 'combo_45',
        publicFormationId: 'nhat-nguyet-tat-ach',
        palaceId: 'tat_ach',
        positive: { day: 5, month: 1, year: 1970, hour: 20, gender: 1 },
        positiveStar: 'thai_am',
        nearMiss: { day: 5, month: 1, year: 1970, hour: 4, gender: 1 },
        nearMissStar: 'thai_duong',
        nearMissReason: 'thai_duong in tat_ach, missing ONLY tuan/triet/dia_khong',
    },
    {
        unitId: 'P3:formation:khoi_viet_giap_menh:1',
        definitionId: 'W3-DISP-20-PATTERNS_21',
        formationId: 'patterns-21',
        publicFormationId: 'khoi-viet-giap-menh',
        palaceId: 'menh',
        positive: { day: 20, month: 2, year: 1972, hour: 20, gender: 1 },
        positiveStar: 'tham_lang',
        nearMiss: { day: 5, month: 1, year: 1970, hour: 2, gender: 1 },
        nearMissStar: 'thien_khoi',
        nearMissReason: 'thien_khoi flanks menh on one side only, missing ONLY thien_viet on opposite flank',
    },
    {
        unitId: 'P3:formation:hoa_linh_giap_menh:1',
        definitionId: 'W3-DISP-21-PATTERNS_27',
        formationId: 'patterns-27',
        publicFormationId: 'hoa-linh-giap-menh',
        palaceId: 'menh',
        positive: { day: 12, month: 2, year: 1970, hour: 0, gender: 1 },
        positiveStar: 'pha_quan',
        nearMiss: { day: 12, month: 2, year: 1970, hour: 2, gender: 1 },
        nearMissStar: 'hoa_tinh',
        nearMissReason: 'both hoa_tinh and linh_tinh sit on the SAME flank instead of split across opposite flanks',
    },
    {
        unitId: 'P3:formation:quyen_loc_sinh_phung:1',
        definitionId: 'W3-GATED-05-DINGGUI-22',
        formationId: 'dinggui-22',
        publicFormationId: 'quyen-loc-sinh-phung',
        palaceId: 'menh',
        positive: { day: 15, month: 9, year: 1967, hour: 18, gender: 1 },
        positiveStar: 'hoa_quyen',
        nearMiss: { day: 15, month: 2, year: 1985, hour: 8, gender: 1 },
        nearMissStar: 'hoa_quyen',
        nearMissReason: 'hoa_quyen + hoa_loc both in menh, failing ONLY J2 M/V brightness (thien_co is Loi ich)',
    },
    {
        unitId: 'P3:formation:sinh_bat_phung_thoi:1',
        definitionId: 'W3-GATED-06-DINGPIN-01',
        formationId: 'dingpin-01',
        publicFormationId: 'sinh-bat-phung-thoi',
        palaceId: 'menh',
        positive: { day: 20, month: 1, year: 1970, hour: 20, gender: 1 },
        positiveStar: 'liem_trinh',
        nearMiss: { day: 5, month: 1, year: 1970, hour: 14, gender: 1 },
        nearMissStar: 'liem_trinh',
        nearMissReason: 'liem_trinh in menh, missing ONLY tuan/triet/dia_khong',
    },
    {
        unitId: 'P3:formation:tai_du_tu_cuu:1',
        definitionId: 'W3-GATED-07-DINGPIN-05',
        formationId: 'dingpin-05',
        publicFormationId: 'tai-du-tu-cuu',
        palaceId: 'menh',
        positive: { day: 5, month: 3, year: 1970, hour: 4, gender: 1 },
        positiveStar: 'liem_trinh',
        nearMiss: { day: 12, month: 1, year: 1970, hour: 10, gender: 1 },
        nearMissStar: 'vu_khuc',
        nearMissReason: 'vu_khuc in menh, missing ONLY liem_trinh in than',
    },
    {
        unitId: 'P3:formation:nhat_sinh_co_ban:1',
        definitionId: 'W3-GATED-08-DINGPIN-06',
        formationId: 'dingpin-06',
        publicFormationId: 'nhat-sinh-co-ban',
        palaceId: 'menh',
        positive: { day: 26, month: 8, year: 1964, hour: 21, gender: 1 },
        positiveStar: 'pha_quan',
        nearMiss: { day: 15, month: 12, year: 1977, hour: 20, gender: 1 },
        nearMissStar: 'pha_quan',
        nearMissReason: 'pha_quan in menh@Dan, failing ONLY J2 Ham brightness (J2 Dac dia vs T1 H)',
    },
    {
        unitId: 'P3:formation:khong_kiep_giap_menh:1',
        definitionId: 'W3-W1-COMBO_57',
        formationId: 'combo_57',
        publicFormationId: 'khong-kiep-giap-menh',
        palaceId: 'menh',
        positive: { day: 19, month: 10, year: 1971, hour: 10, gender: 1 },
        positiveStar: 'hoa_ky',
        nearMiss: { day: 1, month: 1, year: 1970, hour: 2, gender: 1 },
        nearMissStar: 'dia_khong',
        nearMissReason: 'dia_khong + dia_kiep split-flank menh, missing ONLY hoa_ky in menh',
    },
    {
        unitId: 'P3:formation:loc_ma_boi_an:1',
        definitionId: 'W3-DISP-22-DINGGUI_08_V2',
        formationId: 'dinggui-08',
        publicFormationId: 'loc-ma-boi-an',
        palaceId: 'menh',
        positive: { day: 5, month: 6, year: 1993, hour: 12, gender: 1 },
        positiveStar: 'thien_ma',
        nearMiss: { day: 4, month: 11, year: 1961, hour: 22, gender: 1 },
        nearMissStar: 'thien_ma',
        nearMissReason: 'thien_ma + thien_tuong in menh, loc_ton at CCW (-1) instead of CW (+1)',
    },
]);

// Freeze the exact ordered registry from the Phase 10E/10F (6b8387a0)
// inventory: 29 registered, 28 released, one held. Phase 12C f87d22b4
// independently approved exactly one additional unit, not a new lifecycle
// definition or a rewrite of the historical Scope-006 readiness roster.
const P8C_HISTORICAL_FORMATION_IDS = Object.freeze([
    'P3:formation:phiem_thuy_dao_hoa:1',
    'P3:formation:cu_nhat_dong_cung:1',
    'P3:formation:tham_vu_dong_hanh:1',
    'P3:formation:nhat_le_trung_thien:1',
    'P3:formation:phu_bat_giap_menh:1',
    'P3:formation:xuong_khuc_giap_menh:1',
    'P3:formation:nguyet_sinh_thuong_hai:1',
    'P3:formation:phu_bat_cung_chu:1',
    'P3:formation:vu_khuc_thu_vien:1',
    'P3:formation:tai_loc_giap_ma:1',
    'P3:formation:nhat_nguyet_chieu_bich:1',
    'P3:formation:luong_trung_hoa_cai:1',
    'P3:formation:de_ngo_hung_do:1',
    'P3:formation:nhat_nguyet_tat_ach:1',
    'P3:formation:khoi_viet_giap_menh:1',
    'P3:formation:hoa_linh_giap_menh:1',
    'P3:formation:quyen_loc_sinh_phung:1',
    'P3:formation:sinh_bat_phung_thoi:1',
    'P3:formation:tai_du_tu_cuu:1',
    'P3:formation:nhat_sinh_co_ban:1',
    'P3:formation:khong_kiep_giap_menh:1',
    'P3:formation:loc_ma_boi_an:1',
    'P3:formation:ta_huu_dong_cung:1',
    'P3:formation:am_loc:1',
    'P3:formation:minh_chau_xuat_hai:1',
    'P3:formation:nguyet_lang_thien_mon:1',
    'P3:formation:nhat_nguyet_tat_ach_menh:1',
    'P3:formation:minh_chau_xuat_hai_quan_loc:1',
    'P3:formation:nguyet_lang_thien_mon_quan_loc:1',
]);
const PHASE12C_FORMATION_ID = 'P3:formation:kinh_da_giap_menh:1';
test('P8C-01: historical 29 + exact Phase12C addition (30/30 registered) map cleanly across source span, detector digest, presentation lifecycle metadata, and release/ledger status (tai_loc_giap_ma:1 held)', () => {
    assert.ok(liveCap, 'live Scope-005/006/007 authority must load');
    const expectedRegistry = [...P8C_HISTORICAL_FORMATION_IDS, PHASE12C_FORMATION_ID];
    assert.equal(P8C_HISTORICAL_FORMATION_IDS.length, 29);
    assert.equal(P3_FORMATION_UNIT_IDS.length, 30);
    assert.equal(V3_P3_FORMATION_REGISTRATIONS.length, 30);
    assert.deepEqual(P3_FORMATION_UNIT_IDS, expectedRegistry);
    assert.deepEqual(V3_P3_FORMATION_REGISTRATIONS.map(pin => pin.unitId), expectedRegistry);
    assert.equal(FORMATION_LIFECYCLE_METADATA_23.length, 23);
    assert.equal(FORMATION_LIFECYCLE_METADATA_W1_7.length, 7);
    assert.equal(FORMATION_LIFECYCLE_METADATA_PHASE5C_12.length, 12);
    assert.equal(FORMATION_LIFECYCLE_METADATA_W12_7.length, 7);

    const inputs = readV3Inputs(V3_LIBRARY, ROOT);
    assert.equal(inputs.revisionProblem, null);
    const { artifact, evaluation } = deriveV3Release(inputs);
    const ledger = JSON.parse(inputs.aiLedger);

    const releasedIds = [], withheldIds = [];

    for (const pin of V3_P3_FORMATION_REGISTRATIONS) {
        if (pin.unitId === PHASE12C_FORMATION_ID) {
            assert.deepEqual({
                cohort: pin.cohort, cohortSha256: pin.cohortSha256, candidateId: pin.candidateId,
                definitionId: pin.definitionId, formationId: pin.formationId, definitionDigestV1: pin.definitionDigestV1,
                primarySourceId: pin.primarySourceId, passageDigest: pin.passageDigest,
                comparativeWitnessIds: pin.comparativeWitnessIds, forbiddenSourceIds: pin.forbiddenSourceIds,
                requiredDecisions: pin.requiredDecisions,
            }, {
                cohort: 'docs/engineering/release-preparation/p3-formations-w12/kinh-da-giap-menh/candidate.authored.json',
                cohortSha256: 'd1fedb9ea8604d6fdcc348387616ea33c413b33c78f5d0568693b099f45ac22e',
                candidateId: 'W4-W1-combo_58',
                definitionId: 'W3-W1-COMBO_58',
                formationId: 'combo_58',
                definitionDigestV1: 'fcdcabad9fd33a0fbd89d8e90dc1ee22c929fff001ec6e39417e4bb05dd78a5a',
                primarySourceId: 'W1-SHISI-B-26-30',
                passageDigest: 'f89951e7c107142f30daa6778836b2c64da6bdfeb3ba5e977234c8c380f94bad',
                comparativeWitnessIds: ['COMP-W1-TONGYUAN-E-138'],
                forbiddenSourceIds: [],
                requiredDecisions: [
                    'MDC-D2/1#D2-DIGEST', 'MDC-D2/1#D2-STRUCT', 'MDC-D2/1#D2-UNIT',
                    'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE', 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
                    'MDC-SCOPE006-FORM/2#S6-D1-MENH', 'MDC-SCOPE006-FORM/2#S6-D3-NATAL', 'MDC-D3/1#L-10',
                ],
            });
        }
        // Stage 1: Source span verification on disk
        const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, pin.cohort), 'utf8').replaceAll('\r\n', '\n'));
        const src = pkg.sources.find((s) => s.id === pin.primarySourceId);
        assert.ok(src, `missing primary source ${pin.primarySourceId} for ${pin.unitId}`);
        if (pin.unitId === PHASE12C_FORMATION_ID) {
            assert.deepEqual([src.path, src.startLine, src.endLine, src.hashMethod, src.fullFileSha256], [
                'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt', 26, 30,
                'LF_SPAN_NO_TERMINAL_LF', '5de1f92f894955a62680ccd6622f89ce5de7c881e8fb5250541a088542d486da',
            ]);
        }
        const fullLf = fs.readFileSync(path.join(ROOT, src.path), 'utf8').replaceAll('\r\n', '\n');
        if (src.hashMethod === 'LF_SPAN_NO_TERMINAL_LF') {
            assert.equal(crypto.createHash('sha256').update(fullLf, 'utf8').digest('hex'), src.fullFileSha256, pin.unitId);
            const slice = fullLf.split('\n').slice(src.startLine - 1, src.endLine).join('\n');
            assert.equal(slice, src.original, pin.unitId);
            assert.equal(crypto.createHash('sha256').update(slice, 'utf8').digest('hex'), pin.passageDigest, pin.unitId);
        } else {
            assert.equal(crypto.createHash('sha256').update(fullLf.trim(), 'utf8').digest('hex'), pin.passageDigest, pin.unitId);
        }

        // Stage 2: Detector definition & canonical digest pin
        const def = ALL_DEFS_BY_ID.get(pin.definitionId);
        assert.ok(def, `missing detector definition ${pin.definitionId} for ${pin.unitId}`);
        assert.equal(def.formationId, pin.formationId, pin.unitId);
        assert.equal(canonicalDefDigest(def), pin.definitionDigestV1, `digest mismatch for ${pin.definitionId}`);

        // Stage 3: Presentation lifecycle metadata (every registered unit, valid 4-axis DTO)
        const meta = getFormationLifecycleMetadataByDefinitionId(pin.definitionId);
        assert.ok(meta, `missing lifecycle metadata for ${pin.definitionId}`);
        if (pin.unitId === PHASE12C_FORMATION_ID) {
            assert.equal(meta.definitionId, 'W3-W1-COMBO_58');
            assert.equal(meta.historicalDefinitionId, 'FD-P58');
            const historicalMeta = getFormationLifecycleMetadataByDefinitionId('FD-P58');
            assert.notEqual(historicalMeta, meta);
            assert.equal(historicalMeta.definitionId, 'FD-P58');
            assert.equal(historicalMeta.evidenceHoldReason, 'UNSOURCED_PEER_NO_PRIMARY_SPAN');
            assert.deepEqual(historicalMeta.sources, []);
            assert.deepEqual(publicFormationLifecycleFor('FD-P58'), {
                thanhCach: 'UNRESOLVED', phaCach: 'UNRESOLVED',
                bienCach: 'UNRESOLVED', cuuGiai: 'UNRESOLVED',
            });
            assert.equal(meta.thanhCach.status, 'SOURCE_BACKED_PRIMARY_SPAN');
            assert.equal(meta.phaCach.status, 'NOT_APPLICABLE_BASE_ADVERSE_FORMATION');
            assert.equal(meta.bienCach.status, 'SOURCE_SUPPORTED_KY_AGGRAVATION_D3_GATED');
            assert.equal(meta.cuuGiai.status, 'SOURCE_SUPPORTED_QUALIFIER_HELD_OPEN_CAT_TINH');
        }
        const pubLc = publicFormationLifecycleFor(pin.definitionId);
        const expectedPubLc = (pin.definitionId === 'FD-P3-06' || pin.definitionId === 'FD-04')
            ? { ...EXPECTED_PUBLIC_LIFECYCLE_CLEAN, phaCach: 'QUALIFIER_HELD' }
            : EXPECTED_PUBLIC_LIFECYCLE_CLEAN;
        assert.deepEqual(pubLc, expectedPubLc, `unexpected publicLifecycle for ${pin.definitionId}`);
        const dtoCheck = validateScope006FourAxisLifecycleDto({
            ...pubLc,
            witnessIds: [`P8C:${pin.definitionId}`],
            sourceAttribution: 'Tử Vi Đẩu Số Toàn Thư / Tân Biên',
            winner: null,
            netting: false,
            scoring: 'NONE',
            publication: 'WITHHELD',
        });
        assert.equal(dtoCheck.ok, true, `SC05 lifecycle DTO invalid for ${pin.definitionId}`);

        // Stage 4: Release & ledger reconciliation
        const token = tokenOf(pin.unitId);
        const ev = evaluation.records.find((r) => r.starId === token);
        const art = artifact.candidates.find((c) => c.candidateId === token);
        const ldg = ledger.entries.find((e) => e.starId === token);
        assert.ok(ev && art, `missing evaluation/artifact for ${pin.unitId}`);
        assert.equal(ev.checks.integrity, true, pin.unitId);

        if (pin.unitId === 'P3:formation:tai_loc_giap_ma:1') {
            assert.equal(ev.eligible, false);
            assert.deepEqual(ev.reasons, ['AI_NO_DECISION']);
            assert.equal(art.publication, 'withheld');
            assert.deepEqual(ldg?.aiVerification ?? [], []);
            withheldIds.push(pin.unitId);
        } else {
            assert.equal(ev.eligible, true, `${pin.unitId} should be released`);
            assert.deepEqual(ev.reasons, []);
            assert.equal(art.publication, 'released');
            assert.ok(ldg?.aiVerification?.some((v) => v.decision === 'approved'), `missing ledger approval for ${pin.unitId}`);
            if (pin.unitId === PHASE12C_FORMATION_ID) {
                const digest = '5dca0366fc17ab32414b1c025885d26994aa4a0525dd0f224a0806a92ba4cef0';
                const committed = JSON.parse(fs.readFileSync(path.join(ROOT, 'backend/src/knowledge/v3Release/v3-release.v1.json'), 'utf8'))
                    .candidates.find(c => c.candidateId === token);
                assert.equal(committed.publication, 'released');
                assert.equal(committed.contentDigest, digest);
                assert.equal(art.contentDigest, digest);
                assert.equal(ldg.contentDigest, digest);
                const review = ldg.aiVerification.at(-1);
                assert.equal(review.decision, 'approved');
                assert.equal(review.reviewedDigest, digest);
                assert.equal(review.reportSha256, 'f5040ffa0f1043e9ed78f26bdad74d5ab5429c6834e36dfa941822df78c814b9');
                const report = fs.readFileSync(path.join(ROOT, review.reportPath), 'utf8').replaceAll('\r\n', '\n');
                assert.equal(crypto.createHash('sha256').update(report, 'utf8').digest('hex'), review.reportSha256);
            }
            releasedIds.push(pin.unitId);
        }
    }

    const held = 'P3:formation:tai_loc_giap_ma:1';
    assert.deepEqual(withheldIds, [held]);
    assert.equal(releasedIds.length, 29);
    assert.deepEqual(releasedIds.filter(id => id !== PHASE12C_FORMATION_ID), P8C_HISTORICAL_FORMATION_IDS.filter(id => id !== held));
    assert.deepEqual(releasedIds, expectedRegistry.filter(id => id !== held));

    // Verify all 7 newly wired W12 metadata entries carry governance locks & exact disk passage digests
    assert.deepEqual(FORMATION_LIFECYCLE_METADATA_W12_7.map((e) => e.definitionId), [...NEWLY_WIRED_W12_7_DEF_IDS]);
    for (const entry of FORMATION_LIFECYCLE_METADATA_W12_7) {
        const regPin = V3_P3_FORMATION_REGISTRATIONS.find((p) => p.definitionId === entry.definitionId);
        assert.ok(regPin, `Expected registration pin for ${entry.definitionId}`);
        assert.equal(entry.passageDigest, regPin.passageDigest);
        assert.equal(Object.isFrozen(entry), true);
        assert.equal(entry.netting, false);
        assert.equal(entry.scoring, 'NONE');
        assert.equal(entry.winner, null);
        assert.equal(entry.publication, 'WITHHELD');
        assert.equal(entry.interpretationAllowed, false);
        assert.equal(entry.phaCach.status, 'UNRESOLVED_NO_PRIMARY_CLAUSE');
        assert.equal(entry.bienCach.status, 'UNRESOLVED_NO_PRIMARY_CLAUSE');
        assert.equal(entry.cuuGiai.status, 'UNRESOLVED_NO_PRIMARY_CLAUSE');
    }

    // Non-breaking Scope-007 W3-DISP-22-DINGGUI_08_V2 readiness resolution preserves historical W3-DISP-22-DINGGUI_08
    assert.equal(FORMATION_READINESS_ROSTER.length, 29);
    assert.equal(SCOPE007_ADDITIVE_ROSTER.length, 1);
    assert.equal(resolveScope006OrScope007Definition('dinggui-08')?.definitionId, 'W3-DISP-22-DINGGUI_08');
    assert.equal(resolveScope006OrScope007Definition('W3-DISP-22-DINGGUI_08')?.definitionId, 'W3-DISP-22-DINGGUI_08');
    assert.equal(resolveScope006OrScope007Definition('W3-DISP-22-DINGGUI_08_V2')?.definitionId, 'W3-DISP-22-DINGGUI_08_V2');
    assert.equal(publicFormationLifecycleFor('W3-DISP-22-DINGGUI_08'), null, 'historical W3-DISP-22-DINGGUI_08 remains separate from additive V2');
    assert.deepEqual(publicFormationLifecycleFor('W3-DISP-22-DINGGUI_08_V2'), EXPECTED_PUBLIC_LIFECYCLE_CLEAN);

    const cw62Chart = chartOf({ year: 1960, month: 1, day: 4, hour: 16, gender: 1 });
    const histReadiness = evaluateScope006FormationReadiness('dinggui-08', cw62Chart);
    const v2ReadinessClosed = evaluateScope006FormationReadiness('W3-DISP-22-DINGGUI_08_V2', cw62Chart);
    const v2ReadinessSim = evaluateScope006FormationReadiness('W3-DISP-22-DINGGUI_08_V2', cw62Chart, {
        simulatedScope006Gates: { ext07Direction: true, d2p8CompleteEvidence: true, d2p3AllowedReadings: true, d2Struct: true },
    });
    assert.equal(histReadiness.definitionId, 'W3-DISP-22-DINGGUI_08');
    assert.equal(v2ReadinessClosed.ok, true);
    assert.equal(v2ReadinessClosed.definitionId, 'W3-DISP-22-DINGGUI_08_V2');
    assert.equal(v2ReadinessClosed.publication, 'WITHHELD');
    assert.equal(v2ReadinessSim.ok, true);
    assert.equal(v2ReadinessSim.structuralStatus, 'APPLIES');
    assert.equal(v2ReadinessSim.publication, 'WITHHELD');

    const w12LocMaPkg = JSON.parse(
        fs.readFileSync(path.join(ROOT, 'docs/engineering/release-preparation/p3-formations-w12/loc-ma-boi-an/candidate.authored.json'), 'utf8'),
    );
    const pinRes = verifyCandidatePackageStructuralPinning(w12LocMaPkg);
    assert.equal(pinRes.ok, true, `W3-DISP-22-DINGGUI_08_V2 pinning failed: ${JSON.stringify(pinRes.reasonCodes)}`);
    assert.equal(pinRes.definitionId, 'W3-DISP-22-DINGGUI_08_V2');
});

test('P8C-02 & P8C-03: live positive, single-condition near-miss, unknown-operand fail-closed, and quarantined-profile isolation across all 11 Wave-12 formations + uncertain calendar across all 22', () => {
    assert.equal(defaultV3Release.warm(), true);

    // 1. Live positive + single-condition near-miss for all 11 Wave-12 formations
    for (const spec of WAVE12_WITNESS_SPECS) {
        const posExec = liveExec(chartOf(spec.positive), spec.unitId, 'COMPUTED', { underDecision: true });
        assert.equal(posExec?.result, 'APPLIES_UNDER_CONVENTION', `${spec.unitId} POS must apply`);
        assert.deepEqual(
            posExec?.formationAttachment?.lifecycle,
            EXPECTED_PUBLIC_LIFECYCLE_CLEAN,
            `${spec.unitId} POS must attach non-null 4-axis lifecycle`,
        );

        const pubPos = defaultV3Release.interpret(spec.positive, { starId: spec.positiveStar, palaceId: spec.palaceId });
        assert.equal(pubPos.availability, 'released', `${spec.unitId} POS must release on ${spec.positiveStar}/${spec.palaceId}`);
        const dto = normalizeV3PublicInterpretations(pubPos, { starId: spec.positiveStar, palaceId: spec.palaceId });
        assert.equal(dto.status, 'available', `${spec.unitId} POS must pass frontend DTO validation`);
        const peers = pubPos.interpretations.filter((i) => i.regime === 'formation_peer' && i.formationId === spec.publicFormationId);
        assert.equal(peers.length, 1, `${spec.unitId} must attach exactly 1 formation_peer`);
        assert.deepEqual(peers[0].lifecycle, EXPECTED_PUBLIC_LIFECYCLE_CLEAN, `${spec.unitId} public DTO must carry lifecycle`);

        const nmExec = liveExec(chartOf(spec.nearMiss), spec.unitId, 'COMPUTED', { underDecision: true });
        assert.equal(nmExec?.result, 'DOES_NOT_APPLY', `${spec.unitId} near-miss (${spec.nearMissReason}) must evaluate DOES_NOT_APPLY`);
        const pubNm = defaultV3Release.interpret(spec.nearMiss, { starId: spec.nearMissStar, palaceId: spec.palaceId });
        assert.equal(
            pubNm.interpretations.some((i) => i.regime === 'formation_peer' && i.formationId === spec.publicFormationId),
            false,
            `${spec.unitId} near-miss must never serve formation_peer`,
        );
    }

    // Structural match alone never grants prose on unregistered anchor:
    // nhat_nguyet_tat_ach:1 is registered at tat_ach only, while W3-GATED-03-COMBO_45 detector covers ['tat_ach', 'menh'].
    const menhOnlyCombo45 = { year: 1970, month: 1, day: 5, hour: 6, gender: 1 };
    const menhOnlyPubAtMenh = defaultV3Release.interpret(menhOnlyCombo45, { starId: 'thai_duong', palaceId: 'menh' });
    assert.equal(
        menhOnlyPubAtMenh.interpretations.some((i) => i.regime === 'formation_peer' && i.formationId === 'nhat-nguyet-tat-ach'),
        false,
        'nhat_nguyet_tat_ach:1 tat_ach-only registration must not serve prose on menh selection',
    );
    const menhOnlyPubAtTatAch = defaultV3Release.interpret(menhOnlyCombo45, { starId: 'thai_duong', palaceId: 'tat_ach' });
    assert.equal(
        menhOnlyPubAtTatAch.interpretations.some((i) => i.regime === 'formation_peer' && i.formationId === 'nhat-nguyet-tat-ach'),
        false,
        'nhat_nguyet_tat_ach:1 must not serve at tat_ach when luminary is absent from tat_ach',
    );

    // 2. Live unknown-operand fail-closed witnesses:
    // (a) markersKnown: false for SP-01 units (nhat_nguyet_tat_ach:1 / W3-GATED-03-COMBO_45, sinh_bat_phung_thoi:1 / W3-GATED-06-DINGPIN-01)
    for (const [defId, birth] of [
        ['W3-GATED-03-COMBO_45', { day: 5, month: 1, year: 1970, hour: 20, gender: 1 }],
        ['W3-GATED-06-DINGPIN-01', { day: 20, month: 1, year: 1970, hour: 20, gender: 1 }],
    ]) {
        const ch = chartOf(birth);
        const partial = prepareFormationChart({
            chart: ch,
            provenance: {
                kind: 'SYNTHETIC_PARTIAL',
                castStarIds: ['thai_duong', 'thai_am', 'liem_trinh', 'dia_khong'],
                markersCast: false,
            },
        });
        assert.equal(partial.valid, true, defId);
        const res = evaluateScope006FormationReadiness(defId, partial.handle, {
            simulatedScope006Gates: { sp01Marker: true, d2p8CompleteEvidence: true, d2Struct: true },
        });
        assert.equal(res.ok, true, defId);
        assert.equal(res.structuralStatus, 'UNRESOLVED', `${defId} with markersKnown: false must fail closed UNRESOLVED`);
        assert.ok(
            res.reasonCodes.includes('MARKER_PLACEMENT_MISSING') || res.blockedOperands.some((b) => b.reasonCode === 'MARKER_PLACEMENT_MISSING'),
            `${defId} must cite MARKER_PLACEMENT_MISSING`,
        );
    }

    // (b) Disputed D-3 stems for S6-D3-NATAL units (Tan Hoa Quyen, Canh Hoa Ky) -> UNRESOLVED & never served
    const disputedD3Cases = [
        { unitId: 'P3:formation:quyen_loc_sinh_phung:1', publicFormationId: 'quyen-loc-sinh-phung', starId: 'hoa_quyen', birth: { year: 1971, month: 2, day: 25, hour: 0, gender: 1 }, stem: 'Tân' },
        { unitId: 'P3:formation:khong_kiep_giap_menh:1', publicFormationId: 'khong-kiep-giap-menh', starId: 'hoa_ky', birth: { year: 1970, month: 10, day: 5, hour: 10, gender: 1 }, stem: 'Canh' },
        { unitId: 'P3:formation:de_ngo_hung_do:1', publicFormationId: 'de-ngo-hung-do', starId: 'tu_vi', birth: { year: 1971, month: 6, day: 25, hour: 8, gender: 1 }, stem: 'Tân' },
    ];
    for (const dc of disputedD3Cases) {
        const ch = chartOf(dc.birth);
        assert.equal(ch.lunar?.canName, dc.stem);
        const execRes = liveExec(ch, dc.unitId, 'COMPUTED', { underDecision: true });
        assert.equal(execRes?.result, 'UNRESOLVED', `${dc.unitId} on disputed stem ${dc.stem} must fail closed UNRESOLVED`);
        const pubRes = defaultV3Release.interpret(dc.birth, { starId: dc.starId, palaceId: 'menh' });
        assert.equal(
            pubRes.interpretations.some((i) => i.regime === 'formation_peer' && i.formationId === dc.publicFormationId),
            false,
            `${dc.unitId} on disputed stem ${dc.stem} must never serve formation_peer`,
        );
    }

    // luong_trung_hoa_cai:1 (unanimous hoa_loc across all 10 stems) fails closed UNRESOLVED when D-3 gate is closed or calendar is uncertain
    const dp8PosChart = chartOf({ day: 5, month: 1, year: 1974, hour: 2, gender: 1 });
    assert.equal(
        evaluateScope006FormationReadiness('W3-GATED-09-DINGPIN-08', dp8PosChart, {
            simulatedScope006Gates: { d2p8CompleteEvidence: true, d3UnanimousLoc: false, d3AllTuHoa: false },
        }).structuralStatus,
        'UNRESOLVED',
    );

    // (c) Uncertain calendar across ALL 22 registered P3 units
    const uncertainIso = b3LunarYearUncertainDates()[0];
    const [uYear, uMonth, uDay] = uncertainIso.split('-').map(Number);
    const uncertainBirth = { year: uYear, month: uMonth, day: uDay, hour: 10, gender: 1 };
    const sampleChart = chartOf({ day: 5, month: 1, year: 1974, hour: 2, gender: 1 });
    for (const pin of V3_P3_FORMATION_REGISTRATIONS) {
        assert.equal(
            liveExec(sampleChart, pin.unitId, 'BOUNDARY_UNCERTAIN', { underDecision: true }),
            null,
            `${pin.unitId} executor must fail closed on BOUNDARY_UNCERTAIN`,
        );
        const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, pin.cohort), 'utf8'));
        const anchorPalace = pkg.candidates[0].anchors.functionPalaceId;
        const firstStar = (P3_FORMATION_PEER_STARS[pin.unitId] ?? [pkg.candidates[0].anchors.hostStarId])[0];
        const pubUnc = defaultV3Release.interpret(uncertainBirth, { starId: firstStar, palaceId: anchorPalace });
        assert.equal(pubUnc.availability, 'not_evaluable', `${pin.unitId} public runtime must return not_evaluable on uncertain calendar`);
        assert.deepEqual(pubUnc.interpretations, []);
    }

    // 3. Quarantined-profile isolation for W3-DISP-20-PATTERNS_21 and W3-DISP-21-PATTERNS_27
    for (const [defId, birth] of [
        ['W3-DISP-20-PATTERNS_21', { day: 20, month: 2, year: 1972, hour: 20, gender: 1 }],
        ['W3-DISP-21-PATTERNS_27', { day: 12, month: 2, year: 1970, hour: 0, gender: 1 }],
    ]) {
        const ch = chartOf(birth);
        const extQuar = evaluateW1ExtFormation(defId, ch, { schoolProfileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT' });
        assert.equal(extQuar.status, 'UNRESOLVED', `${defId} must reject quarantined profile in evaluateW1ExtFormation`);
        assert.ok(extQuar.reasonCodes.includes('QUARANTINED_SCHOOL_PROFILE_REJECTED'), defId);

        const dynQuar = evaluateDynamicFormationLifecycle(defId, ch, { schoolProfileId: 'MODERN_HEURISTIC_DO_NOT_ADOPT' });
        assert.equal(dynQuar.ok, false, `${defId} must reject quarantined profile in evaluateDynamicFormationLifecycle`);
        assert.equal(dynQuar.winner, null);
        assert.ok(dynQuar.canonicalLifecycle.reasonCodes.includes('QUARANTINED_SCHOOL_PROFILE_REJECTED'), defId);
    }
});

test('P8C-04: order-permutation invariance on analyzeFormationSet and evaluateChartFormationLifecycles, deduplication without hiding contrary readings, zero score/winner', () => {
    const mkSig = (status, id) => ({
        status,
        sourceSupported: true,
        evidenceRefs: [`ref:${id}`],
        predicateId: `pred:${id}`,
    });

    const lcAlpha = computeCanonicalLifecycleState({
        formationId: 'alpha',
        definitionId: 'DEF-ALPHA',
        baseStructure: mkSig(M, 'alpha-base'),
        establishment: mkSig(M, 'alpha-est'),
        breaker: mkSig(M, 'alpha-brk'),
        rescue: { ...mkSig(M, 'alpha-rsc'), targetBreakerIds: ['pred:alpha-brk'] },
        transformation: mkSig(M, 'alpha-trn'),
    });
    const lcBeta = computeCanonicalLifecycleState({
        formationId: 'beta',
        definitionId: 'DEF-BETA',
        baseStructure: mkSig(M, 'beta-base'),
        establishment: mkSig(M, 'beta-est'),
        breaker: mkSig(M, 'beta-brk'),
        rescue: { ...mkSig(M, 'beta-rsc'), targetBreakerIds: ['pred:beta-brk'] },
        transformation: mkSig(M, 'beta-trn'),
    });
    const lcGamma = computeCanonicalLifecycleState({
        formationId: 'gamma',
        definitionId: 'DEF-GAMMA',
        baseStructure: mkSig(M, 'gamma-base'),
        establishment: mkSig(M, 'gamma-est'),
        breaker: mkSig(N, 'gamma-brk'),
        adverseSignals: ['adverse_companion_star'],
    });

    const resultsA = [
        { definitionId: 'DEF-GAMMA', status: 'CONTESTED', matchedAnchors: ['menh'] },
        { definitionId: 'DEF-BETA', status: 'APPLIES', matchedAnchors: ['menh'] },
        { definitionId: 'DEF-ALPHA', status: 'APPLIES', matchedAnchors: ['menh'] },
    ];
    const resultsB = [resultsA[2], resultsA[0], resultsA[1]];
    const lifecyclesA = [lcGamma, lcBeta, lcAlpha];
    const lifecyclesB = [lcAlpha, lcGamma, lcBeta];

    const analyzedA = analyzeFormationSet(resultsA, { lifecycles: lifecyclesA });
    const analyzedB = analyzeFormationSet(resultsB, { lifecycles: lifecyclesB });

    assert.equal(analyzedA.netting, false);
    assert.equal(analyzedA.precedence, 'NONE');
    assert.equal(analyzedA.interpretationAllowed, false);
    assert.deepEqual(analyzedA.interactions, analyzedB.interactions);
    assert.equal(JSON.stringify(analyzedA.interactions), JSON.stringify(analyzedB.interactions));
    assert.deepEqual(
        analyzedA.interactions.coexistingSupportAndDisruption.map((x) => x.id),
        ['DEF-ALPHA', 'DEF-BETA', 'DEF-GAMMA'],
    );
    assert.deepEqual(
        analyzedA.interactions.partialMitigations.map((x) => x.id),
        ['DEF-ALPHA', 'DEF-BETA'],
    );
    assert.deepEqual(
        analyzedA.interactions.competingTransformations.map((x) => `${x.id}:${x.state}`),
        ['DEF-ALPHA:FORMATION_TRANSFORMED_BIEN_CACH', 'DEF-BETA:FORMATION_TRANSFORMED_BIEN_CACH', 'DEF-GAMMA:CONTESTED'],
    );
    assert.deepEqual(
        analyzedA.interactions.contestedLifecycles.map((x) => x.id),
        ['DEF-ALPHA', 'DEF-BETA', 'DEF-GAMMA'],
    );

    // Order-permutation invariance & deduplication on evaluateChartFormationLifecycles across Wave-12 + A2 formations
    const multiChart = chartOf({ day: 5, month: 1, year: 1974, hour: 2, gender: 1 });
    const perm1 = evaluateChartFormationLifecycles(multiChart, {
        d3TuHoaActive: true,
        d3AllTuHoaUnanimousActive: true,
        sp01MarkerActive: true,
        formationIds: [
            'W3-DISP-21-PATTERNS_27',
            'W3-GATED-09-DINGPIN-08',
            'FD-P3-28',
            'W3-GATED-09-DINGPIN-08',
            'W3-GATED-06-DINGPIN-01',
            'W3-DISP-20-PATTERNS_21',
        ],
    });
    const perm2 = evaluateChartFormationLifecycles(multiChart, {
        d3TuHoaActive: true,
        d3AllTuHoaUnanimousActive: true,
        sp01MarkerActive: true,
        formationIds: [
            'W3-DISP-20-PATTERNS_21',
            'W3-GATED-06-DINGPIN-01',
            'FD-P3-28',
            'W3-GATED-09-DINGPIN-08',
            'W3-DISP-21-PATTERNS_27',
        ],
    });
    assert.equal(perm1.ok, true);
    assert.equal(perm1.scoring, 'NONE');
    assert.equal(perm1.netting, false);
    assert.equal(perm1.winner, null);
    assert.equal(perm1.deduplicatedCount, 5);
    assert.equal(perm1.duplicateInputCount, 1);
    assert.equal(JSON.stringify(perm1.results), JSON.stringify(perm2.results));
    assert.equal(JSON.stringify(perm1.crossFormationAnalysis), JSON.stringify(perm2.crossFormationAnalysis));
});

test('P8C-05: live HTTP public boundary checks (P3 positives/negatives, legacy /api/combinations redaction, zero private fields, chart-route formations withheld)', async (t) => {
    assert.equal(defaultV3Release.warm(), true);
    const server = createApp({ v3Release: defaultV3Release, publicRateLimit: { maxRequests: 200 } }).listen(0, '127.0.0.1');
    await new Promise((resolve) => server.once('listening', resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));
    const base = `http://127.0.0.1:${server.address().port}`;

    // 1. Live HTTP POST /api/released-interpretations/v3 across all 7 newly lifecycle-wired Wave-12 formations (pos + near-miss)
    const newlyWiredSpecs = WAVE12_WITNESS_SPECS.filter((s) => NEWLY_WIRED_W12_7_DEF_IDS.includes(s.definitionId));
    assert.equal(newlyWiredSpecs.length, 7);

    for (const spec of newlyWiredSpecs) {
        const posResp = await fetch(`${base}/api/released-interpretations/v3`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ input: spec.positive, selection: { starId: spec.positiveStar, palaceId: spec.palaceId } }),
        });
        assert.equal(posResp.status, 200);
        const posBody = await posResp.json();
        assert.equal(posBody.availability, 'released', `HTTP POS ${spec.unitId}`);
        const dto = normalizeV3PublicInterpretations(posBody, { starId: spec.positiveStar, palaceId: spec.palaceId });
        assert.equal(dto.status, 'available', `HTTP POS DTO ${spec.unitId}`);
        const peer = posBody.interpretations.find((i) => i.regime === 'formation_peer' && i.formationId === spec.publicFormationId);
        assert.ok(peer, `HTTP POS missing peer ${spec.publicFormationId}`);
        assert.deepEqual(peer.lifecycle, EXPECTED_PUBLIC_LIFECYCLE_CLEAN);

        const serialized = JSON.stringify(posBody);
        assert.equal(PRIVATE_PUBLIC_TEXT.test(serialized), false, `HTTP POS private leak ${spec.unitId}`);
        assert.equal(HAN_RE.test(serialized), false, `HTTP POS Han leak ${spec.unitId}`);
        assert.equal(RAW_INTERNAL_ID_RE.test(serialized), false, `HTTP POS internal ID leak ${spec.unitId}`);

        const nmResp = await fetch(`${base}/api/released-interpretations/v3`, {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ input: spec.nearMiss, selection: { starId: spec.nearMissStar, palaceId: spec.palaceId } }),
        });
        assert.equal(nmResp.status, 200);
        const nmBody = await nmResp.json();
        assert.equal(
            nmBody.interpretations.some((i) => i.regime === 'formation_peer' && i.formationId === spec.publicFormationId),
            false,
            `HTTP near-miss must not serve ${spec.publicFormationId}`,
        );
    }

    // Honestly withheld tai_loc_giap_ma:1 must stay unserved over live HTTP
    const heldResp = await fetch(`${base}/api/released-interpretations/v3`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
            input: { year: 1988, month: 2, day: 15, hour: 16, gender: 1 },
            selection: { starId: 'thien_ma', palaceId: 'menh' },
        }),
    });
    assert.equal(heldResp.status, 200);
    const heldBody = await heldResp.json();
    assert.equal(
        heldBody.interpretations.some((i) => i.regime === 'formation_peer' && i.formationId === 'tai-loc-giap-ma'),
        false,
        'withheld tai_loc_giap_ma:1 must never be served over HTTP',
    );

    // 2. Legacy /api/combinations and /api/combinations/match redaction
    const withheldProse = legacyCatalog
        .flatMap((c) => [c.description, c.logic_conditions?.formula_text, ...(c.interpretations || []).map((x) => x.content)])
        .filter((s) => typeof s === 'string' && s.length > 16);

    const comboListResp = await fetch(`${base}/api/combinations`);
    assert.equal(comboListResp.status, 200);
    const comboList = await comboListResp.json();
    assert.ok(Array.isArray(comboList) && comboList.length > 0);
    const comboListJson = JSON.stringify(comboList);
    for (const prose of withheldProse) {
        assert.equal(comboListJson.includes(prose), false, 'GET /api/combinations leaked withheld prose');
    }
    for (const item of comboList) {
        assert.equal(item.interpretationReleased, false);
        assert.equal(Object.hasOwn(item, 'interpretations'), false);
        assert.equal(Object.hasOwn(item, 'logic_conditions'), false);
    }

    const comboMatchResp = await fetch(`${base}/api/combinations/match`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ day: 5, month: 1, year: 1974, hour: 2, gender: 1 }),
    });
    assert.equal(comboMatchResp.status, 200);
    const comboMatch = await comboMatchResp.json();
    const comboMatchJson = JSON.stringify(comboMatch);
    for (const prose of withheldProse) {
        assert.equal(comboMatchJson.includes(prose), false, 'POST /api/combinations/match leaked withheld prose');
    }
    for (const item of comboMatch.combinations) {
        assert.equal(item.interpretationReleased, false);
        assert.equal(item.summary, 'Interpretation withheld. This result describes a structural match only.');
    }

    // 3. Chart-route POST /api/released-interpretations/v3/chart keeps formations & synthesis strictly withheld
    const chartResp = await fetch(`${base}/api/released-interpretations/v3/chart`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ input: { day: 5, month: 1, year: 1974, hour: 2, gender: 1 } }),
    });
    assert.equal(chartResp.status, 200);
    const chartBody = await chartResp.json();
    assert.deepEqual(chartBody.formations, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assert.deepEqual(chartBody.synthesis, { availability: 'withheld', interpretation: null, method: 'NONE' });
    assert.equal(PRIVATE_PUBLIC_TEXT.test(JSON.stringify(chartBody)), false, 'chart route leaked private token');
});
