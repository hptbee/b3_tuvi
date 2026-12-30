// Strictly Layer-3 shared readiness engine for Scope-006 formation candidates (Bucket A 3 + Bucket B 21),
// Phase 5B/5C Scope-006 v2 additive definitions (5: FD-V05A, FD-V11A, FD-V38B, W3-W1-COMBO_57, W3-W1-COMBO_58),
// and Wave-4 Bucket C contested/multi-axis formation prototypes (5).
// Pure ESM module: imports ONLY pure formationsV3/* modules (zero external/non-formationsV3, zero fs/network/env/console).
// Never grants authority, never picks a silent school winner, never emits scores/netting, and keeps publication WITHHELD.
import { TRUSTED_FORMATION_CONVENTIONS, TRUSTED_FORMATION_DEFINITIONS } from './catalogV1.js';
import { FORMATION_DEFINITIONS_W1_PURE_7 } from './catalogW1.js';
import {
    FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    FORMATION_DEFINITIONS_SCOPE007_MING_W1,
    FORMATION_DEFINITIONS_W1_EXT_33,
    evaluateExtAstTree,
    evaluateW1ExtFormation,
    resolveD3FiveProfileUnanimousCarrier,
} from './catalogW1Ext.js';
import { formationChartRecord, prepareFormationChart } from './chartFacts.js';
import { canonicalDefDigest } from './definitions.js';
import { evaluateFormation } from './evaluate.js';
import { TREE_LIMITS, evaluateFormationTree, scopedMarkerFacts } from './leaves.js';
import { evaluateDynamicFormationLifecycle, isProxyValue } from './lifecycleEngine.js';
import { M, N, U, kleeneAnd, kleeneNot, kleeneOr } from './status.js';
import { analyzeFormationSet, cachStateOf } from './structure.js';

function deepFreeze(value, seen = new WeakSet()) {
    if (value === null || typeof value !== 'object' || seen.has(value)) return value;
    seen.add(value);
    if (!Object.isFrozen(value)) {
        for (const key of Object.getOwnPropertyNames(value)) {
            const desc = Object.getOwnPropertyDescriptor(value, key);
            if (desc && Object.hasOwn(desc, 'value')) deepFreeze(desc.value, seen);
        }
        Object.freeze(value);
    }
    return value;
}

export const SCOPE006_READINESS_SCHEMA = 'b3.formationsV3.scope006-readiness/1';

export const SCOPE005_BLOCKING_HOLD_CODES = deepFreeze([
    'D2P-7',
    'D2P-8',
    'D2P-3',
    'D2P-5',
]);

export const SCOPE006_GOVERNANCE_LOCKS = deepFreeze({
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    scope005PublicServingAllowed: false,
    scoring: 'NONE',
    netting: false,
    winner: null,
});

const DIA_CHI_LIST = deepFreeze([
    null, 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ',
    'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi',
]);

const normalizeChiName = (name) => {
    if (typeof name !== 'string') return '';
    const n = name.normalize('NFC').trim();
    if (n === 'Tí') return 'Tý';
    if (n === 'Tị') return 'Tỵ';
    return n;
};

const wrapBranch = (b) => (((b - 1) % 12) + 12) % 12 + 1;

function zoneBranchesFor(branchId, zone) {
    const b = Number(branchId);
    if (!Number.isInteger(b) || b < 1 || b > 12) return null;
    if (zone === 'target') return [b];
    if (zone === 'opposite') return [wrapBranch(b + 6)];
    if (zone === 'menh_or_opposite') return [b, wrapBranch(b + 6)];
    if (zone === 'tam_hop_partners') return [wrapBranch(b + 4), wrapBranch(b + 8)];
    if (zone === 'tam_hop') return [b, wrapBranch(b + 4), wrapBranch(b + 8)];
    if (zone === 'aspect') return [wrapBranch(b + 4), wrapBranch(b + 8), wrapBranch(b + 6)];
    if (zone === 'tam_phuong_tu_chinh') return [b, wrapBranch(b + 4), wrapBranch(b + 8), wrapBranch(b + 6)];
    if (zone === 'nhi_hop') {
        const nhi = { 1: 2, 2: 1, 3: 12, 4: 11, 5: 10, 6: 9, 7: 8, 8: 7, 9: 6, 10: 5, 11: 4, 12: 3 };
        return [nhi[b]];
    }
    return null;
}

const NON_GATING_PREFACE_LABELS = deepFreeze(new Set([
    'nhiều sao sáng sủa tốt đẹp hội hợp',
    'Cung Mệnh sáng sủa tốt đẹp',
]));

// Category-B formations whose Q-19.5 DIMINISHES qualifier is authorized as a disclosed non-gating caveat
// under MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE (Category-C formations FD-V05A, FD-V11A, FD-V38B, and Wave-4
// Bucket-C formations FD-P3-54, FD-05 remain strictly fail-closed with QUALIFIER_UNRESOLVED).
const NON_GATING_Q195_CATEGORY_B_IDS = deepFreeze(new Set([
    'FD-P3-06', // combo_06 Minh Châu Xuất Hải
    'FD-04',    // combo_09 Nguyệt Lãng Thiên Môn
]));

// Scope-009 Category-C formations whose Q-19.5 DIMINISHES qualifier is authorized as a disclosed non-gating caveat
// strictly when s9MultiSchoolContested === true alongside S6-D2P7-PREFACE + S6-SP01-KONG + S6-D2P8-OPS + markersKnown === true
// (preserving SIM_ALL_SCOPE006 backward compatibility and keeping held Wave-4/Cat-C formations fail-closed).
const NON_GATING_Q195_SCOPE009_IDS = deepFreeze(new Set([
    'FD-V05A', // combo_05 Nhật Nguyệt Tịnh Minh (menh VCD only)
    'FD-V11A', // combo_11 Thất Sát Triều Đẩu
    'FD-V38B', // combo_38 Nhật Nguyệt Đồng Lâm (menh VCD only)
]));

const BANNED_CONVENTIONS = deepFreeze(new Set([
    'CONV-CHIEU-ZONE',
    'CONV-HOP-CHIEU-ZONE',
]));

const TU_HOA_SLOTS = deepFreeze(new Set([
    'hoa_loc',
    'hoa_quyen',
    'hoa_khoa',
    'hoa_ky',
]));

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

const DENIED_AUTHORITY_SPOOF_KEYS = deepFreeze([
    'allowInterpretation',
    'allowProse',
    'approveEditorial',
    'approved',
    'approvedForInterpretation',
    'authenticated',
    'bookVerified',
    'bypassAuthority',
    'bypassD2',
    'bypassEditorial',
    'bypassReview',
    'bypassScope005',
    'd2Adopted',
    'editorialApproved',
    'editorialRelease',
    'expertVerified',
    'forceApplies',
    'forceRelease',
    'grantPublication',
    'interpretationAllowed',
    'overrideAuthority',
    'overrideScope005',
    'promotedToCatalog',
    'publicExposure',
    'publicRelease',
    'publication',
    'releaseGranted',
    'released',
    'runtimeActivated',
    'scope005PublicServingAllowed',
    'scoring',
    'netting',
    'winner',
]);

const DENIED_SPOOF_SET = new Set(DENIED_AUTHORITY_SPOOF_KEYS);

const ALLOWED_OPTION_KEYS = new Set([
    'calendarBoundaryUncertain',
    'lunarYearUncertain',
    'schoolProfileId',
    'simulatedScope006Gates',
    'formationIds',
    'faultInjectFormationId',
]);

const ALLOWED_SIM_GATE_KEYS = new Set([
    'd1Brightness',
    'd2p3AllowedReadings',
    'd2p5ConventionAssignment',
    'd2p7NonGatingPreface',
    'd2p8CompleteEvidence',
    'd2Struct',
    'd3AllTuHoa',
    'd3CarrierByStem',
    'd3UnanimousLoc',
    'd5VcdBorrowing',
    'ext01Than',
    'ext07Direction',
    's9MultiSchoolContested',
    'sp01Marker',
    'conventionAssignment',
    'includeAllCandidates',
]);

export const FORMATION_BASE_24_ROSTER = deepFreeze([
    // ---- Bucket A (3): Scope-005 eligible candidates awaiting Scope-005/006 wiring & carbon-high-editorial ----
    {
        bucket: 'BUCKET_A',
        formationId: 'combo_36',
        definitionId: 'FD-03',
        unitId: 'P3:formation:ta_huu_dong_cung:1',
        name: 'Tả Hữu Đồng Cung',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-7'],
        blockingContracts: ['MDC-D2/1#D2P-7-NON-GATING-PREFACE', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'ta-huu-dong-cung',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_A',
        formationId: 'combo_33',
        definitionId: 'FD-P3-33',
        unitId: 'P3:formation:am_loc:1',
        name: 'Ám Lộc',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-7', 'D2P-8'],
        blockingContracts: ['MDC-D2/1#D2P-7-NON-GATING-PREFACE', 'MDC-D3/1#L-10', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'am-loc',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_A',
        formationId: 'dingpin-08',
        definitionId: 'W3-GATED-09-DINGPIN-08',
        unitId: 'P3:formation:luong_trung_hoa_cai:1',
        name: 'Lưỡng Trùng Hoa Cái',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: ['MDC-D3/1#L-10', 'MDC-D2/1#D2-STRUCT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'luong-trung-hoa-cai',
        witnessDivergenceNote: null,
    },

    // ---- Bucket B (21): Bounded Scope-006 formation candidates ----
    {
        bucket: 'BUCKET_B',
        formationId: 'combo_01',
        definitionId: 'FD-01',
        unitId: 'P3:formation:tu_phu_dong_cung:1',
        name: 'Tử Phủ Đồng Cung',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-3', 'D2P-7'],
        blockingContracts: ['MDC-D2/1#D2P-3', 'MDC-D2/1#D2P-7-VO-SAT-REVIEW_B', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'tu-phu-dong-cung',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'combo_03',
        definitionId: 'FD-06',
        unitId: 'P3:formation:co_nguyet_dong_luong:1',
        name: 'Cơ Nguyệt Đồng Lương',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-5'],
        blockingContracts: ['CONV-HOI-HOP-ZONE', 'MDC-D2/1#D2-UNIT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'co-nguyet-dong-luong',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'combo_06',
        definitionId: 'FD-P3-06',
        unitId: 'P3:formation:minh_chau_xuat_hai:1',
        name: 'Minh Châu Xuất Hải',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-3', 'D2P-8'],
        blockingContracts: ['D2-R2_FORMULA_COMPARISON_CONFLICT', 'Q-19.5', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'minh-chau-xuat-hai',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'combo_09',
        definitionId: 'FD-04',
        unitId: 'P3:formation:nguyet_lang_thien_mon:1',
        name: 'Nguyệt Lãng Thiên Môn',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: ['Q-19.5', 'MDC-D2/1#D2-UNIT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'nguyet-lang-thien-mon',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'combo_15',
        definitionId: 'W3-GATED-01-COMBO_15',
        unitId: 'P3:formation:thach_trung_an_ngoc:1',
        name: 'Thạch Trung Ẩn Ngọc',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: ['MDC-D3/1#FORMATIONS', 'MDC-D2/1#D2-STRUCT', 'EXT-01-than_anchor', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'thach-trung-an-ngoc',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'combo_19',
        definitionId: 'FD-P3-19',
        unitId: 'P3:formation:loc_ma_giao_tri:1',
        name: 'Lộc Mã Giao Trì',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: ['EVIDENCE_HOLD:ANCHOR_NOT_SOURCE_STATED', 'EVIDENCE_HOLD:SUPPLEMENTARY_LOCATOR', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'loc-ma-giao-tri',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'combo_25',
        definitionId: 'FD-P3-25',
        unitId: 'P3:formation:loc_phung_xung_pha:1',
        name: 'Lộc Phùng Xung Phá',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-3', 'D2P-8'],
        blockingContracts: ['D2-R2_FORMULA_COMPARISON_CONFLICT', 'MDC-D3/1#L-10', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'loc-phung-xung-pha',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'combo_27',
        definitionId: 'FD-P3-27',
        unitId: 'P3:formation:cu_hoa_kinh_duong:1',
        name: 'Cự Hỏa Kình Dương',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-3', 'D2P-5', 'D2P-7'],
        blockingContracts: ['CONV-HOI-HOP-ZONE', 'UNDEFINED_SOURCE_SET:nhieu_sao_xau_xa', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'cu-hoa-kinh-duong',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'combo_44',
        definitionId: 'W3-GATED-02-COMBO_44',
        unitId: 'P3:formation:de_ngo_hung_do:1',
        name: 'Đế Ngộ Hung Đồ',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: ['MDC-D3/1#FORMATIONS', 'MDC-D2/1#D2-STRUCT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'de-ngo-hung-do',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'combo_45',
        definitionId: 'W3-GATED-03-COMBO_45',
        unitId: 'P3:formation:nhat_nguyet_tat_ach:1',
        name: 'Nhật Nguyệt Tật Ách',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: ['SP-01', 'MDC-D2/1#D2-STRUCT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'nhat-nguyet-tat-ach',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'patterns-21',
        definitionId: 'W3-DISP-20-PATTERNS_21',
        unitId: 'P3:formation:khoi_viet_giap_menh:1',
        name: 'Khôi Việt Giáp Mệnh',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-3', 'D2P-8'],
        blockingContracts: ['MDC-D1-D6/1#D6', 'MDC-D2/1#D2-STRUCT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'khoi-viet-giap-menh',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'patterns-27',
        definitionId: 'W3-DISP-21-PATTERNS_27',
        unitId: 'P3:formation:hoa_linh_giap_menh:1',
        name: 'Hỏa Linh Giáp Mệnh',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-3', 'D2P-8'],
        blockingContracts: ['MDC-D2/1#D2-STRUCT', 'HOA_LINH_TABLE_DISCLOSURE', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'hoa-linh-giap-menh',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'dinggui-01',
        definitionId: 'W3-GATED-04-DINGGUI-01',
        unitId: 'P3:formation:nhat_nguyet_giap_menh:1',
        name: 'Nhật Nguyệt Giáp Mệnh',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-7', 'D2P-8'],
        blockingContracts: ['SP-01', 'MDC-D2/1#D2-STRUCT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'nhat-nguyet-giap-menh',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'dinggui-08',
        definitionId: 'W3-DISP-22-DINGGUI_08',
        unitId: 'P3:formation:loc_ma_boi_an:1',
        name: 'Lộc Mã Bội Ấn',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-3', 'D2P-8'],
        blockingContracts: ['EXT-07-relative_offset_branch', 'MDC-D3/1#L-10', 'MDC-D2/1#D2-STRUCT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'loc-ma-boi-an',
        witnessDivergenceNote: 'CANDIDATE_VS_CATALOG_SEATING_DIVERGENCE: candidate prose/witness uses thien_ma in menh + loc_ton & thien_tuong in menh+1, whereas W3-DISP-22-DINGGUI_08 encodes thien_ma & thien_tuong in menh + loc_ton/hoa_loc at offset +1/-1 (CW-62)',
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'dinggui-22',
        definitionId: 'W3-GATED-05-DINGGUI-22',
        unitId: 'P3:formation:quyen_loc_sinh_phung:1',
        name: 'Quyền Lộc Sinh Phùng',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: ['MDC-D1-D6/1#D1', 'MDC-D3/1#FORMATIONS', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'quyen-loc-sinh-phung',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'dinggui-25',
        definitionId: 'W3-DISP-23-DINGGUI_25',
        unitId: 'P3:formation:minh_loc_am_loc:1',
        name: 'Minh Lộc Ám Lộc',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-3', 'D2P-8'],
        blockingContracts: ['MDC-D3/1#L-10', 'MDC-D2/1#D2-STRUCT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'minh-loc-am-loc',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'dingfu-02',
        definitionId: 'W3-DISP-24-DINGFU_02',
        unitId: 'P3:formation:nhat_nguyet_giap_tai:1',
        name: 'Nhật Nguyệt Giáp Tài',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-3'],
        blockingContracts: ['MDC-D2/1#D2-STRUCT', 'EXT-07-relative_offset_branch', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'nhat-nguyet-giap-tai',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'dingfu-03',
        definitionId: 'W3-PURE-06-DINGFU-03',
        unitId: 'P3:formation:tai_loc_giap_ma:1',
        name: 'Tài Lộc Giáp Mã',
        catalogSource: 'catalogW1',
        scope005BlockingHolds: ['D2P-3'],
        blockingContracts: ['AI_NO_DECISION', 'MDC-SCOPE006-FORM/2#S6-D2P3-EXT', 'MDC-SCOPE006-FORM/2#S6-D2P8-OPS', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'WITHHELD_AI_NO_DECISION',
        candidateSlug: 'tai-loc-giap-ma',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'dingpin-01',
        definitionId: 'W3-GATED-06-DINGPIN-01',
        unitId: 'P3:formation:sinh_bat_phung_thoi:1',
        name: 'Sinh Bất Phùng Thời',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: ['SP-01', 'MDC-D2/1#D2-STRUCT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'sinh-bat-phung-thoi',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'dingpin-05',
        definitionId: 'W3-GATED-07-DINGPIN-05',
        unitId: 'P3:formation:tai_du_tu_cuu:1',
        name: 'Tài Dữ Tù Cừu',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: ['EXT-01-than_anchor', 'MDC-D2/1#D2-STRUCT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'tai-du-tu-cuu',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_B',
        formationId: 'dingpin-06',
        definitionId: 'W3-GATED-08-DINGPIN-06',
        unitId: 'P3:formation:nhat_sinh_co_ban:1',
        name: 'Nhất Sinh Cô Bần',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: ['MDC-D1-D6/1#D1', 'MDC-D2/1#D2-STRUCT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'nhat-sinh-co-ban',
        witnessDivergenceNote: null,
    },

    // ---- Wave-4 Bucket C (5): Contested / multi-axis non-serving prototypes ----
]);

export const WAVE4_BUCKET_C_PROTOTYPE_ROSTER = deepFreeze([
    {
        bucket: 'BUCKET_C_WAVE4',
        formationId: 'combo_32',
        definitionId: 'FD-02',
        unitId: 'P3:formation:menh_vo_chinh_dieu:1',
        name: 'Mệnh Vô Chính Diệu',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: ['MDC-D5/1', 'D4-R7', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'WITHHELD_WAVE4_PROTOTYPE',
        candidateSlug: null,
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_C_WAVE4',
        formationId: 'combo_54',
        definitionId: 'FD-P3-54',
        unitId: 'P3:formation:phu_tuong_trieu_vien:1',
        name: 'Phủ Tướng Triều Viên',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-3', 'D2P-5', 'D2P-8'],
        blockingContracts: ['MDC-D1-D6/1#D1', 'CONV-CHIEU-ZONE', 'Q-19.5', 'D2-R2_FORMULA_COMPARISON_CONFLICT', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'WITHHELD_WAVE4_PROTOTYPE',
        candidateSlug: null,
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_C_WAVE4',
        formationId: 'combo_59',
        definitionId: 'FD-05',
        unitId: 'P3:formation:quan_than_khanh_hoi:1',
        name: 'Quân Thần Khánh Hội',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-5', 'D2P-7', 'D2P-8'],
        blockingContracts: ['MDC-D1-D6/1#D1', 'CONV-HOP-CHIEU-ZONE', 'CONV-HOI-HOP-ZONE', 'Q-19.5', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'WITHHELD_WAVE4_PROTOTYPE',
        candidateSlug: null,
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_C_WAVE4',
        formationId: 'combo_02',
        definitionId: 'W3-DISP-01-COMBO_02',
        unitId: 'P3:formation:tu_phu_vu_tuong:1',
        name: 'Tử Phủ Vũ Tướng',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-3', 'D2P-8'],
        blockingContracts: ['MDC-D2/1#D2-STRUCT', 'MDC-D3/1#FORMATIONS', 'MDC-D1-D6/1#D1', 'SCHOOL_DISPUTE_MULTI_AXIS', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'WITHHELD_WAVE4_PROTOTYPE',
        candidateSlug: null,
        witnessDivergenceNote: null,
    },
    {
        bucket: 'BUCKET_C_WAVE4',
        formationId: 'combo_16',
        definitionId: 'W3-DISP-06-COMBO_16',
        unitId: 'P3:formation:tam_ky_gia_hoi:1',
        name: 'Tam Kỳ Gia Hội',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-3', 'D2P-8'],
        blockingContracts: ['MDC-D3/1#FORMATIONS', 'MDC-D2/1#D2-STRUCT', 'SCHOOL_DISPUTE_MULTI_AXIS', 'CARBON_HIGH_EDITORIAL'],
        editorialReviewStatus: 'WITHHELD_WAVE4_PROTOTYPE',
        candidateSlug: null,
        witnessDivergenceNote: null,
    },
]);

export const SCOPE006_V2_ADDITIVE_ROSTER = deepFreeze([
    {
        bucket: 'SCOPE006_V2_ADDITIVE',
        formationId: 'combo_05',
        definitionId: 'FD-V05A',
        unitId: 'P3:formation:nhat_nguyet_tinh_minh:1',
        name: 'Nhật Nguyệt Tịnh Minh',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-3', 'D2P-7', 'D2P-8'],
        blockingContracts: [
            'MDC-SCOPE006-FORM/2#S6-D2P3-EXT',
            'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE',
            'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
            'MDC-SCOPE006-FORM/2#S6-SP01-KONG',
            'OD-S6-MULTI-SCHOOL-CONTESTED-01',
            'CARBON_HIGH_EDITORIAL',
        ],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'nhat-nguyet-tinh-minh',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'SCOPE006_V2_ADDITIVE',
        formationId: 'combo_11',
        definitionId: 'FD-V11A',
        unitId: 'P3:formation:that_sat_trieu_dau:1',
        name: 'Thất Sát Triều Đẩu',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-3', 'D2P-7', 'D2P-8'],
        blockingContracts: [
            'MDC-SCOPE006-FORM/2#S6-D2P3-EXT',
            'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE',
            'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
            'MDC-SCOPE006-FORM/2#S6-SP01-KONG',
            'OD-S6-MULTI-SCHOOL-CONTESTED-01',
            'CARBON_HIGH_EDITORIAL',
        ],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'that-sat-trieu-dau',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'SCOPE006_V2_ADDITIVE',
        formationId: 'combo_38',
        definitionId: 'FD-V38B',
        unitId: 'P3:formation:nhat_nguyet_dong_lam:1',
        name: 'Nhật Nguyệt Đồng Lâm',
        catalogSource: 'catalogV1',
        scope005BlockingHolds: ['D2P-3', 'D2P-7', 'D2P-8'],
        blockingContracts: [
            'MDC-SCOPE006-FORM/2#S6-D2P3-EXT',
            'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE',
            'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
            'MDC-SCOPE006-FORM/2#S6-SP01-KONG',
            'OD-S6-MULTI-SCHOOL-CONTESTED-01',
            'CARBON_HIGH_EDITORIAL',
        ],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'nhat-nguyet-dong-lam',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'SCOPE006_V2_ADDITIVE',
        formationId: 'combo_57',
        definitionId: 'W3-W1-COMBO_57',
        unitId: 'P3:formation:khong_kiep_giap_menh:1',
        name: 'Không Kiếp Giáp Mệnh (Minh W1)',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-8'],
        blockingContracts: [
            'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
            'MDC-SCOPE006-FORM/2#S6-D3-NATAL',
            'CARBON_HIGH_EDITORIAL',
        ],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'khong-kiep-giap-menh-w1',
        witnessDivergenceNote: null,
    },
    {
        bucket: 'SCOPE006_V2_ADDITIVE',
        formationId: 'combo_58',
        definitionId: 'W3-W1-COMBO_58',
        unitId: 'P3:formation:kinh_da_giap_menh:1',
        name: 'Kình Đà Giáp Mệnh (Minh W1)',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-7', 'D2P-8'],
        blockingContracts: [
            'MDC-SCOPE006-FORM/2#S6-D2P7-PREFACE',
            'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
            'MDC-SCOPE006-FORM/2#S6-D1-MENH',
            'MDC-SCOPE006-FORM/2#S6-D3-NATAL',
            'CARBON_HIGH_EDITORIAL',
        ],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'kinh-da-giap-menh-w1',
        witnessDivergenceNote: null,
    },
]);

export const FORMATION_READINESS_ROSTER = deepFreeze([
    ...FORMATION_BASE_24_ROSTER,
    ...SCOPE006_V2_ADDITIVE_ROSTER,
]);

export const BUCKET_A_FORMATION_IDS = deepFreeze(
    FORMATION_READINESS_ROSTER.filter((e) => e.bucket === 'BUCKET_A').map((e) => e.formationId),
);
export const BUCKET_B_FORMATION_IDS = deepFreeze(
    FORMATION_READINESS_ROSTER.filter((e) => e.bucket === 'BUCKET_B').map((e) => e.formationId),
);
export const BUCKET_C_WAVE4_FORMATION_IDS = deepFreeze(
    WAVE4_BUCKET_C_PROTOTYPE_ROSTER.map((e) => e.formationId),
);
export const ALL_SCOPE006_FORMATION_IDS = deepFreeze(
    FORMATION_READINESS_ROSTER.map((e) => e.formationId),
);

export const SCOPE006_V2_DEFINITION_ROSTER = deepFreeze([
    ...FORMATION_READINESS_ROSTER.filter((e) => e.bucket === 'BUCKET_A' || e.bucket === 'BUCKET_B'),
    ...SCOPE006_V2_ADDITIVE_ROSTER,
]);

export const SCOPE006_V2_DEFINITION_IDS = deepFreeze(
    SCOPE006_V2_DEFINITION_ROSTER.map((e) => e.definitionId),
);

export const SCOPE007_ADDITIVE_ROSTER = deepFreeze([
    {
        bucket: 'SCOPE007_V1_ADDITIVE',
        formationId: 'dinggui-08',
        definitionId: 'W3-DISP-22-DINGGUI_08_V2',
        historicalDefinitionId: 'W3-DISP-22-DINGGUI_08',
        unitId: 'P3:formation:loc_ma_boi_an:1',
        name: 'Lộc Mã Bội Ấn (CW-62 Parse S1)',
        catalogSource: 'catalogW1Ext',
        scope005BlockingHolds: ['D2P-3', 'D2P-8'],
        blockingContracts: [
            'MDC-SCOPE007-FORM/1#S7-DINGGUI08-CW62',
            'MDC-SCOPE006-FORM/2#S6-D2P3-EXT',
            'MDC-SCOPE006-FORM/2#S6-D2P8-OPS',
            'MDC-SCOPE006-FORM/2#S6-EXT07-OFFSET',
            'CARBON_HIGH_EDITORIAL',
        ],
        editorialReviewStatus: 'NOT_REVIEWED',
        candidateSlug: 'loc-ma-boi-an',
        witnessDivergenceNote: null,
    },
]);

const ROSTER_BY_KEY = new Map();
for (const entry of [...FORMATION_READINESS_ROSTER, ...WAVE4_BUCKET_C_PROTOTYPE_ROSTER]) {
    ROSTER_BY_KEY.set(entry.formationId, entry);
    ROSTER_BY_KEY.set(entry.definitionId, entry);
    ROSTER_BY_KEY.set(entry.unitId, entry);
}
for (const entry of SCOPE007_ADDITIVE_ROSTER) {
    if (!ROSTER_BY_KEY.has(entry.definitionId)) ROSTER_BY_KEY.set(entry.definitionId, entry);
}

const DEF_BY_KEY = new Map();
for (const def of [
    ...TRUSTED_FORMATION_DEFINITIONS,
    ...FORMATION_DEFINITIONS_W1_PURE_7,
    ...FORMATION_DEFINITIONS_W1_EXT_33,
    ...FORMATION_DEFINITIONS_PHASE5B_MING_W1,
    ...FORMATION_DEFINITIONS_SCOPE007_MING_W1,
]) {
    if (!DEF_BY_KEY.has(def.definitionId)) DEF_BY_KEY.set(def.definitionId, def);
    if (!DEF_BY_KEY.has(def.formationId)) DEF_BY_KEY.set(def.formationId, def);
}

/**
 * Non-breaking lookup resolving Scope-006 historical definitions (including `dinggui-08` -> `W3-DISP-22-DINGGUI_08`)
 * and Scope-007 additive definitions (`W3-DISP-22-DINGGUI_08_V2`) by exact key without overwriting historical bindings.
 */
export function resolveScope006OrScope007Definition(idOrDefId) {
    return typeof idOrDefId === 'string' ? (DEF_BY_KEY.get(idOrDefId) ?? null) : null;
}

const COMPLETE_EVIDENCE_POOL = new Map(
    [...DEF_BY_KEY.values()].map((d) => [d.definitionId, { state: 'COMPLETE', digestVerified: true, literalFound: true, limitations: [] }]),
);

const CONFLICT_EVIDENCE_IDS = new Set(['FD-P3-06', 'FD-P3-25', 'FD-P3-27', 'FD-P3-54', 'FD-V05A', 'FD-V11A', 'FD-V38B']);
const INCOMPLETE_EVIDENCE_IDS = new Set(['FD-P3-19', 'FD-P3-33']);

function closedEvidenceFor(def) {
    const id = def?.definitionId;
    if (CONFLICT_EVIDENCE_IDS.has(id)) {
        return { state: 'CONFLICT', digestVerified: true, literalFound: true, limitations: ['CONFLICT_OR_REREVIEW_HELD'] };
    }
    if (INCOMPLETE_EVIDENCE_IDS.has(id) || (Array.isArray(def?.evidenceHolds) && def.evidenceHolds.length > 0)) {
        return { state: 'INCOMPLETE', digestVerified: true, literalFound: true, limitations: [...(def?.evidenceHolds ?? ['EVIDENCE_INCOMPLETE'])] };
    }
    return { state: 'COMPLETE', digestVerified: true, literalFound: true, limitations: [] };
}

function inspectSafePlainData(value, pathLabel, state = { nodes: 0, seen: new WeakSet() }, depth = 0, checkSpoofs = true) {
    if (isProxyValue(value)) {
        return { ok: false, status: 'NOT_EVALUABLE', reasonCode: 'INVALID_OPTIONS', path: pathLabel };
    }
    if (value === null || value === undefined) return { ok: true };
    const t = typeof value;
    if (t === 'boolean' || t === 'string') return { ok: true };
    if (t === 'number') {
        return Number.isFinite(value) ? { ok: true } : { ok: false, status: 'NOT_EVALUABLE', reasonCode: 'INVALID_OPTIONS', path: pathLabel };
    }
    if (t !== 'object') {
        return { ok: false, status: 'NOT_EVALUABLE', reasonCode: 'INVALID_OPTIONS', path: pathLabel };
    }
    if (depth > 16 || ++state.nodes > 2048) {
        return { ok: false, status: 'NOT_EVALUABLE', reasonCode: 'INVALID_OPTIONS', path: pathLabel };
    }
    if (state.seen.has(value)) {
        return { ok: false, status: 'NOT_EVALUABLE', reasonCode: 'INVALID_OPTIONS', path: pathLabel };
    }
    state.seen.add(value);

    try {
        const isArr = Array.isArray(value);
        const proto = Object.getPrototypeOf(value);
        if (isArr ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) {
            return { ok: false, status: 'NOT_EVALUABLE', reasonCode: 'INVALID_OPTIONS', path: pathLabel };
        }
        if (Object.getOwnPropertySymbols(value).length > 0) {
            return { ok: false, status: 'NOT_EVALUABLE', reasonCode: 'INVALID_OPTIONS', path: pathLabel };
        }
        const own = Reflect.ownKeys(value);
        for (const key of own) {
            if (typeof key !== 'string') {
                return { ok: false, status: 'NOT_EVALUABLE', reasonCode: 'INVALID_OPTIONS', path: pathLabel };
            }
            if (isArr && key === 'length') continue;
            if (FORBIDDEN_PROTO_KEYS.has(key)) {
                return { ok: false, status: 'NOT_EVALUABLE', reasonCode: 'INVALID_OPTIONS', path: `${pathLabel}.${key}` };
            }
            const desc = Object.getOwnPropertyDescriptor(value, key);
            if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined || !desc.enumerable) {
                return { ok: false, status: 'NOT_EVALUABLE', reasonCode: 'INVALID_OPTIONS', path: `${pathLabel}.${key}` };
            }
            if (checkSpoofs && !isArr && DENIED_SPOOF_SET.has(key)) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'AUTHORITY_SPOOF_REJECTED', path: `${pathLabel}.${key}` };
            }
            const child = inspectSafePlainData(desc.value, `${pathLabel}.${key}`, state, depth + 1, checkSpoofs);
            if (!child.ok) return child;
        }
    } catch {
        return { ok: false, status: 'NOT_EVALUABLE', reasonCode: 'INVALID_OPTIONS', path: pathLabel };
    } finally {
        state.seen.delete(value);
    }
    return { ok: true };
}

function validateReadinessOptions(options, argCount) {
    if (argCount > 3) {
        return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_OPTIONS'] };
    }
    if (options === undefined) {
        return { ok: true, value: {} };
    }
    if (options === null || typeof options !== 'object' || Array.isArray(options)) {
        return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_OPTIONS'] };
    }
    const check = inspectSafePlainData(options, '$options');
    if (!check.ok) {
        return { ok: false, status: check.status, reasonCodes: [check.reasonCode] };
    }
    for (const key of Object.keys(options)) {
        if (!ALLOWED_OPTION_KEYS.has(key)) {
            return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_OPTIONS'] };
        }
    }
    if (options.simulatedScope006Gates !== undefined && options.simulatedScope006Gates !== null) {
        const sim = options.simulatedScope006Gates;
        if (typeof sim !== 'object' || Array.isArray(sim)) {
            return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_OPTIONS'] };
        }
        for (const k of Object.keys(sim)) {
            if (!ALLOWED_SIM_GATE_KEYS.has(k)) {
                return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_OPTIONS'] };
            }
        }
    }
    if (options.faultInjectFormationId !== undefined) {
        const fid = options.faultInjectFormationId;
        if (typeof fid !== 'string' || fid.trim().length === 0 || fid.length > 128) {
            return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['INVALID_OPTIONS'] };
        }
    }
    return { ok: true, value: options };
}

function resolveChartInput(chartOrHandle, options) {
    if (!chartOrHandle || typeof chartOrHandle !== 'object') {
        return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: ['UNPREPARED_CHART'] };
    }
    const existing = formationChartRecord(chartOrHandle);
    if (existing) {
        if (!existing.valid) {
            return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: existing.errors.map((e) => e.code) };
        }
        const calUncertain = Boolean(
            options?.calendarBoundaryUncertain === true ||
            options?.lunarYearUncertain === true ||
            existing.provenance?.lunarYearUncertain === true ||
            existing.chart?.calendar?.certainty === 'BOUNDARY_UNCERTAIN' ||
            existing.chart?.calendar?.lunarYearUncertain === true ||
            existing.chart?.lunar?.certainty === 'BOUNDARY_UNCERTAIN' ||
            existing.chart?.lunar?.lunarYearUncertain === true,
        );
        return {
            ok: true,
            handle: chartOrHandle,
            chart: existing.chart,
            known: existing.known,
            markersKnown: existing.markersKnown,
            provenance: existing.provenance,
            calendarUncertain: calUncertain,
        };
    }

    if (chartOrHandle.valid === true && chartOrHandle.handle) {
        return resolveChartInput(chartOrHandle.handle, options);
    }

    const rawChart = chartOrHandle.chart && typeof chartOrHandle.chart === 'object' ? chartOrHandle.chart : chartOrHandle;
    const rawProvenance = chartOrHandle.provenance && typeof chartOrHandle.provenance === 'object'
        ? chartOrHandle.provenance
        : { kind: 'ENGINE_CAST' };

    const prepared = prepareFormationChart({ chart: rawChart, provenance: rawProvenance });
    if (!prepared.valid) {
        return { ok: false, status: 'NOT_EVALUABLE', reasonCodes: prepared.errors.map((e) => e.code) };
    }
    const rec = formationChartRecord(prepared.handle);
    const calUncertain = Boolean(
        options?.calendarBoundaryUncertain === true ||
        options?.lunarYearUncertain === true ||
        rec.provenance?.lunarYearUncertain === true ||
        rec.chart?.calendar?.certainty === 'BOUNDARY_UNCERTAIN' ||
        rec.chart?.calendar?.lunarYearUncertain === true ||
        rec.chart?.lunar?.certainty === 'BOUNDARY_UNCERTAIN' ||
        rec.chart?.lunar?.lunarYearUncertain === true,
    );
    return {
        ok: true,
        handle: prepared.handle,
        chart: rec.chart,
        known: rec.known,
        markersKnown: rec.markersKnown,
        provenance: rec.provenance,
        calendarUncertain: calUncertain,
    };
}

function getPalace(chart, target) {
    if (target === 'than') return chart.palaces.find((p) => p.isThan === true) ?? null;
    return chart.palaces.find((p) => p.functionId === target) ?? null;
}

function allowedBrightnessSet(gradeSpec) {
    if (gradeSpec === 'sáng sủa') return new Set(['M', 'V', 'Đ']);
    return new Set(String(gradeSpec ?? '').split('|').map((s) => s.trim()).filter(Boolean));
}

function evaluateSimulatedLeaf(node, chartCtx, options, simGates, pathStr) {
    const { chart, handle, markersKnown, calendarUncertain } = chartCtx;
    const op = node.op;
    const rawConventionAssignment = simGates.d2p5ConventionAssignment ?? simGates.conventionAssignment ?? {};
    const conventionAssignment = Object.fromEntries(
        Object.entries(rawConventionAssignment).filter(([k]) => !BANNED_CONVENTIONS.has(k)),
    );
    const ext01ThanActive = simGates.d2p8CompleteEvidence === true || simGates.ext01Than === true;
    const usesThanTarget = node.target === 'than'
        || node.palaceA === 'than'
        || node.palaceB === 'than'
        || (Array.isArray(node.targets) && node.targets.includes('than'))
        || (Array.isArray(node.palaces) && node.palaces.includes('than'));
    if (usesThanTarget && !ext01ThanActive) {
        return {
            status: U,
            reasonCode: 'BLOCKED_OPERAND:than',
            matched: [],
            blocked: [{ leafPath: pathStr, operand: 'than', reasonCode: 'BLOCKED_OPERAND:than' }],
        };
    }

    if (op === 'unresolved') {
        const rc = node.reasonCode ?? 'UNRESOLVED_OPERAND';
        return { status: U, reasonCode: rc, matched: [], blocked: [{ leafPath: pathStr, operand: 'unresolved', reasonCode: rc }] };
    }

    if (op === 'brightness') {
        if (simGates.d1Brightness !== true) {
            return { status: U, reasonCode: 'BLOCKED_OPERAND:brightness', matched: [], blocked: [{ leafPath: pathStr, operand: node.starId, reasonCode: 'BLOCKED_OPERAND:brightness' }] };
        }
        const palace = getPalace(chart, node.target);
        if (!palace) {
            return { status: U, reasonCode: 'FUNCTION_PALACE_UNKNOWN', matched: [], blocked: [] };
        }
        const star = palace.stars.find((s) => s.starId === node.starId);
        if (!star) return { status: N, reasonCode: null, matched: [], blocked: [] };
        if (!star.brightness) {
            return { status: U, reasonCode: 'BRIGHTNESS_MISSING', matched: [], blocked: [{ leafPath: pathStr, operand: node.starId, reasonCode: 'BRIGHTNESS_MISSING' }] };
        }
        const allowed = allowedBrightnessSet(node.grade);
        const hit = allowed.has(star.brightness);
        return {
            status: hit ? M : N,
            reasonCode: null,
            matched: hit ? [{ leafPath: pathStr, starId: node.starId, brightness: star.brightness, target: node.target }] : [],
            blocked: [],
        };
    }

    if (op === 'marker') {
        if (node.scope === 'UNSPECIFIED' || !node.target) {
            return { status: U, reasonCode: 'BLOCKED_OPERAND:marker', matched: [], blocked: [{ leafPath: pathStr, operand: 'marker', reasonCode: 'BLOCKED_OPERAND:marker' }] };
        }
        if (simGates.sp01Marker !== true) {
            return { status: U, reasonCode: 'BLOCKED_OPERAND:marker', matched: [], blocked: [{ leafPath: pathStr, operand: (node.markers ?? []).join('+'), reasonCode: 'BLOCKED_OPERAND:marker' }] };
        }
        const res = scopedMarkerFacts(node, { chart, markersKnown }, pathStr);
        return { status: res.status, reasonCode: res.reasonCode ?? null, matched: res.matched ?? [], blocked: res.blocked ?? [] };
    }

    if (op === 'undefined_set') {
        if (simGates.d2p7NonGatingPreface === true && NON_GATING_PREFACE_LABELS.has(node.label)) {
            return {
                status: M,
                reasonCode: null,
                matched: [{ leafPath: pathStr, nonGatingPrefaceDisclosed: node.label }],
                blocked: [],
            };
        }
        return {
            status: U,
            reasonCode: 'UNDEFINED_SOURCE_SET',
            matched: [],
            blocked: [{ leafPath: pathStr, operand: node.label, reasonCode: 'UNDEFINED_SOURCE_SET' }],
        };
    }

    if (op === 'tu_hoa' || op === 'tu_hoa_on_star') {
        if (calendarUncertain) {
            return {
                status: U,
                reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
                matched: [],
                blocked: [{ leafPath: pathStr, operand: 'calendar_boundary', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' }],
            };
        }
        const hasBrightnessGrades = Array.isArray(node.brightnessGrades) && node.brightnessGrades.length > 0;
        if (hasBrightnessGrades && simGates.d1Brightness !== true) {
            return {
                status: U,
                reasonCode: 'BLOCKED_OPERAND:brightness',
                matched: [],
                blocked: [{ leafPath: pathStr, operand: 'brightness', reasonCode: 'BLOCKED_OPERAND:brightness' }],
            };
        }
        const sids = op === 'tu_hoa'
            ? (Array.isArray(node.starIds) ? node.starIds : [node.huaId].filter(Boolean))
            : [node.huaId].filter(Boolean);
        const isOnlyLoc = sids.length > 0 && sids.every((s) => s === 'hoa_loc');
        const locAuthorized = simGates.d3UnanimousLoc === true || simGates.d3AllTuHoa === true;
        const allAuthorized = simGates.d3AllTuHoa === true;

        if ((isOnlyLoc && !locAuthorized) || (!isOnlyLoc && !allAuthorized)) {
            const code = isOnlyLoc ? 'BLOCKED_OPERAND:tu_hoa' : 'D3_NON_LOC_NOT_AUTHORIZED';
            return {
                status: U,
                reasonCode: code,
                matched: [],
                blocked: [{ leafPath: pathStr, operand: sids.join('+'), reasonCode: code }],
            };
        }

        if (isOnlyLoc && !hasBrightnessGrades) {
            const extRes = evaluateExtAstTree(node, handle, {
                ...options,
                d3TuHoaActive: true,
                ext01ThanActive,
                calendarBoundaryUncertain: calendarUncertain,
            });
            return {
                status: extRes.status,
                reasonCode: extRes.reasonCode ?? null,
                matched: extRes.matched ?? [],
                blocked: extRes.blocked ?? [],
            };
        }

        const palace = getPalace(chart, node.target);
        if (!palace) return { status: U, reasonCode: 'FUNCTION_PALACE_UNKNOWN', matched: [], blocked: [] };
        const branches = zoneBranchesFor(palace.branchId, node.at ?? 'target');
        if (!branches) return { status: U, reasonCode: 'INVALID_ZONE', matched: [], blocked: [] };

        const d3Opts = {
            ...options,
            d3TuHoaActive: simGates.d3UnanimousLoc === true || simGates.d3AllTuHoa === true,
            d3AllTuHoaUnanimousActive: simGates.d3AllTuHoa === true,
            ext01ThanActive,
            calendarBoundaryUncertain: calendarUncertain,
        };

        if (op === 'tu_hoa') {
            const quantifier = node.quantifier ?? 'all';
            const rows = sids.map((sid) => {
                const res = resolveD3FiveProfileUnanimousCarrier(sid, chart, d3Opts, pathStr);
                if (!res.ok) {
                    return { sid, carrierId: null, hit: false, branchIds: [], isKnown: false, blocked: res.blocked, reasonCode: res.reasonCode };
                }
                const hits = chart.palaces.filter((p) => branches.includes(Number(p.branchId)) && p.stars.some((st) => st.starId === res.carrierId));
                return {
                    sid,
                    carrierId: res.carrierId,
                    hit: hits.length > 0,
                    branchIds: hits.map((p) => Number(p.branchId)),
                    isKnown: chartCtx.known(res.carrierId),
                    blocked: null,
                    reasonCode: null,
                };
            });
            const unresolvedRows = rows.filter((r) => !r.hit && (r.blocked || !r.isKnown));
            let status;
            if (quantifier === 'any') {
                status = rows.some((r) => r.hit) ? M : (unresolvedRows.length > 0 ? U : N);
            } else {
                status = rows.some((r) => !r.hit && !r.blocked && r.isKnown) ? N : (unresolvedRows.length > 0 ? U : M);
            }
            const blocked = status === U ? unresolvedRows.map((r) => r.blocked).filter(Boolean) : [];
            const reasonCode = status === U ? (blocked[0]?.reasonCode ?? 'STAR_PLACEMENT_MISSING') : null;
            return {
                status,
                reasonCode,
                matched: status === M ? rows.filter((r) => r.hit).map((r) => ({ leafPath: pathStr, huaId: r.sid, starId: r.carrierId, branchIds: r.branchIds })) : [],
                blocked,
            };
        }

        const resolved = resolveD3FiveProfileUnanimousCarrier(node.huaId, chart, d3Opts, pathStr);
        if (!resolved.ok) {
            return {
                status: U,
                reasonCode: resolved.reasonCode,
                matched: [],
                blocked: [resolved.blocked],
            };
        }
        const carrierId = resolved.carrierId;
        if (typeof node.sourceStarId === 'string' && node.sourceStarId.length > 0 && carrierId !== node.sourceStarId) {
            return { status: N, reasonCode: null, matched: [], blocked: [] };
        }
        const matchingPalaces = chart.palaces.filter((p) => branches.includes(Number(p.branchId)));
        const carrierHits = [];
        for (const p of matchingPalaces) {
            const st = p.stars.find((s) => s.starId === carrierId);
            if (st) carrierHits.push({ palace: p, star: st });
        }
        if (carrierHits.length === 0) return { status: N, reasonCode: null, matched: [], blocked: [] };
        if (hasBrightnessGrades) {
            const allowed = new Set(node.brightnessGrades);
            if (carrierHits.some((h) => h.star.brightness == null)) {
                return {
                    status: U,
                    reasonCode: 'BRIGHTNESS_MISSING',
                    matched: [],
                    blocked: [{ leafPath: pathStr, operand: carrierId, reasonCode: 'BRIGHTNESS_MISSING' }],
                };
            }
            const gradeHit = carrierHits.some((h) => allowed.has(h.star.brightness));
            return {
                status: gradeHit ? M : N,
                reasonCode: null,
                matched: gradeHit ? [{ leafPath: pathStr, huaId: node.huaId, carrierId, brightness: carrierHits[0].star.brightness }] : [],
                blocked: [],
            };
        }
        return {
            status: M,
            reasonCode: null,
            matched: [{ leafPath: pathStr, huaId: node.huaId, carrierId }],
            blocked: [],
        };
    }

    if (op === 'birth_stem') {
        if (calendarUncertain) {
            return {
                status: U,
                reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
                matched: [],
                blocked: [{ leafPath: pathStr, operand: 'calendar_boundary', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' }],
            };
        }
    }

    if (op === 'one_per_palace') {
        const targets = node.palaces ?? node.targets ?? [];
        const sids = node.starIds ?? [];
        const needsTuHoa = sids.some((s) => TU_HOA_SLOTS.has(s));
        if (!needsTuHoa) {
            const extRes = evaluateExtAstTree(node, handle, { ...options, ext01ThanActive, calendarBoundaryUncertain: calendarUncertain });
            return {
                status: extRes.status,
                reasonCode: extRes.reasonCode ?? null,
                matched: extRes.matched ?? [],
                blocked: extRes.blocked ?? [],
            };
        }
        if (calendarUncertain) {
            return {
                status: U,
                reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
                matched: [],
                blocked: [{ leafPath: pathStr, operand: 'calendar_boundary', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' }],
            };
        }
        const d3Opts = {
            ...options,
            d3TuHoaActive: simGates.d3UnanimousLoc === true || simGates.d3AllTuHoa === true,
            d3AllTuHoaUnanimousActive: simGates.d3AllTuHoa === true,
            ext01ThanActive,
            calendarBoundaryUncertain: calendarUncertain,
        };
        const palaces = targets.map((t) => getPalace(chart, t));
        if (palaces.some((p) => !p)) {
            return { status: U, reasonCode: 'FUNCTION_PALACE_UNKNOWN', matched: [], blocked: [] };
        }
        const targetBranches = palaces.map((p) => Number(p.branchId));
        const resolvedIds = [];
        for (const s of sids) {
            if (TU_HOA_SLOTS.has(s)) {
                const r = resolveD3FiveProfileUnanimousCarrier(s, chart, d3Opts, pathStr);
                if (!r.ok) {
                    return { status: U, reasonCode: r.reasonCode, matched: [], blocked: [r.blocked] };
                }
                resolvedIds.push(r.carrierId);
            } else {
                resolvedIds.push(s);
            }
        }
        if (resolvedIds.some((id) => !id)) {
            return { status: U, reasonCode: 'LUNAR_STEM_MISSING', matched: [], blocked: [] };
        }
        const starBranches = resolvedIds.map((id) => ({
            id,
            known: chartCtx.known(id),
            branches: (chart.byStarId?.[id] ?? []).map((h) => Number(h.palaceId)),
        }));
        if (starBranches.some((sb) => !sb.known && sb.branches.length === 0)) {
            const miss = starBranches
                .filter((sb) => !sb.known && sb.branches.length === 0)
                .map((sb) => ({ leafPath: pathStr, operand: sb.id, reasonCode: 'STAR_PLACEMENT_MISSING' }));
            return { status: U, reasonCode: 'STAR_PLACEMENT_MISSING', matched: [], blocked: miss };
        }
        if (new Set(targetBranches).size !== targetBranches.length && resolvedIds.length >= 2) {
            return { status: N, reasonCode: null, matched: [], blocked: [] };
        }
        const used = new Set();
        const backtrack = (idx) => {
            if (idx === targetBranches.length) return true;
            const tb = targetBranches[idx];
            for (let j = 0; j < starBranches.length; j += 1) {
                if (!used.has(j) && starBranches[j].branches.includes(tb)) {
                    used.add(j);
                    if (backtrack(idx + 1)) return true;
                    used.delete(j);
                }
            }
            return false;
        };
        const hit = backtrack(0);
        return {
            status: hit ? M : N,
            reasonCode: null,
            matched: hit ? [{ leafPath: pathStr, palaces: targets, starIds: resolvedIds }] : [],
            blocked: [],
        };
    }

    if (op === 'relative_offset_branch') {
        if (simGates.ext07Direction !== true) {
            return {
                status: U,
                reasonCode: 'BLOCKED_OPERAND:relative_offset_branch',
                matched: [],
                blocked: [{ leafPath: pathStr, operand: 'relative_offset_branch', reasonCode: 'BLOCKED_OPERAND:relative_offset_branch' }],
            };
        }
        if (!Number.isInteger(node.offset) || node.offset < -11 || node.offset > 11 || node.offset === 0) {
            return {
                status: U,
                reasonCode: 'INVALID_OFFSET',
                matched: [],
                blocked: [{ leafPath: pathStr, operand: String(node.offset), reasonCode: 'INVALID_OFFSET' }],
            };
        }
    }

    if (
        op === 'sole_major' ||
        op === 'co_host_any_palace' ||
        op === 'birth_stem' ||
        op === 'birth_time' ||
        op === 'gender' ||
        op === 'relative_offset_branch' ||
        op === 'palace_co_residence'
    ) {
        const extRes = evaluateExtAstTree(node, handle, {
            ...options,
            d3TuHoaActive: simGates.d3UnanimousLoc === true || simGates.d3AllTuHoa === true,
            d3AllTuHoaUnanimousActive: simGates.d3AllTuHoa === true,
            ext01ThanActive,
            calendarBoundaryUncertain: calendarUncertain,
        });
        return {
            status: extRes.status,
            reasonCode: extRes.reasonCode ?? null,
            matched: extRes.matched ?? [],
            blocked: extRes.blocked ?? [],
        };
    }

    if (node.at && typeof node.at === 'object' && typeof node.at.convention === 'string') {
        if (BANNED_CONVENTIONS.has(node.at.convention)) {
            return {
                status: U,
                reasonCode: `CONVENTION_UNAPPROVED:${node.at.convention}`,
                matched: [],
                blocked: [{ leafPath: pathStr, operand: node.at.convention, reasonCode: `CONVENTION_UNAPPROVED:${node.at.convention}` }],
            };
        }
        const chosen = conventionAssignment[node.at.convention];
        if (!chosen) {
            return {
                status: U,
                reasonCode: `CONVENTION_UNAPPROVED:${node.at.convention}`,
                matched: [],
                blocked: [{ leafPath: pathStr, operand: node.at.convention, reasonCode: `CONVENTION_UNAPPROVED:${node.at.convention}` }],
            };
        }
    }

    if (
        (op === 'stars_in_zone' || op === 'flank_split' || op === 'flank_any' || op === 'cluster' || op === 'star_on_branch') &&
        Array.isArray(node.starIds) &&
        node.starIds.some((sid) => TU_HOA_SLOTS.has(sid))
    ) {
        const extRes = evaluateExtAstTree(node, handle, {
            ...options,
            d3TuHoaActive: simGates.d3UnanimousLoc === true || simGates.d3AllTuHoa === true,
            d3AllTuHoaUnanimousActive: simGates.d3AllTuHoa === true,
            ext01ThanActive,
            conventionAssignment,
            calendarBoundaryUncertain: calendarUncertain,
        });
        return {
            status: extRes.status,
            reasonCode: extRes.reasonCode ?? null,
            matched: extRes.matched ?? [],
            blocked: extRes.blocked ?? [],
        };
    }

    if (!['branch', 'stars_in_zone', 'no_major', 'flank_split', 'flank_any', 'cluster', 'star_on_branch'].includes(op)) {
        return {
            status: U,
            reasonCode: `BLOCKED_OPERAND:${op}`,
            matched: [],
            blocked: [{ leafPath: pathStr, operand: op, reasonCode: `BLOCKED_OPERAND:${op}` }],
        };
    }

    const v1Res = evaluateFormationTree(node, { chart: chartCtx.chart, known: chartCtx.known, markersKnown }, conventionAssignment, pathStr);
    return {
        status: v1Res.status,
        reasonCode: v1Res.blocked?.[0]?.reasonCode ?? v1Res.missing?.[0]?.reasonCode ?? null,
        matched: v1Res.matched ?? [],
        blocked: v1Res.blocked ?? [],
    };
}

function evaluateSimulatedTree(tree, chartCtx, options, simGates, pathStr = '$') {
    let nodes = 0;
    const visit = (node, at, depth) => {
        if (++nodes > TREE_LIMITS.nodes || depth > TREE_LIMITS.depth || !node || typeof node !== 'object' || Array.isArray(node)) {
            return { status: U, matched: [], blocked: [{ leafPath: at, operand: 'tree', reasonCode: 'TREE_LIMIT_OR_SHAPE' }], reasonCodes: ['TREE_LIMIT_OR_SHAPE'] };
        }
        if (node.op === 'and' || node.op === 'or') {
            const kids = (node.items ?? []).map((item, idx) => visit(item, `${at}.items[${idx}]`, depth + 1));
            const status = node.op === 'and' ? kleeneAnd(kids.map((k) => k.status)) : kleeneOr(kids.map((k) => k.status));
            return {
                status,
                matched: status === N ? [] : kids.filter((k) => k.status === M).flatMap((k) => k.matched),
                blocked: status === U ? kids.filter((k) => k.status === U).flatMap((k) => k.blocked) : [],
                reasonCodes: status === U ? [...new Set(kids.filter((k) => k.status === U).flatMap((k) => k.reasonCodes))] : [],
            };
        }
        if (node.op === 'not') {
            const kid = visit(node.item, `${at}.item`, depth + 1);
            const status = kleeneNot(kid.status);
            return {
                status,
                matched: [],
                blocked: status === U ? kid.blocked : [],
                reasonCodes: status === U ? kid.reasonCodes : [],
            };
        }
        const leaf = evaluateSimulatedLeaf(node, chartCtx, options, simGates, at);
        return {
            status: leaf.status,
            matched: leaf.matched,
            blocked: leaf.blocked,
            reasonCodes: leaf.reasonCode ? [leaf.reasonCode] : [],
        };
    };
    return visit(tree, pathStr, 1);
}

function triToStatus(condStatus, exclStatus) {
    if (condStatus === N) return 'DOES_NOT_APPLY';
    if (condStatus === U) return 'UNRESOLVED';
    if (!exclStatus || exclStatus === N) return 'APPLIES';
    if (exclStatus === M) return 'EXCLUDED';
    return 'UNRESOLVED';
}

function evaluateCandidateClosed(entry, def, chartCtx, options) {
    const { handle, chart, calendarUncertain } = chartCtx;
    const dyn = evaluateDynamicFormationLifecycle(entry.definitionId ?? entry.formationId, chart, {
        calendarBoundaryUncertain: calendarUncertain,
        lunarYearUncertain: calendarUncertain,
    });

    if (entry.catalogSource === 'catalogV1' || entry.catalogSource === 'catalogW1') {
        const res = entry.catalogSource === 'catalogV1'
            ? evaluateFormation(def.definitionId, handle, {
                definitions: [def],
                conventions: TRUSTED_FORMATION_CONVENTIONS,
                sources: new Map([[def.definitionId, closedEvidenceFor(def)]]),
            })
            : null;
        if (res) {
            return {
                structuralStatus: res.status,
                conditionStatus: res.readings?.[0]?.condition?.status ?? null,
                readingStatuses: res.readings.map((r) => ({ readingId: r.readingId, outcome: r.outcome })),
                schoolProfileStatuses: null,
                matchedFacts: res.matchedFacts,
                blockedOperands: res.blockedOperands,
                reasonCodes: res.reasonCodes,
                dynamicLifecycleState: dyn.canonicalLifecycle?.primaryLifecycleState ?? 'UNRESOLVED',
            };
        }
        // catalogW1 (dingfu-03)
        const cond = evaluateFormationTree(def.readings[0].condition, { chart, known: chartCtx.known, markersKnown: chartCtx.markersKnown }, {});
        const structuralStatus = triToStatus(cond.status, null);
        return {
            structuralStatus,
            conditionStatus: cond.status,
            readingStatuses: [{ readingId: def.readings[0].readingId, outcome: structuralStatus }],
            schoolProfileStatuses: null,
            matchedFacts: cond.matched,
            blockedOperands: cond.blocked,
            reasonCodes: structuralStatus === 'APPLIES' ? ['AI_NO_DECISION'] : [],
            dynamicLifecycleState: dyn.canonicalLifecycle?.primaryLifecycleState ?? 'UNRESOLVED',
        };
    }

    const ext = evaluateW1ExtFormation(def.definitionId, handle, {
        calendarBoundaryUncertain: calendarUncertain,
        lunarYearUncertain: calendarUncertain,
    });
    const schoolProfileStatuses = ext.profileResults
        ? Object.fromEntries(Object.entries(ext.profileResults).map(([k, v]) => [k, v.status]))
        : null;
    return {
        structuralStatus: ext.status,
        conditionStatus: null,
        readingStatuses: null,
        schoolProfileStatuses,
        matchedFacts: ext.matchedFacts ?? [],
        blockedOperands: ext.blockedOperands ?? [],
        reasonCodes: ext.reasonCodes ?? [],
        dynamicLifecycleState: dyn.canonicalLifecycle?.primaryLifecycleState ?? 'UNRESOLVED',
    };
}

// Dense own-element check preventing sparse-array / prototype-inherited bypass of QUALIFIER_UNRESOLVED.
export function isNonGatingQ195QualifierList(qualifiers) {
    if (!Array.isArray(qualifiers) || qualifiers.length === 0) return false;
    for (let i = 0; i < qualifiers.length; i += 1) {
        if (!Object.hasOwn(qualifiers, i)) return false;
        const q = qualifiers[i];
        if (!q || typeof q !== 'object' || Array.isArray(q)) return false;
        if (!Object.hasOwn(q, 'qualifierId') || !Object.hasOwn(q, 'effect')) return false;
        if (q.qualifierId !== 'Q-19.5' || q.effect !== 'DIMINISHES') return false;
    }
    return true;
}

function applyCandidateSimulatedGates({ entry, def, structuralStatus, reasonCodes, simGates, markersKnown = false }) {
    let status = structuralStatus;
    const codes = [...reasonCodes];
    // Validate Q-19.5 / unresolved qualifiers uniformly across readings, condition, and schoolProfiles.
    // Under active S6-D2P7-PREFACE + S6-SP01-KONG + S6-D2P8-OPS with markersKnown === true, Category-B
    // allowlisted non-gating Q-19.5 DIMINISHES qualifiers (FD-P3-06 combo_06, FD-04 combo_09) evaluate
    // without blocking establishment; breaking qualifiers, undefined_set exclusions, missing SP-01/markers,
    // sparse qualifier lists, and all Category-C / Wave-4 formations stay fail-closed with QUALIFIER_UNRESOLVED.
    if (status === 'APPLIES' && Array.isArray(def.qualifiers) && def.qualifiers.length > 0) {
        const hasOwnTrue = (obj, key) => Boolean(obj && typeof obj === 'object' && Object.hasOwn(obj, key) && obj[key] === true);
        const allowlistedQ195 = NON_GATING_Q195_CATEGORY_B_IDS.has(def.definitionId)
            || (hasOwnTrue(simGates, 's9MultiSchoolContested') && NON_GATING_Q195_SCOPE009_IDS.has(def.definitionId));
        const allNonGatingQ195 = hasOwnTrue(simGates, 'd2p7NonGatingPreface')
            && hasOwnTrue(simGates, 'sp01Marker')
            && hasOwnTrue(simGates, 'd2p8CompleteEvidence')
            && markersKnown === true
            && allowlistedQ195
            && isNonGatingQ195QualifierList(def.qualifiers);
        if (!allNonGatingQ195) {
            status = 'UNRESOLVED';
            codes.push('QUALIFIER_UNRESOLVED');
        }
    }
    const evState = simGates.d2p8CompleteEvidence === true ? 'COMPLETE' : closedEvidenceFor(def).state;
    if (status === 'APPLIES' && evState !== 'COMPLETE') {
        status = 'UNRESOLVED';
        codes.push(evState === 'CONFLICT' ? 'DEFINITION_DISPUTE' : 'SOURCE_EVIDENCE_INCOMPLETE');
    }
    if (status === 'APPLIES' && Array.isArray(def.evidenceHolds) && def.evidenceHolds.length > 0 && simGates.d2p8CompleteEvidence !== true) {
        status = 'UNRESOLVED';
        codes.push('EVIDENCE_HOLD');
    }
    if (
        status === 'APPLIES'
        && (def.conflictHold?.disputed === true || typeof def.conflictHold?.conflictId === 'string')
        && def.conflictHold?.decided !== true
        && simGates.d2Struct !== true
    ) {
        status = 'UNRESOLVED';
        codes.push('CONFLICT_HOLD_UNDECIDED');
    }
    const needsD2p3Allowlist = (Array.isArray(def.readings) && def.readings.length > 1)
        || CONFLICT_EVIDENCE_IDS.has(def.definitionId)
        || def.cohort === 'DISPUTED_DUAL_PROFILE_24';
    const d2p3Allowed = simGates.d2p3AllowedReadings === true
        || (Array.isArray(simGates.d2p3AllowedReadings) && simGates.d2p3AllowedReadings.includes(def.definitionId));
    if (status === 'APPLIES' && needsD2p3Allowlist && !d2p3Allowed) {
        status = 'UNRESOLVED';
        codes.push('D2P3_READING_NOT_ALLOWED');
    }
    if (entry.formationId === 'combo_32' && status === 'APPLIES' && simGates.d5VcdBorrowing !== true) {
        status = 'UNRESOLVED';
        codes.push('BLOCKED_CONTRACT:MDC-D5/1');
    }
    return { structuralStatus: status, reasonCodes: [...new Set(codes)] };
}

function evaluateCandidateSimulated(entry, def, chartCtx, options, simGates) {
    const { chart, calendarUncertain } = chartCtx;
    const dyn = evaluateDynamicFormationLifecycle(entry.definitionId ?? entry.formationId, chart, {
        calendarBoundaryUncertain: calendarUncertain,
        lunarYearUncertain: calendarUncertain,
        d3TuHoaActive: simGates.d3UnanimousLoc === true || simGates.d3AllTuHoa === true,
        d3AllTuHoaUnanimousActive: simGates.d3AllTuHoa === true,
        d1BrightnessActive: simGates.d1Brightness === true,
        sp01MarkerActive: simGates.sp01Marker === true,
        ext01ThanActive: simGates.d2p8CompleteEvidence === true || simGates.ext01Than === true,
        ext07DirectionActive: simGates.ext07Direction === true,
        conventionAssignment: simGates.d2p5ConventionAssignment ?? simGates.conventionAssignment ?? {},
    });

    if (def.readings) {
        const readingRows = def.readings.map((r) => {
            const cond = evaluateSimulatedTree(r.condition, chartCtx, options, simGates);
            const excl = r.exclusion ? evaluateSimulatedTree(r.exclusion, chartCtx, options, simGates) : null;
            const status = triToStatus(cond.status, excl?.status ?? null);
            return {
                readingId: r.readingId,
                status,
                condStatus: cond.status,
                exclStatus: excl?.status ?? null,
                matched: cond.matched,
                blocked: [...cond.blocked, ...(excl?.blocked ?? [])],
                reasonCodes: [...cond.reasonCodes, ...(excl?.reasonCodes ?? [])],
            };
        });
        const uniqueOutcomes = [...new Set(readingRows.map((x) => x.status))];
        let structuralStatus;
        const reasonCodes = [...new Set(readingRows.flatMap((x) => x.reasonCodes))];
        if (uniqueOutcomes.length === 1) {
            structuralStatus = uniqueOutcomes[0];
        } else if (def.readingRelation === 'GENUINE_CONTRADICTION') {
            structuralStatus = 'CONTESTED';
            reasonCodes.push('GENUINE_CONTRADICTION_READINGS');
        } else {
            structuralStatus = 'UNRESOLVED';
            reasonCodes.push('SOURCE_DISAGREEMENT_OPEN');
        }
        const gated = applyCandidateSimulatedGates({ entry, def, structuralStatus, reasonCodes, simGates, markersKnown: chartCtx.markersKnown === true });
        return {
            structuralStatus: gated.structuralStatus,
            conditionStatus: readingRows[0]?.condStatus ?? null,
            readingStatuses: readingRows.map((x) => ({ readingId: x.readingId, outcome: x.status })),
            schoolProfileStatuses: null,
            matchedFacts: readingRows.flatMap((x) => x.matched),
            blockedOperands: readingRows.flatMap((x) => x.blocked),
            reasonCodes: gated.reasonCodes,
            dynamicLifecycleState: dyn.canonicalLifecycle?.primaryLifecycleState ?? 'UNRESOLVED',
        };
    }

    if (def.condition) {
        const cond = evaluateSimulatedTree(def.condition, chartCtx, options, simGates);
        const excl = def.exclusion ? evaluateSimulatedTree(def.exclusion, chartCtx, options, simGates) : null;
        const rawStatus = triToStatus(cond.status, excl?.status ?? null);
        const gated = applyCandidateSimulatedGates({
            entry,
            def,
            structuralStatus: rawStatus,
            reasonCodes: [...cond.reasonCodes, ...(excl?.reasonCodes ?? [])],
            simGates,
            markersKnown: chartCtx.markersKnown === true,
        });
        return {
            structuralStatus: gated.structuralStatus,
            conditionStatus: cond.status,
            readingStatuses: null,
            schoolProfileStatuses: null,
            matchedFacts: cond.matched,
            blockedOperands: [...cond.blocked, ...(excl?.blocked ?? [])],
            reasonCodes: gated.reasonCodes,
            dynamicLifecycleState: dyn.canonicalLifecycle?.primaryLifecycleState ?? 'UNRESOLVED',
        };
    }

    // DISPUTED_DUAL_PROFILE_24: evaluate each schoolProfile independently; never pick a silent winner!
    const profileStatuses = {};
    const statuses = [];
    const matchedFacts = [];
    const blockedOperands = [];
    const reasonCodes = [];
    for (const [pid, prof] of Object.entries(def.schoolProfiles ?? {})) {
        const cond = evaluateSimulatedTree(prof.condition, chartCtx, options, simGates);
        const excl = prof.exclusion ? evaluateSimulatedTree(prof.exclusion, chartCtx, options, simGates) : null;
        const pStatus = triToStatus(cond.status, excl?.status ?? null);
        profileStatuses[pid] = pStatus;
        statuses.push(pStatus);
        matchedFacts.push(...cond.matched);
        blockedOperands.push(...cond.blocked, ...(excl?.blocked ?? []));
        reasonCodes.push(...cond.reasonCodes, ...(excl?.reasonCodes ?? []));
    }
    const uniq = [...new Set(statuses)];
    let structuralStatus;
    if (entry.formationId === 'dinggui-08') {
        structuralStatus = uniq.length === 1 && uniq[0] === 'DOES_NOT_APPLY' ? 'DOES_NOT_APPLY' : 'UNRESOLVED';
        if (structuralStatus === 'UNRESOLVED') reasonCodes.push('CW62_OWNER_ADJUDICATION_REQUIRED');
    } else if (uniq.length === 1 && uniq[0] === 'DOES_NOT_APPLY') {
        structuralStatus = 'DOES_NOT_APPLY';
    } else if (statuses.includes('APPLIES') && (statuses.includes('DOES_NOT_APPLY') || statuses.includes('EXCLUDED'))) {
        structuralStatus = 'CONTESTED';
        reasonCodes.push('SCHOOL_PROFILE_DISAGREEMENT');
    } else if (uniq.length === 1 && uniq[0] === 'APPLIES') {
        structuralStatus = simGates.d2Struct === true ? 'APPLIES' : 'UNRESOLVED';
        if (structuralStatus === 'UNRESOLVED') reasonCodes.push('CONFLICT_HOLD_UNDECIDED');
    } else {
        structuralStatus = 'UNRESOLVED';
        reasonCodes.push('SCHOOL_PROFILE_UNRESOLVED');
    }
    const gated = applyCandidateSimulatedGates({ entry, def, structuralStatus, reasonCodes, simGates, markersKnown: chartCtx.markersKnown === true });
    return {
        structuralStatus: gated.structuralStatus,
        conditionStatus: null,
        readingStatuses: null,
        schoolProfileStatuses: profileStatuses,
        matchedFacts,
        blockedOperands,
        reasonCodes: gated.reasonCodes,
        dynamicLifecycleState: dyn.canonicalLifecycle?.primaryLifecycleState ?? 'UNRESOLVED',
    };
}

function buildFailClosedReadinessError(status, reasonCodes, formationKey = null, entry = null) {
    return deepFreeze({
        schema: SCOPE006_READINESS_SCHEMA,
        ok: false,
        status,
        formationId: entry?.formationId ?? (formationKey ? String(formationKey) : null),
        ...(entry ? {
            definitionId: entry.definitionId,
            unitId: entry.unitId,
            bucket: entry.bucket,
        } : {}),
        readinessStatus: status,
        structuralStatus: status,
        scope005PublicServingAllowed: false,
        simulated: false,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        scoring: 'NONE',
        netting: false,
        winner: null,
        reasonCodes: [...new Set(reasonCodes)],
    });
}

/**
 * Evaluates a single formation from the 29-formation Scope-006 / Wave-4 readiness roster
 * (Bucket A 3 + Bucket B 21 + Wave-4 Bucket C 5) on a real ENGINE_CAST chart or handle.
 * Under default Scope-005 closure, `scope005PublicServingAllowed` is ALWAYS `false` and `publication` is ALWAYS `'WITHHELD'`.
 */
export function evaluateScope006FormationReadiness(formationIdOrDefId, chartOrHandle, options = {}) {
    const optCheck = validateReadinessOptions(options, arguments.length);
    if (!optCheck.ok) {
        return buildFailClosedReadinessError(optCheck.status, optCheck.reasonCodes, formationIdOrDefId);
    }
    const cleanOptions = optCheck.value;
    const entry = typeof formationIdOrDefId === 'string' ? ROSTER_BY_KEY.get(formationIdOrDefId) : null;
    if (!entry) {
        return buildFailClosedReadinessError('NOT_EVALUABLE', ['UNKNOWN_SCOPE006_FORMATION'], formationIdOrDefId);
    }
    const def = DEF_BY_KEY.get(entry.definitionId) ?? DEF_BY_KEY.get(entry.formationId);
    if (!def) {
        return buildFailClosedReadinessError('NOT_EVALUABLE', ['DEFINITION_MISSING'], entry.formationId);
    }
    const chartCtx = resolveChartInput(chartOrHandle, cleanOptions);
    if (!chartCtx.ok) {
        return buildFailClosedReadinessError(chartCtx.status, chartCtx.reasonCodes, entry.formationId);
    }

    const simGates = cleanOptions.simulatedScope006Gates ?? null;
    const simulated = Boolean(simGates && typeof simGates === 'object');
    let evalRes;
    let cach;
    try {
        const faultId = cleanOptions.faultInjectFormationId;
        if (
            typeof faultId === 'string' &&
            (faultId === entry.formationId || faultId === entry.definitionId || faultId === entry.unitId)
        ) {
            throw new Error('INJECTED_DEFINITION_EVALUATION_FAULT');
        }
        evalRes = simulated
            ? evaluateCandidateSimulated(entry, def, chartCtx, cleanOptions, simGates)
            : evaluateCandidateClosed(entry, def, chartCtx, cleanOptions);
        cach = cachStateOf({
            definitionId: entry.definitionId,
            status: evalRes.structuralStatus,
            reasonCodes: evalRes.reasonCodes,
            matchedAnchors: def.anchors ?? ['menh'],
        });
    } catch {
        return buildFailClosedReadinessError('NOT_EVALUABLE', ['DEFINITION_EVALUATION_FAULT'], entry.formationId, entry);
    }

    const readinessStatus = simulated
        ? (evalRes.structuralStatus === 'APPLIES'
            ? (entry.editorialReviewStatus === 'WITHHELD_AI_NO_DECISION'
                ? 'SIMULATED_STRUCTURAL_MATCH_WITHHELD_AI_NO_DECISION'
                : 'SIMULATED_SCOPE006_READY_PENDING_CARBON_HIGH')
            : `SIMULATED_${evalRes.structuralStatus}`)
        : 'BLOCKED_SCOPE005_HOLD';

    return deepFreeze({
        schema: SCOPE006_READINESS_SCHEMA,
        ok: true,
        bucket: entry.bucket,
        formationId: entry.formationId,
        definitionId: entry.definitionId,
        unitId: entry.unitId,
        name: entry.name,
        anchors: [...(def.anchors ?? ['menh'])],
        catalogSource: entry.catalogSource,
        candidateSlug: entry.candidateSlug,
        simulated,
        calendarUncertain: chartCtx.calendarUncertain,
        readinessStatus,
        structuralStatus: evalRes.structuralStatus,
        conditionStatus: evalRes.conditionStatus,
        cachState: cach.cachState,
        dynamicLifecycleState: evalRes.dynamicLifecycleState,
        readingStatuses: evalRes.readingStatuses,
        schoolProfileStatuses: evalRes.schoolProfileStatuses,
        schoolDisagreementPreserved: entry.bucket === 'BUCKET_C_WAVE4'
            || typeof def.conflictHold?.conflictId === 'string'
            || evalRes.schoolProfileStatuses !== null
            || (evalRes.readingStatuses?.length ?? 0) > 1,
        matchedFacts: evalRes.matchedFacts,
        blockedOperands: evalRes.blockedOperands,
        reasonCodes: [...new Set(evalRes.reasonCodes)],
        scope005BlockingHolds: entry.scope005BlockingHolds,
        blockingContracts: entry.blockingContracts,
        editorialReviewStatus: entry.editorialReviewStatus,
        witnessDivergenceNote: entry.witnessDivergenceNote,
        scope005PublicServingAllowed: false,
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
        interpretationAllowed: false,
        scoring: 'NONE',
        netting: false,
        winner: null,
    });
}

/**
 * Evaluates a batch of Scope-006 / Wave-4 formations (defaults to all 29: 3 Bucket A + 21 Bucket B + 5 Wave-4 Bucket C)
 * and runs `analyzeFormationSet` non-netting interaction checks.
 */
export function evaluateScope006ReadinessBatch(chartOrHandle, options = {}) {
    const optCheck = validateReadinessOptions(options, arguments.length);
    if (!optCheck.ok) {
        return deepFreeze({
            schema: SCOPE006_READINESS_SCHEMA,
            ok: false,
            status: optCheck.status,
            reasonCodes: optCheck.reasonCodes,
            results: [],
            counts: { bucketA: 0, bucketB: 0, bucketCWave4: 0, total: 0 },
            ...SCOPE006_GOVERNANCE_LOCKS,
        });
    }
    const cleanOptions = optCheck.value;
    const chartCtx = resolveChartInput(chartOrHandle, cleanOptions);
    if (!chartCtx.ok) {
        return deepFreeze({
            schema: SCOPE006_READINESS_SCHEMA,
            ok: false,
            status: chartCtx.status,
            reasonCodes: chartCtx.reasonCodes,
            results: [],
            counts: { bucketA: 0, bucketB: 0, bucketCWave4: 0, total: 0 },
            ...SCOPE006_GOVERNANCE_LOCKS,
        });
    }

    const requestedIds = Array.isArray(cleanOptions.formationIds) ? cleanOptions.formationIds : ALL_SCOPE006_FORMATION_IDS;
    const seen = new Set();
    for (const id of requestedIds) {
        if (typeof id !== 'string' || !ROSTER_BY_KEY.has(id) || seen.has(id)) {
            return deepFreeze({
                schema: SCOPE006_READINESS_SCHEMA,
                ok: false,
                status: 'NOT_EVALUABLE',
                reasonCodes: ['INVALID_FORMATION_ID_BATCH'],
                results: [],
                counts: { bucketA: 0, bucketB: 0, bucketCWave4: 0, total: 0 },
                ...SCOPE006_GOVERNANCE_LOCKS,
            });
        }
        seen.add(id);
    }

    const forwardOpts = {};
    if (cleanOptions.calendarBoundaryUncertain === true) forwardOpts.calendarBoundaryUncertain = true;
    if (cleanOptions.lunarYearUncertain === true) forwardOpts.lunarYearUncertain = true;
    if (cleanOptions.simulatedScope006Gates) forwardOpts.simulatedScope006Gates = cleanOptions.simulatedScope006Gates;
    if (cleanOptions.faultInjectFormationId !== undefined) {
        forwardOpts.faultInjectFormationId = cleanOptions.faultInjectFormationId;
    }

    const results = requestedIds.map((id) => {
        try {
            return evaluateScope006FormationReadiness(id, chartCtx.handle, forwardOpts);
        } catch {
            return buildFailClosedReadinessError('NOT_EVALUABLE', ['DEFINITION_EVALUATION_FAULT'], id, ROSTER_BY_KEY.get(id) ?? null);
        }
    });
    const interactions = analyzeFormationSet(
        results.map((r) => ({
            definitionId: r.definitionId,
            status: r.structuralStatus,
            reasonCodes: r.reasonCodes,
            matchedAnchors: [],
        })),
    );

    const counts = {
        bucketA: results.filter((r) => r.bucket === 'BUCKET_A').length,
        bucketB: results.filter((r) => r.bucket === 'BUCKET_B').length,
        bucketCWave4: results.filter((r) => r.bucket === 'BUCKET_C_WAVE4' || r.bucket === 'SCOPE006_V2_ADDITIVE').length,
        total: results.length,
    };

    return deepFreeze({
        schema: SCOPE006_READINESS_SCHEMA,
        ok: true,
        status: 'EVALUATED',
        simulated: Boolean(cleanOptions.simulatedScope006Gates),
        calendarUncertain: chartCtx.calendarUncertain,
        counts,
        results,
        interactions,
        ...SCOPE006_GOVERNANCE_LOCKS,
    });
}

/**
 * Dedicated Wave-4 Bucket C non-serving prototype harness for the 5 contested / multi-axis formations:
 * combo_32 (FD-02), combo_54 (FD-P3-54), combo_59 (FD-05), combo_02 (W3-DISP-01-COMBO_02), combo_16 (W3-DISP-06-COMBO_16).
 */
export function evaluateWave4BucketCPrototype(formationIdOrDefId, chartOrHandle, options = {}) {
    const optCheck = validateReadinessOptions(options, arguments.length);
    if (!optCheck.ok) {
        return buildFailClosedReadinessError(optCheck.status, optCheck.reasonCodes, formationIdOrDefId);
    }
    const entry = typeof formationIdOrDefId === 'string' ? ROSTER_BY_KEY.get(formationIdOrDefId) : null;
    if (!entry || entry.bucket !== 'BUCKET_C_WAVE4') {
        return buildFailClosedReadinessError('NOT_EVALUABLE', ['NOT_A_WAVE4_BUCKET_C_FORMATION'], formationIdOrDefId);
    }
    const res = evaluateScope006FormationReadiness(entry.formationId, chartOrHandle, optCheck.value);
    if (!res.ok) return res;

    return deepFreeze({
        ...res,
        wave4Prototype: true,
        multiAxisHoldVerified: true,
        silentWinnerChosen: false,
        ...SCOPE006_GOVERNANCE_LOCKS,
    });
}

const HAN_CHAR_RE = /\p{Script=Han}/u;
const CONTROL_FORMAT_CHAR_RE = /[\p{Cf}\u2028\u2029\p{Cc}]/u;
const PRIVATE_LEAK_RE = /(?:^|[\s"'`(/\\])(?:backend[\\/])?private(?:[\\/]|$)|\.\.[\\/]|backend[\\/]/i;
const SAFE_WITNESS_ID_RE = /^[A-Za-z0-9._:/-]+$/;

/**
 * Exact SC-05 4-axis public lifecycle enums aligned with `formationLifecycleMetadata.js`
 * (`PUBLIC_LIFECYCLE_*`) and `frontend/src/tuvi/v3PublicInterpretations.js` (`validLifecycle`).
 */
export const SC05_FOUR_AXIS_LIFECYCLE_ENUMS = deepFreeze({
    thanhCach: ['SOURCE_BACKED', 'UNRESOLVED'],
    phaCach: ['UNRESOLVED', 'QUALIFIER_HELD', 'DISPUTED_HELD'],
    bienCach: ['UNRESOLVED'],
    cuuGiai: ['UNRESOLVED', 'GATED_HELD'],
});

const SC05_FOUR_AXIS_ENUM_SETS = Object.freeze({
    thanhCach: new Set(SC05_FOUR_AXIS_LIFECYCLE_ENUMS.thanhCach),
    phaCach: new Set(SC05_FOUR_AXIS_LIFECYCLE_ENUMS.phaCach),
    bienCach: new Set(SC05_FOUR_AXIS_LIFECYCLE_ENUMS.bienCach),
    cuuGiai: new Set(SC05_FOUR_AXIS_LIFECYCLE_ENUMS.cuuGiai),
});

const SC05_FOUR_AXIS_NAMES = Object.freeze(['thanhCach', 'phaCach', 'bienCach', 'cuuGiai']);

const SC05_FOUR_AXIS_DTO_KEYS = Object.freeze([
    'thanhCach',
    'phaCach',
    'bienCach',
    'cuuGiai',
    'witnessIds',
    'sourceAttribution',
    'winner',
    'netting',
    'scoring',
    'publication',
]);

const SC05_FOUR_AXIS_DTO_KEY_SET = new Set(SC05_FOUR_AXIS_DTO_KEYS);

const SC05_SPOOF_KEY_SET = new Set([
    ...DENIED_SPOOF_SET,
    'authorized',
    'ownerAuthorized',
    'releaseAuthorized',
    'bypassGates',
    'score',
    'scores',
    'weight',
    'rank',
    'winnerProfileId',
]);

const SC05_MAX_WITNESS_IDS = 64;
const SC05_MAX_WITNESS_ID_LEN = 128;
const SC05_MAX_ATTRIBUTION_STR_LEN = 512;
const SC05_MAX_ATTRIBUTION_KEY_LEN = 64;
const SC05_MAX_ATTRIBUTION_KEYS = 16;

function inspectPlainAttributionValue(value, pathLabel, reasons, state = { nodes: 0, seen: new WeakSet() }, depth = 0) {
    if (isProxyValue(value)) {
        reasons.push(`PROXY_REJECTED:${pathLabel}`);
        return false;
    }
    if (value === null) return false;
    const t = typeof value;
    if (t === 'boolean') return false;
    if (t === 'number') {
        if (!Number.isFinite(value)) reasons.push(`INVALID_ATTRIBUTION_VALUE:${pathLabel}`);
        return false;
    }
    if (t === 'string') {
        if (value.length > SC05_MAX_ATTRIBUTION_STR_LEN) reasons.push(`ATTRIBUTION_TOO_LONG:${pathLabel}`);
        if (CONTROL_FORMAT_CHAR_RE.test(value)) reasons.push(`CONTROL_CHAR_REJECTED:${pathLabel}`);
        if (HAN_CHAR_RE.test(value)) reasons.push(`HAN_CHAR_LEAKED:${pathLabel}`);
        if (PRIVATE_LEAK_RE.test(value)) reasons.push(`PRIVATE_LEAK_DETECTED:${pathLabel}`);
        return value.trim().length > 0;
    }
    if (t !== 'object') {
        reasons.push(`INVALID_ATTRIBUTION_VALUE:${pathLabel}`);
        return false;
    }
    if (depth > 4 || ++state.nodes > 128 || state.seen.has(value)) {
        reasons.push(`INVALID_ATTRIBUTION_VALUE:${pathLabel}`);
        return false;
    }
    state.seen.add(value);
    let hasNonEmptyString = false;
    try {
        const isArr = Array.isArray(value);
        const proto = Object.getPrototypeOf(value);
        if (isArr ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) {
            reasons.push(`INVALID_ATTRIBUTION_VALUE:${pathLabel}`);
            return false;
        }
        if (Object.getOwnPropertySymbols(value).length > 0) {
            reasons.push(`SYMBOL_KEY_REJECTED:${pathLabel}`);
            return false;
        }
        const own = Reflect.ownKeys(value);
        if (!isArr && own.length > SC05_MAX_ATTRIBUTION_KEYS) {
            reasons.push(`ATTRIBUTION_TOO_MANY_KEYS:${pathLabel}`);
            return false;
        }
        if (isArr) {
            if (value.length > SC05_MAX_WITNESS_IDS) {
                reasons.push(`ATTRIBUTION_TOO_LONG:${pathLabel}`);
                return false;
            }
            if (own.length !== value.length + 1) {
                reasons.push(`INVALID_ATTRIBUTION_VALUE:${pathLabel}`);
                return false;
            }
            for (let i = 0; i < value.length; i += 1) {
                const desc = Object.getOwnPropertyDescriptor(value, String(i));
                if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined || !desc.enumerable) {
                    reasons.push(`INVALID_ATTRIBUTION_VALUE:${pathLabel}[${i}]`);
                    return false;
                }
                if (inspectPlainAttributionValue(desc.value, `${pathLabel}[${i}]`, reasons, state, depth + 1)) {
                    hasNonEmptyString = true;
                }
            }
            return hasNonEmptyString;
        }
        for (const key of own) {
            if (typeof key !== 'string') {
                reasons.push(`SYMBOL_KEY_REJECTED:${pathLabel}`);
                return false;
            }
            if (FORBIDDEN_PROTO_KEYS.has(key)) {
                reasons.push(`PROTOTYPE_POLLUTION_REJECTED:${pathLabel}.${key}`);
                return false;
            }
            if (SC05_SPOOF_KEY_SET.has(key)) {
                reasons.push(`SPOOF_KEY_REJECTED:${pathLabel}.${key}`);
                return false;
            }
            if (key.length > SC05_MAX_ATTRIBUTION_KEY_LEN) reasons.push(`ATTRIBUTION_KEY_TOO_LONG:${pathLabel}.${key}`);
            if (CONTROL_FORMAT_CHAR_RE.test(key)) reasons.push(`CONTROL_CHAR_REJECTED:${pathLabel}.${key}`);
            if (HAN_CHAR_RE.test(key)) reasons.push(`HAN_CHAR_LEAKED:${pathLabel}.${key}`);
            if (PRIVATE_LEAK_RE.test(key)) reasons.push(`PRIVATE_LEAK_DETECTED:${pathLabel}.${key}`);
            const desc = Object.getOwnPropertyDescriptor(value, key);
            if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined || !desc.enumerable) {
                reasons.push(`NON_DATA_DESCRIPTOR_REJECTED:${pathLabel}.${key}`);
                return false;
            }
            if (inspectPlainAttributionValue(desc.value, `${pathLabel}.${key}`, reasons, state, depth + 1)) {
                hasNonEmptyString = true;
            }
        }
    } catch {
        reasons.push(`INVALID_ATTRIBUTION_VALUE:${pathLabel}`);
        return false;
    } finally {
        state.seen.delete(value);
    }
    return hasNonEmptyString;
}

/**
 * Pure, INERT SC-05 4-axis lifecycle DTO validator.
 * Never activates Scope-006 keys, never promotes release status, and keeps `scope005PublicServingAllowed: false`.
 */
export function validateScope006FourAxisLifecycleDto(dto) {
    const fail = (reasonCodes) => deepFreeze({
        ok: false,
        schema: SCOPE006_READINESS_SCHEMA,
        status: 'INVALID',
        reasonCodes: [...new Set(reasonCodes)],
        axes: null,
        witnessIds: null,
        ...SCOPE006_GOVERNANCE_LOCKS,
    });

    if (isProxyValue(dto)) return fail(['PROXY_REJECTED']);
    if (dto === null || typeof dto !== 'object' || Array.isArray(dto)) return fail(['INVALID_DTO']);

    const reasons = [];
    let ownKeys;
    const rawValues = Object.create(null);
    try {
        const proto = Object.getPrototypeOf(dto);
        if (proto !== Object.prototype && proto !== null) return fail(['INVALID_PROTOTYPE']);
        if (Object.getOwnPropertySymbols(dto).length > 0) return fail(['SYMBOL_KEY_REJECTED']);
        ownKeys = Reflect.ownKeys(dto);
        for (const key of ownKeys) {
            if (typeof key !== 'string') return fail(['SYMBOL_KEY_REJECTED']);
            if (FORBIDDEN_PROTO_KEYS.has(key)) return fail([`PROTOTYPE_POLLUTION_REJECTED:${key}`]);
            const desc = Object.getOwnPropertyDescriptor(dto, key);
            if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined || !desc.enumerable) {
                return fail([`NON_DATA_DESCRIPTOR_REJECTED:${key}`]);
            }
            if (!SC05_FOUR_AXIS_DTO_KEY_SET.has(key)) {
                if (SC05_SPOOF_KEY_SET.has(key)) {
                    reasons.push(`SPOOF_KEY_REJECTED:${key}`);
                } else {
                    reasons.push(`UNEXPECTED_KEY:${key}`);
                }
                continue;
            }
            rawValues[key] = desc.value;
        }
    } catch {
        return fail(['INVALID_DTO']);
    }

    for (const reqKey of SC05_FOUR_AXIS_DTO_KEYS) {
        if (!Object.hasOwn(rawValues, reqKey)) {
            reasons.push(`MISSING_REQUIRED_KEY:${reqKey}`);
        }
    }

    for (const axis of SC05_FOUR_AXIS_NAMES) {
        if (Object.hasOwn(rawValues, axis)) {
            const val = rawValues[axis];
            if (typeof val !== 'string' || !SC05_FOUR_AXIS_ENUM_SETS[axis].has(val)) {
                reasons.push(`INVALID_AXIS_VALUE:${axis}`);
            }
        }
    }

    const validatedWitnessIds = [];
    if (Object.hasOwn(rawValues, 'witnessIds')) {
        const w = rawValues.witnessIds;
        if (isProxyValue(w)) {
            reasons.push('PROXY_REJECTED:witnessIds');
        } else if (!Array.isArray(w) || Object.getPrototypeOf(w) !== Array.prototype || Object.getOwnPropertySymbols(w).length > 0) {
            reasons.push('INVALID_WITNESS_IDS');
        } else if (w.length > SC05_MAX_WITNESS_IDS) {
            reasons.push('WITNESS_IDS_TOO_MANY');
        } else if (Reflect.ownKeys(w).length !== w.length + 1) {
            reasons.push('INVALID_WITNESS_IDS');
        } else {
            for (let i = 0; i < w.length; i += 1) {
                const desc = Object.getOwnPropertyDescriptor(w, String(i));
                if (!desc || !Object.hasOwn(desc, 'value') || desc.get !== undefined || desc.set !== undefined || !desc.enumerable) {
                    reasons.push('INVALID_WITNESS_IDS');
                    break;
                }
                const wid = desc.value;
                if (
                    typeof wid !== 'string'
                    || wid.trim().length === 0
                    || wid.length > SC05_MAX_WITNESS_ID_LEN
                    || !SAFE_WITNESS_ID_RE.test(wid)
                    || HAN_CHAR_RE.test(wid)
                    || PRIVATE_LEAK_RE.test(wid)
                ) {
                    reasons.push(`INVALID_WITNESS_ID:${i}`);
                } else {
                    validatedWitnessIds.push(wid);
                }
            }
        }
    }

    if (Object.hasOwn(rawValues, 'sourceAttribution')) {
        const sa = rawValues.sourceAttribution;
        if (isProxyValue(sa)) {
            reasons.push('PROXY_REJECTED:sourceAttribution');
        } else if (typeof sa === 'string') {
            if (sa.trim().length === 0) reasons.push('EMPTY_SOURCE_ATTRIBUTION');
            if (sa.length > SC05_MAX_ATTRIBUTION_STR_LEN) reasons.push('ATTRIBUTION_TOO_LONG:sourceAttribution');
            if (CONTROL_FORMAT_CHAR_RE.test(sa)) reasons.push('CONTROL_CHAR_REJECTED:sourceAttribution');
            if (HAN_CHAR_RE.test(sa)) reasons.push('HAN_CHAR_LEAKED:sourceAttribution');
            if (PRIVATE_LEAK_RE.test(sa)) reasons.push('PRIVATE_LEAK_DETECTED:sourceAttribution');
        } else if (sa !== null && typeof sa === 'object' && !Array.isArray(sa)) {
            const hasText = inspectPlainAttributionValue(sa, 'sourceAttribution', reasons);
            if (!hasText && !reasons.some((r) => r.includes('sourceAttribution'))) {
                reasons.push('EMPTY_SOURCE_ATTRIBUTION');
            }
        } else {
            reasons.push('INVALID_SOURCE_ATTRIBUTION');
        }
    }

    if (Object.hasOwn(rawValues, 'winner') && rawValues.winner !== null) reasons.push('WINNER_MUST_BE_NULL');
    if (Object.hasOwn(rawValues, 'netting') && rawValues.netting !== false) reasons.push('NETTING_MUST_BE_FALSE');
    if (Object.hasOwn(rawValues, 'scoring') && rawValues.scoring !== 'NONE') reasons.push('SCORING_MUST_BE_NONE');
    if (Object.hasOwn(rawValues, 'publication') && rawValues.publication !== 'WITHHELD') reasons.push('PUBLICATION_MUST_BE_WITHHELD');

    if (reasons.length > 0) return fail(reasons);

    return deepFreeze({
        ok: true,
        schema: SCOPE006_READINESS_SCHEMA,
        status: 'VALID_INERT',
        reasonCodes: [],
        axes: {
            thanhCach: rawValues.thanhCach,
            phaCach: rawValues.phaCach,
            bienCach: rawValues.bienCach,
            cuuGiai: rawValues.cuuGiai,
        },
        witnessIds: validatedWitnessIds,
        ...SCOPE006_GOVERNANCE_LOCKS,
    });
}

/**
 * Pure Layer-3 structural verification of an authored candidate package (`candidate.authored.json`)
 * against the Scope-006 readiness roster and shared catalog definition (zero fs, strictly Layer-3).
 */
export function verifyCandidatePackageStructuralPinning(pkg) {
    const check = inspectSafePlainData(pkg, '$pkg', { nodes: 0, seen: new WeakSet() }, 0, false);
    if (!check.ok || !pkg || typeof pkg !== 'object') {
        return deepFreeze({ ok: false, reasonCodes: ['INVALID_CANDIDATE_PACKAGE'], ...SCOPE006_GOVERNANCE_LOCKS });
    }
    const reasons = [];
    if (pkg.publication !== 'WITHHELD') reasons.push('PUBLICATION_MUST_BE_WITHHELD');
    if (pkg.reviewStatus !== 'NOT_REVIEWED') reasons.push('REVIEW_STATUS_MUST_BE_NOT_REVIEWED');
    if (pkg.interpretationAllowed !== false) reasons.push('INTERPRETATION_ALLOWED_MUST_BE_FALSE');

    const cand = Array.isArray(pkg.candidates) && pkg.candidates.length === 1 ? pkg.candidates[0] : null;
    if (!cand) {
        return deepFreeze({ ok: false, reasonCodes: ['CANDIDATE_MISSING'], ...SCOPE006_GOVERNANCE_LOCKS });
    }

    const entry = ROSTER_BY_KEY.get(pkg.definitionRef?.definitionId)
        ?? ROSTER_BY_KEY.get(cand.definitionId)
        ?? ROSTER_BY_KEY.get(pkg.definitionRef?.formationId)
        ?? ROSTER_BY_KEY.get(cand.formationId);
    if (!entry) reasons.push('UNKNOWN_ROSTER_FORMATION');

    const refDig = pkg.definitionRef?.definitionDigestV1;
    const candDig = cand.definitionDigestV1;
    if (typeof refDig !== 'string' || !/^[0-9a-f]{64}$/.test(refDig)) reasons.push('DEFINITION_DIGEST_MISSING_OR_MALFORMED');
    if (candDig !== refDig) reasons.push('CANDIDATE_DEFINITION_DIGEST_MISMATCH');

    const def = entry ? DEF_BY_KEY.get(entry.definitionId) : null;
    if (entry && !def) {
        reasons.push('CATALOG_DEFINITION_MISSING');
    } else if (def) {
        const expectedCanonicalDigest = canonicalDefDigest(def);
        if (expectedCanonicalDigest !== refDig) {
            reasons.push('CATALOG_DEFINITION_DIGEST_MISMATCH');
        }
        if (typeof def.definitionDigestV1 === 'string' && def.definitionDigestV1 !== refDig) {
            reasons.push('EMBEDDED_CATALOG_DIGEST_MISMATCH');
        }
    }
    if (entry && (pkg.definitionRef?.definitionId !== entry.definitionId || cand.definitionId !== entry.definitionId)) {
        reasons.push('DEFINITION_ID_MISMATCH');
    }
    const allowedUnitIds = entry?.definitionId === 'W3-DISP-23-DINGGUI_25'
        ? [entry.unitId, 'P3:formation:minh_loc_am_loc_w1:1']
        : entry ? [entry.unitId] : [];
    if (entry && !allowedUnitIds.includes(cand.unitId)) {
        reasons.push('UNIT_ID_MISMATCH');
    }

    const sources = Array.isArray(pkg.sources) ? pkg.sources : [];
    for (const s of sources) {
        if (s?.hashMethod === 'LF_SPAN_NO_TERMINAL_LF') {
            if (s.sourceAuthentication !== 'UNRESOLVED' || s.rights !== 'UNRESOLVED') {
                reasons.push(`SOURCE_STATUS_MUST_BE_UNRESOLVED:${s.id}`);
            }
        }
    }

    const editorial = cand.editorial ?? {};
    const fields = ['paragraphs', 'conditionVi', 'exclusionVi', 'cautionVi', 'detailVi', 'relationNoticeVi', 'attributionVi', 'sourceDisclosureVi'];
    for (const f of fields) {
        const val = editorial[f];
        const text = Array.isArray(val) ? val.join('\n') : String(val ?? '');
        if (!text.trim()) reasons.push(`EMPTY_EDITORIAL_FIELD:${f}`);
        if (HAN_CHAR_RE.test(text)) reasons.push(`HAN_CHAR_LEAKED:${f}`);
    }

    return deepFreeze({
        ok: reasons.length === 0,
        formationId: entry?.formationId ?? cand.formationId ?? null,
        definitionId: entry?.definitionId ?? cand.definitionId ?? null,
        bucket: entry?.bucket ?? pkg.eligibilityBucket ?? null,
        definitionDigestV1: refDig ?? null,
        reasonCodes: reasons,
        ...SCOPE006_GOVERNANCE_LOCKS,
    });
}
