// Tật Ách (疾厄宮) g1 (Workstream A / Agent 1): the Thiên Đồng × Cự Môn pair clause of the Thiên Đồng entry J2:669, gated on MDC-D3/1#L-10
// (bare 忌 = natal 化忌, agreement table only; recorded in docs/planning/adoption/v2/M3-D3.ai-delegated.v2.json at the AUTHORITY_V2 base).
// AI domain research by Claude (claude-opus-5-5), re-checked by hand against the exact characters of J2:663-686; not a human, expert or
// owner decision; not a review; not a release; never a medical prediction. New, immutable packet; the d2 packet ../v3-p2-tat-ach-units-d2
// is the model (same arms) and is never edited. No brightness leaf.
//
// J2:669 天同入廟災少，巨門同心氣疾，太陰同加羊火血氣疾，天梁同加四殺心氣疾。
//  - Pair clause 巨門同心氣疾 (UNFAVOURABLE): with Cự Môn, ailments of heart and qi (心氣疾). Thiên Đồng and Cự Môn share a palace only at
//    Sửu or Mùi. No tail follows it in the host entry (the next limbs belong to the Thái Âm and Thiên Lương pairs).
//  - The opening 天同入廟災少 is grade-keyed and favourable; read as not reaching a pair the entry names (SCOPE-1, D-8a; alternative
//    disclosed). On the book's own table (w2-iztro-juan2) Thiên Đồng is 不得地 at Sửu / Mùi, so even the wider reading could not meet 入廟
//    there (brightness is not evaluated by this unit).
// J2:674 (co-host Cự Môn entry) 巨門少年膿血之厄，太陽同有頭瘋疽，天同同下部主有瘋癥，加羊火酒免之疾，加忌有耳目之憂。
//  - The co-host entry reads the same pair with another ailment (天同同下部主有瘋癥, lower-body 瘋 ailment): not contradictory (both adverse),
//    never netted; disclosed by direction. The tail 加羊火酒免之疾 directly follows that pair limb (binds the pair under both EX-1 readings)
//    and intensifies: Kình Dương / Hỏa Tinh are UNRESOLVED through the open CO-1 arm. The end tail 加忌有耳目之憂 follows it: under L-10 a
//    star in Tật Ách carrying natal Hóa Kỵ (agreement table only; disputed 庚 Kỵ, which names Thiên Đồng in one table, UNRESOLVED) adds the
//    ear/eye reading the unit does not encode: UNRESOLVED, withheld, never served weakened.
// J2:664 (section method) is a reading order under R-P2-3, not encoded. CO-1 lines J2:678-685 as in the d2 packet.
import { m, clean, trees, SAT6 } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'tat_ach';
const { sp, or, and, unresolved } = trees(PALACE);
export const SUPPORT = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
const W = ['CO-1'], TH = ['SCH.TU_HOA'];
export const BLOCKERS = ['MDC-D3/1#L-10'];
// Every natal Hóa Kỵ carrier of any registered table (as in ../v3-p2-tat-ach-units-d2/units.src.mjs). Listing never chooses a table.
export const JI_CARRIERS = ['cu_mon', 'liem_trinh', 'tham_lang', 'thai_am', 'thai_duong', 'thien_co', 'thien_dong', 'thien_tuong', 'van_khuc', 'van_xuong', 'vu_khuc'];
const ky = s => m({ op: 'tu_hoa', target: PALACE, star: s, hoa: 'hoa_ky' }, 'SCHOOL_RULE', [], TH);
const armOpen = () => and([or([...SAT6, ...SUPPORT].map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.READING_OPEN'], W)], 'PROJECT_CONVENTION', ['CO-1'], W);
const kyOr = or([or(JI_CARRIERS.slice(0, 6).map(ky), 'SCHOOL_RULE', [], TH), or(JI_CARRIERS.slice(6).map(ky), 'SCHOOL_RULE', [], TH)], 'SCHOOL_RULE', TH, TH);
const jiArm = and([kyOr, unresolved(['RU.READING_OPEN'], TH)], 'SOURCE_STATED', [], TH);

const HOST = 'thien_dong', COHOST = 'cu_mon';
const condition = and([sp(HOST), m({ op: 'same_palace', target: PALACE, starIds: [HOST, COHOST] })]);
const exclusion = or([armOpen(), jiArm], 'SOURCE_STATED', []);
const ex = clean(exclusion);
const ARM_LINES = [678, 679, 680, 681, 682, 683, 684, 685];

export const UNITS = [{
    id: 'P2:thien_dong:tat_ach:1', host: HOST, cohost: COHOST, palace: PALACE, line: 669, clause: '巨門同心氣疾',
    gloss: 'Thiên Đồng with Cự Môn in Tật Ách: ailments of heart and qi.', valence: 'UNFAVOURABLE', domains: ['HEALTH'], kind: 'CO_HOST_VARIANT',
    condition, exclusion,
    alternatives: [
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star and malefic arms; both readings shown, never netted; the co-host tail 加羊火酒免之疾 would then be shown beside the reading)', path: '$.items[0]', exclusion: ex.items[1] },
        { convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the co-host tails 加羊火酒免之疾 and 加忌有耳目之憂 follow the co-host pair limb 天同同下部主有瘋癥 in that order, so they attach to the pair under both readings; exclusion unchanged, EX-1 not decisive)', path: '$', exclusion: ex },
        { convention: 'SCH.TU_HOA', alternative: 'BARE_JI_AS_DA_LA (minority reading of bare 忌, disclosed; L-10 adopts 化忌)', path: '$.items[1].items[0]',
            exclusion: { op: 'or', items: [ex.items[0], { op: 'and', items: [{ op: 'star_present', target: PALACE, starId: 'da_la' }, { op: 'unresolved', operand: 'formation' }] }] } },
    ],
    arms: [
        { path: '$.items[0]', lines: [674, ...ARM_LINES], rule: 'Co-host tail 加羊火酒免之疾 (J2:674, directly after the co-host pair limb 天同同下部主有瘋癥) intensifies and is not an exclusion; CO-1 lines J2:678-685 live: any of the six malefics or of Văn Xương / Văn Khúc / Tả Phù / Hữu Bật / Lộc Tồn in Tật Ách is UNRESOLVED (withheld, never served weakened, never netted).' },
        { path: '$.items[1]', lines: [674], rule: 'Co-host end tail 加忌有耳目之憂 (J2:674): bare 忌 = natal 化忌 (MDC-D3/1#L-10). A star in Tật Ách carrying natal Hóa Kỵ (agreement table only; disputed 庚 Kỵ, Thiên Đồng / Thiên Tướng by table, UNRESOLVED) adds the ear/eye reading: UNRESOLVED, withheld.' },
    ],
    tailStars: [], branches: [2, 8],
    notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: the host opening 天同入廟災少 is read as not reaching the named pair; alternative disclosed)', 'SCH.BRIGHTNESS (J2:669 入廟, J2:679 陷宮: palace brightness MDC-P2BR/1 not adopted; this unit has no brightness leaf)', 'RU.UNDEFINED_SET (吉星 / 諸吉星, J2:678/679/680/682/684: not defined)', 'RU.READING_OPEN (見, J2:680-682: zone not encoded)', 'SCH.TU_HOA (化忌, J2:674: MDC-D3/1#L-10; disputed 庚 Kỵ stays UNRESOLVED)', 'RU.READING_OPEN (co-host reading 天同同下部主有瘋癥 names another ailment; both adverse, shown attributed by direction, never netted)'],
    notes: 'Pair clause of the Thiên Đồng entry (J2:669). Thiên Đồng and Cự Môn share a palace only at Sửu or Mùi. No tail follows it in the host entry (太陰同加羊火血氣疾 and 天梁同加四殺心氣疾 are the clauses of other pairs). The co-host Cự Môn entry (J2:674) reads the same pair as 天同同下部主有瘋癥 (another ailment, same polarity; disclosed by direction), directly followed by 加羊火酒免之疾 (intensifying; UNRESOLVED through the CO-1 arm) and 加忌有耳目之憂 (L-10 Hóa Kỵ arm, UNRESOLVED). The host opening 天同入廟災少 is grade-keyed, favourable and read as not reaching this pair (SCOPE-1); the book\'s own table grades Thiên Đồng 不得地 at Sửu / Mùi (not evaluated). J2:664 is a reading order (R-P2-3). Health reading at source strength, a traditional symbolic tendency, never a medical prediction or diagnosis.',
}];
export const NOT_AUTHORED = [
    { palace: 'tat_ach', cell: 'tat_ach:thien_dong', line: 669, clause: '天同入廟災少', reason: 'Grade-keyed solo opening: needs MDC-P2BR/1 (not adopted).' },
    { palace: 'tat_ach', cell: 'tat_ach:thien_dong', line: 669, clause: '太陰同加羊火血氣疾', reason: 'Thái Âm pair: the co-host Thái Âm entry J2:672-673 is grade-keyed (廟旺無災 / 陷地災多); needs MDC-P2BR/1.' },
    { palace: 'tat_ach', cell: 'tat_ach:thien_dong', line: 669, clause: '天梁同加四殺心氣疾', reason: 'Conditional on 四殺 with no base reading for the Thiên Lương pair; not in this batch.' },
];
export const WITNESS_PLAN = { 'P2:thien_dong:tat_ach:1': { tailStars: [], openCohosts: [], jiCarriers: JI_CARRIERS } };
