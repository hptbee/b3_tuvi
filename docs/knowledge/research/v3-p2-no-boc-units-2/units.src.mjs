// Nô Bộc (奴仆宮) batch 2: the Thất Sát solo entry opening (J2:725), the only new Nô Bộc cell whose host entry carries no grade-keyed,
// 耗/忌/空亡, 見-zone or undefined-set operand. AI domain research by Claude (claude-opus-5-5); not a human, expert or owner decision; not a
// release. New immutable packet (batch 1 v3-p2-no-boc-units is untouched); tree helpers and the CO-1 supporting-star arms (J2:727-736)
// are imported from ../v3-p2-no-boc-units/lib.mjs unchanged.
//
// Attachment (re-read against J2:712-736):
//  - J2:725 七殺欺主有剛強之仆，多盜家財，武曲同背主廉貞欠力，加羊陀火鈴空劫全，難招. 七殺欺主有剛強之仆，多盜家財 is the opening (solo,
//    SCOPE-1, D-8a adopted); 武曲同背主 and 廉貞欠力 are the entry's own pair clauses for Vũ Khúc (Mão/Dậu) and Liêm Trinh (Sửu/Mùi), so
//    they govern those pairs (SCOPE-1 REPLACE). Tử Vi can co-host (Tỵ/Hợi) with no variant: that pair is UNRESOLVED. The end tail
//    加羊陀火鈴空劫全，難招 names the six malefics and attaches entry-level (EX-1, host gate B3-ADJ-v1-016).
//  - No 陷/廟/旺 grade, 耗, 忌, 空亡, 見, 吉/貴/四殺 or bare 殺 operand in J2:725 (七殺 is the host star's name).
//  - Not authored (every other uncovered Nô Bộc cell; the host entry or the co-host entry carries a grade clause, D-1):
//    Thiên Cơ J2:714 入廟/陷; Thái Dương J2:715 入廟旺/陷宮; Vũ Khúc J2:716 旺宮; Thiên Đồng J2:717 旺相 (and 若見空劫, 見 zone);
//    Liêm Trinh J2:718 陷地/入廟; Thái Âm J2:720 廟地/陷地; Tham Lang J2:721 陷地; Cự Môn J2:722 入廟; Phá Quân J2:726 入廟/陷宮.
//    Thất Sát's own pair clauses 武曲同背主 / 廉貞欠力 are not authored: their co-host entries open 武曲旺宮 (J2:716) and 廉貞陷地…入廟 (J2:718).
import { SAT6, PALACE, m, sp, or, and, unresolved, clean, withChild, hostPlusOpposite, ARMS, ARM_NOTE, NOT_COMPUTABLE } from '../v3-p2-no-boc-units/lib.mjs';

const co1 = () => or(ARMS(), 'PROJECT_CONVENTION', ['CO-1']);
const WITHIN = ['EX-1', 'B3-ADJ-v1-016'];
const exclusion = () => or([or(SAT6.map(s => sp(s, WITHIN)), 'PROJECT_CONVENTION', WITHIN), co1()]);
function alternatives(ex0, host) {
    const ex = clean(ex0);
    return [
        { convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } },
        { convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the malefic clauses do not reach this clause)', path: '$.items[0]', exclusion: withChild(ex, 0, null) },
        { convention: 'B3-ADJ-v1-016', alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: withChild(ex, 0, hostPlusOpposite(SAT6)) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1]', exclusion: withChild(ex, 1, null) },
    ];
}
const COHOSTS = { that_sat: ['tu_vi', 'vu_khuc', 'liem_trinh'] };
const LISTED = { that_sat: ['vu_khuc', 'liem_trinh'] };
const S1 = ['SCOPE-1'];
function soloCondition(host) {
    const open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    const gate = m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    return or([gate, ...open.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: [host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
const TAIL = '加羊陀火鈴空劫全，難招';
const solo = ({ id, host, line, clause, gloss, valence, branches, notes }) => {
    const ex = exclusion(), open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    return { id, host, cohost: null, line, clause, gloss, valence, domains: ['SERVANTS'], kind: 'SOLO_OPENING', condition: soloCondition(host), exclusion: ex,
        alternatives: alternatives(ex, host), branches, notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE],
        arms: [{ path: '$.items[0]', lines: [line], rule: `EX-1 own entry malefic clause ${TAIL} (J2:${line}; entry-level; host gate B3-ADJ-v1-016)` },
            { path: '$.items[1]', lines: [728, 729, 730, 731], rule: ARM_NOTE }],
        notes: `${notes} Solo-scoped (SCOPE-1 REPLACE): the entry's own pair clauses govern ${LISTED[host].join(', ')}. No variant for ${open.join(', ')}: that pair is UNRESOLVED.` };
};
export const UNITS = [
    solo({ id: 'P2:that_sat:no_boc:1', host: 'that_sat', line: 725, clause: '七殺欺主有剛強之仆，多盜家財', gloss: 'Thất Sát (alone): servants who are headstrong and bully the master; much theft of household wealth.', valence: 'UNFAVOURABLE', branches: [1, 3, 5, 7, 9, 11],
        notes: 'Opening of the Thất Sát entry. The end tail 加羊陀火鈴空劫全，難招 (with the malefics, servants are hard to keep at all) attaches entry-level (EX-1): it is a further adverse reading, disclosed, not merged. Thất Sát is alone among main stars at Tý, Dần, Thìn, Ngọ, Thân, Tuất.' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { exclusionStars: SAT6, openCohosts: COHOSTS[u.host].filter(s => !LISTED[u.host].includes(s)) }]));
