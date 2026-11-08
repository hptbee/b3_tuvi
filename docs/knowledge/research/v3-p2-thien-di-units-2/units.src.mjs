// Thiên Di (遷移宮) batch 2: four solo entry openings (J2:689 天機, 697 巨門, 698 天相, 699 天梁). AI domain research by Claude
// (claude-opus-5-5), every filter re-checked by hand against the exact characters of J2:687-711; not a human, expert or owner decision;
// not a release. New immutable packet; the batch-1 packet v3-p2-thien-di-units is not edited.
//
// Attachment (re-read against J2:687-711):
//  - J2:689 天機出外遇貴居家有是非，巨門同動中則吉，天梁同出外稱意，太陰同忙中吉，加羊陀火鈴在外多是非身不安靜.
//    Opening kept whole (favourable abroad, adverse at home: MIXED). The entry lists 巨門, 天梁 and 太陰, every possible co-host, so the
//    solo gate alone applies (SCOPE-1 REPLACE). End tail 加羊陀火鈴在外多是非身不安靜 names four malefics only (no 空劫): EX-1 over SAT4.
//    No 陷/廟/旺, 耗, 忌, 空亡, 見 or bare 殺 operand in the line.
//  - J2:697 巨門出外勞心不安，與人不足多是非，加羊陀火鈴空劫愈甚. Whole entry is adverse; its tail 愈甚 intensifies the same reading, so it
//    is not an exclusion. With a malefic present the source reading is stronger, and the CO-1 malefic lines J2:707/708 are grade-keyed
//    (D-1): any of the six malefics in Thiên Di is UNRESOLVED (never EXCLUDED, never served weakened). The entry lists no pair clause;
//    every possible co-host (Thái Dương, Thiên Cơ, Thiên Đồng) is UNRESOLVED (SCOPE-1, D-8a). Opening clause 巨門出外勞心不安，與人不足多是非.
//  - J2:698 天相出外貴人提撕，紫微同吉利，武曲同在外發財，廉貞同加羊陀火鈴招是非小人不足. Opening 天相出外貴人提撕; the entry lists 紫微,
//    武曲 and 廉貞, every possible co-host. The tail 加羊陀火鈴招是非小人不足 sits in the 廉貞同 limb; read entry-level (EX-1, PVE wider),
//    it is a four-malefic exclusion; PAIR_LEVEL alternative recorded.
//  - J2:699 天梁出外近貴貴人成就，天同同福厚，天機同藝術途中走. No tail at all. Opening 天梁出外近貴貴人成就; the entry lists 天同 and 天機;
//    Thái Dương (Mão/Dậu) is UNRESOLVED (SCOPE-1, D-8a). With no exclusion-type tail the malefic CO-1 lines are live: six malefics UNRESOLVED.
//  - Not taken (blocked; see README): Thái Âm J2:695 (陷宮招是非, D-1), Phá Quân J2:701 (入廟在外崢嶸, D-1), Tham Lang J2:696 (耗殺 tail,
//    耗 and bare 殺 undefined; 廉貞同加四殺), Thiên Phủ J2:694 (source comma splits 扶持: clause boundary unsafe; no own tail), Thái Âm pairs
//    of J2:689/690/692 (co-host Thái Âm 陷宮), pairs with Liêm Trinh (J2:693 兇殺 undefined, 死於外道) and with Phá Quân (入廟).
//  - CO-1 supporting-star lines J2:702-710: see lib.mjs.
import { SAT4, SAT6, PALACE, m, sp, or, and, unresolved, clean, withChild, hostPlusOpposite, ARM_LOC_TON, ARM_KHONG_KIEP, ARM_SAT6_OPEN, NOT_COMPUTABLE } from './lib.mjs';

const WITHIN = ['EX-1', 'B3-ADJ-v1-016'];
const S1 = ['SCOPE-1'];
const LT = 'CO-1 supporting-star arm J2:706 祿存 會羊陀火鈴空劫與人多不足意 (Lộc Tồn in Thiên Di; meeting verb 會, zone not encoded, wider reading: UNRESOLVED).';
// EX4: own four-malefic tail (EX-1) + CO-1 arms Lộc Tồn and Văn Xương/Hữu Bật with Không/Kiếp.
const exclusionEx4 = () => or([or(SAT4.map(s => sp(s, WITHIN)), 'PROJECT_CONVENTION', WITHIN), or([ARM_LOC_TON(), ARM_KHONG_KIEP()], 'PROJECT_CONVENTION', ['CO-1'])]);
// OPEN: no exclusion-type tail; six malefics UNRESOLVED + Lộc Tồn arm (both CO-1).
const exclusionOpen = () => or([ARM_SAT6_OPEN(), ARM_LOC_TON()], 'PROJECT_CONVENTION', ['CO-1']);
function alternatives(mode, ex0, host) {
    const ex = clean(ex0), alts = [{ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } }];
    if (mode === 'EX4') {
        alts.push({ convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail does not reach this clause)', path: '$.items[0]', exclusion: withChild(ex, 0, null) });
        alts.push({ convention: 'B3-ADJ-v1-016', alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: withChild(ex, 0, hostPlusOpposite(SAT4)) });
        alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$.items[1]', exclusion: withChild(ex, 1, null) });
    } else alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE)', path: '$', exclusion: null });
    return alts;
}
const COHOSTS = { thien_co: ['thai_am', 'cu_mon', 'thien_luong'], cu_mon: ['thai_duong', 'thien_co', 'thien_dong'], thien_tuong: ['tu_vi', 'vu_khuc', 'liem_trinh'], thien_luong: ['thai_duong', 'thien_dong', 'thien_co'] };
const LISTED = { thien_co: ['cu_mon', 'thien_luong', 'thai_am'], cu_mon: [], thien_tuong: ['tu_vi', 'vu_khuc', 'liem_trinh'], thien_luong: ['thien_dong', 'thien_co'] };
function soloCondition(host) {
    const open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    if (!open.length) return m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', S1);
    const gate = m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    return or([gate, ...open.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: [host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
const solo = ({ id, host, line, clause, gloss, valence, mode, tail, branches, notes }) => {
    const ex = mode === 'EX4' ? exclusionEx4() : exclusionOpen(), open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    const arms = mode === 'EX4'
        ? [{ path: '$.items[0]', lines: [line], rule: `EX-1 own end-of-entry tail ${tail} (J2:${line}; four malefics, no 空劫; entry-level; host gate B3-ADJ-v1-016)` },
            { path: '$.items[1].items[0]', lines: [706], rule: LT },
            { path: '$.items[1].items[1]', lines: [702, 705], rule: 'CO-1 supporting-star arms J2:702 文昌 / J2:705 右弼 加羊陀火鈴空劫 (Văn Xương or Hữu Bật with Địa Không or Địa Kiếp in Thiên Di; not subsumed by the four-malefic tail; not reconciled: UNRESOLVED). J2:703, 704 and 707-710 subsumed.' }]
        : [{ path: '$.items[0]', lines: [line, 702, 703, 704, 705, 707, 708, 709, 710], rule: `${tail} CO-1 malefic lines live: any of the six malefics in Thiên Di is UNRESOLVED (J2:707/708 陷地/入廟 grade-keyed, D-1 not adopted; the rest not reconciled with the host reading).` },
            { path: '$.items[1]', lines: [706], rule: LT }];
    return { id, host, cohost: null, line, clause, gloss, valence, domains: ['TRAVEL'], kind: 'SOLO_OPENING', condition: soloCondition(host), exclusion: ex,
        alternatives: alternatives(mode, ex, host), branches, notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE], arms,
        notes: `${notes} Solo-scoped (SCOPE-1 REPLACE)${LISTED[host].length ? `: the entry's own pair clauses govern ${LISTED[host].join(', ')}` : ''}.${open.length ? ` No variant for ${open.join(', ')}: that pair is UNRESOLVED.` : ''}` };
};
export const UNITS = [
    solo({ id: 'P2:thien_co:thien_di:1', host: 'thien_co', line: 689, clause: '天機出外遇貴居家有是非', mode: 'EX4', tail: '加羊陀火鈴在外多是非身不安靜',
        gloss: 'Thiên Cơ (alone): going out, meets noble people; staying at home, there is dispute.', valence: 'MIXED', branches: [1, 2, 6, 7, 8, 12],
        notes: 'Opening of the Thiên Cơ entry, kept whole with both limbs (遇貴 abroad, 居家有是非 at home); neither limb is dropped. The end tail 加羊陀火鈴在外多是非身不安靜 attaches entry-level (EX-1) and names no 空劫. Thiên Cơ is alone among main stars at Tý, Sửu, Tỵ, Ngọ, Mùi, Hợi.' }),
    solo({ id: 'P2:cu_mon:thien_di:1', host: 'cu_mon', line: 697, clause: '巨門出外勞心不安，與人不足多是非', mode: 'OPEN', tail: 'Own tail 加羊陀火鈴空劫愈甚 (J2:697) intensifies the reading, so it is not an exclusion;',
        gloss: 'Cự Môn (alone): away from home, the mind is laboured and uneasy; with others there is discontent and much dispute.', valence: 'UNFAVOURABLE', branches: [1, 5, 6, 7, 11, 12],
        notes: 'Opening of the Cự Môn entry (both limbs kept). The tail 加羊陀火鈴空劫愈甚 says the reading grows worse with the malefics; the unit does not encode the intensified degree, so a malefic in Thiên Di is UNRESOLVED (withheld, never served as the milder reading). Cự Môn is alone among main stars at Tý, Thìn, Tỵ, Ngọ, Tuất, Hợi.' }),
    solo({ id: 'P2:thien_tuong:thien_di:1', host: 'thien_tuong', line: 698, clause: '天相出外貴人提撕', mode: 'EX4', tail: '加羊陀火鈴招是非小人不足',
        gloss: 'Thiên Tướng (alone): away from home, noble people lift one up.', valence: 'FAVOURABLE', branches: [2, 4, 6, 8, 10, 12],
        notes: 'Opening of the Thiên Tướng entry. The tail 加羊陀火鈴招是非小人不足 sits in the 廉貞同 limb; read entry-level (EX-1, wider) it excludes on the four malefics; the PAIR_LEVEL alternative is recorded. Thiên Tướng is alone among main stars at Sửu, Mão, Tỵ, Mùi, Dậu, Hợi.' }),
    solo({ id: 'P2:thien_luong:thien_di:1', host: 'thien_luong', line: 699, clause: '天梁出外近貴貴人成就', mode: 'OPEN', tail: 'J2:699 has no tail;',
        gloss: 'Thiên Lương (alone): away from home, close to the eminent; noble people bring things to completion.', valence: 'FAVOURABLE', branches: [1, 2, 6, 7, 8, 12],
        notes: 'Opening of the Thiên Lương entry. The entry has no malefic tail, so no exclusion is source-stated; the CO-1 malefic lines are live and a malefic in Thiên Di is UNRESOLVED. Thiên Lương is alone among main stars at Tý, Sửu, Tỵ, Ngọ, Mùi, Hợi.' }),
];
export const NOT_AUTHORED = [];
export const MODES = Object.fromEntries(UNITS.map(u => [u.id, u.id.includes('cu_mon') || u.id.includes('thien_luong') ? 'OPEN' : 'EX4']));
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { mode: MODES[u.id], exclusionStars: MODES[u.id] === 'EX4' ? SAT4 : SAT6, openCohosts: COHOSTS[u.host].filter(s => !LISTED[u.host].includes(s)) }]));
