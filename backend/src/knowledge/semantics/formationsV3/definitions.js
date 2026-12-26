// Source-scoped formation definitions. Data only: no meaning, polarity, grade evaluation or approval lives here.
// A formation `name` is a label, never a lookup key. Conventions start UNAPPROVED; approvals are data in pinned files only.
import { createHash } from 'node:crypto';
import { types } from 'node:util';
import { getStarById } from '../../../engine/starCatalog.js';
import { normalizeChi } from '../../../engine/starNames.js';
import { DIA_CHI, THIEN_CAN } from '../../../engine/constants.js';
import { FUNCTION_ID_BY_CHART_LABEL } from '../../../engine/palaceCatalog.js';
import { formulaByName } from '../../../data/formulaV1.mjs';
import { ZONES, TREE_LIMITS } from './leaves.js';

const deepFreeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(deepFreeze); Object.freeze(x); } return x; };

const FUNCTION_IDS = new Set([...Object.values(FUNCTION_ID_BY_CHART_LABEL), 'than']);
// capture_bound: pinned to a repository research capture (digest of an excerpt) without an accepted review; never COMPLETE.
const USAGES = ['source_bound', 'capture_bound', 'unsourced_peer', 'synthetic_test_fixture'];
const DISPOSITIONS = ['ENCODED', 'QUALIFIER', 'NON_GATING'];
// RESEARCH_ENUMERATED: one of several disclosed readings of a source clause the source itself leaves open (never a winner).
const ORIGINS = ['SOURCE_STATED', 'REVIEW_A', 'REVIEW_B', 'FORMULA_V1_GEOMETRY', 'RESEARCH_ENUMERATED', 'SYNTHETIC'];
const RELATIONS = ['UNRESOLVED_SOURCE_DISAGREEMENT', 'GENUINE_CONTRADICTION'];
const FORBIDDEN_KEYS = new Set(['meaning', 'text', 'polarity', 'valence', 'score', 'fortune', 'good', 'bad', 'prose', 'summary', 'advice']);
const CANONICAL_STEMS = new Set(THIEN_CAN.map(s => s.normalize('NFC')));
const TU_HOA_SLOTS = new Set(['hoa_loc', 'hoa_quyen', 'hoa_khoa', 'hoa_ky']);
export const AUDITED_EXTENSION_KEYS = Object.freeze(['EXT-01', 'EXT-04', 'EXT-07', 'EXT-08']);
export const AUDITED_EXT_OPS = Object.freeze(['birth_stem', 'relative_offset_branch', 'tu_hoa_on_star']);
const ALLOWED_LEAF_KEYS = {
    branch: ['op', 'target', 'branches'],
    stars_in_zone: ['op', 'target', 'starIds', 'at', 'quantifier'],
    no_major: ['op', 'target'],
    flank_split: ['op', 'target', 'starIds'],
    flank_any: ['op', 'target', 'starIds'],
    cluster: ['op', 'target', 'starIds', 'at', 'min', 'setRef'],
    star_on_branch: ['op', 'starIds', 'branches'],
    brightness: ['op', 'target', 'starId', 'grade'],
    marker: ['op', 'markers', 'scope', 'target'],
    tu_hoa: ['op', 'starIds', 'target', 'at'],
    birth_stem: ['op', 'stems', 'mode'],
    relative_offset_branch: ['op', 'target', 'starIds', 'offset', 'quantifier'],
    tu_hoa_on_star: ['op', 'huaId', 'sourceStarId', 'target', 'at'],
    undefined_set: ['op', 'label', 'evidenceRef'],
    unresolved: ['op', 'reasonCode', 'evidenceRef'],
    and: ['op', 'items'],
    or: ['op', 'items'],
    not: ['op', 'item']
};

export const FORMATION_CONVENTIONS_V1 = deepFreeze([
    {
        id: 'CONV-HOI-HOP-ZONE', status: 'UNAPPROVED', origin: 'RESEARCH_ENUMERATED', alternatives: ['tam_hop', 'tam_phuong_tu_chinh'],
        evidenceRef: 'docs/knowledge/interpretation-decisions/co-nguyet-dong-luong.json (reviews disagree on binding to modern-108s tam_hop)'
    },
    {
        id: 'CONV-HOP-CHIEU-ZONE', status: 'UNAPPROVED', origin: 'RESEARCH_ENUMERATED', alternatives: ['tam_phuong_tu_chinh', 'aspect', 'opposite'],
        evidenceRef: '19.2.3 "Phụ - Bật hợp chiếu"; decisions/quan-than-khanh-hoi.json star_phu_bat_opposite; formulaV1 quan_than_khanh_hoi uses tam_phuong_tu_chinh (editorial)'
    }
]);

// ---- tree builders (plain data) ----
export const branch = (target, branches) => ({ op: 'branch', target, branches });
export const zone = (target, starIds, at = 'target', quantifier = 'all') => ({ op: 'stars_in_zone', target, starIds, at, quantifier });
export const and = (...items) => ({ op: 'and', items });
export const or = (...items) => ({ op: 'or', items });
export const conv = id => ({ convention: id });

export const EDITION = { sourceId: 'thai-thu-lang-tan-bien', editionId: 'tan-bien-retypeset-277-cover-1956' };
const SEC_19_5 = 'docs/knowledge/reviews/nguyet-lang-thien-mon/span.txt 19.5 "chiết giảm" (qualifier effect needs D-2)';
export const markerQualifier = evidenceRef => ({
    qualifierId: 'Q-19.5', effect: 'DIMINISHES', evidenceRef,
    tree: or({ op: 'marker', markers: ['tuan', 'triet'], scope: 'UNSPECIFIED' },
        { op: 'undefined_set', label: 'Sát tinh', evidenceRef: '19.5 names Sát tinh without a source-bound set' },
        { op: 'undefined_set', label: 'Bại tinh', evidenceRef: '19.5 names Bại tinh without a source-bound set' })
});

const FD_01_CONDITION = () => and(branch('menh', ['Dần', 'Thân']), zone('menh', ['tu_vi', 'thien_phu']));
const palaceFD05 = target => and(
    zone(target, ['tu_vi']),
    { op: 'brightness', target, starId: 'tu_vi', grade: 'sáng sủa' },
    zone(target, ['ta_phu', 'huu_bat'], conv('CONV-HOP-CHIEU-ZONE')),
    zone(target, ['van_xuong', 'van_khuc', 'thien_khoi', 'thien_viet', 'long_tri', 'phuong_cac'], conv('CONV-HOI-HOP-ZONE')));

export const FORMATION_DEFINITIONS_V1 = deepFreeze([
    {
        definitionId: 'FD-01', formationId: 'combo_01', name: 'Tử Phủ Đồng Cung', usage: 'source_bound',
        source: { researchId: 'combo_01', ...EDITION, locator: 'phu-giai/57', spanFile: 'docs/knowledge/passages/tu-phu-dong-cung/span.txt', decisionFile: 'docs/knowledge/decisions/tu-phu-dong-cung.json',
            // Pinned in code: a copy of the files with a tampered span and a matching digest must not be accepted.
            passageDigest: 'f58dc4692312e3b8e17dedf7ce2bc33b540716fdc4c72959d47be3572e80f384',
            literal: ['Tử Phủ đồng cung vô Sát', 'Cung Mệnh an tại Dần, Thân có Tử Phủ tọa thủ đồng cung'] },
        formulaRef: { combination: 'Tử Phủ Đồng Cung', profile: 'tan-bien' },
        readings: [
            { readingId: 'REVIEW_A', origin: 'REVIEW_A', evidenceRef: 'docs/knowledge/interpretation-decisions/tu-phu-dong-cung.json disagreement (verse "vô Sát")',
                condition: FD_01_CONDITION(),
                exclusion: { op: 'undefined_set', label: 'Sát', evidenceRef: 'verse "vô Sát"; set and zone not defined in span' } },
            { readingId: 'REVIEW_B', origin: 'REVIEW_B', evidenceRef: 'docs/knowledge/interpretation-decisions/tu-phu-dong-cung.json disagreement (vô Sát not part of approved sentence)',
                condition: FD_01_CONDITION(), exclusion: null }
        ],
        decisionConditions: {
            branch_dan_than: { disposition: 'ENCODED', ref: 'readings.condition.items[0] branch' }, palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' }, star_tu_phu_same_palace: { disposition: 'ENCODED', ref: 'readings.condition.items[1] stars_in_zone' }
        },
        readingRelation: 'UNRESOLVED_SOURCE_DISAGREEMENT',
        qualifiers: [],
        grades: [],
        anchors: ['menh'],
        unencodedClauses: [
            { text: 'Giáp nhân hưởng phúc chung thân; các tuổi khác', classification: 'OUTCOME', gating: false },
            { text: 'breakingStatus not_implemented in the interpretation decision', classification: 'OUTCOME', gating: false }
        ]
    },
    {
        definitionId: 'FD-02', formationId: 'combo_32', name: 'Mệnh Vô Chính Diệu', usage: 'source_bound',
        source: { researchId: 'combo_32', ...EDITION, locator: 'dai-cuong/31', spanFile: 'docs/knowledge/passages/menh-vo-chinh-dieu/span.txt', decisionFile: 'docs/knowledge/decisions/menh-vo-chinh-dieu.json',
            // Pinned in code: a copy of the files with a tampered span and a matching digest must not be accepted.
            passageDigest: '4263a08821c9956bbfb370bc450dacaaa61cad744effa7124a13a8e611628c0b',
            literal: ['Nếu cung an Mệnh không có Chính diệu, gọi là Mệnh vô Chính diệu'] },
        formulaRef: { combination: 'Mệnh Vô Chính Diệu', profile: 'tan-bien' },
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: 'dai-cuong/31', condition: { op: 'no_major', target: 'menh' }, exclusion: null }],
        decisionConditions: { no_major_star: { disposition: 'ENCODED', ref: 'readings.condition no_major' } },
        readingRelation: null, qualifiers: [], grades: [], anchors: ['menh'], unencodedClauses: []
    },
    {
        definitionId: 'FD-03', formationId: 'combo_36', name: 'Tả Hữu Đồng Cung', usage: 'source_bound',
        source: { researchId: 'combo_36', ...EDITION, locator: 'phu-giai/109', spanFile: 'docs/knowledge/passages/ta-huu-dong-cung/span.txt', decisionFile: 'docs/knowledge/decisions/ta-huu-dong-cung.json',
            // Pinned in code: a copy of the files with a tampered span and a matching digest must not be accepted.
            passageDigest: '7a9bc916e869db67b39a963ffd8e1dc965b3bd4cadbbf3bbec1b6e35ce56ee2b',
            literal: ['Cung Mệnh an tại Sửu, Mùi, có Tả, Hữu tọa thủ đồng cung'] },
        formulaRef: { combination: 'Tả Hữu Đồng Cung', profile: 'tan-bien' },
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: 'phu-giai/109',
            condition: and(branch('menh', ['Sửu', 'Mùi']), zone('menh', ['ta_phu', 'huu_bat']),
                { op: 'undefined_set', label: 'nhiều sao sáng sủa tốt đẹp hội hợp', evidenceRef: 'phu-giai/109 "lại gặp nhiều sao sáng sủa tốt đẹp hội hợp"; decisions/ta-huu-dong-cung.json condition bright (both reviewers); no brightness table or source-bound star set' }),
            exclusion: null }],
        decisionConditions: {
            branch_suu_mui: { disposition: 'ENCODED', ref: 'condition.items[0] branch' }, bright: { disposition: 'ENCODED', ref: 'condition.items[2] undefined_set (gating)' }, palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' },
            star_ta_huu_same_palace: { disposition: 'ENCODED', ref: 'condition.items[1] stars_in_zone' },
            strengthened_by_khoa_quyen_loc: { disposition: 'NON_GATING', ref: 'grades G-FD03-HOI-HOP', justification: 'span marks Khoa, Quyền, Lộc with "nhất là" (especially) inside the bright clause; disclosed as a grade with blockers, never evaluated (open item O-1)' }
        },
        readingRelation: null, qualifiers: [],
        grades: [{ gradeId: 'G-FD03-HOI-HOP', evidenceRef: 'phu-giai/109: "lại gặp nhiều sao sáng sủa tốt đẹp hội hợp, nhất là Khoa, Quyền, Lộc" (open item O-1: gating or grade)',
            status: 'NOT_EVALUATED', blockers: ['BLOCKED_OPERAND:brightness', 'BLOCKED_OPERAND:tu_hoa', 'UNDEFINED_SOURCE_SET'] }],
        anchors: ['menh'], unencodedClauses: []
    },
    {
        definitionId: 'FD-04', formationId: 'combo_09', name: 'Nguyệt Lãng Thiên Môn', usage: 'source_bound',
        source: { researchId: 'combo_09', ...EDITION, locator: '19.2.11+19.5', spanFile: 'docs/knowledge/reviews/nguyet-lang-thien-mon/span.txt', decisionFile: 'docs/knowledge/decisions/nguyet-lang-thien-mon.json',
            // Pinned in code: a copy of the files with a tampered span and a matching digest must not be accepted.
            passageDigest: '950bae3902afe40ca2d65daff0e20bab3fdd0e8fe9667a4804f84d45c276ee3e',
            literal: ['Cung Mệnh hay Quan Lộc an tại Hợi có Nguyệt tọa thủ', 'rất cần phải xa lánh Tuần, Triệt, Sát tinh và Bại tinh'] },
        formulaRef: { combination: 'Nguyệt Lãng Thiên Môn', profile: 'tan-bien' },
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: '19.2.11',
            condition: or(and(branch('menh', ['Hợi']), zone('menh', ['thai_am'])), and(branch('quan_loc', ['Hợi']), zone('quan_loc', ['thai_am']))),
            exclusion: null }],
        decisionConditions: {
            avoid_bai: { disposition: 'QUALIFIER', ref: 'Q-19.5' }, avoid_sat: { disposition: 'QUALIFIER', ref: 'Q-19.5' },
            avoid_tuan: { disposition: 'QUALIFIER', ref: 'Q-19.5' }, avoid_triet: { disposition: 'QUALIFIER', ref: 'Q-19.5' },
            branch_hoi: { disposition: 'ENCODED', ref: 'condition branch' }, palace_menh_or_quan_loc: { disposition: 'ENCODED', ref: 'condition or over menh and quan_loc' }, star_nguyet_toa_thu: { disposition: 'ENCODED', ref: 'condition stars_in_zone thai_am' },
            strengthened_by_khoa_quyen_loc: { disposition: 'NON_GATING', ref: 'unencodedClauses GRADE', justification: '19.5 "rất cần gặp Khoa, Quyền, Lộc" is a degree-of-completeness clause (toàn mỹ), disclosed as an unencoded GRADE clause' }
        },
        readingRelation: null,
        qualifiers: [markerQualifier(SEC_19_5)],
        grades: [], anchors: ['menh', 'quan_loc'],
        unencodedClauses: [{ text: 'Phú cục và Qúy cục rất cần gặp Khoa, Quyền, Lộc hội hợp', classification: 'GRADE', gating: false }]
    },
    {
        definitionId: 'FD-05', formationId: 'combo_59', name: 'Quân Thần Khánh Hội', usage: 'source_bound',
        source: { researchId: 'combo_59', ...EDITION, locator: '19.2.3+19.2.4+19.5', spanFile: 'docs/knowledge/passages/quan-than-khanh-hoi/span.txt', decisionFile: 'docs/knowledge/decisions/quan-than-khanh-hoi.json',
            // Pinned in code: a copy of the files with a tampered span and a matching digest must not be accepted.
            passageDigest: '56f853f9f34d622075312af673416400bc7ce8aace930e6f06980ba66c063996',
            literal: ['Cung Mệnh hay Quan Lộc có Tử sáng sủa tốt đẹp tọa thủ có Phụ - Bật hợp chiếu', 'có thêm đủ bộ Xương, Khúc, Khôi, Việt, Long, Phượng hội hợp'] },
        formulaRef: { combination: 'Quân Thần Khánh Hội', profile: 'tan-bien' },
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: '19.2.3+19.2.4',
            condition: or(palaceFD05('menh'), palaceFD05('quan_loc')), exclusion: null }],
        decisionConditions: {
            avoid_bai: { disposition: 'QUALIFIER', ref: 'Q-19.5' }, avoid_sat: { disposition: 'QUALIFIER', ref: 'Q-19.5' }, avoid_tuan_triet: { disposition: 'QUALIFIER', ref: 'Q-19.5' },
            bright: { disposition: 'ENCODED', ref: 'condition brightness' }, palace_menh_or_quan_loc: { disposition: 'ENCODED', ref: 'condition or over menh and quan_loc' },
            star_phu_bat_opposite: { disposition: 'ENCODED', ref: 'condition stars_in_zone ta_phu huu_bat CONV-HOP-CHIEU-ZONE' }, star_phuong: { disposition: 'ENCODED', ref: 'condition stars_in_zone long_tri phuong_cac CONV-HOI-HOP-ZONE' },
            star_tu_bright_host: { disposition: 'ENCODED', ref: 'condition stars_in_zone tu_vi plus brightness' }, star_xuong_khuc_khoi_viet_long: { disposition: 'ENCODED', ref: 'condition stars_in_zone CONV-HOI-HOP-ZONE' },
            strengthened_by_khoa_quyen_loc: { disposition: 'NON_GATING', ref: 'unencodedClauses GRADE', justification: '19.5 "rất cần gặp Khoa, Quyền, Lộc" is a degree-of-completeness clause, disclosed as an unencoded GRADE clause' }
        },
        readingRelation: null,
        qualifiers: [markerQualifier('19.5 Phụ luận (19.2.4 is not in the exemption list 19.2.9 - 19.2.16 - 19.2.22)')],
        grades: [], anchors: ['menh', 'quan_loc'],
        unencodedClauses: [{ text: 'Phú cục và Qúy cục rất cần gặp Khoa, Quyền, Lộc hội hợp', classification: 'GRADE', gating: false }]
    },
    {
        definitionId: 'FD-06', formationId: 'combo_03', name: 'Cơ Nguyệt Đồng Lương', usage: 'source_bound',
        source: { researchId: 'combo_03', ...EDITION, locator: 'phu-giai/76', spanFile: 'docs/knowledge/passages/co-nguyet-dong-luong/span.txt', decisionFile: 'docs/knowledge/decisions/co-nguyet-dong-luong.json',
            // Pinned in code: a copy of the files with a tampered span and a matching digest must not be accepted.
            passageDigest: '2bec18168b5c9ed8f3f2ce3603711ce298986b39f79266e0123cdb5c1cda2dee',
            literal: ['Cung Mệnh có Cơ, Nguyệt, Đồng Lương hội hợp'] },
        formulaRef: { combination: 'Cơ Nguyệt Đồng Lương', profile: 'modern-108s' },
        readings: [{ readingId: 'R', origin: 'SOURCE_STATED', evidenceRef: 'phu-giai/76',
            condition: zone('menh', ['thien_co', 'thai_am', 'thien_dong', 'thien_luong'], conv('CONV-HOI-HOP-ZONE')), exclusion: null }],
        decisionConditions: { palace_menh: { disposition: 'ENCODED', ref: 'anchors menh' }, star_co_nguyet_dong_luong: { disposition: 'ENCODED', ref: 'condition stars_in_zone CONV-HOI-HOP-ZONE' } },
        limitations: [
            'interpretation-decisions/co-nguyet-dong-luong.json is UNRESOLVED: the two interpretation reviews disagree on binding the sentence to Formula V1 modern-108s tam_hop.',
            'The hội hợp zone alternatives (tam_hop, tam_phuong_tu_chinh) are research-enumerated, not stated by the source span.'
        ],
        readingRelation: null, qualifiers: [], grades: [], anchors: ['menh'], unencodedClauses: []
    },
    {
        definitionId: 'FD-P58', formationId: 'combo_58', name: 'Kình Đà Giáp Mệnh', usage: 'unsourced_peer',
        source: null, researchRef: 'combo_58',
        formulaRef: { combination: 'Kình Đà Giáp Mệnh', profile: 'tan-bien' },
        readings: [{ readingId: 'R', origin: 'FORMULA_V1_GEOMETRY', evidenceRef: 'formulaV1 tan-bien predicate; combo_58 PASSAGE_NOT_LOCATED',
            condition: { op: 'flank_split', target: 'menh', starIds: ['kinh_duong', 'da_la'] }, exclusion: null }],
        readingRelation: null, qualifiers: [], grades: [], anchors: ['menh'], unencodedClauses: []
    }
]);

export const FORMATION_RELATIONS_V1 = deepFreeze([
    {
        relationId: 'FREL-01', left: 'FD-01', right: 'FD-P58', peerEffect: 'LIVE_PEER', relationStatus: 'UNRESOLVED',
        relationClass: 'UNRESOLVED_SOURCE_DISAGREEMENT', scope: 'SAME_ANCHOR',
        evidenceRefs: ['docs/engineering/CONTRADICTION_FRAMEWORK.md §2 row #1', 'docs/knowledge/interpretation-decisions/tu-phu-dong-cung.json']
    }
]);

// ---- validation ----
const err = (path, reason) => ({ path, code: 'DEFINITION_INVALID', reason });
const isStr = x => typeof x === 'string' && x.length > 0;
const conventionMap = conventions => conventions instanceof Map ? conventions
    : new Map((Array.isArray(conventions) ? conventions : Object.values(conventions ?? {})).map(c => [c.id, c]));

export function conventionIdsOf(tree, out = new Set()) {
    if (!tree || typeof tree !== 'object') return out;
    if (tree.at && typeof tree.at === 'object' && tree.at.convention) out.add(tree.at.convention);
    (tree.items ?? []).forEach(item => conventionIdsOf(item, out));
    if (tree.item) conventionIdsOf(tree.item, out);
    return out;
}

function validateTree(tree, path, conventions, state, errors, depth = 1) {
    if (++state.nodes > TREE_LIMITS.nodes) { errors.push(err(path, 'tree node limit')); return; }
    if (depth > TREE_LIMITS.depth) { errors.push(err(path, 'tree depth limit')); return; }
    if (!tree || typeof tree !== 'object' || Array.isArray(tree)) { errors.push(err(path, 'tree node shape')); return; }
    const allowed = ALLOWED_LEAF_KEYS[tree.op];
    if (!allowed) { errors.push(err(`${path}.op`, `unknown op ${String(tree.op)}`)); return; }
    for (const key of Object.keys(tree)) if (!allowed.includes(key)) errors.push(err(`${path}.${key}`, 'unknown key'));
    const target = () => { if (!FUNCTION_IDS.has(tree.target)) errors.push(err(`${path}.target`, 'unknown function target')); };
    const starIds = (ids, min, max = 16) => {
        if (!Array.isArray(ids) || ids.length < min || ids.length > max || ids.some(id => !getStarById(id))) errors.push(err(`${path}.starIds`, 'unknown starId or bad list'));
    };
    switch (tree.op) {
        case 'and': case 'or':
            if (!Array.isArray(tree.items) || tree.items.length < 1 || tree.items.length > 16) { errors.push(err(`${path}.items`, 'items')); return; }
            tree.items.forEach((item, i) => validateTree(item, `${path}.items[${i}]`, conventions, state, errors, depth + 1));
            return;
        case 'not': validateTree(tree.item, `${path}.item`, conventions, state, errors, depth + 1); return;
        case 'branch':
            target();
            if (!Array.isArray(tree.branches) || !tree.branches.length || tree.branches.some(b => !DIA_CHI.slice(1).map(normalizeChi).includes(normalizeChi(b)))) errors.push(err(`${path}.branches`, 'unknown branch'));
            return;
        case 'stars_in_zone':
            target(); starIds(tree.starIds, 1);
            if (typeof tree.at === 'string') { if (!ZONES.includes(tree.at)) errors.push(err(`${path}.at`, 'unknown zone')); }
            else if (!(tree.at && typeof tree.at === 'object' && Object.keys(tree.at).join() === 'convention' && conventions.has(tree.at.convention))) errors.push(err(`${path}.at`, 'unknown convention id'));
            if (!['all', 'any'].includes(tree.quantifier)) errors.push(err(`${path}.quantifier`, 'quantifier'));
            return;
        case 'no_major': target(); return;
        case 'flank_split': target(); starIds(tree.starIds, 2, 2); return;
        case 'flank_any': target(); starIds(tree.starIds, 1); return;
        case 'star_on_branch':
            starIds(tree.starIds, 1);
            if (!Array.isArray(tree.branches) || !tree.branches.length || tree.branches.some(b => !DIA_CHI.slice(1).map(normalizeChi).includes(normalizeChi(b)))) errors.push(err(`${path}.branches`, 'unknown branch'));
            return;
        case 'cluster':
            target(); starIds(tree.starIds, 1);
            if (typeof tree.at === 'string') { if (!ZONES.includes(tree.at)) errors.push(err(`${path}.at`, 'unknown zone')); }
            else if (!(tree.at && typeof tree.at === 'object' && Object.keys(tree.at).join() === 'convention' && conventions.has(tree.at.convention))) errors.push(err(`${path}.at`, 'unknown convention id'));
            if (!Number.isInteger(tree.min) || tree.min < 1 || tree.min > (Array.isArray(tree.starIds) ? tree.starIds.length : 0)) errors.push(err(`${path}.min`, 'min must be 1..starIds.length'));
            if (!isStr(tree.setRef)) errors.push(err(`${path}.setRef`, 'a cluster names the source of its explicit set'));
            return;
        case 'brightness':
            target();
            if (!getStarById(tree.starId)) errors.push(err(`${path}.starId`, 'unknown starId'));
            if (!isStr(tree.grade)) errors.push(err(`${path}.grade`, 'grade'));
            return;
        case 'marker':
            if (!Array.isArray(tree.markers) || !tree.markers.length || tree.markers.some(m => !['tuan', 'triet'].includes(m)) || !isStr(tree.scope)) errors.push(err(`${path}.markers`, 'marker'));
            // A scoped marker names a zone of a function target; an UNSPECIFIED scope has no target and stays blocked.
            else if (tree.scope === 'UNSPECIFIED' ? tree.target !== undefined : !(ZONES.includes(tree.scope) && FUNCTION_IDS.has(tree.target))) errors.push(err(`${path}.scope`, 'marker scope'));
            return;
        case 'tu_hoa':
            // target/at only record where the source seats the Hóa; the operand itself stays blocked (BLOCKED_OPERAND:tu_hoa).
            starIds(tree.starIds, 1);
            if (tree.target !== undefined) target();
            if (tree.at !== undefined && !ZONES.includes(tree.at)) errors.push(err(`${path}.at`, 'unknown zone'));
            return;
        case 'birth_stem': {
            const norm = Array.isArray(tree.stems) ? tree.stems.map(s => (typeof s === 'string' ? s.trim().normalize('NFC') : null)) : [];
            if (!Array.isArray(tree.stems) || tree.stems.length < 1 || tree.stems.length > THIEN_CAN.length
                || norm.some(s => !s || !CANONICAL_STEMS.has(s)) || new Set(norm).size !== norm.length) {
                errors.push(err(`${path}.stems`, 'stems must be unique canonical THIEN_CAN names'));
            }
            if (!['include', 'exclude'].includes(tree.mode)) errors.push(err(`${path}.mode`, 'mode must be include|exclude'));
            return;
        }
        case 'relative_offset_branch':
            target(); starIds(tree.starIds, 1);
            if (!Number.isInteger(tree.offset) || tree.offset < -11 || tree.offset > 11 || tree.offset === 0) {
                errors.push(err(`${path}.offset`, 'offset must be a non-zero integer in -11..11'));
            }
            if (tree.quantifier !== undefined && !['all', 'any'].includes(tree.quantifier)) errors.push(err(`${path}.quantifier`, 'quantifier'));
            return;
        case 'tu_hoa_on_star':
            target();
            if (!TU_HOA_SLOTS.has(tree.huaId)) errors.push(err(`${path}.huaId`, 'unknown huaId'));
            if (tree.sourceStarId !== undefined && tree.sourceStarId !== null && !getStarById(tree.sourceStarId)) errors.push(err(`${path}.sourceStarId`, 'unknown sourceStarId'));
            if (tree.at !== undefined && !ZONES.includes(tree.at)) errors.push(err(`${path}.at`, 'unknown zone'));
            return;
        case 'undefined_set':
            if (!isStr(tree.label) || !isStr(tree.evidenceRef)) errors.push(err(path, 'undefined_set needs label and evidenceRef'));
            return;
        case 'unresolved':
            if (!isStr(tree.reasonCode) || !isStr(tree.evidenceRef)) errors.push(err(path, 'unresolved needs reasonCode and evidenceRef'));
            return;
        default:
    }
}

function scanKeys(value, path, errors, allowText = false) {
    if (Array.isArray(value)) { value.forEach((item, i) => scanKeys(item, `${path}[${i}]`, errors, allowText)); return; }
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
        if (FORBIDDEN_KEYS.has(key) && !(key === 'text' && allowText)) errors.push(err(`${path}.${key}`, 'interpretive key'));
        scanKeys(child, `${path}.${key}`, errors, key === 'unencodedClauses');
    }
}

/** Pure schema check. Returns {valid, errors:[{path, code:'DEFINITION_INVALID', reason}]}. */
export function validateFormationDefinition(def, { conventions = FORMATION_CONVENTIONS_V1 } = {}) {
    const errors = [], known = conventionMap(conventions);
    if (!def || typeof def !== 'object' || Array.isArray(def)) return { valid: false, errors: [err('$', 'definition shape')] };
    scanKeys(def, '$', errors);
    for (const key of ['definitionId', 'formationId', 'name']) if (!isStr(def[key])) errors.push(err(`$.${key}`, 'required string'));
    if (!USAGES.includes(def.usage)) errors.push(err('$.usage', 'usage'));
    if (def.usage === 'source_bound') {
        const s = def.source;
        if (!s || typeof s !== 'object') errors.push(err('$.source', 'source_bound needs source'));
        else {
            for (const key of ['researchId', 'sourceId', 'editionId', 'locator', 'spanFile']) if (!isStr(s[key])) errors.push(err(`$.source.${key}`, 'required string'));
            if (isStr(s.spanFile) && (!/^(docs|backend)\/[A-Za-z0-9_./-]+$/.test(s.spanFile) || s.spanFile.split('/').includes('..'))) errors.push(err('$.source.spanFile', 'path'));
            if (!Array.isArray(s.literal) || s.literal.length === 0 || s.literal.some(l => !isStr(l))) errors.push(err('$.source.literal', 'literal must be non-empty'));
        }
    } else if (def.source != null && (def.usage === 'unsourced_peer' || def.usage === 'capture_bound')) errors.push(err('$.source', `${def.usage} has no source`));
    if (def.usage === 'capture_bound') {
        const c = def.sourceCapture;
        if (!c || !/^(docs|backend)\/[A-Za-z0-9_./-]+$/.test(c.file ?? '') || String(c.file).split('/').includes('..') || !isStr(c.combinationId) || !Number.isInteger(c.passageIndex)
            || !isStr(c.witness) || !isStr(c.locator) || !/^[0-9a-f]{64}$/.test(c.excerptDigest ?? '')) errors.push(err('$.sourceCapture', 'capture_bound needs file, combinationId, passageIndex, witness, locator and excerptDigest'));
        if (!isStr(def.researchRef)) errors.push(err('$.researchRef', 'capture_bound needs researchRef'));
    } else if (def.sourceCapture !== undefined) errors.push(err('$.sourceCapture', 'only capture_bound carries a capture'));
    if (def.variantOf !== undefined || def.conflictHold !== undefined || def.attribution !== undefined) {
        // Conflict variants: one per documented reviewer reading. No conflict decision is data here, so decided is always false.
        if (!isStr(def.variantOf)) errors.push(err('$.variantOf', 'variant_of names the research entry'));
        if (!def.conflictHold || !isStr(def.conflictHold.conflictId) || def.conflictHold.decided !== false || !isStr(def.conflictHold.decisionRef)) errors.push(err('$.conflictHold', 'conflictHold needs conflictId, decisionRef and decided:false'));
        const a = def.attribution;
        if (!a || !['REVIEW_A', 'REVIEW_B'].includes(a.reviewer) || !isStr(a.model) || !isStr(a.reviewRef) || !isStr(a.verdict)) errors.push(err('$.attribution', 'attribution needs reviewer, model, reviewRef and verdict'));
    }
    if (def.usage === 'synthetic_test_fixture' && !(String(def.formationId).startsWith('synthetic_') && String(def.name).startsWith('synthetic_'))) {
        errors.push(err('$.formationId', 'synthetic fixtures must use a synthetic_ formationId and name, never a research or V1 identity'));
    }
    if (def.usage === 'source_bound') {
        const table = def.decisionConditions;
        if (!/^[0-9a-f]{64}$/.test(def.source?.passageDigest ?? '')) errors.push(err('$.source.passageDigest', 'a source-bound definition pins its passage digest'));
        if (!isStr(def.source?.decisionFile) || !/^(docs|backend)\/[A-Za-z0-9_./-]+$/.test(def.source.decisionFile) || def.source.decisionFile.split('/').includes('..')) errors.push(err('$.source.decisionFile', 'decisionFile path'));
        if (!table || typeof table !== 'object' || Array.isArray(table) || !Object.keys(table).length) errors.push(err('$.decisionConditions', 'every decision condition must be accounted for'));
        else for (const [key, row] of Object.entries(table)) {
            if (!isStr(row?.ref) || !DISPOSITIONS.includes(row.disposition) || (row.disposition === 'NON_GATING' && !isStr(row.justification))) errors.push(err(`$.decisionConditions.${key}`, 'ENCODED needs ref; NON_GATING needs ref and justification'));
            else if (row.disposition === 'QUALIFIER' && !(Array.isArray(def.qualifiers) && def.qualifiers.some(q => q?.qualifierId === row.ref))) errors.push(err(`$.decisionConditions.${key}`, 'QUALIFIER must name an existing qualifierId'));
        }
    }
    if (def.limitations !== undefined && !(Array.isArray(def.limitations) && def.limitations.every(isStr))) errors.push(err('$.limitations', 'limitations'));
    for (const key of ['evidenceHolds', 'reviewFlags']) if (def[key] !== undefined && !(Array.isArray(def[key]) && def[key].length > 0 && def[key].every(isStr))) errors.push(err(`$.${key}`, 'non-empty string list'));
    if (def.usage === 'unsourced_peer' && !isStr(def.researchRef)) errors.push(err('$.researchRef', 'unsourced_peer needs researchRef'));
    if (def.formulaRef != null) {
        if (!isStr(def.formulaRef.combination) || !isStr(def.formulaRef.profile)) errors.push(err('$.formulaRef', 'formulaRef shape'));
        else if (def.usage !== 'synthetic_test_fixture' && !formulaByName(def.formulaRef.combination)) errors.push(err('$.formulaRef', 'unknown formula'));
    }
    if (!Array.isArray(def.readings) || def.readings.length < 1 || def.readings.length > 8) errors.push(err('$.readings', 'readings'));
    else {
        const ids = new Set();
        def.readings.forEach((reading, i) => {
            const at = `$.readings[${i}]`;
            if (!isStr(reading?.readingId) || ids.has(reading.readingId)) errors.push(err(`${at}.readingId`, 'unique readingId'));
            ids.add(reading?.readingId);
            if (!ORIGINS.includes(reading?.origin)) errors.push(err(`${at}.origin`, 'origin'));
            if (!isStr(reading?.evidenceRef)) errors.push(err(`${at}.evidenceRef`, 'evidenceRef'));
            validateTree(reading?.condition, `${at}.condition`, known, { nodes: 0 }, errors);
            if (reading?.exclusion != null) validateTree(reading.exclusion, `${at}.exclusion`, known, { nodes: 0 }, errors);
        });
        if (def.readings.length > 1 && !RELATIONS.includes(def.readingRelation)) errors.push(err('$.readingRelation', 'required when readings > 1'));
        if (def.readings.length === 1 && def.readingRelation != null) errors.push(err('$.readingRelation', 'single reading has no relation'));
    }
    if (def.readingRelation === 'GENUINE_CONTRADICTION' && def.usage !== 'synthetic_test_fixture') errors.push(err('$.readingRelation', 'GENUINE_CONTRADICTION has no owner declaration'));
    for (const [i, q] of (Array.isArray(def.qualifiers) ? def.qualifiers : []).entries()) {
        if (!isStr(q?.qualifierId) || q.effect !== 'DIMINISHES' || !isStr(q.evidenceRef)) errors.push(err(`$.qualifiers[${i}]`, 'qualifier'));
        validateTree(q?.tree, `$.qualifiers[${i}].tree`, known, { nodes: 0 }, errors);
    }
    if (!Array.isArray(def.qualifiers)) errors.push(err('$.qualifiers', 'array'));
    if (!Array.isArray(def.grades) || def.grades.some(g => !isStr(g?.gradeId) || g.status !== 'NOT_EVALUATED' || !Array.isArray(g.blockers))) errors.push(err('$.grades', 'grades are disclosed, never evaluated'));
    if (!Array.isArray(def.anchors) || !def.anchors.length || def.anchors.some(a => !FUNCTION_IDS.has(a))) errors.push(err('$.anchors', 'anchors'));
    if (!Array.isArray(def.unencodedClauses) || def.unencodedClauses.some(c => !isStr(c?.text) || !['GRADE', 'OUTCOME'].includes(c.classification) || c.gating !== false)) errors.push(err('$.unencodedClauses', 'unencoded clauses are non-gating'));
    return { valid: errors.length === 0, errors };
}

export function validateFormationConvention(convention) {
    const ok = convention && isStr(convention.id) && ['UNAPPROVED', 'APPROVED'].includes(convention.status)
        && Array.isArray(convention.alternatives) && convention.alternatives.length >= 2 && convention.alternatives.every(a => ZONES.includes(a))
        && (convention.status === 'UNAPPROVED' || convention.alternatives.includes(convention.approved));
    return { valid: Boolean(ok), errors: ok ? [] : [err('$', 'convention shape')] };
}

export function validateFormationRelation(relation, definitionIds = new Set()) {
    const errors = [], bad = (path, code) => errors.push({ path, code });
    if (!relation || !isStr(relation.relationId)) return { valid: false, errors: [{ path: '$', code: 'RELATION_INVALID' }] };
    if (!definitionIds.has(relation.left) || !definitionIds.has(relation.right) || relation.left === relation.right) bad('$.left', 'RELATION_INVALID');
    if (!['LIVE_PEER', 'SHOWN_TOGETHER', 'NONE'].includes(relation.peerEffect)) bad('$.peerEffect', 'RELATION_INVALID');
    if (!['SAME_ANCHOR', 'CROSS_PALACE'].includes(relation.scope)) bad('$.scope', 'RELATION_INVALID');
    if (relation.scope === 'CROSS_PALACE') {
        if (!Array.isArray(relation.evidenceRefs) || !relation.evidenceRefs.length || relation.evidenceRefs.some(r => !isStr(r))) bad('$.evidenceRefs', 'RELATION_EVIDENCE_REQUIRED');
        if (!FUNCTION_IDS.has(relation.anchorPair?.left) || !FUNCTION_IDS.has(relation.anchorPair?.right)) bad('$.anchorPair', 'RELATION_INVALID');
    }
    return { valid: errors.length === 0, errors };
}

const canonicalJsonValue = (v) => (Array.isArray(v)
    ? v.map(canonicalJsonValue)
    : (v !== null && typeof v === 'object'
        ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canonicalJsonValue(v[k])]))
        : v));

const CANONICAL_DIGEST_FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const CANONICAL_DIGEST_MAX_DEPTH = 32;
const CANONICAL_DIGEST_MAX_NODES = 4096;

function hasProxyOrAccessorDeep(v, seen = new WeakSet(), depth = 0, budget = { count: 0 }) {
    if (v === null || v === undefined) return false;
    const t = typeof v;
    if (t === 'function' || t === 'bigint' || t === 'symbol') return true;
    if (t !== 'object') return false;
    if (types.isProxy(v)) return true;
    if (depth > CANONICAL_DIGEST_MAX_DEPTH || ++budget.count > CANONICAL_DIGEST_MAX_NODES) return true;
    if (seen.has(v)) return true;
    seen.add(v);
    try {
        const isArr = Array.isArray(v);
        const proto = Object.getPrototypeOf(v);
        if (isArr ? proto !== Array.prototype : (proto !== Object.prototype && proto !== null)) return true;
        if (Object.getOwnPropertySymbols(v).length > 0) return true;
        const keys = Object.getOwnPropertyNames(v);
        if (isArr) {
            if (v.length > CANONICAL_DIGEST_MAX_NODES || keys.length !== v.length + 1) return true;
            for (let i = 0; i < v.length; i += 1) {
                if (keys[i] !== String(i)) return true;
            }
            if (keys[v.length] !== 'length') return true;
        }
        for (const k of keys) {
            if (CANONICAL_DIGEST_FORBIDDEN_KEYS.has(k)) return true;
            const desc = Object.getOwnPropertyDescriptor(v, k);
            if (!desc || desc.get !== undefined || desc.set !== undefined) return true;
            if (hasProxyOrAccessorDeep(desc.value, seen, depth + 1, budget)) return true;
        }
        return false;
    } catch {
        return true;
    } finally {
        seen.delete(v);
    }
}

export const definitionDigestV1 = (def) => createHash('sha256')
    .update(JSON.stringify(canonicalJsonValue(def)), 'utf8')
    .digest('hex');

/**
 * Canonical formation definition digest (D2P-2 / Phase 6A WS7 + SEC-F05):
 * computes SHA-256 over recursively key-sorted JSON after excluding any self-embedded
 * `definitionDigestV1` property (such as on `W3-GATED-09-DINGPIN-08`), failing closed (`null`)
 * on Proxy, accessor, function, non-plain prototype, symbol/proto-key, cyclic, or oversized inputs
 * without invoking traps.
 */
export const canonicalDefDigest = (def) => {
    if (!def || typeof def !== 'object' || types.isProxy(def) || Array.isArray(def) || hasProxyOrAccessorDeep(def)) return null;
    if (Object.hasOwn(def, 'definitionDigestV1')) {
        const core = Object.create(null);
        for (const k of Object.keys(def)) {
            if (k !== 'definitionDigestV1') core[k] = def[k];
        }
        return definitionDigestV1(core);
    }
    return definitionDigestV1(def);
};
