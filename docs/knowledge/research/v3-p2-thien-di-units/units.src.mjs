// Thiên Di (遷移宮) batch 1: two Tử Vi pair sub-clauses (J2:688) and two solo entry openings (J2:690, 692). AI domain research by
// Claude (claude-opus-5-5) following the independent shortlist audit (D:\tb\out3, batches 9 and 12), every filter re-checked by hand
// against the exact characters; not a human, expert or owner decision; not a release. New immutable packet; no earlier packet edited.
//
// Attachment (re-read against J2:688-711):
//  - J2:688 紫微同左右出外貴人扶持發福，天府同出入通達，天相同在外發財，破軍同貴人見愛，小人不足，加羊陀火鈴空劫在外不安靜.
//    天府同 / 天相同 are pair sub-clauses of the Tử Vi entry (Tử Vi + Thiên Phủ at Dần/Thân; Tử Vi + Thiên Tướng at Thìn/Tuất). They are
//    read as parallel to 破軍同, not as further limbs of the 左右 qualifier of the opening (disclosed). The end tail 加羊陀火鈴空劫在外不安靜
//    attaches entry-level (EX-1); the PAIR_LEVEL alternative (tail reaches only 破軍同) is computable and recorded.
//  - Co-host Thiên Phủ entry J2:694 has no adverse clause about Tử Vi (同紫微發福 agrees); 廉貞武曲 is another pair. Co-host Thiên Tướng
//    entry J2:698: 紫微同吉利 agrees; 廉貞同加羊陀火鈴招是非小人不足 belongs to the Liêm Trinh pair and, read entry-level (PVE, wider), its
//    four malefics are already in the six-malefic exclusion (subsumed). No grade-keyed (陷/廟/旺), 耗, 忌 or 空亡 operand in J2:688/694/698.
//  - J2:690 太陽宜出外發福不耐靜守: opening of the Thái Dương entry, kept whole with its limb 不耐靜守. Entry lists 太陰同 and 巨門 (勞心);
//    Thiên Lương can co-host (Mão/Dậu) with no variant: that pair is UNRESOLVED (SCOPE-1, D-8a). End tail 加羊陀火鈴空劫在外心身不清閑 (EX-1).
//  - J2:692 天同出外遇貴人扶持: opening of the Thiên Đồng entry; the entry lists 巨門, 太陰 and 天梁, every possible co-host, so the solo
//    gate alone applies. End tail 加羊陀火鈴空劫在外少遂誌 (EX-1).
//  - CO-1 supporting-star lines J2:702-710: see lib.mjs (only the J2:706 Lộc Tồn 會 arm is not subsumed).
import { SAT6, PALACE, m, sp, or, and, unresolved, clean, withChild, hostPlusOpposite, ARM_LOC_TON, ARM_NOTE, NOT_COMPUTABLE } from './lib.mjs';

const co1 = () => or([ARM_LOC_TON()], 'PROJECT_CONVENTION', ['CO-1']);
const WITHIN = ['EX-1', 'B3-ADJ-v1-016'];
const exclusion = () => or([or(SAT6.map(s => sp(s, WITHIN)), 'PROJECT_CONVENTION', WITHIN), co1()]);
function alternatives(ex0, solo, host) {
    const ex = clean(ex0), alts = [];
    if (solo) alts.push({ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } });
    alts.push({ convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail does not reach this clause)', path: '$.items[0]', exclusion: withChild(ex, 0, null) });
    alts.push({ convention: 'B3-ADJ-v1-016', alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: withChild(ex, 0, hostPlusOpposite(SAT6)) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1]', exclusion: withChild(ex, 1, null) });
    return alts;
}
const COHOSTS = { thai_duong: ['thai_am', 'cu_mon', 'thien_luong'], thien_dong: ['cu_mon', 'thai_am', 'thien_luong'] };
const LISTED = { thai_duong: ['thai_am', 'cu_mon'], thien_dong: ['cu_mon', 'thai_am', 'thien_luong'] };
const S1 = ['SCOPE-1'];
function soloCondition(host) {
    const open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    if (!open.length) return m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', S1);
    const gate = m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    return or([gate, ...open.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: [host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
const arms = (line, tail) => [{ path: '$.items[0]', lines: [line], rule: `EX-1 own end-of-entry tail ${tail} (J2:${line}; entry-level; host gate B3-ADJ-v1-016)` },
    { path: '$.items[1]', lines: [706], rule: ARM_NOTE }];
const TV_TAIL = '加羊陀火鈴空劫在外不安靜';
const pair = ({ id, cohost, clause, gloss, domains, branches, notes }) => {
    const ex = exclusion();
    return { id, host: 'tu_vi', cohost, line: 688, clause, gloss, valence: 'FAVOURABLE', domains, kind: 'CO_HOST_VARIANT',
        condition: and([sp('tu_vi'), m({ op: 'same_palace', target: PALACE, starIds: ['tu_vi', cohost] })]), exclusion: ex,
        alternatives: alternatives(ex, false), branches, notComputable: [...NOT_COMPUTABLE], arms: arms(688, TV_TAIL), notes };
};
const solo = ({ id, host, line, clause, gloss, valence, tail, branches, notes }) => {
    const ex = exclusion(), open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    return { id, host, cohost: null, line, clause, gloss, valence, domains: ['TRAVEL'], kind: 'SOLO_OPENING', condition: soloCondition(host), exclusion: ex,
        alternatives: alternatives(ex, true, host), branches, notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE],
        arms: arms(line, tail),
        notes: `${notes} Solo-scoped (SCOPE-1 REPLACE): the entry's own pair clauses govern ${LISTED[host].join(', ')}.${open.length ? ` No variant for ${open.join(', ')}: that pair is UNRESOLVED.` : ''}` };
};
export const UNITS = [
    pair({ id: 'P2:tu_vi:thien_di:1', cohost: 'thien_phu', clause: '天府同出入通達', gloss: 'With Thiên Phủ: comings and goings go through smoothly.', domains: ['TRAVEL'], branches: [3, 9],
        notes: 'Pair sub-clause of the Tử Vi entry, read as parallel to 破軍同 (not a further limb of the 左右 qualifier of the opening). The Thiên Phủ entry reads the same pair as 同紫微發福 (J2:694, agreeing; not a unit here): never netted.' }),
    pair({ id: 'P2:tu_vi:thien_di:2', cohost: 'thien_tuong', clause: '天相同在外發財', gloss: 'With Thiên Tướng: wealth is made away from home.', domains: ['TRAVEL', 'WEALTH'], branches: [5, 11],
        notes: 'Pair sub-clause of the Tử Vi entry. The Thiên Tướng entry reads the same pair as 紫微同吉利 (J2:698, agreeing; not a unit here): never netted. Its clause 廉貞同加羊陀火鈴招是非小人不足 concerns the Liêm Trinh pair; read entry-level, its malefics are in the six-malefic exclusion.' }),
    solo({ id: 'P2:thai_duong:thien_di:1', host: 'thai_duong', line: 690, clause: '太陽宜出外發福不耐靜守', gloss: 'Thái Dương (alone): suited to going out, where fortune rises; cannot bear staying still.', valence: 'FAVOURABLE',
        tail: '加羊陀火鈴空劫在外心身不清閑', branches: [1, 5, 6, 7, 11, 12],
        notes: 'Opening of the Thái Dương entry, kept whole with its limb 不耐靜守. The end tail 加羊陀火鈴空劫在外心身不清閑 attaches entry-level (EX-1). Thái Dương is alone among main stars at Tý, Ngọ, Thìn, Tuất, Tỵ, Hợi.' }),
    solo({ id: 'P2:thien_dong:thien_di:1', host: 'thien_dong', line: 692, clause: '天同出外遇貴人扶持', gloss: 'Thiên Đồng (alone): away from home, meets noble people who support.', valence: 'FAVOURABLE',
        tail: '加羊陀火鈴空劫在外少遂誌', branches: [4, 5, 6, 10, 11, 12],
        notes: 'Opening of the Thiên Đồng entry. The end tail 加羊陀火鈴空劫在外少遂誌 attaches entry-level (EX-1). Thiên Đồng is alone among main stars at Mão, Thìn, Tỵ, Dậu, Tuất, Hợi.' }),
];
export const NOT_AUTHORED = [];
// Lộc Tồn is never at Thìn/Tuất, so the J2:706 arm is unreachable for Tử Vi + Thiên Tướng (no supporting_arm witness exists).
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { exclusionStars: SAT6, openCohosts: u.cohost ? [] : COHOSTS[u.host].filter(s => !LISTED[u.host].includes(s)), noSupportingArm: u.id === 'P2:tu_vi:thien_di:2' }]));
