// Phu Thê (夫妻宮) batch 2: three solo entry openings, one per star not yet covered in Phu Thê (Tử Vi, Cự Môn, Thiên Tướng),
// J2:577, 587, 588. AI domain research by Claude (claude-opus-5-5) for the remaining-cells campaign; not a human, expert or owner
// decision; not a release. New immutable packet beside the frozen batch-1 packet ../v3-p2-phu-the-units (its released digests bind
// its bytes, so it is not extended). Helpers come from ../v3-p2-palace-units-lib/lib.mjs; the CO-1 supporting-star arms of
// J2:592-597 are batch 1's (release precondition H4), each UNRESOLVED when its star sits in Phu Thê.
//
// Solo scope (SCOPE-1 under D-8a S1/S2, adopted #391): an unmarked entry opening ships for solo seats only. A co-host the entry does
// not itself name stays UNRESOLVED (Tử Vi + Thất Sát); a co-host the entry names is governed by its own pair clause (DOES_NOT_APPLY).
//
// Attachment and filter re-checks (re-read against J2:577-599):
//  - J2:577 紫微晚聘諧老性剛 (FAVOURABLE): opening of the Tử Vi entry. Its only malefic clause 加羊陀火鈴亦刑 sits mid-entry after
//    破軍同刑克; it is kept as an exclusion of the opening (EX-1 mid-entry extension, host gate B3-ADJ-v1-016; alternative PAIR_LEVEL).
//    It names four malefics, not 空劫, so Không / Kiếp are not invented as exclusions; the J2:595 Tả Phù / Hữu Bật clause
//    (諧老，加羊陀火鈴空劫…宜年長剛強之妻) is an arm only when Tả / Hữu meet Không / Kiếp there (UNRESOLVED). 貪狼同有吉星免刑 is the
//    Tham Lang pair (吉星 undefined) and does not reach the solo seat. No grade, 耗, 忌 or 空亡 operand in the entry.
//  - J2:587 巨門宜年長定克欠和 (UNFAVOURABLE): opening of the Cự Môn entry. The entry names all three possible co-hosts (太陽, 天機,
//    天同), so the solo gate alone applies. The end tail 加羊陀火鈴空劫定克二妻或主生離 is adverse in the same direction: a separate
//    reading, disclosed, not an exclusion. 太陽同無四殺加諧老 (四殺 undefined) is the Thái Dương pair only. J2:595 Tả / Hữu 諧老
//    runs against this adverse unit: arm (UNRESOLVED).
//  - J2:588 天相貌美賢淑夫宜年長，親上成親 (FAVOURABLE): opening of the Thiên Tướng entry. The entry names all three possible
//    co-hosts (紫微, 武曲, 廉貞), so the solo gate alone applies. End tail 加羊陀火鈴空劫刑克 (EX-1 entry-level, all six). The grade
//    clause 廉貞同入廟免刑 is the Liêm Trinh pair only and does not reach the solo seat.
//  - Not authored (blocked): Thiên Phủ (J2:584 相生 undefined, 見 zone), Thái Dương (J2:579 廟旺 grade, J2:580 遇耗), Vũ Khúc
//    (J2:581 吉星 / 兇 undefined), Thiên Đồng (J2:582 四殺 undefined), Thái Âm (J2:585 入廟 grade, 耗忌), Tham Lang (J2:586 入廟
//    grade qualifier).
import { SAT6, trees, clean, m } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'phu_the';
const { sp, or, and, unresolved, bright, malefics } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016', GR = [...W, 'R-GRADE'], S1 = ['SCOPE-1'];
const SAT4 = SAT6.slice(0, 4), KK = ['dia_khong', 'dia_kiep'];
const gradeArm = s => and([sp(s, W), bright(s, GR)], 'PROJECT_CONVENTION', ['R-GRADE'], W);
const openArm = (stars, conv) => and([stars.length === 1 ? sp(stars[0], W) : or(stars.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(conv, W)], 'SOURCE_STATED', [], W);
const taHuuKK = () => and([or(['ta_phu', 'huu_bat'].map(s => sp(s, W)), 'SOURCE_STATED', [], W), or(KK.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W);
const GRADE_ARMS = [0, 3, 4, 5, 6];
/** taHuu: 'ADVERSE' (Tả / Hữu 諧老 runs against), 'KK' (Tả / Hữu with Không / Kiếp), or null. */
function exclusion(tail, taHuu, { hpo = false, dropCo1 = false, dropTail = false, dropArm = null } = {}) {
    const arms = [
        gradeArm('van_xuong'), openArm(['van_khuc'], ['RU.UNDEFINED_SET']), openArm(['loc_ton'], ['RU.UNDEFINED_SET']),
        gradeArm('kinh_duong'), gradeArm('da_la'), gradeArm('hoa_tinh'), gradeArm('linh_tinh'),
        ...(taHuu === 'ADVERSE' ? [openArm(['ta_phu', 'huu_bat'], ['RU.UNDEFINED_SET'])] : taHuu === 'KK' ? [taHuuKK()] : []),
    ].filter((_, i) => i !== dropArm);
    const co1 = dropCo1 ? null : or(arms, 'PROJECT_CONVENTION', ['CO-1']);
    if (!tail) return co1;
    const list = dropTail ? null : malefics(tail.stars, { hpo, origin: 'PROJECT_CONVENTION', conventions: tail.conventions, within: tail.conventions });
    const items = [list, co1].filter(Boolean);
    return items.length === 1 ? items[0] : or(items);
}
function alternatives(host, tail, taHuu) {
    const base = tail ? '$.items[1]' : '$', alts = [];
    alts.push({ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } });
    if (tail) {
        alts.push({ convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: clean(exclusion(tail, taHuu, { hpo: true })) });
        alts.push({ convention: 'EX-1', alternative: tail.mid ? 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the mid-entry 羊陀火鈴 clause belongs to 破軍同 and does not reach the opening)' : 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the end tail does not reach the opening)', path: '$.items[0]', exclusion: clean(exclusion(tail, taHuu, { dropTail: true })) });
    }
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: base, exclusion: clean(exclusion(tail, taHuu, { dropCo1: true })) });
    for (const k of GRADE_ARMS) alts.push({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: `${base}.items[${k}]`, exclusion: clean(exclusion(tail, taHuu, { dropArm: k })) });
    return alts;
}
const COHOSTS = { tu_vi: ['thien_phu', 'tham_lang', 'thien_tuong', 'that_sat', 'pha_quan'], cu_mon: ['thai_duong', 'thien_co', 'thien_dong'], thien_tuong: ['tu_vi', 'vu_khuc', 'liem_trinh'] };
const LISTED = { tu_vi: ['thien_phu', 'thien_tuong', 'pha_quan', 'tham_lang'], cu_mon: ['thai_duong', 'thien_co', 'thien_dong'], thien_tuong: ['tu_vi', 'vu_khuc', 'liem_trinh'] };
export const OPEN_COHOSTS = host => COHOSTS[host].filter(s => !LISTED[host].includes(s));
export const LISTED_COHOSTS = host => LISTED[host];
function soloCondition(host) {
    const open = OPEN_COHOSTS(host);
    if (!open.length) return m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', S1);
    const gate = m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    return or([gate, ...open.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: [host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
const NOT_COMPUTABLE = ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', 'SCH.BRIGHTNESS (profile or table not approved: D-1; J2:592, 596, 597)', 'RU.UNDEFINED_SET (忌星 needs D-3; 截路空亡 not adopted; 相生 / 諸吉星 / 吉星 undefined: J2:593, 594, 595, 596, 597)'];
const ARM_LINES = [592, 593, 594, 595, 596, 597];
const ARM_RULE = 'CO-1 supporting-star arms (J2:592-597), each UNRESOLVED when the star is in Phu Thê: J2:592 Văn Xương 不宜陷地 (R-GRADE, D-1); J2:593 Văn Khúc 忌星 / 相生 (D-3, undefined set); J2:594 Lộc Tồn 截路空亡 / 相生 (空亡 not adopted, undefined set); J2:596 Kình Dương / Đà La 入廟…陷地早克 and J2:597 Hỏa Tinh / Linh Tinh 入廟…陷地刑克 (R-GRADE, D-1). J2:598 魁鉞 has no 刑克 verdict; J2:599 鬥君 is annual.';
const TA_HUU_RULE = { ADVERSE: ' J2:595 Tả Phù / Hữu Bật 諧老 runs against this adverse unit: UNRESOLVED (never netted).',
    KK: ' J2:595 Tả Phù / Hữu Bật 諧老 runs the same way; its malefic limb 加羊陀火鈴空劫…宜年長剛強之妻 is open only for Không / Kiếp (the four others are already excluded): Tả / Hữu with Không / Kiếp in Phu Thê is UNRESOLVED.',
    NONE: ' J2:595 Tả Phù / Hữu Bật: 諧老 runs the same way; the malefic case is subsumed by the six-malefic exclusion.' };
const solo = ({ id, host, line, clause, gloss, valence, tail, tailRule, taHuu, branches, notes }) => {
    const open = OPEN_COHOSTS(host);
    return { id, host, cohost: null, palace: PALACE, line, clause, gloss, valence, domains: ['MARRIAGE', 'KIN'], kinRole: 'SPOUSE_KIN', kind: 'SOLO_OPENING',
        condition: soloCondition(host), exclusion: exclusion(tail, taHuu), alternatives: alternatives(host, tail, taHuu), branches,
        notComputable: tail ? NOT_COMPUTABLE : [...NOT_COMPUTABLE, 'EX-1 (the same-direction adverse tail is a separate reading, not an exclusion of an adverse clause)'],
        arms: [...(tail ? [{ path: '$.items[0]', lines: [line], rule: tailRule }] : []), { path: tail ? '$.items[1]' : '$', lines: ARM_LINES, rule: ARM_RULE + TA_HUU_RULE[taHuu ?? 'NONE'] }],
        notes: `${notes} Solo-scoped (SCOPE-1 under D-8a): the entry's own pair clauses govern ${LISTED[host].join(', ')}.${open.length ? ` The entry names no variant for ${open.join(', ')}: that pair is UNRESOLVED.` : ''}`,
        tailStars: tail ? tail.stars : [], taHuu, adverse: valence === 'UNFAVOURABLE' };
};
export const UNITS = [
    solo({ id: 'P2:tu_vi:phu_the:1', host: 'tu_vi', line: 577, clause: '紫微晚聘諧老性剛', gloss: 'Tử Vi (alone): late betrothal, the couple grows old together; (the spouse) of firm temperament.', valence: 'FAVOURABLE',
        tail: { stars: SAT4, conventions: ['EX-1', ADJ], mid: true }, tailRule: 'EX-1 mid-entry extension: 加羊陀火鈴亦刑 (J2:577, after 破軍同刑克; it may reach the opening, so it is kept as an exclusion; host gate B3-ADJ-v1-016). Four malefics only: the clause does not name 空劫.', taHuu: 'KK', branches: [1, 7],
        notes: 'Opening of the Tử Vi entry, kept whole with 性剛. The pair clauses 天府同諧老, 天相同年少, 破軍同刑克 and 貪狼同有吉星免刑 are separate readings, not encoded here.' }),
    solo({ id: 'P2:cu_mon:phu_the:1', host: 'cu_mon', line: 587, clause: '巨門宜年長定克欠和', gloss: 'Cự Môn (alone): (the spouse) should be older; there is certain harm (克) and lack of harmony.', valence: 'UNFAVOURABLE',
        tail: null, taHuu: 'ADVERSE', branches: [1, 5, 6, 7, 11, 12],
        notes: 'Opening of the Cự Môn entry, kept whole. The end tail 加羊陀火鈴空劫定克二妻或主生離 is adverse in the same direction: a separate reading, disclosed, never dropped or netted. The pair clauses 太陽同無四殺加諧老, 天機同內助美貌 and 天同同性聰之妻並頭 are separate readings.' }),
    solo({ id: 'P2:thien_tuong:phu_the:1', host: 'thien_tuong', line: 588, clause: '天相貌美賢淑夫宜年長，親上成親', gloss: 'Thiên Tướng (alone): a beautiful, virtuous spouse; the husband should be older; a marriage that adds kinship to kinship.', valence: 'FAVOURABLE',
        tail: { stars: SAT6, conventions: ['EX-1', ADJ], mid: false }, tailRule: 'EX-1 own end-of-entry tail 加羊陀火鈴空劫刑克 (J2:588; entry-level; host gate B3-ADJ-v1-016).', taHuu: null, branches: [2, 4, 6, 8, 10, 12],
        notes: 'Opening of the Thiên Tướng entry. The pair clauses 紫微同諧老, 武曲少和 and 廉貞同入廟免刑 (grade-keyed, D-1) are separate readings, not encoded here.' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { tailStars: u.tailStars }]));
export const SUPPORT = ['van_xuong', 'van_khuc', 'loc_ton', 'ta_phu', 'huu_bat'];
