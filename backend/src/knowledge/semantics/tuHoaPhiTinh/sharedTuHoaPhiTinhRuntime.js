// Phase G Shared Runtime: Natal Tứ Hóa (`L-10`), `J2:520-552` General Profiles,
// Topology-Only Phi Tinh Visual Graph (`12` nodes / `48` edges, `TOPOLOGY_ONLY_NO_SEMANTIC_RULE`),
// and School-Isolated `Lai Nhân Cung` Structural Marker (`MDC-D3-TUHOA/1#OD-D3-TUHOA-AB`).
// Strictly self-contained under backend/src/knowledge/semantics/tuHoaPhiTinh/ (zero imports from backend/private/).
// Fail-closed without active MDC-D3-TUHOA/1#OD-D3-TUHOA-AB; non-natal Tứ Hóa strictly WITHHELD;
// zero scoring, zero netting, winner strictly null, zero semantic prose on Phi Tinh or Lai Nhân Cung.

import { createHash } from 'node:crypto';
import { convertB3, isB3LunarYearUncertain } from '../../../calendar/b3Calendar.js';
import { DIA_CHI, THIEN_CAN } from '../../../engine/constants.js';
import { hourBranchIndex } from '../../../engine/hourBranch.js';
import { normalizeChart } from '../../../engine/normalizeChart.js';
import { PALACE_FUNCTION_ORDER } from '../../../engine/palaceCatalog.js';
import { branchIndexRelations } from '../../../engine/palaceRelation.js';
import { calculateTuVi } from '../../../engine/tuviRules.mjs';
import {
    TU_HOA_PROFILE_IDS,
    TU_HOA_SLOTS,
    TU_HOA_STEMS,
    tuHoaCarrier,
    verifyRuntimeEngineProfile,
} from '../../tuHoa/tuHoaProfiles.js';
import { isPlainRecord, snapshotData } from '../plainSnapshot.js';
import { COMBINED_AUTHORITY_MODE, activeDecisions, inspectAuthority } from '../domainContracts/authority.js';
import { D3_PROFILE_ORDER, DK } from '../domainContracts/contracts.js';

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

function canonicalValue(value) {
    if (value === null || typeof value !== 'object') return value;
    if (Array.isArray(value)) return value.map(canonicalValue);
    const out = {};
    for (const k of Object.keys(value).sort()) {
        out[k] = canonicalValue(value[k]);
    }
    return out;
}

function sha256Canonical(value) {
    return createHash('sha256').update(JSON.stringify(canonicalValue(value)), 'utf8').digest('hex');
}

function fix12(branchId) {
    return ((((branchId - 1) % 12) + 12) % 12) + 1;
}

function opposite17(branchId) {
    return ((branchId - 1 + 6) % 12) + 1;
}

const NHI_HOP_PARTNER = Object.freeze({
    1: 2, 2: 1, 3: 12, 4: 11, 5: 10, 6: 9,
    7: 8, 8: 7, 9: 6, 10: 5, 11: 4, 12: 3,
});

export const SHARED_TU_HOA_PHI_TINH_SCHEMA = 'b3.shared.tu-hoa-phi-tinh-runtime/1';
export const REQUIRED_TU_HOA_DECISION_KEY = DK.OD_D3_TUHOA_AB;
export const TOPOLOGY_ONLY_BINDING = 'TOPOLOGY_ONLY_NO_SEMANTIC_RULE';

export const SHARED_TU_HOA_GOVERNANCE_LOCKS = deepFreeze({
    schemaVersion: SHARED_TU_HOA_PHI_TINH_SCHEMA,
    contractId: 'MDC-D3-TUHOA/1',
    requiredDecisionKey: REQUIRED_TU_HOA_DECISION_KEY,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    expertVerified: false,
    tuHoaMapCastingUnchanged: true,
    thatSatHoaSlotCount: 0,
    scoring: 'NONE',
    netting: false,
    winner: null,
    winnerProfileId: null,
});

// Verify RUNTIME_ENGINE parity against backend/src/data/tuHoaMap.json at load (fail-closed if drifted)
const RUNTIME_PARITY = verifyRuntimeEngineProfile();
if (!RUNTIME_PARITY.ok) {
    throw new Error(`SHARED_TU_HOA_RUNTIME_PARITY_ERROR:${RUNTIME_PARITY.mismatches.join(';')}`);
}

// ============================================================================
// 1. G1: Non-Evaluative General Star-Library Profiles for 4 Tứ Hóa (J2:520-552 / 520-555 window)
// ============================================================================

export const GENERAL_TU_HOA_LIBRARY_PROFILES = deepFreeze([
    {
        starId: 'hoa_loc',
        displayNameVi: 'Hóa Lộc',
        classicalNameZh: '化祿',
        fiveElementClassic: 'Thổ',
        classicalRoleZh: '福德之神',
        sourceFile: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
        sourceLineRange: '520-526',
        dossierWindowRef: 'derived-juan2.txt:520-555',
        evaluationMode: 'NON_EVALUATIVE_GENERAL_STAR_LIBRARY',
        contextualRuleExecutionAllowed: false,
        temporalRuleExecutionAllowed: false,
        summaryVi:
            'Bản chép Toàn Thư Quyển 2 (dòng 520–526) mô tả Hóa Lộc thuộc hành Thổ, là Phúc Đức chi thần; khi hội Khoa Quyền hoặc hội Lộc Tồn chủ cát khánh, phú túc và đường danh vị thuận lợi, đồng thời ghi chú trường hợp sát tinh xen vào khiến mức độ thành tựu giảm về mức thường.',
        disclosedTemporalQuotes: [
            'derived-juan2.txt:521 (小限逢之主進仕之喜，大限十年吉慶 — trích dẫn thư tịch không thực thi quy tắc vận hạn)',
            'derived-juan2.txt:525-526 (化祿入限斷訣 — trích dẫn thư tịch không thực thi quy tắc vận hạn)',
        ],
        disclosedTextualAnomalies: [],
        deterministicPredictionsAllowed: false,
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
    },
    {
        starId: 'hoa_quyen',
        displayNameVi: 'Hóa Quyền',
        classicalNameZh: '化權',
        fiveElementClassic: 'Mộc',
        classicalRoleZh: '掌判生殺之神',
        sourceFile: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
        sourceLineRange: '527-534',
        dossierWindowRef: 'derived-juan2.txt:520-555',
        evaluationMode: 'NON_EVALUATIVE_GENERAL_STAR_LIBRARY',
        contextualRuleExecutionAllowed: false,
        temporalRuleExecutionAllowed: false,
        summaryVi:
            'Bản chép Toàn Thư Quyển 2 (dòng 527–534) mô tả Hóa Quyền thuộc hành Mộc, chủ quyền bính và quyết đoán; khi hội Khoa Lộc hoặc Cự Môn, Vũ Khúc chủ nắm quyền chuyên trách, nhưng cũng giữ nguyên sắc thái cổ điển là tính khí có phần cố chấp, ưa được nể trọng và khi gặp Dương Đà, Hao Sứ, Không Kiếp dễ gặp thị phi, liên lụy chức vụ.',
        disclosedTemporalQuotes: [
            'derived-juan2.txt:528 (小限相逢無有不吉，大限十年必遂 — trích dẫn thư tịch không thực thi quy tắc vận hạn)',
            'derived-juan2.txt:533-534 (化權入限吉兇訣 — trích dẫn thư tịch không thực thi quy tắc vận hạn)',
        ],
        disclosedTextualAnomalies: [
            'derived-juan2.txt:528 mentions 耗使 (Hao/Sứ) alongside 羊陀空劫 without executing contextual/temporal rule.',
        ],
        deterministicPredictionsAllowed: false,
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
    },
    {
        starId: 'hoa_khoa',
        displayNameVi: 'Hóa Khoa',
        classicalNameZh: '化科',
        fiveElementClassic: 'Thủy',
        classicalRoleZh: '上界應試之神 / 主掌文墨之神',
        sourceFile: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
        sourceLineRange: '535-544',
        dossierWindowRef: 'derived-juan2.txt:520-555',
        evaluationMode: 'NON_EVALUATIVE_GENERAL_STAR_LIBRARY',
        contextualRuleExecutionAllowed: false,
        temporalRuleExecutionAllowed: false,
        summaryVi:
            'Bản chép Toàn Thư Quyển 2 (dòng 535–544) mô tả Hóa Khoa thuộc hành Thủy, chủ khoa bảng, văn chương và thanh danh; ưa hội Khôi Việt, Xương Khúc, Quyền Lộc để hiển đạt về học thuật hoặc sư phạm, nhưng kỵ gặp Triệt Lộ Không Vong, Tuần Không và Thiên Không.',
        disclosedTemporalQuotes: [
            'derived-juan2.txt:543-544 (化科入限吉兇訣 / 二限遇文昌 — trích dẫn thư tịch không thực thi quy tắc vận hạn)',
        ],
        disclosedTextualAnomalies: [],
        deterministicPredictionsAllowed: false,
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
    },
    {
        starId: 'hoa_ky',
        displayNameVi: 'Hóa Kỵ',
        classicalNameZh: '化忌',
        fiveElementClassic: 'Thủy',
        classicalRoleZh: '多管之神',
        sourceFile: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
        sourceLineRange: '545-552',
        dossierWindowRef: 'derived-juan2.txt:520-555',
        evaluationMode: 'NON_EVALUATIVE_GENERAL_STAR_LIBRARY',
        contextualRuleExecutionAllowed: false,
        temporalRuleExecutionAllowed: false,
        summaryVi:
            'Bản chép Toàn Thư Quyển 2 (dòng 545–552) mô tả Hóa Kỵ thuộc hành Thủy, là Đa Quản chi thần, chủ trắc trở, thị phi, hao tán hoặc bôn ba khi tọa thủ không có cát tinh nâng đỡ; văn bản cũng ghi nhận các ngoại lệ cổ điển như Nhật Nguyệt miếu vượng hóa Kỵ hoặc Liêm Trinh ở Hợi, nhưng mọi câu chữ về tật ách hay tuổi thọ chỉ là trích dẫn tư liệu, tuyệt đối không phải dự đoán y khoa hay tử vong chắc chắn.',
        disclosedTemporalQuotes: [
            'derived-juan2.txt:546 (小限逢之一年不足，大限相遇十年悔吝，二限並太歲交臨 — trích dẫn thư tịch không thực thi quy tắc vận hạn)',
            'derived-juan2.txt:551-552 (化忌入限吉兇訣 / 二限宮中見忌星 — trích dẫn thư tịch không thực thi quy tắc vận hạn)',
        ],
        disclosedTextualAnomalies: [
            'derived-juan2.txt:546 prints 天同在戌化忌，丁生人遇吉 (W1/J2 textual anomaly: Đinh stem Hóa Kỵ is Cự Môn across all canonical tables, while Thiên Đồng Hóa Kỵ belongs to Canh stem; preserved verbatim as non-executed textual disclosure).',
            'derived-juan2.txt:546 prints 巨門在辰化忌辛生人返佳 (W1/J2 textual anomaly: Tân stem Hóa Kỵ is Văn Xương across all canonical tables, while Cự Môn Hóa Kỵ belongs to Đinh stem; preserved verbatim as non-executed textual disclosure).',
            'derived-juan2.txt:553 begins 兄弟宮; the 4 Hóa general essays conclude at line 552.',
        ],
        deterministicPredictionsAllowed: false,
        sourceAuthentication: 'UNRESOLVED',
        rights: 'UNRESOLVED',
        publication: 'WITHHELD',
        editorialRelease: 'WITHHELD',
    },
]);

// ============================================================================
// 2. Cross-School Stem Tables (5 B3 Pinned + 2 Extended Secondary Splits + 19/40 Khâm Thiên Partial)
// ============================================================================

const KHAM_THIEN_18_CORE_STAR_IDS = Object.freeze([
    'tu_vi', 'thien_co', 'thai_duong', 'vu_khuc', 'thien_dong', 'liem_trinh',
    'thien_phu', 'thai_am', 'tham_lang', 'cu_mon', 'thien_tuong', 'thien_luong',
    'that_sat', 'pha_quan', 'van_xuong', 'van_khuc', 'ta_phu', 'huu_bat',
]);
const KHAM_THIEN_18_SET = new Set(KHAM_THIEN_18_CORE_STAR_IDS);

// Exact 21/40 attested + 19/40 UNRESOLVED_OR_GATED Khâm Thiên Bắc Phái partial table (no silent fills!)
export const KHAM_THIEN_PARTIAL_ROWS = deepFreeze({
    Giáp: ['liem_trinh', 'pha_quan', 'UNRESOLVED_OR_GATED', 'thai_duong'],
    Ất: ['thien_co', 'thien_luong', 'UNRESOLVED_OR_GATED', 'thai_am'],
    Bính: ['UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED', 'van_xuong', 'liem_trinh'],
    Đinh: ['thai_am', 'UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED'],
    Mậu: ['UNRESOLVED_OR_GATED', 'thai_am', 'huu_bat', 'UNRESOLVED_OR_GATED'],
    Kỷ: ['UNRESOLVED_OR_GATED', 'tham_lang', 'UNRESOLVED_OR_GATED', 'van_khuc'],
    Canh: ['thai_duong', 'UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED'],
    Tân: ['UNRESOLVED_OR_GATED', 'thai_duong', 'van_khuc', 'van_xuong'],
    Nhâm: ['UNRESOLVED_OR_GATED', 'UNRESOLVED_OR_GATED', 'ta_phu', 'UNRESOLVED_OR_GATED'],
    Quý: ['pha_quan', 'UNRESOLVED_OR_GATED', 'thai_am', 'tham_lang'],
});

// Extended secondary comparative overrides (Trung Châu / VN Thiên Lương) for complete 43-entry carrier partition
const EXTENDED_SECONDARY_PROFILES = deepFreeze({
    'vn-thien-luong-canh': {
        Canh: ['thai_duong', 'vu_khuc', 'thien_dong', 'thai_am'],
        Nhâm: ['thien_luong', 'tu_vi', 'ta_phu', 'vu_khuc'],
    },
    'trung-chau-vuong-dinh-chi-gywft': {
        Mậu: ['tham_lang', 'thai_am', 'thai_duong', 'thien_co'],
        Canh: ['thai_duong', 'vu_khuc', 'thien_phu', 'thien_dong'],
        Nhâm: ['thien_luong', 'tu_vi', 'thien_phu', 'vu_khuc'],
    },
    'trung-chau-luc-ban-trieu-gywty': {
        Canh: ['thai_duong', 'vu_khuc', 'thien_dong', 'thai_am'],
        Nhâm: ['thien_luong', 'tu_vi', 'thien_phu', 'vu_khuc'],
        Quý: ['pha_quan', 'cu_mon', 'thai_duong', 'tham_lang'],
    },
    'bac-phai-phi-tinh-18-star-ref': {
        Nhâm: ['thien_luong', 'tu_vi', 'ta_phu', 'vu_khuc'],
    },
});

// Machine-verified direct non-table W1/J2 verse locators per (carrierStarId:hoaSlot)
// Strictly excludes bare assignment table w1_juan3_K.txt:51-58 and falsified 0/12 line w1_gusui_F.txt:68!
const DIRECT_W1_J2_CARRIER_LOCATORS = deepFreeze({
    'tu_vi:hoa_quyen': ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt:41'],
    'thien_co:hoa_loc': ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_B.txt:12'],
    'thien_co:hoa_ky': ['docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:156'],
    'thai_duong:hoa_loc': [
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:174',
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:200',
    ],
    'thai_duong:hoa_ky': [
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:174',
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:546',
    ],
    'vu_khuc:hoa_loc': [
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:115',
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt:149',
    ],
    'vu_khuc:hoa_quyen': [
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:198',
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:528',
    ],
    'vu_khuc:hoa_ky': [
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_shisi_A.txt:109',
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:104',
    ],
    'thien_dong:hoa_loc': ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:129'],
    'liem_trinh:hoa_loc': ['docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:219'],
    'liem_trinh:hoa_ky': [
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:546',
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt:38',
    ],
    'thai_am:hoa_loc': ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:115'],
    'thai_am:hoa_quyen': ['docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:261'],
    'thai_am:hoa_khoa': ['docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:254'],
    'thai_am:hoa_ky': [
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:546',
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:667',
    ],
    'tham_lang:hoa_loc': [
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt:24',
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:115',
    ],
    'tham_lang:hoa_ky': [
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:272',
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:548',
    ],
    'cu_mon:hoa_loc': [
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:131',
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_juan3_K.txt:149',
    ],
    'cu_mon:hoa_quyen': [
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:308',
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:528',
    ],
    'cu_mon:hoa_ky': [
        'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:292',
        'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt:86',
    ],
    'pha_quan:hoa_loc': ['docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:378'],
    'pha_quan:hoa_quyen': ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt:32'],
    'van_xuong:hoa_ky': ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:125'],
    'van_khuc:hoa_ky': ['docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt:125'],
});

export const L10_EXTENDED_CONSENSUS_PROFILE_ID = 'L10_EXTENDED_CONSENSUS_34';
const EXTENDED_SECONDARY_DISPUTED_SLOTS = new Set(['Mậu:hoa_khoa', 'Quý:hoa_khoa']);

function getProfileRow(profileId, stemIndex) {
    const stemName = TU_HOA_STEMS[stemIndex];
    if (profileId === L10_EXTENDED_CONSENSUS_PROFILE_ID) {
        return TU_HOA_SLOTS.map((slot) => {
            const b3Carriers = D3_PROFILE_ORDER.map((pid) => tuHoaCarrier(pid, stemIndex, slot));
            return new Set(b3Carriers).size === 1 && !EXTENDED_SECONDARY_DISPUTED_SLOTS.has(`${stemName}:${slot}`)
                ? b3Carriers[0]
                : 'UNRESOLVED_OR_GATED';
        });
    }
    if (profileId === 'bac-phai-kham-thien-attested-partial') {
        return KHAM_THIEN_PARTIAL_ROWS[stemName];
    }
    if (TU_HOA_PROFILE_IDS.includes(profileId)) {
        return TU_HOA_SLOTS.map((slot) => tuHoaCarrier(profileId, stemIndex, slot));
    }
    const ext = EXTENDED_SECONDARY_PROFILES[profileId];
    if (ext) {
        return ext[stemName] ?? TU_HOA_SLOTS.map((slot) => tuHoaCarrier('quanshu-qing-ws2', stemIndex, slot));
    }
    return null;
}

const ALL_COMPLETE_PROFILE_IDS = Object.freeze([
    ...D3_PROFILE_ORDER,
    ...Object.keys(EXTENDED_SECONDARY_PROFILES),
]);

const VALID_GRAPH_PROFILE_IDS = Object.freeze([
    L10_EXTENDED_CONSENSUS_PROFILE_ID,
    ...ALL_COMPLETE_PROFILE_IDS,
    'bac-phai-kham-thien-attested-partial',
]);

// Build canonical 40-slot stem matrix & 43-entry carrier catalog
function buildConsensusAndCarrierCatalog() {
    const stemSlots = [];
    const carrierMap = new Map();
    let b3UnanimousCount = 0;
    let b3DisputedCount = 0;
    let khamThienAttestedCount = 0;
    let khamThienUnresolvedCount = 0;

    for (let stemIndex = 0; stemIndex < TU_HOA_STEMS.length; stemIndex += 1) {
        const stemName = TU_HOA_STEMS[stemIndex];
        for (let slotIndex = 0; slotIndex < TU_HOA_SLOTS.length; slotIndex += 1) {
            const slot = TU_HOA_SLOTS[slotIndex];
            const b3Carriers = D3_PROFILE_ORDER.map((pid) => tuHoaCarrier(pid, stemIndex, slot));
            const b3Distinct = [...new Set(b3Carriers)].sort();
            const isB3Unanimous = b3Distinct.length === 1;
            if (isB3Unanimous) b3UnanimousCount += 1;
            else b3DisputedCount += 1;

            const allCompleteCarriers = ALL_COMPLETE_PROFILE_IDS.map((pid) => getProfileRow(pid, stemIndex)[slotIndex]);
            const allDistinct = [...new Set(allCompleteCarriers)].sort();
            const isExtendedDisputed = EXTENDED_SECONDARY_DISPUTED_SLOTS.has(`${stemName}:${slot}`);

            const ktVal = KHAM_THIEN_PARTIAL_ROWS[stemName][slotIndex];
            const ktUnresolved = ktVal === 'UNRESOLVED_OR_GATED';
            if (ktUnresolved) khamThienUnresolvedCount += 1;
            else khamThienAttestedCount += 1;

            const slotStatus = !isB3Unanimous
                ? 'UNRESOLVED_OR_GATED'
                : isExtendedDisputed
                    ? 'UNRESOLVED_OR_GATED'
                    : 'B3_UNANIMOUS_NATAL_DETERMINATE';

            stemSlots.push({
                stemIndex,
                stemName,
                slot,
                b3Unanimous: isB3Unanimous,
                b3CarrierStarId: isB3Unanimous ? b3Distinct[0] : null,
                b3DistinctCarriers: b3Distinct,
                allCompleteDistinctCarriers: allDistinct,
                extendedSecondaryDisputed: isExtendedDisputed,
                khamThienStatus: ktUnresolved ? 'UNRESOLVED_OR_GATED' : 'ATTESTED',
                khamThienCarrierStarId: ktUnresolved ? null : ktVal,
                natalEvaluationStatus: slotStatus,
            });

            for (const carrierStarId of allDistinct) {
                if (carrierStarId === 'that_sat') {
                    throw new Error('THAT_SAT_MUST_NEVER_HOLD_TU_HOA_SLOT');
                }
                const key = `${carrierStarId}:${slot}`;
                if (!carrierMap.has(key)) {
                    carrierMap.set(key, {
                        entryId: `tu_hoa_carrier:${carrierStarId}:${slot}`,
                        carrierStarId,
                        hoaSlot: slot,
                        stems: [],
                    });
                }
                carrierMap.get(key).stems.push({
                    stemIndex,
                    stemName,
                    b3Unanimous: isB3Unanimous && b3Distinct[0] === carrierStarId,
                    b3Disputed: !isB3Unanimous,
                    extendedSecondaryDisputed: isExtendedDisputed,
                });
            }
        }
    }

    const carrierEntries = [...carrierMap.values()]
        .sort((a, b) => (a.entryId < b.entryId ? -1 : a.entryId > b.entryId ? 1 : 0))
        .map((entry) => {
            const key = `${entry.carrierStarId}:${entry.hoaSlot}`;
            const directLocators = DIRECT_W1_J2_CARRIER_LOCATORS[key] ?? [];
            const hasB3UnanimousStem = entry.stems.some((s) => s.b3Unanimous);
            const hasB3DisputedStem = entry.stems.some((s) => s.b3Disputed);
            const hasExtendedDisputedStem = entry.stems.some((s) => s.extendedSecondaryDisputed);
            const b3UnanimousOnly = entry.stems.every((s) => s.b3Unanimous);
            const b3DisputedOnly = !hasB3UnanimousStem;

            let agreementClass;
            if (b3UnanimousOnly && !hasExtendedDisputedStem) agreementClass = 'B3_UNANIMOUS_COMPLETE';
            else if (b3UnanimousOnly && hasExtendedDisputedStem) agreementClass = 'B3_UNANIMOUS_EXTENDED_DISPUTED';
            else if (b3DisputedOnly) agreementClass = 'B3_DISPUTED_ONLY';
            else agreementClass = 'MIXED_UNANIMOUS_AND_DISPUTED';

            const directVerseAvailable = directLocators.length > 0;
            const natalDirectVerseReady =
                directVerseAvailable
                && hasB3UnanimousStem
                && !b3DisputedOnly
                && !entry.stems.every((s) => s.b3Disputed || s.extendedSecondaryDisputed);

            return {
                ...entry,
                agreementClass,
                b3Unanimous: b3UnanimousOnly,
                hasB3DisputedStem,
                hasExtendedDisputedStem,
                directW1J2Locators: [...directLocators],
                directVerseCount: directLocators.length,
                status: natalDirectVerseReady ? 'NATAL_DIRECT_VERSE_WITNESSED' : 'UNRESOLVED_OR_GATED',
                gatingReasons: [
                    ...(directVerseAvailable ? [] : ['ZERO_NON_TABLE_W1_J2_CARRIER_VERSE']),
                    ...(hasB3DisputedStem ? ['B3_D3_DISPUTED_STEM_GATED'] : []),
                    ...(hasExtendedDisputedStem ? ['EXTENDED_SECONDARY_SPLIT_DISCLOSED_GATED'] : []),
                ],
            };
        });

    return deepFreeze({
        stemSlots,
        carrierEntries,
        counts: {
            totalStemSlots: stemSlots.length,
            b3UnanimousStemSlots: b3UnanimousCount,
            b3DisputedStemSlots: b3DisputedCount,
            extendedSecondaryDisputedSlots: EXTENDED_SECONDARY_DISPUTED_SLOTS.size,
            khamThienAttestedSlots: khamThienAttestedCount,
            khamThienUnresolvedSlots: khamThienUnresolvedCount,
            totalCarrierEntries: carrierEntries.length,
            b3UnanimousCarrierEntries: carrierEntries.filter((e) => e.b3Unanimous).length,
            b3DisputedOnlyCarrierEntries: carrierEntries.filter((e) => e.agreementClass === 'B3_DISPUTED_ONLY').length,
            mixedCarrierEntries: carrierEntries.filter((e) => e.agreementClass === 'MIXED_UNANIMOUS_AND_DISPUTED').length,
            directVerseWitnessedEntries: carrierEntries.filter((e) => e.status === 'NATAL_DIRECT_VERSE_WITNESSED').length,
            unresolvedOrGatedCarrierEntries: carrierEntries.filter((e) => e.status === 'UNRESOLVED_OR_GATED').length,
            thatSatEntries: carrierEntries.filter((e) => e.carrierStarId === 'that_sat').length,
        },
    });
}

const CONSENSUS_CATALOG = buildConsensusAndCarrierCatalog();
const CARRIER_ENTRY_BY_KEY = new Map(
    CONSENSUS_CATALOG.carrierEntries.map((e) => [`${e.carrierStarId}:${e.hoaSlot}`, e]),
);
const STEM_SLOT_BY_KEY = new Map(
    CONSENSUS_CATALOG.stemSlots.map((s) => [`${s.stemName}:${s.slot}`, s]),
);

// ============================================================================
// 3. Authority & Input Validation Helpers (Fail-Closed)
// ============================================================================

const ODD_CANH_GIO_BOUNDARY_HOURS = new Set([1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21]);
const EVENT_KEYS = new Set([
    'eventDate',
    'eventDates',
    'eventDay',
    'occursOn',
    'occursAt',
    'predictedDate',
    'predictedEvent',
    'datedEvent',
    'happensOn',
    'when',
]);
const FORBIDDEN_TEXT_PATTERNS = [
    /\b\d{4}-\d{1,2}-\d{1,2}\b/u,
    /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/u,
    /(?:^|[\s,(])ngày\s+\d{1,2}/iu,
    /(?:^|[\s,(])tháng\s+\d{1,2}(?:\s|$|,)/iu,
    /(?:^|[\s,(])năm\s+\d{4}/iu,
    /(?:^|[\s,(])(?:sẽ|chắc chắn)\s/iu,
    /(?:作死限斷|mạng\s+vong|tất\s+phải|chắc\s+chắn\s+chết|\bwill\s+die\b|\bcertain(?:ly)?\s+(?:die|death|fatal)\b)/iu,
];

export function findDatedEventProblems(value, path = '$', depth = 0) {
    if (depth > 24) return [path];
    if (typeof value === 'string') return FORBIDDEN_TEXT_PATTERNS.some((re) => re.test(value)) ? [path] : [];
    if (!value || typeof value !== 'object') return [];
    const out = [];
    for (const [k, v] of Object.entries(value)) {
        if (EVENT_KEYS.has(k) && v !== null && v !== undefined) out.push(`${path}.${k}`);
        out.push(...findDatedEventProblems(v, `${path}.${k}`, depth + 1));
    }
    return out;
}

export const datedEventProblems = findDatedEventProblems;

function auditAndFreeze(payload) {
    if (findDatedEventProblems(payload).length > 0) {
        throw new Error('DATED_EVENT_CLAIM_REFUSED');
    }
    return deepFreeze(payload);
}

const SPOOF_OPTION_PATTERN = /adopted|approved|allow|mutat|bypass|override|grant|releas|verif|spoof|winner|activateTemporal/i;

function hasValidTuHoaAuthority(authority) {
    if (authority === null || typeof authority !== 'object') return false;
    const report = inspectAuthority(authority);
    if (!report || report.adopted !== true || report.simulated !== false) return false;
    if (report.mode !== 'OWNER_ADOPTION' && report.mode !== COMBINED_AUTHORITY_MODE) return false;
    return activeDecisions(authority).has(REQUIRED_TU_HOA_DECISION_KEY);
}

function failClosed(status, reasonCode, extra = {}) {
    return auditAndFreeze({
        ...SHARED_TU_HOA_GOVERNANCE_LOCKS,
        ok: false,
        status,
        reasonCode,
        ...extra,
    });
}

function checkAllowedOptions(options, allowedSet) {
    if (!isPlainRecord(options)) {
        return { ok: false, reasonCode: 'INVALID_OPTIONS' };
    }
    for (const k of Object.keys(options)) {
        if (k === 'allowLateTySingleChartOverride') {
            return { ok: false, reasonCode: 'LATE_TY_OVERRIDE_FORBIDDEN' };
        }
        if (!allowedSet.has(k)) {
            return { ok: false, reasonCode: SPOOF_OPTION_PATTERN.test(k) ? 'AUTHORITY_SPOOFING_FORBIDDEN' : 'UNKNOWN_OPTION_KEY' };
        }
    }
    return { ok: true };
}

function prevSolarDateTuple(dateObj) {
    if (!dateObj || ![dateObj.day, dateObj.month, dateObj.year].every(Number.isSafeInteger)) return null;
    const dt = new Date(Date.UTC(dateObj.year, dateObj.month - 1, dateObj.day));
    if (dt.getUTCFullYear() !== dateObj.year || dt.getUTCMonth() !== dateObj.month - 1 || dt.getUTCDate() !== dateObj.day) return null;
    dt.setUTCDate(dt.getUTCDate() - 1);
    return { day: dt.getUTCDate(), month: dt.getUTCMonth() + 1, year: dt.getUTCFullYear() };
}

function checkBirthHourUncertainty({
    hour,
    minute,
    hourUnknown,
    canhGioBoundary,
    hourBoundaryUncertain,
    canhGioBoundaryUncertainty,
    solarDate = null,
}) {
    if (
        (minute !== undefined && (!Number.isSafeInteger(minute) || minute < 0 || minute > 59))
        || (hourUnknown !== undefined && typeof hourUnknown !== 'boolean')
        || (canhGioBoundary !== undefined && typeof canhGioBoundary !== 'boolean')
        || (hourBoundaryUncertain !== undefined && typeof hourBoundaryUncertain !== 'boolean')
        || (canhGioBoundaryUncertainty !== undefined && typeof canhGioBoundaryUncertainty !== 'boolean')
    ) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
    }
    if (hour !== undefined && hour !== null && (!Number.isSafeInteger(hour) || hour < 0 || hour > 23)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
    }
    const isHourUnknown = hourUnknown === true || hour === null || hour === undefined;
    if (isHourUnknown) {
        return {
            ok: false,
            status: 'UNRESOLVED',
            reasonCode: 'HOUR_UNKNOWN',
            extra: {
                hourUncertainty: {
                    status: 'HOUR_UNKNOWN',
                    canSelectSingleChart: false,
                    candidates: [],
                },
            },
        };
    }
    if (hour === 23) {
        return {
            ok: false,
            status: 'UNRESOLVED',
            reasonCode: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY',
            extra: {
                hourUncertainty: {
                    status: 'DUAL_CANDIDATE_LATE_TY_BOUNDARY',
                    canSelectSingleChart: false,
                    lateTyOverrideSupported: false,
                    candidates: [
                        { candidateId: 'LATE_TY_KEEP_SOLAR_DATE', hour: 23 },
                        { candidateId: 'EARLY_TY_NEXT_SOLAR_DATE', hour: 0 },
                    ],
                },
            },
        };
    }
    if (canhGioBoundary === true && !ODD_CANH_GIO_BOUNDARY_HOURS.has(hour)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CANH_GIO_BOUNDARY_HOUR' };
    }
    const explicitBoundary =
        canhGioBoundary === true || hourBoundaryUncertain === true || canhGioBoundaryUncertainty === true;
    const isCanhGioEdge =
        (ODD_CANH_GIO_BOUNDARY_HOURS.has(hour) && (explicitBoundary || minute === 0))
        || hourBoundaryUncertain === true
        || canhGioBoundaryUncertainty === true;
    if (isCanhGioEdge) {
        if (hour === 0) {
            const birthDate = solarDate && [solarDate.day, solarDate.month, solarDate.year].every(Number.isSafeInteger)
                ? { day: solarDate.day, month: solarDate.month, year: solarDate.year }
                : null;
            const prevDate = prevSolarDateTuple(birthDate);
            return {
                ok: false,
                status: 'UNRESOLVED',
                reasonCode: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY',
                extra: {
                    hourUncertainty: {
                        status: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY',
                        canSelectSingleChart: false,
                        candidates: [
                            {
                                candidateId: 'LOWER_CANH_GIO_CANDIDATE',
                                hour: 23,
                                hourBranchIndex: hourBranchIndex(23),
                                solarDateOffset: -1,
                                ...(prevDate ? { solarDate: prevDate } : {}),
                            },
                            {
                                candidateId: 'UPPER_CANH_GIO_CANDIDATE',
                                hour: 0,
                                hourBranchIndex: hourBranchIndex(0),
                                solarDateOffset: 0,
                                ...(birthDate ? { solarDate: birthDate } : {}),
                            },
                        ],
                    },
                },
            };
        }
        // Odd hours (1,3,...,21) sit on a canh-gio boundary with lowerHour = hour - 1;
        // even hours (2,4,...,22) share their branch with hour - 1, so step back 2 hours ((hour + 22) % 24)
        // to produce two distinct adjacent hour branches.
        const lowerHour = ODD_CANH_GIO_BOUNDARY_HOURS.has(hour) ? hour - 1 : (hour + 22) % 24;
        return {
            ok: false,
            status: 'UNRESOLVED',
            reasonCode: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY',
            extra: {
                hourUncertainty: {
                    status: 'DUAL_CANDIDATE_CANH_GIO_BOUNDARY',
                    canSelectSingleChart: false,
                    candidates: [
                        {
                            candidateId: 'LOWER_CANH_GIO_CANDIDATE',
                            hour: lowerHour,
                            hourBranchIndex: hourBranchIndex(lowerHour),
                        },
                        {
                            candidateId: 'UPPER_CANH_GIO_CANDIDATE',
                            hour,
                            hourBranchIndex: hourBranchIndex(hour),
                        },
                    ],
                },
            },
        };
    }
    return { ok: true };
}

const PALACE_FUNCTION_SET = new Set(PALACE_FUNCTION_ORDER);

function resolveChart(rawChartOrBirth) {
    const snap = snapshotData(rawChartOrBirth, {
        nodes: 32768,
        depth: 24,
        keys: 2048,
        string: 16384,
        allowUndefined: true,
        truncate: false,
    });
    if (!snap.ok || !isPlainRecord(snap.value)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const val = snap.value;
    if (
        Object.hasOwn(val, 'allowLateTySingleChartOverride')
        || (isPlainRecord(val.input) && Object.hasOwn(val.input, 'allowLateTySingleChartOverride'))
    ) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'LATE_TY_OVERRIDE_FORBIDDEN' };
    }
    if (val.calendar !== undefined) {
        if (!isPlainRecord(val.calendar)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
        }
        if (val.calendar.certainty === 'BOUNDARY_UNCERTAIN') {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
        }
        if (val.calendar.certainty !== 'COMPUTED') {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
    }
    if (
        val.lunarYearUncertain === true
        || val.calendarBoundaryUncertain === true
    ) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
    }

    const isBirthInput =
        Object.hasOwn(val, 'day')
        && Object.hasOwn(val, 'month')
        && Object.hasOwn(val, 'year')
        && Object.hasOwn(val, 'gender')
        && !Object.hasOwn(val, 'palaces');

    if (isBirthInput) {
        const {
            day,
            month,
            year,
            hour,
            minute,
            gender,
            hourUnknown,
            canhGioBoundary,
            hourBoundaryUncertain,
            canhGioBoundaryUncertainty,
        } = val;
        if (![day, month, year, gender].every(Number.isSafeInteger) || ![1, -1].includes(gender)) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
        }
        const hourPreCheck = checkBirthHourUncertainty({
            hour,
            minute,
            hourUnknown,
            canhGioBoundary,
            hourBoundaryUncertain,
            canhGioBoundaryUncertainty,
            solarDate: { day, month, year },
        });
        if (!hourPreCheck.ok && hourPreCheck.status === 'BLOCKED') {
            return hourPreCheck;
        }
        if (isB3LunarYearUncertain({ day, month, year })) {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
        }
        const b3 = convertB3({ day, month, year });
        if (!b3.ok) return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_BIRTH_INPUT' };
        if (b3.calendar?.certainty !== 'COMPUTED') {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
        }
        if (b3.lunar?.isLeapMonth === true && b3.lunar?.lunarDay === 15) {
            return { ok: false, status: 'UNRESOLVED', reasonCode: 'LEAP_MONTH_DAY15_SPLIT_CONFLICT' };
        }
        if (!hourPreCheck.ok) {
            return hourPreCheck;
        }
        const ld = b3.lunar;
        const tv = calculateTuVi(ld.canIndex, ld.chiIndex, ld.lunarDay, ld.lunarMonth, hourBranchIndex(hour), gender, ld.isLeapMonth);
        const normalized = normalizeChart({ tuviInfo: tv, lunarInfo: ld, input: { name: '', day, month, year, hour, gender } });
        if (!normalized.ok) return { ok: false, status: 'BLOCKED', reasonCode: 'CHART_CAST_FAILED' };
        return { ok: true, chart: normalized };
    }

    if (
        val.ok !== true
        || !Array.isArray(val.palaces)
        || val.palaces.length !== 12
        || !isPlainRecord(val.lunar)
        || !Number.isInteger(val.lunar.canIndex)
        || val.lunar.canIndex < 0
        || val.lunar.canIndex > 9
        || !Number.isInteger(val.lunar.chiIndex)
        || val.lunar.chiIndex < 1
        || val.lunar.chiIndex > 12
    ) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    if (val.lunar.isLeapMonth === true && val.lunar.lunarDay === 15) {
        return { ok: false, status: 'UNRESOLVED', reasonCode: 'LEAP_MONTH_DAY15_SPLIT_CONFLICT' };
    }
    const seenBranches = new Set();
    const seenFunctions = new Set();
    for (const p of val.palaces) {
        if (
            !isPlainRecord(p)
            || !Number.isInteger(p.branchId)
            || p.branchId < 1
            || p.branchId > 12
            || seenBranches.has(p.branchId)
            || typeof p.functionId !== 'string'
            || !PALACE_FUNCTION_SET.has(p.functionId)
            || seenFunctions.has(p.functionId)
            || !Array.isArray(p.stars)
            || (p.goodStars !== undefined && !Array.isArray(p.goodStars))
            || (p.badStars !== undefined && !Array.isArray(p.badStars))
        ) {
            return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
        }
        for (const s of p.stars) {
            if (!isPlainRecord(s) || typeof s.starId !== 'string') {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
            }
        }
        seenBranches.add(p.branchId);
        seenFunctions.add(p.functionId);
    }
    if (seenBranches.size !== 12 || seenFunctions.size !== 12) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    const topHourContext =
        Object.hasOwn(val, 'hour')
        || val.hourUnknown === true
        || val.hour === 23
        || val.canhGioBoundary === true
        || val.hourBoundaryUncertain === true
        || val.canhGioBoundaryUncertainty === true;
    if (val.input !== undefined && !isPlainRecord(val.input)) {
        return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
    }
    if (isPlainRecord(val.input)) {
        const { day, month, year } = val.input;
        const hasAnyInputDate = Object.hasOwn(val.input, 'day')
            || Object.hasOwn(val.input, 'month')
            || Object.hasOwn(val.input, 'year');
        if (hasAnyInputDate) {
            if (!Number.isSafeInteger(day) || !Number.isSafeInteger(month) || !Number.isSafeInteger(year)) {
                return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
            }
            if (isB3LunarYearUncertain({ day, month, year })) {
                return { ok: false, status: 'UNRESOLVED', reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN' };
            }
            const b3 = convertB3({ day, month, year });
            if (!b3.ok) {
                if (b3.code === 'INVALID_DATE') {
                    return { ok: false, status: 'BLOCKED', reasonCode: 'INVALID_CHART_INPUT' };
                }
                return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
            }
            if (b3.calendar?.certainty !== 'COMPUTED') {
                return { ok: false, status: 'UNRESOLVED', reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED' };
            }
            if (b3.lunar?.isLeapMonth === true && b3.lunar?.lunarDay === 15) {
                return { ok: false, status: 'UNRESOLVED', reasonCode: 'LEAP_MONTH_DAY15_SPLIT_CONFLICT' };
            }
        }
        const hasInputHourContext =
            Object.hasOwn(val.input, 'hour')
            || Object.hasOwn(val.input, 'hourUnknown')
            || Object.hasOwn(val.input, 'canhGioBoundary')
            || Object.hasOwn(val.input, 'hourBoundaryUncertain')
            || Object.hasOwn(val.input, 'canhGioBoundaryUncertainty');
        if (hasInputHourContext) {
            const chartHourCheck = checkBirthHourUncertainty({
                hour: Object.hasOwn(val.input, 'hour') ? val.input.hour : val.hour,
                minute: Object.hasOwn(val.input, 'minute') ? val.input.minute : val.minute,
                hourUnknown: Object.hasOwn(val.input, 'hourUnknown') ? val.input.hourUnknown : val.hourUnknown,
                canhGioBoundary: Object.hasOwn(val.input, 'canhGioBoundary') ? val.input.canhGioBoundary : val.canhGioBoundary,
                hourBoundaryUncertain: Object.hasOwn(val.input, 'hourBoundaryUncertain') ? val.input.hourBoundaryUncertain : val.hourBoundaryUncertain,
                canhGioBoundaryUncertainty: Object.hasOwn(val.input, 'canhGioBoundaryUncertainty') ? val.input.canhGioBoundaryUncertainty : val.canhGioBoundaryUncertainty,
                solarDate: hasAnyInputDate ? { day, month, year } : null,
            });
            if (!chartHourCheck.ok) {
                return chartHourCheck;
            }
        }
    }
    if (topHourContext) {
        const topHourCheck = checkBirthHourUncertainty({
            hour: val.hour,
            minute: val.minute,
            hourUnknown: val.hourUnknown,
            canhGioBoundary: val.canhGioBoundary,
            hourBoundaryUncertain: val.hourBoundaryUncertain,
            canhGioBoundaryUncertainty: val.canhGioBoundaryUncertainty,
            solarDate: isPlainRecord(val.input) ? { day: val.input.day, month: val.input.month, year: val.input.year } : null,
        });
        if (!topHourCheck.ok) {
            return topHourCheck;
        }
    }
    return { ok: true, chart: val };
}

function indexChartStars(chart) {
    const byStar = new Map();
    const palaceByBranch = new Map();
    for (const p of chart.palaces) {
        palaceByBranch.set(p.branchId, p);
        for (const s of p.stars ?? []) {
            if (!s || typeof s.starId !== 'string') continue;
            if (s.category === 'tu_hoa' || s.category === 'marker') continue;
            byStar.set(s.starId, {
                starId: s.starId,
                branchId: p.branchId,
                branchName: DIA_CHI[p.branchId],
                functionId: p.functionId,
            });
        }
    }
    return { byStar, palaceByBranch };
}

function classifyBranchRelation(a, b) {
    if (a === b) return 'SAME_PALACE_CO_RESIDENT';
    if (opposite17(a) === b) return 'OPPOSITE_1_7_CHIEU';
    if (branchIndexRelations(a).tamHop.includes(b)) return 'TAM_HOP_TRINE_HOI';
    if (NHI_HOP_PARTNER[a] === b) return 'NHI_HOP_SIX_HARMONY';
    return 'NON_CONVERGENT';
}

// ============================================================================
// 4. Ngũ Hổ Độn Palace Stems & Lai Nhân Cung Structural Math (Dần..Hợi only, 0 Tý/Sửu hits)
// ============================================================================

// Ngũ Hổ Độn: Dần palace stem = ((canIndex % 5) * 2 + 2) % 10
function computePalaceStems(birthYearStemIndex) {
    const danStemIndex = ((birthYearStemIndex % 5) * 2 + 2) % 10;
    const stemsByBranch = {};
    // Branches 3..12 progress sequentially from Dần; Tý (1) shares Dần stem, Sửu (2) shares Mão stem!
    for (let offset = 0; offset < 10; offset += 1) {
        const b = fix12(3 + offset);
        const canIndex = (danStemIndex + offset) % 10;
        stemsByBranch[b] = { branchId: b, branchName: DIA_CHI[b], canIndex, stemName: THIEN_CAN[canIndex] };
    }
    stemsByBranch[1] = { branchId: 1, branchName: DIA_CHI[1], canIndex: danStemIndex, stemName: THIEN_CAN[danStemIndex] };
    stemsByBranch[2] = { branchId: 2, branchName: DIA_CHI[2], canIndex: (danStemIndex + 1) % 10, stemName: THIEN_CAN[(danStemIndex + 1) % 10] };
    return stemsByBranch;
}

const NOI_CUC_SET = new Set(['menh', 'tai_bach', 'quan_loc', 'dien_trach', 'phuc_duc', 'tat_ach']);
const TU_CHINH_VI_SET = new Set(['menh', 'tu_tuc', 'thien_di', 'dien_trach']);

// Canonical directed 6th-CCW 1-6 Nhất Lục Cộng Tông relation (PALACE_FUNCTION_ORDER[(i + 7) % 12];
// directed 12-cycle matching classical Bắc Phái 1-6 taxonomy, NOT a symmetric involution).
export const NHAT_LUC_1_6_MAP = Object.freeze(
    Object.fromEntries(
        PALACE_FUNCTION_ORDER.map((functionId, forwardIndex) => [
            functionId,
            PALACE_FUNCTION_ORDER[(forwardIndex + 7) % 12],
        ]),
    ),
);

const KHI_SO_VI_1_9_MAP = Object.freeze({
    menh: 'quan_loc',
    huynh_de: 'dien_trach',
    phu_the: 'phuc_duc',
    tu_tuc: 'phu_mau',
    tai_bach: 'menh',
    tat_ach: 'huynh_de',
    thien_di: 'phu_the',
    no_boc: 'tu_tuc',
    quan_loc: 'tai_bach',
    dien_trach: 'tat_ach',
    phuc_duc: 'thien_di',
    phu_mau: 'no_boc',
});

function computeLaiNhanStructural(chart, stemsByBranch) {
    const birthYearStemIndex = chart.lunar.canIndex;
    const birthYearStemName = THIEN_CAN[birthYearStemIndex];
    const palaceByBranch = new Map(chart.palaces.map((p) => [p.branchId, p]));

    // Canonical Lai Nhân Cung scans ONLY Dần..Hợi (3..12), strictly ignoring Tý (1) and Sửu (2)
    let laiNhanBranchId = null;
    const ignoredTiSuuMatches = [];
    for (const b of [1, 2]) {
        if (stemsByBranch[b].canIndex === birthYearStemIndex) ignoredTiSuuMatches.push(b);
    }
    for (let b = 3; b <= 12; b += 1) {
        if (stemsByBranch[b].canIndex === birthYearStemIndex) {
            laiNhanBranchId = b;
            break;
        }
    }
    const palace = palaceByBranch.get(laiNhanBranchId);
    const laiNhanPalaceId = palace.functionId;
    const cucPolarity = NOI_CUC_SET.has(laiNhanPalaceId) ? 'NOI_CUC' : 'NGOAI_CUC';
    const laiNhanClassification =
        laiNhanPalaceId === 'menh'
            ? 'NOI_CUC_TU_LAP_MENH'
            : cucPolarity === 'NOI_CUC'
                ? 'NOI_CUC_INTERNAL_SPHERE'
                : 'NGOAI_CUC_EXTERNAL_RELATIONAL';

    const nhatLucPartnerFunctionId = NHAT_LUC_1_6_MAP[laiNhanPalaceId];
    const nhatLucPalace = chart.palaces.find((p) => p.functionId === nhatLucPartnerFunctionId);
    const khiSoViPartnerFunctionId = KHI_SO_VI_1_9_MAP[laiNhanPalaceId];
    const khiSoViPalace = chart.palaces.find((p) => p.functionId === khiSoViPartnerFunctionId);

    return {
        birthYearStemIndex,
        birthYearStemName,
        laiNhanBranchId,
        laiNhanBranchName: DIA_CHI[laiNhanBranchId],
        laiNhanPalaceId,
        cucPolarity,
        laiNhanClassification,
        isTuChinhVi: TU_CHINH_VI_SET.has(laiNhanPalaceId),
        tiSuuExcluded: true,
        ignoredTiSuuBranches: ignoredTiSuuMatches,
        nhatLuc16Partner: {
            functionId: nhatLucPartnerFunctionId,
            branchId: nhatLucPalace?.branchId ?? null,
            branchName: nhatLucPalace ? DIA_CHI[nhatLucPalace.branchId] : null,
        },
        khiSoVi19Partner: {
            functionId: khiSoViPartnerFunctionId,
            branchId: khiSoViPalace?.branchId ?? null,
            branchName: khiSoViPalace ? DIA_CHI[khiSoViPalace.branchId] : null,
        },
        theDungStructuralTag: {
            theOriginPalaceId: laiNhanPalaceId,
            theOriginBranchId: laiNhanBranchId,
            tagClass: 'BAC_PHAI_THE_DUNG_STRUCTURAL_MARKER_ONLY',
            semanticProseAuthorized: false,
        },
    };
}

// ============================================================================
// 5. Exported G1: General Library Profiles & Natal Consensus/Song Lộc Evaluator
// ============================================================================

export function getGeneralTuHoaLibraryProfiles(options = {}) {
    const optCheck = checkAllowedOptions(options, new Set(['authority']));
    if (!optCheck.ok) return failClosed('BLOCKED', optCheck.reasonCode);
    if (!hasValidTuHoaAuthority(options.authority)) {
        return failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY');
    }
    return auditAndFreeze({
        ...SHARED_TU_HOA_GOVERNANCE_LOCKS,
        ok: true,
        status: 'ACTIVE_NON_EVALUATIVE_LIBRARY_UNDER_OD_D3_TUHOA_AB',
        reasonCode: null,
        profileCount: GENERAL_TU_HOA_LIBRARY_PROFILES.length,
        sourceWindow: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt:520-555',
        profiles: GENERAL_TU_HOA_LIBRARY_PROFILES,
    });
}

export function inspectSharedTuHoaConsensusMatrix(options = {}) {
    const optCheck = checkAllowedOptions(options, new Set(['authority']));
    if (!optCheck.ok) return failClosed('BLOCKED', optCheck.reasonCode);
    if (!hasValidTuHoaAuthority(options.authority)) {
        return failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY');
    }
    return auditAndFreeze({
        ...SHARED_TU_HOA_GOVERNANCE_LOCKS,
        ok: true,
        status: 'ACTIVE_UNDER_OD_D3_TUHOA_AB',
        reasonCode: null,
        b3PinnedProfiles: [...D3_PROFILE_ORDER],
        counts: CONSENSUS_CATALOG.counts,
        stemSlots: CONSENSUS_CATALOG.stemSlots,
        carrierEntries: CONSENSUS_CATALOG.carrierEntries,
        khamThienPartialRows: KHAM_THIEN_PARTIAL_ROWS,
    });
}

export function evaluateNatalTuHoaAndSongLoc(rawChartOrBirth, options = {}) {
    const optCheck = checkAllowedOptions(options, new Set(['authority', 'timing', 'layer']));
    if (!optCheck.ok) return failClosed('BLOCKED', optCheck.reasonCode);
    if (!hasValidTuHoaAuthority(options.authority)) {
        return failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY');
    }

    if (
        (options.timing !== undefined && options.timing !== 'NATAL')
        || (options.layer !== undefined && options.layer !== 'NATAL')
    ) {
        const nonNatalVal = options.timing !== undefined && options.timing !== 'NATAL'
            ? options.timing
            : options.layer;
        return auditAndFreeze({
            ...SHARED_TU_HOA_GOVERNANCE_LOCKS,
            ok: false,
            status: 'WITHHELD',
            reasonCode: 'NON_NATAL_TU_HOA_WITHHELD_UNDER_L10',
            requestedTiming: String(nonNatalVal),
            allowedTiming: 'NATAL',
        });
    }

    const chartRes = resolveChart(rawChartOrBirth);
    if (!chartRes.ok) return failClosed(chartRes.status, chartRes.reasonCode, chartRes.extra);
    const { chart } = chartRes;

    const stemIndex = chart.lunar.canIndex;
    const stemName = THIEN_CAN[stemIndex];
    const { byStar } = indexChartStars(chart);

    const natalSlots = TU_HOA_SLOTS.map((slot) => {
        const slotInfo = STEM_SLOT_BY_KEY.get(`${stemName}:${slot}`);
        const determinate = slotInfo.natalEvaluationStatus === 'B3_UNANIMOUS_NATAL_DETERMINATE';
        const carrierStarId = determinate ? slotInfo.b3CarrierStarId : null;
        const carrierPlacement = carrierStarId ? (byStar.get(carrierStarId) ?? null) : null;
        const carrierEntry = carrierStarId ? (CARRIER_ENTRY_BY_KEY.get(`${carrierStarId}:${slot}`) ?? null) : null;
        const hasDirectVerse = Boolean(carrierEntry && carrierEntry.status === 'NATAL_DIRECT_VERSE_WITNESSED');

        return {
            timing: 'NATAL',
            stemIndex,
            stemName,
            hoaSlot: slot,
            b3Unanimous: slotInfo.b3Unanimous,
            extendedSecondaryDisputed: slotInfo.extendedSecondaryDisputed,
            khamThienStatus: slotInfo.khamThienStatus,
            slotStatus: slotInfo.natalEvaluationStatus,
            carrierStarId,
            b3DistinctCarriers: [...slotInfo.b3DistinctCarriers],
            placement: carrierPlacement,
            directW1J2Locators: hasDirectVerse ? [...carrierEntry.directW1J2Locators] : [],
            carrierVerseStatus: determinate
                ? (hasDirectVerse ? 'NATAL_DIRECT_VERSE_WITNESSED' : 'UNRESOLVED_OR_GATED')
                : 'UNRESOLVED_OR_GATED',
            gatingReason: !determinate
                ? (slotInfo.b3Unanimous ? 'EXTENDED_SECONDARY_SPLIT_GATED' : 'B3_D3_DISPUTED_SLOT')
                : (hasDirectVerse ? null : 'ZERO_NON_TABLE_W1_J2_CARRIER_VERSE'),
        };
    });

    // Natal static Song Lộc (WN-04: Lộc Tồn + natal Hóa Lộc — unanimous across all 5 B3 profiles on all 10 stems!)
    const locTonPos = byStar.get('loc_ton') ?? null;
    const locSlot = natalSlots.find((s) => s.hoaSlot === 'hoa_loc');
    const hoaLocPos = locSlot?.placement ?? null;
    const diaKhongPos = byStar.get('dia_khong') ?? null;
    const diaKiepPos = byStar.get('dia_kiep') ?? null;
    const kySlot = natalSlots.find((s) => s.hoaSlot === 'hoa_ky');
    const hoaKyPos = kySlot?.slotStatus === 'B3_UNANIMOUS_NATAL_DETERMINATE' ? kySlot.placement : null;

    let natalStaticSongLoc;
    if (!locTonPos || !hoaLocPos) {
        natalStaticSongLoc = {
            wnRef: 'WN-04',
            timing: 'NATAL',
            sourceStratum: 'CLASSICAL_STATIC_NATAL_LOC_TON_PLUS_HOA_LOC',
            status: 'UNRESOLVED',
            locTonPlacement: locTonPos,
            natalHoaLocPlacement: hoaLocPos,
            geometricRelation: 'UNRESOLVED',
            songLocTrungPhungMatched: null,
            minhLocAmLocMatched: null,
            locPhungXungPhaCoexistence: null,
            bothKept: true,
            netting: false,
        };
    } else {
        const geo = classifyBranchRelation(locTonPos.branchId, hoaLocPos.branchId);
        const songLocTrungPhungMatched =
            geo === 'SAME_PALACE_CO_RESIDENT' || geo === 'OPPOSITE_1_7_CHIEU' || geo === 'TAM_HOP_TRINE_HOI';
        const minhLocAmLocMatched = geo === 'NHI_HOP_SIX_HARMONY';

        const locAxes = new Set([
            locTonPos.branchId,
            opposite17(locTonPos.branchId),
            hoaLocPos.branchId,
            opposite17(hoaLocPos.branchId),
        ]);
        const activeBreakers = [];
        if (diaKhongPos && locAxes.has(diaKhongPos.branchId)) {
            activeBreakers.push({ starId: 'dia_khong', branchId: diaKhongPos.branchId });
        }
        if (diaKiepPos && locAxes.has(diaKiepPos.branchId)) {
            activeBreakers.push({ starId: 'dia_kiep', branchId: diaKiepPos.branchId });
        }
        if (hoaKyPos && locAxes.has(hoaKyPos.branchId)) {
            activeBreakers.push({ starId: 'hoa_ky', carrierStarId: hoaKyPos.starId, branchId: hoaKyPos.branchId });
        }

        natalStaticSongLoc = {
            wnRef: 'WN-04',
            timing: 'NATAL',
            sourceStratum: 'CLASSICAL_STATIC_NATAL_LOC_TON_PLUS_HOA_LOC',
            status: 'RESOLVED',
            locTonPlacement: locTonPos,
            natalHoaLocPlacement: hoaLocPos,
            geometricRelation: geo,
            songLocTrungPhungMatched,
            minhLocAmLocMatched,
            locPhungXungPhaCoexistence: {
                kyBreakerResolution: kySlot.slotStatus === 'B3_UNANIMOUS_NATAL_DETERMINATE' ? 'RESOLVED' : 'UNRESOLVED_OR_GATED',
                triggered: activeBreakers.length > 0,
                activeBreakers,
                bothKept: true,
                netting: false,
            },
            bothKept: true,
            netting: false,
        };
    }

    return auditAndFreeze({
        ...SHARED_TU_HOA_GOVERNANCE_LOCKS,
        ok: true,
        status: 'EVALUATED_NATAL_ONLY_UNDER_OD_D3_TUHOA_AB',
        reasonCode: null,
        timing: 'NATAL',
        birthYearStemIndex: stemIndex,
        birthYearStemName: stemName,
        natalSlots,
        natalStaticSongLoc,
        nonNatalMultiPlateStatus: 'WITHHELD',
    });
}

// ============================================================================
// 6. Exported G2: Topology-Only Phi Tinh Visual Graph (12 nodes / 48 edges) & 8 Pattern Detectors
// ============================================================================

export function buildSharedPhiTinhTopologyGraph(rawChartOrBirth, options = {}) {
    const optCheck = checkAllowedOptions(options, new Set(['authority', 'tuHoaProfileId', 'timing', 'layer']));
    if (!optCheck.ok) return failClosed('BLOCKED', optCheck.reasonCode);
    if (!hasValidTuHoaAuthority(options.authority)) {
        return failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY');
    }
    if (
        (options.timing !== undefined && options.timing !== 'NATAL')
        || (options.layer !== undefined && options.layer !== 'NATAL')
    ) {
        const nonNatalVal = options.timing !== undefined && options.timing !== 'NATAL'
            ? options.timing
            : options.layer;
        return auditAndFreeze({
            ...SHARED_TU_HOA_GOVERNANCE_LOCKS,
            ok: false,
            status: 'WITHHELD',
            reasonCode: 'NON_NATAL_PHI_TINH_WITHHELD_UNDER_L10',
            requestedTiming: String(nonNatalVal),
        });
    }

    const tuHoaProfileId = options.tuHoaProfileId ?? L10_EXTENDED_CONSENSUS_PROFILE_ID;
    if (!VALID_GRAPH_PROFILE_IDS.includes(tuHoaProfileId)) {
        return failClosed('BLOCKED', 'UNKNOWN_TU_HOA_PROFILE');
    }

    const chartRes = resolveChart(rawChartOrBirth);
    if (!chartRes.ok) return failClosed(chartRes.status, chartRes.reasonCode, chartRes.extra);
    const { chart } = chartRes;

    const birthYearStemIndex = chart.lunar.canIndex;
    const stemsByBranch = computePalaceStems(birthYearStemIndex);
    const laiNhan = computeLaiNhanStructural(chart, stemsByBranch);
    const { byStar, palaceByBranch } = indexChartStars(chart);

    const edges = [];
    const incomingByBranch = new Map();
    const outgoingByBranch = new Map();
    for (let b = 1; b <= 12; b += 1) {
        incomingByBranch.set(b, []);
        outgoingByBranch.set(b, []);
    }

    // Build all 48 directed edges (12 source palaces x 4 Hóa slots)
    for (let sourceBranchId = 1; sourceBranchId <= 12; sourceBranchId += 1) {
        const sourcePalace = palaceByBranch.get(sourceBranchId);
        const stemInfo = stemsByBranch[sourceBranchId];
        const row = getProfileRow(tuHoaProfileId, stemInfo.canIndex);

        for (let slotIndex = 0; slotIndex < 4; slotIndex += 1) {
            const hoaSlot = TU_HOA_SLOTS[slotIndex];
            const carrierStarId = row[slotIndex];
            const isUnresolved = carrierStarId === 'UNRESOLVED_OR_GATED';
            const targetPos = isUnresolved ? null : (byStar.get(carrierStarId) ?? null);
            const resolved = !isUnresolved && targetPos !== null;
            const targetBranchId = resolved ? targetPos.branchId : null;
            const edgeId = `phi_edge:${tuHoaProfileId}:b${sourceBranchId}:${hoaSlot}`;

            let edgeGeometryClass = 'UNRESOLVED';
            if (resolved) {
                if (targetBranchId === sourceBranchId) edgeGeometryClass = 'SELF_LOOP';
                else if (targetBranchId === opposite17(sourceBranchId)) edgeGeometryClass = 'OPPOSITE_CHORD';
                else edgeGeometryClass = 'CROSS_PALACE';
                outgoingByBranch.get(sourceBranchId).push(edgeId);
                incomingByBranch.get(targetBranchId).push(edgeId);
            }

            edges.push({
                edgeId,
                sourceBranchId,
                sourceBranchName: DIA_CHI[sourceBranchId],
                sourceFunctionPalaceId: sourcePalace.functionId,
                sourceCanIndex: stemInfo.canIndex,
                sourceStem: stemInfo.stemName,
                hoaSlot,
                carrierStarId: isUnresolved ? null : carrierStarId,
                targetBranchId,
                targetBranchName: targetBranchId ? DIA_CHI[targetBranchId] : null,
                targetFunctionPalaceId: resolved ? targetPos.functionId : null,
                oppositeTargetBranchId: targetBranchId ? opposite17(targetBranchId) : null,
                edgeStatus: resolved ? 'RESOLVED' : 'UNRESOLVED_OR_GATED',
                edgeGeometryClass,
                semanticRuleBinding: TOPOLOGY_ONLY_BINDING,
                topologyOnly: true,
                semanticProseAuthorized: false,
            });
        }
    }

    // Natal Sinh Niên Hóa anchors (derived from Lai Nhân Cung's 4 outgoing edges)
    const natalAnchorsBySlot = {};
    for (const e of edges) {
        if (e.sourceBranchId === laiNhan.laiNhanBranchId) {
            natalAnchorsBySlot[e.hoaSlot] = {
                hoaSlot: e.hoaSlot,
                edgeStatus: e.edgeStatus,
                carrierStarId: e.carrierStarId,
                targetBranchId: e.targetBranchId,
                targetFunctionPalaceId: e.targetFunctionPalaceId,
            };
        }
    }

    // Build 12 palace nodes
    const nodes = [];
    for (let branchId = 1; branchId <= 12; branchId += 1) {
        const palace = palaceByBranch.get(branchId);
        const coreStars = (palace.stars ?? [])
            .filter((s) => s && typeof s.starId === 'string' && KHAM_THIEN_18_SET.has(s.starId))
            .map((s) => s.starId)
            .sort();
        nodes.push({
            nodeId: `palace:b${branchId}`,
            branchId,
            branchName: DIA_CHI[branchId],
            functionPalaceId: palace.functionId,
            palaceStem: stemsByBranch[branchId],
            isLaiNhan: branchId === laiNhan.laiNhanBranchId,
            coreStarIds: coreStars,
            incomingEdgeIds: [...incomingByBranch.get(branchId)].sort(),
            outgoingEdgeIds: [...outgoingByBranch.get(branchId)].sort(),
            inDegree: incomingByBranch.get(branchId).length,
            outDegree: outgoingByBranch.get(branchId).length,
        });
    }

    // 8 Structural Pattern Detectors (strictly TOPOLOGY_ONLY_NO_SEMANTIC_RULE, zero semantic prose!)
    const resolvedEdges = edges.filter((e) => e.edgeStatus === 'RESOLVED');
    const edgeBySourceSlot = new Map(edges.map((e) => [`${e.sourceBranchId}:${e.hoaSlot}`, e]));

    // Detector 1 & 2: Tự Hóa Ly Tâm (self-loops) & Hướng Tâm (opposite chords)
    const tuHoaLyTam = resolvedEdges
        .filter((e) => e.edgeGeometryClass === 'SELF_LOOP')
        .map((e) => ({ edgeId: e.edgeId, branchId: e.sourceBranchId, functionPalaceId: e.sourceFunctionPalaceId, hoaSlot: e.hoaSlot, carrierStarId: e.carrierStarId }));
    const tuHoaHuongTam = resolvedEdges
        .filter((e) => e.edgeGeometryClass === 'OPPOSITE_CHORD')
        .map((e) => ({ edgeId: e.edgeId, fromBranchId: e.sourceBranchId, toBranchId: e.targetBranchId, hoaSlot: e.hoaSlot, carrierStarId: e.carrierStarId }));

    // Detector 3: Kỵ Chuyển Kỵ (directed cycles along hoa_ky)
    const kyNext = new Map();
    for (const e of resolvedEdges) {
        if (e.hoaSlot === 'hoa_ky') kyNext.set(e.sourceBranchId, e.targetBranchId);
    }
    const kyCycles = [];
    const seenCycleKeys = new Set();
    for (let start = 1; start <= 12; start += 1) {
        const path = [];
        const pos = new Map();
        let cur = start;
        while (cur !== undefined && !pos.has(cur)) {
            pos.set(cur, path.length);
            path.push(cur);
            cur = kyNext.get(cur);
        }
        if (cur !== undefined && pos.has(cur)) {
            const rawCycle = path.slice(pos.get(cur));
            const minBranch = Math.min(...rawCycle);
            const rot = rawCycle.indexOf(minBranch);
            const norm = [...rawCycle.slice(rot), ...rawCycle.slice(0, rot)];
            const cKey = norm.join('->');
            if (!seenCycleKeys.has(cKey)) {
                seenCycleKeys.add(cKey);
                kyCycles.push({ cycleBranches: norm, cycleLength: norm.length });
            }
        }
    }

    // Detector 4: Lộc Tùy Kỵ Tẩu (coLandings: same source palace's hoa_loc & hoa_ky land on the SAME target branch)
    const locTuyKyTauCoLandings = [];
    for (let b = 1; b <= 12; b += 1) {
        const locE = edgeBySourceSlot.get(`${b}:hoa_loc`);
        const kyE = edgeBySourceSlot.get(`${b}:hoa_ky`);
        if (locE?.edgeStatus === 'RESOLVED' && kyE?.edgeStatus === 'RESOLVED' && locE.targetBranchId === kyE.targetBranchId) {
            locTuyKyTauCoLandings.push({
                fromBranchId: b,
                fromFunctionPalaceId: locE.sourceFunctionPalaceId,
                toBranchId: locE.targetBranchId,
                toFunctionPalaceId: locE.targetFunctionPalaceId,
                locStarId: locE.carrierStarId,
                kyStarId: kyE.carrierStarId,
                isSelfPalace: b === locE.targetBranchId,
                isOppositePalace: opposite17(b) === locE.targetBranchId,
            });
        }
    }

    // Detector 5: Lộc Chuyển Kỵ (A --hoa_loc--> B --hoa_ky--> C)
    const locChuyenKyChains = [];
    for (let a = 1; a <= 12; a += 1) {
        const locE = edgeBySourceSlot.get(`${a}:hoa_loc`);
        if (locE?.edgeStatus !== 'RESOLVED') continue;
        const b = locE.targetBranchId;
        const kyE = edgeBySourceSlot.get(`${b}:hoa_ky`);
        if (kyE?.edgeStatus !== 'RESOLVED') continue;
        locChuyenKyChains.push({
            fromBranchId: a,
            viaBranchId: b,
            toBranchId: kyE.targetBranchId,
            locStarId: locE.carrierStarId,
            kyStarId: kyE.carrierStarId,
        });
    }

    // Detector 6: Pháp Tượng (edge landing in same palace or opposite palace as natal Sinh Niên Hóa of same slot)
    const phapTuongMatches = [];
    for (const e of resolvedEdges) {
        const anchor = natalAnchorsBySlot[e.hoaSlot];
        if (!anchor || anchor.edgeStatus !== 'RESOLVED') continue;
        if (e.targetBranchId === anchor.targetBranchId || e.targetBranchId === opposite17(anchor.targetBranchId)) {
            phapTuongMatches.push({
                edgeId: e.edgeId,
                hoaSlot: e.hoaSlot,
                sourceBranchId: e.sourceBranchId,
                targetBranchId: e.targetBranchId,
                natalAnchorBranchId: anchor.targetBranchId,
                relationToNatalAnchor: e.targetBranchId === anchor.targetBranchId ? 'SAME_PALACE' : 'OPPOSITE_PALACE',
            });
        }
    }

    // Detector 7: Xuyến Liên (convergent same-slot incoming >= 2 & mutual links)
    const incomingSlotBuckets = new Map();
    for (const e of resolvedEdges) {
        const key = `${e.targetBranchId}:${e.hoaSlot}`;
        if (!incomingSlotBuckets.has(key)) incomingSlotBuckets.set(key, []);
        incomingSlotBuckets.get(key).push(e.sourceBranchId);
    }
    const convergentGroups = [];
    for (const [key, sources] of incomingSlotBuckets.entries()) {
        if (sources.length >= 2) {
            const [tb, slot] = key.split(':');
            convergentGroups.push({
                targetBranchId: Number(tb),
                hoaSlot: slot,
                sourceBranchIds: [...sources].sort((x, y) => x - y),
            });
        }
    }
    const mutualLinks = [];
    for (let a = 1; a <= 12; a += 1) {
        for (let b = a + 1; b <= 12; b += 1) {
            for (const slot of TU_HOA_SLOTS) {
                const eAB = edgeBySourceSlot.get(`${a}:${slot}`);
                const eBA = edgeBySourceSlot.get(`${b}:${slot}`);
                if (eAB?.edgeStatus === 'RESOLVED' && eBA?.edgeStatus === 'RESOLVED' && eAB.targetBranchId === b && eBA.targetBranchId === a) {
                    mutualLinks.push({ branchA: a, branchB: b, hoaSlot: slot });
                }
            }
        }
    }

    // Detector 8: Static Natal Song Lộc topology pointer (dynamic multi-plate strictly WITHHELD)
    const locTonPos = byStar.get('loc_ton') ?? null;
    const natalLocAnchor = natalAnchorsBySlot.hoa_loc;
    const songLocStaticPointer = {
        status: locTonPos && natalLocAnchor?.edgeStatus === 'RESOLVED' ? 'RESOLVED_STATIC_NATAL_ONLY' : 'UNRESOLVED',
        locTonBranchId: locTonPos?.branchId ?? null,
        natalHoaLocBranchId: natalLocAnchor?.targetBranchId ?? null,
        relation: locTonPos && natalLocAnchor?.targetBranchId
            ? classifyBranchRelation(locTonPos.branchId, natalLocAnchor.targetBranchId)
            : 'UNRESOLVED',
        dynamicMultiPlateStatus: 'WITHHELD',
    };

    const payload = {
        ...SHARED_TU_HOA_GOVERNANCE_LOCKS,
        ok: true,
        status: 'TOPOLOGY_ONLY_READY_UNDER_OD_D3_TUHOA_AB',
        reasonCode: null,
        tuHoaProfileId,
        semanticRuleBinding: TOPOLOGY_ONLY_BINDING,
        topologyOnly: true,
        semanticProseAuthorized: false,
        nodeCount: nodes.length,
        edgeCount: edges.length,
        resolvedEdgeCount: resolvedEdges.length,
        unresolvedEdgeCount: edges.length - resolvedEdges.length,
        nodes,
        edges,
        patterns: {
            semanticRuleBinding: TOPOLOGY_ONLY_BINDING,
            topologyOnly: true,
            semanticProseAuthorized: false,
            detectorCount: 8,
            tuHoaLyTam: { count: tuHoaLyTam.length, items: tuHoaLyTam },
            tuHoaHuongTam: { count: tuHoaHuongTam.length, items: tuHoaHuongTam },
            kyChuyenKy: { count: kyCycles.length, cycles: kyCycles },
            locTuyKyTau: { coLandingCount: locTuyKyTauCoLandings.length, coLandings: locTuyKyTauCoLandings },
            locChuyenKy: { count: locChuyenKyChains.length, chains: locChuyenKyChains },
            phapTuong: { count: phapTuongMatches.length, matches: phapTuongMatches },
            xuyenLien: {
                convergentGroupCount: convergentGroups.length,
                convergentGroups,
                mutualLinkCount: mutualLinks.length,
                mutualLinks,
            },
            songLocStaticPointer,
        },
    };

    return auditAndFreeze({
        ...payload,
        graphSha256: sha256Canonical(payload),
    });
}

// ============================================================================
// 7. Exported G3: School-Isolated Lai Nhân Cung Structural Marker
// ============================================================================

export function evaluateSharedLaiNhanStructural(rawChartOrBirth, options = {}) {
    const optCheck = checkAllowedOptions(options, new Set(['authority', 'schoolView']));
    if (!optCheck.ok) return failClosed('BLOCKED', optCheck.reasonCode);
    if (!hasValidTuHoaAuthority(options.authority)) {
        return failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY');
    }

    const schoolView = options.schoolView ?? 'bac_phai_kham_thien';
    const allowedViews = new Set(['bac_phai_kham_thien', 'nam_phai_toan_thu', 'trung_chau_three_plate']);
    if (typeof schoolView !== 'string' || !allowedViews.has(schoolView)) {
        return failClosed('BLOCKED', 'UNKNOWN_SCHOOL_VIEW');
    }

    const chartRes = resolveChart(rawChartOrBirth);
    if (!chartRes.ok) return failClosed(chartRes.status, chartRes.reasonCode, chartRes.extra);
    const { chart } = chartRes;

    const stemsByBranch = computePalaceStems(chart.lunar.canIndex);
    const computed = computeLaiNhanStructural(chart, stemsByBranch);

    const schools = {
        nam_phai_toan_thu: {
            schoolId: 'nam_phai_toan_thu',
            applicability: 'ABSENT_NOT_USED',
            laiNhanProjected: false,
            laiNhanBranchId: null,
            laiNhanPalaceId: null,
            semanticProseAuthorized: false,
        },
        trung_chau_three_plate: {
            schoolId: 'trung_chau_three_plate',
            applicability: 'ABSENT_REPLACED_BY_THREE_PLATE',
            laiNhanProjected: false,
            laiNhanBranchId: null,
            laiNhanPalaceId: null,
            semanticProseAuthorized: false,
        },
        bac_phai_kham_thien: {
            schoolId: 'bac_phai_kham_thien',
            applicability: 'STRUCTURAL_MARKER_ONLY_NO_PROSE',
            laiNhanProjected: true,
            ...computed,
            semanticProseAuthorized: false,
        },
    };

    return auditAndFreeze({
        ...SHARED_TU_HOA_GOVERNANCE_LOCKS,
        ok: true,
        status: 'EVALUATED_SCHOOL_ISOLATED_UNDER_OD_D3_TUHOA_AB',
        reasonCode: null,
        requestedSchoolView: schoolView,
        schoolsMerged: false,
        semanticProseAuthorized: false,
        activeSchoolProjection: schools[schoolView],
        schools,
    });
}

// ============================================================================
// 8. Combined Phase G Entrypoint
// ============================================================================

export function evaluateSharedTuHoaPhiTinh(rawChartOrBirth, options = {}) {
    const optCheck = checkAllowedOptions(options, new Set(['authority', 'timing', 'layer', 'tuHoaProfileId', 'schoolView']));
    if (!optCheck.ok) return failClosed('BLOCKED', optCheck.reasonCode);
    if (!hasValidTuHoaAuthority(options.authority)) {
        return failClosed('UNRESOLVED_AUTHORITY', 'UNRESOLVED_AUTHORITY');
    }

    if (
        (options.timing !== undefined && options.timing !== 'NATAL')
        || (options.layer !== undefined && options.layer !== 'NATAL')
    ) {
        const nonNatalVal = options.timing !== undefined && options.timing !== 'NATAL'
            ? options.timing
            : options.layer;
        return auditAndFreeze({
            ...SHARED_TU_HOA_GOVERNANCE_LOCKS,
            ok: false,
            status: 'WITHHELD',
            reasonCode: 'NON_NATAL_TU_HOA_WITHHELD_UNDER_L10',
            requestedTiming: String(nonNatalVal),
            allowedTiming: 'NATAL',
        });
    }

    const natal = evaluateNatalTuHoaAndSongLoc(rawChartOrBirth, { authority: options.authority, timing: 'NATAL' });
    if (!natal.ok) return natal;

    const topologyGraph = buildSharedPhiTinhTopologyGraph(rawChartOrBirth, {
        authority: options.authority,
        tuHoaProfileId: options.tuHoaProfileId ?? L10_EXTENDED_CONSENSUS_PROFILE_ID,
        timing: 'NATAL',
    });
    if (!topologyGraph.ok) return topologyGraph;

    const laiNhan = evaluateSharedLaiNhanStructural(rawChartOrBirth, {
        authority: options.authority,
        schoolView: options.schoolView ?? 'bac_phai_kham_thien',
    });
    if (!laiNhan.ok) return laiNhan;

    const library = getGeneralTuHoaLibraryProfiles({ authority: options.authority });

    return auditAndFreeze({
        ...SHARED_TU_HOA_GOVERNANCE_LOCKS,
        ok: true,
        status: 'EVALUATED_PHASE_G_UNDER_OD_D3_TUHOA_AB',
        reasonCode: null,
        generalTuHoaLibrary: library,
        natalTuHoaAndSongLoc: natal,
        phiTinhTopologyGraph: topologyGraph,
        laiNhanStructural: laiNhan,
    });
}
