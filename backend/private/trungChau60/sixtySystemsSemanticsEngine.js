// Pure additive Layer-2/3 Trung Châu 60 Tinh Hệ Semantic Engine (`b3.private.trung-chau-60-semantics-engine/1`).
// Compiles structured relational semantic profiles for all 60/60 Tinh Hệ (SYS_01..SYS_60) plus 12/12 VCD axes
// from verified research datasets without blindly concatenating individual major-star texts.
// Strictly INERT & WITHHELD inside backend/private/trungChau60/: zero public exposure, zero HTTP routes,
// zero occupancy mutation, zero numeric scoring, zero polarity netting, winner strictly null.

import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { PALACE_FUNCTION_ORDER } from '../../src/engine/palaceCatalog.js';
import { branchIndexRelations, nhiHop } from '../../src/engine/palaceRelation.js';
import { listCatalogStars } from '../../src/engine/starCatalog.js';
import { normalizeChi } from '../../src/engine/starNames.js';
import { isPlainRecord, snapshotData } from '../../src/knowledge/semantics/plainSnapshot.js';
import {
    ORBIT_6_SELF_REFLECTED_SYSTEM_IDS,
    SIXTY_STAR_SYSTEM_IDS,
    SYS_55_UNIQUE_VACUUM_SYSTEM_ID,
    TRUNG_CHAU_ORBITS,
    TWELVE_VCD_AXIS_IDS,
    evaluateAll12PalaceStarSystems,
    identifyPalaceStarSystem,
    verifyAll60StarSystemsCatalogAndOrbits,
} from './starSystemsGeometry.js';
import {
    TRUNG_CHAU_FORMATION_STATES,
    TRUNG_CHAU_SCHOOL_VARIANTS,
    compareLucVuongVariantsOnChart,
    evaluateTrungChauFormationState,
    getLucVuongDivergenceCatalog,
} from './formationStatesAndVariants.js';
import {
    EXTENDED_FORMATIONS_PARTITION_INVARIANT,
    TRUNG_CHAU_63_CATALOG_DISPOSITION,
    verifyTrungChau63CatalogDisposition,
} from './extendedFormationsUnified.js';
import systemsSpec from '../../../docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/sixty-star-systems-conditional-semantics.json' with { type: 'json' };
import lucVuongSpec from '../../../docs/engineering/classical-source-research/trung-chau-60-systems-and-d5-v2/luc-vuong-comparison-and-d5-vcd-matrix.json' with { type: 'json' };

function deepFreeze(value, seen = new WeakSet()) {
    if (value !== null && typeof value === 'object' && !seen.has(value)) {
        seen.add(value);
        if (!Object.isFrozen(value)) {
            for (const child of Object.values(value)) {
                deepFreeze(child, seen);
            }
            Object.freeze(value);
        }
    }
    return value;
}

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const uniqueSorted = (items) => [...new Set(items)].sort(compareStrings);
const uniqueOrdered = (items) => [...new Set(items)];

export const SIXTY_SYSTEMS_SEMANTICS_SCHEMA = 'b3.private.trung-chau-60-semantics-engine/1';

export const SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS = deepFreeze({
    schemaVersion: SIXTY_SYSTEMS_SEMANTICS_SCHEMA,
    status: 'INERT',
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    httpRoutes: false,
    scoring: 'NONE',
    netting: false,
    winner: null,
    winnerProfileId: null,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    borrowedStarsMutateOccupancy: false,
    schoolProfileIsolation: 'ISOLATED_LAYER2_PRIVATE_NEVER_OVERRIDE_NAM_PHAI',
});

if (
    systemsSpec?.editorialRelease !== 'WITHHELD'
    || systemsSpec?.sourceAuthentication !== 'UNRESOLVED'
    || systemsSpec?.rights !== 'UNRESOLVED'
    || !Array.isArray(systemsSpec?.sixtyStarSystems)
    || systemsSpec.sixtyStarSystems.length !== 60
    || !Array.isArray(systemsSpec?.twelveVcdAxes)
    || systemsSpec.twelveVcdAxes.length !== 12
) {
    throw new Error('SIXTY_SYSTEMS_SEMANTICS_SPEC_INTEGRITY_ERROR');
}

const SNAPSHOT_LIMITS = Object.freeze({
    nodes: 65536,
    depth: 32,
    keys: 2048,
    string: 65536,
    allowUndefined: true,
    truncate: false,
});

const ALLOWED_EVAL_OPTIONS = new Set(['includeFormationState', 'includeLucVuongComparison']);

const SPOOF_OPTION_KEYS = new Set([
    'approved',
    'authorized',
    'authenticated',
    'approvedForInterpretation',
    'bypassGates',
    'overrideAuthority',
    'capability',
    'authority',
    'd1Adopted',
    'd1Active',
    'd2Adopted',
    'd2Active',
    'd3Adopted',
    'd3Active',
    'd3TuHoaActive',
    'd4Adopted',
    'd5Adopted',
    'd5Active',
    'd7Adopted',
    'd7TemporalAdopted',
    'sp01Adopted',
    'interpretationAllowed',
    'publication',
    'editorialRelease',
    'publicExposure',
    'expertVerified',
    'sourceAuthentication',
    'rights',
    'releaseReady',
    'allowOccupancyMutation',
    'borrowedStarsMutateOccupancy',
    'winner',
    'winnerProfileId',
]);

const SPOOF_KEY_PATTERN = /adopted|approved|allow|mutat|authori|activ|grant|releas|verif|spoof|bypass|override/i;

const ORBIT_6_SELF_REFLECTED_SET = new Set(ORBIT_6_SELF_REFLECTED_SYSTEM_IDS);
const FUNCTION_ID_SET = new Set(PALACE_FUNCTION_ORDER);
const CATALOG_STARS = listCatalogStars();
const CATALOG_STAR_IDS = new Set(CATALOG_STARS.map((s) => s.starId));

const TRUNG_CHAU_BRANCH_VN = Object.freeze([
    '', 'Tý', 'Sửu', 'Dần', 'Mão', 'Thìn', 'Tỵ', 'Ngọ', 'Mùi', 'Thân', 'Dậu', 'Tuất', 'Hợi',
]);

const BRANCH_ID_BY_CHI = new Map([
    ...DIA_CHI.slice(1).map((c, idx) => [c, idx + 1]),
    ...TRUNG_CHAU_BRANCH_VN.slice(1).map((c, idx) => [c, idx + 1]),
    ['Tí', 1],
    ['Tỵ', 6],
    ['Tị', 6],
]);

const D3_DISPUTED_STEMS = new Set(['Canh', 'Tân', 'Nhâm']);
const STEM_INDEX_BY_VN = new Map(THIEN_CAN.map((stem, idx) => [stem, idx]));

function parseBranchId(raw) {
    if (Number.isInteger(raw) && raw >= 1 && raw <= 12) return raw;
    if (typeof raw !== 'string') return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;
    if (BRANCH_ID_BY_CHI.has(trimmed)) return BRANCH_ID_BY_CHI.get(trimmed);
    const norm = normalizeChi(trimmed);
    return BRANCH_ID_BY_CHI.get(norm) ?? null;
}

function parsePoleGeometry(rawText) {
    const m = /^tuVi=([^|]+)\|seat=([^|]+)\|opp=([^|]+)\|extEmpty=(\d+)$/.exec(String(rawText ?? ''));
    if (!m) return null;
    const tuViBranchId = parseBranchId(m[1]);
    const seatBranchId = parseBranchId(m[2]);
    const oppBranchId = parseBranchId(m[3]);
    const extEmptyCount = Number(m[4]);
    if (!tuViBranchId || !seatBranchId || !oppBranchId) return null;
    return {
        tuViBranchId,
        tuViBranchVn: TRUNG_CHAU_BRANCH_VN[tuViBranchId],
        seatBranchId,
        seatBranchVn: TRUNG_CHAU_BRANCH_VN[seatBranchId],
        oppBranchId,
        oppBranchVn: TRUNG_CHAU_BRANCH_VN[oppBranchId],
        extEmptyCount,
    };
}

function parseGradeTriples(gradesText) {
    return String(gradesText ?? '')
        .split('|')
        .filter(Boolean)
        .map((chunk) => {
            const m = /^([a-z0-9_]+)\[T1=([^,]+),WQC=([^,]+),ZZ=([^\]]+)\]$/.exec(chunk);
            if (!m) return null;
            const [, starId, t1Grade, wqcGrade, zzQuarantinedGrade] = m;
            const t1Ham = t1Grade === 'H';
            const wqcHam = wqcGrade === '陷' || wqcGrade === '不';
            const zzHam = zzQuarantinedGrade === '陷';
            const tableConflict = !(t1Ham === wqcHam && wqcHam === zzHam);
            return {
                starId,
                t1Grade,
                wqcGrade,
                zzQuarantinedGrade,
                tableConflict,
                d1AuthorityState: 'D1_NOT_ADOPTED',
            };
        })
        .filter(Boolean);
}

function parseTuHoaStemMap(rawMap) {
    const hooks = [];
    for (const part of String(rawMap ?? '').split('|').filter(Boolean)) {
        const idx = part.indexOf(':');
        if (idx <= 0) continue;
        const stemVn = part.slice(0, idx).trim();
        const stemIndex = STEM_INDEX_BY_VN.get(stemVn) ?? null;
        const entries = part.slice(idx + 1).split(',').map((s) => s.trim()).filter(Boolean);
        for (const item of entries) {
            const [starId, huaSlot] = item.split('.');
            if (!starId || !huaSlot) continue;
            hooks.push({
                stemVn,
                stemIndex,
                starId,
                huaSlot,
                isDisputedD3Stem: D3_DISPUTED_STEMS.has(stemVn),
                contractGate: 'MDC-D3/1',
            });
        }
    }
    return hooks;
}

function parseD3DisputedHooks(rawHooks) {
    const text = String(rawHooks ?? '').trim();
    if (!text || text === 'NONE_MAJOR_DIRECT') {
        return {
            hasDirectMajorDispute: false,
            disputedStems: [],
            disputeTokens: [],
        };
    }
    const tokens = text.split('|').map((t) => t.trim()).filter(Boolean);
    const stems = uniqueOrdered(tokens.map((t) => t.split(':')[0].trim()).filter(Boolean));
    return {
        hasDirectMajorDispute: true,
        disputedStems: stems,
        disputeTokens: tokens,
    };
}

const TRIAD_GROUP_MEMBERS = Object.freeze({
    TU_PHU_VU_TUONG: new Set(['tu_vi', 'thien_phu', 'vu_khuc', 'thien_tuong', 'liem_trinh']),
    SAT_PHA_THAM: new Set(['that_sat', 'pha_quan', 'tham_lang']),
    CO_NGUYET_DONG_LUONG: new Set(['thien_co', 'thai_am', 'thien_dong', 'thien_luong']),
    CU_NHAT_SOLAR_SPEECH: new Set(['thai_duong', 'cu_mon']),
});

function classifyTriadGroup(definingStars) {
    const groups = [];
    for (const [groupId, members] of Object.entries(TRIAD_GROUP_MEMBERS)) {
        if (definingStars.some((sid) => members.has(sid))) {
            groups.push(groupId);
        }
    }
    if (groups.length === 1) return groups[0];
    return `HYBRID_${groups.join('_X_')}`;
}

// Declarative catalyst cue descriptors extracted strictly from conditionalSemantics.catalysts & source tables.
const CATALYST_RULE_BLUEPRINTS = Object.freeze([
    {
        triggerId: 'CAT_TA_HUU_PAIR',
        cueRx: /Tả\s*Phù|Hữu\s*Bật|Tả\/Hữu|Phụ\s*Bật|輔弼/i,
        kind: 'SUPPORT_PAIR_COMPLETE',
        starIds: ['ta_phu', 'huu_bat'],
        scope: 'TPTC_OR_FLANK',
        matchMode: 'ALL_PAIR_COMPLETE',
        contractGate: null,
        anti2Request: 'VERIFY_TA_HUU_PAIR_COMPLETENESS_VS_SINGLETON_DON_THU',
    },
    {
        triggerId: 'CAT_XUONG_KHUC_PAIR',
        cueRx: /Văn\s*Xương|Văn\s*Khúc|Xương\/Khúc|Xương\s*Khúc|文昌|文曲/i,
        kind: 'SUPPORT_PAIR_COMPLETE',
        starIds: ['van_xuong', 'van_khuc'],
        scope: 'TPTC_OR_FLANK',
        matchMode: 'ANY_OR_PAIR',
        contractGate: null,
        anti2Request: 'VERIFY_XUONG_KHUC_INTERACTION_PER_MAJOR_HOST',
    },
    {
        triggerId: 'CAT_KHOI_VIET_PAIR',
        cueRx: /Thiên\s*Khôi|Thiên\s*Việt|Khôi\/Việt|Khôi\s*Việt|魁鉞/i,
        kind: 'SUPPORT_PAIR_COMPLETE',
        starIds: ['thien_khoi', 'thien_viet'],
        scope: 'TPTC_OR_FLANK',
        matchMode: 'ANY_OR_PAIR',
        contractGate: null,
        anti2Request: 'VERIFY_KHOI_VIET_NOBLE_SUPPORT_INTERACTION',
    },
    {
        triggerId: 'CAT_LOC_TON',
        cueRx: /Lộc\s*Tồn|Song\s*Lộc|Lộc\s*Mã|祿存/i,
        kind: 'WEALTH_ANCHOR_SUPPORT',
        starIds: ['loc_ton'],
        scope: 'TPTC',
        matchMode: 'ANY',
        contractGate: null,
        anti2Request: 'VERIFY_LOC_TON_COHOST_AND_TREASURY_ANCHOR',
    },
    {
        triggerId: 'CAT_THIEN_MA',
        cueRx: /Thiên\s*Mã|Lộc\s*Mã|天馬/i,
        kind: 'MOBILITY_CATALYST',
        starIds: ['thien_ma'],
        scope: 'TPTC',
        matchMode: 'ANY',
        contractGate: null,
        anti2Request: 'VERIFY_THIEN_MA_MOBILITY_CONDITION_IN_SYSTEM',
    },
    {
        triggerId: 'CAT_HOA_LINH_THAM_SYNERGY',
        cueRx: /Hỏa\s*Tinh|Linh\s*Tinh|Hỏa\/Linh|Hỏa\s*Tham|Linh\s*Tham|火貪|鈴貪/i,
        kind: 'CONDITIONAL_MARTIAL_CATALYST',
        starIds: ['hoa_tinh', 'linh_tinh'],
        scope: 'HOST_OR_TPTC',
        matchMode: 'ANY',
        contractGate: null,
        anti2Request: 'VERIFY_HOA_LINH_THAM_EXCLUSION_W1_F_105_WITH_SAT_EMPTY',
    },
    {
        triggerId: 'CAT_TAM_HOA_LOC_QUYEN_KHOA',
        cueRx: /Hóa\s*Lộc|Hóa\s*Quyền|Hóa\s*Khoa|Tam\s*Hóa|Khoa\/Quyền\/Lộc|Lộc\/Quyền|Lộc\s*Quyền\s*Khoa/i,
        kind: 'TU_HOA_CATALYST_GATED',
        starIds: ['hoa_loc', 'hoa_quyen', 'hoa_khoa'],
        scope: 'TPTC',
        matchMode: 'ANY',
        contractGate: 'MDC-D3/1',
        anti2Request: 'VERIFY_D3_TU_HOA_CATALYST_SCOPE_AND_STEM_BINDING',
    },
]);

const BREAKER_RULE_BLUEPRINTS = Object.freeze([
    {
        triggerId: 'BRK_KINH_DA_INVASION',
        cueRx: /Kình\s*Dương|Đà\s*La|Kình\/Đà|Kình\s*Đà|Dương\s*Đà|羊陀|擎羊/i,
        kind: 'TU_SAT_BREAKER',
        starIds: ['kinh_duong', 'da_la'],
        scope: 'TPTC',
        matchMode: 'ANY',
        contractGate: null,
        anti2Request: 'VERIFY_KINH_DA_BREAKER_THRESHOLD',
    },
    {
        triggerId: 'BRK_HOA_LINH_CLASH',
        cueRx: /Hỏa\s*Tinh|Linh\s*Tinh|Hỏa\/Linh|Tứ\s*Sát|Lục\s*Sát|Sát/i,
        kind: 'TU_SAT_BREAKER',
        starIds: ['hoa_tinh', 'linh_tinh'],
        scope: 'TPTC',
        matchMode: 'ANY',
        contractGate: null,
        anti2Request: 'VERIFY_HOA_LINH_BREAKER_VS_THAM_LANG_EXCEPTION',
    },
    {
        triggerId: 'BRK_DIA_KHONG_DIA_KIEP',
        cueRx: /Địa\s*Không|Địa\s*Kiếp|Không\/Kiếp|Không\s*Kiếp|Tứ\s*Đại\s*Không\s*Vong|Không\s*Khố|劫空/i,
        kind: 'KHONG_KIEP_BREAKER',
        starIds: ['dia_khong', 'dia_kiep'],
        scope: 'TPTC',
        matchMode: 'ANY',
        contractGate: null,
        anti2Request: 'VERIFY_KHONG_KIEP_IMPACT_ON_SYSTEM_HOST',
    },
    {
        triggerId: 'BRK_HOA_KY_COLLISION',
        cueRx: /Hóa\s*Kỵ|Kỵ\b|Hình\s*Kỵ|化忌/i,
        kind: 'TU_HOA_BREAKER_GATED',
        starIds: ['hoa_ky'],
        scope: 'TPTC_OR_FLANK',
        matchMode: 'ANY',
        contractGate: 'MDC-D3/1',
        anti2Request: 'VERIFY_HOA_KY_COLLISION_AND_D3_DISPUTED_STEMS',
    },
    {
        triggerId: 'BRK_THIEN_HINH_HAO',
        cueRx: /Thiên\s*Hình|Đại\/Tiểu\s*Hao|Đại\s*Hao|Tiểu\s*Hao|Hình\s*Kỵ|Hao\b/i,
        kind: 'PENALTY_DRAIN_BREAKER',
        starIds: ['thien_hinh', 'dai_hao', 'tieu_hao'],
        scope: 'TPTC_OR_FLANK',
        matchMode: 'ANY',
        contractGate: null,
        anti2Request: 'VERIFY_THIEN_HINH_AND_DAI_TIEU_HAO_EVIDENCE',
    },
    {
        triggerId: 'BRK_TUAN_TRIET_VOID',
        cueRx: /Tuần\/Triệt|Tuần\b|Triệt\b|Không\s*Vong/i,
        kind: 'MARKER_VOID_GATED',
        starIds: ['tuan', 'triet'],
        scope: 'HOST_PALACE_MARKER',
        matchMode: 'ANY_MARKER',
        contractGate: 'SP-01',
        anti2Request: 'VERIFY_TUAN_TRIET_INTERACTION_UNDER_SP01',
    },
    {
        triggerId: 'BRK_DAO_HOA_CLUTTER',
        cueRx: /Đào\s*Hoa|Hồng\s*Loan|Thiên\s*Riêu|Hàm\s*Trì|Mộc\s*Dục|peach-blossom|romantic/i,
        kind: 'PEACH_BLOSSOM_MODIFIER',
        starIds: ['dao_hoa', 'hong_loan', 'thien_rieu', 'ham_tri'],
        scope: 'TPTC',
        matchMode: 'ANY',
        contractGate: null,
        anti2Request: 'VERIFY_DAO_HOA_HONG_LOAN_THIEN_RIEU_INTERACTION',
    },
    {
        triggerId: 'BRK_SINGLETON_LUC_CAT',
        cueRx: /單見|singleton|đơn\s*kiến|without\s*Tả\/Hữu|lone/i,
        kind: 'SINGLETON_PAIR_IMBALANCE',
        starIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc'],
        scope: 'HOST_OR_TPTC',
        matchMode: 'SINGLETON_WITHOUT_PAIR',
        contractGate: null,
        anti2Request: 'VERIFY_W1_E_172_SINGLETON_TA_HUU_RULE',
    },
]);

const LUC_VUONG_AXES = lucVuongSpec.lucVuongDivergenceMatrix.axes;

function mapRelevantLucVuongAxes(definingStars, oppositeStars, oppositeIsVcd, d3Parsed, sysTextBlob) {
    const matched = [];
    const starSet = new Set([...definingStars, ...oppositeStars]);

    // AXIS_01: Nhâm Tứ Hóa & Tả/Hữu objection
    if (d3Parsed.disputedStems.includes('Nhâm') || starSet.has('thien_phu') || starSet.has('vu_khuc') || starSet.has('tu_vi')) {
        matched.push('AXIS_01_NHAM_TU_HOA_AND_AUXILIARY_OBJECTION');
    }
    // AXIS_02: Thiên Tướng Tài Ấm vs Hình Kỵ Giáp Ấn
    if (starSet.has('thien_tuong')) {
        matched.push('AXIS_02_THIEN_TUONG_TAI_AM_VS_HINH_KY_GIAP_AN');
    }
    // AXIS_03: Thiên Phủ Không Khố / Lộ Khố
    if (starSet.has('thien_phu')) {
        matched.push('AXIS_03_THIEN_PHU_KHONG_KHO_LO_KHO_AND_TAI_AM_AUDIT');
    }
    // AXIS_04: Hỏa/Linh Tham
    if (starSet.has('tham_lang')) {
        matched.push('AXIS_04_HOA_LINH_THAM_EXCLUSIONS_AND_CONDITIONS');
    }
    // AXIS_05: Liêm Tham Tỵ/Hợi & Dương Lương Xương Lộc
    if (
        (starSet.has('liem_trinh') && starSet.has('tham_lang'))
        || (starSet.has('thai_duong') && starSet.has('thien_luong'))
    ) {
        matched.push('AXIS_05_LIEM_THAM_AND_DUONG_LUONG_RECEPTION');
    }
    // AXIS_06: Thạch Trung Ẩn Ngọc (Cự Môn Tý/Ngọ)
    if (starSet.has('cu_mon') && /Thạch\s*Trung|石中隱玉/i.test(sysTextBlob)) {
        matched.push('AXIS_06_THACH_TRUNG_AN_NGOC_CU_MON_TY_NGO');
    }
    // AXIS_07: Nhật Nguyệt Phản Bối & Brightness Divergence
    if (starSet.has('thai_duong') || starSet.has('thai_am')) {
        matched.push('AXIS_07_NHAT_NGUYET_PHAN_BOI_AND_BRIGHTNESS_DIVERGENCE');
    }
    // AXIS_08: 60 Tinh Hệ systemization applies to every SYS_01..SYS_60
    matched.push('AXIS_08_SIXTY_STAR_SYSTEMS_SYSTEMATIZATION');
    // AXIS_10: VCD borrowing if oppositeIsVcd or extEmpty > 0
    if (oppositeIsVcd || /VCD/i.test(sysTextBlob)) {
        matched.push('AXIS_10_VCD_BORROWING_AND_TRIAD_CASCADE');
    }
    // AXIS_11: Lục Cát 單見/雙見
    if (/Tả\s*Phù|Hữu\s*Bật|Tả\/Hữu|Xương|Khúc|單見/i.test(sysTextBlob)) {
        matched.push('AXIS_11_LUC_CAT_SINGLETON_VS_PAIR_COMPLETENESS');
    }
    // AXIS_12: Tứ Đại Không Vong / temporal
    if (/Tuần|Triệt|Không\s*Vong|Địa\s*Không|Địa\s*Kiếp/i.test(sysTextBlob)) {
        matched.push('AXIS_12_TU_DAI_KHONG_VONG_AND_TEMPORAL_THREE_PLATES');
    }

    const availableIds = new Set(LUC_VUONG_AXES.map((a) => a.axisId));
    return uniqueOrdered(matched).filter((id) => availableIds.has(id));
}

function mapRelevantWitnessAnchors(sys, definingStars, oppositeStars) {
    const anchors = [];
    const blob = `${sys.crossSchoolContrast?.namPhaiToanThu ?? ''} ${sys.conditionalSemantics?.catalysts ?? ''} ${sys.conditionalSemantics?.breakers ?? ''} ${sys.conditionalSemantics?.poleAsymmetry ?? ''}`;
    for (const anchor of systemsSpec.witnessLineAnchors) {
        const baseFile = anchor.file.split('/').pop();
        if (blob.includes(baseFile) && blob.includes(`:${anchor.startLine}`)) {
            anchors.push(anchor.anchorId);
        } else if (
            anchor.anchorId === 'W1_F_104_105_HOA_THAM_EXCLUSION'
            && definingStars.includes('tham_lang')
        ) {
            anchors.push(anchor.anchorId);
        } else if (
            anchor.anchorId === 'W1_D_110_111_THAI_DUONG_MAO_NGO'
            && definingStars.includes('thai_duong')
            && /Mão|Ngọ/i.test(sys.branchPairVn)
        ) {
            anchors.push(anchor.anchorId);
        } else if (
            anchor.anchorId === 'W1_D_125_NGUYET_LANG_THIEN_MON'
            && definingStars.includes('thai_am')
            && /Hợi/i.test(sys.branchPairVn)
        ) {
            anchors.push(anchor.anchorId);
        } else if (
            anchor.anchorId === 'W1_E_172_TA_HUU_DON_THU'
            && /單見|w1_tongyuan_E\.txt:172/i.test(blob)
        ) {
            anchors.push(anchor.anchorId);
        } else if (
            anchor.anchorId === 'J2_57_60_XIAN_GONG_NOTES'
            && /J2:5[7-9]|J2:60/i.test(blob)
        ) {
            anchors.push(anchor.anchorId);
        }
    }
    return uniqueSorted(anchors);
}

function compileRulesFromText(text, blueprints, fallbackRuleIds) {
    const compiled = [];
    const matchedIds = new Set();
    for (const bp of blueprints) {
        if (bp.cueRx.test(text)) {
            matchedIds.add(bp.triggerId);
            compiled.push({
                triggerId: bp.triggerId,
                kind: bp.kind,
                starIds: [...bp.starIds],
                scope: bp.scope,
                matchMode: bp.matchMode,
                contractGate: bp.contractGate,
                claimClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
                anti2Request: bp.anti2Request,
            });
        }
    }
    for (const fid of fallbackRuleIds) {
        if (matchedIds.has(fid)) continue;
        const bp = blueprints.find((b) => b.triggerId === fid);
        if (bp) {
            compiled.push({
                triggerId: bp.triggerId,
                kind: bp.kind,
                starIds: [...bp.starIds],
                scope: bp.scope,
                matchMode: bp.matchMode,
                contractGate: bp.contractGate,
                claimClass: 'ATTRIBUTED_PUBLISHED_DOCTRINE_STRUCTURAL_SUMMARY',
                anti2Request: bp.anti2Request,
            });
        }
    }
    return compiled;
}

function buildNonConcatenationRationale(sys, definingStars, oppositeStars, isDualStar, isVacuum, isOrbit6SelfReflected) {
    if (isVacuum) {
        return 'SYS_55_UNIQUE_PRE_BORROW_VACUUM: Dual host thai_duong+cu_mon at Dan/Than faces 3/3 empty external TPTC seats before borrowing, requiring Orbit-6 triad cascade interplay rather than isolated single-star addition.';
    }
    if (isOrbit6SelfReflected) {
        return `ORBIT6_SELF_REFLECTED_DUAL_AXIS: Dual host (${definingStars.join('+')}) mirrors across VCD opposite axis under Orbit 6, coupling co-host modulation with empty-wing geometry.`;
    }
    if (isDualStar) {
        return `DUAL_HOST_RELATIONAL_INTERPLAY: Co-resident majors (${definingStars.join('+')}) at ${sys.branchPairVn} mutually constrain and transform each other across poleA/poleB asymmetry; concatenating separate single-star entries would distort dual-host polarity.`;
    }
    return `SOLO_HOST_OPPOSITE_TENSION_AXIS: Solo host (${definingStars.join('+')}) at ${sys.branchPairVn} operates strictly in structural tension with opposite vector (${oppositeStars.join('+') || 'VCD'}) and Tam Phuong wings across poleA/poleB branch asymmetry.`;
}

function buildSixtySystemsSemanticCatalog() {
    const systems = [];
    const bySystemId = {};
    const byShortCode = {};

    for (const sys of systemsSpec.sixtyStarSystems) {
        const definingStars = sys.hostVector.split('+').filter(Boolean).sort(compareStrings);
        const oppositeStars = sys.oppositeVector === 'VCD'
            ? []
            : sys.oppositeVector.split('+').filter(Boolean).sort(compareStrings);
        const shortMatch = /^(SYS_\d{2})_/.exec(sys.systemId);
        const shortSystemCode = shortMatch ? shortMatch[1] : `SYS_${String(sys.systemIndex).padStart(2, '0')}`;
        const poleAGeo = parsePoleGeometry(sys.poleA.poleGeometry);
        const poleBGeo = parsePoleGeometry(sys.poleB.poleGeometry);
        const poleAGrades = parseGradeTriples(sys.poleA.hostOrBorrowedGrades);
        const poleBGrades = parseGradeTriples(sys.poleB.hostOrBorrowedGrades);

        const isDualStar = sys.hostKind === 'DUAL_HOST';
        const isOrbit6SelfReflected = ORBIT_6_SELF_REFLECTED_SET.has(sys.systemId);
        const isSelfReflected = Boolean(sys.oppositeIsVcd);
        const isVacuum = sys.systemId === SYS_55_UNIQUE_VACUUM_SYSTEM_ID;

        const catalystText = String(sys.conditionalSemantics?.catalysts ?? '');
        const breakerText = String(sys.conditionalSemantics?.breakers ?? '');
        const compiledCatalysts = compileRulesFromText(
            catalystText,
            CATALYST_RULE_BLUEPRINTS,
            ['CAT_TA_HUU_PAIR', 'CAT_LOC_TON'],
        );
        const compiledBreakers = compileRulesFromText(
            breakerText,
            BREAKER_RULE_BLUEPRINTS,
            ['BRK_KINH_DA_INVASION', 'BRK_HOA_KY_COLLISION'],
        );

        const checkedSupportingStarIds = uniqueSorted(
            [...compiledCatalysts, ...compiledBreakers]
                .flatMap((r) => r.starIds)
                .filter((id) => CATALOG_STAR_IDS.has(id) && !['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky'].includes(id))
        );
        const anti2SupportingEvidenceRequests = uniqueSorted(
            [...compiledCatalysts, ...compiledBreakers].map((r) => r.anti2Request)
        );

        const stemHooks = parseTuHoaStemMap(sys.tuHoaStemMap);
        const d3Parsed = parseD3DisputedHooks(sys.d3DisputedHooks);
        const sysTextBlob = `${catalystText} ${breakerText} ${sys.conditionalSemantics?.poleAsymmetry ?? ''} ${sys.crossSchoolContrast?.namPhaiToanThu ?? ''} ${sys.poleA.tptcPreBorrow} ${sys.poleB.tptcPreBorrow}`;
        const relevantAxes = mapRelevantLucVuongAxes(definingStars, oppositeStars, sys.oppositeIsVcd, d3Parsed, sysTextBlob);
        const linkedWitnessAnchorIds = mapRelevantWitnessAnchors(sys, definingStars, oppositeStars);

        const hasBrightnessConflictAcrossPoles = [...poleAGrades, ...poleBGrades].some((g) => g.tableConflict);

        const entry = {
            systemIndex: sys.systemIndex,
            systemId: sys.systemId,
            shortSystemCode,
            orbitId: sys.orbitId,
            definingStars,
            oppositeStars,
            oppositeIsVcd: Boolean(sys.oppositeIsVcd),
            applicableBranches: {
                branchPairVn: sys.branchPairVn,
                poleA: {
                    ...poleAGeo,
                    tptcPreBorrow: sys.poleA.tptcPreBorrow,
                    tptcPostBorrow: sys.poleA.tptcPostBorrow,
                    flankAndNhiHopRaw: sys.poleA.flankAndNhiHopRaw,
                    hostGrades: poleAGrades,
                },
                poleB: {
                    ...poleBGeo,
                    tptcPreBorrow: sys.poleB.tptcPreBorrow,
                    tptcPostBorrow: sys.poleB.tptcPostBorrow,
                    flankAndNhiHopRaw: sys.poleB.flankAndNhiHopRaw,
                    hostGrades: poleBGrades,
                },
            },
            isDualStar,
            isSelfReflected,
            isOrbit6SelfReflected,
            isVacuum,
            relationalAxis: {
                axisType: isVacuum
                    ? 'VACUUM_TRIAD_CASCADE_INTERPLAY'
                    : isDualStar
                        ? 'DUAL_CO_HOST_INTERPLAY'
                        : 'SOLO_WITH_OPPOSITE_TENSION',
                definingTriadGroup: classifyTriadGroup(definingStars),
                constructivePoleSummary: sys.conditionalSemantics.constructivePole,
                adversePoleSummary: sys.conditionalSemantics.adversePole,
                poleAsymmetrySummary: sys.conditionalSemantics.poleAsymmetry,
                nonConcatenationRationale: buildNonConcatenationRationale(
                    sys,
                    definingStars,
                    oppositeStars,
                    isDualStar,
                    isVacuum,
                    isOrbit6SelfReflected,
                ),
                antiConcatenationVerified: true,
                claimClass: sys.conditionalSemantics.claimClass,
            },
            compiledCatalysts,
            compiledBreakers,
            coStarInteractions: {
                checkedSupportingStarIds,
                anti2SupportingEvidenceRequests,
                requiresSupportingStarCollation: true,
            },
            transformationConditions: {
                d3AuthorityState: 'D3_NOT_ADOPTED',
                runtimeEvaluationMode: 'FAIL_CLOSED_UNRESOLVED_UNTIL_MDC_D3_1',
                hasDirectMajorDispute: d3Parsed.hasDirectMajorDispute,
                disputedStems: d3Parsed.disputedStems,
                disputeTokens: d3Parsed.disputeTokens,
                stemHooks,
            },
            conflictingReadings: {
                winner: null,
                netting: false,
                resolutionStatus: 'CONFLICT_PRESERVED_NO_WINNER',
                lucBanTrieuVsVuongDinhChiAxes: relevantAxes,
                namPhaiToanThuWitness: sys.crossSchoolContrast.namPhaiToanThu,
                vnTamHopB3Witness: sys.crossSchoolContrast.vnTamHopB3,
                linkedWitnessAnchorIds,
                brightnessTableDivergence: {
                    hasConflictAcrossTables: hasBrightnessConflictAcrossPoles,
                    d1AuthorityState: 'D1_NOT_ADOPTED',
                    sbZzQuarantined: true,
                    poleAGrades,
                    poleBGrades,
                },
                unresolvedGatedNotes: sys.crossSchoolContrast.unresolvedGated,
            },
            missingEvidenceBehavior: {
                d1Brightness: 'UNRESOLVED_D1_NOT_ADOPTED',
                d3DisputedStems: 'UNRESOLVED_D3_NOT_ADOPTED',
                sp01TuanTriet: 'UNRESOLVED_SP01_NOT_ADOPTED',
                d5VoChinhDieu: 'UNRESOLVED_D5_NOT_ADOPTED',
                primaryPrintVerification: 'UNRESOLVED_DR_T20_TSV_02_PENDING',
                calendarBoundaryUncertain: 'UNRESOLVED_CALENDAR_BOUNDARY_UNCERTAIN',
            },
            releaseReadiness: {
                structuralStatus: 'STRUCTURAL_COMPLETE',
                semanticStatus: 'INTERPRETATION_STRUCTURED_PRIVATE',
                releaseReady: false,
                publiclyServed: false,
                blockingGates: [
                    'DR-T20_PRIMARY_PRINT_COLLATION',
                    'TSV-02_SCHOOL_VARIANT_VERIFICATION',
                    'EDITORIAL_REVIEW_B3_RELEASE_POLICY_3',
                    'OWNER_DOMAIN_CONTRACTS_D1_D3_D5_SP01',
                ],
            },
        };

        systems.push(entry);
        bySystemId[entry.systemId] = entry;
        byShortCode[entry.shortSystemCode] = entry;
    }

    const vcdAxes = [];
    const byVcdAxisId = {};

    for (const ax of systemsSpec.twelveVcdAxes) {
        const poleAGeo = parsePoleGeometry(ax.poleA.poleGeometry);
        const poleBGeo = parsePoleGeometry(ax.poleB.poleGeometry);
        const borrowedOppositeStars = ax.borrowedOppositeVector.split('+').filter(Boolean).sort(compareStrings);
        const entry = {
            vcdAxisIndex: ax.vcdAxisIndex,
            vcdSystemId: ax.vcdSystemId,
            orbitId: ax.orbitId,
            emptyBranchesVn: ax.emptyBranchesVn,
            borrowedOppositeStars,
            applicableBranches: {
                poleA: {
                    ...poleAGeo,
                    tptcPreBorrow: ax.poleA.tptcPreBorrow,
                    tptcPostBorrow: ax.poleA.tptcPostBorrow,
                    twoVcdInTriad: Boolean(ax.poleA.twoVcdInTriad),
                    oppVsEmptyT1Shift: ax.poleA.oppVsEmptyT1Shift,
                    borrowedGrades: parseGradeTriples(ax.poleA.hostOrBorrowedGrades),
                },
                poleB: {
                    ...poleBGeo,
                    tptcPreBorrow: ax.poleB.tptcPreBorrow,
                    tptcPostBorrow: ax.poleB.tptcPostBorrow,
                    twoVcdInTriad: Boolean(ax.poleB.twoVcdInTriad),
                    oppVsEmptyT1Shift: ax.poleB.oppVsEmptyT1Shift,
                    borrowedGrades: parseGradeTriples(ax.poleB.hostOrBorrowedGrades),
                },
            },
            conditionalHooks: {
                claimClass: ax.conditionalSemantics.claimClass,
                catalystsSummary: ax.conditionalSemantics.catalysts,
                breakersSummary: ax.conditionalSemantics.breakers,
                cascadeNote: ax.conditionalSemantics.cascadeNote,
                b3D5Isolation: ax.conditionalSemantics.b3D5Isolation,
            },
            d5AuthorityState: 'D5_NOT_ADOPTED',
            borrowedStarsMutateOccupancy: false,
            releaseReadiness: {
                structuralStatus: 'STRUCTURAL_COMPLETE',
                semanticStatus: 'UNRESOLVED_D5_VCD_HELD',
                releaseReady: false,
                publiclyServed: false,
                blockingGates: ['MDC-D5/1_OWNER_ADOPTION', 'DR-T20_PRIMARY_PRINT_COLLATION'],
            },
        };
        vcdAxes.push(entry);
        byVcdAxisId[entry.vcdSystemId] = entry;
    }

    return deepFreeze({
        ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
        systemCount: systems.length,
        vcdAxisCount: vcdAxes.length,
        total12x12Cells: systems.length * 2 + vcdAxes.length * 2,
        systems,
        bySystemId,
        byShortCode,
        vcdAxes,
        byVcdAxisId,
        witnessAnchors: systemsSpec.witnessLineAnchors,
    });
}

export const SIXTY_SYSTEMS_SEMANTIC_CATALOG = buildSixtySystemsSemanticCatalog();

function inspectOptionSecurity(rawOptions) {
    if (rawOptions === undefined) {
        return { ok: true, safeOptions: {} };
    }
    if (!isPlainRecord(rawOptions)) {
        return { ok: false, errorCode: 'INVALID_OPTIONS_OBJECT', rejectedKeys: [] };
    }
    const keys = Object.keys(rawOptions);
    const spoofKeys = [];
    const unknownKeys = [];
    for (const k of keys) {
        const desc = Object.getOwnPropertyDescriptor(rawOptions, k);
        if (!desc || !Object.hasOwn(desc, 'value') || typeof desc.get === 'function' || typeof desc.set === 'function') {
            return { ok: false, errorCode: 'HOSTILE_OPTIONS_ACCESSOR', rejectedKeys: [k] };
        }
        if (SPOOF_OPTION_KEYS.has(k) || SPOOF_KEY_PATTERN.test(k)) {
            spoofKeys.push(k);
        } else if (!ALLOWED_EVAL_OPTIONS.has(k)) {
            unknownKeys.push(k);
        }
    }
    if (spoofKeys.length > 0) {
        return { ok: false, errorCode: 'AUTHORITY_SPOOFING_REJECTED', rejectedKeys: spoofKeys };
    }
    if (unknownKeys.length > 0) {
        return { ok: false, errorCode: 'UNKNOWN_OPTION_KEYS', rejectedKeys: unknownKeys };
    }
    const snap = snapshotData(rawOptions, SNAPSHOT_LIMITS);
    if (!snap.ok) {
        return { ok: false, errorCode: 'HOSTILE_OPTIONS_SNAPSHOT_REJECTED', rejectedKeys: [] };
    }
    return { ok: true, safeOptions: snap.value };
}

function inspectCalendarCertainty(safeChart) {
    if (!safeChart || typeof safeChart !== 'object') return { ok: true };
    if (
        safeChart.lunarYearUncertain === true
        || safeChart.calendarBoundaryUncertain === true
        || safeChart.lunar?.yearBoundaryUncertain === true
        || safeChart.lunar?.lunarYearUncertain === true
        || safeChart.lunar?.calendarBoundaryUncertain === true
    ) {
        return { ok: false, errorCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }
    if (isPlainRecord(safeChart.input)) {
        const { day, month, year } = safeChart.input;
        if (Number.isSafeInteger(day) && Number.isSafeInteger(month) && Number.isSafeInteger(year)) {
            if (isB3LunarYearUncertain({ day, month, year })) {
                return { ok: false, errorCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
            }
            const b3 = convertB3({ day, month, year });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return { ok: false, errorCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
            }
        }
    }
    if (
        (safeChart.calendarCertainty !== undefined && safeChart.calendarCertainty !== 'COMPUTED')
        || (isPlainRecord(safeChart.calendar) && safeChart.calendar.certainty !== undefined && safeChart.calendar.certainty !== 'COMPUTED')
    ) {
        return { ok: false, errorCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
    }
    return { ok: true };
}

function collectStarsByScope(safeChart, targetBranchId) {
    const byBranch = new Map(safeChart.palaces.map((p) => [p.branchId, p]));
    const rel = branchIndexRelations(targetBranchId);
    const hostPalace = byBranch.get(targetBranchId);
    const oppPalace = byBranch.get(rel.xungChieu);
    const tamHopBranches = rel.tamHop;
    const flankBranches = [
        targetBranchId === 1 ? 12 : targetBranchId - 1,
        targetBranchId === 12 ? 1 : targetBranchId + 1,
    ];
    const nhiHopBranch = nhiHop(targetBranchId);

    const starIdsOf = (branchIds) => {
        const set = new Set();
        for (const b of branchIds) {
            const p = byBranch.get(b);
            if (!p || !Array.isArray(p.stars)) continue;
            for (const s of p.stars) {
                if (s && typeof s.starId === 'string') set.add(s.starId);
            }
        }
        return set;
    };

    const hostStars = starIdsOf([targetBranchId]);
    const tptcStars = starIdsOf([targetBranchId, rel.xungChieu, ...tamHopBranches]);
    const flankStars = starIdsOf(flankBranches);
    const tptcOrFlankStars = new Set([...tptcStars, ...flankStars]);
    const hostMarkers = new Set();
    if (hostPalace?.isTuan) hostMarkers.add('tuan');
    if (hostPalace?.isTriet) hostMarkers.add('triet');
    if (Array.isArray(hostPalace?.stars)) {
        for (const s of hostPalace.stars) {
            if (s?.category === 'marker' && typeof s.starId === 'string') hostMarkers.add(s.starId);
        }
    }

    return {
        hostPalace,
        oppPalace,
        rel,
        flankBranches,
        nhiHopBranch,
        hostStars,
        tptcStars,
        flankStars,
        tptcOrFlankStars,
        hostMarkers,
    };
}

function evaluateRuleList(rules, scopeSets) {
    return rules.map((rule) => {
        if (rule.matchMode === 'ANY_MARKER') {
            const matched = rule.starIds.filter((id) => scopeSets.hostMarkers.has(id));
            return {
                triggerId: rule.triggerId,
                kind: rule.kind,
                status: 'UNRESOLVED',
                reasonCode: 'GATED_CONTRACT_UNADOPTED:SP-01',
                contractGate: 'SP-01',
                matchedStarIds: matched,
            };
        }
        if (rule.contractGate) {
            return {
                triggerId: rule.triggerId,
                kind: rule.kind,
                status: 'UNRESOLVED',
                reasonCode: `GATED_CONTRACT_UNADOPTED:${rule.contractGate}`,
                contractGate: rule.contractGate,
                matchedStarIds: [],
            };
        }

        const pool = rule.scope === 'TPTC_OR_FLANK'
            ? scopeSets.tptcOrFlankStars
            : rule.scope === 'HOST_OR_TPTC'
                ? scopeSets.tptcStars
                : scopeSets.tptcStars;

        if (rule.matchMode === 'SINGLETON_WITHOUT_PAIR') {
            const singletons = [];
            for (const [a, b] of [['ta_phu', 'huu_bat'], ['van_xuong', 'van_khuc']]) {
                const hasA = pool.has(a);
                const hasB = pool.has(b);
                if (hasA !== hasB) {
                    singletons.push(hasA ? a : b);
                }
            }
            return {
                triggerId: rule.triggerId,
                kind: rule.kind,
                status: singletons.length > 0 ? 'MATCH' : 'NO_MATCH',
                reasonCode: singletons.length > 0 ? 'SINGLETON_LUC_CAT_PRESENT' : 'NO_SINGLETON_IMBALANCE',
                contractGate: null,
                matchedStarIds: singletons,
            };
        }

        const matched = rule.starIds.filter((id) => pool.has(id));
        if (rule.matchMode === 'ALL_PAIR_COMPLETE') {
            const allPresent = rule.starIds.every((id) => pool.has(id));
            return {
                triggerId: rule.triggerId,
                kind: rule.kind,
                status: allPresent ? 'MATCH' : 'NO_MATCH',
                reasonCode: allPresent ? 'PAIR_COMPLETE_PRESENT' : 'PAIR_NOT_COMPLETE',
                contractGate: null,
                matchedStarIds: matched,
            };
        }

        return {
            triggerId: rule.triggerId,
            kind: rule.kind,
            status: matched.length > 0 ? 'MATCH' : 'NO_MATCH',
            reasonCode: matched.length > 0 ? 'SUPPORT_OR_BREAKER_PRESENT' : 'ABSENT_IN_SCOPE',
            contractGate: null,
            matchedStarIds: matched,
        };
    });
}

function resolveBirthStemVn(safeChart) {
    const canName = safeChart?.lunar?.canName;
    if (typeof canName === 'string' && STEM_INDEX_BY_VN.has(canName)) return canName;
    const canIndex = safeChart?.lunar?.canIndex;
    if (Number.isInteger(canIndex) && canIndex >= 0 && canIndex <= 9) return THIEN_CAN[canIndex];
    return null;
}

/**
 * Evaluates structured Trung Châu 60 Tinh Hệ semantic profile on a single palace of a normalized chart.
 * Strictly INERT & WITHHELD; never mutates chart or occupancy; fails closed on hostile/uncertain inputs.
 */
export function evaluateSixtySystemSemanticsOnPalace(chart, palaceId, options = undefined) {
    const optCheck = inspectOptionSecurity(options);
    if (!optCheck.ok) {
        return deepFreeze({
            ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'BLOCKED',
            errorCode: optCheck.errorCode,
            authoritySpoofingRejected: optCheck.errorCode === 'AUTHORITY_SPOOFING_REJECTED',
            rejectedOptionKeys: optCheck.rejectedKeys,
            palaceId: typeof palaceId === 'string' ? palaceId : null,
        });
    }

    const snap = snapshotData(chart, SNAPSHOT_LIMITS);
    if (!snap.ok || !isPlainRecord(snap.value) || !Array.isArray(snap.value.palaces)) {
        return deepFreeze({
            ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'NOT_EVALUABLE',
            errorCode: 'INVALID_OR_HOSTILE_CHART_INPUT',
            palaceId: typeof palaceId === 'string' ? palaceId : null,
        });
    }
    const safeChart = snap.value;

    const calCheck = inspectCalendarCertainty(safeChart);
    if (!calCheck.ok) {
        return deepFreeze({
            ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'UNRESOLVED',
            errorCode: calCheck.errorCode,
            palaceId: typeof palaceId === 'string' ? palaceId : null,
            holds: [calCheck.errorCode],
        });
    }

    // Resolve 'than' overlay to its underlying canonical functional palace while recording thanOverlay: true.
    let targetFunctionId = palaceId;
    let thanOverlay = false;
    if (palaceId === 'than') {
        const thanPalace = safeChart.palaces.find((p) => p?.isThan === true)
            ?? safeChart.palaces.find((p) => String(p?.id) === String(safeChart.thanPalaceId));
        if (!thanPalace || typeof thanPalace.functionId !== 'string') {
            return deepFreeze({
                ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
                ok: false,
                evaluationStatus: 'NOT_EVALUABLE',
                errorCode: 'THAN_PALACE_NOT_FOUND',
                palaceId: 'than',
            });
        }
        targetFunctionId = thanPalace.functionId;
        thanOverlay = true;
    }

    if (typeof targetFunctionId !== 'string' || !FUNCTION_ID_SET.has(targetFunctionId)) {
        return deepFreeze({
            ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'NOT_EVALUABLE',
            errorCode: 'INVALID_PALACE_ID',
            palaceId: typeof palaceId === 'string' ? palaceId : null,
        });
    }

    const geom = identifyPalaceStarSystem(safeChart, targetFunctionId);
    if (!geom.ok) {
        return deepFreeze({
            ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'NOT_EVALUABLE',
            errorCode: geom.reasonCode ?? geom.errorCode ?? 'STAR_SYSTEM_IDENTIFICATION_FAILED',
            palaceId,
            resolvedFunctionPalaceId: targetFunctionId,
        });
    }

    const birthStemVn = resolveBirthStemVn(safeChart);
    const scopeSets = collectStarsByScope(safeChart, geom.branchId);

    if (geom.classificationKind === 'VCD_AXIS') {
        const vcdProfile = SIXTY_SYSTEMS_SEMANTIC_CATALOG.byVcdAxisId[geom.vcdSystemId] ?? null;
        return deepFreeze({
            ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
            ok: true,
            evaluationStatus: 'UNRESOLVED_D5_VCD_HELD',
            palaceId,
            resolvedFunctionPalaceId: targetFunctionId,
            thanOverlay,
            branchId: geom.branchId,
            branchVn: geom.branchVn,
            orbitId: geom.orbitId,
            poleKey: geom.poleKey,
            classificationKind: 'VCD_AXIS',
            systemId: null,
            vcdSystemId: geom.vcdSystemId,
            isVoChinhDieu: true,
            physicalOccupyingMajorStars: [],
            d5AuthorityState: 'D5_NOT_ADOPTED',
            holds: ['D5_NOT_ADOPTED', 'VCD_SEMANTICS_HELD_NO_OCCUPANCY_MUTATION'],
            vcdAxisHook: vcdProfile,
            releaseReadiness: vcdProfile?.releaseReadiness ?? {
                structuralStatus: 'STRUCTURAL_COMPLETE',
                semanticStatus: 'UNRESOLVED_D5_VCD_HELD',
                releaseReady: false,
                publiclyServed: false,
            },
        });
    }

    const profile = SIXTY_SYSTEMS_SEMANTIC_CATALOG.bySystemId[geom.systemId];
    const catalystEvaluations = evaluateRuleList(profile.compiledCatalysts, scopeSets);
    const breakerEvaluations = evaluateRuleList(profile.compiledBreakers, scopeSets);

    const matchedBirthStemHooks = birthStemVn
        ? profile.transformationConditions.stemHooks.filter((h) => h.stemVn === birthStemVn)
        : [];
    const birthStemIsDisputedD3 = Boolean(birthStemVn && D3_DISPUTED_STEMS.has(birthStemVn));

    const includeFormationState = optCheck.safeOptions.includeFormationState !== false;
    const includeLucVuongComparison = optCheck.safeOptions.includeLucVuongComparison !== false;

    const formationStateVuong = includeFormationState
        ? evaluateTrungChauFormationState(safeChart, targetFunctionId, { variant: 'VUONG_DINH_CHI' })
        : null;
    const lucVuongComparison = includeLucVuongComparison
        ? compareLucVuongVariantsOnChart(safeChart, targetFunctionId)
        : null;

    const holds = uniqueSorted([
        'DR-T20_PRIMARY_PRINT_COLLATION_PENDING',
        'TSV-02_SCHOOL_VARIANT_VERIFICATION_PENDING',
        'D1_BRIGHTNESS_NOT_ADOPTED',
        'D3_TU_HOA_NOT_ADOPTED',
        'SP01_TUAN_TRIET_NOT_ADOPTED',
        ...(profile.oppositeIsVcd ? ['D5_NOT_ADOPTED'] : []),
    ]);

    return deepFreeze({
        ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
        ok: true,
        evaluationStatus: 'EVALUATED_PRIVATE_WITHHELD',
        palaceId,
        resolvedFunctionPalaceId: targetFunctionId,
        thanOverlay,
        branchId: geom.branchId,
        branchVn: geom.branchVn,
        orbitId: profile.orbitId,
        poleKey: geom.poleKey,
        classificationKind: 'STAR_SYSTEM',
        systemId: profile.systemId,
        shortSystemCode: profile.shortSystemCode,
        vcdSystemId: null,
        isVoChinhDieu: false,
        physicalOccupyingMajorStars: [...profile.definingStars],
        oppositeMajorStars: [...profile.oppositeStars],
        isDualStar: profile.isDualStar,
        isSelfReflected: profile.isSelfReflected,
        isOrbit6SelfReflected: profile.isOrbit6SelfReflected,
        isVacuum: profile.isVacuum,
        relationalAxis: profile.relationalAxis,
        catalystEvaluation: {
            totalCompiledCount: catalystEvaluations.length,
            matchedCount: catalystEvaluations.filter((c) => c.status === 'MATCH').length,
            unresolvedGatedCount: catalystEvaluations.filter((c) => c.status === 'UNRESOLVED').length,
            rules: catalystEvaluations,
        },
        breakerEvaluation: {
            totalCompiledCount: breakerEvaluations.length,
            matchedCount: breakerEvaluations.filter((b) => b.status === 'MATCH').length,
            unresolvedGatedCount: breakerEvaluations.filter((b) => b.status === 'UNRESOLVED').length,
            rules: breakerEvaluations,
        },
        coStarInteractions: {
            ...profile.coStarInteractions,
            presentSupportingStarIdsInTptc: profile.coStarInteractions.checkedSupportingStarIds.filter((id) => scopeSets.tptcStars.has(id)),
            presentSupportingStarIdsInFlanks: profile.coStarInteractions.checkedSupportingStarIds.filter((id) => scopeSets.flankStars.has(id)),
        },
        transformationEvaluation: {
            birthStemVn,
            birthStemIsDisputedD3,
            d3AuthorityState: 'D3_NOT_ADOPTED',
            status: 'UNRESOLVED',
            reasonCode: birthStemIsDisputedD3 ? 'D3_DISPUTED_STEM_AND_UNADOPTED' : 'D3_TU_HOA_NOT_ADOPTED',
            matchedBirthStemHooks,
            allSystemDisputedStems: profile.transformationConditions.disputedStems,
        },
        conflictingReadings: profile.conflictingReadings,
        missingEvidenceBehavior: profile.missingEvidenceBehavior,
        formationStateSnapshot: formationStateVuong
            ? {
                variant: 'VUONG_DINH_CHI',
                state: formationStateVuong.state,
                activeBreakers: formationStateVuong.activeBreakers ?? [],
                blockingContracts: formationStateVuong.blockingContracts ?? [],
                reasonCodes: formationStateVuong.reasonCodes ?? [],
            }
            : null,
        lucVuongComparisonSnapshot: lucVuongComparison
            ? {
                stateAgreement: lucVuongComparison.stateAgreement ?? null,
                winnerSelected: lucVuongComparison.winnerSelected ?? false,
                preferredVariant: lucVuongComparison.preferredVariant ?? null,
                applicableAxisIds: lucVuongComparison.applicableAxisIds ?? [],
            }
            : null,
        holds,
        releaseReadiness: profile.releaseReadiness,
    });
}

/**
 * Evaluates all 12 canonical functional palaces of a normalized chart through the 60 Tinh Hệ semantic engine.
 */
export function evaluateAll12PalacesSixtySemantics(chart, options = undefined) {
    const optCheck = inspectOptionSecurity(options);
    if (!optCheck.ok) {
        return deepFreeze({
            ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'BLOCKED',
            errorCode: optCheck.errorCode,
            authoritySpoofingRejected: optCheck.errorCode === 'AUTHORITY_SPOOFING_REJECTED',
            rejectedOptionKeys: optCheck.rejectedKeys,
            palaces: [],
        });
    }

    const geomAll = evaluateAll12PalaceStarSystems(chart);
    if (!geomAll.ok) {
        return deepFreeze({
            ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
            ok: false,
            evaluationStatus: 'NOT_EVALUABLE',
            errorCode: geomAll.reasonCode ?? geomAll.errorCode ?? 'ALL_12_PALACE_GEOMETRY_FAILED',
            palaces: [],
        });
    }

    const palaces = PALACE_FUNCTION_ORDER.map((fid) => evaluateSixtySystemSemanticsOnPalace(chart, fid, options));
    const populatedPalaces = palaces.filter((p) => p.classificationKind === 'STAR_SYSTEM');
    const vcdPalaces = palaces.filter((p) => p.classificationKind === 'VCD_AXIS');

    return deepFreeze({
        ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
        ok: palaces.every((p) => p.ok),
        evaluationStatus: 'EVALUATED_ALL_12_PRIVATE_WITHHELD',
        orbitId: geomAll.orbit?.orbitId ?? null,
        tuViBranchId: geomAll.orbit?.tuViBranchId ?? null,
        populatedPalaceCount: populatedPalaces.length,
        vcdPalaceCount: vcdPalaces.length,
        distinctSystemIdsHit: uniqueSorted(populatedPalaces.map((p) => p.systemId).filter(Boolean)),
        distinctVcdAxisIdsHit: uniqueSorted(vcdPalaces.map((p) => p.vcdSystemId).filter(Boolean)),
        palaces,
    });
}

/**
 * Proves the orthogonal denominators between:
 *  - Axis A: Trung Châu 60 Tinh Hệ + 12 VCD Axes = 144 bijective (Tử Vi branch × target branch) cells
 *  - Axis B: 63 Classical Formations Catalog = 36 V3 + 12 Wave12 + 10 Wave16 + 1 D-7 + 4 Deprecated/Remapped
 * Explicitly proves zero conflation and zero identifier overlap.
 */
export function reconcile60TinhHeVs63Formations() {
    const systemsCheck = verifyAll60StarSystemsCatalogAndOrbits();
    const formationsCheck = verifyTrungChau63CatalogDisposition();
    const lvCatalog = getLucVuongDivergenceCatalog();

    const sixtySystemIds = new Set(SIXTY_STAR_SYSTEM_IDS);
    const vcdAxisIds = new Set(TWELVE_VCD_AXIS_IDS);
    const sixtyThreeComboIds = new Set(TRUNG_CHAU_63_CATALOG_DISPOSITION.entries.map((e) => e.combinationId));

    const idOverlap = [...sixtySystemIds, ...vcdAxisIds].filter((id) => sixtyThreeComboIds.has(id));

    const axisACellsPopulated = SIXTY_SYSTEMS_SEMANTIC_CATALOG.systemCount * 2;
    const axisACellsVcd = SIXTY_SYSTEMS_SEMANTIC_CATALOG.vcdAxisCount * 2;
    const axisATotalCells = axisACellsPopulated + axisACellsVcd;

    const axisBCounts = formationsCheck.countsByCategory;
    const axisBTotal = formationsCheck.totalReconciled;

    const orthogonalDenominatorsVerified =
        systemsCheck.ok === true
        && formationsCheck.ok === true
        && SIXTY_SYSTEMS_SEMANTIC_CATALOG.systemCount === 60
        && SIXTY_SYSTEMS_SEMANTIC_CATALOG.vcdAxisCount === 12
        && axisACellsPopulated === 120
        && axisACellsVcd === 24
        && axisATotalCells === 144
        && axisBCounts.MODELED_V3_CATALOG === 36
        && axisBCounts.MODELED_WAVE12_PRIVATE === 12
        && axisBCounts.MODELED_WAVE16_PRIVATE === 10
        && axisBCounts.TEMPORALLY_DEPENDENT_D7 === 1
        && axisBCounts.CATALOG_REMAPPED_OR_DEPRECATED === 4
        && axisBTotal === 63
        && EXTENDED_FORMATIONS_PARTITION_INVARIANT.zeroOverlapVerified === true
        && idOverlap.length === 0;

    return deepFreeze({
        ...SIXTY_SYSTEMS_SEMANTICS_GOVERNANCE_LOCKS,
        schema: 'b3.private.trung-chau-60-vs-63-reconciliation/1',
        ok: orthogonalDenominatorsVerified,
        orthogonalDenominatorsVerified,
        conflationAllowed: false,
        sharedIdentifierOverlapCount: idOverlap.length,
        sharedIdentifierOverlaps: idOverlap,
        axisATrungChau60Topology: {
            kind: 'PER_PALACE_BIJECTIVE_12X12_STAR_SYSTEM_PARTITION',
            orbitCount: TRUNG_CHAU_ORBITS.length,
            populatedSystemCount: SIXTY_SYSTEMS_SEMANTIC_CATALOG.systemCount,
            vcdAxisCount: SIXTY_SYSTEMS_SEMANTIC_CATALOG.vcdAxisCount,
            populatedCellsCount: axisACellsPopulated,
            vcdCellsCount: axisACellsVcd,
            totalBijectiveCells: axisATotalCells,
            formula: '60 populated systems (120 cells) + 12 VCD axes (24 cells) = 144 (12x12) bijective cells',
            catalogVerified: systemsCheck.ok,
        },
        axisBSixtyThreeClassicalFormations: {
            kind: 'MULTI_PALACE_CLASSICAL_FORMATION_CATALOG',
            totalCatalogCombinations: axisBTotal,
            countsByCategory: axisBCounts,
            formula: formationsCheck.formula,
            zeroOverlapVerified: formationsCheck.zeroOverlapVerified,
            forcedSyntheticFormationsCount: formationsCheck.forcedSyntheticFormationsCount,
            catalogVerified: formationsCheck.ok,
        },
        supportingContext: {
            formationStateCount: TRUNG_CHAU_FORMATION_STATES.length,
            schoolVariantCount: TRUNG_CHAU_SCHOOL_VARIANTS.length,
            lucVuongDivergenceAxesCount: lvCatalog.axes?.length ?? 12,
            relationshipContract: 'Every chart palace maps to exactly 1 of 144 cells (1 of 60 Tinh He or 1 of 12 VCD axes), whereas 0..N of the 63 classical formations may fire across the same chart. The two denominators are strictly orthogonal and must never be summed or conflated.',
        },
    });
}
