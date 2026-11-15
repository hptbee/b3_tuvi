// P3 formation catalog V1: source-scoped definitions added beside FORMATION_DEFINITIONS_V1 (FD-01..FD-06, FD-P58), never
// replacing or re-keying them. Data only: no meaning, polarity, grade, score or prose lives here (validateFormationDefinition
// rejects interpretive keys). Every positive structural result stays capped by evidence (capBySource), conventions start
// UNAPPROVED, and interpretationAllowed is always false: a MATCH never authorises public text (D2-R3).
//
// Scope: the eight AI_ACCEPTED research entries of docs/knowledge/combination-research.json that had no V3 definition
// (combo_06, 18, 19, 25, 27, 28, 33, 54) plus one unsourced geometry peer (combo_57). Each source_bound entry pins the
// passage digest of its span file and accounts for every condition of its accepted decision file.
// CONFLICT (9), UNRESOLVED (1) and PASSAGE_NOT_LOCATED (39) research entries are inventoried in
// docs/engineering/p3-formation-catalog/README.md and are deliberately not encoded as source_bound definitions.
import {
    FORMATION_DEFINITIONS_V1, FORMATION_CONVENTIONS_V1, FORMATION_RELATIONS_V1, EDITION,
    branch, zone, and, or, conv, markerQualifier
} from './definitions.js';

const deepFreeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(deepFreeze); Object.freeze(x); } return x; };

export const FORMATION_CONVENTIONS_CATALOG_V1 = deepFreeze([
    {
        id: 'CONV-CHIEU-ZONE', status: 'UNAPPROVED', origin: 'RESEARCH_ENUMERATED', alternatives: ['aspect', 'opposite'],
        evidenceRef: 'Tân Biên 19.2.5 "chiếu" (unqualified); decisions/phu-tuong-trieu-vien.json names the conditions star_phu_opposite / star_tuong_opposite; formulaV1 phu_tuong_trieu_vien uses tam_hop_partners (formulaComparison CONFLICT)'
    },
    {
        id: 'CONV-LOC-MA-SEAT', status: 'UNAPPROVED', origin: 'RESEARCH_ENUMERATED', alternatives: ['target', 'opposite'],
        evidenceRef: 'Tân Biên phu-giai/42 states Lộc Tồn xung chiếu and "Lộc, Mã gặp nhau" without seating Thiên Mã: with the anchor (target) or with Lộc Tồn across (opposite)'
    }
]);

// Hóa operands record their source seat but stay blocked (BLOCKED_OPERAND:tu_hoa) until a Tứ Hóa contract is adopted.
const hoa = (starId, target, at) => ({ op: 'tu_hoa', starIds: [starId], target, at });
const Q195 = '19.5 Phụ luận "chiết giảm" (qualifier effect needs D-2; 19.2.5, 19.2.12/13 and 19.2.25 are not in the exemption list 19.2.9 - 19.2.16 - 19.2.22)';
const KQL_NON_GATING = { disposition: 'NON_GATING', ref: 'unencodedClauses GRADE', justification: '19.5 "rất cần gặp Khoa, Quyền, Lộc" is a degree-of-completeness clause (toàn mỹ), disclosed as an unencoded GRADE clause' };
const KQL_CLAUSE = { text: 'Phú cục và Qúy cục rất cần gặp Khoa, Quyền, Lộc hội hợp', classification: 'GRADE', gating: false };
const PASSAGE = slug => `docs/knowledge/passages/${slug}/span.txt`;
const DECISION = slug => `docs/knowledge/decisions/${slug}.json`;
const menhOrQuan = build => or(build('menh'), build('quan_loc'));

// Khoa Minh Lộc Ám: Khoa tọa thủ with Lộc nhị hợp, or Lộc tọa thủ with Khoa nhị hợp, at Mệnh or Quan Lộc.
const khoaLoc = locAt => menhOrQuan(P => or(
    and(hoa('hoa_khoa', P, 'target'), locAt(P, 'nhi_hop')),
    and(locAt(P, 'target'), hoa('hoa_khoa', P, 'nhi_hop'))));
// Phủ Tướng Triều Viên: one of Phủ/Tướng bright and seated, the other "chiếu".
const phuTuong = P => or(
    and(zone(P, ['thien_phu']), { op: 'brightness', target: P, starId: 'thien_phu', grade: 'sáng sủa' }, zone(P, ['thien_tuong'], conv('CONV-CHIEU-ZONE'))),
    and(zone(P, ['thien_tuong']), { op: 'brightness', target: P, starId: 'thien_tuong', grade: 'sáng sủa' }, zone(P, ['thien_phu'], conv('CONV-CHIEU-ZONE'))));
const MANY_BAD = { op: 'undefined_set', label: 'nhiều sao xấu xa ác độc', evidenceRef: 'phu-giai/90 names further adverse stars without enumerating them; review-a uncertainty 2' };

export const FORMATION_DEFINITIONS_CATALOG_V1 = deepFreeze([
    {
        definitionId: 'FD-P3-06', formationId: 'combo_06', name: 'Minh Châu Xuất Hải', usage: 'source_bound',
        aliases: ['Nguyệt Sinh Thương Hải'],
        source: { researchId: 'combo_06', ...EDITION, locator: '19.2.12+19.2.13+19.5', spanFile: PASSAGE('minh-chau-xuat-hai'), decisionFile: DECISION('minh-chau-xuat-hai'),
            passageDigest: '80539f3dfae40951f28fbd662d63b2d0966d05a6eb1dcb4b07ad03af25d4c5e2',
            literal: ['Coi Qúy cục 19.2.13', 'Cung Mệnh hay Quan Lộc an tại Tý, có Nguyệt tọa thủ'] },
        formulaRef: { combination: 'Minh Châu Xuất Hải', profile: 'tan-bien' },
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: '19.2.12 refers to 19.2.13',
            condition: menhOrQuan(P => and(branch(P, ['Tý']), zone(P, ['thai_am']))), exclusion: null }],
        decisionConditions: {
            avoid_bai: { disposition: 'QUALIFIER', ref: 'Q-19.5' }, avoid_sat: { disposition: 'QUALIFIER', ref: 'Q-19.5' }, avoid_tuan_triet: { disposition: 'QUALIFIER', ref: 'Q-19.5' },
            branch_ty: { disposition: 'ENCODED', ref: 'condition branch Tý' }, palace_menh_or_quan_loc: { disposition: 'ENCODED', ref: 'condition or over menh and quan_loc' },
            star_nguyet_toa_thu: { disposition: 'ENCODED', ref: 'condition stars_in_zone thai_am' }, strengthened_by_khoa_quyen_loc: KQL_NON_GATING
        },
        limitations: [
            'Identity: 19.2.12 gives Minh Châu Xuất Hải only by cross-reference to 19.2.13 Nguyệt Sinh Thương Hải; the alias is the source cross-reference, not a merge by name.',
            'formulaComparison CONFLICT (both reviewers): the evidence state is CONFLICT, so no positive structural status is possible.'
        ],
        readingRelation: null, qualifiers: [markerQualifier(Q195)], grades: [], anchors: ['menh', 'quan_loc'], unencodedClauses: [KQL_CLAUSE]
    },
    {
        definitionId: 'FD-P3-18', formationId: 'combo_18', name: 'Khoa Minh Lộc Ám', usage: 'source_bound',
        source: { researchId: 'combo_18', ...EDITION, locator: '19.2.25+19.5', spanFile: PASSAGE('khoa-minh-loc-am'), decisionFile: DECISION('khoa-minh-loc-am'),
            passageDigest: '8bf75a720401adf6633278a514636db453d887e51c548459681d48f7b654fd95',
            literal: ['Cung Mệnh hay Quan Lộc có Khoa tọa thủ và có Lộc nhị hợp'] },
        formulaRef: { combination: 'Khoa Minh Lộc Ám', profile: 'tan-bien' },
        readings: [
            { readingId: 'R-LOC-TON', origin: 'RESEARCH_ENUMERATED', evidenceRef: '19.2.25 "Lộc" read as Lộc Tồn', condition: khoaLoc((P, at) => zone(P, ['loc_ton'], at)), exclusion: null },
            { readingId: 'R-HOA-LOC', origin: 'RESEARCH_ENUMERATED', evidenceRef: '19.2.25 "Lộc" read as Hóa Lộc', condition: khoaLoc((P, at) => hoa('hoa_loc', P, at)), exclusion: null }
        ],
        readingRelation: 'UNRESOLVED_SOURCE_DISAGREEMENT',
        decisionConditions: {
            avoid_bai: { disposition: 'QUALIFIER', ref: 'Q-19.5' }, avoid_sat: { disposition: 'QUALIFIER', ref: 'Q-19.5' }, avoid_tuan_triet: { disposition: 'QUALIFIER', ref: 'Q-19.5' },
            palace_menh_or_quan_loc: { disposition: 'ENCODED', ref: 'condition or over menh and quan_loc' },
            star_khoa_host: { disposition: 'ENCODED', ref: 'tu_hoa hoa_khoa at target (blocked operand)' }, star_loc_host: { disposition: 'ENCODED', ref: 'Lộc at target (per reading)' },
            star_loc_nhi_hop: { disposition: 'ENCODED', ref: 'Lộc at nhi_hop (per reading)' }, star_nhi_hop: { disposition: 'ENCODED', ref: 'tu_hoa hoa_khoa at nhi_hop (blocked operand)' },
            strengthened_by_khoa_quyen_loc: KQL_NON_GATING
        },
        limitations: [
            'The span does not say whether "Lộc" is Lộc Tồn or Hóa Lộc; both readings are kept and no winner is chosen.',
            'Hóa Khoa and Hóa Lộc are Tứ Hóa operands, blocked in formation V3; the definition can never reach a positive status today.',
            'rulesV2 disposition remain_disabled (COMBINATION_SOURCE_MATRIX); this definition changes no runtime formula (D2-R9).'
        ],
        qualifiers: [markerQualifier(Q195)], grades: [], anchors: ['menh', 'quan_loc'], unencodedClauses: [KQL_CLAUSE]
    },
    {
        definitionId: 'FD-P3-19', formationId: 'combo_19', name: 'Lộc Mã Giao Trì', usage: 'source_bound',
        source: { researchId: 'combo_19', ...EDITION, locator: 'phu-giai/42', spanFile: PASSAGE('loc-ma-giao-tri'), decisionFile: DECISION('loc-ma-giao-tri'),
            passageDigest: 'b9db6f04daeb0cc649911650b17e991665d7eb7659fb4942b9ea9ecd0c90a044',
            literal: ['Lộc Tồn xung chiếu', 'Lộc, Mã gặp nhau'] },
        formulaRef: { combination: 'Lộc Mã Giao Trì', profile: 'tan-bien-xung' },
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: 'phu-giai/42',
            condition: and(zone('menh', ['loc_ton'], 'opposite'), zone('menh', ['thien_ma'], conv('CONV-LOC-MA-SEAT'))), exclusion: null }],
        decisionConditions: {
            star_loc_ton_opposite: { disposition: 'ENCODED', ref: 'condition stars_in_zone loc_ton opposite' },
            star_ma: { disposition: 'ENCODED', ref: 'condition stars_in_zone thien_ma CONV-LOC-MA-SEAT' }
        },
        limitations: [
            'The span is a fragment that names no palace. The Mệnh anchor follows the Phú giải convention of the section and both reviews; DOES_NOT_APPLY means only that the Mệnh-anchored geometry is absent.',
            'The seat of Thiên Mã is not stated (CONV-LOC-MA-SEAT, UNAPPROVED).'
        ],
        readingRelation: null, qualifiers: [], grades: [], anchors: ['menh'], unencodedClauses: []
    },
    {
        definitionId: 'FD-P3-25', formationId: 'combo_25', name: 'Lộc Phùng Xung Phá', usage: 'source_bound',
        source: { researchId: 'combo_25', ...EDITION, locator: 'phu-giai/107', spanFile: PASSAGE('loc-phung-xung-pha'), decisionFile: DECISION('loc-phung-xung-pha'),
            passageDigest: 'dde88f71670dd942f697c658538818d54dbcd4117057e21bc4f963a94f803690',
            literal: ['Cung Mệnh có Lộc tọa thủ, gặp Phá xung chiếu'] },
        formulaRef: null,
        readings: [
            { readingId: 'R-LOC-TON', origin: 'RESEARCH_ENUMERATED', evidenceRef: 'phu-giai/107 "Lộc" read as Lộc Tồn',
                condition: and(zone('menh', ['loc_ton']), zone('menh', ['pha_quan'], 'opposite')), exclusion: null },
            { readingId: 'R-HOA-LOC', origin: 'RESEARCH_ENUMERATED', evidenceRef: 'phu-giai/107 "Lộc" read as Hóa Lộc',
                condition: and(hoa('hoa_loc', 'menh', 'target'), zone('menh', ['pha_quan'], 'opposite')), exclusion: null }
        ],
        readingRelation: 'UNRESOLVED_SOURCE_DISAGREEMENT',
        decisionConditions: {
            palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' }, star_loc_host: { disposition: 'ENCODED', ref: 'Lộc at target (per reading)' },
            star_pha_opposite: { disposition: 'ENCODED', ref: 'condition stars_in_zone pha_quan opposite' }
        },
        limitations: [
            'formulaV1 loc_phung_xung_pha is DISABLED (STAR_ALIAS_UNRESOLVED) and formulaComparison is CONFLICT: no runtime parity and no positive status.',
            'The span does not say whether "Lộc" is Lộc Tồn or Hóa Lộc; both readings are kept.'
        ],
        qualifiers: [], grades: [], anchors: ['menh'],
        unencodedClauses: [{ text: 'outcome clause (adverse: thiếu thốn tiền tài, lo sinh kế, tai họa) not encoded', classification: 'OUTCOME', gating: false }]
    },
    {
        definitionId: 'FD-P3-27', formationId: 'combo_27', name: 'Cự Hỏa Kình Dương', usage: 'source_bound',
        source: { researchId: 'combo_27', ...EDITION, locator: 'phu-giai/90', spanFile: PASSAGE('cu-hoa-kinh-duong'), decisionFile: DECISION('cu-hoa-kinh-duong'),
            passageDigest: 'de4d59465bb2119539df09a1e64e1e8b788c90dcc67c70b38cc1f309c8aa13ad',
            literal: ['Cung Mệnh có Cự tọa thủ, gặp Hỏa, Kình, Đà hội hợp'] },
        formulaRef: { combination: 'Cự Hỏa Kình Dương', profile: 'tan-bien' },
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: 'phu-giai/90',
            condition: and(zone('menh', ['cu_mon']), zone('menh', ['hoa_tinh', 'kinh_duong', 'da_la'], conv('CONV-HOI-HOP-ZONE')), MANY_BAD), exclusion: null }],
        readingRelation: null,
        decisionConditions: {
            palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' }, star_cu_host: { disposition: 'ENCODED', ref: 'condition stars_in_zone cu_mon target' },
            star_hoa_kinh_da: { disposition: 'ENCODED', ref: 'condition stars_in_zone hoa_tinh/kinh_duong/da_la CONV-HOI-HOP-ZONE' }
        },
        limitations: [
            'Kình Dương and Đà La always sit two branches apart (flanking Lộc Tồn), so they can never both fall in a tam hợp; only the tam phương tứ chính alternative of CONV-HOI-HOP-ZONE can seat all three. The convention is decisive and UNAPPROVED.',
            'The further clause "nhiều sao xấu xa ác độc" is an undefined set and gates the reading (UNDEFINED_SOURCE_SET): never positive today.'
        ],
        qualifiers: [], grades: [], anchors: ['menh'],
        unencodedClauses: [{ text: 'outcome clause (adverse, mortality-type wording) not encoded; never a certain prediction', classification: 'OUTCOME', gating: false }]
    },
    {
        definitionId: 'FD-P3-28', formationId: 'combo_28', name: 'Phiếm Thủy Đào Hoa', usage: 'source_bound',
        source: { researchId: 'combo_28', ...EDITION, locator: 'phu-giai/84', spanFile: PASSAGE('phiem-thuy-dao-hoa'), decisionFile: DECISION('phiem-thuy-dao-hoa'),
            passageDigest: '82b1bb7a381221602ea04155878d91d722117636feba4561f3a31168a3a48d7d',
            literal: ['Cung Mệnh an tại Hợi, Tý có Tham tọa thủ', 'gặp Kình đồng cung, hay gặp Đà đồng cung'] },
        formulaRef: { combination: 'Phiếm Thủy Đào Hoa', profile: 'tan-bien' },
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: 'phu-giai/84',
            condition: and(branch('menh', ['Hợi', 'Tý']), zone('menh', ['tham_lang']), zone('menh', ['kinh_duong', 'da_la'], 'target', 'any')), exclusion: null }],
        decisionConditions: {
            branch_hoi_ty: { disposition: 'ENCODED', ref: 'condition branch Hợi/Tý' }, palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' },
            star_da_same_palace: { disposition: 'ENCODED', ref: 'condition stars_in_zone kinh_duong/da_la target any' },
            star_kinh_same_palace: { disposition: 'ENCODED', ref: 'condition stars_in_zone kinh_duong/da_la target any' },
            star_tham_host: { disposition: 'ENCODED', ref: 'condition stars_in_zone tham_lang target' }
        },
        readingRelation: null, qualifiers: [], grades: [], anchors: ['menh'],
        unencodedClauses: [{ text: 'outcome clause (adverse: tính chơi bời, phiêu bạt) not encoded', classification: 'OUTCOME', gating: false }]
    },
    {
        definitionId: 'FD-P3-33', formationId: 'combo_33', name: 'Ám Lộc', usage: 'source_bound',
        aliases: ['Minh Lộc Ám Lộc', 'Uyên Ương Lộc Hội'],
        source: { researchId: 'combo_33', ...EDITION, locator: 'phu-giai/108', spanFile: PASSAGE('am-loc'), decisionFile: DECISION('am-loc'),
            passageDigest: '36f820279d7749885fea12f70fea6c3db8d6b87da57e66756b2509112eee7917',
            literal: ['có Lộc Tồn tọa thủ, cung nhị hợp có Hóa Lộc tọa thủ'] },
        formulaRef: { combination: 'Ám Lộc', profile: 'tan-bien' },
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: 'phu-giai/108',
            condition: and(
                { op: 'undefined_set', label: 'Cung Mệnh sáng sủa tốt đẹp', evidenceRef: 'phu-giai/108 qualifies the palace, not a star; no source-bound palace-brightness operand exists' },
                or(and(zone('menh', ['loc_ton']), hoa('hoa_loc', 'menh', 'nhi_hop')), and(hoa('hoa_loc', 'menh', 'target'), zone('menh', ['loc_ton'], 'nhi_hop')))),
            exclusion: null }],
        decisionConditions: {
            bright: { disposition: 'ENCODED', ref: 'condition.items[0] undefined_set (gating)' }, palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' },
            star_hoa_loc_host: { disposition: 'ENCODED', ref: 'tu_hoa hoa_loc at target or nhi_hop (blocked operand)' },
            star_loc_ton_host: { disposition: 'ENCODED', ref: 'stars_in_zone loc_ton at target or nhi_hop' },
            star_nhi_hop: { disposition: 'ENCODED', ref: 'nhi_hop zone in both alternatives' }
        },
        limitations: ['Hóa Lộc is a blocked Tứ Hóa operand and the palace-brightness clause is undefined: never positive today. rulesV2 disposition remain_disabled.'],
        readingRelation: null, qualifiers: [], grades: [], anchors: ['menh'],
        unencodedClauses: [{ text: 'outcome clause (favourable: giàu sang, quan chức) not encoded', classification: 'OUTCOME', gating: false }]
    },
    {
        definitionId: 'FD-P3-54', formationId: 'combo_54', name: 'Phủ Tướng Triều Viên', usage: 'source_bound',
        source: { researchId: 'combo_54', ...EDITION, locator: '19.2.5+19.5', spanFile: PASSAGE('phu-tuong-trieu-vien'), decisionFile: DECISION('phu-tuong-trieu-vien'),
            passageDigest: 'e4c1cfdead3bfe5a369a50e9a2fd0c61ffd848670b777b038b834ed4b3e1d297',
            literal: ['có Phủ sáng sủa tốt đẹp tọa thủ và có Tướng chiếu'] },
        formulaRef: { combination: 'Phủ Tướng Triều Viên', profile: 'tan-bien' },
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: '19.2.5', condition: menhOrQuan(phuTuong), exclusion: null }],
        decisionConditions: {
            avoid_bai: { disposition: 'QUALIFIER', ref: 'Q-19.5' }, avoid_sat: { disposition: 'QUALIFIER', ref: 'Q-19.5' }, avoid_tuan_triet: { disposition: 'QUALIFIER', ref: 'Q-19.5' },
            bright: { disposition: 'ENCODED', ref: 'condition brightness leaves (MDC-P2BR/1 not adopted for formations: blocked)' },
            palace_menh_or_quan_loc: { disposition: 'ENCODED', ref: 'condition or over menh and quan_loc' },
            star_phu_bright_host: { disposition: 'ENCODED', ref: 'stars_in_zone thien_phu target plus brightness' },
            star_phu_opposite: { disposition: 'ENCODED', ref: 'stars_in_zone thien_phu CONV-CHIEU-ZONE' },
            star_tuong_bright_host: { disposition: 'ENCODED', ref: 'stars_in_zone thien_tuong target plus brightness' },
            star_tuong_opposite: { disposition: 'ENCODED', ref: 'stars_in_zone thien_tuong CONV-CHIEU-ZONE' },
            strengthened_by_khoa_quyen_loc: KQL_NON_GATING
        },
        limitations: [
            'D2-CX1: formulaComparison CONFLICT, so the evidence state is CONFLICT and no positive structural status is possible.',
            'Geometry note: Thiên Tướng always sits four branches after Thiên Phủ (tam hợp), so "chiếu" read as opposite is unsatisfiable and read as aspect is always satisfied once one star is seated; the convention is decisive and UNAPPROVED.'
        ],
        readingRelation: null, qualifiers: [markerQualifier(Q195)], grades: [], anchors: ['menh', 'quan_loc'], unencodedClauses: [KQL_CLAUSE]
    },
    {
        definitionId: 'FD-P57', formationId: 'combo_57', name: 'Không Kiếp Giáp Mệnh', usage: 'unsourced_peer',
        source: null, researchRef: 'combo_57',
        formulaRef: { combination: 'Không Kiếp Giáp Mệnh', profile: 'tan-bien' },
        readings: [{ readingId: 'R', origin: 'FORMULA_V1_GEOMETRY', evidenceRef: 'formulaV1 tan-bien split_flanks predicate; combo_57 PASSAGE_NOT_LOCATED',
            condition: { op: 'flank_split', target: 'menh', starIds: ['dia_khong', 'dia_kiep'] }, exclusion: null }],
        readingRelation: null, qualifiers: [], grades: [], anchors: ['menh'], unencodedClauses: []
    }
]);

/** Pool the evaluator trusts: the frozen V1 data plus this catalog. Synthetic fixtures are still the only override. */
export const TRUSTED_FORMATION_DEFINITIONS = Object.freeze([...FORMATION_DEFINITIONS_V1, ...FORMATION_DEFINITIONS_CATALOG_V1]);
export const TRUSTED_FORMATION_CONVENTIONS = Object.freeze([...FORMATION_CONVENTIONS_V1, ...FORMATION_CONVENTIONS_CATALOG_V1]);
export const TRUSTED_FORMATION_RELATIONS = FORMATION_RELATIONS_V1;
