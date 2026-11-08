// Phụ Mẫu (父母宮) batch 2: three solo entry openings, J2:824 (Vũ Khúc), J2:834 (Thất Sát), J2:835 (Phá Quân). AI domain research by
// Claude (claude-opus-5-5); not a human, expert or owner decision; not a release. New immutable packet (batch 1 ../v3-p2-phu-mau-units is
// untouched). Section line J2:818 under owner decision OD-H5-SCOPE-01 (P-D): (b)/(c) is a presentation notice, never a predicate;
// (e) 先有本宮某星主刑克，又加惡殺的以刑克斷之 reaches these adverse entries and only escalates them (惡殺 undefined): disclosed, not encoded.
//
// Filters re-checked against the exact characters (J2:817-846):
//  - J2:824, 834, 835 carry no 陷/廟/旺 grade, no 耗, 忌 or 空亡, no 見 zone and no bare 殺 (七殺 is a host name). J2:834 has 吉星 only inside
//    the Tử Vi pair sub-clause 紫微同加吉星無刑, which governs that pair (SCOPE-1 REPLACE), not the solo seat.
//  - Openings are solo-scoped (SCOPE-1 under D-8a). Pair clauses listed in the entry govern their pairs. Vũ Khúc + Thiên Phủ and
//    Vũ Khúc + Phá Quân have no variant in J2:824: UNRESOLVED.
//  - End tails: J2:824 天相同加羊陀火鈴空劫刑傷 and J2:834 加羊陀火鈴空劫，父母不周全 attach entry-level (EX-1, host gate B3-ADJ-v1-016),
//    alternative PAIR_LEVEL. J2:835 has no malefic tail.
// CO-1 supporting-star lines (J2:836-845), re-read: favourable or mitigating readings that would run against an adverse host reading
//  are UNRESOLVED arms (not netted): J2:836 文昌加吉星入廟無刑 (Văn Xương; 吉星 undefined, grade), J2:839 右弼…加吉星得父母庇蔭 (Hữu Bật),
//  J2:840 祿存無克 (Lộc Tồn), J2:845 魁鉞主父母榮貴 (Thiên Khôi / Thiên Việt); for Phá Quân only (no malefic tail) also J2:841 擎羊…加吉星眾
//  免刑 (Kình Dương) and J2:843 火星…加吉星平和 (Hỏa Tinh). Not arms: J2:837 文曲獨守, J2:838 左輔獨守 (獨守 is not met beside a main
//  star; 838's 加文昌相生無刑 is covered by the Văn Xương arm); J2:842 陀羅, J2:844 鈴星 (adverse, same direction); J2:846 鬥君 (annual).
import { SAT6, trees, clean, m } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'phu_mau';
const { sp, or, and, unresolved } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016', TAIL = ['EX-1', ADJ], S1 = ['SCOPE-1'];
const ARM_BASE = ['van_xuong', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet'];
const armStars = host => host === 'pha_quan' ? [...ARM_BASE, 'kinh_duong', 'hoa_tinh'] : ARM_BASE;
const co1 = host => and([or(armStars(host).map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.UNDEFINED_SET'], W)], 'PROJECT_CONVENTION', ['CO-1']);
const six = () => or(SAT6.map(s => sp(s, TAIL)), 'PROJECT_CONVENTION', TAIL);
const hpo = () => ({ op: 'or', items: [{ op: 'or', items: SAT6.map(s => ({ op: 'star_present', target: PALACE, starId: s })) },
    { op: 'and', items: [{ op: 'or', items: SAT6.map(s => ({ op: 'opposite', target: PALACE, starIds: [s] })) }, { op: 'unresolved', operand: 'formation' }] }] });
const exclusion = (host, tail) => tail ? or([six(), co1(host)]) : co1(host);
const COHOSTS = { vu_khuc: ['thien_phu', 'tham_lang', 'that_sat', 'thien_tuong', 'pha_quan'], that_sat: ['tu_vi', 'vu_khuc', 'liem_trinh'], pha_quan: ['tu_vi', 'vu_khuc', 'liem_trinh'] };
const LISTED = { vu_khuc: ['tham_lang', 'that_sat', 'thien_tuong'], that_sat: ['tu_vi', 'vu_khuc', 'liem_trinh'], pha_quan: ['tu_vi', 'vu_khuc', 'liem_trinh'] };
const openOf = host => COHOSTS[host].filter(s => !LISTED[host].includes(s));
function soloCondition(host) {
    const open = openOf(host);
    if (!open.length) return m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', S1);
    const gate = m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    return or([gate, ...open.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: [host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
function alternatives(host, tail) {
    const ex = clean(exclusion(host, tail));
    const alts = [{ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } }];
    if (tail) alts.push(
        { convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the malefic clause does not reach this opening)', path: '$.items[0]', exclusion: ex.items[1] },
        { convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: { ...ex, items: [hpo(), ex.items[1]] } },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1]', exclusion: ex.items[0] });
    else alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$', exclusion: null });
    return alts;
}
const NOT_COMPUTABLE = ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', 'SCH.BRIGHTNESS (J2:818(b)/(c) significator rule: shown only as the section notice, OD-H5-SCOPE-01 P-D; needs D-1 and a day/night boundary)',
    'RU.UNDEFINED_SET (吉星 J2:836/839/841/843, 惡殺 J2:818(e): no adopted set)'];
const ARM_NOTE = host => `CO-1 supporting-star arms (UNRESOLVED, not netted): J2:836 文昌加吉星入廟無刑; J2:839 右弼…加吉星得父母庇蔭; J2:840 祿存無克; J2:845 魁鉞主父母榮貴${host === 'pha_quan' ? '; J2:841 擎羊…加吉星眾免刑; J2:843 火星…加吉星平和' : ''}. J2:837/838 獨守 not met beside a main star; J2:842/844 adverse, same direction; J2:846 annual.`;
const solo = ({ id, host, line, clause, gloss, tail, tailRule, branches, notes }) => {
    const open = openOf(host);
    const armLines = host === 'pha_quan' ? [836, 839, 840, 841, 843, 845] : [836, 839, 840, 845];
    return { id, host, cohost: null, palace: PALACE, line, clause, gloss, valence: 'UNFAVOURABLE', domains: ['KIN'], kind: 'SOLO_OPENING', condition: soloCondition(host),
        exclusion: exclusion(host, tail), alternatives: alternatives(host, tail), branches, notComputable: NOT_COMPUTABLE,
        arms: [...(tail ? [{ path: '$.items[0]', lines: [line], rule: tailRule }] : []), { path: tail ? '$.items[1]' : '$', lines: armLines, rule: ARM_NOTE(host) }],
        notes: `${notes} Solo-scoped (SCOPE-1 REPLACE): the entry's own pair clauses govern ${LISTED[host].join(', ')}.${open.length ? ` No variant for ${open.join(', ')}: that pair is UNRESOLVED.` : ''} Section line J2:818(b)/(c) is shown as an attributed companion notice (OD-H5-SCOPE-01, P-D); J2:818(e) 先有本宮某星主刑克，又加惡殺的以刑克斷之 reaches this adverse entry (惡殺 undefined) and is disclosed, never encoded.`,
        tailStars: tail ? SAT6 : [] };
};
export const UNITS = [
    solo({ id: 'P2:vu_khuc:phu_mau:1', host: 'vu_khuc', line: 824, clause: '武曲克早，退祖業不刑', gloss: 'Vũ Khúc (alone): early harm to the parents; leaving the ancestral estate, no harm.', tail: true,
        tailRule: 'EX-1 entry end tail 天相同加羊陀火鈴空劫刑傷 (J2:824; read entry-level; host gate B3-ADJ-v1-016).', branches: [5, 11],
        notes: 'Opening of the Vũ Khúc entry; Vũ Khúc is alone among main stars only at Thìn/Tuất. The pair clauses 貪狼同刑克, 七殺同有刑 and 天相同…刑傷 are separate readings.' }),
    solo({ id: 'P2:that_sat:phu_mau:1', host: 'that_sat', line: 834, clause: '七殺克早離祖，六親骨肉孤獨', gloss: 'Thất Sát (alone): early harm, leaves the ancestral home; isolated from the six kin.', tail: true,
        tailRule: 'EX-1 own end tail 加羊陀火鈴空劫，父母不周全 (J2:834; entry-level; host gate B3-ADJ-v1-016).', branches: [1, 3, 5, 7, 9, 11],
        notes: 'Opening of the Thất Sát entry. 武曲同亦刑, 廉貞同刑早 and 紫微同加吉星無刑 are the entry\'s pair clauses.' }),
    solo({ id: 'P2:pha_quan:phu_mau:1', host: 'pha_quan', line: 835, clause: '破軍克早離祖，更名寄養免刑', gloss: 'Phá Quân (alone): early harm, leaves the ancestral home; changing name and being fostered avoids the harm.', tail: false,
        branches: [1, 3, 5, 7, 9, 11],
        notes: 'Opening of the Phá Quân entry; the entry has no malefic tail. 武曲同克早, 廉貞同亦早克 and 紫微同無刑 are the entry\'s pair clauses (the Tử Vi entry J2:819 reads that pair 破軍同早克: a disagreement on another pair, not this unit).' }),
];
export const NOT_AUTHORED = [];
export const SUPPORT = ['van_xuong', 'huu_bat', 'loc_ton', 'thien_khoi', 'thien_viet', 'kinh_duong', 'hoa_tinh'];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { exclusionStars: u.tailStars, openCohosts: openOf(u.host), armStars: armStars(u.host) }]));
