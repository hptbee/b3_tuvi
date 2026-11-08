// Phu Thê (夫妻宮) batch 1: four pair clauses, one per star not yet covered in Phu Thê (Liêm Trinh, Thất Sát, Thiên Cơ, Thiên Lương),
// J2:578, 583, 589, 590. AI domain research by Claude (claude-opus-5-5) following the independent shortlist audit (D:\tb\out3,
// batches 42, 45, 46); not a human, expert or owner decision; not a release. New immutable packet; helpers come from
// ../v3-p2-palace-units-lib/lib.mjs. The released P2:pha_quan:phu_the:* units are not touched.
//
// Release precondition H4 (audit): the supporting-star lines of the same 夫妻宮 section (J2:592-599) are encoded as CO-1 arms. Each arm
// fires only when that supporting star sits in Phu Thê (host-gated); every arm fails closed (UNRESOLVED), none is decided here:
//   J2:592 文昌…不宜陷地，加羊陀火鈴空劫深忌 -> Văn Xương present: 陷地 grade leaf (R-GRADE, D-1 open): UNRESOLVED.
//   J2:593 文曲相生會太陰諸吉星諧老…加羊陀火鈴空劫忌星有克 -> Văn Khúc present: 忌星 (D-3 not adopted) and 相生 / 諸吉星 undefined: UNRESOLVED.
//   J2:594 祿存相生無克…加羊陀火鈴空劫見截路空亡孤單 -> Lộc Tồn present: 截路空亡 (空亡 not adopted) and 相生 undefined: UNRESOLVED.
//   J2:596 羊陀入廟加吉星，遲娶免刑…陷地早克 -> Kình Dương / Đà La present: grade-keyed both ways: brightness leaf (R-GRADE, D-1): UNRESOLVED.
//   J2:597 火星鈴星入廟加吉無刑，陷地刑克 -> Hỏa Tinh / Linh Tinh present: brightness leaf (R-GRADE, D-1): UNRESOLVED.
//   J2:595 左輔右弼諧老，加羊陀火鈴空劫… -> for the two adverse units (刑 / 生離) the unconditional 諧老 verdict runs against the unit:
//          Tả Phù / Hữu Bật present: UNRESOLVED (never netted). For the favourable / neutral units 諧老 runs the same way and the malefic
//          case is subsumed by the six-malefic exclusion, so it is not an arm there.
//   Not arms: J2:598 魁鉞 (favourable, no 刑克 verdict); J2:599 鬥君 (annual, out of natal scope).
// Where the unit also carries the six-malefic exclusion, the Kình / Đà / Hỏa / Linh arms are subsumed by it (kept for traceability).
//
// Attachment and filter re-checks (re-read against J2:577-591):
//  - J2:583 七殺同亦刑，且欠和: own pair clause of the Liêm Trinh entry (Liêm Trinh + Thất Sát, Sửu/Mùi), UNFAVOURABLE. The entry tail
//    加，羊陀火鈴主生離 and the co-host Thất Sát tail J2:590 加羊陀火鈴空劫克三妻 are adverse in the same direction and stay separate
//    readings (not netted, not dropped: disclosed in the editorial). No grade-keyed clause and no 耗 / 忌 / 空亡 in either entry.
//  - J2:590 廉貞主生離: own pair clause of the Thất Sát entry (Thất Sát + Liêm Trinh, Sửu/Mùi), UNFAVOURABLE; reciprocal of the unit
//    above with the same polarity, shown separately. Same tail disclosure.
//  - J2:578 天梁同宜年長: own pair clause of the Thiên Cơ entry (Thiên Cơ + Thiên Lương, Thìn/Tuất), NEUTRAL. The Thiên Cơ entry's
//    mid-entry 加羊陀火鈴主生離 is kept fail closed (it may reach the pair clause); the co-host Thiên Lương end tail J2:589
//    加羊陀火鈴空劫朵不和順 (CO-1) covers all six and subsumes it. No grade-keyed clause and no 耗 / 忌 / 空亡 in either entry.
//  - J2:589 天機招美淑: own pair clause of the Thiên Lương entry (Thiên Lương + Thiên Cơ, Thìn/Tuất), FAVOURABLE. Own end tail (EX-1)
//    covers all six; the co-host Thiên Cơ 加羊陀火鈴主生離 is a subset. Reciprocal of the Thiên Cơ unit with a different polarity
//    (NEUTRAL vs FAVOURABLE): both shown separately with a relation notice, never netted.
//  - Not fabricated pairs: Liêm Trinh–Thất Sát (Sửu/Mùi) and Thiên Cơ–Thiên Lương (Thìn/Tuất) are standard same-palace pairs.
//  - Not authored here (filters): Tham Lang pairs (入廟 grade clause in the Tham Lang entry), Thiên Tướng + Vũ Khúc (廉貞同入廟 grade
//    clause; Vũ Khúc 背 opening), Thái Âm pairs (耗忌), Thiên Phủ pairs (見 zone tail), Thiên Đồng pairs (四殺 undefined), Thái Dương
//    (廟旺 grade, 遇耗), Cự Môn + Thiên Cơ / Thiên Đồng (Cự Môn cell deferred: one unit per new cell first), Tử Vi pairs (mid-entry tail).
import { SAT6, trees, clean } from '../v3-p2-palace-units-lib/lib.mjs';

export const PALACE = 'phu_the';
const { sp, or, and, unresolved, bright, malefics, pair } = trees(PALACE);
const W = ['CO-1'], ADJ = 'B3-ADJ-v1-016', GR = [...W, 'R-GRADE'];
const gradeArm = s => and([sp(s, W), bright(s, GR)], 'PROJECT_CONVENTION', ['R-GRADE'], W);
const openArm = (stars, conv) => and([stars.length === 1 ? sp(stars[0], W) : or(stars.map(s => sp(s, W)), 'SOURCE_STATED', [], W), unresolved(conv, W)], 'SOURCE_STATED', [], W);

/** Exclusion tree. `tail` = { conventions } when the unit carries the six-malefic exclusion; `adverse` adds the Tả / Hữu arm. */
function exclusion(tail, adverse, { hpo = false, dropCo1 = false, dropTail = false, dropArm = null, four = false } = {}) {
    const arms = [
        gradeArm('van_xuong'),
        openArm(['van_khuc'], ['RU.UNDEFINED_SET']),
        openArm(['loc_ton'], ['RU.UNDEFINED_SET']),
        gradeArm('kinh_duong'), gradeArm('da_la'), gradeArm('hoa_tinh'), gradeArm('linh_tinh'),
        ...(adverse ? [openArm(['ta_phu', 'huu_bat'], ['RU.UNDEFINED_SET'])] : []),
    ].filter((_, i) => i !== dropArm);
    const co1 = dropCo1 ? null : or(arms, 'PROJECT_CONVENTION', ['CO-1']);
    if (!tail) return co1;
    const six = dropTail ? null : malefics(four ? SAT6.slice(0, 4) : SAT6, { hpo, origin: 'PROJECT_CONVENTION', conventions: tail.conventions, within: tail.conventions });
    const items = [six, co1].filter(Boolean);
    return items.length === 1 ? items[0] : or(items);
}
const GRADE_ARMS = [0, 3, 4, 5, 6];
function alternatives(tail, adverse) {
    const base = tail ? '$.items[1]' : '$';
    const alts = [];
    if (tail) alts.push({ convention: ADJ, alternative: 'HOST_PLUS_OPPOSITE (generated)', path: '$.items[0]', exclusion: clean(exclusion(tail, adverse, { hpo: true })) });
    if (tail?.conventions.includes('EX-1')) alts.push({ convention: 'EX-1', alternative: 'PAIR_LEVEL (ATTACH_PAIR_LEVEL: the own end tail does not reach the pair clause; the co-host 羊陀火鈴 clause remains)', path: '$.items[0]', exclusion: clean(exclusion(tail, adverse, { four: true })) });
    if (tail?.conventions.includes('CO-1')) alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the co-host end tail; the own mid-entry 羊陀火鈴 clause remains)', path: '$.items[0]', exclusion: clean(exclusion(tail, adverse, { four: true })) });
    alts.push({ convention: 'CO-1', alternative: 'REPORT_BOTH (EXCLUSION_FRAGMENT_REMOVE: the supporting-star arms)', path: base, exclusion: clean(exclusion(tail, adverse, { dropCo1: true })) });
    for (const k of GRADE_ARMS) alts.push({ convention: 'R-GRADE', alternative: 'REVISION_1 (EXCLUSION_FRAGMENT_REMOVE)', path: `${base}.items[${k}]`, exclusion: clean(exclusion(tail, adverse, { dropArm: k })) });
    return alts;
}
const NOT_COMPUTABLE = ['SCH.BRIGHTNESS (profile or table not approved: D-1; J2:592, 596, 597)', 'RU.UNDEFINED_SET (忌星 needs D-3; 截路空亡 not adopted; 相生 / 諸吉星 / 吉星 undefined: J2:593, 594, 596, 597)'];
const ARM_LINES = [592, 593, 594, 595, 596, 597];
const ARM_RULE = 'CO-1 supporting-star arms (J2:592-597), each UNRESOLVED when the star is in Phu Thê: J2:592 Văn Xương 不宜陷地 (R-GRADE, D-1); J2:593 Văn Khúc 忌星 / 相生 (D-3, undefined set); J2:594 Lộc Tồn 截路空亡 / 相生 (空亡 not adopted, undefined set); J2:596 Kình Dương / Đà La 入廟…陷地早克 and J2:597 Hỏa Tinh / Linh Tinh 入廟…陷地刑克 (R-GRADE, D-1). J2:598 魁鉞 has no 刑克 verdict; J2:599 鬥君 is annual.';
const unit = ({ id, host, cohost, line, clause, gloss, valence, tail, tailRule, tailLines, branches, notes }) => {
    const adverse = valence === 'UNFAVOURABLE';
    const rule = adverse ? `${ARM_RULE} J2:595 Tả Phù / Hữu Bật 諧老 runs against this adverse unit: UNRESOLVED (never netted).` : `${ARM_RULE} J2:595 Tả Phù / Hữu Bật: 諧老 runs the same way; the malefic case is subsumed by the six-malefic exclusion. The Kình / Đà / Hỏa / Linh arms are subsumed by it too (never decisive).`;
    return {
        id, host, cohost, palace: PALACE, line, clause, gloss, valence, domains: ['MARRIAGE', 'KIN'], kinRole: 'SPOUSE_KIN', kind: 'CO_HOST_VARIANT', condition: pair(host, cohost),
        exclusion: exclusion(tail, adverse), alternatives: alternatives(tail, adverse), branches,
        notComputable: tail ? NOT_COMPUTABLE : [...NOT_COMPUTABLE, 'EX-1 (the same-direction adverse tails are separate readings, not exclusions of an adverse clause)'],
        arms: [...(tail ? [{ path: '$.items[0]', lines: tailLines, rule: tailRule }] : []), { path: tail ? '$.items[1]' : '$', lines: ARM_LINES, rule }],
        notes, tailStars: tail ? SAT6 : [], adverse,
    };
};
export const UNITS = [
    unit({ id: 'P2:liem_trinh:phu_the:1', host: 'liem_trinh', cohost: 'that_sat', line: 583, clause: '七殺同亦刑，且欠和', gloss: 'With Thất Sát: also harm (刑), and lacking harmony.', valence: 'UNFAVOURABLE',
        tail: null, branches: [2, 8],
        notes: 'Own pair clause of the Liêm Trinh entry (Liêm Trinh + Thất Sát, Sửu/Mùi). The entry tail 羊陀火鈴主生離 and the co-host Thất Sát tail 加羊陀火鈴空劫克三妻 (J2:590) are adverse in the same direction: separate readings, disclosed, never dropped or netted. The Thất Sát entry reads the pair as 廉貞主生離 (P2:that_sat:phu_the:1), same polarity, shown separately.' }),
    unit({ id: 'P2:that_sat:phu_the:1', host: 'that_sat', cohost: 'liem_trinh', line: 590, clause: '廉貞主生離', gloss: 'With Liêm Trinh: indicates separation while living.', valence: 'UNFAVOURABLE',
        tail: null, branches: [2, 8],
        notes: 'Own pair clause of the Thất Sát entry (Thất Sát + Liêm Trinh, Sửu/Mùi). The own tail 加羊陀火鈴空劫克三妻 and the co-host Liêm Trinh tail 羊陀火鈴主生離 (J2:583) are adverse in the same direction: separate readings, disclosed, never dropped or netted. The Thất Sát opening 七殺早克 is solo-scoped and not encoded here. The Liêm Trinh entry reads the pair as 七殺同亦刑，且欠和 (P2:liem_trinh:phu_the:1), same polarity, shown separately.' }),
    unit({ id: 'P2:thien_co:phu_the:1', host: 'thien_co', cohost: 'thien_luong', line: 578, clause: '天梁同宜年長', gloss: 'With Thiên Lương: (the spouse) should be older.', valence: 'NEUTRAL',
        tail: { conventions: ['CO-1', ADJ] }, tailLines: [578, 589], tailRule: 'CO-1 co-host Thiên Lương end tail 加羊陀火鈴空劫朵不和順 (J2:589; host gate B3-ADJ-v1-016), with the own mid-entry 加羊陀火鈴主生離 (J2:578, a subset, kept fail closed).', branches: [5, 11],
        notes: 'Own pair clause of the Thiên Cơ entry (Thiên Cơ + Thiên Lương, Thìn/Tuất). The Thiên Lương entry reads the same pair as 天機招美淑 (P2:thien_luong:phu_the:1, FAVOURABLE): different polarity, both shown separately with a relation notice, never netted.' }),
    unit({ id: 'P2:thien_luong:phu_the:1', host: 'thien_luong', cohost: 'thien_co', line: 589, clause: '天機招美淑', gloss: 'With Thiên Cơ: attracts a fine, virtuous spouse.', valence: 'FAVOURABLE',
        tail: { conventions: ['EX-1', ADJ] }, tailLines: [589, 578], tailRule: 'EX-1 own end tail 加羊陀火鈴空劫朵不和順 (J2:589; host gate B3-ADJ-v1-016), with the co-host Thiên Cơ 加羊陀火鈴主生離 (J2:578, CO-1, a subset).', branches: [5, 11],
        notes: 'Own pair clause of the Thiên Lương entry (Thiên Lương + Thiên Cơ, Thìn/Tuất). The opening 天梁妻宜大美容 is solo-scoped and not encoded here. The Thiên Cơ entry reads the same pair as 天梁同宜年長 (P2:thien_co:phu_the:1, NEUTRAL): shown separately with a relation notice, never netted.' }),
];
export const NOT_AUTHORED = [];
export const WITNESS_PLAN = Object.fromEntries(UNITS.map(u => [u.id, { tailStars: u.tailStars }]));

// ---- Witness search plan (../v3-p2-palace-units-lib/tools/search-witnesses.mjs).
export const SUPPORT = ['van_xuong', 'van_khuc', 'loc_ton', 'ta_phu', 'huu_bat'];
const has = (f, list) => f.stars.some(s => list.includes(s));
const OPP6 = f => f.oppositeStars.some(s => SAT6.includes(s));
const ROLES_TAIL = {
    unresolved_support: [f => has(f, ['van_xuong', 'van_khuc', 'loc_ton']) && !has(f, SAT6) && !OPP6(f), 'UNRESOLVED'],
    ta_huu_only: [f => has(f, ['ta_phu', 'huu_bat']) && !has(f, ['van_xuong', 'van_khuc', 'loc_ton', ...SAT6]) && !OPP6(f), 'APPLIES'],
};
const ROLES_ADVERSE = {
    unresolved_grade: [f => has(f, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh']), 'UNRESOLVED'],
    unresolved_support: [f => has(f, SUPPORT), 'UNRESOLVED'],
    khong_kiep_only: [f => has(f, ['dia_khong', 'dia_kiep']) && !has(f, ['kinh_duong', 'da_la', 'hoa_tinh', 'linh_tinh', ...SUPPORT]), 'APPLIES'],
};
for (const u of UNITS) { u.armRoles = u.adverse ? ROLES_ADVERSE : ROLES_TAIL; WITNESS_PLAN[u.id].armRoles = u.armRoles; }
export const ROLE_WHY = (u, role, expected) => ({
    positive: 'Host and co-host share Phu Thê at a stated branch, with none of the six malefics there or opposite and none of the supporting stars of the CO-1 arms: APPLIES, convention-free.',
    excluded_malefic: 'The pair holds and one of the six malefics of the end tail is in Phu Thê: EXCLUDED.',
    opposite_only_malefic: 'The pair holds; a malefic sits only in the opposite palace. HOST_PLUS_OPPOSITE (B3-ADJ-v1-016) is decisive: APPLIES_UNDER_CONVENTION, never served.',
    unresolved_support: u.adverse ? 'The pair holds with Văn Xương, Văn Khúc, Lộc Tồn, Tả Phù or Hữu Bật in Phu Thê (J2:592-595): grade, 忌星, 空亡 / 相生 or a contrary 諧老 verdict is open: UNRESOLVED, withheld.'
        : 'The pair holds with Văn Xương, Văn Khúc or Lộc Tồn in Phu Thê and no malefic there or opposite (J2:592-594: grade, 忌星, 空亡 / 相生 open): UNRESOLVED, withheld.',
    unresolved_grade: 'The pair holds with Kình Dương, Đà La, Hỏa Tinh or Linh Tinh in Phu Thê: the 入廟 / 陷地 clauses of J2:596-597 need D-1 brightness: UNRESOLVED, withheld.',
    ta_huu_only: 'The pair holds with only Tả Phù / Hữu Bật among the arm stars and no malefic there or opposite: 諧老 runs the same way, no arm fires: APPLIES.',
    khong_kiep_only: 'The pair holds with only Địa Không / Địa Kiếp among the malefics in Phu Thê and no supporting star: no supporting-star line names that case against this adverse clause: APPLIES.',
    wrong_host: 'The host star is not in Phu Thê: the unit does not apply.',
    wrong_cohost: 'The host is in Phu Thê with another main star, not the named co-host: the unit does not apply.',
    solo_host: 'The host is alone among main stars in Phu Thê: the pair unit does not apply.',
}[role] ?? `${role}: ${expected}`);
