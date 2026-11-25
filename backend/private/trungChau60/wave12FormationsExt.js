// Pure Layer-2/3 private Trung Châu & Classical Formations Wave-12 Extension (`b3.private.trung-chau-wave12-formations/1`).
// Covers 12 genuinely unencoded classical formations & Trung Châu star-system state rules outside `formationsV3`:
//   WF12-01..WF12-12 (combo_02, 04, 10, 13, 14, 15, 16, 22, 30, 44, 53, 56).
// Strictly PRIVATE & WITHHELD: zero public route exposure, zero backend/src mutation, zero numeric scores/weights,
// zero polarity netting, interpretationAllowed strictly false, fail-closed on D-1/D-3/D-5/SP-01/DR-T20 gates.

import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIA_CHI, THIEN_CAN } from '../../src/engine/constants.js';
import { convertB3, isB3LunarYearUncertain } from '../../src/calendar/b3Calendar.js';
import { hourBranchIndex } from '../../src/engine/hourBranch.js';
import { PALACE_FUNCTION_ORDER, resolvePalace } from '../../src/engine/palaceCatalog.js';
import { getStarById, listCatalogStars } from '../../src/engine/starCatalog.js';
import { normalizeChi, wrapIndex } from '../../src/engine/starNames.js';
import { snapshotData, isPlainRecord } from '../../src/knowledge/semantics/plainSnapshot.js';
import { runtimeCastingProblem } from '../../src/knowledge/semantics/domainContracts/d3TuHoa.js';
import { oppositeBranch } from '../../src/knowledge/semantics/domainContracts/d5VoChinhDieu.js';
import { mainStarInventory } from '../../src/knowledge/semantics/domainContracts/d8aScope.js';
import { BRIGHTNESS_LEAF_CONTRACT, MARKER_LEAF_CONTRACT } from '../../src/knowledge/semantics/formationsV3/leaves.js';
import { FORMATION_DEFINITIONS_V1 } from '../../src/knowledge/semantics/formationsV3/definitions.js';
import { FORMATION_DEFINITIONS_CATALOG_V1, TRUSTED_FORMATION_DEFINITIONS } from '../../src/knowledge/semantics/formationsV3/catalogV1.js';
import { FORMATION_CONFLICT_VARIANTS_V1, FORMATION_CAPTURES_V1 } from '../../src/knowledge/semantics/formationsV3/catalogV2.js';
import { TU_HOA_SLOTS, tuHoaCarrier } from '../../src/knowledge/tuHoa/tuHoaProfiles.js';
import tuviRing from '../../src/data/tuviRing.json' with { type: 'json' };
import phuRing from '../../src/data/phuRing.json' with { type: 'json' };
import locMap from '../../src/data/locMap.json' with { type: 'json' };
import bsArray from '../../src/data/bsArray.json' with { type: 'json' };
import {
    SIXTY_STAR_SYSTEM_IDS,
    TWELVE_VCD_AXIS_IDS,
    identifyPalaceStarSystem,
} from './starSystemsGeometry.js';
import {
    TRUNG_CHAU_BREAKER_IDS,
    TRUNG_CHAU_TRANSFORM_IDS,
    TRUNG_CHAU_RESCUE_IDS,
} from './formationStatesAndVariants.js';

const REPO_ROOT = resolve(fileURLToPath(new URL('../../../', import.meta.url)));

const deepFreeze = (value, seen = new WeakSet()) => {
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
};

const compareStrings = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const uniqueSorted = (items) => [...new Set(items)].sort(compareStrings);
const uniqueOrdered = (items) => [...new Set(items)];
const sameStringArray = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

function sha256Hex(text) {
    return createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalStringify(value) {
    if (value === null || typeof value !== 'object') {
        return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
        return `[${value.map(canonicalStringify).join(',')}]`;
    }
    const keys = Object.keys(value).sort(compareStrings);
    return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(',')}}`;
}

export const WAVE12_FORMATIONS_SCHEMA = 'b3.private.trung-chau-wave12-formations/1';

export const WAVE12_GOVERNANCE_LOCKS = Object.freeze({
    schemaVersion: WAVE12_FORMATIONS_SCHEMA,
    publication: 'WITHHELD',
    editorialRelease: 'WITHHELD',
    interpretationAllowed: false,
    publicExposure: false,
    promotedToCatalog: false,
    expertVerified: false,
    sourceAuthentication: 'UNRESOLVED',
    rights: 'UNRESOLVED',
    schoolProfileIsolation: 'ISOLATED_LAYER2_RESEARCH_ONLY_NEVER_OVERRIDE_NAM_PHAI',
    scoring: 'NONE',
    netting: false,
    polarityNetting: 'NOT_PERFORMED',
});

export const WAVE12_FORMATION_STATES = Object.freeze([
    'THANH_CACH',
    'BIEN_CACH',
    'PHA_CACH_CONDITIONAL',
    'PHA_CACH_BROKEN',
    'CUU_GIAI_RESTORED',
    'KHONG_THANH_CACH',
    'UNRESOLVED',
]);

export const WAVE12_SCHOOL_COMPARISON_PROFILES = Object.freeze([
    'NAM_PHAI_W1',
    'LUC_BAN_TRIEU',
    'VUONG_DINH_CHI',
]);

export const WAVE12_FORMATION_IDS = Object.freeze([
    'WF12-01',
    'WF12-02',
    'WF12-03',
    'WF12-04',
    'WF12-05',
    'WF12-06',
    'WF12-07',
    'WF12-08',
    'WF12-09',
    'WF12-10',
    'WF12-11',
    'WF12-12',
]);

const VALID_PROFILES_AND_COMPARATIVE = new Set([
    ...WAVE12_SCHOOL_COMPARISON_PROFILES,
    'TRUNG_CHAU_COMPARATIVE',
]);

const ALLOWED_OPTION_KEYS = new Set(['schoolProfile', 'targetAnchor']);
const CHART_SPOOF_KEYS = new Set([
    'approved', 'authorized', 'authenticated', 'bookVerified', 'approvedForInterpretation',
    'formulaCheckedAgainstSource', 'promotedToCatalog', 'runtimeActivated', 'temporalRuntimeActivated',
    'yearlyFortuneProseEmitted', 'd1Active', 'd1Adopted', 'd1BrightnessActive',
    'd2Active', 'd2Adopted', 'd2StructAdopted', 'd3Active', 'd3TuHoaActive', 'd3NonNatalAuthorized',
    'd5Active', 'd5Adopted', 'd5BorrowingActive', 'd7Active', 'd7Adopted', 'd7TemporalAdopted',
    'd8Active', 'd8aActive', 'sp01Active', 'sp01MarkerActive', 'authority',
    'bypassGates', 'overrideAuthority', 'expertVerified', 'interpretationAllowed',
    'publication', 'editorialRelease', 'publicExposure', 'sourceAuthentication', 'rights', 'releasePermission', 'conflictHold',
    'kind', 'mode', 'lanes', 'decisionLanes', 'decisions', 'active', 'simulated', 'adopted', 'override',
    'phiTinhAuthorized', 'trungChauAdopted', 'activateTemporal',
]);

const INPUT_SNAPSHOT_LIMITS = Object.freeze({
    nodes: 32768,
    depth: 24,
    keys: 2048,
    string: 65536,
    allowUndefined: true,
    truncate: false,
});

const FUNCTION_ID_SET = new Set(PALACE_FUNCTION_ORDER);
const MAIN_STAR_IDS = new Set(
    listCatalogStars()
        .filter((s) => s.category === 'chinh_tinh')
        .map((s) => s.starId)
);

const VN_MAJOR_NAME_TO_STAR_ID = new Map(
    listCatalogStars()
        .filter((s) => s.category === 'chinh_tinh')
        .map((s) => [s.displayName, s.starId])
);

const ORBIT_EXPECTED_MAJORS_BY_KEY = (() => {
    const map = new Map();
    for (let tv = 1; tv <= 12; tv += 1) {
        const tp = wrapIndex(18 - tv);
        const byBranch = new Map(Array.from({ length: 12 }, (_, idx) => [idx + 1, []]));
        tuviRing.forEach((vnName, offset) => {
            if (!vnName) return;
            const starId = VN_MAJOR_NAME_TO_STAR_ID.get(vnName);
            if (starId) byBranch.get(wrapIndex(tv - offset)).push(starId);
        });
        phuRing.forEach((vnName, offset) => {
            if (!vnName) return;
            const starId = VN_MAJOR_NAME_TO_STAR_ID.get(vnName);
            if (starId) byBranch.get(wrapIndex(tp + offset)).push(starId);
        });
        for (let b = 1; b <= 12; b += 1) {
            map.set(`${tv}:${b}`, Object.freeze(byBranch.get(b).sort(compareStrings)));
        }
    }
    return map;
})();

const TU_SAT_IDS = Object.freeze(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']);
const LUC_SAT_IDS = Object.freeze(['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep']);
const LUC_CAT_IDS = Object.freeze(['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet']);
const TAM_HOA_IDS = Object.freeze(['hoa_loc', 'hoa_quyen', 'hoa_khoa']);
const TU_MO_BRANCHES = new Set([2, 5, 8, 11]);
const TRIEU_DAU_BRANCHES = new Set([1, 3, 7, 9]);
const PHAN_BOI_SUN_BRANCHES = new Set([9, 10, 11, 12, 1, 2]);
const PHAN_BOI_MOON_BRANCHES = new Set([3, 4, 5, 6, 7, 8]);
const SUN_W1_C83_BRANCHES = new Set([10, 11, 12, 1, 2]);
const MOON_W1_C83_BRANCHES = new Set([4, 5, 6, 7, 8]);
const TU_PHU_VU_TUONG_FAMILY = new Set(['tu_vi', 'thien_phu', 'vu_khuc', 'thien_tuong']);
const SAT_PHA_THAM_FAMILY = new Set(['that_sat', 'pha_quan', 'tham_lang']);

const BRANCH_ID_BY_NORMALIZED_CHI = new Map(
    DIA_CHI.slice(1).map((chi, idx) => [chi, idx + 1])
);

function parseBranchIdStrict(value) {
    if (Number.isInteger(value) && value >= 1 && value <= 12) return value;
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (/^(?:[1-9]|1[0-2])$/.test(trimmed)) return Number(trimmed);
    return BRANCH_ID_BY_NORMALIZED_CHI.get(normalizeChi(trimmed)) ?? null;
}

// Raw committed definitions (before attaching computed `definitionDigest`).
const RAW_FORMATION_DEFINITIONS = [
    {
        formationKey: 'WF12-01',
        combinationId: 'combo_02',
        name: 'Tử Phủ Vũ Tướng',
        classicalTitleZh: '紫府武曲 / 府相朝垣 (孤君在野邊界)',
        systemFamily: 'SYS_TU_PHU_VU_TUONG_AXIS_08',
        linkedSystemIds: ['SYS_01_tu_vi_子午', 'SYS_25_tu_vi_thien_phu_寅申', 'SYS_49_tu_vi_thien_tuong_辰戌'],
        linkedAxisCodes: ['AXIS_08', 'AXIS_11'],
        entryHeadScope: {
            anchorScope: ['menh'],
            corePredicate: 'ALL([' + [...TU_PHU_VU_TUONG_FAMILY].join(',') + ']) in menh TPTC',
            entrySourceNote: 'W1 D:29 / F:118-119 / W2:312 group TPTC convergence; distinct from single-anchor FD-01 (Tử Phủ Đồng Cung) and FD-P3-54 (Phủ Tướng Triều Viên).',
        },
        tailClauseScope: {
            upgraders: ['ta_phu + huu_bat co-resident/TPTC', 'loc_ton or hoa_loc', 'van_xuong + van_khuc + hoa_khoa'],
            conditionalModifiers: ['CO_QUAN_TAI_DA: missing ta_phu/huu_bat in TPTC (AXIS_08)', 'DON_KIEN_SINGLETON_LUC_CAT (AXIS_11)'],
            breakers: ['BRK_01_LUC_SAT (target or >=2 TPTC)', 'BRK_02_KY_HINH_XUNG_PHA', 'NO_KHI_CHU_WEAKENED_HOST'],
            rescues: ['TA_HUU_LOC_CONTAINMENT over single Luc Sat'],
        },
        majorSupportingConditions: [
            { kind: 'MAJOR_TRIAD', starIds: ['tu_vi', 'thien_phu', 'vu_khuc', 'thien_tuong'], zone: 'tam_phuong_tu_chinh' },
            { kind: 'SUPPORTING_PAIR', starIds: ['ta_phu', 'huu_bat'], zone: 'tam_phuong_tu_chinh', role: 'PHU_BAT_CUNG_CHU' },
            { kind: 'SUPPORTING_WEALTH', starIds: ['loc_ton', 'hoa_loc'], zone: 'tam_phuong_tu_chinh', role: 'SUBSTANTIVE_AUTHORITY' },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'W1 D:29 & F:118-119 treat Tử-Phủ-Vũ-Tướng / Phủ-Tướng-Triều-Viên with Quyền/Lộc or Tả/Hữu + Lộc Tồn as high civil/wealth stature when free of Sát.',
            LUC_BAN_TRIEU: 'Evaluates star-branch placement first and checks Tả/Hữu + Lộc Tồn as traditional palace stabilizers.',
            VUONG_DINH_CHI: 'Requires Tả/Hữu pair (song kiến) to prevent Cô Quân / Tại Dã; missing Tả/Hữu transitions to PHA_CACH_CONDITIONAL or specialist BIEN_CACH with Xương/Khúc + Khoa.',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_01_TPVT_TRIAD_AND_TA_HUU_FLANK',
            theorem: 'Tử-Phủ-Vũ-Tướng co-occur in Mệnh TPTC across 18/144 (12.5%) orbit cells; Tả/Hữu split-flanking occurs solely on {Sửu, Mùi}.',
            reachableOrbitCellsOver144: 18,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt',
                startLine: 29,
                endLine: 29,
                fileLfSha256: '61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e',
                spanLfSha256: 'bf835d76ff55b84a64a63305f943c3a8a671c66c1177f5184fc6659a3b2aa0fd',
                verbatimExcerpt: '7 紫府武曲臨財宅更兼權祿富奢翁〔得左右祿存亦可〕',
            },
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt',
                startLine: 118,
                endLine: 119,
                fileLfSha256: '6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7',
                spanLfSha256: 'a296139364a66fda2d3d4f1a39229497f62f16235054390fb5db0902937f7d1e',
                verbatimExcerpt: '8 府相同來會命宮全家食祿\n9 〔三合照臨更遇本宮吉多身命無敗是爲府相朝垣之格／富貴必矣訣云府相朝垣格最良出仕爲官大吉昌〕',
            },
        ],
    },
    {
        formationKey: 'WF12-02',
        combinationId: 'combo_04',
        name: 'Sát Phá Tham',
        classicalTitleZh: '殺破狼 / 七殺朝斗 (TRANS_01 + RST_01)',
        systemFamily: 'SYS_SAT_PHA_THAM_TRANS_01',
        linkedSystemIds: ['SYS_08_that_sat_辰戌', 'SYS_26_that_sat_寅申', 'SYS_44_that_sat_子午'],
        linkedAxisCodes: ['AXIS_08', 'AXIS_12'],
        entryHeadScope: {
            anchorScope: ['menh', 'than'],
            corePredicate: 'that_sat/pha_quan/tham_lang Tam Hop triad at Mệnh (strict W1 Triều Đẩu requires that_sat at Tý/Ngọ/Dần/Thân in Mệnh/Thân)',
            entrySourceNote: 'W1 F:71-75 & G:85-88 explicitly exclude Quan Lộc and Thiên Di from Triều Đẩu (若迁移官祿二宮不在此論); modern Sát-Phá-Tham is NOT a classic quý cách by itself.',
        },
        tailClauseScope: {
            upgraders: ['loc_ton/hoa_loc + ta_phu/huu_bat', 'W1 E:101 RST_01 (tu_vi or thien_tuong + loc_ton)'],
            conditionalModifiers: ['TRIAD_WITHOUT_TRIEU_DAU_OR_MIEU_GATE (D-1)', 'GENDER_MALE_W2_376_VS_FEMALE_CAUTION'],
            breakers: ['W1 F:71-75 若加殺不是 (Kình/Đà/Hỏa/Linh/Hóa Kỵ)', 'W1 E:96-104 Sát+Kình/Đà/Hao'],
            rescues: ['RST_01_TU_TUONG_LOC_TON_CONTAINMENT (W1 E:101)'],
        },
        majorSupportingConditions: [
            { kind: 'MAJOR_TRIAD', starIds: ['that_sat', 'pha_quan', 'tham_lang'], zone: 'tam_hop' },
            { kind: 'TRIEU_DAU_SEAT', starIds: ['that_sat'], branches: ['Tí', 'Dần', 'Ngọ', 'Thân'], zone: 'target' },
            { kind: 'RESCUE_CONTAINMENT', starIds: ['tu_vi', 'thien_tuong', 'loc_ton'], zone: 'tam_phuong_tu_chinh', role: 'RST_01' },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'W1 F:71-75 / G:85-88 treats added Sát or Không/Kiếp on Thất Sát Triều Đẩu as EXCLUDED (若加殺不是) and restricts anchor to Mệnh/Thân.',
            LUC_BAN_TRIEU: 'Holds secondary Không/Kiếp transformation gated under DR-T20; requires Lộc/Tả Hữu and zero Tứ Sát for constructive output.',
            VUONG_DINH_CHI: 'Distinguishes clean Triều Đẩu vs TRANS_01 (Không/Kiếp alone + Lộc -> gated secondary Biến Cách, UNRESOLVED under DR-T20) vs RST_01 containment.',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_02_SPT_TAM_HOP_4_8_INVARIANT',
            theorem: 'Across all 12 orbits, (pha_quan - that_sat) ≡ 4 (mod 12) and (tham_lang - that_sat) ≡ 8 (mod 12), so all three permanently form a Tam Hợp triad; literal Triều Đẩu requires Mệnh in {Tý, Dần, Ngọ, Thân}.',
            reachableOrbitCellsOver144: 48,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt',
                startLine: 71,
                endLine: 75,
                fileLfSha256: '6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7',
                spanLfSha256: '79d23d475ed379204e7141a90965101023ed0f8d38d12bc51b85eface8b9b507',
                verbatimExcerpt: '10 七殺朝斗爵祿榮昌\n11 〔假如寅申子午四宮安身命七殺值之是也亦要左右魁〕\n\n== 冊1 frame 42 R (margin: 紫微斗數全書 卷之二 三) ==\n1 〔鉞昌曲坐照拱合一生富貴榮華或遇吉限尤美若加殺／不是〕',
            },
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt',
                startLine: 96,
                endLine: 104,
                fileLfSha256: '1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe',
                spanLfSha256: '552d7932d12e2bd60c8f9d75ccd851f1873c1b73c6117a656fc48fedb4aa626b',
                verbatimExcerpt: '2 ### 七殺\n3 （廟）丑寅未申戌　（旺）子午卯酉　（平）巳亥　（無）（陷）\n4 七殺寅申子午一生爵祿榮昌〔為七殺朝斗格〕\n5 七殺破軍專依羊鈴之虐\n6 七殺廉貞同位路上埋屍〔觀廉貞內註會耗於遷移亦然陷地加化忌尤凶〕\n7 七殺破軍宜出外諸般手藝不能精\n8 殺臨身命流年刑忌災傷〔逢紫相祿存可解〕\n9 殺臨絕地會羊陀顏回夭折\n10 七殺重逢四殺腰陀背曲陣中亡〔殺與鈴火主陣亡又看[疾/庚]厄〕',
            },
        ],
    },
    {
        formationKey: 'WF12-03',
        combinationId: 'combo_10',
        name: 'Nhật Chiếu Lôi Môn',
        classicalTitleZh: '日照雷門 / 日出扶桑 (SYS_06 晝夜與D-1)',
        systemFamily: 'SYS_06_THAI_DUONG_THIEN_LUONG_MAO_DAU',
        linkedSystemIds: ['SYS_06_thai_duong_thien_luong_卯酉'],
        linkedAxisCodes: ['AXIS_07'],
        entryHeadScope: {
            anchorScope: ['menh', 'quan_loc'],
            corePredicate: 'thai_duong seated at Mão (branchId=4) in Mệnh (W1 F:141) or Quan Lộc (W1 C:35 / T1)',
            entrySourceNote: 'W1 F:141-142 anchors Mệnh at Mão; W1 C:35 (日出扶桑) includes Quan Lộc; W1 D:110 requires DAY birth (晝生).',
        },
        tailClauseScope: {
            upgraders: ['DAY birth (Mão..Thân hours)', 'ta_phu/huu_bat/van_xuong/van_khuc/thien_khoi/thien_viet', 'stem Giáp/Ất/Canh/Tân (W1 F:142) vs Canh/Nhâm (W2:164)'],
            conditionalModifiers: ['NIGHT_BIRTH_BRK_07 (Hợi/Tý/Sửu/Dần/Tuất/Dậu)', 'D1_DAY_NIGHT_CONTRACT_GATE'],
            breakers: ['BRK_01_LUC_SAT (Kình/Đà/Hỏa/Linh/Không/Kiếp)', 'BRK_02_KY_HINH (Hóa Kỵ / Thiên Hình)'],
            rescues: ['Lục Cát + Lộc Tồn containment preserving adverse Sát warning'],
        },
        majorSupportingConditions: [
            { kind: 'MAJOR_BRANCH', starIds: ['thai_duong', 'thien_luong'], branch: 'Mão', zone: 'target' },
            { kind: 'DEMOGRAPHIC_DAY_NIGHT', expectedDayNight: 'DAY', ruleId: 'BRK_07_WRONG_GENDER_STEM_DAYNIGHT' },
            { kind: 'SUPPORTING_CONGREGATION', starIds: ['ta_phu', 'huu_bat', 'van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet'], zone: 'tam_phuong_tu_chinh' },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'Requires DAY birth (晝生) and notes Giáp/Ất/Canh/Tân (W1 F:142) vs Canh/Nhâm (W2:164); Quan Lộc anchor comes from W1 C:35 日出扶桑.',
            LUC_BAN_TRIEU: 'Emphasizes Mão Thái Dương + Thiên Lương stability and day-night polarity; penalizes night birth and Hóa Kỵ.',
            VUONG_DINH_CHI: 'Reads SYS_06 (Dương+Lương at Mão) as dual-pole with opposite VCD and Thái Âm at Hợi; flags D-1 day-night boundary under MDC-D1-D6/1.',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_03_SUN_AT_MAO_REQUIRES_TUVI_NGO_WITH_LUONG',
            theorem: 'Thái Dương lands at Mão (4) iff Tử Vi sits at Ngọ (7) (1/12 orbits); Thiên Lương ALWAYS co-hosts Mão (SYS_06) and Thái Âm ALWAYS sits at Hợi (12) in trine. Solo Thái Dương at Mão is 0/12 impossible.',
            reachableOrbitCellsOver144: 1,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt',
                startLine: 141,
                endLine: 142,
                fileLfSha256: '6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7',
                spanLfSha256: '0be88ac0ae3fadd65073d24f4c5ea4747df4af079ad9a7f05ec8130d38b695cf',
                verbatimExcerpt: '6 日照雷門榮華富貴\n7 〔卯宮安命太陽坐守更三方左右昌曲魁鉞守照富貴不／小甲乙庚辛生人合格加刑忌四殺亦主溫飽〕',
            },
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt',
                startLine: 110,
                endLine: 110,
                fileLfSha256: '61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e',
                spanLfSha256: '42c7a7204d0cd5d13fb76659e51c6a4443dcec86e916efc64b4e21c04f84e173',
                verbatimExcerpt: '4 日照雷門子辰卯地晝生富貴聲揚',
            },
        ],
    },
    {
        formationKey: 'WF12-04',
        combinationId: 'combo_13',
        name: 'Hỏa Tham',
        classicalTitleZh: '貪火相逢 / 火貴格 (TRANS_02 Lục vs Vương)',
        systemFamily: 'SYS_THAM_LANG_HOA_TRANS_02',
        linkedSystemIds: ['SYS_02_tham_lang_子午', 'SYS_29_tham_lang_辰戌', 'SYS_54_tham_lang_vu_khuc_丑未'],
        linkedAxisCodes: ['AXIS_04'],
        entryHeadScope: {
            anchorScope: ['menh', 'than'],
            corePredicate: 'tham_lang + hoa_tinh co-resident in Mệnh/Thân at Tứ Mộ (Thìn/Tuất/Sửu/Mùi) [Lục/W1 C:43], or tam_hop [W1 E:29 / A:93 / Vương]',
            entrySourceNote: 'Splits W1 C:43 co-resident 貪火相逢 vs W1 A:93 火貴格 tam_hop vs W1 F:104-105 Tứ Mộ primary & Mão secondary.',
        },
        tailClauseScope: {
            upgraders: ['hoa_loc/hoa_quyen/hoa_khoa in TPTC (W1 F:105 三方吉化拱照尤美)'],
            conditionalModifiers: ['MAO_SECONDARY_WITHOUT_SAT (W1 F:105)', 'TAM_HOP_VS_CO_RESIDENT_SCHOOL_SPLIT'],
            breakers: ['W1 F:105 加羊陀劫空不是 (kinh_duong, da_la, dia_khong, dia_kiep)', 'TRUNG_CHAU hoa_ky / thien_hinh'],
            rescues: [],
        },
        majorSupportingConditions: [
            { kind: 'MAJOR_SUPPORTING_TRANSFORM', starIds: ['tham_lang', 'hoa_tinh'], branches: ['Thìn', 'Tuất', 'Sửu', 'Mùi'], zone: 'target_or_tam_hop' },
            { kind: 'TAIL_EXCLUSION_SET', starIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'hoa_ky'], zone: 'tam_phuong_tu_chinh' },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'Accepts co-residence (C:43) or Tam Hợp 守照 (E:29, A:93-97) in Tứ Mộ and secondary Mão without Sát; strictly breaks on Kình/Đà/Không/Kiếp (F:105).',
            LUC_BAN_TRIEU: 'Requires co-residence (target) in Tứ Mộ for TRANS_02 BIEN_CACH; external TPTC Hỏa Tinh stays BRK_01.',
            VUONG_DINH_CHI: 'Admits TPTC Hỏa Tham in Tứ Mộ as BIEN_CACH ONLY when zero Kình/Đà/Không/Kiếp/Kỵ/Hình exist in TPTC; any counter-Sát reverts to PHA_CACH_BROKEN (Bạo Phát Bạo Bại).',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_04_THAM_LANG_TU_MO_ORBITS',
            theorem: 'Tham Lang lands in Tứ Mộ {Sửu, Thìn, Mùi, Tuất} across 4 orbits: Thìn when Tử Vi = Dần (SYS_29), Tuất when Tử Vi = Thân (SYS_29), Sửu when Tử Vi = Tỵ (SYS_54), and Mùi when Tử Vi = Hợi (SYS_54).',
            reachableOrbitCellsOver144: 4,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt',
                startLine: 104,
                endLine: 105,
                fileLfSha256: '6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7',
                spanLfSha256: '04e231dd4f069f494987b45be81ea28b93a5b870ab4eb3ae6fb662e1e35719d2',
                verbatimExcerpt: '6 貪狼火星居廟旺名鎮諸邦\n7 〔如辰戌丑未四宮安命值此上格三方吉化拱照尤美如／卯宮安命無殺次之加羊陀劫空不是〕',
            },
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt',
                startLine: 29,
                endLine: 29,
                fileLfSha256: '1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe',
                spanLfSha256: 'ee0a353b206934ef3da24b33b51f28209506438442f73f4c37dfea72b304dd35',
                verbatimExcerpt: '6 貪狼遇鈴火四墓宮豪富家資侯伯貴〔辰戌佳丑未次守照俱可〕',
            },
        ],
    },
    {
        formationKey: 'WF12-05',
        combinationId: 'combo_14',
        name: 'Linh Tham',
        classicalTitleZh: '貪鈴並守 (TRANS_02 Tứ Mộ + Tý)',
        systemFamily: 'SYS_THAM_LANG_LINH_TRANS_02',
        linkedSystemIds: ['SYS_02_tham_lang_子午', 'SYS_29_tham_lang_辰戌', 'SYS_54_tham_lang_vu_khuc_丑未'],
        linkedAxisCodes: ['AXIS_04'],
        entryHeadScope: {
            anchorScope: ['menh', 'than'],
            corePredicate: 'tham_lang + linh_tinh co-resident (並守) in Tứ Mộ or Tý (W1 F:94-95), or Tứ Mộ Tam Hợp (W1 E:29 / Vương)',
            entrySourceNote: 'W1 F:94-95 uniquely includes Tý (子宮) beside Tứ Mộ and notes Mậu/Kỷ birth stem qualification (戊己生人合格); W1 E:29 limits to Tứ Mộ 守照.',
        },
        tailClauseScope: {
            upgraders: ['W1 F:95 惟子辰二宮坐守尤佳 + 戊己生人', 'W2:485 紫府左右'],
            conditionalModifiers: ['TY_SEAT_STEM_QUALIFIER', 'TAM_HOP_VS_CO_RESIDENT_SCHOOL_SPLIT'],
            breakers: ['kinh_duong, da_la, dia_khong, dia_kiep, hoa_ky in TPTC'],
            rescues: [],
        },
        majorSupportingConditions: [
            { kind: 'MAJOR_SUPPORTING_TRANSFORM', starIds: ['tham_lang', 'linh_tinh'], branches: ['Tí', 'Thìn', 'Tuất', 'Sửu', 'Mùi'], zone: 'target_or_tam_hop' },
            { kind: 'TAIL_EXCLUSION_SET', starIds: ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'hoa_ky'], zone: 'tam_phuong_tu_chinh' },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'W1 F:94-95 admits co-residence at Tứ Mộ + Tý (preferring Tý/Thìn and Mậu/Kỷ); W1 E:29 admits Tứ Mộ 守照.',
            LUC_BAN_TRIEU: 'Requires co-residence (並守) in Tứ Mộ or Tý for BIEN_CACH; external Linh Tinh triggers BRK_01.',
            VUONG_DINH_CHI: 'Treats Tứ Mộ + Tham + Linh (including TPTC) as TRANS_02 BIEN_CACH only when free of Kình/Đà/Không/Kiếp/Kỵ/Hình; treats Tý solo as conditional without Tứ Mộ containment.',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_05_THAM_LANG_TU_MO_OR_TY_ORBITS',
            theorem: 'Tham Lang lands in {Tý, Sửu, Thìn, Mùi, Tuất} across 5 of 12 Tử Vi orbits (Tý under TuVi=Ngọ SYS_02; Sửu/Mùi under TuVi∈{Tỵ,Hợi} SYS_54; Thìn/Tuất under TuVi∈{Dần,Thân} SYS_29).',
            reachableOrbitCellsOver144: 5,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt',
                startLine: 94,
                endLine: 95,
                fileLfSha256: '6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7',
                spanLfSha256: '354be6d18373969d92f0c0b00e080edd5ef06aef3915315ea04bcdd7c76cd52b',
                verbatimExcerpt: '8 貪鈴並守將相之名\n9 〔假如辰戌丑未子宮安命值之是爲入廟依此斷如加吉／惟子辰二宮坐守尤佳戊[己/巳]生人合格〕',
            },
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt',
                startLine: 29,
                endLine: 29,
                fileLfSha256: '1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe',
                spanLfSha256: 'ee0a353b206934ef3da24b33b51f28209506438442f73f4c37dfea72b304dd35',
                verbatimExcerpt: '6 貪狼遇鈴火四墓宮豪富家資侯伯貴〔辰戌佳丑未次守照俱可〕',
            },
        ],
    },
    {
        formationKey: 'WF12-06',
        combinationId: 'combo_15',
        name: 'Thạch Trung Ẩn Ngọc',
        classicalTitleZh: '石中隱玉 (SYS_12 巨門子午)',
        systemFamily: 'SYS_12_CU_MON_TY_NGO_AXIS_06',
        linkedSystemIds: ['SYS_12_cu_mon_子午'],
        linkedAxisCodes: ['AXIS_06'],
        entryHeadScope: {
            anchorScope: ['menh', 'than'],
            corePredicate: 'cu_mon seated at Tý (1) or Ngọ (7) in Mệnh or Thân (W1 A:90-92, E:77, G:117)',
            entrySourceNote: 'Core seat Cự Môn at Tý/Ngọ; requires Khoa/Quyền/Lộc (W1 A:92 / E:77) to emerge from obscurity.',
        },
        tailClauseScope: {
            upgraders: ['Tân/Quý stem (上格)', 'Đinh/Kỷ stem (次之)', 'Khoa/Quyền/Lộc in TPTC'],
            conditionalModifiers: ['BINH_MAU_STEM_BRK_07 (W1 E:77 丙戊主困 / W2:292)', 'MISSING_TAM_HOA_UNPOLISHED_JADE'],
            breakers: ['Kình/Đà/Hỏa/Linh/Hóa Kỵ (W2:292)', 'D-3 Tân Hóa Quyền split when Tân stem relies on Quyền'],
            rescues: [],
        },
        majorSupportingConditions: [
            { kind: 'MAJOR_BRANCH', starIds: ['cu_mon'], branches: ['Tí', 'Ngọ'], zone: 'target' },
            { kind: 'TU_HOA_CATALYST', starIds: ['hoa_loc', 'hoa_quyen', 'hoa_khoa'], zone: 'tam_phuong_tu_chinh' },
            { kind: 'STEM_SCOPE', topStems: ['Tân', 'Quý'], secondaryStems: ['Đinh', 'Kỷ'], adverseStems: ['Bính', 'Mậu'] },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'W1 E:77 & W2:292 rank Tân/Quý top, Đinh/Kỷ secondary, Bính/Mậu adverse (BRK_07), and break on Kình/Đà/Hỏa/Linh/Hóa Kỵ.',
            LUC_BAN_TRIEU: 'Emphasizes stem qualification (Tân/Quý) plus Khoa/Quyền/Lộc emergence; guards against Kỵ/Sát scandal.',
            VUONG_DINH_CHI: 'Analyzes SYS_12 (Cự Môn opposite Thiên Cơ) with Thái Dương + Thái Âm permanently flanking the Thìn/Tuất trines; notes Ngọ vs Tý pole asymmetry and Tân stem D-3 dispute.',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_06_CU_MON_TY_NGO_TRINE_LUMINARIES',
            theorem: 'Cự Môn sits at Tý (1) or Ngọ (7) iff Tử Vi sits at Mùi (8) or Sửu (2) (2/12 orbits); Thiên Cơ ALWAYS faces opposite, and Thái Dương + Thái Âm ALWAYS occupy Thìn/Tuất trines of Mệnh.',
            reachableOrbitCellsOver144: 2,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt',
                startLine: 77,
                endLine: 77,
                fileLfSha256: '1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe',
                spanLfSha256: 'c21ad49589545fad4c9e9e105266b2f45520a7860807a6bd97120ffd1e629de8',
                verbatimExcerpt: '7 巨門子午科權祿石中隱玉福興隆〔冨丑[?]貴辛癸人上格丁[己/巳]次之丙戊主困〕',
            },
            {
                path: 'docs/knowledge/research/juan2-palace/foundational-family-packet/derived-juan2.txt',
                startLine: 292,
                endLine: 292,
                fileLfSha256: 'b824c61e1bdec55ecdc7123ff1e79bce9648f07d67d054c43a59ce731572d4a7',
                spanLfSha256: '5986a3a4e413484d355c41e277ca6d4c7ef32149e73b4a9edbfbd538a45be4b7',
                verbatimExcerpt: '巨門水，北鬥化暗，主是非。入廟身長肥胖敦厚清秀，不入廟五短瘦小，作事進退，多疑且多學少精，與人寡合，多是多非，奔波勞碌。 喜左右祿存六癸六辛生人，命坐子卯合局。六庚六丁生人，辰戌安命卻不富貴。 子午宮安命，丙戊生人孤寡夭折。六甲生人居卯宮雖入廟，與擎羊同度破局平常論。 身命居子午宮為石中隱玉格，更會科權祿，終身福厚，會羊陀火鈴化忌，若不夭折，男盜女娼。',
            },
        ],
    },
    {
        formationKey: 'WF12-07',
        combinationId: 'combo_16',
        name: 'Tam Kỳ Gia Hội',
        classicalTitleZh: '科權祿拱 / 三奇嘉會 (D-3 Cross-School Stem Sensitivity)',
        systemFamily: 'SYS_TAM_KY_D3_SENSITIVE_AXIS_01',
        linkedSystemIds: [],
        linkedAxisCodes: ['AXIS_01', 'AXIS_12'],
        entryHeadScope: {
            anchorScope: ['menh'],
            corePredicate: 'ALL([hoa_loc, hoa_quyen, hoa_khoa]) in Mệnh TPTC (W1 F:82-83 strict split: 1 in Mệnh + 2 in Tài/Quan; W1 E:195 allows Lộc Tồn)',
            entrySourceNote: 'W1 F:82-83 requires Khoa-Quyền-Lộc in Mệnh + Tài/Quan (strict Tam Hợp), whereas W1 F:157 / T1 allow TPTC; W1 E:195 notes Lộc Tồn.',
        },
        tailClauseScope: {
            upgraders: ['ta_phu + huu_bat (W1 F:83 位至三公)', 'thien_khoi + thien_viet'],
            conditionalModifiers: ['D3_DISPUTED_STEM_CANH_TAN_NHAM (AXIS_01)', 'MAU_HUU_BAT_VUONG_OBJECTION', 'OPPOSITE_VS_STRICT_TAM_HOP_WING'],
            breakers: ['W1 F:68 科星陷於空劫羊陀之中', 'hoa_ky or Kình/Đà/Không/Kiếp (T1 p.120)'],
            rescues: [],
        },
        majorSupportingConditions: [
            { kind: 'TU_HOA_TRIAD', starIds: ['hoa_loc', 'hoa_quyen', 'hoa_khoa'], zone: 'tam_phuong_tu_chinh' },
            { kind: 'D3_STEM_SENSITIVITY', disputedStems: ['Canh', 'Tân', 'Nhâm'], secondaryDisputedStems: ['Mậu'] },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'W1 F:82-83 uses Tam Hợp (Mệnh+Tài+Quan) and W1 F:68 breaks when Khoa falls into Không/Kiếp/Dương/Đà; D-3 Canh/Tân/Nhâm differ across W1/WS2/T1/RUNTIME_ENGINE.',
            LUC_BAN_TRIEU: 'Follows traditional Khoa-Quyền-Lộc in TPTC; flags Canh/Tân/Nhâm D-3 stem divergences.',
            VUONG_DINH_CHI: 'Rejects Tả Phù / Hữu Bật carrying Tứ Hóa (Nhâm Tả Phù -> Thiên Phủ; Mậu Hữu Bật -> Thái Dương) per AXIS_01, holding Nhâm/Mậu Tam Kỳ cases UNRESOLVED.',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_07_D3_STEM_PROFILE_CONSERVATION',
            theorem: 'On unanimous stems {Giáp, Ất, Bính, Đinh, Kỷ, Quý}, all 4 D-3 profiles agree on all 4 Tứ Hóa carriers; on Canh/Tân/Nhâm, carrier assignments diverge across profiles (e.g. Nhâm Hóa Khoa: ta_phu in RUNTIME/T1/Iztro vs thien_phu in W1/WS2).',
            reachableOrbitCellsOver144: 144,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt',
                startLine: 82,
                endLine: 83,
                fileLfSha256: '6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7',
                spanLfSha256: '197bc85962d430b5cc0ce564c0e7d24edfec40914cec06ffecee734f7615f00b',
                verbatimExcerpt: '8 科權祿拱名譽昭彰\n9 〔此爲三化吉星如身命坐守一化財帛官祿宮二化來合／是三合守照謂之科權祿拱是也加左右位至三公〕',
            },
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_F.txt',
                startLine: 68,
                endLine: 68,
                fileLfSha256: '6ae5e91cd3da0000a206a0fbd111a5151f0d96e103588fc7e4e34657a48671b7',
                spanLfSha256: '96ca9abf8bf927918f2bc12f39233ccf33ed51140097d965a92e8a89ca9b64bb',
                verbatimExcerpt: '7 〔假如科星陷於空劫羊陀之中又或太陽在戌化科太陰／在卯雖爲化吉科權祿亦不爲美也〕',
            },
        ],
    },
    {
        formationKey: 'WF12-08',
        combinationId: 'combo_22',
        name: 'Hình Kỵ Giáp Ấn (vs Tài Ấm Giáp Ấn)',
        classicalTitleZh: '刑忌夾印 / 財蔭夾印 (AXIS_02 Permanent phuRing Flank)',
        systemFamily: 'SYS_THIEN_TUONG_FLANK_AXIS_02',
        linkedSystemIds: ['SYS_14_thien_tuong_丑未', 'SYS_22_thien_tuong_liem_trinh_子午', 'SYS_41_thien_tuong_巳亥', 'SYS_56_thien_tuong_卯酉'],
        linkedAxisCodes: ['AXIS_02'],
        entryHeadScope: {
            anchorScope: ['menh', 'than'],
            corePredicate: 'thien_tuong in Mệnh/Thân flanked at (branch-1, branch+1) by {hoa_ky} + {thien_hinh | kinh_duong} (Hình Kỵ) OR {hoa_loc | loc_ton} + {thien_luong} (Tài Ấm)',
            entrySourceNote: 'Separates real Trung Châu flanking around Thiên Tướng from W1 C:29 (武梁來夾 0/12 impossible), W1 C:110-111 (羊貞夾 0/12 impossible), and catalogV2 combo_48 (Kình+Liêm flanking Ấn 0/518,400 impossible).',
        },
        tailClauseScope: {
            upgraders: ['Tài Ấm Giáp Ấn: hoa_loc/loc_ton at -1/+1 alongside permanent +1 thien_luong'],
            conditionalModifiers: ['ASYMMETRIC_FLANK_PRESSURE (single Hình/Kình/Đà without Kỵ)'],
            breakers: ['Hình Kỵ Giáp Ấn: Đinh stem puts Hóa Kỵ on permanent -1 Cự Môn flank + Kình/Hình at +1'],
            rescues: ['Tài Ấm flanking mitigating external TPTC single Sát'],
        },
        majorSupportingConditions: [
            { kind: 'PERMANENT_PHURING_FLANK', centerStar: 'thien_tuong', minus1Star: 'cu_mon', plus1Star: 'thien_luong' },
            { kind: 'BREAKER_FLANK', starIds: ['hoa_ky', 'thien_hinh', 'kinh_duong'], zone: 'flank_split' },
            { kind: 'CATALYST_FLANK', starIds: ['hoa_loc', 'loc_ton', 'thien_luong'], zone: 'flank_split' },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'W1 C:29 武梁來夾 and W1 C:110-111 羊貞夾 are 0/12 impossible under phuRing; W1 C:42 刑囚夾印 is co-resident Thiên Hình + Liêm Trinh.',
            LUC_BAN_TRIEU: 'Acknowledges flanking on Thiên Tướng while keeping traditional W1 pattern naming distinctions visible.',
            VUONG_DINH_CHI: 'Elevates flanking (Giáp Cung) as the primary determinant of Thiên Tướng across all 12 orbits because -1=Cự Môn and +1=Thiên Lương are invariant.',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_08_PHURING_THIEN_TUONG_PERMANENT_FLANK',
            theorem: 'In phuRing, thien_tuong (idx 4) is permanently flanked -1 by cu_mon (idx 3) and +1 by thien_luong (idx 5) in 12/12 orbits. Because liem_trinh - thien_tuong = (18 - 2*tuVi) is strictly even, 羊貞夾 & combo_48 literal flanking are 0/12 impossible; Vũ+Lương flanking is 0/12 impossible.',
            reachableOrbitCellsOver144: 12,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
                startLine: 29,
                endLine: 29,
                fileLfSha256: 'c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a',
                spanLfSha256: '16fa41e624fffd77ea0d2c926d86f45dec3cbc4214bfb72a6141417891925562',
                verbatimExcerpt: '8 財蔭夾印〔相守命武梁來夾是也田宅宮亦然〕日月夾財〔武守命日月來夾是也財帛宮亦然〕',
            },
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
                startLine: 110,
                endLine: 111,
                fileLfSha256: 'c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a',
                spanLfSha256: 'f1af5b7ad2e340ff4840edfa4ae29d1151eeb217bab60aa8bf919cd89ab51bd5',
                verbatimExcerpt: '6 刑囚夾印刑杖惟司\n7 〔假如身命有天相却被羊貞夾之主人招官非受刑杖終身不能發達只宜僧道可免禍也〕',
            },
        ],
    },
    {
        formationKey: 'WF12-09',
        combinationId: 'combo_30',
        name: 'Nhật Nguyệt Tàng Huy (Phản Bối & TRANS_05)',
        classicalTitleZh: '日月反背 / 日月藏輝 (BRK_06 + TRANS_05)',
        systemFamily: 'SYS_PHAN_BOI_AXIS_07',
        linkedSystemIds: ['SYS_18_thai_am_辰戌', 'SYS_19_thai_duong_辰戌', 'SYS_27_thai_am_卯酉', 'SYS_31_cu_mon_巳亥', 'SYS_45_thai_am_thai_duong_丑未'],
        linkedAxisCodes: ['AXIS_07'],
        entryHeadScope: {
            anchorScope: ['menh'],
            corePredicate: 'Sun in fallen branches {Thân/Dậu/Tuất/Hợi/Tý/Sửu} & Moon in fallen branches {Dần/Mão/Thìn/Tỵ/Ngọ/Mùi}, plus Cự Môn in Mệnh TPTC for Tàng Huy (W1 C:53)',
            entrySourceNote: 'Distinguishes W1 C:83 (Sun 酉..丑, Moon 卯..未) vs W1 G:135 (Sun 申..子, Moon 寅..午), and separates impossible W1 D:138 examples (日亥月巳, 日子月午) from valid TuVi=1..5,12 Phản Bối orbits.',
        },
        tailClauseScope: {
            upgraders: ['TRANS_05_PHAN_BOI_RECOVERY: W1 G:136 三合有吉化拱照不加殺', 'W1 D:139 出外離宗 relocation caveat'],
            conditionalModifiers: ['D1_BRIGHTNESS_CONTRACT_GATE (BRIGHTNESS_LEAF_CONTRACT)', 'CU_MON_TANG_HUY_OVERLAY'],
            breakers: ['BRK_06_BRIGHTNESS_COLLAPSE', 'BRK_01_LUC_SAT / BRK_02_HOA_KY blocking TRANS_05'],
            rescues: [],
        },
        majorSupportingConditions: [
            { kind: 'LUMINARY_ORBIT_BRANCH', sunFallenSet: ['Thân', 'Dậu', 'Tuất', 'Hợi', 'Tí', 'Sửu'], moonFallenSet: ['Dần', 'Mão', 'Thìn', 'Tị', 'Ngọ', 'Mùi'] },
            { kind: 'TANG_HUY_CU_MON', starIds: ['cu_mon'], zone: 'tam_phuong_tu_chinh' },
            { kind: 'TRANS_05_RECOVERY', starIds: ['hoa_loc', 'hoa_quyen', 'hoa_khoa'], zone: 'tam_phuong_tu_chinh', requiresZeroLucSat: true },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'W1 C:83 & G:134-138 document Phản Bối + Tàng Huy (with Cự Môn) and allow recovery via 三合吉化不加殺 (G:136) or 出外離宗 (D:139).',
            LUC_BAN_TRIEU: 'Evaluates Phản Bối against birth time and Tam Phương吉化; keeps D-1 brightness hold explicit.',
            VUONG_DINH_CHI: 'Highlights the algebraic (Sun + Moon) ≡ 4 (mod 12) reflection across Sửu-Mùi and compares T1/WQC/SB_ZZ luminary polarity reversals while keeping D-1 gated.',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_09_SUN_PLUS_MOON_MOD_12_EQ_4',
            theorem: 'Because Sun = wrap(tuVi - 3) and Moon = wrap(19 - tuVi), (Sun + Moon) ≡ 4 (mod 12) across all 12 orbits. Hence W1 D:138 日戌月辰 (Sun=11, Moon=5 => 16≡4) is reachable at TuVi=Sửu(2), while 日亥月巳 (12+6≡6) and 日子月午 (1+7≡8) are 0/12 impossible.',
            reachableOrbitCellsOver144: 6,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
                startLine: 53,
                endLine: 53,
                fileLfSha256: 'c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a',
                spanLfSha256: '38bcb0416c90f890f480375cdaca14d1f767475a46926a493fb28fa80ea2bb4b',
                verbatimExcerpt: '8 馬落空亡〔馬既落亡雖祿沖會無用主奔波〕日月藏輝〔日月反背又逢巨暗是也〕',
            },
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt',
                startLine: 134,
                endLine: 137,
                fileLfSha256: 'd64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c',
                spanLfSha256: '0a8d272597061b7a22fc00ff9373d773ab5b71a7b283e3f1cf19d4e15797875c',
                verbatimExcerpt: '10 日月最嫌反背乃為失輝\n\n== 冊1 frame 51 R (margin: 紫微斗數全書 卷之二, leaf 十二) ==\n1 〔太陽在申酉戌亥子太陰在寅卯辰巳午則日月無輝何 / 貴之有然有日月反背而多富貴者要看本宮三合有吉',
            },
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt',
                startLine: 138,
                endLine: 139,
                fileLfSha256: '61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e',
                spanLfSha256: 'd43eb1effe567a3f9f802164421dd664d9355980d42c37c1d89fe6ab475d82f9',
                verbatimExcerpt: '8 日月最嫌反背〔如日月同宮看人之生時日喜太陽夜宜太陰若反背日戌月辰日亥月巳日子月〕\n9 〔午若出外離宗成家也吉勿槩以反背論〕',
            },
        ],
    },
    {
        formationKey: 'WF12-10',
        combinationId: 'combo_44',
        name: 'Đế Ngộ Hung Đồ (vs Phụ Bật Củng Chủ)',
        classicalTitleZh: '帝遇凶徒 / 輔弼拱主 (Tử Vi Tả Hữu Boundary)',
        systemFamily: 'SYS_TU_VI_CO_QUAN_VS_HUNG_DO',
        linkedSystemIds: ['SYS_01_tu_vi_子午', 'SYS_13_tu_vi_pha_quan_丑未', 'SYS_25_tu_vi_thien_phu_寅申', 'SYS_38_tu_vi_tham_lang_卯酉', 'SYS_49_tu_vi_thien_tuong_辰戌', 'SYS_59_tu_vi_that_sat_巳亥'],
        linkedAxisCodes: ['AXIS_08', 'AXIS_11'],
        entryHeadScope: {
            anchorScope: ['menh'],
            corePredicate: 'tu_vi in Mệnh (with hoa_quyen/hoa_loc/hoa_khoa per V1, or bare tu_vi) meeting Kình/Đà (W1 D:40) or Hỏa/Linh/Không/Kiếp/Kỵ (V1) vs Tả/Hữu support (Phụ Bật Củng Chủ)',
            entrySourceNote: 'Preserves mixed polarity ("雖獲吉而無道" material gain paired with ethical/conduct warning) without netting; contrasts W1 D:40 Kình/Đà scope with V1 wider Sát+Kỵ scope.',
        },
        tailClauseScope: {
            upgraders: ['ta_phu + huu_bat co-resident/triad/flank (Phụ Bật Củng Chủ)'],
            conditionalModifiers: ['CO_QUAN_NO_TA_HUU_CLEAN'],
            breakers: ['DE_NGO_HUNG_DO: tu_vi + Quyền/Lộc + Kình/Đà/Hỏa/Linh/Không/Kiếp/Kỵ without Tả/Hữu'],
            rescues: ['TA_HUU + LOC containment retaining Hung Đồ conduct warning'],
        },
        majorSupportingConditions: [
            { kind: 'MAJOR_HOST', starIds: ['tu_vi'], zone: 'target' },
            { kind: 'SUPPORTING_GUARD', starIds: ['ta_phu', 'huu_bat'], zone: 'tam_phuong_tu_chinh_or_flank' },
            { kind: 'BREAKER_SET', starIds: ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'hoa_ky'], zone: 'target_or_tptc' },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'W1 D:40 specifies Tử Vi + Quyền/Lộc + Kình/Đà ("雖獲吉而無道"); W1 G:217-218 names 帝遇凶徒; V1 extends to Hóa Khoa and Hỏa/Linh/Kiếp/Kỵ.',
            LUC_BAN_TRIEU: 'Evaluates Tử Vi branch seat and Tả/Hữu pairing against Kình/Đà intrusion.',
            VUONG_DINH_CHI: 'Distinguishes clean Phụ Bật Củng Chủ (THANH_CACH) vs unassisted Cô Quân (PHA_CACH_CONDITIONAL) vs Đế Ngộ Hung Đồ (PHA_CACH_BROKEN) vs Tả/Hữu containment (CUU_GIAI_RESTORED).',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_10_TU_VI_TA_HUU_FLANK_SUU_MUI_ONLY',
            theorem: 'Tử Vi can sit in any of the 12 branches (12/144 when Mệnh = Tử Vi branch), whereas Tả Phù + Hữu Bật split-flanking around Tử Vi is reachable ONLY when Tử Vi sits at Sửu (2) or Mùi (8).',
            reachableOrbitCellsOver144: 12,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_D.txt',
                startLine: 40,
                endLine: 40,
                fileLfSha256: '61735e562a25dc6cb4a1aaad0c25534c97a3aeebef006d129aaa656b47f6526e',
                spanLfSha256: 'cbe4bd5021de1b5ee8a7e715d615a4f0c5d8ee8564a97d32e52bb74b15fc832b',
                verbatimExcerpt: '6 紫微權祿遇羊陀雖獲吉而無道〔為人心術不正〕',
            },
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt',
                startLine: 217,
                endLine: 218,
                fileLfSha256: 'd64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c',
                spanLfSha256: 'b8d78626890f958b2121552c1473fd3c50b19f1d54134d58c1e16de462085d79',
                verbatimExcerpt: '8 破軍暗曜同鄉水中作塚祿居奴僕縱有官也奔馳帝遇凶\n9 徒雖獲吉而無道帝坐金車則曰金轝捧節福安文曜謂之',
            },
        ],
    },
    {
        formationKey: 'WF12-11',
        combinationId: 'combo_53',
        name: 'Cát Xứ Tàng Hung',
        classicalTitleZh: '吉處藏凶 / 祿逢沖破 (W1 Lộc+Kỵ vs B3 Heuristic Audit)',
        systemFamily: 'SYS_LOC_PHUNG_XUNG_PHA_BRK_04_05',
        linkedSystemIds: [],
        linkedAxisCodes: ['AXIS_03', 'AXIS_11', 'AXIS_12'],
        entryHeadScope: {
            anchorScope: ['menh', 'quan_loc'],
            corePredicate: 'loc_ton or hoa_loc in Mệnh or Tam Hợp clashed by hoa_ky (W1 C:75) or opposite pha_quan (T1)',
            entrySourceNote: 'W1 C:75 & E:185 explicitly identify 吉處藏凶 with 祿逢沖破 (Lộc + Kỵ/hung tinh); deprecates unattested B3 heuristic ("bright major + Triệt/Địa Kiếp").',
        },
        tailClauseScope: {
            upgraders: ['thien_phu + ta_phu/huu_bat + hoa_khoa/hoa_quyen buffer when no hoa_ky'],
            conditionalModifiers: ['PHA_QUAN_OPPOSITE_WITHOUT_KY (T1 scope vs W1 C:75)', 'SP01_TUAN_TRIET_ON_LOC_GATED'],
            breakers: ['BRK_04_LOC_PHUNG_XUNG_PHA (Lộc + Hóa Kỵ)', 'BRK_05_HOA_KY_NHAP_KHONG (Hóa Kỵ + Địa Không)'],
            rescues: ['Lục Cát + Tam Hóa containment when only lateral Phá/Sát exists without Hóa Kỵ'],
        },
        majorSupportingConditions: [
            { kind: 'WEALTH_ANCHOR', starIds: ['loc_ton', 'hoa_loc'], zone: 'tam_phuong_tu_chinh' },
            { kind: 'CLASH_BREAKER', starIds: ['hoa_ky', 'pha_quan', 'dia_khong'], zone: 'target_or_opposite' },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'W1 C:75 & E:185 equate 吉處藏凶 with 祿逢沖破 (Lộc met by Hóa Kỵ or hung stars); T1 adds Phá Quân opposite.',
            LUC_BAN_TRIEU: 'Rejects unattested modern "bright major + Triệt/Kiếp" label unless Lộc is broken or Thiên Phủ Không Khố occurs.',
            VUONG_DINH_CHI: 'Links Cát Xứ Tàng Hung directly to BRK_04 (Lộc Phùng Xung Phá) and BRK_05 (Hóa Kỵ Nhập Không) plus Thiên Phủ Không Khố / Lộ Khố (AXIS_03).',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_11_LOC_TON_ALWAYS_FLANKED_BY_KINH_DA',
            theorem: 'Across 100% of charts, kinh_duong = wrap(loc_ton + 1) and da_la = wrap(loc_ton - 1), so Lộc Tồn in Mệnh is permanently Dương Đà Giáp Lộc; when Hóa Kỵ also clashes Mệnh or opposite, BRK_04 fires deterministically.',
            reachableOrbitCellsOver144: 144,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_dingju_C.txt',
                startLine: 75,
                endLine: 75,
                fileLfSha256: 'c619abb9e4c9473ec2fcdee1e015cfa8953c6b08548eda30388d21fe63b9da6a',
                spanLfSha256: '4076a1e589db2eeca0f17f39da83588d8a8ae792eff1a2f4abba118549b47058',
                verbatimExcerpt: '3 祿逢沖破吉處藏凶〔假如身命官逢祿存或三合有祿却被忌來沖破反為凶兆如限步到於祿位凶星同聚亦以為凶也〕',
            },
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_tongyuan_E.txt',
                startLine: 185,
                endLine: 185,
                fileLfSha256: '1606e4e29a626bd978e1aa7c7b48b7e3c3baec14466ca549ea82e89d213684fe',
                spanLfSha256: '75755387c14e34035e735009f9e974a02d112f096b5674332c6a5d9b6347daba',
                verbatimExcerpt: '7 祿逢冲破吉也成凶',
            },
        ],
    },
    {
        formationKey: 'WF12-12',
        combinationId: 'combo_56',
        name: 'Chúng Thủy Triều Đông',
        classicalTitleZh: '眾水朝東 (Song Hao Mão/Dậu Opposite vs Văn Hao Dần/Mão)',
        systemFamily: 'SYS_SONG_HAO_MAO_DAU_IMPOSSIBILITY',
        linkedSystemIds: [],
        linkedAxisCodes: ['AXIS_08', 'AXIS_11'],
        entryHeadScope: {
            anchorScope: ['menh'],
            corePredicate: 'T1/V1: Mệnh at Mão (4) or Dậu (10) with {dai_hao, tieu_hao} across the Mão-Dậu opposite axis; W1 G:214: 文耗居寅卯 (UNRESOLVED identity)',
            entrySourceNote: 'Proves literal B3 catalog co-residence ("both Đại Hao & Tiểu Hao in Mệnh at Mão/Dậu") is 0/518,400 mathematically impossible because Đại Hao = opp(Tiểu Hao) always.',
        },
        tailClauseScope: {
            upgraders: ['Clean Mệnh target (zero Lục Sát on Mệnh) + Lộc/Cát in Phúc/Tài/Quan'],
            conditionalModifiers: ['FORCED_LATERAL_KINH_DA_IN_TAM_HOP_THEOREM', 'W1_VAN_HAO_DAN_MAO_DISPUTE'],
            breakers: ['BRK_01_LUC_SAT on Mệnh target or >=2 Lục Sát in TPTC', 'BRK_02 hoa_ky in TPTC'],
            rescues: [],
        },
        majorSupportingConditions: [
            { kind: 'OPPOSITE_HAO_AXIS', starIds: ['dai_hao', 'tieu_hao'], branches: ['Mão', 'Dậu'] },
            { kind: 'IMPOSSIBLE_LITERAL_VARIANT', label: 'SAME_PALACE_DAI_TIEU_HAO_0_OF_518400' },
        ],
        crossSchoolDivergences: {
            NAM_PHAI_W1: 'W1 G:214 (太微賦) states 文耗居寅卯 (Dần/Mão) with unresolved Văn/Hạo identity rather than Song Hao at Mão/Dậu.',
            LUC_BAN_TRIEU: 'Evaluates T1/V1 Mão/Dậu Song Hao only as opposite-axis configuration and preserves the W1 Dần/Mão textual split.',
            VUONG_DINH_CHI: 'Notes that Song Hao at Mão/Dậu forces Lộc Tồn to Tý/Ngọ, which mathematically forces a lateral Kình Dương or Đà La into Mệnh Tam Hợp (never Mệnh itself).',
        },
        geometricReachabilityInvariant: {
            invariantId: 'GEO_INV_12_SONG_HAO_OPPOSITE_AND_FORCED_TRIAD_KINH_DA',
            theorem: 'In bsArray, Tiểu Hao (+3) and Đại Hao (+9) are strictly 6 branches apart (opp); literal co-residence is 0/518,400. Moreover, Song Hao ∈ {Mão, Dậu} requires Lộc Tồn ∈ {Tý(Quý), Ngọ(Đinh/Kỷ)}, forcing {Kình, Đà} ∈ {Sửu, Hợi} or {Tỵ, Mùi}, so one of Kình/Đà ALWAYS sits in an external Tam Hợp wing of Mệnh!',
            reachableOrbitCellsOver144: 144,
        },
        sourceAnchors: [
            {
                path: 'docs/knowledge/research/knowledge-wave-2/w1-transcriptions/w1_gusui_G.txt',
                startLine: 214,
                endLine: 214,
                fileLfSha256: 'd64f9840246ba15d7a65418abe36de40f42617f1b9a3316bab653df54d47850c',
                spanLfSha256: 'b440507003c9e61b266257a86cc3772c53559214adb80899f71d2be082c3ccfa',
                verbatimExcerpt: '5 材紫微輔弼同宮一呼百諾居上品文耗居寅卯謂之衆水',
            },
        ],
    },
];


export const WAVE12_FORMATION_CATALOG = deepFreeze(
    RAW_FORMATION_DEFINITIONS.map((def) => {
        const definitionDigest = sha256Hex(canonicalStringify(def));
        return {
            ...def,
            definitionDigest,
            sourceDigests: def.sourceAnchors.map((a) => ({
                path: a.path,
                startLine: a.startLine,
                endLine: a.endLine,
                spanLfSha256: a.spanLfSha256,
            })),
            governance: WAVE12_GOVERNANCE_LOCKS,
        };
    })
);

const CATALOG_BY_KEY = new Map(WAVE12_FORMATION_CATALOG.map((d) => [d.formationKey, d]));
const CATALOG_BY_COMBO = new Map(WAVE12_FORMATION_CATALOG.map((d) => [d.combinationId, d]));

function resolveDefinition(keyOrCombo) {
    if (typeof keyOrCombo !== 'string') return null;
    const trimmed = keyOrCombo.trim();
    return CATALOG_BY_KEY.get(trimmed) ?? CATALOG_BY_COMBO.get(trimmed) ?? null;
}

/**
 * Verifies every pinned `fileLfSha256`, `spanLfSha256`, `verbatimExcerpt`, and `definitionDigest`
 * directly against the committed repository source transcription files.
 */
export function verifyWave12SourceAndDefinitionDigests(options = {}) {
    if (arguments.length > 1) {
        throw new TypeError('WAVE12_EXTRA_ARGS_FORBIDDEN');
    }
    const repoRoot = typeof options?.repoRoot === 'string' ? options.repoRoot : REPO_ROOT;
    const mismatches = [];
    let verifiedSourceAnchorsCount = 0;
    let verifiedDefinitionsCount = 0;

    const fileCache = new Map();
    for (const def of WAVE12_FORMATION_CATALOG) {
        const { definitionDigest, sourceDigests: _sd, governance: _gov, ...rawCore } = def;
        const recomputedDefDigest = sha256Hex(canonicalStringify(rawCore));
        if (recomputedDefDigest !== definitionDigest) {
            mismatches.push({
                kind: 'DEFINITION_DIGEST_MISMATCH',
                formationKey: def.formationKey,
                expected: definitionDigest,
                actual: recomputedDefDigest,
            });
        } else {
            verifiedDefinitionsCount += 1;
        }

        for (const anchor of def.sourceAnchors) {
            const absPath = resolve(repoRoot, anchor.path);
            let cachedFile = fileCache.get(absPath);
            if (!cachedFile) {
                try {
                    const fileLf = readFileSync(absPath, 'utf8').replace(/\r\n/g, '\n');
                    cachedFile = {
                        ok: true,
                        actualFileSha: sha256Hex(fileLf),
                        lines: fileLf.split('\n'),
                    };
                } catch (err) {
                    cachedFile = { ok: false, error: err?.message ?? String(err) };
                }
                fileCache.set(absPath, cachedFile);
            }
            if (!cachedFile.ok) {
                mismatches.push({
                    kind: 'SOURCE_FILE_UNREADABLE',
                    formationKey: def.formationKey,
                    path: anchor.path,
                    error: cachedFile.error,
                });
                continue;
            }
            const { actualFileSha, lines } = cachedFile;
            if (actualFileSha !== anchor.fileLfSha256) {
                mismatches.push({
                    kind: 'FILE_SHA256_MISMATCH',
                    formationKey: def.formationKey,
                    path: anchor.path,
                    expected: anchor.fileLfSha256,
                    actual: actualFileSha,
                });
                continue;
            }
            const slice = lines.slice(anchor.startLine - 1, anchor.endLine).join('\n');
            const actualSpanSha = sha256Hex(slice);
            if (actualSpanSha !== anchor.spanLfSha256 || slice !== anchor.verbatimExcerpt) {
                mismatches.push({
                    kind: 'SPAN_DIGEST_OR_EXCERPT_MISMATCH',
                    formationKey: def.formationKey,
                    path: anchor.path,
                    startLine: anchor.startLine,
                    endLine: anchor.endLine,
                    expected: anchor.spanLfSha256,
                    actual: actualSpanSha,
                });
                continue;
            }
            verifiedSourceAnchorsCount += 1;
        }
    }

    return deepFreeze({
        ok: mismatches.length === 0,
        verifiedDefinitionsCount,
        verifiedSourceAnchorsCount,
        mismatches,
        governance: WAVE12_GOVERNANCE_LOCKS,
    });
}

/**
 * Exhaustively verifies mathematical geometric reachability invariants across all 12 Tử Vi orbits,
 * 144 (tuViBranch, seatBranch) cells, phuRing permanent flanking, bsArray opposite Song Hao,
 * locMap Kình/Đà flanking, and known 0/12 classical impossibility theorems.
 */
export function verifyWave12GeometricInvariants() {
    if (arguments.length > 0) {
        throw new TypeError('WAVE12_GEOMETRIC_VERIFIER_ARGS_FORBIDDEN');
    }

    const starIndexByName = (ring, name) => ring.findIndex((n) => n === name);
    const tuViIdx = starIndexByName(tuviRing, 'Tử Vi');
    const coIdx = starIndexByName(tuviRing, 'Thiên Cơ');
    const sunIdx = starIndexByName(tuviRing, 'Thái Dương');
    const vuIdx = starIndexByName(tuviRing, 'Vũ Khúc');
    const dongIdx = starIndexByName(tuviRing, 'Thiên Đồng');
    const liemIdx = starIndexByName(tuviRing, 'Liêm Trinh');

    const phuIdx = starIndexByName(phuRing, 'Thiên Phủ');
    const amIdx = starIndexByName(phuRing, 'Thái Âm');
    const thamIdx = starIndexByName(phuRing, 'Tham Lang');
    const cuIdx = starIndexByName(phuRing, 'Cự Môn');
    const tuongIdx = starIndexByName(phuRing, 'Thiên Tướng');
    const luongIdx = starIndexByName(phuRing, 'Thiên Lương');
    const satIdx = starIndexByName(phuRing, 'Thất Sát');
    const phaIdx = starIndexByName(phuRing, 'Phá Quân');

    const orbitFacts = [];
    const impossibleCounts = {
        vuLuongFlankTuong: 0,
        duongTrinhFlankTuong: 0,
        sunHoiMoonTy: 0,
        sunTyMoonNgo: 0,
        sunSoloAtMao: 0,
        literalSamePalaceSongHao: 0,
        songHaoMaoDauZeroTriadKinhDa: 0,
    };

    let sptTriad48All12 = true;
    let phuRingTuongFlankedByCuAndLuongAll12 = true;
    let sunPlusMoonMod12Eq4All12 = true;
    let tpvtSeatCount = 0;

    for (let tv = 1; tv <= 12; tv += 1) {
        const tp = wrapIndex(18 - tv);
        const pos = {
            tu_vi: wrapIndex(tv - tuViIdx),
            thien_co: wrapIndex(tv - coIdx),
            thai_duong: wrapIndex(tv - sunIdx),
            vu_khuc: wrapIndex(tv - vuIdx),
            thien_dong: wrapIndex(tv - dongIdx),
            liem_trinh: wrapIndex(tv - liemIdx),
            thien_phu: wrapIndex(tp + phuIdx),
            thai_am: wrapIndex(tp + amIdx),
            tham_lang: wrapIndex(tp + thamIdx),
            cu_mon: wrapIndex(tp + cuIdx),
            thien_tuong: wrapIndex(tp + tuongIdx),
            thien_luong: wrapIndex(tp + luongIdx),
            that_sat: wrapIndex(tp + satIdx),
            pha_quan: wrapIndex(tp + phaIdx),
        };

        if ((pos.thai_duong + pos.thai_am) % 12 !== 4) {
            sunPlusMoonMod12Eq4All12 = false;
        }
        if (pos.thai_duong === 12 && pos.thai_am === 6) impossibleCounts.sunHoiMoonTy += 1;
        if (pos.thai_duong === 1 && pos.thai_am === 7) impossibleCounts.sunTyMoonNgo += 1;
        if (pos.thai_duong === 4 && pos.thien_luong !== 4) impossibleCounts.sunSoloAtMao += 1;

        const tuongM1 = wrapIndex(pos.thien_tuong - 1);
        const tuongP1 = wrapIndex(pos.thien_tuong + 1);
        if (pos.cu_mon !== tuongM1 || pos.thien_luong !== tuongP1) {
            phuRingTuongFlankedByCuAndLuongAll12 = false;
        }
        if ((pos.vu_khuc === tuongM1 && pos.thien_luong === tuongP1) || (pos.vu_khuc === tuongP1 && pos.thien_luong === tuongM1)) {
            impossibleCounts.vuLuongFlankTuong += 1;
        }
        if (Math.abs(pos.liem_trinh - pos.thien_tuong) % 2 === 1) {
            impossibleCounts.duongTrinhFlankTuong += 1;
        }

        if (((pos.pha_quan - pos.that_sat + 12) % 12) !== 4 || ((pos.tham_lang - pos.that_sat + 12) % 12) !== 8) {
            sptTriad48All12 = false;
        }

        const majorsByBranch = new Map();
        for (let b = 1; b <= 12; b += 1) majorsByBranch.set(b, []);
        for (const [starId, b] of Object.entries(pos)) {
            majorsByBranch.get(b).push(starId);
        }
        for (let b = 1; b <= 12; b += 1) {
            const tptcSet = new Set([
                ...majorsByBranch.get(b),
                ...majorsByBranch.get(oppositeBranch(b)),
                ...majorsByBranch.get(wrapIndex(b + 4)),
                ...majorsByBranch.get(wrapIndex(b - 4)),
            ]);
            if (['tu_vi', 'thien_phu', 'vu_khuc', 'thien_tuong'].every((s) => tptcSet.has(s))) {
                tpvtSeatCount += 1;
            }
        }

        orbitFacts.push({
            tuViBranchId: tv,
            sunBranchId: pos.thai_duong,
            moonBranchId: pos.thai_am,
            cuMonBranchId: pos.cu_mon,
            thienTuongBranchId: pos.thien_tuong,
            thatSatBranchId: pos.that_sat,
            thamLangBranchId: pos.tham_lang,
        });
    }

    // Verify bsArray + locMap Song Hao theorem across all 10 stems x 2 genders.
    const tieuHaoIdx = bsArray.indexOf('Tiểu Hao');
    const daiHaoIdx = bsArray.indexOf('Đại Hao');
    const haoDelta = (daiHaoIdx - tieuHaoIdx + 12) % 12;
    let songHaoOppositeAllCharts = haoDelta === 6;
    const locBranchByStem = Object.entries(locMap).map(([stemIdx, chi]) => [Number(stemIdx), parseBranchIdStrict(chi)]);
    let songHaoMaoDauAlwaysForcesLateralKinhOrDa = true;

    for (const [, locB] of locBranchByStem) {
        for (const dir of [1, -1]) {
            const tieuB = wrapIndex(locB + dir * tieuHaoIdx);
            const daiB = wrapIndex(locB + dir * daiHaoIdx);
            if (tieuB === daiB) impossibleCounts.literalSamePalaceSongHao += 1;
            if (oppositeBranch(tieuB) !== daiB) songHaoOppositeAllCharts = false;

            if ((tieuB === 4 && daiB === 10) || (tieuB === 10 && daiB === 4)) {
                const kinhB = wrapIndex(locB + 1);
                const daB = wrapIndex(locB - 1);
                const maoTriad = new Set([4, 8, 12]);
                const dauTriad = new Set([10, 2, 6]);
                const maoHasKinhOrDa = maoTriad.has(kinhB) || maoTriad.has(daB);
                const dauHasKinhOrDa = dauTriad.has(kinhB) || dauTriad.has(daB);
                if (!maoHasKinhOrDa || !dauHasKinhOrDa) {
                    songHaoMaoDauAlwaysForcesLateralKinhOrDa = false;
                    impossibleCounts.songHaoMaoDauZeroTriadKinhDa += 1;
                }
            }
        }
    }

    // Verify Tả Phù / Hữu Bật split-flanking across all 12 lunar months.
    const taHuuFlankedBranches = new Set();
    for (let m = 1; m <= 12; m += 1) {
        const ta = wrapIndex(5 + (m - 1));
        const huu = wrapIndex(11 - (m - 1));
        if (((ta - huu + 12) % 12) === 2) taHuuFlankedBranches.add(wrapIndex(huu + 1));
        if (((huu - ta + 12) % 12) === 2) taHuuFlankedBranches.add(wrapIndex(ta + 1));
    }
    const taHuuFlanksOnlySuuMui = taHuuFlankedBranches.size === 2 && taHuuFlankedBranches.has(2) && taHuuFlankedBranches.has(8);

    const allHold = sptTriad48All12
        && phuRingTuongFlankedByCuAndLuongAll12
        && sunPlusMoonMod12Eq4All12
        && songHaoOppositeAllCharts
        && songHaoMaoDauAlwaysForcesLateralKinhOrDa
        && taHuuFlanksOnlySuuMui
        && tpvtSeatCount === 18
        && Object.values(impossibleCounts).every((n) => n === 0);

    return deepFreeze({
        ok: allHold,
        invariants: {
            sptTriad48All12,
            phuRingTuongFlankedByCuAndLuongAll12,
            sunPlusMoonMod12Eq4All12,
            songHaoOppositeAllCharts,
            songHaoMaoDauAlwaysForcesLateralKinhOrDa,
            taHuuFlanksOnlySuuMui,
            tpvtSeatCountOver144: tpvtSeatCount,
        },
        impossibleCounts,
        orbitFacts,
        governance: WAVE12_GOVERNANCE_LOCKS,
    });
}

/**
 * Recomputes live formation & Trung Châu coverage across formationsV3, formationsV3Ext,
 * trungChau60, and this Wave-12 private extension directly from committed registries.
 */
export function computeWave12LiveCoverageSnapshot() {
    if (arguments.length > 0) {
        throw new TypeError('WAVE12_COVERAGE_ARGS_FORBIDDEN');
    }

    const v1Combos = new Set(FORMATION_DEFINITIONS_V1.map((d) => d.formationId));
    const cat1Combos = new Set(FORMATION_DEFINITIONS_CATALOG_V1.map((d) => d.formationId));
    const cat2Combos = new Set([...FORMATION_CONFLICT_VARIANTS_V1, ...FORMATION_CAPTURES_V1].map((d) => d.formationId));
    const trustedCombos = new Set(TRUSTED_FORMATION_DEFINITIONS.map((d) => d.formationId));
    const wave12Combos = new Set(WAVE12_FORMATION_CATALOG.map((d) => d.combinationId));
    const overlapWithTrusted = [...wave12Combos].filter((c) => trustedCombos.has(c));

    return deepFreeze({
        schema: 'b3.private.trung-chau-wave12-coverage/1',
        formationsV3PublicCore: {
            definitionsV1Count: FORMATION_DEFINITIONS_V1.length,
            catalogV1Count: FORMATION_DEFINITIONS_CATALOG_V1.length,
            catalogV2ConflictVariantCount: FORMATION_CONFLICT_VARIANTS_V1.length,
            catalogV2CaptureBoundCount: FORMATION_CAPTURES_V1.length,
            trustedDefinitionsTotal: TRUSTED_FORMATION_DEFINITIONS.length,
            uniqueCombinationsCoveredInFormationsV3: trustedCombos.size,
            v1ComboCount: v1Combos.size,
            catalogV1ComboCount: cat1Combos.size,
            catalogV2ComboCount: cat2Combos.size,
            publicInterpretationEligibleCount: 0,
        },
        trungChau60Private: {
            sixtyStarSystemsCount: SIXTY_STAR_SYSTEM_IDS.length,
            twelveVcdAxesCount: TWELVE_VCD_AXIS_IDS.length,
            genericBreakerIdsCount: TRUNG_CHAU_BREAKER_IDS.length,
            genericTransformIdsCount: TRUNG_CHAU_TRANSFORM_IDS.length,
            genericRescueIdsCount: TRUNG_CHAU_RESCUE_IDS.length,
        },
        wave12PrivateExtension: {
            wave12DefinitionsCount: WAVE12_FORMATION_CATALOG.length,
            wave12UniqueCombinationsCovered: wave12Combos.size,
            overlapWithTrustedFormationsV3Count: overlapWithTrusted.length,
            combinedPrivatePlusV3UniqueCombinations: new Set([...trustedCombos, ...wave12Combos]).size,
            overlapWithFdP328: wave12Combos.has('combo_28'),
        },
        governance: WAVE12_GOVERNANCE_LOCKS,
    });
}

function inspectWave12ChartCalendarCertainty(chart) {
    if (
        chart.lunarYearUncertain === true
        || chart.calendarBoundaryUncertain === true
        || chart.lunar?.yearBoundaryUncertain === true
        || chart.lunar?.lunarYearUncertain === true
        || chart.lunar?.calendarBoundaryUncertain === true
    ) {
        return {
            ok: false,
            reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
            reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'CALENDAR_CERTAINTY_NOT_COMPUTED'],
        };
    }
    if (chart.input !== undefined && chart.input !== null && !isPlainRecord(chart.input)) {
        return {
            ok: false,
            reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
            reasonCodes: ['CALENDAR_CERTAINTY_NOT_COMPUTED', 'NOT_EVALUABLE_CALENDAR'],
        };
    }
    if (isPlainRecord(chart.input)) {
        const { day, month, year } = chart.input;
        const hasDateInput =
            (day !== undefined && day !== null)
            || (month !== undefined && month !== null)
            || (year !== undefined && year !== null);
        if (hasDateInput) {
            if (
                Number.isSafeInteger(day)
                && Number.isSafeInteger(month)
                && Number.isSafeInteger(year)
                && isB3LunarYearUncertain({ day, month, year })
            ) {
                return {
                    ok: false,
                    reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
                    reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'CALENDAR_CERTAINTY_NOT_COMPUTED'],
                };
            }
            const b3 = convertB3({ day, month, year });
            if (!b3.ok || b3.calendar?.certainty !== 'COMPUTED') {
                return {
                    ok: false,
                    reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
                    reasonCodes: ['CALENDAR_CERTAINTY_NOT_COMPUTED', 'NOT_EVALUABLE_CALENDAR'],
                };
            }
        }
    }
    if (
        (chart.calendar !== undefined && chart.calendar !== null && !isPlainRecord(chart.calendar))
        || (chart.calendarCertainty !== undefined && chart.calendarCertainty !== 'COMPUTED')
        || (isPlainRecord(chart.calendar) && chart.calendar.certainty !== undefined && chart.calendar.certainty !== 'COMPUTED')
    ) {
        if (isPlainRecord(chart.calendar) && chart.calendar.certainty === 'BOUNDARY_UNCERTAIN') {
            return {
                ok: false,
                reasonCode: 'LUNAR_YEAR_BOUNDARY_UNCERTAIN',
                reasonCodes: ['LUNAR_YEAR_BOUNDARY_UNCERTAIN', 'CALENDAR_CERTAINTY_NOT_COMPUTED'],
            };
        }
        return {
            ok: false,
            reasonCode: 'CALENDAR_CERTAINTY_NOT_COMPUTED',
            reasonCodes: ['CALENDAR_CERTAINTY_NOT_COMPUTED', 'NOT_EVALUABLE_CALENDAR'],
        };
    }
    return { ok: true };
}

function validateAndIndexWave12Chart(chart) {
    if (!isPlainRecord(chart) || chart.ok === false) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
    }
    for (const key of Object.keys(chart)) {
        if (CHART_SPOOF_KEYS.has(key)) {
            return { ok: false, reasonCode: 'CALLER_AUTHORITY_BYPASS_REJECTED', blockingContracts: [] };
        }
    }
    const calCheck = inspectWave12ChartCalendarCertainty(chart);
    if (!calCheck.ok) {
        return {
            ok: false,
            reasonCode: calCheck.reasonCode,
            reasonCodes: calCheck.reasonCodes,
            blockingContracts: [],
        };
    }
    if (!Array.isArray(chart.palaces) || chart.palaces.length !== 12) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
    }
    if (Array.isArray(chart.unknownStars) && chart.unknownStars.length > 0) {
        return { ok: false, reasonCode: 'UNKNOWN_CATALOG_STARS_PRESENT', blockingContracts: [] };
    }

    const branchSeen = new Set();
    const functionSeen = new Set();
    const byBranch = new Map();
    const starBranches = new Map();
    const tuHoaInstances = [];

    for (const palace of chart.palaces) {
        if (!isPlainRecord(palace) || !Number.isInteger(palace.branchId) || palace.branchId < 1 || palace.branchId > 12) {
            return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
        }
        if (
            branchSeen.has(palace.branchId)
            || !FUNCTION_ID_SET.has(palace.functionId)
            || functionSeen.has(palace.functionId)
            || !Array.isArray(palace.stars)
        ) {
            return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
        }
        if (typeof palace.isTuan !== 'boolean' || typeof palace.isTriet !== 'boolean') {
            return { ok: false, reasonCode: 'MARKER_PLACEMENT_MISSING', blockingContracts: ['SP-01'] };
        }
        branchSeen.add(palace.branchId);
        functionSeen.add(palace.functionId);
        byBranch.set(palace.branchId, palace);

        for (const star of palace.stars) {
            if (!isPlainRecord(star) || typeof star.starId !== 'string') {
                return { ok: false, reasonCode: 'INVALID_STAR_RECORD', blockingContracts: [] };
            }
            const catalogEntry = getStarById(star.starId);
            if (!catalogEntry || star.category !== catalogEntry.category) {
                return { ok: false, reasonCode: 'INVALID_STAR_CATALOG_BINDING', blockingContracts: [] };
            }
            const list = starBranches.get(star.starId) ?? [];
            list.push(palace.branchId);
            starBranches.set(star.starId, list);
            if (star.category === 'tu_hoa') {
                tuHoaInstances.push({ star, branchId: palace.branchId });
            }
        }
    }

    const inventory = mainStarInventory(chart);
    if (!inventory.complete) {
        return { ok: false, reasonCode: 'MAIN_STAR_INVENTORY_INCOMPLETE', blockingContracts: ['D-8a'] };
    }

    const canIndex = chart.lunar?.canIndex;
    if (!Number.isInteger(canIndex) || canIndex < 0 || canIndex > 9) {
        return { ok: false, reasonCode: 'BIRTH_STEM_UNKNOWN', blockingContracts: ['D-3'] };
    }

    if (tuHoaInstances.length !== 4) {
        return { ok: false, reasonCode: 'TU_HOA_RUNTIME_CASTING_UNKNOWN', blockingContracts: ['D-3'] };
    }
    const syntheticCarriers = [];
    for (const slot of TU_HOA_SLOTS) {
        const matches = tuHoaInstances.filter((x) => x.star.starId === slot);
        if (matches.length !== 1) {
            return { ok: false, reasonCode: 'TU_HOA_RUNTIME_CASTING_UNKNOWN', blockingContracts: ['D-3'] };
        }
        const expectedCarrier = tuHoaCarrier('RUNTIME_ENGINE', canIndex, slot);
        const carrierBranches = starBranches.get(expectedCarrier) ?? [];
        if (carrierBranches.length !== 1 || carrierBranches[0] !== matches[0].branchId) {
            return { ok: false, reasonCode: 'TU_HOA_RUNTIME_CASTING_INCONSISTENT', blockingContracts: ['D-3'] };
        }
        const assoc = matches[0].star.association;
        if (
            !isPlainRecord(assoc)
            || assoc.type !== 'tu_hoa'
            || assoc.status !== 'same_palace'
            || typeof assoc.sourceStarId !== 'string'
        ) {
            return { ok: false, reasonCode: 'TU_HOA_RUNTIME_CASTING_INCONSISTENT', blockingContracts: ['D-3'] };
        }
        syntheticCarriers.push({ starId: slot, sourceStarId: assoc.sourceStarId, status: assoc.status });
    }
    const castingErr = runtimeCastingProblem({ canIndex, carriers: syntheticCarriers });
    if (castingErr !== null) {
        return { ok: false, reasonCode: castingErr, blockingContracts: ['D-3'] };
    }

    const menhPalace = chart.palaces.find((p) => p.functionId === 'menh');
    const thanPalaces = chart.palaces.filter((p) => p.isThan === true);
    if (thanPalaces.length > 1) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
    }
    const thanPalace = thanPalaces.length === 1 ? thanPalaces[0] : null;
    if (
        chart.thanPalaceId !== undefined
        && chart.thanPalaceId !== null
        && (!thanPalace || String(thanPalace.id ?? thanPalace.branchId) !== String(chart.thanPalaceId))
    ) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
    }
    const quanPalace = chart.palaces.find((p) => p.functionId === 'quan_loc') ?? null;
    const tuViBranchId = (starBranches.get('tu_vi') ?? [])[0];
    if (!menhPalace || !tuViBranchId) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
    }
    if (
        chart.menhPalaceId !== undefined
        && chart.menhPalaceId !== null
        && String(menhPalace.id ?? menhPalace.branchId) !== String(chart.menhPalaceId)
    ) {
        return { ok: false, reasonCode: 'INVALID_CHART_STRUCTURE', blockingContracts: [] };
    }

    // Enforce canonical 14-major (tuviRing, phuRing) 144-state orbit topography across all 12 branches.
    for (let b = 1; b <= 12; b += 1) {
        const expectedMajors = ORBIT_EXPECTED_MAJORS_BY_KEY.get(`${tuViBranchId}:${b}`);
        const actualMajors = byBranch.get(b).stars
            .filter((s) => MAIN_STAR_IDS.has(s.starId))
            .map((s) => s.starId)
            .sort(compareStrings);
        if (!expectedMajors || !sameStringArray(actualMajors, expectedMajors)) {
            return { ok: false, reasonCode: 'CHART_ORBIT_TOPOGRAPHY_INCONSISTENT', blockingContracts: [] };
        }
    }

    const hourRaw = chart.input?.hour;
    let dayNight = 'UNKNOWN';
    if (Number.isFinite(hourRaw) && hourRaw >= 0 && hourRaw < 24) {
        // Canonical hour-branch check: hb 4..9 = Mão..Thân (DAY); hb 1..3 & 10..12 (incl. hour 23 = Tý) = NIGHT.
        const hb = hourBranchIndex(Math.floor(hourRaw));
        dayNight = (hb >= 4 && hb <= 9) ? 'DAY' : 'NIGHT';
    }

    return {
        ok: true,
        chart,
        canIndex,
        stemName: THIEN_CAN[canIndex] ?? null,
        gender: chart.input?.gender ?? null,
        dayNight,
        tuViBranchId,
        menhPalace,
        thanPalace,
        quanPalace,
        byBranch,
        starBranches,
    };
}

function buildPalaceZone(indexed, palace) {
    const b = palace.branchId;
    const oppB = oppositeBranch(b);
    const p4B = wrapIndex(b + 4);
    const m4B = wrapIndex(b - 4);
    const m1B = wrapIndex(b - 1);
    const p1B = wrapIndex(b + 1);
    const starsAt = (br) => indexed.byBranch.get(br).stars.map((s) => s.starId);
    const targetIds = new Set(starsAt(b));
    const oppIds = new Set(starsAt(oppB));
    const p4Ids = new Set(starsAt(p4B));
    const m4Ids = new Set(starsAt(m4B));
    const tamHopIds = new Set([...targetIds, ...p4Ids, ...m4Ids]);
    const tptcIds = new Set([...targetIds, ...oppIds, ...p4Ids, ...m4Ids]);
    const m1Ids = new Set(starsAt(m1B));
    const p1Ids = new Set(starsAt(p1B));
    const flankUnionIds = new Set([...m1Ids, ...p1Ids]);
    const majorIds = palace.stars.filter((s) => MAIN_STAR_IDS.has(s.starId)).map((s) => s.starId);
    const isSplitFlanked = (idA, idB) => (m1Ids.has(idA) && p1Ids.has(idB)) || (m1Ids.has(idB) && p1Ids.has(idA));
    const hasTuanTrietTarget = palace.isTuan || palace.isTriet;
    const hasTuanTrietTptc = [b, oppB, p4B, m4B].some((br) => {
        const p = indexed.byBranch.get(br);
        return p.isTuan || p.isTriet;
    });
    return {
        palace,
        b,
        oppB,
        p4B,
        m4B,
        m1B,
        p1B,
        targetIds,
        oppIds,
        tamHopIds,
        tptcIds,
        m1Ids,
        p1Ids,
        flankUnionIds,
        majorIds,
        isVcd: majorIds.length === 0,
        isSplitFlanked,
        hasTuanTrietTarget,
        hasTuanTrietTptc,
    };
}

function evaluateSingleProfile(def, indexed, profileId, anchorPalace, explicitAnchor = null) {
    const key = def.formationKey;
    const menhZ = buildPalaceZone(indexed, anchorPalace);
    const targetLucSat = LUC_SAT_IDS.filter((id) => menhZ.targetIds.has(id));
    const tptcLucSat = LUC_SAT_IDS.filter((id) => menhZ.tptcIds.has(id));
    const tamHoaTptc = TAM_HOA_IDS.filter((id) => menhZ.tptcIds.has(id));
    const lucCatTptc = LUC_CAT_IDS.filter((id) => menhZ.tptcIds.has(id));
    const hasTaHuuBoth = menhZ.tptcIds.has('ta_phu') && menhZ.tptcIds.has('huu_bat');
    const hasLoc = menhZ.tptcIds.has('loc_ton') || menhZ.tptcIds.has('hoa_loc');

    const res = {
        schoolProfile: profileId,
        state: 'KHONG_THANH_CACH',
        entryHeadMatched: false,
        tailClausesTriggered: [],
        majorSupportingMatches: [],
        activeBreakers: [],
        transformations: [],
        rescues: [],
        blockingContracts: [],
        reasonCodes: [],
    };

    if (key === 'WF12-01') {
        const entry = [...TU_PHU_VU_TUONG_FAMILY].every((id) => menhZ.tptcIds.has(id));
        if (!entry) {
            res.reasonCodes.push('CORE_TPVT_NOT_IN_MENH_TPTC');
            return res;
        }
        res.entryHeadMatched = true;
        res.majorSupportingMatches.push('MAJOR_TRIAD:TU_PHU_VU_TUONG');
        if (hasTaHuuBoth) res.majorSupportingMatches.push('SUPPORTING_PAIR:TA_PHU_HUU_BAT');
        if (hasLoc) res.majorSupportingMatches.push('SUPPORTING_WEALTH:LOC');

        const xuongKhucKhoa = menhZ.tptcIds.has('van_xuong') && menhZ.tptcIds.has('van_khuc') && menhZ.tptcIds.has('hoa_khoa');
        if (targetLucSat.length > 0 || tptcLucSat.length >= 2) {
            res.activeBreakers.push('BRK_01_LUC_SAT');
            res.tailClausesTriggered.push('TAIL_LUC_SAT_BREAK');
        }
        if (menhZ.tptcIds.has('hoa_ky')) {
            res.activeBreakers.push('BRK_02_HOA_KY');
            res.tailClausesTriggered.push('TAIL_HOA_KY_BREAK');
        }
        if (!hasTaHuuBoth && profileId === 'VUONG_DINH_CHI') {
            res.tailClausesTriggered.push('TAIL_VUONG_MISSING_TA_HUU_CO_QUAN');
        }
        if (res.activeBreakers.length > 0) {
            const singleTargetSatOnly = targetLucSat.length === 1 && tptcLucSat.length === 1;
            const dualExternalSatOnly = targetLucSat.length === 0 && tptcLucSat.length === 2;
            const noKhongKiepOnTarget = !menhZ.targetIds.has('dia_khong') && !menhZ.targetIds.has('dia_kiep');
            const hasDualKhongKiepTptc = menhZ.tptcIds.has('dia_khong') && menhZ.tptcIds.has('dia_kiep');
            if (
                hasTaHuuBoth
                && hasLoc
                && noKhongKiepOnTarget
                && !hasDualKhongKiepTptc
                && !menhZ.tptcIds.has('hoa_ky')
                && (singleTargetSatOnly || dualExternalSatOnly)
            ) {
                res.rescues.push('RST_TA_HUU_LOC_CONTAINMENT');
                res.state = 'CUU_GIAI_RESTORED';
            } else {
                res.state = 'PHA_CACH_BROKEN';
            }
        } else if (!hasTaHuuBoth && xuongKhucKhoa && profileId === 'VUONG_DINH_CHI') {
            res.transformations.push('TRANS_SPECIALIST_XUONG_KHUC_KHOA_AUTONOMY');
            res.state = 'BIEN_CACH';
        } else if (!hasTaHuuBoth && (profileId === 'VUONG_DINH_CHI' || profileId === 'LUC_BAN_TRIEU')) {
            res.state = 'PHA_CACH_CONDITIONAL';
        } else {
            res.state = 'THANH_CACH';
        }
    } else if (key === 'WF12-02') {
        const satInMenh = menhZ.targetIds.has('that_sat');
        const trieuDauSeat = satInMenh && TRIEU_DAU_BRANCHES.has(menhZ.b);
        const sptTriad = [...SAT_PHA_THAM_FAMILY].some((id) => menhZ.targetIds.has(id));
        if (!sptTriad) {
            res.reasonCodes.push(explicitAnchor === 'than' ? 'CORE_SAT_PHA_THAM_NOT_IN_THAN' : 'CORE_SAT_PHA_THAM_NOT_IN_MENH');
            return res;
        }
        res.entryHeadMatched = true;
        res.majorSupportingMatches.push('MAJOR_TRIAD:SAT_PHA_THAM');
        if (trieuDauSeat) res.majorSupportingMatches.push('TRIEU_DAU_SEAT');

        const tuSatInZone = TU_SAT_IDS.filter((id) => menhZ.targetIds.has(id) || menhZ.tptcIds.has(id));
        const hasKhongKiepTarget = menhZ.targetIds.has('dia_khong') || menhZ.targetIds.has('dia_kiep');
        const khongKiepTptc = ['dia_khong', 'dia_kiep'].filter((id) => menhZ.tptcIds.has(id));
        const hasKhongKiepBreak = hasKhongKiepTarget || khongKiepTptc.length >= 2;
        if (tuSatInZone.length > 0 || menhZ.tptcIds.has('hoa_ky')) {
            if (tuSatInZone.length > 0) res.activeBreakers.push('BRK_01_TU_SAT');
            if (menhZ.tptcIds.has('hoa_ky')) res.activeBreakers.push('BRK_02_HOA_KY');
            res.tailClausesTriggered.push('TAIL_W1_F71_ADDED_SAT_EXCLUSION');
        }
        if (hasKhongKiepBreak) {
            res.activeBreakers.push('BRK_03_KHONG_KIEP');
            res.tailClausesTriggered.push('TAIL_TRANS_01_KHONG_KIEP_ON_SAT');
        }

        // Check RST_01 (W1 E:101: Thất Sát + Tử/Tướng + Lộc Tồn containment).
        // Irreversible collapses excluded from RST_01:
        //   - Không/Kiếp on target or dual Không+Kiếp assaulting TPTC
        //   - W1 E:100 Liêm Trinh + Thất Sát + Hóa Kỵ co-resident on target (路上埋屍...加化忌尤凶)
        //   - Hóa Kỵ on target or opposite directly clashing target / Lộc Tồn (BRK_04)
        const irreversibleLiemSatKy = menhZ.targetIds.has('liem_trinh') && menhZ.targetIds.has('hoa_ky');
        const kyDirectOrOpp = menhZ.targetIds.has('hoa_ky') || menhZ.oppIds.has('hoa_ky');
        const canRst01 = satInMenh
            && !hasKhongKiepBreak
            && !irreversibleLiemSatKy
            && !kyDirectOrOpp
            && (menhZ.tptcIds.has('tu_vi') || menhZ.tptcIds.has('thien_tuong'))
            && menhZ.tptcIds.has('loc_ton');

        if (trieuDauSeat && hasKhongKiepTarget && tuSatInZone.length === 0 && !menhZ.tptcIds.has('hoa_ky') && (hasLoc || hasTaHuuBoth)) {
            if (profileId === 'NAM_PHAI_W1') {
                res.state = 'PHA_CACH_BROKEN';
                res.reasonCodes.push('W1_F71_JIA_SHA_BU_SHI_EXCLUDED');
            } else {
                res.blockingContracts.push('DR-T20');
                res.reasonCodes.push('TRANS_01_SECONDARY_BIEN_CACH_GATED');
                res.state = 'UNRESOLVED';
            }
        } else if (res.activeBreakers.length > 0) {
            if (canRst01) {
                res.rescues.push('RST_01_TU_TUONG_LOC_TON_CONTAINMENT');
                res.state = 'CUU_GIAI_RESTORED';
            } else {
                res.state = 'PHA_CACH_BROKEN';
            }
        } else if (trieuDauSeat && (hasLoc || hasTaHuuBoth)) {
            res.state = 'THANH_CACH';
        } else {
            res.tailClausesTriggered.push('TAIL_SPT_WITHOUT_TRIEU_DAU_OR_SUPPORT');
            res.state = 'PHA_CACH_CONDITIONAL';
        }
    } else if (key === 'WF12-03') {
        let activeZ = null;
        if (explicitAnchor === 'quan_loc') {
            if (profileId === 'LUC_BAN_TRIEU') {
                res.reasonCodes.push('LUC_BAN_TRIEU_MENH_ANCHOR_ONLY');
                return res;
            }
            activeZ = (menhZ.b === 4 && menhZ.targetIds.has('thai_duong')) ? menhZ : null;
        } else if (explicitAnchor === 'menh') {
            activeZ = (menhZ.b === 4 && menhZ.targetIds.has('thai_duong')) ? menhZ : null;
        } else {
            const sunMaoMenh = menhZ.b === 4 && menhZ.targetIds.has('thai_duong');
            const quanZ = indexed.quanPalace ? buildPalaceZone(indexed, indexed.quanPalace) : null;
            const sunMaoQuan = quanZ && quanZ.b === 4 && quanZ.targetIds.has('thai_duong');
            activeZ = sunMaoMenh ? menhZ : (profileId !== 'LUC_BAN_TRIEU' && sunMaoQuan ? quanZ : null);
        }
        if (!activeZ) {
            res.reasonCodes.push('CORE_THAI_DUONG_AT_MAO_NOT_PRESENT');
            return res;
        }
        res.entryHeadMatched = true;
        res.majorSupportingMatches.push('MAJOR_BRANCH:THAI_DUONG_THIEN_LUONG_MAO');
        const activeTargetSat = LUC_SAT_IDS.filter((id) => activeZ.targetIds.has(id));
        const activeTptcSat = LUC_SAT_IDS.filter((id) => activeZ.tptcIds.has(id));
        const activeLucCat = LUC_CAT_IDS.filter((id) => activeZ.tptcIds.has(id));
        if (activeLucCat.length > 0) res.majorSupportingMatches.push(`SUPPORTING_LUC_CAT:${activeLucCat.join(',')}`);

        if (activeTargetSat.length > 0 || activeTptcSat.length >= 2 || activeZ.tptcIds.has('hoa_ky')) {
            if (activeTargetSat.length > 0 || activeTptcSat.length >= 2) res.activeBreakers.push('BRK_01_LUC_SAT');
            if (activeZ.tptcIds.has('hoa_ky')) res.activeBreakers.push('BRK_02_HOA_KY');
            res.tailClausesTriggered.push('TAIL_W1_F142_HINH_KY_TU_SAT');
        }
        if (indexed.dayNight === 'UNKNOWN') {
            res.reasonCodes.push('BIRTH_HOUR_DAY_NIGHT_UNKNOWN');
            res.state = 'UNRESOLVED';
            return res;
        }
        if (indexed.dayNight === 'NIGHT') {
            res.activeBreakers.push('BRK_07_NIGHT_BIRTH_MISALIGNMENT');
            res.tailClausesTriggered.push('TAIL_W1_D110_DAY_BIRTH_REQUIRED');
        }
        if (BRIGHTNESS_LEAF_CONTRACT.state === 'NOT_ADOPTED_FOR_FORMATIONS' && indexed.dayNight === 'NIGHT') {
            res.blockingContracts.push('D-1');
            res.reasonCodes.push('D1_DAY_NIGHT_LUMINARIES_GATE');
            res.state = 'UNRESOLVED';
            return res;
        }
        if (activeTargetSat.length > 0 || activeTptcSat.length >= 2 || activeZ.tptcIds.has('hoa_ky')) {
            res.state = 'PHA_CACH_BROKEN';
        } else if (indexed.dayNight !== 'DAY' || activeTptcSat.length === 1) {
            res.state = 'PHA_CACH_CONDITIONAL';
        } else {
            res.state = 'THANH_CACH';
        }
    } else if (key === 'WF12-04' || key === 'WF12-05') {
        const fireStar = key === 'WF12-04' ? 'hoa_tinh' : 'linh_tinh';
        const allowTy = key === 'WF12-05';
        const seatInTuMo = TU_MO_BRANCHES.has(menhZ.b);
        const seatInTy = allowTy && menhZ.b === 1;
        const seatInMao = key === 'WF12-04' && profileId === 'NAM_PHAI_W1' && menhZ.b === 4;
        const hasTham = menhZ.targetIds.has('tham_lang');
        const fireCoResident = menhZ.targetIds.has(fireStar);
        const fireInTamHop = menhZ.tamHopIds.has(fireStar);

        const coreApplies = hasTham && (seatInTuMo || seatInTy || seatInMao) && (
            profileId === 'LUC_BAN_TRIEU' ? fireCoResident : (fireCoResident || fireInTamHop)
        );
        if (!coreApplies) {
            if (hasTham && (seatInTuMo || seatInTy) && !fireCoResident && fireInTamHop && profileId === 'LUC_BAN_TRIEU') {
                res.entryHeadMatched = true;
                res.activeBreakers.push('BRK_01_EXTERNAL_FIRE_WITHOUT_CO_RESIDENCE');
                res.state = 'PHA_CACH_BROKEN';
                res.reasonCodes.push('LUC_BAN_TRIEU_REQUIRES_CO_RESIDENCE');
                return res;
            }
            res.reasonCodes.push('CORE_THAM_FIRE_CONDITION_NOT_MET');
            return res;
        }
        res.entryHeadMatched = true;
        res.majorSupportingMatches.push(`MAJOR_SUPPORTING:${fireStar.toUpperCase()}_THAM`);
        const counterIds = ['kinh_duong', 'da_la', 'dia_khong', 'dia_kiep', 'hoa_ky'];
        const hitCounters = counterIds.filter((id) => menhZ.tptcIds.has(id));
        const hasHinhCounter = profileId === 'VUONG_DINH_CHI' ? menhZ.tptcIds.has('thien_hinh') : menhZ.targetIds.has('thien_hinh');
        if (hitCounters.length > 0 || hasHinhCounter) {
            res.activeBreakers.push('BRK_01_COUNTER_SAT_OR_KY_EXCLUDES_TRANS_02');
            res.tailClausesTriggered.push('TAIL_W1_F105_GIA_DUONG_DA_KIEP_KHONG_BAT_THI');
            res.state = 'PHA_CACH_BROKEN';
            return res;
        }
        if (seatInMao || (seatInTy && profileId === 'VUONG_DINH_CHI')) {
            res.tailClausesTriggered.push('TAIL_SECONDARY_NON_TU_MO_SEAT');
            res.state = 'PHA_CACH_CONDITIONAL';
            return res;
        }
        res.transformations.push('TRANS_02_HOA_LINH_THAM');
        res.state = 'BIEN_CACH';
    } else if (key === 'WF12-06') {
        const cuTyNgo = (menhZ.b === 1 || menhZ.b === 7) && menhZ.targetIds.has('cu_mon');
        if (!cuTyNgo) {
            res.reasonCodes.push('CORE_CU_MON_TY_NGO_NOT_PRESENT');
            return res;
        }
        res.entryHeadMatched = true;
        res.majorSupportingMatches.push('MAJOR_BRANCH:CU_MON_TY_NGO');
        if (tamHoaTptc.length > 0) res.majorSupportingMatches.push(`TU_HOA_CAT:${tamHoaTptc.join(',')}`);

        const isBinhMau = indexed.canIndex === 2 || indexed.canIndex === 4;
        const isTanQuy = indexed.canIndex === 7 || indexed.canIndex === 9;
        if (isBinhMau) {
            res.activeBreakers.push('BRK_07_BINH_MAU_STEM_ADVERSE');
            res.tailClausesTriggered.push('TAIL_W1_E77_BINH_MAU_CHU_KHON');
        }
        if (targetLucSat.length > 0 || tptcLucSat.length >= 2 || menhZ.tptcIds.has('hoa_ky')) {
            if (targetLucSat.length > 0 || tptcLucSat.length >= 2) res.activeBreakers.push('BRK_01_LUC_SAT');
            if (menhZ.tptcIds.has('hoa_ky')) res.activeBreakers.push('BRK_02_HOA_KY');
            res.tailClausesTriggered.push('TAIL_W2_292_SAT_KY_BREAK');
        }
        if (indexed.canIndex === 7 && profileId === 'VUONG_DINH_CHI' && (menhZ.tptcIds.has('thai_duong') || menhZ.tptcIds.has('thien_luong'))) {
            res.blockingContracts.push('D-3');
            res.reasonCodes.push('D3_TAN_HOA_QUYEN_DISPUTED');
            res.state = 'UNRESOLVED';
            return res;
        }
        if (isBinhMau || res.activeBreakers.length > 0 || targetLucSat.length > 0 || tptcLucSat.length >= 2 || menhZ.tptcIds.has('hoa_ky')) {
            res.state = 'PHA_CACH_BROKEN';
        } else if (tamHoaTptc.length === 0) {
            res.tailClausesTriggered.push('MISSING_TAM_HOA_EMERGENCE');
            res.state = 'PHA_CACH_CONDITIONAL';
        } else {
            res.reasonCodes.push(isTanQuy ? 'TAN_QUY_TOP_TIER_MATCH' : 'SECONDARY_STEM_MATCH');
            res.state = 'THANH_CACH';
        }
    } else if (key === 'WF12-07') {
        const hasAllThreeTamHoa = TAM_HOA_IDS.every((id) => menhZ.tptcIds.has(id));
        if (!hasAllThreeTamHoa) {
            res.reasonCodes.push('CORE_TAM_KY_NOT_IN_MENH_TPTC');
            return res;
        }
        res.entryHeadMatched = true;
        res.majorSupportingMatches.push('TU_HOA_TRIAD:KHOA_QUYEN_LOC');
        const tamHopOnly = TAM_HOA_IDS.every((id) => menhZ.tamHopIds.has(id));
        if (!tamHopOnly) res.tailClausesTriggered.push('TAIL_INCLUDES_OPPOSITE_PALACE_WING');

        if (indexed.canIndex === 6 || indexed.canIndex === 7 || indexed.canIndex === 8) {
            res.blockingContracts.push('D-3');
            res.reasonCodes.push('D3_DISPUTED_STEM_TAM_KY');
            if (indexed.canIndex === 8 && profileId === 'VUONG_DINH_CHI') {
                res.reasonCodes.push('VUONG_REJECTS_TA_PHU_HOA_KHOA');
            }
            res.state = 'UNRESOLVED';
            return res;
        }
        if (indexed.canIndex === 4 && profileId === 'VUONG_DINH_CHI') {
            res.blockingContracts.push('D-3');
            res.reasonCodes.push('VUONG_REJECTS_MAU_HUU_BAT_HOA_KHOA');
            res.state = 'UNRESOLVED';
            return res;
        }
        const hoaKhoaBranch = (indexed.starBranches.get('hoa_khoa') ?? [])[0];
        const hoaKhoaPalaceStars = hoaKhoaBranch ? new Set(indexed.byBranch.get(hoaKhoaBranch).stars.map((s) => s.starId)) : new Set();
        const hoaKhoaFallenInKhongKiepDuongDa = ['dia_khong', 'dia_kiep', 'kinh_duong', 'da_la'].some((id) => hoaKhoaPalaceStars.has(id));
        const hasLucSatBreak = targetLucSat.length > 0 || tptcLucSat.length >= 2 || hoaKhoaFallenInKhongKiepDuongDa;
        const hasHoaKyBreak = menhZ.tptcIds.has('hoa_ky');
        if (hasLucSatBreak || hasHoaKyBreak) {
            if (hasLucSatBreak) res.activeBreakers.push('BRK_01_LUC_SAT');
            if (hasHoaKyBreak) res.activeBreakers.push('BRK_02_HOA_KY');
            res.tailClausesTriggered.push('TAIL_W1_F68_KHOA_FALLEN_IN_SAT_OR_KY');
            res.state = 'PHA_CACH_BROKEN';
        } else if (!tamHopOnly && profileId === 'NAM_PHAI_W1') {
            res.state = 'PHA_CACH_CONDITIONAL';
        } else {
            res.state = 'THANH_CACH';
        }
    } else if (key === 'WF12-08') {
        if (!menhZ.targetIds.has('thien_tuong')) {
            res.reasonCodes.push('CORE_THIEN_TUONG_NOT_IN_MENH');
            return res;
        }
        res.entryHeadMatched = true;
        res.majorSupportingMatches.push('MAJOR_HOST:THIEN_TUONG_PERMANENT_FLANK');

        // On Canh stem (canIndex === 6), Ming W1 (quanshu-ming-w1-ai) assigns Hóa Kỵ to Thiên Tướng itself
        // whereas RUNTIME_ENGINE/Vương assign Hóa Kỵ to Thiên Đồng -> fail closed on NAM_PHAI_W1 under D-3.
        if (indexed.canIndex === 6 && profileId === 'NAM_PHAI_W1') {
            res.blockingContracts.push('D-3');
            res.reasonCodes.push('D3_CANH_THIEN_TUONG_HOA_KY_DISPUTED');
            res.state = 'UNRESOLVED';
            return res;
        }

        const hinhKyFlank = (menhZ.m1Ids.has('hoa_ky') && (menhZ.p1Ids.has('thien_hinh') || menhZ.p1Ids.has('kinh_duong')))
            || (menhZ.p1Ids.has('hoa_ky') && (menhZ.m1Ids.has('thien_hinh') || menhZ.m1Ids.has('kinh_duong')));
        // phuRing permanently places Cự Môn at m1 (-1) and Thiên Lương at p1 (+1) relative to Thiên Tướng.
        // Reconciled with formationStatesAndVariants.js & sixty-star-systems-conditional-semantics.json:563,932:
        //   - split-flanking (`flank_split`): m1 carries hoa_loc/loc_ton while p1 carries thien_luong
        //   - +1 co-resident (`flank_adjacent_co_resident`): p1 carries thien_luong alongside hoa_loc/loc_ton (e.g., Nhâm Lương Lộc / Bính Đồng Lộc).
        const taiAmFlank = menhZ.p1Ids.has('thien_luong')
            && (menhZ.m1Ids.has('hoa_loc') || menhZ.m1Ids.has('loc_ton') || menhZ.p1Ids.has('hoa_loc') || menhZ.p1Ids.has('loc_ton'));

        if (hinhKyFlank) {
            res.activeBreakers.push('BRK_02_HINH_KY_GIAP_AN');
            res.tailClausesTriggered.push('TAIL_HINH_KY_FLANKING_THIEN_TUONG');
            res.state = 'PHA_CACH_BROKEN';
        } else if (taiAmFlank) {
            res.majorSupportingMatches.push('TAI_AM_GIAP_AN');
            if (targetLucSat.length > 0 || menhZ.tptcIds.has('hoa_ky')) {
                res.activeBreakers.push('BRK_01_OR_02_TPTC_INTRUSION');
                const irreversibleTargetCollapse = menhZ.targetIds.has('hoa_ky')
                    || targetLucSat.length >= 2
                    || ((menhZ.targetIds.has('dia_khong') || menhZ.targetIds.has('dia_kiep')) && menhZ.tptcIds.has('hoa_ky'));
                if (irreversibleTargetCollapse) {
                    res.state = 'PHA_CACH_BROKEN';
                } else {
                    res.rescues.push('RST_TAI_AM_FLANK_CONTAINMENT');
                    res.state = 'CUU_GIAI_RESTORED';
                }
            } else {
                res.state = 'THANH_CACH';
            }
        } else {
            res.tailClausesTriggered.push('TAIL_NO_COMPLETE_TAI_AM_OR_HINH_KY_FLANK');
            if (targetLucSat.length > 0 || tptcLucSat.length >= 2 || menhZ.tptcIds.has('hoa_ky')) {
                if (targetLucSat.length > 0 || tptcLucSat.length >= 2) res.activeBreakers.push('BRK_01_LUC_SAT');
                if (menhZ.tptcIds.has('hoa_ky')) res.activeBreakers.push('BRK_02_HOA_KY');
                res.state = 'PHA_CACH_BROKEN';
            } else {
                res.state = 'PHA_CACH_CONDITIONAL';
            }
        }
    } else if (key === 'WF12-09') {
        const sunB = (indexed.starBranches.get('thai_duong') ?? [])[0];
        const moonB = (indexed.starBranches.get('thai_am') ?? [])[0];
        const luminaryInAnchorTptc = menhZ.tptcIds.has('thai_duong') || menhZ.tptcIds.has('thai_am');
        const sunFallen = profileId === 'NAM_PHAI_W1' ? SUN_W1_C83_BRANCHES.has(sunB) : PHAN_BOI_SUN_BRANCHES.has(sunB);
        const moonFallen = profileId === 'NAM_PHAI_W1' ? MOON_W1_C83_BRANCHES.has(moonB) : PHAN_BOI_MOON_BRANCHES.has(moonB);
        if (!luminaryInAnchorTptc || !(sunFallen && moonFallen)) {
            res.reasonCodes.push(!luminaryInAnchorTptc ? 'CORE_NHAT_NGUYET_NOT_IN_MENH_TPTC' : 'CORE_NHAT_NGUYET_NOT_IN_PHAN_BOI_ORBIT');
            return res;
        }
        res.entryHeadMatched = true;
        res.majorSupportingMatches.push('LUMINARY_PHAN_BOI_ORBIT');
        if (menhZ.tptcIds.has('cu_mon')) {
            res.majorSupportingMatches.push('CU_MON_TANG_HUY_OVERLAY');
            res.tailClausesTriggered.push('TAIL_W1_C53_NHAT_NGUYET_TANG_HUY');
        }
        res.activeBreakers.push('BRK_06_BRIGHTNESS_COLLAPSE');
        if (tptcLucSat.length === 0 && !menhZ.tptcIds.has('hoa_ky') && tamHoaTptc.length > 0 && lucCatTptc.length > 0) {
            res.tailClausesTriggered.push('TAIL_TRANS_05_W1_G136_CAT_HOA_CONG_CHIEU');
        }
        if (BRIGHTNESS_LEAF_CONTRACT.state === 'NOT_ADOPTED_FOR_FORMATIONS') {
            res.blockingContracts.push('D-1');
            res.reasonCodes.push('D1_BRIGHTNESS_CONTRACT_REQUIRED_FOR_PHAN_BOI');
            res.state = 'UNRESOLVED';
            return res;
        }
        res.state = 'PHA_CACH_BROKEN';
    } else if (key === 'WF12-10') {
        if (!menhZ.targetIds.has('tu_vi')) {
            res.reasonCodes.push('CORE_TU_VI_NOT_IN_MENH');
            return res;
        }
        res.entryHeadMatched = true;
        res.majorSupportingMatches.push('MAJOR_HOST:TU_VI_AT_MENH');
        const hasTuHoaOnTuVi = tamHoaTptc.length > 0 && (
            ['hoa_loc', 'hoa_quyen', 'hoa_khoa'].some((slot) => menhZ.targetIds.has(slot))
        );
        const hasKinhDaTarget = menhZ.targetIds.has('kinh_duong') || menhZ.targetIds.has('da_la');
        const hungStars = ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', 'dia_khong', 'dia_kiep', 'hoa_ky'];
        const hitHung = hungStars.filter((id) => menhZ.targetIds.has(id));
        const hasTaHuuFlank = menhZ.isSplitFlanked('ta_phu', 'huu_bat');
        const hasTaHuuSupport = hasTaHuuBoth || hasTaHuuFlank;
        if (hasTaHuuSupport) res.majorSupportingMatches.push('PHU_BAT_CUNG_CHU');

        const literalW1HungDo = hasTuHoaOnTuVi && hasKinhDaTarget;
        const hungDoTriggered = profileId === 'NAM_PHAI_W1'
            ? (literalW1HungDo || hitHung.length > 0)
            : hitHung.length > 0;

        if (hungDoTriggered) {
            res.activeBreakers.push(
                (literalW1HungDo || hasTuHoaOnTuVi || !hasTaHuuSupport)
                    ? 'BRK_DE_NGO_HUNG_DO'
                    : 'BRK_01_OR_02_HUNG_ON_TU_VI'
            );
            res.tailClausesTriggered.push('TAIL_W1_D40_TUY_HOAC_CAT_NHI_VO_DAO');
            const canContainSingleHung = hasTaHuuSupport
                && hasLoc
                && hitHung.length === 1
                && !menhZ.targetIds.has('dia_khong')
                && !menhZ.targetIds.has('dia_kiep')
                && !menhZ.targetIds.has('hoa_ky');
            if (canContainSingleHung) {
                res.rescues.push('RST_TA_HUU_LOC_CONTAINMENT');
                res.state = 'CUU_GIAI_RESTORED';
            } else {
                res.state = 'PHA_CACH_BROKEN';
            }
        } else if (!hasTaHuuSupport) {
            res.tailClausesTriggered.push('TAIL_CO_QUAN_WITHOUT_TA_HUU');
            res.state = 'PHA_CACH_CONDITIONAL';
        } else {
            res.state = 'THANH_CACH';
        }
    } else if (key === 'WF12-11') {
        if (!hasLoc) {
            res.reasonCodes.push('CORE_LOC_NOT_IN_MENH_TPTC');
            return res;
        }
        res.entryHeadMatched = true;
        res.majorSupportingMatches.push('WEALTH_ANCHOR:LOC_IN_TPTC');
        if (!MARKER_LEAF_CONTRACT.active && menhZ.hasTuanTrietTarget) {
            res.blockingContracts.push('SP-01');
            res.reasonCodes.push('SP01_TUAN_TRIET_ON_LOC_OR_MENH');
            res.state = 'UNRESOLVED';
            return res;
        }
        const kyCoResidesWithLocInTamHop = [menhZ.b, menhZ.p4B, menhZ.m4B].some((br) => {
            const ids = new Set(indexed.byBranch.get(br).stars.map((s) => s.starId));
            return ids.has('hoa_ky') && (ids.has('loc_ton') || ids.has('hoa_loc'));
        });
        const hasKyClash = menhZ.targetIds.has('hoa_ky') || menhZ.oppIds.has('hoa_ky') || kyCoResidesWithLocInTamHop;
        const hasPhaOpp = menhZ.oppIds.has('pha_quan');
        const hasKhong = menhZ.tptcIds.has('dia_khong');
        if (hasKyClash) {
            res.activeBreakers.push('BRK_04_LOC_PHUNG_XUNG_PHA');
            if (hasKhong) res.activeBreakers.push('BRK_05_HOA_KY_NHAP_KHONG');
            if (targetLucSat.length > 0) res.activeBreakers.push('BRK_01_LUC_SAT');
            res.tailClausesTriggered.push('TAIL_W1_C75_CAT_XU_TANG_HUNG');
            res.state = 'PHA_CACH_BROKEN';
        } else if (targetLucSat.length > 0) {
            res.activeBreakers.push('BRK_01_LUC_SAT');
            if (hasPhaOpp) {
                res.activeBreakers.push('BRK_04_PHA_QUAN_OPPOSITE');
                res.tailClausesTriggered.push('TAIL_T1_PHA_QUAN_OPPOSITE_LOC');
            }
            res.state = 'PHA_CACH_BROKEN';
        } else if (hasPhaOpp) {
            res.activeBreakers.push('BRK_04_PHA_QUAN_OPPOSITE');
            res.tailClausesTriggered.push('TAIL_T1_PHA_QUAN_OPPOSITE_LOC');
            if (menhZ.tptcIds.has('thien_phu') && hasTaHuuBoth && menhZ.tptcIds.has('hoa_khoa')) {
                res.rescues.push('RST_PHU_TA_HUU_KHOA_CONTAINMENT');
                res.state = 'CUU_GIAI_RESTORED';
            } else {
                res.state = 'PHA_CACH_CONDITIONAL';
            }
        } else {
            res.state = 'THANH_CACH';
        }
    } else if (key === 'WF12-12') {
        const atMaoDau = menhZ.b === 4 || menhZ.b === 10;
        const hasHaoOpposite = (menhZ.targetIds.has('dai_hao') && menhZ.oppIds.has('tieu_hao'))
            || (menhZ.targetIds.has('tieu_hao') && menhZ.oppIds.has('dai_hao'));
        if (!(atMaoDau && hasHaoOpposite)) {
            res.reasonCodes.push('CORE_SONG_HAO_MAO_DAU_NOT_PRESENT');
            return res;
        }
        res.entryHeadMatched = true;
        res.majorSupportingMatches.push('OPPOSITE_AXIS:DAI_HAO_TIEU_HAO_MAO_DAU');
        res.tailClausesTriggered.push('TAIL_FORCED_LATERAL_KINH_DA_IN_TRIAD_THEOREM');
        if (profileId === 'NAM_PHAI_W1') {
            res.reasonCodes.push('W1_G214_VAN_HAO_DAN_MAO_TEXTUAL_DISPUTE');
        }
        if (targetLucSat.length > 0 || menhZ.tptcIds.has('hoa_ky') || tptcLucSat.length >= 2) {
            if (targetLucSat.length > 0 || tptcLucSat.length >= 2) res.activeBreakers.push('BRK_01_LUC_SAT');
            if (menhZ.tptcIds.has('hoa_ky')) res.activeBreakers.push('BRK_02_HOA_KY');
            res.state = 'PHA_CACH_BROKEN';
        } else {
            res.state = 'THANH_CACH';
        }
    }

    return res;
}

function makeInvalidEvalResult(formationKey, combinationId, reasonCodes, blockingContracts = []) {
    return deepFreeze({
        schema: WAVE12_FORMATIONS_SCHEMA,
        formationKey: formationKey ?? null,
        combinationId: combinationId ?? null,
        definitionDigest: null,
        sourceDigests: [],
        schoolProfile: null,
        state: 'UNRESOLVED',
        entryHeadMatched: false,
        tailClausesTriggered: [],
        majorSupportingMatches: [],
        activeBreakers: [],
        transformations: [],
        rescues: [],
        bothBreakAndRescuePreserved: false,
        crossSchoolComparison: null,
        blockingContracts: uniqueSorted(blockingContracts),
        reasonCodes: uniqueOrdered(reasonCodes),
        ...WAVE12_GOVERNANCE_LOCKS,
    });
}

/**
 * Evaluates one of the 12 Wave-12 formations (`WF12-01`..`WF12-12` or `combo_*`) on a normalized B3 chart.
 * Pure, deterministic, defensive against Proxies/getters/authority-spoofing, and strictly WITHHELD.
 */
export function evaluateWave12Formation(rawChart, rawFormationKey, rawOptions = {}) {
    const hasExtraArgs = arguments.length > 3;
    const def = resolveDefinition(typeof rawFormationKey === 'string' ? rawFormationKey : null);
    if (!def) {
        return makeInvalidEvalResult(null, null, hasExtraArgs ? ['CALLER_AUTHORITY_BYPASS_REJECTED', 'UNKNOWN_WAVE12_FORMATION'] : ['UNKNOWN_WAVE12_FORMATION']);
    }

    const snappedOpts = rawOptions === undefined ? { ok: true, value: {} } : snapshotData(rawOptions, INPUT_SNAPSHOT_LIMITS);
    if (!snappedOpts.ok || !isPlainRecord(snappedOpts.value)) {
        return makeInvalidEvalResult(def.formationKey, def.combinationId, hasExtraArgs ? ['CALLER_AUTHORITY_BYPASS_REJECTED', 'INVALID_OPTIONS'] : ['INVALID_OPTIONS']);
    }
    const opts = snappedOpts.value;
    if (hasExtraArgs || Object.keys(opts).some((k) => !ALLOWED_OPTION_KEYS.has(k))) {
        return makeInvalidEvalResult(def.formationKey, def.combinationId, ['CALLER_AUTHORITY_BYPASS_REJECTED']);
    }
    const schoolProfile = opts.schoolProfile ?? 'TRUNG_CHAU_COMPARATIVE';
    if (typeof schoolProfile !== 'string' || !VALID_PROFILES_AND_COMPARATIVE.has(schoolProfile)) {
        return makeInvalidEvalResult(def.formationKey, def.combinationId, ['UNKNOWN_SCHOOL_PROFILE']);
    }
    const rawTargetAnchor = opts.targetAnchor;
    if (rawTargetAnchor !== undefined) {
        if (typeof rawTargetAnchor !== 'string' || !def.entryHeadScope.anchorScope.includes(rawTargetAnchor)) {
            return makeInvalidEvalResult(def.formationKey, def.combinationId, ['INVALID_TARGET_ANCHOR']);
        }
    }
    const targetAnchor = rawTargetAnchor ?? def.entryHeadScope.anchorScope[0];

    const snappedChart = snapshotData(rawChart, INPUT_SNAPSHOT_LIMITS);
    if (!snappedChart.ok || !isPlainRecord(snappedChart.value)) {
        return makeInvalidEvalResult(def.formationKey, def.combinationId, ['INVALID_CHART_SNAPSHOT']);
    }
    const indexed = validateAndIndexWave12Chart(snappedChart.value);
    if (!indexed.ok) {
        return makeInvalidEvalResult(
            def.formationKey,
            def.combinationId,
            indexed.reasonCodes ?? [indexed.reasonCode],
            indexed.blockingContracts
        );
    }

    const anchorPalace = targetAnchor === 'than'
        ? indexed.thanPalace
        : (targetAnchor === 'quan_loc' ? indexed.quanPalace : indexed.menhPalace);
    if (!anchorPalace) {
        return makeInvalidEvalResult(def.formationKey, def.combinationId, ['TARGET_ANCHOR_PALACE_UNRESOLVED']);
    }

    const menhSystem = identifyPalaceStarSystem(indexed.chart, 'menh');
    const byProfile = {};
    for (const pid of WAVE12_SCHOOL_COMPARISON_PROFILES) {
        byProfile[pid] = evaluateSingleProfile(def, indexed, pid, anchorPalace, rawTargetAnchor ?? null);
    }

    // When rawTargetAnchor is omitted on WF12-03 and Mệnh does not host Thái Dương@Mão while Quan Lộc does,
    // reflect the actual matched secondary anchor (`quan_loc`) in targetAnchor / targetBranchId / targetSystemId.
    let effectiveTargetAnchor = targetAnchor;
    let effectiveAnchorPalace = anchorPalace;
    if (
        rawTargetAnchor === undefined
        && def.formationKey === 'WF12-03'
        && indexed.quanPalace
        && indexed.menhPalace.branchId !== 4
        && indexed.quanPalace.branchId === 4
        && indexed.quanPalace.stars.some((s) => s.starId === 'thai_duong')
        && (schoolProfile === 'TRUNG_CHAU_COMPARATIVE' || byProfile[schoolProfile]?.entryHeadMatched === true)
    ) {
        effectiveTargetAnchor = 'quan_loc';
        effectiveAnchorPalace = indexed.quanPalace;
    }
    const targetSystem = effectiveTargetAnchor === 'menh'
        ? menhSystem
        : identifyPalaceStarSystem(indexed.chart, effectiveAnchorPalace.branchId);

    const profileStates = WAVE12_SCHOOL_COMPARISON_PROFILES.map((pid) => byProfile[pid].state);
    const unanimous = new Set(profileStates).size === 1;

    const chosen = schoolProfile === 'TRUNG_CHAU_COMPARATIVE'
        ? (unanimous
            ? byProfile.VUONG_DINH_CHI
            : {
                schoolProfile: 'TRUNG_CHAU_COMPARATIVE',
                state: 'UNRESOLVED',
                entryHeadMatched: WAVE12_SCHOOL_COMPARISON_PROFILES.some((pid) => byProfile[pid].entryHeadMatched),
                tailClausesTriggered: uniqueOrdered(WAVE12_SCHOOL_COMPARISON_PROFILES.flatMap((pid) => byProfile[pid].tailClausesTriggered)),
                majorSupportingMatches: uniqueOrdered(WAVE12_SCHOOL_COMPARISON_PROFILES.flatMap((pid) => byProfile[pid].majorSupportingMatches)),
                activeBreakers: uniqueOrdered(WAVE12_SCHOOL_COMPARISON_PROFILES.flatMap((pid) => byProfile[pid].activeBreakers)),
                transformations: uniqueOrdered(WAVE12_SCHOOL_COMPARISON_PROFILES.flatMap((pid) => byProfile[pid].transformations)),
                rescues: uniqueOrdered(WAVE12_SCHOOL_COMPARISON_PROFILES.flatMap((pid) => byProfile[pid].rescues)),
                blockingContracts: uniqueSorted(WAVE12_SCHOOL_COMPARISON_PROFILES.flatMap((pid) => byProfile[pid].blockingContracts)),
                reasonCodes: uniqueOrdered([
                    'CROSS_SCHOOL_DISAGREEMENT_PRESERVED',
                    ...WAVE12_SCHOOL_COMPARISON_PROFILES.flatMap((pid) => byProfile[pid].reasonCodes),
                ]),
            })
        : byProfile[schoolProfile];

    return deepFreeze({
        schema: WAVE12_FORMATIONS_SCHEMA,
        formationKey: def.formationKey,
        combinationId: def.combinationId,
        name: def.name,
        definitionDigest: def.definitionDigest,
        sourceDigests: def.sourceDigests,
        schoolProfile,
        targetAnchor: effectiveTargetAnchor,
        targetBranchId: effectiveAnchorPalace.branchId,
        targetSystemId: targetSystem?.systemId ?? null,
        menhBranchId: indexed.menhPalace.branchId,
        menhSystemId: menhSystem?.systemId ?? null,
        state: chosen.state,
        entryHeadMatched: chosen.entryHeadMatched,
        tailClausesTriggered: chosen.tailClausesTriggered,
        majorSupportingMatches: chosen.majorSupportingMatches,
        activeBreakers: chosen.activeBreakers,
        transformations: chosen.transformations,
        rescues: chosen.rescues,
        bothBreakAndRescuePreserved: chosen.activeBreakers.length > 0 && chosen.rescues.length > 0,
        crossSchoolComparison: {
            unanimous,
            winnerSelected: null,
            byProfile: {
                NAM_PHAI_W1: byProfile.NAM_PHAI_W1.state,
                LUC_BAN_TRIEU: byProfile.LUC_BAN_TRIEU.state,
                VUONG_DINH_CHI: byProfile.VUONG_DINH_CHI.state,
            },
            detailsByProfile: byProfile,
            crossSchoolDivergences: def.crossSchoolDivergences,
        },
        geometricCheck: {
            invariantId: def.geometricReachabilityInvariant.invariantId,
            reachableOrbitCellsOver144: def.geometricReachabilityInvariant.reachableOrbitCellsOver144,
        },
        blockingContracts: uniqueSorted(chosen.blockingContracts),
        reasonCodes: uniqueOrdered(chosen.reasonCodes),
        ...WAVE12_GOVERNANCE_LOCKS,
    });
}

/**
 * Evaluates all 12 Wave-12 formations on a normalized B3 chart and summarizes counts by state.
 */
export function evaluateAllWave12Formations(rawChart, rawOptions = {}) {
    if (arguments.length > 2) {
        return deepFreeze({
            schema: 'b3.private.trung-chau-wave12-batch/1',
            ok: false,
            reasonCodes: ['CALLER_AUTHORITY_BYPASS_REJECTED'],
            results: [],
            byFormationKey: {},
            countsByState: {},
            ...WAVE12_GOVERNANCE_LOCKS,
        });
    }
    const countsByState = Object.fromEntries(WAVE12_FORMATION_STATES.map((s) => [s, 0]));
    const results = [];
    const byFormationKey = {};

    for (const key of WAVE12_FORMATION_IDS) {
        const res = evaluateWave12Formation(rawChart, key, rawOptions);
        results.push(res);
        byFormationKey[key] = res;
        if (Object.hasOwn(countsByState, res.state)) {
            countsByState[res.state] += 1;
        }
    }

    const batchOk = results.every(
        (r) =>
            !r.reasonCodes.includes('INVALID_CHART_STRUCTURE')
            && !r.reasonCodes.includes('INVALID_CHART_SNAPSHOT')
            && !r.reasonCodes.includes('CALLER_AUTHORITY_BYPASS_REJECTED')
            && !r.reasonCodes.includes('CALENDAR_CERTAINTY_NOT_COMPUTED')
            && !r.reasonCodes.includes('LUNAR_YEAR_BOUNDARY_UNCERTAIN')
            && !r.reasonCodes.includes('NOT_EVALUABLE_CALENDAR')
    );

    return deepFreeze({
        schema: 'b3.private.trung-chau-wave12-batch/1',
        ok: batchOk,
        ...(!batchOk
            ? {
                reasonCode: results[0]?.reasonCodes?.[0] ?? null,
                reasonCodes: results[0]?.reasonCodes ?? [],
            }
            : {}),
        totalEvaluated: results.length,
        countsByState,
        results,
        byFormationKey,
        ...WAVE12_GOVERNANCE_LOCKS,
    });
}
