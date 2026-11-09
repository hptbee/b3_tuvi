// Điền Trạch (田宅宮) batch 4: three solo entry openings (J2:766 紫微, 767 天機, 773 天府) and one pair clause (J2:778 天梁 + 天機).
// AI domain research by Claude (claude-opus-5-5), every filter re-checked by hand against the exact characters of J2:765-788; not a
// human, expert or owner decision; not a release. New immutable packet: batches 1 and 3 (../v3-p2-dien-trach-units,
// ../v3-p2-dien-trach-units-3) are frozen and not edited. The exclusion builder and the CO-1 supporting-star arms J2:780-787
// (release precondition H4) are batch 1's; the solo seat gate (SCOPE-1, D-8a S1) is the Huynh Đệ batch-1 form.
//
// Attachment (re-read against J2:766-787):
//  - J2:766 紫微茂盛自置旺相，加羊陀火鈴空劫，有置有去，破軍同退祖，天相同有見成家業，得左右昌曲. Opening 紫微茂盛自置旺相
//    (旺相 is part of the reading "flourishing", not a 廟/旺/陷 seat grade). Its tail 加羊陀火鈴空劫，有置有去 follows the opening
//    directly, before the pair clauses: EX-1 over the six malefics. The entry reads 破軍 and 天相; Thiên Phủ, Tham Lang and Thất Sát
//    seats are UNRESOLVED (SCOPE-1, D-8a). No 耗/忌/空亡/見 operand in the line. 得左右昌曲 belongs to the 天相同 clause (DSP-19).
//  - J2:767 天機退祖新創置，巨門同…，天梁同有置晚年富，太陰同自置旺相. Opening 天機退祖新創置 (MIXED: leaves the ancestral estate, newly
//    acquires; both limbs kept). The entry reads 巨門, 天梁 and 太陰, every possible co-host: solo gate only. No tail in the entry, so
//    the CO-1 supporting-star arms are the exclusion (as batch 1 Liêm Trinh + Thất Sát).
//  - J2:773 天府田園茂盛，守祖自置旺相，紫微同大富，廉貞武曲同守祖業榮昌，見羊陀火鈴空劫更少，有成敗. Opening 天府田園茂盛，守祖自置旺相.
//    End tail 見羊陀火鈴空劫更少，有成敗: EX-1 host gate (B3-ADJ-v1-016), as the released Huynh Đệ Thiên Phủ unit reads 見…只二人.
//    廉貞武曲同 names two stars that never share a palace with Thiên Phủ together; whether it reads each pair is not settled, so the
//    Liêm Trinh and Vũ Khúc seats are UNRESOLVED (not treated as listed).
//  - J2:778 天梁入廟旺有祖業，天同同先難後易，天機同不見羊陀火鈴空劫，終有田宅. Pair clause 天機同不見羊陀火鈴空劫，終有田宅 (Thìn/Tuất).
//    Its own 不見 condition is the six-malefic exclusion (host gate; HOST_PLUS_OPPOSITE alternative). The opening 天梁入廟旺有祖業 is
//    grade-keyed, favourable and solo-scoped: not encoded. Co-host Thiên Cơ entry J2:767 has no tail; its own clause for the pair,
//    天梁同有置晚年富, is favourable and different (acquires, rich late in life): disclosed, never merged.
//
// Not authored (blocked; see README): Thái Dương J2:768 (入廟 / 陷地 grade, co-host Cự Môn 陷地無分), Vũ Khúc J2:769-770 (單居 SOLO-DEF,
// 旺地 / 陷地 grade, 破軍大耗), Thiên Đồng J2:771 (空忌 end tail: 忌 D-3, bare 空), Thái Âm J2:774 (入廟 / 陷地加忌), Tham Lang J2:775
// (陷宮 / 廟旺), Cự Môn J2:776 (廟旺 / 陷地), Phá Quân J2:779 (耗忌全無 end tail), Thất Sát (no entry).
import { SAT6, m, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'dien_trach';
const { sp, or, and, unresolved, bright, malefics, pair } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016', S1 = ['SCOPE-1'];

// Batch-1/3 exclusion builder: optional six-malefic tail + CO-1 supporting-star arms J2:780-787.
function exclusion(tail, { hpo = false, dropCo1 = false, dropTail = false, dropArm = null } = {}) {
    const arms = [
        and([or([sp('van_xuong', W), sp('van_khuc', W), sp('ta_phu', W), sp('loc_ton', W)], 'SOURCE_STATED', [], W),
            malefics(SAT6, { hpo, conventions: tail ? [] : [ADJ], within: tail ? W : [...W, ADJ] })], 'SOURCE_STATED', [], W),
        sp('da_la', W),
        sp('linh_tinh', W),
        and([sp('hoa_tinh', W), malefics(['dia_khong', 'dia_kiep'], { hpo, within: [...W, ADJ] })], 'SOURCE_STATED', [], W),
        and([sp('hoa_tinh', W), unresolved(['RU.UNDEFINED_SET'], W)], 'SOURCE_STATED', [], W),
        and([sp('kinh_duong', W), bright('kinh_duong', [...W, 'R-GRADE'])], 'PROJECT_CONVENTION', ['R-GRADE'], W),
    ].filter((_, i) => i !== dropArm);
    const co1 = dropCo1 ? null : or(arms, 'PROJECT_CONVENTION', ['CO-1']);
    if (!tail) return co1;
    const six = dropTail ? null : malefics(SAT6, { hpo, origin: 'PROJECT_CONVENTION', conventions: tail.conventions, within: tail.conventions });
    const items = [six, co1].filter(Boolean);
    return items.length === 1 ? items[0] : or(items);
}
const GRADE_ARM = 5;
function alternatives(tail, host, solo) {
    const base = tail ? '$.items[1]' : '$';
    const alts = [];
    if (solo) alts.push({ convention: 'SCOPE-1', alternative: 'ADD (SOLO_GATE_REMOVE)', path: '$', condition: { op: 'star_present', target: PALACE, starId: host } });
    if (tail?.conventions.includes('EX-1')) alts.push({ convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the tail does not reach the opening)', path: '$.items[0]', exclusion: clean(exclusion(tail, { dropTail: true })) });
    alts.push({ convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: tail ? '$.items[0]' : '$.items[0].items[1]', exclusion: clean(exclusion(tail, { hpo: true })) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: base, exclusion: clean(exclusion(tail, { dropCo1: true })) });
    alts.push({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: `${base}.items[${GRADE_ARM}]`, exclusion: clean(exclusion(tail, { dropArm: GRADE_ARM })) });
    return alts;
}
// Main stars that can share Điền Trạch with the host, and those the entry itself reads (SCOPE-1 REPLACE).
export const COHOSTS = { tu_vi: ['thien_phu', 'thien_tuong', 'pha_quan', 'tham_lang', 'that_sat'], thien_co: ['cu_mon', 'thien_luong', 'thai_am'], thien_phu: ['tu_vi', 'liem_trinh', 'vu_khuc'] };
const LISTED = { tu_vi: ['pha_quan', 'thien_tuong'], thien_co: ['cu_mon', 'thien_luong', 'thai_am'], thien_phu: ['tu_vi'] };
function soloCondition(host) {
    const open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    if (!open.length) return m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', S1);
    const gate = m({ op: 'host_stars', target: PALACE, stars: [host], mode: 'exact' }, 'PROJECT_CONVENTION', [], S1);
    return or([gate, ...open.map(s => and([m({ op: 'same_palace', target: PALACE, starIds: [host, s] }, 'SOURCE_STATED', [], S1), unresolved([], S1)], 'SOURCE_STATED', [], S1))], 'PROJECT_CONVENTION', S1);
}
const NOT_COMPUTABLE = ['SCH.BRIGHTNESS (profile or table not approved: D-1; J2:784 Kình Dương arm)', 'SOLO-DEF (獨守, J2:786: not adopted; the Hỏa Tinh arm is UNRESOLVED whenever the star is present)', 'RU.UNDEFINED_SET (吉星 not defined: J2:780-787)'];
const ARM_RULE = 'CO-1 supporting-star arms (J2:780-787): J2:780-783 Văn Xương / Văn Khúc / Tả Phù / Lộc Tồn + 羊陀火鈴空劫 EXCLUDED (host gate B3-ADJ-v1-016); J2:785 Đà La 退祖辛勤度日 and J2:787 Linh Tinh 退祖 EXCLUDED; J2:786 Hỏa Tinh + 空劫 EXCLUDED, Hỏa Tinh otherwise UNRESOLVED (獨守 / 會吉星 open); J2:784 Kình Dương brightness leaf (R-GRADE, D-1 open) UNRESOLVED. J2:788 鬥君 is annual.';
const armList = (tail, tailLines, tailRule) => [...(tail ? [{ path: '$.items[0]', lines: tailLines, rule: tailRule }] : []),
    { path: tail ? '$.items[1]' : '$', lines: [780, 781, 782, 783, 784, 785, 786, 787], rule: tail ? `${ARM_RULE} Arms naming a malefic are subsumed by the six-malefic exclusion.` : ARM_RULE }];
const TAIL = { conventions: ['EX-1', ADJ] };
const solo = ({ id, host, line, clause, gloss, valence, tail, tailText, branches, notes }) => {
    const open = COHOSTS[host].filter(s => !LISTED[host].includes(s));
    return { id, host, cohost: null, palace: PALACE, line, clause, gloss, valence, domains: ['PROPERTY'], kind: 'SOLO_OPENING', condition: soloCondition(host),
        exclusion: exclusion(tail), alternatives: alternatives(tail, host, true), branches, notComputable: ['SCOPE-1 (DIRECTIONAL, owner D-8a: not computable)', ...NOT_COMPUTABLE],
        arms: armList(tail, [line], `EX-1 own entry tail ${tailText} (J2:${line}; host gate B3-ADJ-v1-016)`),
        notes: `${notes} Solo-scoped (SCOPE-1 REPLACE): the entry's own pair clauses govern ${LISTED[host].join(', ')}.${open.length ? ` No variant for ${open.join(', ')}: that seat is UNRESOLVED.` : ''}`,
        tailStars: tail ? SAT6 : [], openCohosts: open, listed: LISTED[host] };
};
export const UNITS = [
    solo({ id: 'P2:tu_vi:dien_trach:1', host: 'tu_vi', line: 766, clause: '紫微茂盛自置旺相', tail: TAIL, tailText: '加羊陀火鈴空劫，有置有去',
        gloss: 'Tử Vi (alone): flourishing; acquires property by own effort, prosperous.', valence: 'FAVOURABLE', branches: [1, 7],
        notes: 'Opening of the Tử Vi entry; Tử Vi is alone among main stars only at Tý / Ngọ. The tail 加羊陀火鈴空劫，有置有去 (acquires and then loses) follows the opening directly and is carried as the exclusion.' }),
    solo({ id: 'P2:thien_co:dien_trach:1', host: 'thien_co', line: 767, clause: '天機退祖新創置', tail: null,
        gloss: 'Thiên Cơ (alone): leaves the ancestral estate and newly acquires property.', valence: 'MIXED', branches: [1, 2, 6, 7, 8, 12],
        notes: 'Opening of the Thiên Cơ entry, kept whole with both limbs (退祖 leaves the ancestral estate; 新創置 newly acquires). The entry has no malefic tail; the CO-1 supporting-star arms are the exclusion. Thiên Cơ is alone among main stars at Tý, Sửu, Tỵ, Ngọ, Mùi, Hợi.' }),
    solo({ id: 'P2:thien_phu:dien_trach:1', host: 'thien_phu', line: 773, clause: '天府田園茂盛，守祖自置旺相', tail: TAIL, tailText: '見羊陀火鈴空劫更少，有成敗',
        gloss: 'Thiên Phủ (alone): fields and gardens flourish; keeps the ancestral estate and acquires more, prosperous.', valence: 'FAVOURABLE', branches: [2, 4, 6, 8, 10, 12],
        notes: 'Opening of the Thiên Phủ entry; Thiên Phủ is alone among main stars at Sửu, Mão, Tỵ, Mùi, Dậu, Hợi. The end tail 見羊陀火鈴空劫更少，有成敗 (fewer still; success and failure) is carried as the exclusion. 廉貞武曲同 is not treated as reading the Liêm Trinh or Vũ Khúc seat on its own.' }),
    { id: 'P2:thien_luong:dien_trach:1', host: 'thien_luong', cohost: 'thien_co', palace: PALACE, line: 778, clause: '天機同不見羊陀火鈴空劫，終有田宅',
        gloss: 'With Thiên Cơ, not meeting Kình Dương, Đà La, Hỏa Tinh, Linh Tinh, Địa Không or Địa Kiếp: in the end has fields and houses.', valence: 'FAVOURABLE', domains: ['PROPERTY'],
        kind: 'CO_HOST_VARIANT', condition: pair('thien_luong', 'thien_co'), exclusion: exclusion({ conventions: [ADJ] }), alternatives: alternatives({ conventions: [ADJ] }, 'thien_luong', false),
        branches: [5, 11], notComputable: NOT_COMPUTABLE,
        arms: armList(true, [778], 'Own clause condition 不見羊陀火鈴空劫 (J2:778): the six malefics in Điền Trạch EXCLUDE (host gate B3-ADJ-v1-016; HOST_PLUS_OPPOSITE alternative). The co-host Thiên Cơ entry J2:767 has no tail.'),
        notes: 'Own pair clause of the Thiên Lương entry (Thiên Lương + Thiên Cơ, Thìn/Tuất). The opening 天梁入廟旺有祖業 is grade-keyed, favourable and solo-scoped; not encoded. The co-host Thiên Cơ entry reads the same pair as 天梁同有置晚年富 (acquires property, rich late in life): a different, also favourable reading from another entry, disclosed beside this one and never merged or netted.',
        tailStars: SAT6, openCohosts: [], listed: [] },
];
export const NOT_AUTHORED = [];

// ---- Witness search plan (tools/search-witnesses.mjs). Predicates run on the observed Điền Trạch facts (f) and its main stars (ms).
export const SUPPORT = ['van_xuong', 'van_khuc', 'ta_phu', 'loc_ton'];
const has = (list, xs) => list.some(s => xs.includes(s));
for (const u of UNITS) {
    const seat = u.cohost ? ms => ms.includes(u.host) && ms.includes(u.cohost) : ms => ms.length === 1 && ms[0] === u.host;
    const c6 = f => !has(f.stars, SAT6), o6 = f => has(f.oppositeStars, SAT6), sup = f => has(f.stars, SUPPORT);
    const r = { positive: [(f, ms) => seat(ms) && c6(f) && !o6(f) && !sup(f), 'APPLIES'] };
    if (u.tailStars.length) {
        r.excluded_malefic = [(f, ms) => seat(ms) && has(f.stars, SAT6), 'EXCLUDED'];
        r.opposite_only_malefic = [(f, ms) => seat(ms) && c6(f) && o6(f) && !sup(f), 'APPLIES_UNDER_CONVENTION'];
        r.support_without_malefic = [(f, ms) => seat(ms) && c6(f) && !o6(f) && sup(f), 'APPLIES'];
    } else {
        r.excluded_da_linh = [(f, ms) => seat(ms) && has(f.stars, ['da_la', 'linh_tinh']), 'EXCLUDED'];
        r.unresolved_kinh_hoa = [(f, ms) => seat(ms) && has(f.stars, ['kinh_duong', 'hoa_tinh']) && !has(f.stars, ['da_la', 'linh_tinh', 'dia_khong', 'dia_kiep', ...SUPPORT]), 'UNRESOLVED'];
        r.excluded_support_malefic = [(f, ms) => seat(ms) && sup(f) && has(f.stars, SAT6), 'EXCLUDED'];
        r.support_without_malefic = [(f, ms) => seat(ms) && sup(f) && c6(f) && !o6(f), 'APPLIES'];
        r.opposite_support_malefic = [(f, ms) => seat(ms) && sup(f) && c6(f) && o6(f), 'APPLIES_UNDER_CONVENTION'];
        r.khong_kiep_only = [(f, ms) => seat(ms) && has(f.stars, ['dia_khong', 'dia_kiep']) && !has(f.stars, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', ...SUPPORT]), 'APPLIES'];
    }
    if (u.cohost) {
        r.wrong_cohost = [(f, ms) => ms.includes(u.host) && !ms.includes(u.cohost) && ms.length > 1, 'DOES_NOT_APPLY'];
        r.solo_host = [(f, ms) => ms.length === 1 && ms[0] === u.host, 'DOES_NOT_APPLY'];
    } else {
        if (u.listed.length) r.listed_cohost = [(f, ms) => ms.includes(u.host) && has(ms, u.listed), 'DOES_NOT_APPLY'];
        if (u.openCohosts.length) r.open_cohost = [(f, ms) => ms.includes(u.host) && has(ms, u.openCohosts) && c6(f) && !o6(f) && !sup(f), 'UNRESOLVED'];
    }
    r.wrong_host = [(f, ms) => !f.stars.includes(u.host) && ms.length > 0, 'DOES_NOT_APPLY'];
    u.roles = r;
}
export const ROLE_WHY = (u, role, expected) => ({
    positive: u.cohost ? 'Host and co-host share Điền Trạch, with none of the six malefics there or opposite and none of the supporting stars of the CO-1 arms: APPLIES.'
        : 'The host is the only main star in Điền Trạch, with none of the six malefics there or opposite and none of the supporting stars of the CO-1 arms: APPLIES under SCOPE-1 (D-8a S1, solo seat).',
    excluded_malefic: 'The seat holds and one of the six malefics of the tail is in Điền Trạch: the adverse tail governs, EXCLUDED.',
    opposite_only_malefic: 'The seat holds; a malefic sits only in the opposite palace. The host gate (B3-ADJ-v1-016) does not fire, but its HOST_PLUS_OPPOSITE alternative is decisive: APPLIES_UNDER_CONVENTION, never served.',
    support_without_malefic: 'The seat holds with a supporting star in Điền Trạch but no malefic there or opposite: no arm fires, APPLIES.',
    excluded_da_linh: 'The seat holds with Đà La or Linh Tinh in Điền Trạch: J2:785 陀羅退祖辛勤度日 / J2:787 鈴星退祖 (CO-1 arm): EXCLUDED.',
    unresolved_kinh_hoa: 'The seat holds with Kình Dương (J2:784, grade-keyed) or Hỏa Tinh (J2:786, 獨守 / 吉星 open) in Điền Trạch and no excluding star: UNRESOLVED, withheld.',
    excluded_support_malefic: 'The seat holds with Văn Xương, Văn Khúc, Tả Phù or Lộc Tồn together with one of the six malefics in Điền Trạch (J2:780-783): EXCLUDED.',
    opposite_support_malefic: 'The seat holds with a supporting star in Điền Trạch and a malefic only opposite: HOST_PLUS_OPPOSITE is decisive, APPLIES_UNDER_CONVENTION, never served.',
    khong_kiep_only: 'The seat holds with only Địa Không / Địa Kiếp among the malefics in Điền Trạch and no supporting star: no line names that case for this seat, APPLIES.',
    listed_cohost: 'The host shares Điền Trạch with a main star its entry reads in its own pair clause: SCOPE-1 REPLACE, the opening does not apply.',
    open_cohost: 'The host shares Điền Trạch with a main star its entry does not read: SCOPE-1 (D-8a) leaves that seat UNRESOLVED.',
    wrong_host: 'The host star is not in Điền Trạch: the unit does not apply.',
    wrong_cohost: 'The host is in Điền Trạch with another main star, not the named co-host: the unit does not apply.',
    solo_host: 'The host is alone among main stars in Điền Trạch: the pair unit does not apply.',
}[role] ?? `${role}: ${expected}`);
