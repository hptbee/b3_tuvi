// Huynh Đệ (兄弟宮) batch 1: two solo entry openings, J2:554 (Tử Vi) and J2:560 (Thiên Phủ). AI domain research by Claude
// (claude-opus-5-5) following the independent shortlist audit (D:\tb\out3, batch 49), every filter re-checked by hand against the exact
// characters; not a human, expert or owner decision; not a release. New immutable packet; helpers from ../v3-p2-palace-units-lib/lib.mjs.
//
// Selection (re-verification of the shortlist): only host entries with no 廟/旺/陷 grade clause are taken (D-1 not adopted). In 兄弟宮
// that leaves Tử Vi (J2:554), Thiên Phủ (J2:560), Thiên Tướng (J2:564: fails closed, bare 見殺) and Thất Sát (J2:566: the opening 主孤克
// runs against its own branch clause 在子午寅申宮方有三人; not taken). Every other host entry carries 廟旺 / 陷地 / 入廟.
// Pair clauses of the two taken entries are not taken: their co-host entries carry grade clauses (破軍入廟 / 廉貞入廟), a bare 殺
// (天相見殺全無), or a count that contradicts the reciprocal (紫微…天府同三人 vs 天府…紫微同加左右昌曲有六七人).
//
// Release precondition H4: the supporting-star lines J2:568-572 are encoded as CO-1 arms (host-gated):
//   J2:568 文昌文曲諸宮皆有三人 (見羊陀火鈴 廟旺不克 / 陷宮孤單 / 加空劫全無): Văn Xương or Văn Khúc present -> UNRESOLVED (a sibling
//          count stated by another star, plus 廟旺 / 陷宮 grade leaves: R-GRADE, D-1 open).
//   J2:569 左輔有三人…有空劫欠力不和; J2:570 右弼三人，同府相紫微昌曲有四五人…: Tả Phù or Hữu Bật present -> UNRESOLVED (a count
//          stated by another star; 右弼同府相紫微 names both hosts; CO-1 not adopted). Their malefic clauses are subsumed by the end tail.
//   J2:571 祿存相生有兄弟見殺克害招怨: Lộc Tồn present -> UNRESOLVED (bare 殺 and 相生 undefined: fail closed).
//   J2:572 羊玲克害入廟一人…陷地全無: Kình Dương / Linh Tinh present -> subsumed by the six-malefic end tail (EXCLUDED).
// End tails (EX-1 entry-level, B3-ADJ-v1-016 host gate): J2:554 加羊陀火鈴空劫克害有則欠和; J2:560 見羊陀火鈴空劫只二人. No 耗/忌/空亡.
// Kin policy (OD-INTERP-02): the adverse tails are shown as exclusions in full, never softened.
import { SAT6, m, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'huynh_de';
const { sp, or, and, unresolved, malefics } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016', S1 = ['SCOPE-1'], TW = ['EX-1', ADJ];
function exclusion({ hpo = false, dropTail = false, dropCo1 = false } = {}) {
    const arms = or([
        and([or([sp('van_xuong', W), sp('van_khuc', W)], 'SOURCE_STATED', [], W), unresolved(['R-GRADE'], W)], 'SOURCE_STATED', [], W),
        and([or([sp('ta_phu', W), sp('huu_bat', W)], 'SOURCE_STATED', [], W), unresolved([], W)], 'SOURCE_STATED', [], W),
        and([sp('loc_ton', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W),
    ], 'PROJECT_CONVENTION', ['CO-1']);
    const six = malefics(SAT6, { hpo, origin: 'PROJECT_CONVENTION', conventions: TW, within: TW });
    const items = [dropTail ? null : six, dropCo1 ? null : arms].filter(Boolean);
    return items.length === 1 ? items[0] : or(items);
}
function alternatives(host) {
    return [
        { convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } },
        { convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail does not reach the opening)', path: '$.items[0]', exclusion: clean(exclusion({ dropTail: true })) },
        { convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: clean(exclusion({ hpo: true })) },
        { convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: '$.items[1]', exclusion: clean(exclusion({ dropCo1: true })) },
    ];
}
// Main stars that can share 兄弟宮 with the host, and those the entry itself reads (SCOPE-1 REPLACE: a listed pair is governed by its
// own clause, so the opening does not apply; an unlisted pair is UNRESOLVED).
export const COHOSTS = { tu_vi: ['thien_phu', 'thien_tuong', 'pha_quan', 'tham_lang', 'that_sat'], thien_phu: ['tu_vi', 'liem_trinh', 'vu_khuc'] };
const LISTED = { tu_vi: ['thien_phu', 'thien_tuong', 'pha_quan'], thien_phu: ['tu_vi', 'liem_trinh'] };
function soloCondition(host) {
    const open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    const gate = m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    return or([gate, ...open.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: [host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
const NOT_COMPUTABLE = ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', 'SCH.BRIGHTNESS (profile or table not approved: D-1; J2:568, 572)', 'RU.UNDEFINED_SET (bare 殺 / 相生: J2:571)', 'CO-1 (supporting-star sibling counts J2:568-570 against the host reading: not adopted)'];
const ARM_RULE = 'CO-1 supporting-star arms (J2:568-572): Văn Xương / Văn Khúc (J2:568), Tả Phù / Hữu Bật (J2:569-570) and Lộc Tồn (J2:571) in Huynh Đệ -> UNRESOLVED; J2:572 Kình Dương / Linh Tinh is subsumed by the six-malefic end tail.';
const solo = ({ id, host, line, clause, gloss, valence, tail, branches, notes }) => {
    const open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    return { id, host, cohost: null, palace: PALACE, line, clause, gloss, valence, domains: ['KIN'], kind: 'SOLO_OPENING', condition: soloCondition(host),
        exclusion: exclusion(), alternatives: alternatives(host), branches, notComputable: NOT_COMPUTABLE,
        arms: [{ path: '$.items[0]', lines: [line], rule: `EX-1 own end-of-entry tail ${tail} (J2:${line}; entry-level; host gate B3-ADJ-v1-016)` }, { path: '$.items[1]', lines: [568, 569, 570, 571, 572], rule: ARM_RULE }],
        notes: `${notes} Solo-scoped (SCOPE-1 REPLACE): the entry's own pair clauses govern ${LISTED[host].join(', ')}; no variant for ${open.join(', ')}: UNRESOLVED.`, tailStars: SAT6, openCohosts: open };
};
export const UNITS = [
    solo({ id: 'P2:tu_vi:huynh_de:1', host: 'tu_vi', line: 554, clause: '紫微有倚靠年長之兄', gloss: 'Tử Vi (alone): has an elder brother to rely on.', valence: 'FAVOURABLE', tail: '加羊陀火鈴空劫克害有則欠和', branches: [1, 7],
        notes: 'Opening of the Tử Vi entry; Tử Vi is alone among main stars only at Tý / Ngọ. The end tail (克害, 欠和: harm and discord among siblings) is an adverse kin reading, carried as the exclusion.' }),
    solo({ id: 'P2:thien_phu:huynh_de:1', host: 'thien_phu', line: 560, clause: '天府有五人', gloss: 'Thiên Phủ (alone): five siblings.', valence: 'NEUTRAL', tail: '見羊陀火鈴空劫只二人', branches: [2, 4, 6, 8, 10, 12],
        notes: 'Opening of the Thiên Phủ entry (a sibling count); Thiên Phủ is alone among main stars at Sửu, Mão, Tỵ, Mùi, Dậu, Hợi. The end tail (只二人: only two) is the adverse count, carried as the exclusion.' }),
];
export const NOT_AUTHORED = [];

// ---- Witness search plan (tools/search-witnesses.mjs). Predicates run on the observed Huynh Đệ facts (f) and its main stars (ms).
export const SUPPORT = ['van_xuong', 'van_khuc', 'ta_phu', 'huu_bat', 'loc_ton'];
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const solo = ms => ms.length === 1 && ms[0] === u.host, clean6 = f => !has(f.stars, SAT6), opp6 = f => has(f.oppositeStars, SAT6);
    const listed = COHOSTS[u.host].filter(s => !u.openCohosts.includes(s));
    u.roles = {
        positive: [(f, ms) => solo(ms) && clean6(f) && !opp6(f) && !has(f.stars, SUPPORT), 'APPLIES'],
        excluded_malefic: [(f, ms) => solo(ms) && has(f.stars, SAT6), 'EXCLUDED'],
        opposite_only_malefic: [(f, ms) => solo(ms) && clean6(f) && opp6(f) && !has(f.stars, SUPPORT), 'APPLIES_UNDER_CONVENTION'],
        unresolved_support: [(f, ms) => solo(ms) && clean6(f) && !opp6(f) && has(f.stars, SUPPORT), 'UNRESOLVED'],
        listed_cohost: [(f, ms) => ms.includes(u.host) && has(ms, listed), 'DOES_NOT_APPLY'],
        open_cohost: [(f, ms) => ms.includes(u.host) && has(ms, u.openCohosts) && clean6(f) && !opp6(f) && !has(f.stars, SUPPORT), 'UNRESOLVED'],
        wrong_host: [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'],
    };
}
export const ROLE_WHY = (u, role, expected) => ({
    positive: 'The host is the only main star in Huynh Đệ, with none of the six malefics there or opposite and none of the supporting stars of the CO-1 arms: APPLIES under SCOPE-1 (D-8a S1, solo seat).',
    excluded_malefic: 'The host is alone and one of the six malefics of the end tail is in Huynh Đệ: the adverse tail governs, EXCLUDED.',
    opposite_only_malefic: 'The host is alone; a malefic of the end tail sits only in the opposite palace. The host gate (B3-ADJ-v1-016) does not fire, but its HOST_PLUS_OPPOSITE alternative is decisive: APPLIES_UNDER_CONVENTION, never served.',
    unresolved_support: 'The host is alone with Văn Xương, Văn Khúc, Tả Phù, Hữu Bật or Lộc Tồn in Huynh Đệ: that line states its own sibling reading (J2:568-571; CO-1 not adopted): UNRESOLVED, withheld.',
    listed_cohost: 'The host shares Huynh Đệ with a main star its entry reads in its own pair clause: SCOPE-1 REPLACE, the opening does not apply.',
    open_cohost: 'The host shares Huynh Đệ with a main star its entry does not read: SCOPE-1 (D-8a) leaves that seat UNRESOLVED.',
    wrong_host: 'The host star is not in Huynh Đệ: the unit does not apply.',
}[role] ?? `${role}: ${expected}`);
