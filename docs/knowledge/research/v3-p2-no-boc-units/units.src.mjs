// Nô Bộc (奴仆宮) batch 1: three pair sub-clauses (J2:713, 719, 723) and one solo entry opening (J2:719). AI domain research by Claude
// (claude-opus-5-5) following the independent shortlist audit (D:\tb\out3, batches 29-32), every filter re-checked by hand against the
// exact characters; not a human, expert or owner decision; not a release. New immutable packet; no earlier packet edited.
//
// Attachment (re-read against J2:712-736):
//  - J2:713 紫微成行得力，旺主生財，加擎羊火鈴陀羅欠力，破軍同先難後有招，天相同得力，加空劫招怨逃走.
//    天相同得力 is a pair sub-clause of the Tử Vi entry (Tử Vi + Thiên Tướng at Thìn/Tuất). 旺主 is verb + object ("makes the master
//    prosper"), not a 旺 brightness grade (same reading as the released 天梁奴多旺主, J2:724). Both malefic clauses 加擎羊火鈴陀羅欠力 and
//    加空劫招怨逃走 attach entry-level (EX-1); together they name the six malefics.
//  - J2:719 天府得力一呼百諾，紫微同助主天家，武曲同奴仆有，加陀羊火鈴空劫多背主，逃走. 天府得力一呼百諾 is the opening (solo, SCOPE-1);
//    紫微同助主天家 is the Tử Vi pair (Dần/Thân). End tail 加陀羊火鈴空劫多背主，逃走 (EX-1). Liêm Trinh can co-host (Thìn/Tuất) with no
//    variant: that pair is UNRESOLVED (SCOPE-1, D-8a).
//  - J2:723 天相末年招得，紫微同多奴多婢，武曲同怨主，廉貞同末年可招加羊陀火鈴空劫欠力逃走. 紫微同多奴多婢 is the Tử Vi pair (Thìn/Tuất).
//    The final 加羊陀火鈴空劫欠力逃走 attaches entry-level (EX-1, wider); the PAIR_LEVEL alternative is recorded.
//  - Co-host entries: Tử Vi (J2:713) has no clause on Thiên Phủ and agrees on Thiên Tướng (天相同得力); its malefic clauses are subsumed.
//    Thiên Tướng (J2:723) agrees on Tử Vi; its tail is subsumed. Thiên Phủ (J2:719) is the host or the co-host; its tail is subsumed.
//    No 陷/廟/旺 grade, 耗, 忌 or 空亡 operand in J2:713, 719 or 723.
//  - CO-1 supporting-star lines J2:727-736: see lib.mjs.
import { SAT6, PALACE, m, sp, or, and, unresolved, clean, withChild, hostPlusOpposite, ARMS, ARM_NOTE, NOT_COMPUTABLE } from './lib.mjs';

const co1 = () => or(ARMS(), 'PROJECT_CONVENTION', ['CO-1']);
const WITHIN = ['EX-1', 'B3-ADJ-v1-016'];
const exclusion = () => or([or(SAT6.map(s => sp(s, WITHIN)), 'PROJECT_CONVENTION', WITHIN), co1()]);
function alternatives(ex0, solo, host) {
    const ex = clean(ex0), alts = [];
    if (solo) alts.push({ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } });
    alts.push({ convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the malefic clauses do not reach this clause)', path: '$.items[0]', exclusion: withChild(ex, 0, null) });
    alts.push({ convention: 'B3-ADJ-v1-016', alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: withChild(ex, 0, hostPlusOpposite(SAT6)) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1]', exclusion: withChild(ex, 1, null) });
    return alts;
}
const COHOSTS = { thien_phu: ['tu_vi', 'vu_khuc', 'liem_trinh'] };
const LISTED = { thien_phu: ['tu_vi', 'vu_khuc'] };
const S1 = ['SCOPE-1'];
function soloCondition(host) {
    const open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    if (!open.length) return m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', S1);
    const gate = m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    return or([gate, ...open.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: [host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
const arms = (line, tail) => [{ path: '$.items[0]', lines: [line], rule: `EX-1 own entry malefic clauses ${tail} (J2:${line}; entry-level; host gate B3-ADJ-v1-016)` },
    { path: '$.items[1]', lines: [728, 729, 730, 731], rule: ARM_NOTE }];
const TAIL = { tu_vi: '加擎羊火鈴陀羅欠力 / 加空劫招怨逃走', thien_phu: '加陀羊火鈴空劫多背主，逃走', thien_tuong: '加羊陀火鈴空劫欠力逃走' };
const pair = ({ id, host, cohost, line, clause, gloss, branches, notes }) => {
    const ex = exclusion();
    return { id, host, cohost, line, clause, gloss, valence: 'FAVOURABLE', domains: ['SERVANTS'], kind: 'CO_HOST_VARIANT',
        condition: and([sp(host), m({ op: 'same_palace', target: PALACE, starIds: [host, cohost] })]), exclusion: ex,
        alternatives: alternatives(ex, false), branches, notComputable: [...NOT_COMPUTABLE], arms: arms(line, TAIL[host]), notes };
};
const solo = ({ id, host, line, clause, gloss, valence, branches, notes }) => {
    const ex = exclusion(), open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    return { id, host, cohost: null, line, clause, gloss, valence, domains: ['SERVANTS'], kind: 'SOLO_OPENING', condition: soloCondition(host), exclusion: ex,
        alternatives: alternatives(ex, true, host), branches, notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE],
        arms: arms(line, TAIL[host]),
        notes: `${notes} Solo-scoped (SCOPE-1 REPLACE): the entry's own pair clauses govern ${LISTED[host].join(', ')}.${open.length ? ` No variant for ${open.join(', ')}: that pair is UNRESOLVED.` : ''}` };
};
export const UNITS = [
    pair({ id: 'P2:tu_vi:no_boc:1', host: 'tu_vi', cohost: 'thien_tuong', line: 713, clause: '天相同得力', gloss: 'With Thiên Tướng: servants and subordinates give real help.', branches: [5, 11],
        notes: 'Pair sub-clause of the Tử Vi entry. The Thiên Tướng entry reads the same pair as 紫微同多奴多婢 (J2:723, agreeing; a separate unit): never netted. 旺主 in the opening is verb + object, not a grade.' }),
    solo({ id: 'P2:thien_phu:no_boc:1', host: 'thien_phu', line: 719, clause: '天府得力一呼百諾', gloss: 'Thiên Phủ (alone): servants give real help; one call brings a hundred answers.', valence: 'FAVOURABLE', branches: [2, 4, 6, 8, 10, 12],
        notes: 'Opening of the Thiên Phủ entry. The end tail 加陀羊火鈴空劫多背主，逃走 attaches entry-level (EX-1). Thiên Phủ is alone among main stars at Sửu, Mão, Tỵ, Mùi, Dậu, Hợi.' }),
    pair({ id: 'P2:thien_phu:no_boc:2', host: 'thien_phu', cohost: 'tu_vi', line: 719, clause: '紫微同助主天家', gloss: 'With Tử Vi: servants assist the master and the household.', branches: [3, 9],
        notes: 'Pair sub-clause of the Thiên Phủ entry. The Tử Vi entry (J2:713) has no clause on Thiên Phủ. 天家 is kept verbatim; the gloss reads it as the master\'s house (disclosed).' }),
    pair({ id: 'P2:thien_tuong:no_boc:1', host: 'thien_tuong', cohost: 'tu_vi', line: 723, clause: '紫微同多奴多婢', gloss: 'With Tử Vi: many male and female servants.', branches: [5, 11],
        notes: 'Pair sub-clause of the Thiên Tướng entry. The Tử Vi entry reads the same pair as 天相同得力 (J2:713, agreeing; a separate unit): never netted. The final 加羊陀火鈴空劫欠力逃走 follows the Liêm Trinh clause and is read entry-level (EX-1).' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { exclusionStars: SAT6, openCohosts: u.cohost ? [] : COHOSTS[u.host].filter(s => !LISTED[u.host].includes(s)) }]));
